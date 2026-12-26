import type { VideoLesson } from '../types.ts';

export const UNIT_8_VIDEOS: VideoLesson[] = [
  {
    id: 'v8-1',
    unitId: 'unit-8',
    title: 'Hàm, tham số và return',
    summary: 'Chuyện gì xảy ra khi gọi hàm, và print khác return ở đâu.',
    scenes: [
      { kind: 'intro', say: 'Đoạn code nào dùng nhiều lần thì gói vào một hàm. Viết một lần, gọi bao nhiêu lần cũng được.' },
      {
        kind: 'code',
        title: 'Mỗi lần gọi là một khung riêng',
        code: `def dien_tich(dai, rong):
    s = dai * rong
    return s

a = dien_tich(5, 3)
b = dien_tich(10, 4)
print(a, b)`,
        beats: [
          { type: 3, say: 'def tạo ra hàm. dai và rong là tham số, chỗ trống chờ giá trị đưa vào. Lúc này hàm chưa chạy.' },
          { type: 5, run: 'call', say: 'Gọi hàm với 5 và 3. Python mở một khung riêng: trong đó dai là 5, rong là 3.' },
          { run: 2, say: 'Trong khung này, s được tính ra 15.' },
          { run: 'return', say: 'return đưa 15 trở lại nơi đã gọi hàm.' },
          { run: 5, say: 'Khung của hàm biến mất cùng với s. Số 15 được cất vào a.' },
          { type: 6, run: 6, say: 'Gọi lần nữa với 10 và 4: một khung mới, tính lại từ đầu, b là 40.' },
          { type: 7, run: 7, say: 'Hai kết quả, cùng một hàm.' },
        ],
      },
      {
        kind: 'code',
        title: 'print không phải là return',
        code: `def gap_doi(x):
    print(x * 2)

y = gap_doi(5)
print(y)`,
        beats: [
          { type: 2, say: 'Hàm này in ra kết quả chứ không có return. Khác nhau ở đâu?' },
          { type: 4, run: 2, say: 'Gọi hàm: màn hình hiện 10, trông có vẻ ổn.' },
          { run: 4, say: 'Nhưng y lại là None, nghĩa là không có gì. In ra màn hình không có nghĩa là trả về.' },
          { type: 5, run: 5, say: 'Muốn dùng kết quả để tính tiếp thì hàm phải có return.' },
        ],
      },
      {
        kind: 'code',
        title: 'Biến trong hàm là biến riêng',
        code: `x = 10

def thu():
    x = 5
    return x + 1

print(thu())
print(x)`,
        beats: [
          { type: 1, run: 1, say: 'Bên ngoài có x bằng 10.' },
          { type: 7, run: 4, say: 'Trong hàm cũng gán x. Đó là một biến khác, chỉ sống trong khung của hàm.' },
          { run: 7, say: 'Hàm trả về 6 rồi khung của nó biến mất.' },
          { type: 8, run: 8, say: 'x bên ngoài vẫn là 10, không hề bị đụng tới.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `def f(a, b):
    return a - b
    print('xong')

print(f(3, 10))`,
        options: ['-7', '7', '-7\nxong', 'xong\n-7'],
        correct: 0,
        why: 'a là 3, b là 10 theo đúng thứ tự. Gặp return là hàm dừng ngay nên dòng print không chạy.',
      },
      {
        kind: 'recap',
        say: 'Hàm tốt là hàm nhận dữ liệu qua tham số và trả kết quả bằng return.',
        points: ['Tham số nhận giá trị theo đúng thứ tự khi gọi.', 'return đưa kết quả ra ngoài và kết thúc hàm.', 'Biến tạo trong hàm mất đi khi hàm chạy xong.'],
      },
    ],
  },
  {
    id: 'v8-2',
    unitId: 'unit-8',
    title: 'Bắt lỗi với try - except',
    summary: 'Người dùng gõ sai mà chương trình vẫn chạy tiếp.',
    scenes: [
      { kind: 'intro', say: 'Người dùng có thể gõ bất cứ thứ gì. try và except giúp chương trình không dừng giữa chừng.' },
      {
        kind: 'code',
        title: 'Gõ chữ thay vì số',
        code: `tuoi = int(input('Tuổi: '))
print('Năm sau:', tuoi + 1)`,
        stdin: 'mười lăm',
        beats: [
          { type: 2, say: 'Chương trình chờ một con số. Nhưng người dùng lại gõ chữ: mười lăm.' },
          { run: 'end', say: 'int() không đổi được nên báo lỗi ValueError. Chương trình dừng, dòng 2 không được chạy.' },
        ],
      },
      {
        kind: 'code',
        title: 'Chuẩn bị sẵn cho tình huống xấu',
        code: `try:
    tuoi = int(input('Tuổi: '))
    print('Năm sau:', tuoi + 1)
except ValueError:
    print('Hãy gõ một số nhé')
print('Tạm biệt')`,
        stdin: 'mười lăm',
        beats: [
          { type: 3, say: 'Đặt phần có thể gây lỗi vào trong try.' },
          { type: 5, say: 'except ValueError nghĩa là: nếu gặp đúng loại lỗi này thì làm phần bên dưới.' },
          { run: 5, say: 'Lỗi xảy ra ở dòng 2. Python bỏ qua dòng 3 và nhảy xuống phần except.' },
          { type: 6, run: 'end', say: 'Sau đó chương trình chạy tiếp bình thường.' },
        ],
      },
      {
        kind: 'code',
        title: 'Hỏi lại tới khi gõ đúng',
        code: `while True:
    try:
        n = int(input('n = '))
        break
    except ValueError:
        print('Gõ lại nhé')
print(n * 2)`,
        stdin: 'abc\n7',
        beats: [
          { type: 6, say: 'Ghép với while True: gõ đúng thì break, gõ sai thì vòng lặp hỏi lại.' },
          { run: 6, say: 'Lần đầu gõ abc. int() báo lỗi nên break chưa kịp chạy, và máy nhắc gõ lại.' },
          { run: 4, say: 'Lần hai gõ 7. Không có lỗi, n là 7, gặp break thì thoát vòng lặp.' },
          { type: 7, run: 'end', say: 'Ra ngoài, chắc chắn n là một số.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `a = [4, 5]
try:
    print(a[0])
    print(a[2])
    print(a[1])
except IndexError:
    print('hết')`,
        options: ['4\nhết', '4\nhết\n5', 'hết', '4\n5\nhết'],
        correct: 0,
        why: 'In 4 xong thì a[2] gây lỗi, Python nhảy xuống except và không quay lại dòng in a[1].',
      },
      {
        kind: 'recap',
        say: 'Chỉ bắt lỗi mà bạn biết cách xử lý, đừng giấu hết mọi lỗi.',
        points: ['Lỗi trong try thì nhảy ngay xuống except cùng loại.', 'Không có lỗi thì except bị bỏ qua.', 'Ghi rõ loại lỗi, ví dụ except ValueError.'],
      },
    ],
  },
];
