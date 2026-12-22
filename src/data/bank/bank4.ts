import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank4: Exercise[] = [
  ...level<Exercise>(1, [
    out('b4-01', 'Lặp và in', 'Vòng lặp in mấy dòng và là những số nào?', 'for i in range(3):\n    print(i)', ['0\n1\n2', '1\n2\n3', '0\n1\n2\n3', '3\n3\n3'], 'range(3) cho ba số 0, 1, 2. Số 3 không được lấy.'),
    quiz('b4-02', 'Đếm số lượt lặp', 'Muốn lệnh print("Chào") chạy đúng 10 lần, dòng for nào đúng?', ['for i in range(10):', 'for i in 10:', 'for i in range(1, 10):', 'for i in range(0, 11):'], 'range(10) có 10 số từ 0 đến 9 nên vòng lặp chạy 10 lượt.'),
    fill('b4-03', 'Chọn khoảng cho range()', 'Điền số để in ra 1 2 3 4 5:', 'for i in range(1, {{0}}):\n    print(i, end=" ")', ['6', '5', '4', '1'], 'range(1, 6) dừng trước số 6, nên số cuối cùng là 5.'),
    tokens('b4-04', 'Viết dòng for', 'Ghép dòng lệnh lặp với i lần lượt từ 0 đến 7:', ['for', 'i', 'in', 'range', '(', '8', ')', ':'], ['7', 'while', 'to'], 'range(8) cho các số 0 đến 7.'),
    prog('b4-05', 'Lặp và in', 'Lời cảm ơn', 'Đọc số nguyên n. In ra n dòng, mỗi dòng là: Cảm ơn thầy cô!', 'Biến i không cần dùng trong thân vòng lặp, nó chỉ để đếm số lượt.', {
      io: [['3', 'Cảm ơn thầy cô!\nCảm ơn thầy cô!\nCảm ơn thầy cô!'], ['1', 'Cảm ơn thầy cô!'], ['5', 'Cảm ơn thầy cô!\nCảm ơn thầy cô!\nCảm ơn thầy cô!\nCảm ơn thầy cô!\nCảm ơn thầy cô!', 'Nhiều dòng hơn.'], ['0', '', 'n bằng 0 nên không in dòng nào.']],
      start: 'n = int(input())\nfor i in range(n):\n    # In một lời cảm ơn\n    pass\n',
      sol: 'n = int(input())\nfor i in range(n):\n    print("Cảm ơn thầy cô!")',
      hints: ['Lệnh print nằm bên trong vòng lặp, thụt vào 4 dấu cách.', 'Vòng lặp range(n) chạy đúng n lượt.'],
    }),
    prog('b4-06', 'Lặp và in', 'Các số từ a đến b', 'Đọc hai số nguyên a và b trên một dòng (a <= b). In các số từ a đến b, mỗi số một dòng.', 'range(a, b + 1) lấy cả số b.', {
      io: [['3 6', '3\n4\n5\n6'], ['-1 1', '-1\n0\n1'], ['5 5', '5', 'Chỉ có một số.'], ['-3 2', '-3\n-2\n-1\n0\n1\n2', 'Đoạn đi qua số 0.'], ['0 1', '0\n1', 'Đoạn bắt đầu từ 0.']],
      start: 'a, b = map(int, input().split())\n',
      sol: 'a, b = map(int, input().split())\nfor i in range(a, b + 1):\n    print(i)',
      hints: ['Bắt đầu từ a: range(a, ...).', 'Muốn lấy cả b thì điểm dừng là b + 1.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b4-07', 'Bước nhảy của range()', 'Bước nhảy âm làm dãy giảm dần. Kết quả là gì?', 'for i in range(10, 0, -3):\n    print(i, end=" ")', ['10 7 4 1 ', '10 7 4 1 -2 ', '9 6 3 0 ', '10 7 4 '], 'Dãy bắt đầu từ 10, mỗi lần giảm 3 và dừng trước khi chạm 0 hoặc nhỏ hơn.'),
    out('b4-08', 'Cộng dồn', 'Theo dõi biến tong qua từng lượt. Kết quả là gì?', 'tong = 10\nfor i in range(1, 4):\n    tong = tong + i\nprint(tong)', ['16', '6', '20', '14'], 'tong bắt đầu từ 10, cộng lần lượt 1, 2, 3 được 16.'),
    bug('b4-09', 'Thụt lề trong vòng lặp', 'Python dừng ở dòng 2. Chọn cách sửa:', 'for i in range(2):\nprint("Lượt", i)', 2, ['IndentationError: expected an indented block', 'Lệnh trong vòng lặp phải thụt vào so với for.'], ['    print("Lượt", i)', 'pass print("Lượt", i)', ': print("Lượt", i)', '    print("Lượt", 1)'], 'Lượt 0\nLượt 1', 'Mọi lệnh thuộc vòng lặp đều thụt vào 4 dấu cách.'),
    fill('b4-10', 'Khởi tạo tích', 'Điền giá trị ban đầu để in ra 24 (tích của 1, 2, 3, 4):', 'tich = {{0}}\nfor i in range(1, 5):\n    tich = tich * i\nprint(tich)', ['1', '0', '4', '2'], 'Tích bắt đầu từ 1. Nếu bắt đầu từ 0 thì kết quả luôn bằng 0.'),
    quiz('b4-11', 'Đếm số lượt lặp', 'Vòng lặp for i in range(5, 20, 5): chạy bao nhiêu lượt?', ['3', '4', '5', '15'], 'Các số là 5, 10, 15. Số 20 là điểm dừng nên không được lấy.'),
    prog('b4-12', 'Cộng dồn', 'Tổng n số nhập vào', 'Dòng đầu là n, sau đó là n dòng, mỗi dòng một số nguyên. In tổng của n số đó.', 'Đặt input() trong vòng lặp để đọc lần lượt từng số.', {
      io: [['3\n5\n10\n20', '35'], ['1\n-7', '-7'], ['4\n1\n-1\n2\n-2', '0', 'Các số triệt tiêu nhau.'], ['3\n0\n0\n0', '0', 'Tất cả đều là 0.'], ['4\n-5\n5\n-1\n1', '0', 'Các số triệt tiêu nhau.']],
      sol: 'n = int(input())\ntong = 0\nfor i in range(n):\n    tong += int(input())\nprint(tong)',
      hints: ['Khởi tạo tong = 0 trước vòng lặp.', 'Trong vòng lặp: tong = tong + int(input()).'],
    }),
    prog('b4-13', 'Lặp và in', 'Bảng cửu chương', 'Đọc số nguyên n. In bảng nhân của n từ 1 đến 10, mỗi dòng có dạng: 7 x 1 = 7', 'Một lệnh print() với dấu phẩy tự chèn dấu cách giữa các phần.', {
      io: [['7', '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70'], ['12', '12 x 1 = 12\n12 x 2 = 24\n12 x 3 = 36\n12 x 4 = 48\n12 x 5 = 60\n12 x 6 = 72\n12 x 7 = 84\n12 x 8 = 96\n12 x 9 = 108\n12 x 10 = 120', 'Số có hai chữ số.'], ['0', '0 x 1 = 0\n0 x 2 = 0\n0 x 3 = 0\n0 x 4 = 0\n0 x 5 = 0\n0 x 6 = 0\n0 x 7 = 0\n0 x 8 = 0\n0 x 9 = 0\n0 x 10 = 0', 'Nhân với 0.'], ['1', '1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n1 x 4 = 4\n1 x 5 = 5\n1 x 6 = 6\n1 x 7 = 7\n1 x 8 = 8\n1 x 9 = 9\n1 x 10 = 10', 'Bảng nhân của 1.'], ['-4', '-4 x 1 = -4\n-4 x 2 = -8\n-4 x 3 = -12\n-4 x 4 = -16\n-4 x 5 = -20\n-4 x 6 = -24\n-4 x 7 = -28\n-4 x 8 = -32\n-4 x 9 = -36\n-4 x 10 = -40', 'n là số âm.'], ['25', '25 x 1 = 25\n25 x 2 = 50\n25 x 3 = 75\n25 x 4 = 100\n25 x 5 = 125\n25 x 6 = 150\n25 x 7 = 175\n25 x 8 = 200\n25 x 9 = 225\n25 x 10 = 250', 'n có hai chữ số.']],
      sol: 'n = int(input())\nfor i in range(1, 11):\n    print(n, "x", i, "=", n * i)',
      hints: ['Cho i chạy từ 1 đến 10: range(1, 11).', 'print(n, "x", i, "=", n * i) in đúng một dòng của bảng.'],
    }),
    prog('b4-14', 'Đếm theo điều kiện', 'Đếm bội số', 'Đọc a, b, k trên một dòng (a <= b, k > 0). In số lượng số chia hết cho k trong đoạn từ a đến b.', 'Biến đếm chỉ tăng khi số đang xét chia hết cho k.', {
      io: [['1 10 3', '3'], ['5 5 5', '1'], ['7 8 5', '0', 'Không có số nào.'], ['-6 6 3', '5', 'Đoạn có số âm và số 0.'], ['3 9 3', '3', 'Cả hai đầu đều là bội của k.'], ['4 8 9', '0', 'Không có bội nào trong đoạn.'], ['-7 7 7', '3', 'Đoạn có số âm và số 0.'], ['6 6 6', '1', 'Đoạn chỉ có một số.'], ['1 10 1', '10', 'Số nào cũng chia hết cho 1.']],
      sol: 'a, b, k = map(int, input().split())\ndem = 0\nfor i in range(a, b + 1):\n    if i % k == 0:\n        dem += 1\nprint(dem)',
      hints: ['Duyệt từ a đến b rồi kiểm tra i % k == 0.', 'Đặt print(dem) ở ngoài vòng lặp.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b4-15', 'Lặp lồng nhau', 'Vòng lặp trong chạy hết rồi vòng ngoài mới sang lượt tiếp. Kết quả là gì?', 'dem = 0\nfor i in range(1, 4):\n    for j in range(i):\n        dem += 1\nprint(dem)', ['6', '9', '3', '12'], 'Vòng trong chạy 1, rồi 2, rồi 3 lượt, tổng cộng 6.'),
    out('b4-16', 'Biến lặp sau vòng for', 'Biến i và j sau khi lặp xong có giá trị gì?', 'for i in range(2, 9, 3):\n    j = i * 2\nprint(i, j)', ['8 16', '9 18', '5 10', '11 22'], 'i lần lượt là 2, 5, 8. Sau vòng lặp, i và j giữ giá trị của lượt cuối cùng.'),
    bug('b4-17', 'Khởi tạo lại trong vòng lặp', 'Tổng các số từ 1 đến 4 phải là 10 nhưng chương trình in ra 4. Vì sao? Sửa dòng 3:', 'tong = 0\nfor i in range(1, 5):\n    tong = i\nprint(tong)', 3, ['Không có thông báo lỗi, nhưng in ra 4 thay vì 10', 'Dòng 3 gán lại tong bằng i thay vì cộng thêm i vào tong.'], ['    tong = tong + i', '    tong = i + i', '    tong = tong * i', '    tong = tong + 1'], '10', 'Cộng dồn phải dùng giá trị cũ của tong ở vế phải.'),
    order('b4-18', 'Đếm theo điều kiện', 'Sắp xếp để in ra số lượng số từ 1 đến 20 chia hết cho 3 mà không chia hết cho 2:', 'dem = 0\nfor i in range(1, 21):\n    if i % 3 == 0 and i % 2 != 0:\n        dem += 1\nprint(dem)', '3', 'Các số đó là 3, 9, 15. Biến đếm khởi tạo trước vòng lặp và chỉ in một lần sau vòng lặp.'),
    prog('b4-19', 'Cộng dồn có điều kiện', 'Giai thừa', 'Đọc số nguyên n (0 <= n <= 30). In n giai thừa, tức là tích 1 * 2 * ... * n. Quy ước 0 giai thừa bằng 1.', 'Khi n bằng 0, vòng lặp không chạy lượt nào nên tích giữ nguyên giá trị 1, đúng với quy ước.', {
      io: [['5', '120'], ['1', '1'], ['0', '1'], ['20', '2432902008176640000', 'Kết quả rất lớn, Python vẫn tính đúng.'], ['2', '2', '2 giai thừa.'], ['30', '265252859812191058636308480000000', 'n lớn nhất theo đề.']],
      sol: 'n = int(input())\ntich = 1\nfor i in range(2, n + 1):\n    tich *= i\nprint(tich)',
      hints: ['Khởi tạo tich = 1.', 'Nhân dần tich với các số từ 1 đến n.'],
    }),
    prog('b4-20', 'Tìm số lớn nhất', 'Nhiệt độ cao nhất', 'Dòng đầu là số ngày n (n >= 1), sau đó là n dòng, mỗi dòng là nhiệt độ một ngày (số nguyên, có thể âm). In nhiệt độ cao nhất và số thứ tự của ngày đó (tính từ 1). Nếu có nhiều ngày bằng nhau thì lấy ngày đầu tiên.', 'Khởi tạo bằng nhiệt độ của ngày đầu tiên để đúng cả khi mọi số đều âm.', {
      io: [['4\n30\n35\n33\n35', '35 2'], ['1\n-5', '-5 1'], ['3\n-8\n-3\n-10', '-3 2', 'Tất cả đều âm.'], ['3\n20\n20\n20', '20 1', 'Mọi ngày bằng nhau.'], ['1\n-4', '-4 1', 'Chỉ có một ngày và nhiệt độ âm.'], ['3\n-5\n-2\n-9', '-2 2', 'Mọi nhiệt độ đều âm.'], ['4\n10\n10\n10\n10', '10 1', 'Tất cả các ngày bằng nhau.'], ['4\n1\n2\n3\n9', '9 4', 'Ngày cuối cùng nóng nhất.'], ['3\n9\n4\n1', '9 1', 'Ngày đầu tiên nóng nhất.']],
      sol: 'n = int(input())\ncao = int(input())\nngay = 1\nfor i in range(2, n + 1):\n    t = int(input())\n    if t > cao:\n        cao = t\n        ngay = i\nprint(cao, ngay)',
      hints: ['Đọc ngày đầu tiên trước vòng lặp và coi đó là cao nhất.', 'Dùng dấu > để giữ ngày đầu tiên khi có nhiều ngày bằng nhau.'],
    }),
    prog('b4-21', 'In hình bằng vòng lặp', 'Khung chữ nhật rỗng', 'Đọc số hàng và số cột trên một dòng (mỗi số từ 2 trở lên). In hình chữ nhật bằng dấu *, bên trong để trống.', 'Hàng đầu và hàng cuối đầy dấu *. Các hàng giữa chỉ có hai dấu * ở hai đầu.', {
      io: [['4 5', '*****\n*   *\n*   *\n*****'], ['2 3', '***\n***'], ['3 2', '**\n**\n**', 'Chỉ có hai cột.'], ['2 2', '**\n**', 'Hình nhỏ nhất, không có phần rỗng.'], ['2 6', '******\n******', 'Chỉ có hai hàng.'], ['6 2', '**\n**\n**\n**\n**\n**', 'Chỉ có hai cột.'], ['3 3', '***\n* *\n***', 'Phần rỗng chỉ có một ô.']],
      sol: 'hang, cot = map(int, input().split())\nfor i in range(1, hang + 1):\n    if i == 1 or i == hang:\n        print("*" * cot)\n    else:\n        print("*" + " " * (cot - 2) + "*")',
      hints: ['Kiểm tra hàng đang in có phải hàng đầu hoặc hàng cuối không.', 'Hàng ở giữa: "*" + " " * (cot - 2) + "*".'],
    }),
    prog('b4-22', 'Đếm ước của một số', 'Số hoàn hảo', 'Đọc số nguyên dương n (n <= 10000). Số hoàn hảo là số bằng tổng các ước nhỏ hơn nó. In Có nếu n là số hoàn hảo, ngược lại in Không. Ví dụ 6 = 1 + 2 + 3.', 'Duyệt các số từ 1 đến n - 1, cộng những số là ước của n.', {
      io: [['6', 'Có'], ['10', 'Không'], ['28', 'Có', 'Số hoàn hảo tiếp theo.'], ['1', 'Không', 'Số 1 không có ước nào nhỏ hơn nó.'], ['8128', 'Có', 'Số lớn.'], ['2', 'Không', 'Số nguyên tố.'], ['496', 'Có', 'Số hoàn hảo có ba chữ số.'], ['12', 'Không', 'Tổng các ước lớn hơn chính nó.'], ['10000', 'Không', 'n lớn nhất theo đề.']],
      sol: 'n = int(input())\ntong = 0\nfor i in range(1, n):\n    if n % i == 0:\n        tong += i\nif tong == n:\n    print("Có")\nelse:\n    print("Không")',
      hints: ['i là ước của n khi n % i == 0.', 'Chỉ duyệt đến n - 1 để không cộng chính n.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b4-23', 'Lặp lồng nhau có điều kiện', 'Đếm cặp (a, b) thỏa điều kiện. Kết quả là gì?', 'dem = 0\nfor a in range(1, 6):\n    for b in range(a, 6):\n        if a + b == 6:\n            dem += 1\nprint(dem)', ['3', '5', '2', '6'], 'b bắt đầu từ a nên mỗi cặp chỉ được tính một lần: (1, 5), (2, 4), (3, 3).'),
    prog('b4-24', 'In hình bằng vòng lặp', 'Kim tự tháp số', 'Đọc số nguyên n (1 <= n <= 9). In kim tự tháp n dòng: dòng thứ i có n - i dấu cách, sau đó là các số từ 1 tăng đến i rồi giảm về 1, viết liền nhau.', 'Mỗi dòng có ba phần: dấu cách, phần tăng và phần giảm, mỗi phần là một vòng lặp.', {
      io: [['3', '  1\n 121\n12321'], ['1', '1'], ['5', '    1\n   121\n  12321\n 1234321\n123454321', 'Kim tự tháp cao hơn.'], ['9', '        1\n       121\n      12321\n     1234321\n    123454321\n   12345654321\n  1234567654321\n 123456787654321\n12345678987654321', 'Chiều cao lớn nhất.']],
      sol: 'n = int(input())\nfor i in range(1, n + 1):\n    print(" " * (n - i), end="")\n    for j in range(1, i + 1):\n        print(j, end="")\n    for j in range(i - 1, 0, -1):\n        print(j, end="")\n    print()',
      hints: ['In dấu cách bằng print(" " * (n - i), end="").', 'Phần giảm chạy từ i - 1 về 1: range(i - 1, 0, -1). Cuối mỗi dòng gọi print() để xuống dòng.'],
    }),
    prog('b4-25', 'Lặp lồng nhau có điều kiện', 'Mua đủ 100 con gà', 'Gà trống giá a nghìn một con, gà mái giá b nghìn một con, gà con giá 1 nghìn c con. Đọc a, b, c trên một dòng. Đếm số cách mua đúng 100 con gà hết đúng 100 nghìn đồng. Số gà con phải chia hết cho c, và được phép mua 0 con mỗi loại.', 'Chọn số gà trống và gà mái thì số gà con đã xác định, nên chỉ cần hai vòng lặp.', {
      io: [['5 3 3', '4'], ['1 1 1', '5151'], ['10 5 2', '1', 'Giá gà lớn cao hơn.'], ['7 3 5', '1', 'Gà con rất rẻ.']],
      sol: 'a, b, c = map(int, input().split())\ndem = 0\nfor trong in range(101):\n    for mai in range(101 - trong):\n        con = 100 - trong - mai\n        if con % c == 0 and trong * a + mai * b + con // c == 100:\n            dem += 1\nprint(dem)',
      hints: ['Cho số gà trống và gà mái chạy bằng hai vòng lặp, số gà con bằng 100 trừ hai số đó.', 'Tiền gà con là con // c, và phải kiểm tra con % c == 0.'],
    }),
    prog('b4-26', 'Cộng dồn trong vòng lặp lồng', 'Tổng các giai thừa', 'Đọc số nguyên dương n (n <= 20). In ra tổng 1! + 2! + ... + n!.', 'Giai thừa của i bằng giai thừa của i - 1 nhân với i, nên không cần tính lại từ đầu.', {
      io: [['3', '9'], ['1', '1'], ['5', '153', 'Tổng năm giai thừa đầu.'], ['20', '2561327494111820313', 'Kết quả lớn.']],
      sol: 'n = int(input())\ntong = 0\ngt = 1\nfor i in range(1, n + 1):\n    gt *= i\n    tong += gt\nprint(tong)',
      hints: ['Giữ giai thừa hiện tại trong một biến và nhân thêm i ở mỗi lượt.', 'Cộng giai thừa vừa tính vào tổng ngay trong cùng vòng lặp.'],
    }),
    prog('b4-27', 'Đếm đoạn liên tiếp', 'Chuỗi ngày có mưa', 'Dòng đầu là n, sau đó là n dòng, mỗi dòng là lượng mưa trong ngày (số nguyên không âm). In ra số ngày mưa liên tiếp dài nhất (ngày có lượng mưa lớn hơn 0).', 'Biến dem tăng khi trời mưa và quay về 0 khi trời tạnh, biến dai_nhat ghi lại giá trị lớn nhất của dem.', {
      io: [['6\n5\n0\n3\n8\n1\n0', '3'], ['2\n0\n0', '0'], ['4\n1\n1\n1\n1', '4', 'Ngày nào cũng mưa.'], ['5\n2\n0\n0\n4\n9', '2', 'Đoạn dài nhất nằm ở cuối.'], ['4\n9\n5\n0\n5', '2', 'Có một ngày không mưa xen giữa.']],
      sol: 'n = int(input())\ndem = 0\ndai_nhat = 0\nfor i in range(n):\n    if int(input()) > 0:\n        dem += 1\n        if dem > dai_nhat:\n            dai_nhat = dem\n    else:\n        dem = 0\nprint(dai_nhat)',
      hints: ['Dùng hai biến: số ngày mưa liên tiếp tính đến hôm nay, và kỉ lục.', 'Cập nhật kỉ lục ngay sau mỗi lần tăng, để không bỏ sót đoạn nằm ở cuối.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b4-28', 'Nhận ra quy luật', 'Đèn hành lang', 'Hành lang có n bóng đèn đang tắt, đánh số từ 1 đến n. Người thứ nhất bấm công tắc của mọi đèn, người thứ hai bấm các đèn 2, 4, 6..., người thứ k bấm các đèn chia hết cho k, cho đến người thứ n. Đọc n (n <= 10 mũ 12) và in số đèn đang sáng sau cùng.', 'Đèn số i bị bấm đúng bằng số ước của i. Chỉ số chính phương có số ước lẻ, nên đáp án là số các số chính phương không vượt quá n.', {
      io: [['10', '3'], ['1', '1'], ['25', '5', 'n là số chính phương.'], ['24', '4', 'Ngay trước một số chính phương.'], ['1000000000000', '1000000', 'n rất lớn, không thể thử từng đèn.']],
      sol: 'n = int(input())\ndem = 0\nfor i in range(1, 1000001):\n    if i * i <= n:\n        dem += 1\nprint(dem)',
      hints: ['Thử trên giấy với n = 10: những đèn nào còn sáng?', 'Đèn i sáng khi i có số ước lẻ, tức i là số chính phương. Đếm các i có i * i <= n.'],
    }),
    prog('b4-29', 'Giảm số vòng lặp', 'Bộ ba Pytago', 'Đọc số nguyên n (n <= 500). Đếm số bộ ba (a, b, c) với a < b < c <= n và a * a + b * b = c * c.', 'Ba vòng lặp sẽ quá chậm. Chỉ cần chọn a và b, rồi kiểm tra a * a + b * b có phải số chính phương không.', {
      io: [['5', '1'], ['13', '3'], ['4', '0', 'Không có bộ nào.'], ['100', '52', 'Nhiều bộ hơn.'], ['500', '386', 'Ba vòng lặp lồng nhau sẽ quá giờ.']],
      sol: 'n = int(input())\ndem = 0\nfor a in range(1, n):\n    for b in range(a + 1, n):\n        t = a * a + b * b\n        if t > n * n:\n            break\n        c = round(t ** 0.5)\n        if c * c == t:\n            dem += 1\nprint(dem)',
      hints: ['Biết a và b thì c đã xác định: c là căn bậc hai của a * a + b * b.', 'Tính c = round(t ** 0.5) rồi kiểm tra lại c * c == t. Khi t vượt quá n * n thì có thể break.'],
    }),
    prog('b4-30', 'Nhận ra quy luật', 'Chữ số cuối khác 0 của giai thừa', 'Đọc số nguyên dương n (n <= 2000). In số lượng chữ số 0 ở cuối của n! và chữ số cuối cùng khác 0 của n!, trên một dòng.', 'Mỗi chữ số 0 ở cuối do một cặp thừa số 2 và 5 tạo ra. Bỏ các cặp đó, rồi chỉ giữ chữ số cuối khi nhân tiếp.', {
      io: [['5', '1 2'], ['10', '2 8'], ['1', '0 1'], ['25', '6 4', 'Số 25 chứa hai thừa số 5.'], ['2000', '499 8', 'n lớn nhất.']],
      sol: 'n = int(input())\nhai = 0\nnam = 0\ncuoi = 1\nfor i in range(1, n + 1):\n    x = i\n    while x % 2 == 0:\n        x //= 2\n        hai += 1\n    while x % 5 == 0:\n        x //= 5\n        nam += 1\n    cuoi = cuoi * x % 10\nfor i in range(hai - nam):\n    cuoi = cuoi * 2 % 10\nprint(nam, cuoi)',
      hints: ['Đếm số thừa số 5 và số thừa số 2 trong tích. Số chữ số 0 ở cuối bằng số thừa số 5.', 'Nhân phần còn lại của mỗi số (đã bỏ hết 2 và 5), chỉ giữ chữ số cuối bằng % 10, sau đó nhân bù các thừa số 2 còn dư.'],
    }),
  ]),
];
