import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Optional } from '@nestjs/common';
import { and, asc, eq, sql } from 'drizzle-orm';
import {
  CareerGoalSchema,
  DeleteProfileItemInputSchema,
  OnboardingCareerContextSchema,
  OnboardingCareerGoalSchema,
  PatchCareerGoalInputSchema,
  PatchProfileExperienceInputSchema,
  PatchProfileInputSchema,
  PatchProfileProjectInputSchema,
  PatchProfileSkillInputSchema,
  ProfileEducationItemSchema,
  ProfileLinkItemSchema,
  SkillProficiencySchema,
  UpsertProfileExperienceInputSchema,
  UpsertProfileProjectInputSchema,
  UpsertProfileSkillInputSchema,
  computeProfileCompleteness,
  type CareerGoal,
  type CareerProfileView,
  type ProfileBasics,
  type ProfileEducationItem,
  type ProfileExperienceItem,
  type ProfileLinkItem,
  type ProfileProjectItem,
  type ProfileSkillItem,
} from '@azync/contracts';
import {
  accountOnboardingStates,
  accounts,
  careerProfiles,
  profileExperiences,
  profileProjects,
  profileSkills,
  withAccountRls,
  type AzyncDatabase,
  type AzyncDbTransaction,
  type CareerProfileRow,
  type ProfileExperienceRow,
  type ProfileProjectRow,
  type ProfileSkillRow,
} from '@azync/database';
import {
  maskAccountId,
  maskIdentifier,
  PgAuditTrailRepository,
  SafeAppError,
} from '@azync/security';
import { AUDIT_REPO, DB_CLIENT } from '../auth/guard.js';

export const CAREER_PROFILE_SERVICE = Symbol('AZYNC_CAREER_PROFILE_SERVICE');

function toEducationItems(raw: unknown): ProfileEducationItem[] {
  if (!Array.isArray(raw)) return [];
  const items: ProfileEducationItem[] = [];
  for (const entry of raw) {
    const parsed = ProfileEducationItemSchema.safeParse(entry);
    if (parsed.success) items.push(parsed.data);
  }
  return items;
}

function toLinkItems(raw: unknown): ProfileLinkItem[] {
  if (!Array.isArray(raw)) return [];
  const items: ProfileLinkItem[] = [];
  for (const entry of raw) {
    const parsed = ProfileLinkItemSchema.safeParse(entry);
    if (parsed.success) items.push(parsed.data);
  }
  return items;
}

function toCareerGoal(raw: unknown): CareerGoal | null {
  if (!raw) return null;
  const parsed = CareerGoalSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

function toSkillItem(row: ProfileSkillRow): ProfileSkillItem {
  return {
    id: row.id,
    name: row.name,
    proficiency: SkillProficiencySchema.catch('unknown').parse(row.proficiency),
    evidenceIds: Array.isArray(row.evidenceIds) ? row.evidenceIds : [],
  };
}

function toProjectItem(row: ProfileProjectRow): ProfileProjectItem {
  return {
    id: row.id,
    title: row.title,
    role: row.role,
    contribution: row.contribution,
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    repoUrl: row.repoUrl ?? null,
    demoUrl: row.demoUrl ?? null,
    startDate: row.startDate ?? null,
    endDate: row.endDate ?? null,
  };
}

function toExperienceItem(row: ProfileExperienceRow): ProfileExperienceItem {
  return {
    id: row.id,
    company: row.company,
    title: row.title,
    achievements: row.achievements,
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    startDate: row.startDate ?? null,
    endDate: row.endDate ?? null,
  };
}

function buildProfileView(
  profile: CareerProfileRow,
  skillRows: ProfileSkillRow[],
  projectRows: ProfileProjectRow[],
  experienceRows: ProfileExperienceRow[],
): CareerProfileView {
  const basics: ProfileBasics = {
    fullName: profile.fullName ?? null,
    contactEmail: profile.contactEmail ?? null,
    phone: profile.phone ?? null,
    headline: profile.headline ?? null,
    location: profile.location ?? null,
    summary: profile.summary ?? null,
    education: toEducationItems(profile.education),
    links: toLinkItems(profile.links),
  };
  const careerGoal = toCareerGoal(profile.careerGoal);
  const skills = skillRows.map(toSkillItem);
  const projects = projectRows.map(toProjectItem);
  const experiences = experienceRows.map(toExperienceItem);

  return {
    accountId: profile.accountId,
    profileVersion: profile.profileVersion,
    basics,
    careerGoal,
    skills,
    projects,
    experiences,
    completeness: computeProfileCompleteness({
      fullName: basics.fullName,
      careerGoal,
      skillsCount: skills.length,
      projectsCount: projects.length,
      experiencesCount: experiences.length,
    }),
    updatedAt: profile.updatedAt.toISOString(),
  };
}

@Injectable()
export class CareerProfileService {
  constructor(
    @Optional() @Inject(DB_CLIENT) private readonly db?: AzyncDatabase,
    @Optional() @Inject(AUDIT_REPO) private readonly auditRepo?: PgAuditTrailRepository,
  ) {}

  private requireDbAndAudit(): { db: AzyncDatabase; auditRepo: PgAuditTrailRepository } {
    if (!this.db) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Database client is not configured');
    }
    if (!this.auditRepo) {
      throw new SafeAppError('AUDIT_FAILED', 'Mandatory audit repository is not configured');
    }
    return { db: this.db, auditRepo: this.auditRepo };
  }

  private async ensureHydratedProfileInTx(
    tx: AzyncDbTransaction,
    accountId: string,
    now: Date,
  ): Promise<CareerProfileRow> {
    await tx.execute(sql`SELECT id FROM accounts WHERE id = ${accountId} FOR UPDATE`);

    const [existing] = await tx
      .select()
      .from(careerProfiles)
      .where(eq(careerProfiles.accountId, accountId))
      .limit(1);

    if (existing) {
      return existing;
    }

    const [accountRow] = await tx
      .select({ displayName: accounts.displayName })
      .from(accounts)
      .where(eq(accounts.id, accountId))
      .limit(1);

    const [onboardingRow] = await tx
      .select()
      .from(accountOnboardingStates)
      .where(eq(accountOnboardingStates.accountId, accountId))
      .limit(1);

    const onboardingGoal = onboardingRow?.careerGoal
      ? OnboardingCareerGoalSchema.safeParse(onboardingRow.careerGoal).data ?? null
      : null;
    const onboardingContext = onboardingRow?.careerContext
      ? OnboardingCareerContextSchema.safeParse(onboardingRow.careerContext).data ?? null
      : null;

    const hydratedGoal: CareerGoal | null = onboardingGoal
      ? {
          targetRole: onboardingGoal.targetRole ?? null,
          level: onboardingGoal.level ?? null,
          preferredLocations: onboardingGoal.location ? [onboardingGoal.location] : [],
          workModes: [],
        }
      : null;

    const fullName =
      accountRow?.displayName && accountRow.displayName.trim().length > 0
        ? accountRow.displayName.trim()
        : null;

    const [inserted] = await tx
      .insert(careerProfiles)
      .values({
        accountId,
        profileVersion: 1,
        fullName,
        contactEmail: null,
        phone: null,
        headline: null,
        location: onboardingGoal?.location ?? null,
        summary: onboardingContext?.summaryNote ?? null,
        education: [],
        links: [],
        careerGoal: hydratedGoal,
        hydratedFromOnboardingAt: onboardingRow ? now : null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (onboardingContext && onboardingContext.skills.length > 0) {
      const seen = new Set<string>();
      const skillValues = [];
      for (const rawSkill of onboardingContext.skills) {
        const name = rawSkill.trim();
        const key = name.toLowerCase();
        if (!name || seen.has(key)) continue;
        seen.add(key);
        skillValues.push({
          id: `sk_${randomUUID()}`,
          accountId,
          name,
          proficiency: 'unknown' as const,
          evidenceIds: [],
          createdAt: new Date(now.getTime() + skillValues.length),
          updatedAt: now,
        });
      }
      if (skillValues.length > 0) {
        await tx.insert(profileSkills).values(skillValues);
      }
    }

    return inserted!;
  }

  private async loadViewInTx(
    tx: AzyncDbTransaction,
    accountId: string,
    profileRow: CareerProfileRow,
  ): Promise<CareerProfileView> {
    const [skillRows, projectRows, experienceRows] = await Promise.all([
      tx
        .select()
        .from(profileSkills)
        .where(eq(profileSkills.accountId, accountId))
        .orderBy(asc(profileSkills.createdAt), asc(profileSkills.id)),
      tx
        .select()
        .from(profileProjects)
        .where(eq(profileProjects.accountId, accountId))
        .orderBy(asc(profileProjects.createdAt), asc(profileProjects.id)),
      tx
        .select()
        .from(profileExperiences)
        .where(eq(profileExperiences.accountId, accountId))
        .orderBy(asc(profileExperiences.createdAt), asc(profileExperiences.id)),
    ]);

    return buildProfileView(profileRow, skillRows, projectRows, experienceRows);
  }

  private assertExpectedVersion(
    currentVersion: number,
    expectedVersion: number | undefined,
  ): void {
    if (expectedVersion !== undefined && expectedVersion !== currentVersion) {
      throw new SafeAppError('VERSION_CONFLICT', 'Career profile version conflict', {
        statusCode: 409,
      });
    }
  }

  private async assertValidEvidenceIds(
    tx: AzyncDbTransaction,
    accountId: string,
    evidenceIds: string[],
  ): Promise<string[]> {
    if (evidenceIds.length === 0) return [];
    const uniqueIds = [...new Set(evidenceIds)];
    const [projects, experiences] = await Promise.all([
      tx
        .select({ id: profileProjects.id })
        .from(profileProjects)
        .where(eq(profileProjects.accountId, accountId)),
      tx
        .select({ id: profileExperiences.id })
        .from(profileExperiences)
        .where(eq(profileExperiences.accountId, accountId)),
    ]);
    const validIds = new Set([...projects.map((p) => p.id), ...experiences.map((e) => e.id)]);
    for (const id of uniqueIds) {
      if (!validIds.has(id)) {
        throw new SafeAppError('VALIDATION_FAILED', 'Referenced evidence item does not exist');
      }
    }
    return uniqueIds;
  }

  private async bumpProfileVersion(
    tx: AzyncDbTransaction,
    profile: CareerProfileRow,
    now: Date,
  ): Promise<CareerProfileRow> {
    const [updated] = await tx
      .update(careerProfiles)
      .set({
        profileVersion: profile.profileVersion + 1,
        updatedAt: now,
      })
      .where(eq(careerProfiles.accountId, profile.accountId))
      .returning();
    return updated!;
  }

  async getProfile(accountId: string, now: Date = new Date()): Promise<CareerProfileView> {
    if (!this.db) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Database client is not configured');
    }
    return withAccountRls(this.db, accountId, async (tx) => {
      const [existing] = await tx
        .select()
        .from(careerProfiles)
        .where(eq(careerProfiles.accountId, accountId))
        .limit(1);
      const profile = existing ?? (await this.ensureHydratedProfileInTx(tx, accountId, now));
      return this.loadViewInTx(tx, accountId, profile);
    });
  }

  async patchProfile(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    rawBody: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = PatchProfileInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid profile update payload');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();
    const input = parsed.data;

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.basics_updated',
        targetType: 'career_profile',
        targetId: maskIdentifier(params.accountId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          updatedFields: Object.keys(input.basics),
        },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, input.expectedVersion);

        const nextEducation =
          input.basics.education !== undefined
            ? input.basics.education.map((item) => ({
                id: item.id ?? `edu_${randomUUID()}`,
                school: item.school,
                degree: item.degree,
                major: item.major ?? null,
                startDate: item.startDate ?? null,
                endDate: item.endDate ?? null,
              }))
            : current.education;

        const nextLinks =
          input.basics.links !== undefined
            ? input.basics.links.map((item) => ({
                id: item.id ?? `lnk_${randomUUID()}`,
                label: item.label,
                url: item.url,
              }))
            : current.links;

        const [updated] = await tx
          .update(careerProfiles)
          .set({
            fullName:
              input.basics.fullName !== undefined ? input.basics.fullName : current.fullName,
            contactEmail:
              input.basics.contactEmail !== undefined
                ? input.basics.contactEmail
                : current.contactEmail,
            phone: input.basics.phone !== undefined ? input.basics.phone : current.phone,
            headline:
              input.basics.headline !== undefined ? input.basics.headline : current.headline,
            location:
              input.basics.location !== undefined ? input.basics.location : current.location,
            summary: input.basics.summary !== undefined ? input.basics.summary : current.summary,
            education: nextEducation,
            links: nextLinks,
            profileVersion: current.profileVersion + 1,
            updatedAt: now,
          })
          .where(eq(careerProfiles.accountId, params.accountId))
          .returning();

        return this.loadViewInTx(tx, params.accountId, updated!);
      },
    );

    return result;
  }

  async patchCareerGoal(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    rawBody: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = PatchCareerGoalInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid career goal payload');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();
    const input = parsed.data;

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.goal_updated',
        targetType: 'career_profile',
        targetId: maskIdentifier(params.accountId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          hasTargetRole: input.targetRole !== undefined ? Boolean(input.targetRole) : undefined,
        },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, input.expectedVersion);

        const existingGoal = toCareerGoal(current.careerGoal) ?? {
          targetRole: null,
          level: null,
          preferredLocations: [],
          workModes: [],
        };

        const nextGoal: CareerGoal = {
          targetRole:
            input.targetRole !== undefined ? input.targetRole : existingGoal.targetRole,
          level: input.level !== undefined ? input.level : existingGoal.level,
          preferredLocations:
            input.preferredLocations !== undefined
              ? input.preferredLocations
              : existingGoal.preferredLocations,
          workModes: input.workModes !== undefined ? input.workModes : existingGoal.workModes,
        };

        const [updated] = await tx
          .update(careerProfiles)
          .set({
            careerGoal: nextGoal,
            profileVersion: current.profileVersion + 1,
            updatedAt: now,
          })
          .where(eq(careerProfiles.accountId, params.accountId))
          .returning();

        return this.loadViewInTx(tx, params.accountId, updated!);
      },
    );

    return result;
  }

  async addSkill(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    rawBody: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = UpsertProfileSkillInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid skill payload');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();
    const input = parsed.data;
    const skillId = `sk_${randomUUID()}`;

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.skill_added',
        targetType: 'profile_skill',
        targetId: maskIdentifier(skillId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          proficiency: input.proficiency,
          evidenceCount: input.evidenceIds.length,
        },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, input.expectedVersion);
        const evidenceIds = await this.assertValidEvidenceIds(
          tx,
          params.accountId,
          input.evidenceIds,
        );

        await tx.insert(profileSkills).values({
          id: skillId,
          accountId: params.accountId,
          name: input.name,
          proficiency: input.proficiency,
          evidenceIds,
          createdAt: now,
          updatedAt: now,
        });

        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }

  async updateSkill(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    skillId: string;
    rawBody: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = PatchProfileSkillInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid skill update payload');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();
    const input = parsed.data;

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.skill_updated',
        targetType: 'profile_skill',
        targetId: maskIdentifier(params.skillId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          updatedFields: Object.keys(input).filter((k) => k !== 'expectedVersion'),
        },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, input.expectedVersion);

        const [existing] = await tx
          .select()
          .from(profileSkills)
          .where(
            and(eq(profileSkills.id, params.skillId), eq(profileSkills.accountId, params.accountId)),
          )
          .limit(1);

        if (!existing) {
          throw new SafeAppError('NOT_FOUND', 'Skill not found');
        }

        const nextEvidenceIds =
          input.evidenceIds !== undefined
            ? await this.assertValidEvidenceIds(tx, params.accountId, input.evidenceIds)
            : existing.evidenceIds;

        await tx
          .update(profileSkills)
          .set({
            name: input.name !== undefined ? input.name : existing.name,
            proficiency:
              input.proficiency !== undefined ? input.proficiency : existing.proficiency,
            evidenceIds: nextEvidenceIds,
            updatedAt: now,
          })
          .where(
            and(eq(profileSkills.id, params.skillId), eq(profileSkills.accountId, params.accountId)),
          );

        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }

  async deleteSkill(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    skillId: string;
    rawQueryOrBody?: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = DeleteProfileItemInputSchema.safeParse(params.rawQueryOrBody ?? {});
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid delete skill parameters');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.skill_deleted',
        targetType: 'profile_skill',
        targetId: maskIdentifier(params.skillId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: { accountIdMasked: maskAccountId(params.accountId) },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, parsed.data.expectedVersion);

        const deleted = await tx
          .delete(profileSkills)
          .where(
            and(eq(profileSkills.id, params.skillId), eq(profileSkills.accountId, params.accountId)),
          )
          .returning({ id: profileSkills.id });

        if (deleted.length === 0) {
          throw new SafeAppError('NOT_FOUND', 'Skill not found');
        }

        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }

  async addProject(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    rawBody: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = UpsertProfileProjectInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid project payload');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();
    const input = parsed.data;
    const projectId = `prj_${randomUUID()}`;

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.project_added',
        targetType: 'profile_project',
        targetId: maskIdentifier(projectId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          techCount: input.technologies.length,
        },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, input.expectedVersion);

        await tx.insert(profileProjects).values({
          id: projectId,
          accountId: params.accountId,
          title: input.title,
          role: input.role,
          contribution: input.contribution,
          technologies: input.technologies,
          repoUrl: input.repoUrl ?? null,
          demoUrl: input.demoUrl ?? null,
          startDate: input.startDate ?? null,
          endDate: input.endDate ?? null,
          createdAt: now,
          updatedAt: now,
        });

        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }

  async updateProject(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    projectId: string;
    rawBody: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = PatchProfileProjectInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid project update payload');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();
    const input = parsed.data;

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.project_updated',
        targetType: 'profile_project',
        targetId: maskIdentifier(params.projectId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          updatedFields: Object.keys(input).filter((k) => k !== 'expectedVersion'),
        },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, input.expectedVersion);

        const [existing] = await tx
          .select()
          .from(profileProjects)
          .where(
            and(
              eq(profileProjects.id, params.projectId),
              eq(profileProjects.accountId, params.accountId),
            ),
          )
          .limit(1);

        if (!existing) {
          throw new SafeAppError('NOT_FOUND', 'Project not found');
        }

        const nextStart = input.startDate !== undefined ? input.startDate : existing.startDate;
        const nextEnd = input.endDate !== undefined ? input.endDate : existing.endDate;
        if (nextStart && nextEnd && nextEnd < nextStart) {
          throw new SafeAppError('VALIDATION_FAILED', 'endDate must be on or after startDate');
        }

        await tx
          .update(profileProjects)
          .set({
            title: input.title !== undefined ? input.title : existing.title,
            role: input.role !== undefined ? input.role : existing.role,
            contribution:
              input.contribution !== undefined ? input.contribution : existing.contribution,
            technologies:
              input.technologies !== undefined ? input.technologies : existing.technologies,
            repoUrl: input.repoUrl !== undefined ? input.repoUrl : existing.repoUrl,
            demoUrl: input.demoUrl !== undefined ? input.demoUrl : existing.demoUrl,
            startDate: nextStart,
            endDate: nextEnd,
            updatedAt: now,
          })
          .where(
            and(
              eq(profileProjects.id, params.projectId),
              eq(profileProjects.accountId, params.accountId),
            ),
          );

        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }

  private async unlinkEvidenceFromSkillsInTx(
    tx: AzyncDbTransaction,
    accountId: string,
    deletedEvidenceId: string,
    now: Date,
  ): Promise<void> {
    const skills = await tx
      .select()
      .from(profileSkills)
      .where(eq(profileSkills.accountId, accountId));

    for (const skill of skills) {
      const ids = Array.isArray(skill.evidenceIds) ? skill.evidenceIds : [];
      if (!ids.includes(deletedEvidenceId)) continue;
      const filtered = ids.filter((id) => id !== deletedEvidenceId);
      await tx
        .update(profileSkills)
        .set({ evidenceIds: filtered, updatedAt: now })
        .where(and(eq(profileSkills.id, skill.id), eq(profileSkills.accountId, accountId)));
    }
  }

  async deleteProject(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    projectId: string;
    rawQueryOrBody?: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = DeleteProfileItemInputSchema.safeParse(params.rawQueryOrBody ?? {});
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid delete project parameters');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.project_deleted',
        targetType: 'profile_project',
        targetId: maskIdentifier(params.projectId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: { accountIdMasked: maskAccountId(params.accountId) },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, parsed.data.expectedVersion);

        const deleted = await tx
          .delete(profileProjects)
          .where(
            and(
              eq(profileProjects.id, params.projectId),
              eq(profileProjects.accountId, params.accountId),
            ),
          )
          .returning({ id: profileProjects.id });

        if (deleted.length === 0) {
          throw new SafeAppError('NOT_FOUND', 'Project not found');
        }

        await this.unlinkEvidenceFromSkillsInTx(tx, params.accountId, params.projectId, now);
        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }

  async addExperience(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    rawBody: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = UpsertProfileExperienceInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid experience payload');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();
    const input = parsed.data;
    const expId = `exp_${randomUUID()}`;

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.experience_added',
        targetType: 'profile_experience',
        targetId: maskIdentifier(expId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          techCount: input.technologies.length,
        },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, input.expectedVersion);

        await tx.insert(profileExperiences).values({
          id: expId,
          accountId: params.accountId,
          company: input.company,
          title: input.title,
          achievements: input.achievements,
          technologies: input.technologies,
          startDate: input.startDate ?? null,
          endDate: input.endDate ?? null,
          createdAt: now,
          updatedAt: now,
        });

        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }

  async updateExperience(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    experienceId: string;
    rawBody: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = PatchProfileExperienceInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid experience update payload');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();
    const input = parsed.data;

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.experience_updated',
        targetType: 'profile_experience',
        targetId: maskIdentifier(params.experienceId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          updatedFields: Object.keys(input).filter((k) => k !== 'expectedVersion'),
        },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, input.expectedVersion);

        const [existing] = await tx
          .select()
          .from(profileExperiences)
          .where(
            and(
              eq(profileExperiences.id, params.experienceId),
              eq(profileExperiences.accountId, params.accountId),
            ),
          )
          .limit(1);

        if (!existing) {
          throw new SafeAppError('NOT_FOUND', 'Experience not found');
        }

        const nextStart = input.startDate !== undefined ? input.startDate : existing.startDate;
        const nextEnd = input.endDate !== undefined ? input.endDate : existing.endDate;
        if (nextStart && nextEnd && nextEnd < nextStart) {
          throw new SafeAppError('VALIDATION_FAILED', 'endDate must be on or after startDate');
        }

        await tx
          .update(profileExperiences)
          .set({
            company: input.company !== undefined ? input.company : existing.company,
            title: input.title !== undefined ? input.title : existing.title,
            achievements:
              input.achievements !== undefined ? input.achievements : existing.achievements,
            technologies:
              input.technologies !== undefined ? input.technologies : existing.technologies,
            startDate: nextStart,
            endDate: nextEnd,
            updatedAt: now,
          })
          .where(
            and(
              eq(profileExperiences.id, params.experienceId),
              eq(profileExperiences.accountId, params.accountId),
            ),
          );

        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }

  async deleteExperience(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    experienceId: string;
    rawQueryOrBody?: unknown;
    now?: Date;
  }): Promise<CareerProfileView> {
    const parsed = DeleteProfileItemInputSchema.safeParse(params.rawQueryOrBody ?? {});
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid delete experience parameters');
    }
    const { auditRepo } = this.requireDbAndAudit();
    const now = params.now ?? new Date();

    const { result } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'profile.experience_deleted',
        targetType: 'profile_experience',
        targetId: maskIdentifier(params.experienceId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: { accountIdMasked: maskAccountId(params.accountId) },
        now,
      },
      async (tx) => {
        const current = await this.ensureHydratedProfileInTx(tx, params.accountId, now);
        this.assertExpectedVersion(current.profileVersion, parsed.data.expectedVersion);

        const deleted = await tx
          .delete(profileExperiences)
          .where(
            and(
              eq(profileExperiences.id, params.experienceId),
              eq(profileExperiences.accountId, params.accountId),
            ),
          )
          .returning({ id: profileExperiences.id });

        if (deleted.length === 0) {
          throw new SafeAppError('NOT_FOUND', 'Experience not found');
        }

        await this.unlinkEvidenceFromSkillsInTx(tx, params.accountId, params.experienceId, now);
        const updatedProfile = await this.bumpProfileVersion(tx, current, now);
        return this.loadViewInTx(tx, params.accountId, updatedProfile);
      },
    );

    return result;
  }
}
