import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank14: Exercise[] = [
  ...level<Exercise>(1, [
    out('b14-01', 'Dựng mảng cộng dồn', 's[i] là tổng của i số đầu tiên. Kết quả là gì?', 'a = [2, 5, 1]\ns = [0]\nfor x in a:\n    s.append(s[-1] + x)\nprint(s)', ['[0, 2, 7, 8]', '[2, 7, 8]', '[0, 2, 5, 1]', '[0, 2, 7, 9]'], 'Bắt đầu từ 0, mỗi bước cộng thêm một số: 2, 7, 8.'),
    quiz('b14-02', 'Số nguyên tố', 'Dãy nào gồm toàn số nguyên tố?', ['2, 3, 5, 7', '1, 2, 3, 5', '3, 5, 7, 9', '2, 5, 11, 15'], '1 không phải số nguyên tố, 9 = 3 * 3 và 15 = 3 * 5 cũng không phải.'),
    fill('b14-03', 'Công thức tổng đoạn', 'Với s là mảng cộng dồn, điền để in tổng của a[1], a[2], a[3] (kết quả 9):', 'a = [4, 2, 1, 6, 3]\ns = [0, 4, 6, 7, 13, 16]\nprint(s[4] - s[{{0}}])', ['1', '0', '2', '3'], 'Tổng từ a[i] đến a[j] bằng s[j + 1] - s[i]. Ở đây là s[4] - s[1] = 13 - 4.'),
    tokens('b14-04', 'Kiểm tra chia hết', 'Ghép điều kiện kiểm tra i là ước của n:', ['if', 'n', '%', 'i', '==', '0', ':'], ['//', '='], 'n chia hết cho i khi số dư bằng 0.'),
    prog('b14-05', 'Cộng dồn', 'Quãng đường sau mỗi ngày', 'Đọc một dòng gồm quãng đường đi được mỗi ngày. In tổng quãng đường đã đi sau từng ngày, cách nhau dấu cách.', 'Mỗi phần tử kết quả bằng phần tử ngay trước nó cộng thêm quãng đường của ngày hôm đó.', {
      io: [['5 3 7', '5 8 15'], ['10', '10'], ['0 2 0 4', '0 2 2 6', 'Có ngày nghỉ.']],
      sol: 'tong = 0\nkq = []\nfor x in input().split():\n    tong += int(x)\n    kq.append(tong)\nprint(*kq)',
      hints: ['Giữ một biến tong, cộng dồn từng ngày.', 'Thêm giá trị của tong vào danh sách kết quả sau mỗi ngày.'],
    }),
    prog('b14-06', 'Đếm ước', 'Liệt kê các ước', 'Viết hàm cac_uoc(n) trả về danh sách các ước của số nguyên dương n theo thứ tự tăng dần (n <= 10000).', 'Thử các số từ 1 đến n, số nào chia hết n thì đưa vào danh sách.', {
      fn: [['cac_uoc(12)', '[1, 2, 3, 4, 6, 12]'], ['cac_uoc(7)', '[1, 7]'], ['cac_uoc(1)', '[1]', 'Số 1 chỉ có một ước.'], ['cac_uoc(36)', '[1, 2, 3, 4, 6, 9, 12, 18, 36]', 'Số chính phương.']],
      sol: 'def cac_uoc(n):\n    kq = []\n    for i in range(1, n + 1):\n        if n % i == 0:\n            kq.append(i)\n    return kq',
      hints: ['Duyệt i từ 1 đến n, kể cả n.', 'Điều kiện là n % i == 0.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b14-07', 'Hai con trỏ từ hai đầu', 'Theo dõi i và j cho đến khi gặp nhau. Kết quả là gì?', 'a = [1, 3, 5, 8, 9]\ni, j = 0, 4\nwhile a[i] + a[j] != 11:\n    if a[i] + a[j] < 11:\n        i += 1\n    else:\n        j -= 1\nprint(a[i], a[j])', ['3 8', '5 8', '3 9', '1 9'], '1 + 9 = 10 nhỏ hơn 11 nên tăng i. 3 + 9 = 12 lớn hơn nên giảm j. 3 + 8 = 11.'),
    out('b14-08', 'Phân tích thừa số', 'Chia n cho từng thừa số khi còn chia hết. Kết quả là gì?', 'n, p = 90, 2\nkq = []\nwhile n > 1:\n    while n % p == 0:\n        kq.append(p)\n        n //= p\n    p += 1\nprint(kq)', ['[2, 3, 3, 5]', '[2, 3, 5]', '[2, 9, 5]', '[2, 3, 3, 5, 1]'], '90 = 2 * 45, 45 = 3 * 3 * 5.'),
    bug('b14-09', 'Kết luận quá sớm', 'Số 9 bị báo là số nguyên tố. Sửa dòng 5:', 'def nguyen_to(n):\n    for i in range(2, n):\n        if n % i == 0:\n            return False\n        return True\n\nprint(nguyen_to(9), nguyen_to(7))', 5, ['Không có thông báo lỗi, nhưng in ra True True thay vì False True', 'return True nằm trong vòng lặp nên mới thử i = 2 đã kết luận.'], ['    return True', '        return False', '        pass', 'return True'], 'False True', 'Chỉ kết luận là số nguyên tố sau khi đã thử hết các ước.'),
    fill('b14-10', 'Gạch bỏ bội số trong sàng', 'Điền số bắt đầu để gạch các bội của 3 (trừ chính số 3), không gạch thừa số nào:', 'sang = [True] * 16\nfor k in range({{0}}, 16, 3):\n    sang[k] = False\nprint([i for i in range(3, 16) if not sang[i]])', ['9', '3', '12', '10'], 'Bội 6 = 2 * 3 đã bị gạch khi xét số 2, nên chỉ cần bắt đầu từ 3 * 3 = 9.'),
    quiz('b14-11', 'Lợi ích của tính trước', 'Dãy có 100000 số, cần trả lời 100000 câu hỏi về tổng một đoạn. Vì sao nên dùng mảng cộng dồn?', ['Mỗi câu hỏi chỉ cần một phép trừ', 'Mảng cộng dồn tốn ít bộ nhớ hơn', 'Không cần đọc dãy ban đầu', 'sum() không dùng được cho đoạn'], 'Tính trước một lần mất n bước, sau đó mỗi câu hỏi trả lời ngay bằng s[j + 1] - s[i].'),
    prog('b14-12', 'Cửa sổ trượt', 'Ba ngày nắng nhất', 'Viết hàm tong_lon_nhat(a, k) trả về tổng lớn nhất của k số liên tiếp trong danh sách a (1 <= k <= len(a)). Danh sách có thể dài 100000 số.', 'Khi cửa sổ dịch sang phải một bước, cộng số mới vào và trừ số vừa ra khỏi cửa sổ.', {
      fn: [['tong_lon_nhat([1, 4, 2, 10, 2, 3], 3)', '16'], ['tong_lon_nhat([5, 6], 1)', '6'], ['tong_lon_nhat([-3, -1, -2], 2)', '-3', 'Các số đều âm.'], ['tong_lon_nhat([1, 2, 3], 3)', '6', 'Cửa sổ bằng cả danh sách.']],
      large: [['tong_lon_nhat([i % 100 for i in range(100000)], 50000)', '2475000', 'Cửa sổ rất dài.']],
      sol: 'def tong_lon_nhat(a, k):\n    t = sum(a[:k])\n    tot = t\n    for i in range(k, len(a)):\n        t += a[i] - a[i - k]\n        tot = max(tot, t)\n    return tot',
      hints: ['Tính tổng k số đầu tiên trước.', 'Khi thêm a[i] thì bỏ a[i - k].'],
    }),
    prog('b14-13', 'Ước chung và bội chung', 'Bội chung nhỏ nhất của cả dãy', 'Viết hàm bcnn(a) trả về bội chung nhỏ nhất của các số nguyên dương trong danh sách a khác rỗng. Chỉ dùng phép chia lấy dư, không dùng thư viện math.', 'Bội chung nhỏ nhất của x và y bằng x * y chia cho ước chung lớn nhất. Làm lần lượt từ trái sang phải.', {
      fn: [['bcnn([4, 6])', '12'], ['bcnn([2, 3, 5])', '30'], ['bcnn([7])', '7', 'Chỉ có một số.'], ['bcnn(list(range(1, 21)))', '232792560', 'Các số từ 1 đến 20.']],
      sol: 'def ucln(a, b):\n    while b > 0:\n        a, b = b, a % b\n    return a\n\ndef bcnn(a):\n    kq = 1\n    for x in a:\n        kq = kq * x // ucln(kq, x)\n    return kq',
      hints: ['Viết hàm ucln(a, b) bằng thuật toán Ơ-clit trước.', 'Khởi tạo kq = 1 rồi cập nhật với từng số.'],
    }),
    prog('b14-14', 'Hai con trỏ từ hai đầu', 'Đảo riêng các nguyên âm', 'Viết hàm dao_nguyen_am(s) đảo thứ tự các nguyên âm a, e, i, o, u trong xâu s viết thường không dấu, giữ nguyên vị trí của các ký tự khác.', 'Hai con trỏ đi vào giữa, dừng ở nguyên âm rồi đổi chỗ.', {
      fn: [['dao_nguyen_am("hello")', "'holle'"], ['dao_nguyen_am("xyz")', "'xyz'"], ['dao_nguyen_am("")', '\'\'', 'Xâu rỗng.'], ['dao_nguyen_am("lap trinh")', '\'lip tranh\'', 'Có dấu cách.'], ['dao_nguyen_am("aeiou")', '\'uoiea\'', 'Toàn nguyên âm.']],
      sol: 'def dao_nguyen_am(s):\n    a = list(s)\n    i, j = 0, len(a) - 1\n    while i < j:\n        if a[i] not in "aeiou":\n            i += 1\n        elif a[j] not in "aeiou":\n            j -= 1\n        else:\n            a[i], a[j] = a[j], a[i]\n            i += 1\n            j -= 1\n    return "".join(a)',
      hints: ['Đổi xâu sang danh sách để đổi chỗ được.', 'Con trỏ nào không đứng ở nguyên âm thì cho nó đi tiếp.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b14-15', 'Chạy sàng nguyên tố', 'Sàng chỉ chạy với p = 2 và p = 3. Kết quả là gì?', 's = [True] * 12\nfor p in (2, 3):\n    for k in range(p * p, 12, p):\n        s[k] = False\nprint([i for i in range(2, 12) if s[i]])', ['[2, 3, 5, 7, 11]', '[5, 7, 11]', '[2, 3, 5, 7, 9, 11]', '[2, 3, 4, 5, 7, 11]'], 'Mọi hợp số nhỏ hơn 12 đều có ước là 2 hoặc 3, nên hai số này là đủ.'),
    bug('b14-16', 'Thứ tự cập nhật cửa sổ', 'Cần tổng của từng đoạn 3 số liên tiếp. Từ đoạn thứ hai trở đi kết quả bị sai. Sửa dòng 5:', 'a = [1, 2, 3, 5, 4, 6]\nt = sum(a[:3])\nkq = [t]\nfor i in range(3, 6):\n    t += a[i] - a[i - 2]\n    kq.append(t)\nprint(kq)', 5, ['Không có thông báo lỗi, nhưng in ra [6, 9, 10, 11] thay vì [6, 10, 12, 15]', 'Số vừa ra khỏi cửa sổ dài 3 đứng cách a[i] ba vị trí.'], ['    t += a[i] - a[i - 3]', '    t += a[i] - a[3]', '    t += a[i]', '    t = a[i] + a[i - 1]'], '[6, 10, 12, 15]', 'Cửa sổ dài k kết thúc ở i thì số bị bỏ ra là a[i - k].'),
    order('b14-17', 'Cửa sổ co giãn', 'Đề cho sẵn a = [3, 1, 2, 4] và s = 6. Sắp xếp để tìm độ dài lớn nhất của đoạn có tổng không quá 6. Cộng số mới trước, co đầu trái lại sau:', 'i = t = tot = 0\nfor j in range(len(a)):\n    t += a[j]\n    while t > s: t, i = t - a[i], i + 1\n    tot = max(tot, j - i + 1)\nprint(tot)', '3', 'Thêm a[j], co lại đến khi tổng hợp lệ, rồi mới cập nhật kết quả.', { verify: { before: 'a = [3, 1, 2, 4]\ns = 6' } }),
    quiz('b14-18', 'Thử ước đến đâu', 'Muốn biết n = 1000003 có phải số nguyên tố không, chỉ cần thử các ước đến khoảng bao nhiêu?', ['1000', '1000003', '500000', '100'], 'Nếu n = a * b thì số nhỏ hơn trong hai số không vượt quá căn bậc hai của n, khoảng 1000.'),
    prog('b14-19', 'Mảng hiệu', 'Cộng thêm trên nhiều đoạn', 'Ban đầu có n ô, mỗi ô bằng 0. Viết hàm cap_nhat(n, lenh), trong đó mỗi lệnh (l, r, v) cộng v vào các ô từ l đến r (chỉ số từ 1). Trả về danh sách n ô sau mọi lệnh. Có thể có 50000 ô và 50000 lệnh.', 'Ghi +v ở đầu đoạn và -v ở ngay sau cuối đoạn, sau đó cộng dồn một lần ở cuối.', {
      fn: [['cap_nhat(5, [(1, 3, 2), (2, 5, 1)])', '[2, 3, 3, 1, 1]'], ['cap_nhat(3, [])', '[0, 0, 0]'], ['cap_nhat(1, [(1, 1, -4)])', '[-4]', 'Chỉ có một ô, cộng số âm.'], ['cap_nhat(4, [(1, 4, 5), (1, 4, -5)])', '[0, 0, 0, 0]', 'Hai lệnh triệt tiêu nhau.']],
      large: [['sum(cap_nhat(50000, [(1, 50000, 1)] * 50000))', '2500000000', 'Mỗi lệnh đều phủ hết các ô.']],
      sol: 'def cap_nhat(n, lenh):\n    d = [0] * (n + 2)\n    for l, r, v in lenh:\n        d[l] += v\n        d[r + 1] -= v\n    kq = []\n    t = 0\n    for i in range(1, n + 1):\n        t += d[i]\n        kq.append(t)\n    return kq',
      hints: ['Cộng trực tiếp từng ô trong mỗi lệnh sẽ quá chậm.', 'Với mỗi lệnh chỉ sửa hai chỗ: d[l] += v và d[r + 1] -= v. Cộng dồn d sẽ ra giá trị từng ô.'],
    }),
    prog('b14-20', 'Sàng số nguyên tố', 'Cặp số nguyên tố sinh đôi', 'Hai số nguyên tố hơn kém nhau 2 là một cặp sinh đôi, ví dụ 11 và 13. Viết hàm sinh_doi(n) trả về số cặp sinh đôi mà cả hai số không vượt quá n (n <= 1000000).', 'Sàng một lần để có bảng đánh dấu, rồi đếm các p mà cả p và p + 2 đều là số nguyên tố.', {
      fn: [['sinh_doi(13)', '3'], ['sinh_doi(4)', '0'], ['sinh_doi(5)', '1', 'Cặp đầu tiên là 3 và 5.'], ['sinh_doi(1)', '0', 'n rất nhỏ.']],
      large: [['sinh_doi(1000000)', '8169', 'n lớn nhất.']],
      sol: 'def sinh_doi(n):\n    if n < 5:\n        return 0\n    s = [True] * (n + 1)\n    s[0] = s[1] = False\n    p = 2\n    while p * p <= n:\n        if s[p]:\n            s[p * p::p] = [False] * len(range(p * p, n + 1, p))\n        p += 1\n    dem = 0\n    for i in range(3, n - 1, 2):\n        if s[i] and s[i + 2]:\n            dem += 1\n    return dem',
      hints: ['Viết sàng nguyên tố đến n trước.', 'Nhớ kiểm tra i + 2 không vượt quá n.'],
    }),
    prog('b14-21', 'Tổng dồn và giá trị lớn nhất', 'Đoạn có tổng lớn nhất', 'Viết hàm doan_lon_nhat(a) trả về bộ (tổng, đầu, cuối) của đoạn liên tiếp khác rỗng có tổng lớn nhất, chỉ số từ 1. Nếu có nhiều đoạn thì chọn đoạn có đầu nhỏ nhất, rồi cuối nhỏ nhất. Danh sách tối đa 300 số.', 'Với 300 số, thử mọi cặp đầu và cuối bằng mảng cộng dồn chỉ mất khoảng 45000 bước.', {
      fn: [['doan_lon_nhat([1, -2, 3, 4, -1])', '(7, 3, 4)'], ['doan_lon_nhat([-5, -2, -9])', '(-2, 2, 2)'], ['doan_lon_nhat([4])', '(4, 1, 1)', 'Chỉ có một số.'], ['doan_lon_nhat([0, 3, 0])', '(3, 1, 2)', 'Nhiều đoạn có tổng bằng nhau.']],
      sol: 'def doan_lon_nhat(a):\n    tot = (a[0], 1, 1)\n    for i in range(len(a)):\n        t = 0\n        for j in range(i, len(a)):\n            t += a[j]\n            if t > tot[0]:\n                tot = (t, i + 1, j + 1)\n    return tot',
      hints: ['Duyệt i là đầu đoạn, j là cuối đoạn, cộng dồn t khi j tăng.', 'Dùng dấu > để giữ đoạn tìm được trước, là đoạn có đầu nhỏ nhất.'],
    }),
    prog('b14-22', 'Số học và lũy thừa', 'Số chính phương gần nhất', 'Viết hàm nhan_them(n) trả về số nguyên dương nhỏ nhất k sao cho n * k là số chính phương (1 <= n <= 10 mũ 9).', 'Trong số chính phương, mọi thừa số nguyên tố đều có số mũ chẵn. Thừa số nào có số mũ lẻ thì phải nhân thêm đúng một lần.', {
      fn: [['nhan_them(12)', '3'], ['nhan_them(16)', '1'], ['nhan_them(1)', '1', 'Số 1 đã là số chính phương.'], ['nhan_them(999999937)', '999999937', 'Số nguyên tố rất lớn.'], ['nhan_them(360)', '10', '360 = 2 mũ 3 * 3 mũ 2 * 5.']],
      sol: 'def nhan_them(n):\n    k = 1\n    p = 2\n    while p * p <= n:\n        mu = 0\n        while n % p == 0:\n            n //= p\n            mu += 1\n        if mu % 2 == 1:\n            k *= p\n        p += 1\n    return k * n',
      hints: ['Phân tích n ra thừa số nguyên tố và đếm số mũ của từng thừa số.', 'Sau vòng lặp, phần còn lại của n là 1 hoặc một số nguyên tố có số mũ 1.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b14-23', 'Lũy thừa rồi lấy dư', 'Các số dư lặp lại theo chu kì. Kết quả là gì?', 'r = 1\ndu = []\nfor i in range(6):\n    r = r * 3 % 7\n    du.append(r)\nprint(du, pow(3, 100, 7))', ['[3, 2, 6, 4, 5, 1] 4', '[3, 2, 6, 4, 5, 1] 1', '[3, 9, 6, 4, 5, 1] 4', '[3, 2, 6, 4, 5, 1] 5'], 'Chu kì dài 6. 100 = 6 * 16 + 4 nên 3 mũ 100 có cùng số dư với 3 mũ 4, là 4.'),
    prog('b14-24', 'Cửa sổ co giãn', 'Đoạn ngắn nhất đủ tổng', 'Viết hàm ngan_nhat(a, s) trả về độ dài ngắn nhất của đoạn liên tiếp có tổng từ s trở lên (các số nguyên dương, s > 0), hoặc 0 nếu không có. Danh sách có thể dài 100000 số.', 'Mở rộng đầu phải. Khi tổng đã đủ thì ghi nhận độ dài rồi thu đầu trái lại. Mỗi đầu chỉ đi một lượt.', {
      fn: [['ngan_nhat([2, 3, 1, 2, 4, 3], 7)', '2'], ['ngan_nhat([1, 1], 5)', '0'], ['ngan_nhat([9], 9)', '1', 'Một số là đủ.'], ['ngan_nhat([1, 2, 3, 4], 10)', '4', 'Phải lấy cả danh sách.']],
      large: [['ngan_nhat([i % 10 + 1 for i in range(100000)], 270000)', '49091', 'Đoạn rất dài.']],
      sol: 'def ngan_nhat(a, s):\n    i = t = 0\n    tot = len(a) + 1\n    for j in range(len(a)):\n        t += a[j]\n        while t >= s:\n            tot = min(tot, j - i + 1)\n            t -= a[i]\n            i += 1\n    if tot > len(a):\n        return 0\n    return tot',
      hints: ['Khi tổng hiện tại đã đủ s, thử bỏ bớt số ở đầu trái xem có còn đủ không.', 'Cập nhật kết quả bên trong vòng while, trước khi bỏ a[i].'],
    }),
    prog('b14-25', 'Mảng cộng dồn', 'Chia dãy thành ba phần bằng nhau', 'Viết hàm ba_phan(a) trả về số cách cắt danh sách a thành ba đoạn liên tiếp khác rỗng có tổng bằng nhau. Danh sách có thể dài 100000 số, có thể có số âm và số 0.', 'Gọi mỗi phần có tổng p. Đi từ trái sang, đếm số vị trí cắt thứ nhất đã gặp (tổng dồn bằng p). Mỗi khi tổng dồn bằng 2p thì mọi vị trí cắt thứ nhất trước đó đều ghép được.', {
      fn: [['ba_phan([1, 2, 3, 0, 3])', '2'], ['ba_phan([0, 0, 0, 0])', '3'], ['ba_phan([1, 2])', '0', 'Không đủ ba phần.'], ['ba_phan([1, 1, 2])', '0', 'Tổng không chia hết cho 3.'], ['ba_phan([2, -2, 2, -2, 2, 1, 1])', '0', 'Có số âm.']],
      large: [['ba_phan([0] * 100000)', '4999850001', 'Rất nhiều cách cắt.']],
      sol: 'def ba_phan(a):\n    tong = sum(a)\n    if tong % 3 != 0:\n        return 0\n    p = tong // 3\n    t = mot = kq = 0\n    for x in a[:-1]:\n        t += x\n        if t == 2 * p:\n            kq += mot\n        if t == p:\n            mot += 1\n    return kq',
      hints: ['Tổng cả dãy phải chia hết cho 3.', 'Vết cắt thứ hai không được ở cuối dãy, nên dừng trước số cuối cùng. Khi p bằng 0, phải xét điều kiện 2p trước rồi mới tăng số vết cắt thứ nhất.'],
    }),
    prog('b14-26', 'Sàng và thừa số', 'Số có nhiều ước nhất', 'Viết hàm nhieu_uoc(n) trả về số nhỏ nhất trong khoảng từ 1 đến n có nhiều ước nhất (n <= 50000).', 'Thay vì tìm ước của từng số, cho mỗi d đi qua mọi bội của nó và cộng 1. Tổng số bước khoảng n nhân với ln(n).', {
      fn: [['nhieu_uoc(10)', '6'], ['nhieu_uoc(1)', '1'], ['nhieu_uoc(100)', '60', 'Nhiều số có cùng số ước, lấy số nhỏ nhất.']],
      large: [['nhieu_uoc(50000)', '45360', 'n lớn nhất.']],
      sol: 'def nhieu_uoc(n):\n    so = [0] * (n + 1)\n    for d in range(1, n + 1):\n        for k in range(d, n + 1, d):\n            so[k] += 1\n    return so.index(max(so))',
      hints: ['Tạo mảng đếm so. Với mỗi d từ 1 đến n, tăng so[k] tại mọi bội k của d.', 'index(max(so)) cho vị trí đầu tiên có giá trị lớn nhất.'],
    }),
    prog('b14-27', 'Hai con trỏ', 'Chứa nhiều nước nhất', 'Có các cột thẳng đứng đặt cách đều nhau 1 đơn vị, cột i cao h[i]. Chọn hai cột để cùng với đáy tạo thành bể chứa. Lượng nước bằng khoảng cách hai cột nhân với chiều cao cột thấp hơn. Viết hàm be_nuoc(h) trả về lượng nước lớn nhất. Có ít nhất 2 cột, nhiều nhất 100000 cột.', 'Bắt đầu từ hai cột ngoài cùng. Dời cột cao hơn vào trong chắc chắn không được lợi, nên luôn dời cột thấp hơn.', {
      fn: [['be_nuoc([1, 8, 6, 2, 5, 4, 8, 3, 7])', '49'], ['be_nuoc([1, 1])', '1'], ['be_nuoc([0, 5, 0])', '0', 'Chỉ có một cột cao hơn 0.'], ['be_nuoc([5, 4, 3, 2, 1])', '6', 'Các cột thấp dần.']],
      large: [['be_nuoc([i * 7919 % 10007 for i in range(100000)])', '994577106', '100000 cột.']],
      sol: 'def be_nuoc(h):\n    i, j = 0, len(h) - 1\n    tot = 0\n    while i < j:\n        tot = max(tot, (j - i) * min(h[i], h[j]))\n        if h[i] < h[j]:\n            i += 1\n        else:\n            j -= 1\n    return tot',
      hints: ['Lượng nước bị giới hạn bởi cột thấp hơn. Dời cột nào thì có cơ hội tăng?', 'Hai con trỏ ở hai đầu, mỗi bước dời con trỏ ở cột thấp hơn vào trong.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b14-28', 'Cửa sổ và đếm', 'Đếm đoạn có ít nhất k lần lặp', 'Viết hàm dem_doan(a, k) trả về số đoạn liên tiếp của a chứa ít nhất một giá trị xuất hiện từ k lần trở lên (k >= 1). Danh sách có thể dài 100000 phần tử.', 'Nếu đoạn từ i đến j đã đạt thì kéo dài sang phải vẫn đạt. Với mỗi j, tìm i lớn nhất mà đoạn [i, j] còn đạt, khi đó mọi đầu trái nhỏ hơn hoặc bằng i đều đạt.', {
      fn: [['dem_doan([1, 2, 1, 2, 1], 2)', '6'], ['dem_doan([1, 2, 3], 2)', '0'], ['dem_doan([5, 5], 1)', '3', 'k bằng 1 thì đoạn nào cũng đạt.'], ['dem_doan([], 3)', '0', 'Danh sách rỗng.'], ['dem_doan([1, 1, 1, 1], 3)', '3', 'Các số giống nhau.']],
      large: [['dem_doan([i * i % 1000 for i in range(100000)], 20)', '4952513240', 'Danh sách dài.']],
      sol: 'def dem_doan(a, k):\n    so = {}\n    i = kq = 0\n    for x in a:\n        so[x] = so.get(x, 0) + 1\n        while so[x] >= k:\n            so[a[i]] -= 1\n            i += 1\n        kq += i\n    return kq',
      hints: ['Thêm a[j] vào cửa sổ. Chỉ giá trị a[j] vừa thêm mới có thể vừa đạt k lần.', 'Khi đã đạt, bỏ dần phần tử bên trái cho đến khi không còn đạt. Lúc đó số phần tử đã bỏ chính là số đầu trái hợp lệ với j này.'],
    }),
    prog('b14-29', 'Số học với số lớn', 'Số nguyên tố trong đoạn xa', 'Viết hàm dem_nguyen_to(l, r) trả về số lượng số nguyên tố từ l đến r, với 1 <= l <= r <= 10 mũ 12 và r - l <= 200000.', 'Hợp số không vượt quá 10 mũ 12 luôn có ước nguyên tố không quá 10 mũ 6. Sàng các số nguyên tố nhỏ trước, rồi dùng chúng gạch các bội trong đoạn từ l đến r.', {
      fn: [['dem_nguyen_to(10, 20)', '4'], ['dem_nguyen_to(1, 2)', '1'], ['dem_nguyen_to(1, 1)', '0', 'Số 1 không phải số nguyên tố.'], ['dem_nguyen_to(25, 25)', '0', 'Bình phương của số nguyên tố.']],
      large: [['dem_nguyen_to(999999800000, 1000000000000)', '7213', 'Đoạn ở rất xa.']],
      sol: 'import math\n\ndef dem_nguyen_to(l, r):\n    goc = math.isqrt(r)\n    nho = bytearray([1]) * (goc + 1)\n    doan = bytearray([1]) * (r - l + 1)\n    for p in range(2, goc + 1):\n        if nho[p]:\n            if p * p <= goc:\n                nho[p * p::p] = bytes(len(range(p * p, goc + 1, p)))\n            dau = max(p * p, (l + p - 1) // p * p)\n            if dau <= r:\n                doan[dau - l::p] = bytes(len(range(dau - l, r - l + 1, p)))\n    if l == 1:\n        doan[0] = 0\n    return sum(doan)',
      hints: ['Không thể lập sàng tới 10 mũ 12, nhưng sàng tới căn bậc hai của r thì được: math.isqrt(r) không quá 1000000.', 'Với mỗi số nguyên tố p, bội đầu tiên cần gạch là max(p * p, bội nhỏ nhất của p không nhỏ hơn l). Gán cả lát cắt một lần nhanh hơn nhiều so với vòng lặp.'],
    }),
    prog('b14-30', 'Phần bù và hai con trỏ', 'Đếm cặp có tích nhỏ hơn x', 'Viết hàm dem_doan_tich(a, x) trả về số đoạn liên tiếp khác rỗng có tích các phần tử nhỏ hơn x (các số nguyên dương, x >= 0). Danh sách có thể dài 100000 số.', 'Cửa sổ kết thúc ở j có đầu trái nhỏ nhất là i thì có đúng j - i + 1 đoạn hợp lệ kết thúc ở j.', {
      fn: [['dem_doan_tich([10, 5, 2, 6], 100)', '8'], ['dem_doan_tich([1, 2, 3], 0)', '0'], ['dem_doan_tich([1, 1, 1], 1)', '0', 'Tích bằng 1 không nhỏ hơn 1.'], ['dem_doan_tich([1, 1, 1], 2)', '6', 'Mọi đoạn đều đạt.'], ['dem_doan_tich([50], 10)', '0', 'Không có đoạn nào.']],
      large: [['dem_doan_tich([i % 5 + 1 for i in range(100000)], 1000000)', '1379911', 'Danh sách dài.']],
      sol: 'def dem_doan_tich(a, x):\n    if x <= 1:\n        return 0\n    i = kq = 0\n    tich = 1\n    for j in range(len(a)):\n        tich *= a[j]\n        while tich >= x:\n            tich //= a[i]\n            i += 1\n        kq += j - i + 1\n    return kq',
      hints: ['Giữ tích của cửa sổ. Khi tích lớn hơn hoặc bằng x thì chia bớt cho phần tử đầu trái.', 'Mọi tích đều từ 1 trở lên, nên x <= 1 thì đáp án là 0. Xử lí riêng trường hợp này để vòng while không chạy quá.'],
    }),
  ]),
];
