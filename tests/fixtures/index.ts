import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_PATH = path.join(__dirname, 'synthetic-accounts.v1.json');

const fixtureSchema = z.object({
  version: z.literal('1.0.0'),
  seed: z.number().int().positive(),
  accounts: z
    .array(
      z.object({
        id: z.enum(['acct_alpha', 'acct_beta']),
        slug: z.string().min(1),
        displayName: z.string().min(1),
        email: z.string().endsWith('@example.invalid'),
        status: z.enum(['active', 'disabled']),
        items: z.array(
          z.object({
            id: z.string().min(1),
            sequence: z.number().int().positive(),
            label: z.string().min(1),
          }),
        ),
      }),
    )
    .length(2),
});

export type SyntheticAccountsFixture = z.infer<typeof fixtureSchema>;

export function loadSyntheticAccountsFixture(): {
  fixture: SyntheticAccountsFixture;
  sha256: string;
  filePath: string;
} {
  const raw = readFileSync(FIXTURE_PATH, 'utf8');
  const parsed = fixtureSchema.parse(JSON.parse(raw));
  const canonical = JSON.stringify(parsed);
  const sha256 = createHash('sha256').update(canonical).digest('hex');
  return {
    fixture: parsed,
    sha256,
    filePath: FIXTURE_PATH,
  };
}
