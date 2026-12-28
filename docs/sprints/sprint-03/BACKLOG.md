# Sprint 03 backlog — Local AI Gateway (`Qwen3-4B`), Public ATS/VN Discovery, Evidence Matching and Populated Homepage (`LS-H01`)

- **Target window:** `2027-01-06` – `2027-01-14`, plus **`2027-01-15` – `2027-01-17` E2E/Demo Buffer** ahead of the **`2027-01-18` Assignment Milestone**.
- **Sprint goal (`LP-03`, `LP-04`, `LP-09`; `LF-05` manual scan, `LF-06`, `LF-14` `LS-H01` overview):** Wire Azync's **Local-First AI Gateway** (`D:\local-ai\bin\llama-server.exe` + `Qwen3-4B-Q4_K_M.gguf` on `127.0.0.1:8080`, `GTX 1650 4GB` VRAM, `-np 1`, `enable_thinking: false` strict JSON, PII-stripped prompt projections, plus `.env` `AZYNC_AI_PROVIDER` switching across `synthetic` CI default / `local_llama_cpp` / `nghimmo` / `meta_muse`), **Two-Tier Job Discovery** (`public_ats_json` Greenhouse/Lever + deterministic `20`-posting Vietnamese IT Intern/Fresher demo feed `vn_it_demo_json` + keyword pre-filter capping GPU batch to `5–8` postings/scan), **Hybrid Deterministic + Local-LLM Evidence Matching** (`High / Medium / Low / unknown` + 2-sentence Vietnamese `summaryVi` + `is_stale` invalidation on Profile edits), manual discovery scan (`POST /discovery/runs`), and **Populated Homepage (`GET /home`, `LS-H01`)** + `LS-J02` Evidence Match breakdown on **MuMu Player 12**.
- **Sprint 02 prerequisite:** `S02-01`–`S02-04` (`DONE` / `ACCEPTED`).
- **Architecture & implementation plans:**
  - Architecture spec: [2026-12-28-local-ai-layer-and-jan18-roadmap-design.md](../../superpowers/specs/2026-12-28-local-ai-layer-and-jan18-roadmap-design.md)
  - Master TDD plan: [2026-12-28-sprint-03-local-ai-discovery-matching-home.md](../../superpowers/plans/2026-12-28-sprint-03-local-ai-discovery-matching-home.md)
- **Strict boundaries:** `0` new external npm or `pubspec.yaml` dependencies, automated GitHub CI stays `AZYNC_AI_PROVIDER=synthetic` (`paidProviderCalls: 0`, zero `.gguf` download in CI), all local AI binaries/weights live on **`D:\local-ai\`** (never `C:` or Git), direct PII (`email`, `displayName`, phone, personal links) is stripped before every LLM prompt, `0` anti-bot/CAPTCHA bypass (`LV-04`), and `0` fake numeric match `%` (`O-05`, `LV-06`).

| ID | Wave | Work package | Prerequisites | Priority | Status |
|---|---|---|---|---|---|
| [S03-01](tasks/S03-01.md) | 03.1 | Local-First AI Gateway (`Qwen3-4B` / `.env` presets), Two-Tier Public ATS + VN IT Discovery, Hybrid Evidence Matching & `GET /home` API | S02-04 | P0 | NOT_STARTED |
| [S03-02](tasks/S03-02.md) | 03.1 | Mobile Homepage (`LS-H01`) overview cards, manual discovery scan progress and `LS-J02` Evidence Match breakdown UI | S02-04 | P0 | NOT_STARTED |
| [S03-03](tasks/S03-03.md) | 03.2 | Mobile-Backend Freezed contract sync and Homepage (`LS-H01`) + Manual Discovery + Match Detail integration | S03-01, S03-02 | P0 | NOT_STARTED |
| [S03-04](tasks/S03-04.md) | 03.3 | Sprint 03 & Jan-18 Assignment Milestone E2E verification (MuMu Player 12 + PostgreSQL `18.7` + Local `Qwen3-4B`) | S03-03 | P0 | NOT_STARTED |

Parallel execution policy:
- **Wave `03.1` (`S03-01` and `S03-02`) has `0` overlapping files** (`packages/{ai-runtime,job-discovery,contracts,database}/` + `apps/api/` + `tests/` vs `apps/mobile/`) and executes in parallel via `/swarm` per [SWARM_PLAYBOOK.md](../../engineering/SWARM_PLAYBOOK.md).
