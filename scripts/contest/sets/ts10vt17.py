"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2017. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2017. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from itertools import combinations

from kit import L, X, bai, bo_de, dong, lam_tron, so

bo_de('ts10vt17', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2017', 'khu-vuc', 2017, 150, [('Hai tổng phân số', 2.5), ('Số nguyên tố và chữ số chẵn', 2.5), ('Ba việc với dãy số', 2.5), ('Bóng cây', 2.5)])

bai('ts10vt17-a', 4, 'Vòng lặp tính tổng', '''
Cho số nguyên N. Hãy tính hai tổng sau:
A = 1/2 + 2/2^2 + 3/2^3 + ... + N/2^N.
B = (1 × 2)/(3 × 4) + (3 × 4)/(5 × 6) + (5 × 6)/(7 × 8) + ... Tổng B có N - 1 số hạng, số hạng cuối cùng có mẫu là (2 × N - 1) × (2 × N).
Vào: một dòng là số N.
Ra: gồm hai dòng, lần lượt là giá trị của A và B, mỗi số viết với 3 chữ số thập phân.
Giới hạn: 2 ≤ N ≤ 100.
''', '''
n = int(input())
a = sum(i / 2 ** i for i in range(1, n + 1))
b = sum((2 * i - 3) * (2 * i - 2) / ((2 * i - 1) * 2 * i) for i in range(2, n + 1))
print(f'{a:.3f}')
print(f'{b:.3f}')
''', '''
Số hạng thứ i của tổng A là i / 2^i. Trong Python, phép lũy thừa viết là **.
Với tổng B, hãy nhìn vào mẫu số: 3 x 4, 5 x 6, 7 x 8. Nếu gọi mẫu số là (2i - 1) x 2i thì i chạy từ 2 đến N.
Tử số của mỗi số hạng chính là mẫu số của số hạng đứng trước, tức là (2i - 3) x (2i - 2).
Nhớ đặt cả mẫu số trong ngoặc khi chia. Nếu quên thì Python sẽ chia rồi lại nhân.
''', ['3', '2', '7'], lambda r: str(r.randint(2, 100)),
    lambda t: [lam_tron(2 - Fraction(int(t) + 2, 2 ** int(t)), 3), lam_tron(sum(Fraction((2 * i + 1) * (2 * i + 2), (2 * i + 3) * (2 * i + 4)) for i in range(int(t) - 1)), 3)],
    an=[('12', 'Tổng A đã rất gần 2.')],
    lon=[('100', 'N lớn nhất.')],
    ngoai=('A', 'B'))


def _nt2(t):
    a, b, n = so(t)
    nt = [str(x) for x in range(a, b + 1) if sum(x % d == 0 for d in range(1, x + 1)) == 2]
    return [' '.join(nt) or 'KHONG', max([int(c) for c in str(n) if c in '02468'], default=-1)]


bai('ts10vt17-b', 4, 'Số nguyên tố, tách chữ số', '''
Bạn Lan làm hai bài tập về số.
Bài thứ nhất: tìm tất cả các số nguyên tố từ A đến B.
Bài thứ hai: trong các chữ số của số N, tìm chữ số chẵn lớn nhất. Chữ số 0 cũng là chữ số chẵn.
Vào: một dòng gồm ba số A, B, N.
Ra: gồm hai dòng. Dòng đầu là các số nguyên tố theo thứ tự tăng dần, hoặc KHONG nếu không có số nào. Dòng hai là chữ số chẵn lớn nhất của N, hoặc -1 nếu N không có chữ số chẵn.
Giới hạn: 2 ≤ A < B ≤ 200000, B - A ≤ 1000, 1 ≤ N ≤ 10^18.
''', '''
def la_nguyen_to(x):
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return True

a, b, n = map(int, input().split())
nguyen_to = [x for x in range(a, b + 1) if la_nguyen_to(x)]
if nguyen_to:
    print(*nguyen_to)
else:
    print('KHONG')
chan = [int(c) for c in str(n) if c in '02468']
print(max(chan, default=-1))
''', '''
Muốn biết X có phải số nguyên tố không, hãy thử chia X cho 2, 3, 4, ... Chỉ cần thử tới khi D x D vượt quá X.
Từ A đến B có không quá 1001 số, mỗi số thử nhiều nhất vài trăm lần chia, nên chương trình chạy rất nhanh.
Muốn xét từng chữ số của N, đổi N thành chuỗi bằng str rồi duyệt từng ký tự. Chỉ giữ lại các chữ số 0, 2, 4, 6, 8.
Nếu không có chữ số chẵn nào thì in -1. Hàm max có tham số default dùng cho trường hợp danh sách rỗng.
''', ['10 20 37254', '24 28 1375', '2 3 100'], lambda r: f'{(a := r.randint(2, 80))} {a + r.randint(1, 12)} {r.choice([r.randint(1, 9999), r.randint(1, 99), 2 * r.randint(1, 4) * 10 + 1, 1379])}', _nt2,
    an=[('9 10 1', 'Cả hai câu đều không có kết quả.'), ('5 6 7', 'Số A là số nguyên tố.'), ('10 11 20', 'Số B là số nguyên tố.')],
    lon=[('199000 200000 1000000000000000000', 'Các số lớn nhất.'), ('2 1002 999999999999999999', 'Bắt đầu từ số nguyên tố nhỏ nhất.')],
    ngoai=('X', 'D'))


def _bv2(t):
    (_, x), a = dong(t)
    return [' '.join(str(y) for y in a if y in range(5, 10 ** 6 + 1, 5)) or 'KHONG', str(max(p * q for p, q in combinations(a, 2))),
            ' '.join(map(str, sorted(a + [x])))]


bai('ts10vt17-c', 4, 'Sắp xếp và chèn vào dãy đã sắp xếp', '''
Cho dãy gồm N số nguyên, số thứ i là A_i, và một số nguyên X. Hãy làm ba việc:
1. Ghi ra các số lớn hơn 0 và chia hết cho 5, theo đúng thứ tự trong dãy.
2. Chọn hai số ở hai vị trí khác nhau trong dãy sao cho tích của chúng là lớn nhất. Ghi ra tích đó.
3. Sắp xếp dãy theo thứ tự không giảm, rồi chèn số X vào sao cho dãy vẫn theo thứ tự không giảm. Ghi ra dãy N + 1 số nhận được.
Vào: dòng đầu là N và X; dòng hai gồm N số A_i.
Ra: gồm ba dòng, mỗi dòng là kết quả của một việc. Dòng đầu ghi KHONG nếu không có số nào.
Giới hạn: 2 ≤ N ≤ 200, -10^6 ≤ A_i ≤ 10^6, -2 × 10^6 ≤ X ≤ 2 × 10^6.
''', '''
from bisect import insort

n, x = map(int, input().split())
a = list(map(int, input().split()))
chia5 = [y for y in a if y > 0 and y % 5 == 0]
if chia5:
    print(*chia5)
else:
    print('KHONG')
a.sort()
# Tích lớn nhất là của hai số lớn nhất hoặc của hai số nhỏ nhất
print(max(a[0] * a[1], a[-1] * a[-2]))
insort(a, x)
print(*a)
''', '''
Việc 1 phải làm trước khi sắp xếp, vì cần giữ đúng thứ tự ban đầu của dãy.
Việc 2: hai số lớn nhất cho tích lớn, nhưng hai số âm nhân nhau cũng ra số dương. Ví dụ với -9, -8, 1, 2 thì tích lớn nhất là 72.
Vì vậy sau khi sắp xếp, hãy so sánh tích của hai số đầu dãy với tích của hai số cuối dãy.
Việc 3: hàm insort trong thư viện bisect chèn một số vào đúng chỗ của danh sách đã sắp xếp. Em cũng có thể tự tìm vị trí đầu tiên có số lớn hơn X.
''', ['5 4\n10 -3 7 -20 5', '3 0\n-2 -7 -1', '4 9\n9 1 9 3'], lambda r: f"{(n := r.randint(2, 9))} {r.randint(-30, 30)}\n{' '.join(str(r.randint(-20, 20)) for _ in range(n))}", _bv2,
    an=[('2 0\n0 -5', 'Tích lớn nhất bằng 0.'), ('2 100\n3 4', 'X lớn hơn mọi số.'), ('3 -50\n5 5 5', 'X nhỏ hơn mọi số.')],
    lon=[(['200 2000000\n1000000 -1000000 ', ' '.join(str(i * 7919 % 2000001 - 1000000) for i in range(1, 199))], 'N và X lớn nhất.'), (['200 -2000000\n', X(100, '-1000000 999999', ' ')], 'X nhỏ nhất.')],
    ten={'A': 'dong[1]'})


def _bc2(t):
    _, *q = dong(t)
    return len({m for a, d in q for m in range(a, a + d)})


bai('ts10vt17-d', 5, 'Hợp của nhiều đoạn', '''
Dọc con đường thẳng trước cổng trường có N cây xanh, cây thứ i cách cổng trường A_i mét. Buổi chiều, bóng của cây thứ i đổ dọc theo con đường, về phía xa cổng trường, dài D_i mét.
Có những chỗ được bóng của nhiều cây cùng che. Hỏi có tất cả bao nhiêu mét đường có bóng râm?
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai số A_i và D_i.
Ra: số mét đường có bóng râm.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ A_i ≤ 10^6, 1 ≤ D_i ≤ 1000.
''', '''
n = int(input())
cay = sorted(tuple(map(int, input().split())) for _ in range(n))
tong = 0
# xa: chỗ xa cổng trường nhất đã được bóng râm che tới
xa = 0
for a, d in cay:
    if a + d > xa:
        tong += a + d - max(a, xa)
        xa = a + d
print(tong)
''', '''
Nếu cộng tất cả các D_i thì những chỗ được nhiều cây che sẽ bị tính nhiều lần.
Hãy sắp xếp các cây theo khoảng cách tới cổng trường, rồi xét lần lượt. Nhớ chỗ xa nhất mà bóng râm đã che tới.
Với cây tiếp theo, bóng kéo từ A đến A + D. Chỉ phần nằm xa hơn chỗ đã che mới được cộng thêm.
Nếu bóng của cây nằm trọn trong phần đã che thì không cộng gì cả.
''', ['3\n2 5\n4 6\n15 2', '2\n10 3\n1 4', '3\n1 9\n3 2\n5 5'], lambda r: '\n'.join([str(n := r.randint(1, 8)), *(f'{r.randint(1, 30)} {r.randint(1, 9)}' for _ in range(n))]), _bc2,
    an=[('1\n1 1', 'Chỉ có một cây.'), ('2\n3 4\n7 2', 'Hai bóng cây nối liền nhau.'), ('3\n5 5\n5 5\n5 9', 'Các cây ở cùng một chỗ.')],
    lon=[(['50000\n1000000 1000\n', L(3, 49999, [1, 1000000], [1, 1000])], 'N lớn nhất.'), (['50000\n', X(49999, '1000000 1000', '\n'), '\n1 1000'], 'Hầu hết các cây ở cùng một chỗ.'), (['1200\n', L(4, 1200, [1, 1000000], [1, 1000])], 'Có nhiều khoảng trống.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'D': '[x[1] for x in dong[1:]]'})
