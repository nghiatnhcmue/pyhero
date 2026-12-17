import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank3: Exercise[] = [
  ...level<Exercise>(1, [
    out('b3-01', 'if else cơ bản', 'Điều kiện đúng hay sai? Chương trình in gì?', 'nhiet_do = 35\nif nhiet_do > 30:\n    print("Nóng")\nelse:\n    print("Mát")', ['Nóng', 'Mát', 'Nóng\nMát', 'True'], '35 > 30 là đúng nên chỉ nhánh if được chạy.'),
    quiz('b3-02', 'Thụt lề', 'Các lệnh nằm bên trong if được viết thế nào?', ['Thụt vào 4 dấu cách so với if', 'Đặt trong ngoặc nhọn { }', 'Viết hoa chữ cái đầu', 'Thêm dấu chấm phẩy ở cuối'], 'Python dùng thụt lề để biết lệnh nào thuộc về if.'),
    fill('b3-03', 'Toán tử so sánh', 'Điền phép so sánh để in ra Đúng khi mat_khau bằng 1234:', 'mat_khau = 1234\nif mat_khau {{0}} 1234:\n    print("Đúng")\nelse:\n    print("Sai")', ['==', '!=', '>', '<'], 'Hai dấu bằng == dùng để so sánh hai giá trị có bằng nhau không.'),
    tokens('b3-04', 'Viết điều kiện if', 'Ghép dòng lệnh: nếu tuoi lớn hơn hoặc bằng 16 thì...', ['if', 'tuoi', '>=', '16', ':'], ['=>', 'then'], 'Dấu "lớn hơn hoặc bằng" viết là >=, và dòng if luôn kết thúc bằng dấu hai chấm.'),
    prog('b3-05', 'if else cơ bản', 'Đạt hay chưa đạt', 'Đọc điểm (số thực). In Đạt nếu điểm từ 5 trở lên, ngược lại in Chưa đạt.', 'Mốc 5 điểm cũng là đạt nên dùng >=.', {
      io: [['7.5', 'Đạt'], ['4', 'Chưa đạt'], ['5', 'Đạt', 'Đúng mốc 5 điểm.'], ['4.9', 'Chưa đạt', 'Ngay dưới mốc.']],
      start: 'diem = float(input())\nif diem >= 5:\n    print("Đạt")\n# Viết tiếp nhánh còn lại\n',
      sol: 'diem = float(input())\nif diem >= 5:\n    print("Đạt")\nelse:\n    print("Chưa đạt")',
      hints: ['Nhánh còn lại viết bằng else: (có dấu hai chấm).', 'Lệnh print trong else cũng thụt vào 4 dấu cách.'],
    }),
    prog('b3-06', 'if else cơ bản', 'Số lớn hơn', 'Đọc hai số nguyên, mỗi số một dòng. In ra số lớn hơn. Nếu bằng nhau thì in một trong hai số.', 'So sánh a với b rồi in số phù hợp.', {
      io: [['3\n8', '8'], ['10\n2', '10'], ['-5\n-9', '-5', 'Hai số âm.'], ['4\n4', '4', 'Hai số bằng nhau.']],
      sol: 'a = int(input())\nb = int(input())\nif a > b:\n    print(a)\nelse:\n    print(b)',
      hints: ['Viết điều kiện if a > b:', 'Trong nhánh if in a, trong nhánh else in b.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b3-07', 'Nhiều nhánh với elif', 'Chỉ một nhánh được chạy. Kết quả là gì?', 'diem = 7\nif diem >= 8:\n    print("A")\nelif diem >= 6.5:\n    print("B")\nelif diem >= 5:\n    print("C")\nelse:\n    print("D")', ['B', 'B\nC', 'C', 'A'], '7 không đạt mốc 8 nhưng đạt mốc 6.5, nên in B rồi bỏ qua các nhánh sau.'),
    out('b3-08', 'Lệnh nằm ngoài if', 'Lệnh cuối không thụt lề. Chương trình in gì?', 'so = 3\nif so > 10:\n    print("Lớn")\nprint("Xong")', ['Xong', 'Lớn\nXong', 'Lớn', 'Không in gì'], 'Điều kiện sai nên bỏ qua "Lớn". Lệnh print("Xong") không thuộc if nên luôn được chạy.'),
    bug('b3-09', 'Thiếu dấu hai chấm', 'Python báo lỗi cú pháp ở dòng 4. Chọn cách sửa:', 'a = 6\nif a % 2 == 0:\n    print("Chẵn")\nelse\n    print("Lẻ")', 4, ["SyntaxError: expected ':'", 'Sau else phải có dấu hai chấm.'], ['else:', 'else then', 'else a % 2 == 1:', 'elif:'], 'Chẵn', 'if, elif, else đều kết thúc bằng dấu hai chấm. else không có điều kiện đi kèm.'),
    fill('b3-10', 'Kết hợp điều kiện với and', 'Điền từ để in OK khi tuổi từ 13 đến 19:', 'tuoi = 25\nif tuoi >= 13 {{0}} tuoi <= 19:\n    print("OK")\nelse:\n    print("Không")', ['and', 'or', 'not', 'then'], 'Cả hai điều kiện phải cùng đúng nên dùng and. Với or, tuổi 25 cũng được tính là đúng.'),
    quiz('b3-11', 'Phủ định điều kiện', 'Điều kiện nào cho cùng kết quả với not (x > 5)?', ['x <= 5', 'x < 5', 'x >= 5', 'x == 5'], 'Không lớn hơn 5 nghĩa là nhỏ hơn hoặc bằng 5.'),
    prog('b3-12', 'Nhiều nhánh với elif', 'Âm, dương hay bằng không', 'Đọc một số nguyên. In Dương, Âm hoặc Bằng không.', 'Ba khả năng thì dùng if, elif, else.', {
      io: [['5', 'Dương'], ['-2', 'Âm'], ['0', 'Bằng không'], ['-1000', 'Âm', 'Số âm lớn.']],
      sol: 'n = int(input())\nif n > 0:\n    print("Dương")\nelif n < 0:\n    print("Âm")\nelse:\n    print("Bằng không")',
      hints: ['Kiểm tra n > 0 trước, rồi n < 0.', 'Trường hợp còn lại chắc chắn là bằng 0 nên dùng else.'],
    }),
    prog('b3-13', 'Điều kiện giảm giá', 'Mua nhiều giảm giá', 'Mỗi quyển truyện giá 20000 đồng. Mua từ 5 quyển trở lên được giảm 10% tổng tiền. Đọc số quyển và in số tiền phải trả (số nguyên).', 'Giảm 10% tức là trả 90%, tính bằng tien * 90 // 100 để kết quả là số nguyên.', {
      io: [['3', '60000'], ['10', '180000'], ['5', '90000', 'Đúng mốc 5 quyển.'], ['4', '80000', 'Ngay dưới mốc.']],
      sol: 'so = int(input())\ntien = so * 20000\nif so >= 5:\n    tien = tien * 90 // 100\nprint(tien)',
      hints: ['Tính tiền chưa giảm trước, sau đó mới xét điều kiện.', 'Không cần nhánh else: nếu không đủ 5 quyển thì giữ nguyên tiền.'],
    }),
    prog('b3-14', 'Kết hợp điều kiện với and', 'Nhiệt độ cơ thể', 'Đọc nhiệt độ cơ thể (số thực). In Bình thường nếu từ 36.1 đến 37.2, in Sốt nếu từ 38 trở lên, các trường hợp khác in Theo dõi.', 'So sánh gộp 36.1 <= t <= 37.2 gọn hơn viết hai điều kiện nối bằng and.', {
      io: [['36.5', 'Bình thường'], ['39', 'Sốt'], ['37.5', 'Theo dõi'], ['35.8', 'Theo dõi', 'Nhiệt độ thấp hơn bình thường.'], ['38', 'Sốt', 'Đúng mốc 38.']],
      sol: 't = float(input())\nif 36.1 <= t <= 37.2:\n    print("Bình thường")\nelif t >= 38:\n    print("Sốt")\nelse:\n    print("Theo dõi")',
      hints: ['Viết được 36.1 <= t <= 37.2 trong Python.', 'Nhánh else gồm cả nhiệt độ thấp dưới 36.1 và khoảng giữa 37.2 và 38.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b3-15', 'if lồng nhau', 'Theo dõi hai lớp if. Kết quả là gì?', 'co_ve = True\ntuoi = 9\nif co_ve:\n    if tuoi >= 12:\n        print("Vào một mình")\n    else:\n        print("Cần người lớn đi cùng")\nelse:\n    print("Mua vé")', ['Cần người lớn đi cùng', 'Vào một mình', 'Mua vé', 'Cần người lớn đi cùng\nMua vé'], 'co_ve đúng nên vào if ngoài. tuoi không đủ 12 nên chạy else bên trong.'),
    bug('b3-16', 'Bẫy của or', 'Đoạn code muốn in Cuối tuần khi thu là 7 hoặc 8, nhưng ngày nào cũng in Cuối tuần. Sửa dòng 2:', 'thu = 3\nif thu == 7 or 8:\n    print("Cuối tuần")\nelse:\n    print("Ngày thường")', 2, ['Không có thông báo lỗi, nhưng in ra "Cuối tuần" dù thu là 3', 'Python hiểu là (thu == 7) or 8. Số 8 khác 0 nên được coi là đúng.'], ['if thu == 7 or thu == 8:', 'if thu == 3 or 7:', 'if 8 or thu == 7:', 'if not thu == 7:'], 'Ngày thường', 'Mỗi vế của or phải là một phép so sánh đầy đủ.'),
    tokens('b3-17', 'Số lớn nhất trong ba số', 'Ghép điều kiện kiểm tra a là số lớn nhất trong ba số a, b, c (so với b trước, rồi so với c):', ['if', 'a', '>=', 'b', 'and', 'a', '>=', 'c', ':'], ['or', ','], 'a phải không nhỏ hơn cả b và c, nên nối hai phép so sánh bằng and.', [['if', 'a', '>=', 'c', 'and', 'a', '>=', 'b', ':']]),
    fill('b3-18', 'Chia hết cho cả hai số', 'Điền điều kiện để chỉ in OK khi n chia hết cho cả 4 và 6. Với n = 12 in OK, và với mọi n phải đúng:', 'for n in (12, 18, 20, 24):\n    if {{0}}:\n        print(n, "OK")', ['n % 12 == 0', 'n % 6 == 0', 'n % 4 == 0', 'n % 24 == 0'], 'Chia hết cho cả 4 và 6 nghĩa là chia hết cho bội chung nhỏ nhất của chúng là 12.'),
    prog('b3-19', 'Nhiều nhánh với elif', 'Tiền gửi xe', 'Giá gửi xe: từ 2 giờ trở xuống là 5000 đồng; trên 2 giờ đến 6 giờ là 10000 đồng; trên 6 giờ thì 10000 đồng cộng thêm 2000 đồng cho mỗi giờ vượt quá 6. Đọc số giờ (số nguyên) và in số tiền.', 'Chỉ phần giờ vượt quá 6 mới tính thêm 2000 đồng.', {
      io: [['1', '5000'], ['5', '10000'], ['8', '14000'], ['2', '5000', 'Đúng mốc 2 giờ.'], ['6', '10000', 'Đúng mốc 6 giờ.']],
      sol: 'gio = int(input())\nif gio <= 2:\n    print(5000)\nelif gio <= 6:\n    print(10000)\nelse:\n    print(10000 + (gio - 6) * 2000)',
      hints: ['Xét lần lượt các mốc 2 giờ và 6 giờ.', 'Số giờ vượt quá là gio - 6.'],
    }),
    prog('b3-20', 'Nhiều nhánh với elif', 'Máy tính bỏ túi', 'Đọc ba dòng: số nguyên a, dấu phép tính (+, -, * hoặc /), số nguyên b. In kết quả. Với phép /, in thương làm tròn 2 chữ số thập phân; nếu b bằng 0 thì in Không chia được.', 'Kiểm tra b bằng 0 trước khi chia để chương trình không bị dừng.', {
      io: [['7\n*\n6', '42'], ['9\n/\n4', '2.25'], ['5\n/\n0', 'Không chia được'], ['3\n-\n10', '-7', 'Kết quả âm.'], ['8\n+\n0', '8', 'Số 0 trong phép cộng vẫn hợp lệ.']],
      sol: 'a = int(input())\ndau = input()\nb = int(input())\nif dau == "+":\n    print(a + b)\nelif dau == "-":\n    print(a - b)\nelif dau == "*":\n    print(a * b)\nelif b == 0:\n    print("Không chia được")\nelse:\n    print(round(a / b, 2))',
      hints: ['Dấu phép tính là xâu nên so sánh với "+", "-", "*" có dấu nháy.', 'Đặt nhánh kiểm tra b == 0 sau ba phép tính đầu và trước phép chia.'],
    }),
    prog('b3-21', 'Kết hợp điều kiện', 'Loại tam giác', 'Đọc ba số nguyên dương là ba cạnh của một tam giác hợp lệ, trên một dòng. In Đều nếu ba cạnh bằng nhau, Cân nếu đúng hai cạnh bằng nhau, còn lại in Thường.', 'Kiểm tra trường hợp đặc biệt nhất (đều) trước, vì tam giác đều cũng có hai cạnh bằng nhau.', {
      io: [['5 5 5', 'Đều'], ['5 5 8', 'Cân'], ['4 5 6', 'Thường'], ['5 8 5', 'Cân', 'Hai cạnh bằng nhau không đứng cạnh nhau.'], ['8 5 5', 'Cân', 'Hai cạnh cuối bằng nhau.']],
      sol: 'a, b, c = map(int, input().split())\nif a == b == c:\n    print("Đều")\nelif a == b or b == c or a == c:\n    print("Cân")\nelse:\n    print("Thường")',
      hints: ['Viết được a == b == c để so sánh ba số.', 'Tam giác cân có ba khả năng: a == b, b == c hoặc a == c.'],
    }),
    prog('b3-22', 'if lồng nhau', 'Số ngày của tháng', 'Đọc tháng và năm trên một dòng. In số ngày của tháng đó. Năm nhuận là năm chia hết cho 4 nhưng không chia hết cho 100, hoặc chia hết cho 400.', 'Xử lí riêng tháng 2, các tháng 4, 6, 9, 11 có 30 ngày, còn lại 31 ngày.', {
      io: [['1 2026', '31'], ['2 2024', '29'], ['4 2026', '30'], ['2 1900', '28', 'Năm 1900 không nhuận.'], ['2 2000', '29', 'Năm 2000 là năm nhuận.'], ['11 2025', '30', 'Tháng có 30 ngày.']],
      sol: 'thang, nam = map(int, input().split())\nif thang == 2:\n    if nam % 400 == 0 or (nam % 4 == 0 and nam % 100 != 0):\n        print(29)\n    else:\n        print(28)\nelif thang == 4 or thang == 6 or thang == 9 or thang == 11:\n    print(30)\nelse:\n    print(31)',
      hints: ['Tách tháng 2 ra một nhánh riêng, bên trong mới xét năm nhuận.', 'Bốn tháng có 30 ngày là 4, 6, 9 và 11.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b3-23', 'Thứ tự các điều kiện', 'Cùng một điểm nhưng hai cách viết cho kết quả khác nhau. Chương trình in gì?', 'd = 9\nif d >= 5:\n    print("Đạt")\nelif d >= 8:\n    print("Giỏi")\nif d >= 8:\n    print("Khen")\nif d >= 9.5:\n    print("Thưởng")', ['Đạt\nKhen', 'Đạt\nGiỏi\nKhen', 'Giỏi\nKhen', 'Đạt\nKhen\nThưởng'], 'Nhánh elif bị bỏ qua vì điều kiện đầu đã đúng. Hai lệnh if sau độc lập, mỗi lệnh được xét riêng.'),
    prog('b3-24', 'Tính tiền theo bậc', 'Tiền nước theo bậc', 'Giá nước: 10 khối đầu giá 6000 đồng một khối, từ khối thứ 11 đến 20 giá 7000 đồng, từ khối thứ 21 trở đi giá 9000 đồng. Đọc số khối đã dùng (số nguyên, có thể bằng 0) và in số tiền.', 'Mỗi bậc chỉ tính giá của phần khối nằm trong bậc đó.', {
      io: [['8', '48000'], ['15', '95000'], ['25', '175000'], ['10', '60000', 'Đúng mốc 10 khối.'], ['20', '130000', 'Đúng mốc 20 khối.'], ['0', '0', 'Không dùng nước.']],
      sol: 'k = int(input())\nif k <= 10:\n    tien = k * 6000\nelif k <= 20:\n    tien = 10 * 6000 + (k - 10) * 7000\nelse:\n    tien = 10 * 6000 + 10 * 7000 + (k - 20) * 9000\nprint(tien)',
      hints: ['Dùng hết bậc một thì trả 10 * 6000.', 'Ở bậc ba, số khối tính giá 9000 chỉ là k - 20.'],
    }),
    prog('b3-25', 'Kết hợp điều kiện', 'Nước đi của quân mã', 'Bàn cờ có hàng và cột đánh số từ 1 đến 8. Dòng đầu là hàng và cột của quân mã, dòng sau là hàng và cột của ô đích. In Có nếu quân mã đi tới ô đích bằng đúng một nước, ngược lại in Không. Quân mã đi theo hình chữ L: hai ô theo một chiều và một ô theo chiều kia.', 'Chênh lệch hàng và chênh lệch cột phải là 1 và 2 theo một trong hai thứ tự.', {
      io: [['2 1\n3 3', 'Có'], ['4 4\n6 6', 'Không'], ['5 5\n3 4', 'Có', 'Đi ngược lên trên.'], ['1 1\n1 1', 'Không', 'Không di chuyển.'], ['8 8\n7 6', 'Có', 'Xuất phát ở góc bàn cờ.']],
      sol: 'h1, c1 = map(int, input().split())\nh2, c2 = map(int, input().split())\nh = abs(h1 - h2)\nc = abs(c1 - c2)\nif (h == 1 and c == 2) or (h == 2 and c == 1):\n    print("Có")\nelse:\n    print("Không")',
      hints: ['abs(x) cho ra giá trị tuyệt đối, giúp không cần quan tâm đi lên hay đi xuống.', 'Có đúng hai khả năng: lệch 1 hàng 2 cột, hoặc lệch 2 hàng 1 cột.'],
    }),
    prog('b3-26', 'if lồng nhau', 'Sắp ba số tăng dần', 'Đọc ba số nguyên trên một dòng. In ba số đó theo thứ tự tăng dần. Chỉ dùng if và đổi chỗ các biến, không dùng sort() hay sorted().', 'Ba lần so sánh và đổi chỗ là đủ để xếp ba số.', {
      io: [['3 1 2', '1 2 3'], ['5 5 1', '1 5 5'], ['9 8 7', '7 8 9', 'Đang giảm dần.'], ['1 2 3', '1 2 3', 'Đã đúng thứ tự.'], ['-1 0 -5', '-5 -1 0', 'Có số âm.']],
      sol: 'a, b, c = map(int, input().split())\nif a > b:\n    a, b = b, a\nif b > c:\n    b, c = c, b\nif a > b:\n    a, b = b, a\nprint(a, b, c)',
      hints: ['Đổi chỗ hai biến: a, b = b, a.', 'So sánh a với b, rồi b với c để đưa số lớn nhất về cuối, sau đó so lại a với b.'],
      mustUse: ['if'],
    }),
    prog('b3-27', 'Kết hợp điều kiện', 'Hai ca trực trùng nhau', 'Ca thứ nhất từ giờ a đến giờ b, ca thứ hai từ giờ c đến giờ d (a < b, c < d). Đọc a, b, c, d trên một dòng. In số giờ hai ca trùng nhau, hoặc 0 nếu không trùng.', 'Phần chung bắt đầu từ mốc bắt đầu muộn hơn và kết thúc ở mốc kết thúc sớm hơn.', {
      io: [['8 12 10 15', '2'], ['7 9 9 11', '0'], ['1 20 5 6', '1', 'Ca này nằm trọn trong ca kia.'], ['13 15 7 9', '0', 'Hai ca tách rời, ca thứ hai diễn ra trước.'], ['10 15 8 12', '2', 'Ca thứ hai bắt đầu sớm hơn.']],
      sol: 'a, b, c, d = map(int, input().split())\ndau = a\nif c > a:\n    dau = c\ncuoi = b\nif d < b:\n    cuoi = d\nif cuoi > dau:\n    print(cuoi - dau)\nelse:\n    print(0)',
      hints: ['Tìm mốc bắt đầu muộn hơn và mốc kết thúc sớm hơn.', 'Nếu mốc kết thúc không lớn hơn mốc bắt đầu thì hai ca không trùng.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b3-28', 'Lập luận với điều kiện', 'Ngày hôm sau', 'Đọc ngày, tháng, năm hợp lệ trên một dòng. In ngày, tháng, năm của ngày hôm sau, cách nhau dấu cách. Nhớ xét năm nhuận và ngày cuối năm.', 'Tính số ngày của tháng hiện tại trước, sau đó mới quyết định tăng ngày, tăng tháng hay tăng năm.', {
      io: [['15 8 2026', '16 8 2026'], ['31 12 2026', '1 1 2027'], ['28 2 2024', '29 2 2024'], ['28 2 2023', '1 3 2023', 'Năm không nhuận.'], ['30 4 2026', '1 5 2026', 'Cuối tháng có 30 ngày.'], ['29 2 2000', '1 3 2000', 'Ngày cuối tháng 2 của năm nhuận.']],
      sol: 'ngay, thang, nam = map(int, input().split())\nnhuan = nam % 400 == 0 or (nam % 4 == 0 and nam % 100 != 0)\nif thang == 2:\n    cuoi = 29 if nhuan else 28\nelif thang in (4, 6, 9, 11):\n    cuoi = 30\nelse:\n    cuoi = 31\nif ngay < cuoi:\n    ngay = ngay + 1\nelif thang < 12:\n    ngay = 1\n    thang = thang + 1\nelse:\n    ngay = 1\n    thang = 1\n    nam = nam + 1\nprint(ngay, thang, nam)',
      hints: ['Bước 1: tìm số ngày của tháng hiện tại và lưu vào một biến.', 'Bước 2: chưa tới ngày cuối thì cộng 1 ngày; cuối tháng thì sang ngày 1 tháng sau; cuối tháng 12 thì sang năm mới.'],
    }),
    prog('b3-29', 'Lập luận với điều kiện', 'Cân thăng bằng', 'Có bốn quả nặng a, b, c, d (số nguyên dương) trên một dòng. In Có nếu chia được tất cả bốn quả vào hai đĩa cân sao cho cân thăng bằng (đĩa nào cũng có ít nhất một quả), ngược lại in Không.', 'Có hai kiểu chia: một quả so với ba quả, hoặc hai quả so với hai quả. Cả thảy có 4 + 3 = 7 cách.', {
      io: [['1 2 3 6', 'Có'], ['1 4 2 3', 'Có'], ['1 1 1 2', 'Không'], ['10 3 3 4', 'Có', 'Một quả nặng bằng ba quả kia.'], ['5 6 6 5', 'Có', 'Ghép cặp hai quả và hai quả.'], ['1 2 4 8', 'Không', 'Tổng là số lẻ.']],
      sol: 'a, b, c, d = map(int, input().split())\ntong = a + b + c + d\nif a * 2 == tong or b * 2 == tong or c * 2 == tong or d * 2 == tong:\n    print("Có")\nelif (a + b) * 2 == tong or (a + c) * 2 == tong or (a + d) * 2 == tong:\n    print("Có")\nelse:\n    print("Không")',
      hints: ['Một đĩa nặng bằng nửa tổng thì đĩa kia cũng vậy.', 'Xét 4 cách để một quả đứng riêng, và 3 cách ghép quả a với một quả khác.'],
    }),
    prog('b3-30', 'Lập luận với điều kiện', 'Quân hậu ăn quân', 'Trên bàn cờ vua 8 x 8 có quân hậu ở ô (h1, c1), quân tốt ở ô (h2, c2) và một quân chắn ở ô (h3, c3). Ba ô khác nhau, mỗi ô được cho trên một dòng. Quân hậu đi ngang, dọc, chéo và không nhảy qua quân khác. In Có nếu quân hậu ăn được quân tốt bằng một nước, ngược lại in Không.', 'Trước hết hậu và tốt phải thẳng hàng. Sau đó quân chắn cản đường khi nó nằm trên cùng đường đó và ở giữa hai quân.', {
      io: [['1 1\n1 8\n5 5', 'Có'], ['1 1\n1 8\n1 4', 'Không'], ['4 4\n7 7\n6 6', 'Không', 'Quân chắn nằm trên đường chéo, ở giữa.'], ['4 4\n6 6\n7 7', 'Có', 'Quân chắn nằm phía sau quân tốt.'], ['2 3\n5 4\n1 1', 'Không', 'Không thẳng hàng.'], ['8 1\n1 8\n4 4', 'Có', 'Quân chắn ở gần nhưng không nằm trên đường chéo.']],
      sol: 'h1, c1 = map(int, input().split())\nh2, c2 = map(int, input().split())\nh3, c3 = map(int, input().split())\nthang = h1 == h2 or c1 == c2 or abs(h1 - h2) == abs(c1 - c2)\ncung_duong = (h2 - h1) * (c3 - c1) == (h3 - h1) * (c2 - c1)\no_giua = min(h1, h2) <= h3 <= max(h1, h2) and min(c1, c2) <= c3 <= max(c1, c2)\nif thang and not (cung_duong and o_giua):\n    print("Có")\nelse:\n    print("Không")',
      hints: ['Hậu và tốt thẳng hàng khi cùng hàng, cùng cột, hoặc chênh lệch hàng bằng chênh lệch cột.', 'Quân chắn cản khi nằm trong khung chữ nhật giữa hai quân và cùng nằm trên một đường: (h2 - h1) * (c3 - c1) == (h3 - h1) * (c2 - c1).'],
    }),
  ]),
];
