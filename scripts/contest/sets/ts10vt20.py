"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2020. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2020. PyHero viết lại đề, lời giải và test."""
from decimal import ROUND_DOWN, Decimal, localcontext
from fractions import Fraction
from itertools import combinations
from math import prod

from kit import A, R, W, X, bai, bo_de, dong, lam_tron, so

bo_de('ts10vt20', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2020', 'khu-vuc', 2020, 150, [('Tổng và tổng đan dấu', 2.5), ('Hai phép tính lớn', 2.5), ('Bốn câu hỏi về dãy số', 2.5), ('Cân hàng', 2.5)])

bai('ts10vt20-a', 4, 'Vòng lặp tính tổng đan dấu', '''
Cho số nguyên N. Hãy tính hai tổng sau:
A = 1/6 + 2/7 + 3/8 + ... + (2 × N - 1)/(2 × N + 4).
B = 1/7 - 2/7^2 + 3/7^3 - 4/7^4 + ... Tổng B có 2 × N + 1 số hạng, các dấu cộng và trừ xen kẽ nhau, số hạng cuối cùng mang dấu cộng.
Vào: một dòng là số N.
Ra: gồm hai dòng, lần lượt là giá trị của A và B, mỗi số viết với 6 chữ số thập phân.
Giới hạn: 2 ≤ N ≤ 100.
''', '''
n = int(input())
a = sum(i / (i + 5) for i in range(1, 2 * n))
b = 0
for i in range(1, 2 * n + 2):
    if i % 2 == 1:
        b += i / 7 ** i
    else:
        b -= i / 7 ** i
print(f'{a:.6f}')
print(f'{b:.6f}')
''', '''
Trong tổng A, mẫu số luôn hơn tử số 5 đơn vị. Tử số chạy từ 1 đến 2N - 1.
Trong tổng B, số hạng thứ i có độ lớn là i / 7^i. Số hạng ở vị trí lẻ được cộng, ở vị trí chẵn bị trừ.
Dùng i % 2 để biết i lẻ hay chẵn. Em cũng có thể nhân với (-1) ** (i + 1) để dấu tự đổi.
Tổng B có 2N + 1 số hạng nên viết range(1, 2 * n + 2).
''', ['2', '3', '12'], lambda r: str(r.randint(2, 100)),
    lambda t: [lam_tron(2 * int(t) - 1 - sum(Fraction(5, k) for k in range(6, 2 * int(t) + 5)), 6), lam_tron(-sum(i * Fraction(-1, 7) ** i for i in range(1, 2 * int(t) + 2)), 6)],
    an=[('4', 'Các số hạng sau của tổng B rất nhỏ.')],
    lon=[('100', 'N lớn nhất.')],
    ngoai=('A', 'B', 'i'))


def _pt2(t):
    a, b, c, k, x, y = so(t)
    with localcontext() as ngu_canh:
        ngu_canh.prec = 80
        thuong = (Decimal(a * b * c) / Decimal(k)).quantize(Decimal('0.00001'), rounding=ROUND_DOWN)
    return [str(thuong), str(prod(range(x + 1, x + y + 1)) % 2020)]


def _pt(r):
    ra = [r.randint(1, 60) for _ in range(3)] + [r.randint(1, 90), r.randint(1, 3000), r.choice([1, 2, 3, r.randint(1, 30)])]
    return ' '.join(map(str, ra))


bai('ts10vt20-b', 5, 'Tính toán với số nguyên lớn', '''
Phần mềm tính toán của nhà trường cần thêm hai chức năng.
Chức năng thứ nhất: tính thương A × B × C / K, viết chính xác 5 chữ số sau dấu chấm. Các chữ số từ vị trí thứ 6 trở đi thì bỏ đi, không làm tròn. Ví dụ 2/3 được viết là 0.66666.
Chức năng thứ hai: tính số dư khi chia tích (X + 1) × (X + 2) × ... × (X + Y) cho 2020.
Vào: một dòng gồm sáu số A, B, C, K, X, Y.
Ra: gồm hai dòng, lần lượt là kết quả của hai chức năng.
Giới hạn: 1 ≤ A, B, C, K ≤ 10^18, 1 ≤ X ≤ 10^9, 1 ≤ Y ≤ 10^6.
''', '''
a, b, c, k, x, y = map(int, input().split())
tich = a * b * c
# Phần sau dấu chấm: nhân số dư với 100000 rồi chia tiếp
print(f'{tich // k}.{tich % k * 100000 // k:05d}')
du = 1
for i in range(1, y + 1):
    du = du * (x + i) % 2020
print(du)
''', '''
Tích A x B x C có thể có tới 55 chữ số, phép chia / của Python chỉ giữ đúng khoảng 16 chữ số. Vì vậy phải tính bằng số nguyên.
Phần trước dấu chấm là tích // K. Lấy số dư, nhân với 100000 rồi chia nguyên cho K tiếp, ta được 5 chữ số sau dấu chấm.
Nếu 5 chữ số này bắt đầu bằng số 0, ví dụ 00042, thì phải in đủ các số 0. Định dạng 05d làm việc đó.
Ở chức năng thứ hai, cứ nhân thêm một thừa số thì lấy số dư ngay. Nhờ vậy các số luôn nhỏ và chương trình chạy nhanh.
''', ['2 5 7 3 10 3', '1 1 1 900 4 2', '4 3 2 6 2018 2'], _pt, _pt2,
    an=[('1 1 1 1 1 1', 'Các số nhỏ nhất.'), ('1 1 1 99999 100 1', 'Phần sau dấu chấm bắt đầu bằng các số 0.'), ('5 1 1 8 6 1', 'Phép chia hết ở giữa chừng.')],
    lon=[('1000000000000000000 1000000000000000000 1000000000000000000 999999999999999989 1000000000 1000000', 'Các số lớn nhất.'), ('999999999999999989 999999999999999967 7 1000000000000000000 999999999 5', 'K lớn nhất.')])


def _bon2(t):
    a = dong(t)[1]
    n = len(a)

    def nt(x):
        return x > 1 and all(x % d for d in range(2, x))
    dai = max(j - i for i in range(n) for j in range(i, n + 1) if all(nt(x) for x in a[i:j]))
    return [' '.join(str(x) for x in a if abs(x) % 7 == 0) or 'KHONG', str(int(any(max(c) < 0 for c in zip(a, a[1:])))), str(dai if dai >= 2 else 0), str(min(abs(x + y) for x, y in combinations(a, 2)))]


def _bon(r):
    n = r.randint(2, 9)
    lo, hi = r.choice([(-9, 9), (1, 12), (-30, 30), (-4, 20)])
    return f"{n}\n{' '.join(str(r.choice([2, 3, 5, 7, 13]) if r.random() < 0.3 else r.randint(lo, hi)) for _ in range(n))}"


bai('ts10vt20-c', 5, 'Đoạn liên tiếp, sắp xếp theo giá trị tuyệt đối', '''
Cho dãy gồm N số nguyên, số thứ i là A_i. Hãy trả lời bốn câu hỏi:
1. Những số nào chia hết cho 7? Ghi các số đó theo đúng thứ tự trong dãy.
2. Có hai số âm nào đứng cạnh nhau không?
3. Đoạn dài nhất gồm các số nguyên tố đứng liền nhau có bao nhiêu số? Đoạn phải có ít nhất hai số.
4. Chọn hai số ở hai vị trí khác nhau rồi cộng lại. Tổng gần số 0 nhất cách số 0 bao nhiêu đơn vị?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: gồm bốn dòng, mỗi dòng trả lời một câu hỏi. Dòng 1 ghi KHONG nếu không có số nào. Dòng 2 ghi 1 nếu có, ghi 0 nếu không. Dòng 3 ghi 0 nếu không có đoạn nào như vậy.
Giới hạn: 2 ≤ N ≤ 10000, -10^6 ≤ A_i ≤ 10^6.
''', '''
def la_nguyen_to(x):
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return x > 1

n = int(input())
a = list(map(int, input().split()))
chia7 = [x for x in a if x % 7 == 0]
if chia7:
    print(*chia7)
else:
    print('KHONG')
print(int(any(x < 0 and y < 0 for x, y in zip(a, a[1:]))))
nguyen_to = {x for x in set(a) if la_nguyen_to(x)}
dang = dai = 0
for x in a:
    if x in nguyen_to:
        dang += 1
        dai = max(dai, dang)
    else:
        dang = 0
print(dai if dai >= 2 else 0)
# Sắp xếp theo khoảng cách tới số 0, hai số cần tìm sẽ đứng cạnh nhau
b = sorted(a, key=abs)
print(min(abs(x + y) for x, y in zip(b, b[1:])))
''', '''
Câu 2: dùng zip(a, a[1:]) để duyệt mọi cặp số đứng cạnh nhau.
Câu 3: tìm trước tất cả các số nguyên tố có trong dãy và lưu vào một set, mỗi giá trị chỉ kiểm tra một lần. Sau đó duyệt dãy và đếm số lượng số nguyên tố liền nhau.
Câu 4: thử mọi cặp thì có tới 50 triệu cặp. Muốn tổng gần 0 thì nên chọn một số âm và một số dương có độ lớn gần bằng nhau, hoặc hai số rất nhỏ.
Sắp xếp dãy theo giá trị tuyệt đối, tức là theo khoảng cách tới số 0. Khi đó chỉ cần xét các cặp đứng cạnh nhau.
''', ['7\n14 -5 -3 2 11 7 6', '3\n4 -9 8', '4\n-1 10 3 -20'], _bon, _bon2,
    an=[('2\n0 0', 'Hai số bằng 0.'), ('2\n1 1', 'Số 1 không phải số nguyên tố.'), ('3\n2 4 3', 'Các số nguyên tố không đứng cạnh nhau.')],
    lon=[(['10000\n1000000 -1000000 ', W(3, 9998, '999983|-999981|15|-22|999979')], 'N lớn nhất.'), (['10000\n', A(9998, 1000, 7), ' -999999 -999998'], 'Không có số nào chia hết cho 7.'), (['10000\n', X(10000, '999983', ' ')], 'Tất cả đều là số nguyên tố.')])


def _can2(t):
    _, a, b = dong(t)
    duoc = {sum(c) for k in range(1, len(a) + 1) for c in combinations(a, k)}
    return sum(x in duoc for x in b)


bai('ts10vt20-d', 5, 'Cái túi: những tổng tạo được', '''
Cửa hàng có một chiếc cân đĩa và N quả cân, quả thứ i nặng A_i gam. Có M gói hàng, gói thứ j nặng B_j gam.
Muốn cân một gói hàng, người bán đặt gói hàng lên đĩa bên trái, rồi đặt một hoặc nhiều quả cân lên đĩa bên phải sao cho hai đĩa thăng bằng. Không được đặt quả cân lên đĩa bên trái. Cân xong gói này thì lấy các quả cân ra để cân gói khác.
Hỏi có bao nhiêu gói hàng cân được đúng khối lượng?
Vào: dòng đầu là N và M; dòng hai gồm N số A_i; dòng ba gồm M số B_j.
Ra: số gói hàng cân được.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ M ≤ 10000, 1 ≤ A_i ≤ 100, 1 ≤ B_j ≤ 10000.
''', '''
n, m = map(int, input().split())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
can_duoc = {0}
for x in a:
    can_duoc |= {k + x for k in can_duoc}
print(sum(nang in can_duoc for nang in b))
''', '''
Với mỗi gói hàng mà thử mọi cách chọn quả cân thì có tới 2^100 cách. Hãy tính trước tất cả các khối lượng cân được, sau đó mới xét từng gói hàng.
Tất cả các quả cân nặng không quá 10000 gam, nên chỉ có nhiều nhất 10000 khối lượng khác nhau.
Lúc đầu chỉ cân được 0 gam. Có thêm quả cân X gam thì mỗi khối lượng K cân được trước đó cho thêm khối lượng K + X.
Lưu các khối lượng trong một set. Khi đó kiểm tra mỗi gói hàng rất nhanh.
''', ['3 4\n1 5 10\n6 11 4 16', '2 3\n3 3\n3 6 9', '1 2\n8\n8 16'], lambda r: '\n'.join([f'{(n := r.randint(1, 6))} {(m := r.randint(1, 8))}', ' '.join(str(r.randint(1, 10)) for _ in range(n)), ' '.join(str(r.randint(1, 35)) for _ in range(m))]), _can2,
    an=[('1 1\n1\n1', 'Một quả cân, một gói hàng.'), ('1 1\n1\n2', 'Mỗi quả cân chỉ có một.')],
    lon=[(['100 10000\n', X(100, '100', ' '), '\n', A(10000, 1, 1)], 'Các quả cân đều nặng nhất.'), (['100 10000\n', X(50, '60 90', ' '), '\n', R(4, 9999, 1, 10000), ' 10000'], 'Các gói hàng bất kỳ.')],
    ngoai=('X', 'K'))
