**Design Specification v1.0 · 25/11/2026 · Azync — AI Career Agent.** Các quyết định đã chốt là ràng buộc; numeric tokens v0.1 là baseline cần validation, không phải thông số nghiệm thu cuối. Không thay đổi MVP, chưa thiết kế screen hoặc chọn stack. Nguồn nghiên cứu: [12 UI Design Foundation and Native Experience](12-ui-design-foundation-and-native-experience.md).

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

# Release quality gates

Áp dụng đầy đủ quality gates đã thống nhất. Mỗi component và luồng có kết quả test tự động + thủ công trên OS mục tiêu; ghi rõ device/OS/locale/theme/text scaling/assistive technology, expected/actual, pass/fail và lỗi. Không tuyên bố đạt AA toàn app chỉ từ kiểm tra mã HEX. Không bỏ qua lỗi che nội dung, thiếu focus/label, thao tác không thể dùng. Chưa có sản phẩm thật để nghiệm thu.

# TBD

Device matrix, platform support/contrast APIs, material fallback detection, CV PDF accessibility, Agent output language và performance thresholds. Tiếng Anh vẫn Should-have.
