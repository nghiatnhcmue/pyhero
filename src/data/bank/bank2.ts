import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank2: Exercise[] = [
  ...level<Exercise>(1, [
    out('b2-01', 'Phép chia lấy nguyên và lấy dư', 'Kết quả in ra là gì?', 'print(17 // 5, 17 % 5)', ['3 2', '3.4 2', '2 3', '3 5'], '17 = 5 * 3 + 2, nên thương là 3 và số dư là 2.'),
    quiz('b2-02', 'Bốn kiểu dữ liệu cơ bản', 'Giá trị "2026" (có dấu nháy) thuộc kiểu dữ liệu nào?', ['str', 'int', 'float', 'bool'], 'Cứ đặt trong dấu nháy thì là xâu (str), dù bên trong toàn chữ số.'),
    fill('b2-03', 'Đọc số nguyên rồi tính', 'Người dùng nhập 15. Điền để chương trình in ra 16:', 'tuoi = {{0}}(input())\nprint(tuoi + 1)', ['int', 'str', 'print', 'input'], 'input() trả về xâu, phải đổi sang số nguyên bằng int() thì mới cộng với 1 được.', { stdin: '15' }),
    tokens('b2-04', 'Phép lũy thừa', 'Ghép lệnh in ra 2 mũ 10:', ['print', '(', '2', '**', '10', ')'], ['^', '*'], 'Lũy thừa trong Python viết bằng hai dấu sao **. Dấu ^ có nghĩa khác.'),
    prog('b2-05', 'Đọc số nguyên rồi tính', 'Năm sau bao nhiêu tuổi', 'Đọc vào tuổi của bạn (số nguyên). In ra tuổi của bạn vào năm sau.', 'Đổi dữ liệu nhập sang số nguyên rồi cộng 1.', {
      io: [['15', '16'], ['9', '10'], ['99', '100', 'Thử với số có hai chữ số.']],
      start: 'tuoi = int(input())\n# In tuổi của năm sau\n',
      sol: 'tuoi = int(input())\nprint(tuoi + 1)',
      hints: ['Biến tuoi đã là số nguyên.', 'In giá trị tuoi + 1.'],
    }),
    prog('b2-06', 'Đọc nhiều dòng dữ liệu', 'Diện tích khu vườn', 'Đọc chiều dài và chiều rộng (số nguyên), mỗi số một dòng. In ra diện tích hình chữ nhật.', 'Mỗi lệnh input() đọc một dòng.', {
      io: [['5\n3', '15'], ['12\n10', '120'], ['7\n7', '49', 'Hình vuông cũng là hình chữ nhật.']],
      start: 'dai = int(input())\n',
      sol: 'dai = int(input())\nrong = int(input())\nprint(dai * rong)',
      hints: ['Cần thêm một lệnh input() để đọc chiều rộng.', 'Diện tích bằng dài nhân rộng.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b2-07', 'Kiểu của phép chia /', 'Phép chia / luôn cho ra số thực. Kết quả là gì?', 'print(10 / 2)\nprint(10 // 2)', ['5.0\n5', '5\n5', '5.0\n5.0', '5\n5.0'], 'Dấu / cho số thực 5.0 kể cả khi chia hết, dấu // cho số nguyên 5.'),
    out('b2-08', 'Độ ưu tiên phép toán', 'Python tính phép nào trước?', 'print(2 + 3 * 4 ** 2 // 6)', ['10', '13', '80', '8'], '4 ** 2 = 16, rồi 3 * 16 = 48, 48 // 6 = 8, cuối cùng 2 + 8 = 10.'),
    bug('b2-09', 'Nối xâu với số', 'Chương trình báo lỗi ở dòng 2. Chọn cách sửa:', 'diem = 9\nprint("Điểm: " + diem)', 2, ['TypeError', 'Dấu + không nối trực tiếp xâu với số nguyên.'], ['print("Điểm: " + str(diem))', 'print("Điểm: " + int(diem))', 'print("Điểm: " * diem)', 'print(int("Điểm: ") + diem)'], 'Điểm: 9', 'Đổi số sang xâu bằng str() trước khi nối, hoặc dùng dấu phẩy trong print().'),
    fill('b2-10', 'Nhập nhiều số trên một dòng', 'Người dùng nhập 4 6 trên cùng một dòng. Điền để in ra 10:', 'a, b = map(int, input().{{0}}())\nprint(a + b)', ['split', 'strip', 'join', 'int'], 'split() tách dòng thành các phần theo dấu cách, map(int, ...) đổi từng phần sang số nguyên.', { stdin: '4 6' }),
    quiz('b2-11', 'Kiểu dữ liệu của input()', 'Chương trình có dòng x = input(). Người dùng gõ 7 rồi nhấn Enter. Biểu thức x * 3 cho kết quả gì?', ["'777'", '21', '73', 'Báo lỗi'], "x là xâu '7'. Nhân xâu với 3 là lặp lại xâu đó ba lần."),
    prog('b2-12', 'Đổi phút sang giờ', 'Xem phim bao lâu', 'Đọc số phút của một bộ phim (số nguyên). In ra số giờ và số phút lẻ trên một dòng, cách nhau một dấu cách. Ví dụ 135 phút là 2 15.', 'Chia lấy nguyên cho 60 được số giờ, chia lấy dư được số phút lẻ.', {
      io: [['135', '2 15'], ['60', '1 0'], ['45', '0 45', 'Phim ngắn hơn một giờ.'], ['1440', '24 0', 'Đúng một ngày.'], ['0', '0 0', 'Phim dài 0 phút.'], ['59', '0 59', 'Còn một phút nữa mới đủ một giờ.'], ['61', '1 1', 'Hơn một giờ đúng một phút.']],
      sol: 'phut = int(input())\nprint(phut // 60, phut % 60)',
      hints: ['Số giờ là phut // 60.', 'Số phút lẻ là phut % 60.'],
    }),
    prog('b2-13', 'Làm tròn số thực', 'Đổi độ C sang độ F', 'Đọc nhiệt độ theo độ C (số thực). In ra nhiệt độ theo độ F, làm tròn 1 chữ số thập phân. Công thức: F = C * 9 / 5 + 32.', 'Dùng float() vì nhiệt độ có thể lẻ, và round(x, 1) để giữ một chữ số thập phân.', {
      io: [['37', '98.6'], ['0', '32.0'], ['36.6', '97.9', 'Nhiệt độ có phần thập phân.'], ['-40', '-40.0', 'Nhiệt độ âm.'], ['100', '212.0', 'Nhiệt độ nước sôi.']],
      sol: 'c = float(input())\nprint(round(c * 9 / 5 + 32, 1))',
      hints: ['Đọc số thực bằng float(input()).', 'round(gia_tri, 1) làm tròn một chữ số thập phân.'],
    }),
    prog('b2-14', 'Nhập nhiều số trên một dòng', 'Điểm trung bình ba môn', 'Đọc ba điểm (số thực) trên cùng một dòng, cách nhau dấu cách. In ra điểm trung bình, làm tròn 2 chữ số thập phân.', 'Cộng ba điểm, chia 3 rồi làm tròn.', {
      io: [['8 7.5 9', '8.17'], ['10 10 10', '10.0'], ['0 5 6.5', '3.83', 'Có một điểm bằng 0.'], ['0 0 0', '0.0', 'Cả ba môn đều 0 điểm.']],
      sol: 'a, b, c = map(float, input().split())\nprint(round((a + b + c) / 3, 2))',
      hints: ['Dùng map(float, input().split()) để nhận ba số thực.', 'Đặt tổng trong ngoặc trước khi chia 3.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b2-15', 'Tách chữ số', 'Ba phép tính này lấy ra từng chữ số của n. Kết quả là gì?', 'n = 583\nprint(n // 100, n // 10 % 10, n % 10)', ['5 8 3', '5 58 3', '5 83 3', '3 8 5'], '583 // 100 = 5; 583 // 10 = 58, lấy dư cho 10 được 8; 583 % 10 = 3.'),
    bug('b2-16', 'Đổi xâu có dấu chấm', 'Dòng 2 báo lỗi vì xâu không phải số nguyên. Cần in ra 7, sửa thế nào?', 'chuoi = "7.9"\nprint(int(chuoi))', 2, ["ValueError: invalid literal for int() with base 10: '7.9'", 'int() không đổi được xâu có dấu chấm thập phân.'], ['print(int(float(chuoi)))', 'print(float(int(chuoi)))', 'print(int("chuoi"))', 'print(round(float(chuoi)))'], '7', 'Đổi sang float trước rồi int() bỏ phần thập phân. round() sẽ cho 8, không đúng yêu cầu.'),
    fill('b2-17', 'Chữ số hàng chục', 'Điền hai phép toán để lấy chữ số hàng chục của n, kết quả là 4:', 'n = 1947\nprint(n {{0}} 10 {{1}} 10)', ['//', '%', '/', '-'], 'n // 10 bỏ chữ số hàng đơn vị, sau đó % 10 lấy chữ số cuối của phần còn lại.'),
    out('b2-18', 'Đổi số thực sang số nguyên', 'int() và round() xử lí phần thập phân khác nhau. Kết quả là gì?', 'x = 6.8\nprint(int(x), round(x), int(-x))', ['6 7 -6', '7 7 -7', '6 7 -7', '6 6 -6'], 'int() bỏ hẳn phần thập phân nên 6.8 thành 6 và -6.8 thành -6. round() làm tròn đến số nguyên gần nhất.'),
    prog('b2-19', 'Tách chữ số', 'Viết ngược số có ba chữ số', 'Đọc vào một số nguyên có đúng ba chữ số, chữ số cuối khác 0. Dùng // và % để in ra số viết theo thứ tự ngược lại.', 'Lấy riêng ba chữ số rồi ghép lại với hàng trăm, chục, đơn vị mới.', {
      io: [['123', '321'], ['908', '809'], ['555', '555', 'Ba chữ số giống nhau.'], ['101', '101', 'Chữ số hàng chục bằng 0.'], ['999', '999', 'Ba chữ số đều là 9.'], ['109', '901', 'Chữ số hàng chục bằng 0.']],
      sol: 'n = int(input())\ntram = n // 100\nchuc = n // 10 % 10\ndon_vi = n % 10\nprint(don_vi * 100 + chuc * 10 + tram)',
      rules: [["(operators('//') and operators('%')) or calls('divmod')", 'Dùng // và % để tách các chữ số.']],
      hints: ['Tách hàng trăm, hàng chục, hàng đơn vị vào ba biến.', 'Số mới bằng don_vi * 100 + chuc * 10 + tram.'],
    }),
    prog('b2-20', 'Chia lấy nguyên và lấy dư', 'Đổi tiền lẻ', 'Đọc số tiền (bội của 1000). Đổi ra nhiều tờ 50000 nhất có thể, phần còn lại đổi ra nhiều tờ 10000 nhất, phần còn lại nữa là tờ 1000. In ba số tờ trên một dòng.', 'Sau khi lấy hết tờ lớn, phần dư được chuyển sang loại tờ nhỏ hơn.', {
      io: [['87000', '1 3 7'], ['50000', '1 0 0'], ['9000', '0 0 9', 'Chỉ dùng được tờ 1000.'], ['249000', '4 4 9', 'Số tiền lớn.'], ['0', '0 0 0', 'Không có đồng nào.'], ['10000', '0 1 0', 'Đúng một tờ 10000.'], ['49000', '0 4 9', 'Vừa sát mức đổi được một tờ 50000.']],
      sol: 'tien = int(input())\nto50 = tien // 50000\ncon = tien % 50000\nto10 = con // 10000\ncon = con % 10000\nprint(to50, to10, con // 1000)',
      hints: ['Số tờ 50000 là tien // 50000, phần còn lại là tien % 50000.', 'Lặp lại cách đó với tờ 10000 trên phần còn lại.'],
    }),
    prog('b2-21', 'Tính toán với số thực', 'Chỉ số BMI', 'Dòng đầu là cân nặng (kg), dòng sau là chiều cao (m). In chỉ số BMI bằng cân nặng chia cho bình phương chiều cao, làm tròn 1 chữ số thập phân.', 'Chiều cao bình phương viết là cao ** 2.', {
      io: [['50\n1.6', '19.5'], ['68\n1.75', '22.2'], ['45.5\n1.52', '19.7', 'Cân nặng có phần thập phân.']],
      sol: 'nang = float(input())\ncao = float(input())\nprint(round(nang / cao ** 2, 1))',
      hints: ['Cả hai số đều đọc bằng float().', 'Phép ** được tính trước phép /.'],
    }),
    prog('b2-22', 'Nhập nhiều số trên một dòng', 'Chia đều chi phí', 'Một nhóm đi chơi. Dòng đầu gồm ba khoản chi (số nguyên) cách nhau dấu cách. Dòng sau là số người. In hai dòng: số tiền mỗi người góp (phần nguyên) và số tiền còn thiếu nếu mỗi người chỉ góp đúng số đó.', 'Số tiền còn thiếu chính là số dư của phép chia tổng cho số người.', {
      io: [['100000 50000 30000\n4', '45000\n0'], ['100 100 100\n7', '42\n6'], ['1 1 1\n5', '0\n3', 'Số người nhiều hơn số tiền.'], ['5000 7000 0\n1', '12000\n0', 'Chỉ có một người thì người đó trả hết.'], ['0 0 0\n3', '0\n0', 'Chuyến đi không tốn tiền.']],
      sol: 'a, b, c = map(int, input().split())\nnguoi = int(input())\ntong = a + b + c\nprint(tong // nguoi)\nprint(tong % nguoi)',
      hints: ['Dùng hai lệnh input(): dòng đầu cần split(), dòng sau thì không.', 'Dùng // cho phần mỗi người và % cho phần còn thiếu.'],
    }),
  ]),
  ...level<Exercise>(4, [
    order('b2-23', 'Làm tròn lên bằng phép chia nguyên', 'Mỗi thuyền chở 4 người. Đề cho sẵn khach = 10. Sắp xếp để in ra số thuyền ít nhất cần thuê:', 'cho = 4\nthem = cho - 1\nthuyen = (khach + them) // cho\nprint(thuyen)', '3', 'Cộng thêm cho - 1 trước khi chia nguyên thì phần lẻ được tính thành một thuyền nữa.', { verify: { before: 'khach = 10' } }),
    prog('b2-24', 'Đổi đơn vị thời gian', 'Đồng hồ sau k phút', 'Bây giờ là h giờ m phút (theo đồng hồ 24 giờ). Dòng đầu gồm h và m, dòng sau là k. In giờ và phút sau k phút nữa trên một dòng, cách nhau dấu cách.', 'Đổi hết ra phút, cộng k, lấy dư cho 1440 (số phút của một ngày) rồi đổi ngược lại.', {
      io: [['7 30\n45', '8 15'], ['23 50\n20', '0 10'], ['0 0\n1440', '0 0', 'Đúng một ngày sau.'], ['12 5\n10000', '10 45', 'Nhiều ngày sau.'], ['23 59\n1', '0 0', 'Vừa qua nửa đêm.'], ['10 30\n0', '10 30', 'Không có phút nào trôi qua.'], ['4 8\n3282', '10 50', 'k dài hơn hai ngày.'], ['0 41\n991', '17 12', 'k dài nhiều giờ và lẻ phút.']],
      sol: 'h, m = map(int, input().split())\nk = int(input())\ntong = (h * 60 + m + k) % 1440\nprint(tong // 60, tong % 60)',
      hints: ['Đổi thời điểm hiện tại ra số phút tính từ 0 giờ.', 'Một ngày có 1440 phút, dùng % 1440 để quay lại từ đầu ngày.'],
    }),
    prog('b2-25', 'Tách chữ số', 'Tổng các chữ số của số có bốn chữ số', 'Đọc vào một số nguyên có bốn chữ số. Dùng // và % để in ra tổng bốn chữ số và tích bốn chữ số, trên một dòng.', 'Mỗi lần chia nguyên cho 10, chữ số cuối cùng bị bỏ đi.', {
      io: [['1234', '10 24'], ['5011', '7 0'], ['9999', '36 6561', 'Số lớn nhất có bốn chữ số.'], ['1000', '1 0', 'Có nhiều chữ số 0.']],
      sol: 'n = int(input())\na = n // 1000\nb = n // 100 % 10\nc = n // 10 % 10\nd = n % 10\nprint(a + b + c + d, a * b * c * d)',
      hints: ['Chữ số hàng trăm là n // 100 % 10.', 'Lưu bốn chữ số vào bốn biến để dùng hai lần.'],
    }),
    prog('b2-26', 'Chia lấy nguyên và lấy dư', 'Xếp sách lên kệ', 'Có n quyển sách, mỗi ngăn xếp được k quyển. Đọc n và k trên một dòng. In ba số trên một dòng: số ngăn xếp đầy, số sách ở ngăn cuối cùng chưa đầy (0 nếu không có), và số ngăn ít nhất cần dùng.', 'Số ngăn cần dùng là phép chia làm tròn lên, tính bằng (n + k - 1) // k.', {
      io: [['23 5', '4 3 5'], ['20 5', '4 0 4'], ['3 10', '0 3 1', 'Sách chưa đầy một ngăn.'], ['1000 7', '142 6 143', 'Nhiều sách.'], ['9 1', '9 0 9', 'Mỗi ngăn chỉ xếp được một quyển.']],
      sol: 'n, k = map(int, input().split())\nprint(n // k, n % k, (n + k - 1) // k)',
      hints: ['Hai số đầu là n // k và n % k.', 'Muốn làm tròn lên, cộng thêm k - 1 vào n trước khi chia nguyên.'],
    }),
    prog('b2-27', 'Nhân xâu với số', 'Thanh tiến độ', 'Đọc hai số nguyên xong và tong trên một dòng (0 <= xong <= tong, tong > 0). In thanh tiến độ dài 10 ô: mỗi 10% hoàn thành là một dấu #, phần còn lại là dấu -, sau đó là một dấu cách và số phần trăm (bỏ phần lẻ) kèm dấu %. Ví dụ 3 trên 4 là #######--- 75%.', 'Nhân xâu với số cho phép vẽ phần đã xong và phần còn lại mà không cần vòng lặp.', {
      io: [['3 4', '#######--- 75%'], ['0 5', '---------- 0%'], ['5 5', '########## 100%', 'Đã xong hết.'], ['1 3', '###------- 33%', 'Phần trăm bị lẻ.'], ['1 1', '########## 100%', 'Chỉ có một việc và đã xong.'], ['0 1', '---------- 0%', 'Chỉ có một việc và chưa xong.']],
      sol: 'xong, tong = map(int, input().split())\nphan_tram = xong * 100 // tong\no = phan_tram // 10\nprint("#" * o + "-" * (10 - o) + " " + str(phan_tram) + "%")',
      hints: ['Số phần trăm là xong * 100 // tong.', '"#" * 7 cho ra 7 dấu # liền nhau. Nhớ đổi số phần trăm sang xâu bằng str() khi nối.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b2-28', 'Lấy dư với số âm và vòng tròn', 'Ghế trên vòng đu quay', 'Vòng đu quay có n ghế đánh số từ 1 đến n theo chiều quay. Bạn đang ở ghế số v. Nếu k dương thì đi tới k ghế, nếu k âm thì đi lùi. Đọc n, v, k trên một dòng và in số ghế bạn tới. Sau ghế n là ghế 1.', 'Đánh số lại từ 0 thì phép lấy dư xử lí được cả đi tới lẫn đi lùi, vì % của Python luôn cho kết quả không âm khi chia cho số dương.', {
      io: [['10 8 5', '3'], ['10 2 -3', '9'], ['7 7 0', '7', 'Không di chuyển.'], ['12 1 -1000', '9', 'Đi lùi rất nhiều vòng.'], ['5 5 5', '5', 'Đi đúng một vòng.']],
      sol: 'n, v, k = map(int, input().split())\nprint((v - 1 + k) % n + 1)',
      hints: ['Đổi số ghế về 0 đến n - 1 bằng cách trừ 1.', 'Tính (v - 1 + k) % n rồi cộng lại 1.'],
    }),
    prog('b2-29', 'Tính toán với số lớn', 'Trang sách', 'Một quyển sách đánh số trang từ 1 đến n, với n có đúng ba chữ số. Đọc n và in ra tổng số chữ số đã dùng để đánh số tất cả các trang.', 'Trang 1 đến 9 dùng 9 chữ số, trang 10 đến 99 dùng 180 chữ số, mỗi trang từ 100 trở đi dùng 3 chữ số.', {
      io: [['100', '192'], ['120', '252'], ['999', '2889', 'Nhiều trang nhất.'], ['365', '987', 'Trang ở giữa.']],
      sol: 'n = int(input())\nprint(9 + 90 * 2 + (n - 99) * 3)',
      hints: ['Chia các trang thành ba nhóm theo số chữ số.', 'Có 9 trang một chữ số, 90 trang hai chữ số và n - 99 trang ba chữ số.'],
    }),
    prog('b2-30', 'Công thức thay cho vòng lặp', 'Tổng các bội số', 'Đọc n và k trên một dòng (1 <= k <= n <= 10 mũ 9). In ra tổng các số chia hết cho k trong khoảng từ 1 đến n. Hãy dùng công thức, không dùng vòng lặp.', 'Các bội của k là k, 2k, ..., mk với m = n // k, nên tổng bằng k * (1 + 2 + ... + m) = k * m * (m + 1) // 2.', {
      io: [['10 3', '18'], ['100 1', '5050'], ['5 5', '5', 'Chỉ có một bội.'], ['1000000000 7', '71428571071428571', 'Số rất lớn, vòng lặp sẽ quá chậm.']],
      sol: 'n, k = map(int, input().split())\nm = n // k\nprint(k * m * (m + 1) // 2)',
      rules: [["not uses('loop') and not mentions('range')", 'Đề yêu cầu dùng công thức, không dùng vòng lặp.']],
      hints: ['Có m = n // k số chia hết cho k.', 'Đặt k ra ngoài, phần trong ngoặc là tổng 1 + 2 + ... + m = m * (m + 1) // 2.'],
    }),
  ]),
];
