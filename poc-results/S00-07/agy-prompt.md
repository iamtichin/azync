# `agy` Delegation Prompt — `S00-07` (`Source rights and discovery extraction`)

- **Model:** `Gemini 4 Hydrogen (Medium)` (`agy --model gemini-4-hydrogen-medium`)
- **Branch:** `feat/s00-07-job-discovery` (atop `origin/main` `082e6a3`)
- **Blocker `B-18`:** `CLOSED` (`2026-12-05T13:51+07:00`, owner confirmed `"okay bat dau di"`)
- **Gates:** `P01`, `P02` (both `decision: "PENDING"` until Phase 9 owner acceptance)

## Mandatory Discipline (`AGENTS.md`)
1. Apply **Ponytail (`full` mode)** end-to-end: smallest complete change solving the full task, **0 new external npm dependencies** (reuse `node:crypto`, `node:http`, `zod@4.6.7`, `typescript@6.0.3`, `vitest@5.1.2`, `@azync/{contracts,database,security,browser-sandbox,observability}`), reuse repo helpers, mark bounded trade-offs with `shortcut: <limit>, <when to upgrade>`, and never weaken trust-boundary validation, error handling, security, or tests.
2. Synthetic data only (`paidProviderCalls: 0`, zero live external Tavily/site calls). Never touch `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, or `Azync_Final_Handoff/`. Never commit or push.

## Deliverables
1. **Workspace Package `packages/job-discovery/` (`@azync/job-discovery`):**
   - Frozen 5-role/location Vietnamese IT query matrix + allowlisted `job_sources` registry (`rightsStatus: 'permitted' | 'blocked'`, `fetchMode: 'json_ld' | 'semantic_html' | 'sandbox_browser'`, explicit per-run budget caps, fail-closed on unapproved source or budget exhaustion).
   - Extraction adapters using Node `24.18.0` built-ins + `@azync/browser-sandbox` (`GuardedFetchClient` with `authorizedFixtureAllowlist` and `IsolatedBrowserRunner({ mode: 'discovery' })`):
     - JSON-LD `JobPosting` extractor
     - Deterministic semantic HTML extractor (microdata/attributes/headings)
     - Isolated Docker Chromium JS-rendered extraction for `sandbox_browser` sources
   - Provenance (`sourceKey`, `fetchedAt`, `canonicalUrl`, `rawHash`), canonical URL/content deduplication preserving merged source provenance (`LV-05`), separate `expired` and `blocked` (robots/HTTP 403/CAPTCHA/Turnstile/paywall — zero bypass, zero fabricated JD, `LV-04`) tracking, and untrusted JD sanitization / prompt-injection quarantine.
   - `P01` & `P02` evaluator computing query relevance, unique active yield, per-source yield/cost (`$0`), eligible read rate (`>=80%`), annotated field accuracy (`>=90%`), `100%` provenance, `0` fabricated JDs, and separate blocked/expired/missing counts.
   - Wire into `pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml` (`0` new external deps), `eslint.config.mjs`, `tools/clean-dist.mjs`, and `scripts/check-affected.mjs`.
2. **Database (`packages/database/`):**
   - Additive tables in `packages/database/src/schema.ts` + migration `0006_*.sql` (`pnpm db:generate`): `job_sources`, `discovery_runs`, `job_postings`, `job_observations` (plus unique dedup/provenance constraints, `migrator`-owned with `api_runtime`/`worker_runtime` `NOSUPERUSER` DML parity verified in Testcontainers `postgres:18.7`).
3. **Fixtures & Tests:**
   - `tests/fixtures/jobs/jobs-fixtures.v1.json` (`seed: 20261205`, synthetic-only, `paidProviderCalls: 0`): 5 VN IT role × location queries + 100 annotated synthetic URLs (permitted JSON-LD, semantic HTML, JS-rendered browser pages, duplicates, expired jobs, blocked/CAPTCHA/paywall pages, SSRF/metadata traps, indirect prompt injection).
   - Unit tests (`packages/job-discovery/src/*.spec.ts`, `tests/unit/s00-07-job-discovery.spec.ts`), security tests (`tests/security/discovery-rights-ssrf-boundary.spec.ts`), and integration tests (`tests/integration/s00-07-job-discovery.spec.ts` running local `127.0.0.1` HTTP fixture server + Docker Chromium `discovery-sandbox` + Testcontainers `postgres:18.7`).
4. **PoC Evidence & Review:**
   - `poc-results/S00-07/` (`environment.json`, `metrics.json`, `results-P01.json`, `results-P02.json`, `report.md`, `pr-summary.md`, `logs/verification-summary.txt`, `agy-review.md` `SELF_REVIEW` in `ponytail-review` order).
   - Update `docs/poc/gate-register.json` (`P01` & `P02`: `"execution": "COMPLETE"`, `"decision": "PENDING"`, `"evidence": "poc-results/S00-07/report.md"`, `"resultsFile": ...`) and `docs/sprints/sprint-00/{backlog.json,backlog.csv,tasks/S00-07.md}` (`Status: REVIEW`).
5. **Post-Edit Verification (all must exit `0` after final edit):**
   - `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:security`, `pnpm exec vitest run tests/integration --fileParallelism=false`, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`, and `docker ps -a` (0 leftover test containers).
