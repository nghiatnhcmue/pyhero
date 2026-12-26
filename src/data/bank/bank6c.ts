import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank6c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b6-61', 'Độ dài và phần tử đầu', 'len() đếm số phần tử, chỉ số 0 là phần tử đầu. Kết quả là gì?', 'a = [3, 6, 9]\nprint(len(a), a[0])', ['3 3', '3 6', '2 3', '9 3'], 'Danh sách có 3 phần tử và phần tử đầu là 3.'),
    out('b6-62', 'Thêm vào cuối', 'append() thêm vào đâu? Kết quả là gì?', 'a = []\na.append(5)\na.append(2)\nprint(a)', ['[5, 2]', '[2, 5]', '[7]', '[]'], 'append() luôn thêm vào cuối danh sách.'),
    quiz('b6-63', 'Phần tử cuối', 'Biểu thức nào lấy phần tử cuối của danh sách a không rỗng?', ['a[-1]', 'a[len(a)]', 'a[0]', 'a.last()'], 'Chỉ số âm đếm từ cuối lên. a[len(a)] vượt quá một vị trí nên báo lỗi.'),
    fill('b6-64', 'Hàm có sẵn cho danh sách', 'Điền tên hàm để in ra số lớn nhất (8):', 'a = [4, 8, 2]\nprint({{0}}(a))', ['max', 'min', 'len', 'sum'], 'max() trả về phần tử lớn nhất, sum() tính tổng, len() đếm số phần tử.'),
    bug('b6-65', 'Thiếu dấu phẩy', 'Danh sách phải có 2 tên nhưng chương trình in 1. Sửa dòng 1:', 'ds = ["An" "Bình"]\nprint(len(ds))', 1, ['Không có thông báo lỗi, nhưng in ra 1 thay vì 2', 'Hai chuỗi viết cạnh nhau không có dấu phẩy bị nối thành "AnBình".'], ['ds = ["An", "Bình"]', 'ds = ["An Bình"]', 'ds = ["An"; "Bình"]', 'ds = ["An" + "Bình"]'], '2', 'Các phần tử của danh sách phải ngăn cách bằng dấu phẩy.'),
  ]),
  ...level<Exercise>(2, [
    out('b6-66', 'Chèn vào giữa', 'insert(1, 7) đặt số 7 vào vị trí 1. Kết quả là gì?', 'a = [5, 2, 8]\na.insert(1, 7)\nprint(a)', ['[5, 7, 2, 8]', '[7, 5, 2, 8]', '[5, 7, 8]', '[5, 2, 7, 8]'], 'Các phần tử từ vị trí 1 trở đi dời sang phải để nhường chỗ.'),
    out('b6-67', 'Nối và lặp danh sách', 'Phép + nối, phép * lặp lại. Kết quả là gì?', 'a = [1, 2] + [3]\nb = [0] * 2\nprint(a + b)', ['[1, 2, 3, 0, 0]', '[1, 2, 3, 0]', '[1, 2, 3, 2]', '[3, 3, 0, 0]'], 'a là [1, 2, 3], b là [0, 0], nối lại được 5 phần tử.'),
    quiz('b6-68', 'Đếm số lần xuất hiện', 'Với a = [7, 3, 7, 1], a.count(7) cho kết quả nào?', ['2', '0', '7', '1'], 'count() đếm số lần giá trị xuất hiện. a.index(7) mới cho vị trí 0.'),
    fill('b6-69', 'Cắt lát từ cuối', 'Điền chỉ số để in ra hai phần tử cuối [4, 5]:', 'a = [1, 2, 3, 4, 5]\nprint(a[{{0}}:])', ['-2', '2', '-1', '1'], 'a[-2:] bắt đầu từ phần tử thứ hai đếm từ cuối và lấy tới hết.'),
    bug('b6-70', 'Lấy giá trị làm chỉ số', 'Chương trình dừng ở dòng 4. Chọn cách sửa để in tổng 12:', 'a = [2, 4, 6]\ntong = 0\nfor x in a:\n    tong += a[x]\nprint(tong)', 4, ['IndexError: list index out of range', 'x đã là giá trị của phần tử, không phải vị trí. a[4] không tồn tại.'], ['    tong += x', '    tong += len(a)', '    tong = x', '    tong += a[0]'], '12', 'for x in a cho thẳng từng phần tử nên chỉ việc cộng x.'),
  ]),
  ...level<Exercise>(3, [
    out('b6-71', 'Vị trí của số lớn nhất', 'index() trả về vị trí, đếm từ 0. Kết quả là gì?', 'a = [5, 8, 1, 9]\nprint(a.index(max(a)), a.index(min(a)))', ['3 2', '9 1', '4 3', '3 1'], 'Số lớn nhất 9 ở vị trí 3, số nhỏ nhất 1 ở vị trí 2.'),
    out('b6-72', 'Phép + tạo danh sách mới', 'Thêm vào a sau đó thì b có đổi không? Kết quả là gì?', 'a = [1, 2, 3]\nb = a + [4]\na.append(5)\nprint(len(a), len(b), b[-1])', ['4 4 4', '4 5 5', '3 4 4', '4 4 5'], 'a + [4] tạo danh sách mới nên b không bị ảnh hưởng khi a thêm số 5.'),
    out('b6-73', 'Sắp xếp giảm rồi bỏ phần tử cuối', 'pop() bỏ phần tử nào? Kết quả là gì?', 'a = [3, 1, 2]\na.sort(reverse=True)\na.pop()\nprint(a)', ['[3, 2]', '[2, 1]', '[3, 1]', '[3, 2, 1]'], 'Sau khi sắp giảm được [3, 2, 1]. pop() bỏ phần tử cuối là 1.'),
    order('b6-74', 'Tìm mọi vị trí', 'Danh sách a và số x đã có. Sắp xếp để in danh sách các vị trí mà a có giá trị x:', 'vt = []\nfor i in range(len(a)):\n    if a[i] == x:\n        vt.append(i)\nprint(vt)', '[0, 2]', 'Cần vị trí nên lặp theo chỉ số i, gặp đúng giá trị thì cất i lại.', { verify: { before: 'a = [4, 7, 4]\nx = 4' } }),
    bug('b6-75', 'Khởi tạo số nhỏ nhất', 'Số nhỏ nhất là 3 nhưng chương trình in 0. Sửa dòng 2:', 'a = [7, 3, 9]\nnho = 0\nfor x in a:\n    if x < nho:\n        nho = x\nprint(nho)', 2, ['Không có thông báo lỗi, nhưng in ra 0 thay vì 3', 'Không số nào trong danh sách nhỏ hơn 0 nên nho không bao giờ đổi.'], ['nho = a[0]', 'nho = 1', 'nho = -1', 'nho = []'], '3', 'Bắt đầu từ một phần tử có thật thì luôn đúng, kể cả khi mọi số đều dương.'),
  ]),
  ...level<Exercise>(4, [
    out('b6-76', 'Danh sách mới từ danh sách cũ', 'b là danh sách riêng hay dùng chung với a? Kết quả là gì?', 'a = [1, 2, 3, 4]\nb = [x for x in a if x % 2 == 1]\nb[0] = 10\nprint(a, b)', ['[1, 2, 3, 4] [10, 3]', '[10, 2, 3, 4] [10, 3]', '[1, 2, 3, 4] [1, 10]', '[1, 2, 3, 4] [10, 2, 3, 4]'], 'Cách viết [x for x in a ...] tạo danh sách mới, sửa b không đụng tới a.'),
    out('b6-77', 'Xoay danh sách', 'Ghép phần sau với phần đầu. Kết quả là gì?', 'a = [1, 2, 3, 4, 5]\nk = 2\nprint(a[k:] + a[:k])', ['[3, 4, 5, 1, 2]', '[4, 5, 1, 2, 3]', '[2, 3, 4, 5, 1]', '[3, 4, 5, 2, 1]'], 'a[2:] là [3, 4, 5], a[:2] là [1, 2]. Ghép lại là xoay trái 2 vị trí.'),
    bug('b6-78', 'Chỉ số âm ngoài ý muốn', 'Đếm số lần phần tử sau lớn hơn phần tử ngay trước nó, đáp số là 1 nhưng chương trình in 2. Sửa dòng 3:', 'a = [9, 5, 3, 7]\ndem = 0\nfor i in range(len(a)):\n    if a[i] > a[i - 1]:\n        dem += 1\nprint(dem)', 3, ['Không có thông báo lỗi, nhưng in ra 2 thay vì 1', 'Khi i = 0 thì a[i - 1] là a[-1], tức phần tử cuối.'], ['for i in range(1, len(a)):', 'for i in range(len(a) + 1):', 'for i in range(0, len(a)):', 'for i in a:'], '1', 'Phần tử đầu không có phần tử trước nó nên phải bắt đầu từ chỉ số 1.'),
  ]),
  ...level<Exercise>(5, [
    out('b6-79', 'Số lớn thứ nhì', 'Theo dõi lon và nhi qua từng lượt. Kết quả là gì?', 'a = [2, 7, 1, 8]\nlon = nhi = 0\nfor x in a:\n    if x > lon:\n        nhi = lon\n        lon = x\n    elif x > nhi:\n        nhi = x\nprint(lon, nhi)', ['8 7', '8 2', '7 2', '8 8'], 'Khi gặp 8, số lớn nhất cũ là 7 được chuyển xuống nhi.'),
    quiz('b6-80', 'Tính tổng nhiều đoạn', 'Danh sách a có 100.000 số. Cần tính tổng của 100.000 đoạn con khác nhau. Cách nào nhanh?', ['Tính sẵn các tổng từ đầu danh sách rồi lấy hiệu hai tổng', 'Gọi sum() cho từng đoạn con', 'Sắp xếp danh sách trước rồi cộng', 'Dùng a.count() cho từng đoạn con'], 'Có sẵn tổng tính từ đầu thì mỗi đoạn chỉ cần một phép trừ.'),
  ]),
];
