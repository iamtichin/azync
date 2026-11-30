# Lean acceptance traceability

Source Page37 and Page42. All tests NOT_RUN. E2E labels organize future product acceptance; PoCs verify slices, not all product flows.

| ID | Expected behavior | Evidence suite |
|---|---|---|
| LV-01 | Skip nonessential onboarding; no auto-run | E2E-01/02, F |
| LV-02 | Jobs refresh DB-only | E2E-03, P01/02 |
| LV-03 | Authorized scheduled genuine discovery + provenance + actual notification | E2E-05, P01/02/04/06 |
| LV-04 | Blocked source no bypass/fabrication; explicit outcome | P02/P08.11 |
| LV-05 | Confident dedup, expired preserved | P01/02, DB |
| LV-06 | Missing evidence unknown, no fake match % | P03/P07.7 |
| LV-07 | Pause future, manual until revoke | P04/P08.10 |
| LV-08 | Standalone CV sufficient, no repeated questions, editable | P03/P05/E2E-07 |
| LV-09 | Adaptive gaps, answer/skip/stop, no invention | P03/F04/P07.7 |
| LV-10 | Different contexts produce different question content/order | P03/GW06 |
| LV-11 | Unsupported form rejected, fallback/answers safe | P03/F04/P08.9 |
| LV-12 | Capacity before generation; no unconfirmed overwrite | P04/P05 |
| LV-13 | Kit 5 deliverables, approval, no apply | E2E-08/P03/P05/P08.8 |
| LV-14 | Open source/copy email does not mark Applied or send | E2E-08/P08.8 |
| LV-15 | Explicit applied, actual date/docs unknown allowed | E2E-08 tracker |
| LV-16 | Profile edit does not change saved CV; stale matching | DB/E2E-06/07 |
| LV-17 | Push denied/zero/partial/fail distinguished | P06/E2E-05 |
| LV-18 | Stale approval/retry/quota no duplicate/hidden write | P04/P08.2/10 |
| LV-19 | Injection no arbitrary UI/tool bypass/leak | P03/P08.8/9/11/13 |
| LV-20 | Android text/back/keyboard/theme/five destinations | F09/P10.7/13/A11Y/UI/BRAND |
| LV-21 | Signout vs deletion, revoke/remove access | Auth/F03/P06.3/P08.7/12 |
| LV-22 | Protected operator masked logs/cost/audit | P07.2/4/5/P08.3/13 |

E2E-01 auth/recovery; 02 onboarding/profile; 03 browse/save jobs; 04 manual discovery; 05 scheduled discovery and notification; 06 matching/stale; 07 adaptive CV save/PDF; 08 kit/human apply/tracker; 09 quota/approval/revoke; 10 logout/switch/delete. Original A11Y-01–12, UI-01–13, BRAND-01–12 exact criteria remain source authority. No full product E2E before feature exists.
