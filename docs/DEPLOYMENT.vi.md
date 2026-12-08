# Kiểm thử môi trường

Bản tiếng Việt là phòng kiểm thử local, không phải bot xác minh. Khuyến nghị thử trên Windows trước. Cần Node.js >= 22.15; không cần trình duyệt tự động hóa, proxy, database hoặc tài nguyên trả phí.

Chạy kiểm thử: `node --test lab-vi/server.test.mjs`.
Khởi động giao diện: `node lab-vi/server.mjs`.

Mở http://127.0.0.1:8787 trên cùng máy. Nếu cổng bị chiếm, đóng phiên cũ; không mở cổng trên firewall. Đăng nhập bằng mật khẩu ngẫu nhiên trong terminal và chọn kịch bản mô phỏng.

Trên Linux hoặc ARM64, có thể kiểm tra bằng cùng lệnh test với Node.js tương thích. Chưa kiểm chứng thực tế trên Oracle ARM64. Không cần Camoufox cho phòng kiểm thử này. Không đưa ứng dụng ra Internet; không tạo VPS, volume hoặc dịch vụ trả phí chỉ để chạy bản demo.
