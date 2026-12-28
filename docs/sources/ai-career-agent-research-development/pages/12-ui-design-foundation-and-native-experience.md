**Phase 2 · Design Foundation Research · Step 01–10 hoàn tất ngày 25/11/2026.** Azync — AI Career Agent. UI Design Specification v1.0 đã chốt nguyên tắc và ràng buộc; numeric Tokens v0.1 là baseline cần validation. Page 12 giữ lịch sử nghiên cứu; Page 13–17 là tài liệu quy chuẩn chuyên biệt. Tiếp theo Information Architecture & Sitemap; Branding Research riêng trước screen. Chưa thiết kế screen, chưa chọn stack.

# 1. Chiến lược thiết kế

| Hướng | Đánh đổi |
|---|---|
| Uniform | Chung UI, dễ tái sử dụng nhưng có thể thiếu native feel |
| Fully platform-specific | Native cao, tốn công và khó đồng bộ |
| Brand-first adaptive (được đồng ý) | Chung identity, thích ứng hành vi và controls theo hệ điều hành |

Chung brand, semantic colors, hierarchy, spacing, shape, iconography, Job/CV cards, nội dung Chat, trạng thái rỗng/lỗi/loading. Thích ứng navigation, scrolling, back gestures, transition, touch feedback, dialogs, sheets, switches, pickers, haptics, keyboard, safe areas và permission dialogs. Không tạo hai design system độc lập; không ép toàn bộ app dùng Material hoặc Cupertino mặc định.

# 2. Native interaction

| Yếu tố | iOS | Android |
|---|---|---|
| Scroll | Elastic/bouncing theo mặc định nền tảng | Clamping và overscroll indicator tùy cấu hình |
| Navigation | Push/back swipe, tab conventions | System Back, predictive back khi hỗ trợ |
| Feedback | Press highlight/opacity, haptic có chọn lọc | Ripple/state layer, haptic có chọn lọc |
| Modal | Alert, action sheet, native sheet conventions | Dialog, modal bottom sheet |
| Touch target | Khuyến nghị 44×44 pt | Khuyến nghị tối thiểu 48×48 dp |
| Accessibility | Dynamic Type, VoiceOver, Reduce Motion | Font scaling, TalkBack, reduced motion |

Giữ default adaptive behavior của Flutter khi phù hợp; không ép cùng scroll physics. Kiểm thử giữ vị trí cuộn khi quay lại, keyboard, gesture cạnh màn hình, edge-to-edge và safe area. Các hiệu ứng push/zoom, bouncing/clamping là mô hình minh họa, không phải đặc tả vật lý cố định. Liquid Glass chỉ nên tham khảo lớp navigation/control; không dùng blur trên mọi bề mặt. Material 3 cung cấp tư duy semantic color, shape, state layer và elevation; không giả định các hiệu ứng Expressive đều có sẵn trong Flutter.

# 3. Visual Language & Art Direction — đã chốt Step 02

**Modern Intelligence** theo lựa chọn C, tinh chỉnh theo hướng productivity: chuyên nghiệp, hiện đại, gần gũi; neutral base + một brand accent; spacious; AI identity rất tinh tế. Linear làm nền, kết hợp ChatGPT (content-first), Claude (warmth) và Things 3 (native craft). Không dùng gradient trong UI sản phẩm; tránh cyberpunk, neon, glow, sci-fi decoration. Glass chỉ cho navigation và floating controls, không cho card/nội dung thông thường. Tên Refined Modern Intelligence là tên mô tả đề xuất, không phải lựa chọn khác với C.

## Visual Personality — giá trị người dùng xác nhận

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

## Nguyên tắc visual

Nội dung trước trang trí; phân cấp rõ; một màu nhấn thương hiệu (màu chức năng không phải brand accent bổ sung); solid fills; khoảng trắng rộng, border tinh tế và phân lớp nhẹ; motion có mục đích; AI identity thể hiện qua trải nghiệm, không qua hiệu ứng neon; trust và accessibility. Hướng hue và neutral đã chốt Step 03; HEX v0.1 đề xuất; typography, radius và thông số motion chưa chốt. Các moodboard và mã màu trước đó chỉ minh họa.

# 4. Design tokens và quality

Chung semantic color, typography hierarchy, spacing, shape, border, elevation, motion, opacity, sizing và platform overrides; Light/Dark Must-have, semantic theme riêng thay vì đảo màu. Step 05 chốt Be Vietnam Pro cho app UI và native font cho system controls. Toàn bộ thông số UI quản lý tập trung qua các file config theo nhóm; component tham chiếu token. Kiểm tra tiếng Việt, tiếng Anh, font scaling, contrast, JD dài, reduced motion. Motion giải thích trạng thái thật của Agent, không giả lập tiến độ.

# Color System — Step 03

**Đã chốt:** Soft Graphite, Muted Violet, Pure White light (#FFFFFF), AMOLED Black dark (#000000), accent rất tiết chế (primary action và selected state), cố định màu brand Android/iOS, Job Matching monochrome với text + icon, mặc định System và cho đổi Light/Dark thủ công. Warm Neutral trong Color Lab chỉ là thử nghiệm, không ghi đè lựa chọn. Không gradient, neon, glow; glass chỉ navigation/floating controls.

## Color Tokens v0.1 — đề xuất để kiểm thử

| Token | Light | Dark |
|---|---|---|
| background | #FFFFFF | #000000 |
| surface | #FFFFFF | #14151A |
| surface.subtle | #F3F4F6 | #1C1E24 |
| surface.elevated | #FFFFFF | #22252B |
| border.subtle | #E4E6EA | #30343C |
| border.control | #858994 | #777C87 |
| text.primary | #191B20 | #F5F6F8 |
| text.secondary | #50545D | #B8BCC6 |
| text.muted | #666B75 | #9CA1AD |
| text.disabled | #A0A4AD | #626772 |
| brand.primary | #6945B5 | #C4B5FD |
| brand.pressed | #55349C | #AE98F4 |
| brand.onPrimary | #FFFFFF | #161126 |
| brand.container | #F5F3FF | #302642 |
| brand.onContainer | #55349C | #DDD6FE |
| success | #166534 | #86EFAC |
| success.container | #DCFCE7 | #183B28 |
| warning | #92400E | #FCD34D |
| warning.container | #FEF3C7 | #3E3018 |
| error | #B91C1C | #FCA5A5 |
| error.container | #FEE2E2 | #472326 |
| info | #1D4ED8 | #93C5FD |
| info.container | #DBEAFE | #203651 |

Nền canvas đen tuyệt đối; surfaces nổi graphite không phải đen toàn bộ. Nền trắng dùng phân cách và spacing thay vì phủ xám toàn màn hình. Accent Violet cùng hue family nhưng điều chỉnh độ sáng theo theme; màu chức năng chỉ dùng cho trạng thái cần thiết, không dùng như accent thứ hai. Disabled không dùng cho nội dung đọc bình thường. Border subtle trang trí; border.control cho ranh giới điều khiển cần nhận biết; focus dùng brand.primary. Không hardcode màu trong từng component; primitive → semantic → component aliases (primary button, selected navigation, focus, etc.). Step 06 xác nhận Tonal Elevation, flat black/graphite tùy nghiệp vụ và cho phép violet tint rất nhẹ chỉ trên glass navigation/floating controls.

## Job Matching và trạng thái

High/Medium/Low/Stretch dùng cùng neutral text rõ, icon phân biệt (ví dụ target/check, minus, circle, trending-up) và nhãn chữ; không gán đỏ cho Low hoặc violet cho High. Selected là trạng thái tương tác, không phải matching. Error, warning, success, information được giữ để diễn đạt lỗi/thành công thực tế với text/icon. Icon cụ thể TBD Step 04. Không tự thay đổi business matching rubric.

## Contrast checks (WCAG 2.2 tham chiếu)

| Cặp foreground/background | Light | Dark | Ngưỡng |
|---|---:|---:|---:|
| text.primary / background | 17.23 | 19.42 | 4.5:1 |
| text.secondary / surface | 7.59 | 9.59 | 4.5:1 |
| text.muted / surface.subtle | 4.86 | 6.44 | 4.5:1 |
| brand.onPrimary / brand.primary | 6.73 | 9.96 | 4.5:1 |
| brand.onPrimary / brand.pressed | 8.91 | 7.53 | 4.5:1 |
| brand.onContainer / brand.container | 8.12 | 10.21 | 4.5:1 |
| border.control / surface.elevated | 3.50 | 3.67 | 3:1 |
| success / success.container | 6.49 | 8.82 | 4.5:1 |
| warning / warning.container | 6.37 | 8.88 | 4.5:1 |
| error / error.container | 5.30 | 7.20 | 4.5:1 |
| info / info.container | 5.49 | 6.82 | 4.5:1 |

Các tỷ lệ tính bằng relative luminance sRGB, chỉ kiểm tra cặp solid ở bảng; không phải chứng nhận AA toàn ứng dụng. Test thêm text scaling, font, interaction states, màu composite của glass, color blindness và thiết bị thật. Nguồn: WCAG 2.2, Apple HIG Color, Material 3. HEX v0.1, cách phân tầng và aliases là đề xuất, có thể tinh chỉnh sau kiểm thử; chưa chốt mã màu cuối cùng.

# Typography & Iconography — Step 04

**Đã chọn:** Step 04 ghi nhận System Font và Be Vietnam Pro; Step 05 xác nhận Be Vietnam Pro cho toàn bộ app UI, native font cho system controls. Body 15 Balanced; weights 400/500/600; CV PDF typography TBD tới CV Builder. Lucide chung kết hợp native system icons, outline mặc định và filled khi selected nếu có biến thể phù hợp, stroke 2.0 trên lưới 24; selected navigation chốt thích ứng riêng ở Step 08.

## Font role — đã chốt Step 05

Be Vietnam Pro cho toàn bộ UI do app thiết kế, bao gồm heading, body, JD, chat, button, input, navigation và labels. Native font cho control do hệ điều hành quản lý; không đóng gói SF Pro cho Android. Kiểm tra font thực tế, glyph/fallback, tiếng Việt, English, ₫, số liệu, line breaks, text scaling. CV PDF độc lập, font TBD.

## Typography Tokens v0.1 — đề xuất

| Token | Size | Line height | Weight |
|---|---:|---:|---:|
| Display | 32 | 40 | 600 |
| Heading 1 | 28 | 36 | 600 |
| Heading 2 | 24 | 32 | 600 |
| Heading 3 | 20 | 28 | 600 |
| Title | 18 | 26 | 600 |
| Body | 15 | 22 | 400 |
| Body Small | 14 | 20 | 400 |
| Label | 14 | 20 | 500 |
| Caption | 12 | 18 | 400 |

Giá trị logic trước text scaling. Size Body 15 và weight 400/500/600 đã chốt; các size/line height khác là đề xuất. Không ép chiều cao container nội dung, không cắt dấu tiếng Việt, không dùng caption cho nội dung chính. Cần test Dynamic Type/font scaling, content dài và số liệu tabular nếu font hỗ trợ.

## Icon Tokens v0.1 — đề xuất

| Token | Giá trị |
|---|---|
| Library | Lucide + native system icons |
| Base grid | 24 × 24 |
| Stroke | 2.0 |
| Inline | 16 |
| Action | 20 |
| Standard | 24 |
| Emphasized | 28 |
| Feature | 32 |
| Default | Outline |
| Selected | Filled nếu có biến thể tương thích |
| Navigation selected | Platform-adaptive, chốt Step 08 |

Icon size không phải touch target: Step 05 chốt custom controls tối thiểu 44 logical units iOS và 48 Android. Lucide không có filled variant cho mọi glyph, không tô kín tùy tiện; dùng accent + indicator/label/semantics nếu cần. Job Matching vẫn monochrome + text/icon; màu accent chỉ primary action và selected. Icon mapping, package Flutter, license review và kiểm thử glyph trên thiết bị TBD.

Nguồn tham khảo: Apple Fonts, Be Vietnam Pro, Lucide, Flutter platform adaptations.

# Layout, Spacing & Shape — Step 05

**Đã chốt:** Be Vietnam Pro cho toàn bộ app UI, native font cho system controls; 4-point Base + 8-point Layout Rhythm; margin adaptive theo available width; Context-aware Density với Spacious làm chủ đạo; kết hợp Card và List theo nghiệp vụ; radius chủ đạo 16, button/input 16; custom touch target tối thiểu 44 iOS và 48 Android; chiều cao theo component; edge-to-edge với controls/nội dung tôn trọng system insets. Tất cả thông số thiết kế quản lý tập trung trong các file config riêng, chỉnh một nơi và tái sử dụng. Không chọn tech stack/cấu trúc file thực tế ở bước này.

## Spacing Tokens v0.1 — đề xuất

| Token | Logical units | Vai trò |
|---|---:|---|
| space.0 | 0 | Không gap |
| space.1 | 4 | Micro-spacing |
| space.2 | 8 | Icon/text |
| space.3 | 12 | Related elements |
| space.4 | 16 | Component padding |
| space.5 | 20 | Content margin |
| space.6 | 24 | Content groups |
| space.8 | 32 | Sections |
| space.10 | 40 | Major sections |
| space.12 | 48 | Large separation |
| space.16 | 64 | Empty state |

## Layout Tokens v0.1 — đề xuất

| Available safe width | Base margin |
|---|---:|
| Dưới 360 | 16 |
| 360–399 | 20 |
| 400–599 | 24 |
| Từ 600 | 32 |

Max reading content width 720 logical units cho vùng đọc một cột, không giới hạn toàn bộ app. Width dựa trên constraints khả dụng sau system insets; không hardcode theo tên thiết bị, status bar, keyboard hay home indicator; tránh áp dụng inset hai lần. Background có thể edge-to-edge, controls tôn trọng inset/gesture/keyboard. Breakpoints chưa kiểm thử; tablet layout không được tự nâng thành MVP.

| Density | Padding | Element gap |
|---|---:|---:|
| Compact | 12 | 8 |
| Balanced | 16 | 12 |
| Spacious | 24 | 16 |

Spacious là chủ đạo; density điều chỉnh theo ngữ cảnh. Card và List dùng theo nghiệp vụ; không buộc mọi nội dung có card.

## Shape Tokens v0.1 — đề xuất

| Token | Value | Vai trò |
|---|---:|---|
| radius.none | 0 | Flat |
| radius.xs | 4 | Indicator |
| radius.sm | 8 | Tags |
| radius.md | 12 | Small container |
| radius.lg | 16 | Card, button, input |
| radius.xl | 20 | Large container |
| radius.2xl | 24 | Floating container |
| radius.3xl | 32 | Large rounded surface |
| radius.full | Theo kích thước | Avatar, pill |

Radius 16 chủ đạo và button/input đã chốt; các cấp khác đề xuất. Native system controls có thể giữ shape native.

## Component Size Tokens v0.1 — đề xuất

| Component | iOS | Android |
|---|---:|---:|
| Minimum touch target | 44 | 48 |
| Icon button target | 44 | 48 |
| Primary button | 52 | 52 |
| Secondary button | 48 | 48 |
| Text field | 56 | 56 |
| Search field | 48 | 48 |
| List row minimum | 56 | 56 |
| Divider | 1 | 1 |

Touch target là quyết định; kích thước khác đề xuất. Dùng min/base height, không cố định chiều cao text khi font scaling, wrap, nội dung lỗi. Glyph size khác touch target. Native navigation/system sheets chốt Step 08.

## Centralized Design Configuration — yêu cầu đã chốt

Single Source of Truth: chia file config theo nhóm Colors/Themes, Typography, Spacing, Layout/Breakpoints, Shape, Sizing, Iconography, Elevation/Materials, Motion và Platform Overrides. Component tham chiếu primitive → semantic → component token; không lặp mã HEX, font size, radius, spacing hoặc thông số tương tác trực tiếp trên từng screen/component. Light/Dark và platform override chỉ thay đổi giá trị cần thiết; tránh duplication. Thay đổi token tại nguồn phải được phản ánh nhất quán ở component phụ thuộc. Đề xuất kiểm tra token usage và regression khi handoff. Tên file, format, folder, Flutter integration và công cụ chưa chọn; không mặc định remote config hay Admin theme editor. Các token v0.1 vẫn cần kiểm thử thiết bị thật và accessibility.

# Surface, Elevation & Materials — Step 06

**Đã chốt:** Tonal Elevation làm chủ đạo; Card/Button thông thường không shadow; Shared Frosted Glass cho iOS/Android, Brand-tinted Violet nhẹ; Dark Mode kết hợp graphite surfaces và flat black theo nghiệp vụ; Bottom Sheet/Dialog/Popover tùy component nhưng glass chỉ dành cho navigation/floating controls; tự chuyển Solid Surface khi xác định blur gây vấn đề về accessibility/performance. Không gradient/cyberpunk. Brand tint nhẹ trên glass là ngoại lệ giới hạn đối với nguyên tắc accent tiết chế ở Step 03, không mở rộng violet sang content cards. Glass Lab opacity 100%, blur 40, border có chỉ là tham khảo, không phải quyết định.

## Surface Tokens v0.1 — đề xuất

| Surface token | Light | Dark |
|---|---|---|
| surface.canvas | #FFFFFF | #000000 |
| surface.flat | #FFFFFF | #000000 |
| surface.content | #FFFFFF | #14151A |
| surface.grouped | #F3F4F6 | #1C1E24 |
| surface.elevated | #FFFFFF | #22252B |
| surface.overlay | #FFFFFF | #22252B |

Alias tới Color Tokens hiện có (canvas/flat = background, content = surface, grouped = surface.subtle, overlay = surface.elevated), không lặp mã HEX tại nhiều nơi. Flat black cho nội dung liên tục như chat/list; graphite cho nhóm nội dung độc lập như job summary/CV/Agent activity khi phù hợp; không phải mapping màn hình bắt buộc. Light white-on-white dùng spacing hoặc border khi cần nhận biết ranh giới. Border control phải đủ contrast; tonal separation không thay thế accessibility. Elevation là thứ tự thị giác, không bắt buộc shadow.

## Elevation Tokens v0.1 — đề xuất

| Token | Offset Y | Blur | Opacity |
|---|---:|---:|---:|
| elevation.flat | 0 | 0 | 0% |
| elevation.raised | 4 | 12 | 8% |
| elevation.floating | 8 | 24 | 12% |
| elevation.modal | 12 | 32 | 16% |

Shadow đen chỉ tùy chọn cho lớp nổi thực sự trong Light Mode (menu/popover, floating, sheet/dialog nếu cần); dark mặc định dùng tonal surface, border, scrim. Card/Button luôn flat/no shadow; input/list flat đề xuất. Modal/sheet/popover material mặc định solid, chi tiết theo component Step 08. Glass không áp dụng lên modal thông thường; không chồng nhiều lớp glass.

## Material Tokens v0.1 — đề xuất

| Token | Light | Dark |
|---|---|---|
| glass.base | surface.elevated | surface.elevated |
| glass.brandMix | 5% brand.primary | 5% brand.primary |
| glass.tint (derived sRGB example) | #F8F6FB | #2A2C36 |
| glass.opacity | 88% | 88% |
| glass.blur | 16 | 16 |
| glass.border.width | 1 | 1 |
| glass.border.color | border.subtle | border.subtle |
| glass.radius | radius.2xl (24) | radius.2xl (24) |
| glass.fallback | surface.elevated (opaque) | surface.elevated (opaque) |
| scrim.opacity (black) | 32% | 56% |

Shared Frosted Glass dùng chung token/appearance logic trên hai OS; native gestures/navigation vẫn thích ứng. Tint là màu đặc pha nhẹ từ base/brand, không gradient, không phải accent thứ hai. Opacity 100% sẽ che backdrop, blur phía sau không còn nhìn thấy; blur 40 chưa được chọn. Blur 16 là tham số thiết kế tham khảo, cách ánh xạ renderer TBD. Glass chỉ nav/floating, clip vùng filter, không dùng cho list/card/chat. Fallback opaque tự động khi phát hiện điều kiện accessibility (giảm transparency nếu nền tảng cung cấp, contrast) hoặc thiết bị/hiệu năng không phù hợp; phương pháp xác định, thresholds và platform APIs TBD, không giả định tự đo được ở mọi thiết bị. Fallback giữ shape, content, selected states và touch target. Không đổi material giữa lúc gesture theo cách gây giật.

## Validation và config

Kiểm tra contrast trên background chuyển động (text thường 4.5:1, non-text control 3:1 khi áp dụng), scrolling/animation trên thiết bị Android và iOS thật, Light/Dark, fallback và system accessibility. Các thông số v0.1 chưa nghiệm thu. Surface/Elevation/Material tokens và fallback rules nằm trong centralized config; không hardcode rải rác, không chọn Flutter package/renderer ở bước này.

# Motion & Micro-interactions — Step 07

**Đã chốt:** Native-first; spring chỉ cho gesture và component đặc biệt; scroll physics riêng theo OS; platform-adaptive transitions và native back gestures; iOS highlight/Android ripple; chỉ native haptic mặc định (không custom vibration); Pulse Skeleton + Activity Indicator; Agent hiển thị từng giai đoạn nếu có dữ liệu thật; fade nhẹ khi tải nhóm nội dung mới; Reduce Motion chỉ theo thiết lập OS. Người dùng giao quyền chọn cách thực hiện skeleton. Spring Lab 300/28/1 chỉ tham khảo. Không gradient, không cyberpunk, không fake progress.

## Motion Tokens v0.1 — đề xuất cho custom components

| Token | Duration | Vai trò |
|---|---:|---|
| motion.instant | 0 ms | Instant/reduced motion |
| motion.quick | 100 ms | State feedback |
| motion.fast | 150 ms | Icon/selected state |
| motion.normal | 200 ms | Component state |
| motion.medium | 250 ms | Expand/collapse |
| motion.slow | 350 ms | Complex custom layout |
| motion.batchFade | 150 ms | Nhóm nội dung mới |
| motion.skeletonCycle | 1200 ms | Pulse toàn chu kỳ |

Curve: standard ease-in-out; enter ease-out; exit ease-in; linear chỉ khi phù hợp dữ liệu progress thực; native control/route/gesture mặc định không bị ép theo custom duration. Spring chỉ khi có giá trị tương tác rõ, ưu tiên ít overshoot; thông số mass/stiffness/damping TBD qua test; không coi Spring Lab là cấu hình đã chốt. Không dùng custom spring cho mọi button/list. Config centralized theo Step 05.

## Skeleton & loading — phương án được giao chọn

Chọn neutral opacity pulse (không shimmer/gradient), static placeholder ngay khi cần hiển thị loading, đề xuất chỉ bắt đầu pulse nếu còn loading sau 200 ms; opacity 0.65–1.0, chu kỳ 1200 ms ease-in-out, đồng bộ trong cùng vùng; placeholder có kích thước gần nội dung thật để giảm layout shift. Reduce Motion: static. Dừng pulse khi offscreen, app inactive hoặc dữ liệu đã có; không ép thời gian loading tối thiểu. Với DB-first, giữ dữ liệu đang hiển thị khi refresh/pagination phù hợp, inline indicator cho tác vụ cục bộ; skeleton chủ yếu initial loading khi chưa có dữ liệu. Activity Indicator thích ứng OS khi có thể, kèm nhãn trạng thái nếu cần. Error/empty/offline là trạng thái riêng, không để skeleton vô hạn. Các số v0.1 là đề xuất, chưa test.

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

## Validation và config

Reduce Motion theo OS, không thêm setting riêng; giảm/bỏ custom animation không cần thiết, static skeleton, giữ feedback có nghĩa. Kiểm thử scroll+glass+gesture cùng lúc, frame pacing trên thiết bị 60/120 Hz khi hỗ trợ, text scaling và lifecycle. Budget lý thuyết 16.67/8.33 ms mỗi frame, chưa phải benchmark đo được. Motion durations/curves/spring/loading/gesture policy và platform overrides nằm file config riêng theo Step 05. Framework/package, thresholds, state-event contract, native API support và thông số cuối TBD. Chưa thiết kế screen.

Nguồn tham khảo: Apple HIG Motion, Flutter platform adaptations, Flutter performance best practices.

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

Giữ 5 destinations Home, Jobs, Agent, Workspace, Profile. iOS glass floating inset; Android glass gần mép dưới; shared frosted violet tint và automatic solid fallback. 4 tab thường: iOS capsule selected, Android active indicator, accent + label/state. Agent nổi đè thanh navigation dùng solid brand.primary + brand.onPrimary; không gradient, không shadow mặc định (đề xuất). Đề xuất center-docked control thay vị trí Agent giữa, không thêm destination thứ sáu, label Agent và selected semantics riêng dù nền luôn primary. Tap mở Agent Chat, không tự Run Now hoặc thực thi Agent; giữ state/scroll khi đổi tab. Không che nội dung, không chồng touch targets, tôn trọng safe/system/keyboard insets, focus order và back gestures. Visibility khi keyboard/modal, responsive fallback với màn hẹp/text lớn, exact label/icon và shape cuối TBD qua UX testing.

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

## Branding — tên đã chọn Step 09

Tên ban đầu Azyncing Azent được rút gọn theo lựa chọn Step 09 thành **Azync — AI Career Agent**. Brand Name: Azync; Product Descriptor: AI Career Agent. Tên gợi liên tưởng sync/async; chưa chốt tagline, logo, app icon hoặc tên riêng của Agent. Kiểm tra app stores, domain, trademark và khả năng phát âm VI/EN trước khi phát hành; chưa xác minh quyền sử dụng tên. Không đổi tên Space.

## Open decisions

Exact floating control dimensions/placement, selected icon, keyboard visibility, large-text fallback implementation, component package, catalog tooling và naming availability TBD. Step 09 đã chốt nguyên tắc accessibility và theme; tên Azync đã chọn. Không thiết kế screen/wireframe/tech stack tại đây.

# Accessibility & Light/Dark Mode — Step 09

**Đã chốt:** Azync — AI Career Agent là tên thương hiệu được chọn cho dự án; WCAG 2.2 AA làm chuẩn tham chiếu kết hợp iOS/Android guidelines; text scaling theo OS không giới hạn tùy tiện; VoiceOver/TalkBack cho mọi component tương tác; Appearance lưu theo thiết bị; đổi theme ngay không animation trang trí; Increase Contrast theo OS khi hỗ trợ, điều chỉnh border/text/material; adaptive navigation fallback khi thiếu không gian, giữ đủ 5 destinations; automated checks + kiểm thử screen reader trên thiết bị thật; Localization Configuration tập trung cho UI strings, lỗi và semantic labels. Không đổi tên Space, chưa kiểm tra nhãn hiệu/store/domain, chưa thiết kế logo.

## Accessibility Guidelines và acceptance criteria đề xuất

| ID | Tiêu chí |
|---|---|
| A11Y-01 | Normal text contrast >= 4.5:1 |
| A11Y-02 | Large text theo WCAG và essential non-text controls >= 3:1 trong phạm vi áp dụng |
| A11Y-03 | Custom touch targets tối thiểu 44 pt iOS / 48 dp Android; không chồng vùng chạm |
| A11Y-04 | Text scaling theo OS; nội dung/controls reflow, không mất chức năng hay thông tin quan trọng |
| A11Y-05 | Interactive components có accessible name/role/state/action phù hợp |
| A11Y-06 | Focus order hợp lý, modal giới hạn focus và trả focus khi đóng khi phù hợp |
| A11Y-07 | Status/selected/error không chỉ dựa vào màu; text/icon/state |
| A11Y-08 | Glass có solid fallback khi accessibility/performance yêu cầu |
| A11Y-09 | Reduce Motion theo OS; tắt motion không cần thiết, static skeleton |
| A11Y-10 | Gesture phức tạp có lựa chọn thao tác thay thế cho nghiệp vụ quan trọng |
| A11Y-11 | Tiếng Việt không cắt dấu, kiểm tra font fallback và nội dung dài |
| A11Y-12 | Luồng nghiệp vụ sử dụng được với VoiceOver và TalkBack |

Be Vietnam Pro app UI; native font system controls. Body 15 là base trước scaling; không khóa text scaling, height cứng hoặc ellipsis cho thông tin thiết yếu. Kiểm tra mức mặc định, lớn và tối đa theo OS thực, không giả định scaling tuyến tính. Icon-only controls phải có nhãn diễn tả hành động; Job Matching monochrome text + icon. Agent stage announcements chỉ phản ánh sự kiện thật, không đọc từng token, không lộ PII/raw prompt/log nội bộ. CV PDF accessibility/typography cần nghiên cứu riêng khi thiết kế CV Builder.

Floating Agent primary vẫn là destination thứ 3, không tự chạy Agent. Khi layout không đủ không gian, dùng fallback dễ tiếp cận hơn, giữ đủ 5 destination và selected semantics. Đề xuất lựa chọn dựa trên available constraints + text measurement, không hardcode ngưỡng font scale; exact fallback layout và trigger TBD. Không ẩn chức năng quan trọng. Solid glass fallback giữ shape, interaction, content/labels và hit targets; layout fallback là trường hợp riêng.

## Theme Guidelines

| Preference | Resolved appearance |
|---|---|
| System (default) | Theo appearance OS, cập nhật khi OS đổi |
| Light | Pure White #FFFFFF, không phụ thuộc OS |
| Dark | AMOLED Black #000000, graphite surfaces theo nghiệp vụ |

Appearance preference lưu theo thiết bị, khôi phục sau restart, không đồng bộ tài khoản. Thay đổi ngay, không crossfade/animation trang trí; đề xuất giữ route, scroll, input/draft và focus khi đổi theme. Semantic tokens + platform overrides; cố định brand hue, không Material You dynamic wallpaper color. Chọn đúng màu system bars/icon contrast theo appearance và background; không flash theme sai nếu có thể tránh. Increase Contrast khi OS hỗ trợ: tăng độ phân biệt text/border/indicator, dùng solid material nếu cần; không thêm chế độ high contrast riêng đã chốt. Reduce Transparency khi nhận biết được hoặc composite contrast không đảm bảo: solid fallback; cách phát hiện, APIs, performance thresholds TBD. Không giả định mọi platform hỗ trợ cùng một system signal.

| Theme token/policy | Value |
|---|---|
| appearance.default | System |
| appearance.options | System / Light / Dark |
| appearance.persistence | Per device |
| appearance.transition | Immediate, no decorative animation |
| appearance.brand | Fixed |
| accessibility.textScale | OS |
| accessibility.reduceMotion | OS |
| accessibility.increaseContrast | OS when supported |
| material.fallback | Automatic solid |

Các policy trên là quyết định; tên token là đề xuất. Color/typography/spacing/material/motion/interaction values tham chiếu config tập trung, tránh duplicate HEX hoặc constants. Implementation storage, API, framework và folder format TBD.

## Localization Configuration

Quản lý UI strings, validation/error/status messages, semantic labels tập trung, tách khỏi Design Tokens. Vietnamese Must-have, English Should-have; không tự nâng priority. Đề xuất message keys có placeholders/pluralization, locale-aware date/time/number/currency và fallback rõ; không nối chuỗi cứng gây lỗi ngữ pháp, kiểm tra expansion/diacritics và mixed VI/EN. Không đưa PII vào telemetry hoặc thông báo lỗi. Nội dung JD/Agent do nguồn sinh ra không phải static UI strings; chính sách ngôn ngữ output Agent TBD.

## Component Catalog quality gates đề xuất

Kiểm thử component và luồng đại diện trên Android/iOS, Light/Dark, System/manual appearance + restart, contrast pairs và composite glass trên nền khác nhau, default/large/max OS text scale, touch targets, keyboard/safe insets, navigation fallback/focus/back gesture, VoiceOver/TalkBack thật, reduced motion và solid fallback, VI/EN theo phạm vi, scroll + glass + animation trên thiết bị thật. Automated accessibility checks hỗ trợ nhưng không thay thế manual assistive technology tests. Chưa có app thật để nghiệm thu; các checkbox mẫu trong chat không phải kết quả test. Ngưỡng hiệu năng và device matrix cụ thể TBD. WCAG tham chiếu không phải tuyên bố chứng nhận.

Nguồn: WCAG 2.2, Apple HIG Accessibility, Android accessibility, Flutter Accessibility.

## Step 10 — Final Design Guidelines

Step 10 đã xác nhận: tách Page 13–17, giữ Page 12 làm nghiên cứu; Tokens v0.1 baseline được tinh chỉnh sau validation và ghi nhận thay đổi; áp dụng toàn bộ 12 Design Principles và Design Constraints; config chia nhóm, semantic/component tokens và platform overrides; Coding Agents phải đọc quy chuẩn, tái sử dụng component, xin duyệt khi đổi quy chuẩn; đầy đủ quality gates và accessibility tests; version/changelog/decision log; Branding Research riêng trước screen; tiếp theo Information Architecture & Sitemap. Người dùng muốn có thể xuất tài liệu cho Coding Agents; đề xuất đóng gói Markdown/ZIP sau research, chưa xuất bộ hoàn chỉnh.

## Bộ quy chuẩn v1.0

- [13 Azync Design Guidelines](13-azync-design-guidelines.md)

- [14 Azync Design Tokens](14-azync-design-tokens.md)

- [15 Azync Adaptive Component Specification](15-azync-adaptive-component-specification.md)

- [16 Azync Accessibility and Localization Guidelines](16-azync-accessibility-and-localization-guidelines.md)

- [17 Azync Design Handoff for Coding Agents](17-azync-design-handoff-for-coding-agents.md)

# 5. Benchmark

| Reference | Học hỏi |
|---|---|
| Linear | Hierarchy, spacing, density |
| ChatGPT, Claude | Chat, composition, conversational UI |
| Notion | Workspace, content organization |
| Things 3 | iOS native feel, micro-interaction |
| Apple Health, Google Keep | Data hierarchy và platform conventions |
| Revolut, Wise | Dashboard và premium clarity |
| TopCV, ITviec | Nghiệp vụ CV và Job Feed tại Việt Nam |

Danh sách là hướng benchmark; chưa audit đầy đủ trên thiết bị thật. Hình tham khảo và demo tương tác ở chat chỉ minh họa, không phải tài sản UI chính thức.

# 6. Design Foundation Research roadmap

- [x] 01 Cross-platform Design & Native Feel

- [x] 02 Visual Language & Art Direction

- [x] 03 Color System

- [x] 04 Typography & Iconography — font role xác nhận tại Step 05

- [x] 05 Layout, Spacing & Shape

- [x] 06 Surface, Elevation & Materials

- [x] 07 Motion & Micro-interactions

- [x] 08 Adaptive Component System

- [x] 09 Accessibility & Light/Dark Mode

- [x] 10 Design Guidelines tổng hợp

Đã hoàn thành Design Foundation. Numeric tokens v0.1 cần validation, chưa khóa toàn bộ thông số; naming availability, logo/tagline, CV PDF typography, glass/spring/navigation fallback, cấu trúc file và tooling TBD. Không thay đổi MoSCoW hay nghiệp vụ. Tiếp theo IA/Sitemap; Branding Research riêng trước screen. Không tự thiết kế screen hoặc chọn stack.

# Nguồn tham khảo

- Apple HIG

- Material Design 3

- Android UI design

- Flutter platform adaptations

- Flutter adaptive design best practices

- [Decision Register](11-decision-register-and-open-questions.md)

- [MVP Scope](06-mvp-scope.md)
