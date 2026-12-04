# `agy` Self-Review — `S00-10` (`PDF artifact and document feasibility`)

- **Classification:** `SELF_REVIEW` (not an independent review; Phase 6 independent `ponytail-review` follows)
- **Model Verified (Start & End):** `Gemini 4 Hydrogen (Medium)`
- **Branch / Base:** `feat/s00-10-pdf-artifact` atop `origin/main` (`e8a11a6`, uncommitted working tree; no push, no merge)
- **Target Gates:** `P05` (`execution: PARTIAL`, `decision: PENDING` — `P05.android_viewer_share` `BLOCKED` until `S00-12`/`S00-13` & `O-01`), `P10.8` (`execution: COMPLETE`, `decision: PENDING`)
- **Paid Provider Calls:** `0` (synthetic-only: local fixtures + Docker `pdf-renderer-sandbox` + Testcontainers `postgres:18.7`)

## Ponytail Lean / Reuse & Shortcut / Risk Notes
- **Reuse & Zero New External Deps:** `@azync/cv-renderer` adds **0** new external npm dependencies, reusing `zod@4.6.7`, `typescript@6.0.3`, `vitest@5.1.2`, `@azync/contracts` (`EvidenceReferenceSchema`), `@azync/security` (`SafeAppError`), `@azync/browser-sandbox` (`IsolatedBrowserRunner` `mode: 'pdf-renderer'`), `@azync/jobs` (`enqueueJobRun`, `acquireLease`, `assertExecutionAuthorized`, `completeJobRun`), and `@azync/database`.
- **Lean Fixes Applied During Verification:**
  1. `apps/worker/src/documents/cv-render-worker.ts` (`enqueueCvRenderJob`): changed payload key from `revisionId` to `targetId` to match existing `JobPayloadAllowlistSchema` (`.strict()`) without modifying `@azync/jobs`.
  2. `packages/cv-renderer/src/poppler.ts` (`parsePdffonts`, `verifyPopplerOutputs`): updated `parsePdffonts` regex to match multi-word font types (`CID TrueType` from Chromium Skia/PDF) and normalized `expectedSnippets`/`forbiddenSubstrings` with `.toLocaleLowerCase('vi-VN')` so CSS `text-transform: uppercase` headings match while preserving Vietnamese diacritic checks.
  3. `infra/docker/browser-sandbox.Dockerfile`: added `-o Acquire::ForceIPv4=true -o Acquire::Retries=3` to `apt-get` so Debian bookworm package downloads do not stall on IPv6/mirror timeouts.
- **Shortcuts & Limits (`shortcut:`):**
  - Local filesystem storage (`LocalPrivateArtifactStorage`) is used for Sprint 00 dev/CI; S3-compatible object storage adapter remains downstream.
  - Templates (`classic_placeholder_v1`, `modern_placeholder_v1`) are `SYNTHETIC_TEMPORARY_PLACEHOLDER` pending `O-08` brand template/license approval.
- **Skipped / Blocked & Risks:**
  - `P05.android_viewer_share` is explicitly **`BLOCKED`** until `S00-12` / `S00-13` & `O-01` (`apps/mobile/` untouched).
  - Poppler verification confirms selectable UTF-8 text, embedded Unicode fonts, and A4 layout on synthetic fixtures; **no universal ATS compatibility claim** is made.

## Changed & Added Paths
- `packages/cv-renderer/` (`package.json`, `tsconfig*.json`, `src/{types,escape,checksum,kit,templates,storage,poppler,renderer,index,cv-renderer.spec}.ts`) — **0 new external npm deps**
- Workspace wiring: `apps/worker/package.json`, `pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml`, `eslint.config.mjs`, `tools/clean-dist.mjs`, `scripts/check-affected.mjs`
- `packages/database/`: `src/schema.ts` (`cv_drafts`, `cv_revisions`, `cv_artifacts`, `document_kits`), `drizzle/0005_abnormal_doctor_faustus.sql`, `drizzle/meta/*`
- `infra/docker/browser-sandbox.Dockerfile` (`poppler-utils`, `fonts-dejavu-core`, IPv4 `apt-get` retries)
- `apps/worker/src/documents/{cv-render-worker,index}.ts`
- `tests/fixtures/cv/cv-fixtures.v1.json`, `tests/unit/s00-10-pdf-artifact.spec.ts`, `tests/security/cv-pdf-boundary.spec.ts`, `tests/integration/s00-10-pdf-artifact.spec.ts`
- `poc-results/S00-10/*`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{backlog.json,backlog.csv,tasks/S00-10.md}`, `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`
- Untouched: `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, `Azync_Final_Handoff/`.

## First Failures Encountered & Resolved
1. `apps/api` `src/auth.spec.ts` (`rejects unauthenticated GET /me`) hit a transient `5000ms` Vitest timeout under parallel `pnpm -r test:unit` contention; passed on subsequent clean sequential run.
2. `docker compose build pdf-renderer-sandbox` failed (`exit code 100`, `Unable to connect to deb.debian.org:80`); resolved by adding `-o Acquire::ForceIPv4=true -o Acquire::Retries=3` in `infra/docker/browser-sandbox.Dockerfile`.
3. `enqueueCvRenderJob` failed `JobPayloadAllowlistSchema` (`revisionId` not in allowlist); resolved by mapping `targetId: input.revisionId`.
4. `parsePdffonts` returned `0` fonts on Chromium `CID TrueType` output; resolved by updating regex to `(.+?)` for font type.
5. `verifyPopplerOutputs` missed `Kinh nghiệm làm việc` due to CSS `text-transform: uppercase`; resolved by `vi-VN` case-insensitive comparison.

## Next Action
- Run Phase 6 independent `ponytail-review` on `feat/s00-10-pdf-artifact` (`poc-results/S00-10/agent-review.md`).

---

## Round 1 Remediation & `SELF_REVIEW` — 2026-12-05T03:50+07:00 (Asia/Saigon)

- **Classification:** `REMEDIATION` + `SELF_REVIEW` (not independent review; independent reviewer re-review follows)
- **Model Verified:** `Gemini 4 Hydrogen (Medium)`
- **Findings Addressed:**
  1. `IR-S10-01`: Added `"evidence": "poc-results/S00-10/report.md"` to `P05` and `P10.8` in `docs/poc/gate-register.json` (kept `"decision": "PENDING"`). Verified with `python tools/validate_handoff.py` (`EXIT 0`).
  2. `IR-S10-02`: Updated `CvRenderWorker.processRenderJob` in `apps/worker/src/documents/cv-render-worker.ts`:
     - Moved `completeJobRun` outside the storage-purge `try/catch` so post-commit `completeJobRun` failures never delete committed PDFs.
     - Kept `renderer.renderPdf(...)` outside `db.transaction`; inside `db.transaction`, locked `cv_revisions` and `job_runs` `FOR UPDATE` with full `status === 'running'`, `leaseToken`, `version`, `consentRevokedAt === null`, `consentVersion`, `approvalVersion`, and `leaseExpiresAt > now` fencing before checking `dupArtifact` and before writing storage (`wroteNewFile` guard).
     - Verified `loadActiveApprovedRevision` before deduplicated fast-paths and completed leased `job_runs` cleanly via `completeJobRun`, returning accurate `deduplicated` flags.
  3. `IR-S10-03`: Added integration tests in `tests/integration/s00-10-pdf-artifact.spec.ts` covering stale `expectedConsentVersion`, mid-render `consentRevokedAt` before commit (zero PDF on disk), post-commit `completeJobRun` failure preserving PDF bytes, zombie `leaseToken`/`version` rejection, and same-revision concurrent worker race (`deduplicated: false` + `deduplicated: true`, both `job_runs` `'succeeded'`).
  4. `IR-S10-04`: Updated `poc-results/S00-10/logs/verification-summary.txt`, `poc-results/S00-10/metrics.json`, `poc-results/S00-10/report.md`, and this `agy-review.md` with exact observed post-edit outputs.

### Post-Edit Self-Review (`SELF_REVIEW`)
- **Passed:** `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test:unit` (8 files / 32 tests), `pnpm test:smoke` (4/4), `pnpm test:security` (8 files / 34 tests), `pnpm poc:validate` (11 bundles / 51 files), `python tools/validate_handoff.py`, `git diff --check`, `docker ps -a` (0 leftover test containers), and `CvRenderWorker` integration test (`enforces idempotent pg-boss render commit...`, including all 5 new Round 1 regression cases).
- **Failed / Unchecked & Risks:**
  - `tests/integration/s00-10-pdf-artifact.spec.ts` test 1 (`renders both fixed templates...`) failed on `classic_normal_vi` cold-start Chromium launch+render latency (`6864ms` > `5000ms` `singlePageRenderLatencyMsMax` in `tests/fixtures/cv/cv-fixtures.v1.json`; `6552ms` on prior run). Pre-run target was NOT weakened; owner/reviewer should decide whether `5000ms` cold-start Chromium-in-container target needs a warm-browser pool or target adjustment.
  - `P05.android_viewer_share` remains `BLOCKED` until `S00-12`/`S00-13` & `O-01`.
  - Untouched: `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, `Azync_Final_Handoff/`.

---

## Round 2 Remediation & `SELF_REVIEW` — 2026-12-05T04:23+07:00 (Asia/Saigon)

- **Classification:** `REMEDIATION` + `SELF_REVIEW` (not independent review; independent reviewer re-review follows)
- **Model Verified:** `Gemini 4 Hydrogen (Medium)`
- **Finding Addressed:**
  - `IR-S10-05` (`B-17` `CLOSED` via owner approval of Option B at `2026-12-05T04:06+07:00`):
    1. Updated `tests/fixtures/cv/cv-fixtures.v1.json` `preRunTargets` to split `singlePagePdfRenderMsMax: 5000`, `multiPagePdfRenderMsMax: 8000` (warm `page.setContent + page.pdf` inside `runSession`) and `singlePageSessionLatencyMsMax: 10000`, `multiPageSessionLatencyMsMax: 12000` (full cold-launch `IsolatedBrowserRunner.runSession`), keeping `chromiumRendererRssMbMax: 512` and `popplerInspectLatencyMsMax: 2000`.
    2. Updated `tests/integration/s00-10-pdf-artifact.spec.ts` (`renderAndInspectInDockerSandbox` and test 1, plus `dockerRenderer` mapping `pdfRenderDurationMs`) to measure both `pdfRenderDurationMs` and `sessionDurationMs` and assert both against their respective targets across all 5 cases while keeping `@azync/browser-sandbox` untouched.
    3. Updated `poc-results/S00-10/{metrics.json,results-P05.json,results-P10.8.json,report.md,logs/verification-summary.txt}` with observed post-edit measurements (`pdfRenderDurationMs` `706–1105ms`, `sessionDurationMs` `3778–6509ms`, `popplerDurationMs` `245–855ms`, `rssMb` `116.51–117.19MB`), keeping `P05` and `P10.8` `decision: "PENDING"`, `P05.android_viewer_share: "BLOCKED"`, and `paidProviderCalls: 0`.

### Post-Edit Self-Review (`SELF_REVIEW`)
- **Passed:**
  - `pnpm install --frozen-lockfile` (`EXIT 0`, 11 workspace projects)
  - `pnpm check` (`EXIT 0`, `eslint .`, `tsc --noEmit` across 10 workspace packages + `tests/tsconfig.json`, Flutter 3.47.7 version check, `flutter analyze`)
  - `pnpm test:unit` (`EXIT 0`, all workspace package unit suites + `tests/unit`: `8 files / 32 tests`)
  - `pnpm test:smoke` (`EXIT 0`, `4/4`)
  - `pnpm test:security` (`EXIT 0`, `8 files / 34 tests`)
  - `pnpm exec vitest run tests/integration --fileParallelism=false` (`EXIT 0`, `8 files / 41 tests` in `251.52s`, all 5 Poppler/glyph/latency/RSS cases + `CvRenderWorker` integration tests green)
  - `pnpm poc:validate` (`EXIT 0`)
  - `python tools/validate_handoff.py` (`EXIT 0`)
  - `git diff --check` (`EXIT 0`)
  - `docker ps -a` (`EXIT 0`, `0` leftover test containers)
- **Skipped / Blocked & Risks:**
  - `P05.android_viewer_share` remains `BLOCKED` until `S00-12` / `S00-13` & `O-01` (`apps/mobile/` untouched).
  - Both CV templates remain `SYNTHETIC_TEMPORARY_PLACEHOLDER` pending `O-08`.
  - `P05` and `P10.8` owner `decision` remains `PENDING` for human owner acceptance.
  - Untouched: `packages/browser-sandbox/`, `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, `Azync_Final_Handoff/`.
