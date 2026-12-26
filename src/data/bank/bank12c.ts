import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank12c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b12-61', 'Đọc một ô', 'Chỉ số hàng viết trước, chỉ số cột viết sau. Kết quả là gì?', 'a = [[1, 2], [3, 4]]\nprint(a[0][1], a[1][0])', ['2 3', '3 2', '1 4', '2 4'], 'a[0][1] là hàng đầu cột thứ hai, a[1][0] là hàng thứ hai cột đầu.'),
    out('b12-62', 'Lấy cả một hàng', 'a[1] là gì? Kết quả là gì?', 'a = [[5, 6], [7, 8], [9, 0]]\nprint(a[1], len(a))', ['[7, 8] 3', '[5, 6] 3', '[7, 8] 2', '6 3'], 'a[1] là hàng thứ hai. len(a) là số hàng.'),
    quiz('b12-63', 'Kích thước bảng', 'a = [[0, 0, 0, 0], [0, 0, 0, 0]] có bao nhiêu hàng, bao nhiêu cột?', ['2 hàng, 4 cột', '4 hàng, 2 cột', '8 hàng, 1 cột', '2 hàng, 8 cột'], 'Mỗi danh sách con là một hàng, số phần tử của nó là số cột.'),
    fill('b12-64', 'Đổi giá trị một ô', 'Điền chỉ số cột để đổi số 6 thành 0, in ra [[4, 5, 0]]:', 'a = [[4, 5, 6]]\na[0][{{0}}] = 0\nprint(a)', ['2', '0', '1', '3'], 'Số 6 ở cột thứ ba nên chỉ số là 2.'),
    bug('b12-65', 'Đảo hàng và cột', 'Bảng có 2 hàng 3 cột. Chương trình dừng ở dòng 2. Chọn cách sửa để in 6:', 'a = [[1, 2, 3], [4, 5, 6]]\nprint(a[2][1])', 2, ['IndexError: list index out of range', 'Bảng chỉ có hàng 0 và hàng 1.'], ['print(a[1][2])', 'print(a[1][3])', 'print(a[2][2])', 'print(a[0][2])'], '6', 'Số 6 ở hàng 1, cột 2. Hàng viết trước, cột viết sau.'),
  ]),
  ...level<Exercise>(2, [
    out('b12-66', 'Tổng từng hàng', 'Mỗi hàng là một danh sách nên dùng được sum(). Kết quả là gì?', 'a = [[1, 2, 3], [4, 5, 6]]\nfor hang in a:\n    print(sum(hang), end=" ")', ['6 15 ', '5 7 9 ', '21 ', '3 3 '], 'Hàng đầu 1 + 2 + 3 = 6, hàng sau 4 + 5 + 6 = 15.'),
    out('b12-67', 'Đếm ô thỏa điều kiện', 'Đếm số ô có giá trị 0. Kết quả là gì?', 'a = [[0, 1, 0], [2, 0, 3]]\ndem = 0\nfor hang in a:\n    dem += hang.count(0)\nprint(dem)', ['3', '2', '1', '6'], 'Hàng đầu có 2 số 0, hàng sau có 1 số 0.'),
    fill('b12-68', 'Tạo bảng toàn số 0', 'Điền số để được bảng 2 hàng 3 cột, in ra 2 3:', 'a = [[0] * {{0}} for i in range({{1}})]\nprint(len(a), len(a[0]))', ['3', '2', '1', '6'], 'Phần [0] * 3 là một hàng 3 cột, lặp lại 2 lần thành 2 hàng.'),
    quiz('b12-69', 'Hai vòng lặp', 'Duyệt mọi ô của bảng n hàng m cột cần bao nhiêu lượt trong cùng?', ['n × m', 'n + m', 'n²', '2 × m'], 'Mỗi hàng có m ô, có n hàng nên tổng cộng n × m lượt.'),
    bug('b12-70', 'Bảng dùng chung hàng', 'Chỉ muốn đổi ô đầu tiên nhưng hai hàng cùng đổi. Sửa dòng 1:', 'a = [[1] * 2] * 2\na[0][0] = 5\nprint(a)', 1, ['Không có thông báo lỗi, nhưng in ra [[5, 1], [5, 1]] thay vì [[5, 1], [1, 1]]', 'Phép * 2 bên ngoài lặp lại cùng một hàng, không tạo hàng mới.'], ['a = [[1] * 2 for i in range(2)]', 'a = [[1, 1]] * 2', 'a = [1] * 4', 'a = [[1] * 4]'], '[[5, 1], [1, 1]]', 'Mỗi lượt của vòng for tạo một hàng mới nên các hàng độc lập.'),
  ]),
  ...level<Exercise>(3, [
    out('b12-71', 'Tổng theo cột', 'j chạy theo cột, i chạy theo hàng. Kết quả là gì?', 'a = [[1, 2], [3, 4], [5, 6]]\nfor j in range(2):\n    s = 0\n    for i in range(3):\n        s += a[i][j]\n    print(s, end=" ")', ['9 12 ', '3 7 11 ', '21 ', '6 15 '], 'Cột đầu 1 + 3 + 5 = 9, cột sau 2 + 4 + 6 = 12.'),
    out('b12-72', 'Hai đường chéo', 'Cộng đường chéo chính và đường chéo phụ. Kết quả là gì?', 'a = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nn = 3\nchinh = sum(a[i][i] for i in range(n))\nphu = sum(a[i][n - 1 - i] for i in range(n))\nprint(chinh, phu)', ['15 15', '12 18', '15 12', '45 45'], 'Chính: 1 + 5 + 9. Phụ: 3 + 5 + 7. Cả hai đều là 15.'),
    order('b12-73', 'Vị trí số lớn nhất', 'Bảng a đã có. Sắp xếp để in hàng và cột của số lớn nhất:', 'h, c = 0, 0\nfor i in range(len(a)):\n    for j in range(len(a[0])):\n        if a[i][j] > a[h][c]: h, c = i, j\nprint(h, c)', '1 0', 'Giữ vị trí tốt nhất đang có, gặp ô lớn hơn thì đổi. In sau khi xét hết bảng.', { verify: { before: 'a = [[4, 7, 1], [9, 2, 8]]' } }),
    bug('b12-74', 'Sai giới hạn cột', 'Bảng 2 hàng 3 cột. Tổng phải là 21 nhưng chương trình in 12. Sửa dòng 4:', 'a = [[1, 2, 3], [4, 5, 6]]\ns = 0\nfor i in range(len(a)):\n    for j in range(len(a)):\n        s += a[i][j]\nprint(s)', 4, ['Không có thông báo lỗi, nhưng in ra 12 thay vì 21', 'len(a) là số hàng nên cột cuối bị bỏ sót.'], ['    for j in range(len(a[i])):', '    for j in range(len(a) + 2):', '    for j in range(1, len(a[i])):', '    for j in a[i]:'], '21', 'Số cột là len(a[i]), không phải len(a).'),
    quiz('b12-75', 'Ô kề hợp lệ', 'Bảng n hàng m cột. Điều kiện nào cho biết ô (x, y) nằm trong bảng?', ['0 <= x < n and 0 <= y < m', '0 < x <= n and 0 < y <= m', 'x < n or y < m', '0 <= x < m and 0 <= y < n'], 'Chỉ số hàng đi từ 0 đến n - 1, chỉ số cột từ 0 đến m - 1.'),
  ]),
  ...level<Exercise>(4, [
    out('b12-76', 'Đổi hàng thành cột', 'zip(*a) ghép các phần tử cùng cột. Kết quả là gì?', 'a = [[1, 2, 3], [4, 5, 6]]\nb = [list(c) for c in zip(*a)]\nprint(b)', ['[[1, 4], [2, 5], [3, 6]]', '[[1, 2, 3], [4, 5, 6]]', '[[4, 5, 6], [1, 2, 3]]', '[[3, 6], [2, 5], [1, 4]]'], 'Cột 1 thành hàng 1: 1 và 4. Bảng 2 × 3 thành bảng 3 × 2.'),
    out('b12-77', 'Đếm ô kề', 'Đếm số ô kề cạnh có dấu *. Kết quả là gì?', 'b = ["*.*", ".o*", "*.."]\nh, c, dem = 1, 1, 0\nfor dh, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n    if b[h + dh][c + dc] == "*":\n        dem += 1\nprint(dem)', ['1', '4', '2', '3'], 'Bốn ô kề cạnh là trên (.), dưới (.), trái (.), phải (*). Chỉ có một dấu sao.'),
    bug('b12-78', 'Chỉ số âm trong lưới', 'Ô (0, 0) không có ô phía trên nên cần in 0, nhưng chương trình in 9. Sửa dòng 3:', 'a = [[1, 2], [9, 4]]\nh, c = 0, 0\ntren = a[h - 1][c]\nprint(tren)', 3, ['Không có thông báo lỗi, nhưng in ra 9 thay vì 0', 'a[-1] là hàng cuối cùng nên Python không báo lỗi.'], ['tren = a[h - 1][c] if h > 0 else 0', 'tren = a[h - 1][c] if h >= 0 else 0', 'tren = a[h][c - 1]', 'tren = a[h - 1][c - 1]'], '0', 'Phải kiểm tra h > 0 trước khi lấy hàng h - 1.'),
  ]),
  ...level<Exercise>(5, [
    out('b12-79', 'Xoay bảng 90 độ', 'Đảo thứ tự hàng rồi đổi hàng thành cột. Kết quả là gì?', 'a = [[1, 2], [3, 4]]\nb = [list(c) for c in zip(*a[::-1])]\nprint(b)', ['[[3, 1], [4, 2]]', '[[2, 4], [1, 3]]', '[[4, 3], [2, 1]]', '[[1, 3], [2, 4]]'], 'a[::-1] là [[3, 4], [1, 2]]. Lấy theo cột được [3, 1] và [4, 2], tức xoay theo chiều kim đồng hồ.'),
    quiz('b12-80', 'Tổng hình chữ nhật', 'Bảng 1000 × 1000 và 100.000 câu hỏi về tổng một hình chữ nhật con. Cách nào phù hợp?', ['Tính trước bảng tổng từ góc trên trái, mỗi câu hỏi chỉ vài phép cộng trừ', 'Cộng từng ô của hình chữ nhật cho mỗi câu hỏi', 'Sắp xếp từng hàng rồi tìm nhị phân', 'Đổi bảng thành một danh sách dài rồi gọi sum()'], 'Có bảng tổng dồn hai chiều thì tổng một hình chữ nhật tính từ bốn ô góc.'),
  ]),
];
