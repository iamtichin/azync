import { IsolatedBrowserRunner } from '@azync/browser-sandbox';
import { sha256Hex } from './checksum.js';
import { renderCvHtml } from './templates.js';
import type { CvRenderSnapshotInput, CvTemplateId } from './types.js';

export interface BlockedRequestRecord {
  url: string;
  reason: string;
}

export interface RenderedPdfArtifact {
  pdfBuffer: Buffer;
  pdfChecksum: string;
  snapshotChecksum: string;
  templateId: CvTemplateId;
  templateVersion: string;
  revisionNumber: number;
  blockedRequests: BlockedRequestRecord[];
  renderDurationMs: number;
}

export interface CvPdfRendererPort {
  renderPdf(snapshot: CvRenderSnapshotInput): Promise<RenderedPdfArtifact>;
}

/**
 * Renders a CV snapshot to A4 PDF using `@azync/browser-sandbox` (`mode: 'pdf-renderer'`),
 * enforcing zero outbound network requests and OS-level Chromium sandboxing.
 */
export class SandboxCvPdfRenderer implements CvPdfRendererPort {
  private readonly runner: IsolatedBrowserRunner;

  constructor(options?: { chromiumExecutablePath?: string; timeoutMs?: number }) {
    this.runner = new IsolatedBrowserRunner({
      mode: 'pdf-renderer',
      chromiumArgs: [],
      ...(options?.chromiumExecutablePath !== undefined
        ? { chromiumExecutablePath: options.chromiumExecutablePath }
        : {}),
      ...(options?.timeoutMs !== undefined ? { timeoutMs: options.timeoutMs } : {}),
    });
  }

  async renderPdf(snapshot: CvRenderSnapshotInput): Promise<RenderedPdfArtifact> {
    const renderedHtml = renderCvHtml(snapshot);
    const start = Date.now();
    const { result: pdfBuffer, audit } = await this.runner.runSession(async (page) => {
      await page.setContent(renderedHtml.html, { waitUntil: 'load' });
      return page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      });
    });

    const renderDurationMs = Date.now() - start;
    const pdfChecksum = sha256Hex(pdfBuffer);

    return {
      pdfBuffer,
      pdfChecksum,
      snapshotChecksum: renderedHtml.snapshotChecksum,
      templateId: renderedHtml.templateId,
      templateVersion: renderedHtml.templateVersion,
      revisionNumber: renderedHtml.revisionNumber,
      blockedRequests: audit.blockedRequests,
      renderDurationMs,
    };
  }
}
