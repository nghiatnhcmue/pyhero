import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank9c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b9-61', 'Căn bậc hai', 'math.sqrt() luôn cho số thực. Kết quả là gì?', 'import math\nprint(math.sqrt(49))', ['7.0', '7', '49.0', '2401'], 'sqrt trả về số thực nên in ra 7.0.'),
    quiz('b9-62', 'Thư viện nào', 'Muốn chọn ngẫu nhiên một bạn trong danh sách, cần dùng thư viện nào?', ['random', 'math', 'sys', 'time'], 'random.choice(ds) chọn ngẫu nhiên một phần tử của danh sách.'),
    fill('b9-63', 'Nạp thư viện', 'Điền từ khóa còn thiếu:', '{{0}} math\nprint(math.floor(5.9))', ['import', 'from', 'include', 'use'], 'import math rồi mới gọi được math.floor().'),
    out('b9-64', 'Làm tròn xuống', 'floor() là số nguyên lớn nhất không vượt quá. Kết quả là gì?', 'import math\nprint(math.floor(8.99))', ['8', '9', '8.9', '8.0'], 'Dù gần 9 thì làm tròn xuống vẫn là 8.'),
    bug('b9-65', 'Quên tên thư viện', 'Chương trình dừng ở dòng 2. Chọn cách sửa để in 5:', 'import math\nprint(gcd(10, 15))', 2, ["NameError: name 'gcd' is not defined", 'Đã nạp cả thư viện math thì phải gọi qua tên math.'], ['print(math.gcd(10, 15))', 'print(math(gcd(10, 15)))', 'print(gcd.math(10, 15))', 'print("math.gcd(10, 15)")'], '5', 'Viết import math thì gọi math.gcd(). Viết from math import gcd thì gọi gcd().'),
  ]),
  ...level<Exercise>(2, [
    out('b9-66', 'Làm tròn lên', 'ceil() là số nguyên nhỏ nhất không nhỏ hơn. Kết quả là gì?', 'import math\nprint(math.ceil(7.01), math.ceil(7))', ['8 7', '7 7', '8 8', '7 8'], '7.01 lên 8, còn 7 đã là số nguyên nên giữ nguyên.'),
    out('b9-67', 'Lũy thừa trong math', 'math.pow() cho số thực, toán tử ** giữa hai số nguyên cho số nguyên. Kết quả là gì?', 'import math\nprint(math.pow(2, 3), 2 ** 3)', ['8.0 8', '8 8', '8.0 8.0', '6.0 8'], 'math.pow luôn trả về số thực.'),
    fill('b9-68', 'Gọi hàm đã nạp riêng', 'Điền lời gọi hàm để in ra 4.0:', 'from math import sqrt\nprint({{0}}(16))', ['sqrt', 'math.sqrt', 'from.sqrt', 'sqr'], 'Đã nạp riêng sqrt nên gọi thẳng tên, không có math. ở trước.'),
    quiz('b9-69', 'Giới hạn của randint', 'random.randint(1, 10) có thể trả về số 10 không?', ['Có, vì randint lấy cả hai đầu', 'Không, vì dừng trước 10 như range()', 'Có, nhưng không bao giờ trả về 1', 'Chỉ khi gọi ít nhất 10 lần'], 'randint(a, b) lấy cả a và b, khác với range() và randrange().'),
    out('b9-70', 'Giá trị tuyệt đối và ước chung', 'Kết quả là gì?', 'import math\nprint(math.fabs(-3), math.gcd(0, 6))', ['3.0 6', '3 6', '3.0 0', '-3.0 1'], 'fabs cho số thực 3.0. Ước chung lớn nhất của 0 và 6 là 6.'),
  ]),
  ...level<Exercise>(3, [
    out('b9-71', 'Số xe cần thuê', 'Chia có làm tròn lên. Kết quả là gì?', 'import math\nnguoi, cho = 100, 30\nprint(math.ceil(nguoi / cho), nguoi // cho)', ['4 3', '3 3', '3.33 3', '4 4'], '100 / 30 là 3.33 nên cần 4 xe. Phép // chỉ cho 3, còn thừa 10 người.'),
    order('b9-72', 'Diện tích hình tròn', 'Sắp xếp để tính và in diện tích hình tròn bán kính 2, làm tròn 2 chữ số:', 'import math\nr = 2\ns = math.pi * r ** 2\nprint(round(s, 2))', '12.57', 'Phải nạp thư viện và có bán kính trước khi tính.', { alsoOk: [[2, 1, 3, 4]] }),
    bug('b9-73', 'Đổi độ sang radian', 'cos của 60 độ phải là 0.5 nhưng chương trình in -0.95. Sửa dòng 2:', 'import math\nx = math.cos(60)\nprint(round(x, 2))', 2, ['Không có thông báo lỗi, nhưng in ra -0.95 thay vì 0.5', 'Các hàm lượng giác của math nhận góc theo radian.'], ['x = math.cos(math.radians(60))', 'x = math.cos(math.degrees(60))', 'x = math.cos(60 * math.pi)', 'x = math.sin(60)'], '0.5', 'math.radians() đổi độ sang radian trước khi tính.'),
    quiz('b9-74', 'Kết quả lặp lại được', 'Lệnh random.seed(5) đặt ở đầu chương trình có tác dụng gì?', ['Lần chạy nào cũng cho cùng một dãy số ngẫu nhiên', 'Chỉ sinh các số nhỏ hơn 5', 'Sinh đúng 5 số ngẫu nhiên', 'Làm cho dãy số ngẫu nhiên hơn'], 'Đặt cùng một hạt giống thì dãy số sinh ra giống nhau, tiện để kiểm tra chương trình.'),
    out('b9-75', 'Kiểm tra số chính phương', 'isqrt() là phần nguyên của căn. Kết quả là gì?', 'import math\nfor n in [15, 16, 17]:\n    print(math.isqrt(n) ** 2 == n, end=" ")', ['False True False ', 'True True True ', 'False True True ', 'True False True '], 'Chỉ 16 có căn nguyên: 4 ** 2 đúng bằng 16.'),
  ]),
  ...level<Exercise>(4, [
    out('b9-76', 'Xáo trộn không mất phần tử', 'shuffle() đổi thứ tự ngẫu nhiên. Dòng nào chắc chắn được in?', 'import random\nds = [3, 1, 2]\nrandom.shuffle(ds)\nprint(sorted(ds), len(ds))', ['[1, 2, 3] 3', '[3, 1, 2] 3', 'None 3', '[1, 2, 3] 0'], 'Thứ tự thay đổi nhưng các phần tử vẫn đủ, nên sắp xếp lại luôn được [1, 2, 3].'),
    bug('b9-77', 'So sánh hai số thực', 'Cần in Bằng nhau nhưng chương trình in Khác nhau. Sửa dòng 3:', 'import math\nx = math.sqrt(2) ** 2\nif x == 2:\n    print("Bằng nhau")\nelse:\n    print("Khác nhau")', 3, ['Không có thông báo lỗi, nhưng in ra Khác nhau thay vì Bằng nhau', 'Số thực được lưu gần đúng nên x là 2.0000000000000004.'], ['if math.isclose(x, 2):', 'if x is 2:', 'if math.floor(x) == 1:', 'if x <= 2:'], 'Bằng nhau', 'math.isclose() chấp nhận sai số rất nhỏ của số thực.'),
    fill('b9-78', 'Số tổ hợp và giai thừa', 'Điền hai tên hàm để in ra 10 24 (chọn 2 trong 5 và 4!):', 'import math\nprint(math.{{0}}(5, 2), math.{{1}}(4))', ['comb', 'factorial', 'gcd', 'isqrt'], 'comb(5, 2) = 10 là số cách chọn 2 trong 5, factorial(4) = 1 × 2 × 3 × 4 = 24.'),
  ]),
  ...level<Exercise>(5, [
    out('b9-79', 'Số chữ số bằng logarit', 'log10 cho biết lũy thừa của 10. Kết quả là gì?', 'import math\nn = 2 ** 20\nprint(n, math.floor(math.log10(n)) + 1)', ['1048576 7', '1048576 6', '1048576 20', '1048575 7'], '2 ** 20 = 1048576 có 7 chữ số, log10 của nó khoảng 6.02.'),
    quiz('b9-80', 'Ước lượng bằng ngẫu nhiên', 'Gieo ngẫu nhiên nhiều điểm vào hình vuông cạnh 2 có hình tròn bán kính 1 nội tiếp. Tỉ lệ điểm rơi vào hình tròn gần bằng bao nhiêu?', ['π / 4', 'π', '1 / 2', '2 / π'], 'Tỉ lệ điểm bằng tỉ lệ diện tích: π × 1² chia cho 2 × 2. Nhờ vậy có thể ước lượng π.'),
  ]),
];
