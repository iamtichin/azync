# REL-01 — Production data and release readiness

- Phase: release
- Status: NOT_STARTED
- Priority: Release / before real data
- Proposed implementer: Owner
- Prerequisites: S00-21
- Source gates: P08.15, P09.14, P08.16
- Affected paths (proposal): docs/security/, docs/operations/, release evidence, approved provider configs

## Objective and scope
Separate legal/privacy and source/provider rights review before any real data, choose production LLM/storage/email/KMS, retention/deletion policy, actual backup restore/recovery, store disclosures, signed Android artifact/device validation, full LV/A11Y/BRAND acceptance, human promotion of tested digest and plan enforcement.

## Acceptance criteria
No real data before rights, no unresolved critical security bugs, high severity reviewed time-limited exception or block, actual required release tests and human approval. Not Sprint00 exit requirement for synthetic feature development.

## Execution steps
1. Inspect AGENTS.md, baseline, open decisions and prerequisite evidence; stop if required dependency unaccepted. Confirm task scope, exact versions, fixture, budget and applicable original gate criteria (docs/poc/GATES.md and source Page08). Record NOT_RUN/BLOCKED for anything missing.
2. Plan narrow change and negative cases; ask owner before unresolved material decisions, external calls, paid resources, or changing shared schema/lockfiles.
3. Implement minimal experiment/harness; use actual approved commands on isolated synthetic environment. Do not broaden product scope.
4. Execute relevant checks; capture expected/actual per criterion, failure evidence, environment, limitations and rollback. Keep first failure. No fake passing status.
5. Prepare sanitized report/PR; owner reviews gate outcomes, not agent self-approval. Stop here until accepted.

## Deliverables
- Scoped source/config/test changes or documented decision (no production credentials).
- Reproduction commands, actual test/evidence files using docs/poc/EVIDENCE.md.
- Updated gate status (NOT_RUN until executed) and decision proposal, unresolved blockers.
- PR summary and reviewed human acceptance record.
