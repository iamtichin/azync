# GitHub CI/CD and workflow contracts
| Workflow candidate | Trigger | Real checks and permissions |
|---|---|---|
| ci.yml | pull_request/main | read-only checkout SHA, pinned Node/pnpm; frozen install, lint/typecheck/unit/build, affected shared packages, stable aggregate required status; no live provider |
| integration.yml | PR/main | isolated PostgreSQL/Testcontainers, real migrations, integration/contract/security, cleanup; fake adapters |
| mobile.yml | affected PR/main | pinned Flutter, pub lock, analyze/test/debug build, goldens when affected, emulator selected; no signing creds |
| security.yml | PR/schedule | Gitleaks/OSV/Trivy when image exists, actionable failure; authorized staging ZAP separate |
| poc.yml | manual protected | named gate, fixture, approved budget, scoped staging/dev secrets, artifact report; no prod |
| build-images.yml | approved main/tag | build pinned target arch, scan, digest, provenance, publish GHCR limited packages write only |
| deploy-staging.yml | approved digest/manual | protected staging, single migration job, smoke, cleanup, no real data default |
| release.yml | approved tag/manual | approved release evidence, signing key isolation, artifact digest, human review |
| deploy-production.yml | owner-controlled | DO NOT enable until P09.14 and REL-01; same tested digest; no PR access; fallback manual outside CI |

Default `permissions: contents: read`; publish only isolated jobs with explicit package permissions. No `pull_request_target` running untrusted code, no production VPS runner. Pin all third-party actions to reviewed full SHAs, not fabricated examples. Cache by lockfiles, cancellation for superseded PR checks, stable aggregate check always runs when required; shared changes trigger dependents. Report actual outputs and avoid path filter skipped required checks. Missing commands fail/blocked, not success. Artifact retention bounded, redact private data; preserve first failure. CI plan and independent reviewer availability must be verified by owner; do not claim protected main before settings applied. Human owner merges and promotions; if private plan lacks enforcement, no prod creds in CI and restrict agents local. Release workflow not created in pack. S00-03 acceptance includes deliberately failing check and sanitized artifact, verify repo plan; S00-17 staging digest; REL-01 prod rights and approval.

Official references: https://docs.github.com/en/actions ; https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions ; https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches ; https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry .
