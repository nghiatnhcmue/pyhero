import type { VideoLesson } from '../types.ts';

export const UNIT_4_VIDEOS: VideoLesson[] = [
  {
    id: 'v4-1',
    unitId: 'unit-4',
    title: 'Vòng lặp for và range()',
    summary: 'Biến i đi qua những số nào, vòng lặp dừng khi nào.',
    scenes: [
      { kind: 'intro', say: 'Muốn làm một việc 100 lần, bạn không cần viết 100 dòng. Đã có vòng lặp for.' },
      {
        kind: 'code',
        title: 'Lặp lại 4 lần',
        code: `for i in range(4):
    print('Lượt', i)
print('Xong')`,
        beats: [
          { type: 2, say: 'Dòng for nói sẽ lặp mấy lần. Phần thụt vào bên dưới là việc được lặp lại.' },
          { run: 1, say: 'range(4) cho bốn số: 0, 1, 2, 3. Lượt đầu tiên, i nhận số 0.' },
          { run: 2, say: 'Chạy phần thụt vào, in ra Lượt 0.' },
          { run: 2, say: 'Hết phần thụt vào thì quay lên dòng 1. i thành 1, rồi lại in.' },
          { run: [2, 2], say: 'Cứ thế với i bằng 2 và i bằng 3.' },
          { type: 3, run: 'end', say: 'Hết số thì vòng lặp dừng. Dòng không thụt vào chỉ chạy một lần, sau khi lặp xong.' },
        ],
      },
      {
        kind: 'points',
        title: 'range() đếm thế nào?',
        points: [
          { text: 'range(5) cho 0, 1, 2, 3, 4', say: 'range(5) đếm từ 0, có đúng năm số, và không có số 5.' },
          { text: 'range(2, 6) cho 2, 3, 4, 5', say: 'Có hai số thì bắt đầu từ số thứ nhất và dừng trước số thứ hai.' },
          { text: 'range(1, 10, 3) cho 1, 4, 7', say: 'Số thứ ba là bước nhảy, mỗi lần thêm 3.' },
          { text: 'range(5, 0, -1) cho 5, 4, 3, 2, 1', say: 'Bước nhảy âm thì đếm lùi. Vẫn dừng trước số thứ hai, nên không có số 0.' },
        ],
      },
      {
        kind: 'code',
        title: 'Bảng nhân 7',
        code: `for i in range(1, 11):
    print(7, 'x', i, '=', 7 * i)`,
        beats: [
          { type: 2, say: 'Hai dòng là đủ cho cả bảng nhân 7. Ta muốn i đi từ 1 tới 10 nên viết range(1, 11).' },
          { run: [2, 3], say: 'Mỗi lượt i tăng thêm 1, và in ra một phép nhân.' },
          { run: 'end', say: 'Đủ mười lượt thì dừng. Muốn bảng nhân tới 100, chỉ cần sửa một con số.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Vòng lặp này in ra những số nào?',
        code: `for i in range(2, 9, 3):
    print(i, end=' ')`,
        options: ['2 5 8', '2 5 8 11', '2 3 4 5 6 7 8', '3 6 9'],
        correct: 0,
        why: 'Bắt đầu từ 2, mỗi lần thêm 3 được 2, 5, 8. Số tiếp theo là 11, đã vượt quá 9.',
      },
      {
        kind: 'recap',
        say: 'Chưa chắc range chạy mấy lượt thì cứ in i ra xem.',
        points: ['range(n) có n số, từ 0 tới n - 1.', 'range luôn dừng trước số cuối.', 'Phần thụt vào được lặp lại, phần không thụt vào thì không.'],
      },
    ],
  },
  {
    id: 'v4-2',
    unitId: 'unit-4',
    title: 'Cộng dồn, đếm, tìm số lớn nhất',
    summary: 'Ba mẫu vòng lặp có mặt trong hầu hết các bài tập.',
    scenes: [
      { kind: 'intro', say: 'Có ba mẫu vòng lặp bạn sẽ dùng đi dùng lại: cộng dồn, đếm và tìm số lớn nhất.' },
      {
        kind: 'code',
        title: 'Cộng dồn',
        code: `tong = 0
for i in range(1, 5):
    tong = tong + i
print(tong)`,
        beats: [
          { type: 1, run: 1, say: 'Muốn tính tổng, ta cần một biến giữ kết quả. Ban đầu chưa cộng gì nên là 0.' },
          { type: 3, run: 3, say: 'Lượt đầu, i là 1. Lấy tong cũ là 0 cộng 1, cất lại vào tong.' },
          { run: 3, say: 'Lượt hai, i là 2. tong từ 1 thành 3.' },
          { run: [3, 2], say: 'Cộng thêm 3 được 6, cộng thêm 4 được 10.' },
          { type: 4, run: 'end', say: 'Dòng print không thụt vào, nên chỉ in một lần khi đã cộng xong: 10.' },
        ],
      },
      {
        kind: 'code',
        title: 'Đếm số thỏa điều kiện',
        code: `dem = 0
for n in range(1, 10):
    if n % 4 == 0:
        dem = dem + 1
print(dem)`,
        beats: [
          { type: 4, run: 1, say: 'Đếm cũng giống cộng dồn, nhưng mỗi lần gặp số phù hợp thì chỉ cộng 1. Ở đây đếm số chia hết cho 4.' },
          { run: [3, 3], say: '1, 2 và 3 không chia hết cho 4 nên dem vẫn là 0.' },
          { run: 4, say: 'Tới 4 thì điều kiện đúng, dem thành 1.' },
          { type: 5, run: 'end', say: 'Đi hết các số còn lại, gặp thêm 8. Kết quả: có 2 số.' },
        ],
      },
      {
        kind: 'code',
        title: 'Tìm số lớn nhất',
        code: `lon = int(input())
for i in range(3):
    x = int(input())
    if x > lon:
        lon = x
print(lon)`,
        stdin: '7\n4\n12\n9',
        beats: [
          { type: 1, run: 1, say: 'Tìm số lớn nhất trong bốn số nhập vào. Số đầu tiên là 7, tạm coi nó là lớn nhất.' },
          { type: 5, run: 4, say: 'Đọc số tiếp theo là 4. 4 không lớn hơn 7 nên lon giữ nguyên.' },
          { run: 5, say: 'Số 12 lớn hơn 7, vậy lon đổi thành 12. Giống như lập kỷ lục mới.' },
          { type: 6, run: 'end', say: 'Số 9 không phá được kỷ lục. Kết thúc, số lớn nhất là 12.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Muốn tính 1 × 2 × 3 × 4 × 5 bằng vòng lặp thì biến tich ban đầu bằng mấy?',
        options: ['1', '0', '5', '120'],
        correct: 0,
        mono: true,
        why: 'Bắt đầu từ 0 thì nhân với số nào cũng ra 0. Với phép nhân, ta bắt đầu từ 1.',
      },
      {
        kind: 'recap',
        say: 'Gặp bài mới, thử hỏi: đây là bài cộng dồn, bài đếm hay bài tìm lớn nhất?',
        points: ['Tính tổng bắt đầu từ 0, tính tích bắt đầu từ 1.', 'Đếm thì chỉ cộng 1 khi thỏa điều kiện.', 'Tìm lớn nhất thì lấy số đầu tiên làm mốc.'],
      },
    ],
  },
];
