import type { VideoLesson } from '../types.ts';

export const UNIT_22_VIDEOS: VideoLesson[] = [
  {
    id: 'v22-1',
    unitId: 'unit-22',
    title: 'Ngăn xếp đơn điệu',
    summary: 'Với mỗi cột, tìm cột cao hơn đầu tiên ở bên phải, chỉ đi qua dãy một lần.',
    scenes: [
      { kind: 'intro', say: 'Đứng ở mỗi tòa nhà nhìn sang phải, tòa đầu tiên cao hơn mình cao bao nhiêu?' },
      {
        kind: 'code',
        title: 'Ai đang chờ thì vào ngăn xếp',
        code: `a = [3, 1, 4, 2, 5]
kq = [-1] * 5
cho = []
for i in range(5):
    while cho and a[cho[-1]] < a[i]:
        kq[cho.pop()] = a[i]
    cho.append(i)
print(kq)`,
        look: { bars: ['a'], pointers: { a: ['i'] }, stacks: ['cho'] },
        beats: [
          { type: 3, run: 3, say: 'kq chứa đáp án, chưa biết thì ghi -1. cho là ngăn xếp các tòa nhà đang chờ một tòa cao hơn.' },
          { type: 7, run: 7, say: 'Tòa số 0 cao 3. Chưa biết bên phải có gì, cho vào ngăn xếp chờ.' },
          { run: 7, say: 'Tòa số 1 cao 1, thấp hơn đỉnh. Nó cũng phải chờ.' },
          { run: 6, say: 'Tòa số 2 cao 4. Nó cao hơn đỉnh, nên tòa số 1 đã có đáp án là 4.' },
          { run: 7, say: 'Tòa số 0 cũng thấp hơn 4, lấy ra luôn. Rồi tòa số 2 vào chờ.' },
          { run: 7, say: 'Tòa số 3 cao 2, vào chờ trên tòa số 2.' },
          { type: 8, run: 'end', say: 'Tòa cuối cao 5, giải quyết hết những tòa đang chờ. Riêng nó không có ai cao hơn, giữ -1.' },
        ],
      },
      {
        kind: 'points',
        title: 'Vì sao nhanh?',
        points: [
          { text: 'Ngăn xếp luôn giảm dần từ đáy lên đỉnh', say: 'Những tòa đang chờ luôn thấp dần từ đáy lên đỉnh. Vì vậy chỉ cần so với đỉnh.' },
          { text: 'Mỗi tòa vào một lần, ra một lần', say: 'Có vòng while bên trong, nhưng mỗi tòa chỉ vào và ra ngăn xếp một lần. Tổng cộng khoảng 2n bước.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Với a = [2, 1, 3], kq sẽ là gì?',
        options: ['[3, 3, -1]', '[-1, 3, -1]', '[3, -1, -1]', '[1, 3, -1]'],
        correct: 0,
        mono: true,
        why: 'Bên phải số 2, số đầu tiên lớn hơn là 3. Số 1 cũng gặp 3. Số 3 không có số nào lớn hơn.',
      },
      {
        kind: 'recap',
        say: 'Đề có chữ "gần nhất lớn hơn" hoặc "gần nhất nhỏ hơn" thì thử ngay cách này.',
        points: ['Ngăn xếp giữ những phần tử chưa có đáp án.', 'Phần tử mới lớn hơn đỉnh thì đỉnh có đáp án.', 'Mỗi phần tử vào ra đúng một lần.'],
      },
    ],
  },
  {
    id: 'v22-2',
    unitId: 'unit-22',
    title: 'Nhóm rời nhau: ai cùng nhóm với ai?',
    summary: 'Mỗi nhóm có một trưởng nhóm, gộp hai nhóm chỉ bằng một phép gán.',
    scenes: [
      { kind: 'intro', say: 'Có rất nhiều người, cứ hai người bắt tay thì hai nhóm nhập làm một. Làm sao hỏi nhanh ai cùng nhóm?' },
      {
        kind: 'code',
        title: 'Mỗi người trỏ tới một người khác',
        code: `cha = [0, 1, 2, 3, 4]

def goc(x):
    while cha[x] != x:
        x = cha[x]
    return x

cha[goc(0)] = goc(1)
cha[goc(3)] = goc(4)
cha[goc(1)] = goc(3)
print(goc(0) == goc(4))
print(goc(0) == goc(2))`,
        look: { pointers: { cha: ['x'] } },
        beats: [
          { type: 1, run: 1, say: 'cha[x] là người mà x trỏ tới. Lúc đầu ai cũng trỏ vào chính mình: năm người, năm nhóm.' },
          { type: 6, say: 'Hàm goc() đi theo mũi tên tới khi gặp người tự trỏ vào mình. Đó là trưởng nhóm.' },
          { type: 8, run: 8, say: '0 bắt tay 1: cho trưởng nhóm của 0 trỏ tới trưởng nhóm của 1.' },
          { type: 9, run: 9, say: '3 bắt tay 4: làm tương tự.' },
          { type: 10, run: 10, say: '1 bắt tay 3: trưởng nhóm của 1 trỏ tới trưởng nhóm của 3, là 4. Bốn người đã chung một nhóm.' },
          { type: 11, run: 5, say: '0 và 4 cùng nhóm không? Đi từ 0: sang 1, rồi sang 4.' },
          { run: 11, say: 'Cùng một trưởng nhóm là 4, vậy cùng nhóm.' },
          { type: 12, run: 'end', say: 'Còn 2 vẫn đứng một mình, nên không cùng nhóm với 0.' },
        ],
      },
      {
        kind: 'points',
        title: 'Làm cho nhanh hơn nữa',
        points: [
          { text: 'Rút ngắn đường đi', code: 'cha[x] = cha[cha[x]]', say: 'Vừa đi vừa cho x trỏ tới người xa hơn. Lần sau đường ngắn hẳn lại.' },
          { text: 'Nhóm nhỏ nhập vào nhóm lớn', say: 'Luôn cho nhóm ít người trỏ tới nhóm nhiều người, để đường đi không bị dài ra.' },
          { text: 'Dùng để làm gì?', say: 'Tìm cây khung nhỏ nhất, đếm số vùng liên thông, kiểm tra có vòng hay không.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Vì sao phải viết cha[goc(a)] = goc(b), không viết cha[a] = b?',
        options: [
          'Vì cha[a] = b chỉ kéo a đi, bỏ lại những người khác trong nhóm của a',
          'Vì a và b có thể bằng nhau',
          'Vì cha[a] = b gây lỗi',
          'Hai cách viết giống hệt nhau',
        ],
        correct: 0,
        why: 'Nối hai trưởng nhóm thì cả hai nhóm nhập lại. Nối thẳng a với b có thể làm nhóm cũ của a bị tách ra.',
      },
      {
        kind: 'recap',
        say: 'Chỉ vài dòng code mà trả lời được hàng trăm nghìn câu hỏi.',
        points: ['Cùng nhóm khi goc(a) == goc(b).', 'Gộp nhóm: nối trưởng nhóm với trưởng nhóm.', 'Rút ngắn đường đi trong lúc tìm gốc.'],
      },
    ],
  },
];
