import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { SafeAppError } from '@azync/security';

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;

function assertSafeSegment(segment: string, label: string): string {
  if (!segment || segment === '.' || segment === '..' || !SAFE_SEGMENT_RE.test(segment)) {
    throw new SafeAppError('FORBIDDEN', `Invalid ${label} segment for job workspace`);
  }
  return segment;
}

/**
 * Isolated local job temp workspace scoped to `<tempRoot>/<accountId>/<jobRunId>/` (Q09).
 * Rejects path traversal (`..`) and cross-account access (`FORBIDDEN`).
 */
export class JobTempWorkspace {
  private readonly rootDir: string;

  constructor(tempRoot: string) {
    this.rootDir = resolve(tempRoot);
  }

  resolveJobDir(accountId: string, jobRunId: string): string {
    const safeAccount = assertSafeSegment(accountId, 'accountId');
    const safeRun = assertSafeSegment(jobRunId, 'jobRunId');
    const target = resolve(this.rootDir, safeAccount, safeRun);
    const rel = relative(this.rootDir, target);
    if (!rel || rel.startsWith('..') || rel.includes(`..${sep}`)) {
      throw new SafeAppError('FORBIDDEN', 'Workspace path escapes temp root');
    }
    return target;
  }

  resolveJobFile(accountId: string, jobRunId: string, relativeFilePath: string): string {
    if (!relativeFilePath || relativeFilePath.includes('\0')) {
      throw new SafeAppError('FORBIDDEN', 'Invalid workspace file path');
    }
    const jobDir = this.resolveJobDir(accountId, jobRunId);
    const resolvedFile = resolve(jobDir, relativeFilePath);
    const rel = relative(jobDir, resolvedFile);
    if (!rel || rel === '.' || rel.startsWith('..') || rel.includes(`..${sep}`)) {
      throw new SafeAppError('FORBIDDEN', 'Path traversal outside job workspace is forbidden');
    }
    return resolvedFile;
  }

  writeFile(
    callerAccountId: string,
    ownerAccountId: string,
    jobRunId: string,
    relativeFilePath: string,
    content: string | Uint8Array,
  ): string {
    if (callerAccountId !== ownerAccountId) {
      throw new SafeAppError('FORBIDDEN', 'Cross-account workspace write is forbidden');
    }
    const filePath = this.resolveJobFile(ownerAccountId, jobRunId, relativeFilePath);
    mkdirSync(resolve(filePath, '..'), { recursive: true });
    writeFileSync(filePath, content);
    return filePath;
  }

  readFile(
    callerAccountId: string,
    ownerAccountId: string,
    jobRunId: string,
    relativeFilePath: string,
  ): string {
    if (callerAccountId !== ownerAccountId) {
      throw new SafeAppError('FORBIDDEN', 'Cross-account workspace read is forbidden');
    }
    const filePath = this.resolveJobFile(ownerAccountId, jobRunId, relativeFilePath);
    return readFileSync(filePath, 'utf8');
  }

  cleanup(callerAccountId: string, ownerAccountId: string, jobRunId: string): void {
    if (callerAccountId !== ownerAccountId) {
      throw new SafeAppError('FORBIDDEN', 'Cross-account workspace cleanup is forbidden');
    }
    const jobDir = this.resolveJobDir(ownerAccountId, jobRunId);
    rmSync(jobDir, { recursive: true, force: true });
  }
}
