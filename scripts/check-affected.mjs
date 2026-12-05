import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const DEPENDENCY_GRAPH = {
  'packages/contracts': [
    'packages/contracts',
    'packages/ai-runtime',
    'apps/api',
    'apps/worker',
    'evals',
    'tests/unit',
    'tests/integration',
    'tests/security',
  ],
  'packages/database': [
    'packages/database',
    'packages/security',
    'packages/observability',
    'packages/jobs',
    'apps/api',
    'apps/worker',
    'tests/unit',
    'tests/integration',
    'tests/security',
    'tools/verify-compose-isolation.mjs',
  ],
  'packages/security': [
    'packages/security',
    'packages/observability',
    'packages/jobs',
    'packages/ai-runtime',
    'apps/api',
    'apps/worker',
    'tests/unit',
    'tests/integration',
    'tests/security',
    'tools/smoke-built.mjs',
  ],
  'packages/observability': [
    'packages/observability',
    'packages/jobs',
    'packages/ai-runtime',
    'apps/api',
    'apps/worker',
    'tests/unit',
    'tests/integration',
    'tests/security',
    'tools/smoke-built.mjs',
  ],
  'packages/jobs': [
    'packages/jobs',
    'apps/worker',
    'tests/unit',
    'tests/integration',
    'tests/security',
    'tools/smoke-built.mjs',
  ],
  'packages/ai-runtime': [
    'packages/ai-runtime',
    'apps/api',
    'apps/worker',
    'evals',
    'tests/unit',
    'tests/integration',
    'tests/security',
  ],
  'packages/browser-sandbox': [
    'packages/browser-sandbox',
    'packages/cv-renderer',
    'apps/worker',
    'tests/unit',
    'tests/security',
    'tests/integration',
  ],
  'packages/cv-renderer': [
    'packages/cv-renderer',
    'apps/worker',
    'tests/unit',
    'tests/security',
    'tests/integration',
  ],
  'packages/job-discovery': [
    'packages/job-discovery',
    'apps/worker',
    'tests/unit',
    'tests/security',
    'tests/integration',
  ],
  'infra/docker/': [
    'infra/docker/',
    'packages/browser-sandbox',
    'tests/integration',
    'tests/security',
    'tools/verify-compose-isolation.mjs',
  ],
  'infra/network/': [
    'infra/network/',
    'packages/browser-sandbox',
    'tests/integration',
    'tests/security',
  ],
  'infra/': [
    'infra/',
    'packages/browser-sandbox',
    'tests/integration',
    'tests/security',
    'tools/verify-compose-isolation.mjs',
  ],
  'apps/api': ['apps/api', 'tests/unit', 'tests/integration', 'tests/security', 'tools/smoke-built.mjs'],
  'apps/worker': ['apps/worker', 'tools/smoke-built.mjs'],
  'apps/mobile': ['apps/mobile'],
  'tools/': ['tools/', 'apps/api', 'apps/worker', 'packages/database', 'tests/unit'],
  'scripts/': ['scripts/', 'tests/unit'],
  'tests/': ['tests/'],
  'evals/': ['evals/', 'tests/unit'],
  'poc-results/': ['poc-results/'],
  '.github/workflows/': ['.github/workflows/'],
};

const ROOT_BUILD_FILES = new Set([
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'tsconfig.base.json',
  'eslint.config.mjs',
  '.node-version',
  '.npmrc',
]);

const ALL_WORKSPACE_TARGETS = [
  'apps/api',
  'apps/worker',
  'packages/contracts',
  'packages/database',
  'packages/security',
  'packages/observability',
  'packages/browser-sandbox',
  'packages/cv-renderer',
  'packages/job-discovery',
  'packages/jobs',
  'packages/ai-runtime',
  'tests/integration',
  'tests/security',
  'tests/unit',
  'tools/verify-compose-isolation.mjs',
  'tools/smoke-built.mjs',
];

function normalizePath(filePath) {
  return String(filePath ?? '').replace(/\\/g, '/').replace(/^\.\//, '').trim();
}

export function computeAffected(changedFiles) {
  const normalized = [...new Set(changedFiles.map(normalizePath).filter(Boolean))];
  const directlyChanged = new Set();
  const affectedTargets = new Set();

  for (const file of normalized) {
    if (ROOT_BUILD_FILES.has(file)) {
      directlyChanged.add(file);
      for (const target of ALL_WORKSPACE_TARGETS) {
        affectedTargets.add(target);
      }
      continue;
    }

    for (const [prefix, dependents] of Object.entries(DEPENDENCY_GRAPH)) {
      const matches = file === prefix || file.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`);
      if (matches) {
        directlyChanged.add(prefix);
        for (const dep of dependents) {
          affectedTargets.add(dep);
        }
      }
    }
  }

  return {
    changedFiles: normalized,
    directlyChanged: [...directlyChanged].sort(),
    affectedTargets: [...affectedTargets].sort(),
    requiresFullWorkspaceCheck: normalized.some((f) => ROOT_BUILD_FILES.has(f)),
    requiresDatabaseDependents:
      affectedTargets.has('apps/api') &&
      affectedTargets.has('apps/worker') &&
      affectedTargets.has('tests/integration') &&
      affectedTargets.has('tests/security'),
  };
}

function parseArgs(argv) {
  const opts = { base: '', head: 'HEAD', files: '', format: 'summary' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base' && argv[i + 1]) {
      opts.base = argv[i + 1];
      i += 1;
    } else if (arg === '--head' && argv[i + 1]) {
      opts.head = argv[i + 1];
      i += 1;
    } else if (arg === '--files' && argv[i + 1]) {
      opts.files = argv[i + 1];
      i += 1;
    } else if (arg === '--format' && argv[i + 1]) {
      opts.format = argv[i + 1];
      i += 1;
    }
  }
  return opts;
}

function getChangedFilesFromGit(base, head) {
  const zeroSha = /^0+$/;
  if (base && !zeroSha.test(base)) {
    const out = execFileSync('git', ['diff', '--name-only', `${base}...${head}`], {
      encoding: 'utf8',
    });
    return out.split(/\r?\n/).filter(Boolean);
  }
  try {
    const out = execFileSync('git', ['diff', '--name-only', 'HEAD~1', 'HEAD'], {
      encoding: 'utf8',
    });
    return out.split(/\r?\n/).filter(Boolean);
  } catch {
    const out = execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' });
    return out
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => line.slice(3).trim());
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const files = opts.files
    ? opts.files.split(',').map((s) => s.trim()).filter(Boolean)
    : getChangedFilesFromGit(opts.base, opts.head);

  const result = computeAffected(files);
  if (opts.format === 'json') {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Changed files (${result.changedFiles.length}):`);
    for (const f of result.changedFiles) {
      console.log(`  - ${f}`);
    }
    console.log(`Directly changed scopes: ${result.directlyChanged.join(', ') || '(none)'}`);
    console.log(`Affected targets: ${result.affectedTargets.join(', ') || '(none)'}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
