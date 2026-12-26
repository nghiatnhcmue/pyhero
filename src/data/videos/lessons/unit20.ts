import type { VideoLesson } from '../types.ts';

export const UNIT_20_VIDEOS: VideoLesson[] = [
  {
    id: 'v20-1',
    unitId: 'unit-20',
    title: 'Dijkstra: đường đi ngắn nhất',
    summary: 'Luôn đi tiếp từ nơi gần nhất, nhìn khoảng cách được sửa nhỏ dần.',
    scenes: [
      { kind: 'intro', say: 'Đường dài ngắn khác nhau thì BFS không còn đúng. Ta cần thuật toán Dijkstra, đọc là đai-xtra.' },
      {
        kind: 'code',
        title: 'Hàng đợi ưu tiên',
        code: `import heapq
h = []
heapq.heappush(h, 7)
heapq.heappush(h, 2)
heapq.heappush(h, 5)
print(heapq.heappop(h))
print(heapq.heappop(h))`,
        beats: [
          { type: 5, run: 5, say: 'Trước hết là công cụ: hàng đợi ưu tiên. Cho vào 7, 2, 5 theo thứ tự tùy ý.' },
          { type: 6, run: 6, say: 'Mỗi lần heappop() luôn lấy ra số nhỏ nhất: 2.' },
          { type: 7, run: 7, say: 'Lần sau là 5. Rất nhanh, dù bên trong có hàng trăm nghìn số.' },
        ],
      },
      {
        kind: 'code',
        title: 'Từ A tới D',
        code: `import heapq
ke = {'A': [('B', 4), ('C', 1)], 'B': [('D', 1)], 'C': [('B', 2), ('D', 6)], 'D': []}
kc = {'A': 0, 'B': 99, 'C': 99, 'D': 99}
hang = [(0, 'A')]
while hang:
    d, u = heapq.heappop(hang)
    if d > kc[u]:
        continue
    for v, w in ke[u]:
        if d + w < kc[v]:
            kc[v] = d + w
            heapq.heappush(hang, (d + w, v))
print(kc['D'])`,
        look: {
          hide: ['ke', 'kc'],
          graph: {
            nodes: { A: [12, 30], B: [50, 13], C: [50, 46], D: [88, 30] },
            edges: [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 1], ['C', 'D', 6]],
            directed: true,
            current: 'u',
            waiting: 'hang',
            labels: 'kc',
          },
        },
        beats: [
          { type: 2, run: 2, say: 'Số trên mỗi cạnh là độ dài đường. ke ghi từ mỗi nơi đi được tới đâu, dài bao nhiêu.' },
          { type: 4, run: 4, say: 'kc là khoảng cách ngắn nhất tìm được tới giờ. Chưa biết đường thì ghi 99, coi như rất xa.' },
          { type: 6, run: 6, say: 'Lấy nơi gần nhất ra: A, cách 0.' },
          { type: 12, run: [12, 2], say: 'Từ A tới B mất 4, tới C mất 1. Đều ngắn hơn 99 nên ghi lại.' },
          { run: 6, say: 'Nơi gần nhất bây giờ là C, cách 1. Không phải B, dù B vào hàng trước.' },
          { run: 12, say: 'Qua C tới B chỉ mất 1 cộng 2 là 3, ngắn hơn 4. Sửa lại khoảng cách của B.' },
          { run: 12, say: 'Qua C tới D mất 7, tạm ghi 7.' },
          { run: 12, say: 'Lấy B ra với khoảng cách 3. Từ B tới D chỉ thêm 1, vậy D sửa còn 4.' },
          { type: 13, run: 'end', say: 'Các mục cũ trong hàng dài hơn kc nên bị bỏ qua. Đường ngắn nhất tới D là 4: A, C, B, D.' },
        ],
      },
      {
        kind: 'points',
        title: 'Cần nhớ',
        points: [
          { text: 'Mỗi lần xét nơi gần nhất', say: 'Nơi gần nhất trong hàng thì không thể có đường nào ngắn hơn nữa, vì mọi đường khác đều đang dài hơn.' },
          { text: 'Bỏ qua mục đã cũ', code: 'if d > kc[u]:\n    continue', say: 'Một nơi có thể nằm trong hàng nhiều lần. Dòng này bỏ qua các mục cũ, thiếu nó chương trình sẽ rất chậm.' },
          { text: 'Không dùng khi có cạnh âm', say: 'Nếu có đường mang độ dài âm thì lập luận trên sai, phải dùng thuật toán khác.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Mọi con đường đều dài 1. Nên dùng cách nào cho gọn và nhanh?',
        options: ['BFS với hàng đợi thường', 'Dijkstra', 'Thử mọi đường đi', 'Sắp xếp các cạnh'],
        correct: 0,
        why: 'Cạnh dài như nhau thì BFS đã cho đường ngắn nhất, không cần hàng đợi ưu tiên.',
      },
      {
        kind: 'recap',
        say: 'Vẽ đồ thị ra giấy và tự chạy tay một lần, bạn sẽ nhớ rất lâu.',
        points: ['heappop luôn lấy ra nơi gần nhất.', 'Tìm được đường ngắn hơn thì sửa kc và cho vào hàng.', 'Bỏ qua mục có d lớn hơn kc[u].'],
      },
    ],
  },
];
