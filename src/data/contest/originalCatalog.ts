// Danh sách đề tự luyện của mục Đội tuyển. Bài của từng đề nằm ở originalSets.ts, originalSets2.ts, originalSets3.ts.
// Mỗi đề lấy một hoặc vài bộ đề thật (basedOn) làm khuôn: số bài, thời gian, các mảng kiến thức và độ khó tăng dần.
import type { ContestSet } from './types.ts';

function de(
  n: number,
  durationMin: number,
  basedOn: string[],
  note: string,
  problems: [string, string][],
): ContestSet {
  const id = `tl${String(n).padStart(2, '0')}`;
  return {
    id,
    title: `Đề tự luyện số ${n}`,
    kind: 'tu-luyen',
    origin: 'original',
    durationMin,
    scoring: 'oi',
    basedOn,
    note,
    problems: problems.map(([letter, name], i) => ({ label: `Bài ${i + 1}`, name, itemId: `dt-${id}-${letter}`, points: 100 })),
  };
}

export const ORIGINAL_CONTEST_SETS: ContestSet[] = [
  de(1, 150, ['hp23', 'nd2223'], 'Tham lam, đếm theo số dư, hai con trỏ, BFS trên lưới.', [
    ['a', 'Rút tiền'], ['b', 'Cặp đôi'], ['c', 'Đoạn dài nhất'], ['d', 'Mê cung'],
  ]),
  de(2, 150, ['th22', 'hcm21'], 'Vòng lặp với số lớn, cửa sổ trượt, tham lam theo thời điểm kết thúc, đếm thành phần liên thông.', [
    ['a', 'Nhân chữ số'], ['b', 'Dải hai màu'], ['c', 'Lịch họp'], ['d', 'Quần đảo'],
  ]),
  de(3, 180, ['th21'], 'Đếm theo nhóm, tổng cộng dồn, quy hoạch động đếm cách, cây khung nhỏ nhất.', [
    ['a', 'Chữ số thứ K'], ['b', 'Tổng chẵn'], ['c', 'Cầu thang'], ['d', 'Mạng lưới'],
  ]),
  de(4, 180, ['th20', 'th21'], 'Bao hàm loại trừ, xử lý xâu, tổng cộng dồn hai chiều, dãy con tăng, Dijkstra.', [
    ['a', 'Chia hết'], ['b', 'Nén xâu'], ['c', 'Khu vườn'], ['d', 'Leo núi'], ['e', 'Xe buýt'],
  ]),
  de(5, 150, ['nd2122'], 'Ngày tháng, phân tích thừa số, sắp xếp nhiều khóa, cái túi 0/1.', [
    ['a', 'Ngày hôm sau'], ['b', 'Phân tích thừa số'], ['c', 'Bảng xếp hạng'], ['d', 'Ba lô'],
  ]),
  de(6, 150, ['hcm22', 'hp22'], 'Sắp xếp với hàm so sánh, đếm bằng từ điển, ngăn xếp, đếm đường đi trên lưới.', [
    ['a', 'Ghép số'], ['b', 'Cặp chênh lệch'], ['c', 'Dấu ngoặc'], ['d', 'Đường đi của robot'],
  ]),
  de(7, 180, ['th22', 'nd2223'], 'Căn bậc hai nguyên, mã hóa ký tự, đoạn con tổng lớn nhất, gộp đoạn, đổi tiền.', [
    ['a', 'Số chính phương'], ['b', 'Mật thư'], ['c', 'Lãi lớn nhất'], ['d', 'Phủ sóng'], ['e', 'Đổi tiền'],
  ]),
  de(8, 150, ['hp22', 'hp23'], 'Ước số, tách từ, tìm kiếm nhị phân theo đáp án, sắp xếp tô pô.', [
    ['a', 'Ước số'], ['b', 'Từ dài nhất'], ['c', 'Cắt dây'], ['d', 'Lịch học'],
  ]),
  de(9, 150, ['nd2223', 'hcm23'], 'Thời gian, sắp xếp, quy hoạch động trên xâu, tham lam với hàng đợi ưu tiên.', [
    ['a', 'Đồng hồ'], ['b', 'Hai số gần nhau'], ['c', 'Biến đổi xâu'], ['d', 'Gộp sỏi'],
  ]),
  de(10, 180, ['hcmdt25'], 'Nhân đôi chỉ số, hoán vị kế tiếp, đường kính cây, tổng tập con bằng dịch bit, quy hoạch động trên đoạn thời gian.', [
    ['a', 'Số Fibonacci'], ['b', 'Hoán vị kế tiếp'], ['c', 'Đường kính cây'], ['d', 'Chia nhóm kéo co'], ['e', 'Lịch làm việc'],
  ]),
];
