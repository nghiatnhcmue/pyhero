import type { VideoLesson } from '../types.ts';

export const UNIT_9_VIDEOS: VideoLesson[] = [
  {
    id: 'v9-1',
    unitId: 'unit-9',
    title: 'Dùng thư viện math và random',
    summary: 'Căn bậc hai, làm tròn, số ngẫu nhiên.',
    scenes: [
      { kind: 'intro', say: 'Python có sẵn rất nhiều công cụ, xếp trong các thư viện. Cần cái nào thì gọi thư viện đó.' },
      {
        kind: 'code',
        title: 'Hộp công cụ math',
        code: `import math
a = 6
b = 8
c = math.sqrt(a ** 2 + b ** 2)
print(c)
print(math.gcd(24, 36))`,
        beats: [
          { type: 1, run: 1, say: 'import math mở hộp công cụ toán học. Dòng này đặt ở đầu chương trình.' },
          { type: 3, run: 3, say: 'Tính cạnh huyền của tam giác vuông có hai cạnh 6 và 8.' },
          { type: 4, run: 4, say: 'Viết math, dấu chấm, rồi tên công cụ. sqrt là căn bậc hai. Hai dấu sao là phép lũy thừa.' },
          { type: 5, run: 5, say: 'Kết quả là 10.0. sqrt() luôn trả về số thực, dù căn ra số đẹp.' },
          { type: 6, run: 6, say: 'gcd() tìm ước chung lớn nhất: của 24 và 36 là 12.' },
        ],
      },
      {
        kind: 'code',
        title: 'Ba kiểu làm tròn',
        code: `import math
x = 45 / 12
print(x)
print(math.floor(x))
print(math.ceil(x))
print(round(x, 1))`,
        beats: [
          { type: 3, run: 3, say: '45 bạn đi tham quan, mỗi xe chở 12 bạn. Chia ra được 3.75.' },
          { type: 4, run: 4, say: 'floor() làm tròn xuống: có 3 xe đầy.' },
          { type: 5, run: 5, say: 'ceil() làm tròn lên: cần 4 xe mới chở hết.' },
          { type: 6, run: 6, say: 'round(x, 1) làm tròn tới một chữ số sau dấu phẩy, được 3.8.' },
        ],
      },
      {
        kind: 'points',
        title: 'Số ngẫu nhiên với random',
        points: [
          { text: 'Gieo xúc xắc', code: 'random.randint(1, 6)', say: 'randint(1, 6) cho một số nguyên từ 1 tới 6. Khác với range(), số 6 cũng có thể ra.' },
          { text: 'Bốc thăm một bạn', code: "random.choice(['An', 'Bình', 'Chi'])", say: 'choice() chọn ngẫu nhiên một phần tử trong danh sách.' },
          { text: 'Xáo trộn danh sách', code: 'random.shuffle(ds)', say: 'shuffle() xáo ngay trên danh sách đó và trả về None. Đừng viết ds = random.shuffle(ds).' },
          { text: 'Đừng đặt tên tệp là random.py', say: 'Nếu tệp của bạn tên là random.py, import random sẽ lấy nhầm chính tệp đó.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Có 100 quyển sách, mỗi thùng chứa 30 quyển. Dòng nào cho đúng số thùng cần dùng?',
        options: ['math.ceil(100 / 30)', 'math.floor(100 / 30)', '100 // 30', 'round(100 / 30)'],
        correct: 0,
        mono: true,
        why: '100 / 30 = 3.33..., còn dư sách nên phải làm tròn lên thành 4 thùng. Ba cách kia đều ra 3.',
      },
      {
        kind: 'recap',
        say: 'Trước khi tự viết, thử xem thư viện đã có sẵn chưa.',
        points: ['import một lần ở đầu chương trình.', 'floor làm tròn xuống, ceil làm tròn lên.', 'randint(a, b) lấy cả hai đầu a và b.'],
      },
    ],
  },
];
