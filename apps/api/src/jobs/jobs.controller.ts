import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Optional,
  Param,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AzyncDatabase } from '@azync/database';
import { PgAuditTrailRepository, SafeAppError } from '@azync/security';
import { z } from 'zod';
import {
  AUDIT_REPO,
  AuthSessionGuard,
  DB_CLIENT,
  type AuthenticatedRequest,
  type AuthPrincipal,
} from '../auth/guard.js';
import { JOBS_READ_SERVICE, JobsReadService } from './jobs-read.service.js';

function requirePrincipal(req: AuthenticatedRequest): AuthPrincipal {
  if (!req.authPrincipal) {
    throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
  }
  return req.authPrincipal;
}

function resolveRequestId(req: AuthenticatedRequest): string | null {
  const raw = req.headers['x-request-id'];
  return typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : null;
}

const EmptyStrictObjectSchema = z.object({}).strict();

function assertEmptyQueryAndBody(query: Record<string, unknown>, body: unknown): void {
  const parsedQuery = EmptyStrictObjectSchema.safeParse(query ?? {});
  const parsedBody = EmptyStrictObjectSchema.safeParse(body === undefined ? {} : body);
  if (!parsedQuery.success || !parsedBody.success) {
    throw new SafeAppError('VALIDATION_FAILED', 'Unexpected query or body parameters');
  }
}

@Controller()
@UseGuards(AuthSessionGuard)
export class JobsController {
  private readonly service?: JobsReadService;

  constructor(
    @Optional() @Inject(JOBS_READ_SERVICE) jobsService?: JobsReadService,
    @Optional() @Inject(DB_CLIENT) db?: AzyncDatabase,
    @Optional() @Inject(AUDIT_REPO) auditRepo?: PgAuditTrailRepository,
  ) {
    this.service = jobsService ?? (db ? new JobsReadService(db, auditRepo) : undefined);
  }

  private getService(): JobsReadService {
    if (!this.service) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Jobs service is not configured');
    }
    return this.service;
  }

  @Get('jobs')
  async listJobs(@Req() req: AuthenticatedRequest, @Query() query: Record<string, unknown>) {
    const principal = requirePrincipal(req);
    return this.getService().listJobs(principal.accountId, query);
  }

  @Get('jobs/:id')
  async getJobDetail(@Req() req: AuthenticatedRequest, @Param('id') jobId: string) {
    const principal = requirePrincipal(req);
    return this.getService().getJobDetail(principal.accountId, jobId);
  }

  @Put('saved-jobs/:jobId')
  async saveJob(
    @Req() req: AuthenticatedRequest,
    @Param('jobId') jobId: string,
    @Query() query: Record<string, unknown>,
    @Body() body?: unknown,
  ) {
    const principal = requirePrincipal(req);
    assertEmptyQueryAndBody(query, body);
    return this.getService().saveJob({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      jobId,
    });
  }

  @Delete('saved-jobs/:jobId')
  async unsaveJob(
    @Req() req: AuthenticatedRequest,
    @Param('jobId') jobId: string,
    @Query() query: Record<string, unknown>,
    @Body() body?: unknown,
  ) {
    const principal = requirePrincipal(req);
    assertEmptyQueryAndBody(query, body);
    return this.getService().unsaveJob({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      jobId,
    });
  }
}
