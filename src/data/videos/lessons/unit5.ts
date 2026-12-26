import type { VideoLesson } from '../types.ts';

export const UNIT_5_VIDEOS: VideoLesson[] = [
  {
    id: 'v5-1',
    unitId: 'unit-5',
    title: 'while: lặp khi chưa biết mấy lần',
    summary: 'Điều kiện được kiểm tra lúc nào, và vì sao có vòng lặp chạy mãi.',
    scenes: [
      { kind: 'intro', say: 'for hợp khi đã biết số lần lặp. Còn chưa biết trước thì dùng while.' },
      {
        kind: 'code',
        title: 'Bỏ ống tới khi đủ tiền',
        code: `tien = 0
tuan = 0
while tien < 50:
    tien = tien + 15
    tuan = tuan + 1
print(tuan)`,
        beats: [
          { type: 2, run: 2, say: 'Mỗi tuần bỏ ống 15 nghìn. Sau mấy tuần thì có ít nhất 50 nghìn?' },
          { type: 5, say: 'while nghĩa là: chừng nào điều kiện còn đúng thì còn lặp.' },
          { run: 3, say: 'Kiểm tra trước đã: tien là 0, nhỏ hơn 50. Vào vòng lặp.' },
          { run: 5, say: 'Hết lượt đầu: có 15 nghìn, qua 1 tuần. Rồi quay lên kiểm tra lại điều kiện.' },
          { run: [5, 2], say: 'Còn nhỏ hơn 50 nên lặp tiếp: 30 nghìn, rồi 45 nghìn.' },
          { run: 5, say: '45 vẫn nhỏ hơn 50, thêm một lượt nữa. tien thành 60, tuan là 4.' },
          { type: 6, run: 'end', say: 'Giờ 60 không còn nhỏ hơn 50, vòng lặp dừng. Đáp số: 4 tuần.' },
        ],
      },
      {
        kind: 'code',
        title: 'Lấy từng chữ số',
        code: `n = 528
while n > 0:
    print(n % 10)
    n = n // 10`,
        beats: [
          { type: 4, run: 1, say: 'Một số có bao nhiêu chữ số? Ta không biết trước, nên lại dùng while.' },
          { run: 4, say: 'In chữ số cuối là 8, rồi bỏ nó đi, n còn 52.' },
          { run: 4, say: 'In 2, n còn 5.' },
          { run: 'end', say: 'In 5, n thành 0. Điều kiện n > 0 sai, vòng lặp dừng.' },
        ],
      },
      {
        kind: 'points',
        title: 'Coi chừng lặp mãi không dừng',
        points: [
          { text: 'Quên thay đổi biến trong điều kiện', code: 'while tien < 50:\n    tuan = tuan + 1', say: 'Trong vòng lặp không có dòng nào đổi tien, nên điều kiện đúng mãi và chương trình không bao giờ dừng.' },
          { text: 'Thay đổi sai chiều', code: 'while n > 0:\n    n = n + 1', say: 'Đổi sai chiều cũng vậy. n cứ tăng thì không bao giờ về 0.' },
          { text: 'Hỏi: mỗi lượt có tiến gần tới điểm dừng không?', say: 'Viết xong while, hãy tự hỏi: sau mỗi lượt, ta có tiến gần hơn tới lúc điều kiện sai không?' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Chương trình in ra số nào?',
        code: `x = 20
while x > 5:
    x = x - 6
print(x)`,
        options: ['2', '5', '8', '-4'],
        correct: 0,
        why: 'x lần lượt là 20, 14, 8, 2. Khi x là 2 thì điều kiện x > 5 sai nên dừng.',
      },
      {
        kind: 'recap',
        say: 'Biết số lần lặp thì dùng for, chưa biết thì dùng while.',
        points: ['while kiểm tra điều kiện trước mỗi lượt.', 'Trong vòng lặp phải có dòng làm điều kiện dần thành sai.', 'Sai điều kiện ngay từ đầu thì không chạy lượt nào.'],
      },
    ],
  },
  {
    id: 'v5-2',
    unitId: 'unit-5',
    title: 'break và continue',
    summary: 'Thoát sớm khi đã tìm thấy, hoặc bỏ qua một lượt.',
    scenes: [
      { kind: 'intro', say: 'Đôi khi ta muốn dừng vòng lặp sớm, hoặc bỏ qua một lượt. Đó là việc của break và continue.' },
      {
        kind: 'code',
        title: 'Tìm thấy thì dừng ngay',
        code: `n = 35
for i in range(2, n + 1):
    if n % i == 0:
        print('Ước nhỏ nhất:', i)
        break
print('Hết')`,
        beats: [
          { type: 5, run: 1, say: 'Tìm ước nhỏ nhất của 35, không tính số 1. Ta thử lần lượt từ 2.' },
          { run: [3, 3], say: 'Thử 2, 3, 4: không số nào chia hết.' },
          { run: 4, say: 'Tới 5 thì 35 chia hết. In ra ngay.' },
          { run: 5, say: 'break thoát khỏi vòng lặp. Các số từ 6 tới 35 không cần thử nữa.' },
          { type: 6, run: 'end', say: 'Chương trình nhảy thẳng xuống dòng sau vòng lặp.' },
        ],
      },
      {
        kind: 'code',
        title: 'Bỏ qua một lượt',
        code: `for i in range(1, 8):
    if i % 3 == 0:
        continue
    print(i, end=' ')`,
        beats: [
          { type: 4, say: 'continue thì khác: chỉ bỏ phần còn lại của lượt này, rồi sang lượt kế tiếp.' },
          { run: [4, 2], say: '1 và 2 không chia hết cho 3 nên được in bình thường.' },
          { run: 3, say: 'i là 3: gặp continue, dòng print bị bỏ qua.' },
          { run: 'end', say: 'Vòng lặp vẫn chạy tiếp với 4, 5, 7. Số 6 cũng bị bỏ qua.' },
        ],
      },
      {
        kind: 'code',
        title: 'Nhập tới khi gặp số 0',
        code: `tong = 0
while True:
    x = int(input())
    if x == 0:
        break
    tong += x
print(tong)`,
        stdin: '4\n9\n0',
        beats: [
          { type: 6, run: 1, say: 'while True lặp mãi mãi, nên bên trong phải có break. Mẫu này hay dùng khi nhập dữ liệu.' },
          { run: 6, say: 'Nhập 4, khác 0 nên cộng vào tong.' },
          { run: 6, say: 'Nhập 9, cộng tiếp được 13.' },
          { run: 5, say: 'Nhập 0: gặp break, thoát ngay, không cộng nữa.' },
          { type: 7, run: 'end', say: 'In tổng là 13.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `for i in range(10):
    if i == 3:
        break
    print(i, end=' ')`,
        options: ['0 1 2', '0 1 2 3', '1 2 3', '0 1 2 4 5 6 7 8 9'],
        correct: 0,
        why: 'Khi i là 3 thì break chạy trước print, nên 3 không được in. Chỉ thiếu mỗi số 3 là khi dùng continue.',
      },
      {
        kind: 'recap',
        say: 'break rời hẳn vòng lặp, continue chỉ bỏ một lượt.',
        points: ['break: thoát khỏi vòng lặp chứa nó.', 'continue: sang ngay lượt tiếp theo.', 'while True luôn cần một break ở trong.'],
      },
    ],
  },
];
