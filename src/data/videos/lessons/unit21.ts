import type { VideoLesson } from '../types.ts';

export const UNIT_21_VIDEOS: VideoLesson[] = [
  {
    id: 'v21-1',
    unitId: 'unit-21',
    title: 'Dãy con chung dài nhất',
    summary: 'Điền bảng từng ô để so hai xâu giống nhau tới đâu.',
    scenes: [
      { kind: 'intro', say: 'Hai xâu giống nhau tới mức nào? Ta tìm dãy ký tự dài nhất có mặt trong cả hai, theo đúng thứ tự.' },
      {
        kind: 'points',
        title: 'Hiểu đề trước đã',
        points: [
          { text: 'Dãy con: xóa bớt ký tự, giữ thứ tự', code: 'ABCB → ACB', say: 'Dãy con là phần còn lại sau khi xóa vài ký tự. Từ ABCB xóa B đầu tiên thì còn ACB.' },
          { text: 'Dãy con chung: có trong cả hai xâu', code: 'ABCB và BDCB → BCB', say: 'ABCB và BDCB có chung BCB, dài 3. Đó là đáp án ta cần tìm.' },
          { text: 'f[i][j]: đáp án cho i ký tự đầu và j ký tự đầu', say: 'f[i][j] là đáp án khi chỉ xét i ký tự đầu của a và j ký tự đầu của b.' },
        ],
      },
      {
        kind: 'code',
        title: 'Điền bảng',
        code: `a = 'ABCB'
b = 'BDCB'
f = [[0] * 5 for _ in range(5)]
for i in range(1, 5):
    for j in range(1, 5):
        if a[i - 1] == b[j - 1]:
            f[i][j] = f[i - 1][j - 1] + 1
        else:
            f[i][j] = max(f[i - 1][j], f[i][j - 1])
print(f[4][4])`,
        beats: [
          { type: 3, run: 3, say: 'Bảng 5 hàng 5 cột. Hàng 0 và cột 0 ứng với xâu rỗng nên toàn số 0.' },
          { type: 7, say: 'Hai ký tự đang xét giống nhau: lấy ô chéo phía trên bên trái cộng 1.' },
          { type: 9, say: 'Khác nhau: bỏ một trong hai ký tự, nên lấy số lớn hơn giữa ô trên và ô trái.' },
          { run: [9, 4], say: 'Hàng 1 xét chữ A. Trong BDCB không có A nên cả hàng là 0.' },
          { run: 7, say: 'Hàng 2 thêm chữ B, giống ký tự đầu của b. Ô chéo là 0, cộng 1 thành 1.' },
          { run: [9, 2], say: 'Hai ô tiếp theo khác nhau, giữ lại số 1 từ ô bên trái.' },
          { type: 10, run: 'end', say: 'Điền hết bảng, ô cuối cùng ở góc dưới là đáp án cho cả hai xâu: 3.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'a[i-1] và b[j-1] giống nhau. f[i][j] tính từ ô nào?',
        options: ['f[i-1][j-1] + 1', 'f[i-1][j] + 1', 'f[i][j-1] + 1', 'max(f[i-1][j], f[i][j-1])'],
        correct: 0,
        mono: true,
        why: 'Ghép hai ký tự giống nhau với nhau rồi thì chúng không dùng lại được, nên cả i và j đều lùi 1.',
      },
      {
        kind: 'recap',
        say: 'Rất nhiều bài về hai xâu dùng đúng cái bảng này, chỉ đổi công thức.',
        points: ['Trạng thái: xét tới đâu ở xâu a, tới đâu ở xâu b.', 'Giống nhau thì đi chéo và cộng 1.', 'Khác nhau thì lấy ô tốt hơn giữa trên và trái.'],
      },
    ],
  },
];
