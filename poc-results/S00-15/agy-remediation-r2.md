# `agy` Round 2 Remediation Prompt — `S00-15` (Merged atop `main` `ca212f1`)

PR `#41` (`S00-12`) has been merged into `origin/main` (`ca212f1`) and cleanly fast-forward merged into `feat/s00-15-security-deletion` (`D:\azync`), including merged `docs/poc/gate-register.json`, `docs/sprints/sprint-00/backlog.{json,csv}`, and `docs/execution/*`.

`IR-S15-05` code/test fixes are already present in working tree (`discovery_runs` in `RLS_ENABLED_TABLES` = `18` tables, `0007_gorgeous_sumo.sql`, `runs.ts`, `scheduler.ts`, `s00-07-job-discovery.spec.ts`, `rls-aead-deletion-boundary.spec.ts`, `s00-15-security-deletion.spec.ts`). Complete **`IR-S15-06`** cleanly using **Ponytail (`full` mode)** and **Gemini 4 Hydrogen (Medium)**:

1. **Sync `poc-results/S00-15/` & Review Docs:**
   - Update `poc-results/S00-15/agy-review.md` (`SELF_REVIEW`) so all table counts read `18` (`RLS_ENABLED_TABLES`), document Round 1 (`IR-S15-01`..`IR-S15-04`) and Round 2 (`IR-S15-05`, `IR-S15-06`) fixes honestly, and record the **new** post-edit verification command outputs below.
   - Update `baseCommit` / `baseCommitSha` / branch alignment text in `poc-results/S00-15/{environment.json,report.md,pr-summary.md,results-P08.4.json,results-P08.5.json,results-P08.12.json,results-P08.10.json}` from `9c3c1a1` to `ca212f1` (merged PR `#41`).
   - Do **NOT** revert `S00-12` entries in `docs/poc/gate-register.json`, `docs/sprints/sprint-00/backlog.*`, or `docs/execution/BLOCKERS.md`. Do **NOT** touch `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, or `Azync_Final_Handoff/`. Keep `O-09` and all `S00-15` gate `decision` values `"PENDING"`.

2. **Execute Full Post-Edit Verification Sequentially (PowerShell-safe `; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }`):**
   1. `pnpm check` (includes `eslint`, `tsc`, `flutter analyze` now that `apps/mobile/` is merged)
   2. `pnpm test:unit`
   3. `pnpm test:smoke`
   4. `pnpm test:security`
   5. `pnpm exec vitest run tests/integration --fileParallelism=false`
   6. `pnpm poc:validate`
   7. `python tools/validate_handoff.py`
   8. `git diff --check`
   9. `docker ps -a` (confirm 0 leftover test containers)

3. **Record Verification Log:**
   - Update `poc-results/S00-15/logs/verification-summary.txt` and `poc-results/S00-15/agy-review.md` with exact observed counts/timings from the sequential run above (zero invented numbers). Stop without committing or pushing so the receiving agent can run Round 3 independent review.
