## Task ID / scope
S00-01 — Monorepo and toolchain bootstrap. Branch `chore/s00-01-foundation`; local commits only.

## Linked requirements and gates
P09.1, P09.2, P10.1, P10.3. O-02 remains pending. S00-01 is in REVIEW, not accepted.

## Changes and rationale
Pin Node/pnpm and exact TS/Nest/Vitest dependencies; add minimal API and worker Nest harnesses and Android-only Flutter SDK scaffold. Add honest root setup/check/test/build scripts and lockfiles. No product features, DB, CI, provider calls, or Step 07-dependent mobile packages.

## Tests actually executed
In a local clean clone of source commit `99c2c03`: `pnpm setup`, `pnpm check`, `pnpm test:unit` (3/3), `pnpm test:mobile` (1/1), `pnpm build:ts`, `pnpm mobile:build:debug` all passed on Windows x64. `python tools/validate_handoff.py` passed after gate status updates. Compiled ESM decorator metadata and local API HTTP smoke passed.

Android integration test failed to connect to the Dart debug WebSocket on the API 36 emulator. A single retry stalled after install and was stopped; direct `flutter run --debug` also stalled. Hot reload was unavailable because no app connected to DTD. First failure and commands are in [report.md](report.md).

## Evidence / limitations / decisions
See [report.md](report.md), [environment.json](environment.json), and [results.json](results.json). P09.1/P10.1 execution complete locally; P09.2/P10.3 partial. macOS ARM64, Linux AMD64, Docker/PG runtime and CI were not tested. PostgreSQL 18.7 is a supported candidate only. Owner acceptance and O-02 are pending; S00-02/S00-03 remain blocked.

## Security / data / rollback
Synthetic labels only. No schema, migration, credentials, secrets, real profiles, production access or deployment. Revert the two S00-01 branch commits to roll back; no data state exists. Do not merge or proceed to dependent work without owner review.
