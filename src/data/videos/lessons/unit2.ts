import type { VideoLesson } from '../types.ts';

export const UNIT_2_VIDEOS: VideoLesson[] = [
  {
    id: 'v2-1',
    unitId: 'unit-2',
    title: 'Nhập dữ liệu với input()',
    summary: 'Vì sao 5 cộng 3 lại ra 53, và cách sửa.',
    scenes: [
      { kind: 'intro', say: 'Muốn người dùng nhập dữ liệu vào chương trình thì dùng input(). Có một cái bẫy rất hay gặp ở đây.' },
      {
        kind: 'code',
        title: 'input() luôn trả về chữ',
        code: `a = input('a = ')
b = input('b = ')
print(a + b)`,
        stdin: '5\n3',
        beats: [
          { type: 1, say: 'input() in ra lời nhắc, rồi đợi người dùng gõ một dòng và bấm Enter.' },
          { run: 1, say: "Ta gõ số 5. Nhìn biến a: giá trị là '5' có dấu nháy. Đó là chữ, không phải số." },
          { type: 2, run: 2, say: "Tương tự, b là chữ '3'." },
          { type: 3, run: 3, say: 'Cộng hai chữ là ghép chúng lại với nhau. Vì vậy màn hình hiện 53, không phải 8.' },
        ],
      },
      {
        kind: 'code',
        title: 'Đổi sang số rồi mới tính',
        code: `a = int(input('a = '))
b = int(input('b = '))
print(a + b)`,
        stdin: '5\n3',
        beats: [
          { type: 1, say: 'Muốn tính toán thì bọc input() trong int(). Hàm int() đổi chữ thành số nguyên.' },
          { run: 1, say: 'Vẫn gõ 5, nhưng lần này a là số 5, không còn dấu nháy.' },
          { type: 3, run: 'end', say: 'Làm vậy với cả hai số thì a + b ra đúng 8.' },
        ],
      },
      {
        kind: 'code',
        title: 'Hai số trên cùng một dòng',
        code: `a, b = map(int, input().split())
print(a * b)`,
        stdin: '12 5',
        beats: [
          { type: 1, say: 'Đề bài hay cho nhiều số trên một dòng, ví dụ 12 5. Khi đó dùng mẫu này.' },
          { run: 1, say: 'split() tách dòng thành từng mảnh, map(int, ...) đổi mỗi mảnh thành số, rồi gán lần lượt vào a và b.' },
          { type: 2, run: 2, say: 'Nhân hai số với nhau, được 60.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Người dùng gõ 7. Dòng nào tính được 7 + 1 bằng 8?',
        options: ['int(input()) + 1', 'input() + 1', "input() + '1'", 'int(input() + 1)'],
        correct: 0,
        mono: true,
        why: "input() cho chữ '7'. Phải đổi bằng int() trước, sau đó mới cộng với số 1.",
      },
      {
        kind: 'recap',
        say: 'Nhớ đổi kiểu trước khi tính, bạn sẽ tránh được rất nhiều lỗi.',
        points: [
          'input() luôn trả về chữ, kiểu str.',
          'Cần số nguyên thì dùng int(), cần số thực thì dùng float().',
          'Nhiều số trên một dòng: map(int, input().split()).',
        ],
      },
    ],
  },
  {
    id: 'v2-2',
    unitId: 'unit-2',
    title: 'Chia lấy nguyên, chia lấy dư',
    summary: 'Phân biệt / với // và %, cùng ba việc hay dùng tới chúng.',
    scenes: [
      { kind: 'intro', say: 'Python có ba phép chia. Hai phép // và % xuất hiện trong rất nhiều bài toán.' },
      {
        kind: 'code',
        title: 'Ba phép chia',
        code: `a = 17
b = 5
print(a / b)
print(a // b)
print(a % b)`,
        beats: [
          { type: 2, run: 2, say: 'Có 17 cái kẹo chia cho 5 bạn.' },
          { type: 3, run: 3, say: 'Một dấu gạch chéo là phép chia thường. Kết quả luôn là số thực: 3.4.' },
          { type: 4, run: 4, say: 'Hai dấu gạch chéo là chia lấy phần nguyên: mỗi bạn được 3 cái.' },
          { type: 5, run: 5, say: 'Dấu phần trăm lấy phần dư: chia xong còn thừa 2 cái.' },
        ],
      },
      {
        kind: 'code',
        title: 'Đổi phút ra giờ và phút',
        code: `phut = 135
gio = phut // 60
con_lai = phut % 60
print(gio, 'giờ', con_lai, 'phút')`,
        beats: [
          { type: 1, run: 1, say: '135 phút là mấy giờ, mấy phút?' },
          { type: 2, run: 2, say: 'Mỗi giờ có 60 phút. 135 chia 60 lấy nguyên được 2, vậy là 2 giờ.' },
          { type: 3, run: 3, say: 'Phần dư là 15, tức là còn 15 phút.' },
          { type: 4, run: 4, say: 'Ghép lại: 2 giờ 15 phút.' },
        ],
      },
      {
        kind: 'code',
        title: 'Chẵn lẻ và chữ số cuối',
        code: `n = 2738
print(n % 2)
print(n % 10)
print(n // 10)`,
        beats: [
          { type: 2, run: 2, say: 'n % 2 bằng 0 nghĩa là chia hết cho 2, vậy n là số chẵn.' },
          { type: 3, run: 3, say: 'n % 10 là chữ số cuối cùng của n, ở đây là 8.' },
          { type: 4, run: 4, say: 'n // 10 thì ngược lại: bỏ chữ số cuối đi, còn 273.' },
        ],
      },
      {
        kind: 'quiz',
        question: '23 % 4 bằng bao nhiêu?',
        options: ['3', '5', '5.75', '4'],
        correct: 0,
        mono: true,
        why: '23 = 4 × 5 + 3 nên phần dư là 3. Số 5 là kết quả của 23 // 4.',
      },
      {
        kind: 'recap',
        say: 'Gặp bài đổi đơn vị, chẵn lẻ hay chữ số thì nghĩ ngay tới // và %.',
        points: ['/ cho số thực, // cho phần nguyên, % cho phần dư.', 'n % 2 == 0 thì n là số chẵn.', 'n % 10 lấy chữ số cuối, n // 10 bỏ chữ số cuối.'],
      },
    ],
  },
];
