**Azync Brand Guidelines v1.1 — 27/11/2026.** Branding Workshop Step 01–05 đã xác nhận định hướng và quy tắc; Agent Symbol đã duyệt về hình ảnh tham chiếu. Vector production và validation chưa hoàn thành. Design Foundation v1.0, IA v1.0 và MoSCoW giữ nguyên; revision này thay thế các concept Agent trước đó. TBD không được tự giả định.

# Production sequence

1. Agent visual reference đã được user duyệt (PNG tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)); không cần nghiên cứu lại concept cũ.

2. Hoàn thiện AZ Fusion vector geometry: soft angular, cutout, optical balance; kiểm tra small size và khác biệt.

3. Hoàn thiện Be Vietnam Pro-based outlined wordmark (A/z, baseline 600/-0.02em, optical kerning), lockups, clear space.

4. Chuyển mẫu robot đã duyệt thành vector, chuẩn hóa palette, optical balance, monochrome và micro glyph; duyệt bản production.

5. Xuất platform-specific launcher, store, monochrome, notification assets; kiểm tra current platform guidelines.

6. Validation và approval, manifest/version/changelog, bàn giao Coding Agents.

Brand Guidelines v1.1 đã chốt định hướng/rules và Agent visual reference, không đồng nghĩa production assets complete. User Journey & User Flows tiếp theo ngay; Screen Inventory/Wireframes có thể dùng placeholder được ghi rõ. Hoàn thiện và duyệt vector/brand assets trước High-fidelity UI. Không chọn tech stack.

# Asset management

Centralized asset source, manifest, version, changelog; không tạo logo theo module. Cấu trúc bàn giao đề xuất (không phải Flutter folder): 01-guidelines/, 02-master/, 03-variants/, 04-agent/, 05-platform/ios/, 05-platform/android/, 06-store/, 07-validation/, 08-handoff/. Manifest format TBD; đề xuất fields asset ID, role, version, path, variant, viewBox/dimensions, approved status, allowed color, min size/clear space, source/license, validation, supersedes. Không phân phối font files. Chỉ dùng approved assets, placeholder ghi rõ chưa final.

# Coding Agent rules

| ID | Requirement |
|---|---|
| BRAND-01 | Chỉ dùng approved brand assets cho production |
| BRAND-02 | Không tự dựng lại Master Symbol |
| BRAND-03 | Không dựng wordmark từ text widget |
| BRAND-04 | Giữ aspect ratio |
| BRAND-05 | Đúng màu variant/semantic tokens |
| BRAND-06 | Không thêm gradient/glow/shadow |
| BRAND-07 | Phân biệt AZ Fusion master và independent robot Agent glyph |
| BRAND-08 | Không biến logo thành loading indicator |
| BRAND-09 | Tôn trọng OS mask/theme/layers |
| BRAND-10 | Semantic labels, selected state, accessible targets |
| BRAND-11 | Quản lý asset tập trung, manifest |
| BRAND-12 | Mọi thay đổi brand có version/changelog/approval |

Đọc Page 13–17, 18–21 và 22–24 trước task liên quan. Floating Agent sử dụng robot glyph approved, không tự Run Now, không tự đổi navigation/state. Asset chưa tồn tại thì báo TBD; không tự coi specimen SVG là final.

# Quality gates (chưa nghiệm thu)

- [ ] Master silhouette rõ khi không có chữ; one color, light/dark, no effect dependence.

- [ ] Vector paths sạch, proportions/clear space chuẩn, wordmark đọc rõ, kerning và lockup cân bằng.

- [ ] Robot symbol khớp visual reference đã duyệt; monogram AZ nổi bật; rõ ở micro glyph 16–24 và nav glyph 28; kiểm tra silhouette, palette, contrast và original identity.

- [ ] Android mask/safe zone, monochrome themed, iOS appearance Default/Dark/Clear/Tinted khi hỗ trợ, actual device tests.

- [ ] Store assets correct specs, notification small icon rõ.

- [ ] UI contrast, selected state không chỉ màu, VoiceOver/TalkBack, 44pt/48dp target, large text fallback, Reduce Motion và native interaction.

- [ ] Không đổi logo theo Active/Running/Paused/Failed, activity/status riêng, no fake progress.

- [ ] Trademark/name/domain/store availability và visual similarity checks trước public release; WIPO Global Brand Database và cơ sở dữ liệu VN phù hợp; không khẳng định legal clearance.

- [ ] Manifest/version/changelog, approval và license documentation đầy đủ.

# Decision boundary

Confirmed: strategy, AZ Fusion direction, semi-custom title case, approved robot visual reference (nav + chat/AI), launcher colors/directions, layered/adaptive assets, status/motion separation, responsive system, centralized management, BRAND-01–12, docs 22–24, next User Journey. Baselines: numeric color tokens, 600/-0.02em, relative lockup proportions, 64/28/24 Agent, Android 60dp. TBD: final vectors, Agent vector reconstruction, palette and micro glyph validation, min sizes, platform export format, legal/name checks, device validation. Không thêm mascot gameplay/gamification, không đổi MVP 57/20/1/5.

# Changelog

v1.0 27/11/2026: Branding workshop confirmed, robot brief replaces previous generic abstract Agent suggestions; production pending; no UI screen/tech stack.

v1.1 27/11/2026: Agent Symbol PNG đã duyệt và lưu tại Page 22. Bỏ ràng buộc Hero Crest/Bomberman. Production vectors và validation pending.
