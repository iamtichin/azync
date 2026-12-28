# Sprint 03 — Local AI Gateway (`Qwen3-4B`), Public ATS/VN Discovery, Evidence Matching & Populated Homepage (`LS-H01`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans (or `/swarm` per `docs/engineering/SWARM_PLAYBOOK.md`) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the complete **January 18 (`2027-01-18`) Assignment Milestone** AI & Homepage vertical slice: wire `@azync/ai-runtime` to local `llama-server` (`Qwen3-4B-Q4_K_M` on `D:\local-ai\` + `GTX 1650 4GB` VRAM, `-np 1`, `enable_thinking: false` strict JSON, PII-stripped prompts, `.env` `AZYNC_AI_PROVIDER` presets), extend `@azync/job-discovery` with `'public_ats_json'` (Greenhouse/Lever) + a deterministic 20-posting Vietnamese IT Intern/Fresher feed (`vn_it_demo_json`) + keyword pre-filtering (`<= 8` postings/scan), implement Hybrid Deterministic + Local-LLM Evidence Matching (`High / Medium / Low / unknown` + Vietnamese `summaryVi` + `is_stale` invalidation), and ship **Populated Homepage (`GET /home`, `LS-H01`)** + `LS-J02` Evidence Match breakdown on **MuMu Player 12**.

**Architecture:** Wave `03.1` splits into two strictly zero-overlap parallel tracks: **Task 1 (`S03-01`)** upgrades `@azync/ai-runtime` and `@azync/job-discovery`, adds `@azync/contracts` (`matching.ts`, `home.ts`) + Drizzle migration `0012_match_analyses.sql` (`28`-table `FORCE RLS`), and builds NestJS `POST /discovery/runs`, `GET /jobs/:id/match`, `POST /jobs/:id/match-refresh`, and `GET /home`; **Task 2 (`S03-02`)** builds pure-Dart `Modern Intelligence` adaptive UI shells for **`LS-H01` Homepage** and **`LS-J02` Match Breakdown**. Wave `03.2` (**Task 3 / `S03-03`**) syncs Freezed DTOs (`P10.4`) and wires `HomeController` + foreground `15s` scan polling (`O-06`). Wave `03.3` (**Task 4 / `S03-04`**) certifies automated CI (`AZYNC_AI_PROVIDER=synthetic`, `paidProviderCalls: 0`), dual-OS `LS-H01` goldens, and the live full-stack rehearsal on Windows (`D:\local-ai\bin\llama-server.exe` + NestJS + PG `18.7` + MuMu Player 12 over `adb reverse`).

**Tech Stack:** Locked `S00-21` stack (`0` new npm or `pubspec.yaml` dependencies) + optional host-installed `llama.cpp` CUDA binary (`D:\local-ai\bin\llama-server.exe` + `D:\local-ai\models\Qwen3-4B-Q4_K_M.gguf` on `127.0.0.1:8080`).

---

## File Structure & Parallel Disjointness Map

### Wave `03.1` Track A — `S03-01` AI Runtime, Discovery, Migration `0012` & `GET /home` API (`0` files in `apps/mobile/`)
- **Modify:** `packages/ai-runtime/src/{types.ts,capabilities.ts,privacy.ts,gateway.ts}`, `packages/ai-runtime/src/adapters/openai.ts` — Add `local-qwen3-4b` + `.env` presets (`synthetic`, `local_llama_cpp`, `nghimmo`, `meta_muse`), `45_000ms` local timeout, `chatTemplateKwargs?: { enable_thinking?: boolean }`, `GatewayConcurrencyLimiter(1, 16)`, `providerScope: 'synthetic' | 'local_loopback' | 'dev_cloud_authorized'`, and `stripDirectPiiForPrompt`.
- **Modify:** `packages/job-discovery/src/{types.ts,registry.ts,extractor.ts,runner.ts,index.ts}` + **Create:** `packages/job-discovery/src/{ats-json.ts,vn-demo-feed.ts,prefilter.ts}` — Add `'public_ats_json'` (Greenhouse/Lever extractors via `GuardedDiscoveryFetcher`), `20`-posting VN IT Intern/Fresher demo feed, and `selectTopPostingsForGpuAnalysis` (`maxBatch: 8`).
- **Create:** `packages/contracts/src/{matching.ts,home.ts}` & **Modify:** `packages/contracts/src/index.ts`.
- **Modify:** `packages/database/src/{schema.ts,rls.ts}` + **Create:** `packages/database/drizzle/0012_match_analyses.sql` (`27 -> 28` `RLS_ENABLED_TABLES` + `AccountDeletionService` purge; `CareerProfileService` sets `match_analyses.is_stale = true` on `profile_version` increment).
- **Create:** `apps/api/src/matching/{matching.service.ts,matching.controller.ts,index.ts}`, `apps/api/src/discovery/{discovery-run.service.ts,discovery.controller.ts,index.ts}`, `apps/api/src/home/{home.service.ts,home.controller.ts,index.ts}` & **Modify:** `apps/api/src/{auth/mount.ts,app.module.ts,main.ts,profile/profile.service.ts,jobs/jobs-read.service.ts}`.
- **Create Tests:** `tests/unit/s03-01-local-ai-and-ats-discovery.spec.ts`, `tests/security/s03-01-pii-strip-and-injection-boundary.spec.ts`, `tests/integration/s03-01-discovery-matching-home-api.spec.ts`.

### Wave `03.1` Track B — `S03-02` Mobile `LS-H01` Homepage & `LS-J02` Match Breakdown UI (`0` files in `packages/`, `apps/api/`, or `mobile_contracts.dart`)
- **Modify:** `apps/mobile/lib/core/l10n/{app_vi.arb,azync_localizations.dart}`.
- **Create:** `apps/mobile/lib/features/home/{models/home_ui_models.dart,screens/home_screen.dart,widgets/discovery_status_card.dart,widgets/home_opportunity_card.dart}`.
- **Modify / Create:** `apps/mobile/lib/features/jobs/{screens/job_detail_screen.dart,widgets/match_evidence_breakdown_card.dart}`.
- **Create Tests:** `apps/mobile/test/s03_02_home_and_match_ui_test.dart`.

### Wave `03.2` — `S03-03` Cross-Stack Contract Sync & Integration
- **Modify:** `apps/mobile/lib/core/contracts/mobile_contracts.{dart,freezed.dart,g.dart}`, `tests/fixtures/mobile/contracts_fixtures.json`.
- **Create:** `apps/mobile/lib/features/home/{home_repository.dart,home_controller.dart}` & **Modify:** `apps/mobile/lib/features/jobs/{jobs_repository.dart,jobs_controller.dart}`, `apps/mobile/lib/features/profile/profile_controller.dart`, `apps/mobile/lib/core/router/app_router.dart`.
- **Create Tests:** `apps/mobile/test/s03_03_home_discovery_match_integration_test.dart`.

### Wave `03.3` — `S03-04` Jan-18 Assignment Milestone Full-Stack E2E
- **Create:** `tests/integration/s03-04-e2e-discovery-matching-home.spec.ts`, `apps/mobile/test/s03_04_lv20_home_match_a11y_test.dart`, `apps/mobile/test/goldens/s03_04_home_match_golden_test.dart`, `apps/mobile/integration_test/jan18_assignment_e2e_test.dart`, `poc-results/S03-04/*`.

---

## Task 1 (`S03-01` — Wave `03.1` Track A): Local-First AI Gateway, Public ATS/VN Discovery, Migration `0012` & `GET /home` API

- [ ] **Step 1: Write failing unit & security tests for `local-qwen3-4b` adapter, PII stripping, and `public_ats_json` + pre-filter (`tests/unit/s03-01-local-ai-and-ats-discovery.spec.ts`, `tests/security/s03-01-pii-strip-and-injection-boundary.spec.ts`)**
  - Verify `OpenAICompatibleAdapter` serializes `chat_template_kwargs: { enable_thinking: false }` when configured, omits `Authorization` when `authToken` is absent (`127.0.0.1:8080`), enforces `45_000ms` timeout, and queues concurrent calls cleanly through `GatewayConcurrencyLimiter(1, 16)`.
  - Verify `buildAnonymizedMatchingPrompt` strips `email` (`student@hcmut.edu.vn`), `fullName`, `phone`, and personal URLs (`0` PII tokens in outbound payload) while preserving `evidenceId`-tagged skills/projects/experiences.
  - Verify Greenhouse & Lever `'public_ats_json'` parsers and `vn_it_demo_json` sanitize HTML/prompt-injection directives (`LV-19`), quarantine blocked `403`/CAPTCHA responses (`LV-04`), deduplicate identical content hashes (`LV-05`), and `selectTopPostingsForGpuAnalysis` caps GPU candidates at `<= 8`.
- [ ] **Step 2: Run Vitest to confirm RED, then implement `@azync/ai-runtime`, `@azync/job-discovery`, and `@azync/contracts` (`matching.ts`, `home.ts`)**
- [ ] **Step 3: Write failing PG `18.7` integration test (`tests/integration/s03-01-discovery-matching-home-api.spec.ts`)**
  - Cover `28`-table `FORCE RLS`, `POST /discovery/runs` (`3`/day manual quota `O-06`), `<1ms` `'unknown'` match tier when Profile has `0` skills/goal (`LV-06`), verified `High/Medium/Low` tier + `summaryVi` (with hallucinated `evidenceId` stripped by `assessPairedEvidence`), `PATCH /profile` marking `match_analyses.is_stale = true` (`LV-16`), and DB-only `GET /home`.
- [ ] **Step 4: Implement Drizzle migration `0012_match_analyses.sql`, `MatchingService`, `DiscoveryRunService`, and `HomeService`, then verify GREEN (`AZYNC_AI_PROVIDER=synthetic`, `paidProviderCalls: 0`)**
- [ ] **Step 5: Write `poc-results/S03-01/{agy-review.md,report.md,pr-summary.md}` (`SELF_REVIEW`) and commit locally**

---

## Task 2 (`S03-02` — Wave `03.1` Track B): Mobile `LS-H01` Homepage & `LS-J02` Evidence Match UI Shells

- [ ] **Step 1: Write failing dual-platform widget tests (`apps/mobile/test/s03_02_home_and_match_ui_test.dart`)**
  - Assert `LS-H01` renders active Career Goal, Profile completeness quick jump, Discovery Status card (`succeeded`, `0` new jobs, `partial`, `failed`, scanning progress — `LV-17`), and AI-matched opportunity cards (`title`, `company`, `location`, non-color-only `matchTier` badge + `isStale` pill, Vietnamese `summaryVi`) with `0` auto-AI calls on mount/refresh (`LV-01`, `LV-02`).
  - Assert `LS-J02` distinguishes verified `matchedEvidence`, `missingSkills`, and `unknownRequirements` (`LV-06`), and meets `>= 4.5:1` contrast & `320dp x 1.6x` layout safety in Light & AMOLED Dark.
- [ ] **Step 2: Implement `app_vi.arb` keys, `LS-H01` widgets/screen, and `LS-J02` match breakdown; verify `pnpm mobile:analyze` & `pnpm mobile:test` GREEN**
- [ ] **Step 3: Write `poc-results/S03-02/{agy-review.md,report.md,pr-summary.md}` (`SELF_REVIEW`) and commit locally**

---

## Task 3 (`S03-03` — Wave `03.2`): Freezed Contract Sync & `LS-H01` + Manual Scan + Match Integration

- [ ] **Step 1: Add `homeOverviewSample`, `triggerDiscoveryRunSample`, and `jobMatchAnalysisSample` to `contracts_fixtures.json` and write failing integration tests (`s03_03_home_discovery_match_integration_test.dart`)**
- [ ] **Step 2: Sync Freezed DTOs, wire `HomeRepository`/`HomeController` (`GET /home`, `POST /discovery/runs` with `60s` GPU timeout / `15s` foreground polling), mount `HomeScreen` on `/home`, and invalidate stale badges on Profile edits**
- [ ] **Step 3: Verify `s00-16-observability-acceptance.spec.ts` (`P10.4`) + `pnpm mobile:analyze` + `pnpm mobile:test` GREEN, write `poc-results/S03-03/*`, and commit locally**

---

## Task 4 (`S03-04` — Wave `03.3`): Jan-18 Assignment Milestone Full-Stack E2E (CI + Live MuMu Player 12 & `GTX 1650` `Qwen3-4B`)

- [ ] **Step 1: Run automated PostgreSQL `18.7` (`28`-table `FORCE RLS`) E2E suite (`s03-04-e2e-discovery-matching-home.spec.ts`) with `AZYNC_AI_PROVIDER=synthetic` (`paidProviderCalls: 0`)**
- [ ] **Step 2: Capture & verify dual-OS (`_windows.png` + `_linux.png`) `0%`-drift goldens for populated `LS-H01` Homepage and `LS-J02` Match Breakdown**
- [ ] **Step 3: Execute live Jan-18 Assignment Rehearsal on Windows host**
  - Start `D:\local-ai\bin\llama-server.exe` (`Qwen3-4B-Q4_K_M.gguf`, `-ngl 99 -c 8192 -np 1 --cache-type-k q8_0 --cache-type-v q8_0 --jinja` on `127.0.0.1:8080`), Docker `postgres:18.7`, NestJS API (`AZYNC_AI_PROVIDER=local_llama_cpp`), and `adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3000`.
  - Run `jan18_assignment_e2e_test.dart` on MuMu Player 12 (`127.0.0.1:16384`): **Sign-Up -> Verify -> Sign-In -> Edit Career Profile -> Tap `"Quét việc làm ngay"` -> Assert `LS-H01` Homepage renders `Qwen3-4B`-analyzed jobs (`title`, `company`, `location`, `matchTier`, `summaryVi`) -> Open `LS-J02` Match Detail**, logging `nvidia-smi` VRAM and scan latency into `poc-results/S03-04/logs/mumu-qwen3-4b-jan18-rehearsal-redacted.txt`.
- [ ] **Step 4: Complete `SELF_REVIEW`, cold-context `INDEPENDENT_REVIEW` (`agent-review.md`), repository validators, and Phase 8 local git checkpoint**

---

## Plan Self-Review (`writing-plans` 5-Point Check)
1. **Spec coverage:** Covers every Sprint 03 requirement in [2026-12-28-local-ai-layer-and-jan18-roadmap-design.md](../specs/2026-12-28-local-ai-layer-and-jan18-roadmap-design.md) and all 3 user-mandated **`2027-01-18` assignment deliverables** (*Sign-Up/Sign-In + Editable User Profile + Populated Homepage with AI-fetched & analyzed Jobs*).
2. **Placeholder scan:** Zero `TBD`/`TODO` items; exact flags, file paths, tables (`0012_match_analyses.sql`, `28` RLS tables), and endpoints are specified.
3. **Type consistency:** Consumes `JobCardSummary.matchSummary` and `career_profiles.profile_version` defined in Sprint 02 (`S02-01`) with zero schema churn.
4. **Parallel disjointness:** Wave `03.1` `S03-01` and `S03-02` share `0` files.
5. **Hardware & CI safety:** Keeps `D:\local-ai\` off `C:`, fits `Qwen3-4B-Q4_K_M` (`~2.95 GB`) inside `GTX 1650` `4GB` VRAM (`-np 1`), strips direct PII before LLM prompting, and preserves `paidProviderCalls: 0` in GitHub Actions CI.
