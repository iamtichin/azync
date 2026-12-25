**HISTORICAL — User Flows v1.0.** Current Lean scope is [Page 36](36-azync-lean-mvp-scope-and-product-requirements.md) and current flow catalog is [Page 37](37-azync-lean-ia-user-flows-and-screen-inventory.md). Prior IDs preserved for crosswalk, not implementation requirements when deferred or superseded. Provider-independent discovery + actual permitted web reading, adaptive CV forms and human-only application are current. Read Lean dispositions before implementing.

**User Journey & User Flows v1.0 — Azync.** Baseline: [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [21 Master Sitemap](21-azync-master-sitemap-mvp-traceability.md), Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1/Agent Symbol đã duyệt. Step 01–02 do user xác nhận; Step 03–08 là lựa chọn (Đề xuất) đã tự rà soát theo ủy quyền user, không phải từng lựa chọn được user duyệt riêng. M/S/C/W giữ nguyên Page 06; ID flow không phải hạng mục MoSCoW hoặc route. TBD không tự giả định. Tất cả là flow logic/acceptance dự kiến, chưa screen, stack, triển khai hay test runtime.

# Quy tắc chung

Mọi flow private cần tài khoản hợp lệ, quyền theo đối tượng, online khi ghi hoặc AI, kiểm tra entitlement/quota nếu áp dụng. Guest S chỉ đọc dữ liệu Jobs được phép và template mẫu. Lỗi: giữ context/draft an toàn, không báo thành công trước commit, retry không nhân đôi, timeout chưa rõ kết quả phải đối soát, hủy không ghi thay đổi chưa duyệt. Trạng thái/notice có text và semantics, native behavior, không fake progress; VI M/EN S. Không gửi PII thừa tới AI, dữ liệu ngoài là untrusted, quyền và approval kiểm tra ngoài model. Các điều kiện cụ thể được nêu tại từng flow.

# Step 05 — AI Agent & Automation decisions (Đề xuất)

Task-oriented one Personal Agent/account, conversations by task. Distinguish Agent schedule/authorization from execution state and conversation history. Choose DB-first tool planning within approved task; scheduled discovery permitted after activation, not when merely entering chat. Use one active discovery run per account (proposal; other concurrent chat actions subject to quota/conflict checks). Pause stops future automatic triggers; in-flight run finishes within already granted authorization unless explicit revocation, no next run. Revocation blocks new tool actions, safely stops in-flight when possible, recheck before commits. Manual Run Now remains possible when schedule paused, after explicit request and permission; no silent schedule resume.

| ID | Trigger + preconditions | Happy path → postcondition | Alternative/error/recovery |
|---|---|---|---|
| AG-01 M | Setup Agent authenticated | Suggest criteria from Profile → review scope/sources/interval/time zone/quota → authorize → activate schedule | setup later, deny, missing criteria or quota: inactive/paused; no auto run |
| AG-02 M | Change criteria/schedule | Show old/new → validate quota/allowed values → confirm → apply for future runs | cancel unchanged; stale diff reapprove; no automatic Profile sync |
| AG-03 M | Scheduled due | Check current authority/plan/quota → reserve run → plan/tools → discover/JOB-06 → match → result summary → history + notify | paused/revoked/over quota skip with clear reason; overlapping due occurrence skip/coalesce (no backlog storm); no fake run |
| AG-04 M | Run Now/chat explicit external search | Check intended criteria, permission, quota/active run → execute bounded discovery → result/history | if running link existing run; quota unavailable show reset/manage; paused schedule unchanged |
| AG-05 M | Pause/Resume | Pause future triggers, show in-flight status; Resume confirm valid criteria/schedule/auth → next due | revoked/expired quota no silent activation; schedule reset/timezone TBD |
| AG-06 M | Revoke authorization | Confirm scope impact → disable relevant automation → reject new tools/commit without authority → record status | stop in-flight safely, retain already committed authorized results; not erase data |
| AG-07 M | Floating Agent/New Chat | Restore latest conversation or create new → capability hints → user message | no external search/AI run simply opening; context-specific new/reuse if target differs |
| AG-08 M | Ask from Job/CV/Profile | Pass minimal authorized object context → show target → matching conversation/new → return origin | deleted/access changed → no access, safe fallback; no silent retarget |
| AG-09 M | Send task request | Interpret goal → clarify if needed → check readiness/permissions/quota → plan tools → actual stages → result/links | out of scope explain; untrusted input ignore instructions; no fake reasoning/percent/ETA |
| AG-10 M | Consequential action proposed | Show exact proposed effect/target/cost if known → review/confirm → revalidate current context + auth/quota → execute once → receipt | reject/cancel no write; expired/stale/changed proposal requires new approval; retry reconcile |
| AG-11 M | Chat history | List/reopen/rename/delete task conversation → preserve canonical result links | delete chat does not delete CV/Kit/Profile; retention/memory deletion details TBD; no pin/share |
| AG-12 M | Memory retrieval | Task need → retrieve authorized relevant profile/goals/criteria/results/chat/saved/applied → filter → use | unknown/conflicting facts clarify; no full PII export; retention/retrieval/reset TBD |
| AG-13 M | Execution history | List/details actual start/end/source/counts/status/summary and retry when applicable | no raw prompts/secrets/logs; source failure not zero results |
| AG-14 M | Tool failure | Bounded retry transient only → DB fallback if useful → distinguish partial/failure → record and notify | denied/permanent no repeated retry; duplicate side effects prevented; reconcile timeout |
| AG-15 M | High Match result | Offer Kit suggestion tied to Job/evidence → WORK-08 approval | no auto-create, no automatic apply/email; expired/revoked check |
| AG-16 M | Usage/quota exhausted | Explain limit/category, remaining/reset when known → manage or non-AI alternatives | no hidden retries/auto upgrade; in-progress reserved work handled per policy TBD |

# State model (logical, not technical)

Schedule: inactive/active/paused (labels/initial mapping TBD), authorization separate. Execution: Running → completed with results / completed no new results / partial / failed; skipped event recorded separately, not completed run. Preserve baseline visible Active/Paused/Running/Failed; running does not erase paused schedule state. Last failure not disable schedule automatically unless safety/permission/budget reason. When sources all fail and no valid result, failure; if some succeed, partial if meaningful coverage lost. Notify once logical terminal execution incl zero results and failure; aggregate retries into same execution where appropriate. Push if permitted, in-app always for actual execution; skipped quota/schedule event notification policy avoid spam TBD.

# Approval and tool boundaries

| Operation | Gate |
|---|---|
| DB read, allowed profile read, propose response | Task context permission |
| External search, normalize permitted public jobs, analyze/notify scheduled | Activation preauthorization within criteria; manual explicit request |
| Change criteria/schedule, Profile update, create/overwrite/delete CV, create Kit, Applied, purchase | Exact user confirmation; permission/quota recheck at commit |
| Apply externally, send email, pay automatically, disclose secrets | Not allowed in MVP |

Agent may adapt query/tool sequence within scope; cannot change saved criteria or bypass source restrictions/quota. Tool ACL enforced independently of model, least privilege, inputs untrusted (JD/PDF/web/tool output); no raw thought/PII logs. OWASP AI Agent Security and LLM Prompt Injection Prevention support layered authorization/approval. Model topology/tool schema/provider, execution limits, retries/timeouts, schedule timezone/missed-run policy, cost accounting and exact quota numbers TBD. Review rejected auto-run on app open, automatic criteria expansion, replay approval, treating fallback cache as fresh external results, pausing all manual use, fake AI stage.
