import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { SafeAppError } from '@azync/security';
import { assertSha256Match, sha256Hex } from './backup-crypto.mjs';

const SAFE_OBJECT_KEY_RE = /^[a-z0-9][a-z0-9._/-]{0,200}$/i;

function assertSafeObjectKey(key) {
  if (
    typeof key !== 'string' ||
    !SAFE_OBJECT_KEY_RE.test(key) ||
    key.includes('..') ||
    key.startsWith('/') ||
    key.includes('\\')
  ) {
    throw new SafeAppError('VALIDATION_FAILED', 'Invalid synthetic object store key');
  }
  return key;
}

/**
 * Local synthetic off-host object store simulation.
 * Enforces write-once immutability, SHA-256 integrity on read, and zero external cloud calls.
 */
export class SyntheticOffHostObjectStore {
  constructor(rootDir) {
    if (typeof rootDir !== 'string' || rootDir.trim().length === 0) {
      throw new SafeAppError('VALIDATION_FAILED', 'Synthetic object store rootDir is required');
    }
    this.rootDir = path.resolve(rootDir);
    this.provider = 'synthetic-local-object-store';
    this.paidProviderCalls = 0;
    mkdirSync(this.rootDir, { recursive: true });
  }

  #resolvePaths(key) {
    const safeKey = assertSafeObjectKey(key);
    const dataPath = path.resolve(this.rootDir, safeKey);
    const metaPath = `${dataPath}.sha256.json`;
    if (!dataPath.startsWith(this.rootDir + path.sep) && dataPath !== this.rootDir) {
      throw new SafeAppError('FORBIDDEN', 'Object store path traversal rejected');
    }
    return { safeKey, dataPath, metaPath };
  }

  putImmutableObject(key, content) {
    const { safeKey, dataPath, metaPath } = this.#resolvePaths(key);
    if (existsSync(dataPath) || existsSync(metaPath)) {
      throw new SafeAppError('CONFLICT', `Immutable object already exists: ${safeKey}`);
    }
    const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
    const digest = sha256Hex(buf);
    mkdirSync(path.dirname(dataPath), { recursive: true });
    writeFileSync(dataPath, buf, { flag: 'wx' });
    writeFileSync(
      metaPath,
      JSON.stringify({
        key: safeKey,
        sha256: digest,
        bytes: buf.byteLength,
        storedAt: new Date().toISOString(),
        paidProviderCalls: 0,
      }),
      { flag: 'wx', encoding: 'utf8' },
    );
    return { key: safeKey, sha256: digest, bytes: buf.byteLength, paidProviderCalls: 0 };
  }

  getVerifiedObject(key) {
    const { safeKey, dataPath, metaPath } = this.#resolvePaths(key);
    if (!existsSync(dataPath) || !existsSync(metaPath)) {
      throw new SafeAppError('NOT_FOUND', `Backup object not found: ${safeKey}`);
    }
    let meta;
    try {
      meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    } catch {
      throw new SafeAppError('FORBIDDEN', `Corrupted object metadata for ${safeKey}`);
    }
    const buf = readFileSync(dataPath);
    const actualSha = sha256Hex(buf);
    assertSha256Match(actualSha, meta?.sha256, `object:${safeKey}`);
    return { key: safeKey, sha256: actualSha, data: buf, paidProviderCalls: 0 };
  }

  listBackupIds() {
    const backupsDir = path.join(this.rootDir, 'backups');
    if (!existsSync(backupsDir)) {
      return [];
    }
    return readdirSync(backupsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
  }
}
