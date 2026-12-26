import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank8c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b8-61', 'Định nghĩa rồi mới gọi', 'Thân hàm chỉ chạy khi được gọi. Kết quả là gì?', 'def chao():\n    print("Chào")\n\nprint("A")\nchao()\nchao()', ['A\nChào\nChào', 'Chào\nA\nChào\nChào', 'A\nChào', 'Chào\nChào\nA'], 'Phần def không in gì. Hàm được gọi hai lần sau khi in A.'),
    out('b8-62', 'Giá trị trả về', 'return đưa kết quả về nơi gọi. Kết quả là gì?', 'def cong(a, b):\n    return a + b\n\nprint(cong(2, 3) * 2)', ['10', '5', '8', '7'], 'cong(2, 3) là 5, nhân 2 được 10.'),
    quiz('b8-63', 'Tham số', 'Trong def ve(ky_tu, so_lan): phần ky_tu và so_lan được gọi là gì?', ['Tham số của hàm', 'Giá trị trả về', 'Tên hàm', 'Biến toàn cục'], 'Tham số nhận giá trị được truyền vào khi gọi hàm.'),
    fill('b8-64', 'Trả kết quả', 'Điền từ khóa để in ra 9:', 'def binh_phuong(x):\n    {{0}} x * x\n\nprint(binh_phuong(3))', ['return', 'print', 'break', 'yield'], 'return trả kết quả về nơi gọi hàm để print() in ra.'),
    bug('b8-65', 'Thiếu dấu hai chấm sau def', 'Python báo lỗi ở dòng 1. Chọn cách sửa:', 'def gap_doi(x)\n    return x * 2\nprint(gap_doi(4))', 1, ["SyntaxError: expected ':'", 'Dòng def phải kết thúc bằng dấu hai chấm.'], ['def gap_doi(x):', 'def gap_doi(x);', 'def gap_doi:', 'gap_doi(x):'], '8', 'Dòng def gồm tên hàm, cặp ngoặc chứa tham số và dấu hai chấm.'),
  ]),
  ...level<Exercise>(2, [
    out('b8-66', 'Giá trị mặc định', 'Không truyền thì dùng giá trị mặc định. Kết quả là gì?', 'def chao(ten, loi="Xin chào"):\n    print(loi, ten)\n\nchao("An")\nchao("Bi", "Hẹn gặp lại")', ['Xin chào An\nHẹn gặp lại Bi', 'An Xin chào\nBi Hẹn gặp lại', 'Xin chào An\nXin chào Bi', 'Hẹn gặp lại An\nHẹn gặp lại Bi'], 'Lần đầu loi nhận "Xin chào", lần sau nhận giá trị được truyền.'),
    out('b8-67', 'return kết thúc hàm', 'Lệnh sau return có chạy không? Kết quả là gì?', 'def f(x):\n    if x > 5:\n        return "lớn"\n    return "nhỏ"\n\nprint(f(9), f(5))', ['lớn nhỏ', 'lớn lớn', 'lớn nhỏ nhỏ', 'nhỏ nhỏ'], 'Gặp return là hàm dừng ngay. 5 > 5 sai nên f(5) trả về "nhỏ".'),
    fill('b8-68', 'Bắt lỗi ép kiểu', 'Điền tên lỗi để chương trình in Không phải số thay vì dừng:', 'try:\n    n = int("mười")\nexcept {{0}}:\n    print("Không phải số")', ['ValueError', 'TypeError', 'NameError', 'ZeroDivisionError'], 'int() gặp xâu không đọc được thành số thì báo ValueError.'),
    quiz('b8-69', 'Hàm không có return', 'Hàm chỉ có lệnh print() mà không có return. Biến kq = ham() nhận giá trị gì?', ['None', '0', 'Nội dung vừa in', 'Chuỗi rỗng'], 'Không có return thì hàm trả về None. In ra màn hình khác với trả về kết quả.'),
    bug('b8-70', 'return nằm ngoài hàm', 'Python báo lỗi ở dòng 3. Chọn cách sửa để in 3:', 'def ke_tiep(x):\n    y = x + 1\nreturn y\nprint(ke_tiep(2))', 3, ["SyntaxError: 'return' outside function", 'Dòng 3 không thụt vào nên không còn thuộc thân hàm.'], ['    return y', '    return x', '    y', 'return ke_tiep(y)'], '3', 'Mọi lệnh của hàm, kể cả return, đều thụt vào dưới dòng def.'),
  ]),
  ...level<Exercise>(3, [
    out('b8-71', 'Trả về nhiều giá trị', 'Hàm trả về hai số. Kết quả là gì?', 'def tach(n):\n    return n // 10, n % 10\n\na, b = tach(47)\nprint(b, a)', ['7 4', '4 7', '47 0', '(4, 7)'], 'a nhận 4, b nhận 7, nhưng lệnh in viết b trước.'),
    out('b8-72', 'Biến trong hàm', 'Biến dem trong hàm có phải biến bên ngoài không? Kết quả là gì?', 'dem = 1\n\ndef tang():\n    dem = 5\n    dem += 1\n    return dem\n\nprint(tang(), dem)', ['6 1', '6 6', '2 2', '6 5'], 'Gán trong hàm tạo biến cục bộ mới, biến dem bên ngoài vẫn là 1.'),
    order('b8-73', 'Hàm tìm số lớn hơn', 'Sắp xếp thành hàm lon_hon(a, b) trả về số lớn hơn trong hai số:', 'def lon_hon(a, b):\n    if a > b:\n        return a\n    return b', '9 7', 'Nếu a lớn hơn thì trả về a và hàm dừng luôn, còn lại trả về b.', { verify: { after: 'print(lon_hon(4, 9), lon_hon(7, 2))' } }),
    bug('b8-74', 'Quên return', 'Cần in 12 nhưng chương trình in None. Sửa dòng 2:', 'def chu_vi(canh):\n    p = canh * 4\nprint(chu_vi(3))', 2, ['Không có thông báo lỗi, nhưng in ra None thay vì 12', 'Hàm tính xong nhưng không trả kết quả về.'], ['    return canh * 4', '    print(canh * 4)', '    p = return canh * 4', '    canh = canh * 4'], '12', 'Muốn dùng kết quả ở nơi gọi thì hàm phải return.'),
    quiz('b8-75', 'Khối finally', 'Trong try - except - finally, phần finally chạy khi nào?', ['Luôn chạy, có lỗi hay không', 'Chỉ khi có lỗi', 'Chỉ khi không có lỗi', 'Chỉ khi except không bắt được lỗi'], 'finally dành cho việc phải làm trong mọi trường hợp, như đóng tệp.'),
  ]),
  ...level<Exercise>(4, [
    out('b8-76', 'Hàm sửa danh sách', 'Danh sách truyền vào là chính nó, không phải bản sao. Kết quả là gì?', 'def xu_ly(ds):\n    ds.append(4)\n    ds = [0]\n    ds.append(5)\n\na = [1]\nxu_ly(a)\nprint(a)', ['[1, 4]', '[0, 5]', '[1]', '[1, 4, 5]'], 'append(4) sửa đúng danh sách a. Sau đó ds trỏ sang danh sách mới nên a không đổi nữa.'),
    out('b8-77', 'Thứ tự khi có lỗi', 'Theo dõi dòng nào chạy, dòng nào bị bỏ qua. Kết quả là gì?', 'try:\n    print("A")\n    x = [1, 2][5]\n    print("B")\nexcept IndexError:\n    print("C")\nfinally:\n    print("D")', ['A\nC\nD', 'A\nB\nC\nD', 'A\nB\nD', 'C\nD'], 'Lỗi xảy ra trước khi in B nên nhảy sang except, cuối cùng chạy finally.'),
    bug('b8-78', 'return nằm trong vòng lặp', 'Hàm phải cho biết mọi số đều dương. Với [3, -1] cần in False nhưng chương trình in True. Sửa dòng 5:', 'def deu_duong(a):\n    for x in a:\n        if x <= 0:\n            return False\n        return True\nprint(deu_duong([3, -1]))', 5, ['Không có thông báo lỗi, nhưng in ra True thay vì False', 'Hàm trả về True ngay sau khi xét số đầu tiên.'], ['    return True', '        break', '        return x > 0', '        return False or True'], 'False', 'Chỉ kết luận True sau khi đã xét hết danh sách, nên return True nằm ngoài vòng lặp.'),
  ]),
  ...level<Exercise>(5, [
    out('b8-79', 'Hàm nhận hàm', 'Hàm lap gọi f nhiều lần liên tiếp. Kết quả là gì?', 'def lap(f, n, x):\n    for i in range(n):\n        x = f(x)\n    return x\n\nprint(lap(lambda v: v * 2 + 1, 3, 1))', ['15', '7', '31', '13'], 'x lần lượt là 1, 3, 7, 15.'),
    quiz('b8-80', 'Nên bắt lỗi nào', 'Vì sao nên viết except ValueError: thay vì except: trống?', ['except: trống che cả những lỗi khác do gõ sai, rất khó tìm', 'except: trống chạy chậm hơn', 'except: trống không đúng cú pháp', 'except: trống không bắt được ValueError'], 'Bắt đúng loại lỗi dự kiến thì lỗi ngoài dự kiến vẫn hiện ra để sửa.'),
  ]),
];
