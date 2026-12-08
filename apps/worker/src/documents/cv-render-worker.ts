import { randomUUID } from 'node:crypto';
import { and, eq, isNull } from 'drizzle-orm';
import {
  accounts,
  auditEvents,
  cvArtifacts,
  cvDrafts,
  cvRevisions,
  documentKits,
  jobRuns,
  withAccountRls,
  type AzyncDatabase,
  type CvArtifactRow,
  type CvRevisionRow,
} from '@azync/database';
import {
  acquireLease,
  assertExecutionAuthorized,
  completeJobRun,
  enqueueJobRun,
  type EnqueueJobRunResult,
  type PgBoss,
} from '@azync/jobs';
import { SafeAppError } from '@azync/security';
import {
  assertRevisionArtifactBinding,
  CvRenderSnapshotInputSchema,
  type CvPdfRendererPort,
  type CvRenderSnapshotInput,
  type LocalPrivateArtifactStorage,
} from '@azync/cv-renderer';

export const CV_RENDER_JOB_TYPE = 'cv_render_pdf';

export interface EnqueueCvRenderInput {
  accountId: string;
  revisionId: string;
  idempotencyKey: string;
  approvalVersion: number;
  consentVersion: number;
  queueName?: string;
  now?: Date;
}

export interface ProcessCvRenderInput {
  jobRunId: string;
  accountId: string;
  revisionId: string;
  idempotencyKey: string;
  leaseOwner: string;
  leaseDurationMs: number;
  expectedApprovalVersion: number;
  expectedConsentVersion: number;
  pageCount: number;
  simulateStorageFailure?: boolean;
  simulateDbFailureAfterStorage?: boolean;
  simulateCompleteJobRunFailure?: boolean;
  now?: Date;
}

export interface ProcessCvRenderResult {
  artifact: CvArtifactRow;
  deduplicated: boolean;
}

export interface PreviewOrExportRequest {
  accountId: string;
  revisionId: string;
  expectedTemplateId: string;
  expectedTemplateVersion: string;
  expectedRevisionNumber: number;
  expectedSnapshotChecksum: string;
  expectedPdfChecksum: string;
}

export interface PreviewOrExportResult {
  artifact: CvArtifactRow;
  pdfBytes: Buffer;
}

export async function enqueueCvRenderJob(
  db: AzyncDatabase,
  boss: PgBoss,
  input: EnqueueCvRenderInput,
): Promise<EnqueueJobRunResult> {
  return enqueueJobRun(db, boss, {
    accountId: input.accountId,
    runType: CV_RENDER_JOB_TYPE,
    idempotencyKey: input.idempotencyKey,
    payload: {
      targetId: input.revisionId,
    },
    approvalVersion: input.approvalVersion,
    approvalState: 'approved',
    consentVersion: input.consentVersion,
    ...(input.queueName !== undefined ? { queueName: input.queueName } : {}),
    ...(input.now !== undefined ? { now: input.now } : {}),
  });
}

export class CvRenderWorker {
  constructor(
    private readonly db: AzyncDatabase,
    private readonly storage: LocalPrivateArtifactStorage,
    private readonly renderer: CvPdfRendererPort,
  ) {}

  async processRenderJob(input: ProcessCvRenderInput): Promise<ProcessCvRenderResult> {
    const now = input.now ?? new Date();

    const leased = await acquireLease(this.db, {
      jobRunId: input.jobRunId,
      accountId: input.accountId,
      leaseOwner: input.leaseOwner,
      leaseDurationMs: input.leaseDurationMs,
      now,
    });

    await assertExecutionAuthorized(this.db, {
      jobRunId: leased.id,
      accountId: input.accountId,
      expectedApprovalVersion: input.expectedApprovalVersion,
      expectedConsentVersion: input.expectedConsentVersion,
    });

    const revision = await this.loadActiveApprovedRevision(
      input.accountId,
      input.revisionId,
      input.expectedApprovalVersion,
      input.expectedConsentVersion,
    );

    const existingArtifact = await this.findExistingArtifact(
      input.accountId,
      input.revisionId,
      input.idempotencyKey,
    );
    if (existingArtifact) {
      await completeJobRun(this.db, {
        jobRunId: leased.id,
        accountId: input.accountId,
        leaseToken: leased.leaseToken!,
        expectedVersion: leased.version,
        status: 'succeeded',
        now,
      });
      return { artifact: existingArtifact, deduplicated: true };
    }

    const parsedSnapshot = CvRenderSnapshotInputSchema.safeParse(revision.snapshotData);
    if (!parsedSnapshot.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid stored CV revision snapshot');
    }

    const rendered = await this.renderer.renderPdf(parsedSnapshot.data as CvRenderSnapshotInput);
    if (rendered.snapshotChecksum !== revision.snapshotChecksum) {
      throw new SafeAppError('VERSION_CONFLICT', 'Rendered snapshot checksum mismatch');
    }

    let wroteNewFile = false;
    let txResult: ProcessCvRenderResult;
    try {
      txResult = await withAccountRls(this.db, input.accountId, async (tx) => {
        // Lock revision and job_run FOR UPDATE before writing storage or inserting artifact
        const [revRow] = await tx
          .select()
          .from(cvRevisions)
          .where(
            and(
              eq(cvRevisions.id, input.revisionId),
              eq(cvRevisions.accountId, input.accountId),
              isNull(cvRevisions.deletedAt),
            ),
          )
          .for('update');
        if (!revRow) {
          throw new SafeAppError('NOT_FOUND', 'CV revision not found or deleted');
        }
        if (!revRow.isApproved) {
          throw new SafeAppError('APPROVAL_REQUIRED', 'CV revision is not approved for PDF export');
        }
        if (revRow.approvalVersion !== input.expectedApprovalVersion) {
          throw new SafeAppError('VERSION_CONFLICT', 'Stale CV revision approvalVersion');
        }
        if (revRow.consentVersion !== input.expectedConsentVersion) {
          throw new SafeAppError('VERSION_CONFLICT', 'Stale CV revision consentVersion');
        }

        const [runRow] = await tx
          .select()
          .from(jobRuns)
          .where(and(eq(jobRuns.id, leased.id), eq(jobRuns.accountId, input.accountId)))
          .for('update');
        if (!runRow) {
          throw new SafeAppError('NOT_FOUND', 'Job run not found');
        }
        if (runRow.consentRevokedAt !== null) {
          throw new SafeAppError('FORBIDDEN', 'Consent revoked before artifact commit');
        }
        if (runRow.consentVersion !== input.expectedConsentVersion) {
          throw new SafeAppError('VERSION_CONFLICT', 'Consent version changed before commit');
        }
        if (runRow.approvalVersion !== input.expectedApprovalVersion) {
          throw new SafeAppError('VERSION_CONFLICT', 'Approval version changed before commit');
        }
        if (
          runRow.status !== 'running' ||
          runRow.leaseToken !== leased.leaseToken ||
          runRow.version !== leased.version ||
          runRow.leaseExpiresAt === null ||
          runRow.leaseExpiresAt.getTime() <= now.getTime()
        ) {
          throw new SafeAppError(
            'VERSION_CONFLICT',
            'Zombie render rejected: stale leaseToken, version, or expired lease',
          );
        }

        const [dupArtifact] = await tx
          .select()
          .from(cvArtifacts)
          .where(eq(cvArtifacts.revisionId, input.revisionId));
        if (dupArtifact) {
          if (dupArtifact.accountId !== input.accountId) {
            throw new SafeAppError('NOT_FOUND', 'CV revision not found');
          }
          if (dupArtifact.deletedAt !== null || dupArtifact.status === 'purged') {
            throw new SafeAppError('NOT_FOUND', 'CV artifact has been deleted');
          }
          return { artifact: dupArtifact, deduplicated: true };
        }

        wroteNewFile = true;
        const receipt = this.storage.writeArtifactAtomically(
          input.accountId,
          input.revisionId,
          rendered.pdfBuffer,
          { simulateFailureBeforeCommit: input.simulateStorageFailure === true },
        );

        if (input.simulateDbFailureAfterStorage) {
          throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Simulated DB failure after storage write');
        }

        const artifactId = `art_${randomUUID()}`;
        const [inserted] = await tx
          .insert(cvArtifacts)
          .values({
            id: artifactId,
            accountId: input.accountId,
            revisionId: input.revisionId,
            jobRunId: leased.id,
            idempotencyKey: input.idempotencyKey,
            templateId: rendered.templateId,
            templateVersion: rendered.templateVersion,
            revisionNumber: rendered.revisionNumber,
            snapshotChecksum: rendered.snapshotChecksum,
            pdfChecksum: receipt.pdfChecksum,
            byteSize: receipt.byteSize,
            pageCount: input.pageCount,
            storageKey: receipt.storageKey,
            status: 'ready',
            deletedAt: null,
            createdAt: now,
            updatedAt: now,
          })
          .returning();

        if (!inserted) {
          throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to insert CV artifact record');
        }

        await tx.insert(auditEvents).values({
          id: `aud_${randomUUID()}`,
          accountId: input.accountId,
          actorRole: 'worker_runtime',
          action: 'cv.artifact.committed',
          targetType: 'cv_artifact',
          targetId: inserted.id,
          outcome: 'succeeded',
          reasonCode: null,
          requestId: null,
          traceId: null,
          maskedPayload: {
            revisionId: input.revisionId,
            templateId: rendered.templateId,
            revisionNumber: rendered.revisionNumber,
            byteSize: receipt.byteSize,
          },
          createdAt: now,
        });

        return { artifact: inserted, deduplicated: false };
      });
    } catch (err) {
      // Roll back storage only if this invocation wrote a new file and the DB transaction did not commit
      if (wroteNewFile) {
        this.storage.purgeRevisionArtifact(input.accountId, input.revisionId);
      }
      throw err;
    }

    if (input.simulateCompleteJobRunFailure) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Simulated completeJobRun failure after commit');
    }

    await completeJobRun(this.db, {
      jobRunId: leased.id,
      accountId: input.accountId,
      leaseToken: leased.leaseToken!,
      expectedVersion: leased.version,
      status: 'succeeded',
      now,
    });

    return txResult;
  }

  private async findExistingArtifact(
    accountId: string,
    revisionId: string,
    idempotencyKey: string,
  ): Promise<CvArtifactRow | null> {
    const [existingByKey] = await withAccountRls(this.db, accountId, (tx) =>
      tx
        .select()
        .from(cvArtifacts)
        .where(
          and(eq(cvArtifacts.accountId, accountId), eq(cvArtifacts.idempotencyKey, idempotencyKey)),
        ),
    );
    if (existingByKey) {
      if (existingByKey.deletedAt !== null || existingByKey.status === 'purged') {
        throw new SafeAppError('NOT_FOUND', 'CV artifact has been deleted');
      }
      return existingByKey;
    }

    const [existingByRevision] = await withAccountRls(this.db, accountId, (tx) =>
      tx
        .select()
        .from(cvArtifacts)
        .where(eq(cvArtifacts.revisionId, revisionId)),
    );
    if (existingByRevision) {
      if (existingByRevision.accountId !== accountId) {
        throw new SafeAppError('NOT_FOUND', 'CV revision not found');
      }
      if (existingByRevision.deletedAt !== null || existingByRevision.status === 'purged') {
        throw new SafeAppError('NOT_FOUND', 'CV artifact has been deleted');
      }
      return existingByRevision;
    }

    return null;
  }

  async getArtifactForPreview(req: PreviewOrExportRequest): Promise<PreviewOrExportResult> {
    return this.getArtifactVerified(req, 'cv.artifact.previewed');
  }

  async getArtifactForExport(req: PreviewOrExportRequest): Promise<PreviewOrExportResult> {
    return this.getArtifactVerified(req, 'cv.artifact.exported');
  }

  private async getArtifactVerified(
    req: PreviewOrExportRequest,
    auditAction: string,
  ): Promise<PreviewOrExportResult> {
    const [account] = await this.db
      .select({ id: accounts.id, status: accounts.status })
      .from(accounts)
      .where(eq(accounts.id, req.accountId));
    if (!account || account.status !== 'active') {
      throw new SafeAppError('NOT_FOUND', 'Artifact not found');
    }

    const { artifact } = await withAccountRls(this.db, req.accountId, async (tx) => {
      const [foundArtifact] = await tx
        .select()
        .from(cvArtifacts)
        .where(
          and(
            eq(cvArtifacts.revisionId, req.revisionId),
            eq(cvArtifacts.accountId, req.accountId),
            isNull(cvArtifacts.deletedAt),
          ),
        );

      if (!foundArtifact || foundArtifact.status !== 'ready') {
        throw new SafeAppError('NOT_FOUND', 'Artifact not found');
      }

      const [foundRevision] = await tx
        .select()
        .from(cvRevisions)
        .where(
          and(
            eq(cvRevisions.id, req.revisionId),
            eq(cvRevisions.accountId, req.accountId),
            isNull(cvRevisions.deletedAt),
          ),
        );

      if (!foundRevision || !foundRevision.isApproved) {
        throw new SafeAppError('NOT_FOUND', 'Approved CV revision not found');
      }
      return { artifact: foundArtifact, revision: foundRevision };
    });

    assertRevisionArtifactBinding(
      {
        revisionId: req.revisionId,
        templateId: req.expectedTemplateId,
        templateVersion: req.expectedTemplateVersion,
        revisionNumber: req.expectedRevisionNumber,
        snapshotChecksum: req.expectedSnapshotChecksum,
        pdfChecksum: req.expectedPdfChecksum,
      },
      {
        revisionId: artifact.revisionId,
        templateId: artifact.templateId,
        templateVersion: artifact.templateVersion,
        revisionNumber: artifact.revisionNumber,
        snapshotChecksum: artifact.snapshotChecksum,
        pdfChecksum: artifact.pdfChecksum,
      },
    );

    const pdfBytes = this.storage.readArtifactVerified(
      req.accountId,
      req.revisionId,
      artifact.pdfChecksum,
    );

    await withAccountRls(this.db, req.accountId, (tx) =>
      tx.insert(auditEvents).values({
        id: `aud_${randomUUID()}`,
        accountId: req.accountId,
        actorRole: 'worker_runtime',
        action: auditAction,
        targetType: 'cv_artifact',
        targetId: artifact.id,
        outcome: 'succeeded',
        reasonCode: null,
        requestId: null,
        traceId: null,
        maskedPayload: {
          revisionId: req.revisionId,
          templateId: artifact.templateId,
          revisionNumber: artifact.revisionNumber,
        },
        createdAt: new Date(),
      }),
    );

    return { artifact, pdfBytes };
  }

  async purgeAccountCvData(accountId: string, now: Date = new Date()): Promise<{ purgedFiles: number }> {
    await withAccountRls(this.db, accountId, async (tx) => {
      await tx
        .update(cvArtifacts)
        .set({ status: 'purged', storageKey: '[PURGED]', deletedAt: now, updatedAt: now })
        .where(eq(cvArtifacts.accountId, accountId));
      await tx
        .update(cvRevisions)
        .set({ snapshotData: {}, deletedAt: now })
        .where(eq(cvRevisions.accountId, accountId));
      await tx
        .update(cvDrafts)
        .set({ title: '[PURGED]', profileData: {}, deletedAt: now, updatedAt: now })
        .where(eq(cvDrafts.accountId, accountId));
      await tx
        .update(documentKits)
        .set({
          targetRole: '[PURGED]',
          targetCompany: '[PURGED]',
          verifiedEvidence: [],
          claims: [],
          deletedAt: now,
          updatedAt: now,
        })
        .where(eq(documentKits.accountId, accountId));
      await tx
        .update(jobRuns)
        .set({ consentRevokedAt: now, updatedAt: now })
        .where(eq(jobRuns.accountId, accountId));
      await tx.insert(auditEvents).values({
        id: `aud_${randomUUID()}`,
        accountId,
        actorRole: 'worker_runtime',
        action: 'cv.account.purged',
        targetType: 'account',
        targetId: accountId,
        outcome: 'succeeded',
        reasonCode: null,
        requestId: null,
        traceId: null,
        maskedPayload: { purgedAt: now.toISOString() },
        createdAt: now,
      });
    });

    const purgedFiles = this.storage.purgeAccountArtifacts(accountId);
    return { purgedFiles };
  }

  private async loadActiveApprovedRevision(
    accountId: string,
    revisionId: string,
    expectedApprovalVersion: number,
    expectedConsentVersion: number,
  ): Promise<CvRevisionRow> {
    return withAccountRls(this.db, accountId, async (tx) => {
      const [revision] = await tx
        .select()
        .from(cvRevisions)
        .where(
          and(
            eq(cvRevisions.id, revisionId),
            eq(cvRevisions.accountId, accountId),
            isNull(cvRevisions.deletedAt),
          ),
        );

      if (!revision) {
        throw new SafeAppError('NOT_FOUND', 'CV revision not found');
      }
      if (!revision.isApproved) {
        throw new SafeAppError('APPROVAL_REQUIRED', 'CV revision is not approved for PDF export');
      }
      if (revision.approvalVersion !== expectedApprovalVersion) {
        throw new SafeAppError('VERSION_CONFLICT', 'Stale CV revision approvalVersion');
      }
      if (revision.consentVersion !== expectedConsentVersion) {
        throw new SafeAppError('VERSION_CONFLICT', 'Stale CV revision consentVersion');
      }

      const [draft] = await tx
        .select({ id: cvDrafts.id })
        .from(cvDrafts)
        .where(
          and(
            eq(cvDrafts.id, revision.draftId),
            eq(cvDrafts.accountId, accountId),
            isNull(cvDrafts.deletedAt),
          ),
        );

      if (!draft) {
        throw new SafeAppError('NOT_FOUND', 'CV draft deleted');
      }

      return revision;
    });
  }
}
