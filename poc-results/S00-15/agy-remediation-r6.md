# `agy` Round 6 Remediation Prompt — `S00-15` (`IR-S15-10` CI `verify-compose-isolation.mjs` RLS caller)

DO NOT run any shell or terminal commands (the receiving agent will execute `pnpm build:ts`, `node tools/verify-compose-isolation.mjs`, and `pnpm check` independently right after your edits).

Read `poc-results/S00-15/agent-review.md` (`Round 7 Post-CI Review`, `IR-S15-10`), `tools/verify-compose-isolation.mjs`, and `poc-results/S00-15/agy-review.md`. Apply **Ponytail (`full` mode)** on **Gemini 4 Hydrogen (Medium)**:

1. **Update `tools/verify-compose-isolation.mjs`:**
   - Import `withAccountRls` alongside `syntheticItems` from `../packages/database/dist/index.js`.
   - In `verifyP095ConcurrentWorktrees()`:
     - Wrap `connA` insert into `syntheticItems` (`acct_alpha`, line ~177) in `await withAccountRls(connA.db, 'acct_alpha', (tx) => tx.insert(syntheticItems).values({ ... }))`.
     - Wrap `connB` insert into `syntheticItems` (`acct_beta`, line ~197) in `await withAccountRls(connB.db, 'acct_beta', (tx) => tx.insert(syntheticItems).values({ ... }))`.
     - Wrap `itemsA` select (line ~208) in `await withAccountRls(connA.db, 'acct_alpha', (tx) => tx.select().from(syntheticItems))`.
     - Wrap `itemsB` select (line ~209) in `await withAccountRls(connB.db, 'acct_beta', (tx) => tx.select().from(syntheticItems))`.
     - Also assert cross-account/cross-worktree isolation on `connA` (`const crossA = await withAccountRls(connA.db, 'acct_beta', (tx) => tx.select().from(syntheticItems)); assert.deepEqual(crossA, []);`).
     - Wrap `itemsBStillPresent` select on `connBCheck` (line ~227) in `await withAccountRls(connBCheck.db, 'acct_beta', (tx) => tx.select().from(syntheticItems))`.

2. **Update `poc-results/S00-15/{agy-review.md,pr-summary.md}`:**
   - Add `tools/verify-compose-isolation.mjs` to changed paths and record `IR-S15-10` resolution in `poc-results/S00-15/agy-review.md` (`SELF_REVIEW`) and `poc-results/S00-15/pr-summary.md`.
   - Do NOT touch `poc-results/S00-02/compose-isolation-summary.json`, `apps/mobile/`, or `package.json`.
