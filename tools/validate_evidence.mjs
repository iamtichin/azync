import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultRepoRoot = path.resolve(__dirname, '..');

export const VALID_EXECUTIONS = new Set(['NOT_RUN', 'PARTIAL', 'COMPLETE']);
export const VALID_DECISIONS = new Set([
  'PENDING',
  'CONDITIONAL',
  'ACCEPTED',
  'REJECTED',
  'DEFERRED',
]);
export const VALID_CRITERION_RESULTS = new Set([
  'PASS',
  'FAIL',
  'NOT_RUN',
  'BLOCKED',
  'NOT_APPLICABLE_WITH_REASON',
]);

const SECRET_PATTERNS = [
  {
    name: 'unredacted_postgres_url_password',
    regex: /postgres(?:ql)?:\/\/[^:\s"']+:(?!REPLACE_WITH_|CHANGE_ME_|<redacted>|\[REDACTED\]|REDACTED|\*\*\*)[^@\s"']{8,}@/i,
  },
  { name: 'github_classic_pat', regex: /\bghp_[A-Za-z0-9]{20,}\b/ },
  { name: 'github_fine_grained_pat', regex: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: 'openai_like_secret_key', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'aws_access_key_id', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'pem_private_key', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'synthetic_canary_leak', regex: /AZYNC_CANARY_SECRET|canary_secret_do_not_leak/ },
];

export function findSecretLeaks(text) {
  const leaks = [];
  for (const { name, regex } of SECRET_PATTERNS) {
    if (regex.test(text)) {
      leaks.push(name);
    }
  }
  return leaks;
}

function slugifyHeading(headingText) {
  return headingText
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function extractMarkdownAnchors(markdownContent) {
  const anchors = new Set();
  for (const line of markdownContent.split(/\r?\n/)) {
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (match && match[1]) {
      anchors.add(slugifyHeading(match[1]));
    }
  }
  return anchors;
}

function validateEvidenceLink(bundleDir, link, errors, context) {
  if (typeof link !== 'string' || !link.trim()) {
    errors.push(`${context}: empty evidence link`);
    return;
  }
  const [rawPath, rawAnchor] = link.split('#', 2);
  if (!rawPath) {
    errors.push(`${context}: missing file path in evidence link "${link}"`);
    return;
  }
  const targetPath = path.resolve(bundleDir, rawPath);
  if (!existsSync(targetPath)) {
    errors.push(`${context}: broken evidence link "${link}" (resolved: ${targetPath})`);
    return;
  }
  if (rawAnchor && targetPath.toLowerCase().endsWith('.md')) {
    const md = readFileSync(targetPath, 'utf8');
    const anchors = extractMarkdownAnchors(md);
    if (!anchors.has(rawAnchor.toLowerCase())) {
      errors.push(`${context}: missing markdown anchor "#${rawAnchor}" in ${rawPath}`);
    }
  }
}

export function validateResultsObject(data, bundleDir, fileLabel = 'results.json') {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return [`${fileLabel}: root must be a JSON object`];
  }

  if (typeof data.gateId !== 'string' || !data.gateId.trim()) {
    errors.push(`${fileLabel}: gateId must be a non-empty string`);
  }
  if (!VALID_EXECUTIONS.has(data.execution)) {
    errors.push(`${fileLabel}: invalid execution "${String(data.execution)}"`);
  }
  if (!VALID_DECISIONS.has(data.decision)) {
    errors.push(`${fileLabel}: invalid decision "${String(data.decision)}"`);
  }

  if (!data.budget || typeof data.budget !== 'object' || typeof data.budget.paidProviderCalls !== 'number') {
    errors.push(`${fileLabel}: budget.paidProviderCalls must be a number`);
  } else if (data.budget.paidProviderCalls !== 0 && data.budget.approvedLiveScope !== true) {
    errors.push(`${fileLabel}: paidProviderCalls=${data.budget.paidProviderCalls} requires approvedLiveScope=true`);
  }

  if (data.environment && typeof data.environment === 'object' && typeof data.environment.file === 'string') {
    const envPath = path.resolve(bundleDir, data.environment.file);
    if (!existsSync(envPath)) {
      errors.push(`${fileLabel}: missing environment file "${data.environment.file}"`);
    } else {
      try {
        JSON.parse(readFileSync(envPath, 'utf8'));
      } catch (err) {
        errors.push(`${fileLabel}: invalid JSON in ${data.environment.file}: ${err.message}`);
      }
    }
  }

  if (data.metrics && typeof data.metrics === 'object' && typeof data.metrics.file === 'string') {
    const metricsPath = path.resolve(bundleDir, data.metrics.file);
    if (!existsSync(metricsPath)) {
      errors.push(`${fileLabel}: missing metrics file "${data.metrics.file}"`);
    } else {
      try {
        JSON.parse(readFileSync(metricsPath, 'utf8'));
      } catch (err) {
        errors.push(`${fileLabel}: invalid JSON in ${data.metrics.file}: ${err.message}`);
      }
    }
  }

  if (!Array.isArray(data.criteria) || data.criteria.length === 0) {
    errors.push(`${fileLabel}: criteria must be a non-empty array`);
    return errors;
  }

  if (data.execution === 'NOT_RUN' && data.decision === 'ACCEPTED') {
    errors.push(`${fileLabel}: execution=NOT_RUN cannot have decision=ACCEPTED`);
  }

  for (let i = 0; i < data.criteria.length; i += 1) {
    const c = data.criteria[i];
    const ctx = `${fileLabel}:criteria[${i}]`;
    if (!c || typeof c !== 'object') {
      errors.push(`${ctx}: criterion must be an object`);
      continue;
    }
    if (typeof c.id !== 'string' || !c.id.trim()) {
      errors.push(`${ctx}: id must be a non-empty string`);
    }
    if (typeof c.expected !== 'string' || !c.expected.trim()) {
      errors.push(`${ctx}: expected must be a non-empty string`);
    }
    if (typeof c.actual !== 'string' || !c.actual.trim()) {
      errors.push(`${ctx}: actual must be a non-empty string`);
    }
    if (!VALID_CRITERION_RESULTS.has(c.result)) {
      errors.push(`${ctx}: invalid result "${String(c.result)}"`);
    }
    if (data.execution === 'NOT_RUN' && c.result === 'PASS') {
      errors.push(`${ctx}: fabricated PASS is forbidden when execution=NOT_RUN`);
    }
    if (!Array.isArray(c.evidence)) {
      errors.push(`${ctx}: evidence must be an array`);
    } else {
      if ((c.result === 'PASS' || c.result === 'FAIL') && c.evidence.length === 0) {
        errors.push(`${ctx}: ${c.result} criterion must include at least one evidence link`);
      }
      for (const link of c.evidence) {
        validateEvidenceLink(bundleDir, link, errors, ctx);
      }
    }
  }

  return errors;
}

export function validateBundleDirectory(bundleDir) {
  const errors = [];
  if (!existsSync(bundleDir) || !statSync(bundleDir).isDirectory()) {
    return { bundleDir, errors: [`Bundle directory does not exist: ${bundleDir}`], resultsFiles: [] };
  }

  const reportPath = path.join(bundleDir, 'report.md');
  if (!existsSync(reportPath) || !readFileSync(reportPath, 'utf8').trim()) {
    errors.push(`${path.basename(bundleDir)}: missing or empty report.md`);
  }

  const entries = readdirSync(bundleDir);
  const resultsFiles = entries.filter((name) => /^results.*\.json$/i.test(name)).sort();
  if (resultsFiles.length === 0) {
    errors.push(`${path.basename(bundleDir)}: no results*.json files found`);
  }

  for (const file of resultsFiles) {
    const fullPath = path.join(bundleDir, file);
    const raw = readFileSync(fullPath, 'utf8');
    const leaks = findSecretLeaks(raw);
    if (leaks.length > 0) {
      errors.push(`${file}: secret leak detected (${leaks.join(', ')})`);
    }
    try {
      const parsed = JSON.parse(raw);
      errors.push(...validateResultsObject(parsed, bundleDir, file));
    } catch (err) {
      errors.push(`${file}: invalid JSON (${err.message})`);
    }
  }

  for (const docFile of ['report.md', 'environment.json', 'metrics.json']) {
    const p = path.join(bundleDir, docFile);
    if (existsSync(p)) {
      const leaks = findSecretLeaks(readFileSync(p, 'utf8'));
      if (leaks.length > 0) {
        errors.push(`${docFile}: secret leak detected (${leaks.join(', ')})`);
      }
    }
  }

  return { bundleDir, errors, resultsFiles };
}

export function validateAllPocResults(pocRootDir = path.join(defaultRepoRoot, 'poc-results')) {
  const entries = readdirSync(pocRootDir, { withFileTypes: true });
  const bundleDirs = entries
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => {
      const dir = path.join(pocRootDir, name);
      return readdirSync(dir).some((f) => /^results.*\.json$/i.test(f));
    })
    .sort();

  const allErrors = [];
  const validated = [];
  for (const name of bundleDirs) {
    const res = validateBundleDirectory(path.join(pocRootDir, name));
    validated.push({ bundle: name, resultsFiles: res.resultsFiles, errors: res.errors });
    for (const err of res.errors) {
      allErrors.push(`[${name}] ${err}`);
    }
  }

  return { validated, errors: allErrors };
}

function main() {
  const args = process.argv.slice(2);
  const dirFlagIdx = args.indexOf('--dir');
  if (dirFlagIdx !== -1 && args[dirFlagIdx + 1]) {
    const targetDir = path.resolve(args[dirFlagIdx + 1]);
    const res = validateBundleDirectory(targetDir);
    if (res.errors.length > 0) {
      for (const e of res.errors) {
        console.error(`ERROR: ${e}`);
      }
      process.exit(1);
    }
    console.log(`PASS: validated ${res.resultsFiles.length} results file(s) in ${targetDir}`);
    return;
  }

  const summary = validateAllPocResults();
  if (summary.validated.length === 0) {
    console.error('ERROR: No PoC evidence bundles found under poc-results/.');
    process.exit(1);
  }
  if (summary.errors.length > 0) {
    for (const e of summary.errors) {
      console.error(`ERROR: ${e}`);
    }
    process.exit(1);
  }
  const totalFiles = summary.validated.reduce((acc, b) => acc + b.resultsFiles.length, 0);
  console.log(
    `PASS: validated ${summary.validated.length} PoC bundle(s) (${totalFiles} results files) with 0 schema/link/secret errors.`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
