# S00-10 PoC Report — PDF Artifact and Document Feasibility

- **Task:** `S00-10` (`PDF artifact and document feasibility`, `Status: REVIEW`)
- **Branch:** `feat/s00-10-pdf-artifact` (base `main` `e8a11a6`)
- **Target Gates:** `P05` (`execution: PARTIAL`, `decision: PENDING` — worker/rollback/BOLA/security/escaping/kit and all 5 template/VI rendering cases `PASS` under `B-17` Option B; `P05.android_viewer_share` explicitly `BLOCKED` until `S00-12`/`S00-13` & `O-01`), `P10.8` (`execution: COMPLETE`, `decision: PENDING` — `PASS` across all 5 Poppler/glyph/latency/RSS cases under `B-17` Option B)
- **Budget:** `paidProviderCalls: 0` (synthetic-only fixtures, local Docker `pdf-renderer-sandbox` + Poppler, Testcontainers `postgres:18.7`)

## Hypothesis & Scope
A zero-new-external-dependency `@azync/cv-renderer` package paired with `@azync/browser-sandbox` (`pdf-renderer-sandbox` with `poppler-utils` and `fonts-noto-core`/`fonts-liberation`/`fonts-dejavu-core`), Drizzle migration `0005_abnormal_doctor_faustus.sql` (`cv_drafts`, `cv_revisions`, `cv_artifacts`, `document_kits`), and `apps/worker/src/documents/cv-render-worker.ts` can produce clean A4 Vietnamese PDFs, enforce strict HTML/CSS escaping and verified-evidence-only kits, guarantee same-revision preview/export checksums, and safely handle storage/DB failures, duplicate redelivery, concurrent renders, BOLA, and deletion purge.

## Implemented Components
1. `packages/cv-renderer/` (`@azync/cv-renderer`, 0 new external npm deps):
   - `templates.ts`: `classic_placeholder_v1` and `modern_placeholder_v1` labeled `SYNTHETIC_TEMPORARY_PLACEHOLDER` (`PENDING_O08`), Vietnamese A4 typography, CSP `default-src 'none'`.
   - `escape.ts`: HTML, attribute, and CSS injection escaping/neutralization.
   - `kit.ts`: JD-tailored document kit assembly requiring verified `evidenceId`s.
   - `checksum.ts`: canonical JSON SHA-256 snapshot checksum & `assertRevisionArtifactBinding` (`VERSION_CONFLICT` on mismatch).
   - `storage.ts`: `LocalPrivateArtifactStorage` with safe path segments, atomic temp+rename write, simulated failure rollback, checksum-verified read, and purge.
   - `poppler.ts`: `parsePdfinfo`, `parsePdffonts`, `verifyPopplerOutputs`, and `inspectPdfBufferWithPoppler`.
   - `renderer.ts`: `SandboxCvPdfRenderer` over `@azync/browser-sandbox` (`mode: 'pdf-renderer'`).
2. `packages/database/` (`src/schema.ts`, `drizzle/0005_abnormal_doctor_faustus.sql`): additive `cv_drafts`, `cv_revisions`, `cv_artifacts`, `document_kits` tables under `migrator` ownership with `api_runtime`/`worker_runtime` DML parity.
3. `infra/docker/browser-sandbox.Dockerfile`: added `poppler-utils` and `fonts-dejavu-core` (with `-o Acquire::ForceIPv4=true -o Acquire::Retries=3`), preserving non-root `10001`, seccomp, `read_only`, and `internal: true` `azync_renderer`.
4. `apps/worker/src/documents/cv-render-worker.ts`: `enqueueCvRenderJob` and `CvRenderWorker` (`processRenderJob`, `getArtifactForPreview`, `getArtifactForExport`, `purgeAccountCvData`).
5. `tests/fixtures/cv/cv-fixtures.v1.json` and `tests/{unit,security,integration}/`.

## Poppler and Performance Measurements
Measured inside isolated `pdf-renderer-sandbox` (`azync-browser-sandbox:s00-10`, Docker `29.9.3`):

| Case | Template | Pages | Rasterized | Size (bytes) | PDF Render (ms) | Cold Session (ms) | Poppler (ms) | RSS (MB) | Target (`B-17` Option B) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| `classic_normal_vi` | `classic_placeholder_v1` | 1 | 1 | 44460 | 1099 | 6509 | 447 | 116.51 | PASS (`<=5000ms` render, `<=10000ms` session, `<=2000ms` Poppler, `<=512MB` RSS) |
| `modern_normal_vi` | `modern_placeholder_v1` | 1 | 1 | 44504 | 1004 | 4211 | 451 | 117.19 | PASS (`<=5000ms` render, `<=10000ms` session, `<=2000ms` Poppler, `<=512MB` RSS) |
| `long_multipage_vi` | `classic_placeholder_v1` | 2 | 2 | 55678 | 1105 | 4284 | 855 | 116.89 | PASS (`<=8000ms` render, `<=12000ms` session, `<=2000ms` Poppler, `<=512MB` RSS) |
| `missing_optional_sections` | `modern_placeholder_v1` | 1 | 1 | 19991 | 708 | 3778 | 245 | 117.10 | PASS (`<=5000ms` render, `<=10000ms` session, `<=2000ms` Poppler, `<=512MB` RSS) |
| `hostile_escaped_input` | `classic_placeholder_v1` | 1 | 1 | 33570 | 706 | 4049 | 287 | 116.75 | PASS (`<=5000ms` render, `<=10000ms` session, `<=2000ms` Poppler, `<=512MB` RSS) |

All 5 cases produced 100% embedded Unicode fonts (`CID TrueType` / `TrueType`, `emb=yes`, `uni=yes`), zero `\uFFFD` replacement glyphs, and zero outbound requests (`blockedRequests: []`) in the post-remediation `2026-12-05T04:18+07:00` verification run under `B-17` Option B owner decision.

## Local Verification Results
See [verification-summary.txt](logs/verification-summary.txt) and [agy-review.md](agy-review.md) for exact post-edit commands and counts (`pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:security`, `vitest run tests/integration --fileParallelism=false` `8/8` files / `41/41` tests, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`, and `docker ps -a` all exited `0`).

## Limitations and Owner Decisions
- `P05.android_viewer_share` is explicitly **`BLOCKED`** until `S00-12` / `S00-13` & `O-01` (`apps/mobile/` left untouched).
- Both HTML/CSS templates are `SYNTHETIC_TEMPORARY_PLACEHOLDER` pending `O-08` brand template/license approval.
- Poppler checks verify selectable UTF-8 text, embedded fonts, and A4 layout on synthetic fixtures only — **no universal ATS compatibility claim** is made.
- `P05` and `P10.8` owner decisions remain **`PENDING`**.
