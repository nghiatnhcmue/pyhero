import type { VideoLesson } from '../types.ts';

export const UNIT_19_VIDEOS: VideoLesson[] = [
  {
    id: 'v19-1',
    unitId: 'unit-19',
    title: 'Tích có hướng: rẽ trái hay rẽ phải?',
    summary: 'Một phép tính cho biết điểm nằm bên nào của đường thẳng, và tính được cả diện tích.',
    scenes: [
      { kind: 'intro', say: 'Đi từ A tới B, thì C nằm bên trái hay bên phải? Mắt nhìn là biết, còn máy thì phải tính.' },
      {
        kind: 'code',
        title: 'Dấu của kết quả nói lên hướng',
        code: `def huong(a, b, c):
    x1 = b[0] - a[0]
    y1 = b[1] - a[1]
    x2 = c[0] - a[0]
    y2 = c[1] - a[1]
    return x1 * y2 - x2 * y1

print(huong((0, 0), (4, 1), (2, 3)))
print(huong((0, 0), (4, 1), (3, -1)))`,
        look: {
          graph: {
            nodes: { A: [14, 42], B: [58, 31], C: [36, 9], D: [47, 53] },
            edges: [['A', 'B'], ['A', 'C'], ['A', 'D']],
            directed: true,
          },
        },
        beats: [
          { type: 5, say: 'Trước hết lấy hai mũi tên cùng xuất phát từ A: một mũi tới B, một mũi tới C.' },
          { type: 6, say: 'Rồi nhân chéo và trừ: x1 nhân y2 trừ x2 nhân y1. Đó là tích có hướng.' },
          { type: 8, run: 5, say: 'Với B là (4, 1) và C là (2, 3), ta có hai mũi tên (4, 1) và (2, 3).' },
          { run: 8, say: '4 nhân 3 trừ 2 nhân 1 bằng 10. Kết quả dương: C nằm bên trái khi đi từ A tới B.' },
          { type: 9, run: 'end', say: 'Thử điểm D là (3, -1): kết quả âm 7, tức là D nằm bên phải. Bằng 0 thì ba điểm thẳng hàng.' },
        ],
      },
      {
        kind: 'code',
        title: 'Diện tích đa giác',
        code: `d = [(0, 0), (4, 0), (4, 3), (0, 3)]
s = 0
for i in range(4):
    x1, y1 = d[i]
    x2, y2 = d[(i + 1) % 4]
    s += x1 * y2 - x2 * y1
print(abs(s) / 2)`,
        look: {
          graph: {
            nodes: { '0': [22, 52], '1': [70, 52], '2': [70, 14], '3': [22, 14] },
            edges: [['0', '1'], ['1', '2'], ['2', '3'], ['3', '0']],
            directed: true,
            current: 'i',
          },
        },
        beats: [
          { type: 2, run: 2, say: 'Cùng phép tính đó cho ta diện tích. Đây là hình chữ nhật 4 nhân 3, các đỉnh ghi theo vòng.' },
          { type: 6, say: 'Đi quanh đa giác, với mỗi cạnh cộng thêm x1 nhân y2 trừ x2 nhân y1.' },
          { run: [6, 2], say: 'Cạnh đầu cho 0. Cạnh thứ hai cho 12.' },
          { focus: 5, say: 'Phép chia dư giúp đỉnh cuối nối vòng về đỉnh đầu tiên.' },
          { type: 7, run: 'end', say: 'Cộng hết được 24, chia đôi là 12. Đúng bằng 4 nhân 3. Cách này đúng cho cả đa giác lõm.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Tích có hướng của ba điểm A, B, C bằng 0. Kết luận gì?',
        options: ['Ba điểm thẳng hàng', 'C nằm bên trái', 'C trùng với A', 'Tam giác ABC vuông'],
        correct: 0,
        why: 'Hai mũi tên cùng phương nên tam giác có diện tích bằng 0, tức là ba điểm nằm trên một đường thẳng.',
      },
      {
        kind: 'recap',
        say: 'Chỉ dùng số nguyên nên không lo sai số, đó là điểm mạnh của cách này.',
        points: ['Dương là rẽ trái, âm là rẽ phải, 0 là thẳng hàng.', 'Diện tích đa giác bằng nửa trị tuyệt đối của tổng.', 'Tính bằng số nguyên, chỉ chia đôi ở bước cuối.'],
      },
    ],
  },
];
