/** Một lệnh hoặc một mẫu code trong từ điển */
export interface CommandEntry {
  id: string;
  group: CommandGroupId;
  /** Tên hiện trong danh sách */
  name: string;
  /** Cách viết chung, chỉ có khi tên chưa đủ rõ */
  form?: string;
  meaning: string;
  code: string;
  /** Đúng những gì Python in ra, scripts/referenceChecks.ts chạy thật để đối chiếu */
  output: string;
  stdin?: string;
  /** Chỗ hay nhầm */
  note?: string;
  /** Unit dạy lệnh này, không có nếu chưa Unit nào dạy */
  unit?: number;
  /** Từ khác mà học sinh có thể gõ khi tìm */
  also?: string;
}

export const COMMAND_GROUPS = [
  { id: 'io', title: 'Nhập và in' },
  { id: 'num', title: 'Số và phép tính' },
  { id: 'if', title: 'So sánh và rẽ nhánh' },
  { id: 'loop', title: 'Vòng lặp' },
  { id: 'list', title: 'Danh sách' },
  { id: 'str', title: 'Xâu ký tự' },
  { id: 'dict', title: 'Từ điển và tập hợp' },
  { id: 'def', title: 'Hàm và bắt lỗi' },
  { id: 'lib', title: 'Thư viện' },
  { id: 'file', title: 'Đọc ghi tệp' },
  { id: 'pattern', title: 'Mẫu code hay dùng' },
] as const;

export type CommandGroupId = (typeof COMMAND_GROUPS)[number]['id'];

export const WORD_GROUPS = [
  { id: 'command', title: 'Lệnh và từ khóa' },
  { id: 'data', title: 'Dữ liệu và cách xử lý' },
  { id: 'error', title: 'Trong thông báo lỗi' },
  { id: 'judge', title: 'Trong đề bài và trang chấm' },
] as const;

export type WordGroupId = (typeof WORD_GROUPS)[number]['id'];

/** Một từ tiếng Anh hay gặp khi lập trình */
export interface WordEntry {
  id: string;
  group: WordGroupId;
  word: string;
  /** Chữ viết tắt dùng trong code, ví dụ len là viết tắt của length */
  short?: string;
  /** Phiên âm giọng Mỹ, không kèm dấu gạch chéo */
  ipa: string;
  meaning: string;
  /** Chỗ gặp từ này: một đoạn code, một dòng báo lỗi, hoặc một câu trong đề bài */
  seen: string;
  /** Code làm Python báo đúng dòng lỗi ở seen */
  code?: string;
  /** Dịch nghĩa cả dòng ở seen */
  say?: string;
  note?: string;
  /** Unit dạy lệnh này */
  unit?: number;
}

/** Một lỗi hay gặp: code sai, vì sao sai, code đã sửa */
export interface ErrorEntry {
  id: string;
  /**
   * Tên lỗi Python báo.
   * wrong: chạy được nhưng kết quả sai. hang: chạy mãi không dừng.
   */
  type: string | 'wrong' | 'hang';
  title: string;
  /** Phần đầu của dòng báo lỗi, bản Python nào cũng có */
  message?: string;
  why: string;
  bad: string;
  /** Kết quả sai mà code sai in ra, chỉ có khi type là wrong */
  badOutput?: string;
  fixed: string;
  output: string;
  stdin?: string;
  unit: number;
  also?: string;
}
