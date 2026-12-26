import type { VideoLesson } from '../types.ts';

export const UNIT_17_VIDEOS: VideoLesson[] = [
  {
    id: 'v17-1',
    unitId: 'unit-17',
    title: 'Tham lam: khi nào đúng, khi nào sai?',
    summary: 'Đổi tiền bằng cách luôn lấy tờ lớn nhất, và một ví dụ làm cách này thất bại.',
    scenes: [
      { kind: 'intro', say: 'Trả 87 nghìn sao cho ít tờ tiền nhất. Ai cũng lấy tờ to trước. Cách đó gọi là tham lam.' },
      {
        kind: 'code',
        title: 'Luôn lấy tờ lớn nhất',
        code: `tien = 87
so_to = 0
for m in [50, 20, 10, 5, 2, 1]:
    so_to += tien // m
    tien = tien % m
print(so_to)`,
        beats: [
          { type: 2, run: 2, say: 'Còn phải trả 87, chưa dùng tờ nào.' },
          { type: 5, run: 5, say: 'Tờ 50: dùng được 1 tờ, còn thiếu 37.' },
          { run: 5, say: 'Tờ 20: thêm 1 tờ, còn 17.' },
          { run: [5, 2], say: 'Tờ 10 rồi tờ 5, còn thiếu 2.' },
          { type: 6, run: 'end', say: 'Một tờ 2 nữa là đủ. Tất cả 5 tờ, và không có cách nào ít hơn.' },
        ],
      },
      {
        kind: 'code',
        title: 'Đổi bộ mệnh giá thì sao?',
        code: `tien = 6
so_to = 0
for m in [4, 3, 1]:
    so_to += tien // m
    tien = tien % m
print(so_to)`,
        beats: [
          { type: 6, run: 2, say: 'Tưởng tượng chỉ có tờ 4, 3 và 1. Cần trả 6.' },
          { run: 5, say: 'Lấy tờ 4 trước, còn thiếu 2. Tờ 3 không dùng được nữa.' },
          { run: 'end', say: 'Phải thêm hai tờ 1, tổng cộng 3 tờ. Nhưng 3 cộng 3 chỉ cần 2 tờ. Tham lam đã sai!' },
        ],
      },
      {
        kind: 'points',
        title: 'Dùng tham lam thế nào cho chắc?',
        points: [
          { text: 'Tìm ví dụ làm nó sai', say: 'Trước khi tin, hãy thử tìm một ví dụ nhỏ làm nó sai, như bộ tờ 4, 3, 1 vừa rồi.' },
          { text: 'Tìm lý do nó đúng', say: 'Nếu tìm mãi không ra, hãy thử giải thích: vì sao chọn cái tốt nhất trước mắt không làm mất cơ hội về sau?' },
          { text: 'Không chắc thì so với cách thử hết', say: 'Viết thêm một chương trình thử mọi cách, chạy cả hai với dữ liệu nhỏ rồi so kết quả.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Có các tờ 1, 5, 7. Trả 10 bằng cách tham lam thì dùng mấy tờ, và ít nhất là mấy tờ?',
        options: ['4 tờ, ít nhất là 2 tờ', '2 tờ, ít nhất là 2 tờ', '4 tờ, ít nhất là 3 tờ', '3 tờ, ít nhất là 2 tờ'],
        correct: 0,
        why: 'Tham lam lấy 7 rồi ba tờ 1, là 4 tờ. Trong khi 5 + 5 chỉ cần 2 tờ.',
      },
      {
        kind: 'recap',
        say: 'Khi tham lam sai, ta cần một cách khác: quy hoạch động, ở video sau.',
        points: ['Tham lam: mỗi bước chọn cái tốt nhất trước mắt.', 'Viết ngắn, chạy nhanh, nhưng không phải lúc nào cũng đúng.', 'Luôn thử tìm ví dụ làm nó sai.'],
      },
    ],
  },
  {
    id: 'v17-2',
    unitId: 'unit-17',
    title: 'Quy hoạch động: nhớ kết quả cũ',
    summary: 'Đếm cách leo cầu thang, rồi giải bài đổi tiền mà tham lam làm sai.',
    scenes: [
      { kind: 'intro', say: 'Quy hoạch động nghe to tát, nhưng ý tưởng rất gọn: đã tính rồi thì ghi lại để dùng.' },
      {
        kind: 'code',
        title: 'Leo cầu thang',
        code: `n = 6
f = [1, 1]
for i in range(2, n + 1):
    f.append(f[i - 1] + f[i - 2])
print(f[n])`,
        beats: [
          { type: 1, run: 1, say: 'Cầu thang 6 bậc, mỗi bước lên 1 hoặc 2 bậc. Có mấy cách leo?' },
          { type: 2, run: 2, say: 'f[i] là số cách lên tới bậc i. Bậc 0 và bậc 1 đều chỉ có 1 cách.' },
          { type: 4, say: 'Bước cuối tới bậc i hoặc từ bậc i trừ 1, hoặc từ bậc i trừ 2. Vậy cộng hai số đó lại.' },
          { run: 4, say: 'Bậc 2: 1 cộng 1, có 2 cách.' },
          { run: 4, say: 'Bậc 3: 2 cộng 1, có 3 cách. Không phải đếm lại từ đầu.' },
          { type: 5, run: 'end', say: 'Cứ thế tới bậc 6: có 13 cách.' },
        ],
      },
      {
        kind: 'code',
        title: 'Đổi tiền, lần này đúng',
        code: `f = [0]
for t in range(1, 7):
    it_nhat = t
    for m in [4, 3, 1]:
        if m <= t:
            it_nhat = min(it_nhat, f[t - m] + 1)
    f.append(it_nhat)
print(f[6])`,
        beats: [
          { type: 1, run: 1, say: 'f[t] là số tờ ít nhất để trả đúng t. Trả 0 thì cần 0 tờ.' },
          { type: 6, say: 'Với mỗi số tiền t, thử mọi tờ cuối cùng có thể: dùng tờ m thì phần còn lại là t trừ m, đã tính rồi.' },
          { type: 7, run: [7, 3], say: 'Trả 1 cần 1 tờ, trả 2 cần 2 tờ, trả 3 thì chỉ cần 1 tờ.' },
          { run: [7, 2], say: 'Trả 4 cần 1 tờ. Trả 5 cần 2 tờ: 4 và 1.' },
          { type: 8, run: 'end', say: 'Trả 6: thử tờ 3 thì còn 3, mà trả 3 chỉ cần 1 tờ. Vậy 2 tờ là đủ, đúng rồi!' },
        ],
      },
      {
        kind: 'points',
        title: 'Ba câu hỏi khi làm quy hoạch động',
        points: [
          { text: 'f[i] nghĩa là gì?', say: 'Viết hẳn ra giấy: f[i] là gì. Chưa nói rõ được thì chưa viết code.' },
          { text: 'Tính f[i] từ những ô nào?', say: 'Nghĩ về bước cuối cùng. Trước bước đó ta đang ở đâu?' },
          { text: 'Ô đầu tiên bằng mấy?', say: 'Những ô không tính được từ ô khác thì phải điền trước.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Leo cầu thang mỗi bước 1, 2 hoặc 3 bậc thì công thức là gì?',
        options: ['f[i-1] + f[i-2] + f[i-3]', 'f[i-1] * 3', 'f[i-3] + 3', 'max(f[i-1], f[i-2], f[i-3])'],
        correct: 0,
        mono: true,
        why: 'Bước cuối có thể là 1, 2 hoặc 3 bậc, mỗi trường hợp cho một nhóm cách khác nhau nên cộng cả ba.',
      },
      {
        kind: 'recap',
        say: 'Trả lời được ba câu hỏi là bài quy hoạch động gần như đã xong.',
        points: ['Nói rõ f[i] nghĩa là gì.', 'Nhìn vào bước cuối cùng để tìm công thức.', 'Điền ô đầu, rồi tính từ nhỏ tới lớn.'],
      },
    ],
  },
];
