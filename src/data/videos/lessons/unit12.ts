import type { VideoLesson } from '../types.ts';

export const UNIT_12_VIDEOS: VideoLesson[] = [
  {
    id: 'v12-1',
    unitId: 'unit-12',
    title: 'Bảng hai chiều',
    summary: 'b[i][j] là ô nào, đi qua cả bảng ra sao, và cái bẫy khi tạo bảng.',
    scenes: [
      { kind: 'intro', say: 'Bàn cờ, bảng điểm, tấm ảnh đều là bảng có hàng và cột. Trong Python, bảng là danh sách của các danh sách.' },
      {
        kind: 'code',
        title: 'Hàng trước, cột sau',
        code: `b = [[5, 1, 8], [2, 9, 4]]
print(b[0])
print(b[0][2])
b[1][0] = 7
print(len(b), len(b[0]))`,
        beats: [
          { type: 1, run: 1, say: 'Bảng này có 2 hàng, mỗi hàng là một danh sách 3 số.' },
          { type: 2, run: 2, say: 'b[0] là cả hàng đầu tiên.' },
          { type: 3, run: 3, say: 'b[0][2] đọc là: hàng số 0, cột số 2. Đó là số 8.' },
          { type: 4, run: 4, say: 'Gán vào b[1][0] thì đổi ô ở hàng số 1, cột số 0. Số 2 thành 7.' },
          { type: 5, run: 5, say: 'len(b) là số hàng, len(b[0]) là số cột.' },
        ],
      },
      {
        kind: 'code',
        title: 'Đi qua từng ô',
        code: `b = [[5, 1, 8], [2, 9, 4]]
tong = 0
for i in range(2):
    for j in range(3):
        tong += b[i][j]
print(tong)`,
        beats: [
          { type: 2, run: 2, say: 'Muốn đi qua mọi ô thì dùng hai vòng lặp lồng nhau.' },
          { type: 5, run: 5, say: 'i là số hàng, j là số cột. Bắt đầu ở hàng 0, cột 0.' },
          { run: [5, 2], say: 'j chạy trước: đi hết các cột của hàng 0, tổng là 14.' },
          { run: 5, say: 'Hết hàng thì i tăng lên 1, còn j bắt đầu lại từ 0.' },
          { type: 6, run: 'end', say: 'Đi hết hàng thứ hai, tổng cả bảng là 29.' },
        ],
      },
      {
        kind: 'code',
        title: 'Cái bẫy khi tạo bảng',
        code: `a = [[0] * 3] * 2
a[0][1] = 5
print(a)
c = [[0] * 3 for _ in range(2)]
c[0][1] = 5
print(c)`,
        beats: [
          { type: 1, run: 1, say: 'Cách viết này trông gọn, nhưng hai hàng thực ra là cùng một danh sách.' },
          { type: 2, run: 2, say: 'Chỉ sửa một ô ở hàng 0, vậy mà hàng 1 cũng đổi theo.' },
          { type: 4, run: 4, say: 'Cách đúng: tạo từng hàng riêng bằng for bên trong ngoặc vuông.' },
          { type: 5, run: 5, say: 'Bây giờ chỉ đúng một ô thay đổi.' },
          { type: 6, run: 6, say: 'Nhớ mẫu này, vì gần như bài bảng nào cũng cần tạo một bảng toàn số 0.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `b = [[1, 2], [3, 4], [5, 6]]
s = 0
for i in range(3):
    s += b[i][1]
print(s)`,
        options: ['12', '9', '7', '21'],
        correct: 0,
        why: 'Cột giữ nguyên là 1 còn hàng i thay đổi, nên đây là tổng cột số 1: 2 + 4 + 6.',
      },
      {
        kind: 'recap',
        say: 'Lẫn lộn hàng với cột thì vẽ bảng ra và ghi số i, j bên cạnh.',
        points: ['b[i][j]: i là hàng, j là cột.', 'Vòng ngoài đi theo hàng, vòng trong đi theo cột.', 'Tạo bảng bằng [[0] * m for _ in range(n)].'],
      },
    ],
  },
];
