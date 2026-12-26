"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2018. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2018. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from itertools import combinations, groupby
from math import prod

from kit import A, R, X, bai, bo_de, dong, lam_tron, so

bo_de('ts10vt18', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2018', 'khu-vuc', 2018, 150, [('Tổng và tích', 2.5), ('Số dư và số nguyên tố', 2.5), ('Bốn câu hỏi về dãy số', 2.5), ('Các tổng khác nhau', 2.5)])

bai('ts10vt18-a', 4, 'Vòng lặp tính tổng và tích', '''
Cho số nguyên N. Hãy tính giá trị của hai biểu thức sau:
A = 1/4 + 2/5 + 3/6 + ... + (2 × N - 1)/(2 × N + 2).
B = (1 + 1/2) × (1 + 1/2^2) × (1 + 1/2^3) × ... × (1 + 1/2^N).
Vào: một dòng là số N.
Ra: gồm hai dòng, lần lượt là giá trị của A và B, mỗi số viết với 4 chữ số thập phân.
Giới hạn: 2 ≤ N ≤ 100.
''', '''
n = int(input())
a = sum(i / (i + 3) for i in range(1, 2 * n))
b = 1
for i in range(1, n + 1):
    b *= 1 + 1 / 2 ** i
print(f'{a:.4f}')
print(f'{b:.4f}')
''', '''
Trong tổng A, mẫu số luôn hơn tử số 3 đơn vị. Vậy số hạng thứ i là i / (i + 3).
Tử số cuối cùng của A là 2N - 1, nên tổng A có 2N - 1 số hạng, không phải N số hạng.
B là một tích nên biến kết quả bắt đầu từ 1. Ở bước thứ i, nhân thêm 1 + 1 / 2^i.
Trong Python, 2 ** i được tính trước rồi mới đến phép chia và phép cộng, nên không cần thêm dấu ngoặc.
''', ['3', '2', '9'], lambda r: str(r.randint(2, 100)),
    lambda t: [lam_tron(2 * int(t) - 1 - sum(Fraction(3, k) for k in range(4, 2 * int(t) + 3)), 4), lam_tron(prod(Fraction(2 ** i + 1, 2 ** i) for i in range(1, int(t) + 1)), 4)],
    an=[('20', 'Giá trị của B gần như không tăng nữa.')],
    lon=[('100', 'N lớn nhất.')],
    ngoai=('A', 'B'))


def _sd2(t):
    n, a, b = so(t)
    nt = [x for x in range(a, b + 1) if sum(x % d == 0 for d in range(1, x + 1)) == 2]
    return [str(Fraction(n * (n + 1) * (n + 2) * (2 * n - 1), 6) % 2018), f'{nt[0]} {nt[-1]}' if nt else '-1']


bai('ts10vt18-b', 4, 'Số dư, tìm số nguyên tố', '''
Bạn Huy có hai bài tập về nhà.
Bài thứ nhất: tính số dư khi chia S cho 2018, trong đó S = N × (N + 1) × (N + 2) × (2 × N - 1) / 6. Biết rằng S luôn là số nguyên.
Bài thứ hai: tìm số nguyên tố nhỏ nhất và số nguyên tố lớn nhất trong các số từ A đến B.
Vào: một dòng gồm ba số N, A, B.
Ra: dòng đầu là số dư tìm được; dòng hai gồm số nguyên tố nhỏ nhất và số nguyên tố lớn nhất, hoặc -1 nếu từ A đến B không có số nguyên tố nào.
Giới hạn: 2 ≤ N ≤ 10^18, 2 ≤ A < B ≤ 10^9.
''', '''
def la_nguyen_to(x):
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return True

n, a, b = map(int, input().split())
print(n * (n + 1) * (n + 2) * (2 * n - 1) // 6 % 2018)
nho = a
while nho <= b and not la_nguyen_to(nho):
    nho += 1
if nho > b:
    print(-1)
else:
    lon = b
    while not la_nguyen_to(lon):
        lon -= 1
    print(nho, lon)
''', '''
Số nguyên trong Python không giới hạn độ lớn, nên cứ nhân hết, chia nguyên cho 6 bằng // rồi mới lấy số dư. Lấy số dư trước khi chia thì sẽ sai.
Muốn tìm số nguyên tố nhỏ nhất, hãy đi từ A lên, gặp số nguyên tố đầu tiên thì dừng. Muốn tìm số lớn nhất thì đi từ B xuống.
Các số nguyên tố nhỏ hơn một tỉ nằm khá gần nhau, chỉ cách nhau vài trăm đơn vị. Vì vậy chỉ phải thử ít số, dù A và B cách nhau rất xa.
Nhớ dừng lại khi đi từ A lên mà đã vượt quá B, lúc đó in ra -1.
''', ['5 10 30', '2 24 28', '100 13 14'], lambda r: f'{r.randint(2, 500)} {(a := r.randint(2, 120))} {a + r.randint(1, 15)}', _sd2,
    an=[('2 2 3', 'Các số nhỏ nhất.'), ('7 8 11', 'Chỉ có một số nguyên tố, ở cuối.'), ('9 8 9', 'Không có số nguyên tố nào.')],
    lon=[('1000000000000000000 2 1000000000', 'Các số lớn nhất.'), ('999999999999999999 999999938 1000000000', 'Không có số nguyên tố nào gần một tỉ.')],
    ngoai=('S',))


def _bch2(t):
    a = dong(t)[1]
    duong = [x for x in a if x > 0]
    le = [x for x in duong if x & 1]
    dai = max(len(list(g)) for _, g in groupby(a))
    tang = next(k for k in range(len(duong), -1, -1) if any(all(x < y for x, y in zip(c, c[1:])) for c in combinations(duong, k)))
    return [' '.join(str(x) for x in duong if str(x)[-1] in '68') or 'KHONG', lam_tron(Fraction(sum(le), len(le)), 2) if le else 'KHONG', str(dai if dai > 1 else 0), str(tang)]


def _bch(r):
    n = r.randint(1, 8)
    a = [r.choice([r.randint(-9, 30), r.randint(1, 9)]) for _ in range(n)]
    # Lặp lại vài số đứng cạnh nhau
    for i in range(1, n):
        if r.random() < 0.3:
            a[i] = a[i - 1]
    if sum(x > 0 and x % 2 == 1 for x in a) == 8:
        a[0] = 6
    return f"{n}\n{' '.join(map(str, a))}"


bai('ts10vt18-c', 5, 'Duyệt dãy số, dãy con tăng dài nhất', '''
Cho dãy gồm N số nguyên, số thứ i là A_i. Hãy trả lời bốn câu hỏi:
1. Những số nào lớn hơn 0 và có chữ số tận cùng là 6 hoặc 8? Ghi các số đó theo đúng thứ tự trong dãy.
2. Trung bình cộng của các số lẻ lớn hơn 0 là bao nhiêu?
3. Đoạn dài nhất gồm các số bằng nhau đứng liền nhau có bao nhiêu số? Đoạn phải có ít nhất hai số.
4. Hãy bỏ đi một số số trong dãy, các số còn lại giữ nguyên thứ tự, sao cho mọi số còn lại đều lớn hơn 0 và số sau lớn hơn số trước. Có thể giữ lại nhiều nhất bao nhiêu số?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: gồm bốn dòng, mỗi dòng trả lời một câu hỏi. Dòng 1 và dòng 2 ghi KHONG nếu không có số nào phù hợp. Số ở dòng 2 viết với 2 chữ số thập phân. Dòng 3 ghi 0 nếu không có đoạn nào như vậy.
Giới hạn: 1 ≤ N ≤ 10000, -10^9 ≤ A_i ≤ 10^9.
''', '''
from bisect import bisect_left

n = int(input())
a = list(map(int, input().split()))
duoi68 = [x for x in a if x > 0 and x % 10 in (6, 8)]
if duoi68:
    print(*duoi68)
else:
    print('KHONG')
le = [x for x in a if x > 0 and x % 2 == 1]
if le:
    print(f'{sum(le) / len(le):.2f}')
else:
    print('KHONG')
dang = 1
dai = 0
for truoc, x in zip(a, a[1:]):
    if x == truoc:
        dang += 1
        dai = max(dai, dang)
    else:
        dang = 1
print(dai)
# cuoi[k]: số cuối cùng nhỏ nhất của một cách giữ lại k + 1 số
cuoi = []
for x in a:
    if x > 0:
        k = bisect_left(cuoi, x)
        if k == len(cuoi):
            cuoi.append(x)
        else:
            cuoi[k] = x
print(len(cuoi))
''', '''
Làm lần lượt từng câu. Ở câu 1 và câu 2 hãy lọc ra danh sách các số phù hợp trước, rồi xét riêng trường hợp danh sách rỗng.
Câu 3: so sánh mỗi số với số đứng ngay trước. Bằng nhau thì tăng biến đếm, khác nhau thì đếm lại từ 1.
Câu 4 là bài tìm dãy con tăng dài nhất. Với mỗi số lượng K, chỉ cần nhớ số cuối cùng nhỏ nhất có thể có khi giữ lại K số.
Gặp số X, tìm số đầu tiên trong danh sách không nhỏ hơn X bằng bisect_left rồi thay bằng X. Không tìm thấy thì thêm X vào cuối. Kết quả là độ dài danh sách.
''', ['9\n6 6 -8 3 18 18 18 5 21', '4\n-2 -2 -5 0', '5\n8 1 4 2 7'], _bch, _bch2,
    an=[('1\n-6', 'Chỉ có một số âm.'), ('1\n7', 'Chỉ có một số lẻ.'), ('4\n0 0 -3 -3', 'Có số bằng nhau nhưng không có số nào lớn hơn 0.')],
    lon=[(['10000\n1000000000 -1000000000 ', A(4998, 1, 2), ' ', X(5000, '10', ' ')], 'N lớn nhất.'), (['10000\n', X(10000, '-1000000000', ' ')], 'Không có số nào lớn hơn 0.'), (['9999\n', R(3, 90, 1, 1000000000), ' ', X(3303, '999999995 5 999999999', ' ')], 'Các số bất kỳ.')],
    ngoai=('K', 'X'))

bai('ts10vt18-d', 5, 'Cái túi: những tổng tạo được', '''
Bé Bông có N khối gỗ, khối thứ i cao A_i xăng-ti-mét. Bé chọn một hoặc nhiều khối rồi xếp chồng lên nhau thành một cái tháp, chiều cao của tháp bằng tổng chiều cao các khối đã dùng.
Hỏi bé có thể xếp được các tháp với bao nhiêu chiều cao khác nhau?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số chiều cao khác nhau.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ A_i ≤ 100.
''', '''
n = int(input())
a = list(map(int, input().split()))
cao = {0}
for x in a:
    # Đặt thêm khối gỗ này lên mọi cái tháp đã xếp được
    cao |= {h + x for h in cao}
print(len(cao) - 1)
''', '''
Có tới 2^100 cách chọn các khối gỗ nên không thể thử hết. Nhưng tháp cao nhất chỉ 10000 xăng-ti-mét, nên có không quá 10000 chiều cao khác nhau.
Hãy xét lần lượt từng khối gỗ và giữ một tập hợp các chiều cao đã xếp được. Lúc đầu tập hợp chỉ có số 0, tức là chưa dùng khối nào.
Có thêm khối cao X thì mỗi chiều cao H đã có cho thêm chiều cao H + X.
Tập hợp (set) tự bỏ các số giống nhau. Cuối cùng trừ đi 1 vì tháp phải có ít nhất một khối gỗ.
''', ['3\n2 3 5', '4\n4 4 4 4', '2\n7 1'], lambda r: f"{(n := r.randint(1, 8))}\n{' '.join(str(r.randint(1, 12)) for _ in range(n))}",
    lambda t: len({sum(c) for k in range(1, dong(t)[0][0] + 1) for c in combinations(dong(t)[1], k)}),
    an=[('1\n1', 'Chỉ có một khối gỗ.')],
    lon=[(['100\n', X(100, '100', ' ')], 'Các khối đều cao nhất.'), (['100\n', R(3, 100, 1, 100)], 'Các khối cao thấp khác nhau.'), (['100\n', X(50, '97 100', ' ')], 'Chỉ có hai loại khối.')],
    ngoai=('X', 'H'))
