import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  accountOnboardingStates,
  careerProfiles,
  createRuntimeDbConnection,
  cvDrafts,
  cvRevisions,
  jobPostings,
  profileExperiences,
  profileProjects,
  profileSkills,
  savedJobs,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import type {
  CareerProfileView,
  JobDetailView,
  JobsListResponse,
  SavedJobMutationResponse,
} from '@azync/contracts';
import { createSafeLogger } from '@azync/observability';
import { PgAuditTrailRepository } from '@azync/security';
import { LocalPrivateArtifactStorage } from '@azync/cv-renderer';
import {
  createAzyncAuth,
  FakeAuthMailer,
  startAzyncApiServer,
} from '../../apps/api/src/auth/index.js';
import { seedDevSyntheticJobsIfEnabled } from '../../apps/api/src/jobs/index.js';
import { NotificationService } from '../../apps/api/src/notifications/index.js';
import {
  AccountDeletionService,
  FakeProcessorDeletionSink,
  FileDeletionTombstoneJournal,
} from '../../apps/api/src/security/index.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S02-01 Career Profile CRUD & DB-First Jobs Read/Save API (PostgreSQL 18.7)', () => {
  let harness: IsolatedPostgresHarness;
  let conn: DbConnection;
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;
  let storageRoot = '';
  const mailer = new FakeAuthMailer();
  const logger = createSafeLogger({
    service: 'api-s02-01-test',
    sink: { write: () => undefined },
  });

  const testSigningKey = ['azync', 's02-01', 'synthetic', 'signing', 'key', '2026'].join('-');
  const alphaEmail = 'alpha.s0201@example.invalid';
  const alphaPass = 'SyntheticAlphaPass!2026';
  const betaEmail = 'beta.s0201@example.invalid';
  const betaPass = 'SyntheticBetaPass!2026';

  let alphaBearer = '';
  let betaBearer = '';
  let alphaAccountId = '';
  let betaAccountId = '';

  async function registerAndVerify(email: string, password: string, name: string): Promise<{
    bearer: string;
    accountId: string;
  }> {
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    expect(signUpRes.status).toBe(200);

    const verifyMail = mailer.getLatest('verification', email);
    expect(verifyMail?.token).toBeTruthy();

    const verifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifyMail!.token!)}`,
      { method: 'GET', redirect: 'manual' },
    );
    expect([200, 302]).toContain(verifyRes.status);

    const signInRes = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    expect(signInRes.status).toBe(200);
    const signInBody = (await signInRes.json()) as { token?: string };
    const bearer = signInBody.token ?? '';
    expect(bearer.length).toBeGreaterThan(10);

    const meRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${bearer}` },
    });
    expect(meRes.status).toBe(200);
    const meBody = (await meRes.json()) as { accountId: string };
    return { bearer, accountId: meBody.accountId };
  }

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    conn = createRuntimeDbConnection({ API_DATABASE_URL: harness.urls.apiRuntime }, 'api_runtime');
    await seedSyntheticAccounts(conn.db);
    await seedDevSyntheticJobsIfEnabled(conn.db, {
      AZYNC_DEV_SEED_JOBS: 'true',
      NODE_ENV: 'test',
    });

    storageRoot = mkdtempSync(path.join(tmpdir(), 'azync-s0201-storage-'));
    const auditRepo = new PgAuditTrailRepository(conn.db);
    const notificationService = new NotificationService(conn.db);
    const deletionService = new AccountDeletionService(
      conn.db,
      new LocalPrivateArtifactStorage(storageRoot),
      new FakeProcessorDeletionSink(),
      new FileDeletionTombstoneJournal(path.join(storageRoot, 'tombstones.jsonl')),
    );

    const tempServer = await startAzyncApiServer({
      db: conn.db,
      auditRepo,
      deletionService,
      notificationService,
      mailer,
      logger,
      rateLimit: { enabled: false },
    });
    const auth = createAzyncAuth({
      db: conn.db,
      secret: testSigningKey,
      baseURL: tempServer.baseUrl,
      mailer,
      logger,
    });
    await tempServer.close();

    const server = await startAzyncApiServer({
      auth,
      db: conn.db,
      auditRepo,
      deletionService,
      notificationService,
      mailer,
      logger,
      rateLimit: { enabled: false },
      port: Number(new URL(tempServer.baseUrl).port),
    });
    baseUrl = server.baseUrl;
    closeServer = server.close;

    const alpha = await registerAndVerify(alphaEmail, alphaPass, 'Alpha S0201');
    alphaBearer = alpha.bearer;
    alphaAccountId = alpha.accountId;

    const beta = await registerAndVerify(betaEmail, betaPass, 'Beta S0201');
    betaBearer = beta.bearer;
    betaAccountId = beta.accountId;
  }, 120_000);

  afterAll(async () => {
    await closeServer();
    await conn?.close();
    await harness?.stop();
    if (storageRoot) rmSync(storageRoot, { recursive: true, force: true });
  });

  it('hydrates non-destructively from onboarding, enforces expectedVersion, unlinks deleted evidence, and blocks cross-account BOLA', async () => {
    // 1. Alpha saves onboarding E03B + E03C
    const onbRes = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nextStep: 'COMPLETED',
        careerGoal: {
          targetRole: 'Backend Intern',
          level: 'intern',
          location: 'Ho Chi Minh City',
        },
        careerContext: {
          skills: ['TypeScript', 'PostgreSQL'],
          summaryNote: 'Built coursework REST APIs.',
        },
      }),
    });
    expect(onbRes.status).toBe(200);

    // 2. First GET /profile hydrates once without deleting onboarding state
    const getRes = await fetch(`${baseUrl}/profile`, {
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(getRes.status).toBe(200);
    const initialProfile = (await getRes.json()) as CareerProfileView;
    expect(initialProfile.profileVersion).toBe(1);
    expect(initialProfile.basics.fullName).toBe('Alpha S0201');
    expect(initialProfile.careerGoal?.targetRole).toBe('Backend Intern');
    expect(initialProfile.skills.map((s) => s.name)).toEqual(['TypeScript', 'PostgreSQL']);
    expect(initialProfile.skills[0]?.proficiency).toBe('unknown');

    // Onboarding state remains intact
    const [onbRow] = await withAccountRls(conn.db, alphaAccountId, (tx) =>
      tx
        .select()
        .from(accountOnboardingStates)
        .where(eq(accountOnboardingStates.accountId, alphaAccountId))
        .limit(1),
    );
    expect(onbRow?.currentStep).toBe('COMPLETED');

    // 3. Stale expectedVersion -> 409 VERSION_CONFLICT
    const conflictRes = await fetch(`${baseUrl}/profile`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        expectedVersion: 99,
        basics: { headline: 'Should conflict' },
      }),
    });
    expect(conflictRes.status).toBe(409);
    const conflictBody = (await conflictRes.json()) as { errorCode: string };
    expect(conflictBody.errorCode).toBe('VERSION_CONFLICT');

    // 4. Valid PATCH /profile bumps version to 2
    const patchRes = await fetch(`${baseUrl}/profile`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        expectedVersion: 1,
        basics: { headline: 'Node.js & PostgreSQL Intern' },
      }),
    });
    expect(patchRes.status).toBe(200);
    const v2 = (await patchRes.json()) as CareerProfileView;
    expect(v2.profileVersion).toBe(2);
    expect(v2.basics.headline).toBe('Node.js & PostgreSQL Intern');

    // 5. Add project (v3) and skill linked to project (v4)
    const addProjRes = await fetch(`${baseUrl}/profile/projects`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        expectedVersion: 2,
        title: 'Azync Coursework API',
        role: 'Backend Developer',
        contribution: 'Implemented RLS and audit logging.',
        technologies: ['TypeScript', 'PostgreSQL'],
      }),
    });
    expect(addProjRes.status).toBe(201);
    const v3 = (await addProjRes.json()) as CareerProfileView;
    expect(v3.profileVersion).toBe(3);
    const projectId = v3.projects[0]!.id;

    const addSkillRes = await fetch(`${baseUrl}/profile/skills`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        expectedVersion: 3,
        name: 'NestJS',
        proficiency: 'intermediate',
        evidenceIds: [projectId],
      }),
    });
    expect(addSkillRes.status).toBe(201);
    const v4 = (await addSkillRes.json()) as CareerProfileView;
    expect(v4.profileVersion).toBe(4);
    expect(v4.completeness.percent).toBe(100);
    const nestSkill = v4.skills.find((s) => s.name === 'NestJS');
    expect(nestSkill?.evidenceIds).toEqual([projectId]);

    // 6. Cross-account BOLA: Beta cannot patch or delete Alpha's project or skill
    const betaPatchProj = await fetch(`${baseUrl}/profile/projects/${projectId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${betaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: 'Hacked' }),
    });
    expect(betaPatchProj.status).toBe(404);

    const betaDelSkill = await fetch(`${baseUrl}/profile/skills/${nestSkill!.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect(betaDelSkill.status).toBe(404);

    // 7. Delete project via JSON body -> rejects stale expectedVersion (409) & unknown field (400), then succeeds
    const delProjBadBodyRes = await fetch(`${baseUrl}/profile/projects/${projectId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expectedVersion: 4, unexpected: 1 }),
    });
    expect(delProjBadBodyRes.status).toBe(400);

    const delProjStaleBodyRes = await fetch(`${baseUrl}/profile/projects/${projectId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expectedVersion: 1 }),
    });
    expect(delProjStaleBodyRes.status).toBe(409);

    const delProjRes = await fetch(`${baseUrl}/profile/projects/${projectId}?expectedVersion=4`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(delProjRes.status).toBe(200);
    const v5 = (await delProjRes.json()) as CareerProfileView;
    expect(v5.profileVersion).toBe(5);
    expect(v5.projects).toHaveLength(0);
    const nestAfter = v5.skills.find((s) => s.name === 'NestJS');
    expect(nestAfter?.evidenceIds).toEqual([]);

    // 8. Experience delete unlinks evidenceIds and leaves cv_revisions untouched
    const now = new Date('2026-12-28T00:00:00.000Z');
    await withAccountRls(conn.db, alphaAccountId, async (tx) => {
      await tx.insert(cvDrafts).values({
        id: 'cvd_s0201_alpha',
        accountId: alphaAccountId,
        templateId: 'classic_placeholder_v1',
        templateVersion: '1.0',
        title: 'Alpha CV Draft',
        profileData: { profileVersion: 5 },
        revisionCounter: 1,
        createdAt: now,
        updatedAt: now,
      });
      await tx.insert(cvRevisions).values({
        id: 'cvr_s0201_alpha',
        draftId: 'cvd_s0201_alpha',
        accountId: alphaAccountId,
        revisionNumber: 1,
        templateId: 'classic_placeholder_v1',
        templateVersion: '1.0',
        snapshotData: { profileVersion: 5, skills: ['NestJS'] },
        snapshotChecksum: 'chk_s0201_alpha_1',
        createdAt: now,
      });
    });

    const addExpRes = await fetch(`${baseUrl}/profile/experiences`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        expectedVersion: 5,
        company: 'VN Tech Corp',
        title: 'Backend Intern',
        achievements: 'Built APIs',
      }),
    });
    expect(addExpRes.status).toBe(201);
    const v6 = (await addExpRes.json()) as CareerProfileView;
    const expId = v6.experiences[0]!.id;

    const linkExpRes = await fetch(`${baseUrl}/profile/skills/${nestSkill!.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expectedVersion: 6, evidenceIds: [expId] }),
    });
    expect(linkExpRes.status).toBe(200);

    const delExpRes = await fetch(`${baseUrl}/profile/experiences/${expId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expectedVersion: 7 }),
    });
    expect(delExpRes.status).toBe(200);
    const v8 = (await delExpRes.json()) as CareerProfileView;
    expect(v8.profileVersion).toBe(8);
    expect(v8.skills.find((s) => s.id === nestSkill!.id)?.evidenceIds).toEqual([]);

    // Verify cv_revisions snapshot remained untouched across profile_version bumps
    const [cvRevAfter] = await withAccountRls(conn.db, alphaAccountId, (tx) =>
      tx.select().from(cvRevisions).where(eq(cvRevisions.id, 'cvr_s0201_alpha')).limit(1),
    );
    expect(cvRevAfter?.snapshotChecksum).toBe('chk_s0201_alpha_1');
    expect((cvRevAfter?.snapshotData as { profileVersion?: number })?.profileVersion).toBe(5);
  });

  it('serves DB-only GET /jobs & GET /jobs/:id with 0 external HTTP calls, filters, expired honesty, and idempotent SavedJob', async () => {
    const originalFetch = globalThis.fetch;
    const outboundCalls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (!url.startsWith(baseUrl)) {
        outboundCalls.push(url);
        throw new Error(`Unexpected outbound fetch during DB-only jobs read: ${url}`);
      }
      return originalFetch(input, init);
    }) as typeof fetch;

    try {
      // List all seeded jobs (includes expired honestly)
      const listRes = await fetch(`${baseUrl}/jobs?limit=2`, {
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      expect(listRes.status).toBe(200);
      const page1 = (await listRes.json()) as JobsListResponse;
      expect(page1.items).toHaveLength(2);
      expect(page1.totalCount).toBe(4);
      expect(page1.nextCursor).toBeTruthy();
      expect(page1.items[0]?.matchSummary).toBeNull();

      // Page 2 via cursor includes the expired job with status: 'expired'
      const page2Res = await fetch(
        `${baseUrl}/jobs?limit=2&cursor=${encodeURIComponent(page1.nextCursor!)}`,
        { headers: { Authorization: `Bearer ${alphaBearer}` } },
      );
      expect(page2Res.status).toBe(200);
      const page2 = (await page2Res.json()) as JobsListResponse;
      expect(page2.items).toHaveLength(2);
      const expiredItem = page2.items.find((j) => j.id === 'job_vn_dev_04');
      expect(expiredItem?.status).toBe('expired');

      // Filter by workMode=unknown returns job_vn_dev_02
      const unknownModeRes = await fetch(`${baseUrl}/jobs?workMode=unknown`, {
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      expect(unknownModeRes.status).toBe(200);
      const unknownModeBody = (await unknownModeRes.json()) as JobsListResponse;
      expect(unknownModeBody.items.some((j) => j.id === 'job_vn_dev_02')).toBe(true);

      // Idempotent PUT /saved-jobs/:jobId
      const save1Res = await fetch(`${baseUrl}/saved-jobs/job_vn_dev_01`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      expect(save1Res.status).toBe(200);
      const save1 = (await save1Res.json()) as SavedJobMutationResponse;
      expect(save1.isSaved).toBe(true);

      const save2Res = await fetch(`${baseUrl}/saved-jobs/job_vn_dev_01`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      expect(save2Res.status).toBe(200);
      const save2 = (await save2Res.json()) as SavedJobMutationResponse;
      expect(save2.savedAt).toBe(save1.savedAt);

      // Alpha sees savedOnly=true; Beta does NOT see Alpha's saved job
      const alphaSavedRes = await fetch(`${baseUrl}/jobs?savedOnly=true`, {
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      const alphaSaved = (await alphaSavedRes.json()) as JobsListResponse;
      expect(alphaSaved.items.map((j) => j.id)).toEqual(['job_vn_dev_01']);

      const betaSavedRes = await fetch(`${baseUrl}/jobs?savedOnly=true`, {
        headers: { Authorization: `Bearer ${betaBearer}` },
      });
      const betaSaved = (await betaSavedRes.json()) as JobsListResponse;
      expect(betaSaved.items).toHaveLength(0);

      // GET /jobs/:id detail
      const detailRes = await fetch(`${baseUrl}/jobs/job_vn_dev_02`, {
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      expect(detailRes.status).toBe(200);
      const detail = (await detailRes.json()) as JobDetailView;
      expect(detail.salaryText).toBeNull();
      expect(detail.workMode).toBe('unknown');

      // Idempotent DELETE /saved-jobs/:jobId
      const badSaveQueryRes = await fetch(`${baseUrl}/saved-jobs/job_vn_dev_01?extra=1`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      expect(badSaveQueryRes.status).toBe(400);

      const badSaveBodyRes = await fetch(`${baseUrl}/saved-jobs/job_vn_dev_01`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${alphaBearer}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ unexpected: true }),
      });
      expect(badSaveBodyRes.status).toBe(400);

      const delRes = await fetch(`${baseUrl}/saved-jobs/job_vn_dev_01`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      expect(delRes.status).toBe(200);
      const delBody = (await delRes.json()) as SavedJobMutationResponse;
      expect(delBody.isSaved).toBe(false);
      expect(delBody.savedAt).toBeNull();

      // Edge cases: employmentType=null with workMode=unknown, remote>hybrid precedence, and literal %/_/\ ILIKE escaping
      const edgeTime = new Date('2026-12-27T12:00:00.000Z');
      await conn.db.insert(jobPostings).values([
        {
          id: 'job_edge_null_emp',
          primarySourceKey: 'synthetic_vn_it_dev',
          canonicalUrl: 'https://jobs.example.invalid/vn/edge-null-emp',
          contentHash: 'hash_edge_null_emp',
          status: 'active',
          title: '100%_real\\test Intern',
          company: 'Can Tho Labs (Synthetic)',
          location: 'Can Tho',
          salaryText: null,
          employmentType: null,
          postedAt: null,
          validThrough: null,
          description: 'Null employmentType test',
          quarantinedDirectives: [],
          mergedFromCount: 1,
          firstSeenAt: edgeTime,
          lastSeenAt: edgeTime,
        },
        {
          id: 'job_edge_remote_hybrid',
          primarySourceKey: 'synthetic_vn_it_dev',
          canonicalUrl: 'https://jobs.example.invalid/vn/edge-remote-hybrid',
          contentHash: 'hash_edge_remote_hybrid',
          status: 'active',
          title: 'Dual Mode Engineer',
          company: 'Remote Hybrid Co',
          location: 'Remote / Hybrid',
          salaryText: null,
          employmentType: null,
          postedAt: null,
          validThrough: null,
          description: 'Precedence test',
          quarantinedDirectives: [],
          mergedFromCount: 1,
          firstSeenAt: edgeTime,
          lastSeenAt: edgeTime,
        },
      ]);

      const nullEmpRes = await fetch(`${baseUrl}/jobs?workMode=unknown`, {
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      const nullEmpBody = (await nullEmpRes.json()) as JobsListResponse;
      expect(nullEmpBody.items.some((j) => j.id === 'job_edge_null_emp')).toBe(true);
      expect(nullEmpBody.items.some((j) => j.id === 'job_edge_remote_hybrid')).toBe(false);

      const hybridOnlyRes = await fetch(`${baseUrl}/jobs?workMode=hybrid`, {
        headers: { Authorization: `Bearer ${alphaBearer}` },
      });
      const hybridOnlyBody = (await hybridOnlyRes.json()) as JobsListResponse;
      expect(hybridOnlyBody.items.some((j) => j.id === 'job_edge_remote_hybrid')).toBe(false);

      const literalWildcardRes = await fetch(
        `${baseUrl}/jobs?q=${encodeURIComponent('100%_real\\test')}`,
        { headers: { Authorization: `Bearer ${alphaBearer}` } },
      );
      const literalWildcardBody = (await literalWildcardRes.json()) as JobsListResponse;
      expect(literalWildcardBody.items.map((j) => j.id)).toEqual(['job_edge_null_emp']);

      expect(outboundCalls).toEqual([]);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('hard-purges all 5 new tables on POST /me/delete while preserving Beta data', async () => {
    // Re-save a job and add an experience for Alpha before deletion
    await fetch(`${baseUrl}/saved-jobs/job_vn_dev_01`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    await fetch(`${baseUrl}/profile/experiences`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        company: 'Synthetic Co',
        title: 'Intern',
        achievements: 'Built APIs',
      }),
    });

    // Beta creates a profile
    const betaGet = await fetch(`${baseUrl}/profile`, {
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect(betaGet.status).toBe(200);

    // Alpha deletes account
    const delRes = await fetch(`${baseUrl}/me/delete`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason: 's02_01_test_cleanup' }),
    });
    expect(delRes.status).toBe(200);

    // Verify all 5 tables are empty for Alpha under RLS
    await withAccountRls(conn.db, alphaAccountId, async (tx) => {
      expect(
        await tx.select().from(careerProfiles).where(eq(careerProfiles.accountId, alphaAccountId)),
      ).toHaveLength(0);
      expect(
        await tx.select().from(profileSkills).where(eq(profileSkills.accountId, alphaAccountId)),
      ).toHaveLength(0);
      expect(
        await tx.select().from(profileProjects).where(eq(profileProjects.accountId, alphaAccountId)),
      ).toHaveLength(0);
      expect(
        await tx
          .select()
          .from(profileExperiences)
          .where(eq(profileExperiences.accountId, alphaAccountId)),
      ).toHaveLength(0);
      expect(
        await tx.select().from(savedJobs).where(eq(savedJobs.accountId, alphaAccountId)),
      ).toHaveLength(0);
    });

    // Verify Beta survives
    const betaSurvives = await fetch(`${baseUrl}/profile`, {
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect(betaSurvives.status).toBe(200);
    const betaView = (await betaSurvives.json()) as CareerProfileView;
    expect(betaView.accountId).toBe(betaAccountId);
  });
});
