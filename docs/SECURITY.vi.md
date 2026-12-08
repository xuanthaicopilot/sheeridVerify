# Bảo mật — phòng kiểm thử tiếng Việt

- Chỉ lắng nghe trên địa chỉ vòng lặp 127.0.0.1. Không mở port công khai.
- Mật khẩu phiên ngẫu nhiên được tạo khi khởi động; nhập trong giao diện, không chia sẻ ảnh chụp chứa mật khẩu.
- Không cung cấp dữ liệu cá nhân, giấy tờ, thông tin đăng nhập, liên kết xác minh hoặc tài khoản thật.
- Dữ liệu mẫu và nhật ký ở RAM; khởi động lại sẽ xóa chúng.
- Phòng kiểm thử chỉ dùng thư viện chuẩn Node.js, không cài dependencies của upstream.
- Không khẳng định mã nguồn upstream đã được kiểm toán. Không thực thi các module lịch sử khi kiểm thử bản này.
- Kiểm tra `node --test lab-vi/server.test.mjs` sau mỗi thay đổi. Báo cáo lỗi bằng dữ liệu giả lập đã loại bỏ thông tin riêng tư.
