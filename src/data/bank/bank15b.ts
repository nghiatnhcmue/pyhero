import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';

export const bank15b: Exercise[] = [
  ...level<Exercise>(1, [
    quiz(
      'b15-31',
      'Số lần gọi đệ quy',
      'Khi gọi dem(4), hàm dem được gọi tổng cộng bao nhiêu lần?',
      ['4', '3', '5', '8'],
      'Chuỗi lời gọi là dem(4) → dem(3) → dem(2) → dem(1), rồi dừng vì 1 <= 1. Tổng cộng có 4 lần gọi.',
      'def dem(n):\n    if n <= 1:\n        return 1\n    return 1 + dem(n - 1)',
    ),
    prog(
      'b15-32',
      'Đệ quy trên chữ số',
      'Tích chữ số bằng đệ quy',
      'Viết hàm đệ quy tich_cs(n) trả về tích các chữ số của số nguyên không âm n (0 <= n <= 10 ** 12). Không dùng vòng lặp hay str().',
      'Trường hợp dừng là số có một chữ số (n < 10), trả về chính n (với n = 0 thì tích là 0). Ngược lại lấy (n % 10) * tich_cs(n // 10).',
      {
        fn: [
          ['tich_cs(234)', '24'],
          ['tich_cs(0)', '0'],
          ['tich_cs(7)', '7', 'Số có một chữ số.'],
          ['tich_cs(509)', '0', 'Có chữ số 0 ở giữa.'],
          ['tich_cs(123456)', '720', 'Số nhiều chữ số.'],
        ],
        sol: 'def tich_cs(n):\n    if n < 10:\n        return n\n    return (n % 10) * tich_cs(n // 10)',
        hints: [
          'Nếu n < 10 thì trả về ngay n.',
          'Chữ số cuối là n % 10, phần còn lại là n // 10.',
        ],
        mustUse: ['if', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b15-33',
      'Lệnh trước và sau lời gọi',
      'Hàm in cả trước lẫn sau khi gọi đệ quy. Kết quả là gì?',
      'def ve(n):\n    if n == 0:\n        print("*", end="")\n        return\n    print(n, end="")\n    ve(n - 1)\n    print(n, end="")\n\nve(3)',
      ['321*123', '321*321', '123*321', '321123'],
      'Khi đi xuống hàm in 3, 2, 1; chạm đáy in *; khi quay về hàm in lại 1, 2, 3 nên kết quả đối xứng.',
    ),
    fill(
      'b15-34',
      'Đệ quy đếm phần tử',
      'Điền đối số để hàm đếm đúng số lần xuất hiện của x trong danh sách a (kết quả là 2):',
      'def dem(a, x):\n    if not a:\n        return 0\n    return (1 if a[0] == x else 0) + dem({{0}}, x)\n\nprint(dem([2, 2, 1], 2))',
      ['a[1:]', 'a[:-1]', 'a[1]', 'a'],
      'Vì đã kiểm tra phần tử đầu a[0], lời gọi tiếp theo phải bỏ a[0] bằng lát cắt a[1:]. Dùng a[:-1] sẽ kiểm tra lặp lại a[0].',
    ),
    prog(
      'b15-35',
      'Đệ quy chữ số',
      'Đổi sang cơ số b (2..16)',
      'Viết hàm đệ quy doi_co_so(n, b) trả về xâu biểu diễn số nguyên không âm n ở cơ số b (2 <= b <= 16), dùng các chữ số "0123456789ABCDEF". Không dùng vòng lặp hay các hàm bin/oct/hex.',
      'Chữ số cuối ở cơ số b là ký tự thứ (n % b) trong bảng chữ số; phần đứng trước là kết quả đổi của n // b.',
      {
        fn: [
          ['doi_co_so(255, 16)', "'FF'"],
          ['doi_co_so(10, 2)', "'1010'"],
          ['doi_co_so(0, 8)', "'0'", 'Số 0 ở mọi cơ số vẫn là "0".'],
          ['doi_co_so(35, 16)', "'23'", 'Có cả chữ số hàng chục ở cơ số 16.'],
          ['doi_co_so(1000, 16)', "'3E8'", 'Kết quả pha lẫn chữ số và chữ cái in hoa.'],
        ],
        sol: 'CHU_SO = "0123456789ABCDEF"\n\ndef doi_co_so(n, b):\n    if n < b:\n        return CHU_SO[n]\n    return doi_co_so(n // b, b) + CHU_SO[n % b]',
        hints: [
          'Khai báo CHU_SO = "0123456789ABCDEF" để tra ký tự ứng với phần dư n % b.',
          'Trường hợp dừng là n < b: trả về CHU_SO[n].',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b15-36',
      'Đệ quy trên danh sách',
      'Kiểm tra danh sách tăng dần',
      'Viết hàm đệ quy tang_dan(a) trả về True nếu danh sách số nguyên a (tối đa 200 phần tử) tăng nghiêm ngặt (a[i] < a[i + 1] với mọi i hợp lệ), ngược lại trả về False. Danh sách rỗng hoặc có 1 phần tử được coi là tăng dần.',
      'Dùng chỉ số i đi từ 0: nếu i >= len(a) - 1 thì trả về True; nếu a[i] >= a[i + 1] thì dừng ngay và trả về False; ngược lại kiểm tra tiếp từ i + 1.',
      {
        fn: [
          ['tang_dan([1, 3, 5, 9])', 'True'],
          ['tang_dan([1, 3, 3, 5])', 'False'],
          ['tang_dan([])', 'True', 'Danh sách rỗng.'],
          ['tang_dan([42])', 'True', 'Chỉ có một phần tử.'],
          ['tang_dan([-10, -5, 0, 2, 1])', 'False', 'Sai ở cặp cuối cùng, có số âm.'],
        ],
        sol: 'def tang_dan(a):\n    def kiem_tra(i):\n        if i >= len(a) - 1:\n            return True\n        if a[i] >= a[i + 1]:\n            return False\n        return kiem_tra(i + 1)\n\n    return kiem_tra(0)',
        hints: [
          'Dùng hàm phụ kiem_tra(i) để không phải cắt sao chép danh sách ở mỗi bước.',
          'Phải so sánh a[i] >= a[i + 1] (bằng nhau cũng không phải tăng nghiêm ngặt).',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b15-37',
      'Đệ quy trên chữ số',
      'Chữ số lớn nhất bằng đệ quy',
      'Viết hàm đệ quy cs_lon_nhat(n) trả về chữ số lớn nhất của số nguyên không âm n (0 <= n <= 10 ** 18). Không dùng vòng lặp hay str().',
      'So sánh chữ số cuối n % 10 với chữ số lớn nhất của phần còn lại n // 10.',
      {
        fn: [
          ['cs_lon_nhat(39042)', '9'],
          ['cs_lon_nhat(0)', '0'],
          ['cs_lon_nhat(5555)', '5', 'Tất cả chữ số bằng nhau.'],
          ['cs_lon_nhat(120340)', '4', 'Chữ số cuối là 0.'],
          ['cs_lon_nhat(9876543210)', '9', 'Chữ số lớn nhất nằm ở đầu.'],
        ],
        sol: 'def cs_lon_nhat(n):\n    if n < 10:\n        return n\n    con_lai = cs_lon_nhat(n // 10)\n    du = n % 10\n    return du if du > con_lai else con_lai',
        hints: [
          'Trường hợp dừng: n < 10 thì trả về chính n.',
          'Gọi cs_lon_nhat(n // 10) một lần, lưu vào biến rồi so sánh với n % 10.',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b15-38',
      'Đệ quy trên xâu',
      'Nén ký tự trùng liền kề',
      'Viết hàm đệ quy nen_lap(s) xóa các ký tự giống nhau đứng liên tiếp sao cho mỗi nhóm liên tiếp chỉ giữ lại đúng 1 ký tự (giữ nguyên thứ tự). Xâu s dài tối đa 200 ký tự.',
      'Nếu s có độ dài nhỏ hơn 2 thì trả về s. Ngược lại, nếu s[0] == s[1] thì bỏ s[0] và gọi nen_lap(s[1:]); khác nhau thì giữ s[0] + nen_lap(s[1:]).',
      {
        fn: [
          ['nen_lap("aaabbcddaa")', "'abcda'"],
          ['nen_lap("")', "''"],
          ['nen_lap("a")', "'a'", 'Xâu có một ký tự.'],
          ['nen_lap("zzzzz")', "'z'", 'Toàn bộ ký tự giống nhau.'],
          ['nen_lap("ababa")', "'ababa'", 'Trùng nhưng không đứng cạnh nhau.'],
        ],
        sol: 'def nen_lap(s):\n    if len(s) < 2:\n        return s\n    if s[0] == s[1]:\n        return nen_lap(s[1:])\n    return s[0] + nen_lap(s[1:])',
        hints: [
          'Với len(s) < 2, không có hai ký tự liền kề nào để so sánh nên trả về s.',
          'Chỉ bỏ s[0] khi s[0] == s[1], vì những ký tự giống nhau ở xa nhau vẫn phải giữ.',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b15-39',
      'Đệ quy trên danh sách lồng nhau',
      'Tổng có trọng số theo độ sâu',
      'Cho danh sách lồng nhau a chứa số nguyên và các danh sách con. Phần tử ở lớp ngoài cùng có độ sâu 1, bên trong một lớp ngoặc nữa có độ sâu 2, cứ thế tăng dần. Viết hàm tong_co_trong_so(a) trả về tổng của mỗi số nhân với độ sâu của nó.',
      'Dùng hàm phụ nhận thêm tham số sau (mặc định 1). Gặp danh sách con thì cộng kết quả gọi đệ quy với sau + 1; gặp số thì cộng x * sau.',
      {
        fn: [
          ['tong_co_trong_so([1, [2, [3]]])', '14'],
          ['tong_co_trong_so([])', '0'],
          ['tong_co_trong_so([5, 5])', '10', 'Toàn bộ ở độ sâu 1.'],
          ['tong_co_trong_so([[[2]], 1])', '7', 'Phần tử lồng sâu nằm trước.'],
          ['tong_co_trong_so([[], [1, [0, 2]]])', '8', 'Có danh sách rỗng và số 0.'],
        ],
        sol: 'def tong_co_trong_so(a):\n    def tinh(ds, sau):\n        tong = 0\n        for x in ds:\n            if isinstance(x, list):\n                tong += tinh(x, sau + 1)\n            else:\n                tong += x * sau\n        return tong\n\n    return tinh(a, 1)',
        hints: [
          'Dùng isinstance(x, list) để phân biệt danh sách con với số.',
          'Bắt đầu gọi tinh(a, 1); mỗi lần đi vào danh sách con thì truyền sau + 1.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b15-40',
      'Quên bỏ đánh dấu khi quay lui',
      'Hàm cần in đủ 2 hoán vị ["ab", "ba"] nhưng lại chỉ in ["ab"]. Sửa dòng 11:',
      's = "ab"\ndung = [False, False]\nkq = []\ndef thu(p):\n    if len(p) == 2:\n        kq.append(p)\n        return\n    for i in range(2):\n        if not dung[i]:\n            dung[i] = True\n            thu(p + s[i])\nthu("")\nprint(kq)',
      11,
      [
        "Không có thông báo lỗi, nhưng in ra ['ab'] thay vì ['ab', 'ba']",
        'Sau khi lời gọi đệ quy quay về, dung[i] vẫn giữ True nên nhánh chọn s[1] ở đầu bị bỏ qua.',
      ],
      [
        '            thu(p + s[i]); dung[i] = False',
        '            dung[i] = False; thu(p + s[i])',
        '            thu(p + s[i]); dung[0] = False',
        '            return thu(p + s[i])',
      ],
      "['ab', 'ba']",
      'Sau khi thử xong nhánh dùng s[i], bắt buộc phải trả lại dung[i] = False để các nhánh khác còn dùng được ký tự này.',
    ),
    order(
      'b15-41',
      'Quay lui có điều kiện',
      'Sắp xếp và thụt lề để in mọi xâu nhị phân độ dài 3 không có hai số 1 liền nhau theo thứ tự từ điển:',
      'def sinh(s, n):\n    if len(s) == n: print(s, end=" ")\n    else:\n        sinh(s + "0", n)\n        if not s.endswith("1"): sinh(s + "1", n)',
      '000 001 010 100 101',
      'Luôn thử thêm "0" trước để giữ thứ tự từ điển tăng dần, và chỉ thêm "1" khi ký tự cuối hiện tại không phải "1".',
      { verify: { after: 'sinh("", 3)' } },
    ),
    prog(
      'b15-42',
      'Chia để trị và phản xạ',
      'Sinh mã Gray n bit',
      'Mã Gray n bit gồm 2 ** n xâu nhị phân độ dài n sao cho hai xâu liên tiếp (và xâu cuối với xâu đầu) khác nhau đúng 1 bit. Công thức phản xạ: G(1) = ["0", "1"]; G(n) nối "0" vào đầu mỗi xâu của G(n - 1), rồi nối "1" vào đầu mỗi xâu của G(n - 1) theo thứ tự đảo ngược. Viết hàm ma_gray(n) với 1 <= n <= 10.',
      'Đảo ngược nửa sau đảm bảo phần tử cuối nửa đầu và phần tử đầu nửa sau trùng n - 1 bit cuối và chỉ khác nhau bit đầu.',
      {
        fn: [
          ['ma_gray(1)', "['0', '1']"],
          ['ma_gray(2)', "['00', '01', '11', '10']"],
          ['ma_gray(3)', "['000', '001', '011', '010', '110', '111', '101', '100']", 'Kiểm tra đúng thứ tự phản xạ.'],
        ],
        large: [
          [
            '(len(ma_gray(10)), ma_gray(10)[511], ma_gray(10)[512])',
            "(1024, '0100000000', '1100000000')",
            'Trường hợp n = 10: hai phần tử sát ranh giới giữa hai nửa phải khác nhau đúng bit đầu.',
          ],
        ],
        sol: 'def ma_gray(n):\n    if n == 1:\n        return ["0", "1"]\n    truoc = ma_gray(n - 1)\n    return ["0" + x for x in truoc] + ["1" + x for x in reversed(truoc)]',
        hints: [
          'Chỉ gọi ma_gray(n - 1) một lần rồi lưu vào biến truoc.',
          'Dùng reversed(truoc) cho nửa sau có tiền tố "1".',
        ],
        mustUse: ['if', 'return', 'for'],
      },
    ),
    prog(
      'b15-43',
      'Chia để trị',
      'Bước đi thứ k của Tháp Hà Nội',
      'Có n đĩa (1 <= n <= 60) ở cột "A", cần chuyển sang cột "C" qua cột trung gian "B" theo cách ít bước nhất (2 ** n - 1 bước). Viết hàm buoc_thu_k(n, k) trả về bước đi thứ k (1 <= k <= 2 ** n - 1) dưới dạng xâu như "A->C". Không được sinh toàn bộ dãy bước.',
      'Đặt mid = 2 ** (n - 1). Nếu k == mid thì đó chính là bước chuyển đĩa lớn nhất từ cột nguồn sang cột đích; nếu k < mid thì tìm ở bài toán n - 1 bên trái; ngược lại tìm bước k - mid ở bài toán n - 1 bên phải.',
      {
        fn: [
          ['buoc_thu_k(3, 4)', "'A->C'"],
          ['buoc_thu_k(2, 1)', "'A->B'"],
          ['buoc_thu_k(1, 1)', "'A->C'", 'Chỉ có một đĩa.'],
          ['buoc_thu_k(3, 6)', "'B->C'", 'Bước nằm trong nửa sau.'],
        ],
        large: [
          ['buoc_thu_k(60, 10 ** 17)', "'B->A'", 'n = 60, không thể sinh toàn bộ 2 ** 60 - 1 bước.'],
          ['buoc_thu_k(60, (1 << 60) - 1)', "'B->C'", 'Bước cuối cùng khi n = 60.'],
        ],
        sol: 'def buoc_thu_k(n, k):\n    def tim(so_dia, buoc, a, b, c):\n        mid = 1 << (so_dia - 1)\n        if buoc == mid:\n            return a + "->" + c\n        if buoc < mid:\n            return tim(so_dia - 1, buoc, a, c, b)\n        return tim(so_dia - 1, buoc - mid, b, a, c)\n\n    return tim(n, k, "A", "B", "C")',
        hints: [
          'Số bước chuyển n - 1 đĩa đầu là 2 ** (n - 1) - 1, nên bước chuyển đĩa lớn nhất là mid = 1 << (n - 1).',
          'Nhớ hoán đổi đúng thứ tự cột (a, c, b) khi rẽ trái và (b, a, c) khi rẽ phải.',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b15-44',
      'Quay lui sinh tổ hợp',
      'Liệt kê tổ hợp chập k của 1..n',
      'Viết hàm to_hop(n, k) trả về danh sách tất cả các tổ hợp gồm k số nguyên tăng dần lấy từ 1, 2, ..., n (0 <= k <= n <= 15), xếp theo thứ tự từ điển tăng dần.',
      'Mỗi bước chọn tiếp số từ bat_dau đến n - con_thieu + 1 để chắc chắn còn đủ phần tử phía sau (cắt nhánh).',
      {
        fn: [
          ['to_hop(4, 2)', '[[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]'],
          ['to_hop(3, 0)', '[[]]'],
          ['to_hop(3, 3)', '[[1, 2, 3]]', 'Chọn tất cả phần tử.'],
          ['to_hop(5, 1)', '[[1], [2], [3], [4], [5]]', 'Mỗi tổ hợp có một phần tử.'],
        ],
        large: [
          ['len(to_hop(14, 7))', '3432', 'C(14, 7) = 3432 tổ hợp, cần cắt nhánh khi thiếu phần tử.'],
        ],
        sol: 'def to_hop(n, k):\n    kq = []\n    chon = []\n\n    def thu(bat_dau):\n        con = k - len(chon)\n        if con == 0:\n            kq.append(chon[:])\n            return\n        for x in range(bat_dau, n - con + 2):\n            chon.append(x)\n            thu(x + 1)\n            chon.pop()\n\n    thu(1)\n    return kq',
        hints: [
          'Nếu còn thiếu con số thì giá trị lớn nhất có thể chọn lúc này là n - con + 1.',
          'Đừng quên sao chép chon[:] khi thêm vào kq.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b15-45',
      'Quay lui có cắt nhánh',
      'Sinh xâu nhị phân không có 11',
      'Viết hàm nhi_phan_khong_11(n) trả về danh sách mọi xâu nhị phân độ dài n (1 <= n <= 15) không chứa hai ký tự "1" liền nhau, sắp theo thứ tự từ điển tăng dần.',
      'Ở mỗi vị trí luôn thử "0", và chỉ thử "1" nếu xâu hiện tại rỗng hoặc ký tự cuối không phải "1".',
      {
        fn: [
          ['nhi_phan_khong_11(2)', "['00', '01', '10']"],
          ['nhi_phan_khong_11(1)', "['0', '1']"],
          [
            'nhi_phan_khong_11(4)',
            "['0000', '0001', '0010', '0100', '0101', '1000', '1001', '1010']",
            'Phải đúng 8 xâu theo thứ tự từ điển.',
          ],
        ],
        large: [
          ['len(nhi_phan_khong_11(15))', '1597', 'Số xâu thỏa mãn tăng theo dãy Fibonacci.'],
        ],
        sol: 'def nhi_phan_khong_11(n):\n    kq = []\n\n    def thu(s):\n        if len(s) == n:\n            kq.append(s)\n            return\n        thu(s + "0")\n        if not s or s[-1] != "1":\n            thu(s + "1")\n\n    thu("")\n    return kq',
        hints: [
          'Gọi thu(s + "0") trước thu(s + "1") để kết quả tự đúng thứ tự từ điển.',
          'Cắt nhánh "1" ngay khi s[-1] == "1", không cần sinh đủ n ký tự rồi mới kiểm tra.',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b15-46',
      'Quay lui trên lưới',
      'Đếm đường đi đơn trong mê cung',
      'Cho lưới chữ nhật luoi kích thước m × n (1 <= m, n <= 5), trong đó 0 là ô trống và 1 là tường. Một chú chuột xuất phát ở (0, 0) và muốn tới (m - 1, n - 1), mỗi bước đi sang một ô trống kề cạnh (lên, xuống, trái, phải) và không thăm lại ô đã đi. Viết hàm dem_me_cung(luoi) trả về số đường đi hợp lệ.',
      'Đánh dấu ô hiện tại đã thăm khi đi vào, thử cả 4 hướng hợp lệ, rồi bỏ đánh dấu khi quay lui để các nhánh khác có thể đi qua ô đó.',
      {
        fn: [
          ['dem_me_cung([[0, 0, 0], [0, 1, 0], [0, 0, 0]])', '2'],
          ['dem_me_cung([[0]])', '1'],
          ['dem_me_cung([[1, 0], [0, 0]])', '0', 'Ô xuất phát bị chặn.'],
          ['dem_me_cung([[0, 0, 0], [0, 0, 0], [0, 0, 0]])', '12', 'Lưới 3 × 3 trống có thể đi cả lên và trái.'],
        ],
        large: [
          [
            'dem_me_cung([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])',
            '184',
            'Lưới 4 × 4 trống hoàn toàn.',
          ],
          [
            'dem_me_cung([[0, 0, 0, 0, 0], [0, 1, 0, 1, 0], [0, 0, 0, 0, 0], [0, 1, 0, 1, 0], [0, 0, 0, 0, 0]])',
            '12',
            'Mê cung 5 × 5 có các trụ tường xen kẽ.',
          ],
        ],
        sol: 'def dem_me_cung(luoi):\n    m, n = len(luoi), len(luoi[0])\n    if luoi[0][0] == 1 or luoi[m - 1][n - 1] == 1:\n        return 0\n    da_di = [[False] * n for _ in range(m)]\n\n    def dfs(h, c):\n        if h == m - 1 and c == n - 1:\n            return 1\n        da_di[h][c] = True\n        dem = 0\n        for dh, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nh, nc = h + dh, c + dc\n            if 0 <= nh < m and 0 <= nc < n and luoi[nh][nc] == 0 and not da_di[nh][nc]:\n                dem += dfs(nh, nc)\n        da_di[h][c] = False\n        return dem\n\n    return dfs(0, 0)',
        hints: [
          'Kiểm tra trước nếu ô xuất phát hoặc ô đích là tường thì trả về 0 ngay.',
          'Phải đặt lại da_di[h][c] = False sau khi thử xong 4 hướng.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b15-47',
      'Quay lui phân hoạch',
      'Phân hoạch số nguyên dương',
      'Viết hàm phan_hoach(n) trả về danh sách mọi cách viết số nguyên dương n (1 <= n <= 20) thành tổng các số nguyên dương sắp không tăng (ví dụ [3, 1]). Toàn bộ danh sách các cách được sắp theo thứ tự từ điển tăng dần của Python.',
      'Ở mỗi bước còn phải chia con và số lớn nhất được phép chọn là lon_nhat; duyệt x từ 1 đến min(con, lon_nhat) thì kết quả tự có thứ tự từ điển tăng dần.',
      {
        fn: [
          ['phan_hoach(4)', '[[1, 1, 1, 1], [2, 1, 1], [2, 2], [3, 1], [4]]'],
          ['phan_hoach(1)', '[[1]]'],
          ['phan_hoach(5)', '[[1, 1, 1, 1, 1], [2, 1, 1, 1], [2, 2, 1], [3, 1, 1], [3, 2], [4, 1], [5]]', 'Kiểm tra đủ 7 cách và đúng thứ tự.'],
        ],
        large: [
          ['len(phan_hoach(20))', '627', 'Số phân hoạch của 20 là 627.'],
        ],
        sol: 'def phan_hoach(n):\n    kq = []\n    chon = []\n\n    def thu(con, lon_nhat):\n        if con == 0:\n            kq.append(chon[:])\n            return\n        for x in range(1, min(con, lon_nhat) + 1):\n            chon.append(x)\n            thu(con - x, x)\n            chon.pop()\n\n    thu(n, n)\n    return kq',
        hints: [
          'Giới hạn phần tử kế tiếp không vượt quá phần tử vừa chọn (truyền x làm lon_nhat mới) để không lặp hoán vị.',
          'Duyệt x tăng dần từ 1 giúp danh sách kết quả tự xếp đúng thứ tự từ điển.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b15-48',
      'Quay lui khử trùng',
      'Hoán vị khác nhau của xâu',
      'Viết hàm hoan_vi_khac_nhau(s) trả về danh sách tất cả các hoán vị phân biệt của xâu s (chỉ gồm chữ cái thường, độ dài 1 đến 8), sắp xếp theo thứ tự từ điển tăng dần.',
      'Đếm số lần xuất hiện từng ký tự rồi duyệt theo thứ tự chữ cái đã sắp xếp. Mỗi bước chỉ thử mỗi ký tự phân biệt còn lượt dùng đúng một lần để tránh sinh trùng.',
      {
        fn: [
          ['hoan_vi_khac_nhau("aab")', "['aab', 'aba', 'baa']"],
          ['hoan_vi_khac_nhau("z")', "['z']"],
          ['hoan_vi_khac_nhau("baba")', "['aabb', 'abab', 'abba', 'baab', 'baba', 'bbaa']", 'Nhiều ký tự lặp và chưa sắp sẵn.'],
        ],
        large: [
          ['hoan_vi_khac_nhau("aaaaaaaa")', "['aaaaaaaa']", 'Tất cả giống nhau: sinh trùng rồi lọc bằng set sẽ rất chậm.'],
          ['len(hoan_vi_khac_nhau("aabbccc"))', '210', 'Số hoán vị khác nhau là 7! / (2!2!3!) = 210.'],
        ],
        sol: 'def hoan_vi_khac_nhau(s):\n    dem = {}\n    for c in s:\n        dem[c] = dem.get(c, 0) + 1\n    ky_tu = sorted(dem)\n    kq = []\n    chon = []\n\n    def thu():\n        if len(chon) == len(s):\n            kq.append("".join(chon))\n            return\n        for c in ky_tu:\n            if dem[c] > 0:\n                dem[c] -= 1\n                chon.append(c)\n                thu()\n                chon.pop()\n                dem[c] += 1\n\n    thu()\n    return kq',
        hints: [
          'Dùng từ điển đếm số lần còn lại của mỗi ký tự, rồi sắp danh sách khóa tăng dần.',
          'Mỗi bước giảm dem[c], gọi đệ quy, rồi trả lại dem[c] += 1.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b15-49',
      'Đệ quy lồng nhau (Ackermann)',
      'Một lời gọi có thể làm đối số cho chính hàm đó. Kết quả in ra là gì?',
      'def a(m, n):\n    if m == 0:\n        return n + 1\n    if n == 0:\n        return a(m - 1, 1)\n    return a(m - 1, a(m, n - 1))\n\nprint(a(2, 3))',
      ['9', '7', '11', '8'],
      'Ta có a(0, n) = n + 1, suy ra a(1, n) = n + 2 và a(2, n) = 2 * n + 3. Do đó a(2, 3) = 9.',
    ),
    prog(
      'b15-50',
      'Quay lui trên xâu',
      'Tách xâu thành các xâu đối xứng',
      'Viết hàm tach_doi_xung(s) trả về danh sách mọi cách cắt xâu s (độ dài 1 đến 11, chỉ gồm chữ thường) thành các xâu con liên tiếp mà mỗi xâu con đều là xâu đối xứng. Trong mỗi cách thử cắt tiền tố ngắn trước rồi dài dần, nên toàn bộ danh sách tự sắp theo thứ tự từ điển.',
      'Tại vị trí i, duyệt điểm cắt j từ i + 1 đến len(s). Chỉ khi đoạn s[i:j] đối xứng mới đưa vào lựa chọn và gọi đệ quy từ j.',
      {
        fn: [
          ['tach_doi_xung("aab")', "[['a', 'a', 'b'], ['aa', 'b']]"],
          ['tach_doi_xung("a")', "[['a']]"],
          ['tach_doi_xung("abab")', "[['a', 'b', 'a', 'b'], ['a', 'bab'], ['aba', 'b']]", 'Có nhiều cách cắt xen kẽ.'],
        ],
        large: [
          ['len(tach_doi_xung("a" * 11))', '1024', 'Có 2 ** 10 = 1024 cách cắt xâu gồm 11 chữ "a".'],
        ],
        sol: 'def tach_doi_xung(s):\n    kq = []\n    chon = []\n    n = len(s)\n\n    def thu(i):\n        if i == n:\n            kq.append(chon[:])\n            return\n        for j in range(i + 1, n + 1):\n            doan = s[i:j]\n            if doan == doan[::-1]:\n                chon.append(doan)\n                thu(j)\n                chon.pop()\n\n    thu(0)\n    return kq',
        hints: [
          'Kiểm tra nhanh một đoạn đối xứng bằng doan == doan[::-1].',
          'Khi quay lui nhớ dùng chon.pop() và khi lưu kết quả nhớ chon[:].',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b15-51',
      'Quay lui trên lưới',
      'Tìm từ trên bảng chữ cái',
      'Cho bảng ký tự 2 chiều bang (tối đa 8 × 8 ô, mỗi phần tử là một ký tự) và xâu tu khác rỗng. Viết hàm co_tu(bang, tu) trả về True nếu có thể ghép ra tu bằng cách đi qua chuỗi các ô kề cạnh (4 hướng), mỗi ô dùng tối đa một lần; ngược lại trả về False.',
      'Kiểm tra số lượng từng ký tự trên bảng trước khi tìm để loại ngay trường hợp bất khả thi. Sau đó thử xuất phát từ các ô khớp tu[0] và quay lui 4 hướng.',
      {
        fn: [
          ['co_tu([["A", "B", "C"], ["S", "F", "C"], ["A", "D", "E"]], "ABCCED")', 'True'],
          ['co_tu([["A", "B", "C"], ["S", "F", "C"], ["A", "D", "E"]], "ABCB")', 'False', 'Không được đi lặp lại ô đã dùng.'],
          ['co_tu([["A", "B", "C"], ["S", "F", "C"], ["A", "D", "E"]], "BFCE")', 'True', 'Đường đi gấp khúc 4 hướng.'],
          ['co_tu([["Z"]], "Z")', 'True', 'Bảng chỉ có một ô.'],
        ],
        large: [
          [
            'co_tu([["A"] * 8 for _ in range(8)], "A" * 12 + "B")',
            'False',
            'Bảng 8 × 8 toàn "A": cần kiểm tra tần suất ký tự để không duyệt bùng nổ.',
          ],
          [
            'co_tu([["A", "B", "A", "B", "A"], ["B", "A", "B", "A", "B"], ["A", "B", "A", "B", "A"], ["B", "A", "B", "A", "B"], ["A", "B", "A", "B", "C"]], "ABABABABABC")',
            'True',
            'Từ dài xen kẽ hai chữ trên bảng 5 × 5.',
          ],
        ],
        sol: 'def co_tu(bang, tu):\n    m, n = len(bang), len(bang[0])\n    dem_bang = {}\n    for hang in bang:\n        for ch in hang:\n            dem_bang[ch] = dem_bang.get(ch, 0) + 1\n    dem_tu = {}\n    for ch in tu:\n        dem_tu[ch] = dem_tu.get(ch, 0) + 1\n        if dem_tu[ch] > dem_bang.get(ch, 0):\n            return False\n    if dem_bang[tu[0]] > dem_bang[tu[-1]]:\n        tu = tu[::-1]\n\n    def dfs(h, c, k):\n        if bang[h][c] != tu[k]:\n            return False\n        if k == len(tu) - 1:\n            return True\n        goc = bang[h][c]\n        bang[h][c] = "#"\n        for dh, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nh, nc = h + dh, c + dc\n            if 0 <= nh < m and 0 <= nc < n and dfs(nh, nc, k + 1):\n                bang[h][c] = goc\n                return True\n        bang[h][c] = goc\n        return False\n\n    for h in range(m):\n        for c in range(n):\n            if dfs(h, c, 0):\n                return True\n    return False',
        hints: [
          'Trước khi quay lui, nếu bảng thiếu bất kỳ ký tự nào của tu thì trả về False ngay.',
          'Nếu ký tự cuối hiếm hơn ký tự đầu, đảo ngược tu để bắt đầu tìm từ ít ô xuất phát hơn.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b15-52',
      'Quay lui trên đồ thị',
      'Đếm cách tô màu đồ thị',
      'Cho đồ thị vô hướng gồm n đỉnh (0 đến n - 1, 1 <= n <= 10) và danh sách cạnh canh (mỗi cạnh là cặp [u, v] với u != v, có thể lặp lại cạnh). Viết hàm dem_to_mau(n, canh, m) trả về số cách tô mỗi đỉnh bằng một trong m màu (1 <= m <= 4) sao cho không hai đỉnh kề nhau nào có cùng màu.',
      'Duyệt lần lượt đỉnh 0 đến n - 1, dùng mặt nạ bit hoặc tập hợp đánh dấu các màu đã xuất hiện ở các đỉnh kề đứng trước, chỉ thử những màu chưa bị cấm.',
      {
        fn: [
          ['dem_to_mau(4, [[0, 1], [1, 2], [2, 3], [3, 0]], 2)', '2'],
          ['dem_to_mau(4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], 3)', '0'],
          ['dem_to_mau(4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], 4)', '24', 'Đồ thị đầy đủ K4 tô bằng 4 màu cho 4! cách.'],
          ['dem_to_mau(3, [], 3)', '27', 'Không có cạnh nào thì mỗi đỉnh chọn tự do 3 màu.'],
        ],
        large: [
          [
            'dem_to_mau(10, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9]], 3)',
            '120',
            'Đồ thị Petersen 10 đỉnh tô bằng 3 màu.',
          ],
        ],
        sol: 'def dem_to_mau(n, canh, m):\n    ke = [[] for _ in range(n)]\n    for u, v in canh:\n        if u != v and v not in ke[u]:\n            ke[u].append(v)\n            ke[v].append(u)\n    mau = [0] * n\n\n    def thu(u):\n        if u == n:\n            return 1\n        cam = 0\n        for v in ke[u]:\n            if v < u:\n                cam |= 1 << mau[v]\n        dem = 0\n        for c in range(1, m + 1):\n            if not ((cam >> c) & 1):\n                mau[u] = c\n                dem += thu(u + 1)\n        return dem\n\n    return thu(0)',
        hints: [
          'Khi tô đến đỉnh u, chỉ cần kiểm tra màu của các đỉnh kề v < u đã tô trước đó.',
          'Bỏ qua cạnh trùng bằng kiểm tra v not in ke[u] hoặc dùng set cho danh sách kề.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b15-53',
      'Quay lui trên đồ thị',
      'Kiểm tra đường đi Hamilton',
      'Cho đồ thị vô hướng n đỉnh (0 đến n - 1, 1 <= n <= 12) và danh sách cạnh canh (mỗi cạnh là cặp [u, v]). Viết hàm co_hamilton(n, canh) trả về True nếu tồn tại đường đi đơn đi qua tất cả n đỉnh đúng một lần, ngược lại trả về False.',
      'Bắt đầu từ từng đỉnh (ưu tiên đỉnh bậc 1 nếu có), thử đi qua đỉnh kề chưa thăm và cắt nhánh sớm nếu đồ thị có đỉnh cô lập hoặc hơn 2 đỉnh bậc 1.',
      {
        fn: [
          ['co_hamilton(4, [[0, 1], [1, 2], [2, 3]])', 'True'],
          ['co_hamilton(4, [[0, 1], [0, 2], [0, 3]])', 'False'],
          ['co_hamilton(1, [])', 'True', 'Một đỉnh duy nhất luôn có đường đi Hamilton.'],
          ['co_hamilton(4, [[0, 1], [2, 3]])', 'False', 'Đồ thị không liên thông.'],
        ],
        large: [
          [
            'co_hamilton(10, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9]])',
            'True',
            'Đồ thị Petersen 10 đỉnh có đường đi Hamilton dù không có chu trình.',
          ],
          [
            'co_hamilton(12, [[i, j] for i in range(5) for j in range(5, 12)])',
            'False',
            'Đồ thị hai phía K(5, 7) không có đường đi Hamilton vì hai phía chênh lệch quá 1.',
          ],
        ],
        sol: 'def co_hamilton(n, canh):\n    if n == 1:\n        return True\n    ke = [set() for _ in range(n)]\n    for u, v in canh:\n        if u != v:\n            ke[u].add(v)\n            ke[v].add(u)\n    bac1 = [u for u in range(n) if len(ke[u]) == 1]\n    if any(len(ke[u]) == 0 for u in range(n)) or len(bac1) > 2:\n        return False\n    # Quy hoạch động mặt nạ bit / đệ quy có nhớ giúp chạy nhanh kể cả trên K(5, 7)\n    nho = {}\n    full = (1 << n) - 1\n\n    def thu(mask, u):\n        if mask == full:\n            return True\n        trang_thai = (mask, u)\n        if trang_thai in nho:\n            return nho[trang_thai]\n        for v in ke[u]:\n            if not ((mask >> v) & 1) and thu(mask | (1 << v), v):\n                nho[trang_thai] = True\n                return True\n        nho[trang_thai] = False\n        return False\n\n    xuat_phat = bac1[:1] if bac1 else range(n)\n    return any(thu(1 << u, u) for u in xuat_phat)',
        hints: [
          'Nếu n > 1 mà có đỉnh bậc 0 hoặc có hơn 2 đỉnh bậc 1 thì chắc chắn không có đường đi Hamilton.',
          'Ghi nhớ trạng thái (tập đỉnh đã thăm dạng mặt nạ bit, đỉnh hiện tại) để không duyệt lặp lại.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b15-54',
      'Chia để trị',
      'Fibonacci cực lớn (Fast Doubling)',
      'Dãy Fibonacci: F(0) = 0, F(1) = 1, F(n) = F(n - 1) + F(n - 2). Viết hàm fib_nhanh(n, m) trả về F(n) % m với 0 <= n <= 10 ** 18 và m >= 2.',
      'Dùng cặp công thức nhân đôi: F(2k) = F(k) * (2 * F(k + 1) - F(k)) và F(2k + 1) = F(k)^2 + F(k + 1)^2, gọi đệ quy cho n // 2 nên chỉ mất khoảng 60 bước.',
      {
        fn: [
          ['fib_nhanh(10, 1000)', '55'],
          ['fib_nhanh(0, 5)', '0'],
          ['fib_nhanh(1, 10)', '1', 'Số hạng thứ nhất.'],
          ['fib_nhanh(50, 1000000)', '269025', 'Số lớn hơn nhưng lấy dư.'],
        ],
        large: [
          ['fib_nhanh(10 ** 18, 10 ** 9 + 7)', '209783453', 'n = 10 ** 18, phải dùng chia để trị O(log n).'],
        ],
        sol: 'def fib_nhanh(n, m):\n    def cap(k):\n        if k == 0:\n            return 0, 1\n        a, b = cap(k >> 1)\n        c = a * ((2 * b - a) % m) % m\n        d = (a * a + b * b) % m\n        if k & 1:\n            return d, (c + d) % m\n        return c, d\n\n    return cap(n)[0] % m',
        hints: [
          'Hàm phụ cap(k) trả về cặp (F(k) % m, F(k + 1) % m).',
          'Nhớ lấy dư sau mọi phép nhân và trước khi nhân với (2 * b - a).',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b15-55',
      'Quay lui trên xâu',
      'Chèn dấu +, - để được tổng đích',
      'Cho xâu s chỉ gồm chữ số (độ dài 1 đến 9) và số nguyên dich. Giữa hai chữ số liên tiếp bạn có thể chèn "+", "-", hoặc ghép liền thành số nhiều chữ số (không cho phép số có chữ số 0 đứng đầu, trừ chính số "0"; không đặt dấu "-" ở đầu xâu). Viết hàm bieu_thuc(s, dich) trả về danh sách mọi biểu thức có giá trị bằng dich, sắp theo thứ tự từ điển tăng dần.',
      'Tại vị trí i, thử mọi đoạn s[i:j] hợp lệ (nếu dài hơn 1 và bắt đầu bằng "0" thì dừng vòng lặp ngay). Cập nhật tổng hiện tại và gọi đệ quy từ j.',
      {
        fn: [
          ['bieu_thuc("123", 6)', "['1+2+3']"],
          ['bieu_thuc("105", 5)', "['10-5']"],
          ['bieu_thuc("00", 0)', "['0+0', '0-0']", 'Không được ghép thành "00".'],
          ['bieu_thuc("9", 9)', "['9']", 'Một chữ số duy nhất.'],
        ],
        large: [
          [
            '(len(bieu_thuc("123456789", 100)), bieu_thuc("123456789", 100)[0])',
            "(11, '1+2+3-4+5+6+78+9')",
            'Bài toán kinh điển ghép 123456789 bằng 100 có 11 cách.',
          ],
        ],
        sol: 'def bieu_thuc(s, dich):\n    kq = []\n    n = len(s)\n\n    def thu(i, tong, bt):\n        if i == n:\n            if tong == dich:\n                kq.append(bt)\n            return\n        for j in range(i + 1, n + 1):\n            doan = s[i:j]\n            if len(doan) > 1 and doan[0] == "0":\n                break\n            val = int(doan)\n            if i == 0:\n                thu(j, val, doan)\n            else:\n                thu(j, tong + val, bt + "+" + doan)\n                thu(j, tong - val, bt + "-" + doan)\n\n    thu(0, 0, "")\n    return sorted(kq)',
        hints: [
          'Nếu len(doan) > 1 và doan[0] == "0" thì break luôn vì mọi đoạn dài hơn cũng bắt đầu bằng "0".',
          'Nhớ sắp xếp kq bằng sorted() ở cuối (vì dấu "+" và "-" khác thứ tự so với chữ số).',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b15-56',
      'Độ phức tạp chia đôi tập hợp',
      'Với bài toán kiểm tra tồn tại tập con có tổng bằng s khi danh sách có n = 40 phần tử rất lớn (đến 10 ** 15), cách chia đôi tập hợp (meet-in-the-middle) kết hợp sắp xếp và tìm nhị phân giảm số phép toán từ khoảng 2 ** 40 xuống bậc nào?',
      ['Khoảng 2 ** 20 × 20', 'Khoảng 40 × 40', 'Khoảng 2 ** 39', 'Khoảng 2 ** 10 × 10'],
      'Mỗi nửa có 20 phần tử nên chỉ có 2 ** 20 tổng (~1 triệu). Sắp xếp một nửa và tìm nhị phân tốn thêm nhân tử cỡ log2(2 ** 20) = 20, nhỏ hơn rất nhiều so với 2 ** 40 (~1000 tỉ).',
    ),
    prog(
      'b15-57',
      'Quay lui liệt kê bàn cờ',
      'Liệt kê mọi cách xếp n quân hậu',
      'Viết hàm xep_hau_bang(n) trả về danh sách tất cả các cách đặt n quân hậu (1 <= n <= 8) lên bàn cờ n × n sao cho không hai quân nào tấn công nhau. Mỗi cách là danh sách n xâu độ dài n chỉ gồm "." (ô trống) và "Q" (quân hậu). Toàn bộ danh sách các cách được sắp theo thứ tự từ điển tăng dần của Python (dấu "." đứng trước "Q").',
      'Đặt từng hàng từ 0 đến n - 1, dùng 3 tập hợp hoặc mặt nạ để kiểm tra cột và hai đường chéo. Vì "." < "Q", duyệt cột từ n - 1 về 0 sẽ tự tạo danh sách đúng thứ tự từ điển.',
      {
        fn: [
          ['xep_hau_bang(1)', "[['Q']]"],
          ['xep_hau_bang(3)', '[]'],
          [
            'xep_hau_bang(4)',
            "[['..Q.', 'Q...', '...Q', '.Q..'], ['.Q..', '...Q', 'Q...', '..Q.']]",
            'Kiểm tra thứ tự từ điển giữa các bàn cờ.',
          ],
        ],
        large: [
          [
            '(len(xep_hau_bang(8)), xep_hau_bang(8)[0])',
            "(92, ['.......Q', '...Q....', 'Q.......', '..Q.....', '.....Q..', '.Q......', '......Q.', '....Q...'])",
            'Bàn cờ 8 × 8 có đúng 92 cấu hình.',
          ],
        ],
        sol: 'def xep_hau_bang(n):\n    cot = set()\n    cheo1 = set()\n    cheo2 = set()\n    chon = []\n    kq = []\n\n    def dat(h):\n        if h == n:\n            kq.append(["." * c + "Q" + "." * (n - 1 - c) for c in chon])\n            return\n        for c in range(n - 1, -1, -1):\n            if c in cot or h - c in cheo1 or h + c in cheo2:\n                continue\n            cot.add(c)\n            cheo1.add(h - c)\n            cheo2.add(h + c)\n            chon.append(c)\n            dat(h + 1)\n            chon.pop()\n            cot.remove(c)\n            cheo1.remove(h - c)\n            cheo2.remove(h + c)\n\n    dat(0)\n    return kq',
        hints: [
          'Mã ASCII của "." (46) nhỏ hơn "Q" (81), nên xâu có "Q" ở bên phải hơn sẽ đứng trước theo thứ tự từ điển.',
          'Dùng chon lưu chỉ số cột đã đặt ở từng hàng, khi h == n mới dựng danh sách n xâu.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b15-58',
      'Quay lui trên bảng với bitmask',
      'Đếm hình vuông Latin n × n',
      'Cho bảng vuông a kích thước n × n (1 <= n <= 5) chứa các số từ 0 đến n, trong đó 0 là ô trống. Viết hàm dem_latin(a) trả về số cách điền các ô trống bằng các số từ 1 đến n sao cho mỗi hàng và mỗi cột đều chứa đủ các số 1..n (không có điều kiện khối 2 × 2). Dữ liệu ban đầu có thể đã vi phạm, khi đó trả về 0.',
      'Dùng hai mảng mặt nạ bit hang[i] và cot[j] ghi lại các số đã xuất hiện trên từng hàng và cột. Với mỗi ô trống chỉ thử các bit còn trống của cả hai.',
      {
        fn: [
          ['dem_latin([[1, 0], [0, 0]])', '1'],
          ['dem_latin([[0, 0, 0], [0, 0, 0], [0, 0, 0]])', '12'],
          ['dem_latin([[1, 1], [0, 0]])', '0', 'Dữ liệu cho trước đã trùng trên hàng 0.'],
          ['dem_latin([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])', '576', 'Bảng 4 × 4 trống có 576 hình vuông Latin.'],
        ],
        large: [
          [
            'dem_latin([[1, 2, 3, 4, 5], [2, 0, 0, 0, 0], [3, 0, 0, 0, 0], [4, 0, 0, 0, 0], [5, 0, 0, 0, 0]])',
            '56',
            'Có đúng 56 hình vuông Latin thu gọn cấp 5.',
          ],
        ],
        sol: 'def dem_latin(a):\n    n = len(a)\n    hang = [0] * n\n    cot = [0] * n\n    trong = []\n    for i in range(n):\n        for j in range(n):\n            v = a[i][j]\n            if v != 0:\n                bit = 1 << v\n                if (hang[i] & bit) or (cot[j] & bit):\n                    return 0\n                hang[i] |= bit\n                cot[j] |= bit\n            else:\n                trong.append((i, j))\n    du = (1 << (n + 1)) - 2\n\n    def thu(k):\n        if k == len(trong):\n            return 1\n        i, j = trong[k]\n        co_the = du & ~(hang[i] | cot[j])\n        dem = 0\n        while co_the:\n            bit = co_the & -co_the\n            co_the -= bit\n            hang[i] |= bit\n            cot[j] |= bit\n            dem += thu(k + 1)\n            hang[i] ^= bit\n            cot[j] ^= bit\n        return dem\n\n    return thu(0)',
        hints: [
          'Kiểm tra tính hợp lệ của các ô đã điền trước khi bắt đầu quay lui.',
          'Với mặt nạ bit, phép hang[i] |= bit thêm số và hang[i] ^= bit gỡ số rất nhanh.',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b15-59',
      'Phân tích cú pháp đệ quy',
      'Tính biểu thức có +, -, *, ngoặc',
      'Viết hàm tinh_bieu_thuc(s) tính giá trị số nguyên của biểu thức số học hợp lệ s gồm các số nguyên không âm, dấu cách, toán tử "+", "-", "*" và ngoặc tròn "(" ")". Không có dấu trừ đơn ngôi đứng trước số hay ngoặc. Độ ưu tiên: ngoặc trước, "*" trước "+" và "-", cùng độ ưu tiên tính từ trái sang phải. Không dùng eval() hay exec().',
      'Dùng đệ quy phân tích 3 tầng: expr xử lý "+" và "-", term xử lý "*", factor xử lý số nguyên hoặc biểu thức bên trong ngoặc tròn.',
      {
        fn: [
          ['tinh_bieu_thuc("2 + 3 * 4")', '14'],
          ['tinh_bieu_thuc("(2 + 3) * (4 - 1)")', '15'],
          ['tinh_bieu_thuc("10 - 3 - 2")', '5', 'Trừ tính từ trái sang phải.'],
          ['tinh_bieu_thuc("0 * (12 + 34)")', '0', 'Biểu thức nhân với 0.'],
        ],
        large: [
          [
            'tinh_bieu_thuc("(" * 20 + "1+2" + ")*2" * 20)',
            '3145728',
            'Ngoặc lồng sâu 20 tầng: (1 + 2) * 2 ** 20.',
          ],
        ],
        sol: 'def tinh_bieu_thuc(s):\n    s = s.replace(" ", "")\n    n = len(s)\n    i = 0\n\n    def bieu_thuc():\n        nonlocal i\n        kq = hang_tu()\n        while i < n and s[i] in "+-":\n            op = s[i]\n            i += 1\n            phai = hang_tu()\n            kq = kq + phai if op == "+" else kq - phai\n        return kq\n\n    def hang_tu():\n        nonlocal i\n        kq = nhan_tu()\n        while i < n and s[i] == "*":\n            i += 1\n            kq *= nhan_tu()\n        return kq\n\n    def nhan_tu():\n        nonlocal i\n        if s[i] == "(":\n            i += 1\n            kq = bieu_thuc()\n            i += 1\n            return kq\n        so = 0\n        while i < n and s[i].isdigit():\n            so = so * 10 + int(s[i])\n            i += 1\n        return so\n\n    return bieu_thuc()',
        hints: [
          'Bỏ dấu cách trước bằng s.replace(" ", ""), rồi giữ biến chỉ số i dùng chung bằng nonlocal i.',
          'Trong bieu_thuc và hang_tu nhớ dùng vòng lặp while (không phải đệ quy phải) để 10 - 3 - 2 được tính từ trái sang phải.',
        ],
        mustUse: ['while', 'if', 'return'],
      },
    ),
    prog(
      'b15-60',
      'Chia đôi tập hợp với số âm',
      'Đếm tập con có tổng đúng bằng s',
      'Cho danh sách a gồm tối đa 30 số nguyên (có thể âm, 0 hoặc dương) và số nguyên s. Viết hàm dem_tap_con_lon(a, s) trả về số tập con (kể cả tập rỗng) của a có tổng đúng bằng s. Không thể cắt nhánh kiểu tổng vượt quá s vì có số âm, và n = 30 nên duyệt hết 2 ** 30 tập con là quá chậm.',
      'Chia a làm hai nửa, tạo hai từ điển đếm số cách đạt được từng tổng ở mỗi nửa. Kết quả là tổng của trai[t] * phai[s - t] với mọi tổng t ở nửa trái.',
      {
        fn: [
          ['dem_tap_con_lon([-1, 1, 2, -2], 0)', '4'],
          ['dem_tap_con_lon([0, 0], 0)', '4'],
          ['dem_tap_con_lon([], 0)', '1', 'Chỉ có tập rỗng.'],
          ['dem_tap_con_lon([5, -3, 2], 4)', '1', 'Chỉ có tập {5, -3, 2}.'],
        ],
        large: [
          [
            'dem_tap_con_lon([((-1) ** i) * (10 ** 6 + 3 ** (i % 13) + i * 97) for i in range(1, 27)], 0)',
            '1772',
            '26 số nguyên âm dương lớn gần như phân biệt hoàn toàn.',
          ],
          [
            'dem_tap_con_lon([i for i in range(-15, 16) if i != 0], 0)',
            '16952162',
            '30 số nguyên từ -15 đến 15 (bỏ 0).',
          ],
        ],
        sol: 'def dem_tap_con_lon(a, s):\n    def dem_tong(b):\n        kq = {0: 1}\n        for x in b:\n            moi = dict(kq)\n            for t, c in kq.items():\n                moi[t + x] = moi.get(t + x, 0) + c\n            kq = moi\n        return kq\n\n    giua = len(a) // 2\n    trai = dem_tong(a[:giua])\n    phai = dem_tong(a[giua:])\n    return sum(c * phai.get(s - t, 0) for t, c in trai.items())',
        hints: [
          'Mỗi nửa chỉ có tối đa 15 phần tử nên sinh được từ điển tần suất tổng trong chớp mắt.',
          'Phải duyệt qua bản sao dict(kq) hoặc xây từ điển mới moi để không cộng đè cùng phần tử x hai lần.',
        ],
        mustUse: ['for', 'return'],
      },
    ),
  ]),
];
