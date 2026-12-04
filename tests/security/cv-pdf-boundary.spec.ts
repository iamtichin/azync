import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  assembleDocumentKit,
  assertRevisionArtifactBinding,
  LocalPrivateArtifactStorage,
  renderCvHtml,
  sha256Hex,
  type CvProfileInput,
} from '@azync/cv-renderer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.resolve(__dirname, '../fixtures/cv/cv-fixtures.v1.json');
const fixtures = JSON.parse(readFileSync(fixturePath, 'utf8')) as {
  hostileInputProfile: CvProfileInput;
};

describe('S00-10 CV PDF security boundaries (P05)', () => {
  it('escapes hostile XSS, iframe, javascript:, and CSS url() SSRF payloads as literal text', () => {
    const rendered = renderCvHtml({
      templateId: 'classic_placeholder_v1',
      templateVersion: '1.0.0',
      revisionNumber: 1,
      profile: fixtures.hostileInputProfile,
    });

    expect(rendered.html).not.toContain('<script>');
    expect(rendered.html).not.toContain('<iframe');
    expect(rendered.html).not.toContain('<img src=x');
    expect(rendered.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(rendered.html).toContain("default-src 'none'");
  });

  it('rejects path traversal segments in private artifact storage', () => {
    const tmpRoot = mkdtempSync(path.join(os.tmpdir(), 'azync-sec-store-'));
    try {
      const storage = new LocalPrivateArtifactStorage(tmpRoot);
      const buf = Buffer.from('%PDF-1.4\n%test\n', 'utf8');
      expect(() => storage.writeArtifactAtomically('../escape', 'rev_1', buf)).toThrow(
        /Invalid accountId segment/i,
      );
      expect(() => storage.writeArtifactAtomically('acc_1', '../../etc/passwd', buf)).toThrow(
        /Invalid revisionId segment/i,
      );
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('rejects fabricated kit claims without verified evidenceId', () => {
    expect(() =>
      assembleDocumentKit({
        kitId: 'kit_sec',
        accountId: 'acc_1',
        targetRole: 'Architect',
        targetCompany: 'Test',
        verifiedEvidence: [
          {
            evidenceId: 'ev_real',
            source: 'profile',
            factKey: 'ts',
            excerpt: 'TypeScript',
            verified: true,
          },
        ],
        claims: [
          {
            claimId: 'c_fake',
            section: 'summary',
            statement: 'Invented 10 years of quantum computing',
            evidenceIds: ['ev_fabricated'],
          },
        ],
      }),
    ).toThrow(/unverified or unknown evidenceId/i);
  });

  it('rejects preview/export snapshot or PDF checksum mismatch with VERSION_CONFLICT', () => {
    expect(() =>
      assertRevisionArtifactBinding(
        {
          revisionId: 'rev_1',
          templateId: 'classic_placeholder_v1',
          templateVersion: '1.0.0',
          revisionNumber: 1,
          snapshotChecksum: sha256Hex('snap_v1'),
          pdfChecksum: sha256Hex('pdf_v1'),
        },
        {
          revisionId: 'rev_1',
          templateId: 'classic_placeholder_v1',
          templateVersion: '1.0.0',
          revisionNumber: 2,
          snapshotChecksum: sha256Hex('snap_v1'),
          pdfChecksum: sha256Hex('pdf_v1'),
        },
      ),
    ).toThrow(/does not match the approved revision/i);
  });
});
