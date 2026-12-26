import type { VideoLesson } from '../types.ts';

export const UNIT_7_VIDEOS: VideoLesson[] = [
  {
    id: 'v7-1',
    unitId: 'unit-7',
    title: 'Xâu: lấy, cắt, ghép',
    summary: 'Xâu giống danh sách ở điểm nào, khác ở điểm nào, và cách in đẹp bằng f-string.',
    scenes: [
      { kind: 'intro', say: 'Một đoạn chữ trong Python gọi là xâu. Mỗi ký tự trong xâu đều có chỉ số riêng.' },
      {
        kind: 'code',
        title: 'Mỗi ký tự một ô',
        code: `s = 'Python'
print(s[0], s[-1])
print(s[2:5])
print(len(s))`,
        look: { pointers: { s: [] } },
        beats: [
          { type: 1, run: 1, say: 'Xâu Python có sáu ký tự, đánh số từ 0 tới 5, y như danh sách.' },
          { type: 2, run: 2, say: 'Lấy ký tự đầu bằng s[0], ký tự cuối bằng s[-1].' },
          { type: 3, run: 3, say: 'Cắt lát cũng vậy: từ ô 2 tới trước ô 5, được tho.' },
          { type: 4, run: 4, say: 'len() đếm số ký tự. Dấu cách cũng tính là một ký tự.' },
        ],
      },
      {
        kind: 'code',
        title: 'Xâu không sửa được từng ô',
        code: `ten = 'Lan'
ten[0] = 'H'`,
        look: { pointers: { ten: [] } },
        beats: [
          { type: 2, run: 1, say: 'Muốn đổi Lan thành Han, ta thử gán vào ô số 0 giống như danh sách.' },
          { run: 'end', say: 'Python báo lỗi TypeError. Xâu đã tạo ra thì không sửa từng ký tự được.' },
        ],
      },
      {
        kind: 'code',
        title: 'Tạo xâu mới thay cho sửa',
        code: `ten = 'Lan'
ten = 'H' + ten[1:]
ten.upper()
print(ten)
ten = ten.upper()
print(ten)`,
        look: { pointers: { ten: [] } },
        beats: [
          { type: 2, run: 2, say: 'Cách làm đúng: ghép chữ H với phần còn lại, rồi gán lại cho ten.' },
          { type: 4, run: 4, say: 'upper() tạo ra một xâu viết hoa mới. Không gán lại thì kết quả mất luôn, ten vẫn là Han.' },
          { type: 6, run: 'end', say: 'Gán lại cho ten thì mới giữ được xâu viết hoa.' },
        ],
      },
      {
        kind: 'code',
        title: 'In đẹp với f-string',
        code: `ten = 'An'
diem = 8.456
print(f'{ten} được {diem} điểm')
print(f'{ten} được {diem:.1f} điểm')`,
        beats: [
          { type: 3, run: 3, say: 'Đặt chữ f trước dấu nháy, rồi viết tên biến trong ngoặc nhọn. Python tự thay bằng giá trị.' },
          { type: 4, run: 4, say: 'Thêm :.1f để làm tròn còn một chữ số sau dấu phẩy.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `s = 'hoa hồng'
s.replace('hồng', 'cúc')
print(s)`,
        options: ['hoa hồng', 'hoa cúc', 'cúc', 'Báo lỗi'],
        correct: 0,
        why: 'replace() tạo ra xâu mới nhưng không ai giữ lại, nên s vẫn như cũ. Phải viết s = s.replace(...).',
      },
      {
        kind: 'recap',
        say: 'Xâu không sửa được, nhưng tạo xâu mới thì rất dễ.',
        points: ['Lấy ký tự và cắt lát giống như danh sách.', 'Không gán được vào s[0].', 'upper(), replace() trả về xâu mới, nhớ gán lại.'],
      },
    ],
  },
  {
    id: 'v7-2',
    unitId: 'unit-7',
    title: 'split() và join()',
    summary: 'Tách câu thành từ rồi nối lại, và duyệt từng ký tự.',
    scenes: [
      { kind: 'intro', say: 'Hai công cụ hay dùng nhất khi xử lý chữ: split() để tách, join() để nối.' },
      {
        kind: 'code',
        title: 'Tách ra rồi nối lại',
        code: `cau = 'học   lập trình  vui'
tu = cau.split()
print(len(tu))
print('-'.join(tu))`,
        beats: [
          { type: 1, run: 1, say: 'Câu này có chỗ thừa mấy dấu cách.' },
          { type: 2, run: 2, say: 'split() cắt ở chỗ có dấu cách và bỏ hết dấu cách thừa. Ta được danh sách các từ.' },
          { type: 3, run: 3, say: 'Đếm số từ thì chỉ cần đếm số phần tử: 4 từ.' },
          { type: 4, run: 4, say: 'join() làm ngược lại: nối các từ, đặt dấu gạch ngang vào giữa.' },
        ],
      },
      {
        kind: 'code',
        title: 'Tách theo dấu khác',
        code: `ngay = '25/12/2026'
d, m, y = ngay.split('/')
print(d)
print(int(y) + 1)`,
        beats: [
          { type: 2, run: 2, say: 'Ghi dấu gạch chéo trong ngoặc thì split() cắt theo dấu đó. Ba mảnh được gán vào ba biến.' },
          { type: 3, run: 3, say: "Nhìn kỹ: d là '25' có dấu nháy, vẫn là chữ." },
          { type: 4, run: 4, say: 'Muốn tính toán thì vẫn phải đổi bằng int().' },
        ],
      },
      {
        kind: 'code',
        title: 'Duyệt từng ký tự',
        code: `s = 'P12, tầng 3'
dem = 0
for c in s:
    if c.isdigit():
        dem += 1
print(dem)`,
        beats: [
          { type: 5, run: 2, say: 'Vòng for đi qua từng ký tự của xâu. isdigit() hỏi: ký tự này có phải chữ số không?' },
          { run: 4, say: 'Ký tự đầu là chữ P, không phải chữ số.' },
          { run: [5, 2], say: 'Hai ký tự tiếp theo là 1 và 2, dem tăng lên 2.' },
          { type: 6, run: 'end', say: 'Đi hết xâu, gặp thêm số 3. Tổng cộng 3 chữ số.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `a = 'x,y,,z'.split(',')
print(len(a))`,
        options: ['4', '3', '6', '5'],
        correct: 0,
        why: "Ghi rõ dấu phẩy thì giữa hai dấu phẩy liền nhau vẫn có một mảnh rỗng: ['x', 'y', '', 'z'].",
      },
      {
        kind: 'recap',
        say: 'Đề bài cho dữ liệu dạng chữ, thường bước đầu tiên là split().',
        points: ['split() không ghi gì: tách theo dấu cách, bỏ dấu cách thừa.', "dấu.join(danh_sách) nối các xâu lại.", 'Các mảnh sau split() vẫn là chữ.'],
      },
    ],
  },
];
