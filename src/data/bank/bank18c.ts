import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank18c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b18-61', 'Quy tắc nhân', 'Mỗi món chính ghép với mỗi loại nước. Kết quả là gì?', 'mon, nuoc = 4, 3\nprint(mon * nuoc, mon + nuoc)', ['12 7', '7 12', '43 7', '12 12'], 'Chọn cả món và nước thì nhân: 12 cách. Chỉ chọn một thứ thì cộng: 7 cách.'),
    out('b18-62', 'Liệt kê các cặp', 'combinations không lặp lại cặp đã có. Kết quả là gì?', 'from itertools import combinations\nprint(list(combinations([1, 2, 3], 2)))', ['[(1, 2), (1, 3), (2, 3)]', '[(1, 2), (2, 1), (1, 3)]', '[(1, 1), (2, 2), (3, 3)]', '[(1, 2), (2, 3)]'], 'Chọn 2 trong 3 số, không kể thứ tự, có 3 cặp.'),
    quiz('b18-63', 'Có kể thứ tự không', 'Chọn 1 lớp trưởng và 1 lớp phó từ 30 bạn. Có bao nhiêu cách?', ['30 × 29', '30 × 29 / 2', '30 + 29', '30 × 30'], 'Hai chức vụ khác nhau nên phải kể thứ tự, và một bạn không giữ cả hai.'),
    fill('b18-64', 'Giai thừa', 'Điền tên hàm để in ra số cách xếp 5 bạn thành hàng ngang (120):', 'import math\nprint(math.{{0}}(5))', ['factorial', 'comb', 'gcd', 'isqrt'], '5! = 5 × 4 × 3 × 2 × 1 = 120.'),
    bug('b18-65', 'Nhầm cộng với nhân', 'Mật mã gồm 1 chữ cái (26) rồi 1 chữ số (10), phải có 260 cách nhưng chương trình in 36. Sửa dòng 2:', 'chu, so = 26, 10\nkq = chu + so\nprint(kq)', 2, ['Không có thông báo lỗi, nhưng in ra 36 thay vì 260', 'Phải chọn cả chữ lẫn số nên không cộng.'], ['kq = chu * so', 'kq = chu ** so', 'kq = chu * so // 2', 'kq = chu - so'], '260', 'Làm liên tiếp hai việc thì nhân số cách của từng việc.'),
  ]),
  ...level<Exercise>(2, [
    out('b18-66', 'Số tập con', 'Mỗi phần tử có thể lấy hoặc không. Kết quả là gì?', 'from itertools import combinations\na = "abcd"\ndem = 0\nfor k in range(5):\n    dem += len(list(combinations(a, k)))\nprint(dem)', ['16', '15', '10', '24'], '1 + 4 + 6 + 4 + 1 = 16, đúng bằng 2 mũ 4.'),
    out('b18-67', 'Biển số không lặp chữ số', 'Đếm số có hai chữ số khác nhau. Kết quả là gì?', 'dem = 0\nfor n in range(10, 100):\n    if n // 10 != n % 10:\n        dem += 1\nprint(dem)', ['81', '90', '80', '72'], 'Có 90 số hai chữ số, bỏ 9 số 11, 22, ..., 99.'),
    fill('b18-68', 'Chọn không kể thứ tự', 'Cần liệt kê các nhóm 2 bạn, không kể thứ tự. Điền tên hàm để in ra 6:', 'import itertools\nban = ["An", "Bi", "Chi", "Dũng"]\nprint(len(list(itertools.{{0}}(ban, 2))))', ['combinations', 'permutations', 'repeat', 'chain'], 'combinations không kể thứ tự: 6 nhóm. permutations kể thứ tự: 12.'),
    quiz('b18-69', 'Đếm phần bù', 'Có bao nhiêu số từ 1 đến 100 KHÔNG chia hết cho 5?', ['80', '20', '95', '75'], 'Có 100 // 5 = 20 số chia hết cho 5, còn lại 100 - 20 = 80.'),
    bug('b18-70', 'Đếm trùng cặp', 'Có 5 bạn, hai bạn bất kỳ bắt tay nhau một lần: phải là 10 lần nhưng chương trình in 20. Sửa dòng 4:', 'ban, dem = 5, 0\nfor a in range(ban):\n    for b in range(ban):\n        if a != b: dem += 1\nprint(dem)', 4, ['Không có thông báo lỗi, nhưng in ra 20 thay vì 10', 'Cặp (0, 1) và (1, 0) là cùng một cái bắt tay.'], ['        if a < b: dem += 1', '        if a <= b: dem += 1', '        if a == b: dem += 1', '        if a or b: dem += 1'], '10', 'Chỉ đếm khi a nhỏ hơn b thì mỗi cặp xuất hiện đúng một lần.'),
  ]),
  ...level<Exercise>(3, [
    out('b18-71', 'Nguyên lý bù trừ', 'Đếm số chia hết cho 2 hoặc 3. Kết quả là gì?', 'n = 30\nprint(n // 2 + n // 3 - n // 6)', ['20', '25', '15', '5'], '15 + 10 - 5 = 20. Bội của 6 bị đếm hai lần nên trừ đi một lần.'),
    out('b18-72', 'Hàng của tam giác Pascal', 'Mỗi số bằng tổng hai số phía trên. Kết quả là gì?', 'h = [1, 3, 3, 1]\nmoi = [1] + [h[i] + h[i + 1] for i in range(3)] + [1]\nprint(moi)', ['[1, 4, 6, 4, 1]', '[1, 3, 6, 3, 1]', '[1, 5, 10, 5, 1]', '[2, 6, 6, 2]'], 'Các số giữa là 1 + 3, 3 + 3, 3 + 1.'),
    order('b18-73', 'Đếm cách leo cầu thang', 'Mỗi lần bước 1 hoặc 2 bậc. Biến n đã có. Sắp xếp để in số cách lên bậc n:', 'f = [1, 1]\nfor i in range(2, n + 1):\n    f.append(f[i - 1] + f[i - 2])\nprint(f[n])', '8', 'Tới bậc i từ bậc i - 1 hoặc i - 2 nên cộng hai số cách.', { verify: { before: 'n = 5' } }),
    bug('b18-74', 'Chia trong phép tính số dư', 'C(5, 2) = 20 / 2 = 10. Tính theo số dư 11 phải ra 10 nhưng chương trình in 4. Sửa dòng 3:', 'M = 11\ntu, mau = 20 % M, 2\nkq = tu // mau % M\nprint(kq)', 3, ['Không có thông báo lỗi, nhưng in ra 4 thay vì 10', 'tu chỉ còn là số dư 9 nên không chia hết cho 2 nữa.'], ['kq = tu * pow(mau, M - 2, M) % M', 'kq = tu * mau % M', 'kq = pow(tu, mau, M)', 'kq = tu % mau'], '10', 'Muốn chia cho mau thì nhân với nghịch đảo của mau theo số nguyên tố M.'),
    quiz('b18-75', 'Hoán vị có chữ lặp', 'Có bao nhiêu cách xếp các chữ cái của từ "BANANA"?', ['60', '720', '120', '360'], '6! chia cho 3! (ba chữ A) và 2! (hai chữ N): 720 / 12 = 60.'),
  ]),
  ...level<Exercise>(4, [
    out('b18-76', 'Chia kẹo', 'Đếm bằng cách thử mọi trường hợp. Kết quả là gì?', 'dem = 0\nfor a in range(1, 6):\n    for b in range(1, 6):\n        c = 7 - a - b\n        if c >= 1:\n            dem += 1\nprint(dem)', ['15', '36', '21', '10'], 'Chia 7 kẹo cho 3 bạn, ai cũng có ít nhất 1: C(6, 2) = 15 cách.'),
    bug('b18-77', 'Số bắt đầu bằng chữ số 0', 'Đếm số có 3 chữ số khác nhau: phải là 648 nhưng chương trình in 720. Sửa dòng 4:', 'from itertools import permutations\ndem = 0\nfor a, b, c in permutations(range(10), 3):\n    dem += 1\nprint(dem)', 4, ['Không có thông báo lỗi, nhưng in ra 720 thay vì 648', 'Các dãy như 0 1 2 không phải là số có 3 chữ số.'], ['    dem += a != 0', '    dem += a > 1', '    dem += a == 0', '    dem += b != c'], '648', 'Chữ số hàng trăm phải khác 0: 9 × 9 × 8 = 648.'),
    fill('b18-78', 'Đường đi trên lưới', 'Đi 3 bước phải và 2 bước xuống theo thứ tự bất kỳ. Điền biểu thức để in ra 10:', 'from math import comb\nphai, xuong = 3, 2\nprint(comb({{0}}, xuong))', ['phai + xuong', 'phai * xuong', 'phai', 'phai - xuong'], 'Có 5 bước, chọn 2 bước để đi xuống: C(5, 2) = 10.'),
  ]),
  ...level<Exercise>(5, [
    out('b18-79', 'Hoán vị không ai đúng chỗ', 'Đếm cách trả 4 bài kiểm tra mà không ai nhận bài của mình. Kết quả là gì?', 'from itertools import permutations\ndem = 0\nfor p in permutations(range(4)):\n    if all(p[i] != i for i in range(4)):\n        dem += 1\nprint(dem)', ['9', '24', '12', '6'], 'Trong 24 hoán vị có 9 hoán vị không giữ phần tử nào ở chỗ cũ.'),
    quiz('b18-80', 'Nguyên lý ngăn kéo', 'Cần ít nhất bao nhiêu người để chắc chắn có 2 người sinh cùng tháng?', ['13', '12', '24', '366'], '12 người vẫn có thể sinh vào 12 tháng khác nhau, người thứ 13 phải trùng tháng với ai đó.'),
  ]),
];
