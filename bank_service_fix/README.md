# Bank Service (Backend)

Spring Boot 3.4, Java 21, SQL Server, JWT. API quản lý khách hàng, tài khoản, chuyển tiền, thanh toán định kỳ, báo cáo, thông báo.

## Chạy local

### Cách 1: Docker (không cần cài Java, SQL Server)

```bash
cp .env.example .env
docker compose up -d --build
```

- Lệnh này chạy SQL Server, tạo database `bank_service_db`, rồi chạy API.
- Swagger: http://localhost:8090/swagger-ui/index.html
- Tắt: `docker compose down`. Thêm `-v` nếu muốn xoá luôn dữ liệu.

### Cách 2: IntelliJ với SQL Server có sẵn trên máy

1. Tạo database: `CREATE DATABASE bank_service_db`
2. Đặt biến môi trường trong Run Configuration:

   ```
   DB_PASSWORD=<mật khẩu sa>;JWT_SECRET=<chuỗi ngẫu nhiên tối thiểu 32 ký tự>
   ```

   Nếu SQL Server không ở `localhost:1433` thì thêm `DB_URL`.
3. Chạy `BankServiceApplication`.

Mật khẩu và khoá JWT **không** ghi trong `application.properties`. Mọi cấu hình xem `.env.example`.

### Tài khoản có sẵn

| Vai trò | Tài khoản | Mật khẩu |
|---|---|---|
| Quản trị | `admin` | `Admin@123` (đổi bằng `ADMIN_PASSWORD`) |
| Khách demo | `demo1`: 10.000.000đ, `demo2`: 5.000.000đ | `Demo@123` |

Khách demo chỉ được tạo khi `SEED_DEMO=true`.

### Chạy test

```bash
./mvnw test
```

Test dùng H2 (database chạy trong bộ nhớ), không cần SQL Server. Các trường hợp được kiểm tra:
- Phân quyền.
- Không chuyển được tiền từ tài khoản người khác.
- Kiểm tra dữ liệu gửi lên.
- Hạn mức ngày.
- Tài khoản bị khoá.
- Thanh toán định kỳ: một lệnh lỗi không kéo theo lệnh khác.
- Báo cáo không cộng trùng.

## Quy ước API cho Frontend

- **Đăng nhập:** `POST /api/auth/login` trả về `data.token` và `data.role` (`USER` hoặc `ADMIN`). Mọi API khác gửi header `Authorization: Bearer <token>`.
- **Định dạng phản hồi:** mọi API trả cùng một dạng:

  ```json
  { "data": ..., "resultCode": "200", "resultDesc": "Thông báo" }
  ```

- **Mã lỗi:**

  | Mã | Ý nghĩa |
  |---|---|
  | 400 | Dữ liệu sai. `data` = `{ "tên trường": "lỗi" }` nếu do kiểm tra dữ liệu |
  | 401 | Chưa đăng nhập hoặc token hết hạn |
  | 403 | Không có quyền |
  | 404 | Không tìm thấy |
  | 409 | Trùng dữ liệu (username, email, số điện thoại) |

- **Danh sách có phân trang:** `?page=0&size=20`, trả về `data = { items, page, size, totalItems, totalPages }`.
- **Tiền:** dạng số (BigDecimal), đơn vị đồng.
- **Giao dịch:** có `direction` = `IN` (tiền vào) hoặc `OUT` (tiền ra), và `balanceAfter` = số dư sau giao dịch.

### Khách hàng

| API | Việc |
|---|---|
| `POST /api/auth/register` | Đăng ký: username, password, lastName, firstName, email, phoneNumber |
| `GET /api/auth/me` | Thông tin người đăng nhập, kèm danh sách tài khoản |
| `PUT /api/auth/change-password` | Đổi mật khẩu |
| `GET /api/customers/me`, `PUT /api/customers/update/{publicId}` | Xem, sửa hồ sơ |
| `GET /api/accounts/my-accounts`, `GET /api/accounts/{số TK}` | Tài khoản của mình (có `spentToday`, `dailyLimit`) |
| `GET /api/accounts/receiver-info?accountNumber=` | Tên người nhận trước khi chuyển |
| `POST /api/transactions/transfer` | Chuyển tiền: `{ fromAccountNumber, toAccountNumber, amount, description }` |
| `GET /api/transactions/history/{số TK}`, `POST /api/transactions/search` | Lịch sử, tìm giao dịch |
| `/api/periodical-payments` | Thanh toán định kỳ: tạo, `my-payments`, sửa, tạm dừng, xoá |
| `GET /api/alerts`, `/unread-count`, `PATCH /{id}/read`, `PATCH /read-all` | Thông báo |
| `GET /api/account-status-history/{số TK}`, `POST /user-search` | Lịch sử trạng thái tài khoản |

### Admin (role ADMIN)

| API | Việc |
|---|---|
| `GET /api/customers/all`, `POST /api/customers` | Danh sách khách, tạo khách mới kèm tài khoản |
| `POST /api/accounts/create`, `POST /api/accounts/deposit` | Mở thêm tài khoản, nạp tiền |
| `PUT /api/accounts/{số TK}/status`, `PUT /api/accounts/{số TK}/limit` | Khoá/mở (bắt buộc lý do), đổi hạn mức |
| `GET /api/accounts/search` | Tra cứu tài khoản |
| `GET /api/account-status-history`, `POST /search` | Lịch sử trạng thái toàn hệ thống |
| `GET /api/periodical-payments/search`, `POST /run-now` | Xem lệnh định kỳ, chạy ngay các lệnh đến hạn |
| `/api/reports` | Tạo, xem báo cáo |

## Thay đổi so với bản gốc

### Bảo mật
- Thêm role `ADMIN`. API quản trị bị chặn với khách hàng.
- Mọi API của khách hàng lấy người dùng từ token và kiểm tra chủ tài khoản. Không còn xem, sửa, chuyển tiền được trên tài khoản người khác.
- Mật khẩu DB và khoá JWT chuyển sang biến môi trường.
- CORS chỉ cho domain khai báo.
- Token sai hoặc hết hạn trả 401 dạng JSON.

### Chuyển tiền
- Gộp logic của 2 API chuyển tiền.
- Chặn số tiền âm và chuyển cho chính mình.
- Áp dụng hạn mức ngày.
- Khoá dòng tài khoản khi trừ tiền, nên nhiều lệnh gửi cùng lúc không làm âm số dư.
- Tiền đổi từ `Double` sang `BigDecimal`.

### Nạp tiền
- Chỉ admin được nạp.

### Thanh toán định kỳ
- Mỗi lệnh chạy trong transaction riêng: một lệnh lỗi không huỷ các lệnh khác. Lệnh lỗi gửi thông báo cho khách.
- Tạo lệnh bằng số tài khoản thay vì id nội bộ.
- Lưu nội dung lệnh. Thêm API xoá lệnh.

### Báo cáo
- Không cộng trùng 2 dòng của một lần chuyển khoản.
- Tự tạo báo cáo tháng vào ngày 1.
- Kiểm tra ngày bắt đầu phải trước ngày kết thúc.

### Lịch sử trạng thái
- Lưu trạng thái cũ và người thay đổi.
- Tìm kiếm không còn bắt buộc đủ mọi điều kiện.

### Đăng ký
- Nhận đủ họ tên, email, số điện thoại, có kiểm tra dữ liệu, báo trùng rõ ràng.
- Số tài khoản thống nhất dạng `VNB` + 10 số.

### API và dọn code
- Định dạng phản hồi thống nhất.
- Lỗi nhập liệu trả 400 kèm lỗi từng trường (bản cũ trả 500).
- Thêm phân trang và các API còn thiếu cho FE.
- Xoá code không dùng: login lưu mật khẩu dạng chữ thường, enum thừa.

### Lưu ý khi dùng lại database của bản cũ

API vẫn chạy được: Hibernate tự thêm cột mới, user cũ được coi là `USER`. Nhưng các cột tiền cũ vẫn là kiểu `float`. Khi demo nên tạo database mới để mọi cột đúng kiểu `decimal(19,2)`.
