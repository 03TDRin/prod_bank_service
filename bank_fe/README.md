# Bank Service (Frontend)

Giao diện web cho `bank_service`: phía khách hàng và phía quản trị. Viết bằng Next.js 16, React 19, Tailwind CSS 4.

## Chạy local

Cần chạy BE `bank_service_fix` trước (`docker compose up -d --build`, API ở cổng 8090).

```bash
cp .env.example .env.local   # API_URL=http://localhost:8090
pnpm install
pnpm dev                     # http://localhost:3020
```

Chạy bản build: `pnpm build && pnpm start`.

### Tài khoản dùng thử

| Vai trò | Tài khoản | Mật khẩu |
|---|---|---|
| Khách hàng | `demo1`, `demo2` | `Demo@123` |
| Quản trị | `admin` | `Admin@123` |

Đăng nhập bằng `admin` sẽ vào `/admin`. Khách hàng vào `/`.

## Cách FE gọi API

```
Trình duyệt  ->  /bff/<đường dẫn>  (Next server)  ->  BE /api/<đường dẫn>
```

- **Đăng nhập** (`POST /session`): server Next gọi `/api/auth/login`, rồi lưu token JWT vào cookie **httpOnly**. JavaScript trên trình duyệt không đọc được token, nên lỗi XSS cũng không lấy được.
- **Các API khác** đi qua `/bff/...`. Server gắn `Authorization: Bearer <token>` rồi chuyển tiếp sang BE. Nhờ vậy không cần cấu hình CORS.
- **BE trả 401:** xoá cookie và đưa về trang đăng nhập.
- **`src/proxy.ts`:** chặn trang khi chưa đăng nhập, và chặn khách hàng vào `/admin`. Đây chỉ để điều hướng cho tiện. Quyền thật do BE kiểm tra ở từng API.

## Màn hình

### Khách hàng

| Trang | Việc |
|---|---|
| `/login`, `/register` | Đăng nhập, đăng ký (tạo sẵn 1 tài khoản thanh toán) |
| `/` | Số dư từng tài khoản, hạn mức đã dùng trong ngày, giao dịch gần đây, số thông báo chưa đọc |
| `/transfer` | Chuyển tiền 4 bước: người nhận, số tiền, xác nhận, kết quả |
| `/history` | Lịch sử giao dịch. Lọc theo tài khoản, loại, khoảng ngày, khoảng tiền. Tiền vào màu xanh, tiền ra màu đỏ |
| `/payments` | Thanh toán định kỳ: tạo, sửa, tạm dừng hoặc bật lại, huỷ |
| `/alerts` | Thông báo, đánh dấu đã đọc. Chuông trên đầu trang tự cập nhật mỗi 30 giây |
| `/profile` | Sửa hồ sơ, đổi mật khẩu, lịch sử trạng thái tài khoản |

### Quản trị

| Trang | Việc |
|---|---|
| `/admin` | Số khách hàng, số tài khoản, tài khoản đang khoá, lượt chuyển khoản hôm nay, báo cáo gần nhất |
| `/admin/customers` | Danh sách, tìm kiếm, chi tiết, tạo khách hàng, mở thêm tài khoản |
| `/admin/accounts` | Tìm tài khoản, nạp tiền, khoá hoặc mở (bắt buộc lý do), đổi hạn mức ngày |
| `/admin/transactions` | Giao dịch toàn hệ thống, lọc và phân trang |
| `/admin/payments` | Theo dõi lệnh định kỳ, chạy ngay các lệnh đến hạn |
| `/admin/status-history` | Lịch sử khoá/mở tài khoản, lọc theo số tài khoản, trạng thái, khoảng ngày |
| `/admin/reports` | Tạo báo cáo theo ngày, tuần, tháng, năm. Biểu đồ tổng tiền. Tải file CSV mở bằng Excel |

## Cấu trúc thư mục

```
src/
  proxy.ts                 chặn trang theo đăng nhập và role
  app/session/route.ts     đăng nhập / đăng xuất (cookie httpOnly)
  app/bff/[...path]/       chuyển tiếp API sang BE
  app/(auth)/              đăng nhập, đăng ký
  app/(bank)/              các trang khách hàng
  app/admin/               các trang quản trị
  components/              khung trang, form, bảng, thẻ tài khoản
  lib/api.ts               gọi API, xử lý lỗi, hook tải dữ liệu
  lib/format.ts            định dạng tiền VND, ngày giờ, nhãn tiếng Việt
  lib/types.ts             kiểu dữ liệu khớp DTO của BE
```
