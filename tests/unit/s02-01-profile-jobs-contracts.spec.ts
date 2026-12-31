import { describe, expect, it } from 'vitest';
import {
  CareerProfileViewSchema,
  DeleteProfileItemInputSchema,
  JobDetailViewSchema,
  JobsListQuerySchema,
  PatchProfileInputSchema,
  UpsertProfileProjectInputSchema,
  computeProfileCompleteness,
} from '@azync/contracts';

describe('S02-01 Profile & Jobs Zod contracts + completeness', () => {
  it('accepts Intern/Fresher profile with unknown skill proficiency and 0 experiences at 100% completeness', () => {
    const profile = CareerProfileViewSchema.parse({
      accountId: 'acct_alpha',
      profileVersion: 1,
      basics: {
        fullName: 'Nguyen Van A',
        contactEmail: 'contact.alpha@example.invalid',
        phone: null,
        headline: 'CS Senior seeking Backend Intern',
        location: 'Ho Chi Minh City',
        summary: 'Focused on TypeScript and PostgreSQL.',
        education: [
          {
            id: 'edu_1',
            school: 'HCMUT',
            degree: 'B.Eng',
            major: 'Computer Science',
            startDate: '2022-09-01',
            endDate: null,
          },
        ],
        links: [
          {
            id: 'lnk_1',
            label: 'GitHub',
            url: 'https://github.com/synthetic-alpha',
          },
        ],
      },
      careerGoal: {
        targetRole: 'Backend Intern',
        level: 'intern',
        preferredLocations: ['Ho Chi Minh City'],
        workModes: ['hybrid', 'onsite'],
      },
      skills: [
        { id: 'sk_1', name: 'TypeScript', proficiency: 'intermediate', evidenceIds: ['prj_1'] },
        { id: 'sk_2', name: 'PostgreSQL', proficiency: 'beginner', evidenceIds: ['prj_1'] },
        { id: 'sk_3', name: 'Docker', proficiency: 'unknown', evidenceIds: [] },
      ],
      projects: [
        {
          id: 'prj_1',
          title: 'Azync Demo API',
          role: 'Backend Developer',
          contribution: 'Built REST endpoints with RLS',
          technologies: ['TypeScript', 'PostgreSQL'],
          repoUrl: 'https://github.com/synthetic-alpha/demo',
          demoUrl: null,
          startDate: '2026-01-01',
          endDate: '2026-06-01',
        },
      ],
      experiences: [],
      completeness: computeProfileCompleteness({
        fullName: 'Nguyen Van A',
        careerGoal: {
          targetRole: 'Backend Intern',
          level: 'intern',
          preferredLocations: ['Ho Chi Minh City'],
          workModes: ['hybrid', 'onsite'],
        },
        skillsCount: 3,
        projectsCount: 1,
        experiencesCount: 0,
      }),
      updatedAt: '2026-12-28T00:00:00.000Z',
    });

    expect(profile.completeness.percent).toBe(100);
    expect(profile.completeness.missingKeys).toEqual([]);
    expect(profile.skills[2]?.proficiency).toBe('unknown');
    expect(profile.experiences).toHaveLength(0);
  });

  it('rejects strict unknown fields and invalid ISO date ranges (endDate < startDate)', () => {
    expect(() =>
      PatchProfileInputSchema.parse({
        basics: { fullName: 'Valid Name' },
        unexpectedExtraField: true,
      }),
    ).toThrow();

    expect(() =>
      UpsertProfileProjectInputSchema.parse({
        title: 'Bad Dates Project',
        role: 'Dev',
        contribution: 'Built something',
        technologies: ['TS'],
        startDate: '2026-06-01',
        endDate: '2026-01-01',
      }),
    ).toThrow();

    expect(() => DeleteProfileItemInputSchema.parse({ expectedVersion: true })).toThrow();
    expect(() => JobsListQuerySchema.parse({ limit: true })).toThrow();
    expect(() => JobsListQuerySchema.parse({ limit: '1.5' })).toThrow();
  });

  it('validates JobsListQuerySchema and JobDetailViewSchema with explicit unknown/null fields and matchSummary seam', () => {
    const query = JobsListQuerySchema.parse({
      q: 'Backend',
      location: 'Ho Chi Minh City',
      workMode: 'unknown',
      savedOnly: 'true',
      limit: '10',
    });

    expect(query.savedOnly).toBe(true);
    expect(query.limit).toBe(10);
    expect(query.workMode).toBe('unknown');

    const detail = JobDetailViewSchema.parse({
      id: 'job_1',
      title: 'Backend Intern (Node.js)',
      company: 'Synthetic Tech VN',
      location: 'Ho Chi Minh City',
      workMode: 'unknown',
      salaryText: null,
      employmentType: null,
      postedAt: null,
      validThrough: null,
      status: 'expired',
      isSaved: true,
      savedAt: '2026-12-28T00:00:00.000Z',
      matchSummary: {
        matchTier: 'high',
        summaryVi: 'Phu hop voi du an TypeScript va PostgreSQL.',
        isStale: true,
      },
      provenance: {
        sourceKey: 'public_ats_json',
        sourceDisplayName: 'Public ATS Feed',
        canonicalUrl: 'https://jobs.example.invalid/backend-intern',
        firstSeenAt: '2026-12-20T00:00:00.000Z',
        lastSeenAt: '2026-12-27T00:00:00.000Z',
      },
      description: 'Synthetic JD content.',
    });

    expect(detail.status).toBe('expired');
    expect(detail.salaryText).toBeNull();
    expect(detail.workMode).toBe('unknown');
    expect(detail.matchSummary?.isStale).toBe(true);
  });
});
