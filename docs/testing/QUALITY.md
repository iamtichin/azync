# Testing Strategy, Fixture Matrix & Definition of Done

Source authority: Space [Page 08 Step 14](../sources/ai-career-agent-research-development/pages/08-technical-research.md), [Page 40 Consolidated Engineering Baseline](../sources/ai-career-agent-research-development/pages/40-azync-consolidated-engineering-baseline.md), and [Page 42 Master PoC & Acceptance Register](../sources/ai-career-agent-research-development/pages/42-azync-master-poc-and-acceptance-register.md), reconciled with the locked Sprint 00 toolchain in [BASELINE.md](../architecture/BASELINE.md) and [S00-21 Report](../../poc-results/S00-21/report.md).

---

## 1. Testing Strategy & Locked Runners

| Layer | Locked Tooling / Pattern | Rules & Boundaries |
|---|---|---|
| TypeScript unit & API | `vitest@5.1.2` (single TS runner; Jest fallback not needed after `S00-01` pass), `@nestjs/testing`, Supertest | Validate real business logic and persisted state, not HTTP status codes alone. Typecheck (`pnpm check:ts`) and build (`pnpm build:ts`) separately. |
| PostgreSQL integration | Real `postgres:18.7` via `@testcontainers/postgresql@12.2.2` + `drizzle-kit@0.31.11` | Run actual Drizzle, Better Auth, and `pg-boss@12.40.1` migrations with non-owner/non-`BYPASSRLS` runtime roles (`api_runtime`, `worker_runtime`) and `FORCE ROW LEVEL SECURITY`. Never substitute SQLite. |
| Multi-process / infra | Docker Compose V2 (`infra/scripts/compose-ctl.mjs`) | Isolate Compose project names, ports, and DBs per worktree/suite; verify graceful shutdown, network egress isolation, and backup/restore recovery. |
| Flutter mobile | `Flutter 3.47.7` / `Dart ^3.13.5`, `flutter_test`, `integration_test`, hand-written fakes | Maintain dual-OS `0%`-tolerance golden PNG baselines (`*_windows.png`, `*_linux.png`) reviewed by humans; never auto-update goldens to hide regressions. |
| Android native device | **MuMu Player 12** (`6.8.24.0`, `Android 15 / API 35`, `127.0.0.1:16384` / `127.0.0.1:5555`; fallback BlueStacks 5 `Pie64` or MEmu `127.0.0.1:21503` `API 28`) via `tools/bluestacks-dev.mjs` | Verifies `integration_test` APK install, cold launch, `am force-stop` + relaunch, `logcat -b crash`. Non-mocked `API 33+` `POST_NOTIFICATIONS` OS runtime dialog carried forward to pre-`REL-01` (mocked `_DeniedPermissionBridge` in `app_test.dart`). |
| Contracts | `@azync/contracts` (`zod@4.6.7`), Dart DTOs (`freezed@4.0.3`), `tests/fixtures/mobile/contracts_fixtures.json` | Assert zero drift between TS schemas, mobile fixtures, and Dart enums (`s00-16-observability-acceptance.spec.ts`); separate versions for REST, forms, tasks, FCM, queue, and CV content. |
| AI orchestrator & evals | Real `@azync/ai-runtime` orchestrator + policies, scripted fake gateway (`tests/fixtures/provider/`), `pnpm eval:agent`, optional local `llama-server` (`127.0.0.1:8080`, `Qwen3-4B-Q4_K_M`) for local E2E/demo | Default CI uses `AZYNC_AI_PROVIDER=synthetic` scripted models/tools only (`paidProviderCalls: 0`, no `.gguf` download in CI). Local Sprint 03 / Jan-18 demo E2E verifies real loopback `llama-server` + PII-stripped prompt guards. Held-out semantic eval corpus reviewed independently; model judging cannot waive deterministic policy violations. |
| PDF & typography | Isolated `pdf-renderer-sandbox` (`playwright-core@1.65.2`) + Poppler (`pdfinfo`, `pdftotext`, `pdffonts`, `pdftoppm`) | Verify selectable UTF-8 Vietnamese text, 100% embedded fonts (`emb=yes`, `uni=yes`), reading order, zero `\uFFFD` glyphs, clipping, and same-revision preview/export checksum. No universal ATS claim. |
| Performance | `grafana/k6:0.55.0` (`tests/performance/k6-scenarios.js`) | Measure smoke/baseline/burst/mixed/soak/recovery with separate load generator where possible; record dropped iterations, p50/p95/p99/error, queue lag, DB/WAL/IO, browser RSS, and headroom. |

---

## 2. Synthetic Fixture Matrix & Measurement Rules

All 8 corpora from Space Page 42 Section 4 are versioned under `tests/fixtures/` with deterministic seeds (`tests/support/clock.ts`, `tests/support/seed.ts`):

| Corpus | Required Baseline & Negative Cases |
|---|---|
| **1. Synthetic accounts** | Two isolated accounts (`acct_alpha`, `acct_beta`), operator role, revoked/expired sessions, deleted account; zero real CVs or PII. |
| **2. Profiles & JDs** | Vietnamese Intern/Fresher profiles; adequate, missing, and conflicting evidence; long text; unknown requirements. |
| **3. Permitted sources** | Labeled eligible URLs (`tests/fixtures/jobs/jobs-fixtures.v1.json`); ATS/JSON-LD/HTTP/JS; duplicate/stale/expired; `401`/`403`/`CAPTCHA`/SSRF blocked; frozen rights & reference labels. |
| **4. Dynamic form & model** | Scripted gateway (`gateway-scenarios.v1.json`); valid/unsupported/stale forms; skip/edit; indirect injection; unknown usage; timeout/retry. |
| **5. Durable workflow** | Controlled clock (`clock.ts`), duplicate occurrences, lease expiry, crash before/after commit, concurrent quota, pause/revoke fence, restart/restore. |
| **6. PDF** | Both templates (`classic_placeholder_v1`, `modern_placeholder_v1`), VI Unicode diacritics, long multipage sections, missing optional sections, hostile HTML/CSS escaping, actual preview/export checksums. |
| **7. Mobile** | Light/Dark/System themes, VI localization, sample widths `320`/`360`/`393`/`430` dp, OS text scale, keyboard/back, permissions, actual Android lifecycle. |
| **8. Infra & security** | Real PG roles (`migrator`, `api_runtime`, `worker_runtime`), isolated Docker networks, denied egress, secret canaries (`canary-fixtures.v1.json`), encrypted backup/restore, sanitized artifacts. |

### Measurement & Discipline Rules
1. **Freeze before measuring:** Lock fixture version/seed, rubric, target workload, and explicit pass thresholds before running measured PoCs; record test double vs live provider distinction.
2. **No arbitrary sleeps:** Use controlled clock injection, synchronization barriers, and bounded polling.
3. **Retain first failures:** Keep first failure logs and counterexample seeds; never weaken assertions, skip failures, or silently update goldens/fixtures to turn a check green.
4. **Mocks != live proof:** A test passing with scripted mocks never certifies live LLM compatibility, real device behavior, or production SLA/capacity.
5. **No default live calls in CI:** Default PR/CI runs must make `0` paid/live provider calls and never touch production credentials or third-party sites without authorization.

---

## 3. Proposed Coverage & Performance Targets

- **Coverage candidates (Page 42 / Page 08 Step 14):** `80%` business line coverage and `90%` selected critical policy branch coverage, with all mandatory safety/authorization invariants mapped. Coverage alone is not a quality guarantee.
- **S00-21 locked regression thresholds (`O-13`, synthetic/dev/staging scope):**
  - `mixed` k6 API `p95 < 250 ms` (observed `55.3 ms` in `S00-18`).
  - Telemetry instrumentation overhead `< 5%` (`P07`).
  - Warm PDF render `<= 5000 ms` (`<= 8000 ms` multipage), cold isolated session `<= 10000 ms` (`<= 12000 ms` multipage), Poppler `<= 2000 ms`, renderer RSS `<= 512 MB` (`B-17` Option B).
  - Notification latency target (`P06`): `p95 < 5 s` result-to-record and `< 5 s` record-to-provider-acceptance under normal synthetic conditions (never equates to device delivery).
  - Backup/restore drill (`P09.9`): `RPO <= 24 h` (`86400 s`), `RTO < 4 h` (`14400 s`) on synthetic dataset.
  - Zero sensitive leaks, zero cross-account reads, zero duplicate logical commits, zero stale-approval writes, zero unknown-as-zero usage, zero forbidden egress, and zero fabricated facts.

---

## 4. Definition of Done (DoD) & Root Verification Commands

### Feature DoD (Page 08 Step 14)
1. Task scoped to canonical `LP`/`LF`/`LS`/`LV` IDs with plan, expected behaviors, and negative cases stated before coding.
2. Actual implementation reusing existing `@azync/*` packages and Flutter design tokens (no duplicated logic or hardcoded tokens/strings).
3. Clean `pnpm check` (`lint` + `check:ts` + `mobile:check-version` + `mobile:analyze`), `pnpm build:ts`, and affected `unit`/`widget`/`integration`/`contract`/`security` tests.
4. Meaningful assertions on persisted DB/state and negative boundaries; human-reviewed baseline/golden diffs.
5. Redacted evidence report (`poc-results/<task-id>/report.md` + `agy-review.md`), docs/ADR updates if contracts changed, explicit limitations (`shortcut:` tags if any), and independent review + owner acceptance.

### PoC DoD (Pages 08 & 42)
- Hypothesis, prerequisites, frozen fixture version/seed, explicit pass/fail thresholds, actual commands and outcomes per criterion, metrics/denominators/costs, limitations, fallback recommendation, and separate human decision (`PENDING`/`ACCEPTED`/`REJECTED`/`CONDITIONAL`/`DEFERRED`). A `COMPLETE` execution with `FAIL` results is valid research, **not** acceptance.

### Canonical Root Verification Commands (`package.json`)
- Static & build: `pnpm check`, `pnpm check:ts`, `pnpm build:ts`, `pnpm lint`, `pnpm mobile:check-version`, `pnpm mobile:analyze`
- Test suites: `pnpm test:unit`, `pnpm test:integration`, `pnpm test:security`, `pnpm test:smoke`, `pnpm mobile:test`, `pnpm eval:agent`
- Validators: `python tools/validate_handoff.py`, `pnpm poc:validate`, `python docs/sources/ai-career-agent-research-development/verify_archive.py`
- Android emulator device harness (MuMu Player 12 primary via `--device 127.0.0.1:16384` or warm `127.0.0.1:5555` / BlueStacks / MEmu fallback): `pnpm mobile:bs:ensure`, `pnpm mobile:bs:test`, `pnpm mobile:bs:smoke`
