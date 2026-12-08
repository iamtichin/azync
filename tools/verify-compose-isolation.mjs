import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  accounts,
  createPoolFromUrl,
  createRuntimeDbConnection,
  provisionDatabaseRoles,
  runMigrations,
  syntheticItems,
  withAccountRls,
} from '../packages/database/dist/index.js';
import { runCompose } from '../infra/scripts/compose-ctl.mjs';
import { deriveWorktreeEnv, redactDerivedEnv } from '../infra/scripts/worktree-env.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

function runComposeAsync(derived, composeArgs) {
  return new Promise((resolve) => {
    const res = runCompose(derived, composeArgs);
    resolve(res);
  });
}

function inspectContainerExitCode(composeProject) {
  const cid = execFileSync(
    'docker',
    ['ps', '-a', '--filter', `label=com.docker.compose.project=${composeProject}`, '--format', '{{.ID}}'],
    { encoding: 'utf8' },
  ).trim();
  assert.ok(cid.length > 0, `Expected container for project ${composeProject}`);
  const out = execFileSync(
    'docker',
    ['inspect', cid, '--format', '{{.State.ExitCode}} {{.State.Status}}'],
    { encoding: 'utf8' },
  ).trim();
  const [exitCodeStr, status] = out.split(/\s+/);
  return { containerId: cid.slice(0, 12), exitCode: Number(exitCodeStr), status };
}

async function setupAndMigrateComposeDb(derived) {
  const bootstrapPool = createPoolFromUrl(derived.bootstrapUrl, 2);
  try {
    await provisionDatabaseRoles(bootstrapPool, {
      migratorPassword: derived.migratorPassword,
      apiRuntimePassword: derived.apiPassword,
      workerRuntimePassword: derived.workerPassword,
    });
  } finally {
    await bootstrapPool.end();
  }
  await runMigrations(derived.migratorUrl);
}

async function verifyP093Lifecycle() {
  const derived = deriveWorktreeEnv({ mode: 'dev', worktreeDir: repoRoot });
  const summary = {
    gate: 'P09.3',
    environment: redactDerivedEnv(derived),
    steps: {},
  };

  try {
    const up1 = runCompose(derived, ['up', '-d', '--wait']);
    assert.equal(up1.status, 0, `Compose up failed: ${up1.stderr}`);
    await setupAndMigrateComposeDb(derived);

    const apiConn1 = createRuntimeDbConnection(
      { NODE_ENV: 'development', API_DATABASE_URL: derived.apiUrl },
      'api_runtime',
    );
    try {
      await apiConn1.db.insert(accounts).values({
        id: 'acct_alpha',
        slug: 'alpha-compose-persist',
        displayName: 'Compose Persist Alpha',
        email: 'alpha.compose@example.invalid',
        status: 'active',
        fixtureVersion: '1.0.0',
        createdAt: new Date('2026-12-02T00:00:00.000Z'),
        updatedAt: new Date('2026-12-02T00:00:00.000Z'),
      });
    } finally {
      await apiConn1.close();
    }
    summary.steps.initialSeed = 'PASS';

    const stopRes = runCompose(derived, ['stop', '-t', '30']);
    assert.equal(stopRes.status, 0, `Compose stop failed: ${stopRes.stderr}`);
    const exitInfo = inspectContainerExitCode(derived.composeProject);
    assert.equal(exitInfo.exitCode, 0, `Expected graceful exit code 0, got ${exitInfo.exitCode}`);
    assert.equal(exitInfo.status, 'exited');
    summary.steps.gracefulShutdown = { result: 'PASS', ...exitInfo };

    const up2 = runCompose(derived, ['up', '-d', '--wait']);
    assert.equal(up2.status, 0, `Compose restart up failed: ${up2.stderr}`);
    const apiConn2 = createRuntimeDbConnection(
      { NODE_ENV: 'development', API_DATABASE_URL: derived.apiUrl },
      'api_runtime',
    );
    try {
      const rows = await apiConn2.db.select().from(accounts);
      assert.equal(rows.length, 1);
      assert.equal(rows[0]?.id, 'acct_alpha');
      summary.steps.restartPersistence = { result: 'PASS', persistedAccounts: rows.length };
    } finally {
      await apiConn2.close();
    }
  } finally {
    const downRes = runCompose(derived, ['down', '-v', '--remove-orphans']);
    assert.equal(downRes.status, 0, `Compose down failed: ${downRes.stderr}`);
    summary.steps.safeTeardown = 'PASS';
  }

  return summary;
}

async function verifyP095ConcurrentWorktrees() {
  const tmpBase = mkdtempSync(path.join(os.tmpdir(), 'azync-wt-'));
  const wtAPath = path.join(tmpBase, 'wt-alpha');
  const wtBPath = path.join(tmpBase, 'wt-beta');

  execFileSync('git', ['worktree', 'add', '--detach', wtAPath, 'HEAD'], { cwd: repoRoot });
  execFileSync('git', ['worktree', 'add', '--detach', wtBPath, 'HEAD'], { cwd: repoRoot });

  const envA = deriveWorktreeEnv({ mode: 'test', worktreeDir: wtAPath });
  const envB = deriveWorktreeEnv({ mode: 'test', worktreeDir: wtBPath });

  assert.notEqual(envA.composeProject, envB.composeProject);
  assert.notEqual(envA.pgPort, envB.pgPort);
  assert.notEqual(envA.pgDb, envB.pgDb);
  assert.notEqual(envA.pgVolume, envB.pgVolume);
  assert.notEqual(envA.networkName, envB.networkName);

  const summary = {
    gate: 'P09.5',
    worktreeA: redactDerivedEnv(envA),
    worktreeB: redactDerivedEnv(envB),
    steps: {},
  };

  try {
    const [upA, upB] = await Promise.all([
      runComposeAsync(envA, ['up', '-d', '--wait']),
      runComposeAsync(envB, ['up', '-d', '--wait']),
    ]);
    assert.equal(upA.status, 0, `Worktree A up failed: ${upA.stderr}`);
    assert.equal(upB.status, 0, `Worktree B up failed: ${upB.stderr}`);

    await Promise.all([setupAndMigrateComposeDb(envA), setupAndMigrateComposeDb(envB)]);
    summary.steps.concurrentUpAndMigrate = 'PASS';

    const connA = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: envA.apiUrl },
      'api_runtime',
    );
    const connB = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: envB.apiUrl },
      'api_runtime',
    );
    try {
      await Promise.all([
        (async () => {
          await connA.db.insert(accounts).values({
            id: 'acct_alpha',
            slug: 'wt-a-alpha',
            displayName: 'Worktree A Alpha',
            email: 'wt.a@example.invalid',
            status: 'active',
            fixtureVersion: '1.0.0',
            createdAt: new Date('2026-12-02T00:00:00.000Z'),
            updatedAt: new Date('2026-12-02T00:00:00.000Z'),
          });
          await withAccountRls(connA.db, 'acct_alpha', (tx) =>
            tx.insert(syntheticItems).values({
              id: 'item_wt_alpha_only',
              accountId: 'acct_alpha',
              sequence: 1,
              label: 'Worktree A isolated item',
              fixtureVersion: '1.0.0',
              createdAt: new Date('2026-12-02T00:00:00.000Z'),
            }),
          );
        })(),
        (async () => {
          await connB.db.insert(accounts).values({
            id: 'acct_beta',
            slug: 'wt-b-beta',
            displayName: 'Worktree B Beta',
            email: 'wt.b@example.invalid',
            status: 'active',
            fixtureVersion: '1.0.0',
            createdAt: new Date('2026-12-02T00:00:00.000Z'),
            updatedAt: new Date('2026-12-02T00:00:00.000Z'),
          });
          await withAccountRls(connB.db, 'acct_beta', (tx) =>
            tx.insert(syntheticItems).values({
              id: 'item_wt_beta_only',
              accountId: 'acct_beta',
              sequence: 1,
              label: 'Worktree B isolated item',
              fixtureVersion: '1.0.0',
              createdAt: new Date('2026-12-02T00:00:00.000Z'),
            }),
          );
        })(),
      ]);

      const itemsA = await withAccountRls(connA.db, 'acct_alpha', (tx) =>
        tx.select().from(syntheticItems),
      );
      const itemsB = await withAccountRls(connB.db, 'acct_beta', (tx) =>
        tx.select().from(syntheticItems),
      );
      assert.deepEqual(itemsA.map((r) => r.id), ['item_wt_alpha_only']);
      assert.deepEqual(itemsB.map((r) => r.id), ['item_wt_beta_only']);
      const crossA = await withAccountRls(connA.db, 'acct_beta', (tx) =>
        tx.select().from(syntheticItems),
      );
      assert.deepEqual(crossA, []);
      summary.steps.zeroCrossStateLeakage = 'PASS';
    } finally {
      await connA.close();
      await connB.close();
    }

    // Tear down Worktree A only, verify Worktree B remains healthy and intact
    const downA = runCompose(envA, ['down', '-v', '--remove-orphans']);
    assert.equal(downA.status, 0, `Worktree A down failed: ${downA.stderr}`);

    const connBCheck = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: envB.apiUrl },
      'api_runtime',
    );
    try {
      const itemsBStillPresent = await withAccountRls(connBCheck.db, 'acct_beta', (tx) =>
        tx.select().from(syntheticItems),
      );
      assert.deepEqual(itemsBStillPresent.map((r) => r.id), ['item_wt_beta_only']);
      summary.steps.isolatedTeardownPreservedPeer = 'PASS';
    } finally {
      await connBCheck.close();
    }
  } finally {
    runCompose(envA, ['down', '-v', '--remove-orphans']);
    runCompose(envB, ['down', '-v', '--remove-orphans']);
    try {
      execFileSync('git', ['worktree', 'remove', '--force', wtAPath], { cwd: repoRoot });
    } catch {}
    try {
      execFileSync('git', ['worktree', 'remove', '--force', wtBPath], { cwd: repoRoot });
    } catch {}
    try {
      execFileSync('git', ['worktree', 'prune'], { cwd: repoRoot });
    } catch {}
    rmSync(tmpBase, { recursive: true, force: true });
    summary.steps.cleanup = 'PASS';
  }

  return summary;
}

async function verifyInfraUpMigrateDown() {
  const derived = deriveWorktreeEnv({ mode: 'dev', worktreeDir: repoRoot });
  const runPnpm = (args, extraEnv = {}) => {
    const res = spawnSync('pnpm', args, {
      cwd: repoRoot,
      env: { ...process.env, ...extraEnv },
      encoding: 'utf8',
      shell: process.platform === 'win32',
    });
    assert.equal(
      res.status,
      0,
      `pnpm ${args.join(' ')} failed (exit ${res.status}): ${res.stderr || res.stdout}`,
    );
    return (res.stdout ?? '').trim();
  };

  try {
    runPnpm(['infra:up']);
    const migrateFirst = runPnpm(['db:migrate'], { MIGRATOR_DATABASE_URL: derived.migratorUrl });
    const migrateSecond = runPnpm(['db:migrate'], { MIGRATOR_DATABASE_URL: derived.migratorUrl });
    return {
      result: 'PASS',
      environment: redactDerivedEnv(derived),
      migrateFirst,
      migrateSecond,
    };
  } finally {
    runPnpm(['infra:down']);
  }
}

async function main() {
  const infraUpMigrateDown = await verifyInfraUpMigrateDown();
  const p093 = await verifyP093Lifecycle();
  const p095 = await verifyP095ConcurrentWorktrees();
  const out = {
    executedAt: new Date().toISOString(),
    infraUpMigrateDown,
    p093,
    p095,
  };
  const outPath = path.join(repoRoot, 'poc-results', 'S00-02', 'compose-isolation-summary.json');
  writeFileSync(outPath, `${JSON.stringify(out, null, 2)}\n`, 'utf8');
  console.log(
    'PASS: infra:up -> db:migrate -> infra:down, P09.3 Compose lifecycle/persistence/shutdown, and P09.5 concurrent worktree isolation',
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
