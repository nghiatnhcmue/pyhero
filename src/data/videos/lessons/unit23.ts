import type { VideoLesson } from '../types.ts';

export const UNIT_23_VIDEOS: VideoLesson[] = [
  {
    id: 'v23-1',
    unitId: 'unit-23',
    title: 'Đọc và ghi tệp',
    summary: 'Lấy dữ liệu từ tệp .INP, ghi kết quả ra tệp .OUT như trong các đề thi.',
    scenes: [
      { kind: 'intro', say: 'Nhiều đề thi yêu cầu đọc dữ liệu từ tệp và ghi kết quả ra tệp. Chỉ khác vài dòng thôi.' },
      {
        kind: 'code',
        title: 'Mở, đọc, ghi, đóng',
        code: `f = open('TONG.INP')
a, b = map(int, f.read().split())
f.close()
g = open('TONG.OUT', 'w')
g.write(str(a + b))
g.close()`,
        stdin: '12 30',
        ioFile: 'TONG',
        beats: [
          { type: 1, run: 1, say: 'open() mở tệp TONG.INP để đọc. Tên tệp phải đúng từng chữ như trong đề.' },
          { type: 2, run: 2, say: 'read() lấy toàn bộ nội dung dưới dạng chữ. Sau đó tách và đổi sang số như đã quen.' },
          { type: 4, run: 4, say: "Đọc xong thì đóng tệp. Thêm 'w' là mở để ghi: chưa có tệp thì Python tạo mới, có rồi thì xóa nội dung cũ." },
          { type: 5, run: 5, say: 'write() chỉ nhận chữ, nên phải đổi kết quả bằng str().' },
          { type: 6, run: 'end', say: 'Đóng tệp thì nội dung mới chắc chắn được ghi. Mở TONG.OUT ra: 42.' },
        ],
      },
      {
        kind: 'code',
        title: 'Cách viết gọn với with',
        code: `with open('DIEM.INP') as f:
    n = int(f.readline())
    a = [int(f.readline()) for _ in range(n)]
with open('DIEM.OUT', 'w') as g:
    print(max(a), file=g)
    print(sum(a) / n, file=g)`,
        stdin: '3\n7\n9\n8',
        ioFile: 'DIEM',
        beats: [
          { type: 2, run: 2, say: 'with tự đóng tệp giúp ta. readline() đọc từng dòng: dòng đầu cho biết có mấy số.' },
          { type: 3, run: 3, say: 'Sau đó đọc tiếp n dòng, mỗi dòng một số.' },
          { type: 6, run: 'end', say: 'Ghi bằng print() với file=g thì khỏi đổi sang chữ và tự xuống dòng.' },
        ],
      },
      {
        kind: 'points',
        title: 'Trước khi nộp bài',
        points: [
          { text: 'Không in gì ra màn hình', say: 'Kết quả phải nằm trong tệp. In ra màn hình thì máy chấm không thấy.' },
          { text: 'Đúng tên tệp', code: "open('TONG.INP')", say: 'Sai một chữ trong tên tệp là mất trọn điểm của bài.' },
          { text: 'Không ghi đường dẫn', code: "open('C:/Bai/TONG.INP')", say: 'Chỉ ghi tên tệp. Máy chấm không có thư mục giống máy của bạn.' },
        ],
      },
      {
        kind: 'quiz',
        question: "Mở tệp bằng chế độ 'w' khi tệp đã có sẵn nội dung thì sao?",
        options: ['Nội dung cũ bị xóa', 'Ghi nối tiếp vào cuối', 'Báo lỗi', 'Đọc nội dung cũ'],
        correct: 0,
        why: "'w' luôn bắt đầu với tệp trống. Muốn ghi nối vào cuối thì dùng 'a'.",
      },
      {
        kind: 'recap',
        say: 'Phần tính toán ở giữa vẫn như cũ, chỉ có chỗ vào và chỗ ra là khác.',
        points: ["open('X.INP') để đọc, open('X.OUT', 'w') để ghi.", 'Dùng with để khỏi quên đóng tệp.', 'print(..., file=g) ghi vào tệp cho gọn.'],
      },
    ],
  },
];
