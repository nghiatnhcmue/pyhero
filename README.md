# PyHero — Học Python từ Tân binh thành Anh hùng

Web học lập trình Python 3 bằng tiếng Việt, cài được lên điện thoại và máy tính như một ứng dụng. Code của học sinh chạy bằng Python thật ngay trong trình duyệt (Pyodide), tiến độ và lớp học lưu trên máy chủ (Cloudflare Workers + D1). Nội dung bám theo **SGK Tin học 10 THPT (GDPT 2018)**, Unit nào có trong sách thì ghi kèm số bài của Kết nối tri thức và Cánh diều.

## Dành cho học sinh

**Học theo bản đồ**

- 23 Unit, 161 chặng, 7 kiểu câu hỏi, cuối mỗi Unit là Ải Boss viết code. Trả lời sai thì câu đó quay lại ở cuối bài.
- Học xong một chặng thì xem lại từng câu đã sai, kèm thẻ lý thuyết, video và nút luyện thêm 5 câu cùng kiểu.
- Kiểm tra đầu vào khoảng 10 câu để biết nên học từ Unit nào. Mỗi phần có một đề tổng ôn, từ 8 điểm thì in được giấy chứng nhận.

**Gỡ khi bí bài code**

- Lỗi của Python được giải thích bằng tiếng Việt, chỉ đúng chỗ hay nhầm: nhập `6 3` vào `int(input())` thì được nhắc dùng `map(int, input().split())`.
- Xem code chạy từng dòng: biến đổi ra sao, danh sách và đồ thị vẽ thành hình, mỗi bước có một câu giải thích.
- Nộp chưa đạt 2 lần thì mở phần **Xếp code**: lời giải cắt thành mảnh để xếp lại. Lời giải đầy đủ chỉ mở sau khi xếp xong, hoặc sau 5 lần chưa đạt. Ải Boss thì sau 5 lần mới được xếp code và không có lời giải.
- Hỏi thầy cô ngay tại bài, code đang viết được gửi kèm. Làm đạt rồi thì có góp ý để viết code gọn hơn.
- Code viết dở được giữ lại trên máy, code đã nộp mở lại được ở máy khác.

**Luyện tập và ôn lại**

- Kho 1.840 bài chia 5 mức độ, và Sổ lỗi sai nhắc ôn cách quãng: nhớ đúng ở 2 ngày khác nhau mới tính là đã khắc phục.
- Thử thách mỗi ngày, Luyện tự chọn, Thẻ ghi nhớ, Thi thử, Theo dõi biến, Tự gõ kết quả, Phòng thí nghiệm thuật toán, Dự án nhỏ.
- 8 trò chơi: Robot Bibi, Đấu trùm, Đua tốc độ, Săn bọ, Leo đỉnh, Lật thẻ, Gõ code, Đấu đôi.
- 39 video chạy code từng bước, có câu hỏi giữa chừng, và 14 bài giảng YouTube.

**Đội tuyển**

- 20 đề PyHero soạn và 210 đề thi thật, trong đó 156 đề chấm được bằng đề viết lại và bộ test của PyHero.
- Làm cả đề trong phòng thi tính giờ kiểu OI hoặc ICPC, hoặc luyện riêng từng bài trong 930 bài theo 16 chủ đề.

**Công cụ**

- **Sổ tay**: 143 thẻ lý thuyết chạy thử được, 148 lệnh Python, 51 lỗi hay gặp, 118 từ tiếng Anh trong lập trình, ghi chú riêng. `Ctrl K` tìm nhanh mọi thứ.
- **Viết code**: nhiều tệp, nhập dữ liệu, tự đặt bộ test, chạy từng bước, đo tốc độ, chia sẻ code bằng đường dẫn.
- **Tiến bộ**: lịch học, phần còn yếu, huy hiệu, kế hoạch học, code đã viết, báo cáo để in. Có đồng hồ tập trung.
- Ba cỡ chữ, nền sáng hoặc tối. Máy có giọng tiếng Việt thì nghe đọc được lý thuyết và video.

## Dành cho giáo viên

- Dán danh sách từ Excel để tạo tài khoản cho cả lớp, hoặc cho học sinh tự vào bằng mã lớp.
- Giao Unit và bài trong Kho kèm hạn nộp, xem ai đã xong, ai muộn, ai còn thiếu gì và đọc code đã nộp. Bài được giao thì không có Xếp code và lời giải.
- Ghép đề thi, giao theo khung giờ và xem bảng điểm.
- Xem tiến bộ của từng học sinh, trả lời câu hỏi, in báo cáo, xuất bảng điểm CSV mở được bằng Excel.
- Mở khóa thẳng Unit đang học trên lớp, xem lỗi sai phổ biến, soạn bài mới cho Kho (Admin duyệt rồi mới dùng chung).

## Tài khoản

Phải đăng nhập mới học được. Người tự học đăng nhập bằng Google hoặc tên đăng nhập và mã PIN, sau này nhập mã lớp thì mang theo tiến độ. Mọi người tự đổi mã PIN, mật khẩu ở mục **Tài khoản**; quên thì giáo viên hoặc Admin đặt lại. Tài khoản giáo viên mới phải chờ Admin duyệt.

## Chạy trên máy cá nhân

Yêu cầu Node.js >= 22.13 (có sẵn `node:sqlite` cho API lớp học cục bộ) và Python 3 (cho `npm test` và script kiểm định học liệu).

```powershell
npm install
npm run dev
```

Mở `http://localhost:5173`. Giao diện và API `/api/*` chạy chung một cổng. Dữ liệu lưu ở `.wrangler/local-pyhero.sqlite`, đổi nơi lưu bằng biến môi trường `PYHERO_DB_PATH`.

## Kiểm tra trước khi đưa lên

| Lệnh | Kiểm tra gì |
| :--- | :--- |
| `npm run validate-data` | Chạy toàn bộ học liệu bằng Python thật trên máy. Mất khoảng 5 phút. |
| `npm test` | Test của ứng dụng, API và bộ chạy Python. Mất khoảng 6 phút, phần lớn ở `tests/curriculum.test.ts`. |
| `npm run build` | Kiểm tra TypeScript và build ra `dist/`. |

`validate-data` chạy mọi đáp án và cả mọi phương án nhiễu: phương án sai mà cho cùng kết quả với đáp án, cách xếp code khác cũng đúng nhưng chưa khai báo, hay thông báo lỗi không khớp Python thật đều bị báo. Trò chơi, video, thẻ ghi nhớ, Phòng thí nghiệm, Dự án nhỏ và Sổ tay cũng được chạy thử, và bước dò bài thiếu test (`npm run check-tests`) nằm sẵn trong lệnh này. Trình duyệt và lúc kiểm tra dùng chung bộ chạy `public/pyhero-runtime.py`.

## Thêm nội dung

| Muốn thêm | Sửa ở |
| :--- | :--- |
| Câu hỏi trong chặng, thẻ lý thuyết | `src/data/curriculum/unitN.ts` |
| Bài trong Kho | `src/data/bank/bankN.ts`, `bankNb.ts`, `bankNc.ts` |
| Màn Robot, trùm | `src/data/games/` |
| Video | `src/data/videos/lessons/`, bài giảng YouTube ở `src/data/videos/youtube.ts` |
| Bảng Theo dõi biến | `src/data/practice/traceTables.ts` |
| Thẻ ghi nhớ | `src/data/cards/seeds.ts` |
| Phòng thí nghiệm, Dự án nhỏ | `src/data/lab/`, `src/data/projects/` |
| Lệnh Python, lỗi hay gặp, từ tiếng Anh | `src/data/reference/` |
| Lời giải thích lỗi Python | `src/lib/pyodide/errorHints.ts`, kèm một ví dụ trong `tests/error-cases.ts` |

Sửa code trong video hoặc bảng Theo dõi biến thì chạy `npm run build-traces` để ghi lại từng bước chạy. `npm test` báo nếu quên.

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

Mỗi bài mới cần một dòng trong `src/data/contest/topics.json`: độ khó từ 1 đến 5, rồi 1 đến 3 chủ đề, để hiện trong mục luyện theo chủ đề.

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
