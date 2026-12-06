# Bank Service

Đồ án hệ thống ngân hàng số: khách hàng chuyển tiền, đặt lệnh thanh toán định kỳ, nhận thông báo biến động số dư; quản trị viên quản lý khách hàng, tài khoản, giao dịch và báo cáo.

| Thư mục | Nội dung |
|---|---|
| `bank_service_fix/` | Backend: Spring Boot 3, Java 21, SQL Server, JWT |
| `bank_fe/` | Frontend: Next.js, Tailwind CSS |
| `clip.zip` | Clip demo từng chức năng |
| `Bank service.docx` | Đề bài |
| `HUONG-DAN-CHAY.docx` | Hướng dẫn cài đặt và chạy |
| `KIEN-THUC-CAN-HOC.docx` | Kiến thức dùng trong dự án |
| `CAU-HOI-BAO-VE.docx` | Câu hỏi thường gặp khi bảo vệ |

## Chạy nhanh

Cần Docker Desktop, Node.js 20+ và pnpm.

```bash
# Backend: http://localhost:8090 (Swagger: /swagger-ui/index.html)
cd bank_service_fix
cp .env.example .env
docker compose up -d --build

# Frontend: http://localhost:3020
cd bank_fe
cp .env.example .env.local
pnpm install
pnpm dev
```

Tài khoản mẫu: `admin` / `Admin@123`, `demo1` / `Demo@123`, `demo2` / `Demo@123`.

Chi tiết và cách xử lý lỗi xem `HUONG-DAN-CHAY.docx`.
