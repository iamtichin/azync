import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Optional } from '@nestjs/common';
import { and, desc, asc, eq, ilike, lt, not, or, sql, type SQL } from 'drizzle-orm';
import {
  JobsListQuerySchema,
  type JobCardSummary,
  type JobDetailView,
  type JobsListResponse,
  type SavedJobMutationResponse,
  type WorkMode,
} from '@azync/contracts';
import {
  jobPostings,
  jobSources,
  savedJobs,
  withAccountRls,
  type AzyncDatabase,
} from '@azync/database';
import {
  maskAccountId,
  maskIdentifier,
  PgAuditTrailRepository,
  SafeAppError,
} from '@azync/security';
import { z } from 'zod';
import { AUDIT_REPO, DB_CLIENT } from '../auth/guard.js';

export const JOBS_READ_SERVICE = Symbol('AZYNC_JOBS_READ_SERVICE');

const CursorPayloadSchema = z
  .object({
    lastSeenAt: z.string().datetime(),
    id: z.string().min(1),
  })
  .strict();

function encodeCursor(lastSeenAt: Date, id: string): string {
  return Buffer.from(JSON.stringify({ lastSeenAt: lastSeenAt.toISOString(), id }), 'utf8').toString(
    'base64url',
  );
}

function decodeCursor(raw: string): { lastSeenAt: Date; id: string } {
  try {
    const decoded = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as unknown;
    const parsed = CursorPayloadSchema.safeParse(decoded);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid pagination cursor');
    }
    return {
      lastSeenAt: new Date(parsed.data.lastSeenAt),
      id: parsed.data.id,
    };
  } catch (err) {
    if (err instanceof SafeAppError) throw err;
    throw new SafeAppError('VALIDATION_FAILED', 'Invalid pagination cursor');
  }
}

export function deriveWorkMode(location: string, employmentType: string | null): WorkMode {
  const haystack = `${location} ${employmentType ?? ''}`.toLowerCase();
  if (haystack.includes('remote')) return 'remote';
  if (haystack.includes('hybrid')) return 'hybrid';
  if (haystack.includes('onsite') || haystack.includes('on-site')) return 'onsite';
  return 'unknown';
}

function escapeIlikeLiteral(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

function workModeCondition(workMode: WorkMode): SQL {
  const haystack = sql<string>`(${jobPostings.location} || ' ' || coalesce(${jobPostings.employmentType}, ''))`;
  const isRemote = ilike(haystack, '%remote%');
  const isHybrid = ilike(haystack, '%hybrid%');
  const isOnsite = or(ilike(haystack, '%onsite%'), ilike(haystack, '%on-site%'))!;

  if (workMode === 'remote') return isRemote;
  if (workMode === 'hybrid') return and(not(isRemote), isHybrid)!;
  if (workMode === 'onsite') return and(not(isRemote), not(isHybrid), isOnsite)!;
  return and(not(isRemote), not(isHybrid), not(isOnsite))!;
}

@Injectable()
export class JobsReadService {
  constructor(
    @Optional() @Inject(DB_CLIENT) private readonly db?: AzyncDatabase,
    @Optional() @Inject(AUDIT_REPO) private readonly auditRepo?: PgAuditTrailRepository,
  ) {}

  private requireDb(): AzyncDatabase {
    if (!this.db) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Database client is not configured');
    }
    return this.db;
  }

  private requireDbAndAudit(): { db: AzyncDatabase; auditRepo: PgAuditTrailRepository } {
    const db = this.requireDb();
    if (!this.auditRepo) {
      throw new SafeAppError('AUDIT_FAILED', 'Mandatory audit repository is not configured');
    }
    return { db, auditRepo: this.auditRepo };
  }

  async listJobs(accountId: string, rawQuery: unknown): Promise<JobsListResponse> {
    const parsed = JobsListQuerySchema.safeParse(rawQuery ?? {});
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid jobs query parameters');
    }
    const query = parsed.data;
    const limit = query.limit ?? 20;
    const db = this.requireDb();

    return withAccountRls(db, accountId, async (tx) => {
      const baseFilters: SQL[] = [];

      if (query.includeExpired === false) {
        baseFilters.push(eq(jobPostings.status, 'active'));
      }
      if (query.q) {
        const pattern = `%${escapeIlikeLiteral(query.q)}%`;
        baseFilters.push(
          or(
            ilike(jobPostings.title, pattern),
            ilike(jobPostings.company, pattern),
            ilike(jobPostings.description, pattern),
          )!,
        );
      }
      if (query.location) {
        baseFilters.push(ilike(jobPostings.location, `%${escapeIlikeLiteral(query.location)}%`));
      }
      if (query.workMode) {
        baseFilters.push(workModeCondition(query.workMode));
      }
      if (query.savedOnly) {
        baseFilters.push(sql`${savedJobs.id} IS NOT NULL`);
      }

      const countWhere = baseFilters.length > 0 ? and(...baseFilters) : undefined;
      const [countRow] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(jobPostings)
        .innerJoin(jobSources, eq(jobPostings.primarySourceKey, jobSources.sourceKey))
        .leftJoin(
          savedJobs,
          and(eq(savedJobs.jobPostingId, jobPostings.id), eq(savedJobs.accountId, accountId)),
        )
        .where(countWhere);

      const pageFilters = [...baseFilters];
      if (query.cursor) {
        const cursor = decodeCursor(query.cursor);
        pageFilters.push(
          or(
            lt(jobPostings.lastSeenAt, cursor.lastSeenAt),
            and(eq(jobPostings.lastSeenAt, cursor.lastSeenAt), sql`${jobPostings.id} > ${cursor.id}`),
          )!,
        );
      }

      const rows = await tx
        .select({
          posting: jobPostings,
          sourceDisplayName: jobSources.displayName,
          savedAt: savedJobs.savedAt,
        })
        .from(jobPostings)
        .innerJoin(jobSources, eq(jobPostings.primarySourceKey, jobSources.sourceKey))
        .leftJoin(
          savedJobs,
          and(eq(savedJobs.jobPostingId, jobPostings.id), eq(savedJobs.accountId, accountId)),
        )
        .where(pageFilters.length > 0 ? and(...pageFilters) : undefined)
        .orderBy(desc(jobPostings.lastSeenAt), asc(jobPostings.id))
        .limit(limit + 1);

      const hasMore = rows.length > limit;
      const pageRows = hasMore ? rows.slice(0, limit) : rows;

      const items: JobCardSummary[] = pageRows.map((row) => ({
        id: row.posting.id,
        title: row.posting.title,
        company: row.posting.company,
        location: row.posting.location,
        workMode: deriveWorkMode(row.posting.location, row.posting.employmentType),
        salaryText: row.posting.salaryText ?? null,
        employmentType: row.posting.employmentType ?? null,
        validThrough: row.posting.validThrough ?? null,
        status: row.posting.status,
        isSaved: row.savedAt !== null,
        savedAt: row.savedAt ? row.savedAt.toISOString() : null,
        matchSummary: null,
        provenance: {
          sourceKey: row.posting.primarySourceKey,
          sourceDisplayName: row.sourceDisplayName,
          canonicalUrl: row.posting.canonicalUrl,
          firstSeenAt: row.posting.firstSeenAt.toISOString(),
          lastSeenAt: row.posting.lastSeenAt.toISOString(),
        },
      }));

      const lastRow = pageRows[pageRows.length - 1];
      const nextCursor =
        hasMore && lastRow ? encodeCursor(lastRow.posting.lastSeenAt, lastRow.posting.id) : null;

      return {
        items,
        nextCursor,
        totalCount: Number(countRow?.count ?? 0),
      };
    });
  }

  async getJobDetail(accountId: string, jobId: string): Promise<JobDetailView> {
    const trimmedId = jobId.trim();
    if (!trimmedId) {
      throw new SafeAppError('VALIDATION_FAILED', 'Job ID is required');
    }
    const db = this.requireDb();

    return withAccountRls(db, accountId, async (tx) => {
      const [row] = await tx
        .select({
          posting: jobPostings,
          sourceDisplayName: jobSources.displayName,
          savedAt: savedJobs.savedAt,
        })
        .from(jobPostings)
        .innerJoin(jobSources, eq(jobPostings.primarySourceKey, jobSources.sourceKey))
        .leftJoin(
          savedJobs,
          and(eq(savedJobs.jobPostingId, jobPostings.id), eq(savedJobs.accountId, accountId)),
        )
        .where(eq(jobPostings.id, trimmedId))
        .limit(1);

      if (!row) {
        throw new SafeAppError('NOT_FOUND', 'Job posting not found');
      }

      return {
        id: row.posting.id,
        title: row.posting.title,
        company: row.posting.company,
        location: row.posting.location,
        workMode: deriveWorkMode(row.posting.location, row.posting.employmentType),
        salaryText: row.posting.salaryText ?? null,
        employmentType: row.posting.employmentType ?? null,
        postedAt: row.posting.postedAt ?? null,
        validThrough: row.posting.validThrough ?? null,
        status: row.posting.status,
        isSaved: row.savedAt !== null,
        savedAt: row.savedAt ? row.savedAt.toISOString() : null,
        matchSummary: null,
        provenance: {
          sourceKey: row.posting.primarySourceKey,
          sourceDisplayName: row.sourceDisplayName,
          canonicalUrl: row.posting.canonicalUrl,
          firstSeenAt: row.posting.firstSeenAt.toISOString(),
          lastSeenAt: row.posting.lastSeenAt.toISOString(),
        },
        description: row.posting.description,
      };
    });
  }

  async saveJob(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    jobId: string;
    now?: Date;
  }): Promise<SavedJobMutationResponse> {
    const trimmedId = params.jobId.trim();
    if (!trimmedId) {
      throw new SafeAppError('VALIDATION_FAILED', 'Job ID is required');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'jobs.saved_job_put',
        targetType: 'saved_job',
        targetId: maskIdentifier(trimmedId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: { accountIdMasked: maskAccountId(params.accountId) },
        now,
      },
      async (tx) => {
        const [posting] = await tx
          .select({ id: jobPostings.id })
          .from(jobPostings)
          .where(eq(jobPostings.id, trimmedId))
          .limit(1);

        if (!posting) {
          throw new SafeAppError('NOT_FOUND', 'Job posting not found');
        }

        const [existing] = await tx
          .select()
          .from(savedJobs)
          .where(
            and(eq(savedJobs.accountId, params.accountId), eq(savedJobs.jobPostingId, trimmedId)),
          )
          .limit(1);

        if (existing) {
          return {
            jobId: trimmedId,
            isSaved: true,
            savedAt: existing.savedAt.toISOString(),
          };
        }

        const [inserted] = await tx
          .insert(savedJobs)
          .values({
            id: `sj_${randomUUID()}`,
            accountId: params.accountId,
            jobPostingId: trimmedId,
            savedAt: now,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoNothing({
            target: [savedJobs.accountId, savedJobs.jobPostingId],
          })
          .returning();

        const effectiveSavedAt = inserted?.savedAt ?? now;
        return {
          jobId: trimmedId,
          isSaved: true,
          savedAt: effectiveSavedAt.toISOString(),
        };
      },
    );

    return result;
  }

  async unsaveJob(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    jobId: string;
    now?: Date;
  }): Promise<SavedJobMutationResponse> {
    const trimmedId = params.jobId.trim();
    if (!trimmedId) {
      throw new SafeAppError('VALIDATION_FAILED', 'Job ID is required');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'jobs.saved_job_deleted',
        targetType: 'saved_job',
        targetId: maskIdentifier(trimmedId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: { accountIdMasked: maskAccountId(params.accountId) },
        now,
      },
      async (tx) => {
        await tx
          .delete(savedJobs)
          .where(
            and(eq(savedJobs.accountId, params.accountId), eq(savedJobs.jobPostingId, trimmedId)),
          );

        return {
          jobId: trimmedId,
          isSaved: false,
          savedAt: null,
        };
      },
    );

    return result;
  }
}
