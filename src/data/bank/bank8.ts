import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank8: Exercise[] = [
  ...level<Exercise>(1, [
    out('b8-01', 'Gọi hàm', 'Lệnh trong hàm chỉ chạy khi hàm được gọi. Kết quả là gì?', 'def chao():\n    print("Chào bạn")\n\nprint("Bắt đầu")\nchao()', ['Bắt đầu\nChào bạn', 'Chào bạn\nBắt đầu', 'Chào bạn\nBắt đầu\nChào bạn', 'Bắt đầu'], 'Khối def chỉ định nghĩa hàm. Tới dòng chao() thì hàm mới được chạy.'),
    quiz('b8-02', 'Vai trò của return', 'Lệnh return trong hàm dùng để làm gì?', ['Trả kết quả về nơi gọi hàm', 'In kết quả ra màn hình', 'Chạy lại hàm từ đầu', 'Xóa các biến của hàm'], 'return đưa giá trị về nơi gọi để dùng tiếp, và kết thúc hàm.'),
    fill('b8-03', 'Định nghĩa hàm', 'Điền từ khóa để định nghĩa hàm:', '{{0}} binh_phuong(x):\n    return x * x\n\nprint(binh_phuong(6))', ['def', 'function', 'return', 'class'], 'Từ khóa def mở đầu phần định nghĩa hàm.'),
    tokens('b8-04', 'Định nghĩa hàm', 'Ghép dòng đầu của hàm tong có hai tham số a và b:', ['def', 'tong', '(', 'a', ',', 'b', ')', ':'], ['return', '='], 'Dòng def gồm tên hàm, các tham số trong ngoặc và dấu hai chấm.', [['def', 'tong', '(', 'b', ',', 'a', ')', ':']]),
    prog('b8-05', 'Viết hàm có return', 'Hàm nhân đôi', 'Viết hàm nhan_doi(x) trả về giá trị gấp đôi của x.', 'Hàm chỉ cần một dòng return.', {
      fn: [['nhan_doi(5)', '10'], ['nhan_doi(0)', '0'], ['nhan_doi(-3)', '-6', 'Số âm.'], ['nhan_doi(2.5)', '5.0', 'Số thực.']],
      sol: 'def nhan_doi(x):\n    return x * 2',
      hints: ['Dùng return, không dùng print.', 'return x * 2'],
    }),
    prog('b8-06', 'Viết hàm có return', 'Hàm chào hỏi', 'Viết hàm loi_chao(ten) trả về xâu "Xin chào, " nối với tên và dấu chấm than. Ví dụ loi_chao("Lan") trả về "Xin chào, Lan!".', 'Hàm có thể trả về xâu tạo bằng f-string.', {
      fn: [['loi_chao("Lan")', "'Xin chào, Lan!'"], ['loi_chao("Minh Anh")', "'Xin chào, Minh Anh!'"], ['loi_chao("")', '\'Xin chào, !\'', 'Tên rỗng.']],
      sol: 'def loi_chao(ten):\n    return f"Xin chào, {ten}!"',
      hints: ['Dùng f-string để chèn tên.', 'Chú ý dấu phẩy, dấu cách và dấu chấm than.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b8-07', 'Tham số mặc định', 'Tham số không được truyền sẽ lấy giá trị mặc định. Kết quả là gì?', 'def gia(so_luong, don_gia=5000):\n    return so_luong * don_gia\n\nprint(gia(2))\nprint(gia(2, 3000))', ['10000\n6000', '10000\n10000', '6000\n6000', '2\n6000'], 'Lần gọi đầu dùng đơn giá 5000, lần sau dùng 3000 được truyền vào.'),
    out('b8-08', 'Biến trong và ngoài hàm', 'Biến x trong hàm có phải biến x bên ngoài không?', 'x = 10\n\ndef doi():\n    x = 99\n    return x\n\nprint(doi(), x)', ['99 10', '99 99', '10 10', '10 99'], 'Phép gán trong hàm tạo ra biến riêng của hàm. Biến x bên ngoài vẫn là 10.'),
    bug('b8-09', 'Thiếu đối số', 'Chương trình dừng ở dòng 4. Cần in ra 12, sửa thế nào?', 'def dien_tich(dai, rong):\n    return dai * rong\n\nprint(dien_tich(4))', 4, ["TypeError: dien_tich() missing 1 required positional argument: 'rong'", 'Hàm cần hai giá trị nhưng lời gọi chỉ truyền một.'], ['print(dien_tich(4, 3))', 'print(dien_tich(4), 3)', 'print(dien_tich(12))', 'print(dien_tich(4 * 3))'], '12', 'Số đối số khi gọi phải khớp với số tham số không có giá trị mặc định.'),
    fill('b8-10', 'Bắt lỗi với try except', 'Điền loại lỗi để chương trình in Không phải số thay vì dừng:', 'try:\n    x = int("abc")\n    print(x)\nexcept {{0}}:\n    print("Không phải số")', ['ValueError', 'ZeroDivisionError', 'IndexError', 'NameError'], 'int() gặp xâu không đổi được thành số thì báo ValueError.'),
    quiz('b8-11', 'Khi nào except chạy', 'Trong khối try except, phần except chạy khi nào?', ['Khi có lỗi phù hợp xảy ra trong khối try', 'Luôn luôn chạy sau try', 'Khi khối try chạy xong không lỗi', 'Chỉ khi có lệnh return'], 'Không có lỗi thì except bị bỏ qua. Có lỗi thì Python rời khối try và chuyển sang except.'),
    prog('b8-12', 'Hàm kiểm tra điều kiện', 'Năm nhuận', 'Viết hàm la_nam_nhuan(nam) trả về True nếu là năm nhuận, ngược lại trả về False. Năm nhuận chia hết cho 4 nhưng không chia hết cho 100, hoặc chia hết cho 400.', 'Biểu thức điều kiện đã có giá trị True hoặc False nên trả về trực tiếp.', {
      fn: [['la_nam_nhuan(2024)', 'True'], ['la_nam_nhuan(2026)', 'False'], ['la_nam_nhuan(1900)', 'False', 'Chia hết cho 100 nhưng không chia hết cho 400.'], ['la_nam_nhuan(2000)', 'True', 'Chia hết cho 400.']],
      sol: 'def la_nam_nhuan(nam):\n    return nam % 400 == 0 or (nam % 4 == 0 and nam % 100 != 0)',
      hints: ['Viết được return <điều kiện> mà không cần if.', 'Hai khả năng nối với nhau bằng or.'],
    }),
    prog('b8-13', 'Trả về hai giá trị', 'Đổi giây', 'Viết hàm doi_giay(tong) trả về ba giá trị giờ, phút, giây (theo thứ tự đó) tương ứng với tổng số giây.', 'return a, b, c trả về một bộ ba giá trị.', {
      fn: [['doi_giay(3661)', '(1, 1, 1)'], ['doi_giay(59)', '(0, 0, 59)'], ['doi_giay(0)', '(0, 0, 0)', 'Không có giây nào.'], ['doi_giay(86400)', '(24, 0, 0)', 'Đúng một ngày.']],
      sol: 'def doi_giay(tong):\n    return tong // 3600, tong % 3600 // 60, tong % 60',
      hints: ['Giờ là tong // 3600.', 'Phút tính từ phần dư: tong % 3600 // 60.'],
    }),
    prog('b8-14', 'try except trong hàm', 'Đọc số an toàn', 'Viết hàm doc_so(chuoi) trả về số nguyên tương ứng với chuoi. Nếu chuoi không đổi được sang số nguyên thì trả về 0.', 'Đặt phép đổi kiểu trong try, trả về giá trị thay thế trong except.', {
      fn: [['doc_so("25")', '25'], ['doc_so("hai")', '0'], ['doc_so("-7")', '-7', 'Số âm.'], ['doc_so("3.5")', '0', 'Số thập phân không đổi trực tiếp được.'], ['doc_so("")', '0', 'Xâu rỗng.']],
      sol: 'def doc_so(chuoi):\n    try:\n        return int(chuoi)\n    except ValueError:\n        return 0',
      hints: ['Trong try: return int(chuoi).', 'Loại lỗi cần bắt là ValueError.'],
      mustUse: ['try'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b8-15', 'Hàm gọi hàm', 'Tính từ trong ra ngoài. Kết quả là gì?', 'def a(x):\n    return x + 1\n\ndef b(x):\n    return a(x) * 2\n\nprint(b(a(3)))', ['10', '8', '9', '12'], 'a(3) = 4, b(4) = a(4) * 2 = 5 * 2 = 10.'),
    out('b8-16', 'else và finally', 'Không có lỗi thì những phần nào chạy? Kết quả là gì?', 'try:\n    x = 10 // 5\nexcept ZeroDivisionError:\n    print("A")\nelse:\n    print("B", x)\nfinally:\n    print("C")', ['B 2\nC', 'A\nC', 'B 2', 'C'], 'else chạy khi không có lỗi, finally luôn chạy.'),
    bug('b8-17', 'Lệnh return đặt sai chỗ', 'Hàm phải trả về tổng 6 nhưng lại trả về 1. Sửa dòng 5:', 'def tong(a):\n    s = 0\n    for x in a:\n        s += x\n        return s\n\nprint(tong([1, 2, 3]))', 5, ['Không có thông báo lỗi, nhưng in ra 1 thay vì 6', 'return nằm trong vòng lặp nên hàm kết thúc ngay ở lượt đầu tiên.'], ['    return s', 'return s', '        print(s)', '        return s + x'], '6', 'Đưa return ra ngoài vòng lặp, cùng mức thụt lề với for.'),
    order('b8-18', 'Viết hàm kiểm tra', 'Sắp xếp để có hàm trả về True nếu danh sách a có ít nhất một số âm:', 'def co_so_am(a):\n    for x in a:\n        if x < 0: return True\n    return False', 'True False False', 'Gặp số âm đầu tiên thì kết luận ngay. Chỉ khi duyệt hết danh sách mới kết luận False.', { verify: { after: 'print(co_so_am([3, -1, 2]), co_so_am([1, 2]), co_so_am([]))' } }),
    prog('b8-19', 'Chia bài toán thành nhiều hàm', 'Số đảo ngược và số đối xứng', 'Viết hàm dao_nguoc(n) trả về số viết ngược của số nguyên không âm n, và hàm la_doi_xung(n) trả về True nếu n bằng số viết ngược của nó. Hàm thứ hai phải gọi hàm thứ nhất.', 'Viết hàm nhỏ trước, hàm lớn dùng lại hàm nhỏ.', {
      fn: [['la_doi_xung(1221)', 'True'], ['dao_nguoc(120)', '21'], ['la_doi_xung(10)', 'False', 'Chữ số cuối bằng 0.'], ['dao_nguoc(0)', '0', 'Số 0.'], ['la_doi_xung(7)', 'True', 'Số có một chữ số.']],
      start: 'def dao_nguoc(n):\n    # Trả về số viết ngược của n\n    pass\n\ndef la_doi_xung(n):\n    # Gọi dao_nguoc(n) ở đây\n    pass\n',
      sol: 'def dao_nguoc(n):\n    kq = 0\n    while n > 0:\n        kq = kq * 10 + n % 10\n        n //= 10\n    return kq\n\ndef la_doi_xung(n):\n    return dao_nguoc(n) == n',
      hints: ['Có thể dùng vòng while tách chữ số, hoặc int(str(n)[::-1]).', 'Hàm la_doi_xung chỉ cần một dòng return so sánh.'],
    }),
    prog('b8-20', 'Hàm kiểm tra điều kiện', 'Số nguyên tố tiếp theo', 'Viết hàm nguyen_to_tiep_theo(n) trả về số nguyên tố nhỏ nhất lớn hơn n (0 <= n <= 100000). Nên viết thêm một hàm phụ kiểm tra số nguyên tố.', 'Tách phần kiểm tra thành hàm riêng giúp vòng lặp chính rất ngắn.', {
      fn: [['nguyen_to_tiep_theo(10)', '11'], ['nguyen_to_tiep_theo(11)', '13'], ['nguyen_to_tiep_theo(0)', '2', 'Số nguyên tố đầu tiên.'], ['nguyen_to_tiep_theo(100000)', '100003', 'n lớn.']],
      sol: 'def la_nguyen_to(x):\n    if x < 2:\n        return False\n    i = 2\n    while i * i <= x:\n        if x % i == 0:\n            return False\n        i += 1\n    return True\n\ndef nguyen_to_tiep_theo(n):\n    x = n + 1\n    while not la_nguyen_to(x):\n        x += 1\n    return x',
      hints: ['Viết hàm la_nguyen_to(x) trước.', 'Bắt đầu từ n + 1, tăng dần cho đến khi gặp số nguyên tố.'],
    }),
    prog('b8-21', 'Bắt nhiều loại lỗi', 'Lấy phần tử an toàn', 'Viết hàm lay(a, vi_tri) trả về phần tử của danh sách a ở chỉ số vi_tri, trong đó vi_tri là một xâu. Nếu vi_tri không phải số nguyên thì trả về "Sai chỉ số". Nếu chỉ số vượt phạm vi thì trả về "Ngoài danh sách".', 'Mỗi loại lỗi có một nhánh except riêng để trả về thông báo phù hợp.', {
      fn: [['lay([5, 6, 7], "1")', '6'], ['lay([5, 6, 7], "9")', "'Ngoài danh sách'"], ['lay([5, 6, 7], "x")', "'Sai chỉ số'"], ['lay([], "0")', '\'Ngoài danh sách\'', 'Danh sách rỗng.'], ['lay(["a"], "-1")', '\'a\'', 'Chỉ số âm vẫn hợp lệ.']],
      sol: 'def lay(a, vi_tri):\n    try:\n        return a[int(vi_tri)]\n    except ValueError:\n        return "Sai chỉ số"\n    except IndexError:\n        return "Ngoài danh sách"',
      hints: ['Đặt cả phép đổi kiểu và phép lấy phần tử trong try.', 'int() báo ValueError, còn lấy phần tử ngoài phạm vi báo IndexError.'],
      mustUse: ['try'],
    }),
    prog('b8-22', 'Hàm sửa danh sách truyền vào', 'Chuẩn hóa điểm', 'Viết hàm chuan_hoa(diem) trả về danh sách mới, trong đó điểm nhỏ hơn 0 thành 0, điểm lớn hơn 10 thành 10, các điểm khác giữ nguyên. Danh sách ban đầu không được thay đổi.', 'Tạo danh sách mới thay vì gán lại phần tử của danh sách được truyền vào.', {
      fn: [['chuan_hoa([5, 12, -3])', '[5, 10, 0]'], ['chuan_hoa([])', '[]'], ['(lambda a: (chuan_hoa(a), a))([11, 4])', '([10, 4], [11, 4])', 'Danh sách ban đầu phải giữ nguyên.'], ['chuan_hoa([0, 10])', '[0, 10]', 'Đúng hai mốc.']],
      sol: 'def chuan_hoa(diem):\n    kq = []\n    for d in diem:\n        if d < 0:\n            kq.append(0)\n        elif d > 10:\n            kq.append(10)\n        else:\n            kq.append(d)\n    return kq',
      hints: ['Tạo kq = [] rồi append() giá trị đã điều chỉnh.', 'Cũng có thể viết min(10, max(0, d)).'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b8-23', 'Giá trị mặc định là danh sách', 'Danh sách mặc định chỉ được tạo một lần khi định nghĩa hàm. Kết quả là gì?', 'def them(x, a=[]):\n    a.append(x)\n    return a\n\nthem(1)\nprint(them(2))\nprint(them(3, []))', ['[1, 2]\n[3]', '[2]\n[3]', '[1, 2]\n[1, 2, 3]', '[2]\n[2, 3]'], 'Hai lần gọi đầu dùng chung một danh sách mặc định. Lần cuối truyền danh sách mới nên chỉ có số 3.'),
    prog('b8-24', 'Chia bài toán thành nhiều hàm', 'Số bạn bè', 'Hai số khác nhau là bạn bè nếu tổng các ước nhỏ hơn chính nó của số này bằng số kia và ngược lại. Viết hàm ban_be(n) trả về số là bạn của n (1 <= n <= 100000), hoặc trả về 0 nếu n không có bạn. Ví dụ 220 và 284 là hai số bạn bè.', 'Viết hàm tính tổng ước, gọi nó hai lần. Duyệt ước theo cặp đến căn bậc hai để hàm chạy nhanh.', {
      fn: [['ban_be(220)', '284'], ['ban_be(10)', '0'], ['ban_be(284)', '220', 'Chiều ngược lại.'], ['ban_be(6)', '0', 'Số 6 có tổng ước bằng chính nó nên không tính.'], ['ban_be(1)', '0', 'Số nhỏ nhất.'], ['ban_be(66928)', '66992', 'Số lớn.']],
      sol: 'def tong_uoc(n):\n    tong = 0\n    i = 1\n    while i * i <= n:\n        if n % i == 0:\n            tong += i\n            if i != n // i:\n                tong += n // i\n        i += 1\n    return tong - n\n\ndef ban_be(n):\n    m = tong_uoc(n)\n    if m != n and m > 0 and tong_uoc(m) == n:\n        return m\n    return 0',
      hints: ['Viết hàm tong_uoc(n) trả về tổng các ước nhỏ hơn n.', 'm = tong_uoc(n) là ứng viên duy nhất, chỉ cần kiểm tra tong_uoc(m) == n và m khác n.'],
    }),
    prog('b8-25', 'Hàm có nhiều tham số', 'Gộp các khoảng thời gian', 'Viết hàm tong_thoi_gian(a, b, c, d) cho hai khoảng thời gian từ a đến b và từ c đến d (a <= b, c <= d). Hàm trả về tổng số phút được phủ bởi ít nhất một trong hai khoảng, phần trùng nhau chỉ tính một lần.', 'Lấy tổng độ dài hai khoảng trừ đi phần chung. Phần chung không được âm.', {
      fn: [['tong_thoi_gian(0, 10, 5, 12)', '12'], ['tong_thoi_gian(0, 3, 7, 9)', '5'], ['tong_thoi_gian(1, 20, 5, 6)', '19', 'Khoảng này nằm trong khoảng kia.'], ['tong_thoi_gian(7, 9, 0, 3)', '5', 'Khoảng thứ hai diễn ra trước.'], ['tong_thoi_gian(4, 4, 4, 4)', '0', 'Hai khoảng có độ dài 0.']],
      sol: 'def tong_thoi_gian(a, b, c, d):\n    chung = min(b, d) - max(a, c)\n    if chung < 0:\n        chung = 0\n    return (b - a) + (d - c) - chung',
      hints: ['Phần chung bắt đầu ở max(a, c) và kết thúc ở min(b, d).', 'Nếu phần chung tính ra số âm thì hai khoảng không trùng nhau, coi phần chung bằng 0.'],
    }),
    prog('b8-26', 'Bắt lỗi và xử lí dữ liệu', 'Máy tính từng dòng', 'Viết hàm tinh(bieu_thuc) nhận xâu dạng "a phép b", các phần cách nhau một dấu cách, với phép là +, -, * hoặc //. Trả về kết quả (số nguyên). Nếu chia cho 0 thì trả về "Chia cho 0". Nếu xâu sai dạng (thiếu phần, thừa phần, phép lạ, không phải số) thì trả về "Không hợp lệ".', 'Tách xâu và đổi kiểu trong try, rồi bắt riêng ZeroDivisionError và ValueError.', {
      fn: [['tinh("7 * 6")', '42'], ['tinh("5 // 0")', "'Chia cho 0'"], ['tinh("5 +")', "'Không hợp lệ'"], ['tinh("8 ? 2")', '\'Không hợp lệ\'', 'Phép tính lạ.'], ['tinh("a - 1")', '\'Không hợp lệ\'', 'Không phải số.'], ['tinh("-9 // 2")', '-5', 'Số âm.'], ['tinh("1 + 2 + 3")', '\'Không hợp lệ\'', 'Thừa phần.']],
      sol: 'def tinh(bieu_thuc):\n    try:\n        a, phep, b = bieu_thuc.split()\n        a = int(a)\n        b = int(b)\n        if phep == "+":\n            return a + b\n        if phep == "-":\n            return a - b\n        if phep == "*":\n            return a * b\n        if phep == "//":\n            return a // b\n        return "Không hợp lệ"\n    except ZeroDivisionError:\n        return "Chia cho 0"\n    except ValueError:\n        return "Không hợp lệ"',
      hints: ['a, phep, b = bieu_thuc.split() báo ValueError khi số phần khác 3.', 'Phép lạ không gây lỗi nên phải tự trả về "Không hợp lệ" sau khi xét hết bốn phép.'],
      mustUse: ['try'],
    }),
    prog('b8-27', 'Hàm nhận hàm làm tham số', 'Áp dụng nhiều lần', 'Viết hàm lap_lai(f, x, n) trả về kết quả khi áp dụng hàm f liên tiếp n lần lên x. Ví dụ với f cộng thêm 3, lap_lai(f, 1, 4) là 13. Khi n bằng 0 thì trả về x.', 'Hàm trong Python cũng là một giá trị, truyền vào được và gọi bằng f(x).', {
      fn: [['lap_lai(lambda t: t + 3, 1, 4)', '13'], ['lap_lai(lambda t: t * 2, 5, 0)', '5'], ['lap_lai(lambda t: t * 2, 1, 20)', '1048576', 'Nhân đôi nhiều lần.'], ['lap_lai(lambda s: "(" + s + ")", "a", 3)', '\'(((a)))\'', 'Áp dụng lên xâu.']],
      sol: 'def lap_lai(f, x, n):\n    for i in range(n):\n        x = f(x)\n    return x',
      hints: ['lambda t: t + 3 là cách viết gọn của một hàm nhận t và trả về t + 3.', 'Trong vòng lặp, gán lại x = f(x).'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b8-28', 'Hệ cơ số', 'Đổi cơ số bất kì', 'Viết hàm doi_co_so(chuoi, tu, sang) nhận một số không âm viết ở cơ số tu dưới dạng xâu, trả về xâu biểu diễn số đó ở cơ số sang (các cơ số từ 2 đến 16). Các chữ số lớn hơn 9 dùng chữ hoa A đến F. Nếu chuoi có ký tự không hợp lệ với cơ số tu hoặc rỗng thì trả về "Sai".', 'Đi qua số thập phân ở giữa: đổi xâu ra số, rồi đổi số ra xâu bằng cách chia liên tiếp.', {
      fn: [['doi_co_so("1101", 2, 10)', "'13'"], ['doi_co_so("255", 10, 16)', "'FF'"], ['doi_co_so("129", 8, 10)', "'Sai'"], ['doi_co_so("0", 2, 16)', '\'0\'', 'Số 0.'], ['doi_co_so("", 10, 2)', '\'Sai\'', 'Xâu rỗng.'], ['doi_co_so("ABCDEF", 16, 2)', '\'101010111100110111101111\'', 'Số dài.']],
      sol: 'def doi_co_so(chuoi, tu, sang):\n    chu_so = "0123456789ABCDEF"\n    if chuoi == "":\n        return "Sai"\n    n = 0\n    for c in chuoi:\n        v = chu_so.find(c)\n        if v == -1 or v >= tu:\n            return "Sai"\n        n = n * tu + v\n    if n == 0:\n        return "0"\n    kq = ""\n    while n > 0:\n        kq = chu_so[n % sang] + kq\n        n //= sang\n    return kq',
      hints: ['Xâu "0123456789ABCDEF" vừa cho giá trị của một chữ số (bằng find), vừa cho ký tự của một giá trị (bằng chỉ số).', 'Ghép số: n = n * tu + giá trị chữ số. Đổi ngược: lấy n % sang rồi n //= sang.'],
    }),
    prog('b8-29', 'Chia bài toán thành nhiều hàm', 'Số La Mã', 'Viết hàm la_ma(n) trả về số La Mã của n (1 <= n <= 3999). Các ký hiệu: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. Các trường hợp trừ: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900.', 'Lập bảng 13 giá trị từ lớn đến nhỏ, gồm cả các trường hợp trừ. Còn trừ được giá trị nào thì ghi ký hiệu đó.', {
      fn: [['la_ma(2026)', "'MMXXVI'"], ['la_ma(4)', "'IV'"], ['la_ma(1994)', '\'MCMXCIV\'', 'Nhiều trường hợp trừ.'], ['la_ma(3999)', '\'MMMCMXCIX\'', 'Số lớn nhất.'], ['la_ma(1)', '\'I\'', 'Số nhỏ nhất.'], ['la_ma(888)', '\'DCCCLXXXVIII\'', 'Xâu rất dài.']],
      sol: 'def la_ma(n):\n    gia_tri = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1]\n    ky_hieu = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"]\n    kq = ""\n    for i in range(len(gia_tri)):\n        while n >= gia_tri[i]:\n            kq += ky_hieu[i]\n            n -= gia_tri[i]\n    return kq',
      hints: ['Tạo hai danh sách song song: giá trị và ký hiệu, sắp từ lớn đến nhỏ, có cả 900, 400, 90, 40, 9, 4.', 'Với mỗi giá trị, trong khi n còn lớn hơn hoặc bằng thì ghi ký hiệu và trừ đi.'],
    }),
    prog('b8-30', 'Hàm xử lí số lớn', 'Lũy thừa rồi lấy chữ số cuối', 'Viết hàm cuoi(a, b, k) trả về k chữ số cuối của a mũ b dưới dạng xâu có đúng k ký tự (thêm số 0 ở đầu nếu cần). Biết 1 <= a <= 10 mũ 9, 0 <= b <= 10 mũ 18, 1 <= k <= 9. Không tính trực tiếp a ** b vì kết quả quá lớn.', 'Chỉ giữ k chữ số cuối ở mỗi bước. Viết b thành tổng các lũy thừa của 2 thì chỉ cần khoảng 60 lần nhân.', {
      fn: [['cuoi(2, 10, 2)', "'24'"], ['cuoi(5, 1, 3)', "'005'"], ['cuoi(7, 0, 1)', '\'1\'', 'Mũ 0.'], ['cuoi(10, 100, 4)', '\'0000\'', 'Các chữ số cuối đều là 0.'], ['cuoi(123456789, 1000000000000000000, 9)', '\'000000001\'', 'Số mũ rất lớn.']],
      sol: 'def cuoi(a, b, k):\n    m = 10 ** k\n    kq = 1\n    a %= m\n    while b > 0:\n        if b % 2 == 1:\n            kq = kq * a % m\n        a = a * a % m\n        b //= 2\n    s = str(kq % m)\n    return "0" * (k - len(s)) + s',
      hints: ['k chữ số cuối của một số là phần dư khi chia cho 10 ** k.', 'a mũ b bằng (a * a) mũ (b // 2), nhân thêm a nếu b lẻ. Lặp lại khi b còn lớn hơn 0, mỗi phép nhân đều lấy dư.'],
    }),
  ]),
];
