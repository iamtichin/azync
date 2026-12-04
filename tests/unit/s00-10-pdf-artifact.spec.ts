import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  assembleDocumentKit,
  CV_TEMPLATE_IDS,
  renderCvHtml,
  type CvProfileInput,
} from '@azync/cv-renderer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.resolve(__dirname, '../fixtures/cv/cv-fixtures.v1.json');
const fixtures = JSON.parse(readFileSync(fixturePath, 'utf8')) as {
  normalVietnameseProfile: CvProfileInput;
  minimalMissingSectionsProfile: CvProfileInput;
  longMultiPageProfile: CvProfileInput;
};

describe('S00-10 CV template rendering & kit assembly (P05, P10.8)', () => {
  it('renders both fixed placeholder templates with Vietnamese diacritics and A4 rules', () => {
    for (const templateId of CV_TEMPLATE_IDS) {
      const rendered = renderCvHtml({
        templateId,
        templateVersion: '1.0.0',
        revisionNumber: 1,
        profile: fixtures.normalVietnameseProfile,
      });

      expect(rendered.placeholderTag).toBe('SYNTHETIC_TEMPORARY_PLACEHOLDER');
      expect(rendered.html).toContain('Nguyễn Minh Quân');
      expect(rendered.html).toContain('Thành phố Hồ Chí Minh, Việt Nam');
      expect(rendered.html).toContain('size: A4;');
      expect(rendered.html).toContain("font-family: 'Noto Sans', 'Liberation Sans', 'DejaVu Sans'");
    }
  });

  it('omits missing optional sections cleanly without empty headings', () => {
    const rendered = renderCvHtml({
      templateId: 'modern_placeholder_v1',
      templateVersion: '1.0.0',
      revisionNumber: 1,
      profile: fixtures.minimalMissingSectionsProfile,
    });

    expect(rendered.html).toContain('Trần Thị Bảo Ngọc');
    expect(rendered.html).toContain('Kỹ năng');
    expect(rendered.html).not.toContain('Kinh nghiệm làm việc');
    expect(rendered.html).not.toContain('Học vấn');
    expect(rendered.html).not.toContain('Chứng chỉ');
  });

  it('attaches verified JD-tailored kit claims to CV snapshot deterministically', () => {
    const kit = assembleDocumentKit({
      kitId: 'kit_s00_10_1',
      accountId: 'acc_synth_1',
      targetRole: 'Senior Backend Engineer',
      targetCompany: 'Azync Synthetic Labs',
      verifiedEvidence: [
        {
          evidenceId: 'ev_pg_1',
          source: 'profile',
          factKey: 'pg_queue',
          excerpt: 'Thiết kế hàng đợi công việc bền vững trên PostgreSQL',
          verified: true,
        },
      ],
      claims: [
        {
          claimId: 'claim_1',
          section: 'experience',
          statement: 'Kinh nghiệm vận hành hàng đợi PostgreSQL không trùng lặp.',
          evidenceIds: ['ev_pg_1'],
        },
      ],
    });

    const rendered = renderCvHtml({
      templateId: 'classic_placeholder_v1',
      templateVersion: '1.0.0',
      revisionNumber: 2,
      profile: fixtures.normalVietnameseProfile,
      kit: {
        kitId: kit.kitId,
        targetRole: kit.targetRole,
        targetCompany: kit.targetCompany,
        claims: kit.claims,
        kitChecksum: kit.kitChecksum,
      },
    });

    expect(rendered.html).toContain('Azync Synthetic Labs');
    expect(rendered.html).toContain('[ev_pg_1]');
  });
});
