**Azync Brand Guidelines v1.1 — 27/11/2026.** Branding Workshop Step 01–05 đã xác nhận định hướng và quy tắc; Agent Symbol đã duyệt về hình ảnh tham chiếu. Vector production và validation chưa hoàn thành. Design Foundation v1.0, IA v1.0 và MoSCoW giữ nguyên; revision này thay thế các concept Agent trước đó. TBD không được tự giả định.

# Usage rules

Dùng asset đã duyệt, đúng silhouette, aspect ratio, clear space, màu, contrast. Không tự redraw, stretch, rotate, crop, recolor ngoài variant, gradient/glow/shadow/outline tùy ý. Không đặt descriptor/tagline vào launcher. OS mask/theme/effects là ngoại lệ launcher do hệ thống quản lý, không đổi fixed brand colors trong UI. Không dùng logo để diễn đạt trạng thái chỉ bằng màu.

# Color variants

| Variant | Background | Foreground | Status |
|---|---|---|---|
| Mono light | #FFFFFF | #191B20 | Token baseline |
| Mono dark | #000000 | #F5F6F8 | Token baseline |
| Default launcher | #6945B5 | #FFFFFF | Direction confirmed; values baseline |
| Dark launcher | #22252B | #C4B5FD | Direction confirmed; values baseline |
| UI primary Light | brand.primary #6945B5 | brand.onPrimary #FFFFFF | Tokens v0.1 |
| UI primary Dark | brand.primary #C4B5FD | brand.onPrimary #161126 | Tokens v0.1 |

Không thay đổi semantic tokens Page 14. Logo color values baseline phải validate. Agent robot màu theo approved variants; không mặc định tạo palette mới.

# Lockup baseline

H = actual cap height of A; symbol height 1.1–1.25H, gap 0.3H, clear space 0.5H mỗi phía, optical center. Đây là tỷ lệ thử nghiệm đề xuất, không phải kích thước nghiệm thu. Min size xác định qua validation. Không lấy font size làm cap height. Tách wordmark outline khỏi text UI.

# Platform assets

iOS layered icon: foreground AZ Fusion + background; Default/Dark/Clear/Tinted khi OS hỗ trợ; không vẽ sẵn Liquid Glass/mask. Canvas 1024×1024 là tham chiếu workshop, kiểm tra lại yêu cầu Apple khi export. UI theme không tự đổi launcher appearance.
Android adaptive: foreground/background/monochrome; OS mask/theme. 108×108 dp layer, safe zone trung tâm 66×66 dp, 48–66 dp recommended size, baseline 60 dp symbol width; kiểm tra mask tròn/squircle/rounded và actual platform rules. Store asset riêng, Google Play 512×512 PNG tham chiếu, không pre-round/shadow. Notification small icon riêng monochrome silhouette, không dùng nguyên launcher. Chưa tạo file, chưa test thiết bị.
Nguồn kỹ thuật cần đối chiếu lại trước xuất: Apple App Icons, Android Adaptive Icons, Google Play icon design.

# Agent presentation

| Context | Quyết định |
|---|---|
| Floating Agent | Independent robot glyph, solid brand.primary/brand.onPrimary; 64 container/28 glyph/24 overlap baseline |
| Chat Avatar | Independent robot glyph, tonal surface/brand color; size TBD |
| Inline AI context | Robot glyph khi phù hợp, không thay domain icons |
| Master logo, launcher, wordmark | AZ Fusion; không đổi sang robot |

Agent Symbol PNG đã duyệt về hình ảnh, xem [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md). Vector production chưa duyệt; không tự redraw hoặc tự thay bằng logo AZ Fusion. Generic Bot chỉ placeholder có ghi rõ nếu cần trước asset final. Floating Agent vẫn destination thứ ba, mở Agent last state/chat, không Run Now. Selected state/label/semantics độc lập, accessible fallback 5 destinations, touch 44pt iOS/48dp Android. Native highlight/ripple, static logo; status text/icon tách riêng; actual processing stages không fake progress; không spin/pulse logo hoặc đổi màu theo trạng thái. Robot head/micro glyph phải rõ 16–32 logical units; monogram AZ nổi bật theo ảnh đã duyệt, simplification cần duyệt. Không có ràng buộc Hero Crest/Bomberman.

# Inventory (chưa tạo)

| Asset family | Dự kiến |
|---|---|
| Azync master | SVG master symbol, outlined wordmark, horizontal/vertical/descriptor/marketing lockups |
| Azync variants | Monochrome, inverse, violet, micro mark |
| Agent identity | PNG visual reference đã lưu tại Page 22; SVG robot symbol và monochrome/micro glyph TBD |
| iOS | Layered launcher/appearance variants, store icon theo yêu cầu |
| Android | Foreground/background/monochrome, legacy fallback nếu cần, notification small icon |
| Store | Store listing PNG theo platform |
| Documentation | Guidelines, manifest, version/changelog, validation evidence |

Exact export tools, platform formats, filenames, asset sizes, final geometry TBD. Không tạo thêm tính năng chỉ vì asset có trong inventory.

Agent reference v1.1: Agent Symbol đã được user duyệt theo ảnh PNG tham chiếu tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md): đầu robot tối giản, shell trắng, visor graphite, hai mắt tím, mảng tím nổi bật với monogram AZ trắng. Không còn ràng buộc Hero Crest hoặc cảm hứng nhân vật game. Hình ảnh đã duyệt về nhận diện; vector production, chuẩn hóa màu theo token, monochrome/micro glyph và kiểm thử 16–28 logical units vẫn TBD. Không tự biến đổi master logo hoặc redraw Agent ngoài approval.
