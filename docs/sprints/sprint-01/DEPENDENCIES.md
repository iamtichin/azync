# Sprint 01 dependency graph

Topological waves for Sprint 01 (`Entry, session, design system and minimal progressive onboarding`). Prerequisite `S00-21` is `DONE` / `ACCEPTED` on `main` (`a794ad4`). Wave `01.1` tasks `S01-01` and `S01-02` own strictly disjoint file trees (`packages/{contracts,database}` + `apps/api` vs `apps/mobile`) so two code workers may run in parallel without shared contract/migration/lockfile collisions.

| Wave | Eligible tasks | File ownership boundary |
|---|---|---|
| 01.1 | `S01-01`, `S01-02` (parallel) | `S01-01`: `packages/{contracts,database}/`, `apps/api/`, `tests/{unit,security,integration}/` \| `S01-02`: `apps/mobile/{assets,android,lib/core,lib/features/shell,test}/` |
| 01.2 | `S01-03` | `apps/mobile/lib/{core/contracts,core/network,core/router,features/auth,features/onboarding,features/settings}/`, `tests/fixtures/mobile/` |
| 01.3 | `S01-04` | `tests/integration/s01-04-*.spec.ts`, `apps/mobile/{test/goldens,test/s01_*,integration_test}/`, `docs/sprints/sprint-01/EXIT_GATE.md`, `poc-results/S01-04/` |
| 01.S (event-triggered) | `S01-05` (`BLOCKED` until Owner sends Space Pages `12–17`; non-blocking for `S01-03`/`S01-04`, carries forward to Sprints `02–07` if still pending) | `docs/design/*.md`, `docs/SOURCE_MAP.md`, `apps/mobile/lib/core/{theme,widgets,brand,l10n}/`, `apps/mobile/test/` |

```mermaid
flowchart TD
  S00_21["S00-21 Sprint 00 Exit Gate (DONE)"]
  S01_01["S01-01 Backend Entry, Session & Onboarding API"]
  S01_02["S01-02 Modern Intelligence Design System, Option C Brand, Adaptive Seams & 5-Tab Shell"]
  S01_03["S01-03 Mobile Auth, 6-Step Onboarding & Account Settings"]
  S01_04["S01-04 E2E Acceptance (LV-01/20/21), Goldens & BlueStacks Verification"]
  SPACE["Owner Delivers Space Exports (Pages 12-17)"]
  S01_05["S01-05 Space Design Authority Ingestion & Android/iOS Adaptive Reconciliation"]

  S00_21 --> S01_01
  S00_21 --> S01_02
  S01_01 --> S01_03
  S01_02 --> S01_03
  S01_03 --> S01_04
  S01_02 --> S01_05
  SPACE -. "unblocks whenever delivered (Sprint 01 or 02-07)" .-> S01_05
  S01_05 -. "feeds final goldens if delivered before S01-04" .-> S01_04
```
