import type { VideoLesson } from '../types.ts';

export const UNIT_18_VIDEOS: VideoLesson[] = [
  {
    id: 'v18-1',
    unitId: 'unit-18',
    title: 'Đếm số cách chọn',
    summary: 'Khi nào nhân, khi nào chia, và tam giác Pascal.',
    scenes: [
      { kind: 'intro', say: 'Có bốn bạn, chọn hai bạn trực nhật. Có mấy cách? Ta đếm thử, rồi tìm công thức.' },
      {
        kind: 'code',
        title: 'Liệt kê hết để đếm',
        code: `ban = ['An', 'Bi', 'Chi', 'Du']
dem = 0
for i in range(4):
    for j in range(i + 1, 4):
        print(ban[i], ban[j])
        dem += 1
print(dem)`,
        look: { pointers: { ban: ['i', 'j'] } },
        beats: [
          { type: 2, run: 2, say: 'Mỗi bạn mang một số thứ tự.' },
          { type: 6, run: 6, say: 'j luôn bắt đầu sau i, để cặp An Bi không bị đếm thêm lần nữa thành Bi An.' },
          { run: [6, 2], say: 'An ghép với Bi, Chi, Du: được 3 cặp.' },
          { type: 7, run: 'end', say: 'Bi ghép với 2 bạn còn lại, Chi ghép với Du. Tất cả 6 cặp.' },
        ],
      },
      {
        kind: 'points',
        title: 'Từ đếm sang tính',
        points: [
          { text: 'Có thứ tự thì nhân', code: '4 * 3 == 12', say: 'Chọn lớp trưởng rồi lớp phó: 4 cách chọn người đầu, 3 cách chọn người sau. Nhân lại được 12.' },
          { text: 'Không thứ tự thì chia bớt', code: '4 * 3 // 2 == 6', say: 'Trực nhật thì An Bi hay Bi An như nhau. Mỗi cặp đã bị đếm 2 lần, nên chia cho 2.' },
          { text: 'Python có sẵn hàm tổ hợp', code: 'math.comb(4, 2) == 6', say: 'Số cách chọn k thứ trong n thứ gọi là tổ hợp. math.comb(n, k) tính sẵn cho bạn.' },
        ],
      },
      {
        kind: 'code',
        title: 'Tam giác Pascal',
        code: `hang = [1]
for n in range(1, 5):
    moi = [1]
    for k in range(1, n):
        moi.append(hang[k - 1] + hang[k])
    moi.append(1)
    hang = moi
print(hang)
print(hang[2])`,
        beats: [
          { type: 1, run: 1, say: 'Tam giác Pascal chứa mọi số tổ hợp. Hàng đầu tiên chỉ có số 1.' },
          { type: 7, say: 'Mỗi hàng bắt đầu và kết thúc bằng 1. Số ở giữa bằng tổng hai số cạnh nhau ở hàng trên.' },
          { run: [7, 2], say: 'Hàng 1 là 1 1. Hàng 2 là 1 2 1.' },
          { run: 7, say: 'Hàng 3: 1 cộng 2 là 3, 2 cộng 1 là 3.' },
          { type: 9, run: 'end', say: 'Hàng 4 là 1 4 6 4 1. Số ở ô 2 là 6, đúng bằng số cách chọn 2 trong 4 bạn.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Mã khóa gồm 3 chữ số, được lặp lại. Có bao nhiêu mã?',
        options: ['10 * 10 * 10', '10 + 10 + 10', '10 * 9 * 8', 'math.comb(10, 3)'],
        correct: 0,
        mono: true,
        why: 'Mỗi vị trí có 10 lựa chọn độc lập nên nhân lại. Nếu không được lặp mới là 10 × 9 × 8.',
      },
      {
        kind: 'recap',
        say: 'Trước khi tính, hỏi mình hai câu: có kể thứ tự không, có được lặp không?',
        points: ['Nhiều bước nối tiếp nhau thì nhân.', 'Không kể thứ tự thì dùng tổ hợp.', 'Chưa chắc công thức thì liệt kê với số nhỏ để kiểm tra.'],
      },
    ],
  },
];
