import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank5c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b5-61', 'Đếm ngược bằng while', 'Vòng lặp dừng khi nào? Kết quả là gì?', 'i = 3\nwhile i > 0:\n    print(i, end=" ")\n    i -= 1', ['3 2 1 ', '3 2 1 0 ', '1 2 3 ', '3 3 3 '], 'Khi i bằng 0 thì điều kiện i > 0 sai nên không in số 0.'),
    quiz('b5-62', 'Lệnh break', 'Lệnh break trong vòng lặp làm gì?', ['Thoát ngay khỏi vòng lặp chứa nó', 'Bỏ qua lượt hiện tại và sang lượt kế tiếp', 'Dừng cả chương trình', 'Chạy lại vòng lặp từ đầu'], 'break chỉ thoát vòng lặp gần nhất, các lệnh phía sau vòng lặp vẫn chạy.'),
    out('b5-63', 'while có thể không chạy lần nào', 'Điều kiện sai ngay từ đầu thì sao? Kết quả là gì?', 'n = 5\nwhile n < 5:\n    print(n)\n    n += 1\nprint("Hết")', ['Hết', '5\nHết', '5', '5\n6\nHết'], '5 < 5 sai nên thân vòng lặp không chạy lần nào.'),
    fill('b5-64', 'Bước đổi biến', 'Điền toán tử để in ra 1, 2, 3 rồi dừng:', 'n = 1\nwhile n <= 3:\n    print(n)\n    n {{0}} 1', ['+=', '=', '-=', '=='], 'n phải tăng dần để có lúc vượt quá 3.'),
    bug('b5-65', 'Thiếu dấu hai chấm sau while', 'Python báo lỗi ở dòng 2. Chọn cách sửa:', 'n = 3\nwhile n > 0\n    n -= 1\nprint("Xong")', 2, ["SyntaxError: expected ':'", 'Dòng while phải kết thúc bằng dấu hai chấm.'], ['while n > 0:', 'while n > 0;', 'while (n > 0)', 'while n > 0 do:'], 'Xong', 'if, for, while, def đều kết thúc dòng bằng dấu hai chấm.'),
  ]),
  ...level<Exercise>(2, [
    out('b5-66', 'Nhân tới khi vượt ngưỡng', 'Giá trị cuối cùng của x là bao nhiêu?', 'x = 1\nwhile x < 50:\n    x = x * 3\nprint(x)', ['81', '27', '50', '243'], 'x lần lượt là 1, 3, 9, 27, 81. Tới 81 thì điều kiện sai.'),
    out('b5-67', 'while True và break', 'Vòng lặp thoát khi n âm. Kết quả là gì?', 'n = 10\nwhile True:\n    n -= 3\n    if n < 0:\n        break\nprint(n)', ['-2', '1', '0', '-3'], 'n lần lượt là 7, 4, 1, -2. Gặp số âm thì thoát.'),
    quiz('b5-68', 'Thoát khỏi while True', 'Vòng lặp while True: dừng được bằng cách nào?', ['Gặp lệnh break hoặc return', 'Chờ đủ 100 lượt', 'Gặp lệnh continue', 'Biến đếm tự về 0'], 'Điều kiện luôn đúng nên phải thoát từ bên trong bằng break, hoặc return nếu nằm trong hàm.'),
    fill('b5-69', 'Điều kiện lặp', 'Điền phép so sánh để in ra 12:', 'tong = 0\nwhile tong {{0}} 10:\n    tong += 3\nprint(tong)', ['<', '>', '==', '>='], 'Còn nhỏ hơn 10 thì cộng tiếp: 3, 6, 9, 12.'),
    bug('b5-70', 'Tăng biến sai chỗ', 'Vòng lặp chạy mãi vì i không đổi. Sửa dòng 6:', 'dem = 0\ni = 1\nwhile i <= 10:\n    if i % 5 == 0:\n        dem += 1\n        i += 1\nprint(dem)', 6, ['TimeoutError', 'Lệnh tăng i nằm trong if nên chỉ chạy khi i chia hết cho 5.'], ['    i += 1', '        i += 5', '    i = 1', '        i = i + 2'], '2', 'Lệnh tăng biến đếm phải chạy ở mọi lượt nên đặt ngoài khối if.'),
  ]),
  ...level<Exercise>(3, [
    out('b5-71', 'Bỏ hết thừa số 2 và 3', 'Chia n cho 2 hoặc 3 tới khi không chia được. Kết quả là gì?', 'n = 90\nwhile n % 2 == 0 or n % 3 == 0:\n    if n % 2 == 0:\n        n //= 2\n    else:\n        n //= 3\nprint(n)', ['5', '1', '15', '45'], '90 thành 45, rồi 15, rồi 5. Số 5 không chia hết cho 2 hay 3.'),
    out('b5-72', 'continue trong while', 'Chỉ những số nào được in? Kết quả là gì?', 'i = 0\nwhile i < 10:\n    i += 1\n    if i % 3 != 0:\n        continue\n    print(i, end=" ")', ['3 6 9 ', '1 2 4 5 7 8 10 ', '3 6 9 12 ', '0 3 6 9 '], 'Số không chia hết cho 3 gặp continue nên bỏ qua lệnh in.'),
    order('b5-73', 'Chữ số lớn nhất', 'Biến n là số nguyên dương. Sắp xếp để in chữ số lớn nhất của n:', 'lon = 0\nwhile n > 0:\n    if n % 10 > lon: lon = n % 10\n    n //= 10\nprint(lon)', '9', 'Phải xét chữ số cuối trước khi bỏ nó đi. In sau khi đã xét hết.', { verify: { before: 'n = 5279' } }),
    bug('b5-74', 'Phép chia làm thành số thực', 'Cần in 45 3 nhưng chương trình in 45.0 3. Sửa dòng 4:', 'n = 360\ndem = 0\nwhile n % 2 == 0:\n    n = n / 2\n    dem += 1\nprint(n, dem)', 4, ['Không có thông báo lỗi, nhưng in ra 45.0 3 thay vì 45 3', 'Phép / luôn cho số thực.'], ['    n = n // 2', '    n = n % 2', '    n = n - 2', '    n = n * 2'], '45 3', 'Chia nguyên // giữ cho n là số nguyên.'),
    quiz('b5-75', 'Đếm số lượt lặp', 'Vòng lặp dưới đây chạy bao nhiêu lượt?', ['4', '3', '10', '1000'], 'n lần lượt là 1000, 100, 10, 1 rồi về 0, nên có 4 lượt.', 'n = 1000\nwhile n > 0:\n    n //= 10'),
  ]),
  ...level<Exercise>(4, [
    out('b5-76', 'Dãy Fibonacci', 'Mỗi số bằng tổng hai số trước. Kết quả là gì?', 'a, b = 0, 1\nwhile b < 30:\n    a, b = b, a + b\nprint(a, b)', ['21 34', '13 21', '21 30', '34 55'], 'Dãy đi qua 8, 13, 21, 34. Khi b = 34 thì dừng, lúc đó a = 21.'),
    out('b5-77', 'break thoát vòng trong', 'break chỉ thoát vòng while bên trong. Kết quả là gì?', 'for i in range(1, 4):\n    j = 0\n    while True:\n        j += i\n        if j >= 4:\n            break\n    print(j, end=" ")', ['4 4 6 ', '4 4 4 ', '4 5 6 ', '1 2 3 '], 'i = 1 cộng tới 4, i = 2 cộng tới 4, i = 3 thì 3 rồi 6.'),
    bug('b5-78', 'Dãy số không về 1', 'Dãy: số chẵn thì chia đôi, số lẻ thì nhân 3 cộng 1, dừng khi về 1. Chương trình chạy mãi. Sửa dòng 7:', 'n = 6\nbuoc = 0\nwhile n != 1:\n    if n % 2 == 0:\n        n //= 2\n    else:\n        n = n * 3\n    buoc += 1\nprint(buoc)', 7, ['TimeoutError', 'Số lẻ nhân 3 vẫn là số lẻ nên n lớn mãi.'], ['        n = n * 3 + 1', '        n = n + 3', '        n = n * 3 - 1', '        n = n * 2 + 1'], '8', 'Cộng thêm 1 thì số lẻ thành số chẵn, lượt sau được chia đôi: 6, 3, 10, 5, 16, 8, 4, 2, 1.'),
  ]),
  ...level<Exercise>(5, [
    out('b5-79', 'Lọc chữ số chẵn', 'divmod(n, 10) cho thương và chữ số cuối. Kết quả là gì?', 'n = 1234\nx = 0\nwhile n:\n    n, d = divmod(n, 10)\n    if d % 2:\n        continue\n    x = x * 10 + d\nprint(x)', ['42', '24', '31', '13'], 'Các chữ số được xét từ cuối lên: 4 rồi 2, nên x là 42.'),
    quiz('b5-80', 'Số lượt chia đôi', 'Tìm phần nguyên căn bậc hai của n = 10¹² bằng cách chia đôi đoạn [0; n]. Vòng lặp chạy khoảng bao nhiêu lượt?', ['Khoảng 40', 'Khoảng 1.000.000', 'Khoảng 12', 'Khoảng 10¹²'], 'Mỗi lượt đoạn còn một nửa, mà 2⁴⁰ xấp xỉ 10¹².'),
  ]),
];
