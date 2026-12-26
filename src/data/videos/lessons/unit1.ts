import type { VideoLesson } from '../types.ts';

export const UNIT_1_VIDEOS: VideoLesson[] = [
  {
    id: 'v1-1',
    unitId: 'unit-1',
    title: 'Biến là gì?',
    summary: 'Cất một giá trị, dùng lại và thay bằng giá trị mới.',
    scenes: [
      {
        kind: 'intro',
        say: 'Chào bạn! Hôm nay mình xem Python cất dữ liệu vào biến như thế nào.',
      },
      {
        kind: 'code',
        title: 'Cất giá trị vào biến',
        code: `ten = 'Lan'
tuoi = 15
print(ten)
tuoi = tuoi + 1
print(tuoi)`,
        beats: [
          { type: 1, say: "Dòng này tạo biến ten và cất chữ 'Lan' vào đó. Dấu bằng nghĩa là gán, không phải so sánh." },
          { run: 1, say: 'Chạy dòng 1: trong máy có thêm ô tên là ten, bên trong là chữ Lan.' },
          { type: 2, run: 2, say: 'Biến tuoi giữ số 15. Số thì không cần dấu nháy.' },
          { type: 3, run: 3, say: 'print(ten) lấy giá trị trong ô ten rồi in ra màn hình.' },
          { type: 4, say: 'Dòng 4 trông lạ: tuoi bằng tuoi cộng 1? Python tính vế phải trước: 15 cộng 1 là 16.' },
          { run: 4, say: 'Rồi mới cất 16 vào tuoi. Số 15 cũ bị thay mất.' },
          { type: 5, run: 5, say: 'In tuoi ra thì được 16, là giá trị mới nhất.' },
        ],
      },
      {
        kind: 'points',
        title: 'Đặt tên biến',
        points: [
          { text: 'Dùng chữ cái, chữ số và dấu gạch dưới', code: 'diem_toan = 9', say: 'Tên biến gồm chữ cái, chữ số và dấu gạch dưới.' },
          { text: 'Không bắt đầu bằng chữ số', code: '2ban = 5   # lỗi', say: 'Tên không được bắt đầu bằng chữ số. Viết 2ban là máy báo lỗi ngay.' },
          { text: 'Không có dấu cách', code: 'diem toan = 9   # lỗi', say: 'Tên cũng không có dấu cách. Muốn tách từ thì dùng dấu gạch dưới.' },
          { text: 'Chữ hoa khác chữ thường', code: 'Tuoi và tuoi là hai biến', say: 'Python phân biệt chữ hoa với chữ thường: Tuoi và tuoi là hai biến khác nhau.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Chương trình này in ra số nào?',
        code: `a = 10
b = a
a = 3
print(b)`,
        options: ['10', '3', '13', 'Báo lỗi'],
        correct: 0,
        why: 'b = a chép giá trị 10 vào b. Sau đó a đổi thành 3 nhưng b vẫn giữ 10.',
      },
      {
        kind: 'recap',
        say: 'Vậy là xong! Bạn vào bài học của Unit 1 để tự tay thử nhé.',
        points: [
          'Dấu = là gán: tính vế phải, rồi cất vào biến bên trái.',
          'Gán lần nữa thì giá trị cũ mất đi.',
          'Tên biến không có dấu cách, không bắt đầu bằng chữ số.',
        ],
      },
    ],
  },
  {
    id: 'v1-2',
    unitId: 'unit-1',
    title: 'print() và thứ tự chạy',
    summary: 'In nhiều giá trị, đổi dấu ngăn cách, và vì sao dòng nào đứng trước lại quan trọng.',
    scenes: [
      { kind: 'intro', say: 'Máy đọc chương trình từ trên xuống dưới, mỗi lần một dòng. Cùng xem print() in ra gì.' },
      {
        kind: 'code',
        title: 'In nhiều thứ trên một dòng',
        code: `mon = 'Toán'
diem = 8.5
print('Môn:', mon)
print(mon, diem)
print(mon, diem, sep=' - ')
print('Hết', end='!')
print('Chào')`,
        beats: [
          { type: 2, run: 2, say: 'Hai dòng đầu tạo biến mon và biến diem.' },
          { type: 3, run: 3, say: 'Chữ nằm trong dấu nháy thì in nguyên như vậy. Không có dấu nháy thì là tên biến, Python in giá trị của nó.' },
          { type: 4, run: 4, say: 'Đưa nhiều giá trị cách nhau bằng dấu phẩy, Python tự chèn một dấu cách ở giữa.' },
          { type: 5, run: 5, say: 'Muốn chèn thứ khác thì thêm sep. Ở đây giữa hai giá trị là dấu gạch ngang.' },
          { type: 6, run: 6, say: "Bình thường in xong là xuống dòng. Thêm end='!' thì cuối dòng là dấu chấm than và không xuống dòng." },
          { type: 7, run: 7, say: 'Vì vậy chữ Chào nằm ngay sau dấu chấm than, trên cùng một dòng.' },
        ],
      },
      {
        kind: 'code',
        title: 'Dùng biến trước khi tạo',
        code: `print(diem)
diem = 9`,
        beats: [
          { type: 2, say: 'Thứ tự dòng rất quan trọng. Ở đây ta in diem trước, rồi mới tạo diem.' },
          { run: 'end', say: 'Chạy dòng 1 là gặp lỗi NameError: Python chưa biết tên diem. Chương trình dừng luôn tại đó.' },
          { focus: 2, say: 'Cách sửa: đưa dòng gán lên trên dòng in.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `print('a', 'b', sep='')
print('c', end=' ')
print('d')`,
        options: ['ab\nc d', 'a b\nc d', 'ab\nc\nd', 'abc d'],
        correct: 0,
        why: "sep='' làm a và b dính liền. end=' ' làm d in tiếp trên dòng của c.",
      },
      {
        kind: 'recap',
        say: 'Ba điều này theo bạn suốt các Unit sau. Vào bài học để luyện tay nào!',
        points: [
          'Trong dấu nháy là chữ, không có dấu nháy là tên biến.',
          'sep là thứ chèn giữa các giá trị, end là thứ in ở cuối dòng.',
          'Tạo biến trước, dùng biến sau.',
        ],
      },
    ],
  },
];
