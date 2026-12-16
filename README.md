# PyHero — Học Python từ Tân binh thành Anh hùng

Ứng dụng web/PWA học lập trình Python 3 theo phong cách Duolingo, bám sát chuẩn kiến thức Python căn bản và chương trình **SGK Tin học 10 THPT (GDPT 2018)**, tích hợp trình chạy Python thật trên trình duyệt (Pyodide WebAssembly) và **Chế độ Lớp học** (Cloudflare Workers + D1 SQLite).

## Tính năng nổi bật

- **10 Chuyên đề (Units) hoàn chỉnh**: Biến & `print()`, Kiểu dữ liệu & `input()`, Rẽ nhánh `if-elif-else`, Vòng lặp `for`/`range()`, Vòng lặp `while`/`break`/`continue`, Danh sách `list`, Xâu ký tự `str`, Hàm `def` & Bắt lỗi `try-except`, Thư viện `math` & `random`, Kiểm thử & Gỡ lỗi. Mỗi Unit ghi rõ số bài tương ứng trong SGK Kết nối tri thức và Cánh diều.
- **Sổ tay kiến thức nhanh**: 53 thẻ kiến thức trực quan có nút **Chạy thử ví dụ** ngay tại chỗ.
- **6 cơ chế bài tập tương tác**: Điền vào chỗ trống (`[1–4]` phím tắt), Dự đoán Output, Sắp xếp & Thụt lề code (`Parsons Problem`), Bắt lỗi Python kèm dịch Traceback tiếng Việt, Ghép câu lệnh và **Ải Boss viết & chấm code Python thật**.
- **Vòng lặp giữ chân & Ôn tập**: Đáp án được trộn lại ở mỗi lượt học, trả lời sai đưa về cuối bài để làm lại, Kho lỗi sai ôn cách quãng (đúng 2 lần ở 2 ngày khác nhau mới tính là đã khắc phục), Phòng luyện Hồi tim ❤️, Streak 🔥, Nhiệm vụ hằng ngày, Âm thanh Web Audio synth, Sáng/Tối.
- **Chế độ Lớp học**: Giáo viên tạo lớp (mã 6 ký tự), giao bài, mở khóa thẳng Unit đang học trên lớp, xem code Ải Boss của học sinh, thống kê lỗi sai phổ biến của cả lớp và xuất bảng điểm CSV chuẩn Excel.

## Chạy trên máy cá nhân

Yêu cầu Node.js >= 22 (đã tích hợp `node:sqlite` cho cầu nối API lớp học cục bộ) và Python 3 (nếu chạy script kiểm định học liệu).

```powershell
npm install
npm run dev
```

Mở `http://localhost:5173`. Cả giao diện React lẫn API `/api/*` của Chế độ Lớp học đều chạy ngay trên một cổng duy nhất (dữ liệu SQLite cục bộ lưu tại `.wrangler/local-pyhero.sqlite`, đổi nơi lưu bằng biến môi trường `PYHERO_DB_PATH`).

## Kiểm thử & Kiểm định

```powershell
# 1. Kiểm định toàn bộ học liệu bằng Python thật trên máy
npm run validate-data

# 2. Chạy unit test & integration test API Lớp học
npm test

# 3. Kiểm tra TypeScript & build bản production (dist/)
npm run build
```

`npm run validate-data` chạy mọi đáp án và cả mọi phương án nhiễu: phương án sai mà cho cùng kết quả với đáp án, cách xếp code khác cũng đúng nhưng chưa khai báo, hay thông báo lỗi không khớp Python thật đều bị báo. Code chạy trên trình duyệt và khi kiểm định dùng chung file `public/pyhero-runtime.py`.

## Tài khoản Test Mẫu (Tự động khởi tạo)

Khi khởi động ứng dụng, hệ thống tự động tạo sẵn bộ tài khoản mẫu cho cả 3 vai trò (có nút đăng nhập **1 chạm** trên giao diện `/classroom`, `/teacher` và `/admin`):

| Vai trò | Đường dẫn | Mã lớp | Tên đăng nhập | Mật khẩu / PIN |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `/admin` | — | `admin` | `admin12345` |
| **Giáo viên (`GV`)** | `/teacher` | `DEMO10` *(chủ lớp)* | `gv` | `gv123456` |
| **Học sinh (`HS`)** | `/classroom` | `DEMO10` | `hs` *(hoặc `hs2`, `hs3`)* | `1234` |

> Đặt `DISABLE_DEMO_ACCOUNTS=1` trong biến môi trường nếu muốn tắt tự tạo tài khoản mẫu trên môi trường production.

## Đăng nhập bằng Google (Google OAuth 2.0 / OIDC)

Backend Worker xác thực chữ ký **RS256 JWT** trực tiếp từ Google JWKS (`https://www.googleapis.com/oauth2/v3/certs`) qua Web Crypto API ở endpoint `POST /api/auth/google`:

1. Tạo OAuth 2.0 Web Client ID trên Google Cloud Console, thêm Authorized JavaScript origins (`http://localhost:5174`, `http://localhost:5173`, và URL `https://pyhero.<subdomain>.workers.dev`).
2. Sao chép `.dev.vars.example` thành `.dev.vars` (hoặc cấu hình Environment Variables trên Cloudflare Workers):
   ```ini
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ADMIN_EMAILS=admin@example.com
   ```
3. Giao diện `/classroom`, `/teacher` và `/admin` sẽ tự động hiển thị nút Google Identity Services chính thức.

## Triển khai lên Cloudflare Workers + D1

```powershell
# 1. Đăng nhập tài khoản Cloudflare (chỉ cần 1 lần)
npx wrangler login

# 2. Kiểm tra build Worker không cần đăng nhập
npm run cf:dry-run

# 3. Tự động tạo D1 pyhero-db, cập nhật wrangler.toml, chạy migration, build & deploy
npm run cf:deploy
```

Để gắn `GOOGLE_CLIENT_ID` và `ADMIN_EMAILS` trên Cloudflare Workers:

```powershell
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put ADMIN_EMAILS
```
