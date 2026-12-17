import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank18: Exercise[] = [
  ...level<Exercise>(1, [
    out('b18-01', 'Quy tắc nhân', 'Đếm số cách ghép một áo với một quần. Kết quả là gì?', 'ao = ["trắng", "xanh", "đỏ"]\nquan = ["đen", "nâu"]\ndem = 0\nfor a in ao:\n    for q in quan:\n        dem += 1\nprint(dem)', ['6', '5', '3', '9'], 'Mỗi áo ghép được với 2 quần, có 3 áo nên có 3 * 2 = 6 cách.'),
    quiz('b18-02', 'Quy tắc cộng', 'Thư viện có 4 truyện tranh và 6 sách khoa học. Mượn đúng một quyển thì có bao nhiêu cách?', ['10', '24', '6', '2'], 'Chọn truyện tranh hoặc sách khoa học, hai trường hợp tách rời nên cộng 4 + 6.'),
    fill('b18-03', 'Giai thừa', 'Điền để tính số cách xếp 5 bạn thành một hàng (120):', 'tich = 1\nfor i in range(1, {{0}}):\n    tich *= i\nprint(tich)', ['6', '5', '4', '7'], 'Cần tích 1 * 2 * 3 * 4 * 5, range(1, 6) dừng ở 5.'),
    tokens('b18-04', 'Hàm có sẵn để đếm tổ hợp', 'Ghép biểu thức tính số cách chọn 3 bạn trong 10 bạn bằng thư viện math:', ['math', '.', 'comb', '(', '10', ',', '3', ')'], ['perm', '3 , 10'], 'math.comb(n, k) đếm số cách chọn k vật từ n vật, không kể thứ tự.'),
    prog('b18-05', 'Quy tắc nhân', 'Thực đơn bữa trưa', 'Đọc ba số trên một dòng: số món chính, số món canh, số món tráng miệng. Mỗi suất ăn gồm đúng một món mỗi loại. In số suất ăn khác nhau có thể chọn.', 'Ba lựa chọn độc lập với nhau nên nhân ba số lại.', {
      io: [['3 2 4', '24'], ['1 1 1', '1'], ['5 0 3', '0', 'Hết món canh thì không có suất nào.']],
      sol: 'a, b, c = map(int, input().split())\nprint(a * b * c)',
      hints: ['Mỗi món chính ghép được với mọi món canh, rồi với mọi món tráng miệng.', 'Nhân ba số.'],
    }),
    prog('b18-06', 'Quy tắc cộng và quy tắc nhân', 'Đường đi qua thành phố trung gian', 'Có a đường từ A tới B, b đường từ B tới C, và c đường đi thẳng từ A tới C. Viết hàm so_duong(a, b, c) trả về số cách đi từ A tới C.', 'Qua B có a * b cách, đi thẳng có c cách. Hai trường hợp tách rời nên cộng lại.', {
      fn: [['so_duong(3, 2, 1)', '7'], ['so_duong(0, 5, 2)', '2'], ['so_duong(4, 4, 0)', '16', 'Không có đường đi thẳng.']],
      sol: 'def so_duong(a, b, c):\n    return a * b + c',
      hints: ['Đi qua B gồm hai chặng liên tiếp: dùng quy tắc nhân.', 'Đi qua B hoặc đi thẳng: dùng quy tắc cộng.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b18-07', 'Hoán vị và tổ hợp với itertools', 'Một bên kể thứ tự, một bên không. Kết quả là gì?', 'from itertools import combinations, permutations\na = "ABC"\nprint(len(list(permutations(a, 2))), len(list(combinations(a, 2))))', ['6 3', '3 6', '6 6', '9 3'], 'Có thứ tự: AB khác BA nên được 6. Không kể thứ tự thì còn 3.'),
    out('b18-08', 'Tam giác Pascal', 'Mỗi số bằng tổng hai số phía trên. Kết quả là gì?', 'h = [1]\nfor i in range(4):\n    h = [1] + [h[j] + h[j + 1] for j in range(len(h) - 1)] + [1]\nprint(h)', ['[1, 4, 6, 4, 1]', '[1, 3, 3, 1]', '[1, 4, 4, 1]', '[1, 5, 10, 10, 5, 1]'], 'Bắt đầu từ hàng [1], sau 4 lần dựng được hàng thứ 4 của tam giác Pascal.'),
    bug('b18-09', 'Đếm mỗi cặp hai lần', 'Đếm số trận đấu khi 4 đội đá vòng tròn một lượt, kết quả phải là 6 nhưng ra 12. Sửa dòng 3:', 'dem = 0\nfor a in range(4):\n    for b in range(4):\n        if a != b:\n            dem += 1\nprint(dem)', 3, ['Không có thông báo lỗi, nhưng in ra 12 thay vì 6', 'Trận (0, 1) và trận (1, 0) là một nhưng được đếm hai lần.'], ['    for b in range(a, 4):', '    for b in range(a):break', '    for b in range(1, 4):', '    for b in range(a + 2, 4):'], '6', 'Cho b bắt đầu từ a (bỏ b = a) thì mỗi cặp chỉ được xét một lần.'),
    fill('b18-10', 'Đếm bằng phần bù', 'Đếm số có 3 chữ số chứa ít nhất một chữ số 7. Điền số các số không chứa chữ số 7 để được 252:', 'tat_ca = 900\nkhong_7 = {{0}}\nprint(tat_ca - khong_7)', ['8 * 9 * 9', '9 * 9 * 9', '9 * 9 * 8 - 1', '8 * 8 * 8'], 'Chữ số đầu khác 0 và khác 7: 8 cách. Hai chữ số sau khác 7: mỗi chữ số 9 cách.'),
    quiz('b18-11', 'Phân biệt chỉnh hợp và tổ hợp', 'Tình huống nào phải kể thứ tự?', ['Chọn 1 bạn làm lớp trưởng và 1 bạn làm lớp phó', 'Chọn 2 bạn đi trực nhật', 'Chọn 3 quyển sách mang về', 'Chọn 5 cầu thủ ra sân, chưa phân vị trí'], 'Đổi vai lớp trưởng và lớp phó tạo ra cách chọn khác, nên thứ tự quan trọng.'),
    prog('b18-12', 'Tổ hợp', 'Số đường chéo', 'Viết hàm duong_cheo(n) trả về số đường chéo của đa giác lồi n cạnh (n >= 3).', 'Nối 2 đỉnh bất kì có n * (n - 1) // 2 đoạn, trừ đi n cạnh.', {
      fn: [['duong_cheo(4)', '2'], ['duong_cheo(3)', '0'], ['duong_cheo(6)', '9', 'Lục giác.'], ['duong_cheo(1000)', '498500', 'Nhiều cạnh.']],
      sol: 'def duong_cheo(n):\n    return n * (n - 1) // 2 - n',
      hints: ['Mỗi cặp đỉnh cho một đoạn thẳng.', 'Trong các đoạn thẳng đó có n đoạn là cạnh của đa giác.'],
    }),
    prog('b18-13', 'Quy tắc nhân', 'Số biển số xe', 'Biển số gồm c chữ cái (26 chữ cái) rồi đến s chữ số (10 chữ số), được phép lặp lại. Viết hàm bien_so(c, s) trả về bộ hai số: số biển số có thể tạo, và số biển số không có ký tự nào lặp lại.', 'Không lặp lại thì mỗi vị trí sau có ít hơn một lựa chọn so với vị trí trước cùng loại.', {
      fn: [['bien_so(1, 2)', '(2600, 2340)'], ['bien_so(0, 1)', '(10, 10)'], ['bien_so(2, 3)', '(676000, 468000)', 'Hai chữ cái, ba chữ số.'], ['bien_so(1, 11)', '(2600000000000, 0)', 'Nhiều hơn 10 chữ số thì chắc chắn phải lặp.']],
      sol: 'def bien_so(c, s):\n    khac = 1\n    for i in range(c):\n        khac *= 26 - i\n    for i in range(s):\n        khac *= 10 - i\n    return 26 ** c * 10 ** s, khac',
      hints: ['Được lặp lại: 26 ** c * 10 ** s.', 'Không lặp: nhân 26 * 25 * ... (c số) với 10 * 9 * ... (s số). Khi s lớn hơn 10, tích tự bằng 0.'],
    }),
    prog('b18-14', 'Sinh cấu hình với itertools', 'Xếp lịch thi', 'Viết hàm lich(mon) nhận danh sách tên môn (khác nhau, tối đa 6 môn) và trả về số cách xếp thứ tự thi sao cho môn đầu tiên trong danh sách không thi đầu tiên. Dùng permutations trong itertools.', 'Sinh mọi thứ tự rồi đếm những thứ tự thỏa mãn.', {
      fn: [['lich(["Toán", "Văn", "Anh"])', '4'], ['lich(["Toán"])', '0'], ['lich(["A", "B"])', '1', 'Hai môn.'], ['lich(list("ABCDEF"))', '600', 'Sáu môn.']],
      sol: 'from itertools import permutations\n\ndef lich(mon):\n    dem = 0\n    for p in permutations(mon):\n        if p[0] != mon[0]:\n            dem += 1\n    return dem',
      hints: ['for p in permutations(mon) cho từng thứ tự dưới dạng bộ.', 'Điều kiện: p[0] khác mon[0].'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b18-15', 'Lấy dư sau mỗi phép nhân', 'Hai cách tính có cho cùng kết quả không? Kết quả là gì?', 'M = 1000\na = b = 1\nfor i in range(1, 11):\n    a = a * i % M\n    b = b * i\nprint(a, b % M)', ['800 800', '800 0', '880 800', '0 800'], '10! = 3628800. Lấy dư sau mỗi bước hay lấy dư ở cuối đều cho 800, nhưng cách đầu giữ số luôn nhỏ.'),
    bug('b18-16', 'Bao hàm và loại trừ', 'Đếm các số từ 1 đến 100 chia hết cho 4 hoặc 6, kết quả phải là 33. Sửa dòng 2:', 'n = 100\nchung = n // 24\nprint(n // 4 + n // 6 - chung)', 2, ['Không có thông báo lỗi, nhưng in ra 37 thay vì 33', 'Số chia hết cho cả 4 và 6 là số chia hết cho 12, không phải 24.'], ['chung = n // 12', 'chung = n // 2', 'chung = n // 10', 'chung = n % 24'], '33', 'Phần chung là các bội của bội chung nhỏ nhất, lcm(4, 6) = 12.'),
    order('b18-17', 'Đếm xâu nhị phân', 'Sắp xếp để đếm số xâu nhị phân dài 5 không có hai số 1 liền nhau. Gọi a là số xâu tận cùng 0, b là số xâu tận cùng 1:', 'a, b = 1, 1\nfor i in range(4):\n    a, b = a + b, a\nprint(a + b)', '13', 'Sau số 0 hoặc số 1 đều thêm được số 0, nhưng chỉ sau số 0 mới thêm được số 1.'),
    quiz('b18-18', 'Chia vật giống nhau', 'Có 5 viên kẹo giống nhau chia cho 3 bạn, có thể có bạn không được viên nào. Số cách chia là?', ['21', '10', '15', '243'], 'Đặt 2 vạch ngăn vào dãy 5 viên kẹo: chọn 2 vị trí trong 7 vị trí, C(7, 2) = 21.'),
    prog('b18-19', 'Đếm bằng phần bù', 'Mật khẩu có ít nhất một chữ số', 'Mật khẩu dài n ký tự, mỗi ký tự là chữ cái thường (26) hoặc chữ số (10). Viết hàm mat_khau(n) trả về số mật khẩu có ít nhất một chữ số và ít nhất một chữ cái, lấy dư cho 1000000007 (1 <= n <= 1000000).', 'Lấy tất cả trừ đi mật khẩu toàn chữ cái và trừ đi mật khẩu toàn chữ số.', {
      fn: [['mat_khau(1)', '0'], ['mat_khau(2)', '520'], ['mat_khau(8)', '182824596', 'Độ dài thường gặp.'], ['mat_khau(1000000)', '289923453', 'Mật khẩu rất dài, dùng pow có ba tham số.']],
      sol: 'M = 1000000007\n\ndef mat_khau(n):\n    return (pow(36, n, M) - pow(26, n, M) - pow(10, n, M)) % M',
      hints: ['Tổng số mật khẩu là 36 mũ n. Phần không thỏa mãn gồm hai loại tách rời nhau.', 'pow(a, n, M) tính a mũ n lấy dư cho M rất nhanh. Lấy % M lần cuối để kết quả không âm.'],
    }),
    prog('b18-20', 'Đếm số thỏa điều kiện', 'Số có các chữ số tăng dần', 'Viết hàm tang_dan(k) trả về danh sách mọi số có k chữ số mà các chữ số tăng nghiêm ngặt từ trái sang phải, theo thứ tự tăng dần (1 <= k <= 9). Chữ số đầu khác 0.', 'Mỗi tập k chữ số khác nhau từ 1 đến 9 cho đúng một số như vậy, nên dùng combinations.', {
      fn: [['tang_dan(8)', '[12345678, 12345679, 12345689, 12345789, 12346789, 12356789, 12456789, 13456789, 23456789]'], ['tang_dan(9)', '[123456789]'], ['tang_dan(1)', '[1, 2, 3, 4, 5, 6, 7, 8, 9]', 'Mọi số từ 1 đến 9.'], ['len(tang_dan(4))', '126', 'Số cách chọn 4 trong 9 chữ số.']],
      sol: 'from itertools import combinations\n\ndef tang_dan(k):\n    return [int("".join(c)) for c in combinations("123456789", k)]',
      hints: ['Chữ số 0 không thể xuất hiện vì nó phải đứng đầu.', 'combinations("123456789", k) sinh các bộ theo đúng thứ tự tăng dần.'],
    }),
    prog('b18-21', 'Tam giác Pascal lấy dư', 'Chọn đội tuyển', 'Có n nam và m nữ. Viết hàm chon_doi(n, m, k) trả về số cách chọn k bạn sao cho có ít nhất một nam và ít nhất một nữ, lấy dư cho 1000000007 (n, m <= 2000, k >= 1).', 'Tổng số cách chọn k bạn trừ đi cách chọn toàn nam và cách chọn toàn nữ.', {
      fn: [['chon_doi(2, 2, 2)', '4'], ['chon_doi(3, 0, 2)', '0'], ['chon_doi(5, 4, 3)', '70', 'Có thể nhiều nam hoặc nhiều nữ.'], ['chon_doi(1, 1, 3)', '0', 'Không đủ người.'], ['chon_doi(2000, 2000, 1000)', '524797494', 'Số rất lớn.']],
      sol: 'from math import comb\n\ndef chon_doi(n, m, k):\n    return (comb(n + m, k) - comb(n, k) - comb(m, k)) % 1000000007',
      hints: ['comb(n, k) tự trả về 0 khi k > n.', 'Với k >= 1, cách chọn toàn nam và cách chọn toàn nữ không trùng nhau.'],
    }),
    prog('b18-22', 'Công thức truy hồi để đếm', 'Lát sân 2 x n', 'Viết hàm lat(n) trả về số cách lát kín sân 2 x n bằng gạch 1 x 2 (đặt ngang hoặc dọc), lấy dư cho 1000000007 (0 <= n <= 100000). Sân rỗng có 1 cách.', 'Cột cuối được lát bằng một viên dọc, hoặc hai cột cuối được lát bằng hai viên ngang.', {
      fn: [['lat(3)', '3'], ['lat(0)', '1'], ['lat(1)', '1', 'Chỉ đặt dọc được.'], ['lat(10)', '89', 'Vài chục cách.'], ['lat(100000)', '967618232', 'Sân rất dài.']],
      sol: 'def lat(n):\n    a, b = 1, 1\n    for i in range(n):\n        a, b = b, (a + b) % 1000000007\n    return a',
      hints: ['Xét cột cuối cùng: có mấy kiểu đặt gạch để phủ nó?', 'f(n) = f(n - 1) + f(n - 2).'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b18-23', 'Hoán vị có phần tử lặp', 'set() bỏ các cách xếp trùng nhau. Kết quả là gì?', 'from itertools import permutations\na = len(list(permutations("AAB")))\nb = len(set(permutations("AAB")))\nc = len(set(permutations("AABB")))\nprint(a, b, c)', ['6 3 6', '6 3 12', '3 3 6', '6 6 24'], 'AAB có 3! / 2! = 3 cách xếp khác nhau, AABB có 4! / (2! * 2!) = 6 cách.'),
    prog('b18-24', 'Thứ tự từ điển của hoán vị', 'Hoán vị thứ k', 'Viết các hoán vị của 1, 2, ..., n theo thứ tự từ điển và đánh số từ 1. Viết hàm thu_k(n, k) trả về hoán vị thứ k dưới dạng danh sách (1 <= n <= 18, 1 <= k <= n!).', 'Cố định số đầu tiên thì còn (n - 1)! hoán vị. Chia k - 1 cho (n - 1)! sẽ biết số đầu tiên là số thứ mấy trong các số còn lại.', {
      fn: [['thu_k(3, 4)', '[2, 3, 1]'], ['thu_k(1, 1)', '[1]'], ['thu_k(4, 24)', '[4, 3, 2, 1]', 'Hoán vị cuối cùng.'], ['thu_k(18, 1000000000000000)', '[3, 15, 14, 12, 13, 7, 11, 6, 4, 8, 10, 16, 18, 2, 9, 5, 17, 1]', 'k rất lớn, không thể sinh lần lượt.']],
      sol: 'from math import factorial\n\ndef thu_k(n, k):\n    con = list(range(1, n + 1))\n    k -= 1\n    kq = []\n    while con:\n        nhom = factorial(len(con) - 1)\n        kq.append(con.pop(k // nhom))\n        k %= nhom\n    return kq',
      hints: ['Chuyển k về đếm từ 0: k -= 1.', 'Mỗi lựa chọn cho vị trí đầu ứng với một nhóm (n - 1)! hoán vị liên tiếp. k // nhom là chỉ số của số được chọn, k % nhom là thứ tự trong nhóm.'],
    }),
    prog('b18-25', 'Bao hàm và loại trừ nhiều tập', 'Không chia hết cho số nào', 'Viết hàm dem(n, ds) trả về số lượng số từ 1 đến n không chia hết cho bất kì số nào trong danh sách ds (n <= 10 mũ 18, ds có tối đa 12 số nguyên dương).', 'Với mỗi tập con của ds, đếm bội của bội chung nhỏ nhất. Tập có số phần tử chẵn thì cộng, lẻ thì trừ.', {
      fn: [['dem(10, [2, 3])', '3'], ['dem(100, [])', '100'], ['dem(50, [1, 7])', '0', 'Số nào cũng chia hết cho 1.'], ['dem(100, [4, 6, 10])', '64', 'Các số có ước chung.'], ['dem(10 ** 18, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37])', '148721012162256687', 'n rất lớn, 12 số nguyên tố.']],
      sol: 'from math import lcm\n\ndef dem(n, ds):\n    def tinh(i, boi, dau):\n        if boi > n:\n            return 0\n        if i == len(ds):\n            return dau * (n // boi)\n        return tinh(i + 1, boi, dau) + tinh(i + 1, lcm(boi, ds[i]), -dau)\n\n    return tinh(0, 1, 1)',
      hints: ['Với 2 số a và b: n - n // a - n // b + n // lcm(a, b).', 'Duyệt mọi tập con bằng đệ quy, giữ bội chung nhỏ nhất hiện tại và dấu. Bội chung vượt quá n thì bỏ nhánh đó.'],
    }),
    prog('b18-26', 'Chia kẹo có giới hạn', 'Chia quà không quá nhiều', 'Có n gói quà giống nhau chia cho các bạn, bạn thứ i nhận tối đa gioi_han[i] gói (có thể nhận 0). Viết hàm chia_qua(n, gioi_han) trả về số cách chia hết quà, lấy dư cho 1000000007. Biết n <= 1000, tối đa 50 bạn.', 'f[j] là số cách chia j gói cho các bạn đã xét. Thêm một bạn thì cộng một đoạn liên tiếp của f, dùng tổng dồn để tính nhanh.', {
      fn: [['chia_qua(3, [2, 2])', '2'], ['chia_qua(0, [5, 5])', '1'], ['chia_qua(10, [3, 3, 3])', '0', 'Không chia hết được.'], ['chia_qua(5, [5, 5, 5])', '21', 'Giới hạn không ảnh hưởng.'], ['chia_qua(1000, [40] * 50)', '686541982', 'Nhiều bạn và nhiều quà.']],
      sol: 'M = 1000000007\n\ndef chia_qua(n, gioi_han):\n    f = [1] + [0] * n\n    for g in gioi_han:\n        s = [0]\n        for x in f:\n            s.append(s[-1] + x)\n        f = [(s[j + 1] - s[max(0, j - g)]) % M for j in range(n + 1)]\n    return f[n]',
      hints: ['Bạn mới nhận t gói (0 <= t <= g) thì các bạn trước chia j - t gói: cộng f[j - t] với mọi t.', 'Đó là tổng các f liên tiếp từ j - g đến j, dùng tổng dồn để không phải cộng lại.'],
    }),
    prog('b18-27', 'Công thức truy hồi để đếm', 'Không ai nhận đúng quà của mình', 'n bạn, mỗi bạn góp một món quà rồi bốc ngẫu nhiên. Viết hàm trao_qua(n) trả về số cách chia để không bạn nào nhận lại quà của chính mình, lấy dư cho 1000000007 (1 <= n <= 100000).', 'Bạn 1 nhận quà của bạn k: có n - 1 cách. Khi đó hoặc bạn k nhận quà của bạn 1 (còn n - 2 bạn), hoặc không (tương đương n - 1 bạn).', {
      fn: [['trao_qua(3)', '2'], ['trao_qua(1)', '0'], ['trao_qua(2)', '1', 'Hai bạn đổi quà cho nhau.'], ['trao_qua(5)', '44', 'Kiểm tra được bằng cách liệt kê.'], ['trao_qua(100000)', '183389504', 'n lớn nhất.']],
      sol: 'def trao_qua(n):\n    a, b = 1, 0\n    for i in range(2, n + 1):\n        a, b = b, (i - 1) * (a + b) % 1000000007\n    return b',
      hints: ['Gọi D(n) là đáp án. Thử tính D(1) = 0, D(2) = 1, D(3) = 2 bằng cách liệt kê.', 'D(n) = (n - 1) * (D(n - 1) + D(n - 2)), với D(0) = 1.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b18-28', 'Đường đi trên lưới bằng tổ hợp', 'Lưới lớn có ô cấm', 'Đi từ ô (1, 1) đến ô (n, m), mỗi bước sang phải hoặc xuống dưới. Có tối đa 100 ô cấm, cho bằng danh sách các cặp (hàng, cột), không gồm ô đầu và ô cuối. Viết hàm duong_di(n, m, cam) trả về số đường đi, lấy dư cho 1000000007 (n, m <= 20000).', 'Sắp xếp các ô cấm. Số đường tới ô cấm i mà chưa đi qua ô cấm nào bằng tất cả đường tới i trừ đi các đường có ô cấm đầu tiên là j. Các số C(n, k) lấy dư được tính nhờ bảng giai thừa và nghịch đảo.', {
      fn: [['duong_di(3, 3, [(2, 2)])', '2'], ['duong_di(1, 5, [])', '1'], ['duong_di(1, 5, [(1, 3)])', '0', 'Ô cấm chặn hết đường.'], ['duong_di(4, 4, [(1, 2), (2, 1)])', '0', 'Hai ô cấm chặn ngay từ đầu.'], ['duong_di(5, 5, [(2, 3), (3, 2), (4, 4)])', '6', 'Các ô cấm ở nhiều vị trí.']],
      large: [['duong_di(20000, 20000, [(i * 199 + 1, i * 197 + 2) for i in range(1, 100)])', '444877535', 'Lưới rất lớn.']],
      sol: 'M = 1000000007\n\ndef duong_di(n, m, cam):\n    gt = [1]\n    for i in range(1, n + m):\n        gt.append(gt[-1] * i % M)\n    nd = [pow(gt[-1], M - 2, M)]\n    for i in range(n + m - 1, 0, -1):\n        nd.append(nd[-1] * i % M)\n    nd.reverse()\n\n    def cach(h, c):\n        if h < 0 or c < 0:\n            return 0\n        return gt[h + c] * nd[h] % M * nd[c] % M\n\n    diem = sorted(cam) + [(n, m)]\n    f = []\n    for i in range(len(diem)):\n        h, c = diem[i]\n        tong = cach(h - 1, c - 1)\n        for j in range(i):\n            tong -= f[j] * cach(h - diem[j][0], c - diem[j][1])\n        f.append(tong % M)\n    return f[-1]',
      hints: ['Không có ô cấm thì đáp án là C(n + m - 2, n - 1). Lập bảng 20000 x 20000 sẽ quá lớn.', 'Coi ô đích là điểm cuối trong danh sách đã sắp xếp. f[i] = đường tới i - tổng của f[j] nhân số đường từ j tới i. Chia lấy dư dùng pow(x, M - 2, M).'],
    }),
    prog('b18-29', 'Đếm theo từng chữ số', 'Số không có hai chữ số kề bằng nhau', 'Viết hàm dem_so(n) trả về số lượng số nguyên từ 1 đến n (n <= 10 mũ 18) mà không có hai chữ số nào đứng cạnh nhau bằng nhau. Ví dụ 121 được tính, 122 thì không.', 'Đếm riêng các số ít chữ số hơn n: mỗi số d chữ số có 9 mũ d cách. Với số cùng độ dài, đi từ trái sang phải và đếm các số nhỏ hơn n ở từng vị trí.', {
      fn: [['dem_so(20)', '19'], ['dem_so(9)', '9'], ['dem_so(100)', '90', 'Số 100 có hai chữ số 0 liền nhau.'], ['dem_so(1)', '1', 'Số nhỏ nhất.'], ['dem_so(121)', '101', 'Chính n được tính.'], ['dem_so(1000000000000000000)', '168856464709124010', 'n lớn nhất.']],
      sol: 'def dem_so(n):\n    s = str(n)\n    k = len(s)\n    dem = sum(9 ** d for d in range(1, k))\n    truoc = -1\n    for i in range(k):\n        x = int(s[i])\n        for c in range(x):\n            if c != truoc and not (i == 0 and c == 0):\n                dem += 9 ** (k - 1 - i)\n        if x == truoc:\n            return dem\n        truoc = x\n    return dem + 1',
      hints: ['Số có d chữ số: chữ số đầu 9 cách (khác 0), mỗi chữ số sau 9 cách (khác chữ số trước).', 'Với số cùng độ dài: giữ nguyên phần đầu giống n, đặt chữ số thứ i nhỏ hơn, các chữ số sau tùy ý. Nếu phần đầu của n đã có hai chữ số kề bằng nhau thì dừng.'],
    }),
    prog('b18-30', 'Đếm bộ bằng hàm sinh', 'Tổng ba viên xúc xắc lạ', 'Có các viên xúc xắc, viên thứ i có các mặt từ 1 đến mat[i]. Viết hàm xuc_xac(mat, a, b) trả về số cách tung (mỗi viên một kết quả, các viên phân biệt) để tổng nằm trong đoạn từ a đến b. Có tối đa 20 viên, mỗi viên tối đa 100 mặt. Kết quả có thể rất lớn, không lấy dư.', 'f[t] là số cách để tổng các viên đã xét bằng t. Thêm một viên m mặt thì f mới tại t là tổng của m giá trị liên tiếp của f cũ.', {
      fn: [['xuc_xac([6, 6], 7, 7)', '6'], ['xuc_xac([6], 1, 3)', '3'], ['xuc_xac([4, 6, 8], 1, 100)', '192', 'Mọi kết quả đều được tính.'], ['xuc_xac([2, 2], 5, 9)', '0', 'Tổng quá lớn.'], ['xuc_xac([100] * 20, 900, 1100)', '5596113155085867510943915196102426824303', 'Nhiều viên xúc xắc.']],
      sol: 'def xuc_xac(mat, a, b):\n    f = [1]\n    for m in mat:\n        s = [0]\n        for x in f:\n            s.append(s[-1] + x)\n        n = len(f)\n        g = []\n        for t in range(n + m):\n            g.append(s[min(n, t)] - s[max(0, t - m)])\n        f = g\n    return sum(f[max(0, a):b + 1])',
      hints: ['Viên mới ra mặt v thì các viên trước có tổng t - v: f mới tại t cộng f[t - v] với v từ 1 đến m.', 'Dùng tổng dồn s để lấy nhanh tổng f[t - m] + ... + f[t - 1].'],
    }),
  ]),
];
