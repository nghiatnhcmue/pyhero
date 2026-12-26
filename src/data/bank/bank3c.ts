import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank3c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b3-61', 'if không có else', 'Điều kiện đúng hay sai? Kết quả là gì?', 'n = 4\nif n > 3:\n    print("Có")', ['Có', 'Không', 'n > 3', 'True'], '4 > 3 là đúng nên lệnh thụt vào được chạy.'),
    quiz('b3-62', 'Dấu hai chấm', 'Dấu nào phải có ở cuối dòng if, elif và else?', ['Dấu hai chấm :', 'Dấu chấm phẩy ;', 'Dấu phẩy ,', 'Không cần dấu nào'], 'Dấu hai chấm báo rằng khối lệnh thụt vào bắt đầu ở dòng sau.'),
    out('b3-63', 'Kết quả của phép so sánh', 'Mỗi phép so sánh cho True hoặc False. Kết quả là gì?', 'print(5 != 5, 3 <= 3)', ['False True', 'True True', 'False False', 'True False'], '5 != 5 là "5 khác 5" nên sai. 3 <= 3 đúng vì có dấu bằng.'),
    fill('b3-64', 'Chọn phép so sánh', 'Điền phép so sánh để in ra Số âm:', 'n = -4\nif n {{0}} 0:\n    print("Số âm")\nelse:\n    print("Không âm")', ['<', '>', '==', '>='], 'Số âm là số nhỏ hơn 0.'),
    bug('b3-65', 'Viết hoa từ khóa', 'Python không hiểu dòng 2. Chọn cách sửa:', 'n = 5\nIf n > 0:\n    print("Dương")', 2, ['SyntaxError: invalid syntax', 'Từ khóa của Python viết thường, If không phải là if.'], ['if n > 0:', 'IF n > 0:', 'If (n > 0):', 'if n > 0 then:'], 'Dương', 'Các từ khóa if, elif, else đều viết thường.'),
  ]),
  ...level<Exercise>(2, [
    out('b3-66', 'Ba nhánh so sánh', 'Nhánh nào được chạy? Kết quả là gì?', 'a = 7\nb = 7\nif a > b:\n    print("a")\nelif a < b:\n    print("b")\nelse:\n    print("bằng")', ['bằng', 'a', 'b', 'a\nb'], 'Hai điều kiện trên đều sai nên chạy vào else.'),
    out('b3-67', 'Hai câu if độc lập', 'Đây là hai câu if riêng, không phải if - elif. Kết quả là gì?', 'x = 15\nif x > 10 and x < 20:\n    print("Trong")\nif x > 14:\n    print("Lớn")', ['Trong\nLớn', 'Trong', 'Lớn', 'Trong Lớn'], 'Mỗi câu if được xét riêng nên cả hai đều in.'),
    quiz('b3-68', 'Kiểm tra số lẻ', 'Điều kiện nào đúng khi số nguyên n là số lẻ, sai khi n chẵn?', ['n % 2 != 0', 'n % 2 == 0', 'n / 2 != 0', 'n // 2 == 1'], 'Số lẻ chia 2 còn dư, nên n % 2 khác 0.'),
    fill('b3-69', 'Nhánh còn lại', 'Điền dòng còn thiếu để buổi khác được chào bằng "Chào bạn", còn 7 giờ vẫn là "Chào buổi sáng":', 'gio = 7\nif gio < 11:\n    loi = "Chào buổi sáng"\n{{0}}\n    loi = "Chào bạn"\nprint(loi)', ['else:', 'else', 'elif:', 'if gio > 0:'], 'else không có điều kiện và phải kết thúc bằng dấu hai chấm.'),
    bug('b3-70', 'Viết sai dấu so sánh', 'Python báo lỗi ở dòng 2. Chọn cách sửa:', 'tuoi = 20\nif tuoi => 18:\n    print("Người lớn")', 2, ['SyntaxError: invalid syntax', 'Không có phép so sánh nào viết là =>.'], ['if tuoi >= 18:', 'if tuoi > = 18:', 'if tuoi =< 18:', 'if tuoi <= 18:'], 'Người lớn', 'Dấu lớn hơn hoặc bằng viết liền, dấu > đứng trước.'),
  ]),
  ...level<Exercise>(3, [
    out('b3-71', 'Tìm số lớn nhất trong ba số', 'Biến lon giữ số lớn nhất đã gặp. Kết quả là gì?', 'a, b, c = 3, 8, 5\nlon = a\nif b > lon:\n    lon = b\nif c > lon:\n    lon = c\nprint(lon)', ['8', '5', '3', '16'], 'lon lần lượt là 3, rồi 8. Vì 5 không lớn hơn 8 nên giữ nguyên.'),
    out('b3-72', 'Số dùng làm điều kiện', 'Số 0 được coi là sai, số khác 0 là đúng. Kết quả là gì?', 'x = 5\nif x:\n    print("Khác 0")\nif x - 5:\n    print("Vẫn khác 0")\nelse:\n    print("Bằng 0")', ['Khác 0\nBằng 0', 'Khác 0\nVẫn khác 0', 'Bằng 0', 'Khác 0'], 'x là 5 nên đúng. x - 5 là 0 nên chạy vào else.'),
    order('b3-73', 'Dựng khối if - else', 'Biến n đã có giá trị. Sắp xếp để in "Chia hết" hoặc "Dư" kèm số dư khi chia n cho 3:', 'du = n % 3\nif du == 0:\n    print("Chia hết")\nelse:\n    print("Dư", du)', 'Dư 1', 'Tính số dư trước rồi mới so sánh. Mỗi lệnh in thụt vào dưới đúng nhánh của nó.', { verify: { before: 'n = 10' } }),
    bug('b3-74', 'if thay vì elif', 'Số 4 là số dương nhưng chương trình in "không". Sửa dòng 4:', 'a = 4\nif a > 0:\n    dau = "dương"\nif a < 0:\n    dau = "âm"\nelse:\n    dau = "không"\nprint(dau)', 4, ['Không có thông báo lỗi, nhưng in ra không thay vì dương', 'Câu if thứ hai có else riêng nên ghi đè lên kết quả của câu if đầu.'], ['elif a < 0:', 'if a <= 0:', 'if a > 0:', 'if a == 0:'], 'dương', 'Dùng elif thì ba nhánh thuộc cùng một câu if, chỉ một nhánh được chạy.'),
    quiz('b3-75', 'Số có hai chữ số', 'x là số nguyên dương. Điều kiện nào đúng khi x có đúng hai chữ số?', ['10 <= x <= 99', 'x > 10 and x < 99', 'x >= 10 or x <= 99', 'x % 100 == 0'], 'Số có hai chữ số đi từ 10 đến 99, kể cả hai đầu.'),
  ]),
  ...level<Exercise>(4, [
    out('b3-76', 'Phân loại tam giác', 'Đọc từng điều kiện theo thứ tự. Kết quả là gì?', 'a, b, c = 5, 5, 8\nif a == b == c:\n    print("Đều")\nelif a == b or b == c or a == c:\n    print("Cân")\nelse:\n    print("Thường")', ['Cân', 'Đều', 'Thường', 'Đều\nCân'], 'Ba cạnh không bằng nhau hết nhưng a bằng b nên là tam giác cân.'),
    out('b3-77', 'Dừng sớm trong and, or', 'Phép chia cho 0 có được thực hiện không? Kết quả là gì?', 'n = 0\nprint(n == 0 or 10 / n > 1)\nprint(n != 0 and 10 / n > 1)', ['True\nFalse', 'Lỗi ZeroDivisionError', 'True\nTrue', 'False\nFalse'], 'or gặp vế đầu đúng thì dừng, and gặp vế đầu sai thì dừng, nên phép chia không chạy.'),
    bug('b3-78', 'or thay vì and', 'Ba độ dài 2, 3, 9 không ghép được tam giác nhưng chương trình nói là được. Sửa dòng 2:', 'a, b, c = 2, 3, 9\nif a + b > c or a + c > b or b + c > a:\n    print("Là tam giác")\nelse:\n    print("Không phải")', 2, ['Không có thông báo lỗi, nhưng in ra Là tam giác thay vì Không phải', 'Với or, chỉ cần một điều kiện đúng là cả biểu thức đúng.'], ['if a + b > c and a + c > b and b + c > a:', 'if a + b >= c or a + c >= b or b + c >= a:', 'if not a + b > c:', 'if a + b + c > 0:'], 'Không phải', 'Cả ba bất đẳng thức phải cùng đúng nên dùng and.'),
  ]),
  ...level<Exercise>(5, [
    out('b3-79', 'Biểu thức điều kiện lồng nhau', 'Đọc từ trái sang phải. Kết quả là gì?', 'x = 8\nkq = "A" if x > 10 else "B" if x > 5 else "C"\nprint(kq)', ['B', 'A', 'C', 'A B'], 'x > 10 sai nên xét tiếp phần sau else: x > 5 đúng nên được B.'),
    quiz('b3-80', 'Phủ định của or', 'Với mọi số nguyên n, biểu thức nào cho cùng kết quả với not (n < 0 or n > 100)?', ['n >= 0 and n <= 100', 'n >= 0 or n <= 100', 'n > 0 and n < 100', 'not n < 0 or not n > 100'], 'Phủ định của or là and của từng vế đã phủ định: không nhỏ hơn 0 và không lớn hơn 100.'),
  ]),
];
