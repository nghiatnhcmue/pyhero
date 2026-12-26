"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2016. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2016. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction

from kit import A, R, W, X, bai, bo_de, dong, lam_tron, so

bo_de('ts10vt16', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2016', 'khu-vuc', 2016, 150, [('Chẵn lẻ và hai tổng', 2.5), ('Rút gọn phân số', 2.5), ('Ba câu hỏi về dãy số', 2.5), ('Chia hai phần', 2.5)])

bai('ts10vt16-a', 4, 'Vòng lặp tính tổng', '''
Cho số nguyên N. Hãy cho biết N là số chẵn hay số lẻ, rồi tính hai tổng sau:
A = 1/(2 × 3) + 1/(3 × 4) + ... + 1/((N - 1) × N).
B = 1/3 + 3/5 + 5/7 + ... + (2 × N - 1)/(2 × N + 1).
Vào: một dòng là số N.
Ra: gồm ba dòng. Dòng đầu ghi CHAN nếu N là số chẵn, ghi LE nếu N là số lẻ. Hai dòng sau là giá trị của A và B, mỗi số viết với 6 chữ số thập phân.
Giới hạn: 3 ≤ N ≤ 100.
''', '''
n = int(input())
if n % 2 == 0:
    print('CHAN')
else:
    print('LE')
a = sum(1 / (i * (i - 1)) for i in range(3, n + 1))
b = sum((2 * i - 1) / (2 * i + 1) for i in range(1, n + 1))
print(f'{a:.6f}')
print(f'{b:.6f}')
''', '''
Số chẵn là số chia cho 2 dư 0, dùng phép toán %.
Với tổng A, gọi thừa số thứ hai ở mẫu là i thì số hạng là 1 / ((i - 1) x i), với i chạy từ 3 đến N.
Với tổng B, số hạng thứ i có tử là 2i - 1 và mẫu là 2i + 1, với i chạy từ 1 đến N. Hãy thử với i = 1 để kiểm tra lại.
Khi viết phân số trong Python, nhớ đặt cả tử và mẫu trong ngoặc. Dùng định dạng .6f để in 6 chữ số thập phân.
''', ['4', '3', '10'], lambda r: str(r.randint(3, 100)),
    lambda t: ['LE' if int(t) & 1 else 'CHAN', lam_tron(Fraction(1, 2) - Fraction(1, int(t)), 6), lam_tron(int(t) - sum(Fraction(2, 2 * i + 1) for i in range(1, int(t) + 1)), 6)],
    an=[('99', 'N là số lẻ gần lớn nhất.')],
    lon=[('100', 'N lớn nhất.')],
    ngoai=('A', 'B'))


def _rg2(t):
    a, b = so(t)
    p = Fraction(a, b)
    return [f'{p.numerator}/{p.denominator}', sum(x % 3 == 0 for x in range(a, b + 1))]


bai('ts10vt16-b', 4, 'Ước chung lớn nhất, đếm bội số', '''
Một cuốn sách có B trang, An đã đọc xong A trang đầu tiên.
An muốn biết hai điều. Thứ nhất, An đã đọc được mấy phần cuốn sách, viết thành phân số tối giản. Thứ hai, trong các trang từ trang A đến trang B có bao nhiêu trang mang số chia hết cho 3.
Vào: một dòng gồm hai số A và B.
Ra: dòng đầu là phân số tối giản, viết tử số, dấu / rồi mẫu số, không có dấu cách; dòng hai là số trang mang số chia hết cho 3.
Giới hạn: 1 ≤ A ≤ B ≤ 10^18.
''', '''
from math import gcd

a, b = map(int, input().split())
u = gcd(a, b)
print(f'{a // u}/{b // u}')
print(b // 3 - (a - 1) // 3)
''', '''
Muốn rút gọn phân số thì chia cả tử và mẫu cho ước chung lớn nhất của chúng. Python có sẵn hàm gcd trong thư viện math.
Dùng phép chia nguyên // để kết quả vẫn là số nguyên. Dùng phép chia / thì các số lớn sẽ bị sai.
Từ 1 đến X có X // 3 số chia hết cho 3. Không cần duyệt từng trang vì B có thể rất lớn.
Số trang cần đếm từ A đến B bằng số lượng tính từ 1 đến B trừ đi số lượng tính từ 1 đến A - 1.
''', ['6 15', '7 7', '4 5'], lambda r: f'{(a := r.randint(1, 40))} {a + r.randint(0, 40)}', _rg2,
    an=[('1 1', 'Cuốn sách chỉ có một trang.'), ('3 9', 'Trang A cũng được đếm.')],
    lon=[('1 1000000000000000000', 'Cuốn sách dày nhất.'), ('1000000000000000000 1000000000000000000', 'Đã đọc hết cuốn sách rất dày.'), ('123456789012345678 987654321098765432', 'Các số lớn bất kỳ.')])

bai('ts10vt16-c', 4, 'Duyệt dãy số', '''
Đội văn nghệ có N bạn, bạn thứ i mang thẻ số A_i. Cô phụ trách cần ba thông tin:
1. Những thẻ mang số chia cho 3 dư 2, ghi theo đúng thứ tự của các bạn. Những bạn này sẽ đứng ở hàng cuối.
2. Số lớn nhất trên các thẻ.
3. Số nhỏ nhất trên các thẻ.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: gồm ba dòng, lần lượt là ba thông tin trên. Dòng đầu ghi KHONG nếu không có thẻ nào chia cho 3 dư 2.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
du2 = [x for x in a if x % 3 == 2]
if du2:
    print(*du2)
else:
    print('KHONG')
print(max(a))
print(min(a))
''', '''
Đọc cả dãy vào một danh sách để dùng cho cả ba thông tin.
Dùng phép toán % để tìm số dư khi chia cho 3, rồi giữ lại những số có số dư bằng 2.
In một danh sách trên cùng một dòng bằng cách viết dấu * trước tên danh sách. Nếu danh sách rỗng thì in KHONG.
Số lớn nhất và số nhỏ nhất có sẵn hàm max và min.
''', ['6\n5 9 14 3 8 20', '3\n3 7 12', '1\n2'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, 30)) for _ in range(n))}",
    lambda t: [' '.join(str(x) for x in dong(t)[1] if (x + 1) % 3 == 0) or 'KHONG', str(sorted(dong(t)[1])[-1]), str(sorted(dong(t)[1])[0])],
    an=[('1\n1', 'Chỉ có một thẻ.'), ('4\n6 6 6 6', 'Các thẻ mang số giống nhau.')],
    lon=[(['10000\n1000000000 ', W(3, 9998, '999|300000000|7|123457'), ' 1'], 'N lớn nhất, không có số nào dư 2.'), (['10000\n', A(9900, 3, 3), ' ', A(100, 299999702, 3)], 'Các số dư 2 đều ở cuối.')])

bai('ts10vt16-d', 4, 'Tổng cộng dồn', '''
Có N thùng hàng xếp thành một hàng, thùng thứ i nặng A_i ki-lô-gam. Người ta muốn cắt hàng này tại một chỗ: tất cả các thùng ở bên trái chỗ cắt lên xe thứ nhất, tất cả các thùng ở bên phải lên xe thứ hai. Mỗi xe phải chở ít nhất một thùng.
Hãy chọn chỗ cắt sao cho tích của tổng khối lượng trên xe thứ nhất và tổng khối lượng trên xe thứ hai là lớn nhất.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: tích lớn nhất.
Giới hạn: 2 ≤ N ≤ 100000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
tong = sum(a)
xe1 = 0
tot = 0
for x in a:
    xe1 += x
    tot = max(tot, xe1 * (tong - xe1))
print(tot)
''', '''
Có N - 1 chỗ cắt. Nếu ở mỗi chỗ cắt lại cộng hai tổng từ đầu thì tới 10 tỉ phép tính.
Khi chuyển chỗ cắt sang phải một thùng, xe thứ nhất chỉ có thêm đúng thùng đó. Vì vậy hãy giữ tổng của xe thứ nhất trong một biến và cộng dần.
Tổng của xe thứ hai bằng tổng tất cả trừ đi tổng của xe thứ nhất, không cần cộng lại.
Khi cộng hết mọi thùng vào xe thứ nhất thì tích bằng 0, không làm ảnh hưởng đến kết quả.
''', ['5\n3 1 4 6 2', '2\n5 8', '4\n1 1 1 9'], lambda r: f"{(n := r.randint(2, 9))}\n{' '.join(str(r.randint(1, 30)) for _ in range(n))}",
    lambda t: max(sum(dong(t)[1][:i]) * sum(dong(t)[1][i:]) for i in range(1, dong(t)[0][0])),
    an=[('2\n1 1', 'Chỉ có một chỗ cắt.'), ('3\n9 1 1', 'Cắt ngay sau thùng đầu tiên.')],
    lon=[(['100000\n1000000000 ', R(3, 99999, 1, 1000000000)], 'N lớn nhất.'), (['100000\n', X(100000, '1000000000', ' ')], 'Các thùng đều nặng nhất.')])
