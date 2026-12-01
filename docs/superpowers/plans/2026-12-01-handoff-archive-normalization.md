# Handoff Archive Documentation Normalization Implementation Plan

> **For agentic workers:** Follow `AGENTS.md` and `docs/engineering/AGENT_WORKFLOW.md`; the implementer is `agy` with Gemini 4 Hydrogen (Medium).

**Goal:** Make the live documentation explain the dated `Azync_Final_Handoff/` archive and point readers to current project state without changing decisions or evidence.

**Architecture:** Treat the ignored archive as a read-only historical source. Keep current task/gate state in the live execution and register files; use short pointers rather than copying the 44-page index or duplicating status tables.

**Tech Stack:** Markdown and existing `tools/validate_handoff.py`.

**Spec:** `Azync_Final_Handoff/START_HERE.md`, `Azync_Final_Handoff/06-unpacked-reference-docs/Workflow-update-v0.1/APPLY.md`, live `docs/SOURCE_MAP.md`, and owner-approved `poc-results/S00-01/owner-acceptance.md`.

## Global Constraints

- Do not modify or commit `Azync_Final_Handoff/`; it is ignored and dated 2026-11-30.
- Preserve S00-01 `DONE`, its four `ACCEPTED` gates, O-02 scoped approval, and S00-02 `NOT_STARTED`.
- Do not import historical platform assignments, macOS requirements, old `NOT_RUN` registers, or old S00-01 `REVIEW` status.
- Do not browse private Space pages or treat their index as a full text export.
- No application code, dependencies, migrations, CI or product scope changes.

## Review Focus

- A new agent reading the archive must recognize its 2026-11-30 status as historical.
- The 44-page index must not be described as 44 exported pages.
- Design images and wireframes must remain references, not production assets or behavior proof.
- Current S00-01 acceptance and S00-02 readiness must remain consistent across entry points.
- Links must resolve without making ignored local files required for a fresh clone.

### Task 1: Source authority and entry point

**Files:** `README.md`, `docs/SOURCE_MAP.md`.

- [x] Add a concise archive note: inventory, date, authority, missing Page bodies, and the current-state pointers.
- [x] Check the two files for contradictory instructions or broken links.

### Task 2: Historical readiness note

**File:** `HANDOFF_STATUS.md`.

- [x] Recast its old S00-01 statements as a dated historical snapshot and link to current execution/acceptance records.
- [x] Verify it no longer presents `REVIEW/PENDING` as the live state.

### Task 3: Evidence, review, checkpoint

**Files:** `docs/execution/{CURRENT_TASK,PROJECT_STATUS,HANDOFF,BLOCKERS}.md` as needed; `poc-results/DOC-HANDOFF/agy-review.md`.

- [x] Record exact changed paths and checks; write `SELF_REVIEW` with model observed, archive findings and remaining limits.
- [x] Run `python tools/validate_handoff.py`, `git diff --check`, and a targeted status/link audit; retain S00-01/S00-02 state.
- [x] Complete independent review and local checkpoint; no push or merge.
