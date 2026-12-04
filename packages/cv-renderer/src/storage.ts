import { randomUUID } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { SafeAppError } from '@azync/security';
import { sha256Hex } from './checksum.js';

const SAFE_SEGMENT_RE = /^[A-Za-z0-9_-]{1,128}$/;

function assertSafeSegment(value: string, label: string): string {
  if (!SAFE_SEGMENT_RE.test(value)) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `Invalid ${label} segment for private artifact storage`,
    );
  }
  return value;
}

export interface StoredArtifactReceipt {
  storageKey: string;
  absolutePath: string;
  pdfChecksum: string;
  byteSize: number;
}

export interface StoreArtifactOptions {
  simulateFailureBeforeCommit?: boolean;
}

/**
 * Private local filesystem storage adapter scoped by `accountId` and `revisionId`.
 * Uses atomic temp-file write + rename and cleans up temp files on simulated/real failure.
 */
export class LocalPrivateArtifactStorage {
  private readonly rootDir: string;

  constructor(rootDir: string) {
    this.rootDir = path.resolve(rootDir);
    mkdirSync(this.rootDir, { recursive: true });
  }

  getRootDir(): string {
    return this.rootDir;
  }

  private resolveAccountDir(accountId: string): string {
    const safeAccount = assertSafeSegment(accountId, 'accountId');
    return path.join(this.rootDir, safeAccount);
  }

  private resolveArtifactPath(accountId: string, revisionId: string): {
    accountDir: string;
    storageKey: string;
    finalPath: string;
  } {
    const safeAccount = assertSafeSegment(accountId, 'accountId');
    const safeRevision = assertSafeSegment(revisionId, 'revisionId');
    const accountDir = path.join(this.rootDir, safeAccount);
    const storageKey = `${safeAccount}/${safeRevision}.pdf`;
    const finalPath = path.join(accountDir, `${safeRevision}.pdf`);
    return { accountDir, storageKey, finalPath };
  }

  writeArtifactAtomically(
    accountId: string,
    revisionId: string,
    pdfBuffer: Buffer,
    options: StoreArtifactOptions = {},
  ): StoredArtifactReceipt {
    if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.byteLength === 0) {
      throw new SafeAppError('VALIDATION_FAILED', 'Cannot store empty PDF buffer');
    }

    const { accountDir, storageKey, finalPath } = this.resolveArtifactPath(accountId, revisionId);
    mkdirSync(accountDir, { recursive: true });
    const tempPath = path.join(accountDir, `.tmp-${revisionId}-${randomUUID()}.pdf`);

    try {
      writeFileSync(tempPath, pdfBuffer);
      if (options.simulateFailureBeforeCommit) {
        throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Simulated storage write failure');
      }
      renameSync(tempPath, finalPath);
      const pdfChecksum = sha256Hex(pdfBuffer);
      return {
        storageKey,
        absolutePath: finalPath,
        pdfChecksum,
        byteSize: pdfBuffer.byteLength,
      };
    } catch (err) {
      rmSync(tempPath, { force: true });
      throw err;
    }
  }

  readArtifactVerified(accountId: string, revisionId: string, expectedPdfChecksum: string): Buffer {
    const { finalPath } = this.resolveArtifactPath(accountId, revisionId);
    if (!existsSync(finalPath)) {
      throw new SafeAppError('NOT_FOUND', 'Artifact binary not found');
    }
    const bytes = readFileSync(finalPath);
    const actualChecksum = sha256Hex(bytes);
    if (actualChecksum !== expectedPdfChecksum) {
      throw new SafeAppError(
        'VERSION_CONFLICT',
        'Stored artifact checksum does not match approved revision',
      );
    }
    return bytes;
  }

  purgeRevisionArtifact(accountId: string, revisionId: string): boolean {
    const { finalPath } = this.resolveArtifactPath(accountId, revisionId);
    const existed = existsSync(finalPath);
    rmSync(finalPath, { force: true });
    return existed;
  }

  purgeAccountArtifacts(accountId: string): number {
    const accountDir = this.resolveAccountDir(accountId);
    if (!existsSync(accountDir)) {
      return 0;
    }
    const entries = readdirSync(accountDir);
    rmSync(accountDir, { recursive: true, force: true });
    return entries.length;
  }

  listTempFiles(accountId: string): string[] {
    const accountDir = this.resolveAccountDir(accountId);
    if (!existsSync(accountDir)) {
      return [];
    }
    return readdirSync(accountDir).filter((name) => name.startsWith('.tmp-'));
  }
}
