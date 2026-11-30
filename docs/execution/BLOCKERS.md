# Blockers

Updated: `2026-12-01` (Asia/Saigon). `S00-01` remains `REVIEW`; all gate decisions remain `PENDING` until owner acceptance.

| ID | Task / Gate | Status | Evidence and next action |
|---|---|---|---|
| `B-01` | `S00-01` / `P09.2`; later `S00-03` | `CLOSED_FOR_S00-01` | Linux AMD64 Node/TS/unit/ESM and Flutter 3.47.7 analyze/widget/Android debug build passed in separate containers ([Node log](../../poc-results/S00-01/logs/linux-amd64-node-redacted.txt), [Flutter log](../../poc-results/S00-01/logs/linux-amd64-flutter-android-redacted.txt)). GitHub CI workflow belongs to `S00-03`; a Linux Android emulator is not required by its current task card. macOS permanently removed. |
| `B-02` | `S00-01` / `P09.1`; later `S00-02` | `CLOSED_FOR_S00-01` | PostgreSQL 18.7 server and candidate `pg@8.23.1` / `drizzle-orm@0.45.4` runtime smoke passed on synthetic DB ([log](../../poc-results/S00-01/logs/pg-drizzle-smoke-redacted.txt)). Drizzle Kit migration, roles, persistence and O-02 approval remain for `S00-02` / owner. |
| `B-03` | `S00-01` / `P10.3` | `CLOSED_BY_OWNER_SCOPE` | Owner excluded API 36 quick-boot on `2026-12-01`. Historical stall/cause remain documented as `NOT_VERIFIED` ([log](../../poc-results/S00-01/logs/android-quick-boot-repro-redacted.txt)); selected LDPlayer 9 and cold-boot API 36 integration passed. No quick-boot reliability claim. |
| `B-04` | `S00-01` / `P09.1` | `OPEN` (`PARTIAL`) | Flutter 3.47.7 pinned and checked on Windows/Linux; candidate versions and PostgreSQL/pg/Drizzle pins still require owner O-02 approval. Owner may record conditional S00-01 acceptance with this partial gate explicitly carried into S00-02/S00-03; do not relabel execution as complete without new evidence. `S00-03` will install the toolchain in real CI. |
| `B-05` | `S00-02`, `S00-03` | `OPEN` | Downstream tasks remain gated on owner acceptance of S00-01 ([dependencies](../sprints/sprint-00/DEPENDENCIES.md)). |
| `B-06` | `S00-01` independent review | `OPEN` | Separate reviewer found evidence anchor, reproducibility, source-SHA and diff-check issues (`IR-11`..`IR-14` in [agent-review.md](../../poc-results/S00-01/agent-review.md)). Remediation is recorded after successful Linux/pg reruns, but reviewer has not rechecked it because owner requested a pause. Re-review before presenting owner acceptance. |
