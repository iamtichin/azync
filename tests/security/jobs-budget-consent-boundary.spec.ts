import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { migratePgbossSchema } from '@azync/database';
import { JobTempWorkspace, validateJobPayloadAllowlist } from '@azync/jobs';
import { SafeAppError } from '@azync/security';

const canaries = JSON.parse(
  readFileSync(resolve(process.cwd(), 'tests/fixtures/security/canary-fixtures.v1.json'), 'utf8'),
) as { cases: Array<{ id: string; raw: string }> };

describe('S00-05 Security Boundary: Payload, Secret Canaries, Workspace & Role Guard (P08.2, P08.10)', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) rmSync(dir, { recursive: true, force: true });
    }
  });

  it('rejects secret canaries and raw prompt/token keys in job payloads', () => {
    for (const item of canaries.cases) {
      expect(
        () => validateJobPayloadAllowlist({ targetId: item.raw }),
        `canary ${item.id} must be rejected`,
      ).toThrow();
    }

    for (const forbiddenKey of ['prompt', 'cvText', 'chatHistory', 'token', 'secret', 'apiKey']) {
      try {
        validateJobPayloadAllowlist({ targetId: 't1', [forbiddenKey]: 'synthetic_val' });
        expect.fail(`Expected ${forbiddenKey} to be rejected`);
      } catch (err) {
        expect(err).toBeInstanceOf(SafeAppError);
        expect((err as SafeAppError).code).toBe('VALIDATION_FAILED');
      }
    }
  });

  it('rejects oversized job payloads with 413 VALIDATION_FAILED', () => {
    try {
      validateJobPayloadAllowlist({ targetId: 'a'.repeat(512) }, 128);
      expect.fail('Expected oversized payload to throw');
    } catch (err) {
      expect(err).toBeInstanceOf(SafeAppError);
      expect((err as SafeAppError).code).toBe('VALIDATION_FAILED');
      expect((err as SafeAppError).statusCode).toBe(413);
    }
  });

  it('enforces strict cross-account isolation and blocks path traversal in JobTempWorkspace', () => {
    const root = mkdtempSync(join(tmpdir(), 'azync-sec-ws-'));
    tempDirs.push(root);
    const ws = new JobTempWorkspace(root);
    ws.writeFile('acct_alpha', 'acct_alpha', 'run_sec_1', 'artifact.txt', 'alpha_only');

    expect(() =>
      ws.readFile('acct_beta', 'acct_alpha', 'run_sec_1', 'artifact.txt'),
    ).toThrow(SafeAppError);
    expect(() =>
      ws.writeFile('acct_beta', 'acct_alpha', 'run_sec_1', 'artifact.txt', 'overwrite'),
    ).toThrow(SafeAppError);
    expect(() =>
      ws.cleanup('acct_beta', 'acct_alpha', 'run_sec_1'),
    ).toThrow(SafeAppError);
    expect(() =>
      ws.writeFile('acct_alpha', 'acct_alpha', 'run_sec_1', '../acct_beta/pwn.txt', 'bad'),
    ).toThrow(SafeAppError);
    expect(() =>
      ws.resolveJobDir('acct_alpha/../acct_beta', 'run_sec_1'),
    ).toThrow(SafeAppError);
  });

  it('refuses pgboss schema migration with non-migrator roles', async () => {
    await expect(
      migratePgbossSchema(
        'postgres://api_runtime:pw@localhost:5432/azync_tc_test',
        async () => undefined,
      ),
    ).rejects.toThrow(/requires the "migrator" role/);

    await expect(
      migratePgbossSchema(
        'postgres://worker_runtime:pw@localhost:5432/azync_tc_test',
        async () => undefined,
      ),
    ).rejects.toThrow(/requires the "migrator" role/);
  });
});
