# sheeridVerify — Vietnamese Safe Edition V1.0

Bản tiếng Việt dành cho nghiên cứu giao diện, hàng đợi và quy trình bất đồng bộ bằng dữ liệu mô phỏng. Không phải dịch vụ xác minh sinh viên và không tích hợp Telegram. Không xác nhận tư cách hoặc quyền lợi thật.

## Chạy thử trên Windows

Yêu cầu Node.js >= 22.15 (khuyến nghị phiên bản LTS). Tải Node.js từ https://nodejs.org/ và mở lại terminal nếu vừa cài.

1. Tải mã nguồn của nhánh `vi-safe-edition` trong kho này và giải nén.
2. Mở `Install.cmd` để kiểm tra phiên bản Node.js. Phòng kiểm thử dùng thư viện chuẩn Node.js nên không cần npm ci hoặc tải trình duyệt.
3. Mở `Start-Local.cmd`. Mật khẩu phiên được tạo ngẫu nhiên và hiển thị trong cửa sổ dòng lệnh.
4. Mở http://127.0.0.1:8787 trong trình duyệt, nhập mật khẩu và chọn kịch bản mô phỏng.
5. Mở `Test-Local.cmd` để kiểm tra API, xác thực, hàng đợi, dừng, khôi phục và xóa tác vụ.

Có thể chạy tương đương bằng `node lab-vi/server.mjs` và `node --test lab-vi/server.test.mjs`. Dừng dịch vụ bằng Ctrl+C.

## Phạm vi

- Giao diện tiếng Việt, kịch bản thành công/thất bại giả lập, trạng thái hàng đợi và nhật ký tiếng Việt.
- Chỉ lắng nghe trên 127.0.0.1, không nhập liên kết xác minh, danh tính, email, ngày sinh, giấy tờ hoặc proxy.
- Không có kết nối từ phòng kiểm thử tới SheerID, Telegram hoặc các dịch vụ xác minh khác. Kết quả chỉ là mô phỏng, không có giá trị chứng minh tư cách.
- Hàng đợi lưu trong bộ nhớ và mất khi dừng. Giới hạn 50 tác vụ, xử lý lần lượt.
- Các lệnh npm mặc định của nhánh này được chuyển sang phòng kiểm thử hoặc chặn thao tác thật. Mã nguồn lịch sử và phụ thuộc của upstream được giữ để tham chiếu, không được phòng kiểm thử sử dụng. Không chạy các module lịch sử như một phần của phòng kiểm thử.

## Cấu trúc

| Đường dẫn | Mục đích |
| --- | --- |
| lab-vi/server.mjs | HTTP server và hàng đợi giả lập |
| lab-vi/public/ | Giao diện tiếng Việt |
| lab-vi/server.test.mjs | Kiểm thử local |
| Install.cmd / Start-Local.cmd / Test-Local.cmd | Tiện ích Windows |
| docs/SECURITY.vi.md | Hướng dẫn bảo mật |
| docs/DEPLOYMENT.vi.md | Kiểm thử môi trường |

Mã nguồn gốc: [JenkinWoo/sheeridVerify](https://github.com/JenkinWoo/sheeridVerify). Giữ nguyên [ISC License](LICENSE). Bản này không có liên kết chính thức với SheerID hoặc bất kỳ trường học nào. Chỉ sử dụng dữ liệu giả lập trong môi trường này.
