# GitHub Actions Workflows (Sprint 00 — S00-03)

Active workflows in `.github/workflows/` implement the Sprint 00 CI and security baseline defined in [CI_SPEC.md](../../docs/engineering/CI_SPEC.md) and [SECURITY.md](../../docs/security/SECURITY.md):

| Workflow | File | Triggers | Purpose & Controls |
|---|---|---|---|
| **CI** | `ci.yml` | `pull_request`, `push` (`main`) | Pinned Node `24.18.0` / pnpm `11.7.0`, frozen install, `scripts/check-affected.mjs`, `pnpm lint`, `pnpm check:ts`, `pnpm test:unit`, `pnpm test:smoke`, `validate_handoff.py`, `pnpm poc:validate`, and stable aggregate status job `ci-required` (`if: always()`). |
| **Integration** | `integration.yml` | `pull_request`, `push` (`main`) | Runs `tests/security`, `tests/integration` (Testcontainers `postgres:18.7`), and `node tools/verify-compose-isolation.mjs`; uploads sanitized XML/JSON artifacts (`retention-days: 7`). |
| **Mobile** | `mobile.yml` | `pull_request`, `push` (`main`) | Pinned Flutter `3.47.7`, `tools/check-flutter-version.mjs`, `flutter pub get`, `flutter analyze`, `flutter test`, and `flutter build apk --debug` (no signing credentials). |
| **Security** | `security.yml` | `pull_request`, `push` (`main`), weekly `schedule` | Gitleaks secret scan (`fetch-depth: 0`), OSV-Scanner on `pnpm-lock.yaml`, Trivy fs/misconfig/secret scan, and workflow supply-chain linter (`validate_handoff.py` + `validate_evidence.mjs`). |

## Security & Plan Controls (`O-12`)
- **Least privilege:** All workflows declare top-level `permissions: contents: read` and `persist-credentials: false` on `actions/checkout`.
- **Full SHA pinning:** Every third-party `uses:` reference is pinned to a verified 40-character commit SHA.
- **No untrusted secret exposure:** Zero `pull_request_target` triggers, zero production secrets, synthetic/fake providers only.
- **No deployment workflows:** No `deploy-*.yml` or `release.yml` workflows exist; `iamtichin/azync` runs on Private GitHub Free (`O-12`), so human owner performs PR review, merge, and any later promotion manually.
