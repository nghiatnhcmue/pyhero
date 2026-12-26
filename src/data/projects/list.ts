export interface ProjectInfo {
  id: string;
  unit: number;
  title: string;
  /** Số bước */
  steps: number;
}

/** Danh sách gọn để hiện tên và tính tiến độ mà không phải tải nội dung. scripts/projectChecks.ts so lại với dữ liệu thật. */
export const PROJECT_LIST: readonly ProjectInfo[] = [
  { id: 'trip', unit: 2, title: 'Chuyến đi chơi', steps: 4 },
  { id: 'milk-tea', unit: 3, title: 'Quán trà sữa', steps: 5 },
  { id: 'pine-tree', unit: 4, title: 'Hàng cây thông', steps: 5 },
  { id: 'guess', unit: 5, title: 'Trò chơi đoán số', steps: 5 },
  { id: 'gradebook', unit: 6, title: 'Sổ điểm của lớp', steps: 5 },
  { id: 'cipher', unit: 7, title: 'Mật mã dịch chữ', steps: 5 },
  { id: 'password', unit: 8, title: 'Chấm độ mạnh mật khẩu', steps: 5 },
  { id: 'contacts', unit: 11, title: 'Danh bạ điện thoại', steps: 5 },
  { id: 'tic-tac-toe', unit: 12, title: 'Cờ ca rô 3 × 3', steps: 5 },
  { id: 'ranking', unit: 13, title: 'Bảng xếp hạng', steps: 4 },
  { id: 'maze', unit: 16, title: 'Tìm đường trong mê cung', steps: 4 },
];
