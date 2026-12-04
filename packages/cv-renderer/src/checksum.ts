import { createHash } from 'node:crypto';
import { SafeAppError } from '@azync/security';
import type { CvRenderSnapshotInput } from './types.js';

function sortJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonValue);
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    const sorted: Record<string, unknown> = {};
    for (const [key, val] of entries) {
      sorted[key] = sortJsonValue(val);
    }
    return sorted;
  }
  return value;
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortJsonValue(value));
}

export function sha256Hex(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

export function computeSnapshotChecksum(snapshot: CvRenderSnapshotInput): string {
  return sha256Hex(canonicalJson(snapshot));
}

export interface RevisionArtifactBinding {
  revisionId: string;
  templateId: string;
  templateVersion: string;
  revisionNumber: number;
  snapshotChecksum: string;
  pdfChecksum: string;
}

/**
 * Verifies that preview/export requests match the exact immutable revision and checksums
 * stored at render commit time. Fails closed with `VERSION_CONFLICT` on any mismatch.
 */
export function assertRevisionArtifactBinding(
  expected: RevisionArtifactBinding,
  actual: RevisionArtifactBinding,
): void {
  if (
    expected.revisionId !== actual.revisionId ||
    expected.templateId !== actual.templateId ||
    expected.templateVersion !== actual.templateVersion ||
    expected.revisionNumber !== actual.revisionNumber ||
    expected.snapshotChecksum !== actual.snapshotChecksum ||
    expected.pdfChecksum !== actual.pdfChecksum
  ) {
    throw new SafeAppError(
      'VERSION_CONFLICT',
      'Preview/export artifact does not match the approved revision checksums',
    );
  }
}
