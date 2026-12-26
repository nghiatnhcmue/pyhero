import type { VideoLesson } from '../types.ts';

export const GUIDE_VIDEOS: VideoLesson[] = [
  {
    id: 'v0-1',
    unitId: null,
    title: 'Làm quen với PyHero',
    summary: 'Học ở đâu, luyện ở đâu, kẹt thì làm gì.',
    scenes: [
      { kind: 'intro', say: 'Chào mừng bạn tới PyHero! Mình là Bibi. Hai phút thôi là bạn biết hết các khu trong này.' },
      {
        kind: 'points',
        title: 'Học theo bản đồ',
        points: [
          { text: 'Mục Học tập là con đường chính', say: 'Mục Học tập là một con đường gồm nhiều Unit. Mỗi Unit có bảy chặng, đi lần lượt từ trên xuống.' },
          { text: 'Mỗi chặng chỉ vài phút', say: 'Mỗi chặng là vài câu hỏi ngắn: đoán kết quả, điền chỗ trống, bắt lỗi, rồi tự viết code.' },
          { text: 'Ải Boss mở Unit tiếp theo', say: 'Cuối Unit có Ải Boss, bạn viết một chương trình hoàn chỉnh. Máy chạy thử với nhiều bộ dữ liệu để chấm.' },
          { text: 'Đã biết rồi thì bấm Học vượt', say: 'Nếu đã biết Unit đó rồi, bấm Học vượt và làm bài kiểm tra ngắn để mở luôn.' },
        ],
      },
      {
        kind: 'points',
        title: 'Tim và XP',
        points: [
          { text: 'Trả lời sai thì mất tim', say: 'Khi học trên bản đồ, trả lời sai sẽ mất một tim.' },
          { text: 'Vào Ôn tập để hồi tim', say: 'Hết tim thì vào Ôn tập, làm năm câu là có thêm một tim. Để yên một lúc thì tim cũng tự hồi dần.' },
          { text: 'XP và chuỗi ngày học', say: 'Làm đúng thì được XP. Học mỗi ngày một ít để giữ chuỗi ngày, như vậy nhớ lâu hơn học dồn.' },
        ],
      },
      {
        kind: 'points',
        title: 'Muốn luyện thêm',
        points: [
          { text: 'Kho bài', say: 'Kho bài có hơn một nghìn tám trăm bài, chia theo Unit và theo độ khó.' },
          { text: 'Ôn tập', say: 'Ôn tập có thử thách mỗi ngày, thẻ ghi nhớ, thi thử và bảng theo dõi biến.' },
          { text: 'Trò chơi', say: 'Trò chơi có tám trò: đua tốc độ, đấu trùm, điều khiển robot và nhiều trò khác. Đấu đôi thì hai bạn chơi chung một máy.' },
          { text: 'Viết code', say: 'Mục Viết code để bạn viết gì tùy thích. Bấm Chạy từng bước để xem từng dòng làm biến thay đổi thế nào.' },
        ],
      },
      {
        kind: 'points',
        title: 'Khi bị kẹt',
        points: [
          { text: 'Mở Sổ tay của Unit', say: 'Mỗi Unit có Sổ tay tóm tắt lý thuyết, mở xem lúc nào cũng được.' },
          { text: 'Đọc thông báo lỗi', say: 'Code lỗi thì đọc dòng thông báo. PyHero dịch lỗi sang tiếng Việt và chỉ ra dòng sai.' },
          { text: 'Xem lại video', say: 'Hoặc quay lại mục Video này. Bấm vào từng câu trong phần lời thoại để xem lại đúng chỗ chưa hiểu.' },
        ],
      },
      {
        kind: 'recap',
        say: 'Xong rồi! Giờ mở mục Học tập và bắt đầu với Unit 1.',
        points: ['Học trên bản đồ, mỗi ngày một ít.', 'Luyện ở Kho bài, Ôn tập và Trò chơi.', 'Kẹt thì mở Sổ tay hoặc xem lại video.'],
      },
    ],
  },
  {
    id: 'v0-2',
    unitId: null,
    title: 'Vì sao bài viết code bị chấm sai?',
    summary: 'Máy chấm thế nào, và bốn lỗi hay làm mất điểm dù cách giải đúng.',
    scenes: [
      { kind: 'intro', say: 'Chạy thử thấy đúng mà nộp lại bị báo sai? Hãy xem máy chấm làm gì với bài của bạn.' },
      {
        kind: 'points',
        title: 'Máy chấm thế nào?',
        points: [
          { text: 'Đưa dữ liệu vào', code: 'input()', say: 'Máy chạy chương trình của bạn, và đưa dữ liệu vào mỗi khi gặp input().' },
          { text: 'So từng dòng bạn in ra', code: 'print()', say: 'Sau đó so những gì bạn in ra với đáp án, từng dòng một. Thừa một chữ cũng tính là khác.' },
          { text: 'Lặp lại với nhiều bộ dữ liệu', say: 'Rồi làm lại với nhiều bộ dữ liệu khác nhau, có cả số rất nhỏ, rất lớn và những trường hợp dễ quên.' },
        ],
      },
      {
        kind: 'code',
        title: 'Lỗi 1: in thừa chữ',
        code: `n = int(input())
print('Kết quả là', n * n)
print(n * n)`,
        stdin: '5',
        beats: [
          { type: 1, run: 1, say: 'Đề bài: nhập n, in ra bình phương của n.' },
          { type: 2, run: 2, say: 'In thế này thì người đọc rất dễ hiểu, nhưng đáp án chỉ có số 25. Máy so thấy khác nên chấm sai.' },
          { type: 3, run: 3, say: 'Đề yêu cầu in gì thì in đúng như vậy, không thêm lời chào hay chú thích.' },
        ],
      },
      {
        kind: 'code',
        title: 'Lỗi 2: đọc sai kiểu nhập',
        code: `a = int(input())
b = int(input())
print(a + b)`,
        stdin: '3 4',
        beats: [
          { type: 3, say: 'Đề ghi: một dòng chứa hai số a và b. Code này lại đọc mỗi số trên một dòng.' },
          { run: 'end', say: "input() lấy cả dòng '3 4', int() không đổi được nên báo lỗi. Hai số chung một dòng thì phải dùng split()." },
        ],
      },
      {
        kind: 'points',
        title: 'Hai lỗi nữa',
        points: [
          { text: 'Lỗi 3: quên trường hợp đặc biệt', code: 'n = 0', say: 'Chỉ thử đúng ví dụ trong đề là chưa đủ. Hãy thử số 0, số âm, một phần tử, và các số bằng nhau.' },
          { text: 'Lỗi 4: chạy quá lâu', code: 'n = 1000000', say: 'Đề cho n rất lớn thì hai vòng lặp lồng nhau sẽ không kịp. Cần tìm cách làm ít bước hơn.' },
          { text: 'Đọc kết quả chấm', say: 'Nộp xong, máy cho biết sai ở trường hợp nào, kèm gợi ý. Chạy thử lại đúng trường hợp đó là tìm ra lỗi.' },
        ],
      },
      {
        kind: 'quiz',
        question: 'Đề: "Dòng đầu chứa n, dòng thứ hai chứa n số". Đọc dữ liệu thế nào cho đúng?',
        options: [
          'n = int(input())\na = list(map(int, input().split()))',
          'n, a = map(int, input().split())',
          'n = int(input())\na = int(input())',
          'n = input()\na = input()',
        ],
        correct: 0,
        mono: true,
        why: 'Dòng đầu là một số. Dòng thứ hai có nhiều số nên phải tách bằng split() rồi đổi từng số.',
      },
      {
        kind: 'recap',
        say: 'Đọc kỹ phần Dữ liệu vào và Kết quả ra trước khi viết dòng code đầu tiên.',
        points: ['In đúng những gì đề yêu cầu, không thêm chữ.', 'Xem dữ liệu nằm trên mấy dòng để đọc cho đúng.', 'Tự thử thêm trường hợp nhỏ nhất và lớn nhất.'],
      },
    ],
  },
];
