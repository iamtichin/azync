import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { computeAffected } from '../../scripts/check-affected.mjs';
import {
  findSecretLeaks,
  validateAllPocResults,
  validateBundleDirectory,
  validateResultsObject,
} from '../../tools/validate_evidence.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

describe('Affected dependency mapper (P10.11)', () => {
  it('flags all database dependents when packages/database changes', () => {
    const res = computeAffected(['packages/database/src/schema.ts']);
    expect(res.requiresDatabaseDependents).toBe(true);
    expect(res.affectedTargets).toEqual(
      expect.arrayContaining([
        'packages/database',
        'apps/api',
        'apps/worker',
        'tests/integration',
        'tests/security',
        'tools/verify-compose-isolation.mjs',
      ]),
    );
  });

  it('scopes app-only changes without flagging unrelated packages', () => {
    const res = computeAffected(['apps/mobile/lib/main.dart']);
    expect(res.requiresDatabaseDependents).toBe(false);
    expect(res.affectedTargets).toEqual(['apps/mobile']);
  });

  it('flags full workspace on root lockfile or config change and handles doc-only changes', () => {
    const lockRes = computeAffected(['pnpm-lock.yaml']);
    expect(lockRes.requiresFullWorkspaceCheck).toBe(true);
    expect(lockRes.affectedTargets).toContain('apps/api');
    expect(lockRes.affectedTargets).toContain('tests/unit');

    const docRes = computeAffected(['docs/engineering/CI_SPEC.md']);
    expect(docRes.requiresFullWorkspaceCheck).toBe(false);
    expect(docRes.affectedTargets).toEqual([]);
  });
});

describe('PoC evidence schema validator (P10.12)', () => {
  it('accepts all committed S00-01, S00-02, and _template-not-run bundles', () => {
    const summary = validateAllPocResults(path.join(repoRoot, 'poc-results'));
    expect(summary.errors).toEqual([]);
    const names = summary.validated.map((b: { bundle: string }) => b.bundle);
    expect(names).toEqual(expect.arrayContaining(['S00-01', 'S00-02', '_template-not-run']));
  });

  it('rejects fabricated PASS on NOT_RUN, missing criteria, broken links, and secret leaks', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'azync-ev-test-'));
    try {
      writeFileSync(path.join(tmpDir, 'report.md'), '# Sample\n## Existing\n', 'utf8');

      // 1. Fabricated PASS on NOT_RUN
      const fabricatedPassErrors = validateResultsObject(
        {
          gateId: 'P99.1',
          execution: 'NOT_RUN',
          decision: 'PENDING',
          budget: { paidProviderCalls: 0 },
          criteria: [
            {
              id: 'P99.1.fake',
              expected: 'Expected behavior',
              actual: 'Claimed pass',
              result: 'PASS',
              evidence: ['report.md#existing'],
            },
          ],
        },
        tmpDir,
      );
      expect(fabricatedPassErrors.some((e: string) => e.includes('fabricated PASS'))).toBe(true);

      // 2. Missing criteria
      const missingCriteriaErrors = validateResultsObject(
        {
          gateId: 'P99.2',
          execution: 'NOT_RUN',
          decision: 'PENDING',
          budget: { paidProviderCalls: 0 },
          criteria: [],
        },
        tmpDir,
      );
      expect(missingCriteriaErrors.some((e: string) => e.includes('non-empty array'))).toBe(true);

      // 3. Broken evidence link and missing anchor
      const brokenLinkErrors = validateResultsObject(
        {
          gateId: 'P99.3',
          execution: 'COMPLETE',
          decision: 'PENDING',
          budget: { paidProviderCalls: 0 },
          criteria: [
            {
              id: 'P99.3.link',
              expected: 'Link resolves',
              actual: 'Broken',
              result: 'PASS',
              evidence: ['does-not-exist.txt', 'report.md#missing-anchor'],
            },
          ],
        },
        tmpDir,
      );
      expect(brokenLinkErrors.some((e: string) => e.includes('broken evidence link'))).toBe(true);
      expect(brokenLinkErrors.some((e: string) => e.includes('missing markdown anchor'))).toBe(true);

      // 4. Secret leak in bundle
      const leakDir = path.join(tmpDir, 'leak-bundle');
      mkdirSync(leakDir);
      const syntheticPat = ['ghp', '1234567890abcdef1234567890abcdef'].join('_');
      writeFileSync(path.join(leakDir, 'report.md'), `# Leak\nToken: ${syntheticPat}\n`, 'utf8');
      writeFileSync(
        path.join(leakDir, 'results.json'),
        JSON.stringify({
          gateId: 'P99.4',
          execution: 'NOT_RUN',
          decision: 'PENDING',
          budget: { paidProviderCalls: 0 },
          criteria: [
            {
              id: 'P99.4.c1',
              expected: 'No secret',
              actual: 'Not run',
              result: 'NOT_RUN',
              evidence: [],
            },
          ],
        }),
        'utf8',
      );
      const leakRes = validateBundleDirectory(leakDir);
      expect(leakRes.errors.some((e: string) => e.includes('secret leak detected'))).toBe(true);
      expect(findSecretLeaks('postgres://api_runtime:real_secret_pass_999@127.0.0.1/db')).toContain(
        'unredacted_postgres_url_password',
      );
      expect(findSecretLeaks('postgres://api_runtime:[REDACTED]@127.0.0.1/db')).toEqual([]);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
