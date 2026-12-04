# S00-10 Independent Agent Review (`INDEPENDENT_REVIEW`)

> **Classification:** `INDEPENDENT_REVIEW` (separate from `agy` `SELF_REVIEW` in `poc-results/S00-10/agy-review.md`; neither file constitutes human owner acceptance).
> **Task:** `S00-10` — PDF artifact and document feasibility (`P05`, `P10.8`)
> **Branch / Head / Tree:** `feat/s00-10-pdf-artifact` atop `origin/main` (`e8a11a6`), uncommitted working tree (`2026-12-05T03:31+07:00`)
> **Methodology:** `ponytail-review` (**correctness → safety → scale → risky-code tests → speed → lean**), reading connected callers beyond the diff (`@azync/jobs`, `tools/validate_handoff.py`, `packages/cv-renderer/`, `apps/worker/src/documents/`, `tests/`).

---

## Round 1 — 2026-12-05T03:31+07:00 (Asia/Saigon)

**What this change does:**
Adds `@azync/cv-renderer` (two fixed `SYNTHETIC_TEMPORARY_PLACEHOLDER` templates pending `O-08`, HTML/attribute/CSS escaping, evidence-cited kit builder, checksum binding, atomic local private storage, and Poppler output verification), Drizzle migration `0005_abnormal_doctor_faustus.sql` (`cv_drafts`, `cv_revisions`, `cv_artifacts`, `document_kits`), `CvRenderWorker` (`apps/worker/src/documents/cv-render-worker.ts`), Docker `poppler-utils`/`fonts-dejavu-core` additions in `infra/docker/browser-sandbox.Dockerfile`, unit/security/integration suites, and `poc-results/S00-10/*`.

### Must fix (bugs, data loss, contract/gate breakage)

1. **`IR-S10-01` (`Correctness / Evidence contract`): Missing `"evidence"` field in `docs/poc/gate-register.json` breaks `validate_handoff.py`**
   - **Location:** `docs/poc/gate-register.json` (`P05` at lines 42–51, `P10.8` at lines 846–855); `tools/validate_handoff.py:18`.
   - **Concrete failure case:** Running `python tools/validate_handoff.py` immediately fails with `KeyError: 'evidence'` (`EXIT 1`) because both `P05` (`"execution": "PARTIAL"`) and `P10.8` (`"execution": "COMPLETE"`) omit `"evidence": "poc-results/S00-10/report.md"` while `execution != "NOT_RUN"`.
   - **Smallest fix:** Add `"evidence": "poc-results/S00-10/report.md"` to both `P05` and `P10.8` in `docs/poc/gate-register.json` (keep `"decision": "PENDING"`).

2. **`IR-S10-02` (`Correctness / Data loss & lease-fencing race`): `CvRenderWorker.processRenderJob` can delete committed PDFs, commit via zombie expired leases, and leak leased `job_runs` rows**
   - **Location:** `apps/worker/src/documents/cv-render-worker.ts:106-295` (connected callers/helpers: `acquireLease`, `completeJobRun` in `packages/jobs/src/runs.ts:189-252,331-425`).
   - **Concrete reproduction cases:**
     - **Case A (post-commit storage deletion / data loss):** `writeArtifactAtomically` runs before `db.transaction` (line 180), and `completeJobRun` (line 280) sits inside the **same** `try` block as `db.transaction` (lines 187–294). Once `db.transaction` commits `cv_artifacts (status: 'ready')`, any subsequent failure in `completeJobRun` (e.g., `VERSION_CONFLICT` after lease timeout or DB hiccup) enters `catch` (line 290) and executes `this.storage.purgeRevisionArtifact(input.accountId, input.revisionId)`, **deleting the live committed PDF file from disk while the DB row stays `'ready'`**. All future `getArtifactForPreview` / `getArtifactForExport` calls permanently fail with `NOT_FOUND`.
     - **Case B (same-revision concurrent race & unfenced lease check):** Lines 141–153 read `existingByRevision` outside any lock, and inside `db.transaction` (lines 205–215) `runRow` never checks `runRow.status === 'running'`, `runRow.leaseToken === leased.leaseToken`, `runRow.version === leased.version`, or `runRow.leaseExpiresAt > now` (unlike `completeJobRun`/`checkpointStep` in `@azync/jobs`). If Worker A stalls during Chromium `renderPdf` past `leaseExpiresAt` and Worker B acquires/commits the job (or two jobs with distinct `idempotencyKey`s race for the same `revisionId`), the second/zombie worker overwrites `accountId/revisionId.pdf` on disk before checking `dupArtifact`, either commits via stale lease, returns `deduplicated: false` at line 289 when hitting `dupArtifact` at line 221, or purges Worker A's committed PDF inside `catch`.
     - **Case C (leaked `'running'` job lease & unverified revision on deduplicated return):** On lines 138 and 152, `processRenderJob` returns `{ artifact, deduplicated: true }` immediately after `acquireLease` without verifying `loadActiveApprovedRevision` (consent/approval/deleted revision parity) and without calling `completeJobRun` on the newly leased `jobRun`, leaving deduplicated `job_runs` rows stuck in `'running'`.
   - **Smallest fix:**
     1. Keep slow Chromium `this.renderer.renderPdf(...)` **outside** `db.transaction`.
     2. Inside `db.transaction`: lock `cv_revisions ... .for('update')` and `job_runs ... .for('update')`; verify active/approved revision + fenced lease (`status === 'running'`, `leaseToken === leased.leaseToken`, `version === leased.version`, `consentRevokedAt === null`, `approvalVersion === input.expectedApprovalVersion`, `leaseExpiresAt > commitTime`); then check `dupArtifact`.
     3. If `dupArtifact` already exists, do **not** call `writeArtifactAtomically` and do **not** purge storage on rollback; mark `txDeduplicated = true` and return `dupArtifact`.
     4. Only inside that locked critical section when `dupArtifact` is absent: call `this.storage.writeArtifactAtomically(...)`, check `simulateDbFailureAfterStorage`, insert `cv_artifacts` + `audit_events`. Purge storage **only** inside a `try/catch` wrapping `db.transaction` when this call actually wrote the new file and the transaction did **not** commit.
     5. Run `completeJobRun` **after** and **outside** the storage-purge `try/catch` (including completing leased deduplicated runs cleanly, after validating `loadActiveApprovedRevision` before early deduplicated exits or via one unified path), and return `deduplicated: txDeduplicated`.
     6. Add regression tests proving: (a) a failed `completeJobRun` after DB commit preserves the PDF bytes for preview/export; (b) a zombie worker with stolen/expired `leaseToken`/`version` is rejected with zero overwrite/purge of the active artifact; (c) concurrent same-revision workers with distinct `idempotencyKey`s yield one `deduplicated: false` and one `deduplicated: true`, preserve the artifact, and mark both `job_runs` `'succeeded'`.

### Should fix (risky-code tests & evidence gaps)

3. **`IR-S10-03` (`Risky-code tests`): Missing integration tests for consent revocation mid-render, `consentVersion` mismatch, and leased-worker conflict recovery**
   - **Location:** `tests/integration/s00-10-pdf-artifact.spec.ts:502-791`.
   - **Concrete gap:** Integration tests cover storage failure before commit, DB failure after storage, and stale `approvalVersion`, **but** do not test: (a) stale `expectedConsentVersion`, (b) `jobRuns.consentRevokedAt` set while render is in-flight before DB commit (must reject commit and leave zero PDF file on disk), or (c) `IR-S10-02` regressions (post-commit `completeJobRun` failure keeping PDF intact + same-revision concurrent race + zombie lease rejection).
   - **Smallest fix:** Add those failing-first test cases to `tests/integration/s00-10-pdf-artifact.spec.ts` using real PostgreSQL + Docker sandbox / deterministic renderer stub on `CvRenderWorker`.

4. **`IR-S10-04` (`Evidence completeness`): `poc-results/S00-10/logs/verification-summary.txt` contains placeholder text instead of actual post-edit test outputs**
   - **Location:** `poc-results/S00-10/logs/verification-summary.txt:1-16`, referenced by `poc-results/S00-10/report.md`.
   - **Concrete gap:** File currently stops at `"Commands to be verified post-final-edit:"` with bare command names and no actual exit codes, pass counts, Docker Poppler metrics, or environment confirmation.
   - **Smallest fix:** After Round 1 fixes are completed, re-run the full verification suite and update `poc-results/S00-10/logs/verification-summary.txt`, `poc-results/S00-10/metrics.json`, `poc-results/S00-10/report.md`, and `poc-results/S00-10/agy-review.md` (`REMEDIATION`) with exact observed command results (synthetic-only, `paidProviderCalls: 0`, explicit `P05.android_viewer_share = BLOCKED`).

### Nice to have
- None (`apps/mobile/` untouched, `@azync/cv-renderer` adds zero external npm deps, and HTML/CSS escaping + private storage + SQL migration follow existing repo patterns cleanly).

### Round 1 Review Status
- **Verdict:** **CHANGES REQUESTED** (`IR-S10-01`..`IR-S10-04` sent to `agy --model gemini-4-hydrogen-medium` for Round 1 remediation).
- **Lean / checked notes:** Verified `pnpm poc:validate` PASS (`11` bundles / `51` files), `python tools/validate_handoff.py` FAIL (`KeyError: 'evidence'`), `git diff --check` PASS, `docker ps -a` (`0` leftover test containers). Did not re-run Docker/Vitest integration tests in Round 1 prior to `agy` remediation; full post-remediation verification will run in Round 2.

---

## Round 2 — 2026-12-05T04:02+07:00 (Asia/Saigon)

### Round 1 Findings Re-verification (`IR-S10-01`..`IR-S10-04`)
1. **`IR-S10-01` (`CLOSED`):** `docs/poc/gate-register.json` now includes `"evidence": "poc-results/S00-10/report.md"` for both `P05` and `P10.8` (`decision: "PENDING"` preserved). Independently verified `python tools/validate_handoff.py` -> `EXIT 0` (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows) and `pnpm poc:validate` -> `EXIT 0` (`11` bundles / `51` results files).
2. **`IR-S10-02` (`CLOSED`):** Inspected `apps/worker/src/documents/cv-render-worker.ts:107-351`:
   - `loadActiveApprovedRevision` now runs before `findExistingArtifact`, and leased deduplicated runs are closed cleanly via `completeJobRun`.
   - `this.renderer.renderPdf(...)` remains outside `db.transaction`; inside `db.transaction`, `cv_revisions` and `job_runs` are locked `FOR UPDATE` with full `status === 'running'`, `leaseToken === leased.leaseToken`, `version === leased.version`, `consentRevokedAt === null`, `consentVersion`, `approvalVersion`, and `leaseExpiresAt.getTime() > now.getTime()` fencing before checking `dupArtifact` and before writing storage (`wroteNewFile` guard).
   - `completeJobRun` runs outside the storage-rollback `try/catch`, preserving committed PDFs on post-commit `completeJobRun` failure.
3. **`IR-S10-03` (`CLOSED`):** Inspected `tests/integration/s00-10-pdf-artifact.spec.ts:589-655,840-1034` and independently executed `vitest run tests/integration --fileParallelism=false`: `enforces idempotent pg-boss render commit...` **PASSED** (`57614ms`), exercising stale `consentVersion`, mid-render `consentRevokedAt`, post-commit `completeJobRun` failure preserving PDF bytes, zombie `leaseToken`/`version` rejection, and same-revision concurrent worker race (`[false, true]`, both `job_runs` `'succeeded'`).
4. **`IR-S10-04` (`CLOSED` for `logs/verification-summary.txt`, superseded by `IR-S10-05` for stale `PASS` claim in `results-P10.8.json`):** `logs/verification-summary.txt` now contains real post-edit command outputs, though `results-P10.8.json` had not yet been updated to reflect the post-remediation failure below (`IR-S10-05`).

### New Blocking Finding (`IR-S10-05`)

5. **`IR-S10-05` (`BLOCKER / Speed & Gate P10.8`): `classic_normal_vi` cold-start Chromium render inside `pdf-renderer-sandbox` fails the pre-run `5000ms` latency target (`6564ms` independent / `6864ms` `agy` vs `<=5000ms`) and aborts cases 2–5**
   - **Location:** `tests/integration/s00-10-pdf-artifact.spec.ts:160-167,339-391`; `tests/fixtures/cv/cv-fixtures.v1.json:5-10`; `poc-results/S00-10/results-P10.8.json:17-27`.
   - **Concrete observed failure:**
     - `agy` post-remediation run: `classic_normal_vi` failed at `346` with `6864ms > 5000ms` (`6552ms` on prior run).
     - Independent Round 2 run (`vitest run tests/integration --fileParallelism=false`): `classic_normal_vi` failed at `tests/integration/s00-10-pdf-artifact.spec.ts:346` (`AssertionError: expected 6564 to be less than or equal to 5000`).
     - Because `classic_normal_vi` is the first iteration in `for (const tc of cases)`, cases 2–5 (`modern_normal_vi`, `long_multipage_vi`, `missing_optional_sections`, `hostile_escaped_input`) did **not** execute in post-remediation runs, so `results-P10.8.json` and `report.md` must record `FAIL` / pre-remediation baseline rather than claiming all 5 cases passed after final edit.
   - **Root cause:** `renderDurationMs` wraps cold `IsolatedBrowserRunner.runSession()` (full `chromium.launch()` + Fontconfig init + page load + `page.pdf()` + browser close per PDF render inside the container). Under `AGENTS.md` / `GATES.md`, agents must **not** weaken pre-run `5000ms` fixture targets without explicit owner decision.
   - **Required owner decision (`B-17` in `docs/execution/BLOCKERS.md`):**
     - **Option A (keep `<=5000ms` target):** Separate or optimize Chromium cold-start inside `@azync/cv-renderer` / `pdf-renderer-sandbox` (e.g., pre-warm / pooled worker browser context across renders while preserving `context` isolation + zero-network boundaries) so single-page render latency reliably meets `<=5000ms`, then re-run and pass all 5 cases cleanly.
     - **Option B (owner adjusts cold-start target):** Owner explicitly approves separating cold-container `chromium.launch()` budget vs warm `page.pdf()` target (e.g., `singlePageColdLaunchPlusRenderMsMax` vs `singlePageRenderLatencyMsMax`), re-runs all 5 cases cleanly, and records the owner-approved revision.
     - **Option C:** Accept `S00-10` with `P10.8` explicitly recorded as a documented `FAIL` / `CONDITIONAL` PoC gap (note CI `integration.yml` would still fail unless test assertion is owner-approved).

### Independent Round 2 Checks Executed After Final Code Edit (`2026-12-05T03:51–04:02+07:00`)
- `pnpm install --frozen-lockfile` -> **EXIT 0** (`Already up to date`, 11 workspace projects)
- `pnpm check` -> **EXIT 0** (`eslint .`, `tsc --noEmit` across 10 workspace packages + `tests/tsconfig.json`, Flutter 3.47.7 version check, `flutter analyze`: `No issues found`)
- `pnpm test:unit` -> **EXIT 0** (all workspace package unit suites + `tests/unit`: `8 files / 32 tests`)
- `pnpm test:smoke` -> **EXIT 0** (`4/4` passed)
- `pnpm test:security` -> **EXIT 0** (`8 files / 34 tests` passed)
- `pnpm poc:validate` -> **EXIT 0** (`11` bundles / `51` results files, 0 errors)
- `python tools/validate_handoff.py` -> **EXIT 0** (`22` task cards, `92` gate records, 22 LV mappings, 4 SHA-pinned workflows)
- `git diff --check` -> **EXIT 0**
- `pnpm exec vitest run tests/integration --fileParallelism=false` -> **EXIT 1** (`7/8` files passed, `40/41` tests passed; `s00-10-pdf-artifact.spec.ts` test 2 `PASS` (`57614ms`), test 1 `FAIL` on `classic_normal_vi`: `6564ms > 5000ms`; cases 2–5 not executed due to abort)
- `docker ps -a` -> **EXIT 0** (`0` leftover test containers; only `buildx_buildkit_default` active)

### Round 2 Verdict
- **Verdict:** **BLOCKED PENDING OWNER DECISION (`B-17` / `IR-S10-05`)** — Code correctness, concurrency/lease safety, rollback, XSS/SSRF isolation, migration `0005`, and worker commit logic are verified and solid (`40/41` integration tests + all unit/smoke/security/static checks green), **but** `P10.8` cold-start Chromium latency assertion (`<= 5000ms`) fails consistently (`6564ms`/`6864ms`), keeping `tests/integration` red until owner chooses Option A, B, or C.

---

## Round 3 — 2026-12-05T04:37+07:00 (Asia/Saigon)

### `IR-S10-05` / `B-17` Re-verification (Option B)
- **Owner Approval (`B-17` `CLOSED` at `2026-12-05T04:06+07:00`):** Owner approved Option B (`tests/fixtures/cv/cv-fixtures.v1.json:5-12` splits `singlePagePdfRenderMsMax: 5000` / `multiPagePdfRenderMsMax: 8000` for `page.setContent + page.pdf` from `singlePageSessionLatencyMsMax: 10000` / `multiPageSessionLatencyMsMax: 12000` for full cold-launch `IsolatedBrowserRunner.runSession`), keeping `@azync/browser-sandbox` untouched (`git status --short packages/browser-sandbox apps/mobile` clean).
- **`IR-S10-05` (`CLOSED`):** Inspected `tests/integration/s00-10-pdf-artifact.spec.ts:139-410` and `poc-results/S00-10/{metrics.json,results-P05.json,results-P10.8.json,report.md,logs/verification-summary.txt,agy-review.md}`. All 5 Poppler/glyph/latency/RSS cases ran cleanly under real Docker Chromium + Poppler.

### Independent Round 3 Verification After Final Code Edit
- `pnpm install --frozen-lockfile` → **EXIT 0** (`Already up to date`, `11` workspace projects)
- `pnpm check` → **EXIT 0** (`eslint .`, `tsc --noEmit` across 10 workspace packages + `tests/tsconfig.json`, `Flutter 3.47.7`, `flutter analyze`: `No issues found`)
- `pnpm test:unit` → **EXIT 0** (all workspace package unit suites + `tests/unit`: `8 files / 32 tests`)
- `pnpm test:smoke` → **EXIT 0** (`4/4` passed)
- `pnpm test:security` → **EXIT 0** (`8 files / 34 tests` passed)
- `pnpm exec vitest run tests/integration --fileParallelism=false` → **EXIT 0** (`8 files / 41 tests` in `247.90s`):
  - `s00-10-pdf-artifact.spec.ts` (`2/2` in `110817ms`):
    - Test 1 (`33652ms`, all 5 Poppler cases): `classic_normal_vi` (`pdfRender=1103ms`, `session=6407ms`, `poppler=530ms`, `rss=117.12MB`), `modern_normal_vi` (`1001ms`/`4411ms`/`432ms`/`116.84MB`), `long_multipage_vi` (`1103ms`/`4561ms`/`885ms`/`116.75MB`, `2` pages), `missing_optional_sections` (`697ms`/`3760ms`/`253ms`/`117.16MB`), `hostile_escaped_input` (`797ms`/`3928ms`/`296ms`/`117.50MB`).
    - Test 2 (`57189ms`): storage failure rollback, DB failure rollback, stale `approvalVersion` & `consentVersion`, mid-render `consentRevokedAt`, duplicate redelivery dedup, same-revision preview/export byte match, BOLA `NOT_FOUND`, version mismatch `VERSION_CONFLICT`, cross-account concurrency, post-commit `completeJobRun` failure preserving PDF, zombie `leaseToken`/`version` rejection, same-revision concurrent worker race (`[false, true]`), account purge + audit events.
  - `s00-09` (`3/3`), `s00-05` (`10/10`), `s00-11` (`5/5`), `s00-08` (`5/5`), `s00-06` (`7/7`), `s00-04` (`5/5`), `pg-testcontainers` (`4/4`) all PASSED.
- `pnpm poc:validate` → **EXIT 0** (`11` bundles / `51` results files, 0 schema/link/secret errors)
- `python tools/validate_handoff.py` → **EXIT 0** (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows)
- `git diff --check` → **EXIT 0**
- `docker ps -a` → **EXIT 0** (`0` leftover test containers; only `buildx_buildkit_default` active)

### Round 3 Verdict
- **Verdict:** **APPROVED FOR PHASE 8 LOCAL CHECKPOINT** (`IR-S10-01`..`IR-S10-05` all **CLOSED**; zero unresolved Must-fix or Should-fix findings).
- **Lean & Risks Check:** `@azync/cv-renderer` adds **0** new external npm dependencies; `packages/browser-sandbox/` and `apps/mobile/` are untouched; `paidProviderCalls: 0`. `P05.android_viewer_share` stays explicitly `BLOCKED` until `S00-12`/`S00-13` & `O-01`, templates remain `SYNTHETIC_TEMPORARY_PLACEHOLDER` pending `O-08`, and `P05` / `P10.8` owner `decision` stays `PENDING` for Phase 9 human owner acceptance.


