import type { VideoLesson } from '../types.ts';

export const UNIT_10_VIDEOS: VideoLesson[] = [
  {
    id: 'v10-1',
    unitId: 'unit-10',
    title: 'Tìm lỗi bằng cách theo dõi biến',
    summary: 'Đọc thông báo lỗi, tìm dòng sai khi máy không báo gì, chọn bộ thử.',
    scenes: [
      { kind: 'intro', say: 'Ai viết code cũng gặp lỗi. Người giỏi hơn ở chỗ tìm ra lỗi nhanh. Cùng tập cách làm đó.' },
      {
        kind: 'points',
        title: 'Ba loại lỗi',
        points: [
          { text: 'Lỗi cú pháp: chưa chạy đã báo', code: 'if x > 3', say: 'Lỗi cú pháp: viết sai luật, như thiếu dấu hai chấm. Chương trình chưa kịp chạy dòng nào.' },
          { text: 'Lỗi khi chạy: đang chạy thì dừng', code: "int('abc')", say: 'Lỗi khi chạy: đúng cú pháp nhưng gặp việc không làm được. Python báo tên lỗi và số dòng.' },
          { text: 'Lỗi lôgic: chạy hết mà kết quả sai', code: 'tb = a + b / 2', say: 'Lỗi lôgic khó nhất: không có thông báo nào, chỉ có kết quả sai. Ta phải tự tìm.' },
        ],
      },
      {
        kind: 'code',
        title: 'Kết quả sai mà không báo lỗi',
        code: `so = [4, 8, 6]
tong = 0
for x in so:
    tong = x
print(tong / len(so))`,
        beats: [
          { type: 5, say: 'Đoạn này tính trung bình của 4, 8, 6. Đáp án đúng phải là 6, nhưng máy in ra 2.0. Sai ở đâu?' },
          { run: 2, say: 'Ta chạy từng dòng, và đoán trước giá trị của biến rồi mới nhìn.' },
          { run: 4, say: 'Sau lượt đầu, mình đoán tong là 4. Đúng là 4.' },
          { run: 4, say: 'Sau lượt hai, mình đoán 4 cộng 8 là 12. Nhưng tong lại là 8. Tìm ra chỗ sai rồi!' },
          { focus: 4, say: 'Dòng này thay tong bằng x chứ không cộng thêm. Phải viết tong = tong + x.' },
          { run: 'end', say: 'Vì vậy cuối cùng tong chỉ là 6, chia cho 3 được 2.0.' },
        ],
      },
      {
        kind: 'code',
        title: 'Chưa có công cụ thì dùng print',
        code: `so = [4, 8, 6]
tong = 0
for x in so:
    tong = tong + x
    print('x =', x, 'tong =', tong)
print(tong / len(so))`,
        beats: [
          { type: 4, say: 'Đây là bản đã sửa.' },
          { type: 5, run: [5, 2], say: 'Thêm một dòng print trong vòng lặp để xem biến đổi thế nào qua từng lượt.' },
          { type: 6, run: 'end', say: 'Giờ thì 4, 12, 18, và trung bình là 6.0. Sửa xong nhớ xóa dòng print thử đi.' },
        ],
      },
      {
        kind: 'points',
        title: 'Thử với những dữ liệu nào?',
        points: [
          { text: 'Trường hợp thường', say: 'Bắt đầu bằng một ví dụ nhỏ mà bạn tự tính tay được.' },
          { text: 'Ngay tại mốc', code: 'diem = 5', say: 'Nếu đề nói từ 5 điểm trở lên thì phải thử đúng số 5. Lỗi hay nằm ở ngay mốc.' },
          { text: 'Nhỏ nhất, lớn nhất, trống', code: 'n = 1', say: 'Thử n bằng 1, danh sách một phần tử, số âm, số 0. Đó là những chỗ dễ quên nhất.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Đề cho "Đạt" khi điểm từ 5 trở lên, nhưng code lại viết if diem > 5. Dữ liệu nào làm lộ lỗi này?',
        options: ['diem = 5', 'diem = 9', 'diem = 2', 'diem = 10'],
        correct: 0,
        mono: true,
        why: 'Chỉ tại đúng mốc 5 thì diem > 5 và diem >= 5 mới cho kết quả khác nhau. Với 2, 9, 10 cả hai đều như nhau.',
      },
      {
        kind: 'recap',
        say: 'Lần tới gặp lỗi, đừng sửa mò. Đoán giá trị, rồi nhìn giá trị thật.',
        points: ['Đọc tên lỗi và số dòng trước tiên.', 'Đi từng dòng, đoán trước rồi so với giá trị thật.', 'Luôn thử tại mốc và với dữ liệu nhỏ nhất.'],
      },
    ],
  },
];
