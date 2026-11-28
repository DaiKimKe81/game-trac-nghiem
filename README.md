# Quiz Tin học THPT – bản MVP triển khai

Nền tảng game học tập realtime cho Tin học THPT lớp 10, 11, 12. Dự án được thiết kế để chạy local và triển khai trên Render với PostgreSQL.

## Tính năng đã có trong bản này

- Đăng nhập khu vực giáo viên bằng `ADMIN_PASSWORD`.
- Ngân hàng câu hỏi tách theo khối 10/11/12; thêm, sửa, xóa, lọc, chọn nhiều câu; xuất ngân hàng ra Excel.
- Dữ liệu mẫu 10 câu/khối để thử nghiệm. Đây là dữ liệu khởi tạo minh họa, giáo viên cần rà soát và bổ sung theo đúng phân phối chương trình/SGK đang dạy.
- Tạo phòng, chọn loại game (Đấu trường kiến thức, Thám tử phá án, Escape Room), chế độ (cá nhân, đội nhóm, 1 vs 1, hợp tác), số câu, thời gian, điểm, nguồn câu hỏi và trộn câu/đáp án.
- QR tham gia có token phòng; học sinh nhập tên; chế độ đội nhóm cho phép tự chọn đội.
- Chế độ đội nhóm: mỗi thành viên trả lời riêng, đội trưởng chốt, hoặc thành viên luân phiên. Đội trưởng là người đầu tiên vào đội.
- Đấu trường câu hỏi realtime qua Socket.IO; thời gian/đáp án/điểm do server xác nhận; chống trả lời hai lần; đáp án đúng chỉ gửi sau khi câu kết thúc.
- Bảng xếp hạng cá nhân và đội, xếp hạng cá nhân theo điểm giảm dần rồi thời gian trả lời đúng tăng dần; bằng cả hai thì đồng hạng.
- Xuất kết quả cuộc chơi ra Excel.
- AI Game Creator dùng API tương thích OpenAI Chat Completions, tạo bản nháp và yêu cầu giáo viên duyệt. API key chỉ ở biến môi trường máy chủ.
- PostgreSQL khi có `DATABASE_URL`; local JSON khi phát triển không cấu hình DB.

## Giới hạn cần biết trong bản MVP

- Thám tử phá án và Escape Room hiện dùng cùng bộ máy câu hỏi/đếm giờ/điểm, có trường cốt truyện để tạo ngữ cảnh. Chưa có bản đồ chứng cứ tương tác, khóa/mật mã nhiều tầng, nhánh kết thúc hoặc biên tập kịch bản kéo-thả.
- Chế độ hợp tác gom người chơi vào một đội chung và hiển thị tổng điểm đội, đồng thời vẫn ghi điểm cá nhân. Bản MVP chưa có cơ chế biểu quyết/đáp án chung hoặc bảng nhiệm vụ hợp tác nhiều bước.
- Dữ liệu mẫu chỉ để chạy thử, không thay thế ngân hàng câu hỏi đã được tổ chuyên môn thẩm định.
- Lưu trữ local JSON phù hợp phát triển đơn máy. Khi triển khai Render nên dùng PostgreSQL. Mô hình lưu trạng thái hiện tại là một JSON document, phù hợp MVP/đơn instance; nếu tải lớn cần chuẩn hóa bảng và bổ sung kiểm soát đồng thời.
- Chưa có quản lý nhiều tài khoản/giáo viên, phân quyền lớp học, chống gian lận nâng cao, hoặc khôi phục phiên người chơi sau khi đóng/mở trình duyệt.

## Chạy trên máy cá nhân

Yêu cầu Node.js 20 trở lên.

```bash
npm install
```

Tạo file `.env` từ `.env.example`, đặt mật khẩu quản trị riêng:

```env
PORT=3000
PUBLIC_URL=http://localhost:3000
ADMIN_PASSWORD=lqd123456
```

Chạy kiểm tra mã nguồn:

```bash
npm test
```

Chạy ứng dụng:

```bash
npm start
```

Mở `http://localhost:3000`.

Nếu muốn điện thoại trong cùng mạng Wi-Fi quét QR: lấy IPv4 của máy tính bằng `ipconfig`, đặt `PUBLIC_URL=http://IPV4:3000`, cho phép Node.js qua Windows Firewall và khởi động lại ứng dụng. Ví dụ `http://192.168.1.20:3000` chỉ là minh họa.

## Triển khai GitHub + Render

### A. Đưa mã nguồn lên GitHub

1. Giải nén ZIP.
2. Tạo repository GitHub mới.
3. Đưa toàn bộ nội dung thư mục dự án lên repository (không đưa `.env`, `node_modules` hoặc dữ liệu bí mật lên GitHub).
4. Commit và push nhánh `main`.

### B. Tạo PostgreSQL trên Render

1. Đăng nhập Render và chọn New → PostgreSQL.
2. Tạo database cùng khu vực với Web Service.
3. Sao chép **Internal Database URL** trong trang database để dùng cho Web Service.

### C. Tạo Web Service

1. Chọn New → Web Service, kết nối repository vừa tạo.
2. Runtime: Node.
3. Build Command: `npm install`.
4. Start Command: `npm start`.
5. Thêm Environment Variables:
   - `NODE_VERSION` = `20`
   - `DATABASE_URL` = Internal Database URL từ PostgreSQL.
   - `ADMIN_PASSWORD` = lqd123456 (mật khẩu mặc định theo yêu cầu; nên đổi sau khi kiểm tra).
   - `PUBLIC_URL` = URL HTTPS của Web Service, ví dụ `https://ten-ung-dung.onrender.com`.
   - `PGSSL` = `false` với Internal Database URL của Render. Nếu nhà cung cấp DB yêu cầu SSL thì đặt `true`.
   - `AI_API_KEY` = khóa API AI (có thể bỏ trống nếu chưa bật AI).
   - `AI_API_URL` = endpoint Chat Completions tương thích (mặc định OpenAI).
   - `AI_MODEL` = tên model mà nhà cung cấp tài khoản của bạn hỗ trợ.
6. Deploy. Sau khi deploy, mở `https://.../api/health`; kết quả mong đợi có `ok: true` và `storage: postgresql`.
7. Mở URL trang chủ, đăng nhập bằng `ADMIN_PASSWORD`.
8. Có thể kiểm tra nhanh dịch vụ tại `/api/health`. Khi tiến trình khởi động lại, phòng đang chạy sẽ khôi phục bộ đếm theo thời hạn đã lưu.

> Không commit khóa API, mật khẩu hoặc file `.env` vào GitHub. Chỉ cấu hình chúng trong Environment của Render.

## Kiểm tra nhanh sau triển khai

1. Đăng nhập giáo viên.
2. Vào Ngân hàng câu hỏi, kiểm tra mỗi khối có dữ liệu mẫu.
3. Tạo phòng 10 câu cho khối 10 (hoặc giảm số câu nếu đã lọc chương/mức độ).
4. Quét QR bằng điện thoại và nhập tên.
5. Nếu chơi đội, chọn đội trước khi vào.
6. Quay lại màn hình giáo viên, chờ danh sách người chơi hiện ra và nhấn Bắt đầu.
7. Trả lời câu hỏi trên điện thoại, kiểm tra đồng hồ, điểm và bảng xếp hạng.
8. Khi kết thúc, xuất Excel từ màn hình giáo viên.

## Các API chính

- `GET /api/health`
- `POST /api/admin/login`
- `GET/POST /api/questions`, `PUT/DELETE /api/questions/:id`
- `POST /api/rooms`, `POST /api/rooms/:id/start`, `POST /api/rooms/:id/close`
- `GET /api/rooms/token/:token`
- `GET /api/rooms/:id/leaderboard`
- `GET /api/results/:roomId.xlsx`
- `POST /api/ai/generate`, `POST /api/scenarios/:id/approve`

Các API quản trị yêu cầu header `x-admin-key` chứa mật khẩu quản trị.


## Học sinh tham gia cuộc thi

1. Giáo viên đăng nhập tại trang chủ bằng mật khẩu mặc định `lqd123456`.
2. Chọn khối, loại game, chế độ thi đấu, số câu và tạo phòng.
3. Mã QR và liên kết tham gia xuất hiện trong khu vực phòng chờ của giáo viên.
4. Học sinh dùng camera điện thoại quét QR (hoặc mở liên kết tham gia), nhập tên, chọn đội nếu có và bấm **Vào phòng**.
5. Giáo viên đợi danh sách học sinh hiện lên rồi bấm **Bắt đầu**. Học sinh sẽ tự chuyển từ phòng chờ sang màn hình làm bài.

Trang học sinh là `/join.html?token=...`; không mở riêng trang này nếu chưa có token của phòng. Trang bảng xếp hạng là `/leaderboard.html?room=...`.
