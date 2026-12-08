import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  accounts,
  createRuntimeDbConnection,
  discoveryRuns,
  jobObservations,
  jobPostings,
  jobSources,
  withAccountRls,
} from '@azync/database';
import { GuardedDiscoveryFetcher } from '@azync/browser-sandbox';
import {
  evaluateP01,
  evaluateP02,
  JobDiscoveryRunner,
  PgJobDiscoveryRepository,
  SourceRightsRegistry,
  type AnnotatedCandidateTruth,
} from '@azync/job-discovery';
import {
  startLocalJobFixtureServer,
  type FixturePageSpec,
  type LocalJobFixtureServer,
} from '../fixtures/jobs/fixture-server.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const composeFile = path.join(repoRoot, 'infra', 'docker', 'compose.sandbox.yml');
const projectName = `azync-s00-07-${process.pid}`;

const fixturePath = path.resolve(repoRoot, 'tests/fixtures/jobs/jobs-fixtures.v1.json');
const fixtureData = JSON.parse(readFileSync(fixturePath, 'utf8')) as {
  seed: number;
  paidProviderCalls: number;
  pages: FixturePageSpec[];
};

const composeEnv: NodeJS.ProcessEnv = {
  ...process.env,
  AZYNC_SANDBOX_IMAGE: 'azync-browser-sandbox:s00-07',
  AZYNC_SANDBOX_DATA_NETWORK: `${projectName}_data`,
  AZYNC_SANDBOX_DISCOVERY_NETWORK: `${projectName}_discovery`,
  AZYNC_SANDBOX_RENDERER_NETWORK: `${projectName}_renderer`,
  AZYNC_SANDBOX_PG_DB: 'azync_sandbox_db',
};

async function runCompose(
  args: string[],
  timeoutMs = 180_000,
): Promise<{ stdout: string; stderr: string }> {
  return execFileAsync('docker', ['compose', '-p', projectName, '-f', composeFile, ...args], {
    cwd: repoRoot,
    env: composeEnv,
    timeout: timeoutMs,
    maxBuffer: 15 * 1024 * 1024,
  });
}

async function execInDiscoverySandboxWithStdin(
  script: string,
  stdinPayload: string,
  timeoutMs = 90_000,
): Promise<{ stdout: string; stderr: string }> {
  const { spawn } = await import('node:child_process');
  return new Promise((resolve, reject) => {
    const child = spawn(
      'docker',
      [
        'compose',
        '-p',
        projectName,
        '-f',
        composeFile,
        'exec',
        '-T',
        'discovery-sandbox',
        'node',
        '--input-type=module',
        '-e',
        script,
      ],
      { cwd: repoRoot, env: composeEnv },
    );

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`discovery-sandbox exec timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    child.stdout.on('data', (c: Buffer) => stdoutChunks.push(c));
    child.stderr.on('data', (c: Buffer) => stderrChunks.push(c));
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      const stdout = Buffer.concat(stdoutChunks).toString('utf8');
      const stderr = Buffer.concat(stderrChunks).toString('utf8');
      if (code !== 0) {
        reject(new Error(`discovery-sandbox exited ${code}: ${stderr || stdout}`));
        return;
      }
      resolve({ stdout, stderr });
    });

    child.stdin.write(stdinPayload);
    child.stdin.end();
  });
}

describe('S00-07 Job Discovery Integration (Local 127.0.0.1 + Docker Chromium + Testcontainers PG)', () => {
  let pgHarness: IsolatedPostgresHarness;
  let server: LocalJobFixtureServer;

  beforeAll(async () => {
    await runCompose(['build', 'discovery-sandbox'], 300_000);
    await runCompose(['up', '-d', '--wait'], 180_000);
    pgHarness = await startIsolatedPostgres();
    server = await startLocalJobFixtureServer(fixtureData.pages);
  }, 360_000);

  afterAll(async () => {
    await server?.close().catch(() => {});
    await pgHarness?.stop().catch(() => {});
    await runCompose(['down', '-v', '--remove-orphans'], 120_000).catch(() => {});
  }, 120_000);

  it('executes 100-URL discovery with real Docker Chromium SPA hydration and persists to PostgreSQL as worker_runtime', async () => {
    const hostFetcher = new GuardedDiscoveryFetcher({
      authorizedFixtureAllowlist: [`127.0.0.1:${server.port}`],
    });

    const registry = new SourceRightsRegistry();
    const runner = new JobDiscoveryRunner({
      registry,
      fetcher: hostFetcher,
      now: () => new Date('2026-12-05T12:00:00Z'),
      browserFetcher: async (url) => {
        const fetched = await hostFetcher.fetch(url);
        const rawHtml = fetched.body.toString('utf8');
        const renderScript = `
          import fs from 'node:fs';
          import http from 'node:http';
          import { once } from 'node:events';
          import { IsolatedBrowserRunner } from '/app/dist/index.js';

          const rawHtml = fs.readFileSync(0, 'utf8');
          const localServer = http.createServer((_req, res) => {
            res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
            res.end(rawHtml);
          });
          localServer.listen(0, '127.0.0.1');
          await once(localServer, 'listening');
          const port = localServer.address().port;

          const browserRunner = new IsolatedBrowserRunner({
            mode: 'discovery',
            chromiumArgs: [],
            authorizedFixtureAllowlist: ['127.0.0.1:' + port],
          });

          const { result } = await browserRunner.runSession(async (page) => {
            await page.goto('http://127.0.0.1:' + port + '/spa', { waitUntil: 'load' });
            return await page.content();
          });

          localServer.close();
          process.stdout.write(result);
        `;
        const { stdout } = await execInDiscoverySandboxWithStdin(renderScript, rawHtml);
        return {
          status: fetched.status,
          headers: fetched.headers,
          html: stdout,
          finalUrl: fetched.finalUrl,
        };
      },
    });

    const candidates = fixtureData.pages.map((p) => ({
      candidateId: p.candidateId,
      queryId: p.queryId,
      sourceKey: p.sourceKey,
      url: `${server.baseUrl}${p.path}`,
    }));

    const truths: AnnotatedCandidateTruth[] = fixtureData.pages.map((p) => ({
      candidateId: p.candidateId,
      queryId: p.queryId,
      sourceKey: p.sourceKey,
      eligibleForRead: p.eligibleForRead,
      expectedOutcome: p.expectedOutcome,
      relevantToQuery: p.relevantToQuery,
      expectedFields: p.expectedFields,
    }));

    const run = await runner.runBatch(candidates, 'run_s00_07_int_1');
    const p01 = evaluateP01(run, registry, truths);
    const p02 = evaluateP02(run, truths);

    expect(p01.totalQueries).toBe(5);
    expect(p01.totalUniqueActiveYield).toBe(65);
    expect(p01.overallRelevanceRate).toBe(1);
    expect(p01.costUsd).toBe(0);
    expect(p02.eligibleReadRate).toBe(1);
    expect(p02.annotatedFieldAccuracy).toBe(1);
    expect(p02.provenanceRate).toBe(1);
    expect(p02.fabricatedJdCount).toBe(0);
    expect(p02.expiredCount).toBe(10);
    expect(p02.blockedCount).toBe(12);
    expect(p02.missingCount).toBe(3);

    // Persist using non-owner worker_runtime role (NOSUPERUSER)
    const workerConn = createRuntimeDbConnection(
      { WORKER_DATABASE_URL: pgHarness.urls.workerRuntime },
      'worker_runtime',
    );
    try {
      await seedSyntheticAccounts(workerConn.db);
      const [seededAcct] = await workerConn.db.select().from(accounts).limit(1);
      const accountId = seededAcct!.id;
      const repo = new PgJobDiscoveryRepository(workerConn.db);
      await repo.syncSources(registry, new Date('2026-12-05T12:00:00Z'));
      await repo.persistRun({
        accountId,
        queryMatrixVersion: 's00-07-v1',
        run,
      });

      const savedSources = await workerConn.db.select().from(jobSources);
      const savedRuns = await withAccountRls(workerConn.db, accountId, (tx) =>
        tx
          .select()
          .from(discoveryRuns)
          .where(eq(discoveryRuns.id, run.runId)),
      );
      const savedPostings = await workerConn.db.select().from(jobPostings);
      const savedObs = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
        tx
          .select()
          .from(jobObservations)
          .where(eq(jobObservations.discoveryRunId, run.runId)),
      );

      expect(savedSources.length).toBe(4);
      expect(savedRuns[0]?.uniqueActiveCount).toBe(65);
      expect(savedRuns[0]?.blockedCount).toBe(12);
      expect(savedRuns[0]?.expiredCount).toBe(10);
      expect(savedRuns[0]?.missingCount).toBe(3);
      expect(savedPostings.length).toBe(75); // 65 active + 10 expired
      expect(savedObs.length).toBe(100);

      // Consecutive and concurrent persistRun calls on overlapping canonicalUrls must merge without 23505
      const firstPosting = run.postings[0]!;
      const makeOverlapRun = (runIdSuffix: string, obsIdSuffix: string) => ({
        ...run,
        runId: `run_s00_07_overlap_${runIdSuffix}`,
        postings: [
          {
            ...firstPosting,
            postingId: `job_overlap_${runIdSuffix}`,
            mergedFromCount: 1,
            observationIds: [`obs_overlap_${obsIdSuffix}`],
          },
        ],
        observations: [
          {
            ...run.observations.find((o) => o.posting?.canonicalUrl === firstPosting.canonicalUrl)!,
            observationId: `obs_overlap_${obsIdSuffix}`,
            candidateId: `cand_overlap_${obsIdSuffix}`,
            posting: {
              ...run.observations.find((o) => o.posting?.canonicalUrl === firstPosting.canonicalUrl)!.posting!,
              postingId: `job_overlap_${runIdSuffix}`,
            },
          },
        ],
      });

      await Promise.all([
        repo.persistRun({
          accountId,
          queryMatrixVersion: 's00-07-v1',
          run: makeOverlapRun('c1', 'c1'),
        }),
        repo.persistRun({
          accountId,
          queryMatrixVersion: 's00-07-v1',
          run: makeOverlapRun('c2', 'c2'),
        }),
      ]);

      const [mergedPosting] = await workerConn.db
        .select()
        .from(jobPostings)
        .where(eq(jobPostings.canonicalUrl, firstPosting.canonicalUrl));
      expect(mergedPosting?.mergedFromCount).toBe(firstPosting.mergedFromCount + 2);
    } finally {
      await workerConn.pool.end();
    }
  }, 300_000);
});
