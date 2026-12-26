import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank14c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b14-61', 'Tổng từ đầu dãy', 'accumulate() cho tổng của 1, 2, 3... phần tử đầu. Kết quả là gì?', 'from itertools import accumulate\nprint(list(accumulate([4, 1, 3])))', ['[4, 5, 8]', '[4, 1, 3]', '[8]', '[0, 4, 5]'], 'Tổng lần lượt là 4, 4 + 1 = 5, 5 + 3 = 8.'),
    out('b14-62', 'Ước của một số', 'In các ước của n. Kết quả là gì?', 'n = 10\nfor i in range(1, n + 1):\n    if n % i == 0:\n        print(i, end=" ")', ['1 2 5 10 ', '2 5 ', '1 2 5 ', '2 4 6 8 10 '], 'Các số chia hết 10 là 1, 2, 5 và chính 10.'),
    quiz('b14-63', 'Số nguyên tố nhỏ nhất', 'Số nguyên tố nhỏ nhất là số nào?', ['2', '1', '0', '3'], 'Số nguyên tố có đúng hai ước là 1 và chính nó. Số 1 chỉ có một ước nên không phải.'),
    fill('b14-64', 'Chia hết', 'Điền toán tử để kiểm tra 91 có chia hết cho 7 không (in ra True):', 'print(91 {{0}} 7 == 0)', ['%', '//', '/', '-'], 'Chia hết nghĩa là phần dư bằng 0: 91 % 7 = 0.'),
    bug('b14-65', 'Coi 1 là số nguyên tố', 'Cần in False cho n = 1 nhưng chương trình in True. Sửa dòng 2:', 'n = 1\nnt = True\nfor i in range(2, n):\n    if n % i == 0: nt = False\nprint(nt)', 2, ['Không có thông báo lỗi, nhưng in ra True thay vì False', 'Với n = 1 vòng lặp không chạy lượt nào nên nt giữ nguyên True.'], ['nt = n > 1', 'nt = n >= 1', 'nt = n != 2', 'nt = n == 1'], 'False', 'Số nguyên tố phải lớn hơn 1, nên đặt giá trị đầu là n > 1.'),
  ]),
  ...level<Exercise>(2, [
    out('b14-66', 'Tổng đoạn bằng mảng cộng dồn', 'p[r] - p[l - 1] là tổng từ phần tử thứ l đến thứ r. Kết quả là gì?', 'p = [0, 2, 7, 8, 12]\nl, r = 2, 4\nprint(p[r] - p[l - 1])', ['10', '12', '5', '4'], 'p[4] - p[1] = 12 - 2 = 10.'),
    out('b14-67', 'Phân tích ra thừa số', 'Chia liên tiếp cho ước nhỏ nhất. Kết quả là gì?', 'n = 60\np = 2\nwhile n > 1:\n    if n % p == 0:\n        print(p, end=" ")\n        n //= p\n    else:\n        p += 1', ['2 2 3 5 ', '2 3 5 ', '2 3 10 ', '4 3 5 '], '60 = 2 × 2 × 3 × 5.'),
    fill('b14-68', 'Đánh dấu bội số', 'Điền số để gạch các bội của 2 lớn hơn 2, còn lại [2, 3, 5, 7, 9]:', 'nt = [True] * 10\nfor j in range({{0}}, 10, 2):\n    nt[j] = False\nprint([i for i in range(2, 10) if nt[i]])', ['4', '2', '3', '5'], 'Bắt đầu từ 4 để giữ lại số 2, các bội tiếp theo là 6 và 8.'),
    quiz('b14-69', 'Bội chung nhỏ nhất', 'Biết ước chung lớn nhất của a và b là u. Bội chung nhỏ nhất tính thế nào?', ['a * b // u', 'a * b * u', '(a + b) // u', 'a // u + b // u'], 'Tích hai số bằng ước chung lớn nhất nhân với bội chung nhỏ nhất.'),
    bug('b14-70', 'Lệch một vị trí', 'Tổng a[1] đến a[2] phải là 9 nhưng chương trình in 12. Sửa dòng 3:', 'a = [3, 4, 5]\np = [0, 3, 7, 12]\nprint(p[3] - p[0])', 3, ['Không có thông báo lỗi, nhưng in ra 12 thay vì 9', 'p[0] là 0 nên a[0] vẫn còn trong tổng.'], ['print(p[3] - p[1])', 'print(p[2] - p[1])', 'print(p[2] - p[0])', 'print(p[3] - p[2])'], '9', 'p[i] là tổng i phần tử đầu. Bỏ a[0] tức là trừ p[1].'),
  ]),
  ...level<Exercise>(3, [
    out('b14-71', 'Cửa sổ trượt', 'Tổng 3 phần tử liên tiếp, mỗi lần thêm một số và bỏ một số. Kết quả là gì?', 'a = [1, 4, 2, 7, 3]\ns = sum(a[:3])\nprint(s, end=" ")\nfor i in range(3, 5):\n    s += a[i] - a[i - 3]\n    print(s, end=" ")', ['7 13 12 ', '7 14 17 ', '7 6 5 ', '7 13 10 '], '1+4+2 = 7. Thêm 7 bỏ 1 được 13. Thêm 3 bỏ 4 được 12.'),
    out('b14-72', 'Tính lũy thừa theo số dư', 'pow(a, b, m) là a mũ b chia m lấy dư. Kết quả là gì?', 'print(pow(3, 4, 7), pow(2, 5, 32))', ['4 0', '81 32', '4 1', '3 0'], '81 chia 7 dư 4. 32 chia 32 dư 0.'),
    order('b14-73', 'Đếm ước tới căn bậc hai', 'Biến n đã có. Sắp xếp để in số ước của n, chỉ thử các số i có i * i <= n:', 'dem, i = 0, 1\nwhile i * i <= n:\n    if n % i == 0: dem += 1 if i * i == n else 2\n    i += 1\nprint(dem)', '9', 'Mỗi ước i đi cùng ước n // i nên đếm 2, trừ khi hai ước trùng nhau.', { verify: { before: 'n = 36' } }),
    bug('b14-74', 'Hai con trỏ gặp nhau', 'Danh sách [1, 3, 8] không có hai số nào cộng lại bằng 6 nhưng chương trình in True. Sửa dòng 3:', 'a = [1, 3, 8]\ni, j, co = 0, 2, False\nwhile i <= j:\n    s = a[i] + a[j]\n    if s == 6: co = True\n    if s < 6: i += 1\n    else: j -= 1\nprint(co)', 3, ['Không có thông báo lỗi, nhưng in ra True thay vì False', 'Khi i = j thì số 3 bị cộng với chính nó thành 6.'], ['while i < j:', 'while i != j + 1:', 'while j >= 0:', 'while i < len(a):'], 'False', 'Hai con trỏ phải chỉ hai phần tử khác nhau nên dừng khi i = j.'),
    quiz('b14-75', 'Sàng nguyên tố', 'Trong sàng nguyên tố, với số nguyên tố p, vì sao chỉ cần gạch từ p * p?', ['Các bội nhỏ hơn của p đã bị gạch bởi số nguyên tố nhỏ hơn', 'Vì p * p luôn là số nguyên tố', 'Vì các bội nhỏ hơn của p đều là số nguyên tố', 'Để không gạch nhầm số p'], 'Bội k × p với k < p có ước nguyên tố nhỏ hơn p nên đã bị gạch từ trước.'),
  ]),
  ...level<Exercise>(4, [
    out('b14-76', 'Mảng hiệu', 'Cộng v cho cả đoạn bằng hai phép sửa. Kết quả là gì?', 'd = [0] * 5\nd[1] += 4\nd[3] -= 4\ns, kq = 0, []\nfor x in d[:4]:\n    s += x\n    kq.append(s)\nprint(kq)', ['[0, 4, 4, 0]', '[0, 4, 0, -4]', '[4, 4, 4, 0]', '[0, 4, 4, 4]'], 'Cộng 4 bắt đầu có tác dụng từ vị trí 1 và hết ở vị trí 3.'),
    out('b14-77', 'Đoạn con có tổng lớn nhất', 'cur là tổng lớn nhất của đoạn kết thúc tại đây. Kết quả là gì?', 'a = [2, -5, 4, -1, 3]\ncur = best = a[0]\nfor x in a[1:]:\n    cur = max(x, cur + x)\n    best = max(best, cur)\nprint(best)', ['6', '7', '3', '4'], 'Đoạn [4, -1, 3] có tổng 6 là lớn nhất.'),
    fill('b14-78', 'Lũy thừa nhanh', 'Điền toán tử để tính 3 mũ 13 rồi chia 1000 lấy dư, in ra 323:', 'a, n, kq = 3, 13, 1\nwhile n > 0:\n    if n % 2 == 1:\n        kq = kq * a % 1000\n    a = a * a % 1000\n    n {{0}} 2\nprint(kq)', ['//=', '-=', '*=', '%='], 'Mỗi lượt n giảm một nửa nên chỉ cần khoảng log2(n) lượt.'),
  ]),
  ...level<Exercise>(5, [
    out('b14-79', 'Đếm đoạn có tổng chia hết', 'Hai tổng dồn cùng số dư thì đoạn giữa chúng chia hết cho 3. Kết quả là gì?', 'a = [1, 2, 3]\ndem = {0: 1}\ns = kq = 0\nfor x in a:\n    s = (s + x) % 3\n    kq += dem.get(s, 0)\n    dem[s] = dem.get(s, 0) + 1\nprint(kq)', ['3', '2', '1', '6'], 'Ba đoạn là [1, 2], [3] và [1, 2, 3].'),
    quiz('b14-80', 'Số chữ số 0 cuối của giai thừa', '100! tận cùng bằng bao nhiêu chữ số 0?', ['24', '10', '20', '100'], 'Mỗi chữ số 0 cần một thừa số 5: 100 // 5 + 100 // 25 = 20 + 4 = 24.'),
  ]),
];
