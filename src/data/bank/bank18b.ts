import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';

export const bank18b: Exercise[] = [
  ...level<Exercise>(1, [
    quiz(
      'b18-31',
      'Quy tắc cộng và quy tắc nhân',
      'Một cửa hàng có 5 mẫu áo sơ mi và 3 mẫu quần tây (không có món nào vừa là áo vừa là quần). Một bạn muốn mua đúng 1 bộ gồm 1 áo và 1 quần, hoặc chỉ mua 1 chiếc áo rời. Có tất cả bao nhiêu cách chọn?',
      ['20', '15', '8', '18'],
      'Mua 1 bộ gồm 2 bước nối tiếp nên có 5 * 3 = 15 cách. Chỉ mua 1 chiếc áo có 5 cách. Hai trường hợp không trùng nhau nên cộng lại: 15 + 5 = 20 cách.',
    ),
    prog(
      'b18-32',
      'Quy tắc nhân có ràng buộc',
      'Mã mở cửa 3 ký tự',
      'Đọc hai số nguyên dương a và b trên một dòng (1 <= a, b <= 1000). Một mã mở cửa gồm 3 ký tự: ký tự đầu và ký tự cuối là hai chữ cái KHÁC NHAU lấy từ tập a chữ cái, ký tự ở giữa là một chữ số lấy từ tập b chữ số. In ra tổng số mã khác nhau có thể tạo.',
      'Ký tự đầu có a cách, ký tự giữa có b cách, ký tự cuối khác ký tự đầu nên có a - 1 cách. Nhân ba số lại được a * b * (a - 1).',
      {
        io: [
          ['3 2', '12'],
          ['1 5', '0'],
          ['5 10', '200', 'Tập 5 chữ cái và 10 chữ số.'],
          ['26 10', '6500', 'Đủ 26 chữ cái tiếng Anh và 10 chữ số.'],
        ],
        sol: 'a, b = map(int, input().split())\nprint(a * b * (a - 1))',
        hints: [
          'Ba vị trí chọn nối tiếp nhau nên dùng quy tắc nhân.',
          'Ký tự cuối không được trùng ký tự đầu nên chỉ còn a - 1 lựa chọn.',
        ],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b18-33',
      'Đồng nhất thức gậy khúc côn cầu',
      'Cộng chéo trên tam giác Pascal cho kết quả bằng một ô ngay phía dưới. Đoạn code in gì?',
      'from math import comb\ntong = sum(comb(i, 2) for i in range(2, 6))\nprint(tong, comb(6, 3))',
      ['20 20', '20 15', '15 20', '10 20'],
      'Ta có C(2, 2) + C(3, 2) + C(4, 2) + C(5, 2) = 1 + 3 + 6 + 10 = 20, đúng bằng C(6, 3) = 20 theo đồng nhất thức gậy khúc côn cầu.',
    ),
    fill(
      'b18-34',
      'Chia kẹo nguyên dương',
      'Đếm số nghiệm nguyên dương (x1, x2, x3 >= 1) của phương trình x1 + x2 + x3 = 8 bằng cách đặt 2 vạch ngăn vào 7 khe giữa 8 viên kẹo:',
      'from math import comb\nn, k = 8, 3\nprint(comb({{0}}, k - 1))',
      ['n - 1', 'n + k - 1', 'n', 'n + 1'],
      'Xếp n viên kẹo thành hàng tạo ra n - 1 khe ở giữa. Chọn k - 1 khe đặt vạch ngăn để mọi phần đều có ít nhất 1 viên, nên số cách là C(n - 1, k - 1) = C(7, 2) = 21.',
    ),
    prog(
      'b18-35',
      'Hoán vị vòng cổ',
      'Số cách xâu vòng cổ',
      'Có n hạt cườm khác nhau (1 <= n <= 20) cần xâu thành một chiếc vòng cổ khép kín. Hai cách xâu được coi là giống nhau nếu có thể xoay vòng HOẶC lật úp vòng để chúng trùng nhau. Viết hàm vong_co(n) trả về số chiếc vòng cổ khác nhau tạo được.',
      'Xếp vòng tròn không lật có (n - 1)! cách. Với n >= 3, mỗi chiếc vòng có thể lật thành hai cách xếp ngược chiều nhau nên chia đôi: (n - 1)! // 2. Với n <= 2 chỉ có đúng 1 cách.',
      {
        fn: [
          ['vong_co(3)', '1'],
          ['vong_co(4)', '3'],
          ['vong_co(1)', '1', 'Một hạt chỉ tạo đúng 1 vòng.'],
          ['vong_co(2)', '1', 'Hai hạt xoay hay lật vẫn như nhau.'],
          ['vong_co(10)', '181440', 'Số hạt lớn hơn, không lấy dư.'],
        ],
        sol: 'from math import factorial\n\ndef vong_co(n):\n    if n <= 2:\n        return 1\n    return factorial(n - 1) // 2',
        hints: [
          'Nếu cố định 1 hạt, (n - 1) hạt còn lại có (n - 1)! cách xếp.',
          'Với n >= 3, lật mặt vòng cổ đảo ngược thứ tự các hạt nên mỗi vòng bị đếm đúng 2 lần.',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b18-36',
      'Chia kẹo nguyên dương',
      'Chia kẹo mỗi bạn ít nhất một viên',
      'Có n viên kẹo giống nhau (0 <= n <= 500) chia cho k bạn khác nhau (1 <= k <= 500) sao cho bạn nào cũng nhận được ÍT NHẤT 1 viên. Viết hàm chia_duong(n, k) trả về số cách chia (số nguyên chính xác, không lấy dư).',
      'Nếu n < k thì không thể chia đủ mỗi bạn 1 viên (trả về 0). Ngược lại, bài toán tương đương đặt k - 1 vạch ngăn vào n - 1 khe giữa n viên kẹo: C(n - 1, k - 1).',
      {
        fn: [
          ['chia_duong(5, 3)', '6'],
          ['chia_duong(2, 4)', '0'],
          ['chia_duong(4, 4)', '1', 'Vừa đủ mỗi bạn đúng 1 viên.'],
          ['chia_duong(10, 1)', '1', 'Chỉ có một bạn nhận hết kẹo.'],
          ['chia_duong(20, 6)', '11628', 'Trường hợp vừa với nhiều bạn.'],
        ],
        sol: 'from math import comb\n\ndef chia_duong(n, k):\n    if n < k:\n        return 0\n    return comb(n - 1, k - 1)',
        hints: [
          'Phát trước cho mỗi bạn 1 viên, còn lại n - k viên chia tự do cho k bạn.',
          'Công thức tương đương là comb(n - 1, k - 1) khi n >= k.',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b18-37',
      'Đếm hình bằng tổ hợp',
      'Đếm hình chữ nhật trên lưới',
      'Một lưới ô vuông gồm m hàng và n cột (1 <= m, n <= 5000). Viết hàm dem_hinh_chu_nhat(m, n) trả về số hình chữ nhật (tính cả hình vuông) tạo bởi các đường kẻ ngang và dọc của lưới.',
      'Một hình chữ nhật được xác định duy nhất bởi 2 đường kẻ ngang (chọn từ m + 1 đường) và 2 đường kẻ dọc (chọn từ n + 1 đường), nên đáp án là C(m + 1, 2) * C(n + 1, 2).',
      {
        fn: [
          ['dem_hinh_chu_nhat(2, 3)', '18'],
          ['dem_hinh_chu_nhat(1, 1)', '1'],
          ['dem_hinh_chu_nhat(1, 5)', '15', 'Lưới chỉ có một hàng.'],
          ['dem_hinh_chu_nhat(8, 8)', '1296', 'Bàn cờ vua 8 x 8.'],
          ['dem_hinh_chu_nhat(100, 200)', '101505000', 'Lưới lớn: dùng công thức, không duyệt cặp.'],
        ],
        sol: 'from math import comb\n\ndef dem_hinh_chu_nhat(m, n):\n    return comb(m + 1, 2) * comb(n + 1, 2)',
        hints: [
          'Lưới có m hàng thì có m + 1 đường kẻ ngang.',
          'Chọn 2 đường ngang và 2 đường dọc bất kỳ là tạo được đúng 1 hình chữ nhật.',
        ],
        mustUse: ['return'],
      },
    ),
    prog(
      'b18-38',
      'Hoán vị lặp có điều kiện',
      'Số nguyên dương từ hoán vị chữ số',
      'Cho xâu s chỉ gồm các chữ số từ "0" đến "9" (độ dài 1 đến 18) và có ít nhất một chữ số khác "0". Viết hàm dem_so_tu_anagram(s) trả về số lượng số nguyên dương khác nhau tạo được bằng cách sắp xếp lại TẤT CẢ các chữ số của s (chữ số 0 không được đứng đầu).',
      'Đếm tất cả hoán vị phân biệt của s bằng công thức hoán vị lặp, rồi trừ đi số hoán vị phân biệt bắt đầu bằng chữ số "0" (nếu s có chứa "0").',
      {
        fn: [
          ['dem_so_tu_anagram("100")', '1'],
          ['dem_so_tu_anagram("1012")', '9'],
          ['dem_so_tu_anagram("112")', '3', 'Không có chữ số 0.'],
          ['dem_so_tu_anagram("1230")', '18', 'Các chữ số đôi một khác nhau và có 0.'],
          ['dem_so_tu_anagram("1122003344")', '90720', 'Nhiều chữ số lặp và nhiều chữ số 0.'],
          ['dem_so_tu_anagram("900000000000000")', '1', 'Chỉ có một chữ số khác 0.'],
        ],
        sol: 'from math import factorial\n\ndef dem_so_tu_anagram(s):\n    def dem_hv(xau):\n        kq = factorial(len(xau))\n        for c in set(xau):\n            kq //= factorial(xau.count(c))\n        return kq\n\n    tong = dem_hv(s)\n    if "0" in s:\n        vi_tri = s.index("0")\n        tong -= dem_hv(s[:vi_tri] + s[vi_tri + 1:])\n    return tong',
        hints: [
          'Viết hàm phụ đếm số hoán vị phân biệt của một xâu bất kỳ: n! chia tích giai thừa tần suất từng ký tự.',
          'Số hoán vị bắt đầu bằng "0" chính là số hoán vị phân biệt của xâu s sau khi bỏ bớt một ký tự "0".',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-39',
      'Tổng hệ số nhị thức',
      'Đếm tập con có kích thước trong đoạn',
      'Đọc ba số nguyên n, l, r trên một dòng (0 <= l <= r <= n <= 60). In ra số tập con của tập {1, 2, ..., n} có số phần tử nằm trong đoạn [l, r] (số nguyên chính xác, không lấy dư).',
      'Số tập con có đúng k phần tử là C(n, k). Các kích thước k khác nhau tách rời nhau nên cộng C(n, k) với k chạy từ l đến r.',
      {
        io: [
          ['4 1 3', '14'],
          ['5 0 5', '32'],
          ['10 3 3', '120', 'Đoạn chỉ gồm một giá trị k = 3.'],
          ['50 0 2', '1276', 'n lớn, nhớ dùng số nguyên chính xác math.comb.'],
          ['60 25 35', '974216476226481698', 'Tổng rất lớn ở giữa hàng 60 của tam giác Pascal.'],
        ],
        sol: 'from math import comb\n\nn, l, r = map(int, input().split())\nprint(sum(comb(n, k) for k in range(l, r + 1)))',
        hints: [
          'Với mỗi kích thước k từ l đến r có đúng math.comb(n, k) tập con.',
          'Python tự xử lý số nguyên lớn nên không cần lấy dư.',
        ],
        mustUse: ['import', 'for'],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b18-40',
      'Bao hàm và loại trừ 3 tập',
      'Đếm số nguyên từ 1 đến 30 chia hết cho 2, 3 hoặc 5. Đáp án đúng phải là 22 nhưng code lại in 20. Sửa dòng 5:',
      'from math import lcm\nn, a, b, c = 30, 2, 3, 5\nkq = n // a + n // b + n // c\nkq -= n // lcm(a, b) + n // lcm(b, c) + n // lcm(a, c)\nkq -= n // lcm(a, b, c)\nprint(kq)',
      5,
      [
        'Không có thông báo lỗi, nhưng in ra 20 thay vì 22',
        'Các bội chung của cả 3 số được cộng 3 lần rồi trừ 3 lần, nên phải cộng lại 1 lần.',
      ],
      [
        'kq += n // lcm(a, b, c)',
        'kq -= n // (a * b * c)',
        'kq = n // lcm(a, b, c)',
        'kq += n // (a + b + c)',
      ],
      '22',
      'Công thức bao hàm – loại trừ cho 3 tập: |A ∪ B ∪ C| = |A| + |B| + |C| - |A ∩ B| - |B ∩ C| - |A ∩ C| + |A ∩ B ∩ C|.',
    ),
    order(
      'b18-41',
      'Truy hồi số Catalan',
      'Sắp xếp và thụt lề để tính số Catalan thứ 4 (bằng 14) bằng công thức C(k) = tổng C(i) * C(k - 1 - i):',
      'c = [1]\nfor k in range(1, 5):\n    tong = sum(c[i] * c[k - 1 - i] for i in range(k))\n    c.append(tong)\nprint(c[4])',
      '14',
      'Khởi tạo c = [1] là C(0). Mỗi bước tính tong từ các giá trị đã có rồi mới nối vào cuối danh sách c.',
    ),
    prog(
      'b18-42',
      'Số Catalan lấy dư',
      'Dãy ngoặc đúng độ dài 2n',
      'Viết hàm so_catalan(n) trả về số dãy ngoặc tròn hợp lệ gồm đúng n cặp ngoặc "(" và ")" (0 <= n <= 100000), lấy dư cho 1000000007. Với n = 0 có đúng 1 dãy rỗng.',
      'Số dãy ngoặc đúng là số Catalan thứ n: C_n = C(2n, n) / (n + 1) = (2n)! / (n! * (n + 1)!). Chuẩn bị bảng giai thừa đến 2n và nhân nghịch đảo modulo M.',
      {
        fn: [
          ['so_catalan(3)', '5'],
          ['so_catalan(0)', '1'],
          ['so_catalan(1)', '1', 'Chỉ có "()".'],
          ['so_catalan(5)', '42', 'Năm cặp ngoặc.'],
          ['so_catalan(10)', '16796', 'Mười cặp ngoặc.'],
        ],
        large: [
          ['so_catalan(100000)', '945729344', 'n = 100000: không thể dùng truy hồi O(n^2).'],
        ],
        sol: 'M = 1000000007\n\ndef so_catalan(n):\n    if n == 0:\n        return 1\n    gt = [1] * (2 * n + 1)\n    for i in range(1, 2 * n + 1):\n        gt[i] = gt[i - 1] * i % M\n    return gt[2 * n] * pow(gt[n], M - 2, M) % M * pow(gt[n + 1], M - 2, M) % M',
        hints: [
          'C_n = (2n)! // (n! * (n + 1)!).',
          'Chia lấy dư cho số nguyên tố M = 1000000007 bằng cách nhân với pow(x, M - 2, M).',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-43',
      'Định lý Cayley',
      'Số cây có nhãn trên n đỉnh',
      'Cho n đỉnh được đánh số phân biệt từ 1 đến n (1 <= n <= 10 ** 18). Viết hàm dem_cay(n) trả về số lượng cây khung (đồ thị liên thông không chu trình) khác nhau trên n đỉnh đó, lấy dư cho 1000000007.',
      'Theo định lý Cayley, với n >= 2 có đúng n ** (n - 2) cây có nhãn (và với n = 1 có 1 cây). Chú ý giảm cơ số n % M trước khi gọi pow(n % M, n - 2, M).',
      {
        fn: [
          ['dem_cay(3)', '3'],
          ['dem_cay(4)', '16'],
          ['dem_cay(1)', '1', 'Một đỉnh duy nhất vẫn tạo thành 1 cây.'],
          ['dem_cay(2)', '1', 'Hai đỉnh chỉ nối được bằng 1 cạnh.'],
          ['dem_cay(5)', '125', '5 ** 3 = 125.'],
        ],
        large: [
          ['dem_cay(10 ** 18)', '286757542', 'n rất lớn: dùng lũy thừa nhị phân modulo M.'],
        ],
        sol: 'M = 1000000007\n\ndef dem_cay(n):\n    if n <= 2:\n        return 1\n    return pow(n % M, n - 2, M)',
        hints: [
          'Đếm trực tiếp với n = 2 được 1, n = 3 được 3, n = 4 được 16 (gợi ý dạng n ** (n - 2)).',
          'Dùng pow(n % M, n - 2, M) để chạy trong O(log n).',
        ],
        mustUse: ['if', 'return'],
      },
    ),
    prog(
      'b18-44',
      'Số Stirling loại 2',
      'Chia phần tử vào nhóm không phân biệt',
      'Có n đồ vật khác nhau (0 <= n <= 1000). Viết hàm chia_nhom(n, k) (0 <= k <= 1000) trả về số cách chia tất cả n đồ vật vào đúng k nhóm KHÁC RỖNG và KHÔNG PHÂN BIỆT thứ tự các nhóm, lấy dư cho 1000000007.',
      'Xét đồ vật thứ n: hoặc nó lập thành 1 nhóm riêng (S(n - 1, k - 1) cách), hoặc ghép vào 1 trong k nhóm đã có (k * S(n - 1, k) cách).',
      {
        fn: [
          ['chia_nhom(4, 2)', '7'],
          ['chia_nhom(0, 0)', '1'],
          ['chia_nhom(5, 1)', '1', 'Dồn cả 5 đồ vật vào 1 nhóm.'],
          ['chia_nhom(5, 5)', '1', 'Mỗi đồ vật một nhóm riêng.'],
          ['chia_nhom(3, 5)', '0', 'Không đủ đồ vật để mỗi nhóm không rỗng.'],
        ],
        large: [
          ['chia_nhom(1000, 500)', '596728287', 'n và k lớn: dùng quy hoạch động 1 chiều.'],
        ],
        sol: 'M = 1000000007\n\ndef chia_nhom(n, k):\n    if n == 0 and k == 0:\n        return 1\n    if n == 0 or k == 0 or k > n:\n        return 0\n    dp = [0] * (k + 1)\n    dp[0] = 1\n    for i in range(1, n + 1):\n        for j in range(min(i, k), 0, -1):\n            dp[j] = (j * dp[j] + dp[j - 1]) % M\n        dp[0] = 0\n    return dp[k]',
        hints: [
          'Công thức truy hồi: S(i, j) = j * S(i - 1, j) + S(i - 1, j - 1).',
          'Nếu nén mảng còn 1 chiều, duyệt j ngược từ min(i, k) về 1 để không ghi đè giá trị hàng trước.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-45',
      'Số Bell',
      'Tổng số cách phân hoạch tập hợp',
      'Viết hàm phan_hoach_tap(n) trả về số cách chia tập {1, 2, ..., n} (0 <= n <= 500) thành các tập con khác rỗng, rời nhau và không kể thứ tự các tập con (số Bell B_n), lấy dư cho 1000000007. Tập rỗng có 1 cách phân hoạch.',
      'Dựng tam giác Bell: hàng mới bắt đầu bằng phần tử cuối của hàng trước, và mỗi ô tiếp theo bằng tổng ô bên trái nó cộng ô ngay phía trên nó. Đầu hàng thứ n chính là B_n.',
      {
        fn: [
          ['phan_hoach_tap(3)', '5'],
          ['phan_hoach_tap(0)', '1'],
          ['phan_hoach_tap(1)', '1', 'Chỉ có {{1}}.'],
          ['phan_hoach_tap(4)', '15', 'Số Bell thứ 4.'],
          ['phan_hoach_tap(5)', '52', 'Số Bell thứ 5.'],
        ],
        large: [
          ['phan_hoach_tap(500)', '324677598', 'n = 500: cần công thức O(n^2) lấy dư.'],
        ],
        sol: 'M = 1000000007\n\ndef phan_hoach_tap(n):\n    if n == 0:\n        return 1\n    hang = [1]\n    for _ in range(n):\n        moi = [hang[-1]]\n        for x in hang:\n            moi.append((moi[-1] + x) % M)\n        hang = moi\n    return hang[0]',
        hints: [
          'Tam giác Bell bắt đầu từ [1], [1, 2], [2, 3, 5], [5, 7, 10, 15], ...',
          'Sau n bước dựng hàng, phần tử hang[0] chính là số Bell thứ n.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-46',
      'Chia kẹo có cận dưới',
      'Chia quà theo mức tối thiểu',
      'Có n gói quà giống nhau (0 <= n <= 10 ** 6) chia cho k bạn (k = len(lo), 1 <= k <= 10 ** 5), sao cho bạn thứ i nhận ÍT NHẤT lo[i] gói (lo[i] >= 0). Viết hàm chia_can_duoi(n, lo) trả về số cách chia hết quà, lấy dư cho 1000000007.',
      'Phát trước lo[i] gói cho từng bạn, còn lại rem = n - sum(lo) gói chia tự do cho k bạn. Nếu rem < 0 thì trả về 0; ngược lại đáp án là C(rem + k - 1, k - 1) mod M.',
      {
        fn: [
          ['chia_can_duoi(10, [1, 2, 3])', '15'],
          ['chia_can_duoi(5, [3, 3])', '0'],
          ['chia_can_duoi(6, [2, 2, 2])', '1', 'Vừa đủ mức tối thiểu cho từng bạn.'],
          ['chia_can_duoi(0, [0, 0, 0])', '1', 'Không có quà và không ai đòi hỏi.'],
        ],
        large: [
          ['chia_can_duoi(1000000, [i % 7 for i in range(100000)])', '887199846', 'n và k rất lớn: tính C(a, b) mod M trong O(min(b, a - b)).'],
        ],
        sol: 'M = 1000000007\n\ndef chia_can_duoi(n, lo):\n    k = len(lo)\n    con = n - sum(lo)\n    if con < 0:\n        return 0\n    tren = con + k - 1\n    r = min(k - 1, con)\n    tu = mau = 1\n    for i in range(r):\n        tu = tu * (tren - i) % M\n        mau = mau * (i + 1) % M\n    return tu * pow(mau, M - 2, M) % M',
        hints: [
          'Đặt y_i = x_i - lo[i] >= 0 thì tổng y_i bằng n - sum(lo).',
          'Tính tử và mẫu của C(con + k - 1, min(k - 1, con)) rồi nhân nghịch đảo mẫu modulo M.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-47',
      'Đường đi lưới có bước chéo',
      'Số Delannoy trên lưới',
      'Đi từ ô (0, 0) đến ô (m, n) (0 <= m, n <= 50000), mỗi bước có thể sang phải (+1, 0), lên trên (0, +1), hoặc đi chéo (+1, +1). Viết hàm duong_cheo_luoi(m, n) trả về số đường đi khác nhau, lấy dư cho 1000000007.',
      'Giả sử đi đúng d bước chéo (0 <= d <= min(m, n)). Khi đó còn m - d bước phải và n - d bước lên, tổng m + n - d bước. Cộng (m + n - d)! / ((m - d)! * (n - d)! * d!) mod M.',
      {
        fn: [
          ['duong_cheo_luoi(2, 2)', '13'],
          ['duong_cheo_luoi(0, 5)', '1'],
          ['duong_cheo_luoi(1, 1)', '3', 'Phải-Lên, Lên-Phải, hoặc một bước chéo.'],
          ['duong_cheo_luoi(3, 2)', '25', 'Lưới chữ nhật 3 x 2.'],
        ],
        large: [
          ['duong_cheo_luoi(50000, 50000)', '114333362', 'Lưới 50000 x 50000: không thể lập bảng 2 chiều.'],
        ],
        sol: 'M = 1000000007\n\ndef duong_cheo_luoi(m, n):\n    mx = m + n\n    gt = [1] * (mx + 1)\n    for i in range(1, mx + 1):\n        gt[i] = gt[i - 1] * i % M\n    nd = [1] * (mx + 1)\n    nd[mx] = pow(gt[mx], M - 2, M)\n    for i in range(mx, 0, -1):\n        nd[i - 1] = nd[i] * i % M\n    kq = 0\n    for d in range(min(m, n) + 1):\n        kq = (kq + gt[m + n - d] * nd[m - d] % M * nd[n - d] % M * nd[d]) % M\n    return kq',
        hints: [
          'Đếm theo số bước chéo d: còn lại m - d bước phải và n - d bước lên.',
          'Tiền xử lý giai thừa gt và nghịch đảo giai thừa nd từ ngược về 0 để mỗi số hạng tính trong O(1).',
        ],
        mustUse: ['for', 'return'],
      },
    ),
    prog(
      'b18-48',
      'Đếm toàn ánh bằng bao hàm loại trừ',
      'Bỏ bóng vào hộp không hộp nào trống',
      'Đọc hai số nguyên không âm n và k trên một dòng (0 <= n, k <= 2000). Có n quả bóng KHÁC NHAU và k cái hộp KHÁC NHAU. In ra số cách bỏ hết n quả bóng vào k hộp sao cho hộp nào cũng có ít nhất 1 quả bóng (số toàn ánh), lấy dư cho 1000000007.',
      'Dùng bao hàm – loại trừ theo số hộp bị bỏ trống j: tổng (-1)^j * C(k, j) * (k - j)^n mod M với j từ 0 đến k - 1.',
      {
        io: [
          ['3 2', '6'],
          ['0 0', '1'],
          ['3 0', '0', 'Có bóng nhưng không có hộp.'],
          ['2 3', '0', 'Ít bóng hơn số hộp.'],
          ['4 3', '36', 'Bốn quả bóng khác nhau chia vào ba hộp khác nhau.'],
        ],
        large: [
          ['2000 1500', '299056315', 'n = 2000, k = 1500: cần công thức O(k log n).'],
        ],
        sol: 'M = 1000000007\n\nn, k = map(int, input().split())\nif n < k:\n    print(0)\nelif k == 0:\n    print(1 if n == 0 else 0)\nelse:\n    gt = [1] * (k + 1)\n    for i in range(1, k + 1):\n        gt[i] = gt[i - 1] * i % M\n    nd = [1] * (k + 1)\n    nd[k] = pow(gt[k], M - 2, M)\n    for i in range(k, 0, -1):\n        nd[i - 1] = nd[i] * i % M\n    kq = 0\n    for j in range(k):\n        hang = gt[k] * nd[j] % M * nd[k - j] % M * pow(k - j, n, M) % M\n        kq = (kq - hang if j % 2 else kq + hang) % M\n    print(kq)',
        hints: [
          'Nếu n < k thì chắc chắn có hộp trống (in 0); riêng n = 0, k = 0 in 1.',
          'Chọn j hộp cố định bỏ trống có C(k, j) cách, các quả bóng xếp tự do vào k - j hộp còn lại có (k - j)^n cách.',
        ],
        mustUse: ['for', 'if'],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b18-49',
      'Định lý Lucas',
      'Biểu diễn 14 và 4 trong hệ cơ số 3 là (1, 1, 2) và (0, 1, 1). Theo định lý Lucas, đoạn code in gì?',
      'from math import comb\nprint(comb(14, 4) % 3, comb(1, 0) * comb(1, 1) * comb(2, 1) % 3)',
      ['2 2', '2 1', '1 2', '0 2'],
      'Theo định lý Lucas, với số nguyên tố p = 3, C(14, 4) ≡ C(1, 0) * C(1, 1) * C(2, 1) (mod 3). Cả hai vế đều bằng 2 (vì C(14, 4) = 1001 ≡ 2 mod 3).',
    ),
    prog(
      'b18-50',
      'Định lý Lucas',
      'Tổ hợp lớn modulo số nguyên tố nhỏ',
      'Viết hàm to_hop_lucas(n, k, p) trả về C(n, k) % p với p là số nguyên tố (2 <= p <= 5000) và 0 <= k <= n <= 10 ** 18.',
      'Theo định lý Lucas, đổi n và k sang hệ cơ số p rồi nhân các C(n_i, k_i) % p lại. Mỗi C(n_i, k_i) với n_i < p được tính bằng bảng giai thừa modulo p và nghịch đảo pow(x, p - 2, p).',
      {
        fn: [
          ['to_hop_lucas(10, 3, 5)', '0'],
          ['to_hop_lucas(14, 4, 3)', '2'],
          ['to_hop_lucas(7, 0, 2)', '1', 'C(n, 0) luôn bằng 1.'],
          ['to_hop_lucas(15, 7, 2)', '1', 'Mod 2: mọi bit của k đều nằm trong n.'],
          ['to_hop_lucas(1000, 300, 13)', '10', 'Số n lớn hơn nhiều lần p.'],
        ],
        large: [
          ['to_hop_lucas(999999999999999999, 695596442554736526, 1009)', '320', 'n cỡ 10 ** 18, p = 1009.'],
          ['to_hop_lucas(999999999999999999, 837601348227909801, 4999)', '4053', 'n cỡ 10 ** 18, p = 4999.'],
        ],
        sol: 'def to_hop_lucas(n, k, p):\n    if k < 0 or k > n:\n        return 0\n    gt = [1] * p\n    for i in range(1, p):\n        gt[i] = gt[i - 1] * i % p\n\n    def c_nho(a, b):\n        if b > a:\n            return 0\n        return gt[a] * pow(gt[b] * gt[a - b] % p, p - 2, p) % p\n\n    kq = 1\n    while n > 0 or k > 0:\n        kq = kq * c_nho(n % p, k % p) % p\n        if kq == 0:\n            return 0\n        n //= p\n        k //= p\n    return kq',
        hints: [
          'Nếu chữ số k % p lớn hơn n % p thì C(n % p, k % p) = 0, dừng và trả về 0 ngay.',
          'Với p = 2, pow(1, 0, 2) trong Python vẫn trả về 1 nên công thức hoạt động đúng cho mọi số nguyên tố p >= 2.',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b18-51',
      'Thứ tự từ điển của tổ hợp',
      'Tổ hợp thứ k',
      'Xét tất cả tổ hợp gồm m số nguyên phân biệt chọn từ {1, 2, ..., n} (mỗi tổ hợp sắp tăng dần), liệt kê theo thứ tự từ điển và đánh số từ 1. Viết hàm to_hop_thu_k(n, m, k) trả về tổ hợp thứ k dưới dạng danh sách (1 <= m <= n <= 60, 1 <= k <= C(n, m)).',
      'Xét từng số ứng viên x từ 1 đến n: nếu chọn x làm phần tử tiếp theo thì có C(n - x, m - 1) cách chọn m - 1 phần tử còn lại. Nếu k <= số đó thì lấy x và giảm m; ngược lại trừ bớt k và thử x + 1.',
      {
        fn: [
          ['to_hop_thu_k(4, 2, 4)', '[2, 3]'],
          ['to_hop_thu_k(5, 1, 5)', '[5]'],
          ['to_hop_thu_k(5, 5, 1)', '[1, 2, 3, 4, 5]', 'Chỉ có duy nhất một tổ hợp.'],
          ['to_hop_thu_k(6, 3, 1)', '[1, 2, 3]', 'Tổ hợp đầu tiên.'],
        ],
        large: [
          [
            'to_hop_thu_k(60, 30, 10 ** 16)',
            '[1, 2, 3, 5, 10, 11, 13, 15, 17, 18, 19, 20, 22, 23, 24, 25, 28, 33, 36, 40, 43, 45, 47, 50, 53, 54, 55, 57, 58, 60]',
            'n = 60, k = 10 ** 16: không thể sinh từng tổ hợp.',
          ],
        ],
        sol: 'from math import comb\n\ndef to_hop_thu_k(n, m, k):\n    kq = []\n    x = 1\n    while m > 0:\n        dem = comb(n - x, m - 1)\n        if k <= dem:\n            kq.append(x)\n            m -= 1\n        else:\n            k -= dem\n        x += 1\n    return kq',
        hints: [
          'Nếu giữ lại số x, còn n - x số lớn hơn x để chọn thêm m - 1 số: math.comb(n - x, m - 1).',
          'So sánh k với số lượng nhóm bắt đầu bằng x để quyết định lấy hay bỏ x.',
        ],
        mustUse: ['while', 'if', 'return'],
      },
    ),
    prog(
      'b18-52',
      'Số Rencontres (điểm bất động)',
      'Hoán vị có đúng k điểm bất động',
      'Điểm bất động của hoán vị p của {1, 2, ..., n} là vị trí i thỏa p[i] = i. Viết hàm diem_bat_dong(n, k) trả về số hoán vị có ĐÚNG k điểm bất động (0 <= k <= n <= 100000), lấy dư cho 1000000007.',
      'Chọn đúng k vị trí đứng yên có C(n, k) cách. Số n - k phần tử còn lại bắt buộc phải đổi chỗ hoàn toàn không ai đúng vị trí cũ: số mất thứ tự D(n - k).',
      {
        fn: [
          ['diem_bat_dong(4, 1)', '8'],
          ['diem_bat_dong(3, 3)', '1'],
          ['diem_bat_dong(4, 3)', '0', 'Ba phần tử đúng chỗ thì phần tử thứ 4 buộc phải đúng chỗ.'],
          ['diem_bat_dong(5, 0)', '44', 'Trường hợp mất thứ tự hoàn toàn D(5).'],
          ['diem_bat_dong(5, 5)', '1', 'Chỉ có hoán vị đồng nhất.'],
        ],
        large: [
          ['diem_bat_dong(100000, 42)', '799360577', 'n = 100000: tính giai thừa và D(n - k) trong O(n).'],
        ],
        sol: 'M = 1000000007\n\ndef diem_bat_dong(n, k):\n    if k < 0 or k > n:\n        return 0\n    r = n - k\n    gt = [1] * (n + 1)\n    for i in range(1, n + 1):\n        gt[i] = gt[i - 1] * i % M\n    c_nk = gt[n] * pow(gt[k] * gt[r] % M, M - 2, M) % M\n    if r == 0:\n        d = 1\n    elif r == 1:\n        d = 0\n    else:\n        a, b = 1, 0\n        for i in range(2, r + 1):\n            a, b = b, (i - 1) * (a + b) % M\n        d = b\n    return c_nk * d % M',
        hints: [
          'Công thức là C(n, k) * D(n - k), với D(0) = 1, D(1) = 0 và D(i) = (i - 1) * (D(i - 1) + D(i - 2)).',
          'Khi k = n - 1 thì D(1) = 0 nên đáp án bằng 0.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-53',
      'Xếp hạng hoán vị lặp',
      'Thứ hạng từ điển của xâu',
      'Xét mọi xâu phân biệt tạo được khi đổi chỗ các ký tự của xâu s (chỉ gồm chữ cái thường "a"–"z", độ dài 1 đến 18), sắp xếp theo thứ tự từ điển và đánh số từ 1. Viết hàm hang_xau(s) trả về thứ hạng của s (số nguyên chính xác).',
      'Đi từng vị trí i của s: cộng số hoán vị phân biệt của phần còn lại khi đặt một ký tự x nhỏ hơn s[i] (còn lượt dùng) vào vị trí i. Cuối cùng giảm số lượng s[i] rồi đi tiếp.',
      {
        fn: [
          ['hang_xau("aba")', '2'],
          ['hang_xau("aaa")', '1'],
          ['hang_xau("cba")', '6', 'Hoán vị cuối cùng của 3 chữ khác nhau.'],
          ['hang_xau("baca")', '8', 'Có ký tự lặp lại.'],
        ],
        large: [
          ['hang_xau("zzzyyyxxxaaabbbccc")', '137225086321', 'Xâu dài 18 ký tự: không thể liệt kê hết.'],
        ],
        sol: 'def hang_xau(s):\n    dem = {}\n    for c in s:\n        dem[c] = dem.get(c, 0) + 1\n    n = len(s)\n    gt = [1] * (n + 1)\n    for i in range(1, n + 1):\n        gt[i] = gt[i - 1] * i\n\n    def cach(con):\n        kq = gt[con]\n        for v in dem.values():\n            kq //= gt[v]\n        return kq\n\n    hang = 1\n    ky_tu = sorted(dem)\n    for i, c in enumerate(s):\n        for x in ky_tu:\n            if x == c:\n                break\n            if dem[x] > 0:\n                dem[x] -= 1\n                hang += cach(n - 1 - i)\n                dem[x] += 1\n        dem[c] -= 1\n    return hang',
        hints: [
          'Khởi tạo hang = 1 vì thứ hạng đánh số từ 1.',
          'Với mỗi ký tự x < s[i] còn dem[x] > 0, tạm giảm dem[x], cộng số hoán vị lặp của n - 1 - i ký tự còn lại, rồi trả lại dem[x].',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-54',
      'Nguyên lý phản xạ trên lưới',
      'Đường đi không vượt đường chéo chính',
      'Đi từ ô (0, 0) đến ô (n, m) (0 <= m <= n <= 100000), mỗi bước sang phải (+1, 0) hoặc lên trên (0, +1), sao cho tại mọi điểm (x, y) đi qua luôn có x >= y (không vượt lên trên đường chéo y = x). Viết hàm duong_duoi_cheo(n, m) trả về số đường đi hợp lệ, lấy dư cho 1000000007.',
      'Mọi đường đi xấu đều chạm đường y = x + 1. Phản xạ đoạn trước điểm chạm đầu tiên qua đường này biến chúng thành các đường từ (-1, 1) đến (n, m), nên số đường xấu là C(n + m, m - 1). Đáp án là C(n + m, m) - C(n + m, m - 1).',
      {
        fn: [
          ['duong_duoi_cheo(3, 3)', '5'],
          ['duong_duoi_cheo(3, 1)', '3'],
          ['duong_duoi_cheo(2, 0)', '1', 'Chỉ đi thẳng sang phải.'],
          ['duong_duoi_cheo(5, 5)', '42', 'Khi n = m, đáp án chính là số Catalan C_n.'],
        ],
        large: [
          ['duong_duoi_cheo(100000, 75000)', '807867187', 'n = 100000, m = 75000: không thể dùng bảng DP 2 chiều.'],
        ],
        sol: 'M = 1000000007\n\ndef duong_duoi_cheo(n, m):\n    if m == 0:\n        return 1\n    mx = n + m\n    gt = [1] * (mx + 1)\n    for i in range(1, mx + 1):\n        gt[i] = gt[i - 1] * i % M\n    nd = [1] * (mx + 1)\n    nd[mx] = pow(gt[mx], M - 2, M)\n    for i in range(mx, 0, -1):\n        nd[i - 1] = nd[i] * i % M\n    tot = gt[mx] * nd[m] % M * nd[n] % M\n    xau = gt[mx] * nd[m - 1] % M * nd[n + 1] % M\n    return (tot - xau) % M',
        hints: [
          'Nếu m = 0 thì chỉ có đúng 1 đường toàn đi sang phải.',
          'Tổng số đường trừ số đường chạm y = x + 1: (C(n + m, m) - C(n + m, m - 1)) % M.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-55',
      'Tô màu kết hợp bao hàm loại trừ',
      'Tô n ô dùng đủ k màu',
      'Đọc hai số nguyên dương n và k trên một dòng (1 <= n <= 10 ** 9, 1 <= k <= 2000). Có n ô xếp thành một hàng ngang và k màu phân biệt. In ra số cách tô mỗi ô đúng một màu sao cho hai ô kề nhau luôn KHÁC MÀU và CẢ k MÀU đều được dùng ít nhất một lần, lấy dư cho 1000000007.',
      'Nếu chỉ dùng m màu cho trước (hai ô kề khác màu) thì ô đầu có m cách, n - 1 ô sau mỗi ô có m - 1 cách: m * (m - 1)^(n - 1). Áp dụng bao hàm – loại trừ trên số màu bị bỏ trống j từ 0 đến k - 1.',
      {
        io: [
          ['3 2', '2'],
          ['3 3', '6'],
          ['4 3', '18', 'Hai màu giống nhau phải đứng cách nhau.'],
          ['1 1', '1', 'Một ô và một màu.'],
          ['2 1', '0', 'Hai ô kề nhau không thể cùng một màu.'],
          ['1 2', '0', 'Không đủ ô để dùng hết 2 màu.'],
        ],
        large: [
          ['1000000000 2000', '41706513', 'n tới 10 ** 9, k tới 2000.'],
        ],
        sol: 'M = 1000000007\n\nn, k = map(int, input().split())\nif n < k:\n    print(0)\nelse:\n    gt = [1] * (k + 1)\n    for i in range(1, k + 1):\n        gt[i] = gt[i - 1] * i % M\n    nd = [1] * (k + 1)\n    nd[k] = pow(gt[k], M - 2, M)\n    for i in range(k, 0, -1):\n        nd[i - 1] = nd[i] * i % M\n    kq = 0\n    for j in range(k):\n        m = k - j\n        hang = gt[k] * nd[j] % M * nd[m] % M * m % M * pow(m - 1, n - 1, M) % M\n        kq = (kq - hang if j % 2 else kq + hang) % M\n    print(kq)',
        hints: [
          'Cẩn thận trường hợp n = 1: pow(0, 0, M) bằng 1 nên công thức vẫn đúng cho cả n = 1, k = 1.',
          'Tổng (-1)^j * C(k, j) * (k - j) * (k - j - 1)^(n - 1) mod M.',
        ],
        mustUse: ['for', 'if'],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b18-56',
      'Mã Prüfer và định lý Cayley',
      'Với cây có nhãn gồm 4 đỉnh {1, 2, 3, 4}, dãy Prüfer là một dãy độ dài 2 lấy phần tử từ {1, 2, 3, 4}. Theo định lý Cayley và tính chất mã Prüfer, khẳng định nào đúng?',
      [
        'Có 16 cây; mỗi đỉnh v xuất hiện (bậc của v - 1) lần trong dãy Prüfer',
        'Có 16 cây; mỗi đỉnh v xuất hiện đúng bằng bậc của v trong dãy Prüfer',
        'Có 12 cây; mỗi đỉnh v xuất hiện (bậc của v - 1) lần trong dãy Prüfer',
        'Có 24 cây; mỗi đỉnh v xuất hiện (bậc của v + 1) lần trong dãy Prüfer',
      ],
      'Có 4^(4 - 2) = 16 cây có nhãn trên 4 đỉnh. Trong quá trình dựng mã Prüfer, mỗi đỉnh v bị ghi vào dãy mỗi khi một cạnh kề nó bị xóa cho đến khi chỉ còn 1 cạnh cuối, nên nó xuất hiện đúng deg(v) - 1 lần.',
    ),
    prog(
      'b18-57',
      'Đếm cây bằng mã Prüfer',
      'Cây có nhãn theo dãy bậc',
      'Cho danh sách bac gồm n số nguyên không âm (1 <= n <= 5000), trong đó bac[i] là bậc yêu cầu của đỉnh i + 1. Viết hàm cay_theo_bac(bac) trả về số lượng cây có nhãn trên n đỉnh {1, ..., n} có đúng dãy bậc đó, lấy dư cho 1000000007.',
      'Với n = 1, chỉ hợp lệ khi bac = [0] (1 cây). Với n >= 2, cây tồn tại khi và chỉ khi mọi bậc >= 1 và tổng bậc bằng 2 * (n - 1); khi đó số cây bằng số dãy Prüfer có đỉnh i xuất hiện bac[i] - 1 lần: (n - 2)! / tích((bac[i] - 1)!).',
      {
        fn: [
          ['cay_theo_bac([1, 2, 1])', '1'],
          ['cay_theo_bac([2, 2, 1, 1])', '2'],
          ['cay_theo_bac([3, 1, 1, 1])', '1', 'Cây hình sao có tâm ở đỉnh 1.'],
          ['cay_theo_bac([2, 2, 2, 2])', '0', 'Tổng bậc sai nên không thể tạo thành cây.'],
        ],
        large: [
          [
            'cay_theo_bac([3] * 1000 + [2] * 1998 + [1] * 1002)',
            '990573200',
            'Cây lớn 4000 đỉnh: tính bằng giai thừa và nghịch đảo modulo M.',
          ],
        ],
        sol: 'M = 1000000007\n\ndef cay_theo_bac(bac):\n    n = len(bac)\n    if n == 1:\n        return 1 if bac[0] == 0 else 0\n    if sum(bac) != 2 * (n - 1) or any(d < 1 for d in bac):\n        return 0\n    gt = [1] * (n - 1)\n    for i in range(1, n - 1):\n        gt[i] = gt[i - 1] * i % M\n    mau = 1\n    for d in bac:\n        mau = mau * gt[d - 1] % M\n    return gt[n - 2] * pow(mau, M - 2, M) % M',
        hints: [
          'Nhớ kiểm tra cả hai điều kiện tồn tại cây: sum(bac) == 2 * (n - 1) và không có đỉnh bậc 0 khi n >= 2.',
          'Đỉnh có bậc d xuất hiện đúng d - 1 lần trong dãy Prüfer độ dài n - 2.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-58',
      'Bổ đề Burnside',
      'Đếm vòng cổ chỉ xét phép xoay',
      'Một vòng cổ gồm n hạt cườm xếp tròn, mỗi hạt tô bằng 1 trong c màu (1 <= n <= 10 ** 9, 1 <= c <= 10 ** 9). Hai cách tô được coi là giống nhau nếu có thể xoay vòng để trùng nhau (KHÔNG lật mặt). Viết hàm vong_co_xoay(n, c) trả về số vòng cổ khác nhau, lấy dư cho 1000000007.',
      'Theo bổ đề Burnside, số vòng cổ bằng (1 / n) * tổng(c^gcd(n, k)) với k từ 0 đến n - 1. Nhóm theo ước d = gcd(n, k) ta được (1 / n) * tổng_{d | n} phi(n / d) * c^d mod M.',
      {
        fn: [
          ['vong_co_xoay(4, 2)', '6'],
          ['vong_co_xoay(1, 5)', '5'],
          ['vong_co_xoay(3, 3)', '11', 'Ba hạt với ba màu.'],
          ['vong_co_xoay(6, 2)', '14', 'Sáu hạt hai màu.'],
        ],
        large: [
          ['vong_co_xoay(1000000000, 1000000000)', '898487047', 'n và c đều tới 10 ** 9: phải gom theo ước của n.'],
          ['vong_co_xoay(999999937, 123456789)', '771119921', 'n là số nguyên tố rất lớn.'],
        ],
        sol: 'M = 1000000007\n\ndef vong_co_xoay(n, c):\n    c %= M\n    tam = n\n    pt = []\n    p = 2\n    while p * p <= tam:\n        if tam % p == 0:\n            e = 0\n            while tam % p == 0:\n                tam //= p\n                e += 1\n            pt.append((p, e))\n        p += 1\n    if tam > 1:\n        pt.append((tam, 1))\n    tong = 0\n\n    def duyet(i, d, phi_q):\n        nonlocal tong\n        if i == len(pt):\n            tong = (tong + phi_q * pow(c, d, M)) % M\n            return\n        p, e = pt[i]\n        pd = 1\n        pq = [1]\n        for j in range(1, e + 1):\n            pq.append(pq[-1] * p if j > 1 else p - 1)\n        for a in range(e + 1):\n            duyet(i + 1, d * pd, phi_q * pq[e - a])\n            pd *= p\n\n    duyet(0, 1, 1)\n    return tong * pow(n % M, M - 2, M) % M',
        hints: [
          'Phân tích n ra thừa số nguyên tố một lần để sinh mọi ước d của n kèm giá trị hàm phi Euler phi(n / d).',
          'Vì n <= 10 ** 9 < M = 1000000007 nên n luôn có nghịch đảo modulo M.',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b18-59',
      'Số Mahonian (đếm nghịch thế)',
      'Hoán vị có đúng k cặp nghịch thế',
      'Trong hoán vị p của {1, 2, ..., n}, cặp chỉ số (i, j) gọi là nghịch thế nếu i < j và p[i] > p[j]. Viết hàm nghich_the(n, k) trả về số hoán vị có ĐÚNG k cặp nghịch thế (1 <= n <= 300, 0 <= k <= 300), lấy dư cho 1000000007.',
      'Chèn số i vào hoán vị của 1..i - 1 tạo ra từ 0 đến i - 1 nghịch thế mới tùy vị trí đặt. Do đó dp[i][j] = tổng dp[i - 1][j - t] với 0 <= t <= min(j, i - 1), tính nhanh bằng mảng cộng dồn.',
      {
        fn: [
          ['nghich_the(3, 2)', '2'],
          ['nghich_the(1, 0)', '1'],
          ['nghich_the(4, 6)', '1', 'Chỉ có hoán vị đảo ngược [4, 3, 2, 1].'],
          ['nghich_the(4, 7)', '0', 'Số nghịch thế tối đa của 4 phần tử là 6.'],
          ['nghich_the(5, 4)', '20', 'Hoán vị 5 phần tử có đúng 4 nghịch thế.'],
        ],
        large: [
          ['nghich_the(300, 300)', '544921055', 'n = 300, k = 300: dùng cộng dồn để đạt O(n * k).'],
        ],
        sol: 'M = 1000000007\n\ndef nghich_the(n, k):\n    if k > n * (n - 1) // 2:\n        return 0\n    dp = [0] * (k + 1)\n    dp[0] = 1\n    for i in range(2, n + 1):\n        s = [0]\n        for x in dp:\n            s.append(s[-1] + x)\n        dp = [(s[j + 1] - s[max(0, j - i + 1)]) % M for j in range(k + 1)]\n    return dp[k]',
        hints: [
          'Số nghịch thế tối đa là n * (n - 1) // 2; nếu k vượt quá thì trả về 0 ngay.',
          'Tổng đoạn liên tiếp dp[j - i + 1 .. j] được tính trong O(1) nhờ mảng cộng dồn s.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b18-60',
      'Xâu ngoặc có độ sâu cực đại',
      'Dãy ngoặc có độ lồng sâu đúng bằng d',
      'Đọc hai số nguyên dương n và d trên một dòng (1 <= d <= n <= 120). Độ sâu của một dãy ngoặc đúng là số cặp ngoặc mở chưa đóng nhiều nhất tại cùng một thời điểm. In ra số dãy ngoặc đúng gồm n cặp ngoặc có độ sâu cực đại ĐÚNG BẰNG d, lấy dư cho 1000000007.',
      'Gọi g[m][h] là số dãy ngoặc đúng gồm m cặp có độ sâu tối đa <= h. Mọi dãy khác rỗng tách duy nhất thành "(" + A + ")" + B, nên g[m][h] = tổng g[i][h - 1] * g[m - 1 - i][h]. Đáp án là (g[n][d] - g[n][d - 1]) % M.',
      {
        io: [
          ['3 2', '3'],
          ['1 1', '1'],
          ['3 1', '1', 'Chỉ có "()()()".'],
          ['3 3', '1', 'Chỉ có "((()))".'],
          ['4 2', '7', 'Bốn cặp ngoặc có độ sâu đúng bằng 2.'],
        ],
        large: [
          ['100 15', '940385900', 'n = 100, d = 15: quy hoạch động phân tách Catalan.'],
        ],
        sol: 'M = 1000000007\n\nn, d = map(int, input().split())\n\ndef dem_toi_da(h):\n    g = [[0] * (h + 1) for _ in range(n + 1)]\n    for x in range(h + 1):\n        g[0][x] = 1\n    for m in range(1, n + 1):\n        for x in range(1, h + 1):\n            tong = 0\n            for i in range(m):\n                tong = (tong + g[i][x - 1] * g[m - 1 - i][x]) % M\n            g[m][x] = tong\n    return g[n][h]\n\nprint((dem_toi_da(d) - dem_toi_da(d - 1)) % M)',
        hints: [
          'Đếm số dãy có độ sâu <= d trừ đi số dãy có độ sâu <= d - 1.',
          'Trong phép tách "(" + A + ")" + B, phần A nằm trong 1 lớp ngoặc nên chỉ được sâu tối đa h - 1, còn B có thể sâu tới h.',
        ],
        mustUse: ['for', 'return'],
      },
    ),
  ]),
];
