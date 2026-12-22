import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank9: Exercise[] = [
  ...level<Exercise>(1, [
    out('b9-01', 'Dùng math.sqrt()', 'sqrt() luôn trả về số thực. Kết quả là gì?', 'import math\nprint(math.sqrt(25))', ['5.0', '5', '625', '12.5'], 'Căn bậc hai của 25 là 5, viết ở dạng số thực là 5.0.'),
    quiz('b9-02', 'Cách nhập thư viện', 'Dòng nào phải có trước khi gọi math.sqrt(9)?', ['import math', 'import sqrt', 'use math', 'math.import()'], 'import math nhập cả thư viện, sau đó gọi hàm qua tên math.'),
    fill('b9-03', 'Dùng math.pi', 'Điền tên hằng số để in ra số pi làm tròn 2 chữ số:', 'import math\nprint(round(math.{{0}}, 2))', ['pi', 'PI', 'e', 'sqrt'], 'Hằng số pi trong thư viện math viết bằng chữ thường. math.e là một hằng số khác.'),
    tokens('b9-04', 'Nhập riêng từng hàm', 'Ghép câu lệnh chỉ nhập hàm randint từ thư viện random:', ['from', 'random', 'import', 'randint'], ['include', 'random.randint', 'use'], 'from <thư viện> import <tên hàm>. Sau đó gọi thẳng randint(...).'),
    prog('b9-05', 'Dùng math.sqrt()', 'Cạnh hình vuông', 'Đọc diện tích hình vuông (số thực). In độ dài cạnh, làm tròn 2 chữ số thập phân.', 'Cạnh hình vuông là căn bậc hai của diện tích.', {
      io: [['49', '7.0'], ['2', '1.41'], ['12.25', '3.5', 'Diện tích có phần thập phân.'], ['0', '0.0', 'Diện tích bằng 0.'], ['0.25', '0.5', 'Diện tích nhỏ hơn 1.'], ['1', '1.0', 'Diện tích bằng 1.']],
      start: 'import math\ns = float(input())\n',
      sol: 'import math\ns = float(input())\nprint(round(math.sqrt(s), 2))',
      hints: ['Dùng math.sqrt(s).', 'Làm tròn bằng round(..., 2).'],
    }),
    prog('b9-06', 'Dùng math.pi', 'Chu vi bánh xe', 'Đọc đường kính bánh xe theo cm (số thực). In quãng đường xe đi được khi bánh xe lăn một vòng, làm tròn 1 chữ số thập phân.', 'Lăn một vòng thì đi được đúng bằng chu vi: pi nhân đường kính.', {
      io: [['70', '219.9'], ['10', '31.4'], ['0.5', '1.6', 'Bánh xe rất nhỏ.'], ['26', '81.7', 'Đường kính khác ví dụ.'], ['1', '3.1', 'Đường kính bằng 1.']],
      start: 'import math\nd = float(input())\n',
      sol: 'import math\nd = float(input())\nprint(round(math.pi * d, 1))',
      hints: ['Chu vi hình tròn bằng pi nhân đường kính.', 'Hằng số pi là math.pi.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b9-07', 'floor(), ceil() và round()', 'Ba hàm làm tròn theo ba cách khác nhau. Kết quả là gì?', 'import math\nx = 4.3\nprint(math.floor(x), math.ceil(x), round(x))', ['4 5 4', '4 4 4', '5 5 4', '4 5 5'], 'floor làm tròn xuống, ceil làm tròn lên, round làm tròn tới số gần nhất.'),
    out('b9-08', 'Ước chung lớn nhất và bội chung nhỏ nhất', 'Kết quả là gì?', 'import math\nprint(math.gcd(12, 18), math.lcm(4, 6))', ['6 12', '6 24', '2 12', '36 2'], 'Ước chung lớn nhất của 12 và 18 là 6. Bội chung nhỏ nhất của 4 và 6 là 12.'),
    bug('b9-09', 'Quên tên thư viện', 'Chương trình dừng ở dòng 2. Chọn cách sửa:', 'import math\nprint(ceil(3.2))', 2, ["NameError: name 'ceil' is not defined", 'Khi dùng import math thì phải gọi hàm kèm tên thư viện.'], ['print(math.ceil(3.2))', 'print(ceil.math(3.2))', 'print(math(ceil, 3.2))', 'print(round(3.2))'], '4', 'Viết math.ceil(...), hoặc đổi dòng 1 thành from math import ceil.'),
    fill('b9-10', 'Làm tròn lên', 'Có 50 học sinh, mỗi xe chở 16 em. Điền hàm để tính đúng số xe ít nhất là 4:', 'import math\nprint(math.{{0}}(50 / 16))', ['ceil', 'floor', 'sqrt', 'trunc'], '50 / 16 = 3.125. Ba xe không đủ chỗ nên phải làm tròn lên thành 4.'),
    quiz('b9-11', 'Khoảng giá trị của randint()', 'random.randint(1, 6) có thể trả về những số nào?', ['1, 2, 3, 4, 5, 6', '1, 2, 3, 4, 5', '0, 1, 2, 3, 4, 5', 'Mọi số thực từ 1 đến 6'], 'Khác với range(), randint() lấy cả hai đầu.'),
    prog('b9-12', 'Dùng math.gcd()', 'Chia phần quà', 'Có a quyển vở và b cây bút. Cần chia thành nhiều phần quà nhất, các phần giống hệt nhau và không thừa món nào. Đọc a, b trên một dòng. In số phần, số vở mỗi phần, số bút mỗi phần trên một dòng.', 'Số phần nhiều nhất là ước chung lớn nhất của a và b.', {
      io: [['24 36', '12 2 3'], ['7 5', '1 7 5'], ['10 10', '10 1 1', 'Hai loại bằng nhau.'], ['1000000 750000', '250000 4 3', 'Số lớn.'], ['7 7', '7 1 1', 'Số vở bằng số bút.'], ['5 9', '1 5 9', 'Chỉ chia được một phần quà.'], ['30 10', '10 3 1', 'Số vở là bội của số bút.'], ['10 30', '10 1 3', 'Số bút là bội của số vở.'], ['1 8', '1 1 8', 'Chỉ có một quyển vở.']],
      sol: 'import math\na, b = map(int, input().split())\ng = math.gcd(a, b)\nprint(g, a // g, b // g)',
      hints: ['Số phần phải là ước của cả a và b.', 'math.gcd(a, b) cho ước chung lớn nhất.'],
    }),
    prog('b9-13', 'Căn bậc hai nguyên', 'Kiểm tra số chính phương', 'Đọc số nguyên không âm n (đến 10 mũ 18). In Có nếu n là bình phương của một số nguyên, ngược lại in Không.', 'math.isqrt() tính chính xác trên số nguyên, còn math.sqrt() có thể sai với số rất lớn.', {
      io: [['144', 'Có'], ['50', 'Không'], ['0', 'Có', 'Số 0 là bình phương của 0.'], ['999999998000000001', 'Có', 'Số rất lớn.'], ['999999999999999999', 'Không', 'Gần một số chính phương.'], ['1', 'Có', 'Số 1.'], ['2', 'Không', 'Số nhỏ không phải số chính phương.'], ['8', 'Không', 'Số 8 không phải số chính phương.'], ['1000000000000000000', 'Có', 'Số lớn nhất theo đề.']],
      sol: 'import math\nn = int(input())\nr = math.isqrt(n)\nif r * r == n:\n    print("Có")\nelse:\n    print("Không")',
      hints: ['Lấy r = math.isqrt(n).', 'So sánh r * r với n.'],
    }),
    prog('b9-14', 'Làm tròn lên', 'Sơn tường', 'Đọc ba số thực trên một dòng: chiều dài, chiều cao bức tường (m) và diện tích mà một hộp sơn phủ được (mét vuông). In số hộp sơn ít nhất cần mua.', 'Phần lẻ vẫn phải mua trọn một hộp nên dùng math.ceil().', {
      io: [['10 3 8', '4'], ['4 2 8', '1'], ['5 2.5 4', '4', 'Phép chia bị lẻ.'], ['1 1 100', '1', 'Tường rất nhỏ.'], ['10 3 7.5', '4', 'Diện tích chia vừa hết.'], ['1 1 50', '1', 'Tường rất nhỏ vẫn cần một hộp.'], ['2.5 4 3', '4', 'Chiều dài có phần thập phân.'], ['8 2.5 1', '20', 'Hộp sơn phủ được 1 mét vuông.'], ['10 3 30', '1', 'Vừa đúng một hộp.']],
      sol: 'import math\ndai, cao, phu = map(float, input().split())\nprint(math.ceil(dai * cao / phu))',
      hints: ['Tính diện tích tường rồi chia cho diện tích một hộp phủ được.', 'Làm tròn lên bằng math.ceil().'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b9-15', 'Làm tròn số âm', 'floor() làm tròn về phía số nhỏ hơn, int() bỏ phần thập phân. Kết quả là gì?', 'import math\nprint(math.floor(-2.7), math.ceil(-2.7), int(-2.7))', ['-3 -2 -2', '-2 -3 -2', '-3 -2 -3', '-2 -2 -2'], 'Trên trục số, -3 nằm bên trái -2.7 nên floor cho -3. int() luôn cắt về phía 0.'),
    quiz('b9-16', 'Tạo số ngẫu nhiên chẵn', 'Biểu thức nào luôn cho một số chẵn ngẫu nhiên từ 2 đến 20?', ['random.randint(1, 10) * 2', 'random.randint(2, 20)', 'random.randint(1, 20) * 2', 'random.randint(2, 20) // 2'], 'Chọn ngẫu nhiên từ 1 đến 10 rồi nhân 2 thì được các số chẵn từ 2 đến 20.'),
    fill('b9-17', 'Góc tính bằng radian', 'Hàm sin() nhận góc theo radian. Điền hàm đổi 30 độ sang radian để in ra 0.5:', 'import math\nprint(round(math.sin(math.{{0}}(30)), 2))', ['radians', 'degrees', 'cos', 'floor'], 'math.radians() đổi độ sang radian. math.degrees() đổi theo chiều ngược lại.'),
    order('b9-18', 'Khoảng cách hai điểm', 'Đề cho sẵn tọa độ x1, y1, x2, y2. Sắp xếp để in khoảng cách 5.0:', 'import math\ndx = x1 - x2\nd = math.sqrt(dx ** 2 + (y1 - y2) ** 2)\nprint(d)', '5.0', 'Nhập thư viện và tính dx trước khi dùng chúng trong công thức.', { verify: { before: 'x1, y1, x2, y2 = 1, 1, 4, 5' }, alsoOk: [[2, 1, 3, 4]] }),
    prog('b9-19', 'Dùng thư viện math trong hàm', 'Diện tích tam giác theo ba cạnh', 'Viết hàm dien_tich(a, b, c) trả về diện tích tam giác có ba cạnh a, b, c, làm tròn 2 chữ số thập phân. Nếu ba số không tạo thành tam giác thì trả về 0. Công thức Hê-rông: với p là nửa chu vi, diện tích bằng căn bậc hai của p(p - a)(p - b)(p - c).', 'Kiểm tra điều kiện tam giác trước, nếu không biểu thức dưới căn có thể âm và gây lỗi.', {
      fn: [['dien_tich(3, 4, 5)', '6.0'], ['dien_tich(1, 2, 3)', '0'], ['dien_tich(2, 2, 2)', '1.73', 'Tam giác đều.'], ['dien_tich(10, 1, 1)', '0', 'Không tạo thành tam giác.'], ['dien_tich(1, 3, 2)', '0', 'Cạnh dài nhất đứng giữa.'], ['dien_tich(3, 1, 2)', '0', 'Cạnh dài nhất đứng đầu.'], ['dien_tich(1, 1, 5)', '0', 'Cạnh thứ ba quá dài.'], ['dien_tich(5, 1, 1)', '0', 'Cạnh thứ nhất quá dài.'], ['dien_tich(1, 5, 1)', '0', 'Cạnh thứ hai quá dài.'], ['dien_tich(5, 5, 5)', '10.83', 'Tam giác đều.'], ['dien_tich(2.5, 2.5, 3)', '3.0', 'Cạnh có phần thập phân.'], ['dien_tich(13, 5, 12)', '30.0', 'Tam giác vuông, cạnh huyền đứng đầu.']],
      start: 'import math\n\ndef dien_tich(a, b, c):\n    # Viết code ở đây\n    pass\n',
      sol: 'import math\n\ndef dien_tich(a, b, c):\n    if a + b <= c or a + c <= b or b + c <= a:\n        return 0\n    p = (a + b + c) / 2\n    return round(math.sqrt(p * (p - a) * (p - b) * (p - c)), 2)',
      hints: ['Ba số không tạo thành tam giác khi tổng hai số nhỏ hơn hoặc bằng số còn lại.', 'p = (a + b + c) / 2 rồi áp dụng công thức.'],
    }),
    prog('b9-20', 'Ước chung và bội chung', 'Hai chuyến xe cùng xuất bến', 'Ở bến xe, tuyến A cứ a phút có một chuyến, tuyến B cứ b phút có một chuyến, tuyến C cứ c phút có một chuyến. Cả ba tuyến cùng xuất bến lúc 6 giờ 0 phút. Đọc a, b, c trên một dòng, in thời điểm gần nhất sau đó cả ba tuyến lại cùng xuất bến, dạng giờ và phút trên một dòng (giả sử vẫn trong ngày).', 'Khoảng thời gian cần tìm là bội chung nhỏ nhất của ba số.', {
      io: [['10 15 20', '7 0'], ['7 7 7', '6 7'], ['12 18 30', '9 0', 'Ba chu kì khác nhau.'], ['60 45 90', '9 0', 'Chu kì dài.'], ['1 1 1', '6 1', 'Phút nào cũng có xe.'], ['4 6 9', '6 36', 'Bội chung nhỏ nhất không phải là tích.'], ['30 45 60', '9 0', 'Gặp nhau sau nhiều giờ.'], ['59 59 59', '6 59', 'Gặp lại khi chưa sang giờ mới.'], ['5 10 20', '6 20', 'Tuyến C là bội của hai tuyến kia.'], ['20 24 9', '12 0', 'Gặp nhau vào giờ tròn.']],
      sol: 'import math\na, b, c = map(int, input().split())\nphut = 6 * 60 + math.lcm(a, b, c)\nprint(phut // 60, phut % 60)',
      hints: ['Dùng math.lcm(a, b, c).', 'Đổi 6 giờ ra phút, cộng thêm rồi đổi lại ra giờ và phút.'],
    }),
    prog('b9-21', 'Số ngẫu nhiên có kiểm soát', 'Thống kê xúc xắc', 'Viết hàm tung(n, hat_giong) mô phỏng tung xúc xắc n lần và trả về danh sách 6 số: số lần xuất hiện của mặt 1 đến mặt 6. Đầu hàm gọi random.seed(hat_giong) để mỗi lần chạy cho cùng một dãy số, sau đó mỗi lần tung gọi random.randint(1, 6) đúng một lần.', 'random.seed() giúp kết quả ngẫu nhiên lặp lại được, rất tiện khi kiểm tra chương trình.', {
      fn: [['sum(tung(1000, 7))', '1000'], ['len(tung(10, 1))', '6'], ['tung(0, 3)', '[0, 0, 0, 0, 0, 0]', 'Không tung lần nào.'], ['min(tung(6000, 5)) > 800', 'True', 'Các mặt phải xuất hiện gần đều nhau.'], ['tung(50, 9) == tung(50, 9)', 'True', 'Cùng hạt giống thì cùng kết quả.'], ['tung(0, 1)', '[0, 0, 0, 0, 0, 0]', 'Không tung lần nào.'], ['tung(1, 5)', '[0, 0, 0, 0, 1, 0]', 'Chỉ tung một lần.'], ['tung(6, 2)', '[3, 1, 1, 0, 0, 1]', 'Tung ít lần, có mặt không xuất hiện.'], ['tung(600, 2026)', '[96, 84, 101, 101, 116, 102]', 'Kết quả phải đúng từng mặt với hạt giống cho trước.']],
      start: 'import random\n\ndef tung(n, hat_giong):\n    random.seed(hat_giong)\n    # Viết tiếp ở đây\n    pass\n',
      sol: 'import random\n\ndef tung(n, hat_giong):\n    random.seed(hat_giong)\n    dem = [0] * 6\n    for i in range(n):\n        dem[random.randint(1, 6) - 1] += 1\n    return dem',
      hints: ['Tạo danh sách dem gồm 6 số 0.', 'Mặt k được đếm ở chỉ số k - 1.'],
    }),
    prog('b9-22', 'Lũy thừa và logarit', 'Số chữ số của lũy thừa', 'Viết hàm so_chu_so(a, b) trả về số chữ số của a mũ b (2 <= a <= 10 mũ 6, 1 <= b <= 1000). Có thể tính trực tiếp vì số nguyên trong Python không giới hạn độ lớn.', 'Đổi a ** b sang xâu rồi lấy độ dài. Với số mũ lớn hơn nhiều, người ta dùng math.log10.', {
      fn: [['so_chu_so(2, 10)', '4'], ['so_chu_so(10, 3)', '4'], ['so_chu_so(2, 100)', '31', 'Số có vài chục chữ số.'], ['so_chu_so(999999, 1000)', '6000', 'Số có hàng nghìn chữ số.'], ['so_chu_so(2, 1)', '1', 'Lũy thừa bậc 1.'], ['so_chu_so(10, 1)', '2', 'Số 10 có hai chữ số.'], ['so_chu_so(10, 5)', '6', 'Lũy thừa của 10.'], ['so_chu_so(99, 2)', '4', 'Số có hai chữ số bình phương lên.'], ['so_chu_so(9, 1)', '1', 'Số có một chữ số.'], ['so_chu_so(3, 9)', '5', 'Kết quả sát một lũy thừa của 10.'], ['so_chu_so(1000000, 1000)', '6001', 'a và b đều lớn nhất theo đề.'], ['so_chu_so(2, 1000)', '302', 'Số mũ lớn nhất theo đề.']],
      sol: 'import math\n\ndef so_chu_so(a, b):\n    n = a ** b\n    k = int(b * math.log10(a))\n    while 10 ** k <= n:\n        k += 1\n    while k > 0 and 10 ** (k - 1) > n:\n        k -= 1\n    return k',
      hints: ['Cách ngắn nhất: len(str(a ** b)).', 'Python chỉ cho đổi số có tối đa 4300 chữ số sang xâu. Với số lớn hơn, ước lượng bằng int(b * math.log10(a)) + 1 rồi kiểm tra lại với lũy thừa của 10.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b9-23', 'Kết hợp các hàm trong math', 'Tính lần lượt từng phần. Kết quả là gì?', 'import math\na = math.isqrt(50)\nb = math.factorial(4) // math.comb(4, 2)\nprint(a + b, math.gcd(a * b, 21))', ['11 7', '11 1', '12 7', '10 21'], 'isqrt(50) = 7. 4! = 24, C(4, 2) = 6 nên b = 4. Tổng là 11, và gcd(28, 21) = 7.'),
    prog('b9-24', 'Ước chung và bội chung', 'Cộng hai phân số', 'Đọc hai phân số, mỗi phân số một dòng gồm tử và mẫu (số nguyên, mẫu dương). In tử và mẫu của tổng ở dạng tối giản trên một dòng. Nếu tổng là 0 thì in 0 1.', 'Quy đồng, cộng tử rồi chia cả tử và mẫu cho ước chung lớn nhất. math.gcd luôn trả về số không âm nên mẫu vẫn dương.', {
      io: [['1 2\n1 3', '5 6'], ['1 4\n1 4', '1 2'], ['-1 2\n1 2', '0 1'], ['-5 6\n1 3', '-1 2', 'Tổng âm.'], ['7 1\n3 1', '10 1', 'Hai số nguyên.']],
      sol: 'import math\na, b = map(int, input().split())\nc, d = map(int, input().split())\ntu = a * d + c * b\nmau = b * d\ng = math.gcd(tu, mau)\nprint(tu // g, mau // g)',
      hints: ['Tử của tổng là a * d + c * b, mẫu là b * d.', 'Khi tử bằng 0, math.gcd(0, mau) bằng mau nên kết quả tự thành 0 1.'],
    }),
    prog('b9-25', 'Chia lấy dư và lịch', 'Ngày thứ mấy của tuần', 'Ngày 1 tháng 1 năm 1 (theo lịch Gregory) là thứ Hai. Viết hàm thu(ngay, thang, nam) trả về số từ 2 đến 8 cho biết thứ của ngày đó (8 là Chủ nhật). Không dùng thư viện datetime.', 'Đếm số ngày đã trôi qua từ mốc rồi lấy dư cho 7. Số năm nhuận trước năm y là y // 4 - y // 100 + y // 400 tính cho y - 1.', {
      fn: [['thu(1, 1, 1)', '2'], ['thu(20, 11, 2026)', '6'], ['thu(29, 2, 2024)', '5', 'Ngày nhuận.'], ['thu(31, 12, 1999)', '6', 'Ngày cuối năm.'], ['thu(1, 3, 1900)', '5', 'Năm 1900 không nhuận.'], ['thu(3, 7, 928)', '7', 'Ngày sau tháng 2 của năm nhuận.'], ['thu(8, 3, 1200)', '4', 'Năm chia hết cho 400 là năm nhuận.'], ['thu(18, 1, 801)', '5', 'Đã qua nhiều thế kỉ.'], ['thu(28, 2, 2023)', '3', 'Cuối tháng 2 của năm thường.'], ['thu(1, 3, 2024)', '6', 'Ngày ngay sau 29 tháng 2.'], ['thu(31, 12, 9999)', '6', 'Năm rất lớn.'], ['thu(4, 1, 2026)', '8', 'Ngày Chủ nhật phải trả về 8.'], ['thu(5, 1, 2026)', '2', 'Ngày thứ Hai phải trả về 2.']],
      sol: 'def thu(ngay, thang, nam):\n    so_ngay = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]\n    if nam % 400 == 0 or (nam % 4 == 0 and nam % 100 != 0):\n        so_ngay[1] = 29\n    y = nam - 1\n    tong = y * 365 + y // 4 - y // 100 + y // 400\n    tong += sum(so_ngay[:thang - 1]) + ngay - 1\n    return tong % 7 + 2',
      rules: [["not imports('datetime', 'calendar', 'time')", 'Đề yêu cầu không dùng thư viện datetime.']],
      hints: ['Số ngày từ mốc đến trước năm nay là (nam - 1) * 365 cộng số năm nhuận đã qua.', 'Cộng thêm số ngày của các tháng trước và ngay - 1, lấy % 7 rồi cộng 2.'],
    }),
    prog('b9-26', 'Phương trình và số thực', 'Tìm nghiệm bằng chia đôi', 'Hàm f(x) = x mũ 3 + x tăng trên toàn trục số. Viết hàm nghiem(c) trả về số thực x sao cho x mũ 3 + x = c (0 <= c <= 10 mũ 6), làm tròn 4 chữ số thập phân.', 'Chia đôi khoảng chứa nghiệm khoảng 100 lần thì sai số nhỏ hơn rất nhiều so với yêu cầu.', {
      fn: [['nghiem(2)', '1.0'], ['nghiem(10)', '2.0'], ['nghiem(0)', '0.0', 'Nghiệm bằng 0.'], ['nghiem(1)', '0.6823', 'Nghiệm không phải số nguyên.'], ['nghiem(1000000)', '99.9967', 'c lớn nhất.']],
      sol: 'def nghiem(c):\n    trai = 0.0\n    phai = 100.0\n    for i in range(100):\n        giua = (trai + phai) / 2\n        if giua ** 3 + giua < c:\n            trai = giua\n        else:\n            phai = giua\n    return round(phai, 4)',
      hints: ['Nghiệm nằm trong khoảng từ 0 đến 100 vì 100 mũ 3 đã là 10 mũ 6.', 'Xét điểm giữa: nếu f(giữa) nhỏ hơn c thì nghiệm ở nửa bên phải. Lặp 100 lần.'],
    }),
    prog('b9-27', 'Đếm số chính phương', 'Số chính phương trong đoạn', 'Viết hàm dem(a, b) trả về số lượng số chính phương trong đoạn từ a đến b (0 <= a <= b <= 10 mũ 18).', 'Số chính phương không vượt quá x có isqrt(x) + 1 số (tính cả 0). Lấy hiệu hai giá trị, không duyệt từng số.', {
      fn: [['dem(1, 10)', '3'], ['dem(5, 8)', '0'], ['dem(0, 0)', '1', 'Đoạn chỉ có số 0.'], ['dem(16, 16)', '1', 'Đoạn chỉ có một số chính phương.'], ['dem(0, 1000000000000000000)', '1000000001', 'Đoạn rất dài.'], ['dem(0, 999999999999999999)', '1000000000', 'Số 10 ** 18 - 1 sát dưới một số chính phương, căn số thực bị làm tròn lên.'], ['dem(1, 999999999999999999)', '999999999', 'Đoạn dừng ngay trước số chính phương 10 ** 18.'], ['dem(1000000000000000000, 1000000000000000000)', '1', 'Đoạn chỉ có một số, là số chính phương rất lớn.']],
      sol: 'import math\n\ndef dem(a, b):\n    if a == 0:\n        return math.isqrt(b) + 1\n    return math.isqrt(b) - math.isqrt(a - 1)',
      hints: ['Đếm số chính phương dương không vượt quá x bằng math.isqrt(x).', 'Đáp án là isqrt(b) - isqrt(a - 1), cần xử lí riêng a = 0.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b9-28', 'Ước chung và bội chung', 'Đếm cặp nguyên tố cùng nhau', 'Viết hàm dem_cap(n) trả về số cặp (a, b) với 1 <= a < b <= n và ước chung lớn nhất của a và b bằng 1. Biết n <= 100000, nên thử mọi cặp sẽ quá chậm.', 'Với mỗi b, số các a nhỏ hơn b và nguyên tố cùng nhau với b là giá trị phi hàm Euler của b. Tính phi cho mọi số cùng lúc bằng cách làm giống sàng nguyên tố.', {
      fn: [['dem_cap(4)', '5'], ['dem_cap(2)', '1'], ['dem_cap(1)', '0', 'Không có cặp nào.'], ['dem_cap(10)', '31', 'Kiểm tra bằng tay được.'], ['dem_cap(5)', '9', 'n là số nguyên tố nhỏ.'], ['dem_cap(12)', '45', 'n có nhiều ước.']],
      large: [['dem_cap(100000)', '3039650753', 'n lớn nhất.']],
      sol: 'def dem_cap(n):\n    phi = list(range(n + 1))\n    for p in range(2, n + 1):\n        if phi[p] == p:\n            for k in range(p, n + 1, p):\n                phi[k] -= phi[k] // p\n    return sum(phi[2:])',
      hints: ['Nhóm theo b: cần biết có bao nhiêu a < b mà gcd(a, b) = 1.', 'Đặt phi[k] = k. Với mỗi số nguyên tố p, trừ đi phi[k] // p ở mọi bội k của p. Số p là nguyên tố khi phi[p] vẫn bằng p lúc xét tới.'],
    }),
    prog('b9-29', 'Số học và lấy dư', 'Nghịch đảo theo số dư', 'Viết hàm nghich_dao(a, m) trả về số x nhỏ nhất (1 <= x < m) sao cho a * x chia m dư 1, hoặc trả về -1 nếu không có. Biết 1 <= a < m <= 10 mũ 18, m >= 2.', 'x tồn tại khi a và m nguyên tố cùng nhau. Thuật toán Ơ-clit mở rộng tìm được x trong vài chục bước.', {
      fn: [['nghich_dao(3, 7)', '5'], ['nghich_dao(2, 4)', '-1'], ['nghich_dao(1, 2)', '1', 'm nhỏ nhất.'], ['nghich_dao(123456789, 1000000007)', '18633540', 'm là số nguyên tố lớn.'], ['nghich_dao(999999999999999989, 1000000000000000000)', '90909090909090909', 'Số rất lớn, không thể thử lần lượt.']],
      sol: 'def nghich_dao(a, m):\n    r0, r1 = m, a\n    x0, x1 = 0, 1\n    while r1 > 0:\n        q = r0 // r1\n        r0, r1 = r1, r0 - q * r1\n        x0, x1 = x1, x0 - q * x1\n    if r0 != 1:\n        return -1\n    return x0 % m',
      hints: ['Chạy thuật toán Ơ-clit với m và a, đồng thời giữ hệ số x sao cho mỗi số dư bằng a * x (bỏ qua bội của m).', 'Mỗi bước: q = r0 // r1, cập nhật cả cặp số dư và cặp hệ số theo cùng một công thức. Cuối cùng lấy x % m.'],
    }),
    prog('b9-30', 'Căn bậc hai nguyên', 'Đếm điểm nguyên trong hình tròn', 'Viết hàm diem_nguyen(r) trả về số điểm (x, y) có tọa độ nguyên nằm trong hoặc trên đường tròn tâm (0, 0) bán kính r, với r nguyên và 0 <= r <= 200000. Kết quả này chia cho r * r sẽ rất gần số pi.', 'Với mỗi x, giá trị y lớn nhất là isqrt(r * r - x * x), nên chỉ cần một vòng lặp thay vì hai.', {
      fn: [['diem_nguyen(1)', '5'], ['diem_nguyen(2)', '13'], ['diem_nguyen(0)', '1', 'Chỉ có gốc tọa độ.'], ['diem_nguyen(5)', '81', 'Có điểm nằm đúng trên đường tròn.']],
      large: [['diem_nguyen(200000)', '125663704421', 'Bán kính lớn nhất.']],
      sol: 'import math\n\ndef diem_nguyen(r):\n    tong = 2 * r + 1\n    for x in range(1, r + 1):\n        tong += 2 * (2 * math.isqrt(r * r - x * x) + 1)\n    return tong',
      hints: ['Cố định x, các y hợp lệ chạy từ -k đến k với k = isqrt(r * r - x * x), tức là có 2 * k + 1 giá trị.', 'x và -x cho số điểm như nhau, nên chỉ cần duyệt x dương rồi nhân đôi, cộng thêm cột x = 0.'],
    }),
  ]),
];
