import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateBundleDirectory } from './validate_evidence.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const mode = argv[0];
  let id = '';
  for (let i = 1; i < argv.length; i += 1) {
    if (argv[i] === '--id' && argv[i + 1]) {
      id = argv[i + 1].trim();
      i += 1;
    }
  }
  return { mode, id };
}

function loadKnownIds() {
  const gates = JSON.parse(
    readFileSync(path.join(repoRoot, 'docs/poc/gate-register.json'), 'utf8'),
  );
  const backlog = JSON.parse(
    readFileSync(path.join(repoRoot, 'docs/sprints/sprint-00/backlog.json'), 'utf8'),
  );
  return {
    gateIds: new Set(gates.map((g) => g.id)),
    taskIds: new Set(backlog.map((t) => t.id)),
  };
}

function main() {
  const { mode, id } = parseArgs(process.argv.slice(2));
  if (mode !== 'run' && mode !== 'report') {
    console.error('Usage: node tools/poc-cli.mjs <run|report> --id <TASK_OR_GATE_ID>');
    process.exit(1);
  }
  if (!id) {
    console.error(`ERROR: poc:${mode} requires --id <TASK_OR_GATE_ID> (refusing placeholder green).`);
    process.exit(1);
  }

  const { gateIds, taskIds } = loadKnownIds();
  if (!gateIds.has(id) && !taskIds.has(id)) {
    console.error(`ERROR: Unknown PoC gate or task ID "${id}".`);
    process.exit(1);
  }

  const bundleDir = path.join(repoRoot, 'poc-results', id);
  if (mode === 'report') {
    if (!existsSync(bundleDir)) {
      console.error(`ERROR: No PoC evidence bundle exists for "${id}" at ${bundleDir}.`);
      process.exit(1);
    }
    const res = validateBundleDirectory(bundleDir);
    if (res.errors.length > 0) {
      for (const e of res.errors) {
        console.error(`ERROR: ${e}`);
      }
      process.exit(1);
    }
    console.log(`PASS: poc:report verified ${res.resultsFiles.length} results file(s) for ${id}.`);
    return;
  }

  console.error(
    `NOT_IMPLEMENTED: Automated poc:run execution harness for "${id}" is not implemented (refusing placeholder green). Run task-specific checks directly and validate with pnpm poc:validate.`,
  );
  process.exit(2);
}

main();
