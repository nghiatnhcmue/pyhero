import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz, tokens } from '../curriculum/build.ts';

export const bank1c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b1-61', 'Mỗi lệnh print một dòng', 'Kết quả in ra là gì?', 'print("Một", "Hai")\nprint("Ba")', ['Một Hai\nBa', 'MộtHai\nBa', 'Một Hai Ba', 'Một\nHai\nBa'], 'Dấu phẩy trong print() chèn một dấu cách. Mỗi lệnh print() xong thì xuống dòng.'),
    quiz('b1-62', 'Chú thích', 'Dấu # trong Python dùng để làm gì?', ['Viết chú thích, Python bỏ qua phần sau dấu #', 'In nội dung ra màn hình', 'Kết thúc chương trình', 'Tạo một biến mới'], 'Phần sau dấu # đến hết dòng chỉ dành cho người đọc code.'),
    fill('b1-63', 'Dùng đúng tên biến', 'Điền tên biến để in ra 10A3:', 'lop = "10A3"\nprint({{0}})', ['lop', 'Lop', '"lop"', 'LOP'], 'Tên biến phải viết đúng từng chữ hoa, chữ thường và không đặt trong dấu nháy.'),
    bug('b1-64', 'Thiếu dấu đóng ngoặc', 'Python báo lỗi ở dòng 1. Chọn cách sửa:', 'print("Điểm:", 9\nprint("Xong")', 1, ["SyntaxError: '(' was never closed", 'Dòng 1 mở ngoặc ( nhưng chưa đóng lại.'], ['print("Điểm:", 9)', 'print("Điểm:", 9))', 'print("Điểm:" 9)', 'print["Điểm:", 9]'], 'Điểm: 9\nXong', 'Mỗi dấu ( cần đúng một dấu ) đi kèm.'),
    tokens('b1-65', 'Gán nhiều biến một lúc', 'Ghép một dòng lệnh gán 1 cho a và 2 cho b:', ['a', ',', 'b', '=', '1', ',', '2'], ['==', 'print', ';'], 'Vế trái có mấy tên biến thì vế phải có bấy nhiêu giá trị, theo đúng thứ tự.'),
  ]),
  ...level<Exercise>(2, [
    out('b1-66', 'Lặp lại chuỗi', 'Nhân chuỗi với một số nguyên thì được gì?', 'print("*" * 5)\nprint("ab" * 2)', ['*****\nabab', '* 5\nab 2', '*\nab', '*****\naabb'], 'Chuỗi nhân n là chuỗi đó viết liền n lần.'),
    out('b1-67', 'Gán hai biến cùng giá trị', 'Đổi a rồi thì b có đổi theo không?', 'a = b = 7\na = 1\nprint(a, b)', ['1 7', '1 1', '7 7', '7 1'], 'Dòng đầu cho cả hai biến giá trị 7. Sau đó chỉ a được gán lại.'),
    out('b1-68', 'Dấu gạch chéo ngược', 'Trong chuỗi, \\\\ viết ra được ký tự nào?', 'print("C:\\\\bai_tap")', ['C:\\bai_tap', 'C:\\\\bai_tap', 'C:bai_tap', 'C:\nbai_tap'], 'Dấu \\ mở đầu ký tự đặc biệt, nên muốn có một dấu \\ phải viết hai dấu liền nhau.'),
    quiz('b1-69', 'Chữ hoa và chữ thường', 'Diem và diem trong Python là gì với nhau?', ['Hai biến khác nhau, vì Python phân biệt chữ hoa và chữ thường', 'Cùng một biến, vì Python không phân biệt chữ hoa và chữ thường', 'Diem là hằng số không đổi được, diem là biến', 'Diem bị báo lỗi vì tên biến không được có chữ hoa'], 'Chỉ cần khác một chữ hoa là thành tên khác. Nên viết tên biến toàn chữ thường.'),
    bug('b1-70', 'Gõ sai chữ hoa', 'Chương trình dừng ở dòng 2. Chọn cách sửa:', 'diem = 8\nprint(Diem)', 2, ["NameError: name 'Diem' is not defined", 'Python không tìm thấy biến nào tên Diem.'], ['print(diem)', 'print("Diem")', 'print(DIEM)', 'Print(diem)'], '8', 'Biến đã tạo tên là diem nên phải gọi lại đúng diem.'),
  ]),
  ...level<Exercise>(3, [
    out('b1-71', 'Kết hợp sep và end', 'Theo dõi sep và end. Kết quả là gì?', 'ten = "An"\nlop = "10A2"\nprint(ten, lop, sep="-", end="!\\n")\nprint("Xong")', ['An-10A2!\nXong', 'An 10A2!\nXong', 'An-10A2\nXong', 'An-10A2!Xong'], 'sep đặt giữa các giá trị. end thay cho dấu xuống dòng, ở đây là dấu ! rồi mới xuống dòng.'),
    out('b1-72', 'Dấu nháy trong chuỗi', 'Chuỗi dùng nháy đơn bên ngoài. Màn hình hiện gì?', 'print(\'Bạn nói: "Chào"\')', ['Bạn nói: "Chào"', "Bạn nói: 'Chào'", 'Bạn nói: Chào', '\'Bạn nói: "Chào"\''], 'Dấu nháy ngoài cùng chỉ để đánh dấu chuỗi nên không được in. Nháy kép bên trong là một phần của chuỗi.'),
    fill('b1-73', 'Điều khiển end', 'Điền hai giá trị end để in ra A-B ở dòng đầu và C ở dòng sau:', 'print("A", end={{0}})\nprint("B", end={{1}})\nprint("C")', ['"-"', '"\\n"', '" "', '""'], 'Sau A là dấu gạch, sau B là dấu xuống dòng.'),
    bug('b1-74', 'Quên dấu nháy', 'Python tưởng Tin là tên biến. Chọn cách sửa dòng 1:', 'mon = Tin\nprint(mon)', 1, ["NameError: name 'Tin' is not defined", 'Chữ không có dấu nháy bị hiểu là tên biến.'], ['mon = "Tin"', "mon = 'Tin", 'mon == "Tin"', '"mon" = "Tin"'], 'Tin', 'Dữ liệu chữ luôn đặt trong một cặp dấu nháy.'),
    out('b1-75', 'Theo dõi hai biến', 'Ghi lại giá trị x, y sau từng dòng. Kết quả là gì?', 'x = 4\ny = x\nx = x + y\ny = x - y\nprint(x, y)', ['8 4', '8 8', '4 4', '4 8'], 'x thành 8, sau đó y = 8 - 4 = 4.'),
  ]),
  ...level<Exercise>(4, [
    out('b1-76', 'Định dạng số trong f-string', 'Phần :, trong f-string thêm dấu phẩy ngăn hàng nghìn. Kết quả là gì?', 'gia = 12000\nso = 3\nprint(f"{so} x {gia} = {so * gia:,}")', ['3 x 12000 = 36,000', '3 x 12000 = 36000', 'so x gia = 36,000', '3 x 12,000 = 36,000'], 'Chỉ giá trị cuối có :, nên chỉ số đó được ngăn hàng nghìn.'),
    bug('b1-77', 'Đổi chỗ hai biến', 'Cần in ra 9 5 nhưng chương trình in 9 9. Sửa dòng 5:', 'a = 5\nb = 9\ntam = a\na = b\nb = a\nprint(a, b)', 5, ['Không có thông báo lỗi, nhưng in ra 9 9 thay vì 9 5', 'Lúc chạy dòng 5, a đã mang giá trị mới nên b không nhận được giá trị cũ của a.'], ['b = tam', 'b = b', 'tam = b', 'a = tam'], '9 5', 'Giá trị cũ của a được cất trong tam nên b phải lấy từ tam.'),
    order('b1-78', 'Thứ tự các phép gán', 'Sắp xếp các dòng để chương trình in ra 10 15:', 'a = 2\nb = 5\na = a * b\nb = a + b\nprint(a, b)', '10 15', 'Hai biến phải có giá trị ban đầu trước. a thành 10, rồi b = 10 + 5 = 15.', { alsoOk: [[2, 1, 3, 4, 5]] }),
  ]),
  ...level<Exercise>(5, [
    out('b1-79', 'Gán đồng thời nhiều lần', 'Vế phải được tính hết rồi mới gán. Kết quả là gì?', 'a, b = 1, 2\na, b = b, a + b\na, b = b, a + b\nprint(a, b)', ['3 5', '2 3', '3 4', '5 8'], 'Sau dòng 2 là (2, 3), sau dòng 3 là (3, 5).'),
    quiz('b1-80', 'Đổi chỗ không dùng biến phụ', 'x và y là hai số. Cách nào đổi chỗ đúng giá trị của chúng? (Dấu ; ngăn các lệnh trên một dòng)', ['x = x + y; y = x - y; x = x - y', 'x = y; y = x', 'x = x - y; y = x - y; x = x + y', 'y = x; x = y'], 'Sau lệnh đầu x là tổng. Tổng trừ y cũ được x cũ, tổng trừ x cũ được y cũ.'),
  ]),
];
