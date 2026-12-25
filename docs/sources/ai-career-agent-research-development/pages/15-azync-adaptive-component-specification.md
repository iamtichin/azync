**Design Specification v1.0 · 25/11/2026 · Azync — AI Career Agent.** Các quyết định đã chốt là ràng buộc; numeric tokens v0.1 là baseline cần validation, không phải thông số nghiệm thu cuối. Không thay đổi MVP, chưa thiết kế screen hoặc chọn stack. Nguồn nghiên cứu: [12 UI Design Foundation and Native Experience](12-ui-design-foundation-and-native-experience.md).

# Adaptive Component System — Step 08

**Đã chốt:** Shared + Adaptive + System Components; button Primary/Secondary/Outline/Ghost/Destructive/Icon; label ngoài input; tonal search radius 16; iOS Floating Glass và Android Glass gần mép dưới, iOS selected capsule/Android active indicator cùng Muted Violet; Standard/Large Title app bar; adaptive dialog/sheet/menu; adaptive switch/picker/slider, shared filter chips và selection khi phù hợp; tonal/outlined cards và flat list; user neutral bubble, Agent content-first không bubble; tonal composer radius 16, send accent; Component Catalog khi development. Bổ sung: AI Agent control nổi đè trên navigation, dùng primary color. Step 09 xác nhận tên Azync — AI Career Agent; không đổi tên Space.

## Component Guidelines

| Nhóm | Components và quy tắc |
|---|---|
| Shared | Button, Input, Search, Card, List, Chip, Job/CV Card, Match Indicator, Chat Message/Composer, Quota/Agent Stage Indicator; cùng Be Vietnam Pro, Lucide, semantic tokens |
| Adaptive | Bottom Navigation, App Bar, Dialog, Sheet, Menu, Switch, Picker, Slider, Refresh, Activity Indicator; giữ interaction và conventions OS |
| System | Keyboard, permission dialog, file picker, share sheet khi có nghiệp vụ, system bars, text selection; giữ native behavior/font |

Button không shadow, radius 16, primary solid brand; secondary tonal, outline border.control, ghost neutral, destructive error semantics, icon target 44 iOS/48 Android. State default/pressed/focused/loading/disabled và selected/error khi áp dụng; ngăn duplicate submit, giữ label rõ. Input external persistent label, radius 16, base 56 đề xuất, focus accent, error text + border, native keyboard/selection. Tonal Search radius 16, base 48 đề xuất. Không dùng placeholder thay label.

Tonal card/outlined card/flat list tùy nghiệp vụ, radius 16 cho card, không shadow/gradient/glass; Job Matching monochrome text + icon. Chat user neutral bubble, Agent content-first, recommended job dùng shared component. Composer tonal radius 16, send accent; không tự bổ sung upload/rich approval cards/streaming ngoài scope đã chốt. Xác nhận hành động quan trọng giữ nguyên nghiệp vụ, entry point cụ thể TBD. Loading dùng neutral pulse skeleton hoặc activity theo Step 07.

## Navigation và Floating Agent Control

Giữ 5 destinations Home, Jobs, Agent, Workspace, Profile. iOS glass floating inset; Android glass gần mép dưới; shared frosted violet tint và automatic solid fallback. 4 tab thường: iOS capsule selected, Android active indicator, accent + label/state. Agent nổi đè thanh navigation dùng solid brand.primary + brand.onPrimary; không gradient, không shadow mặc định (đề xuất). Đề xuất center-docked control thay vị trí Agent giữa, không thêm destination thứ sáu, label Agent và selected semantics riêng dù nền luôn primary. Tap mở Agent Chat, không tự Run Now hoặc thực thi Agent; giữ state/scroll khi đổi tab. Không che nội dung, không chồng touch targets, tôn trọng safe/system/keyboard insets, focus order và back gestures. Visibility khi keyboard/modal, responsive fallback với màn hẹp/text lớn, exact label/icon và shape cuối TBD qua UX testing. Branding v1.1: dùng Agent Symbol đã duyệt tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md); vector production chưa duyệt. Không dùng trực tiếp AZ Fusion thay robot hoặc tự vẽ final.

| Token đề xuất | Giá trị |
|---|---|
| agentNav.position | Center |
| agentNav.size | 64 logical units |
| agentNav.iconSize | 28 |
| agentNav.radius | radius.full |
| agentNav.overlap | 24 |
| agentNav.background | brand.primary |
| agentNav.foreground | brand.onPrimary |
| agentNav.feedback | iOS highlight / Android ripple |
| agentNav.asset | Approved Agent Symbol reference; production glyph TBD |

App bar Standard/Large Title thích ứng OS, back icon và title alignment theo context, collapsible khi phù hợp. Dialog/sheet/menu giữ nội dung/rules, presentation theo platform; modal thông thường solid, glass chỉ navigation/floating controls. Destructive/CV overwrite phải xác nhận theo business rules; không hạ quyền xác nhận. Switch/picker/slider adaptive, shared filter chips, state accessible, native haptic mặc định. Các thông số size và mapping là đề xuất, không phải screen spec.

## Component Catalog — yêu cầu phát triển

| Group | Inventory đề xuất |
|---|---|
| Foundations | Typography, Icon, Divider, Surface, Skeleton, Activity Indicator |
| Actions | Button variants, Icon Button, Menu Action |
| Inputs | Text/Password/Search Field, Text Area, Checkbox, Radio, Switch, Slider, Picker, Filter Chip |
| Navigation | Bottom Navigation, Floating Agent, Standard/Large Title App Bar, Segmented Control, Tabs |
| Overlays | Bottom Sheet, Dialog, Action Menu, Popover, Snackbar |
| Content | Tonal/Outlined Card, Flat List Item, Avatar, Empty/Error State |
| Domain | Job Card, CV Card, Match Indicator, Agent Stage Indicator, Chat Message, Composer, Quota Indicator |

Catalog kiểm tra từng component độc lập, Light/Dark, Android/iOS, applicable states, text scale/locale, focus/semantics, touch target, reduced motion, glass fallback và nội dung dài. Mỗi component có purpose, token aliases, variants, state rules, platform behavior, accessibility, do/don't và acceptance test. Dùng centralized configs, không hardcode giá trị lặp. Catalog là yêu cầu development, công cụ/package TBD. Không thêm feature mới chỉ vì component xuất hiện trong inventory.

# Component states và acceptance

Button: default, pressed, focus, loading, disabled; loading chặn duplicate submit. Input: default, focus, filled, error, disabled, read-only khi nghiệp vụ yêu cầu; label ngoài, helper/error text, native keyboard/selection. Cards/list: default, pressed/focus khi tương tác, selected khi phù hợp, loading/error theo dữ liệu. Selection controls: default/selected/disabled/focus; state không chỉ dựa màu. Icon-only cần semantic label. Không thêm nghiệp vụ chỉ vì có component.

# Platform interaction

## Gesture và Haptic Guidelines

| Behavior | iOS | Android |
|---|---|---|
| Scroll | Native-style bouncing | Clamping/overscroll theo OS |
| Back | Interactive edge swipe khi route hỗ trợ | System Back/Predictive Back khi hỗ trợ |
| Transition | Platform default phù hợp | Platform default phù hợp |
| Press | Highlight | Ripple/state layer |
| Haptic | Native default only | Native default only |
| Refresh | Platform-adaptive | Platform-adaptive |

Không thêm haptic thủ công cho save/copy/tab/success nếu control không tự cung cấp; không ép vibration, tôn trọng hệ thống. Gesture gắn với chuyển cảnh phải có khả năng cancel/interrupt, giữ scroll position và state khi back; tránh chiếm cạnh system gesture, xử lý keyboard và unsaved edits; xác nhận destructive/Agent write theo nghiệp vụ, không dùng gesture làm đường duy nhất. Pull-to-refresh chỉ tải lại dữ liệu hiện có, không tự khởi chạy Agent. Batch fade chỉ áp dụng nhóm mới, không animate lại toàn danh sách khi rebuild/scroll; không delay để chờ hiệu ứng.

## Agent state feedback

Hiển thị từng giai đoạn xử lý dựa trên sự kiện thực được backend cung cấp (ví dụ truy vấn DB, tìm nguồn được phép, phân tích JD, matching, hoàn tất), không mặc định đây là pipeline cố định. Nếu chưa có dữ liệu stage, dùng status text + indeterminate activity; không tự tạo phần trăm hoặc thời gian còn lại. Phân biệt waiting/running/success/no results/failure/paused theo trạng thái thật; lỗi có hướng dẫn retry nếu phù hợp. Không tiết lộ chain-of-thought, raw prompts, PII, log nội bộ; chỉ trình bày trạng thái nghiệp vụ an toàn. Streaming khi hỗ trợ, tránh animation từng ký tự giả lập; accessibility announcement không lặp quá mức. Không thay đổi quyền Agent đã chốt.

# Open decisions

Exact floating control dimensions/placement, selected icon, keyboard visibility, large-text fallback implementation, component package, catalog tooling và naming availability TBD. Step 09 đã chốt nguyên tắc accessibility và theme; tên Azync đã chọn. Không thiết kế screen/wireframe/tech stack tại đây.

Catalog bắt buộc kiểm tra states, theme, OS, accessibility và token reuse. Chưa chọn package, không phải screen inventory.

# Branding v1.1 — asset mapping

Brand Guidelines v1.1 (27/11/2026) đã chốt; AZ Fusion master/launcher, semi-custom Be Vietnam Pro wordmark, tagline Your career, in sync. Agent Symbol đã được user duyệt theo ảnh PNG tham chiếu tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md): đầu robot tối giản, shell trắng, visor graphite, hai mắt tím, mảng tím nổi bật với monogram AZ trắng. Không còn ràng buộc Hero Crest hoặc cảm hứng nhân vật game. Hình ảnh đã duyệt về nhận diện; vector production, chuẩn hóa màu theo token, monochrome/micro glyph và kiểm thử 16–28 logical units vẫn TBD. Không tự biến đổi master logo hoặc redraw Agent ngoài approval. Floating Agent và Chat Avatar dùng approved robot glyph, không dùng AZ Fusion độc lập; primary colors, 64/28/24 baseline, label/selected semantics, native behavior và IA giữ nguyên. Static logo, status riêng. Production assets/validation/legal clearance chưa hoàn thành; hoàn thiện trước High-fidelity UI. User Journey & User Flows tiếp theo.

- [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)

- [23 Azync Brand Guidelines & Asset Specification](23-azync-brand-guidelines-asset-specification.md)

- [24 Azync Brand Production & Agent Handoff](24-azync-brand-production-agent-handoff.md)
