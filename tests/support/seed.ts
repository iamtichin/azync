import { accounts, setAccountRlsInTx, syntheticItems, type AzyncDatabase } from '@azync/database';
import { loadSyntheticAccountsFixture } from '../fixtures/index.js';
import { ControlledClock } from './clock.js';

export interface SeedResult {
  version: string;
  seed: number;
  fixtureSha256: string;
  accountCount: number;
  itemCount: number;
  seededAtIso: string;
}

/**
 * Idempotently seed the versioned two-account synthetic fixture using a deterministic clock.
 */
export async function seedSyntheticAccounts(
  db: AzyncDatabase,
  clock: ControlledClock = new ControlledClock(),
): Promise<SeedResult> {
  const { fixture, sha256 } = loadSyntheticAccountsFixture();
  const baseTime = clock.now();

  await db.transaction(async (tx) => {
    for (let i = 0; i < fixture.accounts.length; i += 1) {
      const acct = fixture.accounts[i]!;
      const acctTime = new Date(baseTime.getTime() + i * 1000);
      await tx
        .insert(accounts)
        .values({
          id: acct.id,
          slug: acct.slug,
          displayName: acct.displayName,
          email: acct.email,
          status: acct.status,
          fixtureVersion: fixture.version,
          createdAt: acctTime,
          updatedAt: acctTime,
        })
        .onConflictDoUpdate({
          target: accounts.id,
          set: {
            slug: acct.slug,
            displayName: acct.displayName,
            email: acct.email,
            status: acct.status,
            fixtureVersion: fixture.version,
            updatedAt: acctTime,
          },
        });

      for (const item of acct.items) {
        await setAccountRlsInTx(tx, acct.id);
        const itemTime = new Date(acctTime.getTime() + item.sequence * 100);
        await tx
          .insert(syntheticItems)
          .values({
            id: item.id,
            accountId: acct.id,
            sequence: item.sequence,
            label: item.label,
            fixtureVersion: fixture.version,
            createdAt: itemTime,
          })
          .onConflictDoUpdate({
            target: syntheticItems.id,
            set: {
              sequence: item.sequence,
              label: item.label,
              fixtureVersion: fixture.version,
            },
          });
      }
    }
  });

  const itemCount = fixture.accounts.reduce((sum, a) => sum + a.items.length, 0);
  return {
    version: fixture.version,
    seed: fixture.seed,
    fixtureSha256: sha256,
    accountCount: fixture.accounts.length,
    itemCount,
    seededAtIso: baseTime.toISOString(),
  };
}
