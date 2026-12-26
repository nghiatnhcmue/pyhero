export type PracticeId = 'daily' | 'custom' | 'cards' | 'exam' | 'trace' | 'output' | 'lab' | 'project' | 'start';

export interface PracticeInfo {
  id: PracticeId;
  title: string;
  tagline: string;
  rules: string[];
  /** Màu nền của biểu tượng */
  tile: string;
}

export const PRACTICES: PracticeInfo[] = [
  {
    id: 'daily',
    title: 'Thử thách mỗi ngày',
    tagline: '7 câu đủ kiểu, làm xong được thưởng XP',
    rules: ['Mỗi ngày một bộ 7 câu mới, lấy từ các Unit bạn đã học.', 'Câu nào sai thì làm lại ở cuối cho tới khi đúng.'],
    tile: 'from-amber-400 to-orange-600',
  },
  {
    id: 'custom',
    title: 'Luyện tự chọn',
    tagline: 'Tự chọn Unit, kiểu câu, độ khó và số câu',
    rules: [],
    tile: 'from-sky-400 to-blue-600',
  },
  {
    id: 'cards',
    title: 'Thẻ ghi nhớ',
    tagline: 'Lật thẻ, gặp lại đúng lúc sắp quên',
    rules: [
      'Đọc mặt trước, tự nhớ câu trả lời rồi mới lật thẻ.',
      'Nhớ rồi thì vài ngày sau mới gặp lại, chưa nhớ thì mai gặp lại ngay.',
    ],
    tile: 'from-violet-500 to-purple-700',
  },
  {
    id: 'exam',
    title: 'Thi thử',
    tagline: 'Đề 15 phút, 45 phút, tổng ôn từng phần',
    rules: [
      'Làm theo thứ tự nào cũng được, sửa đáp án thoải mái trước khi nộp.',
      'Nộp bài xong mới biết đúng sai. Hết giờ thì máy tự nộp.',
    ],
    tile: 'from-rose-500 to-red-600',
  },
  {
    id: 'trace',
    title: 'Theo dõi biến',
    tagline: 'Điền giá trị của biến sau từng dòng code chạy',
    rules: [],
    tile: 'from-teal-400 to-cyan-600',
  },
  {
    id: 'output',
    title: 'Tự gõ kết quả',
    tagline: 'Đọc code rồi gõ đúng những gì in ra màn hình',
    rules: [
      'Không có phương án để chọn, bạn tự gõ kết quả.',
      'Phải đúng từng dấu cách, từng lần xuống dòng.',
      'Mỗi câu được thử 2 lần.',
    ],
    tile: 'from-slate-600 to-slate-900',
  },
  {
    id: 'lab',
    title: 'Phòng thí nghiệm',
    tagline: 'Tự nhập dữ liệu, xem thuật toán chạy từng bước',
    rules: [],
    tile: 'from-fuchsia-500 to-pink-600',
  },
  {
    id: 'project',
    title: 'Dự án nhỏ',
    tagline: 'Tự làm trọn một chương trình qua từng bước',
    rules: [],
    tile: 'from-lime-500 to-green-700',
  },
  {
    id: 'start',
    title: 'Kiểm tra đầu vào',
    tagline: 'Khoảng 10 câu để biết nên học từ Unit nào',
    rules: [
      'Trả lời đúng thì câu sau ở Unit xa hơn, sai thì lùi lại.',
      'Gặp phần chưa học thì bấm "Mình chưa học phần này", không cần đoán.',
      'Câu sai ở đây không ghi vào sổ lỗi sai.',
    ],
    tile: 'from-emerald-400 to-teal-700',
  },
];

export const practiceInfo = (id: PracticeId): PracticeInfo => PRACTICES.find((p) => p.id === id)!;
