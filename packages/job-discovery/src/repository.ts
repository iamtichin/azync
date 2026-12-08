import { sql } from 'drizzle-orm';
import {
  discoveryRuns,
  jobObservations,
  jobPostings,
  jobSources,
  setAccountRlsInTx,
  type DbConnection,
} from '@azync/database';
import type { SourceRightsRegistry } from './registry.js';
import type { DiscoveryRunOutput } from './types.js';

/**
 * Persists job_sources, discovery_runs, deduplicated job_postings, and
 * per-observation provenance records to PostgreSQL using Drizzle ORM.
 */
export class PgJobDiscoveryRepository {
  constructor(private readonly db: DbConnection['db']) {}

  async syncSources(registry: SourceRightsRegistry, now = new Date()): Promise<void> {
    for (const src of registry.listSources()) {
      await this.db
        .insert(jobSources)
        .values({
          sourceKey: src.sourceKey,
          displayName: src.displayName,
          rightsStatus: src.rightsStatus,
          fetchMode: src.fetchMode,
          allowedFields: src.allowedFields,
          maxPagesPerRun: src.maxPagesPerRun,
          maxCostUsd: Math.round(src.maxCostUsd * 100),
          paidProviderCallsAllowed: src.paidProviderCallsAllowed,
          termsNote: src.termsNote,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: jobSources.sourceKey,
          set: {
            displayName: src.displayName,
            rightsStatus: src.rightsStatus,
            fetchMode: src.fetchMode,
            allowedFields: src.allowedFields,
            maxPagesPerRun: src.maxPagesPerRun,
            maxCostUsd: Math.round(src.maxCostUsd * 100),
            termsNote: src.termsNote,
            updatedAt: now,
          },
        });
    }
  }

  async persistRun(params: {
    accountId: string;
    jobRunId?: string | null;
    queryMatrixVersion: string;
    run: DiscoveryRunOutput;
  }): Promise<void> {
    const { accountId, jobRunId = null, queryMatrixVersion, run } = params;

    await this.db.transaction(async (tx) => {
      await setAccountRlsInTx(tx, accountId);
      await tx.insert(discoveryRuns).values({
        id: run.runId,
        accountId,
        jobRunId,
        queryMatrixVersion,
        status: 'completed',
        paidProviderCalls: run.paidProviderCalls,
        costUsd: run.costUsd,
        totalCandidates: run.counts.totalCandidates,
        uniqueActiveCount: run.counts.uniqueActivePostings,
        expiredCount: run.counts.expiredCount,
        blockedCount: run.counts.blockedCount,
        missingCount: run.counts.missingCount,
        errorCount: run.counts.errorCount,
        startedAt: new Date(run.startedAt),
        completedAt: new Date(run.completedAt),
      });

      const canonicalToPostingId = new Map<string, string>();
      const contentHashToPostingId = new Map<string, string>();
      for (const posting of run.postings) {
        const [upserted] = await tx
          .insert(jobPostings)
          .values({
            id: posting.postingId,
            primarySourceKey: posting.primarySourceKey,
            canonicalUrl: posting.canonicalUrl,
            contentHash: posting.contentHash,
            status: posting.status,
            title: posting.title,
            company: posting.company,
            location: posting.location,
            salaryText: posting.salaryText,
            employmentType: posting.employmentType,
            postedAt: posting.postedAt,
            validThrough: posting.validThrough,
            description: posting.description,
            quarantinedDirectives: posting.quarantinedDirectives,
            mergedFromCount: posting.mergedFromCount,
            firstSeenAt: new Date(posting.firstSeenAt),
            lastSeenAt: new Date(posting.lastSeenAt),
          })
          .onConflictDoUpdate({
            target: jobPostings.canonicalUrl,
            set: {
              status: posting.status,
              title: posting.title,
              company: posting.company,
              location: posting.location,
              salaryText: posting.salaryText,
              employmentType: posting.employmentType,
              validThrough: posting.validThrough,
              description: posting.description,
              quarantinedDirectives: posting.quarantinedDirectives,
              mergedFromCount: sql`${jobPostings.mergedFromCount} + ${posting.mergedFromCount}`,
              lastSeenAt: new Date(posting.lastSeenAt),
            },
          })
          .returning({ id: jobPostings.id });

        const resolvedId = upserted?.id ?? posting.postingId;
        canonicalToPostingId.set(posting.canonicalUrl, resolvedId);
        contentHashToPostingId.set(`${posting.status}:${posting.contentHash}`, resolvedId);
      }

      for (const obs of run.observations) {
        const resolvedPostingId = obs.posting
          ? (canonicalToPostingId.get(obs.posting.canonicalUrl) ??
            contentHashToPostingId.get(`${obs.posting.status}:${obs.posting.contentHash}`) ??
            null)
          : null;
        await tx.insert(jobObservations).values({
          id: obs.observationId,
          discoveryRunId: run.runId,
          accountId,
          sourceKey: obs.sourceKey,
          postingId: resolvedPostingId,
          queryId: obs.queryId,
          candidateId: obs.candidateId,
          fetchedUrl: obs.fetchedUrl,
          canonicalUrl: obs.canonicalUrl,
          rawHash: obs.rawHash,
          fetchMode: obs.fetchMode,
          outcome: obs.outcome,
          blockedReason: obs.blockedReason,
          errorCode: obs.errorCode,
          fetchedAt: new Date(obs.fetchedAt),
        });
      }
    });
  }
}
