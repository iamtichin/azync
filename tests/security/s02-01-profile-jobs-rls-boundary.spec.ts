import { describe, expect, it } from 'vitest';
import { RLS_ENABLED_TABLES } from '@azync/database';
import { SafeAppError } from '@azync/security';
import { deriveWorkMode, seedDevSyntheticJobsIfEnabled } from '../../apps/api/src/jobs/index.js';

describe('S02-01 Security Boundary: RLS Registration & Fail-Closed Dev Seed', () => {
  it('registers all 5 new Sprint 02 tenant tables in RLS_ENABLED_TABLES (27 tables total)', () => {
    expect(RLS_ENABLED_TABLES).toHaveLength(27);
    expect(RLS_ENABLED_TABLES).toContain('career_profiles');
    expect(RLS_ENABLED_TABLES).toContain('profile_skills');
    expect(RLS_ENABLED_TABLES).toContain('profile_projects');
    expect(RLS_ENABLED_TABLES).toContain('profile_experiences');
    expect(RLS_ENABLED_TABLES).toContain('saved_jobs');
  });

  it('fails closed on seedDevSyntheticJobsIfEnabled unless AZYNC_DEV_SEED_JOBS=true and NODE_ENV!==production', async () => {
    const fakeDb = {} as never;
    await expect(seedDevSyntheticJobsIfEnabled(fakeDb, { NODE_ENV: 'test' })).resolves.toBe(0);
    await expect(
      seedDevSyntheticJobsIfEnabled(fakeDb, {
        AZYNC_DEV_SEED_JOBS: 'true',
        NODE_ENV: 'production',
      }),
    ).resolves.toBe(0);
  });

  it('derives workMode explicitly as unknown when not stated', () => {
    expect(deriveWorkMode('Ho Chi Minh City', 'Full-time')).toBe('unknown');
    expect(deriveWorkMode('Ho Chi Minh City (Hybrid)', 'Internship')).toBe('hybrid');
    expect(deriveWorkMode('Ha Noi (Remote)', null)).toBe('remote');
    expect(deriveWorkMode('Da Nang (Onsite)', null)).toBe('onsite');
  });

  it('uses SafeAppError VERSION_CONFLICT for optimistic concurrency', () => {
    const err = new SafeAppError('VERSION_CONFLICT', 'Career profile version conflict', {
      statusCode: 409,
    });
    expect(err.code).toBe('VERSION_CONFLICT');
    expect(err.statusCode).toBe(409);
  });
});
