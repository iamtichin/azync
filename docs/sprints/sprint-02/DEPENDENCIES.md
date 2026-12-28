# Sprint 02 dependency graph

Topological waves for Sprint 02 (`Career Profile, DB-first Jobs read foundation and live Mobile-to-API wiring`). Sprint 01 prerequisites (`S01-01`–`S01-05`) are `DONE` / `ACCEPTED` on `main` (`e3a9853`, PR `#60`). Wave `02.1` tasks `S02-01` and `S02-02` own strictly disjoint file trees so two code workers can execute in parallel without contract, migration, or lockfile collisions.

| Wave | Eligible tasks | File ownership boundary |
|---|---|---|
| 02.1 | `S02-01`, `S02-02` (parallel) | `S02-01`: `packages/{contracts,database}/`, `apps/api/`, `tests/{unit,security,integration}/` \| `S02-02`: `apps/mobile/{android,lib/core/network,lib/core/l10n,lib/features/profile,lib/features/jobs,test}/` (`0` edits to `mobile_contracts.dart`) |
| 02.2 | `S02-03` | `apps/mobile/lib/{core/contracts,core/router,features/profile,features/jobs}/`, `apps/mobile/test/`, `tests/fixtures/mobile/contracts_fixtures.json` |
| 02.3 | `S02-04` | `tests/integration/s02-04-*.spec.ts`, `apps/mobile/{test/goldens,test/s02_*,integration_test}/`, `docs/sprints/sprint-02/EXIT_GATE.md`, `poc-results/S02-04/` |

```mermaid
flowchart TD
  S01["Sprint 01 Exit Gate (DONE, PR #60 e3a9853)"]
  S02_01["S02-01 Backend Career Profile CRUD, Migration 0011 & DB Jobs Read/Save API"]
  S02_02["S02-02 Mobile Loopback Config & Profile (LS-P01..05) / Jobs (LS-J01..02) UI Shells"]
  S02_03["S02-03 Freezed Contract Sync & Profile + Jobs Repository/Router Integration"]
  S02_04["S02-04 E2E Acceptance (LV-02/05/16), Dual-OS Goldens & Live MuMu adb-reverse Verification"]

  S01 --> S02_01
  S01 --> S02_02
  S02_01 --> S02_03
  S02_02 --> S02_03
  S02_03 --> S02_04
```
