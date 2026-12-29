import { z } from 'zod';
import { CareerLevelSchema } from './onboarding.js';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const IsoDateStringSchema = z
  .string()
  .regex(ISO_DATE_RE, 'Expected YYYY-MM-DD')
  .refine((val) => {
    const ms = Date.parse(`${val}T00:00:00.000Z`);
    if (Number.isNaN(ms)) return false;
    return new Date(ms).toISOString().slice(0, 10) === val;
  }, 'Invalid calendar date');

export const SafeHttpUrlSchema = z
  .string()
  .trim()
  .url()
  .max(500)
  .refine((val) => val.startsWith('https://') || val.startsWith('http://'), {
    message: 'URL must use http or https scheme',
  });

function hasValidDateOrder(startDate?: string | null, endDate?: string | null): boolean {
  if (!startDate || !endDate) return true;
  return endDate >= startDate;
}

export const WORK_MODES = ['onsite', 'hybrid', 'remote', 'unknown'] as const;
export type WorkMode = (typeof WORK_MODES)[number];
export const WorkModeSchema = z.enum(WORK_MODES);

export const SKILL_PROFICIENCIES = ['beginner', 'intermediate', 'advanced', 'unknown'] as const;
export type SkillProficiency = (typeof SKILL_PROFICIENCIES)[number];
export const SkillProficiencySchema = z.enum(SKILL_PROFICIENCIES);

export const PROFILE_COMPLETENESS_KEYS = ['basics', 'careerGoal', 'skills', 'evidence'] as const;
export type ProfileCompletenessKey = (typeof PROFILE_COMPLETENESS_KEYS)[number];
export const ProfileCompletenessKeySchema = z.enum(PROFILE_COMPLETENESS_KEYS);

export const ProfileEducationItemSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    school: z.string().trim().min(1).max(160),
    degree: z.string().trim().min(1).max(120),
    major: z.string().trim().min(1).max(120).nullable(),
    startDate: IsoDateStringSchema.nullable(),
    endDate: IsoDateStringSchema.nullable(),
  })
  .strict()
  .refine((val) => hasValidDateOrder(val.startDate, val.endDate), {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

export type ProfileEducationItem = z.infer<typeof ProfileEducationItemSchema>;

export const ProfileEducationInputSchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    school: z.string().trim().min(1).max(160),
    degree: z.string().trim().min(1).max(120),
    major: z.string().trim().min(1).max(120).nullable().optional(),
    startDate: IsoDateStringSchema.nullable().optional(),
    endDate: IsoDateStringSchema.nullable().optional(),
  })
  .strict()
  .refine((val) => hasValidDateOrder(val.startDate, val.endDate), {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

export type ProfileEducationInput = z.infer<typeof ProfileEducationInputSchema>;

export const ProfileLinkItemSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    label: z.string().trim().min(1).max(60),
    url: SafeHttpUrlSchema,
  })
  .strict();

export type ProfileLinkItem = z.infer<typeof ProfileLinkItemSchema>;

export const ProfileLinkInputSchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    label: z.string().trim().min(1).max(60),
    url: SafeHttpUrlSchema,
  })
  .strict();

export type ProfileLinkInput = z.infer<typeof ProfileLinkInputSchema>;

export const ProfileBasicsSchema = z
  .object({
    fullName: z.string().trim().min(1).max(120).nullable(),
    contactEmail: z.string().trim().email().max(254).nullable(),
    phone: z.string().trim().min(1).max(40).nullable(),
    headline: z.string().trim().min(1).max(160).nullable(),
    location: z.string().trim().min(1).max(120).nullable(),
    summary: z.string().trim().min(1).max(2000).nullable(),
    education: z.array(ProfileEducationItemSchema).max(10),
    links: z.array(ProfileLinkItemSchema).max(10),
  })
  .strict();

export type ProfileBasics = z.infer<typeof ProfileBasicsSchema>;

export const CareerGoalSchema = z
  .object({
    targetRole: z.string().trim().min(1).max(120).nullable(),
    level: CareerLevelSchema.nullable(),
    preferredLocations: z.array(z.string().trim().min(1).max(120)).max(10),
    workModes: z.array(WorkModeSchema).max(4),
  })
  .strict();

export type CareerGoal = z.infer<typeof CareerGoalSchema>;

export const ProfileSkillItemSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().trim().min(1).max(80),
    proficiency: SkillProficiencySchema,
    evidenceIds: z.array(z.string().min(1)).max(20),
  })
  .strict();

export type ProfileSkillItem = z.infer<typeof ProfileSkillItemSchema>;

export const ProfileProjectItemSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().trim().min(1).max(120),
    role: z.string().trim().min(1).max(120),
    contribution: z.string().trim().min(1).max(2000),
    technologies: z.array(z.string().trim().min(1).max(60)).max(30),
    repoUrl: SafeHttpUrlSchema.nullable(),
    demoUrl: SafeHttpUrlSchema.nullable(),
    startDate: IsoDateStringSchema.nullable(),
    endDate: IsoDateStringSchema.nullable(),
  })
  .strict()
  .refine((val) => hasValidDateOrder(val.startDate, val.endDate), {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

export type ProfileProjectItem = z.infer<typeof ProfileProjectItemSchema>;

export const ProfileExperienceItemSchema = z
  .object({
    id: z.string().min(1),
    company: z.string().trim().min(1).max(120),
    title: z.string().trim().min(1).max(120),
    achievements: z.string().trim().min(1).max(2000),
    technologies: z.array(z.string().trim().min(1).max(60)).max(30),
    startDate: IsoDateStringSchema.nullable(),
    endDate: IsoDateStringSchema.nullable(),
  })
  .strict()
  .refine((val) => hasValidDateOrder(val.startDate, val.endDate), {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

export type ProfileExperienceItem = z.infer<typeof ProfileExperienceItemSchema>;

export const ProfileCompletenessSchema = z
  .object({
    percent: z.number().int().min(0).max(100),
    completedKeys: z.array(ProfileCompletenessKeySchema),
    missingKeys: z.array(ProfileCompletenessKeySchema),
  })
  .strict();

export type ProfileCompleteness = z.infer<typeof ProfileCompletenessSchema>;

export interface ProfileCompletenessSnapshot {
  fullName: string | null | undefined;
  careerGoal: CareerGoal | null | undefined;
  skillsCount: number;
  projectsCount: number;
  experiencesCount: number;
}

/**
 * Deterministic completeness calculation:
 * - basics: fullName is non-empty
 * - careerGoal: targetRole or level is set
 * - skills: at least 3 skills
 * - evidence: at least 1 project OR 1 experience (interns/freshers with projects are never penalized for 0 experiences)
 */
export function computeProfileCompleteness(
  snapshot: ProfileCompletenessSnapshot,
): ProfileCompleteness {
  const completedKeys: ProfileCompletenessKey[] = [];
  const missingKeys: ProfileCompletenessKey[] = [];

  const hasBasics =
    typeof snapshot.fullName === 'string' && snapshot.fullName.trim().length > 0;
  if (hasBasics) completedKeys.push('basics');
  else missingKeys.push('basics');

  const hasGoal = Boolean(
    snapshot.careerGoal &&
      ((snapshot.careerGoal.targetRole && snapshot.careerGoal.targetRole.trim().length > 0) ||
        snapshot.careerGoal.level !== null),
  );
  if (hasGoal) completedKeys.push('careerGoal');
  else missingKeys.push('careerGoal');

  if (snapshot.skillsCount >= 3) completedKeys.push('skills');
  else missingKeys.push('skills');

  if (snapshot.projectsCount >= 1 || snapshot.experiencesCount >= 1) {
    completedKeys.push('evidence');
  } else {
    missingKeys.push('evidence');
  }

  const percent = Math.round((completedKeys.length / PROFILE_COMPLETENESS_KEYS.length) * 100);
  return { percent, completedKeys, missingKeys };
}

export const CareerProfileViewSchema = z
  .object({
    accountId: z.string().min(1),
    profileVersion: z.number().int().min(1),
    basics: ProfileBasicsSchema,
    careerGoal: CareerGoalSchema.nullable(),
    skills: z.array(ProfileSkillItemSchema),
    projects: z.array(ProfileProjectItemSchema),
    experiences: z.array(ProfileExperienceItemSchema),
    completeness: ProfileCompletenessSchema,
    updatedAt: z.string().datetime(),
  })
  .strict();

export type CareerProfileView = z.infer<typeof CareerProfileViewSchema>;

export const PatchProfileBasicsInputSchema = z
  .object({
    fullName: z.string().trim().min(1).max(120).nullable().optional(),
    contactEmail: z.string().trim().email().max(254).nullable().optional(),
    phone: z.string().trim().min(1).max(40).nullable().optional(),
    headline: z.string().trim().min(1).max(160).nullable().optional(),
    location: z.string().trim().min(1).max(120).nullable().optional(),
    summary: z.string().trim().min(1).max(2000).nullable().optional(),
    education: z.array(ProfileEducationInputSchema).max(10).optional(),
    links: z.array(ProfileLinkInputSchema).max(10).optional(),
  })
  .strict();

export type PatchProfileBasicsInput = z.infer<typeof PatchProfileBasicsInputSchema>;

export const PatchProfileInputSchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    basics: PatchProfileBasicsInputSchema,
  })
  .strict();

export type PatchProfileInput = z.infer<typeof PatchProfileInputSchema>;

export const PatchCareerGoalInputSchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    targetRole: z.string().trim().min(1).max(120).nullable().optional(),
    level: CareerLevelSchema.nullable().optional(),
    preferredLocations: z.array(z.string().trim().min(1).max(120)).max(10).optional(),
    workModes: z.array(WorkModeSchema).max(4).optional(),
  })
  .strict();

export type PatchCareerGoalInput = z.infer<typeof PatchCareerGoalInputSchema>;

export const UpsertProfileSkillInputSchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    name: z.string().trim().min(1).max(80),
    proficiency: SkillProficiencySchema.default('unknown'),
    evidenceIds: z.array(z.string().trim().min(1).max(64)).max(20).default([]),
  })
  .strict();

export type UpsertProfileSkillInput = z.infer<typeof UpsertProfileSkillInputSchema>;

export const PatchProfileSkillInputSchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    name: z.string().trim().min(1).max(80).optional(),
    proficiency: SkillProficiencySchema.optional(),
    evidenceIds: z.array(z.string().trim().min(1).max(64)).max(20).optional(),
  })
  .strict();

export type PatchProfileSkillInput = z.infer<typeof PatchProfileSkillInputSchema>;

export const UpsertProfileProjectInputSchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    title: z.string().trim().min(1).max(120),
    role: z.string().trim().min(1).max(120),
    contribution: z.string().trim().min(1).max(2000),
    technologies: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
    repoUrl: SafeHttpUrlSchema.nullable().optional(),
    demoUrl: SafeHttpUrlSchema.nullable().optional(),
    startDate: IsoDateStringSchema.nullable().optional(),
    endDate: IsoDateStringSchema.nullable().optional(),
  })
  .strict()
  .refine((val) => hasValidDateOrder(val.startDate, val.endDate), {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

export type UpsertProfileProjectInput = z.infer<typeof UpsertProfileProjectInputSchema>;

export const PatchProfileProjectInputSchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    title: z.string().trim().min(1).max(120).optional(),
    role: z.string().trim().min(1).max(120).optional(),
    contribution: z.string().trim().min(1).max(2000).optional(),
    technologies: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
    repoUrl: SafeHttpUrlSchema.nullable().optional(),
    demoUrl: SafeHttpUrlSchema.nullable().optional(),
    startDate: IsoDateStringSchema.nullable().optional(),
    endDate: IsoDateStringSchema.nullable().optional(),
  })
  .strict()
  .refine((val) => hasValidDateOrder(val.startDate, val.endDate), {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

export type PatchProfileProjectInput = z.infer<typeof PatchProfileProjectInputSchema>;

export const UpsertProfileExperienceInputSchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    company: z.string().trim().min(1).max(120),
    title: z.string().trim().min(1).max(120),
    achievements: z.string().trim().min(1).max(2000),
    technologies: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
    startDate: IsoDateStringSchema.nullable().optional(),
    endDate: IsoDateStringSchema.nullable().optional(),
  })
  .strict()
  .refine((val) => hasValidDateOrder(val.startDate, val.endDate), {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

export type UpsertProfileExperienceInput = z.infer<typeof UpsertProfileExperienceInputSchema>;

export const PatchProfileExperienceInputSchema = z
  .object({
    expectedVersion: z.number().int().min(1).optional(),
    company: z.string().trim().min(1).max(120).optional(),
    title: z.string().trim().min(1).max(120).optional(),
    achievements: z.string().trim().min(1).max(2000).optional(),
    technologies: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
    startDate: IsoDateStringSchema.nullable().optional(),
    endDate: IsoDateStringSchema.nullable().optional(),
  })
  .strict()
  .refine((val) => hasValidDateOrder(val.startDate, val.endDate), {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

export type PatchProfileExperienceInput = z.infer<typeof PatchProfileExperienceInputSchema>;

const StrictPositiveIntSchema = z.preprocess((val) => {
  if (typeof val === 'number') return val;
  if (typeof val === 'string' && /^\d+$/.test(val.trim())) {
    return Number(val.trim());
  }
  return val;
}, z.number().int().min(1));

export const DeleteProfileItemInputSchema = z
  .object({
    expectedVersion: StrictPositiveIntSchema.optional(),
  })
  .strict();

export type DeleteProfileItemInput = z.infer<typeof DeleteProfileItemInputSchema>;
