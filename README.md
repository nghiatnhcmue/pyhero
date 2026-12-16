# PyHero — Học Python từ Tân binh thành Anh hùng

Ứng dụng web/PWA học lập trình Python 3 theo phong cách Duolingo, bám sát chuẩn kiến thức Python căn bản và chương trình **SGK Tin học 10 THPT (GDPT 2018)**, tích hợp trình chạy Python thật trên trình duyệt (Pyodide WebAssembly) và **Chế độ Lớp học** (Cloudflare Workers + D1 SQLite).

## Tính năng nổi bật

- **8 Chuyên đề (Units) hoàn chỉnh**: Biến & `print()`, Kiểu dữ liệu & `input()`, Rẽ nhánh `if-elif-else`, Vòng lặp `for`/`range()`, Vòng lặp `while`/`break`/`continue`, Danh sách `list`, Xâu ký tự `str`, Hàm `def` & Bắt lỗi `try-except`.
- **Sổ tay kiến thức nhanh**: 32 thẻ kiến thức trực quan có nút **Chạy thử ví dụ** ngay tại chỗ.
- **6 cơ chế bài tập tương tác**: Điền vào chỗ trống (`[1–4]` phím tắt), Dự đoán Output, Sắp xếp & Thụt lề code (`Parsons Problem`), Bắt lỗi Python kèm dịch Traceback tiếng Việt, Ghép câu lệnh và **Ải Boss viết & chấm code Python thật**.
- **Vòng lặp giữ chân & Ôn tập**: Trả lời sai đưa về cuối bài để làm lại, Kho lỗi sai (Mistake Vault), Phòng luyện Hồi tim ❤️, Streak 🔥, Nhiệm vụ hằng ngày, Âm thanh Web Audio synth, Sáng/Tối.
- **Chế độ Lớp học**: Giáo viên tạo lớp (mã 6 ký tự), giao bài, mở khóa thẳng Unit đang học trên lớp, xem code Ải Boss của học sinh, thống kê lỗi sai phổ biến của cả lớp và xuất bảng điểm CSV chuẩn Excel.

## Chạy trên máy cá nhân

Yêu cầu Node.js >= 22 (đã tích hợp `node:sqlite` cho cầu nối API lớp học cục bộ) và Python 3 (nếu chạy script kiểm định học liệu).

```powershell
npm install
npm run dev
```

Mở `http://localhost:5173`. Cả giao diện React lẫn API `/api/*` của Chế độ Lớp học đều chạy ngay trên một cổng duy nhất (dữ liệu SQLite cục bộ lưu tại `.wrangler/local-pyhero.sqlite`).

## Kiểm thử & Kiểm định

```powershell
# 1. Kiểm định toàn bộ 8 Unit bằng Python thật trên máy
npm run validate-data

# 2. Chạy unit test & integration test API Lớp học
npm test

# 3. Kiểm tra TypeScript & build bản production (dist/)
npm run build
```

## Triển khai lên Cloudflare Workers + D1

```powershell
npx wrangler d1 create pyhero-db
# Cập nhật database_id nhận được vào wrangler.toml
npm run build
npx wrangler deploy
```
