# Checklist triển khai

- [ ] Đã giải nén đúng thư mục gốc dự án.
- [ ] Đã tạo GitHub repository riêng tư hoặc công khai tùy nhu cầu.
- [ ] Không đưa `.env`, khóa AI hoặc mật khẩu lên GitHub.
- [ ] Đã tạo PostgreSQL trên Render.
- [ ] Đã tạo Web Service kết nối repository.
- [ ] Build Command là `npm install`.
- [ ] Start Command là `npm start`.
- [ ] Đã cấu hình `DATABASE_URL` bằng Internal Database URL.
- [ ] Đã cấu hình `ADMIN_PASSWORD` đủ mạnh.
- [ ] Đã cấu hình `PUBLIC_URL` là URL HTTPS của Web Service.
- [ ] Đã cấu hình `AI_API_KEY` nếu muốn dùng AI Creator.
- [ ] `/api/health` trả về `ok: true` và `storage: postgresql`.
- [ ] Đã đăng nhập, tạo phòng và quét QR thử bằng điện thoại.
- [ ] Đã thử trả lời, bảng xếp hạng và xuất Excel.
