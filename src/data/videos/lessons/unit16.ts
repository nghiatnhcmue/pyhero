import type { VideoLesson } from '../types.ts';

export const UNIT_16_VIDEOS: VideoLesson[] = [
  {
    id: 'v16-1',
    unitId: 'unit-16',
    title: 'Ngăn xếp và dãy ngoặc',
    summary: 'Vào sau ra trước, và cách kiểm tra ngoặc đóng mở có khớp không.',
    scenes: [
      { kind: 'intro', say: 'Chồng đĩa: cái đặt lên sau cùng thì lấy ra trước tiên. Ngăn xếp cũng vậy.' },
      {
        kind: 'code',
        title: 'Vào sau, ra trước',
        code: `ngan = []
ngan.append('A')
ngan.append('B')
ngan.append('C')
x = ngan.pop()
print(x, ngan[-1])`,
        look: { stacks: ['ngan'] },
        beats: [
          { type: 4, run: 4, say: 'append() đặt lên trên cùng. Vào lần lượt A, B, C.' },
          { type: 5, run: 5, say: 'pop() lấy ra cái trên cùng: C vào sau cùng nên ra trước tiên.' },
          { type: 6, run: 6, say: 'ngan[-1] nhìn vào đỉnh mà không lấy ra. Đỉnh bây giờ là B.' },
        ],
      },
      {
        kind: 'code',
        title: 'Ngoặc có khớp không?',
        code: `s = '([])['
cap = {')': '(', ']': '['}
ngan = []
dung = True
for c in s:
    if c in '([':
        ngan.append(c)
    elif not ngan or ngan.pop() != cap[c]:
        dung = False
print(dung and not ngan)`,
        look: { stacks: ['ngan'], hide: ['cap'] },
        beats: [
          { type: 4, run: 4, say: 'cap cho biết mỗi ngoặc đóng phải đi với ngoặc mở nào.' },
          { type: 7, run: [7, 2], say: 'Gặp ngoặc mở thì đặt vào ngăn xếp, chờ ngoặc đóng của nó.' },
          { type: 9, run: 8, say: 'Gặp ngoặc vuông đóng: lấy đỉnh ra so. Đúng là ngoặc vuông mở, khớp.' },
          { run: 8, say: 'Gặp ngoặc tròn đóng, đỉnh là ngoặc tròn mở, cũng khớp.' },
          { run: 7, say: 'Ký tự cuối lại là ngoặc mở, đặt vào ngăn xếp.' },
          { type: 10, run: 'end', say: 'Hết xâu mà ngăn xếp vẫn còn: có một ngoặc chưa được đóng. Kết quả là False.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Đưa 1, 2, 3 vào ngăn xếp theo thứ tự rồi pop() hai lần. Còn lại gì?',
        options: ['[1]', '[3]', '[2]', '[1, 2]'],
        correct: 0,
        mono: true,
        why: 'pop() lần đầu lấy 3, lần hai lấy 2. Số 1 vào đầu tiên nên nằm dưới cùng.',
      },
      {
        kind: 'recap',
        say: 'Nút Hoàn tác trong các ứng dụng cũng là một ngăn xếp đấy.',
        points: ['append để đặt lên, pop để lấy ra từ đỉnh.', 'Kiểm tra rỗng trước khi pop.', 'Hợp với những thứ lồng nhau: ngoặc, thẻ, lời gọi hàm.'],
      },
    ],
  },
  {
    id: 'v16-2',
    unitId: 'unit-16',
    title: 'BFS: loang ra từng lớp',
    summary: 'Tìm số bước ít nhất từ một điểm tới mọi điểm khác.',
    scenes: [
      { kind: 'intro', say: 'Từ nhà A tới nhà F phải qua ít nhất mấy con đường? Ta loang ra từng lớp, như sóng nước.' },
      {
        kind: 'code',
        title: 'Hàng đợi quyết định ai đi trước',
        code: `from collections import deque
ke = {'A': 'BC', 'B': 'AD', 'C': 'ADE', 'D': 'BCF', 'E': 'CF', 'F': 'DE'}
cach = {'A': 0}
hang = deque(['A'])
while hang:
    u = hang.popleft()
    for v in ke[u]:
        if v not in cach:
            cach[v] = cach[u] + 1
            hang.append(v)
print(cach['F'])`,
        look: {
          hide: ['ke', 'cach'],
          graph: {
            nodes: { A: [12, 30], B: [36, 14], C: [36, 46], D: [62, 14], E: [62, 46], F: [88, 30] },
            edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F']],
            current: 'u',
            visited: 'cach',
            waiting: 'hang',
            labels: 'cach',
          },
        },
        beats: [
          { type: 2, run: 2, say: 'ke cho biết mỗi nhà có đường nối tới những nhà nào.' },
          { type: 4, run: 4, say: 'Xuất phát từ A, cách 0 bước. Đưa A vào hàng đợi.' },
          { type: 6, run: 6, say: 'Lấy A ra khỏi đầu hàng để xét.' },
          { type: 10, run: [10, 2], say: 'B và C kề với A và chưa tới lần nào: ghi cách 1 bước, rồi cho vào cuối hàng.' },
          { run: 6, say: 'Đầu hàng là B, vào trước nên ra trước.' },
          { run: 10, say: 'Từ B tới được D, cách 2 bước. A thì đã có trong cach nên bỏ qua.' },
          { run: 10, say: 'Tới lượt C: D đã ghi rồi, chỉ có E là mới, cũng cách 2 bước.' },
          { run: 10, say: 'Rồi tới D: tìm ra F, cách 3 bước.' },
          { type: 11, run: 'end', say: 'Hàng đợi rỗng thì dừng. Từ A tới F cần ít nhất 3 con đường.' },
        ],
      },
      {
        kind: 'points',
        title: 'Vì sao luôn là ngắn nhất?',
        points: [
          { text: 'Lớp gần ra trước, lớp xa ra sau', say: 'Hàng đợi vào trước ra trước, nên mọi nhà cách 1 bước được xét xong rồi mới tới nhà cách 2 bước.' },
          { text: 'Ghi lại ngay khi cho vào hàng', code: 'cach[v] = cach[u] + 1', say: 'Đánh dấu ngay lúc cho vào hàng. Đợi lấy ra mới đánh dấu thì một nhà vào hàng nhiều lần.' },
          { text: 'Lưới ô vuông cũng là đồ thị', say: 'Mê cung, bàn cờ cũng làm y như vậy: mỗi ô nối với bốn ô bên cạnh.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Vì sao dùng deque và popleft() mà không dùng list và pop(0)?',
        options: [
          'pop(0) phải dời mọi phần tử còn lại nên chậm khi hàng dài',
          'list không chứa được xâu',
          'pop(0) lấy phần tử cuối',
          'deque tự sắp xếp các phần tử',
        ],
        correct: 0,
        why: 'Kết quả giống nhau, nhưng pop(0) dời cả danh sách mỗi lần. popleft() thì nhanh như nhau dù hàng dài bao nhiêu.',
      },
      {
        kind: 'recap',
        say: 'Đề hỏi "ít nhất mấy bước" thì nghĩ ngay tới BFS.',
        points: ['Hàng đợi: vào cuối, ra đầu.', 'Đánh dấu ngay khi cho vào hàng.', 'BFS cho số bước ít nhất khi mọi cạnh dài như nhau.'],
      },
    ],
  },
];
