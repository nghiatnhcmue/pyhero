import type { VideoLesson } from '../types.ts';

export const UNIT_15_VIDEOS: VideoLesson[] = [
  {
    id: 'v15-1',
    unitId: 'unit-15',
    title: 'Đệ quy: hàm gọi chính nó',
    summary: 'Nhìn từng khung hàm mở ra rồi đóng lại khi tính giai thừa.',
    scenes: [
      { kind: 'intro', say: 'Một hàm có thể gọi chính nó. Nghe lạ, nhưng nhìn từng khung hàm mở ra thì rất dễ hiểu.' },
      {
        kind: 'code',
        title: 'Tính 4 giai thừa',
        code: `def gt(n):
    if n == 1:
        return 1
    return n * gt(n - 1)

print(gt(4))`,
        beats: [
          { type: 4, say: '4 giai thừa là 4 nhân 3 nhân 2 nhân 1. Cũng có thể nói: bằng 4 nhân với 3 giai thừa.' },
          { type: 6, run: 'call', say: 'Gọi gt(4). Một khung mở ra với n bằng 4.' },
          { run: 'call', say: 'Muốn có kết quả thì phải biết gt(3). Hàm gọi chính nó, khung mới có n bằng 3. Khung cũ đứng chờ.' },
          { run: 'call', say: 'gt(3) lại cần gt(2).' },
          { run: 'call', say: 'gt(2) cần gt(1). Bốn khung đang mở, ba khung đang chờ.' },
          { run: 'return', say: 'n bằng 1 là trường hợp biết ngay đáp án, trả về 1. Đây là điểm dừng.' },
          { run: 'return', say: 'Khung n bằng 2 có thứ nó chờ: 2 nhân 1 là 2.' },
          { run: 'return', say: 'Rồi 3 nhân 2 là 6.' },
          { run: 'end', say: 'Cuối cùng 4 nhân 6 là 24. Các khung đóng lại lần lượt, từ trong ra ngoài.' },
        ],
      },
      {
        kind: 'points',
        title: 'Hai phần bắt buộc',
        points: [
          { text: 'Điểm dừng', code: 'if n == 1:\n    return 1', say: 'Phải có trường hợp trả lời ngay, không gọi nữa. Thiếu nó thì Python báo lỗi RecursionError.' },
          { text: 'Bước nhỏ dần', code: 'gt(n - 1)', say: 'Mỗi lần gọi, bài toán phải nhỏ hơn, tiến về điểm dừng.' },
          { text: 'Tin vào lời gọi nhỏ hơn', say: 'Khi viết, cứ tin là gt(n - 1) đã đúng. Bạn chỉ cần lo: có nó rồi thì tính gt(n) thế nào.' },
        ],
      },
      {
        kind: 'code',
        title: 'In trước hay sau khi gọi?',
        code: `def dem(n):
    if n == 0:
        return
    dem(n - 1)
    print(n, end=' ')

dem(3)`,
        beats: [
          { type: 7, run: 'call', say: 'Hàm này gọi chính nó trước, rồi mới in.' },
          { run: ['call', 3], say: 'Các khung mở ra liên tục tới n bằng 0. Vẫn chưa in gì.' },
          { run: 5, say: 'n bằng 0 thì dừng. Quay lại khung n bằng 1, bây giờ dòng print mới chạy.' },
          { run: 'end', say: 'Vì vậy số nhỏ in trước: 1 2 3. Đặt print lên trước lời gọi thì sẽ ra 3 2 1.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Chương trình in ra số nào?',
        code: `def f(n):
    if n < 10:
        return n
    return n % 10 + f(n // 10)

print(f(253))`,
        options: ['10', '253', '8', '352'],
        correct: 0,
        why: 'Lấy chữ số cuối cộng với kết quả của phần còn lại: 3 + 5 + 2 = 10. Đây là tổng các chữ số.',
      },
      {
        kind: 'recap',
        say: 'Hiểu một khung hàm là hiểu cả trăm khung.',
        points: ['Luôn viết điểm dừng trước tiên.', 'Mỗi lời gọi phải tiến gần tới điểm dừng.', 'Khung mở sau cùng thì đóng trước tiên.'],
      },
    ],
  },
  {
    id: 'v15-2',
    unitId: 'unit-15',
    title: 'Quay lui: thử, rồi trả lại như cũ',
    summary: 'Liệt kê mọi cách chọn món bằng append, gọi tiếp, rồi pop.',
    scenes: [
      { kind: 'intro', say: 'Có hai món, mỗi món lấy hoặc không lấy. Làm sao để máy liệt kê hết mọi cách?' },
      {
        kind: 'code',
        title: 'Lấy hay không lấy?',
        code: `mon = ['kem', 'chè']
chon = []

def thu(i):
    if i == len(mon):
        print(chon)
        return
    thu(i + 1)
    chon.append(mon[i])
    thu(i + 1)
    chon.pop()

thu(0)`,
        look: { stacks: ['chon'] },
        beats: [
          { type: 2, run: 2, say: 'chon giữ những món đang được chọn, lúc đầu trống.' },
          { type: 11, say: 'thu(i) quyết định cho món thứ i: trước hết thử không lấy, sau đó thử lấy.' },
          { type: 13, run: 6, say: 'Không lấy kem, không lấy chè. Hết món thì in: cách đầu tiên là không chọn gì.' },
          { run: 6, say: 'Quay lại món chè, lần này lấy. In ra cách thứ hai.' },
          { run: 11, say: 'Xong rồi thì pop() bỏ chè ra, trả chon về như trước khi thử.' },
          { run: 9, say: 'Quay lại món kem, bây giờ lấy kem.' },
          { run: 'end', say: 'Với kem trong tay, lại thử không lấy chè rồi lấy chè. Đủ cả 4 cách.' },
        ],
      },
      {
        kind: 'points',
        title: 'Khuôn mẫu quay lui',
        points: [
          { text: '1. Thử một lựa chọn', code: 'chon.append(x)', say: 'Bước một: thử một lựa chọn, ghi nó vào.' },
          { text: '2. Giải tiếp phần còn lại', code: 'thu(i + 1)', say: 'Bước hai: gọi chính hàm đó cho phần còn lại.' },
          { text: '3. Trả lại như cũ', code: 'chon.pop()', say: 'Bước ba: xóa lựa chọn vừa thử, để thử lựa chọn khác. Quên bước này thì kết quả lẫn vào nhau.' },
          { text: 'Cắt bớt nhánh vô ích', code: 'if tong > dich:\n    return', say: 'Nếu biết chắc nhánh này không ra kết quả thì quay về sớm. Nhờ vậy chương trình nhanh hơn rất nhiều.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Có 5 món, mỗi món lấy hoặc không lấy. Có bao nhiêu cách chọn?',
        options: ['32', '10', '25', '5'],
        correct: 0,
        mono: true,
        why: 'Mỗi món có 2 lựa chọn nên có 2 × 2 × 2 × 2 × 2 = 32 cách, kể cả cách không lấy món nào.',
      },
      {
        kind: 'recap',
        say: 'Thử, đi tiếp, trả lại. Ba bước đó giải được Sudoku, xếp hậu và nhiều bài khác.',
        points: ['Thêm lựa chọn, gọi tiếp, rồi xóa lựa chọn.', 'Tới cuối thì ghi nhận kết quả.', 'Cắt nhánh sớm để chạy nhanh.'],
      },
    ],
  },
];
