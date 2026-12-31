import { createHash } from 'node:crypto';
import { jobPostings, jobSources, type AzyncDatabase } from '@azync/database';

const DEV_SOURCE_KEY = 'synthetic_vn_it_dev';

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

export async function seedDevSyntheticJobsIfEnabled(
  db: AzyncDatabase,
  env: NodeJS.ProcessEnv = process.env,
): Promise<number> {
  if (env.AZYNC_DEV_SEED_JOBS !== 'true' || env.NODE_ENV === 'production') {
    return 0;
  }

  const now = new Date('2026-12-28T00:00:00.000Z');
  const postings = [
    {
      id: 'job_vn_dev_01',
      canonicalUrl: 'https://jobs.example.invalid/vn/backend-intern-nodejs',
      status: 'active' as const,
      title: 'Backend Developer Intern (Node.js / TypeScript)',
      company: 'Saigon Cloud Labs (Synthetic)',
      location: 'Ho Chi Minh City (Hybrid)',
      salaryText: '6,000,000 - 8,000,000 VND/month',
      employmentType: 'Internship',
      postedAt: '2026-12-20',
      validThrough: '2027-02-01',
      description:
        'Synthetic VN IT internship posting: build TypeScript REST APIs, PostgreSQL queries, and unit tests.',
      offsetMs: 0,
    },
    {
      id: 'job_vn_dev_02',
      canonicalUrl: 'https://jobs.example.invalid/vn/flutter-fresher-mobile',
      status: 'active' as const,
      title: 'Flutter Mobile Fresher (Android / iOS)',
      company: 'VietFin Tech (Synthetic)',
      location: 'Ho Chi Minh City',
      salaryText: null,
      employmentType: 'Full-time Fresher',
      postedAt: '2026-12-22',
      validThrough: null,
      description:
        'Synthetic VN IT fresher posting: Riverpod state management, GoRouter navigation, and REST API integration.',
      offsetMs: 1000,
    },
    {
      id: 'job_vn_dev_03',
      canonicalUrl: 'https://jobs.example.invalid/vn/data-intern-remote',
      status: 'active' as const,
      title: 'Data Engineering Intern (Python / SQL)',
      company: 'Hanoi Data Studio (Synthetic)',
      location: 'Ha Noi (Remote)',
      salaryText: '5,000,000 VND/month',
      employmentType: 'Internship',
      postedAt: '2026-12-24',
      validThrough: '2027-01-31',
      description:
        'Synthetic VN IT posting: SQL ETL pipelines and data validation checks.',
      offsetMs: 2000,
    },
    {
      id: 'job_vn_dev_04',
      canonicalUrl: 'https://jobs.example.invalid/vn/qa-intern-expired',
      status: 'expired' as const,
      title: 'QA Automation Intern (Expired Posting)',
      company: 'Da Nang Systems (Synthetic)',
      location: 'Da Nang (Onsite)',
      salaryText: null,
      employmentType: 'Internship',
      postedAt: '2026-11-01',
      validThrough: '2026-12-01',
      description: 'Synthetic expired posting retained to verify honest expired status display.',
      offsetMs: 3000,
    },
  ];

  await db.transaction(async (tx) => {
    await tx
      .insert(jobSources)
      .values({
        sourceKey: DEV_SOURCE_KEY,
        displayName: 'Synthetic VN IT Dev Feed',
        rightsStatus: 'permitted',
        fetchMode: 'json_ld',
        allowedFields: ['title', 'company', 'location', 'salaryText', 'description'],
        maxPagesPerRun: 1,
        maxCostUsd: 0,
        paidProviderCallsAllowed: 0,
        termsNote: 'Synthetic local development fixture only.',
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing({ target: jobSources.sourceKey });

    for (const item of postings) {
      const seenAt = new Date(now.getTime() - item.offsetMs);
      await tx
        .insert(jobPostings)
        .values({
          id: item.id,
          primarySourceKey: DEV_SOURCE_KEY,
          canonicalUrl: item.canonicalUrl,
          contentHash: sha256(`${item.id}:${item.title}:${item.status}`),
          status: item.status,
          title: item.title,
          company: item.company,
          location: item.location,
          salaryText: item.salaryText,
          employmentType: item.employmentType,
          postedAt: item.postedAt,
          validThrough: item.validThrough,
          description: item.description,
          quarantinedDirectives: [],
          mergedFromCount: 1,
          firstSeenAt: seenAt,
          lastSeenAt: seenAt,
        })
        .onConflictDoUpdate({
          target: jobPostings.id,
          set: {
            status: item.status,
            title: item.title,
            company: item.company,
            location: item.location,
            salaryText: item.salaryText,
            employmentType: item.employmentType,
            postedAt: item.postedAt,
            validThrough: item.validThrough,
            description: item.description,
            lastSeenAt: seenAt,
          },
        });
    }
  });

  return postings.length;
}
