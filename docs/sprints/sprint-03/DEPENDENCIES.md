# Sprint 03 dependency graph

Topological waves for Sprint 03 (`Local AI Gateway, Public ATS/VN Discovery, Evidence Matching and Populated Homepage LS-H01`) leading directly into the **`2027-01-18` Assignment Milestone**. Wave `03.1` tasks `S03-01` and `S03-02` own strictly disjoint file trees so two code workers can run in parallel without shared file collisions.

| Wave | Eligible tasks | File ownership boundary |
|---|---|---|
| 03.1 | `S03-01`, `S03-02` (parallel) | `S03-01`: `packages/{ai-runtime,job-discovery,contracts,database}/`, `apps/api/`, `tests/{unit,security,integration,fixtures/jobs}/` \| `S03-02`: `apps/mobile/{lib/core/l10n,lib/features/home,lib/features/jobs,test}/` (`0` edits to `mobile_contracts.dart`) |
| 03.2 | `S03-03` | `apps/mobile/lib/{core/contracts,core/router,features/home,features/jobs}/`, `apps/mobile/test/`, `tests/fixtures/mobile/contracts_fixtures.json` |
| 03.3 | `S03-04` | `tests/integration/s03-04-*.spec.ts`, `apps/mobile/{test/goldens,test/s03_*,integration_test}/`, `docs/sprints/sprint-03/EXIT_GATE.md`, `poc-results/S03-04/` |

```mermaid
flowchart TD
  S02["Sprint 02 Exit Gate (Career Profile + DB Jobs Read + Live Loopback)"]
  S03_01["S03-01 Local Qwen3-4B Gateway, Public ATS/VN Discovery, Migration 0012 & GET /home API"]
  S03_02["S03-02 Mobile Homepage (LS-H01) & LS-J02 Evidence Match UI Shells"]
  S03_03["S03-03 Freezed Contract Sync & LS-H01 + Manual Scan + Match Integration"]
  S03_04["S03-04 Jan-18 Assignment Milestone E2E (MuMu Player 12 + PG 18.7 + Local Qwen3-4B)"]

  S02 --> S03_01
  S02 --> S03_02
  S03_01 --> S03_03
  S03_02 --> S03_03
  S03_03 --> S03_04
```
