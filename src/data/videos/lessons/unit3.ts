import type { VideoLesson } from '../types.ts';

export const UNIT_3_VIDEOS: VideoLesson[] = [
  {
    id: 'v3-1',
    unitId: 'unit-3',
    title: 'if, elif, else chọn nhánh thế nào?',
    summary: 'Xem máy đi vào nhánh nào, bỏ qua nhánh nào.',
    scenes: [
      { kind: 'intro', say: 'Chương trình cũng biết chọn đường đi. Ta dùng if, elif và else.' },
      {
        kind: 'code',
        title: 'Giá vé theo tuổi',
        code: `tuoi = 15
if tuoi < 6:
    gia = 0
elif tuoi < 18:
    gia = 20
else:
    gia = 40
print(gia)`,
        beats: [
          { type: 1, run: 1, say: 'Vé công viên: dưới 6 tuổi miễn phí, dưới 18 tuổi giá 20 nghìn, người lớn 40 nghìn. Bạn này 15 tuổi.' },
          { type: 3, run: 2, say: 'Câu hỏi đầu tiên: tuổi có dưới 6 không? Không. Vậy dòng thụt vào bên dưới bị bỏ qua.' },
          { type: 5, run: 4, say: 'elif nghĩa là "nếu không thì xét tiếp": 15 có dưới 18 không? Có.' },
          { run: 5, say: 'Vậy dòng bên trong nhánh này được chạy, gia là 20.' },
          { type: 7, say: 'else dành cho mọi trường hợp còn lại. Đã có một nhánh chạy rồi nên Python bỏ qua else.' },
          { type: 8, run: 8, say: 'Ra khỏi phần if, chương trình chạy tiếp và in 20.' },
        ],
      },
      {
        kind: 'code',
        title: 'Đổi thứ tự nhánh thì sao?',
        code: `tuoi = 4
if tuoi < 18:
    gia = 20
elif tuoi < 6:
    gia = 0
print(gia)`,
        beats: [
          { type: 6, run: 1, say: 'Lần này điều kiện dưới 18 được đặt lên trước, và em bé mới 4 tuổi.' },
          { run: 3, say: '4 nhỏ hơn 18 nên nhánh đầu tiên chạy ngay, gia là 20.' },
          { focus: [4, 5], say: 'Nhánh miễn phí không bao giờ chạy: ai dưới 6 tuổi cũng dưới 18, nên đã vào nhánh trên rồi.' },
          { run: 'end', say: 'Em bé phải mua vé, sai ý ta. Nhớ đặt điều kiện chặt hơn lên trước.' },
        ],
      },
      {
        kind: 'points',
        title: 'Ba lỗi hay gặp',
        points: [
          { text: 'Thiếu dấu hai chấm', code: 'if diem >= 8', say: 'Cuối dòng if, elif, else luôn có dấu hai chấm. Thiếu là lỗi cú pháp.' },
          { text: 'Quên thụt lề', code: 'if diem >= 8:\nprint("Giỏi")', say: 'Lệnh thuộc nhánh nào thì thụt vào 4 dấu cách dưới nhánh đó.' },
          { text: 'Dùng = thay cho ==', code: 'if diem == 10:', say: 'So sánh bằng nhau thì dùng hai dấu bằng. Một dấu bằng là phép gán.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `x = 5
if x > 3:
    print('A')
if x > 4:
    print('B')
else:
    print('C')`,
        options: ['A\nB', 'A', 'B', 'A\nC'],
        correct: 0,
        why: 'Đây là hai lệnh if riêng nên cả hai đều được xét: x > 3 đúng, in A; x > 4 cũng đúng, in B.',
      },
      {
        kind: 'recap',
        say: 'Hiểu đường đi của if là bạn đọc được phần lớn chương trình rồi đó.',
        points: [
          'Xét từ trên xuống, gặp điều kiện đúng đầu tiên thì chạy nhánh đó.',
          'Đã chạy một nhánh thì bỏ qua các elif và else còn lại.',
          'Điều kiện chặt hơn đặt trước.',
        ],
      },
    ],
  },
  {
    id: 'v3-2',
    unitId: 'unit-3',
    title: 'Ghép điều kiện với and, or, not',
    summary: 'Kiểm tra năm nhuận, từng vế đúng sai hiện rõ trên màn hình.',
    scenes: [
      { kind: 'intro', say: 'Có những câu hỏi gồm nhiều điều kiện. Ta nối chúng bằng and, or và not.' },
      {
        kind: 'points',
        title: 'Ba từ nối',
        points: [
          { text: 'and: cả hai vế phải đúng', code: 'diem >= 5 and vang <= 3', say: 'and chỉ đúng khi cả hai vế đều đúng. Đủ điểm mà nghỉ quá nhiều thì vẫn không đạt.' },
          { text: 'or: một vế đúng là đủ', code: "thu == 'bảy' or thu == 'chủ nhật'", say: 'or chỉ cần một vế đúng. Thứ bảy hay chủ nhật đều được nghỉ.' },
          { text: 'not: đảo ngược', code: 'not troi_mua', say: 'not đổi đúng thành sai, đổi sai thành đúng.' },
        ],
      },
      {
        kind: 'code',
        title: 'Năm 2100 có nhuận không?',
        code: `nam = 2100
if nam % 400 == 0:
    nhuan = True
elif nam % 4 == 0 and nam % 100 != 0:
    nhuan = True
else:
    nhuan = False
print(nhuan)`,
        beats: [
          { type: 1, run: 1, say: 'Năm nhuận là năm chia hết cho 400, hoặc chia hết cho 4 mà không chia hết cho 100. Thử với 2100.' },
          { type: 3, run: 2, say: '2100 chia 400 dư 100, nên nhánh đầu không chạy.' },
          { type: 5, run: 4, say: 'Xét tiếp: 2100 chia hết cho 4, vế này đúng. Nhưng nó cũng chia hết cho 100, nên vế sau sai.' },
          { focus: 4, say: 'and cần cả hai vế đúng. Một vế sai thì cả điều kiện là sai.' },
          { type: 8, run: 'end', say: 'Vậy nhánh else chạy. 2100 không phải năm nhuận.' },
        ],
      },
      {
        kind: 'code',
        title: 'Viết gọn trong một dòng',
        code: `nam = 2024
nhuan = nam % 400 == 0 or (nam % 4 == 0 and nam % 100 != 0)
print(nhuan)`,
        beats: [
          { type: 2, say: 'Phép so sánh cho ra True hoặc False, nên gán thẳng vào biến được. or nối hai cách để thành năm nhuận.' },
          { run: 2, say: '2024 chia hết cho 4 và không chia hết cho 100. Vế sau đúng, nên cả biểu thức là True.' },
          { type: 3, run: 3, say: 'Khi trộn and với or, hãy thêm dấu ngoặc để ai đọc cũng hiểu.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Biểu thức nào đúng khi và chỉ khi n có hai chữ số?',
        options: ['10 <= n <= 99', 'n >= 10 or n <= 99', 'n > 10 and n < 99', 'not n < 100'],
        correct: 0,
        mono: true,
        why: 'Dùng or thì số nào cũng thỏa. Còn n > 10 and n < 99 thì bỏ sót 10 và 99.',
      },
      {
        kind: 'recap',
        say: 'Đọc điều kiện thành lời trước, rồi mới viết thành code.',
        points: ['and cần mọi vế đúng, or cần ít nhất một vế đúng.', 'Python cho viết 10 <= n <= 99 như trong toán.', 'Có cả and lẫn or thì thêm dấu ngoặc.'],
      },
    ],
  },
];
