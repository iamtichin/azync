import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  auditEvents,
  createRuntimeDbConnection,
  cvArtifacts,
  cvDrafts,
  cvRevisions,
  documentKits,
  jobRuns,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import {
  assembleDocumentKit,
  computeSnapshotChecksum,
  LocalPrivateArtifactStorage,
  renderCvHtml,
  sha256Hex,
  verifyPopplerOutputs,
  type CvPdfRendererPort,
  type CvProfileInput,
  type CvRenderSnapshotInput,
} from '@azync/cv-renderer';
import {
  createRuntimePgBoss,
  DEFAULT_JOB_QUEUE,
  initializePgbossAsMigrator,
  type PgBoss,
} from '@azync/jobs';
import { CvRenderWorker, enqueueCvRenderJob } from '../../apps/worker/src/documents/index.js';
import { ControlledClock } from '../support/clock.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const composeFile = path.join(repoRoot, 'infra', 'docker', 'compose.sandbox.yml');
const projectName = `azync-s00-10-${process.pid}`;

const fixturePath = path.resolve(repoRoot, 'tests/fixtures/cv/cv-fixtures.v1.json');
const fixtures = JSON.parse(readFileSync(fixturePath, 'utf8')) as {
  preRunTargets: {
    singlePagePdfRenderMsMax: number;
    multiPagePdfRenderMsMax: number;
    singlePageSessionLatencyMsMax: number;
    multiPageSessionLatencyMsMax: number;
    chromiumRendererRssMbMax: number;
    popplerInspectLatencyMsMax: number;
  };
  normalVietnameseProfile: CvProfileInput;
  minimalMissingSectionsProfile: CvProfileInput;
  longMultiPageProfile: CvProfileInput;
  hostileInputProfile: CvProfileInput;
};

const composeEnv: NodeJS.ProcessEnv = {
  ...process.env,
  AZYNC_SANDBOX_IMAGE: 'azync-browser-sandbox:s00-10',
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

async function execInPdfSandboxWithStdin(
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
        'pdf-renderer-sandbox',
        'node',
        '--input-type=module',
        '-e',
        script,
      ],
      { cwd: repoRoot, env: composeEnv, stdio: ['pipe', 'pipe', 'pipe'] },
    );
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`Sandbox exec timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => {
      stdout += d.toString();
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`Sandbox exec exited with ${code}: ${stderr}`));
      } else {
        resolve({ stdout, stderr });
      }
    });
    child.stdin.write(stdinPayload);
    child.stdin.end();
  });
}

interface SandboxRenderAndPopplerResult {
  pdfBase64: string;
  byteSize: number;
  pdfRenderDurationMs: number;
  sessionDurationMs: number;
  popplerDurationMs: number;
  rssMb: number;
  blockedRequests: Array<{ url: string; reason: string }>;
  pdfinfoOut: string;
  pdffontsOut: string;
  pdftotextOut: string;
  rasterizedPages: number;
}

async function renderAndInspectInDockerSandbox(
  html: string,
): Promise<SandboxRenderAndPopplerResult> {
  const script = `
    import fs from 'node:fs';
    import path from 'node:path';
    import os from 'node:os';
    import { execFileSync } from 'node:child_process';
    import { IsolatedBrowserRunner } from '/app/dist/index.js';

    const html = fs.readFileSync(0, 'utf8');
    const runner = new IsolatedBrowserRunner({ mode: 'pdf-renderer', chromiumArgs: [] });
    const sessionStart = Date.now();
    let pdfRenderDurationMs = 0;
    const { result: pdfBuffer, audit } = await runner.runSession(async (page) => {
      const pdfRenderStart = Date.now();
      await page.setContent(html, { waitUntil: 'load' });
      const buf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
      pdfRenderDurationMs = Date.now() - pdfRenderStart;
      return buf;
    });
    const sessionDurationMs = Date.now() - sessionStart;

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'poppler-'));
    const pdfPath = path.join(tmpDir, 'out.pdf');
    fs.writeFileSync(pdfPath, pdfBuffer);
    const popStart = Date.now();
    const pdfinfoOut = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8' });
    const pdffontsOut = execFileSync('pdffonts', [pdfPath], { encoding: 'utf8' });
    const pdftotextOut = execFileSync('pdftotext', ['-enc', 'UTF-8', pdfPath, '-'], { encoding: 'utf8' });
    execFileSync('pdftoppm', ['-png', '-r', '100', pdfPath, path.join(tmpDir, 'page')]);
    const popplerDurationMs = Date.now() - popStart;
    const rasterizedPages = fs.readdirSync(tmpDir).filter((f) => f.startsWith('page-') && f.endsWith('.png')).length;
    fs.rmSync(tmpDir, { recursive: true, force: true });

    const rssMb = Math.round((process.memoryUsage().rss / (1024 * 1024)) * 100) / 100;
    console.log(JSON.stringify({
      pdfBase64: pdfBuffer.toString('base64'),
      byteSize: pdfBuffer.byteLength,
      pdfRenderDurationMs,
      sessionDurationMs,
      popplerDurationMs,
      rssMb,
      blockedRequests: audit.blockedRequests,
      pdfinfoOut,
      pdffontsOut,
      pdftotextOut,
      rasterizedPages,
    }));
  `;
  const { stdout } = await execInPdfSandboxWithStdin(script, html);
  return JSON.parse(stdout.trim()) as SandboxRenderAndPopplerResult;
}

describe('S00-10 Real Docker Chromium + Poppler & PostgreSQL Worker Integration (P05, P10.8)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let workerConn: DbConnection;
  let apiBoss: PgBoss;
  let workerBoss: PgBoss;
  let storageDir: string;
  let storage: LocalPrivateArtifactStorage;
  const clock = new ControlledClock('2026-12-04T16:30:00.000Z');

  beforeAll(async () => {
    storageDir = mkdtempSync(path.join(os.tmpdir(), 'azync-s00-10-artifacts-'));
    storage = new LocalPrivateArtifactStorage(storageDir);

    await runCompose(['build', 'pdf-renderer-sandbox'], 300_000);
    await runCompose(['up', '-d', '--wait', 'pdf-renderer-sandbox'], 180_000);

    harness = await startIsolatedPostgres();
    await initializePgbossAsMigrator(harness.urls.migrator, {
      queues: [{ name: DEFAULT_JOB_QUEUE }],
    });

    apiConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: harness.urls.apiRuntime },
      'api_runtime',
    );
    workerConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', WORKER_DATABASE_URL: harness.urls.workerRuntime },
      'worker_runtime',
    );

    await seedSyntheticAccounts(apiConn.db, clock);

    apiBoss = createRuntimePgBoss(harness.urls.apiRuntime);
    workerBoss = createRuntimePgBoss(harness.urls.workerRuntime);
    await apiBoss.start();
    await workerBoss.start();
  }, 360_000);

  afterAll(async () => {
    await workerBoss?.stop().catch(() => {});
    await apiBoss?.stop().catch(() => {});
    await workerConn?.close().catch(() => {});
    await apiConn?.close().catch(() => {});
    await harness?.stop().catch(() => {});
    await runCompose(['down', '-v', '--remove-orphans'], 120_000).catch(() => {});
    rmSync(storageDir, { recursive: true, force: true });
  }, 120_000);

  it('renders both fixed templates, long multi-page VI CV, missing sections, and escaped hostile input inside isolated pdf-renderer-sandbox with Poppler verification (P05, P10.8)', async () => {
    const cases: Array<{
      name: string;
      snapshot: CvRenderSnapshotInput;
      expectedSnippets: string[];
      forbiddenSubstrings?: string[];
      minPages: number;
      maxPdfRenderMs: number;
      maxSessionMs: number;
    }> = [
      {
        name: 'classic_normal_vi',
        snapshot: {
          templateId: 'classic_placeholder_v1',
          templateVersion: '1.0.0',
          revisionNumber: 1,
          profile: fixtures.normalVietnameseProfile,
        },
        expectedSnippets: [
          'Nguyễn Minh Quân',
          'Kỹ sư Phần mềm Backend',
          'Thành phố Hồ Chí Minh, Việt Nam',
          'Đại học Bách khoa',
        ],
        minPages: 1,
        maxPdfRenderMs: fixtures.preRunTargets.singlePagePdfRenderMsMax,
        maxSessionMs: fixtures.preRunTargets.singlePageSessionLatencyMsMax,
      },
      {
        name: 'modern_normal_vi',
        snapshot: {
          templateId: 'modern_placeholder_v1',
          templateVersion: '1.0.0',
          revisionNumber: 1,
          profile: fixtures.normalVietnameseProfile,
        },
        expectedSnippets: ['Nguyễn Minh Quân', 'Kinh nghiệm làm việc'],
        minPages: 1,
        maxPdfRenderMs: fixtures.preRunTargets.singlePagePdfRenderMsMax,
        maxSessionMs: fixtures.preRunTargets.singlePageSessionLatencyMsMax,
      },
      {
        name: 'long_multipage_vi',
        snapshot: {
          templateId: 'classic_placeholder_v1',
          templateVersion: '1.0.0',
          revisionNumber: 2,
          profile: fixtures.longMultiPageProfile,
        },
        expectedSnippets: [
          'Lê Hoàng Phúc',
          'Kiến trúc sư Hệ thống Chính',
          'Thạc sĩ An toàn Thông tin',
        ],
        minPages: 2,
        maxPdfRenderMs: fixtures.preRunTargets.multiPagePdfRenderMsMax,
        maxSessionMs: fixtures.preRunTargets.multiPageSessionLatencyMsMax,
      },
      {
        name: 'missing_optional_sections',
        snapshot: {
          templateId: 'modern_placeholder_v1',
          templateVersion: '1.0.0',
          revisionNumber: 1,
          profile: fixtures.minimalMissingSectionsProfile,
        },
        expectedSnippets: ['Trần Thị Bảo Ngọc', 'Quản lý dự án'],
        forbiddenSubstrings: ['Kinh nghiệm làm việc', 'Học vấn'],
        minPages: 1,
        maxPdfRenderMs: fixtures.preRunTargets.singlePagePdfRenderMsMax,
        maxSessionMs: fixtures.preRunTargets.singlePageSessionLatencyMsMax,
      },
      {
        name: 'hostile_escaped_input',
        snapshot: {
          templateId: 'classic_placeholder_v1',
          templateVersion: '1.0.0',
          revisionNumber: 1,
          profile: fixtures.hostileInputProfile,
        },
        expectedSnippets: ['Phạm Văn An', '<script>alert(1)</script>'],
        minPages: 1,
        maxPdfRenderMs: fixtures.preRunTargets.singlePagePdfRenderMsMax,
        maxSessionMs: fixtures.preRunTargets.singlePageSessionLatencyMsMax,
      },
    ];

    const caseMetrics: Array<{
      name: string;
      templateId: string;
      pages: number;
      rasterizedPages: number;
      byteSize: number;
      pdfRenderDurationMs: number;
      sessionDurationMs: number;
      popplerDurationMs: number;
      rssMb: number;
    }> = [];

    for (const tc of cases) {
      const htmlRes = renderCvHtml(tc.snapshot);
      const sandboxRes = await renderAndInspectInDockerSandbox(htmlRes.html);
      const pdfBuf = Buffer.from(sandboxRes.pdfBase64, 'base64');

      expect(pdfBuf.subarray(0, 4).toString('ascii')).toBe('%PDF');
      expect(sandboxRes.pdfRenderDurationMs).toBeLessThanOrEqual(tc.maxPdfRenderMs);
      expect(sandboxRes.sessionDurationMs).toBeLessThanOrEqual(tc.maxSessionMs);
      expect(sandboxRes.popplerDurationMs).toBeLessThanOrEqual(
        fixtures.preRunTargets.popplerInspectLatencyMsMax,
      );
      expect(sandboxRes.rssMb).toBeLessThanOrEqual(fixtures.preRunTargets.chromiumRendererRssMbMax);
      expect(sandboxRes.blockedRequests).toEqual([]);

      const poppler = verifyPopplerOutputs({
        pdfinfoOut: sandboxRes.pdfinfoOut,
        pdffontsOut: sandboxRes.pdffontsOut,
        pdftotextOut: sandboxRes.pdftotextOut,
        expectedSnippets: tc.expectedSnippets,
        ...(tc.forbiddenSubstrings ? { forbiddenSubstrings: tc.forbiddenSubstrings } : {}),
        minPages: tc.minPages,
        rasterizedPages: sandboxRes.rasterizedPages,
      });

      expect(
        poppler.passed,
        `Poppler failed for ${tc.name}: ${JSON.stringify({
          pdfinfo: poppler.pdfinfo,
          fontsCount: poppler.fonts.length,
          allFontsEmbedded: poppler.allFontsEmbedded,
          allFontsUnicode: poppler.allFontsUnicode,
          hasReplacementGlyphs: poppler.hasReplacementGlyphs,
          missingSnippets: poppler.missingSnippets,
          forbiddenHits: poppler.forbiddenHits,
          pdffontsOut: sandboxRes.pdffontsOut,
        })}`,
      ).toBe(true);
      expect(poppler.allFontsEmbedded).toBe(true);
      expect(poppler.allFontsUnicode).toBe(true);
      expect(poppler.hasReplacementGlyphs).toBe(false);
      expect(poppler.pdfinfo.pages).toBeGreaterThanOrEqual(tc.minPages);
      expect(poppler.rasterizedPages).toBe(poppler.pdfinfo.pages);

      caseMetrics.push({
        name: tc.name,
        templateId: tc.snapshot.templateId,
        pages: poppler.pdfinfo.pages,
        rasterizedPages: poppler.rasterizedPages ?? 0,
        byteSize: sandboxRes.byteSize,
        pdfRenderDurationMs: sandboxRes.pdfRenderDurationMs,
        sessionDurationMs: sandboxRes.sessionDurationMs,
        popplerDurationMs: sandboxRes.popplerDurationMs,
        rssMb: sandboxRes.rssMb,
      });
    }
    console.info('[S00-10_METRICS]', JSON.stringify(caseMetrics));
  }, 180_000);

  it('enforces idempotent pg-boss render commit, same-snapshot preview/export, storage/DB rollback, BOLA, and deletion purge (P05)', async () => {
    const now = clock.now();
    const kit = assembleDocumentKit({
      kitId: 'kit_int_1',
      accountId: 'acct_alpha',
      targetRole: 'Backend Engineer',
      targetCompany: 'Azync Synthetic',
      verifiedEvidence: [
        {
          evidenceId: 'ev_pg_1',
          source: 'profile',
          factKey: 'pg_queue',
          excerpt: 'Durable PostgreSQL queues',
          verified: true,
        },
      ],
      claims: [
        {
          claimId: 'claim_int_1',
          section: 'experience',
          statement: 'Vận hành hàng đợi PostgreSQL an toàn.',
          evidenceIds: ['ev_pg_1'],
        },
      ],
    });

    await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.insert(documentKits).values({
        id: kit.kitId,
        accountId: 'acct_alpha',
        jobRunId: null,
        targetRole: kit.targetRole,
        targetCompany: kit.targetCompany,
        verifiedEvidence: kit.verifiedEvidence,
        claims: kit.claims,
        kitChecksum: kit.kitChecksum,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      }),
    );

    const snapshotAlpha: CvRenderSnapshotInput = {
      templateId: 'classic_placeholder_v1',
      templateVersion: '1.0.0',
      revisionNumber: 1,
      profile: fixtures.normalVietnameseProfile,
      kit: {
        kitId: kit.kitId,
        targetRole: kit.targetRole,
        targetCompany: kit.targetCompany,
        claims: kit.claims,
        kitChecksum: kit.kitChecksum,
      },
    };
    const alphaChecksum = computeSnapshotChecksum(snapshotAlpha);

    await withAccountRls(apiConn.db, 'acct_alpha', async (tx) => {
      await tx.insert(cvDrafts).values({
        id: 'draft_alpha_1',
        accountId: 'acct_alpha',
        templateId: 'classic_placeholder_v1',
        templateVersion: '1.0.0',
        title: 'Alpha CV',
        profileData: fixtures.normalVietnameseProfile,
        revisionCounter: 1,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      });

      await tx.insert(cvRevisions).values({
        id: 'rev_alpha_1',
        draftId: 'draft_alpha_1',
        accountId: 'acct_alpha',
        kitId: kit.kitId,
        jobRunId: null,
        revisionNumber: 1,
        templateId: 'classic_placeholder_v1',
        templateVersion: '1.0.0',
        snapshotData: snapshotAlpha,
        snapshotChecksum: alphaChecksum,
        approvalVersion: 1,
        consentVersion: 1,
        isApproved: true,
        deletedAt: null,
        createdAt: now,
      });
    });

    // Real sandbox renderer adapter
    const dockerRenderer: CvPdfRendererPort = {
      async renderPdf(snapshot) {
        const htmlRes = renderCvHtml(snapshot);
        const sandboxRes = await renderAndInspectInDockerSandbox(htmlRes.html);
        const pdfBuffer = Buffer.from(sandboxRes.pdfBase64, 'base64');
        return {
          pdfBuffer,
          pdfChecksum: sha256Hex(pdfBuffer),
          snapshotChecksum: htmlRes.snapshotChecksum,
          templateId: htmlRes.templateId,
          templateVersion: htmlRes.templateVersion,
          revisionNumber: htmlRes.revisionNumber,
          blockedRequests: sandboxRes.blockedRequests,
          renderDurationMs: sandboxRes.pdfRenderDurationMs,
        };
      },
    };

    const worker = new CvRenderWorker(workerConn.db, storage, dockerRenderer);

    // 1. Simulated storage failure leaves zero orphan DB rows or temp files
    const failEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-fail-store',
      approvalVersion: 1,
      consentVersion: 1,
      now,
    });
    await expect(
      worker.processRenderJob({
        jobRunId: failEnqueue.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        idempotencyKey: 'render-alpha-fail-store',
        leaseOwner: 'worker-1',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        simulateStorageFailure: true,
        now,
      }),
    ).rejects.toThrow(/Simulated storage write failure/);
    expect(storage.listTempFiles('acct_alpha')).toEqual([]);
    const rowsAfterStoreFail = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(cvArtifacts)
        .where(eq(cvArtifacts.revisionId, 'rev_alpha_1')),
    );
    expect(rowsAfterStoreFail).toHaveLength(0);

    // 1b. Simulated DB failure after storage write rolls back artifact blob cleanly
    const dbFailEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-fail-db',
      approvalVersion: 1,
      consentVersion: 1,
      now,
    });
    await expect(
      worker.processRenderJob({
        jobRunId: dbFailEnqueue.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        idempotencyKey: 'render-alpha-fail-db',
        leaseOwner: 'worker-1',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        simulateDbFailureAfterStorage: true,
        now,
      }),
    ).rejects.toThrow(/Simulated DB failure after storage write/);
    expect(storage.listTempFiles('acct_alpha')).toEqual([]);
    const rowsAfterDbFail = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(cvArtifacts)
        .where(eq(cvArtifacts.revisionId, 'rev_alpha_1')),
    );
    expect(rowsAfterDbFail).toHaveLength(0);

    // 1c. Stale approvalVersion rejected before render/commit
    const staleEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-stale-approval',
      approvalVersion: 2,
      consentVersion: 1,
      now,
    });
    await expect(
      worker.processRenderJob({
        jobRunId: staleEnqueue.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        idempotencyKey: 'render-alpha-stale-approval',
        leaseOwner: 'worker-1',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 2,
        expectedConsentVersion: 1,
        pageCount: 1,
        now,
      }),
    ).rejects.toThrow(/Stale CV revision approvalVersion/);

    // 1d. Stale consentVersion rejected before render/commit
    const staleConsentEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-stale-consent',
      approvalVersion: 1,
      consentVersion: 2,
      now,
    });
    await expect(
      worker.processRenderJob({
        jobRunId: staleConsentEnqueue.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        idempotencyKey: 'render-alpha-stale-consent',
        leaseOwner: 'worker-1',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 2,
        pageCount: 1,
        now,
      }),
    ).rejects.toThrow(/Stale CV revision consentVersion/);

    // 1e. Mid-render consent revocation before commit rejects and leaves zero PDF on disk
    const midRevokeEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-mid-revoke',
      approvalVersion: 1,
      consentVersion: 1,
      now,
    });
    const revokingWorker = new CvRenderWorker(workerConn.db, storage, {
      async renderPdf(snapshot) {
        const res = await dockerRenderer.renderPdf(snapshot);
        await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
          tx
            .update(jobRuns)
            .set({ consentRevokedAt: now, updatedAt: now })
            .where(eq(jobRuns.id, midRevokeEnqueue.jobRun.id)),
        );
        return res;
      },
    });
    await expect(
      revokingWorker.processRenderJob({
        jobRunId: midRevokeEnqueue.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        idempotencyKey: 'render-alpha-mid-revoke',
        leaseOwner: 'worker-1',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        now,
      }),
    ).rejects.toThrow(/Consent revoked before artifact commit/);
    expect(storage.listTempFiles('acct_alpha')).toEqual([]);
    expect(() => storage.readArtifactVerified('acct_alpha', 'rev_alpha_1', '0'.repeat(64))).toThrow(
      /not found/i,
    );
    const rowsAfterMidRevoke = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(cvArtifacts)
        .where(eq(cvArtifacts.revisionId, 'rev_alpha_1')),
    );
    expect(rowsAfterMidRevoke).toHaveLength(0);

    // 2. Successful enqueue + render commit
    const okEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-ok',
      approvalVersion: 1,
      consentVersion: 1,
      now,
    });
    const firstCommit = await worker.processRenderJob({
      jobRunId: okEnqueue.jobRun.id,
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-ok',
      leaseOwner: 'worker-1',
      leaseDurationMs: 30_000,
      expectedApprovalVersion: 1,
      expectedConsentVersion: 1,
      pageCount: 1,
      now,
    });
    expect(firstCommit.deduplicated).toBe(false);
    expect(firstCommit.artifact.status).toBe('ready');

    // 3. Duplicate redelivery deduplicates without creating duplicate artifact rows and completes leased job_run
    const dupEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-ok-redelivery',
      approvalVersion: 1,
      consentVersion: 1,
      now,
    });
    const secondCommit = await worker.processRenderJob({
      jobRunId: dupEnqueue.jobRun.id,
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      idempotencyKey: 'render-alpha-ok-redelivery',
      leaseOwner: 'worker-2',
      leaseDurationMs: 30_000,
      expectedApprovalVersion: 1,
      expectedConsentVersion: 1,
      pageCount: 1,
      now,
    });
    expect(secondCommit.deduplicated).toBe(true);
    expect(secondCommit.artifact.id).toBe(firstCommit.artifact.id);
    const [dupRunRow] = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(jobRuns)
        .where(eq(jobRuns.id, dupEnqueue.jobRun.id)),
    );
    expect(dupRunRow?.status).toBe('succeeded');

    // 4. Preview and Export serve identical bytes from same approved revision
    const preview = await worker.getArtifactForPreview({
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      expectedTemplateId: 'classic_placeholder_v1',
      expectedTemplateVersion: '1.0.0',
      expectedRevisionNumber: 1,
      expectedSnapshotChecksum: alphaChecksum,
      expectedPdfChecksum: firstCommit.artifact.pdfChecksum,
    });
    const exported = await worker.getArtifactForExport({
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_1',
      expectedTemplateId: 'classic_placeholder_v1',
      expectedTemplateVersion: '1.0.0',
      expectedRevisionNumber: 1,
      expectedSnapshotChecksum: alphaChecksum,
      expectedPdfChecksum: firstCommit.artifact.pdfChecksum,
    });
    expect(preview.pdfBytes.equals(exported.pdfBytes)).toBe(true);

    // 5. Cross-account BOLA rejected with NOT_FOUND
    await expect(
      worker.getArtifactForPreview({
        accountId: 'acct_beta',
        revisionId: 'rev_alpha_1',
        expectedTemplateId: 'classic_placeholder_v1',
        expectedTemplateVersion: '1.0.0',
        expectedRevisionNumber: 1,
        expectedSnapshotChecksum: alphaChecksum,
        expectedPdfChecksum: firstCommit.artifact.pdfChecksum,
      }),
    ).rejects.toThrow(/not found/i);

    // 6. Revision/checksum mismatch rejected with VERSION_CONFLICT
    await expect(
      worker.getArtifactForExport({
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        expectedTemplateId: 'classic_placeholder_v1',
        expectedTemplateVersion: '1.0.0',
        expectedRevisionNumber: 2,
        expectedSnapshotChecksum: alphaChecksum,
        expectedPdfChecksum: firstCommit.artifact.pdfChecksum,
      }),
    ).rejects.toThrow(/does not match/i);

    // 6b. Concurrent render isolation across accounts (acct_alpha rev 2 & acct_beta rev 1)
    const snapshotBeta: CvRenderSnapshotInput = {
      templateId: 'modern_placeholder_v1',
      templateVersion: '1.0.0',
      revisionNumber: 1,
      profile: fixtures.minimalMissingSectionsProfile,
    };
    await withAccountRls(apiConn.db, 'acct_beta', async (tx) => {
      await tx.insert(cvDrafts).values({
        id: 'draft_beta_1',
        accountId: 'acct_beta',
        templateId: 'modern_placeholder_v1',
        templateVersion: '1.0.0',
        title: 'Beta CV',
        profileData: fixtures.minimalMissingSectionsProfile,
        revisionCounter: 1,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      });
      await tx.insert(cvRevisions).values({
        id: 'rev_beta_1',
        draftId: 'draft_beta_1',
        accountId: 'acct_beta',
        kitId: null,
        jobRunId: null,
        revisionNumber: 1,
        templateId: 'modern_placeholder_v1',
        templateVersion: '1.0.0',
        snapshotData: snapshotBeta,
        snapshotChecksum: computeSnapshotChecksum(snapshotBeta),
        approvalVersion: 1,
        consentVersion: 1,
        isApproved: true,
        deletedAt: null,
        createdAt: now,
      });
    });
    const [alpha2Enqueue, beta1Enqueue] = await Promise.all([
      enqueueCvRenderJob(apiConn.db, apiBoss, {
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        idempotencyKey: 'render-alpha-concurrent-dedup',
        approvalVersion: 1,
        consentVersion: 1,
        now,
      }),
      enqueueCvRenderJob(apiConn.db, apiBoss, {
        accountId: 'acct_beta',
        revisionId: 'rev_beta_1',
        idempotencyKey: 'render-beta-concurrent-1',
        approvalVersion: 1,
        consentVersion: 1,
        now,
      }),
    ]);
    const [alphaConcRes, betaConcRes] = await Promise.all([
      worker.processRenderJob({
        jobRunId: alpha2Enqueue.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        idempotencyKey: 'render-alpha-concurrent-dedup',
        leaseOwner: 'worker-c1',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        now,
      }),
      worker.processRenderJob({
        jobRunId: beta1Enqueue.jobRun.id,
        accountId: 'acct_beta',
        revisionId: 'rev_beta_1',
        idempotencyKey: 'render-beta-concurrent-1',
        leaseOwner: 'worker-c2',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        now,
      }),
    ]);
    expect(alphaConcRes.deduplicated).toBe(true);
    expect(betaConcRes.deduplicated).toBe(false);
    expect(betaConcRes.artifact.accountId).toBe('acct_beta');

    // 6c. Post-commit completeJobRun failure preserves committed PDF bytes for preview/export
    const snapshotAlpha2: CvRenderSnapshotInput = {
      templateId: 'modern_placeholder_v1',
      templateVersion: '1.0.0',
      revisionNumber: 2,
      profile: fixtures.normalVietnameseProfile,
    };
    const alpha2Checksum = computeSnapshotChecksum(snapshotAlpha2);
    await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.insert(cvRevisions).values({
        id: 'rev_alpha_2',
        draftId: 'draft_alpha_1',
        accountId: 'acct_alpha',
        kitId: null,
        jobRunId: null,
        revisionNumber: 2,
        templateId: 'modern_placeholder_v1',
        templateVersion: '1.0.0',
        snapshotData: snapshotAlpha2,
        snapshotChecksum: alpha2Checksum,
        approvalVersion: 1,
        consentVersion: 1,
        isApproved: true,
        deletedAt: null,
        createdAt: now,
      }),
    );
    const postCommitFailEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_2',
      idempotencyKey: 'render-alpha-2-complete-fail',
      approvalVersion: 1,
      consentVersion: 1,
      now,
    });
    await expect(
      worker.processRenderJob({
        jobRunId: postCommitFailEnqueue.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_2',
        idempotencyKey: 'render-alpha-2-complete-fail',
        leaseOwner: 'worker-post-fail',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        simulateCompleteJobRunFailure: true,
        now,
      }),
    ).rejects.toThrow(/Simulated completeJobRun failure after commit/);
    const [alpha2Artifact] = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(cvArtifacts)
        .where(eq(cvArtifacts.revisionId, 'rev_alpha_2')),
    );
    expect(alpha2Artifact?.status).toBe('ready');
    const alpha2Preview = await worker.getArtifactForPreview({
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_2',
      expectedTemplateId: 'modern_placeholder_v1',
      expectedTemplateVersion: '1.0.0',
      expectedRevisionNumber: 2,
      expectedSnapshotChecksum: alpha2Checksum,
      expectedPdfChecksum: alpha2Artifact!.pdfChecksum,
    });
    expect(alpha2Preview.pdfBytes.subarray(0, 4).toString('ascii')).toBe('%PDF');

    // 6d. Zombie leaseToken/version rejected without overwriting or purging active artifact
    const snapshotAlpha3: CvRenderSnapshotInput = {
      templateId: 'classic_placeholder_v1',
      templateVersion: '1.0.0',
      revisionNumber: 3,
      profile: fixtures.normalVietnameseProfile,
    };
    const alpha3Checksum = computeSnapshotChecksum(snapshotAlpha3);
    await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.insert(cvRevisions).values({
        id: 'rev_alpha_3',
        draftId: 'draft_alpha_1',
        accountId: 'acct_alpha',
        kitId: null,
        jobRunId: null,
        revisionNumber: 3,
        templateId: 'classic_placeholder_v1',
        templateVersion: '1.0.0',
        snapshotData: snapshotAlpha3,
        snapshotChecksum: alpha3Checksum,
        approvalVersion: 1,
        consentVersion: 1,
        isApproved: true,
        deletedAt: null,
        createdAt: now,
      }),
    );
    const zombieEnqueue = await enqueueCvRenderJob(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_3',
      idempotencyKey: 'render-alpha-3-zombie',
      approvalVersion: 1,
      consentVersion: 1,
      now,
    });
    const zombieWorker = new CvRenderWorker(workerConn.db, storage, {
      async renderPdf(snapshot) {
        const res = await dockerRenderer.renderPdf(snapshot);
        await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
          tx
            .update(jobRuns)
            .set({ leaseToken: 'lease_stolen_by_other_worker', version: 99, updatedAt: now })
            .where(eq(jobRuns.id, zombieEnqueue.jobRun.id)),
        );
        return res;
      },
    });
    await expect(
      zombieWorker.processRenderJob({
        jobRunId: zombieEnqueue.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_3',
        idempotencyKey: 'render-alpha-3-zombie',
        leaseOwner: 'worker-zombie',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        now,
      }),
    ).rejects.toThrow(/Zombie render rejected/);
    const rowsAfterZombie = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(cvArtifacts)
        .where(eq(cvArtifacts.revisionId, 'rev_alpha_3')),
    );
    expect(rowsAfterZombie).toHaveLength(0);

    // 6e. Same-revision concurrent worker race yields one deduplicated:false and one deduplicated:true, both job_runs succeeded
    const [raceEnqueue1, raceEnqueue2] = await Promise.all([
      enqueueCvRenderJob(apiConn.db, apiBoss, {
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_3',
        idempotencyKey: 'render-alpha-3-race-1',
        approvalVersion: 1,
        consentVersion: 1,
        now,
      }),
      enqueueCvRenderJob(apiConn.db, apiBoss, {
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_3',
        idempotencyKey: 'render-alpha-3-race-2',
        approvalVersion: 1,
        consentVersion: 1,
        now,
      }),
    ]);
    const [raceRes1, raceRes2] = await Promise.all([
      worker.processRenderJob({
        jobRunId: raceEnqueue1.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_3',
        idempotencyKey: 'render-alpha-3-race-1',
        leaseOwner: 'worker-race-1',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        now,
      }),
      worker.processRenderJob({
        jobRunId: raceEnqueue2.jobRun.id,
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_3',
        idempotencyKey: 'render-alpha-3-race-2',
        leaseOwner: 'worker-race-2',
        leaseDurationMs: 30_000,
        expectedApprovalVersion: 1,
        expectedConsentVersion: 1,
        pageCount: 1,
        now,
      }),
    ]);
    expect([raceRes1.deduplicated, raceRes2.deduplicated].sort()).toEqual([false, true]);
    expect(raceRes1.artifact.id).toBe(raceRes2.artifact.id);
    const racePreview = await worker.getArtifactForPreview({
      accountId: 'acct_alpha',
      revisionId: 'rev_alpha_3',
      expectedTemplateId: 'classic_placeholder_v1',
      expectedTemplateVersion: '1.0.0',
      expectedRevisionNumber: 3,
      expectedSnapshotChecksum: alpha3Checksum,
      expectedPdfChecksum: raceRes1.artifact.pdfChecksum,
    });
    expect(racePreview.pdfBytes.subarray(0, 4).toString('ascii')).toBe('%PDF');
    const [raceRun1, raceRun2] = await withAccountRls(workerConn.db, 'acct_alpha', async (tx) => {
      const [r1] = await tx.select().from(jobRuns).where(eq(jobRuns.id, raceEnqueue1.jobRun.id));
      const [r2] = await tx.select().from(jobRuns).where(eq(jobRuns.id, raceEnqueue2.jobRun.id));
      return [r1, r2];
    });
    expect(raceRun1?.status).toBe('succeeded');
    expect(raceRun2?.status).toBe('succeeded');

    // 7. Deletion/revocation purge fences future access and removes files
    const purgeResult = await worker.purgeAccountCvData('acct_alpha', now);
    expect(purgeResult.purgedFiles).toBeGreaterThanOrEqual(1);
    await expect(
      worker.getArtifactForPreview({
        accountId: 'acct_alpha',
        revisionId: 'rev_alpha_1',
        expectedTemplateId: 'classic_placeholder_v1',
        expectedTemplateVersion: '1.0.0',
        expectedRevisionNumber: 1,
        expectedSnapshotChecksum: alphaChecksum,
        expectedPdfChecksum: firstCommit.artifact.pdfChecksum,
      }),
    ).rejects.toThrow(/not found/i);

    const audits = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(auditEvents)
        .where(and(eq(auditEvents.accountId, 'acct_alpha'))),
    );
    expect(audits.some((a) => a.action === 'cv.artifact.committed')).toBe(true);
    expect(audits.some((a) => a.action === 'cv.artifact.previewed')).toBe(true);
    expect(audits.some((a) => a.action === 'cv.artifact.exported')).toBe(true);
    expect(audits.some((a) => a.action === 'cv.account.purged')).toBe(true);
  }, 180_000);
});
