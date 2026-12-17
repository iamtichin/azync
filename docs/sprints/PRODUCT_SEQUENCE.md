# Post-PoC product delivery plan — provisional
Do not start a feature until its relevant P0 dependencies accepted and API/UX decisions reviewed. Sprint numbering/effort proposed, not committed. Estimate after S00-21.

| Sprint | Slice | Acceptance scope |
|---|---|---|
| [01](sprint-01/BACKLOG.md) | Entry, session, design system and minimal onboarding | LP-01/09; LV-01/20/21; auth/device security |
| 02 | Career Profile and Jobs DB feed | LP-02/03; LV-02/05/16; authorized reads/explicit saves |
| 03 | Genuine discovery + schedule, worker and notifications | LP-03/05/09/10; LV-03/04/07/17/18 |
| 04 | Matching and Agent conversation | LP-04/05; LV-06/18/19; context and stale handling |
| 05 | Adaptive CV + manual editor + actual PDF | LP-06/10; LV-08–12/16/19; assets approved before final UI |
| 06 | Application Kit, Saved/Applied tracker, Home | LP-07/08/09; LV-13–15/17; human-only apply |
| 07 | Integrated quality, internal operations, security/deletion, Android release preparation | LP-11/12; LV-20–22, all applicable flows; REL-01 gates |

Incremental vertical slices, not hard waterfall: observability/security/tests integrated from start, release gates not postponed until final day. Optional LF-17/SSE only after core and decision. Deferred scope remains deferred. Full acceptance suite and device checks grow each sprint; no claims of exact 3–4 month feasibility.
