# PR Summary — `S00-10` (`PDF artifact and document feasibility`)

- **Task / Branch:** `S00-10` (`Status: REVIEW`), `feat/s00-10-pdf-artifact` (base `main` `e8a11a6`)
- **Target Gates:** `P05` (`execution: PARTIAL`, `decision: PENDING` — `P05.android_viewer_share` `BLOCKED` until `S00-12`/`S00-13` & `O-01`), `P10.8` (`execution: COMPLETE`, `decision: PENDING`)
- **Dependencies:** `0` new external npm dependencies (`@azync/cv-renderer` reuses `zod@4.6.7`, `typescript@6.0.3`, `vitest@5.1.2`). `apps/mobile/` untouched.

## Summary of Changes
- Added `@azync/cv-renderer` (`packages/cv-renderer/`) with two fixed synthetic placeholder templates, strict HTML/attr/CSS escaping, verified-evidence-only JD kit assembly, canonical snapshot/PDF checksum binding, private atomic local artifact storage, Poppler CLI parser/runner, and `@azync/browser-sandbox` PDF renderer adapter; wired into workspace manifests, `eslint.config.mjs`, `tools/clean-dist.mjs`, and `scripts/check-affected.mjs`.
- Added `cv_drafts`, `cv_revisions`, `cv_artifacts`, `document_kits` in `packages/database/src/schema.ts` + Drizzle migration `packages/database/drizzle/0005_abnormal_doctor_faustus.sql`.
- Updated `infra/docker/browser-sandbox.Dockerfile` with `poppler-utils` and `fonts-dejavu-core` (preserving non-root `10001`, seccomp, `read_only`, and `internal: true` `azync_renderer`).
- Implemented `apps/worker/src/documents/cv-render-worker.ts` (`enqueueCvRenderJob`, `CvRenderWorker`).
- Added synthetic fixtures (`tests/fixtures/cv/cv-fixtures.v1.json`), unit/security/integration tests, and `poc-results/S00-10/*` (`paidProviderCalls: 0`).

## Limitations & Rollback
- Synthetic-only (`paidProviderCalls: 0`). `P05.android_viewer_share` (`S00-12`/`S00-13` & `O-01`) and `O-08` brand template/license approval remain separate downstream.
- Rollback: revert branch commits or drop `cv_artifacts` / `cv_revisions` / `document_kits` / `cv_drafts` before merge (no production deployment).
