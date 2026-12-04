import { SafeAppError } from '@azync/security';
import { computeSnapshotChecksum } from './checksum.js';
import { escapeHtml, escapeHtmlAttr } from './escape.js';
import {
  CvRenderSnapshotInputSchema,
  type CvRenderSnapshotInput,
  type CvTemplateId,
  type CvTemplateMetadata,
  type RenderedCvHtmlResult,
} from './types.js';

export const FIXED_CV_TEMPLATES: Record<CvTemplateId, CvTemplateMetadata> = {
  classic_placeholder_v1: {
    templateId: 'classic_placeholder_v1',
    templateVersion: '1.0.0',
    placeholderTag: 'SYNTHETIC_TEMPORARY_PLACEHOLDER',
    licenseStatus: 'PENDING_O08',
    displayName: 'Classic Placeholder v1 (Synthetic)',
    description:
      'Single-column A4 synthetic placeholder template pending O-08 brand template/license approval.',
  },
  modern_placeholder_v1: {
    templateId: 'modern_placeholder_v1',
    templateVersion: '1.0.0',
    placeholderTag: 'SYNTHETIC_TEMPORARY_PLACEHOLDER',
    licenseStatus: 'PENDING_O08',
    displayName: 'Modern Placeholder v1 (Synthetic)',
    description:
      'Accent-header A4 synthetic placeholder template pending O-08 brand template/license approval.',
  },
};

export function listFixedCvTemplates(): CvTemplateMetadata[] {
  return Object.values(FIXED_CV_TEMPLATES);
}

const SHARED_A4_CSS = `
  @page {
    size: A4;
    margin: 16mm 14mm;
  }
  *, *::before, *::after {
    box-sizing: border-box;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #18181b;
    font-family: 'Noto Sans', 'Liberation Sans', 'DejaVu Sans', sans-serif;
    font-size: 10.5pt;
    line-height: 1.45;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .cv-page {
    width: 100%;
    overflow-wrap: anywhere;
    word-break: break-word;
  }
  .placeholder-banner {
    font-size: 7.5pt;
    color: #52525b;
    border-bottom: 1px solid #e4e4e7;
    padding-bottom: 4px;
    margin-bottom: 10px;
    letter-spacing: 0.03em;
  }
  h1, h2, h3, p, ul {
    margin: 0;
  }
  .cv-name {
    font-size: 19pt;
    font-weight: 700;
    line-height: 1.2;
    color: #111827;
  }
  .cv-headline {
    font-size: 11pt;
    font-weight: 500;
    color: #3f3f46;
    margin-top: 3px;
  }
  .cv-contact {
    margin-top: 6px;
    font-size: 9.5pt;
    color: #3f3f46;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
  }
  .cv-section {
    margin-top: 13px;
  }
  .cv-section-title {
    font-size: 11pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1.5px solid #27272a;
    padding-bottom: 2px;
    margin-bottom: 7px;
    page-break-after: avoid;
    break-after: avoid;
  }
  .cv-entry {
    margin-bottom: 9px;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .cv-entry-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
  }
  .cv-entry-title {
    font-weight: 700;
    font-size: 10.5pt;
    color: #18181b;
  }
  .cv-entry-sub {
    font-size: 9.5pt;
    color: #3f3f46;
  }
  .cv-entry-period {
    font-size: 9pt;
    color: #52525b;
    white-space: nowrap;
  }
  .cv-bullets {
    margin-top: 4px;
    padding-left: 16px;
  }
  .cv-bullets li {
    margin-bottom: 2.5px;
  }
  .cv-skills {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 8px;
    font-size: 9.5pt;
  }
  .cv-skill-tag {
    border: 1px solid #d4d4d8;
    border-radius: 3px;
    padding: 1px 6px;
    background: #fafafa;
  }
  .cv-kit-note {
    margin-top: 4px;
    padding: 7px 9px;
    background: #f4f4f5;
    border-left: 3px solid #52525b;
    font-size: 9.5pt;
  }
`;

const MODERN_VARIANT_CSS = `
  .cv-header-modern {
    border-left: 4px solid #3f3f46;
    padding-left: 10px;
    margin-bottom: 10px;
  }
  .cv-section-title {
    color: #27272a;
    border-bottom-color: #71717a;
  }
`;

function renderContactLine(profile: CvRenderSnapshotInput['profile']): string {
  const parts: string[] = [`<span>${escapeHtml(profile.email)}</span>`];
  if (profile.phone && profile.phone.trim()) {
    parts.push(`<span>${escapeHtml(profile.phone)}</span>`);
  }
  if (profile.location && profile.location.trim()) {
    parts.push(`<span>${escapeHtml(profile.location)}</span>`);
  }
  return parts.join('');
}

function renderOptionalSections(snapshot: CvRenderSnapshotInput): string {
  const { profile, kit } = snapshot;
  const sections: string[] = [];

  if (profile.summary && profile.summary.trim()) {
    sections.push(`
      <section class="cv-section">
        <h2 class="cv-section-title">Tóm tắt nghề nghiệp</h2>
        <p>${escapeHtml(profile.summary)}</p>
      </section>
    `);
  }

  if (kit && kit.claims.length > 0) {
    const claimsHtml = kit.claims
      .map(
        (c) =>
          `<li>${escapeHtml(c.statement)} <span class="cv-entry-sub">[${escapeHtml(c.evidenceIds.join(', '))}]</span></li>`,
      )
      .join('');
    sections.push(`
      <section class="cv-section">
        <h2 class="cv-section-title">Điểm nhấn phù hợp vị trí (${escapeHtml(kit.targetRole)} — ${escapeHtml(kit.targetCompany)})</h2>
        <div class="cv-kit-note">
          <ul class="cv-bullets">${claimsHtml}</ul>
        </div>
      </section>
    `);
  }

  if (profile.experiences && profile.experiences.length > 0) {
    const entries = profile.experiences
      .map((exp) => {
        const bullets =
          exp.bullets.length > 0
            ? `<ul class="cv-bullets">${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
            : '';
        const location = exp.location && exp.location.trim() ? ` · ${escapeHtml(exp.location)}` : '';
        return `
          <article class="cv-entry">
            <div class="cv-entry-head">
              <div>
                <div class="cv-entry-title">${escapeHtml(exp.role)}</div>
                <div class="cv-entry-sub">${escapeHtml(exp.company)}${location}</div>
              </div>
              <div class="cv-entry-period">${escapeHtml(exp.period)}</div>
            </div>
            ${bullets}
          </article>
        `;
      })
      .join('');
    sections.push(`
      <section class="cv-section">
        <h2 class="cv-section-title">Kinh nghiệm làm việc</h2>
        ${entries}
      </section>
    `);
  }

  if (profile.projects && profile.projects.length > 0) {
    const entries = profile.projects
      .map((proj) => {
        const highlights =
          proj.highlights.length > 0
            ? `<ul class="cv-bullets">${proj.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
            : '';
        return `
          <article class="cv-entry">
            <div class="cv-entry-title">${escapeHtml(proj.name)}</div>
            <p class="cv-entry-sub">${escapeHtml(proj.summary)}</p>
            ${highlights}
          </article>
        `;
      })
      .join('');
    sections.push(`
      <section class="cv-section">
        <h2 class="cv-section-title">Dự án tiêu biểu</h2>
        ${entries}
      </section>
    `);
  }

  if (profile.skills && profile.skills.length > 0) {
    const tags = profile.skills
      .map((s) => `<span class="cv-skill-tag">${escapeHtml(s)}</span>`)
      .join('');
    sections.push(`
      <section class="cv-section">
        <h2 class="cv-section-title">Kỹ năng</h2>
        <div class="cv-skills">${tags}</div>
      </section>
    `);
  }

  if (profile.education && profile.education.length > 0) {
    const entries = profile.education
      .map((edu) => {
        const details = edu.details && edu.details.trim() ? `<p class="cv-entry-sub">${escapeHtml(edu.details)}</p>` : '';
        return `
          <article class="cv-entry">
            <div class="cv-entry-head">
              <div>
                <div class="cv-entry-title">${escapeHtml(edu.degree)}</div>
                <div class="cv-entry-sub">${escapeHtml(edu.institution)}</div>
              </div>
              <div class="cv-entry-period">${escapeHtml(edu.period)}</div>
            </div>
            ${details}
          </article>
        `;
      })
      .join('');
    sections.push(`
      <section class="cv-section">
        <h2 class="cv-section-title">Học vấn</h2>
        ${entries}
      </section>
    `);
  }

  if (profile.certifications && profile.certifications.length > 0) {
    const items = profile.certifications.map((c) => `<li>${escapeHtml(c)}</li>`).join('');
    sections.push(`
      <section class="cv-section">
        <h2 class="cv-section-title">Chứng chỉ</h2>
        <ul class="cv-bullets">${items}</ul>
      </section>
    `);
  }

  return sections.join('\n');
}

/**
 * Renders a validated CV snapshot into self-contained, escaped, CSP-locked HTML
 * using one of the two fixed synthetic placeholder templates.
 */
export function renderCvHtml(rawSnapshot: CvRenderSnapshotInput): RenderedCvHtmlResult {
  const parsed = CvRenderSnapshotInputSchema.safeParse(rawSnapshot);
  if (!parsed.success) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `Invalid CV snapshot: ${parsed.error.issues[0]?.message ?? 'schema mismatch'}`,
    );
  }

  const snapshot = parsed.data;
  const templateMeta = FIXED_CV_TEMPLATES[snapshot.templateId];
  if (!templateMeta || templateMeta.templateVersion !== snapshot.templateVersion) {
    throw new SafeAppError(
      'VERSION_CONFLICT',
      `Unsupported template "${snapshot.templateId}@${snapshot.templateVersion}"`,
    );
  }

  const snapshotChecksum = computeSnapshotChecksum(snapshot);
  const isModern = snapshot.templateId === 'modern_placeholder_v1';
  const headerClass = isModern ? 'cv-header-modern' : 'cv-header-classic';
  const extraCss = isModern ? MODERN_VARIANT_CSS : '';

  const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src 'self' data:;" />
  <title>${escapeHtml(snapshot.profile.fullName)} — CV (Rev ${snapshot.revisionNumber})</title>
  <style>${SHARED_A4_CSS}${extraCss}</style>
</head>
<body data-template-id="${escapeHtmlAttr(snapshot.templateId)}" data-placeholder-tag="SYNTHETIC_TEMPORARY_PLACEHOLDER" data-snapshot-checksum="${escapeHtmlAttr(snapshotChecksum)}">
  <main class="cv-page">
    <div class="placeholder-banner">
      SYNTHETIC_TEMPORARY_PLACEHOLDER · ${escapeHtml(snapshot.templateId)}@${escapeHtml(snapshot.templateVersion)} · Rev ${snapshot.revisionNumber}
    </div>
    <header class="${headerClass}">
      <h1 class="cv-name">${escapeHtml(snapshot.profile.fullName)}</h1>
      ${snapshot.profile.headline ? `<p class="cv-headline">${escapeHtml(snapshot.profile.headline)}</p>` : ''}
      <div class="cv-contact">${renderContactLine(snapshot.profile)}</div>
    </header>
    ${renderOptionalSections(snapshot)}
  </main>
</body>
</html>`;

  return {
    html,
    templateId: snapshot.templateId,
    templateVersion: snapshot.templateVersion,
    revisionNumber: snapshot.revisionNumber,
    snapshotChecksum,
    placeholderTag: 'SYNTHETIC_TEMPORARY_PLACEHOLDER',
  };
}
