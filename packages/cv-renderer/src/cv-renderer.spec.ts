import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assembleDocumentKit,
  assertRevisionArtifactBinding,
  computeSnapshotChecksum,
  containsHostileMarkupOrScheme,
  escapeHtml,
  escapeHtmlAttr,
  listFixedCvTemplates,
  LocalPrivateArtifactStorage,
  parsePdffonts,
  parsePdfinfo,
  renderCvHtml,
  sanitizeCssText,
  sha256Hex,
  verifyPopplerOutputs,
} from './index.js';

describe('@azync/cv-renderer unit suite', () => {
  it('lists both fixed synthetic placeholder templates pending O-08', () => {
    const templates = listFixedCvTemplates();
    expect(templates.map((t) => t.templateId)).toEqual([
      'classic_placeholder_v1',
      'modern_placeholder_v1',
    ]);
    for (const tpl of templates) {
      expect(tpl.placeholderTag).toBe('SYNTHETIC_TEMPORARY_PLACEHOLDER');
      expect(tpl.licenseStatus).toBe('PENDING_O08');
    }
  });

  it('escapes HTML, attributes, and CSS injection payloads safely', () => {
    const hostile = `<script>alert(1)</script><iframe src="http://169.254.169.254/">javascript:alert(1) url(http://169.254.169.254/x) onerror=evil()`;
    expect(containsHostileMarkupOrScheme(hostile)).toBe(true);
    const escapedHtml = escapeHtml(hostile);
    expect(escapedHtml).not.toContain('<script>');
    expect(escapedHtml).not.toContain('<iframe');
    expect(escapedHtml).toContain('&lt;script&gt;');

    const escapedAttr = escapeHtmlAttr(`" onclick="alert(1)`);
    expect(escapedAttr).not.toContain('"');
    expect(escapedAttr).toContain('&quot;');

    const safeCss = sanitizeCssText(`background: url(http://169.254.169.254/steal); @import "x";`);
    expect(safeCss).not.toContain('url(');
    expect(safeCss).toContain('url-blocked(');
    expect(safeCss).not.toContain('@import ');
  });

  it('assembles JD-tailored kit only when all claims cite verified evidenceIds', () => {
    const kit = assembleDocumentKit({
      kitId: 'kit_1',
      accountId: 'acc_1',
      targetRole: 'Backend Engineer',
      targetCompany: 'Synthetic Corp',
      verifiedEvidence: [
        {
          evidenceId: 'ev_1',
          source: 'profile',
          factKey: 'pg_experience',
          excerpt: '5 years PostgreSQL',
          verified: true,
        },
        {
          evidenceId: 'ev_unverified',
          source: 'jd',
          factKey: 'k8s_lead',
          excerpt: 'Unverified claim',
          verified: false,
        },
      ],
      claims: [
        {
          claimId: 'c_1',
          section: 'experience',
          statement: 'Built durable PostgreSQL job queues.',
          evidenceIds: ['ev_1'],
        },
      ],
    });
    expect(kit.kitChecksum).toMatch(/^[a-f0-9]{64}$/);

    expect(() =>
      assembleDocumentKit({
        kitId: 'kit_bad',
        accountId: 'acc_1',
        targetRole: 'Backend Engineer',
        targetCompany: 'Synthetic Corp',
        verifiedEvidence: [
          {
            evidenceId: 'ev_unverified',
            source: 'jd',
            factKey: 'k8s_lead',
            excerpt: 'Unverified claim',
            verified: false,
          },
        ],
        claims: [
          {
            claimId: 'c_bad',
            section: 'experience',
            statement: 'Fabricated fact',
            evidenceIds: ['ev_unverified'],
          },
        ],
      }),
    ).toThrow(/unverified or unknown evidenceId/i);
  });

  it('binds preview and export to exact revision & checksums', () => {
    const snapshot = {
      templateId: 'classic_placeholder_v1' as const,
      templateVersion: '1.0.0',
      revisionNumber: 2,
      profile: {
        fullName: 'Nguyễn Minh Quân',
        email: 'quan@example.test',
      },
    };
    const rendered = renderCvHtml(snapshot);
    expect(rendered.snapshotChecksum).toBe(computeSnapshotChecksum(snapshot));
    expect(rendered.html).toContain('SYNTHETIC_TEMPORARY_PLACEHOLDER');
    expect(rendered.html).toContain("default-src 'none'");

    const binding = {
      revisionId: 'rev_1',
      templateId: rendered.templateId,
      templateVersion: rendered.templateVersion,
      revisionNumber: rendered.revisionNumber,
      snapshotChecksum: rendered.snapshotChecksum,
      pdfChecksum: sha256Hex('pdf-bytes'),
    };
    expect(() => assertRevisionArtifactBinding(binding, { ...binding })).not.toThrow();
    expect(() =>
      assertRevisionArtifactBinding(binding, { ...binding, pdfChecksum: sha256Hex('tampered') }),
    ).toThrow(/VERSION_CONFLICT|does not match/i);
  });

  it('writes atomically, rolls back temp files on simulated failure, and purges cleanly', () => {
    const tmpRoot = mkdtempSync(path.join(os.tmpdir(), 'azync-cv-store-'));
    try {
      const storage = new LocalPrivateArtifactStorage(tmpRoot);
      const buf = Buffer.from('%PDF-1.4\n%synthetic\n', 'utf8');

      expect(() =>
        storage.writeArtifactAtomically('acc_1', 'rev_fail', buf, {
          simulateFailureBeforeCommit: true,
        }),
      ).toThrow(/Simulated storage write failure/);
      expect(storage.listTempFiles('acc_1')).toEqual([]);

      const receipt = storage.writeArtifactAtomically('acc_1', 'rev_ok', buf);
      expect(receipt.storageKey).toBe('acc_1/rev_ok.pdf');
      expect(storage.listTempFiles('acc_1')).toEqual([]);

      const readBack = storage.readArtifactVerified('acc_1', 'rev_ok', receipt.pdfChecksum);
      expect(readBack.equals(buf)).toBe(true);

      expect(() =>
        storage.readArtifactVerified('acc_1', 'rev_ok', sha256Hex('wrong')),
      ).toThrow(/checksum does not match/i);

      expect(storage.purgeAccountArtifacts('acc_1')).toBeGreaterThanOrEqual(1);
      expect(() =>
        storage.readArtifactVerified('acc_1', 'rev_ok', receipt.pdfChecksum),
      ).toThrow(/not found/i);
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('parses Poppler pdfinfo and pdffonts output and verifies Vietnamese text & embedded fonts', () => {
    const pdfinfoOut = [
      'Title:          Nguyễn Minh Quân — CV (Rev 1)',
      'Producer:       Skia/PDF m134',
      'Pages:          2',
      'Page size:      595.276 x 841.89 pts (A4)',
    ].join('\n');

    const pdffontsOut = [
      'name                                 type              encoding         emb sub uni object ID',
      '------------------------------------ ----------------- ---------------- --- --- --- ---------',
      'AAAAAA+NotoSans-Regular              CID TrueType      Identity-H       yes yes yes     12  0',
      'BBBBBB+NotoSans-Bold                 TrueType          Identity-H       yes yes yes     15  0',
    ].join('\n');

    const pdftotextOut =
      'Nguyễn Minh Quân\nKỹ sư Phần mềm Backend\nThành phố Hồ Chí Minh, Việt Nam\n';

    expect(parsePdfinfo(pdfinfoOut).pages).toBe(2);
    expect(parsePdffonts(pdffontsOut)).toHaveLength(2);

    const report = verifyPopplerOutputs({
      pdfinfoOut,
      pdffontsOut,
      pdftotextOut,
      expectedSnippets: ['Nguyễn Minh Quân', 'Thành phố Hồ Chí Minh'],
      minPages: 2,
    });
    expect(report.passed).toBe(true);
    expect(report.allFontsEmbedded).toBe(true);
    expect(report.hasReplacementGlyphs).toBe(false);

    const failTofu = verifyPopplerOutputs({
      pdfinfoOut,
      pdffontsOut: pdffontsOut.replace('yes yes yes', 'no  yes yes'),
      pdftotextOut: 'Nguy\uFFFDn Minh Quân',
      expectedSnippets: ['Nguyễn Minh Quân'],
    });
    expect(failTofu.passed).toBe(false);
    expect(failTofu.allFontsEmbedded).toBe(false);
    expect(failTofu.hasReplacementGlyphs).toBe(true);
  });
});
