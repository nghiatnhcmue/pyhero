// Chủ đề của từng bài chấm được trong mục Đội tuyển, để luyện từng bài thay vì cả bộ đề.
import type { ExerciseLevel } from '../../types/curriculum.ts';
import itemTopics from './topics.json';

export interface ContestTopic {
  id: string;
  title: string;
  about: string;
  /** Unit nên học trước */
  units: number[];
}

/** Xếp theo thứ tự học trong lộ trình */
export const CONTEST_TOPICS: readonly ContestTopic[] = [
  { id: 'co-ban', title: 'Tính toán, mô phỏng', about: 'Rẽ nhánh, vòng lặp, làm đúng từng việc đề mô tả', units: [3, 4, 5] },
  { id: 'xau', title: 'Xâu ký tự', about: 'Tách từ, đếm ký tự, tìm và so khớp xâu', units: [7] },
  { id: 'tu-dien', title: 'Từ điển, tập hợp', about: 'Đếm số lần xuất hiện, tra cứu nhanh', units: [11] },
  { id: 'bang', title: 'Bảng hai chiều', about: 'Duyệt hàng, cột, các ô kề nhau', units: [12] },
  { id: 'sap-xep', title: 'Sắp xếp, tham lam', about: 'Sắp thứ tự rồi lần lượt chọn cái tốt nhất', units: [13, 17] },
  { id: 'tim-kiem', title: 'Tìm nhị phân, hai con trỏ', about: 'Bỏ một nửa sau mỗi lần thử, dời dần hai đầu đoạn', units: [13, 14] },
  { id: 'so-hoc', title: 'Số học', about: 'Số nguyên tố, ước, bội, số dư, chữ số, phép toán bit', units: [14] },
  { id: 'cong-don', title: 'Tổng cộng dồn', about: 'Tính nhanh tổng một đoạn, cộng thêm cho cả đoạn', units: [14] },
  { id: 'duyet', title: 'Duyệt, quay lui', about: 'Thử mọi khả năng, bỏ sớm hướng không được', units: [15] },
  { id: 'do-thi', title: 'Đồ thị', about: 'Loang, đường đi ngắn nhất, cây khung, chu trình', units: [16, 20] },
  { id: 'cay', title: 'Cây', about: 'Cha và con, tổ tiên chung, đường đi trên cây', units: [16] },
  { id: 'ctdl', title: 'Cấu trúc dữ liệu', about: 'Ngăn xếp, hàng đợi ưu tiên, cây phân đoạn', units: [16, 22] },
  { id: 'qhd', title: 'Quy hoạch động', about: 'Cái túi, dãy con, đường đi trên lưới', units: [17, 21] },
  { id: 'dem', title: 'Đếm, tổ hợp, xác suất', about: 'Đếm mà không cần liệt kê hết', units: [18] },
  { id: 'hinh', title: 'Hình học', about: 'Khoảng cách, diện tích, vị trí của điểm và đường', units: [19] },
  { id: 'suy-luan', title: 'Trò chơi, suy luận', about: 'Tìm quy luật, thế thắng thế thua, lập luận ngắn', units: [] },
];

/**
 * Mã bài → độ khó rồi tới các chủ đề, chủ đề chính đứng đầu.
 * Đề và test của mọi bài nặng hơn 12 MB, nên danh sách chỉ dựa vào tệp nhẹ này.
 */
export const ITEM_TOPICS = itemTopics as unknown as Readonly<Record<string, [level: ExerciseLevel, ...topics: string[]]>>;
