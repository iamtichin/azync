**Design Specification v1.0 · 25/11/2026 · Azync — AI Career Agent.** Các quyết định đã chốt là ràng buộc; numeric tokens v0.1 là baseline cần validation, không phải thông số nghiệm thu cuối. Không thay đổi MVP, chưa thiết kế screen hoặc chọn stack. Nguồn nghiên cứu: [12 UI Design Foundation and Native Experience](12-ui-design-foundation-and-native-experience.md).

# Identity và strategy

Tên ban đầu Azyncing Azent được rút gọn theo lựa chọn Step 09 thành **Azync — AI Career Agent**. Brand Name: Azync; Product Descriptor: AI Career Agent. Ý nghĩa Async + Sync, tagline Your career, in sync.; AZ Fusion và launcher direction đã chốt, Agent visual reference đã duyệt; production vectors TBD. Kiểm tra app stores, domain, trademark và khả năng phát âm VI/EN trước khi phát hành; chưa xác minh quyền sử dụng tên. Không đổi tên Space.

Chung brand, semantic colors, hierarchy, spacing, shape, iconography, Job/CV cards, nội dung Chat, trạng thái rỗng/lỗi/loading. Thích ứng navigation, scrolling, back gestures, transition, touch feedback, dialogs, sheets, switches, pickers, haptics, keyboard, safe areas và permission dialogs. Không tạo hai design system độc lập; không ép toàn bộ app dùng Material hoặc Cupertino mặc định.

**Modern Intelligence** theo lựa chọn C, tinh chỉnh theo hướng productivity: chuyên nghiệp, hiện đại, gần gũi; neutral base + một brand accent; spacious; AI identity rất tinh tế. Linear làm nền, kết hợp ChatGPT (content-first), Claude (warmth) và Things 3 (native craft). Không dùng gradient trong UI sản phẩm; tránh cyberpunk, neon, glow, sci-fi decoration. Glass chỉ cho navigation và floating controls, không cho card/nội dung thông thường. Tên Refined Modern Intelligence là tên mô tả đề xuất, không phải lựa chọn khác với C.

| Trục (trái → phải) | Giá trị /100 |
|---|---:|
| Playful → Professional | 85 |
| Decorative → Minimal | 85 |
| Cold → Warm | 55 |
| Traditional → Futuristic | 65 |
| Compact → Spacious | 60 |
| Flat → Layered | 60 |
| Subtle → Expressive | 35 |
| Platform-specific → Brand-first | 70 |

# Design Principles

1. **One Brand, Two Native Experiences** — Chung bản sắc, thích ứng với hành vi mỗi OS.

2. **Intelligence through Functionality** — Thể hiện AI bằng chức năng, không hiệu ứng phô trương.

3. **Content First** — Nội dung và khả năng đọc trước trang trí.

4. **Restrained Color** — Một accent tiết chế; màu chức năng có ý nghĩa.

5. **Whitespace with Purpose** — Spacing giúp phân cấp.

6. **Tonal before Shadow** — Ưu tiên sắc độ; Card/Button không shadow.

7. **Materials with Meaning** — Glass chỉ navigation/floating controls.

8. **Native-first Motion** — Native scroll, back gesture và feedback.

9. **Accessible by Default** — Accessibility ngay cấp component.

10. **Single Source of Truth** — Quản lý tập trung Design Tokens và localization.

11. **Reuse before Creation** — Tái sử dụng component trước khi tạo mới.

12. **Honest AI Feedback** — Chỉ hiển thị trạng thái và tiến độ thực.

# Design Constraints

| Bắt buộc | Không được tự ý thực hiện |
|---|---|
| Semantic/component tokens | Hardcode thông số UI rải rác |
| Shared identity | Tạo style khác cho từng module |
| Native gestures | Ghi đè toàn bộ gesture hệ thống |
| Solid colors | Gradient, neon, cyberpunk |
| Tonal elevation | Shadow trên Card/Button thường |
| Glass có giới hạn | Glass trên content cards |
| Reusable components | Tạo component trùng chức năng |
| OS text scaling | Vô hiệu hóa hoặc giới hạn tùy tiện |
| Real Agent status | Giả tiến độ AI |
| Accessibility fallback | Ưu tiên visual hơn khả năng sử dụng |
| Centralized localization | Hardcode UI strings |

# Foundation đã chốt

**Đã chốt:** Soft Graphite, Muted Violet, Pure White light (#FFFFFF), AMOLED Black dark (#000000), accent rất tiết chế (primary action và selected state), cố định màu brand Android/iOS, Job Matching monochrome với text + icon, mặc định System và cho đổi Light/Dark thủ công. Warm Neutral trong Color Lab chỉ là thử nghiệm, không ghi đè lựa chọn. Không gradient, neon, glow; glass chỉ navigation/floating controls.

**Đã chọn:** Step 04 ghi nhận System Font và Be Vietnam Pro; Step 05 xác nhận Be Vietnam Pro cho toàn bộ app UI, native font cho system controls. Body 15 Balanced; weights 400/500/600; CV PDF typography TBD tới CV Builder. Lucide chung kết hợp native system icons, outline mặc định và filled khi selected nếu có biến thể phù hợp, stroke 2.0 trên lưới 24; selected navigation chốt thích ứng riêng ở Step 08.

**Đã chốt:** Be Vietnam Pro cho toàn bộ app UI, native font cho system controls; 4-point Base + 8-point Layout Rhythm; margin adaptive theo available width; Context-aware Density với Spacious làm chủ đạo; kết hợp Card và List theo nghiệp vụ; radius chủ đạo 16, button/input 16; custom touch target tối thiểu 44 iOS và 48 Android; chiều cao theo component; edge-to-edge với controls/nội dung tôn trọng system insets. Tất cả thông số thiết kế quản lý tập trung trong các file config riêng, chỉnh một nơi và tái sử dụng. Không chọn tech stack/cấu trúc file thực tế ở bước này.

**Đã chốt:** Tonal Elevation làm chủ đạo; Card/Button thông thường không shadow; Shared Frosted Glass cho iOS/Android, Brand-tinted Violet nhẹ; Dark Mode kết hợp graphite surfaces và flat black theo nghiệp vụ; Bottom Sheet/Dialog/Popover tùy component nhưng glass chỉ dành cho navigation/floating controls; tự chuyển Solid Surface khi xác định blur gây vấn đề về accessibility/performance. Không gradient/cyberpunk. Brand tint nhẹ trên glass là ngoại lệ giới hạn đối với nguyên tắc accent tiết chế ở Step 03, không mở rộng violet sang content cards. Glass Lab opacity 100%, blur 40, border có chỉ là tham khảo, không phải quyết định.

**Đã chốt:** Native-first; spring chỉ cho gesture và component đặc biệt; scroll physics riêng theo OS; platform-adaptive transitions và native back gestures; iOS highlight/Android ripple; chỉ native haptic mặc định (không custom vibration); Pulse Skeleton + Activity Indicator; Agent hiển thị từng giai đoạn nếu có dữ liệu thật; fade nhẹ khi tải nhóm nội dung mới; Reduce Motion chỉ theo thiết lập OS. Người dùng giao quyền chọn cách thực hiện skeleton. Spring Lab 300/28/1 chỉ tham khảo. Không gradient, không cyberpunk, không fake progress.

**Đã chốt:** Shared + Adaptive + System Components; button Primary/Secondary/Outline/Ghost/Destructive/Icon; label ngoài input; tonal search radius 16; iOS Floating Glass và Android Glass gần mép dưới, iOS selected capsule/Android active indicator cùng Muted Violet; Standard/Large Title app bar; adaptive dialog/sheet/menu; adaptive switch/picker/slider, shared filter chips và selection khi phù hợp; tonal/outlined cards và flat list; user neutral bubble, Agent content-first không bubble; tonal composer radius 16, send accent; Component Catalog khi development. Bổ sung: AI Agent control nổi đè trên navigation, dùng primary color. Step 09 xác nhận tên Azync — AI Career Agent; không đổi tên Space.

**Đã chốt:** Azync — AI Career Agent là tên thương hiệu được chọn cho dự án; WCAG 2.2 AA làm chuẩn tham chiếu kết hợp iOS/Android guidelines; text scaling theo OS không giới hạn tùy tiện; VoiceOver/TalkBack cho mọi component tương tác; Appearance lưu theo thiết bị; đổi theme ngay không animation trang trí; Increase Contrast theo OS khi hỗ trợ, điều chỉnh border/text/material; adaptive navigation fallback khi thiếu không gian, giữ đủ 5 destinations; automated checks + kiểm thử screen reader trên thiết bị thật; Localization Configuration tập trung cho UI strings, lỗi và semantic labels. Không đổi tên Space, chưa kiểm tra nhãn hiệu/store/domain, logo direction đã chốt, production assets chưa duyệt.

# Versioning và nguồn chuẩn

Specification v1.0 là baseline quy chuẩn; Tokens v0.1 được dùng thử và tinh chỉnh sau validation, có changelog và phê duyệt khi thay đổi quy chuẩn. Page 12 giữ lịch sử nghiên cứu; Page 13 quản lý nguyên tắc, 14 quản lý token, 15 quản lý component, 16 quản lý accessibility/theme/localization, 17 quản lý handoff. Khi mâu thuẫn, ưu tiên quyết định người dùng mới nhất; báo xung đột trước khi sửa. Không tự mở rộng MVP.

# Changelog

25/11/2026 — v1.0: chốt Design Foundation Step 01–10; token baseline v0.1; chưa kiểm thử thiết bị thật.

# Next steps và TBD

IA/Sitemap và Branding Guidelines v1.0 đã chốt; User Journey & User Flows tiếp theo, sau đó screen inventory, wireframes, high-fidelity. Brand assets hoàn thiện trước high-fidelity; name availability TBD. Numeric tokens, navigation fallback, CV PDF typography, glass/motion/device validation, config format và tooling TBD.

# Brand identity update

Brand Guidelines v1.1 (27/11/2026) đã chốt; AZ Fusion master/launcher, semi-custom Be Vietnam Pro wordmark, tagline Your career, in sync. Agent Symbol đã được user duyệt theo ảnh PNG tham chiếu tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md): đầu robot tối giản, shell trắng, visor graphite, hai mắt tím, mảng tím nổi bật với monogram AZ trắng. Không còn ràng buộc Hero Crest hoặc cảm hứng nhân vật game. Hình ảnh đã duyệt về nhận diện; vector production, chuẩn hóa màu theo token, monochrome/micro glyph và kiểm thử 16–28 logical units vẫn TBD. Không tự biến đổi master logo hoặc redraw Agent ngoài approval. Floating Agent và Chat Avatar dùng approved robot glyph, không dùng AZ Fusion độc lập; primary colors, 64/28/24 baseline, label/selected semantics, native behavior và IA giữ nguyên. Static logo, status riêng. Production assets/validation/legal clearance chưa hoàn thành; hoàn thiện trước High-fidelity UI. User Journey & User Flows tiếp theo.

- [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)

- [23 Azync Brand Guidelines & Asset Specification](23-azync-brand-guidelines-asset-specification.md)

- [24 Azync Brand Production & Agent Handoff](24-azync-brand-production-agent-handoff.md)
