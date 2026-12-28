**Design Specification v1.0 · 25/11/2026 · Azync — AI Career Agent.** Các quyết định đã chốt là ràng buộc; numeric tokens v0.1 là baseline cần validation, không phải thông số nghiệm thu cuối. Không thay đổi MVP, chưa thiết kế screen hoặc chọn stack. Nguồn nghiên cứu: [12 UI Design Foundation and Native Experience](12-ui-design-foundation-and-native-experience.md).

# Token governance

Single Source of Truth: chia file config theo nhóm Colors/Themes, Typography, Spacing, Layout/Breakpoints, Shape, Sizing, Iconography, Elevation/Materials, Motion và Platform Overrides. Component tham chiếu primitive → semantic → component token; không lặp mã HEX, font size, radius, spacing hoặc thông số tương tác trực tiếp trên từng screen/component. Light/Dark và platform override chỉ thay đổi giá trị cần thiết; tránh duplication. Thay đổi token tại nguồn phải được phản ánh nhất quán ở component phụ thuộc. Đề xuất kiểm tra token usage và regression khi handoff. Tên file, format, folder, Flutter integration và công cụ chưa chọn; không mặc định remote config hay Admin theme editor. Các token v0.1 vẫn cần kiểm thử thiết bị thật và accessibility.

Tách nhóm Color, Theme, Typography, Spacing, Layout, Shape, Sizing, Iconography, Surface, Elevation, Material, Motion, Navigation, Accessibility, Platform Overrides; Localization riêng. Primitive → semantic → component aliases; theme/platform override chỉ những giá trị cần thay. Không lặp mã HEX hoặc constants. Các số đã chốt: nền #FFFFFF/#000000, Body 15, weights 400/500/600, radius 16, icon stroke 2.0 trên grid 24, touch target 44 iOS/48 Android, 4-point base + 8-point rhythm. Các giá trị còn lại v0.1 đề xuất.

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

# Validation và changelog

v0.1 — 25/11/2026: token baseline từ Step 03–09, chưa nghiệm thu. Contrast solid pairs được kiểm tra ở nghiên cứu, composite glass và states phải test thực tế. Sau validation ghi version, token cũ/mới, lý do, kết quả test, component bị ảnh hưởng, người duyệt. Spring Lab không phải thông số sản phẩm. Chưa chọn format/file structure/package; CV PDF font TBD.
