import type { VideoLesson } from '../types.ts';

export const UNIT_11_VIDEOS: VideoLesson[] = [
  {
    id: 'v11-1',
    unitId: 'unit-11',
    title: 'Từ điển: tra cứu và đếm',
    summary: 'Cất dữ liệu theo tên, đếm phiếu bầu chỉ với một dòng trong vòng lặp.',
    scenes: [
      { kind: 'intro', say: 'Danh sách tìm theo số thứ tự. Từ điển thì tìm theo tên, như tra danh bạ vậy.' },
      {
        kind: 'code',
        title: 'Khóa và giá trị',
        code: `gia = {'bút': 5, 'vở': 12}
print(gia['vở'])
gia['tẩy'] = 4
gia['bút'] = 6
print('thước' in gia)`,
        beats: [
          { type: 1, run: 1, say: 'Mỗi mục trong từ điển có một khóa và một giá trị. Ở đây khóa là tên món, giá trị là số tiền.' },
          { type: 2, run: 2, say: 'Hỏi bằng khóa thì được giá trị. Vở giá 12 nghìn.' },
          { type: 3, run: 3, say: 'Gán vào khóa chưa có thì thêm mục mới.' },
          { type: 4, run: 4, say: 'Gán vào khóa đã có thì thay giá trị cũ. Mỗi khóa chỉ có một mục.' },
          { type: 5, run: 5, say: 'Dùng in để hỏi khóa có trong từ điển không. Lấy gia của một khóa không có sẽ gặp lỗi KeyError.' },
        ],
      },
      {
        kind: 'code',
        title: 'Đếm phiếu bầu',
        code: `phieu = ['An', 'Chi', 'An', 'Bình', 'An']
dem = {}
for ten in phieu:
    dem[ten] = dem.get(ten, 0) + 1
print(dem)`,
        beats: [
          { type: 2, run: 2, say: 'Có 5 lá phiếu. Ai được mấy phiếu? Bắt đầu với một từ điển rỗng.' },
          { type: 4, say: 'dem.get(ten, 0) lấy số phiếu hiện có, chưa có tên đó thì coi như 0. Sau đó cộng 1.' },
          { run: 4, say: 'Phiếu đầu ghi An. Chưa có An nên lấy 0 cộng 1.' },
          { run: 4, say: 'Phiếu hai ghi Chi, cũng là tên mới.' },
          { run: 4, say: 'Lại là An. Lần này lấy 1 cộng 1, thành 2.' },
          { type: 5, run: 'end', say: 'Đếm xong: An 3 phiếu, Chi 1, Bình 1. Chỉ cần đi qua danh sách một lần.' },
        ],
      },
      {
        kind: 'code',
        title: 'Tập hợp: mỗi thứ chỉ giữ một lần',
        code: `a = [3, 5, 3, 8, 5]
s = set(a)
print(len(s))
s.add(3)
s.add(9)
print(9 in s)`,
        beats: [
          { type: 2, run: 2, say: 'set() bỏ hết phần tử trùng. Từ năm số còn lại ba số khác nhau.' },
          { type: 3, run: 3, say: 'Đếm số giá trị khác nhau chỉ cần một dòng.' },
          { type: 5, run: 5, say: 'Thêm số 3 đã có thì không có gì đổi. Thêm số 9 thì tập hợp có thêm số 9.' },
          { type: 6, run: 6, say: 'Hỏi có hay không trong tập hợp rất nhanh, kể cả khi có hàng triệu phần tử.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Màn hình hiện gì?',
        code: `d = {'a': 1, 'b': 2}
d['a'] = d['a'] + d['b']
print(d['a'], len(d))`,
        options: ['3 2', '3 3', '1 2', '12 2'],
        correct: 0,
        why: "Khóa 'a' đã có nên chỉ đổi giá trị thành 1 + 2 = 3. Từ điển vẫn có 2 mục.",
      },
      {
        kind: 'recap',
        say: 'Gặp chữ "đếm mỗi loại có bao nhiêu" thì nghĩ ngay tới từ điển.',
        points: ['d[khóa] = giá trị để thêm hoặc thay.', 'd[x] = d.get(x, 0) + 1 để đếm.', 'set() dùng khi chỉ cần biết có hay không.'],
      },
    ],
  },
];
