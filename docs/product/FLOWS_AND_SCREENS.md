# Lean IA — implementation reference
| LF | Behavior |
|---|---|
| LF-01 | Email/password entry, verified session/recovery; logout clears private access, not schedule |
| LF-02 | Minimal progressive onboarding, skip and checkpoint, no auto AI |
| LF-03 | Explicit profile save, one goal, linked evidence, CV unchanged |
| LF-04 | Shared DB feed/filter/details/source/save, no external search on refresh |
| LF-05 | Authorized discovery → plan → permitted source read → evidence/dedup → match → actual outcome |
| LF-06 | Evidence matching and skill gap, unknown != gap, stale refresh |
| LF-07 | Scope/consent, daily schedule + manual, pause/revoke fences |
| LF-08 | Basic chat/new/history, task context, typed messages and true progress |
| LF-09 | Exact approval, common quota, usage/run history, bounded retry |
| LF-10 | Template, capacity, Profile reuse, manual/AI CV editor, explicit save/PDF |
| LF-11 | Adaptive meaningful gaps, typed questions, edit/skip/stop, safe fallback, no hidden profile writes |
| LF-12 | Job Kit, approval, reusable CV builder, 5 deliverables, review/export/copy |
| LF-13 | Saved/Applied explicit, actual date/docs, human external submission |
| LF-14 | Simple Home, notifications incl actual zero/partial/fail, auth deep link |
| LF-15 | VI/theme/push/account privacy/deletion, no subscription |
| LF-16 | Protected internal masked execution/usage/audit lookup |
| LF-17 | Optional permitted URL import only after core; not substitute search |

| Screen ID | Family |
|---|---|
| LS-E01 | Access and sign in |
| LS-E02 | Registration/verification |
| LS-E03 | Onboarding |
| LS-E04 | Account recovery |
| LS-H01 | Home |
| LS-J01 | Job feed/search |
| LS-J02 | Job detail/match |
| LS-A01 | Agent chat |
| LS-A02 | Chat history |
| LS-A03 | Agent management |
| LS-A04 | Agent setup/criteria |
| LS-A05 | Execution history |
| LS-A06 | Execution detail |
| LS-W01 | Workspace CV library |
| LS-W02 | CV creation/dynamic interview |
| LS-W03 | Shared CV editor and preview |
| LS-W04 | Application kits |
| LS-W05 | Kit detail/preparation |
| LS-W06 | Saved/Applied tracker |
| LS-W07 | Application record |
| LS-P01 | Profile hub |
| LS-P02 | Basics and goal |
| LS-P03 | Skills/evidence |
| LS-P04 | Projects |
| LS-P05 | Experiences |
| LS-P06 | Account/settings |
| LS-N01 | Notification center |

Five root destinations: Home, Jobs, Agent (chat), Workspace, Profile. Detail/modal/focus tasks preserve origin and native back. No separate admin or payment tab. Each screen: intent, entry/exit, owned data, state variants, actions, approval, back/unsaved guard, semantics and test IDs. See original Page37/38 for exact layouts. Not every screen gets implemented in Sprint00.
