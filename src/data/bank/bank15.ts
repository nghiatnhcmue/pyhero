import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank15: Exercise[] = [
  ...level<Exercise>(1, [
    out('b15-01', 'Theo dõi lời gọi đệ quy', 'Hàm in trước rồi mới gọi lại chính nó. Kết quả là gì?', 'def dem(n):\n    if n == 0:\n        return\n    print(n, end=" ")\n    dem(n - 1)\n\ndem(4)', ['4 3 2 1 ', '1 2 3 4 ', '4 3 2 1 0 ', '4 '], 'Mỗi lời gọi in n rồi gọi với n nhỏ hơn, dừng khi n bằng 0.'),
    quiz('b15-02', 'Điều kiện dừng', 'Hàm đệ quy bắt buộc phải có phần nào để không chạy mãi?', ['Trường hợp dừng không gọi lại chính nó', 'Một vòng lặp for', 'Biến toàn cục', 'Lệnh print() ở cuối'], 'Mỗi lời gọi phải tiến gần tới trường hợp dừng, nơi kết quả được biết ngay.'),
    fill('b15-03', 'Bước thu nhỏ bài toán', 'Điền để hàm tính tổng 1 + 2 + ... + n:', 'def tong(n):\n    if n == 0:\n        return 0\n    return n + tong({{0}})\n\nprint(tong(5))', ['n - 1', 'n', 'n + 1', '1'], 'Tổng đến n bằng n cộng với tổng đến n - 1.'),
    tokens('b15-04', 'Viết lời gọi đệ quy', 'Ghép lệnh lưu vào kq giá trị n nhân với giai thừa của n - 1 (hàm gt tính giai thừa):', ['kq', '=', 'n', '*', 'gt', '(', 'n', '-', '1', ')'], ['+', '[', ']'], 'n! = n * (n - 1)!, nên hàm gt được gọi với n - 1.'),
    prog('b15-05', 'Đệ quy đơn giản', 'Giai thừa đệ quy', 'Viết hàm đệ quy gt(n) trả về n giai thừa (0 <= n <= 100). Quy ước 0! = 1.', 'Trường hợp dừng là n = 0, các trường hợp khác dùng n * gt(n - 1).', {
      fn: [['gt(5)', '120'], ['gt(0)', '1'], ['gt(1)', '1', 'Số nhỏ.'], ['gt(20)', '2432902008176640000', 'Kết quả lớn.']],
      sol: 'def gt(n):\n    if n == 0:\n        return 1\n    return n * gt(n - 1)',
      hints: ['Viết trường hợp dừng trước: n == 0 thì trả về 1.', 'Đừng quên return trước n * gt(n - 1).'],
    }),
    prog('b15-06', 'Đệ quy trên xâu', 'Đảo xâu bằng đệ quy', 'Viết hàm đệ quy dao(s) trả về xâu s viết ngược. Xâu dài không quá 200 ký tự.', 'Xâu đảo ngược bằng phần còn lại đảo ngược rồi nối thêm ký tự đầu.', {
      fn: [['dao("abc")', "'cba'"], ['dao("")', "''"], ['dao("a")', '\'a\'', 'Chỉ có một ký tự.'], ['dao("đệ quy")', '\'yuq ệđ\'', 'Có dấu cách và chữ có dấu.']],
      sol: 'def dao(s):\n    if s == "":\n        return ""\n    return dao(s[1:]) + s[0]',
      hints: ['Trường hợp dừng: xâu rỗng.', 's[1:] là phần còn lại sau khi bỏ ký tự đầu.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b15-07', 'Lệnh đặt sau lời gọi', 'Lệnh in nằm sau lời gọi đệ quy. Kết quả là gì?', 'def f(n):\n    if n > 0:\n        f(n - 1)\n        print(n, end=" ")\n\nf(3)', ['1 2 3 ', '3 2 1 ', '3 ', '0 1 2 3 '], 'Phải chờ f(n - 1) xong mới in n, nên số nhỏ được in trước.'),
    out('b15-08', 'Hai lời gọi đệ quy', 'Mỗi lời gọi tạo ra hai lời gọi con. Kết quả là gì?', 'def f(n):\n    if n == 0:\n        return 1\n    return f(n - 1) + f(n - 1)\n\nprint(f(4))', ['16', '8', '5', '4'], 'Giá trị tăng gấp đôi ở mỗi bậc: 1, 2, 4, 8, 16.'),
    bug('b15-09', 'Quên return kết quả', 'Chương trình báo lỗi khi cộng số với None. Sửa dòng 4:', 'def tong(a):\n    if len(a) == 0:\n        return 0\n    a[0] + tong(a[1:])\n\nprint(tong([1, 2, 3]))', 4, ["TypeError: unsupported operand type(s) for +: 'int' and 'NoneType'", 'Dòng 4 tính xong rồi bỏ kết quả đi vì thiếu return, nên lời gọi bên trong trả về None.'], ['    return a[0] + tong(a[1:])', '    print(a[0] + tong(a[1:]))', '    return tong(a[1:])', '    return a[0] + tong(a)'], '6', 'Mọi nhánh của hàm đệ quy đều phải trả kết quả về cho lời gọi phía trên.'),
    fill('b15-10', 'Ước chung lớn nhất đệ quy', 'Điền lời gọi đúng của thuật toán Ơ-clit:', 'def ucln(a, b):\n    if b == 0:\n        return a\n    return ucln({{0}})\n\nprint(ucln(48, 36))', ['b, a % b', 'a % b, b', 'a, b % a', 'b, a // b'], 'ucln(a, b) = ucln(b, a % b). Số thứ hai giảm dần về 0.'),
    quiz('b15-11', 'Số tập con', 'Có 10 món ăn, mỗi món có thể chọn hoặc không. Có bao nhiêu cách chọn (kể cả không chọn món nào)?', ['1024', '100', '20', '10'], 'Mỗi món có 2 khả năng, nên có 2 mũ 10 = 1024 cách.'),
    prog('b15-12', 'Đệ quy chữ số', 'Đổi sang nhị phân bằng đệ quy', 'Viết hàm đệ quy nhi_phan(n) trả về dạng nhị phân của số nguyên không âm n dưới dạng xâu. Không dùng bin() hay vòng lặp.', 'Dạng nhị phân của n gồm dạng nhị phân của n // 2 rồi nối thêm chữ số n % 2.', {
      fn: [['nhi_phan(13)', "'1101'"], ['nhi_phan(0)', "'0'"], ['nhi_phan(1)', '\'1\'', 'Trường hợp dừng.'], ['nhi_phan(1000)', '\'1111101000\'', 'Số lớn hơn.']],
      sol: 'def nhi_phan(n):\n    if n < 2:\n        return str(n)\n    return nhi_phan(n // 2) + str(n % 2)',
      hints: ['Với n là 0 hoặc 1 thì trả về str(n).', 'Chữ số cuối là n % 2, phần phía trước là nhi_phan(n // 2).'],
    }),
    prog('b15-13', 'Đệ quy trên danh sách', 'Số lớn nhất bằng đệ quy', 'Viết hàm đệ quy lon_nhat(a) trả về số lớn nhất của danh sách a (từ 1 đến 200 số). Không dùng max() trên cả danh sách và không dùng vòng lặp.', 'So sánh phần tử đầu với số lớn nhất của phần còn lại.', {
      fn: [['lon_nhat([3, 9, 2])', '9'], ['lon_nhat([5])', '5'], ['lon_nhat([-4, -1, -7])', '-1', 'Các số đều âm.'], ['lon_nhat([8, 8, 8])', '8', 'Các số bằng nhau.']],
      sol: 'def lon_nhat(a):\n    if len(a) == 1:\n        return a[0]\n    con_lai = lon_nhat(a[1:])\n    if a[0] > con_lai:\n        return a[0]\n    return con_lai',
      hints: ['Trường hợp dừng: danh sách có một phần tử.', 'Lưu kết quả của lời gọi đệ quy vào biến để không gọi hai lần.'],
    }),
    prog('b15-14', 'Nhớ kết quả đã tính', 'Fibonacci có nhớ', 'Dãy Fibonacci: f(0) = 0, f(1) = 1, f(n) = f(n - 1) + f(n - 2). Viết hàm fib(n) với n đến 300, dùng đệ quy kèm từ điển ghi nhớ hoặc @cache.', 'Mỗi giá trị chỉ được tính một lần, nên số bước chỉ bằng n thay vì tăng theo cấp số nhân.', {
      fn: [['fib(10)', '55'], ['fib(1)', '1'], ['fib(0)', '0', 'Số đầu tiên của dãy.'], ['fib(300)', '222232244629420445529739893461909967206666939096499764990979600', 'Không ghi nhớ thì không bao giờ xong.']],
      sol: 'nho = {0: 0, 1: 1}\n\ndef fib(n):\n    if n not in nho:\n        nho[n] = fib(n - 1) + fib(n - 2)\n    return nho[n]',
      hints: ['Tạo từ điển nho = {0: 0, 1: 1} bên ngoài hàm.', 'Nếu n đã có trong từ điển thì trả về ngay, nếu chưa thì tính rồi lưu lại.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b15-15', 'Sinh xâu nhị phân', 'Hàm nối thêm 0 rồi 1 vào xâu đang xây. Kết quả là gì?', 'def sinh(s):\n    if len(s) == 2:\n        print(s, end=" ")\n        return\n    sinh(s + "0")\n    sinh(s + "1")\n\nsinh("")', ['00 01 10 11 ', '00 10 01 11 ', '0 1 00 01 10 11 ', '11 10 01 00 '], 'Nhánh "0" được đi hết trước, sau đó mới tới nhánh "1".'),
    bug('b15-16', 'Lưu danh sách mà không sao chép', 'Cần lưu mọi tập con của [1, 2] nhưng kết quả toàn danh sách rỗng. Sửa dòng 4:', 'kq, chon = [], []\ndef thu(i):\n    if i == 3:\n        kq.append(chon)\n        return\n    thu(i + 1)\n    chon.append(i)\n    thu(i + 1)\n    chon.pop()\nthu(1)\nprint(kq)', 4, ['Không có thông báo lỗi, nhưng in ra [[], [], [], []]', 'Bốn phần tử của kq đều là cùng một danh sách chon, về sau đã bị pop hết.'], ['        kq.append(chon[:])', '        kq.append([chon])', '        kq = chon[:]', '        kq.append(i)'], '[[], [2], [1], [1, 2]]', 'chon[:] tạo bản sao tại thời điểm lưu, các thay đổi sau không ảnh hưởng.'),
    order('b15-17', 'Sinh hoán vị', 'Sắp xếp để in mọi cách xếp thứ tự ba chữ a, b, c:', 'def thu(s, con):\n    if con == "": print(s, end=" ")\n    for c in con:\n        thu(s + c, con.replace(c, ""))\nthu("", "abc")', 'abc acb bac bca cab cba ', 'Chọn một chữ trong các chữ còn lại, rồi gọi tiếp với phần còn lại đã bỏ chữ đó.', { alsoOk: [[1, 3, 4, 2, 5]] }),
    quiz('b15-18', 'Vì sao Fibonacci đệ quy chậm', 'Vì sao hàm fib(n) đệ quy không ghi nhớ rất chậm với n = 50?', ['Cùng một giá trị bị tính lại rất nhiều lần', 'Python không hỗ trợ đệ quy', 'Số Fibonacci thứ 50 quá lớn', 'Thiếu trường hợp dừng'], 'fib(48) được gọi 2 lần, fib(47) 3 lần, fib(40) tới 89 lần... Ghi nhớ kết quả thì mỗi giá trị chỉ tính một lần.'),
    prog('b15-19', 'Đệ quy trên danh sách lồng nhau', 'Trải phẳng danh sách', 'Viết hàm trai_phang(a) nhận một danh sách có thể chứa các danh sách con lồng nhau nhiều tầng, trả về danh sách mọi số theo thứ tự xuất hiện.', 'Gặp danh sách con thì gọi lại chính hàm này, gặp số thì thêm vào kết quả.', {
      fn: [['trai_phang([1, [2, [3, 4]], 5])', '[1, 2, 3, 4, 5]'], ['trai_phang([])', '[]'], ['trai_phang([[[[7]]]])', '[7]', 'Lồng nhau nhiều tầng.'], ['trai_phang([[], [1, []], 2])', '[1, 2]', 'Có danh sách con rỗng.']],
      sol: 'def trai_phang(a):\n    kq = []\n    for x in a:\n        if isinstance(x, list):\n            kq += trai_phang(x)\n        else:\n            kq.append(x)\n    return kq',
      hints: ['isinstance(x, list) cho biết x có phải danh sách không.', 'kq += trai_phang(x) nối mọi phần tử của danh sách con đã trải phẳng.'],
    }),
    prog('b15-20', 'Công thức tháp Hà Nội', 'Các bước chuyển tháp', 'Có n đĩa ở cột A, cần chuyển sang cột C, dùng cột B làm trung gian. Mỗi lần chuyển một đĩa và không đặt đĩa lớn lên đĩa nhỏ. Viết hàm thap(n, a, b, c) trả về danh sách các bước dạng "A->C", chuyển n đĩa từ cột a sang cột c qua cột b với ít bước nhất (1 <= n <= 10).', 'Chuyển n - 1 đĩa nhỏ sang cột trung gian, chuyển đĩa lớn nhất, rồi chuyển n - 1 đĩa nhỏ lên trên nó.', {
      fn: [['thap(1, "A", "B", "C")', "['A->C']"], ['thap(2, "A", "B", "C")', "['A->B', 'A->C', 'B->C']"], ['thap(3, "X", "Y", "Z")', '[\'X->Z\', \'X->Y\', \'Z->Y\', \'X->Z\', \'Y->X\', \'Y->Z\', \'X->Z\']', 'Tên cột khác.'], ['len(thap(10, "A", "B", "C"))', '1023', 'Số bước là 2 mũ 10 trừ 1.']],
      sol: 'def thap(n, a, b, c):\n    if n == 0:\n        return []\n    return thap(n - 1, a, c, b) + [a + "->" + c] + thap(n - 1, b, a, c)',
      hints: ['Chọn trường hợp dừng là n = 0: không cần bước nào.', 'Lời gọi đầu chuyển n - 1 đĩa từ a sang b, nên cột trung gian lúc đó là c.'],
    }),
    prog('b15-21', 'Quay lui trên tập con', 'Các tập con có tổng bằng s', 'Viết hàm tap_con(a, s) nhận danh sách a gồm các số nguyên dương khác nhau đã sắp tăng dần (tối đa 15 số). Trả về danh sách mọi tập con có tổng bằng s. Mỗi tập con là danh sách tăng dần, các tập con xếp theo thứ tự từ điển (như Python so sánh danh sách).', 'Chọn phần tử tiếp theo từ trái sang phải. Vượt quá s thì dừng ngay vì các số sau còn lớn hơn.', {
      fn: [['tap_con([1, 2, 3, 4], 5)', '[[1, 4], [2, 3]]'], ['tap_con([5, 6], 4)', '[]'], ['tap_con([1, 2, 3], 6)', '[[1, 2, 3]]', 'Phải lấy hết.'], ['tap_con([2, 4, 6, 8, 10], 12)', '[[2, 4, 6], [2, 10], [4, 8]]', 'Nhiều tập con có số phần tử khác nhau.']],
      sol: 'def tap_con(a, s):\n    kq = []\n    chon = []\n\n    def thu(i, con):\n        if con == 0:\n            kq.append(chon[:])\n            return\n        for j in range(i, len(a)):\n            if a[j] > con:\n                break\n            chon.append(a[j])\n            thu(j + 1, con - a[j])\n            chon.pop()\n\n    thu(0, s)\n    return kq',
      hints: ['Hàm thu(i, con): chọn tiếp từ vị trí i, còn thiếu con.', 'Ba bước: thêm a[j], gọi thu(j + 1, con - a[j]), rồi bỏ a[j] ra.'],
    }),
    prog('b15-22', 'Chia để trị', 'Lũy thừa nhanh đếm số phép nhân', 'Viết hàm luy_thua(a, n) trả về bộ (a mũ n, số phép nhân) khi tính theo cách: n = 0 thì kết quả 1, không nhân; n chẵn thì tính b = a mũ (n // 2) rồi lấy b * b (1 phép nhân); n lẻ thì lấy a nhân với a mũ (n - 1) (1 phép nhân).', 'Cứ tối đa hai bước thì số mũ giảm một nửa, nên số phép nhân chỉ khoảng 2 * log2(n).', {
      fn: [['luy_thua(2, 10)', '(1024, 5)'], ['luy_thua(5, 0)', '(1, 0)'], ['luy_thua(3, 1)', '(3, 1)', 'Số mũ bằng 1.'], ['luy_thua(1, 1000000)', '(1, 26)', 'Số mũ rất lớn nhưng ít phép nhân.']],
      sol: 'def luy_thua(a, n):\n    if n == 0:\n        return 1, 0\n    if n % 2 == 0:\n        b, dem = luy_thua(a, n // 2)\n        return b * b, dem + 1\n    b, dem = luy_thua(a, n - 1)\n    return a * b, dem + 1',
      hints: ['Hàm trả về hai giá trị, nhận lại bằng b, dem = luy_thua(...).', 'Chỉ gọi đệ quy một lần ở mỗi nhánh.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b15-23', 'Theo dõi đệ quy trên chữ số', 'Kết quả in ra là gì?', 'def f(n):\n    if n < 10:\n        return n\n    s = 0\n    while n > 0:\n        s += n % 10\n        n //= 10\n    return f(s)\n\nprint(f(98765))', ['8', '35', '5', '9'], '9 + 8 + 7 + 6 + 5 = 35, vẫn có hai chữ số nên gọi tiếp: 3 + 5 = 8.'),
    prog('b15-24', 'Sinh cấu hình bằng quay lui', 'Sinh dãy ngoặc đúng', 'Viết hàm ngoac(n) trả về danh sách mọi dãy ngoặc đúng gồm n cặp ngoặc tròn, theo thứ tự từ điển (dấu ( đứng trước dấu )). Biết 1 <= n <= 8.', 'Được thêm ( khi chưa đủ n dấu mở, được thêm ) khi số dấu đóng còn ít hơn số dấu mở.', {
      fn: [['ngoac(2)', "['(())', '()()']"], ['ngoac(1)', "['()']"], ['ngoac(3)', '[\'((()))\', \'(()())\', \'(())()\', \'()(())\', \'()()()\']', 'Có 5 dãy.'], ['len(ngoac(8))', '1430', 'n lớn nhất.']],
      sol: 'def ngoac(n):\n    kq = []\n\n    def thu(s, mo, dong):\n        if dong == n:\n            kq.append(s)\n            return\n        if mo < n:\n            thu(s + "(", mo + 1, dong)\n        if dong < mo:\n            thu(s + ")", mo, dong + 1)\n\n    thu("", 0, 0)\n    return kq',
      hints: ['Hàm đệ quy giữ xâu đang xây, số dấu mở và số dấu đóng đã dùng.', 'Thử dấu ( trước dấu ) thì kết quả tự theo thứ tự từ điển.'],
    }),
    prog('b15-25', 'Hoán vị và cắt nhánh', 'Hoán vị không có hai số kề liên tiếp', 'Viết hàm hoan_vi(n) trả về số hoán vị của 1, 2, ..., n mà không có hai số đứng cạnh nhau hơn kém nhau đúng 1. Biết 1 <= n <= 8.', 'Đặt từng số một và bỏ ngay các nhánh vi phạm, thay vì sinh hết hoán vị rồi mới kiểm tra.', {
      fn: [['hoan_vi(4)', '2'], ['hoan_vi(1)', '1'], ['hoan_vi(3)', '0', 'Không có hoán vị nào.'], ['hoan_vi(5)', '14', 'Có vài cách.'], ['hoan_vi(8)', '5242', 'n lớn nhất.']],
      sol: 'def hoan_vi(n):\n    dung = [False] * (n + 1)\n\n    def thu(so_da_dat, truoc):\n        if so_da_dat == n:\n            return 1\n        dem = 0\n        for x in range(1, n + 1):\n            if not dung[x] and abs(x - truoc) != 1:\n                dung[x] = True\n                dem += thu(so_da_dat + 1, x)\n                dung[x] = False\n        return dem\n\n    return thu(0, -5)',
      hints: ['Giữ danh sách đánh dấu số nào đã dùng và số vừa đặt ở vị trí trước.', 'Số đầu tiên không có số đứng trước, truyền vào một giá trị xa như -5 để điều kiện luôn đúng.'],
    }),
    prog('b15-26', 'Chia để trị', 'Lát nền bằng gạch chữ L', 'Tấm nền n x n ô (n là lũy thừa của 2, n <= 256) có một ô đặt cột ở hàng h, cột c (tính từ 0). Phần còn lại được lát bằng các viên gạch hình chữ L, mỗi viên phủ 3 ô. Viết hàm đệ quy cat(n, h, c) trả về số viên cần dùng theo cách sau: n = 1 thì không cần viên nào. Nếu n lớn hơn, đặt một viên ở chính giữa để mỗi góc phần tư đều có đúng một ô đã bị chiếm, rồi lát tiếp từng góc phần tư.', 'Viên gạch ở giữa phủ 3 ô thuộc 3 góc phần tư không chứa cột, biến mỗi góc thành bài toán nhỏ giống bài ban đầu.', {
      fn: [['cat(2, 0, 0)', '1'], ['cat(4, 1, 2)', '5'], ['cat(1, 0, 0)', '0', 'Chỉ có ô đặt cột.'], ['cat(256, 100, 200)', '21845', 'Tấm nền lớn nhất.']],
      sol: 'def cat(n, h, c):\n    if n == 1:\n        return 0\n    m = n // 2\n    dem = 1\n    for i in (0, 1):\n        for j in (0, 1):\n            if h // m == i and c // m == j:\n                dem += cat(m, h % m, c % m)\n            else:\n                dem += cat(m, (m - 1) * (1 - i), (m - 1) * (1 - j))\n    return dem',
      hints: ['Góc phần tư chứa ô đặt cột là (h // m, c // m) với m = n // 2.', 'Ba góc còn lại có ô bị chiếm ở sát tâm tấm nền. Kết quả cũng bằng (n * n - 1) // 3, dùng để tự kiểm tra.'],
    }),
    prog('b15-27', 'Quay lui có nhớ', 'Tách xâu thành các từ', 'Viết hàm so_cach(s, tu_dien) trả về số cách tách xâu s thành dãy các từ có trong danh sách tu_dien (các từ khác nhau, khác rỗng). Xâu dài không quá 200 ký tự.', 'Thử mọi từ khớp với phần đầu, phần còn lại là bài toán nhỏ hơn. Ghi nhớ theo vị trí để không tính lại.', {
      fn: [['so_cach("banana", ["ba", "na", "nana"])', '2'], ['so_cach("abc", ["a", "b"])', '0'], ['so_cach("", ["a"])', '1', 'Xâu rỗng có đúng một cách tách.'], ['so_cach("a" * 100, ["a", "aa", "aaa"])', '180396380815100901214157639', 'Số cách rất lớn.']],
      sol: 'def so_cach(s, tu_dien):\n    nho = {}\n\n    def dem(i):\n        if i == len(s):\n            return 1\n        if i not in nho:\n            nho[i] = sum(dem(i + len(t)) for t in tu_dien if s.startswith(t, i))\n        return nho[i]\n\n    return dem(0)',
      hints: ['Gọi dem(i) là số cách tách phần từ vị trí i đến hết. dem(len(s)) = 1.', 's.startswith(t, i) kiểm tra từ t có khớp tại vị trí i không. Nhớ lưu kết quả của từng i.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b15-28', 'Quay lui và cắt nhánh', 'Chia kẹo thành k phần bằng nhau', 'Viết hàm chia(a, k) trả về True nếu chia được tất cả các gói kẹo (số nguyên dương, tối đa 14 gói) thành k nhóm có tổng bằng nhau, ngược lại trả về False. Mỗi nhóm có ít nhất một gói.', 'Xếp gói lớn trước để phát hiện bế tắc sớm, và nếu đặt vào một nhóm rỗng không được thì khỏi thử các nhóm rỗng khác.', {
      fn: [['chia([4, 3, 2, 3, 5, 2, 1], 4)', 'True'], ['chia([1, 2, 3, 4], 3)', 'False'], ['chia([5], 1)', 'True', 'Chỉ có một nhóm.'], ['chia([2, 2, 2, 2, 3, 4, 5], 4)', 'False', 'Tổng chia hết cho k nhưng không chia được.'], ['chia([10, 10, 10, 7, 7, 7, 7, 7, 7, 6, 6, 6, 10, 10], 5)', 'False', 'Nhiều gói, cần cắt nhánh tốt.']],
      sol: 'def chia(a, k):\n    tong = sum(a)\n    if tong % k != 0 or len(a) < k:\n        return False\n    dich = tong // k\n    a = sorted(a, reverse=True)\n    if a[0] > dich:\n        return False\n    nhom = [0] * k\n\n    def dat(i):\n        if i == len(a):\n            return True\n        da_thu = set()\n        for j in range(k):\n            if nhom[j] + a[i] <= dich and nhom[j] not in da_thu:\n                da_thu.add(nhom[j])\n                nhom[j] += a[i]\n                if dat(i + 1):\n                    return True\n                nhom[j] -= a[i]\n        return False\n\n    return dat(0)',
      hints: ['Mỗi nhóm phải có tổng đúng bằng tong // k. Xếp lần lượt từng gói vào một nhóm còn đủ chỗ.', 'Sắp các gói giảm dần. Hai nhóm đang có cùng tổng thì chỉ cần thử một nhóm.'],
    }),
    prog('b15-29', 'Quay lui trên bảng', 'Giải ô chữ số 4 x 4', 'Bảng 4 x 4 chứa các số từ 0 đến 4, số 0 là ô trống. Viết hàm giai(a) trả về số cách điền các ô trống bằng số từ 1 đến 4 sao cho mỗi hàng, mỗi cột và mỗi khối 2 x 2 ở bốn góc đều có đủ bốn số khác nhau. Dữ liệu cho sẵn có thể đã vi phạm, khi đó trả về 0.', 'Điền từng ô trống, chỉ thử các số chưa có trong hàng, cột và khối của ô đó.', {
      fn: [['giai([[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 0]])', '1'], ['giai([[1, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])', '0'], ['giai([[0] * 4 for i in range(4)])', '288', 'Bảng trống hoàn toàn.'], ['giai([[1, 0, 0, 0], [0, 0, 0, 2], [0, 3, 0, 0], [0, 0, 4, 0]])', '1', 'Bảng có vài số cho trước.']],
      sol: 'def giai(a):\n    a = [hang[:] for hang in a]\n\n    def hop_le(h, c, v):\n        for k in range(4):\n            if k != c and a[h][k] == v:\n                return False\n            if k != h and a[k][c] == v:\n                return False\n            x, y = h // 2 * 2 + k // 2, c // 2 * 2 + k % 2\n            if (x, y) != (h, c) and a[x][y] == v:\n                return False\n        return True\n\n    for h in range(4):\n        for c in range(4):\n            if a[h][c] != 0 and not hop_le(h, c, a[h][c]):\n                return 0\n    trong = [(h, c) for h in range(4) for c in range(4) if a[h][c] == 0]\n\n    def thu(i):\n        if i == len(trong):\n            return 1\n        h, c = trong[i]\n        dem = 0\n        for v in range(1, 5):\n            if hop_le(h, c, v):\n                a[h][c] = v\n                dem += thu(i + 1)\n                a[h][c] = 0\n        return dem\n\n    return thu(0)',
      hints: ['Viết hàm hop_le(h, c, v) kiểm tra v có trùng với ô khác trong hàng, cột, khối không.', 'Khối của ô (h, c) bắt đầu từ hàng h // 2 * 2 và cột c // 2 * 2. Kiểm tra dữ liệu ban đầu trước khi điền.'],
    }),
    prog('b15-30', 'Chia đôi tập hợp', 'Tập con có tổng lớn nhất không quá s', 'Viết hàm tot_nhat(a, s) trả về tổng lớn nhất không vượt quá s của một tập con (có thể rỗng) của a. Danh sách có tối đa 30 số nguyên dương tới 10 mũ 12, s không âm. Thử hết 2 mũ 30 tập con là quá chậm.', 'Chia a thành hai nửa, mỗi nửa chỉ có 2 mũ 15 tổng. Sắp xếp một bên rồi với mỗi tổng của bên kia, tìm nhị phân tổng lớn nhất còn ghép được.', {
      fn: [['tot_nhat([3, 34, 4, 12, 5, 2], 10)', '10'], ['tot_nhat([7, 8], 5)', '0'], ['tot_nhat([], 9)', '0', 'Danh sách rỗng.'], ['tot_nhat([5, 5, 5], 14)', '10', 'Không đạt được đúng s.']],
      large: [['tot_nhat([10 ** 12 // (i + 2) for i in range(30)], 10 ** 12)', '1000000000000', '30 số rất lớn.']],
      sol: 'from bisect import bisect_right\n\ndef tot_nhat(a, s):\n    def cac_tong(b):\n        kq = [0]\n        for x in b:\n            kq += [t + x for t in kq if t + x <= s]\n        return kq\n\n    giua = len(a) // 2\n    trai = cac_tong(a[:giua])\n    phai = sorted(cac_tong(a[giua:]))\n    tot = 0\n    for t in trai:\n        u = phai[bisect_right(phai, s - t) - 1]\n        if t + u > tot:\n            tot = t + u\n    return tot',
      hints: ['Sinh mọi tổng của nửa trái và nửa phải riêng biệt, mỗi bên khoảng 32768 tổng.', 'Với mỗi tổng t của nửa trái, cần tổng u lớn nhất của nửa phải mà u <= s - t. Sắp xếp rồi dùng bisect_right.'],
    }),
  ]),
];
