**CURRENT — Final Product Design Handoff v2.1 (28/11/2026).** User bỏ qua High-fidelity; dùng Wireframe v2.1 + Design Foundation v1.0 + Brand v1.1 + Lean MVP 36/37, kiểm tra UI trên Flutter. Phần v1.0 bên dưới là foundation/lịch sử; mục Final Product Design Handoff v2.1 cuối Page kiểm soát mọi xung đột scope, sequencing và readiness.

**Design Specification v1.0 · 25/11/2026 · Azync — AI Career Agent.** Các quyết định đã chốt là ràng buộc; numeric tokens v0.1 là baseline cần validation, không phải thông số nghiệm thu cuối. Không thay đổi MVP, chưa thiết kế screen hoặc chọn stack. Nguồn nghiên cứu: [12 UI Design Foundation and Native Experience](12-ui-design-foundation-and-native-experience.md).

# Workflow và authority

Solo developer + Coding Agents; Android trước, iOS sau. Đọc Page 13 trước mọi UI task; Page 14 là nguồn token, 15 là component spec, 16 là quality gates. Đối chiếu Product Vision, Business Requirements, AI Agent Capabilities, MVP Scope, Decision Register trước khi thêm nghiệp vụ. Không chọn stack, không implement từ mockup minh họa, không tự suy đoán TBD.

# Agent Requirements

UI-01 — Đọc Design Guidelines trước khi triển khai UI.

UI-02 — Kiểm tra Component Catalog trước khi tạo component.

UI-03 — Không tự đổi brand identity.

UI-04 — Không hardcode design tokens.

UI-05 — Sử dụng Localization Configuration.

UI-06 — Hỗ trợ Light/Dark cho mọi component.

UI-07 — Kiểm tra Android/iOS variants.

UI-08 — Tôn trọng OS text scaling.

UI-09 — Không tạo hiệu ứng ngoài motion guidelines.

UI-10 — Không mở rộng Glass Effect.

UI-11 — Kiểm thử states và accessibility.

UI-12 — Báo cáo ngoại lệ, xin duyệt thay đổi quy chuẩn.

UI-13 — Không tự mở rộng MVP.

# Definition of Done

- Tuân thủ Design Tokens và Component Specification

- Không hardcode thông số thiết kế/UI strings

- Light/Dark đúng

- Đầy đủ states phù hợp

- Android/iOS đúng chiến lược

- Contrast và touch target đạt tiêu chí

- Screen reader và text scaling

- Không overflow với nội dung dài

- Reduce Motion theo OS

- Material fallback khi cần

- Specimen và kiểm thử trong Component Catalog

- Không gây regression

# Config và Catalog

Single Source of Truth: chia file config theo nhóm Colors/Themes, Typography, Spacing, Layout/Breakpoints, Shape, Sizing, Iconography, Elevation/Materials, Motion và Platform Overrides. Component tham chiếu primitive → semantic → component token; không lặp mã HEX, font size, radius, spacing hoặc thông số tương tác trực tiếp trên từng screen/component. Light/Dark và platform override chỉ thay đổi giá trị cần thiết; tránh duplication. Thay đổi token tại nguồn phải được phản ánh nhất quán ở component phụ thuộc. Đề xuất kiểm tra token usage và regression khi handoff. Tên file, format, folder, Flutter integration và công cụ chưa chọn; không mặc định remote config hay Admin theme editor. Các token v0.1 vẫn cần kiểm thử thiết bị thật và accessibility.

Catalog kiểm tra từng component độc lập, Light/Dark, Android/iOS, applicable states, text scale/locale, focus/semantics, touch target, reduced motion, glass fallback và nội dung dài. Mỗi component có purpose, token aliases, variants, state rules, platform behavior, accessibility, do/don't và acceptance test. Dùng centralized configs, không hardcode giá trị lặp. Catalog là yêu cầu development, công cụ/package TBD. Không thêm feature mới chỉ vì component xuất hiện trong inventory.

# Change control

Mỗi thay đổi có version, changelog, lý do, tác động, kết quả validation và quyết định duyệt. Numeric baseline v0.1 cho phép tinh chỉnh sau test; nếu thay đổi ràng buộc đã chốt phải xin duyệt. Khi tài liệu mâu thuẫn hoặc thiếu thông tin, báo TBD, không tự sửa nghiệp vụ.

# Handoff export (đề xuất)

Khi research hoàn tất, xuất Markdown theo từng Page, README/index, source links, decision register, changelog và agent instructions để đưa vào repository. Có thể đóng gói ZIP; chưa xuất bộ đầy đủ tại bước này. Không coi tài liệu là source code hay kiến trúc hoàn chỉnh. Tên file instruction, config format, folder structure và tooling chọn sau.

# Brand Handoff v1.0

Đọc Page 22–24 và tuân thủ BRAND-01–BRAND-12; manifest, approval và versioning bắt buộc. Brand Guidelines v1.1 (27/11/2026) đã chốt; AZ Fusion master/launcher, semi-custom Be Vietnam Pro wordmark, tagline Your career, in sync. Agent Symbol đã được user duyệt theo ảnh PNG tham chiếu tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md): đầu robot tối giản, shell trắng, visor graphite, hai mắt tím, mảng tím nổi bật với monogram AZ trắng. Không còn ràng buộc Hero Crest hoặc cảm hứng nhân vật game. Hình ảnh đã duyệt về nhận diện; vector production, chuẩn hóa màu theo token, monochrome/micro glyph và kiểm thử 16–28 logical units vẫn TBD. Không tự biến đổi master logo hoặc redraw Agent ngoài approval. Floating Agent và Chat Avatar dùng approved robot glyph, không dùng AZ Fusion độc lập; primary colors, 64/28/24 baseline, label/selected semantics, native behavior và IA giữ nguyên. Static logo, status riêng. Production assets/validation/legal clearance chưa hoàn thành; hoàn thiện trước High-fidelity UI. User Journey & User Flows tiếp theo.

- [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)

- [23 Azync Brand Guidelines & Asset Specification](23-azync-brand-guidelines-asset-specification.md)

- [24 Azync Brand Production & Agent Handoff](24-azync-brand-production-agent-handoff.md)

# Screen Inventory reference

Screen Inventory v1.0 — hoàn tất ở cấp tài liệu theo ủy quyền user (Đề xuất): 44 mobile logical screen families (37 core-related/4 S/3 G-TBD), 8 Web Admin families (4 core/3 S/1 C), 13 overlay patterns, 10 system/external surfaces, 9 background responsibilities và 12 shared states. 84 unique surface IDs; 88/88 User Flows, 83/83 MoSCoW items (W excluded), 34 existing VAL scenarios mapped. Không đồng nghĩa số route/artboard/implementation hoặc test passed. 5 destinations, User Flows v1.0, IA v1.0, Design Foundation v1.0, Brand Guidelines v1.1 và MoSCoW không đổi. Wireframe Design tiếp theo, theo 6 batches tại [35 Azync Master Screen Inventory and Traceability](35-azync-master-screen-inventory-and-traceability.md). Brand production trước high-fidelity, source feasibility vẫn gate sớm; không chọn tech stack.

# Final Product Design Handoff v2.1

**Decision (28/11/2026):** User bỏ qua High-fidelity UI và Interactive High-fidelity Prototype. Wireframe v2.1 là baseline bố cục; UI refinement thực hiện trên Flutter. Không coi prototype là app đã kiểm thử. Onboarding sáu bước được duyệt riêng; không suy diễn thành visual approval toàn app. Technical feasibility vẫn là gate trước khóa stack/architecture và triển khai nghiệp vụ phụ thuộc.

## Authority và tài liệu bắt buộc

| Phạm vi | Nguồn chính thức |
|---|---|
| Product scope | [36 Lean MVP](36-azync-lean-mvp-scope-and-product-requirements.md) |
| Flows, screen IDs, acceptance | [37 Lean IA](37-azync-lean-ia-user-flows-and-screen-inventory.md) |
| Layout và onboarding | [38 Wireframe Specification](38-azync-master-wireframe-specification-and-review.md) |
| Visual reference | [39 Wireframe v2.1](39-azync-master-wireframe-visual-review.md) |
| Visual system | [13 Guidelines](13-azync-design-guidelines.md), [14 Tokens](14-azync-design-tokens.md), [15 Components](15-azync-adaptive-component-specification.md), [16 Accessibility](16-azync-accessibility-and-localization-guidelines.md) |
| Brand | [22 Reference](22-azync-brand-strategy-visual-identity.md), [23 Guidelines](23-azync-brand-guidelines-asset-specification.md), [24 Production](24-azync-brand-production-agent-handoff.md) |
| Feasibility and unresolved decisions | [08 Research](08-technical-research.md), [11 Register](11-decision-register-and-open-questions.md) |

Authority phân theo domain, không lấy Page mới nhất ghi đè mọi thứ. Scope 36/37 và quyết định user mới hơn kiểm soát nghiệp vụ; 13–16 và 22–24 kiểm soát visual; 38 kiểm soát bố cục/hành vi chi tiết nếu không mâu thuẫn scope; 39 chỉ minh họa. Full MVP, 44 mobile/8 Admin, Stretch, English Should cũ là lịch sử; Lean VI only, LF-17 conditional, không mở rộng. Không sao chép HTML prototype. Nếu mâu thuẫn chưa được giải quyết, ghi issue và dừng phần liên quan, tiếp tục phần độc lập.

## Screen implementation matrix

| Screen family | Flow | Handoff trọng tâm |
|---|---|---|
| E01/E02/E04 | LF-01 | Session, login/register/verify/recovery, generic errors, link expiry, no Guest |
| E03 | LF-02 | 6 bước đã duyệt, optional skip, checkpoint, explicit Agent consent, push riêng |
| H01/N01 | LF-14 | Real run outcomes, zero/partial/fail, safe deep links, not duplicate feed |
| J01/J02 | LF-04/06/12/17 | DB search/filter, canonical save, source status + provenance, evidence vs unknown, original source human only |
| A01/A02 | LF-08/09/11 | Chat composer, context, history/new/delete; forms only scoped CV; no implicit execution |
| A03/A04 | LF-07/09 | Real authorization, daily schedule, Run Now, pause/resume/revoke, criteria separate from Profile |
| A05/A06 | LF-05/09 | Actual run stages/errors/results, bounded retry, no fabricated logs |
| W01/W02/W03 | LF-10/11/12 | Capacity, 2 fixed templates, manual/AI approval, adaptable forms, edit/preview/save/PDF/overwrite |
| W04/W05 | LF-12/13 | Shared CV flow, five Kit outputs, explicit consent/review, no automatic send |
| W06/W07 | LF-13 | Saved/Applied canonical state, actual confirmation/date/docs, unknown allowed |
| P01/P02/P03/P04/P05 | LF-03/15 | One goal, evidence/projects/experience, explicit save, no silent sync |
| P06 | LF-01/15 | System/Light/Dark per device, VI, push, privacy/delete/signout |
| Internal only | LF-16 | Protected observability, not a mobile route nor Admin UI |

27 logical families; 35 illustrative artboards including 8 variants. Not route count. Prefix LS- as in Page37. LF-17 optional. Every feature task must reference canonical LS/LF/LV IDs. No separate implementation count implied.

## App shell and state contract

Five destinations; Agent center 64/28/24 proposed pending constraints validation. Separate tab histories, preserve scroll/form state; focus tasks hide nav; keyboard must not overlap composer or CTA. Back returns origin, unsaved confirm, accessible fallback retains five destinations. Native system surfaces. Deep link must check session/onboarding/access/existence; safe fallback, no implicit writes. Root, Detail, Focused Task, Conversation patterns. Onboarding Welcome → Career Goal → Career Context → Meet Agent → Notifications → Ready; skip nonessential, return from Agent setup, no compulsory push. 

Every applicable data surface defines initial loading, refresh with content retained, empty vs filtered no results, offline/error/retry, restricted, quota, unavailable/stale/partial, success and unsaved/conflict. Async writes show pending and confirmed outcome; reconcile timeout before retry, avoid duplication. No offline viewing promise. All error labels localized and accessible, safe to expose. Screen contract includes intent, entry/exit, data, components/tokens, actions, states, validation, permissions, back, semantics, test IDs. Use real data fixture variants, not mock success as proof.

## Prototype discrepancy register

| Gap in visual v2.1 | Implementation authority / disposition |
|---|---|
| Login/registration bypass mock verification | LF-01; actual gates required |
| Navigation global history and static labels | Page38 + Page15; independent stacks, safe back, selected labels |
| Agent setup and run history static | LF-05/07/09; real status, permission, pause/run/revoke |
| Search/profile edits mock, no true saves | LF-03/04; DB-only search and explicit durable save |
| One hardcoded CV question, sample preview | LF-10/11; variable question paths, manual fallback, actual PDF |
| Kit demo save without CV approval | LF-12; capacity/approval and five deliverables before valid save |
| No real quota, notification permission, account cleanup | LF-09/14/15; real guards and state |
| No complete theme/text scale/a11y testing | A11Y-01–12 and actual device tests |

These are known visual prototype limitations, not approved product shortcuts. Do not recreate them. Wireframe does not need additional high-fidelity work; behavior gaps are implementation gates.

## Coding Agent task contract and priority

Read authoritative sources and relevant prior decisions, map task to LS/LF/LV; identify reusable components. Plan only slice in scope, enumerate applicable states and tests before coding; use primitive→semantic→component token aliases, centralized VI strings, Be Vietnam Pro UI, platform system controls, no arbitrary UI execution. Implement shared/adaptive/system components; no duplicated feature widgets. Preserve all human approval gates and data boundaries. Provide actual test commands/results, screenshot references when available, changed files, limitations, regressions and remaining TBD. No invented passing test. Escalate business/brand changes; numeric baseline adjustments must document rationale and evidence. Never treat placeholder brand assets as final.

Proposed package order for UI implementation after applicable feasibility: foundation/catalog + shell → auth/onboarding/profile → jobs/match → Agent/notifications → shared CV builder → Kit/Tracker → hardening. Parallelize only where contracts independent. Exact architecture/framework packages and work estimates remain technical-phase decisions.

## Validation and Definition of Done

Use Page37 LV-01–22 unchanged as end-to-end acceptance; Page16 A11Y-01–12 and Page17 UI-01–13, Page24 BRAND-01–12. Every relevant screen checks theme, width 320/360/393/430 as proposed design samples, long Vietnamese, actual OS text scaling/default/large/max, keyboard/insets, back, focus, semantics, touch 48dp Android/44pt iOS, contrast 4.5 normal/3 qualifying large and essential controls, reduced motion, glass solid fallback. Android release gate; iOS adaptive rules retained, iOS release/testing not claimed. Component catalog specimens, automated widget/state/interaction checks, visual regression baselines from reviewed implementation (not HTML pixels), integration and actual-device usability/accessibility. Test matrix and tooling TBD; no certification or pass claims.

Evidence template: task + LS/LF/LV/A11Y IDs; build/version; device/OS/width/theme/locale/text scale; fixture and preconditions; steps; expected; actual; pass/fail/not run; evidence; bug/retest. No acceptance unless applicable criteria pass and no unresolved blocking issue. Test AI-specific permission, unknown evidence, malformed forms, skip/correct, quota races, timeout/retry, injection, no silent Profile update, no automated application. LV-22 protected internal operations not UI.

## Remaining decisions and release gates

Production assets/vector approval and licenses before production use, legal/name availability before public release; dev placeholders explicitly temporary. Exact quota (5 illustrative), correction/retention/account deletion, CV PDF font/VI export, exact form schema/budgets, source rights/discovery accuracy/cost, provider/LLM/stack, device matrix and performance thresholds unresolved. Design tokens v0.1 numeric baseline pending test. English/iOS release/payment/admin/offline deferred. No invented decision to fill TBD. Technical feasibility first; P01/P02 discovery and extraction, P03 adaptive forms, P04 scheduled execution, P05 CV/PDF; see 08 for proposed benchmarks, not measured. 

## Research and review

Existing primary references: WCAG 2.2, Flutter accessibility, Apple HIG Accessibility, Android accessibility. Supplemental handoff research: Practical Design Handoff Workflow emphasizes inspectable behavior and component states; UX design process emphasizes state specifications and post-build review. These are supporting guidance, not additions to MVP. Review pass 1: old counts and high-fidelity gate superseded; pass 2: prototype limitations, scope precedence, English/Stretch and iOS release clarified; pass 3: acceptance evidence and unresolved gates separated from documentation readiness. No browser or device testing performed.

**Handoff status:** documented baseline ready for technical feasibility and planning; UI implementation/release conditional on relevant gates. No high-fidelity deliverable required. Markdown/ZIP export remains separate, not yet produced.
