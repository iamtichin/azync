# S00-07 PoC Report — Source Rights and Discovery Extraction (`P01`, `P02`)

- **Task:** `S00-07` (`Source rights and discovery extraction`)
- **Branch / Base Commit:** `feat/s00-07-job-discovery` atop `origin/main` (`082e6a3`)
- **Gates Covered:** `P01` (`COMPLETE` / `PENDING`), `P02` (`COMPLETE` / `PENDING`)
- **Scope:** Synthetic-only (`paidProviderCalls: 0`, `costUsd: 0`, zero live external Tavily/job-board/ATS calls) using a frozen 5-role/location Vietnamese IT query matrix and a 100-URL local `127.0.0.1` synthetic corpus (`seed: 20261205`), real Docker Chromium `discovery-sandbox`, and Testcontainers `postgres:18.7`.

## Implemented Components

1. **`packages/job-discovery/` (`@azync/job-discovery`, 0 new external npm deps):**
   - `src/registry.ts`: Frozen 5-role/location Vietnamese IT query matrix (`q-be-hcm`, `q-fe-hn`, `q-da-dn`, `q-qa-hcm`, `q-devops-hn`) and allowlisted `SourceRightsRegistry` (`rightsStatus: 'permitted' | 'blocked'`, `fetchMode: 'json_ld' | 'semantic_html' | 'sandbox_browser'`, per-run budget caps, fail-closed on unapproved sources).
   - `src/extractor.ts`: JSON-LD `JobPosting` extractor, deterministic semantic HTML extractor (`itemprop`, `data-job-*`, `<link rel="canonical">`), blocked-response detector (HTTP 403/429/451, `X-Robots-Tag`, `<meta name="robots">`, CAPTCHA/Turnstile, paywall — zero bypass), expired-job detector (`validThrough`, `data-job-status="expired"`, Vietnamese/English expired banners), canonical URL normalizer, and SHA-256 raw/content hashing.
   - `src/sanitizer.ts`: Untrusted JD HTML stripping, indirect prompt-injection directive quarantine, and `@azync/security` canary/credential redaction.
   - `src/runner.ts` & `src/repository.ts`: `JobDiscoveryRunner` integrating `@azync/browser-sandbox` (`GuardedDiscoveryFetcher` + `BrowserHtmlFetcher` port for `IsolatedBrowserRunner({ mode: 'discovery' })`), canonical/content deduplication preserving provenance, and `PgJobDiscoveryRepository` for PostgreSQL persistence.
   - `src/evaluator.ts`: `evaluateP01` and `evaluateP02` metrics evaluators.
2. **`packages/database/`:**
   - Additive tables `job_sources`, `discovery_runs`, `job_postings`, and `job_observations` in `src/schema.ts` + Drizzle migration `drizzle/0006_perpetual_princess_powerful.sql`, verified under non-owner `worker_runtime` (`NOSUPERUSER`) DML grants.
3. **`tests/fixtures/jobs/` & Test Suites:**
   - `tests/fixtures/jobs/jobs-fixtures.v1.json` (`seed: 20261205`, 100 annotated URLs) + `tests/fixtures/jobs/fixture-server.ts` (`127.0.0.1` HTTP server).
   - `packages/job-discovery/src/job-discovery.spec.ts`, `tests/unit/s00-07-job-discovery.spec.ts`, `tests/security/discovery-rights-ssrf-boundary.spec.ts`, and `tests/integration/s00-07-job-discovery.spec.ts`.

## P01 Query Matrix Results

| Query ID | Role Group | Location | Candidates | Unique Active Yield | Relevant | Cost |
|---|---|---|---:|---:|---:|---:|
| `q-be-hcm` | Backend Engineer (Node.js / TypeScript) | Hồ Chí Minh | 20 | 13 | 13 (100%) | $0 |
| `q-fe-hn` | Frontend Engineer (React / Flutter) | Hà Nội | 20 | 13 | 13 (100%) | $0 |
| `q-da-dn` | Data Analyst / BI | Đà Nẵng | 20 | 13 | 13 (100%) | $0 |
| `q-qa-hcm` | QA Automation Engineer | Hồ Chí Minh | 20 | 13 | 13 (100%) | $0 |
| `q-devops-hn` | DevOps / SRE Engineer | Hà Nội | 20 | 13 | 13 (100%) | $0 |
| **Total** | **5 Queries** | — | **100** | **65** | **65 (100%)** | **$0** |

- Per-source active yield: `synth_ats_jsonld`: `35`, `synth_board_semantic`: `20`, `synth_js_spa`: `10`, `synth_blocked_board`: `0`.

## P02 Corpus Extraction Results

- **Total corpus URLs:** `100`
- **Eligible URLs read:** `85 / 85` (`100%`, threshold `>= 80%`)
- **Annotated field accuracy:** `425 / 425` (`100%`, threshold `>= 90%`)
- **Provenance completeness:** `100 / 100` (`100%`, threshold `100%`)
- **Fabricated JDs on blocked/missing URLs:** `0` (`0` allowed)
- **Outcome breakdown (reported separately):**
  - `active` observations: `75` (`65` unique active postings + `10` duplicate-merged)
  - `expired`: `10`
  - `blocked`: `12` (`5` `source_rights_blocked`, `2` `captcha_challenge`, `1` `paywall`, `1` `robots_disallowed`, `1` `http_403`, `2` `ssrf_blocked`)
  - `missing`: `3` (`404`)
  - `error`: `0`

## Local Verification Results

All post-edit checks passed (`EXIT 0`) — see [logs/verification-summary.txt](logs/verification-summary.txt) and [agy-review.md](agy-review.md) for exact command outputs and first-failure notes.

## Limitations and Owner Decisions

- Synthetic-only scope (`paidProviderCalls: 0`, zero live external calls); live provider/source rights and cost budgets (`O-03`, `O-05`) remain `PENDING` downstream.
- `P01` and `P02` decisions remain `PENDING` until Phase 9 owner acceptance.
