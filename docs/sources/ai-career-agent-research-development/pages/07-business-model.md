**DEFERRED — commercialization backlog.** Free/Basic/Premium, sandbox/real payments, transaction, webhook, paid expiry và Admin billing không triển khai Lean MVP. Common quota/5 CV proposal, protected usage/cost remain; [36 Lean MVP Scope](36-azync-lean-mvp-scope-and-product-requirements.md). Các nội dung dưới là nghiên cứu lịch sử, không phải current scope.

# Business model

Freemium: Free, Basic, Premium. Gói trả phí mua một lần cho kỳ hạn, không auto-renew. Payment Sandbox thật, không thu tiền thật, Should-have sau core. VNPay là ứng viên nghiên cứu, chưa chọn provider.

# Entitlements

Free tối đa 5 CV; Premium nhiều hơn, Basic/Premium limit TBD. Giới hạn theo gói: auto search/day, manual search/day, AI CV, AI Kit, advanced templates. Giới hạn hệ thống số job/run cũng cần thiết; con số và reset TBD. Hết quota: thông báo, thời điểm reset, đề xuất nâng cấp, vẫn dùng chức năng không cần AI. Hết hạn gói khóa quyền lợi trả phí, giữ dữ liệu; CV vượt quota vẫn xem/xuất PDF, không tạo thêm khi còn đầy/vượt.

# Payment lifecycle

Chọn gói → xác nhận → Sandbox checkout → xác minh kết quả → kích hoạt quyền lợi → hết hạn hoặc người dùng chủ động mua lại. Không kích hoạt từ kết quả client đơn thuần; callback/webhook trùng không cấp quyền hai lần. Người dùng xem gói, usage, ngày bắt đầu/hết hạn, lịch sử/trạng thái/chi tiết giao dịch, quản lý gia hạn thủ công/hủy. Ý nghĩa hủy, refund, upgrade/proration TBD.

# Admin

Tạo/sửa gói, quota, subscription, entitlements, giao dịch/trạng thái, doanh thu thử nghiệm, webhook/lỗi, payment audit. Full Admin là đích; payment module Should-have. Không lưu thông tin thẻ không cần thiết.

# TBD

Giá, kỳ hạn, quota, chi phí AI, phương thức thanh toán, chính sách store khi phát hành, kiểm chứng nhu cầu trả tiền. Không sử dụng giá/giới hạn minh họa như quyết định.

# Nguồn và quyết định

Baseline: câu trả lời Product Discovery Step 1–10 (25/11/2026). [Decision Register và TBD](11-decision-register-and-open-questions.md). Nghiên cứu Flutter ban đầu là tài liệu lịch sử, không ghi đè quyết định workshop.
