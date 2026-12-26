"""VOI 2022, ngày 2."""
import random
from math import gcd

from kit import Q, bai, dong


# ---------------------------------------------------------------- Đoạn số
def _doan(r):
    n = r.randint(1, 7)
    return '\n'.join([str(n), *('{} {} {}'.format(*sorted(r.randint(1, 8) for _ in range(2)), r.randint(-6, 9)) for _ in range(n))])


def _doan2(t):
    _, *d = dong(t)
    return max(sum(w for l, r, w in d if a <= l and r <= b) for a in range(0, 10) for b in range(a, 10)) if max(x[1] for x in d) < 10 else \
        max(0, *(sum(w for l, r, w in d if a <= l and r <= b) for a in {x[0] for x in d} for b in {x[1] for x in d}))


bai('voi22n2-a', 5, 'Quét theo đầu mút trái, cây phân đoạn', '''
Có N đoạn số, đoạn thứ i gồm các số từ L_i tới R_i và có điểm W_i, điểm có thể là số âm.
Người chơi chọn hai số a và b với a ≤ b. Tổng điểm nhận được bằng tổng điểm của mọi đoạn nằm trọn trong khoảng từ a tới b, tức là a ≤ L_i và R_i ≤ b. Nếu không có đoạn nào nằm trọn trong đó thì được 0 điểm.
Tìm tổng điểm lớn nhất.
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm ba số L_i R_i W_i.
Ra: tổng điểm lớn nhất.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ L_i ≤ R_i ≤ 10^9, W_i có giá trị tuyệt đối không quá 10^6.
''', '''
import sys

doc = sys.stdin.readline
n = int(doc())
doan = [tuple(map(int, doc().split())) for _ in range(n)]
doan.sort(reverse=True)
thu_tu = {r: i for i, r in enumerate(sorted({r for _, r, _ in doan}))}
la = 1
while la < len(thu_tu):
    la *= 2
# Mỗi nút của cây ứng với một dãy các đầu mút phải liền nhau.
# tong: tổng điểm của cả dãy, dau: tổng lớn nhất của một phần đầu dãy, có thể không lấy gì
tong = [0] * (2 * la)
dau = [0] * (2 * la)
tot = 0
for i, (l, r, w) in enumerate(doan):
    x = la + thu_tu[r]
    tong[x] += w
    dau[x] = max(0, tong[x])
    while x > 1:
        x //= 2
        tong[x] = tong[2 * x] + tong[2 * x + 1]
        dau[x] = max(dau[2 * x], tong[2 * x] + dau[2 * x + 1])
    # Đã thêm hết các đoạn có cùng đầu mút trái thì mới được xét
    if i + 1 == n or doan[i + 1][0] < l:
        tot = max(tot, dau[1])
print(tot)
''', '''
Chỉ cần thử a là đầu mút trái của một đoạn nào đó, b là đầu mút phải của một đoạn nào đó. Thử hết các cặp thì có tới khoảng 100 triệu cặp.
Cho a giảm dần. Khi a giảm tới một giá trị mới thì có thêm các đoạn có L bằng giá trị đó. Ghi điểm của mỗi đoạn vào vị trí R của nó.
Khi đó với a đang xét, tổng điểm khi chọn b bằng tổng các điểm ghi ở các vị trí từ trái tới b. Cần tìm phần đầu dãy có tổng lớn nhất.
Dùng cây phân đoạn, mỗi nút lưu tổng của cả dãy và tổng lớn nhất của một phần đầu dãy. Ghép hai nút: phần đầu tốt nhất hoặc nằm trong nửa trái, hoặc gồm cả nửa trái và một phần đầu của nửa phải.
''', ['4\n1 5 4\n2 3 -6\n4 8 5\n6 7 2', '2\n3 9 -5\n1 2 -1'], _doan, _doan2,
    an=[('1\n1 1000000000 1000000', 'Chỉ có một đoạn.'), ('3\n5 5 2\n5 5 -9\n5 6 4', 'Các đoạn có chung đầu mút trái.')],
    lon=[(['10000\n', Q(3, 10000, 1000000000, [-1000000, 1000000])], 'N lớn nhất.'), (['10000\n', Q(4, 10000, 200, [-90, 100])], 'Rất nhiều đoạn có chung đầu mút.')],
    ten={'L': '[d[0] for d in dong[1:]]', 'R': '[d[1] for d in dong[1:]]', 'đối': 'max(abs(d[2]) for d in dong[1:])'})


# ---------------------------------------------------------------- Phần mềm vẽ
def _cheo(p, q, r):
    return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])


def _tren(p, q, r):
    return _cheo(p, q, r) == 0 and min(p[0], q[0]) <= r[0] <= max(p[0], q[0]) and min(p[1], q[1]) <= r[1] <= max(p[1], q[1])


def _cham(a, b, c, d):
    if _tren(a, b, c) or _tren(a, b, d) or _tren(c, d, a) or _tren(c, d, b):
        return True
    return (_cheo(a, b, c) > 0) != (_cheo(a, b, d) > 0) and (_cheo(c, d, a) > 0) != (_cheo(c, d, b) > 0)


def _canh(dg):
    return list(zip(dg, dg[1:] + dg[:1]))


def _don(dg):
    canh, n = _canh(dg), len(dg)
    return all(_cheo(dg[i - 2], dg[i - 1], dg[i]) for i in range(n)) and not any(
        _cham(*canh[i], *canh[j]) for i in range(n) for j in range(i) if (i - j) % n not in (1, n - 1))


def _ghi_ve(r, w, h, hinh, q):
    canh = [c for dg in hinh for c in _canh(dg)]
    diem = []
    while len(diem) < q:
        p = (r.randint(1, w - 1), r.randint(1, h - 1))
        if not any(_tren(*c, p) for c in canh):
            diem.append(p)
    return '\n'.join([f'{w} {h} {len(hinh)} {len(hinh[0])} {q}', *(' '.join(f'{x} {y}' for x, y in dg) for dg in hinh), *(f'{x} {y}' for x, y in diem)])


def _ve(r):
    w, h, m = r.randint(8, 14), r.randint(8, 14), r.choice([3, 4])
    hinh = []
    while not hinh or r.random() < 0.97:
        a, c = sorted(r.sample(range(1, w), 2))
        b, d = sorted(r.sample(range(1, h), 2))
        o = [(x, y) for x in range(a, c + 1) for y in range(b, d + 1)]
        dg = r.sample(o, m) if len(o) >= m else [(0, 0)] * m
        if _don(dg) and not any(_cham(*p, *q) for p in _canh(dg) for k in hinh for q in _canh(k)):
            hinh.append(dg)
    return _ghi_ve(r, w, h, hinh, r.randint(1, 5))


def _ve2(t):
    (w, h, n, _, _), *d = dong(t)
    hinh = [list(zip(x[::2], x[1::2])) for x in d[:n]]

    def trong(p, dg):
        # Cộng góc quay quanh điểm: đếm số lần cạnh vượt qua nửa đường ngang bên trái
        lan = 0
        for a, b in _canh(dg):
            if a[1] <= p[1] < b[1] and _cheo(a, b, p) < 0:
                lan += 1
            elif b[1] <= p[1] < a[1] and _cheo(a, b, p) > 0:
                lan -= 1
        return lan != 0

    def s2(dg):
        return abs(sum(a[0] * b[1] - a[1] * b[0] for a, b in _canh(dg)))

    def tap(p, bo=-1):
        return {i for i, dg in enumerate(hinh) if i != bo and trong(p, dg)}
    ra = []
    for p in d[n:]:
        chua = tap(p)
        ra.append(min([2 * w * h, *(s2(hinh[i]) for i in chua)]) - sum(s2(dg) for i, dg in enumerate(hinh) if i not in chua and tap(dg[0], i) == chua))
    return ra


_NGOI_SAO = [(0, -10), (3, -4), (9, -3), (4, 2), (6, 9), (0, 5), (-6, 9), (-4, 2), (-9, -3), (-3, -4)]
bai('voi22n2-b', 5, 'Hình học, đa giác lồng nhau', '''
Bảng vẽ của một phần mềm là hình chữ nhật có góc trái dưới ở tọa độ (0, 0) và góc phải trên ở tọa độ (W, H). Trên bảng đã vẽ N đa giác, mỗi đa giác có M đỉnh, các cạnh của nó không tự cắt nhau.
Hai đa giác bất kỳ không có điểm nào chung trên đường viền, nhưng đa giác này có thể nằm bên trong đa giác kia. Mọi đa giác đều nằm hẳn bên trong bảng vẽ.
Khi người dùng bấm vào một điểm, phần mềm tô màu toàn bộ vùng chứa điểm đó, vùng này được giới hạn bởi các đường viền gần nhất và mép bảng vẽ.
Với mỗi lần bấm, hãy tính diện tích vùng được tô nếu bắt đầu từ bảng chưa tô gì. Để kết quả luôn là số nguyên, hãy in ra 2 lần diện tích.
Vào: dòng đầu gồm năm số W, H, N, M, Q; N dòng tiếp theo, mỗi dòng gồm 2 × M số là tọa độ x y của lần lượt các đỉnh theo thứ tự đi vòng quanh đa giác; Q dòng cuối, mỗi dòng là tọa độ x y của một lần bấm.
Ra: Q dòng, mỗi dòng là 2 lần diện tích vùng được tô.
Giới hạn: 3 ≤ W, H ≤ 10000, 1 ≤ N ≤ 40, 3 ≤ M ≤ 10, 1 ≤ Q ≤ 100. Điểm bấm nằm hẳn bên trong bảng vẽ và không nằm trên đường viền nào.
''', '''
import sys


def nam_trong(x, y, dg):
    """Kẻ một tia từ điểm (x, y) sang phải, điểm nằm trong đa giác khi tia cắt số lẻ cạnh."""
    trong = False
    x1, y1 = dg[-1]
    for x2, y2 in dg:
        if (y1 > y) != (y2 > y):
            lech = (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1)
            if (lech > 0) == (y2 > y1):
                trong = not trong
        x1, y1 = x2, y2
    return trong


def dien_tich_2(dg):
    """Hai lần diện tích đa giác."""
    tong = 0
    x1, y1 = dg[-1]
    for x2, y2 in dg:
        tong += x1 * y2 - x2 * y1
        x1, y1 = x2, y2
    return abs(tong)


def hinh_chua(x, y, bo):
    """Số thứ tự của hình nhỏ nhất chứa điểm (x, y), không tính hình bo. Hình 0 là cả bảng vẽ."""
    tot = 0
    for i in range(1, n + 1):
        if i != bo and s2[i] < s2[tot] and nam_trong(x, y, hinh[i]):
            tot = i
    return tot


doc = sys.stdin.readline
w, h, n, m, q = map(int, doc().split())
hinh = [[]]
for _ in range(n):
    so = list(map(int, doc().split()))
    hinh.append(list(zip(so[::2], so[1::2])))
s2 = [2 * w * h] + [dien_tich_2(dg) for dg in hinh[1:]]
# vung[i]: hai lần diện tích của phần thuộc hình i nhưng không thuộc các hình nằm bên trong nó
vung = s2[:]
for i in range(1, n + 1):
    x, y = hinh[i][0]
    vung[hinh_chua(x, y, i)] -= s2[i]
for _ in range(q):
    x, y = map(int, doc().split())
    print(vung[hinh_chua(x, y, 0)])
''', '''
Các đa giác lồng nhau giống như những chiếc hộp. Vùng được tô là phần nằm trong chiếc hộp nhỏ nhất chứa điểm bấm, trừ đi các hộp nằm ngay bên trong hộp đó.
Để biết một điểm có nằm trong đa giác không, kẻ một tia từ điểm đó sang phải và đếm số cạnh bị cắt: số lẻ thì điểm nằm trong. Khi so sánh hoành độ của giao điểm, hãy nhân chéo thay vì chia để không có sai số.
Vì các đường viền không chạm nhau, một đa giác nằm trong đa giác khác khi một đỉnh bất kỳ của nó nằm trong đa giác đó.
Với mỗi đa giác, tìm hình nhỏ nhất chứa nó rồi trừ diện tích của nó vào phần riêng của hình đó. Hai lần diện tích đa giác tính bằng tổng của x1 × y2 - x2 × y1 trên các cạnh, rồi lấy giá trị tuyệt đối.
''', ['10 10 2 4 3\n1 1 9 1 9 9 1 9\n3 3 6 3 6 6 3 6\n4 4\n2 8\n5 5', '6 5 1 3 2\n1 1 4 1 1 4\n2 2\n5 4'], _ve, _ve2,
    an=[('3 3 1 3 1\n1 1 2 1 1 2\n2 2', 'Bảng vẽ nhỏ nhất.'), ('10000 10000 1 3 1\n1 1 9999 1 1 9999\n9000 9000', 'Bảng vẽ lớn nhất.'),
        ('12 12 3 4 2\n1 1 11 1 11 11 1 11\n2 2 5 2 5 5 2 5\n6 6 10 6 10 10 6 10\n9 3\n7 7', 'Hai hình nằm cạnh nhau trong một hình lớn.')],
    lon=[(_ghi_ve(random.Random(5), 440, 440, [[(a + x * k, b + y * k) for x, y in _NGOI_SAO] for a, b in ((110, 110), (330, 110), (110, 330), (330, 330)) for k in range(1, 11)], 100), 'N, M và Q lớn nhất, nhiều hình lồng nhau.')])


# ---------------------------------------------------------------- Xây dựng ma trận
def _mt(r):
    return f'{r.randint(1, 13)} {r.randint(1, 13)}'


def _mt2(t):
    m, n = map(int, t.split())
    a = {}
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            cam = {a[i, k] for k in range(1, j) if gcd(k, j) == 1} | {a[k, j] for k in range(1, i) if gcd(k, i) == 1}
            x = 1
            while x in cam:
                x += 1
            a[i, j] = x
    return sum(a.values())


bai('voi22n2-c', 5, 'Tìm quy luật, sàng nguyên tố, đếm theo từng bit', '''
Người ta điền các số nguyên dương vào một bảng gồm M hàng và N cột theo quy tắc:
- Trên cùng một hàng, hai ô ở cột j và cột k phải khác nhau nếu j và k có ước chung lớn nhất bằng 1.
- Trên cùng một cột, hai ô ở hàng i và hàng k phải khác nhau nếu i và k có ước chung lớn nhất bằng 1.
Các ô được điền lần lượt từ hàng 1 tới hàng M, trong mỗi hàng từ cột 1 tới cột N. Mỗi ô nhận số nguyên dương nhỏ nhất không vi phạm quy tắc với các ô đã điền.
Tính tổng của mọi số trong bảng.
Vào: một dòng gồm hai số M và N.
Ra: tổng cần tính.
Giới hạn: 1 ≤ M, N ≤ 100000.
''', '''
def dem_theo_lop(n):
    """dem[k]: có bao nhiêu số từ 1 tới n thuộc lớp k. Số 1 thuộc lớp 0, các số có
    ước nguyên tố nhỏ nhất là số nguyên tố thứ k thì thuộc lớp k."""
    da_xet = [False] * (n + 1)
    dem = [1]
    for p in range(2, n + 1):
        if not da_xet[p]:
            so = 1
            for x in range(p * p, n + 1, p):
                if not da_xet[x]:
                    da_xet[x] = True
                    so += 1
            dem.append(so)
    return dem


def dem_bit(dem, b):
    """Có bao nhiêu số thuộc lớp có bit b bằng 1."""
    return sum(so for k, so in enumerate(dem) if k >> b & 1)


m, n = map(int, input().split())
hang = dem_theo_lop(m)
cot = dem_theo_lop(n)
# Ô ở hàng i, cột j bằng (lớp của i ^ lớp của j) + 1
tong = m * n
for b in range(max(len(hang), len(cot)).bit_length()):
    x = dem_bit(hang, b)
    y = dem_bit(cot, b)
    tong += (x * (n - y) + (m - x) * y) << b
print(tong)
''', '''
Hãy viết một chương trình điền thử đúng theo quy tắc với bảng nhỏ, chẳng hạn 12 × 12, rồi in ra để tìm quy luật.
Hàng 1 có dạng 1 2 3 2 4 2 5 2 3 2 ... Các cột là bội của 2 đều ghi số 2, các bội còn lại của 3 đều ghi số 3. Vậy số ở hàng 1 chỉ phụ thuộc vào ước nguyên tố nhỏ nhất của số thứ tự cột.
Đặt lớp của số 1 là 0, lớp của số có ước nguyên tố nhỏ nhất là số nguyên tố thứ k là k. So sánh với bảng in ra, bạn sẽ thấy ô ở hàng i, cột j bằng phép XOR của hai lớp, cộng thêm 1. Trong Python, phép XOR viết là x ^ y.
Dùng sàng nguyên tố đếm số lượng của mỗi lớp. Sau đó tính tổng theo từng bit: bit b của kết quả bằng 1 khi đúng một trong hai lớp có bit b bằng 1.
''', ['3 4', '1 6'], _mt, _mt2,
    an=[('1 1', 'Bảng nhỏ nhất.'), ('16 15', 'Bảng vừa đủ để kiểm tra bằng cách điền thử.')],
    lon=[('100000 100000', 'M và N lớn nhất.'), ('1 100000', 'Bảng chỉ có một hàng.'), ('99991 65536', 'M là số nguyên tố.')])
