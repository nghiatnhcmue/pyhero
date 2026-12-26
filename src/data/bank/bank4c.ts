import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank4c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b4-61', 'range có hai số', 'Dãy số bắt đầu và dừng ở đâu? Kết quả là gì?', 'for i in range(2, 5):\n    print(i)', ['2\n3\n4', '2\n3\n4\n5', '3\n4\n5', '2\n5'], 'range(2, 5) lấy số 2 và dừng trước số 5.'),
    out('b4-62', 'Lặp qua danh sách', 'Biến x nhận lần lượt từng phần tử. Kết quả là gì?', 'for x in [5, 1, 4]:\n    print(x, end=" ")', ['5 1 4 ', '1 4 5 ', '0 1 2 ', '4 1 5 '], 'Vòng for đi qua danh sách theo đúng thứ tự đã viết.'),
    quiz('b4-63', 'Các số trong range()', 'range(4) gồm những số nào?', ['0, 1, 2, 3', '1, 2, 3, 4', '0, 1, 2, 3, 4', '4, 3, 2, 1'], 'range(4) bắt đầu từ 0 và có đúng 4 số.'),
    fill('b4-64', 'Biến của vòng lặp', 'Điền tên biến lặp cho khớp với thân vòng lặp:', 'for {{0}} in range(3):\n    print(k * 2)', ['k', 'i', 'x', 'range'], 'Thân vòng lặp dùng k nên biến lặp phải tên là k.'),
    bug('b4-65', 'Thiếu dấu hai chấm', 'Python báo lỗi ở dòng 1. Chọn cách sửa:', 'for i in range(3)\n    print(i)', 1, ["SyntaxError: expected ':'", 'Dòng for phải kết thúc bằng dấu hai chấm.'], ['for i in range(3):', 'for i in range(3);', 'for i in (3):', 'for (i in range(3)):'], '0\n1\n2', 'Dấu hai chấm mở đầu khối lệnh thụt vào.'),
  ]),
  ...level<Exercise>(2, [
    out('b4-66', 'Tích dồn', 'Theo dõi biến tich qua từng lượt. Kết quả là gì?', 'tich = 1\nfor i in range(2, 5):\n    tich *= i\nprint(tich)', ['24', '9', '120', '6'], '1 × 2 × 3 × 4 = 24. Số 5 không được lấy.'),
    out('b4-67', 'In trên một dòng', 'Sau mỗi số có dấu phẩy. Kết quả là gì?', 'for i in range(1, 4):\n    print(i * i, end=",")', ['1,4,9,', '1,4,9', '1 4 9', '1,2,3,'], 'end="," được in sau mọi số, kể cả số cuối.'),
    fill('b4-68', 'Điểm dừng của range()', 'Điền số để in ra đúng 0 5 10 15:', 'for i in range(0, {{0}}, 5):\n    print(i, end=" ")', ['16', '15', '10', '21'], 'Điểm dừng không được lấy, nên phải lớn hơn 15 và không vượt quá 20.'),
    bug('b4-69', 'Quên cất kết quả', 'Tổng từ 1 đến 5 phải là 15 nhưng chương trình in 0. Sửa dòng 3:', 'tong = 0\nfor i in range(1, 6):\n    tong + i\nprint(tong)', 3, ['Không có thông báo lỗi, nhưng in ra 0 thay vì 15', 'Dòng 3 tính xong rồi bỏ đi, không gán lại cho tong.'], ['    tong += i', '    tong =+ i', '    tong = i', '    i += tong'], '15', 'tong += i mới cất kết quả vào biến. Còn tong =+ i chỉ là gán tong bằng i.'),
    quiz('b4-70', 'Đếm lùi', 'Muốn in các số chẵn 10, 8, 6, 4, 2 theo thứ tự đó, dòng nào đúng?', ['for i in range(10, 0, -2):', 'for i in range(10, 2, -2):', 'for i in range(10, 1, 2):', 'for i in range(2, 10, -2):'], 'Bước là -2 và điểm dừng 0 không được lấy nên số cuối là 2.'),
  ]),
  ...level<Exercise>(3, [
    out('b4-71', 'Vẽ hình bằng vòng lặp', 'Mỗi dòng có một số dấu cách rồi đến dấu sao. Kết quả là gì?', 'for i in range(1, 4):\n    print(" " * (3 - i) + "*" * i)', ['  *\n **\n***', '*\n**\n***', '***\n **\n  *', '  *\n  **\n  ***'], 'Dòng i có 3 - i dấu cách và i dấu sao nên các dòng thẳng lề phải.'),
    out('b4-72', 'Cộng có chọn lọc', 'Chỉ cộng những số chia 3 dư 1. Kết quả là gì?', 's = 0\nfor i in range(1, 11):\n    if i % 3 == 1:\n        s += i\nprint(s)', ['22', '18', '12', '55'], 'Các số đó là 1, 4, 7, 10, cộng lại được 22.'),
    out('b4-73', 'Bảng cộng', 'Lệnh print() trống xuống dòng sau mỗi lượt ngoài. Kết quả là gì?', 'for i in range(3):\n    for j in range(2):\n        print(i + j, end=" ")\n    print()', ['0 1 \n1 2 \n2 3 ', '0 1 2 \n1 2 3 ', '0 0 \n1 1 \n2 2 ', '1 2 \n2 3 \n3 4 '], 'Vòng ngoài có 3 lượt nên có 3 dòng, vòng trong có 2 lượt nên mỗi dòng có 2 số.'),
    order('b4-74', 'Vẽ tam giác bằng hai vòng lặp', 'Sắp xếp và thụt lề để in ba dòng có 3, 2 rồi 1 dấu sao:', 'for i in range(3, 0, -1):\n    dong = ""\n    for j in range(i):\n        dong += "*"\n    print(dong)', '***\n**\n*', 'Mỗi lượt ngoài bắt đầu một dòng trống, vòng trong thêm dấu sao, xong mới in.'),
    bug('b4-75', 'Thiếu số cuối', '5! phải là 120 nhưng chương trình in 24. Sửa dòng 3:', 'n = 5\ngt = 1\nfor i in range(1, n):\n    gt *= i\nprint(gt)', 3, ['Không có thông báo lỗi, nhưng in ra 24 thay vì 120', 'range(1, n) dừng trước n nên chưa nhân với 5.'], ['for i in range(1, n + 1):', 'for i in range(n):', 'for i in range(0, n + 1):', 'for i in range(2, n):'], '120', 'Muốn lấy cả n thì điểm dừng phải là n + 1. Bắt đầu từ 0 thì tích thành 0.'),
  ]),
  ...level<Exercise>(4, [
    out('b4-76', 'Đếm cặp số', 'Đếm số cặp (i, j) có i nhỏ hơn j. Kết quả là gì?', 'dem = 0\nfor i in range(1, 5):\n    for j in range(1, 5):\n        if i < j:\n            dem += 1\nprint(dem)', ['6', '16', '10', '4'], 'i = 1 có 3 cặp, i = 2 có 2 cặp, i = 3 có 1 cặp.'),
    fill('b4-77', 'Ghép hai loại ký tự', 'Điền hai ký tự để in ra ba dòng #.. rồi ##. rồi ###:', 'for i in range(1, 4):\n    print({{0}} * i + {{1}} * (3 - i))', ['"#"', '"."', '" "', '"*"'], 'Phần đầu dài i ký tự tăng dần, phần sau dài 3 - i ký tự giảm dần.'),
    quiz('b4-78', 'Số lượt của vòng lặp lồng', 'Vòng ngoài for i in range(n), vòng trong for j in range(i). Lệnh trong cùng chạy bao nhiêu lần?', ['n(n − 1)/2', 'n²', 'n(n + 1)/2', '2n'], 'Số lượt trong là 0, 1, 2, ..., n - 1. Tổng của chúng là n(n − 1)/2.'),
  ]),
  ...level<Exercise>(5, [
    out('b4-79', 'Ba điều kiện cùng lúc', 'Đếm những số thỏa cả ba điều kiện. Kết quả là gì?', 's = 0\nfor i in range(1, 100):\n    if i % 2 == 0 and i % 3 != 0 and i < 20:\n        s += 1\nprint(s)', ['6', '9', '3', '8'], 'Số chẵn nhỏ hơn 20 có 9 số, bỏ 6, 12, 18 còn 6 số.'),
    bug('b4-80', 'Khoảng thử ước', '17 là số nguyên tố nhưng chương trình in False. Sửa dòng 3:', 'n = 17\nnguyen_to = True\nfor i in range(1, n):\n    if n % i == 0:\n        nguyen_to = False\nprint(nguyen_to)', 3, ['Không có thông báo lỗi, nhưng in ra False thay vì True', 'Số nào cũng chia hết cho 1 nên lượt đầu đã đổi thành False.'], ['for i in range(2, n):', 'for i in range(0, n):', 'for i in range(1, n + 1):', 'for i in range(2, n + 1):'], 'True', 'Chỉ thử các số từ 2 đến n - 1. Thử cả 1 hoặc cả n thì luôn chia hết.'),
  ]),
];
