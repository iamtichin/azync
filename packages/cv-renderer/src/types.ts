import { z } from 'zod';
import { EvidenceReferenceSchema } from '@azync/contracts';

export const CV_TEMPLATE_IDS = ['classic_placeholder_v1', 'modern_placeholder_v1'] as const;
export type CvTemplateId = (typeof CV_TEMPLATE_IDS)[number];
export const CvTemplateIdSchema = z.enum(CV_TEMPLATE_IDS);

export interface CvTemplateMetadata {
  templateId: CvTemplateId;
  templateVersion: string;
  placeholderTag: 'SYNTHETIC_TEMPORARY_PLACEHOLDER';
  licenseStatus: 'PENDING_O08';
  displayName: string;
  description: string;
}

export const CvExperienceItemSchema = z
  .object({
    role: z.string().min(1).max(200),
    company: z.string().min(1).max(200),
    period: z.string().min(1).max(120),
    location: z.string().max(120).optional(),
    bullets: z.array(z.string().min(1).max(600)).max(20).default([]),
  })
  .strict();

export const CvEducationItemSchema = z
  .object({
    degree: z.string().min(1).max(200),
    institution: z.string().min(1).max(200),
    period: z.string().min(1).max(120),
    details: z.string().max(400).optional(),
  })
  .strict();

export const CvProjectItemSchema = z
  .object({
    name: z.string().min(1).max(200),
    summary: z.string().min(1).max(600),
    highlights: z.array(z.string().min(1).max(500)).max(10).default([]),
  })
  .strict();

export const CvProfileInputSchema = z
  .object({
    fullName: z.string().min(1).max(200),
    headline: z.string().min(1).max(240).optional(),
    email: z.string().min(1).max(200),
    phone: z.string().max(60).optional(),
    location: z.string().max(160).optional(),
    summary: z.string().max(2000).optional(),
    skills: z.array(z.string().min(1).max(120)).max(60).optional(),
    experiences: z.array(CvExperienceItemSchema).max(25).optional(),
    projects: z.array(CvProjectItemSchema).max(20).optional(),
    education: z.array(CvEducationItemSchema).max(15).optional(),
    certifications: z.array(z.string().min(1).max(240)).max(20).optional(),
  })
  .strict();

export type CvProfileInput = z.infer<typeof CvProfileInputSchema>;

export const KitClaimSchema = z
  .object({
    claimId: z.string().min(1).max(128),
    section: z.enum(['summary', 'experience', 'project', 'cover_note']),
    statement: z.string().min(1).max(600),
    evidenceIds: z.array(z.string().min(1).max(128)).min(1),
  })
  .strict();

export type KitClaim = z.infer<typeof KitClaimSchema>;

export const DocumentKitInputSchema = z
  .object({
    kitId: z.string().min(1).max(128),
    accountId: z.string().min(1).max(128),
    jobRunId: z.string().min(1).max(128).optional(),
    targetRole: z.string().min(1).max(200),
    targetCompany: z.string().min(1).max(200),
    verifiedEvidence: z.array(EvidenceReferenceSchema).min(1),
    claims: z.array(KitClaimSchema).min(1),
  })
  .strict();

export type DocumentKitInput = z.infer<typeof DocumentKitInputSchema>;

export interface AssembledDocumentKit {
  kitId: string;
  accountId: string;
  jobRunId?: string;
  targetRole: string;
  targetCompany: string;
  verifiedEvidence: z.infer<typeof EvidenceReferenceSchema>[];
  claims: KitClaim[];
  kitChecksum: string;
}

export const CvRenderSnapshotInputSchema = z
  .object({
    templateId: CvTemplateIdSchema,
    templateVersion: z.string().min(1).max(32),
    revisionNumber: z.number().int().positive(),
    profile: CvProfileInputSchema,
    kit: z
      .object({
        kitId: z.string().min(1).max(128),
        targetRole: z.string().min(1).max(200),
        targetCompany: z.string().min(1).max(200),
        claims: z.array(KitClaimSchema),
        kitChecksum: z.string().min(16).max(128),
      })
      .strict()
      .optional(),
  })
  .strict();

export type CvRenderSnapshotInput = z.infer<typeof CvRenderSnapshotInputSchema>;

export interface RenderedCvHtmlResult {
  html: string;
  templateId: CvTemplateId;
  templateVersion: string;
  revisionNumber: number;
  snapshotChecksum: string;
  placeholderTag: 'SYNTHETIC_TEMPORARY_PLACEHOLDER';
}
