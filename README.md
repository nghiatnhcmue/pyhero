# PyHero — Học Python từ Tân binh thành Anh hùng

Ứng dụng web/PWA học lập trình Python 3 theo phong cách Duolingo, bám sát chuẩn kiến thức Python căn bản và chương trình **SGK Tin học 10 THPT (GDPT 2018)**, tích hợp trình chạy Python thật trên trình duyệt (Pyodide WebAssembly) và **Chế độ Lớp học** (Cloudflare Workers + D1 SQLite).

## Tính năng nổi bật

- **23 Chuyên đề (Unit), 161 chặng học**: từ biến & `print()`, rẽ nhánh, vòng lặp, `list`, `str`, hàm & `try-except`, `math` & `random`, kiểm thử & gỡ lỗi, tới từ điển & tập hợp, bảng hai chiều, sắp xếp & tìm kiếm, đệ quy, đồ thị, tham lam, quy hoạch động, tổ hợp, hình học, đường đi ngắn nhất, cấu trúc dữ liệu nâng cao và đọc ghi tệp. Unit nào có trong SGK Tin học (Kết nối tri thức, Cánh diều) thì ghi kèm số bài tương ứng.
- **Sổ tay kiến thức nhanh**: 143 thẻ kiến thức trực quan có nút **Chạy thử ví dụ** ngay tại chỗ.
- **6 cơ chế bài tập tương tác**: Điền vào chỗ trống (`[1–4]` phím tắt), Dự đoán Output, Sắp xếp & Thụt lề code (`Parsons Problem`), Bắt lỗi Python kèm dịch Traceback tiếng Việt, Ghép câu lệnh và **Ải Boss viết & chấm code Python thật**.
- **Kho bài tập**: 1.380 bài có sẵn (60 bài mỗi Unit, 5 mức độ), cộng thêm bài giáo viên soạn được Admin duyệt.
- **Đội tuyển**: phòng thi tính giờ kiểu OI/ICPC với bộ đề PyHero soạn và danh mục đề thi thật. Đề thật chấm được dùng đề viết lại và bộ test của PyHero. Hết giờ thì code chưa nộp được chấm tự động. Giáo viên ghép đề, giao đề theo khung giờ cho lớp và xem bảng điểm.
- **Sân chơi (Mini-IDE)**: nhiều tệp, nhập `input()`, bộ test riêng, chạy từng bước xem biến, đo tốc độ, chia sẻ code bằng link.
- **Vòng lặp giữ chân & Ôn tập**: Đáp án được trộn lại ở mỗi lượt học, trả lời sai đưa về cuối bài để làm lại, Kho lỗi sai ôn cách quãng (đúng 2 lần ở 2 ngày khác nhau mới tính là đã khắc phục), Phòng luyện Hồi tim ❤️, Streak 🔥, Nhiệm vụ hằng ngày, Âm thanh Web Audio synth, Sáng/Tối.
- **Chế độ Lớp học**:
  - Dán danh sách từ Excel để tạo tài khoản cho cả lớp một lần, hoặc cho học sinh tự vào bằng mã lớp.
  - Giao Unit và bài trong Kho kèm hạn nộp. Học sinh thấy việc cần làm ngay trên bản đồ học; giáo viên thấy ai đã xong, ai xong muộn, ai còn thiếu gì và đọc được code đã nộp.
  - Mở khóa thẳng Unit đang học trên lớp, thống kê lỗi sai phổ biến, xuất bảng điểm CSV mở được bằng Excel.
- **Tài khoản**: phải đăng nhập, tiến độ lưu trên máy chủ. Người tự học đăng nhập bằng Google hoặc tên đăng nhập và mã PIN, sau này nhập mã lớp thì mang theo tiến độ. Mọi người tự đổi mã PIN, mật khẩu ở mục **Tài khoản**; quên thì giáo viên (hoặc Admin) đặt lại. Tài khoản giáo viên mới phải chờ Admin duyệt.

## Chạy trên máy cá nhân

Yêu cầu Node.js >= 22.13 (có sẵn `node:sqlite` cho API lớp học cục bộ) và Python 3 (cho `npm test` và script kiểm định học liệu).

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

`npm run validate-data` chạy mọi đáp án và cả mọi phương án nhiễu: phương án sai mà cho cùng kết quả với đáp án, cách xếp code khác cũng đúng nhưng chưa khai báo, hay thông báo lỗi không khớp Python thật đều bị báo. Code chạy trên trình duyệt và khi kiểm định dùng chung file `public/pyhero-runtime.py`. Lệnh này cũng chạy luôn bước dò test ở dưới.

### Bộ test của bài viết code

Bài viết code khai báo bằng `prog()`, đề Đội tuyển tự soạn thì bằng `bai()`:

| Trường | Dùng cho |
| :--- | :--- |
| `io`, `fn` | Test nhỏ: dữ liệu nhập và kết quả in ra, hoặc lời gọi hàm và giá trị trả về. Có câu gợi ý thì là test ẩn, không có thì hiện trong đề làm ví dụ. |
| `large` | Dữ liệu lớn đúng bằng giới hạn trong đề. Viết dạng `() => …` để chỉ tạo lúc chấm, trang mở không phải chờ. |
| `given` | Đề cho sẵn số liệu trong biến: máy chấm đổi giá trị các biến đó rồi chạy lại, bài gõ sẵn kết quả sẽ không đạt. |
| `final` | Đề yêu cầu đổi giá trị của biến: kiểm tra biến khi chương trình chạy xong. |
| `rules`, `mustUse` | Yêu cầu về cách viết code, ví dụ `calls('print') == 1`. Các hàm dùng được nằm ở lớp `CodeFacts` trong `public/pyhero-runtime.py`. |
| `partial` *(chỉ có ở `bai()`)* | Phần trăm số điểm dành cho dữ liệu nhỏ. Câu chia điểm trong đề được viết ra từ chính trường này. |

`npm run check-tests` báo những trường hợp chưa được test, thêm `-- "^b13-"` để chỉ dò các bài có mã bắt đầu bằng `b13-`. Một bài đạt khi:

- Có hàm sinh dữ liệu hợp lệ trong `scripts/test_quality/inputs/`. Script sửa lời giải mẫu thành hàng loạt bài sai (đổi dấu so sánh, lệch 1 đơn vị, bỏ một điều kiện…); bài nào cho kết quả khác lời giải mẫu trên dữ liệu hợp lệ thì phải trượt ít nhất một test.
- Mỗi giới hạn ghi trong đề có test chạm đúng mốc đó, và không test nào vượt giới hạn.
- Điều kiện ghi bằng lời (có thể có số âm, giá trị trùng nhau, danh sách rỗng, không được sửa danh sách gốc…) đều có test.
- Mỗi điều kiện trong lời giải mẫu có test làm nó đúng và test làm nó sai, vì điều kiện chỉ xảy ra một phía nghĩa là còn thiếu một loại dữ liệu.
- Đề cấm dùng hàm nào hay chia điểm ra sao thì máy chấm làm đúng như vậy.

Giới hạn không thể đạt tới, điều kiện không bao giờ đổi, hoặc câu mà script hiểu sai, thì ghi vào `scripts/test_quality/notes.py` kèm lý do. Bài mức 4, 5 trong Kho và mọi bài Đội tuyển, VNOI còn được so với lời giải thứ hai viết theo cách khác trong `scripts/cross_check/`.

### Thêm đề thi vào mục Đội tuyển

Mỗi đề thi là một tệp trong `scripts/contest/sets/`, tên tệp là mã bộ đề. Trong tệp, mỗi bài gọi `bai()` với đề viết lại bằng lời của PyHero, lời giải mẫu, gợi ý, ví dụ, hàm sinh dữ liệu và lời giải thứ hai. Đề thi chưa có trong danh mục thì khai báo thêm tên kỳ thi, thời gian và danh sách bài bằng `bo_de()`.

```bash
# Chạy thử một bài, không ghi gì
python scripts/contest/build.py --thu hn2526-a

# Tạo test, ghi vào src/data/contest/items/ và cập nhật danh mục bộ đề
python scripts/contest/build.py hn2526
```

Test lớn được lưu bằng công thức dựng dữ liệu để tệp tải về nhỏ. Công thức có ở `scripts/contest/recipe.py` và `src/data/contest/recipe.ts`, sửa một bên thì phải sửa bên kia. `npm test` so dữ liệu hai bên dựng ra.

## Tài khoản mẫu để chạy thử

Chạy `npm run dev` thì máy tự tạo tài khoản mẫu cho cả 3 vai trò (Admin, Giáo viên, Học sinh lớp `DEMO10`), màn hình đăng nhập có nút vào nhanh cho từng vai trò. Dữ liệu mẫu nằm trong `server/seed.ts`.

Bản đưa lên web không có tài khoản mẫu: máy chủ chỉ tạo và cho đăng nhập khi có biến môi trường `DEMO_ACCOUNTS=1`, biến này do `vite.config.ts` đặt lúc chạy trên máy. **Đừng đặt biến này trên Cloudflare**, vì mật khẩu mẫu là công khai. Muốn thử trên máy đúng như trang thật thì đặt `DEMO_ACCOUNTS=0` trong `.dev.vars`.

## Đăng nhập bằng Google

Nút Google dùng **Firebase Auth** khi có Firebase Web API Key và Project ID, nếu không thì dùng **Google Identity Services** với OAuth Client ID. Worker tự kiểm tra chữ ký **RS256 JWT** của token ở endpoint `POST /api/auth/google`.

1. Vào `/admin` → **Cấu hình Google & Hệ thống**, dán cấu hình Firebase (hoặc OAuth Client ID) và danh sách email được cấp quyền Admin. Thay đổi có hiệu lực ngay, không cần deploy lại.
2. Thêm tên miền đang chạy vào **Authorized domains** của Firebase (hoặc Authorized JavaScript origins của OAuth Client ID).
3. Có thể đặt sẵn bằng biến môi trường thay cho bước 1: sao chép `.dev.vars.example` thành `.dev.vars` (hoặc cấu hình Environment Variables trên Cloudflare Workers):
   ```ini
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ADMIN_EMAILS=admin@example.com
   ```

## Triển khai lên Cloudflare Workers + D1

```powershell
# 1. Đăng nhập tài khoản Cloudflare (chỉ cần 1 lần)
npx wrangler login

# 2. Kiểm tra build Worker không cần đăng nhập
npm run cf:dry-run

# 3. Dò bài còn thiếu test (có thì dừng), tạo D1 pyhero-db, cập nhật wrangler.toml, chạy migration, build & deploy
npm run cf:deploy
```

Cơ sở dữ liệu đang chạy tự thêm bảng và cột còn thiếu ở lần gọi đầu tiên sau khi triển khai, không cần chạy lệnh nâng cấp. Khi sửa cấu trúc, sửa cả `server/lib.ts` (hoặc `server/contestRoutes.ts`) lẫn `migrations/0001_init.sql`; `npm test` sẽ báo nếu hai bên lệch nhau.

Để gắn `GOOGLE_CLIENT_ID` và `ADMIN_EMAILS` trên Cloudflare Workers:

```powershell
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put ADMIN_EMAILS
```
