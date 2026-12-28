# AI Career Agent Research & Development — Offline Source Archive

> **Authority & Version Warning:** This directory is a verbatim offline archive of the 44 Space Pages exported via the authenticated connector (`2026-11-24` to `2026-11-28`, `Technology Stack v0.13`, `DC v0.1`, `Lean MVP v2.0`). It is a **source reference**, not a replacement for newer owner-approved repository decisions in [OPEN_DECISIONS.md](../../decisions/OPEN_DECISIONS.md), [BASELINE.md](../../architecture/BASELINE.md), [DESIGN_HANDOFF.md](../../design/DESIGN_HANDOFF.md) (including `Option C` Logo System `v1.2`), or accepted Sprint 00/01 deliverables. Exact source URLs and connector references are preserved only in `raw/` JSON and `inventory.json`.

## Coverage & Limitations
- **Pages captured:** `44 / 44` Pages (`next_cursor: null`), each with a full non-truncated body in `raw/pages/` and a readable offline Markdown copy in `pages/`.
- **Comments:** `44 / 44` current comment thread reads returned empty thread lists (`threads: []`, `truncated: false`).
- **Page files & local assets:** `4 / 4` accessible files across all `44` Pages (verified from `raw/assets.json` `3` connector receipts + supplemental `raw/browser-file-inventory.json` signed-in browser inspection of `Page actions > Files` on root + Pages `01–43`: `page 22` = `1` PNG, `page 38` = `1` HTML, `page 39` = `2` HTMLs, other `41` Pages = `0` files):
  - `agent-symbol-approved.png` (`668,534` bytes) — embedded below and in [22 Azync Brand Strategy & Visual Identity](pages/22-azync-brand-strategy-visual-identity.md)
  - `wireframe-v1.html` (`9,325` bytes) — [open local wireframe v1](assets/wireframe-v1.html) (referenced by [38 Azync Master Wireframe Specification and Review](pages/38-azync-master-wireframe-specification-and-review.md))
  - `wireframe-v2.1.html` (`14,176` bytes) — [open local wireframe v2.1](assets/wireframe-v2.1.html) (referenced by [39 Azync Master Wireframe Visual Review](pages/39-azync-master-wireframe-visual-review.md))
  - `wireframe-visual-review-previous.html` (`13,030` bytes) — [open local historical wireframe visual review](assets/wireframe-visual-review-previous.html) (additional historical file present in Page 39 `Page actions > Files` menu, absent from Page 39's current body)
- **Known coverage boundary:** Current accessible Space and Page file inventory is complete (`44` Pages, `4` files). Deleted files, version history, account-wide Library, and conversation-only files are outside this snapshot. *(Historical note: the initial connector-only pass saw a browser sign-in redirect before the owner logged in and the receiving agent completed the 44-page `Files` inspection.)*
- **S01-05 note:** This import supplies the verbatim Space Pages (including Pages `12–17`) as source input; `S01-05` mobile token/component reconciliation remains `NOT_RUN` and unaccepted.

## Approved Visual Reference (Inline)

![Azync Agent Symbol — Approved visual reference](assets/agent-symbol-approved.png)

## Archive Contents
- `raw/` — Immutable connector snapshots (`page-index.json`, `pages/*.json`, `comments.json`, `assets.json`) plus supplemental signed-in browser inspection receipt (`browser-file-inventory.json`).
- `pages/` — Offline-readable Markdown copies (`44` files) with remote links converted to label text, internal Space links rewritten to local `.md` files, PNG embedded locally, and HTML visualizations linked locally.
- `assets/` — Local copies of the `4` verified Page files (`agent-symbol-approved.png`, `wireframe-v1.html`, `wireframe-v2.1.html`, `wireframe-visual-review-previous.html`) with zero external dependencies.
- [inventory.json](inventory.json) — Machine-readable manifest with source IDs, titles, local paths, sequences, raw/readable SHA-256 checksums, and attachment receipts.
- [verify_archive.py](verify_archive.py) — Stdlib-only Python verification script.

## Page Index (44 Pages)

| # | Title | Local File | Sequence | Updated |
|---|---|---|---|---|
| 01 | AI Career Agent Research & Development | [00-ai-career-agent-research-development.md](pages/00-ai-career-agent-research-development.md) | 36 | 2026-11-28T22:09:15.106541Z |
| 02 | 01 Product Vision | [01-product-vision.md](pages/01-product-vision.md) | 6 | 2026-11-27T14:31:54.629332Z |
| 03 | 02 Market and Competitor Research | [02-market-and-competitor-research.md](pages/02-market-and-competitor-research.md) | 1 | 2026-11-25T09:35:19.799216Z |
| 04 | 03 Target Users and Pain Points | [03-target-users-and-pain-points.md](pages/03-target-users-and-pain-points.md) | 1 | 2026-11-25T09:34:44.456262Z |
| 05 | 04 Business Requirements | [04-business-requirements.md](pages/04-business-requirements.md) | 3 | 2026-11-27T13:19:42.156764Z |
| 06 | 05 AI Agent Capabilities | [05-ai-agent-capabilities.md](pages/05-ai-agent-capabilities.md) | 4 | 2026-11-27T14:32:08.356909Z |
| 07 | 06 MVP Scope | [06-mvp-scope.md](pages/06-mvp-scope.md) | 5 | 2026-11-27T14:32:26.992647Z |
| 08 | 07 Business Model | [07-business-model.md](pages/07-business-model.md) | 2 | 2026-11-27T13:19:55.745707Z |
| 09 | 08 Technical Research | [08-technical-research.md](pages/08-technical-research.md) | 21 | 2026-11-28T21:54:10.899904Z |
| 10 | 09 System Architecture | [09-system-architecture.md](pages/09-system-architecture.md) | 19 | 2026-11-28T21:54:15.555892Z |
| 11 | 10 Development Roadmap | [10-development-roadmap.md](pages/10-development-roadmap.md) | 11 | 2026-11-28T22:09:20.330633Z |
| 12 | 11 Decision Register and Open Questions | [11-decision-register-and-open-questions.md](pages/11-decision-register-and-open-questions.md) | 25 | 2026-11-28T21:54:04.162741Z |
| 13 | 12 UI Design Foundation and Native Experience | [12-ui-design-foundation-and-native-experience.md](pages/12-ui-design-foundation-and-native-experience.md) | 9 | 2026-11-25T16:32:16.769475Z |
| 14 | 13 Azync Design Guidelines | [13-azync-design-guidelines.md](pages/13-azync-design-guidelines.md) | 2 | 2026-11-26T19:40:49.243076Z |
| 15 | 14 Azync Design Tokens | [14-azync-design-tokens.md](pages/14-azync-design-tokens.md) | 0 | 2026-11-25T16:31:16.898784Z |
| 16 | 15 Azync Adaptive Component Specification | [15-azync-adaptive-component-specification.md](pages/15-azync-adaptive-component-specification.md) | 2 | 2026-11-26T19:40:57.430175Z |
| 17 | 16 Azync Accessibility and Localization Guidelines | [16-azync-accessibility-and-localization-guidelines.md](pages/16-azync-accessibility-and-localization-guidelines.md) | 0 | 2026-11-25T16:31:26.634928Z |
| 18 | 17 Azync Design Handoff for Coding Agents | [17-azync-design-handoff-for-coding-agents.md](pages/17-azync-design-handoff-for-coding-agents.md) | 5 | 2026-11-27T17:25:48.370671Z |
| 19 | 18 Azync Information Architecture & Content Hierarchy | [18-azync-information-architecture-content-hierarchy.md](pages/18-azync-information-architecture-content-hierarchy.md) | 1 | 2026-11-27T13:20:12.787327Z |
| 20 | 19 Azync Agent Experience & Navigation Architecture | [19-azync-agent-experience-navigation-architecture.md](pages/19-azync-agent-experience-navigation-architecture.md) | 3 | 2026-11-27T13:20:18.757050Z |
| 21 | 20 Azync Global Experience Guidelines | [20-azync-global-experience-guidelines.md](pages/20-azync-global-experience-guidelines.md) | 1 | 2026-11-27T13:20:25.574002Z |
| 22 | 21 Azync Master Sitemap & MVP Traceability | [21-azync-master-sitemap-mvp-traceability.md](pages/21-azync-master-sitemap-mvp-traceability.md) | 4 | 2026-11-27T13:20:29.726958Z |
| 23 | 22 Azync Brand Strategy & Visual Identity | [22-azync-brand-strategy-visual-identity.md](pages/22-azync-brand-strategy-visual-identity.md) | 1 | 2026-11-26T19:40:09.687355Z |
| 24 | 23 Azync Brand Guidelines & Asset Specification | [23-azync-brand-guidelines-asset-specification.md](pages/23-azync-brand-guidelines-asset-specification.md) | 1 | 2026-11-26T19:40:16.606307Z |
| 25 | 24 Azync Brand Production & Agent Handoff | [24-azync-brand-production-agent-handoff.md](pages/24-azync-brand-production-agent-handoff.md) | 1 | 2026-11-26T19:40:24.850677Z |
| 26 | 25 Azync User Journey and Authentication Flows | [25-azync-user-journey-and-authentication-flows.md](pages/25-azync-user-journey-and-authentication-flows.md) | 1 | 2026-11-27T13:21:00.592350Z |
| 27 | 26 Azync Career Profile Flows | [26-azync-career-profile-flows.md](pages/26-azync-career-profile-flows.md) | 1 | 2026-11-27T13:21:09.655799Z |
| 28 | 27 Azync Job Discovery and Matching Flows | [27-azync-job-discovery-and-matching-flows.md](pages/27-azync-job-discovery-and-matching-flows.md) | 2 | 2026-11-27T14:32:35.811441Z |
| 29 | 28 Azync AI Agent and Automation Flows | [28-azync-ai-agent-and-automation-flows.md](pages/28-azync-ai-agent-and-automation-flows.md) | 2 | 2026-11-27T14:32:44.081481Z |
| 30 | 29 Azync CV and Application Kit Flows | [29-azync-cv-and-application-kit-flows.md](pages/29-azync-cv-and-application-kit-flows.md) | 1 | 2026-11-27T13:21:32.340774Z |
| 31 | 30 Azync Application Tracking and Global Flows | [30-azync-application-tracking-and-global-flows.md](pages/30-azync-application-tracking-and-global-flows.md) | 1 | 2026-11-27T13:21:42.895128Z |
| 32 | 31 Azync Master User Flows and Validation | [31-azync-master-user-flows-and-validation.md](pages/31-azync-master-user-flows-and-validation.md) | 2 | 2026-11-27T13:22:01.926872Z |
| 33 | 32 Azync Screen Inventory Entry Jobs and Agent | [32-azync-screen-inventory-entry-jobs-and-agent.md](pages/32-azync-screen-inventory-entry-jobs-and-agent.md) | 1 | 2026-11-27T13:22:09.338307Z |
| 34 | 33 Azync Screen Inventory Workspace Profile and Global | [33-azync-screen-inventory-workspace-profile-and-global.md](pages/33-azync-screen-inventory-workspace-profile-and-global.md) | 2 | 2026-11-27T13:22:13.892383Z |
| 35 | 34 Azync Shared Surfaces States and Admin Inventory | [34-azync-shared-surfaces-states-and-admin-inventory.md](pages/34-azync-shared-surfaces-states-and-admin-inventory.md) | 1 | 2026-11-27T13:22:20.407002Z |
| 36 | 35 Azync Master Screen Inventory and Traceability | [35-azync-master-screen-inventory-and-traceability.md](pages/35-azync-master-screen-inventory-and-traceability.md) | 1 | 2026-11-27T13:22:30.815190Z |
| 37 | 36 Azync Lean MVP Scope and Product Requirements | [36-azync-lean-mvp-scope-and-product-requirements.md](pages/36-azync-lean-mvp-scope-and-product-requirements.md) | 3 | 2026-11-28T21:54:21.867026Z |
| 38 | 37 Azync Lean IA User Flows and Screen Inventory | [37-azync-lean-ia-user-flows-and-screen-inventory.md](pages/37-azync-lean-ia-user-flows-and-screen-inventory.md) | 3 | 2026-11-28T21:54:28.098931Z |
| 39 | 38 Azync Master Wireframe Specification and Review | [38-azync-master-wireframe-specification-and-review.md](pages/38-azync-master-wireframe-specification-and-review.md) | 2 | 2026-11-27T14:56:11.931851Z |
| 40 | 39 Azync Master Wireframe Visual Review | [39-azync-master-wireframe-visual-review.md](pages/39-azync-master-wireframe-visual-review.md) | 5 | 2026-11-27T17:26:27.758805Z |
| 41 | 40 Azync Consolidated Engineering Baseline | [40-azync-consolidated-engineering-baseline.md](pages/40-azync-consolidated-engineering-baseline.md) | 2 | 2026-11-28T22:09:24.813866Z |
| 42 | 41 Azync Domain Data and API Contracts | [41-azync-domain-data-and-api-contracts.md](pages/41-azync-domain-data-and-api-contracts.md) | 1 | 2026-11-28T21:54:46.201344Z |
| 43 | 42 Azync Master PoC and Acceptance Register | [42-azync-master-poc-and-acceptance-register.md](pages/42-azync-master-poc-and-acceptance-register.md) | 1 | 2026-11-28T21:54:52.339399Z |
| 44 | 43 Azync Sprint Planning and Agent Handoff | [43-azync-sprint-planning-and-agent-handoff.md](pages/43-azync-sprint-planning-and-agent-handoff.md) | 0 | 2026-11-28T22:08:48.233335Z |
