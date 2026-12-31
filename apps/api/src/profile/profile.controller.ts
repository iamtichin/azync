import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Optional,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AzyncDatabase } from '@azync/database';
import { PgAuditTrailRepository, SafeAppError } from '@azync/security';
import {
  AUDIT_REPO,
  AuthSessionGuard,
  DB_CLIENT,
  type AuthenticatedRequest,
  type AuthPrincipal,
} from '../auth/guard.js';
import { CAREER_PROFILE_SERVICE, CareerProfileService } from './profile.service.js';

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

function mergeDeleteQueryAndBody(
  query: Record<string, unknown>,
  body: unknown,
): Record<string, unknown> {
  if (body === undefined) {
    return query ?? {};
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new SafeAppError('VALIDATION_FAILED', 'Invalid delete request body');
  }
  const bodyObj = body as Record<string, unknown>;
  const queryObj = query ?? {};
  if (
    queryObj.expectedVersion !== undefined &&
    bodyObj.expectedVersion !== undefined &&
    String(queryObj.expectedVersion) !== String(bodyObj.expectedVersion)
  ) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      'Conflicting expectedVersion in query and body',
    );
  }
  return { ...bodyObj, ...queryObj };
}

@Controller('profile')
@UseGuards(AuthSessionGuard)
export class ProfileController {
  private readonly service?: CareerProfileService;

  constructor(
    @Optional() @Inject(CAREER_PROFILE_SERVICE) profileService?: CareerProfileService,
    @Optional() @Inject(DB_CLIENT) db?: AzyncDatabase,
    @Optional() @Inject(AUDIT_REPO) auditRepo?: PgAuditTrailRepository,
  ) {
    this.service = profileService ?? (db ? new CareerProfileService(db, auditRepo) : undefined);
  }

  private getService(): CareerProfileService {
    if (!this.service) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Career profile service is not configured');
    }
    return this.service;
  }

  @Get()
  async getProfile(@Req() req: AuthenticatedRequest) {
    const principal = requirePrincipal(req);
    return this.getService().getProfile(principal.accountId);
  }

  @Patch()
  async patchProfile(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const principal = requirePrincipal(req);
    return this.getService().patchProfile({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      rawBody: body,
    });
  }

  @Patch('goal')
  async patchGoal(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const principal = requirePrincipal(req);
    return this.getService().patchCareerGoal({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      rawBody: body,
    });
  }

  @Post('skills')
  async addSkill(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const principal = requirePrincipal(req);
    return this.getService().addSkill({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      rawBody: body,
    });
  }

  @Patch('skills/:id')
  async updateSkill(
    @Req() req: AuthenticatedRequest,
    @Param('id') skillId: string,
    @Body() body: unknown,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().updateSkill({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      skillId,
      rawBody: body,
    });
  }

  @Delete('skills/:id')
  async deleteSkill(
    @Req() req: AuthenticatedRequest,
    @Param('id') skillId: string,
    @Query() query: Record<string, unknown>,
    @Body() body?: unknown,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().deleteSkill({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      skillId,
      rawQueryOrBody: mergeDeleteQueryAndBody(query, body),
    });
  }

  @Post('projects')
  async addProject(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const principal = requirePrincipal(req);
    return this.getService().addProject({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      rawBody: body,
    });
  }

  @Patch('projects/:id')
  async updateProject(
    @Req() req: AuthenticatedRequest,
    @Param('id') projectId: string,
    @Body() body: unknown,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().updateProject({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      projectId,
      rawBody: body,
    });
  }

  @Delete('projects/:id')
  async deleteProject(
    @Req() req: AuthenticatedRequest,
    @Param('id') projectId: string,
    @Query() query: Record<string, unknown>,
    @Body() body?: unknown,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().deleteProject({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      projectId,
      rawQueryOrBody: mergeDeleteQueryAndBody(query, body),
    });
  }

  @Post('experiences')
  async addExperience(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const principal = requirePrincipal(req);
    return this.getService().addExperience({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      rawBody: body,
    });
  }

  @Patch('experiences/:id')
  async updateExperience(
    @Req() req: AuthenticatedRequest,
    @Param('id') experienceId: string,
    @Body() body: unknown,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().updateExperience({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      experienceId,
      rawBody: body,
    });
  }

  @Delete('experiences/:id')
  async deleteExperience(
    @Req() req: AuthenticatedRequest,
    @Param('id') experienceId: string,
    @Query() query: Record<string, unknown>,
    @Body() body?: unknown,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().deleteExperience({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId: resolveRequestId(req),
      experienceId,
      rawQueryOrBody: mergeDeleteQueryAndBody(query, body),
    });
  }
}
