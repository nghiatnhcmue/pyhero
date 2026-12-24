// Danh sách đề PyHero soạn của mục Đội tuyển.
import type { ContestSet } from './types.ts';

/** Điểm từng bài theo cấu trúc đề thi cấp Thành phố, cộng lại là 20 */
const CITY_POINTS = [4.5, 4.5, 4, 4, 3];

/**
 * Đề ôn thi cấp Thành phố, soạn trong scripts/contest/sets/tp*.py. Đề nào cũng theo thứ tự: số học và xử lý chuỗi,
 * thuật toán cơ bản, quy hoạch động, đồ thị và hình học, cấu trúc dữ liệu nâng cao.
 */
function deThanhPho(n: number, topics: string, names: string[]): ContestSet {
  const id = `tp${String(n).padStart(2, '0')}`;
  const io = n % 2 ? 'Đọc dữ liệu từ bàn phím, in kết quả ra màn hình.' : 'Đọc tệp BAI1.INP, ghi tệp BAI1.OUT, các bài sau tương tự.';
  return {
    id,
    title: `Đề ôn thi cấp Thành phố số ${n}`,
    kind: 'tu-luyen',
    origin: 'original',
    durationMin: 120,
    scoring: 'oi',
    note: `${topics} ${io}`,
    problems: names.map((name, i) => ({ label: `Bài ${i + 1}`, name, itemId: `dt-${id}-${'abcde'[i]}`, points: CITY_POINTS[i] })),
  };
}

export const CITY_PRACTICE_SETS: ContestSet[] = [
  deThanhPho(1, 'Sàng nguyên tố, cửa sổ trượt, đường đi trên bảng, thành phần liên thông, cây Fenwick.', [
    'Số nguyên tố may mắn', 'Đọc sách', 'Robot thu hoạch', 'Khu dân cư', 'Cảnh báo chi tiêu',
  ]),
  deThanhPho(2, 'Bội chung nhỏ nhất, tìm kiếm nhị phân, đếm cách lát, diện tích đa giác, dãy con tăng.', [
    'Đèn nhấp nháy', 'Cưa gỗ', 'Lát lối đi', 'Đo đất', 'Xếp hộp',
  ]),
  deThanhPho(3, 'Xử lý chuỗi, tham lam, quy hoạch động trên hai chuỗi, loang trên lưới, bảng thưa.', [
    'Số ẩn trong tin nhắn', 'Qua sông', 'Hai mật mã', 'Trạm cứu hỏa', 'Mực nước sông',
  ]),
  deThanhPho(4, 'Đếm ước, hai con trỏ, quy hoạch động tối ưu, đường đi ngắn nhất, ngăn xếp đơn điệu.', [
    'Số có nhiều ước nhất', 'Hái trái cây', 'Cắt thanh nhôm', 'Đón bạn', 'Bảng quảng cáo',
  ]),
  deThanhPho(5, 'Phân số, tìm kiếm nhị phân, đếm cách trả tiền, điểm thẳng hàng, hợp nhất tập hợp.', [
    'Cộng phân số', 'Xếp sách vào thùng', 'Trả tiền', 'Ba điểm thẳng hàng', 'Cầu hỏng',
  ]),
  deThanhPho(6, 'Xử lý họ tên, tham lam, quy hoạch động trên dãy, đồ thị hai phía, hai hàng đợi ưu tiên.', [
    'Tên đăng nhập', 'Đổ xăng', 'Vượt suối', 'Chia hai đội', 'Điểm trung vị',
  ]),
  deThanhPho(7, 'Phân tích thừa số, hai con trỏ, đếm cách sơn, đường đi rẻ nhất, đếm nghịch thế.', [
    'Chữ số 0 tận cùng', 'Ba món quà', 'Sơn hàng rào', 'Phiếu đi xe miễn phí', 'Xếp lại hàng',
  ]),
  deThanhPho(8, 'Ước chung lớn nhất, tham lam, hình vuông lớn nhất, cây khung nhỏ nhất, so khớp chuỗi.', [
    'Nguyên tố cùng nhau', 'Phòng khám', 'Nhà kính', 'Đưa điện về làng', 'Đoạn gen mẫu',
  ]),
  deThanhPho(9, 'Sàng nguyên tố, tìm kiếm nhị phân, chuỗi đối xứng, bao lồi, cây phân đoạn.', [
    'Tổng hai số nguyên tố', 'Gắn loa', 'Chuỗi đối xứng', 'Rào vườn', 'Kệ hàng',
  ]),
  deThanhPho(10, 'Số nhiều chữ số, tham lam trên đoạn, đếm mã số, sắp xếp tô pô, quy hoạch động trên tập hợp.', [
    'Số khổng lồ', 'Ảnh kỷ niệm', 'Mã khóa', 'Dự án', 'Người giao hàng',
  ]),
];

/**
 * Đề tự luyện: bài nằm ở originalSets.ts, originalSets2.ts, originalSets3.ts.
 * Mỗi đề lấy một hoặc vài bộ đề thật (basedOn) làm khuôn: số bài, thời gian, các mảng kiến thức và độ khó tăng dần.
 */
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

export const SELF_PRACTICE_SETS: ContestSet[] = [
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

export const ORIGINAL_CONTEST_SETS: ContestSet[] = [...CITY_PRACTICE_SETS, ...SELF_PRACTICE_SETS];
