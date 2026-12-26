import type { VideoLesson } from '../types.ts';

export const UNIT_13_VIDEOS: VideoLesson[] = [
  {
    id: 'v13-1',
    unitId: 'unit-13',
    title: 'Tìm kiếm nhị phân',
    summary: 'Tìm trong một triệu số chỉ với 20 lần so sánh.',
    scenes: [
      { kind: 'intro', say: 'Đoán một số từ 1 tới 100, bạn sẽ hỏi số 50 trước đúng không? Đó chính là tìm kiếm nhị phân.' },
      {
        kind: 'code',
        title: 'Mỗi lần bỏ đi một nửa',
        code: `a = [2, 5, 8, 12, 16, 23, 38]
x = 23
trai = 0
phai = len(a) - 1
while trai <= phai:
    giua = (trai + phai) // 2
    if a[giua] == x:
        break
    if a[giua] < x:
        trai = giua + 1
    else:
        phai = giua - 1
print(giua)`,
        look: { pointers: { a: ['trai', 'giua', 'phai'] } },
        beats: [
          { type: 2, run: 2, say: 'Điều kiện bắt buộc: danh sách đã sắp xếp tăng dần. Ta tìm số 23.' },
          { type: 4, run: 4, say: 'Hai mốc trai và phai đánh dấu vùng có thể chứa 23. Lúc đầu là cả danh sách.' },
          { type: 6, run: 6, say: 'Nhìn vào ô ở chính giữa: ô số 3, giá trị 12.' },
          { type: 12, run: 10, say: '12 nhỏ hơn 23. Mọi số bên trái còn nhỏ hơn nữa, nên bỏ hết. trai nhảy sang ô 4.' },
          { run: 6, say: 'Vùng còn lại từ ô 4 tới ô 6. Ô giữa là ô 5, giá trị 23.' },
          { type: 13, run: 'end', say: 'Đúng số cần tìm! Chỉ cần nhìn 2 ô trong 7 ô.' },
        ],
      },
      {
        kind: 'code',
        title: 'Khi không có số cần tìm',
        code: `a = [2, 5, 8, 12]
x = 6
trai = 0
phai = 3
while trai <= phai:
    giua = (trai + phai) // 2
    if a[giua] < x:
        trai = giua + 1
    else:
        phai = giua - 1
print(trai)`,
        look: { pointers: { a: ['trai', 'giua', 'phai'] } },
        beats: [
          { run: 4, say: 'Vẫn cách làm đó, viết gọn hơn. Giờ tìm số 6, không có trong danh sách. Chuyện gì xảy ra?' },
          { run: 8, say: 'Ô giữa là 5, nhỏ hơn 6. trai sang ô 2.' },
          { run: 10, say: 'Ô giữa mới là 8, lớn hơn 6. phai lùi về ô 1.' },
          { run: 'end', say: 'trai đã vượt qua phai, vùng tìm kiếm rỗng nên dừng. trai chính là chỗ nên chèn số 6 vào.' },
        ],
      },
      {
        kind: 'points',
        title: 'Vì sao nhanh?',
        points: [
          { text: 'Mỗi lần nhìn, vùng tìm còn một nửa', say: '100 số còn 50, rồi 25, rồi 12. Rất nhanh là chỉ còn 1.' },
          { text: '1 000 số: khoảng 10 lần nhìn', say: 'Một nghìn số chỉ cần khoảng 10 lần nhìn.' },
          { text: '1 000 000 số: khoảng 20 lần nhìn', say: 'Một triệu số cũng chỉ khoảng 20 lần. Tìm lần lượt thì có thể phải nhìn cả triệu ô.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Danh sách nào dùng được tìm kiếm nhị phân ngay?',
        options: ['[1, 4, 4, 9, 20]', '[3, 1, 2]', '[9, 5, 7, 8]', '[2, 8, 6, 10]'],
        correct: 0,
        mono: true,
        why: 'Danh sách phải được sắp xếp. Có hai số 4 bằng nhau cũng không sao.',
      },
      {
        kind: 'recap',
        say: 'Tự viết được đoạn này mà không nhìn mẫu là bạn đã nắm chắc.',
        points: ['Danh sách phải sắp xếp trước.', 'Mỗi lần so sánh bỏ đi một nửa.', 'Nhớ cộng 1 và trừ 1 khi dời mốc, nếu không vòng lặp chạy mãi.'],
      },
    ],
  },
  {
    id: 'v13-2',
    unitId: 'unit-13',
    title: 'Sắp xếp từng bước',
    summary: 'Xem các cột đổi chỗ cho nhau, rồi dùng sort() với key.',
    scenes: [
      { kind: 'intro', say: 'Máy sắp xếp một dãy số như thế nào? Hãy nhìn các cột đổi chỗ cho nhau.' },
      {
        kind: 'code',
        title: 'Đưa số nhỏ nhất lên đầu',
        code: `a = [5, 2, 8, 1]
n = len(a)
for i in range(n):
    for j in range(i + 1, n):
        if a[j] < a[i]:
            a[i], a[j] = a[j], a[i]
print(a)`,
        look: { bars: ['a'], pointers: { a: ['i', 'j'] } },
        beats: [
          { type: 2, run: 2, say: 'Bốn cột ứng với bốn số. Ta muốn xếp từ thấp tới cao.' },
          { type: 6, run: 6, say: 'i đứng ở ô 0, j đi qua các ô phía sau. Gặp số nhỏ hơn thì đổi chỗ: 5 đổi với 2.' },
          { run: [5, 2], say: 'j đi tiếp: 8 thì không nhỏ hơn 2, nhưng 1 thì có.' },
          { run: 6, say: 'Đổi chỗ 2 với 1. Hết lượt, số nhỏ nhất đã nằm ở ô 0.' },
          { run: [6, 2], say: 'i sang ô 1, làm lại y như vậy với phần còn lại.' },
          { type: 7, run: 'end', say: 'Khi i đi hết thì cả dãy đã tăng dần.' },
        ],
      },
      {
        kind: 'code',
        title: 'Trong thực tế: dùng sort()',
        code: `a = [5, 2, 8, 1]
a.sort()
print(a)
a.sort(reverse=True)
print(a)
ten = ['Bình', 'An', 'Khánh']
print(sorted(ten, key=len))`,
        beats: [
          { type: 3, run: 3, say: 'Python có sẵn sort(), chạy nhanh hơn nhiều so với cách tự viết. Nó sắp xếp ngay trên danh sách a.' },
          { type: 5, run: 5, say: 'reverse=True thì sắp xếp giảm dần.' },
          { type: 7, run: 7, say: 'key nói cho Python biết so sánh theo cái gì. key=len là theo độ dài. sorted() tạo ra danh sách mới.' },
        ],
      },
      {
        kind: 'points',
        title: 'Hai chỗ dễ nhầm',
        points: [
          { text: 'sort() trả về None', code: 'a = a.sort()', say: 'Viết a = a.sort() là mất luôn danh sách, vì sort() không trả về gì cả.' },
          { text: 'Số dạng chữ xếp theo từng ký tự', code: "sorted(['10', '9']) == ['10', '9']", say: "Chữ '10' đứng trước '9' vì so ký tự đầu tiên trước. Muốn xếp theo số thì đổi bằng int() đã." },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `diem = [('An', 7), ('Bình', 9), ('Chi', 8)]
diem.sort(key=lambda t: t[1], reverse=True)
print(diem[0][0])`,
        options: ['Bình', 'An', 'Chi', '9'],
        correct: 0,
        why: 'Sắp theo phần tử số 1 của mỗi cặp, tức là điểm, từ cao xuống thấp. Bình có 9 điểm nên đứng đầu.',
      },
      {
        kind: 'recap',
        say: 'Hiểu cách đổi chỗ để biết máy làm gì, còn khi làm bài thì dùng sort().',
        points: ['Đổi chỗ hai ô: a[i], a[j] = a[j], a[i].', 'a.sort() sửa trên a, sorted(a) tạo danh sách mới.', 'key để chọn tiêu chí, reverse=True để xếp giảm dần.'],
      },
    ],
  },
];
