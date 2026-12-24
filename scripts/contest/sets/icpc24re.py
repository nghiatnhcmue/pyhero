"""ICPC Asia Hanoi Regional 2024. PyHero viết lại đề, lời giải và test.

Bài đổi câu hỏi để chỉ có một đáp số hoặc vừa sức hơn:
a: đề gốc có bão vừa di chuyển vừa đổi bán kính, bản này bão đứng yên.
b, j: đề gốc yêu cầu in cả phương án, bản này chỉ hỏi giá trị tốt nhất.
e: đề gốc có băng giấy rất dài và phải tìm quy luật, bản này băng giấy ngắn nên thử được mọi nước đi.
f: đề gốc nhận mọi cặp số, bản này yêu cầu cặp nhỏ nhất.
m: đề gốc là bài tương tác, bản này cho sẵn nhật ký các bước đi.
"""
import random
from collections import defaultdict
from fractions import Fraction
from functools import cache
from itertools import combinations, permutations, product
from math import asin, atan2, ceil, cos, pi, sin, sqrt

from kit import E, R, T, X, bai, dong, so


def _dao2(t):
    d = dong(t)
    n = d[0][0]
    p = [(x, y) for x, y in d[1:n + 1]]
    canh = list(zip(p, p[1:] + p[:1]))
    kq = []
    for cx, cy, r in d[n + 2:]:
        # Tích phân theo góc: x = cx + r * sin(goc), trong từng dải thì hàm trơn
        moc = {-pi / 2, pi / 2}
        for (x1, y1), (x2, y2) in canh:
            for x in (x1, x2):
                if abs(x - cx) < r:
                    moc.add(asin((x - cx) / r))
            a, b, c = (x2 - x1) ** 2 + (y2 - y1) ** 2, (x1 - cx) * (x2 - x1) + (y1 - cy) * (y2 - y1), (x1 - cx) ** 2 + (y1 - cy) ** 2 - r * r
            if b * b > a * c:
                for dau in (1, -1):
                    s = (-b + dau * sqrt(b * b - a * c)) / a
                    if 0 <= s <= 1:
                        moc.add(asin(max(-1, min(1, (x1 + s * (x2 - x1) - cx) / r))))
        moc = sorted(moc)

        def dai(g, giua):
            """Độ dài phần thuộc cả đảo và hình tròn trên đường thẳng đứng, giua: góc ở giữa dải."""
            x, xg = cx + r * sin(g), cx + r * sin(giua)
            nua = r * cos(g)
            cat = sorted(y1 + (x - x1) * (y2 - y1) / (x2 - x1) for (x1, y1), (x2, y2) in canh if min(x1, x2) < xg < max(x1, x2))
            return sum(max(0, min(v, cy + nua) - max(u, cy - nua)) for u, v in zip(cat[::2], cat[1::2])) * nua
        tong = 0
        for u, v in zip(moc, moc[1:]):
            if v - u > 1e-12:
                k = 40
                h = (v - u) / k
                tong += h / 3 * sum((1 if i in (0, k) else 4 if i % 2 else 2) * dai(u + i * h, (u + v) / 2) for i in range(k + 1))
        if abs(tong * 10 ** 4 % 1 - 0.5) < 0.01:
            raise ValueError('khó làm tròn')
        kq.append(f'{tong + 1e-9:.4f}')
    return kq


def _dao(r):
    while True:
        p = {(r.randint(-6, 6), r.randint(-6, 6)) for _ in range(r.randint(3, 7))} - {(0, 0)}
        p = sorted(p, key=lambda q: atan2(q[1], q[0]))
        ok = len(p) > 2 and all(a[0] * b[1] - a[1] * b[0] > 0 for a, b in zip(p, p[1:] + p[:1]))
        if ok:
            break
    if r.random() < 0.5:
        p.reverse()
    dx, dy = r.randint(-3, 3), r.randint(-3, 3)
    t = '\n'.join([str(len(p)), *(f'{x + dx} {y + dy}' for x, y in p), str(q := r.randint(1, 3)), *(f'{r.randint(-6, 6)} {r.randint(-6, 6)} {r.randint(1, 7)}' for _ in range(q))])
    try:
        _dao2(t)
        return t
    except ValueError:
        return _dao(r)


bai('icpc24re-a', 5, 'Hình học, diện tích đa giác giao hình tròn', '''
Một hòn đảo có dạng đa giác đơn N đỉnh (có thể lõm, nhưng các cạnh không cắt nhau). Sắp tới có Q cơn bão, mỗi cơn bão ảnh hưởng tới mọi điểm nằm trong hình tròn tâm (X, Y) bán kính R.
Trong đề gốc, cơn bão vừa di chuyển vừa thay đổi bán kính. Bản này mỗi cơn bão đứng yên một chỗ.
Với mỗi cơn bão, hãy tính diện tích phần đảo bị ảnh hưởng.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm tọa độ x, y của một đỉnh, liệt kê theo thứ tự đi quanh đảo; dòng tiếp theo là số Q; Q dòng cuối, mỗi dòng gồm ba số nguyên X, Y, R.
Ra: với mỗi cơn bão, in diện tích trên một dòng, viết với đúng 4 chữ số sau dấu chấm.
Giới hạn: 3 ≤ N ≤ 200, 1 ≤ Q ≤ 10, các tọa độ là số nguyên từ -1000 đến 1000, 1 ≤ R ≤ 1000.
''', '''
from math import atan2, sqrt

n = int(input())
dinh = [tuple(map(int, input().split())) for _ in range(n)]

def goc(ax, ay, bx, by):
    """Góc quay từ vectơ a tới vectơ b, dương nếu ngược chiều kim đồng hồ."""
    return atan2(ax * by - ay * bx, ax * bx + ay * by)

def phan(ax, ay, bx, by, r):
    """Hai lần diện tích có dấu của phần chung giữa tam giác OAB và hình tròn tâm O."""
    dx, dy = bx - ax, by - ay
    # Tìm đoạn PQ là phần của AB nằm trong hình tròn
    a = dx * dx + dy * dy
    b = ax * dx + ay * dy
    c = ax * ax + ay * ay - r * r
    can = sqrt(max(0, b * b - a * c))
    t1 = max(0, min(1, (-b - can) / a))
    t2 = max(0, min(1, (-b + can) / a))
    px, py = ax + t1 * dx, ay + t1 * dy
    qx, qy = ax + t2 * dx, ay + t2 * dy
    quat = goc(ax, ay, px, py) + goc(qx, qy, bx, by)
    return quat * r * r + px * qy - py * qx

q = int(input())
for _ in range(q):
    x, y, r = map(int, input().split())
    tong = 0
    for i in range(n):
        ax, ay = dinh[i - 1]
        bx, by = dinh[i]
        tong += phan(ax - x, ay - y, bx - x, by - y, r)
    print(f'{abs(tong) / 2:.4f}')
''', '''
Diện tích đa giác tính được bằng cách cộng diện tích có dấu của các tam giác nối tâm O với từng cạnh AB. Phần chung với hình tròn cũng cộng được theo cách đó.
Vậy chỉ cần tính phần chung của tam giác OAB và hình tròn tâm O. Đoạn AB có thể có một phần PQ nằm trong hình tròn, phần còn lại nằm ngoài.
Phần nằm trong cho tam giác OPQ, phần nằm ngoài cho hình quạt có góc AOP và góc QOB. Diện tích hình quạt bằng nửa góc nhân với bình phương bán kính.
Tìm P và Q bằng phương trình bậc hai theo t, với điểm A + t x (B - A) cách O đúng R, rồi kẹp t vào khoảng từ 0 đến 1. Nếu cả đoạn nằm ngoài thì P trùng Q, công thức vẫn đúng. Cuối cùng lấy trị tuyệt đối vì các đỉnh có thể được liệt kê theo chiều kim đồng hồ.
''', ['4\n0 0\n6 0\n6 4\n0 4\n3\n0 0 2\n3 2 1\n3 2 9', '5\n0 0\n2 5\n4 0\n4 8\n0 8\n1\n2 3 3'], _dao, _dao2,
    an=[('3\n0 0\n10 0\n0 10\n2\n30 30 5\n-1 -1 1', 'Cơn bão không chạm tới đảo.'), ('4\n-9 -9\n-9 9\n9 9\n9 -9\n1\n0 0 11', 'Hình tròn trùm ra ngoài ở bốn cạnh.')],
    lon=[('200\n' + '\n'.join(f'{round((950 if i % 2 else 400) * cos(2 * pi * i / 200))} {round((950 if i % 2 else 400) * sin(2 * pi * i / 200))}' for i in range(200)) + '\n10\n' + '\n'.join(f'{i * 90 - 400} {300 - i * 70} {100 * i + 100}' for i in range(10)), 'N và Q lớn nhất.'), ('4\n-1000 -1000\n1000 -1000\n1000 1000\n-1000 1000\n3\n0 0 1000\n1000 1000 1\n-1000 1000 1000', 'Các số lớn nhất.')],
    ten={'Q': 'int(dong[int(dong[0][0]) + 1][0])', 'R': '[int(x[2]) for x in dong if len(x) == 3]'}, ngoai=('X', 'Y'))


def _tau2(t):
    d = dong(t)
    n, k, m = d[0]
    kc = {}
    for i in range(n - 1):
        for j, x in enumerate(d[i + 1]):
            kc[i + 1, i + 2 + j] = kc[i + 2 + j, i + 1] = x
    cap = [set(x) for x in d[n:]]
    tuyen = defaultdict(lambda: 10 ** 9)
    for s in range(2, k + 1):
        for p in permutations(range(1, n + 1), s):
            phu = sum(1 << i for i, c in enumerate(cap) if c <= set(p))
            tuyen[phu] = min(tuyen[phu], sum(kc[c] for c in zip(p, p[1:])))
    tot = {0: 0}
    for _ in range(m):
        moi = dict(tot)
        for a, x in tot.items():
            for b, y in tuyen.items():
                moi[a | b] = min(moi.get(a | b, 10 ** 9), x + y)
        tot = moi
    return tot[2 ** m - 1]


def _tau(r, n=None, m=None, k=None, hi=20):
    n = n or r.randint(2, 5)
    cap = list(combinations(range(1, n + 1), 2))
    m = m or r.randint(1, min(len(cap), 4))
    return '\n'.join([f'{n} {k or r.randint(2, n)} {m}', *(' '.join(str(r.randint(1, hi)) for _ in range(n - i)) for i in range(1, n)), *(f'{a} {b}' for a, b in r.sample(cap, m))])


bai('icpc24re-b', 5, 'Quy hoạch động trên tập con', '''
Có N thành phố, giữa hai thành phố bất kỳ đều có đường ray. Khoảng cách giữa thành phố i và thành phố j là D_ij.
Chính phủ muốn mở vài tuyến tàu. Mỗi tuyến đi qua từ 2 đến K thành phố khác nhau theo một thứ tự nào đó, chi phí bằng tổng khoảng cách giữa các thành phố liên tiếp trên tuyến.
Có M cặp thành phố quan trọng. Với mỗi cặp, phải có ít nhất một tuyến đi qua cả hai thành phố của cặp đó.
Tìm tổng chi phí nhỏ nhất. Đề gốc yêu cầu in thêm các tuyến tàu.
Vào: dòng đầu là N, K và M; N - 1 dòng tiếp theo, dòng thứ i gồm N - i số là khoảng cách từ thành phố i tới các thành phố i + 1, i + 2, ..., N; M dòng cuối, mỗi dòng là một cặp thành phố quan trọng, các cặp đều khác nhau.
Ra: tổng chi phí nhỏ nhất.
Giới hạn: 2 ≤ K ≤ N ≤ 9, 1 ≤ M ≤ 7, 1 ≤ D_ij ≤ 1000.
''', '''
VO_CUC = 10 ** 9
n, k, m = map(int, input().split())
d = [[0] * n for _ in range(n)]
for i in range(n - 1):
    for j, x in enumerate(map(int, input().split()), i + 1):
        d[i][j] = d[j][i] = x
cap = []
for _ in range(m):
    u, v = map(int, input().split())
    cap.append(1 << (u - 1) | 1 << (v - 1))

# ngan[tap][j]: chi phí nhỏ nhất của tuyến đi qua đúng các thành phố trong tap và kết thúc ở j
ngan = [[VO_CUC] * n for _ in range(2 ** n)]
for j in range(n):
    ngan[1 << j][j] = 0
re_nhat = {}  # các cặp được phục vụ -> chi phí nhỏ nhất của một tuyến
for tap in range(1, 2 ** n):
    if tap.bit_count() > k:
        continue
    for j in range(n):
        if ngan[tap][j] < VO_CUC:
            for x in range(n):
                if not tap >> x & 1:
                    moi = tap | 1 << x
                    ngan[moi][x] = min(ngan[moi][x], ngan[tap][j] + d[j][x])
    phu = sum(1 << i for i, c in enumerate(cap) if tap & c == c)
    re_nhat[phu] = min(re_nhat.get(phu, VO_CUC), *ngan[tap])

# tong[da]: chi phí nhỏ nhất để phục vụ các cặp trong da
tong = [0] + [VO_CUC] * (2 ** m - 1)
for da in range(2 ** m):
    for phu, gia in re_nhat.items():
        tong[da | phu] = min(tong[da | phu], tong[da] + gia)
print(tong[-1])
''', '''
Số thành phố và số cặp đều nhỏ nên có thể dùng một số nhị phân để ghi một tập hợp: bit thứ i bằng 1 nghĩa là có phần tử thứ i.
Trước hết, với mỗi tập thành phố, tìm tuyến rẻ nhất đi qua đúng các thành phố đó. Gọi ngan[tap][j] là chi phí nhỏ nhất khi kết thúc ở thành phố j, mỗi bước đi thêm tới một thành phố chưa có trong tập.
Với mỗi tập không quá K thành phố, biết ngay tuyến đó phục vụ được những cặp nào. Chỉ giữ lại chi phí nhỏ nhất cho mỗi nhóm cặp.
Cuối cùng ghép các tuyến lại: gọi tong[da] là chi phí nhỏ nhất để phục vụ các cặp trong da. Thêm một tuyến phục vụ nhóm phu thì được da | phu.
''', ['4 3 3\n4 9 7\n3 8\n5\n1 3\n2 4\n1 4', '3 2 2\n1 10\n1\n1 3\n2 3'], _tau, _tau2,
    an=[('2 2 1\n7\n1 2', 'Chỉ có hai thành phố.'), ('4 4 2\n1 20 20\n1 20\n1\n1 2\n3 4', 'Hai tuyến ngắn rẻ hơn một tuyến dài.'), ('4 4 3\n1 1 1\n9 9\n9\n2 3\n3 4\n2 4', 'Đi vòng qua thành phố khác thì rẻ hơn.')],
    lon=[(_tau(random.Random(3), 9, 7, 9, 1000), 'N, K và M lớn nhất.'), (_tau(random.Random(4), 9, 7, 5, 30), 'Mỗi tuyến chỉ qua tối đa năm thành phố.'), ('9 3 7\n' + '\n'.join(' '.join(['1000'] * i) for i in range(8, 0, -1)) + '\n1 2\n2 3\n1 3\n4 5\n5 6\n4 6\n7 8', 'Mọi khoảng cách đều lớn nhất.')],
    ten={'D': '[y for x in dong[1:dong[0][0]] for y in x]'}, ngoai=('i', 'j'))

bai('icpc24re-c', 4, 'Quy tắc nhân, giai thừa', '''
Trong lễ hội của trường có N lớp tham gia diễu hành, mỗi lớp cử đúng M học sinh. Tất cả học sinh đứng kín một khối gồm N hàng và M cột, mỗi ô một học sinh.
Để đội hình đa dạng, không được có hai học sinh cùng lớp đứng trong cùng một cột.
Có bao nhiêu cách xếp? Hai cách khác nhau nếu có ít nhất một ô mà học sinh đứng ở đó khác nhau.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm N và M.
Ra: với mỗi câu hỏi, in số dư khi chia số cách xếp cho 1000000007.
Giới hạn: 1 ≤ T ≤ 100, 1 ≤ N, M ≤ 10000.
''', '''
MOD = 10 ** 9 + 7
t = int(input())
hoi = [tuple(map(int, input().split())) for _ in range(t)]
gt = [1]  # gt[i] là số dư của i!
for i in range(1, max(map(max, hoi)) + 1):
    gt.append(gt[-1] * i % MOD)
for n, m in hoi:
    print(pow(gt[m], n, MOD) * pow(gt[n], m, MOD) % MOD)
''', '''
Mỗi cột có N ô và có N lớp, không lớp nào có hai học sinh trong một cột. Vậy mỗi cột có đúng một học sinh của mỗi lớp.
Với một lớp, M học sinh đứng ở M cột khác nhau: có M! cách chia. Có N lớp nên được (M!)^N cách.
Khi đã biết ai đứng ở cột nào, N học sinh trong một cột xếp vào N hàng theo N! cách. Có M cột nên được (N!)^M cách.
Nhân lại: (M!)^N x (N!)^M. Tính sẵn giai thừa theo số dư, lũy thừa thì dùng pow(a, b, MOD).
''', ['3\n1 3\n3 2\n2 3', '1\n4 2'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *('{} {}'.format(*r.choice([(1, 1), (1, 2), (2, 1), (1, 5), (5, 1), (2, 2), (2, 3), (3, 2), (1, 6), (4, 1)])) for _ in range(t))]),
    lambda t: [_dem_lop(*x) for x in dong(t)[1:]], an=[('2\n1 1\n2 2', 'Các trường hợp nhỏ nhất.')], lon=[('100\n10000 10000\n' + '\n'.join(f'{i * 97 + 1} {10000 - i * 13}' for i in range(98)) + '\n1 9999', 'T, N và M lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]', 'M': '[x[1] for x in dong[1:]]'})


@cache
def _dem_lop(n, m):
    dem = 0
    for p in permutations(range(n * m)):
        dem += all(len({p[i * m + j] // m for i in range(n)}) == n for j in range(m))
    return dem % 1000000007


@cache
def _hv_dep(n):
    ds = defaultdict(list)
    for p in permutations(range(1, n + 1)):
        f = sum(sorted(p[i:j]) == list(range(1, j - i + 1)) for i in range(n) for j in range(i + 1, n + 1))
        ds[f].append(p)
    return ds[max(ds)]


bai('icpc24re-d', 5, 'Tìm phần tử thứ K, số nhị phân', '''
Một dãy gồm M số được gọi là hoán vị nếu nó chứa đủ các số từ 1 đến M, mỗi số đúng một lần, theo thứ tự bất kỳ.
Với một hoán vị P gồm N số, gọi F(P) là số đoạn liên tiếp của P mà bản thân đoạn đó cũng là một hoán vị. Ví dụ P = 5 3 1 4 2 có F(P) = 3, đó là các đoạn: 1; 3 1 4 2; và cả dãy.
Một hoán vị gồm N số được gọi là xuất sắc nếu F(P) lớn nhất so với mọi hoán vị gồm N số.
Xếp các hoán vị xuất sắc theo thứ tự từ điển (so sánh số đầu tiên trước, nếu bằng nhau thì so sánh số tiếp theo). Hãy in hoán vị thứ K.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm N và K. Luôn có hoán vị xuất sắc thứ K.
Ra: với mỗi câu hỏi, in hoán vị tìm được trên một dòng.
Giới hạn: 1 ≤ T ≤ 20, N ≥ 1, tổng các số N không quá 600, 1 ≤ K ≤ 10^18.
''', '''
t = int(input())
for _ in range(t):
    n, k = map(int, input().split())
    k -= 1
    # Bit thứ x - 2 của k cho biết số x nằm bên trái số 1
    trai = [x for x in range(n, 1, -1) if k >> (x - 2) & 1]
    phai = [x for x in range(2, n + 1) if not k >> (x - 2) & 1]
    print(*trai, 1, *phai)
''', '''
Với mỗi độ dài M, có nhiều nhất một đoạn là hoán vị của các số từ 1 đến M, vì mọi đoạn như vậy đều phải chứa đúng các số từ 1 đến M. Vậy F(P) không quá N.
Muốn F(P) = N thì các số từ 1 đến M phải đứng liền nhau với mọi M. Nghĩa là bắt đầu từ số 1, lần lượt đặt số 2, 3, 4, ... vào ngay bên trái hoặc ngay bên phải khối đã có.
Do đó hoán vị xuất sắc gồm: các số bên trái giảm dần, rồi số 1, rồi các số bên phải tăng dần. Mỗi số từ 2 đến N chọn một trong hai bên nên có 2 mũ (N - 1) hoán vị.
So sánh thứ tự từ điển: hoán vị nào có số lớn nhất ở bên trái lớn hơn thì đứng sau. Vậy coi việc số x nằm bên trái là bit thứ x - 2 của một số nhị phân, thứ tự các hoán vị chính là thứ tự các số nhị phân. Hoán vị thứ K ứng với số K - 1.
''', ['3\n3 3\n5 1\n5 11', '1\n1 1'], lambda r: '\n'.join([str(t := r.randint(1, 4)), *(f'{(n := r.randint(1, 6))} {r.randint(1, 2 ** (n - 1))}' for _ in range(t))]),
    lambda t: [' '.join(map(str, _hv_dep(n)[k - 1])) for n, k in dong(t)[1:]], an=[('2\n2 1\n2 2', 'Cả hai hoán vị đều xuất sắc.'), ('2\n6 32\n4 8', 'Hoán vị cuối cùng.')],
    lon=[('2\n500 1000000000000000000\n100 999999999999999999', 'N và K lớn nhất.'), ('20\n' + '\n'.join(f'{i + 20} {2 ** (i + 18) + i * i}' for i in range(20)), 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]', 'K': '[x[1] for x in dong[1:]]'}, ngoai=('M', 'P'))


def _viet2(t):
    d, kq = t.split('\n'), []
    for n, s, a in zip(d[1::3], d[2::3], d[3::3]):
        n = int(n)
        # Xét các băng giấy theo số ô trống tăng dần
        gia = {}
        for o in sorted(map(''.join, product('.' + a, repeat=n)), key=lambda x: x.count('.')):
            if s in o:
                gia[o] = -1
            else:
                gia[o] = max((-gia[o[:i] + x + o[i + 1:]] for i in range(n) if o[i] == '.' for x in a), default=0)
        kq.append(['Oh no!', 'Bash', 'Chikapu'][gia['.' * n]])
    return kq


def _viet3(r):
    ra = [str(t := r.randint(1, 3))]
    for _ in range(t):
        a = ''.join(r.sample('abc', r.choice([1, 2, 2])))
        while True:
            s = ''.join(r.choice(r.choice([a, a, a, 'abc'])) for _ in range(r.choice([1, 2, 2, 3])))
            if not any(x * 3 in s for x in 'abc'):
                break
        ra += [str(r.randint(1, 5)), s, a]
    return '\n'.join(ra)


bai('icpc24re-e', 5, 'Trò chơi, thử mọi nước đi có nhớ', '''
Bash và Chikapu chơi trên một băng giấy gồm N ô trống. Hai bạn thống nhất trước một xâu S, trong đó không có ba chữ cái liên tiếp giống nhau, và một xâu A gồm các chữ cái được phép dùng.
Hai bạn thay phiên nhau, Bash đi trước. Mỗi lượt phải viết một chữ cái có trong A vào một ô còn trống. Nếu sau lượt đó có các ô liên tiếp tạo thành xâu S thì người vừa viết thắng. Nếu hết ô trống mà chưa ai thắng thì hòa.
Cả hai đều chơi hay nhất có thể: thắng được thì thắng, không thì cố hòa. Kết quả thế nào? Trong đề gốc, băng giấy dài hơn nhiều và phải tìm quy luật.
Vào: dòng đầu là số ván T. Mỗi ván gồm ba dòng: số N, xâu S và xâu A.
Ra: với mỗi ván, in Bash nếu Bash thắng, Chikapu nếu Chikapu thắng, Oh no! nếu hòa.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ N ≤ 7, các xâu gồm chữ cái thường, xâu S có từ 1 đến 7 ký tự, xâu A có 1 hoặc 2 chữ cái khác nhau.
''', '''
from functools import cache

t = int(input())
for _ in range(t):
    n = int(input())
    s = input()
    a = input()

    @cache
    def ket_qua(o):
        """1 nếu người tới lượt thắng, 0 nếu hòa, -1 nếu thua."""
        tot = -1
        con_trong = False
        for i in range(n):
            if o[i] == '.':
                con_trong = True
                for x in a:
                    moi = o[:i] + x + o[i + 1:]
                    if s in moi:
                        return 1
                    tot = max(tot, -ket_qua(moi))
        return tot if con_trong else 0

    kq = ket_qua('.' * n)
    if kq == 1:
        print('Bash')
    elif kq == -1:
        print('Chikapu')
    else:
        print('Oh no!')
''', '''
Băng giấy ngắn nên có thể thử mọi nước đi. Biểu diễn băng giấy bằng một xâu, dấu chấm là ô còn trống.
Gọi ket_qua(o) là kết quả tốt nhất của người tới lượt khi băng giấy đang là o: 1 là thắng, 0 là hòa, -1 là thua.
Thử viết từng chữ cái vào từng ô trống. Nếu tạo ra xâu S thì thắng ngay. Nếu không thì tới lượt đối thủ, kết quả của đối thủ là x thì kết quả của mình là -x. Lấy kết quả lớn nhất.
Cùng một băng giấy có thể tới được theo nhiều thứ tự viết, nên cần nhớ lại kết quả đã tính. Mỗi ô có nhiều nhất 3 trạng thái nên chỉ có 3 mũ 7 = 2187 băng giấy khác nhau.
''', ['4\n7\nq\nzq\n5\nzz\nz\n5\nzz\nzy\n3\nabca\nab', '1\n1\ncc\nc'], _viet3, _viet2,
    an=[('3\n1\na\na\n1\na\nb\n2\naa\na', 'Các trường hợp nhỏ nhất.'), ('1\n7\naba\nab', 'Bash có cách buộc Chikapu phải giúp mình.'), ('2\n6\naba\nab\n4\nabab\nab', 'Không ai buộc được đối thủ thua.')],
    lon=[('5\n7\nabbabba\nab\n7\nbab\nba\n7\naabb\nab\n7\nqwq\nqe\n7\naa\na', 'T, N và độ dài xâu S lớn nhất.')],
    ten={'N': '[int(x[0]) for x in dong[1::3]]'}, ngoai=('S', 'A'))


def _fizz2(t):
    kq = []
    for x in t.split('\n')[1:]:
        n, mong = x.split()
        n = int(n)

        def chay(a, b):
            return ('fizz' * (n % a == 0) + 'buzz' * (n % b == 0)) or str(n)
        kq.append(next((f'{a} {b}' for a in range(1, n + 3) for b in range(a + 1, n + 5) if chay(a, b) == mong), '-1 -1'))
    return kq


bai('icpc24re-f', 5, 'Duyệt các ước', '''
Một chương trình FizzBuzz đọc ba số nguyên dương N, A, B (với A < B) rồi in ra:
fizzbuzz nếu N chia hết cho cả A và B;
fizz nếu N chia hết cho A mà không chia hết cho B;
buzz nếu N chia hết cho B mà không chia hết cho A;
chính số N nếu N không chia hết cho cả A và B.
MofK soạn dữ liệu nhưng làm mất hai số A và B, chỉ còn số N và kết quả mong muốn. Hãy tìm A và B phù hợp.
Đề gốc nhận mọi cặp số. Bản này yêu cầu cặp có A nhỏ nhất, nếu có nhiều cặp như vậy thì lấy B nhỏ nhất.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm số N và kết quả mong muốn: fizz, buzz, fizzbuzz hoặc chính số N.
Ra: với mỗi câu hỏi, in A và B, hoặc in -1 -1 nếu không có cặp nào.
Giới hạn: 1 ≤ T ≤ 20, 1 ≤ N ≤ 10^9, 1 ≤ A < B.
''', '''
def tim(n, dau, chia_het):
    """Số nhỏ nhất từ dau trở lên là ước của n (hoặc không phải là ước), 0 nếu không có."""
    if not chia_het:
        while n % dau == 0:
            dau += 1
        return dau
    uoc = [n]
    i = 1
    while i * i <= n:
        if n % i == 0:
            uoc += [i, n // i]
        i += 1
    return min((x for x in uoc if x >= dau), default=0)

t = int(input())
for _ in range(t):
    n, mong = input().split()
    n = int(n)
    a = tim(n, 1, 'fizz' in mong)
    b = tim(n, a + 1, 'buzz' in mong)
    if b == 0:
        print(-1, -1)
    else:
        print(a, b)
''', '''
Kết quả mong muốn cho biết A có phải là ước của N không (có chữ fizz) và B có phải là ước của N không (có chữ buzz).
Hai điều kiện này không phụ thuộc nhau, ngoài việc A < B. Vậy chọn A nhỏ nhất thỏa mãn trước, rồi chọn B nhỏ nhất lớn hơn A.
Chọn A nhỏ nhất luôn an toàn: nếu có cặp (A, B) phù hợp thì thay A bằng số nhỏ hơn vẫn phù hợp.
Tìm số nhỏ nhất không phải là ước thì chỉ cần thử vài số, vì N không quá 10^9 không thể chia hết cho quá nhiều số liên tiếp. Tìm ước nhỏ nhất từ một mốc trở lên thì liệt kê các ước bằng cách thử tới căn bậc hai của N.
''', ['5\n10 fizz\n10 buzz\n10 fizzbuzz\n10 10\n2 buzz', '1\n9 fizzbuzz'], lambda r: '\n'.join([str(t := r.randint(1, 5)), *(f"{(n := r.choice([r.randint(1, 5), r.randint(1, 60)]))} {r.choice(['fizz', 'buzz', 'fizzbuzz', n])}" for _ in range(t))]), _fizz2,
    an=[('4\n1 fizz\n1 buzz\n1 fizzbuzz\n1 1', 'N bằng 1.'), ('3\n12 buzz\n12 12\n6 buzz', 'N có nhiều ước nhỏ.'), ('2\n49 buzz\n49 fizzbuzz', 'N là bình phương của một số nguyên tố.')],
    lon=[('20\n' + '\n'.join(f'{x} {y}' for x in (1000000000, 999999937, 735134400, 999950884, 698377681) for y in ('fizz', 'buzz', 'fizzbuzz', x)), 'T và N lớn nhất.')],
    ten={'N': '[int(x[0]) for x in dong[1:]]'}, ngoai=('A', 'B'))

bai('icpc24re-g', 4, 'Sắp xếp', '''
Một bài hát gồm N nốt nhạc, nốt thứ i có cao độ A_i. Quãng giọng của bài hát là hiệu giữa cao độ lớn nhất và cao độ nhỏ nhất.
Hôm nay Adobo bị khàn tiếng nên quyết định bỏ qua đúng một nốt nhạc, sao cho quãng giọng của các nốt còn lại nhỏ nhất.
Hãy tính quãng giọng nhỏ nhất đó.
Vào: dòng đầu là số bài hát T. Mỗi bài gồm hai dòng: dòng đầu là số N, dòng sau gồm N số A_i.
Ra: với mỗi bài hát, in quãng giọng nhỏ nhất trên một dòng.
Giới hạn: 1 ≤ T ≤ 100, 2 ≤ N ≤ 100, 1 ≤ A_i ≤ 100.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    a = sorted(map(int, input().split()))
    print(min(a[-1] - a[1], a[-2] - a[0]))
''', '''
Quãng giọng chỉ phụ thuộc vào nốt cao nhất và nốt thấp nhất. Bỏ một nốt ở giữa thì không có gì thay đổi.
Vậy chỉ nên bỏ nốt cao nhất hoặc nốt thấp nhất.
Sắp xếp các cao độ tăng dần. Bỏ nốt thấp nhất thì còn từ a[1] tới a[-1], bỏ nốt cao nhất thì còn từ a[0] tới a[-2]. Lấy hiệu nhỏ hơn.
''', ['2\n4\n6 2 7 9\n3\n5 5 8', '1\n2\n40 1'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(2, 6))}\n{' '.join(str(r.randint(1, r.choice([5, 30]))) for _ in range(n))}" for _ in range(t))]),
    lambda t: [min(max(b) - min(b) for i in range(len(a)) for b in [a[:i] + a[i + 1:]]) for a in dong(t)[2::2]],
    an=[('2\n5\n3 3 3 3 3\n5\n1 1 4 9 9', 'Nốt cao nhất hoặc thấp nhất xuất hiện nhiều lần.')], lon=[(['100\n', '\n'.join(f"100\n{' '.join(str((i * j * 37 + j) % (100 - i // 2) + 1) for j in range(100))}" for i in range(100))], 'T và N lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})


def _bam2(t):
    d, i, kq = t.split('\n'), 1, []
    while i < len(d):
        n, m = so(d[i])
        khoa = d[i + 1]
        i += 2
        hop = []
        for s in product((0, 1), repeat=n):
            h = 0
            for x, c in zip(s, khoa):
                moi = (2 * h + x) % m
                if '<=>'[(moi <= h) + (moi < h)] != c:
                    break
                h = moi
            else:
                hop.append(s)
        kq.append(''.join('?' if len(set(c)) > 1 else str(c[0]) for c in zip(*hop)) if hop else 'impossible')
    return kq


def _bam(r):
    ra = [str(t := r.randint(1, 3))]
    for _ in range(t):
        n, m = r.randint(1, 8), r.randint(3, r.choice([4, 12]))
        h, khoa = 0, ''
        for _ in range(n):
            moi = (2 * h + r.randint(0, 1)) % m
            khoa += '<=>'[(moi <= h) + (moi < h)]
            h = moi
        if r.random() < 0.25:
            khoa = ''.join(r.choice('<=>') for _ in range(n))
        ra += [f'{n} {m}', khoa]
    return '\n'.join(ra)


def _bam3(n, m, seed):
    r = random.Random(seed)
    h, khoa = 0, ''
    for i in range(n):
        moi = (2 * h + (r.randint(0, 1) if i else 1)) % m
        khoa += '<=>'[(moi <= h) + (moi < h)]
        h = moi
    return f'{n} {m}\n{khoa}'


bai('icpc24re-h', 5, 'Quy hoạch động theo hai chiều', '''
Một tin nhắn là xâu S gồm N ký tự 0 và 1. Người gửi chọn số M rồi tính dãy số H như sau: H_0 = 0, và với mỗi i từ 1 đến N, H_i là số dư khi chia 2 x H_(i - 1) + S_i cho M.
Người gửi còn tạo một xâu khóa gồm N ký tự: ký tự thứ i là < nếu H_(i - 1) < H_i, là = nếu hai số bằng nhau, là > nếu H_(i - 1) > H_i.
Người nhận chỉ nhận được số M và xâu khóa. Có thể có nhiều tin nhắn S cùng phù hợp với xâu khóa này. Với mỗi vị trí i, hãy cho biết S_i có chắc chắn là 0, chắc chắn là 1, hay chưa biết được.
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm hai dòng: dòng đầu là N và M, dòng sau là xâu khóa.
Ra: với mỗi bộ dữ liệu, in một xâu gồm N ký tự: 0 nếu chắc chắn là 0, 1 nếu chắc chắn là 1, ? nếu chưa biết được. Nếu không có tin nhắn nào phù hợp thì in impossible.
Giới hạn: 1 ≤ T ≤ 20, N ≥ 1, tổng các số N không quá 500, 3 ≤ M ≤ 100.
''', '''
def buoc(h, s, dau):
    """Giá trị tiếp theo sau h khi nhận ký tự s, hoặc -1 nếu không đúng với dấu trong khóa."""
    moi = (2 * h + s) % m
    dung = {'<': h < moi, '=': h == moi, '>': h > moi}
    return moi if dung[dau] else -1

t = int(input())
for _ in range(t):
    n, m = map(int, input().split())
    khoa = input()
    # toi[i]: các giá trị có thể có của H_i khi chỉ xét i ký tự đầu của khóa
    toi = [{0}]
    for dau in khoa:
        toi.append({buoc(h, s, dau) for h in toi[-1] for s in (0, 1)} - {-1})
    if not toi[-1]:
        print('impossible')
        continue

    # Đi ngược lại, chỉ giữ những giá trị còn đi tiếp được tới cuối
    kq = []
    con = toi[-1]
    for i in range(n - 1, -1, -1):
        duoc = [(h, s) for h in toi[i] for s in (0, 1) if buoc(h, s, khoa[i]) in con]
        con = {h for h, s in duoc}
        ky_tu = {s for h, s in duoc}
        kq.append('?' if len(ky_tu) == 2 else str(*ky_tu))
    print(''.join(reversed(kq)))
''', '''
H chỉ nhận các giá trị từ 0 đến M - 1. Đi từ trái sang phải, giữ lại tập các giá trị mà H_i có thể nhận: với mỗi giá trị cũ, thử hai ký tự 0 và 1 rồi giữ những kết quả đúng với dấu trong khóa.
Nếu sau ký tự cuối cùng tập này không còn giá trị nào thì không có tin nhắn phù hợp.
Nhưng một giá trị đi tới được ở giữa chừng có thể không đi tiếp được tới cuối. Vì vậy cần đi ngược lại từ cuối, chỉ giữ những giá trị còn dẫn tới một kết quả hợp lệ.
Khi đi ngược qua vị trí i, xem những cặp (giá trị trước, ký tự) nào còn dùng được. Nếu cả hai ký tự 0 và 1 đều xuất hiện thì in ?, không thì in ký tự duy nhất đó.
''', ['3\n4 5\n<<><\n3 7\n==<\n2 9\n>=', '1\n1 3\n='], _bam, _bam2,
    an=[('2\n3 4\n<><\n5 4\n<<>=<', 'Giá trị quay về 0.'), ('2\n4 3\n<<==\n6 3\n<<==><', 'Dấu bằng khi H bằng M - 1.')],
    lon=[('3\n' + '\n'.join([_bam3(300, 100, 3), _bam3(150, 97, 4), _bam3(50, 64, 5)]), 'N và M lớn nhất.'), ('20\n' + '\n'.join(_bam3(20, i + 3, i) for i in range(20)), 'T lớn nhất.')],
    ten={'N': '[int(x[0]) for x in dong[1::2]]', 'M': '[int(x[1]) for x in dong[1::2]]'}, ngoai=('S', 'H', 'i'))

_NT = [p for p in range(2, 1000) if all(p % q for q in range(2, p))]


def _tien2(t):
    kq = []
    for p in dong(t)[2::2]:
        tich = 1
        for x in p:
            tich *= x
        gioi = len(p) * tich
        duoc = [True] + [False] * gioi
        for x in p:
            for i in range(tich // x, gioi + 1):
                duoc[i] |= duoc[i - tich // x]
        kq.append(duoc.count(False) % 998244353)
    return kq


bai('icpc24re-i', 5, 'Số học, tìm công thức', '''
Vương quốc Inversland phát hành N loại tiền. Loại thứ i có giá trị 1 / P_i đồng, với P_1, P_2, ..., P_N là các số nguyên tố khác nhau.
Với những loại tiền này, có những số tiền chỉ trả được khi người nhận phải trả lại tiền thừa. Ví dụ với hai loại 1/3 và 1/5 đồng, muốn trả 7/15 đồng thì phải đưa hai tờ 1/3 rồi nhận lại một tờ 1/5. Còn 8/15 đồng thì trả được ngay bằng một tờ 1/3 và một tờ 1/5.
Hãy đếm những số tiền lớn hơn 0 trả được khi có trả lại tiền thừa, nhưng không thể trả được nếu không có trả lại.
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm hai dòng: dòng đầu là số N, dòng sau gồm N số P_i.
Ra: với mỗi bộ dữ liệu, in số dư khi chia kết quả cho 998244353.
Giới hạn: 1 ≤ T ≤ 20, N ≥ 2, tổng các số N không quá 3000, 2 ≤ P_i ≤ 998244341.
''', '''
MOD = 998244353
t = int(input())
for _ in range(t):
    n = int(input())
    p = list(map(int, input().split()))
    tich = 1
    for x in p:
        tich = tich * x % MOD
    # Tổng của tich / x với mọi x trong p
    tong = sum(tich * pow(x, -1, MOD) for x in p)
    print(((n - 1) * tich - tong + 1) * pow(2, -1, MOD) % MOD)
''', '''
Gọi Q là tích của tất cả các P_i. Mỗi tờ tiền loại i bằng Q / P_i phần nhỏ, mỗi phần nhỏ là 1 / Q đồng. Khi có trả lại tiền thừa thì trả được mọi số nguyên phần nhỏ.
Vậy cần đếm: có bao nhiêu số nguyên dương không viết được thành tổng của các số Q / P_i (mỗi số dùng nhiều lần)?
Với hai số A và B nguyên tố cùng nhau, đây là bài toán quen thuộc: số lớn nhất không viết được là A x B - A - B, và đúng một nửa các số từ 0 đến đó không viết được.
Với nhiều loại tiền cũng có tính chất tương tự: số lớn nhất không viết được là L = (N - 1) x Q - (tổng các Q / P_i), và có (L + 1) / 2 số không viết được. Hãy kiểm tra bằng chương trình với các số nguyên tố nhỏ. Phép chia theo số dư là nhân với nghịch đảo.
''', ['2\n2\n2 7\n3\n3 2 5', '1\n2\n11 3'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(2, 4))}\n{' '.join(map(str, r.sample(_NT[:4 if n > 3 else 5 if n > 2 else 8], n)))}" for _ in range(t))]), _tien2,
    an=[('1\n2\n2 3', 'Hai số nguyên tố nhỏ nhất.'), ('1\n4\n7 5 3 2', 'Bốn loại tiền.')],
    lon=[('2\n2000\n' + ' '.join(map(str, [p for p in range(3, 17400, 2) if all(p % q for q in range(3, int(p ** 0.5) + 1, 2))][:1999])) + ' 998244341\n1000\n' + ' '.join(map(str, [p for p in range(100001, 112000, 2) if all(p % q for q in range(3, int(p ** 0.5) + 1, 2))][:1000])), 'N và P_i lớn nhất.'), ('20\n' + '\n'.join(f'3\n{_NT[i]} {_NT[i + 40]} {_NT[i + 99]}' for i in range(20)), 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'P': '[y for x in dong[2::2] for y in x]'}, ngoai=('Q', 'L', 'A', 'B'))


def _giao2(t):
    (n, _), *c = dong(t)
    d = [[10 ** 10] * (n + 1) for _ in range(n + 1)]
    for u, v, w in c:
        d[u][v] = d[v][u] = min(d[u][v], w)
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                d[i][j] = min(d[i][j], max(d[i][k], d[k][j]))
    return max(sum(d[a][b] for a, b in zip(p, p[1:])) for p in permutations(range(1, n + 1)))


def _giao(r):
    n = r.randint(2, 6)
    hi = r.choice([3, 20])
    canh = [(i, r.randint(1, i - 1)) for i in range(2, n + 1)] + [r.sample(range(1, n + 1), 2) for _ in range(r.randint(0, 5))]
    r.shuffle(canh)
    return '\n'.join([f'{n} {len(canh)}', *(f'{a} {b} {r.randint(1, hi)}' for a, b in canh)])


bai('icpc24re-j', 5, 'Cây khung nhỏ nhất, tham lam', '''
Thành phố có N giao lộ và M con đường hai chiều, con đường thứ i nối giao lộ U_i với giao lộ V_i và dài W_i km. Từ giao lộ nào cũng đi được tới mọi giao lộ khác.
Một gói hàng phải lần lượt có mặt ở cả N giao lộ, mỗi giao lộ đúng một lần. Tahp chọn thứ tự các giao lộ: P_1, P_2, ..., P_N. Ngày thứ i, gói hàng được chuyển từ P_i tới P_(i + 1), và Mei chọn đường đi cho ngày đó (có thể đi ngang qua các giao lộ khác).
Độ rủi ro của một ngày là độ dài của con đường dài nhất mà Mei đi qua. Độ rủi ro của cả lịch trình là tổng độ rủi ro của các ngày. Mei luôn chọn đường đi để độ rủi ro nhỏ nhất, còn Tahp chọn thứ tự để độ rủi ro lớn nhất.
Hãy tính độ rủi ro của lịch trình. Đề gốc yêu cầu in thêm thứ tự các giao lộ.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm U_i, V_i và W_i.
Ra: độ rủi ro của lịch trình.
Giới hạn: 2 ≤ N ≤ 5000, 1 ≤ M ≤ 8000, 1 ≤ W_i ≤ 10^9.
''', '''
n, m = map(int, input().split())
duong = []
for _ in range(m):
    u, v, w = map(int, input().split())
    duong.append((w, u, v))
duong.sort()

cha = list(range(n + 1))
so = [1] * (n + 1)

def goc(x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x

lon = 1    # số giao lộ của nhóm đông nhất khi chỉ dùng các đường đã xét
truoc = 0  # độ dài của đường vừa xét
tong = 0
for w, u, v in duong:
    # Số ngày nhiều nhất phải đi từ nhóm này sang nhóm khác
    ngay = min(n - 1, 2 * (n - lon))
    tong += (w - truoc) * ngay
    truoc = w
    u, v = goc(u), goc(v)
    if u != v:
        cha[u] = v
        so[v] += so[u]
        lon = max(lon, so[v])
print(tong)
''', '''
Mei muốn con đường dài nhất trên đường đi ngắn nhất có thể. Xét một mốc w: nếu chỉ dùng các con đường ngắn hơn w thì các giao lộ chia thành nhiều nhóm. Ngày nào phải đi từ nhóm này sang nhóm khác thì độ rủi ro ít nhất là w.
Vậy tổng độ rủi ro bằng tổng, với mỗi mốc w = 1, 2, 3, ..., của số ngày phải đi sang nhóm khác.
Tahp muốn số ngày này nhiều nhất. Nếu nhóm đông nhất có c giao lộ thì các giao lộ khác chỉ có N - c cái, mỗi cái xen vào giữa tạo ra nhiều nhất hai ngày đi sang nhóm khác. Vậy nhiều nhất là min(N - 1, 2 x (N - c)) ngày.
Có một thứ tự đạt được số lớn nhất ở mọi mốc cùng lúc. Vì vậy chỉ cần thêm các con đường từ ngắn tới dài, gộp nhóm, theo dõi nhóm đông nhất và cộng dồn. Các mốc nằm giữa hai độ dài liên tiếp cho kết quả giống nhau nên nhân luôn với độ chênh lệch.
''', ['4 4\n1 2 5\n2 3 1\n3 4 1\n4 2 8', '3 3\n1 2 7\n2 3 4\n1 3 9'], _giao, _giao2,
    an=[('2 1\n2 1 1000000000', 'Chỉ có hai giao lộ.'), ('6 5\n1 2 1\n1 3 1\n1 4 1\n1 5 1\n5 6 10', 'Một nhóm rất đông và một giao lộ ở xa.')],
    lon=[(['5000 8000\n', T(3, 5000, 0, [1, 1000000000]), '\n', E(4, 5000, 3001, [1, 1000000000])], 'N và M lớn nhất.'), (['5000 4999\n', T(5, 5000, 3, [1, 100])], 'Các con đường tạo thành cây rất cao.')],
    ten={'W': '[x[2] for x in dong[1:]]'}, ngoai=('P', 'U', 'V'))


bai('icpc24re-k', 5, 'Nhận xét để thu hẹp phạm vi thử', '''
Cinderella phải chạy qua N hành lang nối tiếp nhau để thoát khỏi mê cung, hành lang thứ i dài A_i mét. Trước khi chạy, cô chọn một số nguyên dương M và giữ nguyên số này suốt quãng đường.
Mỗi giây, cô lướt đi đúng M mét. Nếu trong một giây nào đó cô chạm cuối hành lang khi chưa lướt đủ M mét thì cô phải dừng ở đó và mất thêm một giây để lấy lại thăng bằng. Tới cuối hành lang (và đã lấy lại thăng bằng nếu cần) thì cô rẽ sang hành lang tiếp theo, không tốn thời gian.
Hỏi cô thoát ra nhanh nhất sau bao nhiêu giây?
Vào: dòng đầu là số mê cung T. Mỗi mê cung gồm hai dòng: dòng đầu là số N, dòng sau gồm N số A_i.
Ra: với mỗi mê cung, in số giây ít nhất.
Giới hạn: 1 ≤ T ≤ 20, N ≥ 1, tổng các số N không quá 700, 1 ≤ A_i ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    a = list(map(int, input().split()))
    nhanh = 2 * n  # chọn m rất lớn thì mỗi hành lang mất 2 giây
    for m in set(a):
        nhanh = min(nhanh, sum(x // m + 2 * (x % m > 0) for x in a))
    print(nhanh)
''', '''
Với hành lang dài x: nếu x chia hết cho M thì mất x / M giây. Nếu không thì mất x // M giây lướt trọn vẹn, thêm một giây lướt chưa đủ và một giây lấy lại thăng bằng, tổng cộng x // M + 2.
Chọn M lớn hơn mọi hành lang thì mỗi hành lang mất đúng 2 giây, tổng là 2 x N. Khi nào thì tốt hơn được?
Phải có hành lang chỉ mất 1 giây. Điều đó chỉ xảy ra khi M bằng đúng độ dài của hành lang đó!
Vậy chỉ cần thử M là các số A_i khác nhau, cùng với trường hợp 2 x N giây. Mỗi giá trị của M tính trong N bước.
''', ['2\n5\n4 8 4 6 12\n3\n5 7 9', '1\n1\n100'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(1, 6))}\n{' '.join(str(r.randint(1, r.choice([6, 25]))) for _ in range(n))}" for _ in range(t))]),
    lambda t: [min(sum(ceil(x / m) + (x % m > 0) for x in a) for m in range(1, max(a) + 2)) for a in dong(t)[2::2]],
    an=[('2\n4\n1 1 1 1\n4\n1 9 17 25', 'Hành lang ngắn nhất.'), ('1\n4\n10 20 30 15', 'Nên chọn độ dài của một hành lang ở giữa.')],
    lon=[(['3\n400\n', R(3, 399, 1, 1000000000), ' 1000000000\n299\n', R(4, 299, 500, 1000), '\n1\n999999999'], 'N và A_i lớn nhất.'), (['20\n', X(20, '6\n12 18 6 24 7 12', '\n')], 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})


def _ga2(t):
    dau, *d = t.split('\n')
    s, _ = so(dau)
    co, kq = [], []
    for x in d:
        c, w, v = x.split()
        tau = int(w), int(v)
        if c == '+':
            co.append(tau)
        else:
            co.remove(tau)
        tot = None
        for p in permutations(co):
            chay = []
            for w, v in p:
                # Đầu tàu sau phải ở sau đuôi mọi tàu trước, lúc xuất phát và lúc tàu trước rời đường ray
                bd = max((max(b + Fraction(w2, v2), b + Fraction(s + w2, v2) - Fraction(s, v)) for b, w2, v2 in chay), default=Fraction(0))
                chay.append((bd, w, v))
            het = max((b + Fraction(s + w, v) for b, w, v in chay), default=Fraction(0))
            tot = het if tot is None else min(tot, het)
        kq.append(tot.numerator * pow(tot.denominator, -1, 998244353) % 998244353)
    return kq


def _ga(r, q=None, hi=9, s=None):
    q = q or r.randint(1, 7)
    ra, co = [f'{s or r.randint(1, 30)} {q}'], []
    for _ in range(q):
        if co and (r.random() < 0.4 or len(co) > 4 and hi < 10):
            x = co.pop(r.randrange(len(co)))
            ra.append('- {} {}'.format(*x))
        else:
            co.append((r.randint(1, hi), r.randint(1, hi)))
            ra.append('+ {} {}'.format(*co[-1]))
    return '\n'.join(ra)


bai('icpc24re-l', 5, 'Tìm công thức, hàng đợi ưu tiên', '''
Một đường ray thẳng dài S mét nối ga đầu với ga cuối. Dooby quản lý một danh sách đoàn tàu, lúc đầu chưa có đoàn nào. Mỗi ngày danh sách thay đổi một lần:
+ W V: thêm một đoàn tàu dài W mét, chạy đều với vận tốc V mét mỗi giờ.
- W V: bớt một đoàn tàu dài W mét, vận tốc V. Chắc chắn trong danh sách đang có đoàn tàu như vậy.
Sau khi danh sách thay đổi, tất cả các đoàn tàu trong danh sách lần lượt xuất phát từ ga đầu. Lúc xuất phát, đầu tàu ở đúng đầu đường ray. Một đoàn tàu tới ga cuối khi đuôi tàu ra khỏi đường ray, lúc đó nó được đưa ngay vào kho. Trên đường ray, hai đoàn tàu không được chồng lên nhau, nhưng được phép chạm nhau.
Dooby chọn thứ tự và giờ xuất phát để mọi đoàn tàu tới ga cuối sớm nhất. Hãy tính số giờ ít nhất của mỗi ngày, kể từ lúc đoàn đầu tiên xuất phát.
Kết quả là một phân số P / Q. Hãy in số nguyên không âm X nhỏ hơn 998244353 sao cho X x Q và P có cùng số dư khi chia cho 998244353. Nếu danh sách không có đoàn tàu nào thì in 0.
Vào: dòng đầu là S và số ngày N; N dòng tiếp theo, mỗi dòng là một thay đổi.
Ra: gồm N dòng, dòng thứ i là kết quả của ngày thứ i.
Giới hạn: 1 ≤ S ≤ 10^9, 1 ≤ N ≤ 250, 1 ≤ W, V ≤ 10^6.
''', '''
from collections import Counter
from heapq import heappush, heappop

MOD = 998244353
s, n = map(int, input().split())
dem = Counter()  # số đoàn tàu của mỗi vận tốc
hang = []
tong = 0  # tổng của w / v
for _ in range(n):
    dau, w, v = input().split()
    w, v = int(w), int(v)
    if dau == '+':
        tong += w * pow(v, -1, MOD)
        dem[v] += 1
        heappush(hang, v)
    else:
        tong -= w * pow(v, -1, MOD)
        dem[v] -= 1
    # Bỏ những vận tốc không còn đoàn tàu nào
    while hang and dem[hang[0]] == 0:
        heappop(hang)
    if hang:
        print((tong + s * pow(hang[0], -1, MOD)) % MOD)
    else:
        print(0)
''', '''
Xét hai đoàn tàu chạy liền nhau, đoàn i trước, đoàn j sau. Lúc đoàn j xuất phát, đuôi đoàn i phải ra khỏi đầu đường ray: mất W_i / V_i giờ. Nếu đoàn j nhanh hơn thì phải chờ thêm để không đuổi kịp trước cuối đường ray: chờ thêm S / V_i - S / V_j giờ.
Nếu cho các đoàn nhanh chạy trước, chậm chạy sau thì không bao giờ phải chờ thêm.
Khi đó tổng thời gian bằng tổng các W_i / V_i cộng với thời gian đoàn cuối cùng (chậm nhất) chạy hết đường ray, là S chia cho vận tốc nhỏ nhất. Không có cách nào nhanh hơn, vì đoàn chậm nhất chạy trước thì đoàn sau vẫn phải chờ nó.
Vậy mỗi ngày chỉ cần giữ tổng W / V theo số dư và biết vận tốc nhỏ nhất. Dùng hàng đợi ưu tiên, khi bớt tàu thì chỉ giảm số đếm, tới lúc vận tốc đó đứng đầu hàng mới bỏ đi.
''', ['12 5\n+ 4 6\n+ 1 3\n- 1 3\n+ 5 4\n+ 2 6', '5 2\n+ 3 1\n- 3 1'], _ga, _ga2,
    an=[('1 1\n+ 1 1', 'Đường ray ngắn nhất, chỉ có một ngày.'), ('10 4\n+ 2 5\n+ 7 5\n- 2 5\n- 7 5', 'Hai đoàn tàu cùng vận tốc.'), ('6 5\n+ 1 1\n+ 1 2\n- 1 1\n+ 1 3\n- 1 2', 'Đoàn tàu chậm nhất bị bớt đi.')],
    lon=[('1000000000 250\n+ 1000000 1000000\n' + _ga(random.Random(3), 249, 10 ** 6, 1).split('\n', 1)[1], 'S, N, W và V lớn nhất.'), ('999999999 250\n' + '\n'.join(f'+ {i} {126 - i}' for i in range(1, 126)) + '\n' + '\n'.join(f'- {126 - i} {i}' for i in range(1, 126)), 'Lần nào cũng bớt đoàn tàu chậm nhất.')],
    ten={'W': '[int(x[1]) for x in dong[1:]]', 'V': '[int(x[2]) for x in dong[1:]]', 'S': 'int(dong[0][0])', 'N': 'int(dong[0][1])'}, ngoai=('P', 'Q', 'X', 'i'))


def _duoc2(t):
    nk = [x.split() for x in t.split('\n')[1:]]
    for n in range(1, len(nk) + 2):
        for o in product('01', repeat=min(n, len(nk) + 1)):
            o, i = list(o), 0
            for thay, dat, huong in nk:
                if o[i] != thay:
                    break
                o[i] = dat
                i = (i + (1 if huong == '>' else -1)) % n
            else:
                return n


def _duoc(r, n=None, m=None, thuan=0.5):
    n = n or r.randint(1, 6)
    m = m or r.randint(1, 9)
    o, i, ra = [r.choice('01') for _ in range(n)], 0, [str(m)]
    huong = '>'
    for _ in range(m):
        if r.random() > thuan:
            huong = r.choice('<>')
        moi = r.choice('01')
        ra.append(f'{o[i]} {moi} {huong}')
        o[i] = moi
        i = (i + (1 if huong == '>' else -1)) % n
    return '\n'.join(ra)


bai('icpc24re-m', 5, 'Mô phỏng, thử từng khả năng', '''
Một mê cung gồm nhiều phòng xếp thành vòng tròn, bạn không biết có bao nhiêu phòng. Mỗi phòng có một ngọn đuốc đang cháy (1) hoặc đang tắt (0). Bạn chỉ nhìn thấy ngọn đuốc ở phòng mình đang đứng.
Ở mỗi bước, bạn nhìn ngọn đuốc, đặt lại trạng thái cho nó (có thể giữ nguyên), rồi đi sang phòng bên cạnh theo chiều kim đồng hồ (>) hoặc ngược chiều kim đồng hồ (<). Nếu vòng tròn chỉ có một phòng thì đi hướng nào cũng quay lại chính phòng đó.
Đề gốc là bài tương tác. Bản này cho sẵn nhật ký gồm M bước đi. Hãy tìm số phòng nhỏ nhất phù hợp với nhật ký, nghĩa là có thể chọn trạng thái ban đầu của các ngọn đuốc để mọi điều đã ghi đều đúng.
Vào: dòng đầu là số M; M dòng tiếp theo, mỗi dòng ghi một bước: trạng thái nhìn thấy, trạng thái đặt lại, và hướng đi.
Ra: số phòng nhỏ nhất. Nhật ký được ghi đúng nên luôn có số phòng phù hợp.
Giới hạn: 1 ≤ M ≤ 500.
''', '''
m = int(input())
nhat_ky = [input().split() for _ in range(m)]

def phu_hop(n):
    """Nhật ký có thể xảy ra với n phòng không?"""
    duoc = {}  # trạng thái của những phòng đã từng tới
    i = 0
    for thay, dat, huong in nhat_ky:
        if duoc.get(i, thay) != thay:
            return False
        duoc[i] = dat
        i = (i + (1 if huong == '>' else -1)) % n
    return True

n = 1
while not phu_hop(n):
    n += 1
print(n)
''', '''
Giả sử biết số phòng là N, có kiểm tra được nhật ký không? Đánh số các phòng từ 0 đến N - 1, bắt đầu ở phòng 0. Đi theo chiều kim đồng hồ thì cộng 1, ngược chiều thì trừ 1, rồi lấy số dư khi chia cho N.
Lần đầu tới một phòng thì nhìn thấy gì cũng được, vì trạng thái ban đầu chưa biết.
Tới lại một phòng cũ thì phải nhìn thấy đúng trạng thái đã đặt lần trước. Nếu khác thì N không phù hợp.
Vậy thử N = 1, 2, 3, ... tới khi phù hợp. Sau M bước, bạn đi tới nhiều nhất M + 1 phòng nên N không vượt quá M + 1.
''', ['4\n1 0 >\n1 1 >\n0 0 >\n1 1 <', '1\n0 0 <'], _duoc, _duoc2,
    an=[('3\n1 1 >\n1 1 >\n1 1 >', 'Có thể chỉ có một phòng.'), ('6\n0 1 >\n0 1 >\n0 1 >\n0 1 >\n0 1 >\n1 1 >', 'Đi hết một vòng rồi gặp lại ngọn đuốc đã đổi.'), ('4\n0 1 >\n0 0 <\n1 1 <\n1 0 >', 'Đi tới rồi quay lại.')],
    lon=[(_duoc(random.Random(3), 450, 500, 1), 'M lớn nhất, vòng tròn rất dài.'), ('500\n' + '\n'.join('0 1 >' for _ in range(499)) + '\n0 0 >', 'Chưa từng tới lại phòng cũ.'), (_duoc(random.Random(5), 23, 500, 0.9), 'Đi qua lại nhiều vòng.')], ngoai=('N',))
