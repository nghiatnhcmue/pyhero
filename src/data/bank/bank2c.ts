import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank2c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b2-61', 'Nhân trước, trừ sau', 'Phép nào được tính trước?', 'print(3 * 4 - 2)', ['10', '6', '12', '8'], 'Nhân chia làm trước cộng trừ: 12 - 2 = 10.'),
    out('b2-62', 'Kiểu của giá trị', 'Hàm type() cho biết kiểu dữ liệu. Kết quả là gì?', 'print(type(3.0).__name__, type("3").__name__)', ['float str', 'int str', 'float int', 'int float'], 'Có dấu chấm thập phân là float. Có dấu nháy là str.'),
    quiz('b2-63', 'Phép chia lấy dư', 'Toán tử nào cho phần dư của phép chia?', ['%', '//', '/', '**'], '17 % 5 bằng 2 vì 17 = 5 × 3 + 2.'),
    fill('b2-64', 'Chia đều', 'Chia đều 20 cái kẹo cho 6 bạn. Điền toán tử để in ra số kẹo mỗi bạn nhận được (3):', 'print(20 {{0}} 6)', ['//', '%', '/', '-'], '20 // 6 = 3 là số kẹo mỗi bạn, còn 20 % 6 = 2 là số kẹo thừa.'),
    bug('b2-65', 'Dấu phẩy thập phân', 'Python viết số thập phân bằng dấu chấm. Sửa dòng 1:', 'can_nang = 52,5\nprint(can_nang + 1)', 1, ['TypeError: can only concatenate tuple (not "int") to tuple', 'Dấu phẩy khiến can_nang thành một cặp hai số 52 và 5.'], ['can_nang = 52.5', 'can_nang = "52.5"', 'can_nang = 52;5', 'can_nang = 525'], '53.5', 'Python dùng dấu chấm cho phần thập phân, dấu phẩy dùng để ngăn cách các giá trị.'),
  ]),
  ...level<Exercise>(2, [
    out('b2-66', 'Ghép // và %', 'Tính từng phần rồi cộng lại. Kết quả là gì?', 'print(9 // 2 * 2 + 9 % 2)', ['9', '10', '8', '5'], '9 // 2 là 4, nhân 2 được 8, cộng số dư 1 được 9.'),
    out('b2-67', 'Toán tử gán gọn', 'Theo dõi x qua từng dòng. Kết quả là gì?', 'x = 7\nx -= 2\nx *= 3\nprint(x)', ['15', '21', '1', '19'], 'x -= 2 cho 5, x *= 3 cho 15.'),
    fill('b2-68', 'Đổi phút sang giờ', 'Điền số để in ra 1 giờ 30 phút:', 'n = 90\nprint(n // {{0}}, "giờ", n % {{0}}, "phút")', ['60', '24', '100', '30'], 'Một giờ có 60 phút: 90 // 60 = 1 và 90 % 60 = 30.'),
    quiz('b2-69', 'Nhập số thực', 'Muốn nhập điểm trung bình như 8.5, dòng nào đúng?', ['diem = float(input())', 'diem = int(input())', 'diem = input(float)', 'diem = float.input()'], 'int("8.5") báo lỗi ValueError. float() đọc được số có phần thập phân.'),
    out('b2-70', 'So sánh hai phép chia', 'Hai biểu thức so sánh cho kết quả nào?', 'a = 5\nb = 2\nprint(a / b == 2.5, a // b == 2.5)', ['True False', 'True True', 'False False', 'False True'], '5 / 2 là 2.5, còn 5 // 2 là 2.'),
  ]),
  ...level<Exercise>(3, [
    out('b2-71', 'Tách giờ, phút, giây', 'Đổi số giây ra giờ, phút, giây. Kết quả là gì?', 'n = 3725\nprint(n // 3600, n % 3600 // 60, n % 60)', ['1 2 5', '1 62 5', '1 2 125', '0 62 5'], '3725 = 1 × 3600 + 125, và 125 = 2 × 60 + 5.'),
    bug('b2-72', 'Thiếu ngoặc trong công thức', 'Chu vi phải là 20 nhưng chương trình in 14. Sửa dòng 3:', 'dai = 6\nrong = 4\nchu_vi = dai + rong * 2\nprint(chu_vi)', 3, ['Không có thông báo lỗi, nhưng in ra 14 thay vì 20', 'Phép nhân làm trước nên chỉ có rong được nhân 2.'], ['chu_vi = (dai + rong) * 2', 'chu_vi = dai * rong * 2', 'chu_vi = dai * 2 + rong', 'chu_vi = (dai + rong) ** 2'], '20', 'Cặp ngoặc bắt Python cộng trước rồi mới nhân.'),
    order('b2-73', 'Nhập, tính, in', 'Chương trình đọc số tiền khách đưa, đọc giá món hàng rồi in tiền thối lại. Sắp xếp các dòng:', 'tien_dua = int(input())\ngia = int(input())\nthoi = tien_dua - gia\nprint(thoi)', '18000', 'Đọc theo đúng thứ tự dữ liệu được nhập, tính xong mới in.', { verify: { stdin: '50000\n32000' } }),
    out('b2-74', 'Đổi số sang chuỗi', 'str() đổi số thành chuỗi. Kết quả là gì?', 'n = 25\nprint(str(n) + "0", n + 0)', ['250 25', '25 25', '250 250', '25 0 25'], 'Cộng hai chuỗi là viết liền nhau, cộng hai số là phép cộng thường.'),
    quiz('b2-75', 'Chữ số cuối', 'n là số nguyên dương. Biểu thức nào bỏ đi chữ số cuối cùng của n?', ['n // 10', 'n % 10', 'n / 10', 'n - 1'], '2026 // 10 = 202. Còn n % 10 thì lấy ra chữ số cuối.'),
  ]),
  ...level<Exercise>(4, [
    out('b2-76', 'Lũy thừa chồng nhau', 'Nhiều dấu ** được tính từ phải sang trái. Kết quả là gì?', 'print(2 ** 3 ** 2)', ['512', '64', '18', '36'], '3 ** 2 = 9 được tính trước, rồi 2 ** 9 = 512.'),
    bug('b2-77', 'Ép kiểu quá sớm', '1.5 giờ phải là 90 phút nhưng chương trình in 60. Sửa dòng 2:', 'gio = 1.5\nphut = int(gio) * 60\nprint(phut)', 2, ['Không có thông báo lỗi, nhưng in ra 60 thay vì 90', 'int(1.5) cắt mất phần .5 trước khi nhân.'], ['phut = int(gio * 60)', 'phut = round(gio) * 60', 'phut = gio // 1 * 60', 'phut = int(gio) * 60.0'], '90', 'Nhân xong mới ép kiểu thì không mất phần lẻ.'),
    fill('b2-78', 'Chọn đúng kiểu', 'Điền hai hàm ép kiểu để in ra 6.0:', 'x = {{0}}("12")\ny = {{1}}("0.5")\nprint(x * y)', ['int', 'float', 'str', 'len'], '12 là số nguyên, 0.5 là số thực. Số nguyên nhân số thực cho số thực 6.0.'),
  ]),
  ...level<Exercise>(5, [
    out('b2-79', 'Lấy chữ số ở giữa', 'Biểu thức cộng chữ số hàng chục với chữ số hàng trăm. Kết quả là gì?', 'n = 4096\nprint(n % 100 // 10 + n // 100 % 10)', ['9', '13', '15', '6'], 'Hàng chục là 96 // 10 = 9, hàng trăm là 40 % 10 = 0.'),
    quiz('b2-80', 'Chia làm tròn lên', 'a và b là số nguyên dương. Biểu thức nào cho số nhóm ít nhất khi xếp a người vào các nhóm nhiều nhất b người?', ['(a + b - 1) // b', 'a // b + 1', 'a // b', '(a + 1) // b'], 'Cộng thêm b - 1 thì phần dư nào cũng đẩy thương lên 1, còn chia hết thì giữ nguyên.'),
  ]),
];
