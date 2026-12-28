# Local-First AI Layer & January 18 Assignment Roadmap — Architecture Design Spec

- **Date:** `2026-12-28` (`Asia/Saigon`)
- **Status:** Owner-approved architectural direction (`"okay dựa vào sát những thứ đã research và rà sâu lại để đưa chúng vào lớp AI của Azync, sau đó tiến hành đồng bộ lại tài liệu triển khai trước đồng thời setup lại srpint nhé"`)
- **Scope:** Development, university assignment demo (`2027-01-18`), GitHub Linux CI (`paidProviderCalls: 0`), and Sprint `02–07` delivery sequencing. **Zero production approval** (`REL-01` gates `O-03`, `O-04`, `O-07`–`O-10`, `O-12` procurement remain `PENDING`).
- **Related Canonical Docs:** [BASELINE.md](../../architecture/BASELINE.md) · [OPEN_DECISIONS.md](../../decisions/OPEN_DECISIONS.md) · [DOMAIN_API.md](../../contracts/DOMAIN_API.md) · [SECURITY.md](../../security/SECURITY.md) · [INFRA.md](../../operations/INFRA.md) · [PRODUCT_SEQUENCE.md](../../sprints/PRODUCT_SEQUENCE.md).

---

## 1. Context, January 18 Assignment Milestone & Measured Host Budget

### 1.1 January 18 (`18/01`) Assignment Milestone
The owner has a hard university assignment milestone on **`2027-01-18`** (21 days from `2026-12-28`) requiring a live, working mobile + backend vertical slice on **MuMu Player 12** (`Android 15 / API 35`, `127.0.0.1:16384`) backed by real NestJS API + PostgreSQL `18.7`:
1. **Sign-Up / Verification / Sign-In (`LS-E01`–`LS-E03`):** Already built in Sprint 01 (`PR #60` `e3a9853`), upgraded in Sprint 02 to talk directly to the live host NestJS API (`http://127.0.0.1:3000` over `adb reverse tcp:3000 tcp:3000`) alongside the existing in-test synthetic harness.
2. **Editable User Career Profile (`LS-P01`–`LS-P05`):** Real PostgreSQL persistence (`FORCE RLS`), optimistic concurrency (`expectedVersion` -> `VERSION_CONFLICT`), completeness checklist, and explicit edits across Career Goal, Skills, Projects, Experiences, Education, and Links (`LV-16` staleness seam).
3. **Populated Homepage (`LS-H01`) & Job Cards (`LS-J01`–`LS-J02`):** Proving the AI + Job Discovery pipeline genuinely fetches job postings, sanitizes untrusted JD text, evaluates evidence-backed fit (`High / Medium / Low / unknown` + 2-sentence Vietnamese `summaryVi`), and renders the core job cards (`title`, `company`, `location`, `level`/`skills`, `matchTier`, `summaryVi`) on the Homepage and Jobs feed.

### 1.2 Why Local-First AI + OpenAI-Compatible Multi-Provider Gateway
- Consumer **Meta Muse 1B referral tokens** apply only to Meta's first-party consumer experience (`Muse Secure VM` also has no inbound SSH and no exportable API billing bridge); `api.meta.ai/v1` requires separate `dev.meta.ai` pay-as-you-go card billing (`~$0.16` per `500` `muse-ember-1.1` requests, plus `$2.50 / 1,000` `web_search` queries).
- To guarantee **`$0` recurring cost**, **zero regional/card-billing block**, **zero third-party data egress**, and **100% deterministic classroom demos**, Azync adopts a **Local-First GPU Runtime (`llama-server` + `Qwen3-4B-GGUF` `Q4_K_M`)** behind `@azync/ai-runtime`'s existing `OpenAICompatibleAdapter` (`packages/ai-runtime/src/adapters/openai.ts`), while preserving instant `.env` switching to `Nghimmo`, `Meta Muse` (`https://api.meta.ai/v1`), or `synthetic` CI fakes without changing a single line of domain code.

### 1.3 Directly Measured Host Hardware Constraints (`2026-12-28`)
| Resource | Measured Host Specification | Hard Architectural Constraint |
|---|---|---|
| **CPU** | `AMD Ryzen 5 4600H` (`6C / 12T`, `3.0 GHz`) | Keep HTML/JSON pre-filtering deterministic in Node `24.18.0`; avoid CPU-offloaded `7B/8B` LLM layers (`4–6 tok/s` bottleneck). |
| **GPU** | `NVIDIA GeForce GTX 1650` (`4096 MiB` VRAM, Driver `592.82`, `CUDA 13.1`, `~3.88 GiB` free alongside MuMu) | Model weights + `8192`-token KV cache **must stay `<= 3.4 GiB` VRAM** (`<= 4B` `Q4_K_M` + `q8_0` KV cache, `-np 1` single slot) for `100%` GPU offload (`~28–40 tok/s`). |
| **System RAM** | `15.36 GiB` total; **`2.73 GiB` free** while Windows 11 + Docker Desktop (`WSL 2`) + MuMu Player 12 + VS Code + Chrome run | Never run Ollama background daemons + `8B` RAM-spilling models + permanent headless Chromium simultaneously. Keep `discovery-sandbox` Chromium on-demand only. |
| **Storage** | `C:` **`14.08 GiB` free** vs `D:` **`55.98 GiB` free** | **All `llama.cpp` binaries and `.gguf` weights MUST live on `D:\local-ai\`** (never `C:\Users\...\.ollama` or `%LOCALAPPDATA%`). |

---

## 2. Local-First Multi-Provider AI Gateway (`@azync/ai-runtime`)

### 2.1 Selected Local Engine & Model (`D:\local-ai\`)
- **Inference Server:** Official `llama.cpp` Windows CUDA release (`llama-server.exe` in `D:\local-ai\bin\`, `0` npm dependencies, OpenAI-compatible `POST http://127.0.0.1:8080/v1/chat/completions` and `GET /health`).
- **Primary Model (`4GB` VRAM sweet spot):** **`Qwen/Qwen3-4B-GGUF` (`Qwen3-4B-Q4_K_M.gguf`, `~2.50 GB`)** stored at `D:\local-ai\models\Qwen3-4B-Q4_K_M.gguf` (fallback lightweight candidate: `Qwen2.5-3B-Instruct-Q4_K_M.gguf`, `~1.93 GB`).
  - Native multilingual **Vietnamese + English** fluency, native `--jinja` tool-calling template, and server-enforced **GBNF grammar** for `response_format: { type: "json_schema", json_schema: { strict: true, ... } }`.
- **Recommended `llama-server` Launch Flags (`GTX 1650 4GB`):**
  ```powershell
  D:\local-ai\bin\llama-server.exe `
    -m D:\local-ai\models\Qwen3-4B-Q4_K_M.gguf `
    --alias local-qwen3-4b `
    --host 127.0.0.1 --port 8080 `
    -ngl 99 -c 8192 -np 1 `
    --cache-type-k q8_0 --cache-type-v q8_0 `
    --jinja
  ```
  - **VRAM Footprint:** `~2.50 GB` weights + `~0.45 GB` (`8192` ctx `q8_0` KV + compute buffer) = **`~2.95 GB / 4.00 GB` VRAM**, leaving `~1 GB` VRAM headroom for Windows DWM + MuMu Player 12 (`118 MiB`) with **`0` System RAM spill**.

### 2.2 Exact Code Seams & Planned Upgrades in `packages/ai-runtime/`
Deep audit of `packages/ai-runtime/src/` identified four exact seams to wire in **Sprint 03 (`S03-01`)** with `0` new external npm packages:

1. **`packages/ai-runtime/src/adapters/openai.ts` (`OpenAICompatibleAdapter`):**
   - *Already compatible:* Optional `Authorization: Bearer` header (omitted cleanly when `authToken` is undefined on local `127.0.0.1:8080`), `stream_options: { include_usage: true }`, `response_format: { type: 'json_schema', json_schema: { name, strict: true, schema } }`, and `tools` **without** forcing non-`"auto"` `tool_choice` (matching both `llama-server` and Meta Muse `api.meta.ai` `"tool_choice": "auto"` constraints!).
   - *Required Sprint 03 adjustments:*
     - Raise preset `defaultTimeoutMs` from `5_000` ms (`line 117`, tuned for in-memory synthetic tests) to **`45_000` ms** (`60_000` ms max) for `local_llama_cpp` so `500`-token structured JSON generations (`~10–15s` on `GTX 1650`) never abort prematurely.
     - Add optional `chatTemplateKwargs?: { enable_thinking?: boolean }` (`chat_template_kwargs: { enable_thinking: false }`) on non-reasoning extraction/matching/form requests so `Qwen3-4B` emits JSON immediately without spending `1,000+` `<think>` tokens or colliding with strict JSON grammar.
     - Support optional `max_completion_tokens` / `reasoning_effort: 'low'` mapping when the active preset is `meta_muse` (`muse-ember-1.1` / `muse-spark-1.3`), keeping small explicit caps (`1024`–`2048`) to avoid Meta's TPM output-reservation bursts.

2. **`packages/ai-runtime/src/capabilities.ts` & `concurrency.ts`:**
   - Register `local-qwen3-4b` (`provider: 'local-llama-cpp'`, `protocol: 'openai_compatible'`, `contextWindowTokens: 8_192`, `maxOutputTokens: 1_024`, `supportsStructuredJson: true`, `supportsToolCalls: true`, `supportsStreaming: true`) plus env-mapped `nghimmo-dev`, `muse-ember-1.1`, and `muse-spark-1.3` alongside existing synthetic aliases (`candidate-sonnet-synth`, `fallback-gpt-synth`).
   - Instantiate **`new GatewayConcurrencyLimiter(1, 16)`** (`concurrency.ts`) whenever `AZYNC_AI_PROVIDER=local_llama_cpp`, matching `llama-server -np 1` so concurrent API/worker calls queue cleanly in Node.js without VRAM contention.

3. **`packages/ai-runtime/src/privacy.ts` (`assertOutboundGatewayPrivacy` & PII Stripping):**
   - *Current state:* `LIVE_PROVIDER_RIGHTS_APPROVED = false` (`line 7`) blocks any call with `syntheticModeOnly: false`, and `REAL_CV_OR_PII_PATTERNS` (`line 36`) rejects **any email address not ending in `@example.invalid`**.
   - *Architectural design (`Ponytail` safety + `srbhr/Resume-Matcher` PII-stripping pattern):*
     1. **Mandatory PII-Stripped Prompt Projections:** Domain prompt builders (`Matching`, `Chat`, `Adaptive CV`, `Kit`) **never** serialize `account.email`, `displayName`, phone numbers, street addresses, or personal social URLs into LLM messages. Prompts receive only anonymized capability facts (`targetRole`, `careerLevel`, `preferredLocations`, and `skills[]`/`projects[]`/`experiences[]` keyed by opaque `evidenceId`). User name/contact header is injected **deterministically in TypeScript** (`@azync/cv-renderer`) after LLM generation! This protects privacy AND prevents student test accounts (e.g., `demo@student.edu.vn`) from tripping `REAL_CV_OR_PII_PATTERNS`.
     2. **Explicit Loopback vs Dev-Cloud vs Production Gate:** Keep `LIVE_PROVIDER_RIGHTS_APPROVED = false` for production (`NODE_ENV === 'production'`, gated at `O-04` / `REL-01`), while allowing `providerScope: 'local_loopback'` (`127.0.0.1` / `localhost` / `host.docker.internal` — zero external network egress) and explicit owner-opted `dev_cloud_authorized` (`NODE_ENV !== 'production'` + explicit `.env` flag) with mandatory usage-ledger recording (`reported` / `estimated` / `unknown`, never `0`).

4. **`.env` Multi-Provider Configuration Matrix (CI Default = `synthetic`):**
   | `AZYNC_AI_PROVIDER` | Base URL | Default Models (`Extraction` / `Reasoning`) | Auth & Cost | When Used |
   |---|---|---|---|---|
   | `synthetic` *(CI default)* | In-repo scripted fake HTTP gateway | `candidate-sonnet-synth` / `fallback-gpt-synth` | None (`paidProviderCalls: 0`) | Automated unit/integration/GitHub Actions CI |
   | `local_llama_cpp` *(Local default)* | `http://127.0.0.1:8080/v1` (or `http://host.docker.internal:8080/v1` in Docker) | `local-qwen3-4b` (`enable_thinking: false` for JSON; `true` optional for deep chat) | None (`$0`, `0` external egress) | Daily local dev, MuMu E2E, **Jan 18 assignment demo** |
   | `nghimmo` *(Dev fallback)* | Owner `.env` `AZYNC_AI_BASE_URL` | `AZYNC_AI_MODEL_EXTRACTION` | Bearer key (synthetic/dev data only per `O-04`) | Optional dev comparison when local GPU is off |
   | `meta_muse` *(Optional cloud)* | `https://api.meta.ai/v1` | `muse-ember-1.1` / `muse-spark-1.3` | Bearer `MODEL_API_KEY` (`dev.meta.ai` pay-as-you-go only) | Optional cloud benchmark if `dev.meta.ai` billing is enabled |

---

## 3. Mapping All 6 AI Module Features & Open-Source Repo Patterns

Lessons audited from open-source local-LLM career repositories (`srbhr/Resume-Matcher`, `YvetteZheng0812/ats-job-scraper`, `silentco2/LinKit-All`, `anandanair/shortlisted`, `SherLock707/TailorCV`) are integrated directly into Azync's existing `@azync/*` packages:

| Open-Source Reference | Proven Pattern Adopted | Azync Target Package / Guardrail |
|---|---|---|
| `YvetteZheng0812/ats-job-scraper` & `silentco2/LinKit-All` | Fetch clean **Public ATS JSON APIs** (`Greenhouse`, `Lever`, public JSON/RSS feeds) & JSON-LD/semantic HTML over HTTP first instead of driving a heavy LLM browser agent across every page; pre-filter by keywords before invoking local `4B` LLM. | `@azync/job-discovery` (`SourceFetchModeSchema` extended with `'public_ats_json'`) + `GuardedDiscoveryFetcher` SSRF pinning (`@azync/browser-sandbox`). |
| `srbhr/Resume-Matcher` | Strip PII before prompting; combine **deterministic keyword overlap** with **structured JSON schema** LLM extraction (`temperature: 0.1`) so small `3B–4B` local models never invent numeric `%` scores. | `MatchingService` + `packages/ai-runtime/src/orchestrator/evidence.ts` (`assessPairedEvidence`). |
| `anandanair/shortlisted` & `SherLock707/TailorCV` | Break CV/Kit generation into **small single-purpose micro-prompts** (`1` section or `1` deliverable at a time, `<= 600` output tokens) and render PDF via deterministic HTML/CSS templates rather than asking the LLM for layout/HTML. | `@azync/ai-runtime` (`forms.ts`, `runner.ts`) + `@azync/cv-renderer` (`kit.ts`, `pdf-renderer-sandbox`). |

### Feature 1 — Two-Tier Job Discovery (`@azync/job-discovery` — Sprint 03)
- **Why NOT Vision/LLM Browser-Use Clicking:** Running an LLM browser-clicking agent (`browser-use`) requires `15k–30k` context tokens per page + continuous Chromium RAM, crashing a `4GB` VRAM / `2.73 GiB` free-RAM host and risking anti-bot traps.
- **Azync Two-Tier Pipeline:**
  1. **Tier 1A — Local/Dev Curated Vietnamese IT Intern/Fresher Feed (`vn_it_demo_json`):** A rich, realistic `20`-posting Vietnamese & English IT Intern/Fresher feed (Backend Node/NestJS, Flutter Mobile, Frontend React/TS, QA, Data/AI Intern across HCMC/Hanoi/Da Nang, including edge cases like missing salary, expired posting, and prompt-injection canary) served deterministically in local/dev mode so the **Jan 18 classroom demo works 100% offline or under restricted university Wi-Fi**.
  2. **Tier 1B — Public Unauthenticated ATS JSON & Permitted JSON-LD/HTML (`public_ats_json`, `json_ld`, `semantic_html`):** Extend `SourceFetchModeSchema` (`packages/job-discovery/src/types.ts`) with `'public_ats_json'` for official public read-only ATS endpoints (e.g., Greenhouse `boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true`, Lever `api.lever.co/v0/postings/{company}?mode=json`) fetched through `GuardedDiscoveryFetcher` (`@azync/browser-sandbox` IP-pinning + redirect/size caps).
  3. **Tier 2 — On-Demand Headless `discovery-sandbox` (`sandbox_browser`):** Existing isolated Docker Chromium (`compose.sandbox.yml`) invoked **only** for allowlisted JS-rendered pages, spun down immediately after extraction (`0` idle RAM).
  4. **Zero-Bypass & Pre-GPU Filtering:**
     - `detectBlockedResponse` (`extractor.ts`) catches `401`/`403`/`429`/CAPTCHA/login walls immediately and records `status: 'blocked'` (`0` bypass, `0` fabricated JD — `LV-04`).
     - `sanitizer.ts` strips HTML/scripts and quarantines indirect prompt-injection directives (`LV-19`).
     - `computeContentHash` deduplicates identical postings across runs (`LV-05`).
     - **Deterministic Pre-Filter:** Rank active postings by Profile `targetRole`/`skills`/`location` token overlap in TypeScript, skip postings already matched against `(accountId, postingId, contentHash, profileVersion)`, and send **at most `5–8` top unanalyzed postings per manual scan** to `Qwen3-4B` (`~15–35s` total scan time on `GTX 1650`).

### Feature 2 — Hybrid Deterministic + Local-LLM Evidence Matching (`Sprint 03`)
1. **Zero-Evidence Fast Path (`<1ms`, `0` GPU calls):** If the user skipped onboarding/Profile and has no active `CareerGoal` or `0` recorded skills/projects/experiences, return `matchTier: 'unknown'` with an actionable Vietnamese prompt to complete Profile (`LV-06`).
2. **Bounded `Qwen3-4B` Structured Extraction (`enable_thinking: false`, `maxTokens: 512`, `temperature: 0.1`):**
   - Input (`~1,200–1,800` tokens): Compact PII-stripped Profile Evidence JSON (`evidenceId`, `kind`, `label`, `keywords`) + sanitized JD summary (`title`, `company`, `location`, `requirementsText` truncated cleanly via `compactGatewayContext`).
   - Strict JSON Schema Output:
     ```json
     {
       "summaryVi": "2 câu tóm tắt ngắn gọn vị trí và yêu cầu chính bằng tiếng Việt.",
       "matchedEvidence": [{ "skill": "TypeScript", "evidenceId": "sk_01", "reasonVi": "..." }],
       "missingSkills": ["Docker"],
       "unknownRequirements": ["Kinh nghiệm hệ thống thanh toán"]
     }
     ```
3. **Deterministic Server Scoring & Hallucination Stripping:**
   - TypeScript verifies every returned `evidenceId` exists in the account's current Profile snapshot (`assessPairedEvidence`); any unverified `evidenceId` is discarded.
   - `matchTier` (`High | Medium | Low | unknown`, **never** a fake `%` per `O-05`) is computed deterministically from verified `matchedEvidence` ratio against required JD skills.
   - Editing Profile (`PATCH /profile` or skill/project/experience CRUD) increments `profile_version` and marks existing `match_analyses` rows `is_stale = true` in O(1) SQL without triggering background AI calls (`LV-16`).

### Feature 3 — Populated Homepage (`LS-H01`, `GET /home`) & DB-First Jobs (`LS-J01`–`LS-J02`) (`Sprint 02–03`)
- **`GET /jobs` & `GET /jobs/:id` (`Sprint 02` foundation, enriched in `Sprint 03`):** Queries canonical PostgreSQL `job_postings` + optional left-joined private `match_analyses` only. Pull-to-refresh on `LS-H01` or `LS-J01` **never** triggers external scraping or LLM calls (`LV-02`, `O-05`).
- **`GET /home` (`Sprint 03`, `LS-H01`):** Single lightweight DB-only endpoint returning:
  1. Greeting + active `CareerGoal` & Profile completeness summary (`0–100%` deterministic checklist from `LS-P01`).
  2. Latest discovery run status card (`lastRunAt`, `newJobsCount`, `status`, remaining daily manual scans, and `"Quét việc làm ngay"` CTA -> `POST /discovery/runs`).
  3. Top matched / recent job cards (`title`, `company`, `location`, `workMode`, `matchTier` badge + `isStale` indicator, and AI-generated `summaryVi`), tapping straight into `LS-J02` Job Detail (full sanitized JD, verified matched evidence chips, missing/unknown requirements, and source URL).
- **Manual Discovery Trigger (`POST /discovery/runs` in `Sprint 03`):** Enqueues (or executes via bounded worker/in-process dev runner with `15s` foreground REST recovery polling) the Two-Tier Discovery + Top-N `Qwen3-4B` Evidence Matching pipeline so a student registering on MuMu Player 12 can fill their Profile, tap **"Quét việc làm ngay"**, and watch `LS-H01` Homepage populate with real AI-analyzed jobs within `~15–35 seconds`.

### Feature 4 — Task-Oriented Career Agent Chat (`LS-A01`–`LS-A02` — Sprint 04, Post-Jan-18)
- `Qwen3-4B` handles tool calling reliably when the toolset is small and non-overlapping: restrict each turn to the active workflow's **`2–3` allowlisted tools** (`DEFAULT_WORKFLOW_TOOL_MANIFESTS` in `@azync/contracts`, permanently excluding `FORBIDDEN_AGENT_TOOLS`), cap `maxSteps: 3` in `OrchestratorRunner`, and compact history to `8192` tokens via `compactGatewayContext`.

### Feature 5 — Adaptive Dynamic Forms (`LS-W02` — Sprint 05, Post-Jan-18)
- TypeScript pre-computes `missingFactKeys` by diffing Profile evidence against target JD/template requirements, then asks `Qwen3-4B` (`enable_thinking: false` + `AdaptiveFormSchemaContract` JSON Schema) to generate **at most `3` Vietnamese questions per round** using `FORM_FIELD_TYPES` (`text`, `textarea`, `select`, `multiselect`, `boolean`, `number`, `date`, `date_range`). If output fails validation after 1 retry, `presentAdaptiveFormCheckpoint` (`forms.ts`) activates `unsupported_fallback` cleanly while preserving prior answers (`LV-11`).

### Feature 6 — Sequential Micro-Prompt CV & 5-Deliverable Application Kit (`LS-W01`–`W05` — Sprints 05–06, Post-Jan-18)
- Instead of a monolithic 4,000-token prompt, execute sequential micro-prompts (`<= 512` output tokens each, `enable_thinking: false`):
  1. Tailored CV summary & project/experience bullets citing `evidenceId`s (contact header injected from DB in code).
  2. Concise Vietnamese Cover Letter (`<= 250` words).
  3. Recruiter Outreach Email subject + body.
  4. Submission Checklist + Skill Gap notes.
- Validated by `assembleDocumentKit` (`packages/cv-renderer/src/kit.ts`, verifying `0` auto-apply fields and `humanActionRequired: true`) and rendered to A4 PDF by `pdf-renderer-sandbox` Chromium (`~0.7–1.1s` warm render, `100%` embedded Vietnamese fonts).

---

## 4. MuMu Player 12 <-> Local Host Backend Networking (`adb reverse`)

To connect the Flutter app running inside **MuMu Player 12 (`127.0.0.1:16384`, Android 15 / API 35)** to the host NestJS API (`127.0.0.1:3000`) -> PostgreSQL `18.7` (`127.0.0.1:5432`) + `llama-server` (`127.0.0.1:8080`) **without weakening Windows Firewall or binding `0.0.0.0`**:
1. Bind NestJS API and `llama-server` strictly to `127.0.0.1` on the Windows host.
2. Run ADB reverse port forwarding on the active MuMu loopback transport:
   ```powershell
   adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3000
   ```
3. Launch or test Flutter with `--dart-define=AZYNC_API_BASE_URL=http://127.0.0.1:3000` (keeping Android `network_security_config.xml` cleartext allowance strictly scoped to `127.0.0.1` / `localhost` in debug/dev builds only, never arbitrary domains in release).

---

## 5. Re-Sequenced Sprint Roadmap (`28/12/2026` -> `18/01/2027` Milestone & Beyond)

Re-sequencing pulls **Local AI Gateway + Job Discovery + Evidence Matching + Populated Homepage (`LS-H01`)** into **Sprint 03** right after **Sprint 02 (`Career Profile + Live API Wiring + Jobs DB Read`)**, hitting all 3 assignment deliverables by **`2027-01-14`** with **3 full days of E2E/demo buffer (`15/01–17/01`)** ahead of **`18/01`**:

```mermaid
flowchart LR
  S01["Sprint 01 (DONE 28/12)\nAuth + Onboarding + Shell"] --> S02["Sprint 02 (28/12 - 05/01)\nLive API Wiring + Career Profile\n+ Jobs DB Read (LS-P01..05, J01/02)"]
  S02 --> S03["Sprint 03 (06/01 - 14/01)\nLocal Qwen3-4B + ATS/VN Discovery\n+ Matching + Homepage (LS-H01)"]
  S03 --> M18["15/01 - 18/01\n3-Day Buffer & Jan 18\nAssignment Demo"]
  M18 --> S04["Sprint 04\nDaily Scheduler, Agent Runs,\nNotifications & Chat (LS-A01..06, N01)"]
  S04 --> S05["Sprint 05\nAdaptive CV Builder, Dynamic Forms\n& PDF Export (LS-W01..03)"]
  S05 --> S06["Sprint 06\n5-Deliverable Application Kit &\nSaved/Applied Tracker (LS-W04..07)"]
  S06 --> S07["Sprint 07\nIntegrated Quality, Observability\n& REL-01 Release Prep"]
```

| Sprint | Target Window | Core Deliverables | Key Screens & `LV` Gates |
|---|---|---|---|
| **Sprint 01** | Completed `28/12` (`PR #60` `e3a9853`) | Better Auth, 6-step progressive onboarding, `Modern Intelligence` + Option C design system, 5-tab shell, Space Pages `12–17` native parity, MuMu Player 12 lock | `LS-E01`–`E04`, `LS-P06`; `LV-01`, `LV-20`, `LV-21` (**DONE**) |
| **Sprint 02** | `28/12 – 05/01` *(9 days)* | Live Mobile <-> Host NestJS API (`adb reverse` + `--dart-define`), Career Profile DB (`FORCE RLS`) + CRUD API + Mobile Profile Editor & Completeness Checklist, DB-first Jobs Read API & basic `LS-J01`/`J02` views | `LS-P01`–`LS-P05`, `LS-J01`–`J02` (DB read); `LV-02`, `LV-16` (staleness seam), `E2E-02`/`03` |
| **Sprint 03** | `06/01 – 14/01` *(9 days)* + `15/01 – 17/01` *(3-day buffer)* | `@azync/ai-runtime` `local-qwen3-4b` (`D:\local-ai\llama-server`) + `.env` Cloud presets + PII-stripped prompts, `@azync/job-discovery` `public_ats_json` + VN IT Demo Feed + keyword pre-filter, Hybrid Evidence Matching (`High/Medium/Low/unknown`), `POST /discovery/runs` manual scan, **`GET /home` & Populated `LS-H01` Homepage** + `LS-J02` match breakdown | **`LS-H01`**, `LS-J01`–`J02` (AI match + `summaryVi`); `LV-03` (manual/dev slice), `LV-04`, `LV-05`, `LV-06`, `LV-16` — **READY FOR `18/01` ASSIGNMENT** |
| **Sprint 04** | Post-`18/01` | Daily IANA scheduler (`1` daily + `3` manual/day, `12h` grace), Agent Management & Run History, Notification Center, Task-Oriented Career Agent Chat (`maxSteps: 3`) | `LS-A01`–`LS-A06`, `LS-N01`; `LV-03` (scheduled), `LV-07`, `LV-17`–`LV-19` |
| **Sprint 05** | Post-Sprint 04 | Adaptive AI CV Builder (`missingFactKeys` -> max `3` dynamic fields), shared manual editor, `5`-slot quota, `pdf-renderer-sandbox` export & `P05.android_viewer_share` on MuMu | `LS-W01`–`LS-W03`; `LV-08`–`LV-12`, `LV-16`, `LV-19` |
| **Sprint 06** | Post-Sprint 05 | 5-deliverable sequential micro-prompt Application Kit (`assembleDocumentKit`) & human-only `Saved`/`Applied` Tracker | `LS-W04`–`LS-W07`; `LV-13`–`LV-15` |
| **Sprint 07** | Pre-Release | Full `E2E-01`–`E2E-10` regression, non-mocked `API 33+` `POST_NOTIFICATIONS` & TalkBack, and `REL-01` owner production gates (`O-03`, `O-04`, `O-07`–`O-10`, `O-12`) | All `LV-01`–`LV-22`, `REL-01` (`P08.15`, `P08.16`, `P09.14`) |
