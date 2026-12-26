import type { VideoLesson } from '../types.ts';

export const UNIT_6_VIDEOS: VideoLesson[] = [
  {
    id: 'v6-1',
    unitId: 'unit-6',
    title: 'Danh sách: chỉ số và cắt lát',
    summary: 'Vì sao phần tử đầu tiên mang số 0, và a[1:4] lấy những gì.',
    scenes: [
      { kind: 'intro', say: 'Lớp có 40 bạn thì không ai tạo 40 biến điểm cả. Ta cất hết vào một danh sách.' },
      {
        kind: 'code',
        title: 'Lấy từng phần tử',
        code: `diem = [7, 9, 5, 8, 10]
print(diem[0])
print(diem[3])
print(diem[-1])
print(len(diem))`,
        beats: [
          { type: 1, run: 1, say: 'Danh sách viết trong ngoặc vuông, các phần tử cách nhau bằng dấu phẩy. Số nhỏ dưới mỗi ô là chỉ số.' },
          { type: 2, run: 2, say: 'Chỉ số đếm từ 0. Vậy phần tử đầu tiên là diem[0], bằng 7.' },
          { type: 3, run: 3, say: 'diem[3] là ô mang số 3, tức phần tử thứ tư: số 8.' },
          { type: 4, run: 4, say: 'Chỉ số âm đếm từ cuối lên. diem[-1] luôn là phần tử cuối cùng.' },
          { type: 5, run: 5, say: 'len() cho biết có 5 phần tử. Vậy chỉ số lớn nhất là 4, không phải 5.' },
        ],
      },
      {
        kind: 'code',
        title: 'Cắt lát',
        code: `a = [7, 9, 5, 8, 10]
b = a[1:4]
c = a[:2]
d = a[::-1]`,
        beats: [
          { type: 2, run: 2, say: 'a[1:4] lấy từ ô 1 tới trước ô 4, được 9, 5, 8. Giống range(), số cuối không được lấy.' },
          { type: 3, run: 3, say: 'Bỏ trống số đầu thì lấy từ đầu danh sách. a[:2] là hai phần tử đầu tiên.' },
          { type: 4, run: 4, say: 'Bước nhảy âm một thì đi ngược từ cuối về đầu, được danh sách đảo lại.' },
        ],
      },
      {
        kind: 'code',
        title: 'Sửa một ô, và hỏi quá đà',
        code: `a = [7, 9, 5]
a[1] = 10
print(a)
print(a[3])`,
        beats: [
          { type: 2, run: 2, say: 'Gán vào a[1] là thay giá trị của ô số 1. Số 9 thành số 10.' },
          { type: 3, run: 3, say: 'In cả danh sách ra để xem.' },
          { type: 4, run: 'end', say: 'Có ba phần tử, mang chỉ số 0, 1, 2. Không có ô số 3 nên Python báo lỗi IndexError.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `a = [3, 8, 1, 6]
print(a[1:3], a[-2])`,
        options: ['[8, 1] 1', '[8, 1, 6] 1', '[3, 8] 6', '[8, 1] 6'],
        correct: 0,
        why: 'a[1:3] lấy ô 1 và ô 2. a[-2] là phần tử thứ hai đếm từ cuối, bằng 1.',
      },
      {
        kind: 'recap',
        say: 'Vẽ dãy ô kèm chỉ số ra giấy là cách tốt nhất để khỏi nhầm.',
        points: ['Chỉ số đếm từ 0, chỉ số cuối là len(a) - 1.', 'a[-1] là phần tử cuối cùng.', 'a[i:j] lấy từ ô i tới trước ô j.'],
      },
    ],
  },
  {
    id: 'v6-2',
    unitId: 'unit-6',
    title: 'Thêm, xóa, lọc danh sách',
    summary: 'append, insert, remove, pop, và cái bẫy b = a.',
    scenes: [
      { kind: 'intro', say: 'Danh sách co giãn được: thêm, bớt lúc nào cũng được. Cùng xem từng lệnh làm gì.' },
      {
        kind: 'code',
        title: 'Thêm và bớt',
        code: `a = [4, 7]
a.append(9)
a.insert(0, 1)
a.remove(7)
x = a.pop()
print(a, x)`,
        beats: [
          { type: 2, run: 2, say: 'append(9) thêm số 9 vào cuối danh sách.' },
          { type: 3, run: 3, say: 'insert(0, 1) chèn số 1 vào ô số 0. Các phần tử cũ lùi lại một ô.' },
          { type: 4, run: 4, say: 'remove(7) tìm số 7 đầu tiên rồi xóa. Xóa theo giá trị, không phải theo chỉ số.' },
          { type: 5, run: 5, say: 'pop() lấy phần tử cuối ra khỏi danh sách và đưa nó cho ta. x là 9.' },
          { type: 6, run: 6, say: 'Danh sách còn lại 1 và 4.' },
        ],
      },
      {
        kind: 'code',
        title: 'Lọc ra những ngày dưới 0 độ',
        code: `nhiet = [3, -2, 5, -7]
lanh = []
for t in nhiet:
    if t < 0:
        lanh.append(t)
print(lanh)`,
        beats: [
          { type: 2, run: 2, say: 'Muốn lọc thì tạo một danh sách rỗng để chứa kết quả.' },
          { type: 5, run: 4, say: 'Vòng for lấy từng giá trị trong nhiet. Giá trị đầu là 3, không âm nên bỏ qua.' },
          { run: 5, say: 'Tiếp theo là âm 2, thỏa điều kiện nên được thêm vào lanh.' },
          { type: 6, run: 'end', say: 'Đi hết danh sách, ta có hai ngày lạnh dưới 0 độ.' },
        ],
      },
      {
        kind: 'code',
        title: 'Hai tên, một danh sách',
        code: `a = [1, 2, 3]
b = a
b.append(4)
print(a)
c = a.copy()
c.append(5)
print(a)`,
        beats: [
          { type: 2, run: 2, say: 'Cẩn thận chỗ này: b = a không tạo ra danh sách mới. Hai tên cùng chỉ vào một danh sách.' },
          { type: 3, run: 3, say: 'Ta chỉ thêm 4 vào b, nhưng nhìn xem: a cũng có thêm 4.' },
          { type: 4, run: 4, say: 'In a ra thì thấy đúng là bốn phần tử.' },
          { type: 5, run: 5, say: 'Muốn có bản riêng thì dùng a.copy().' },
          { type: 7, run: 'end', say: 'Giờ thêm 5 vào c thì a không bị ảnh hưởng.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `a = [5, 6]
b = a
b[0] = 9
print(a)`,
        options: ['[9, 6]', '[5, 6]', '[9, 5, 6]', 'Báo lỗi'],
        correct: 0,
        why: 'a và b là hai tên của cùng một danh sách, nên sửa qua b thì a cũng đổi.',
      },
      {
        kind: 'recap',
        say: 'Mẫu lọc với danh sách rỗng sẽ theo bạn rất lâu đấy.',
        points: ['append thêm vào cuối, insert chèn vào một ô.', 'remove xóa theo giá trị, pop lấy ra theo vị trí.', 'b = a không chép danh sách, a.copy() mới chép.'],
      },
    ],
  },
];
