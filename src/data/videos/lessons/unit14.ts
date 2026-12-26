import type { VideoLesson } from '../types.ts';

export const UNIT_14_VIDEOS: VideoLesson[] = [
  {
    id: 'v14-1',
    unitId: 'unit-14',
    title: 'Mảng cộng dồn',
    summary: 'Tính trước một lần, trả lời ngay mọi câu hỏi về tổng một đoạn.',
    scenes: [
      { kind: 'intro', say: 'Đề hỏi tổng của một đoạn, và hỏi tới một trăm nghìn lần. Cộng lại từ đầu mỗi lần thì quá chậm.' },
      {
        kind: 'code',
        title: 'Tính sẵn các tổng',
        code: `a = [3, 1, 4, 1, 5, 9]
p = [0]
for x in a:
    p.append(p[-1] + x)
print(p[5] - p[2])`,
        beats: [
          { type: 2, run: 2, say: 'p[i] sẽ là tổng của i số đầu tiên. Chưa lấy số nào thì tổng là 0.' },
          { type: 4, run: 4, say: 'Lấy tổng gần nhất cộng thêm số tiếp theo: 0 cộng 3 được 3.' },
          { run: 4, say: 'Cộng thêm 1, được 4.' },
          { run: [4, 4], say: 'Làm tới hết dãy. Chỉ cần đi qua một lần.' },
          { type: 5, focus: 5, say: 'Muốn tổng từ ô 2 tới ô 4: lấy tổng 5 số đầu trừ đi tổng 2 số đầu.' },
          { run: 'end', say: '14 trừ 4 bằng 10, đúng bằng 4 cộng 1 cộng 5. Chỉ một phép trừ, đoạn dài bao nhiêu cũng vậy.' },
        ],
      },
      {
        kind: 'points',
        title: 'Công thức cần nhớ',
        points: [
          { text: 'Tổng từ ô l tới ô r', code: 'p[r + 1] - p[l]', say: 'Tổng từ ô l tới ô r là p[r + 1] trừ p[l]. Số cộng 1 là vì p có thêm số 0 ở đầu.' },
          { text: 'Có sẵn trong itertools', code: 'from itertools import accumulate\np = [0, *accumulate(a)]', say: 'Python có sẵn accumulate() làm đúng việc này, viết gọn trong một dòng.' },
          { text: 'Chỉ dùng khi dãy không đổi', say: 'Nếu giữa các câu hỏi dãy số bị sửa thì mảng cộng dồn không còn đúng nữa.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Cho p = [0, 2, 7, 8, 12]. Tổng các ô từ 1 tới 3 của dãy ban đầu là bao nhiêu?',
        options: ['10', '12', '8', '5'],
        correct: 0,
        mono: true,
        why: 'p[3 + 1] - p[1] = 12 - 2 = 10. Dãy ban đầu là 2, 5, 1, 4 và 5 + 1 + 4 = 10.',
      },
      {
        kind: 'recap',
        say: 'Bỏ công tính trước một lần để về sau trả lời thật nhanh.',
        points: ['p[0] = 0, p[i] là tổng i số đầu tiên.', 'Tổng ô l tới ô r: p[r + 1] - p[l].', 'Hợp khi có nhiều câu hỏi trên một dãy cố định.'],
      },
    ],
  },
  {
    id: 'v14-2',
    unitId: 'unit-14',
    title: 'Hai con trỏ',
    summary: 'Tìm cặp số có tổng cho trước mà không cần thử mọi cặp.',
    scenes: [
      { kind: 'intro', say: 'Tìm hai số có tổng bằng 10 trong một dãy đã sắp xếp. Thử mọi cặp thì lâu, ta có cách hay hơn.' },
      {
        kind: 'code',
        title: 'Đi từ hai đầu vào',
        code: `a = [1, 3, 4, 6, 8, 11]
i = 0
j = len(a) - 1
while i < j:
    tong = a[i] + a[j]
    if tong == 10:
        print(a[i], a[j])
        break
    if tong < 10:
        i += 1
    else:
        j -= 1`,
        look: { pointers: { a: ['i', 'j'] } },
        beats: [
          { type: 3, run: 3, say: 'Đặt i ở đầu, j ở cuối. i chỉ số nhỏ nhất, j chỉ số lớn nhất.' },
          { type: 5, run: 5, say: '1 cộng 11 là 12, quá lớn.' },
          { type: 12, run: 12, say: '11 cộng với số nhỏ nhất mà còn vượt quá, vậy 11 không ghép được với ai. Bỏ nó, j lùi lại.' },
          { run: 10, say: '1 cộng 8 là 9, còn thiếu. 8 đang là số lớn nhất nên 1 cũng không ghép được. i tiến lên.' },
          { run: 12, say: '3 cộng 8 là 11, quá lớn, j lùi.' },
          { run: 10, say: '3 cộng 6 là 9, còn thiếu, i tiến.' },
          { run: 'end', say: '4 cộng 6 đúng bằng 10. Tìm thấy sau 5 lần thử, thay vì 15 cặp.' },
        ],
      },
      {
        kind: 'points',
        title: 'Vì sao không bỏ sót?',
        points: [
          { text: 'Mỗi bước loại hẳn một số', say: 'Mỗi bước ta loại một số khi đã chắc chắn nó không thuộc cặp nào. Không có gì bị bỏ sót.' },
          { text: 'Dãy phải được sắp xếp', say: 'Lập luận này chỉ đúng khi dãy tăng dần. Chưa sắp xếp thì gọi sort() trước.' },
          { text: 'Nhiều nhất n - 1 bước', say: 'i chỉ tiến, j chỉ lùi, nên nhiều nhất n trừ 1 bước là chúng gặp nhau.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Dãy tăng dần, đang cần tổng bằng 20. a[i] + a[j] = 25 thì làm gì?',
        options: ['Lùi j lại một ô', 'Tiến i lên một ô', 'Dừng, không có cặp nào', 'Đổi chỗ a[i] và a[j]'],
        correct: 0,
        why: 'Tổng đang quá lớn. Muốn giảm tổng thì phải thay số lớn bằng số nhỏ hơn, tức là lùi j.',
      },
      {
        kind: 'recap',
        say: 'Hai con trỏ còn dùng cho nhiều bài về đoạn liên tiếp nữa đấy.',
        points: ['Dãy đã sắp xếp, i ở đầu và j ở cuối.', 'Tổng nhỏ quá thì tiến i, lớn quá thì lùi j.', 'Mỗi bước loại được một phần tử.'],
      },
    ],
  },
];
