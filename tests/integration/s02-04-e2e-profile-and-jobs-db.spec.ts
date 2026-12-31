import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  accountOnboardingStates,
  authSessions,
  careerProfiles,
  createRuntimeDbConnection,
  deletionLedger,
  discoveryRuns,
  profileExperiences,
  profileProjects,
  profileSkills,
  RLS_ENABLED_TABLES,
  savedJobs,
  usageEvents,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import type {
  CareerProfileView,
  JobDetailView,
  JobsListResponse,
  MeProfileResponse,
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

interface SafeErrorBody {
  errorCode: string;
  message?: string;
}

describe('S02-04 E2E Profile & Jobs DB Acceptance (PostgreSQL 18.7)', () => {
  let harness: IsolatedPostgresHarness;
  let conn: DbConnection;
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;
  let storageRoot = '';
  const mailer = new FakeAuthMailer();
  const logger = createSafeLogger({
    service: 'api-s02-04-e2e-test',
    sink: { write: () => undefined },
  });

  const testSigningKey = ['azync', 's02-04', 'synthetic', 'signing', 'key', '2026'].join('-');
  const alphaEmail = 'alpha.synthetic@example.invalid';
  const alphaPass = 'SyntheticAlphaPass!2026';
  const betaEmail = 'beta.synthetic@example.invalid';
  const betaPass = 'SyntheticBetaPass!2026';

  let alphaBearer = '';
  let betaBearer = '';

  async function registerVerifyAndSignIn(
    email: string,
    password: string,
    name: string,
  ): Promise<string> {
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    expect(signUpRes.status).toBe(200);

    const verifMail = mailer.getLatest('verification', email);
    expect(verifMail).toBeDefined();

    const verifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifMail!.token)}`,
    );
    expect(verifyRes.status).toBe(200);

    const signInRes = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    expect(signInRes.status).toBe(200);
    const body = (await signInRes.json()) as { token?: string };
    expect(typeof body.token).toBe('string');
    return body.token!;
  }

  async function apiJson<T>(
    pathname: string,
    bearer: string,
    init: RequestInit = {},
  ): Promise<{ status: number; body: T }> {
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${bearer}`);
    if (init.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const res = await fetch(`${baseUrl}${pathname}`, { ...init, headers });
    const body = (await res.json()) as T;
    return { status: res.status, body };
  }

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    conn = createRuntimeDbConnection({ API_DATABASE_URL: harness.urls.apiRuntime }, 'api_runtime');
    await seedSyntheticAccounts(conn.db);
    await seedDevSyntheticJobsIfEnabled(conn.db, {
      AZYNC_DEV_SEED_JOBS: 'true',
      NODE_ENV: 'test',
    });
    storageRoot = mkdtempSync(path.join(tmpdir(), 'azync-s0204-storage-'));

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
    baseUrl = tempServer.baseUrl;
    await tempServer.close();

    const auth = createAzyncAuth({
      db: conn.db,
      secret: testSigningKey,
      baseURL: baseUrl,
      mailer,
      logger,
      requireEmailVerification: true,
    });

    const port = Number(new URL(baseUrl).port);
    const server = await startAzyncApiServer({
      auth,
      db: conn.db,
      auditRepo,
      deletionService,
      notificationService,
      mailer,
      logger,
      port,
      rateLimit: { enabled: false },
    });
    baseUrl = server.baseUrl;
    closeServer = server.close;

    alphaBearer = await registerVerifyAndSignIn(alphaEmail, alphaPass, 'Alpha Synthetic');
    betaBearer = await registerVerifyAndSignIn(betaEmail, betaPass, 'Beta Synthetic');
  }, 120_000);

  afterAll(async () => {
    await closeServer();
    await conn?.close();
    await harness?.stop();
    if (storageRoot) {
      rmSync(storageRoot, { recursive: true, force: true });
    }
  }, 60_000);

  it('E2E-03 / LV-02 / LV-05: serves DB-only jobs with 0 external HTTP/AI calls, honest active vs expired status, filters, pagination, and idempotent bookmarks', async () => {
    const realFetch = globalThis.fetch;
    const outboundExternalCalls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const targetUrl =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      if (!targetUrl.startsWith(baseUrl)) {
        outboundExternalCalls.push(targetUrl);
        throw new Error(`Unexpected outbound network call during DB-only jobs flow: ${targetUrl}`);
      }
      return realFetch(input, init);
    }) as typeof fetch;

    try {
      const listAll = await apiJson<JobsListResponse>('/jobs?limit=2', alphaBearer);
      expect(listAll.status).toBe(200);
      expect(listAll.body.totalCount).toBe(4);
      expect(listAll.body.items).toHaveLength(2);
      expect(listAll.body.nextCursor).not.toBeNull();

      const page2 = await apiJson<JobsListResponse>(
        `/jobs?limit=2&cursor=${encodeURIComponent(listAll.body.nextCursor!)}`,
        alphaBearer,
      );
      expect(page2.status).toBe(200);
      expect(page2.body.items).toHaveLength(2);
      expect(page2.body.nextCursor).toBeNull();

      const combinedIds = [
        ...listAll.body.items.map((j) => j.id),
        ...page2.body.items.map((j) => j.id),
      ];
      expect(new Set(combinedIds)).toEqual(
        new Set(['job_vn_dev_01', 'job_vn_dev_02', 'job_vn_dev_03', 'job_vn_dev_04']),
      );

      // Honest active vs expired projection (LV-05)
      const allJobs = [...listAll.body.items, ...page2.body.items];
      const expiredJob = allJobs.find((j) => j.id === 'job_vn_dev_04');
      const activeJob = allJobs.find((j) => j.id === 'job_vn_dev_01');
      expect(expiredJob?.status).toBe('expired');
      expect(activeJob?.status).toBe('active');
      expect(activeJob?.workMode).toBe('hybrid');

      // Filters: q, location, workMode
      const qFilter = await apiJson<JobsListResponse>(
        '/jobs?q=Flutter&location=Ho+Chi+Minh',
        alphaBearer,
      );
      expect(qFilter.status).toBe(200);
      expect(qFilter.body.items.map((j) => j.id)).toEqual(['job_vn_dev_02']);
      expect(qFilter.body.items[0]?.workMode).toBe('unknown');

      const remoteFilter = await apiJson<JobsListResponse>('/jobs?workMode=remote', alphaBearer);
      expect(remoteFilter.status).toBe(200);
      expect(remoteFilter.body.items.map((j) => j.id)).toEqual(['job_vn_dev_03']);

      // Detail endpoint
      const detail = await apiJson<JobDetailView>('/jobs/job_vn_dev_01', alphaBearer);
      expect(detail.status).toBe(200);
      expect(detail.body.id).toBe('job_vn_dev_01');
      expect(detail.body.description).toContain('TypeScript REST APIs');

      // Idempotent PUT /saved-jobs/:jobId & savedOnly filter
      const save1 = await apiJson<SavedJobMutationResponse>(
        '/saved-jobs/job_vn_dev_01',
        alphaBearer,
        { method: 'PUT' },
      );
      expect(save1.status).toBe(200);
      expect(save1.body.isSaved).toBe(true);
      expect(save1.body.savedAt).not.toBeNull();

      const save2 = await apiJson<SavedJobMutationResponse>(
        '/saved-jobs/job_vn_dev_01',
        alphaBearer,
        { method: 'PUT' },
      );
      expect(save2.status).toBe(200);
      expect(save2.body.isSaved).toBe(true);
      expect(save2.body.savedAt).toBe(save1.body.savedAt);

      const savedOnlyAlpha = await apiJson<JobsListResponse>('/jobs?savedOnly=true', alphaBearer);
      expect(savedOnlyAlpha.status).toBe(200);
      expect(savedOnlyAlpha.body.items.map((j) => j.id)).toEqual(['job_vn_dev_01']);

      // Beta does not see Alpha's saved job
      const savedOnlyBeta = await apiJson<JobsListResponse>('/jobs?savedOnly=true', betaBearer);
      expect(savedOnlyBeta.status).toBe(200);
      expect(savedOnlyBeta.body.items).toHaveLength(0);

      // Idempotent DELETE /saved-jobs/:jobId
      const unsave1 = await apiJson<SavedJobMutationResponse>(
        '/saved-jobs/job_vn_dev_01',
        alphaBearer,
        { method: 'DELETE' },
      );
      expect(unsave1.status).toBe(200);
      expect(unsave1.body.isSaved).toBe(false);
      expect(unsave1.body.savedAt).toBeNull();

      const unsave2 = await apiJson<SavedJobMutationResponse>(
        '/saved-jobs/job_vn_dev_01',
        alphaBearer,
        { method: 'DELETE' },
      );
      expect(unsave2.status).toBe(200);
      expect(unsave2.body.isSaved).toBe(false);

      // Re-save so Alpha has saved_jobs data for deletion purge test
      await apiJson<SavedJobMutationResponse>('/saved-jobs/job_vn_dev_02', alphaBearer, {
        method: 'PUT',
      });

      // Verify 0 external HTTP calls, 0 discovery_runs, 0 usage_events
      expect(outboundExternalCalls).toEqual([]);
      const dbAuditCounts = await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
        const runs = await tx.select().from(discoveryRuns);
        const events = await tx.select().from(usageEvents);
        return { runs: runs.length, events: events.length };
      });
      expect(dbAuditCounts).toEqual({ runs: 0, events: 0 });
    } finally {
      globalThis.fetch = realFetch;
    }
  }, 60_000);

  it('E2E-02 / LV-16: hydrates E03B/E03C onboarding into GET /profile, enforces expectedVersion 409, unlinks evidenceIds on project delete, isolates Alpha/Beta, and hard-purges all 27 RLS tables on POST /me/delete', async () => {
    // 1. E03B + E03C onboarding steps before first GET /profile
    const stepE03B = await apiJson('/onboarding', alphaBearer, {
      method: 'PATCH',
      body: JSON.stringify({
        nextStep: 'E03C',
        expectedVersion: 0,
        careerGoal: {
          targetRole: 'Backend Engineer Intern',
          level: 'intern',
          location: 'Ho Chi Minh City',
        },
      }),
    });
    expect(stepE03B.status).toBe(200);

    const stepE03C = await apiJson('/onboarding', alphaBearer, {
      method: 'PATCH',
      body: JSON.stringify({
        nextStep: 'E03D',
        expectedVersion: 1,
        careerContext: {
          skills: ['TypeScript', 'PostgreSQL'],
          summaryNote: 'Backend intern focused on reliable APIs.',
        },
      }),
    });
    expect(stepE03C.status).toBe(200);

    // 2. First GET /profile hydrates from onboarding state
    const hydrated = await apiJson<CareerProfileView>('/profile', alphaBearer);
    expect(hydrated.status).toBe(200);
    expect(hydrated.body.accountId).toBe('acct_alpha');
    expect(hydrated.body.profileVersion).toBe(1);
    expect(hydrated.body.careerGoal?.targetRole).toBe('Backend Engineer Intern');
    expect(hydrated.body.careerGoal?.level).toBe('intern');
    expect(hydrated.body.basics.location).toBe('Ho Chi Minh City');
    expect(hydrated.body.basics.summary).toBe('Backend intern focused on reliable APIs.');
    expect(hydrated.body.skills.map((s) => s.name)).toEqual(['TypeScript', 'PostgreSQL']);
    expect(hydrated.body.skills.every((s) => s.proficiency === 'unknown')).toBe(true);

    // 3. PATCH /profile basics & PATCH /profile/goal
    const patchedBasics = await apiJson<CareerProfileView>('/profile', alphaBearer, {
      method: 'PATCH',
      body: JSON.stringify({
        expectedVersion: hydrated.body.profileVersion,
        basics: {
          fullName: 'Nguyen Van Alpha',
          headline: 'Backend Node.js Intern',
        },
      }),
    });
    expect(patchedBasics.status).toBe(200);
    expect(patchedBasics.body.profileVersion).toBe(2);
    expect(patchedBasics.body.basics.fullName).toBe('Nguyen Van Alpha');

    const patchedGoal = await apiJson<CareerProfileView>('/profile/goal', alphaBearer, {
      method: 'PATCH',
      body: JSON.stringify({
        expectedVersion: patchedBasics.body.profileVersion,
        targetRole: 'Backend Developer Intern',
        level: 'intern',
        preferredLocations: ['Ho Chi Minh City'],
        workModes: ['hybrid', 'remote'],
      }),
    });
    expect(patchedGoal.status).toBe(200);
    expect(patchedGoal.body.profileVersion).toBe(3);

    // Stale expectedVersion -> 409 VERSION_CONFLICT
    const conflict = await apiJson<SafeErrorBody>('/profile/goal', alphaBearer, {
      method: 'PATCH',
      body: JSON.stringify({
        expectedVersion: 1,
        targetRole: 'Should Fail',
      }),
    });
    expect(conflict.status).toBe(409);
    expect(conflict.body.errorCode).toBe('VERSION_CONFLICT');

    // 4. Add project, link skill to project evidenceId, add experience
    const addedProject = await apiJson<CareerProfileView>('/profile/projects', alphaBearer, {
      method: 'POST',
      body: JSON.stringify({
        expectedVersion: patchedGoal.body.profileVersion,
        title: 'Azync Job Tracker',
        role: 'Backend Developer',
        contribution: 'Built NestJS REST API and PostgreSQL RLS tests.',
        technologies: ['TypeScript', 'NestJS', 'PostgreSQL'],
      }),
    });
    expect(addedProject.status).toBe(201);
    expect(addedProject.body.profileVersion).toBe(4);
    const projectId = addedProject.body.projects[0]!.id;

    const addedSkill = await apiJson<CareerProfileView>('/profile/skills', alphaBearer, {
      method: 'POST',
      body: JSON.stringify({
        expectedVersion: addedProject.body.profileVersion,
        name: 'NestJS',
        proficiency: 'intermediate',
        evidenceIds: [projectId],
      }),
    });
    expect(addedSkill.status).toBe(201);
    expect(addedSkill.body.profileVersion).toBe(5);
    const nestSkill = addedSkill.body.skills.find((s) => s.name === 'NestJS');
    expect(nestSkill?.evidenceIds).toEqual([projectId]);

    const addedExp = await apiJson<CareerProfileView>('/profile/experiences', alphaBearer, {
      method: 'POST',
      body: JSON.stringify({
        expectedVersion: addedSkill.body.profileVersion,
        company: 'Saigon Cloud Labs',
        title: 'Backend Intern',
        achievements: 'Implemented API contract validation.',
        technologies: ['TypeScript'],
      }),
    });
    expect(addedExp.status).toBe(201);
    expect(addedExp.body.profileVersion).toBe(6);
    expect(addedExp.body.completeness.percent).toBe(100);
    const expId = addedExp.body.experiences[0]!.id;

    // 5. Delete project -> unlinks evidenceIds & bumps profile_version (LV-16 seam)
    const afterProjectDelete = await apiJson<CareerProfileView>(
      `/profile/projects/${projectId}?expectedVersion=${addedExp.body.profileVersion}`,
      alphaBearer,
      { method: 'DELETE' },
    );
    expect(afterProjectDelete.status).toBe(200);
    expect(afterProjectDelete.body.profileVersion).toBe(7);
    expect(afterProjectDelete.body.projects).toHaveLength(0);
    const updatedNestSkill = afterProjectDelete.body.skills.find((s) => s.name === 'NestJS');
    expect(updatedNestSkill?.evidenceIds).toEqual([]);

    // 6. Cross-account BOLA isolation (Beta cannot mutate/delete Alpha's items, and sees only Beta's profile)
    const betaProfile = await apiJson<CareerProfileView>('/profile', betaBearer);
    expect(betaProfile.status).toBe(200);
    expect(betaProfile.body.accountId).toBe('acct_beta');
    expect(betaProfile.body.skills).toHaveLength(0);

    const betaMutateAlphaExp = await apiJson<SafeErrorBody>(
      `/profile/experiences/${expId}`,
      betaBearer,
      {
        method: 'PATCH',
        body: JSON.stringify({ title: 'Tampered' }),
      },
    );
    expect([403, 404]).toContain(betaMutateAlphaExp.status);

    // 7. POST /me/delete hard-purges all 27 RLS tables for Alpha while Beta survives
    const deleteRes = await apiJson<{ deleted: boolean }>('/me/delete', alphaBearer, {
      method: 'POST',
      body: JSON.stringify({ reason: 'user_requested' }),
    });
    expect(deleteRes.status).toBe(200);

    const postDeleteProfile = await apiJson<SafeErrorBody>('/profile', alphaBearer);
    expect([401, 403]).toContain(postDeleteProfile.status);

    // Check every single one of the 27 RLS-enabled tables for acct_alpha
    expect(RLS_ENABLED_TABLES).toHaveLength(27);
    const remainingAlphaRows = await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      const counts: Record<string, number> = {};
      for (const tableName of RLS_ENABLED_TABLES) {
        const res = await tx.execute(
          sql.raw(`SELECT count(*)::int AS cnt FROM "${tableName}" WHERE account_id = 'acct_alpha'`),
        );
        const row = res.rows?.[0] as { cnt?: number } | undefined;
        counts[tableName] = Number(row?.cnt ?? 0);
      }
      const ledgerRows = await tx
        .select()
        .from(deletionLedger)
        .where(eq(deletionLedger.accountId, 'acct_alpha'));
      return { counts, ledgerCount: ledgerRows.length };
    });

    // schedule_definitions is marked 'revoked' and audit_events is an immutable masked trail;
    // all other 25 tenant RLS tables must be hard-purged to 0 rows.
    for (const tableName of RLS_ENABLED_TABLES) {
      if (tableName === 'schedule_definitions' || tableName === 'audit_events') continue;
      expect(remainingAlphaRows.counts[tableName], `Expected 0 rows in ${tableName}`).toBe(0);
    }
    expect(remainingAlphaRows.ledgerCount).toBe(1);

    const alphaSessions = await conn.db
      .select({ id: authSessions.id })
      .from(authSessions)
      .where(eq(authSessions.token, alphaBearer));
    expect(alphaSessions).toHaveLength(0);

    // Verify Beta survives intact
    const betaMe = await apiJson<MeProfileResponse>('/me', betaBearer);
    expect(betaMe.status).toBe(200);
    expect(betaMe.body.accountId).toBe('acct_beta');

    const betaProfileAfter = await apiJson<CareerProfileView>('/profile', betaBearer);
    expect(betaProfileAfter.status).toBe(200);
    expect(betaProfileAfter.body.accountId).toBe('acct_beta');

    // Verify Alpha tables via Drizzle typed refs as well
    const alphaTypedCounts = await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      const [profiles, skills, projects, exps, saved, onboarding] = await Promise.all([
        tx.select().from(careerProfiles).where(eq(careerProfiles.accountId, 'acct_alpha')),
        tx.select().from(profileSkills).where(eq(profileSkills.accountId, 'acct_alpha')),
        tx.select().from(profileProjects).where(eq(profileProjects.accountId, 'acct_alpha')),
        tx.select().from(profileExperiences).where(eq(profileExperiences.accountId, 'acct_alpha')),
        tx.select().from(savedJobs).where(eq(savedJobs.accountId, 'acct_alpha')),
        tx.select().from(accountOnboardingStates).where(eq(accountOnboardingStates.accountId, 'acct_alpha')),
      ]);
      return {
        profiles: profiles.length,
        skills: skills.length,
        projects: projects.length,
        exps: exps.length,
        saved: saved.length,
        onboarding: onboarding.length,
      };
    });
    expect(alphaTypedCounts).toEqual({
      profiles: 0,
      skills: 0,
      projects: 0,
      exps: 0,
      saved: 0,
      onboarding: 0,
    });
  }, 60_000);
});
