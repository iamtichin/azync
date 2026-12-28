# Azync `/swarm` Playbook & Model Policy

> Standing workflow specification for parallel `/swarm <prompt>` sessions in `D:\azync`. Pre-authorized by the human owner (`2026-12-10`) via [AGENTS.md](../../AGENTS.md).

## 1. Trigger & Standing Authorization
When the human owner starts a turn with `/swarm <task or goal>`, the active Antigravity conversation switches into the **Swarm Coordinator** (`coordinator`) and automatically executes this playbook without asking for redundant model-selection approval:
1. Inspect available models and live quota via `swarm{action:"models", all:true}` before spawning workers.
2. Select and hot-switch worker models per **Section 2** (**non-Claude models only** unless the owner explicitly names another model in that `/swarm` prompt).
3. Spawn scoped execution worker(s), a cold-context independent `verifier` (`1` verifier per `2–4` workers), and `narrator` / `monitor` (`swarm_narrator` / `swarm_monitor` skills when present).
4. Keep **all safety & owner gates unchanged**: zero auto `git push`, zero `main` merge, zero `ACCEPTED` gate approval, zero live/paid provider calls without explicit approval (`paidProviderCalls: 0`).

---

## 2. Approved Role-to-Model Roster (No Claude Models)

| Role | Roster Name Pattern | Primary Model | Fallback on Quota / Capacity (`swarm model`) | Workspace Mode | Purpose |
|---|---|---|---|---|---|
| **Coordinator** | `coordinator` | Active UI model (recommended: `Gemini 4 Hydrogen (High)`) | `Gemini 4 Carbon (High)` | Host (`D:\azync`) | Intake, decomposition, shared files, merge/reconcile, final owner handoff |
| **Narrator & Monitor** | `narrator`, `monitor` | Omit `model` (inherits Coordinator model per `native_swarm`) | Coordinator fallback | `inherit` | Swarm UI Overview (`view.json`) & 3-minute stall watchdog |
| **Code Worker (Mobile / Android)** | `mobile-worker`, `s00-XX-mobile` | `Gemini 4 Hydrogen (Medium)` | `Gemini 4 Hydrogen (Low)` -> `Gemini 4 Carbon (Medium)` | `inherit` (max 1 mobile author in `D:\azync` to reuse `apps/mobile/build/` cache) | Flutter implementation, unit/widget tests, `pnpm mobile:bs:{test,smoke} -- --device 127.0.0.1:16384` (MuMu Player 12) |
| **Code Worker (Backend / Infra / Task)** | `backend-worker`, `s00-XX-worker` | `Gemini 4 Hydrogen (Medium)` | `Gemini 4 Hydrogen (Low)` -> `Gemini 4 Carbon (Medium)` *(escalate to `Hydrogen (High)` only if stuck after 2 fix rounds)* | `share` or `branch` (when running in parallel with another author) | NestJS/TS packages, Dockerfiles, scripts, integration tests |
| **Independent Verifier / Reviewer** | `verifier` | `Gemini 4 Carbon (High)` *(distinct model family from `Hydrogen (Medium)` implementers)* | `Gemini 4 Hydrogen (High)` -> `Gemini 4 Neon (High)` | `inherit` (read-only code inspection + verification checks) | Cold-context `ponytail-review` (correctness -> safety -> scale -> risky tests -> speed -> lean), rerun commands, write findings |
| **Research / Docs / Sync** | `researcher`, `docs` | `Gemini 4 Hydrogen (Low)` | `Gemini 4 Hydrogen (Medium)` -> `Gemini 4 Carbon (Low)` | `inherit` | Codebase discovery, evidence/log formatting, status synchronization |

**Strict Policy:**
- Match exact display/model ID strings returned by `swarm{action:"models", all:true}` and never select any `Claude` model.
- Check `quota_remaining` before `add`; if a `waiting` member hits quota or capacity exhaustion, run `swarm{action:"model", name, model}` to switch it cleanly preserving conversation history (never `kill` and re-`add` for quota), and inform the owner of the switch.

---

## 3. Coordinator & Workspace Rules (`D:\azync`)

1. **Coordinator does NOT write product code:** Technical edits, research, builds, tests, and review fixes go to workers (`Do not do the work`). Keep Coordinator turns short so the user is never blocked.
2. **Exclusive Coordinator ownership of shared files:** Never allow two parallel workers to edit shared coordination or manifest files simultaneously:
   - `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`
   - `packages/database/src/schema.ts`, `packages/database/drizzle/*`
   - `packages/contracts/src/*`
   - `docs/poc/gate-register.json`, `docs/sprints/sprint-00/backlog.*`, `docs/execution/*`
   Either assign these to a single sequential worker or integrate them centrally in Coordinator.
3. **Workspace hygiene & safe `kill`:**
   - Give parallel code authors `workspace: "share"` (working copy sharing `.git`) or `"branch"` (isolated clone), except at most one mobile worker staying on `"inherit"` in `D:\azync` to preserve the warm Android Gradle/`apps/mobile/build/` cache.
   - `kill` permanently deletes a worker's `share`/`branch` workspace: **always verify its commits/changes are merged or cherry-picked into the target task branch before calling `kill`**. Never use `kill` as a pause (`waiting` costs 0 tokens).
4. **15.4 GB Host RAM Serialization:** Do not run heavy Docker Compose / Testcontainers integration suites and the Windows Android emulator (MuMu Player 12 / BlueStacks 5 / MEmu) simultaneously across parallel workers. Sequence heavy runs via `@mention` handoffs on the board.

---

## 4. Execution Lifecycle & Board Protocol

### Turn 1 Startup (No `post_message`/`read_board`/`swarm_wait` Yet)
1. Call `swarm{action:"title", title:"<short task goal>"}`.
2. Call `swarm{action:"models", all:true}` to verify available non-Claude models and live quota.
3. Load `swarm_pane` skill and add workers + `verifier` + `narrator` (if `swarm_narrator` is in skill list) + `monitor` (if `swarm_monitor` is in skill list). Create `plan.json` under `<appData>/brain/<conversation-id>/.system_generated/swarm/plan.json`.
4. End Turn 1 immediately after briefing all initial members and print the `open_board` value on its own line. (`post_message`, `read_board`, and `swarm_wait` arrive on Turn 2.)

### Cold-Start Public Brief Template
Every worker starts cold with zero access to the Coordinator's prior chat and briefs are visible to all swarm members:
- **Ownership:** Exact files/directories/branch owned + explicit **Do NOT touch** paths.
- **Inputs:** Task card (`docs/sprints/sprint-00/tasks/<ID>.md`), `GATES.md`, `CONVENTIONS.md`, and exact caller/schema paths to inspect first.
- **Constraints:** `Ponytail full`, reuse repo packages/pinned deps, `0` new external deps without Coordinator/owner approval, `paidProviderCalls: 0`, tag trade-offs with `shortcut: <limit>, <when to upgrade>`.
- **Verification:** Exact commands required before posting `[done]` (no claims without post-edit execution).
- **Board Routing:** Peer-to-peer handoffs route **`worker -> @verifier`** directly without waking `@coordinator` on intermediate steps. Verifier starts **cold** (never pass `fork` from an implementer!), reviews diff + connected callers beyond the diff + reruns checks, and posts findings back to `@<worker>` or `@coordinator [done]` when clean. Always cite board messages by **`#seq`** (never copy-paste prior reports).

### Channels, Interruptions & Completion
- **Channels:** Create topic channels (`#backend`, `#mobile`, `#infra`) via `swarm{action:"channel", op:"create"}` only when `>= 2` substantial independent lanes run concurrently, keeping `main` strictly for cross-area coordination and final deliverables.
- **Server Restart Recovery:** If a server restart stops subagents/background tasks, immediately post `@monitor resume` and revive any `stopped` worker needed.
- **Clean Shutdown:** Verify all worker diffs are landed on the task branch, run final post-merge checks (`pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`), update `docs/execution/*` and `poc-results/<task-id>/` (`decision: "PENDING"`), post one board line `[done] <summary>` (no `@mention`, letting `monitor` go dormant), and return a concise PR-ready summary for human owner review.
