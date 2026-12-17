import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank10: Exercise[] = [
  ...level<Exercise>(1, [
    quiz('b10-01', 'Phân loại lỗi', 'Chương trình chạy xong, không báo lỗi, nhưng kết quả sai. Đó là loại lỗi nào?', ['Lỗi lôgic', 'Lỗi cú pháp', 'Lỗi khi chạy', 'Lỗi bàn phím'], 'Python không phát hiện được lỗi lôgic. Người viết phải tự đối chiếu kết quả.'),
    out('b10-02', 'Lỗi khi chạy', 'Chương trình dừng ở dòng nào? Chọn kết quả đúng:', 'print("Bắt đầu")\nprint(8 / 0)\nprint("Kết thúc")', ['Bắt đầu\nLỗi ZeroDivisionError', 'Bắt đầu\nKết thúc', 'Lỗi ZeroDivisionError', 'Bắt đầu\nLỗi ValueError'], 'Dòng 1 đã chạy xong. Dòng 2 chia cho 0 nên chương trình dừng, dòng 3 không được chạy.'),
    fill('b10-03', 'Kiểm thử với assert', 'Điền từ khóa để kiểm tra hàm cho kết quả đúng:', 'def gap_ba(x):\n    return x * 3\n\n{{0}} gap_ba(4) == 12\nprint("Đạt")', ['assert', 'check', 'test', 'return'], 'assert không làm gì khi điều kiện đúng, và báo AssertionError khi điều kiện sai.'),
    tokens('b10-04', 'In biến trung gian', 'Ghép lệnh in tên và giá trị của biến tong để dò lỗi:', ['print', '(', '"tong ="', ',', 'tong', ')'], ['assert', '"tong"'], 'In kèm tên biến giúp biết số nào là của biến nào.'),
    prog('b10-05', 'Sửa lỗi cú pháp và kiểu', 'Sửa chương trình chào', 'Chương trình cần đọc tên rồi in Chào kèm tên đó, ví dụ Chào Lan. Có hai lỗi cú pháp, hãy sửa lại.', 'Mỗi dấu ngoặc và dấu nháy mở ra đều phải được đóng lại.', {
      io: [['Lan', 'Chào Lan'], ['Minh', 'Chào Minh'], ['Nguyễn An', 'Chào Nguyễn An', 'Tên có dấu cách.']],
      start: 'ten = input(\nprint("Chào, ten)\n',
      sol: 'ten = input()\nprint("Chào", ten)',
      hints: ['Dòng 1 thiếu dấu ngoặc đóng.', 'Dòng 2 thiếu dấu nháy đóng sau chữ Chào.'],
    }),
    prog('b10-06', 'Sửa lỗi cú pháp và kiểu', 'Sửa chương trình cộng hai số', 'Chương trình đọc hai số nguyên, mỗi số một dòng, và in tổng. Hiện tại nhập 2 và 3 lại in ra 23. Hãy sửa.', 'Hai giá trị đọc từ input() là xâu nên dấu + nối chúng lại thay vì cộng.', {
      io: [['2\n3', '5'], ['10\n-4', '6'], ['0\n0', '0', 'Hai số 0.']],
      start: 'a = input()\nb = input()\nprint(a + b)\n',
      sol: 'a = int(input())\nb = int(input())\nprint(a + b)',
      hints: ['Kết quả 23 là xâu "2" nối với xâu "3".', 'Đổi dữ liệu nhập sang số bằng int().'],
    }),
  ]),
  ...level<Exercise>(2, [
    quiz('b10-07', 'Đọc thông báo lỗi', 'Thông báo lỗi có nhiều dòng. Nên đọc dòng nào trước tiên?', ['Dòng cuối, có tên lỗi và lí do', 'Dòng đầu tiên', 'Dòng dài nhất', 'Không cần đọc, chạy lại là được'], 'Dòng cuối nói loại lỗi và lí do. Sau đó nhìn lên trên để biết số dòng gây lỗi.'),
    out('b10-08', 'Phân loại lỗi', 'Lỗi gì xảy ra ở dòng cuối?', 'tuoi = "15"\nprint(tuoi)\nprint(tuoi + 1)', ['15\nLỗi TypeError', '15\n16', '15\n151', '15\nLỗi ValueError'], 'tuoi là xâu, không cộng được với số nguyên nên Python báo TypeError.'),
    bug('b10-09', 'Nhầm tên biến', 'Chương trình báo lỗi ở dòng 4. Chọn cách sửa:', 'tong_diem = 0\nfor d in [8, 9]:\n    tong_diem += d\nprint(tong_diem / so_mon)', 4, ["NameError: name 'so_mon' is not defined", 'Biến so_mon chưa được tạo ở đâu cả.'], ['print(tong_diem / 2)', 'print(tong_diem / so_diem)', 'print(tong_diem / "2")', 'print(tong_diem / so mon)'], '8.5', 'Có hai điểm nên chia cho 2. Tốt hơn nữa là lưu danh sách vào biến rồi chia cho len() của nó.'),
    fill('b10-10', 'Bắt lỗi và xem lí do', 'Điền từ để lưu lỗi vào biến e rồi in ra lí do:', 'try:\n    print([1, 2][5])\nexcept IndexError {{0}} e:\n    print("Lỗi:", e)', ['as', 'is', 'in', '='], 'except <loại lỗi> as e giúp xem lại thông báo lỗi.'),
    quiz('b10-11', 'Chọn bộ test', 'Hàm la_chan(n) kiểm tra số chẵn. Bộ test nào tốt nhất?', ['la_chan(4), la_chan(7), la_chan(0), la_chan(-2)', 'la_chan(2), la_chan(4), la_chan(6)', 'la_chan(8)', 'la_chan(1), la_chan(3), la_chan(5)'], 'Bộ test tốt có cả trường hợp đúng, trường hợp sai và các giá trị đặc biệt như 0, số âm.'),
    prog('b10-12', 'Sửa lỗi lôgic', 'Sửa hàm tính tích', 'Hàm tich(a) phải trả về tích các số trong danh sách a, nhưng luôn trả về 0. Hãy sửa để mọi test đều đạt. Danh sách rỗng có tích bằng 1.', 'Giá trị ban đầu của phép nhân dồn phải là 1.', {
      fn: [['tich([2, 3, 4])', '24'], ['tich([5])', '5'], ['tich([])', '1', 'Danh sách rỗng.'], ['tich([7, 0, 2])', '0', 'Có số 0.']],
      start: 'def tich(a):\n    kq = 0\n    for x in a:\n        kq *= x\n    return kq\n',
      sol: 'def tich(a):\n    kq = 1\n    for x in a:\n        kq *= x\n    return kq',
      hints: ['Thử tính tay với [2, 3, 4]: kq thay đổi thế nào sau mỗi lượt?', 'Số 0 nhân với số nào cũng bằng 0.'],
    }),
    prog('b10-13', 'Sửa lỗi lôgic', 'Sửa vòng lặp thiếu phần tử', 'Hàm dem_chan(n) phải đếm các số chẵn từ 1 đến n, kể cả n. Với n = 10 hàm trả về 4 thay vì 5. Hãy sửa.', 'range(1, n) dừng trước n nên bỏ sót chính số n.', {
      fn: [['dem_chan(10)', '5'], ['dem_chan(3)', '1'], ['dem_chan(1)', '0', 'Không có số chẵn nào.'], ['dem_chan(2)', '1', 'Đúng một số chẵn, nằm ở cuối.']],
      start: 'def dem_chan(n):\n    dem = 0\n    for i in range(1, n):\n        if i % 2 == 0:\n            dem += 1\n    return dem\n',
      sol: 'def dem_chan(n):\n    dem = 0\n    for i in range(1, n + 1):\n        if i % 2 == 0:\n            dem += 1\n    return dem',
      hints: ['In thử các giá trị của i để xem số nào bị thiếu.', 'Điểm dừng của range phải là n + 1.'],
    }),
    prog('b10-14', 'Xử lí trường hợp đặc biệt', 'Sửa hàm tìm tên dài nhất', 'Hàm dai_nhat(ds) trả về tên dài nhất trong danh sách, nếu nhiều tên dài bằng nhau thì lấy tên đầu tiên. Hàm bị lỗi khi danh sách rỗng. Sửa để trường hợp đó trả về xâu rỗng "".', 'Kiểm tra trường hợp đặc biệt ở ngay đầu hàm.', {
      fn: [['dai_nhat(["An", "Phương", "Minh"])', "'Phương'"], ['dai_nhat([])', "''"], ['dai_nhat(["Lan", "Nam"])', '\'Lan\'', 'Hai tên dài bằng nhau.'], ['dai_nhat(["Tú"])', '\'Tú\'', 'Chỉ có một tên.']],
      start: 'def dai_nhat(ds):\n    kq = ds[0]\n    for ten in ds:\n        if len(ten) > len(kq):\n            kq = ten\n    return kq\n',
      sol: 'def dai_nhat(ds):\n    kq = ""\n    for ten in ds:\n        if len(ten) > len(kq):\n            kq = ten\n    return kq',
      hints: ['ds[0] báo IndexError khi ds rỗng.', 'Có thể thêm if len(ds) == 0: return "", hoặc khởi tạo kq = "".'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b10-15', 'Theo dõi bằng lệnh in', 'Lệnh in giúp thấy giá trị ở từng lượt. Kết quả là gì?', 'a = [3, 1, 2]\nmax_so = 0\nfor x in a:\n    if x > max_so:\n        max_so = x\n    print(x, max_so)', ['3 3\n1 3\n2 3', '3 3\n1 1\n2 2', '3 0\n1 3\n2 3', '3 3\n1 3\n2 2'], 'max_so chỉ thay đổi ở lượt đầu tiên, sau đó giữ nguyên giá trị 3.'),
    bug('b10-16', 'Sai điều kiện dừng', 'Vòng lặp tính 5 + 4 + 3 + 2 + 1 phải cho 15 nhưng chạy mãi không dừng. Sửa dòng 5:', 'n = 5\ntong = 0\nwhile n != 0:\n    tong += n\n    n -= 2\nprint(tong)', 5, ['TimeoutError', 'n lần lượt là 5, 3, 1, -1, -3... không bao giờ bằng 0.'], ['    n -= 1', '    n += 1', '    n -= 5', '    n //= 2'], '15', 'Giảm 1 mỗi lượt thì n chắc chắn chạm 0. Dùng điều kiện n > 0 cũng an toàn hơn n != 0.'),
    order('b10-17', 'Bắt lỗi với try except', 'Sắp xếp để chương trình in ra Sai rồi in Hết (dòng in Tốt không được chạy):', 'try:\n    x = int("12a")\n    print("Tốt")\nexcept ValueError: print("Sai")\nprint("Hết")', 'Sai\nHết', 'int("12a") gây lỗi nên Python bỏ qua phần còn lại của try và chuyển sang except. Dòng cuối nằm ngoài nên luôn chạy.'),
    quiz('b10-18', 'So sánh số thực', 'Hàm trả về 0.30000000000000004 trong khi đáp án là 0.3. Cách viết assert nào đúng?', ['assert abs(f() - 0.3) < 1e-9', 'assert f() == 0.3', 'assert f() = 0.3', 'assert int(f()) == 0.3'], 'Số thực có sai số rất nhỏ, nên so sánh hiệu của chúng với một ngưỡng nhỏ.'),
    prog('b10-19', 'Sửa lỗi lôgic', 'Sửa hàm xếp loại', 'Hàm xep_loai(d) phải trả về "Giỏi" nếu d >= 8, "Khá" nếu d >= 6.5, "Đạt" nếu d >= 5, còn lại "Chưa đạt". Điểm 9 đang được xếp loại "Đạt". Hãy sửa.', 'Các điều kiện >= phải xét từ mốc cao đến mốc thấp.', {
      fn: [['xep_loai(9)', "'Giỏi'"], ['xep_loai(5.5)', "'Đạt'"], ['xep_loai(6.5)', '\'Khá\'', 'Đúng mốc 6.5.'], ['xep_loai(8)', '\'Giỏi\'', 'Đúng mốc 8.'], ['xep_loai(4.9)', '\'Chưa đạt\'', 'Ngay dưới mốc 5.']],
      start: 'def xep_loai(d):\n    if d >= 5:\n        return "Đạt"\n    elif d >= 6.5:\n        return "Khá"\n    elif d >= 8:\n        return "Giỏi"\n    return "Chưa đạt"\n',
      sol: 'def xep_loai(d):\n    if d >= 8:\n        return "Giỏi"\n    elif d >= 6.5:\n        return "Khá"\n    elif d >= 5:\n        return "Đạt"\n    return "Chưa đạt"',
      hints: ['Điểm 9 thỏa mãn ngay điều kiện đầu tiên d >= 5.', 'Đảo thứ tự các nhánh.'],
    }),
    prog('b10-20', 'Sửa lỗi lôgic', 'Sửa hàm kiểm tra tăng dần', 'Hàm tang_dan(a) phải trả về True nếu mỗi số không nhỏ hơn số đứng trước. Hàm hiện tại trả về True quá sớm. Hãy sửa.', 'Một cặp đúng thứ tự chưa đủ để kết luận. Chỉ kết luận True sau khi đã xét hết các cặp.', {
      fn: [['tang_dan([1, 2, 2, 5])', 'True'], ['tang_dan([1, 5, 3])', 'False'], ['tang_dan([])', 'True', 'Danh sách rỗng được coi là tăng dần.'], ['tang_dan([4])', 'True', 'Chỉ có một số.'], ['tang_dan([3, 1])', 'False', 'Sai ngay từ cặp đầu.']],
      start: 'def tang_dan(a):\n    for i in range(len(a) - 1):\n        if a[i] <= a[i + 1]:\n            return True\n        else:\n            return False\n',
      sol: 'def tang_dan(a):\n    for i in range(len(a) - 1):\n        if a[i] > a[i + 1]:\n            return False\n    return True',
      hints: ['Gặp một cặp sai thứ tự thì kết luận False ngay.', 'return True đặt sau vòng lặp, cùng mức thụt lề với for.'],
    }),
    prog('b10-21', 'Xử lí dữ liệu sai', 'Trung bình từ dữ liệu lỗi', 'Đọc một dòng gồm các mục cách nhau dấu cách. Mục nào đổi được sang số thực thì dùng, mục nào không đổi được thì bỏ qua. In số mục bị bỏ qua và trung bình các mục hợp lệ (làm tròn 2 chữ số) trên một dòng. Nếu không có mục hợp lệ thì in số mục bị bỏ qua và chữ Trống.', 'Đặt try except bên trong vòng lặp để một mục lỗi không làm dừng cả chương trình.', {
      io: [['7 8 vắng 9', '1 8.0'], ['vắng hỏng', '2 Trống'], ['10', '0 10.0', 'Chỉ có một mục.'], ['3.5 4,5 x 6', '2 4.75', 'Mục 4,5 dùng dấu phẩy nên không hợp lệ.']],
      sol: 'bo = 0\na = []\nfor muc in input().split():\n    try:\n        a.append(float(muc))\n    except ValueError:\n        bo += 1\nif len(a) == 0:\n    print(bo, "Trống")\nelse:\n    print(bo, round(sum(a) / len(a), 2))',
      hints: ['Trong vòng lặp: try đổi sang float, except ValueError thì tăng biến đếm.', 'Kiểm tra danh sách rỗng trước khi chia.'],
      mustUse: ['try'],
    }),
    prog('b10-22', 'Sửa lỗi lôgic', 'Sửa hàm đếm từ', 'Hàm dem_tu(cau) phải đếm số từ trong câu. Với câu có hai dấu cách liền nhau, hàm trả về sai. Hãy sửa để dấu cách thừa ở đầu, cuối và giữa câu đều không ảnh hưởng.', 'split(" ") tách ở từng dấu cách nên sinh ra xâu rỗng. split() không có tham số bỏ qua mọi khoảng trắng thừa.', {
      fn: [['dem_tu("hôm  nay trời đẹp")', '4'], ['dem_tu("xin chào")', '2'], ['dem_tu("")', '0', 'Câu rỗng không có từ nào.'], ['dem_tu("   một   ")', '1', 'Dấu cách ở hai đầu.']],
      start: 'def dem_tu(cau):\n    return len(cau.split(" "))\n',
      sol: 'def dem_tu(cau):\n    return len(cau.split())',
      hints: ['In thử "a  b".split(" ") để xem kết quả.', 'Gọi split() không có tham số.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b10-23', 'finally luôn chạy', 'Theo dõi thứ tự các khối khi có lỗi. Kết quả là gì?', 'def f(x):\n    try:\n        return 10 // x\n    except ZeroDivisionError:\n        return -1\n    finally:\n        print("xong", x)\n\nprint(f(5), f(0))', ['xong 5\nxong 0\n2 -1', '2 -1', 'xong 5\n2\nxong 0\n-1', 'xong 5\nxong 0'], 'finally chạy ngay trước khi hàm trả kết quả. Hai lời gọi chạy xong rồi print bên ngoài mới in.'),
    prog('b10-24', 'Tìm phản ví dụ', 'Tìm dữ liệu làm hàm sai', 'Hàm nghi_ngo(n) được cho là trả về True khi n là số nguyên tố, nhưng nó có lỗi. Viết hàm phan_vi_du() trả về số nguyên dương nhỏ nhất mà nghi_ngo cho kết quả sai. Hãy tự viết một hàm kiểm tra chắc chắn đúng để đối chiếu.', 'So hàm nghi ngờ với một hàm đơn giản, chắc chắn đúng, trên nhiều giá trị nhỏ. Đây là cách tìm lỗi rất hiệu quả.', {
      fn: [['phan_vi_du()', '25'], ['nghi_ngo(7)', 'True'], ['nghi_ngo(phan_vi_du())', 'True', 'Hàm nghi_ngo được giữ nguyên, không sửa.']],
      start: 'def nghi_ngo(n):\n    if n < 2:\n        return False\n    return n in (2, 3) or (n % 2 != 0 and n % 3 != 0)\n\ndef phan_vi_du():\n    # Viết code ở đây\n    pass\n',
      sol: 'def nghi_ngo(n):\n    if n < 2:\n        return False\n    return n in (2, 3) or (n % 2 != 0 and n % 3 != 0)\n\ndef chac_chan(n):\n    if n < 2:\n        return False\n    for i in range(2, n):\n        if n % i == 0:\n            return False\n    return True\n\ndef phan_vi_du():\n    n = 1\n    while nghi_ngo(n) == chac_chan(n):\n        n += 1\n    return n',
      hints: ['Viết hàm chac_chan(n) thử chia cho mọi số từ 2 đến n - 1.', 'Tăng n từ 1 cho đến khi hai hàm cho kết quả khác nhau.'],
    }),
    prog('b10-25', 'Sửa nhiều lỗi', 'Sửa hàm tìm khoảng cách lớn nhất', 'Hàm chenh_lech(a) phải trả về hiệu lớn nhất a[j] - a[i] với i < j (có thể âm khi dãy giảm dần). Danh sách có ít nhất hai số. Hàm có hai lỗi lôgic, hãy sửa.', 'Giá trị khởi đầu bằng 0 sai khi dãy giảm dần, và phải cập nhật kết quả trước khi cập nhật số nhỏ nhất để i luôn nhỏ hơn j.', {
      fn: [['chenh_lech([3, 8, 1, 5])', '5'], ['chenh_lech([9, 7, 4])', '-2'], ['chenh_lech([1, 2])', '1', 'Chỉ có hai số.'], ['chenh_lech([5, 5, 5])', '0', 'Các số bằng nhau.'], ['chenh_lech([7, 1, 5, 3, 6, 4])', '5', 'Mua thấp rồi bán cao sau đó.']],
      start: 'def chenh_lech(a):\n    tot = 0\n    nho = a[0]\n    for x in a:\n        nho = min(nho, x)\n        tot = max(tot, x - nho)\n    return tot\n',
      sol: 'def chenh_lech(a):\n    tot = a[1] - a[0]\n    nho = a[0]\n    for x in a[1:]:\n        tot = max(tot, x - nho)\n        nho = min(nho, x)\n    return tot',
      hints: ['Thử với [9, 7, 4]: kết quả đúng là -2, vì sao hàm trả về 0?', 'Khởi tạo tot = a[1] - a[0], duyệt từ phần tử thứ hai, và cập nhật tot trước rồi mới cập nhật nho.'],
    }),
    prog('b10-26', 'Viết bộ test tự động', 'Máy chấm bài', 'Viết hàm cham(f, bo_test) trong đó bo_test là danh sách các cặp (đầu vào, kết quả mong đợi). Hàm gọi f với từng đầu vào và trả về số test đạt. Nếu f gây lỗi ở một test thì test đó không đạt và tiếp tục chấm test sau.', 'Bắt Exception bao gồm mọi loại lỗi khi chạy, nhờ đó một test hỏng không làm dừng cả quá trình chấm.', {
      fn: [['cham(abs, [(-3, 3), (4, 4), (0, 1)])', '2'], ['cham(len, [("abc", 3), (5, 1)])', '1'], ['cham(int, [])', '0', 'Không có test nào.'], ['cham(lambda x: 10 // x, [(0, 0), (5, 2), (0, 1), (3, 3)])', '2', 'Hàm bị lỗi ở một vài test.']],
      sol: 'def cham(f, bo_test):\n    dat = 0\n    for dau_vao, mong_doi in bo_test:\n        try:\n            if f(dau_vao) == mong_doi:\n                dat += 1\n        except Exception:\n            pass\n    return dat',
      hints: ['Đặt try except bên trong vòng lặp.', 'except Exception: bắt được mọi lỗi khi chạy. Lệnh pass nghĩa là không làm gì.'],
      mustUse: ['try'],
    }),
    prog('b10-27', 'Kiểm tra dữ liệu', 'Kiểm tra bảng điểm', 'Đọc n, sau đó là n dòng, mỗi dòng có dạng tên:điểm. Một dòng hợp lệ khi có đúng một dấu hai chấm, tên khác rỗng, điểm là số từ 0 đến 10. In số thứ tự (từ 1) của các dòng không hợp lệ trên một dòng, cách nhau dấu cách. Nếu mọi dòng đều hợp lệ thì in OK.', 'Gom phần kiểm tra một dòng vào một hàm trả về True hoặc False, phần còn lại của chương trình sẽ rất gọn.', {
      io: [['3\nLan:8\nNam:11\nHoa 9', '2 3'], ['1\nAn:10', 'OK'], ['4\n:5\nBo:\nCa:abc\nDu:-1', '1 2 3 4', 'Bốn kiểu sai khác nhau.'], ['2\nA:1:2\nB:0', '1', 'Thừa dấu hai chấm.']],
      sol: 'def hop_le(dong):\n    phan = dong.split(":")\n    if len(phan) != 2 or phan[0].strip() == "":\n        return False\n    try:\n        return 0 <= float(phan[1]) <= 10\n    except ValueError:\n        return False\n\nn = int(input())\nsai = []\nfor i in range(1, n + 1):\n    if not hop_le(input()):\n        sai.append(i)\nif len(sai) == 0:\n    print("OK")\nelse:\n    print(*sai)',
      hints: ['Viết hàm hop_le(dong): tách bằng split(":") và kiểm tra số phần.', 'Đổi điểm sang float trong try, nếu lỗi thì dòng đó không hợp lệ.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b10-28', 'Tìm vị trí lỗi bằng chia đôi', 'Phiên bản lỗi đầu tiên', 'Một phần mềm có các phiên bản từ 1 đến n (n <= 10 mũ 18). Từ một phiên bản nào đó trở đi, mọi phiên bản đều lỗi. Hàm kiem_tra(v) trả về True nếu phiên bản v bị lỗi. Viết hàm tim_loi(n, kiem_tra) trả về phiên bản lỗi đầu tiên, hoặc -1 nếu không có phiên bản nào lỗi.', 'Thử phiên bản ở giữa: nếu lỗi thì lỗi đầu tiên nằm ở nửa trước (kể cả giữa), nếu không thì nằm ở nửa sau. Chỉ cần khoảng 60 lần thử.', {
      fn: [['tim_loi(10, lambda v: v >= 4)', '4'], ['tim_loi(5, lambda v: False)', '-1'], ['tim_loi(1, lambda v: True)', '1', 'Chỉ có một phiên bản và bị lỗi.'], ['tim_loi(100, lambda v: v >= 100)', '100', 'Chỉ phiên bản cuối bị lỗi.'], ['tim_loi(1000000000000000000, lambda v: v >= 123456789012345678)', '123456789012345678', 'n rất lớn.']],
      sol: 'def tim_loi(n, kiem_tra):\n    trai = 1\n    phai = n + 1\n    while trai < phai:\n        giua = (trai + phai) // 2\n        if kiem_tra(giua):\n            phai = giua\n        else:\n            trai = giua + 1\n    if trai > n:\n        return -1\n    return trai',
      hints: ['Giữ khoảng từ trai đến phai chắc chắn chứa đáp án, coi n + 1 là "không có lỗi".', 'Nếu phiên bản giữa bị lỗi thì phai = giua, ngược lại trai = giua + 1.'],
    }),
    prog('b10-29', 'Kiểm thử theo tính chất', 'Hàm nào sai?', 'Có ba hàm sắp xếp, một số hàm bị lỗi. Viết hàm kiem_dinh(f) trả về True nếu f sắp xếp đúng tăng dần mọi danh sách gồm tối đa 4 số, mỗi số từ 0 đến 2, và không làm thay đổi danh sách được truyền vào. Ngược lại trả về False. Gặp lỗi khi chạy f cũng tính là sai.', 'Danh sách ngắn với giá trị nhỏ nhưng đủ mọi trường hợp thường bắt được hầu hết lỗi. Nhớ truyền bản sao và so lại danh sách ban đầu.', {
      fn: [['kiem_dinh(sorted)', 'True'], ['kiem_dinh(lambda a: a)', 'False'], ['kiem_dinh(lambda a: sorted(set(a)))', 'False', 'Hàm này làm mất các số trùng nhau.'], ['kiem_dinh(lambda a: a.sort() or a)', 'False', 'Hàm này sắp đúng nhưng sửa danh sách gốc.'], ['kiem_dinh(lambda a: [min(a)] + sorted(a)[1:])', 'False', 'Hàm này bị lỗi khi danh sách rỗng.'], ['kiem_dinh(lambda a: sorted(a)[:])', 'True', 'Hàm này đúng.']],
      sol: 'def sinh(n):\n    if n == 0:\n        return [[]]\n    kq = []\n    for a in sinh(n - 1):\n        for x in range(3):\n            kq.append(a + [x])\n    return kq\n\ndef kiem_dinh(f):\n    for n in range(5):\n        for a in sinh(n):\n            ban_sao = a[:]\n            try:\n                if f(a) != sorted(ban_sao) or a != ban_sao:\n                    return False\n            except Exception:\n                return False\n    return True',
      hints: ['Cần sinh mọi danh sách dài 0, 1, 2, 3, 4 với các số 0, 1, 2. Có thể dùng các vòng lặp lồng nhau, hoặc thêm dần từng số vào các danh sách ngắn hơn.', 'Với mỗi danh sách: giữ bản sao, gọi f trong try, so kết quả với sorted(bản sao), rồi kiểm tra danh sách gốc có bị đổi không.'],
    }),
    prog('b10-30', 'Sửa lỗi hiệu năng', 'Chương trình đúng nhưng quá chậm', 'Hàm dem_trung(a) trả về số cặp vị trí (i, j) với i < j và a[i] == a[j]. Hàm cho kết quả đúng nhưng mất nhiều phút với danh sách 100000 số. Viết lại để chạy dưới một giây. Các số nằm trong khoảng từ 0 đến 1000.', 'Đếm số lần xuất hiện của mỗi giá trị. Giá trị xuất hiện k lần tạo ra k * (k - 1) // 2 cặp.', {
      fn: [['dem_trung([1, 2, 1, 1])', '3'], ['dem_trung([5, 6, 7])', '0'], ['dem_trung([])', '0', 'Danh sách rỗng.'], ['dem_trung([4] * 10)', '45', 'Mọi số giống nhau.']],
      large: [['dem_trung([i * i % 1001 for i in range(100000)])', '34006664', 'Danh sách 100000 số.']],
      start: 'def dem_trung(a):\n    dem = 0\n    for i in range(len(a)):\n        for j in range(i + 1, len(a)):\n            if a[i] == a[j]:\n                dem += 1\n    return dem\n',
      sol: 'def dem_trung(a):\n    so_lan = [0] * 1001\n    for x in a:\n        so_lan[x] += 1\n    tong = 0\n    for k in so_lan:\n        tong += k * (k - 1) // 2\n    return tong',
      hints: ['Hai vòng lặp lồng nhau với 100000 số là khoảng 5 tỉ lần so sánh.', 'Nếu một số xuất hiện k lần thì có bao nhiêu cặp vị trí chứa số đó? Thử với k = 2, 3, 4.'],
    }),
  ]),
];
