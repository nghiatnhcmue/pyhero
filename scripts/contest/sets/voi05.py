"""VOI 2005."""
import math
from itertools import permutations

from kit import L, R, bai, dong, so


# ---------------------------------------------------------------- Phân đoạn
def _doan(r):
    n = r.randint(1, 9)
    return f"{n} {r.randint(1, n)}\n{' '.join(str(r.randint(-10, 10)) for _ in range(n))}"


def _doan2(t):
    n, k, *a = so(t)
    tot = [[sum(a[i:j]) for j in range(n + 1)] for i in range(n + 1)]
    f = [tot[0][j] if j else 10 ** 9 for j in range(n + 1)]
    for _ in range(k - 1):
        f = [min((max(f[i], tot[i][j]) for i in range(1, j)), default=10 ** 9) for j in range(n + 1)]
    return f[n]


bai('voi05-a', 5, 'Chặt nhị phân kết hợp quy hoạch động', '''
Cho dãy N số nguyên, có thể có số âm. Cắt dãy thành đúng K đoạn liên tiếp, đoạn nào cũng có ít nhất một số. Gọi M là tổng của đoạn có tổng lớn nhất. Hãy cắt sao cho M nhỏ nhất.
Vào: dòng đầu là N và K; dòng hai là N số của dãy A.
Ra: giá trị nhỏ nhất của M.
Giới hạn: 1 ≤ K ≤ N ≤ 500, |A_i| ≤ 10^6.
''', '''
from bisect import bisect_left

n, k = map(int, input().split())
a = list(map(int, input().split()))
s = [0]
for x in a:
    s.append(s[-1] + x)
moc = sorted(set(s))
m = len(moc)
hang = [m - bisect_left(moc, x) for x in s]


def cat_duoc(gioi_han):
    # it[p], nhieu[p]: cây Fenwick giữ số đoạn ít nhất, nhiều nhất theo thứ hạng của tổng tiền tố
    it = [n + 1] * (m + 1)
    nhieu = [-n - 1] * (m + 1)
    lo = hi = 0
    for i in range(n + 1):
        if i:
            p = m - bisect_left(moc, s[i] - gioi_han)
            lo, hi = n + 1, -n - 1
            while p:
                lo = min(lo, it[p])
                hi = max(hi, nhieu[p])
                p &= p - 1
            lo += 1
            hi += 1
        p = hang[i]
        while p <= m:
            it[p] = min(it[p], lo)
            nhieu[p] = max(nhieu[p], hi)
            p += p & -p
    return lo <= k <= hi


trai = -sum(map(abs, a))
phai = -trai
while trai < phai:
    giua = (trai + phai) // 2
    if cat_duoc(giua):
        phai = giua
    else:
        trai = giua + 1
print(trai)
''', '''
Thử trả lời câu hỏi dễ hơn: với một mức M cho trước, có cắt được để đoạn nào cũng có tổng không quá M không?
Với mức M đó, tính số đoạn ít nhất và nhiều nhất để cắt xong i số đầu. Các số đoạn ở giữa đều làm được.
Chặt nhị phân M. Đoạn từ j + 1 tới i dùng được khi S[j] ≥ S[i] - M với S là tổng tiền tố, nên lấy nhỏ nhất và lớn nhất trên các j đó bằng cây Fenwick. K nằm giữa hai số này là cắt được.
''', ['5 2\n4 1 3 2 5', '4 3\n-2 6 -5 1'], _doan, _doan2,
    an=[('1 1\n-7', 'Dãy chỉ có một số âm: M có thể âm.'), ('3 3\n1 2 3', 'K = N: mỗi số là một đoạn.'),
        ('4 1\n-1 -2 -3 -4', 'Không cắt gì và mọi số đều âm.')],
    lon=[(['500 40\n1000000 -1000000 ', R(11, 498, -1000000, 1000000)], '500 số: thử mọi cách cắt sẽ không kịp.')])


# ---------------------------------------------------------------- Pháo hoa
def _vong(n, m, k, c):
    dai = 2 * n
    ma = set()

    def di(day):
        if len(day) == dai:
            if abs(day[0] - day[-1]) == 1 and day.count(c) == k:
                ma.add(min(tuple(day[i:] + day[:i]) for i in range(dai)))
            return
        for x in (day[-1] - 1, day[-1] + 1):
            if 1 <= x <= m:
                di(day + [x])
    for x in range(1, m + 1):
        di([x])
    return sorted(ma)


def _phao(r):
    while True:
        n, m = r.randint(1, 4), r.randint(2, 5)
        k, c = r.randint(0, n), r.randint(1, m)
        ma = _vong(n, m, k, c)
        if ma:
            return f"{n} {m} {k} {c}\n{' '.join(map(str, r.choice(ma)))}"


def _phao2(t):
    n, m, k, c, *s = so(t)
    ma = _vong(n, m, k, c)
    return [len(ma), ma.index(tuple(s)) + 1]


bai('voi05-b', 5, 'Đếm vòng bằng bổ đề Burnside và duyệt', '''
Bông pháo hoa có 2N cánh xếp thành vòng tròn, mỗi cánh mang một màu từ 1 tới M, hai cánh cạnh nhau có số màu hơn kém nhau đúng 1. Đọc màu các cánh theo chiều kim đồng hồ, bắt đầu từ cánh nào cũng được, ta được nhiều dãy khác nhau. Dãy nhỏ nhất theo thứ tự từ điển là mã của bông hoa (so từng số từ trái sang phải).
Xét mọi bông hoa có đúng K cánh màu C và xếp mã của chúng theo thứ tự từ điển tăng dần. Hãy cho biết có bao nhiêu mã khác nhau và mã đã cho đứng thứ mấy.
Vào: dòng đầu là N, M, K, C; dòng hai là 2N số của một mã hợp lệ có đúng K cánh màu C.
Ra: dòng đầu là số mã khác nhau; dòng hai là thứ tự của mã đã cho, tính từ 1.
Giới hạn: 1 ≤ N ≤ 7, 2 ≤ M ≤ 9, 0 ≤ K ≤ N, 1 ≤ C ≤ M.
''', '''
n, m, k, c = map(int, input().split())
s = tuple(map(int, input().split()))
dai = 2 * n
tong = thu_tu = 0
day = [0] * dai


def la_ma(d):
    return all(d <= d[i:] + d[:i] for i in range(1, dai) if d[i] == d[0])


def dat(i, con):
    global tong, thu_tu
    truoc = day[i - 1]
    # Cánh đầu mang màu nhỏ nhất, và phải còn đủ cánh để quay về sát màu đó
    if truoc - day[0] > dai - i + 1 or con < 0 or con > dai - i:
        return
    if i == dai:
        d = tuple(day)
        if la_ma(d):
            tong += 1
            thu_tu += d <= s
        return
    for x in (truoc - 1, truoc + 1):
        if day[0] <= x <= m:
            day[i] = x
            dat(i + 1, con - (x == c))


for x in range(1, m):
    day[0] = x
    dat(1, k - (x == c))
print(tong)
print(thu_tu)
''', '''
Mã luôn bắt đầu bằng màu nhỏ nhất của bông hoa. Từ cánh đó, mỗi cánh sau chỉ có hai lựa chọn: tăng 1 hoặc giảm 1.
Sinh dần từng cánh, bỏ ngay nhánh không kịp quay về màu đầu hoặc không còn đủ cánh màu C. Đủ 2N cánh thì kiểm tra dãy có phải là dãy nhỏ nhất trong các cách xoay không.
Với N ≤ 7 chỉ có vài chục nghìn dãy nên duyệt có cắt nhánh là đủ: đếm số mã, đồng thời đếm số mã không lớn hơn mã đã cho. Đề gốc cho N lớn hơn nhiều, khi đó phải đếm các vòng bằng bổ đề Burnside.
''', ['2 3 2 2\n1 2 1 2', '3 4 1 3\n1 2 1 2 3 2'], _phao, _phao2,
    an=[('1 3 0 1\n2 3', 'K = 0: không cánh nào mang màu C.'), ('1 2 1 1\n1 2', 'Bông hoa nhỏ nhất.')],
    lon=[('7 9 3 5\n4 5 4 5 6 7 6 7 6 7 6 7 6 5', 'N = 7: cần cắt nhánh khi sinh dãy.'),
         ('7 9 7 4\n4 5 4 5 4 5 4 5 4 5 4 5 4 5', 'K = N: màu C phải xen kẽ.')])


# ---------------------------------------------------------------- Bộ sưu tập
def _suu_tap(r):
    k, sets = r.randint(1, 5), set()
    while len(sets) < r.randint(1, 5):
        sets.add(tuple(r.randint(0, 2) for _ in range(6)))
    dau = [r.randint(0, 4) for _ in range(6)]
    return f"{k} {len(sets)}\n{' '.join(map(str, dau))}\n" + '\n'.join(' '.join(map(str, x)) for x in sorted(sets))


def _suu_tap2(t):
    (k, _), dau, *luat = dong(t)
    lop, thay = {tuple(dau[:3])}, {}
    for lan in range(k + 1):
        tiep = set()
        for x in lop:
            if all(a >= b for a, b in zip(x, dau[3:])):
                thay.setdefault(x, lan)
            else:
                for q in luat:
                    y = tuple(x[i] - q[i] + q[i + 3] for i in range(3))
                    if all(x[i] >= q[i] for i in range(3)) and max(y) <= 4:
                        tiep.add(y)
        lop = tiep
    return [len(thay)] + [(*x, thay[x]) for x in sorted(thay)] if thay else -1


bai('voi05-c', 4, 'BFS trên các trạng thái', '''
Bạn sưu tập ba loại xu: vàng, bạc, đồng. Mỗi loại chỉ giữ được từ 0 tới 4 xu. Lúc đầu bạn có Z xu vàng, S xu bạc, M xu đồng. Một bộ xu là có giá trị khi có ít nhất Z0 xu vàng, S0 xu bạc và M0 xu đồng.
Có R quy tắc đổi, mỗi quy tắc gồm 6 số: đưa a xu vàng, b xu bạc, c xu đồng để nhận d xu vàng, e xu bạc, f xu đồng. Chỉ đổi được khi bạn có đủ xu để đưa, và sau khi đổi không loại nào vượt quá 4 xu. Mỗi quy tắc dùng được nhiều lần, nhưng tổng cộng chỉ được đổi tối đa K lần. Khi đã có một bộ có giá trị thì dừng, không đổi tiếp.
Hãy tìm mọi bộ có giá trị mà bạn có thể nhận được và số lần đổi ít nhất để có từng bộ. Nếu bộ ban đầu đã có giá trị thì đó là bộ duy nhất, với 0 lần đổi.
Vào: dòng đầu là K và R; dòng hai là Z, S, M, Z0, S0, M0; R dòng sau, mỗi dòng 6 số a, b, c, d, e, f.
Ra: nếu không có bộ nào thì in -1. Nếu có, dòng đầu là số bộ; mỗi dòng sau gồm số xu vàng, bạc, đồng của một bộ và số lần đổi ít nhất. Bộ nào ít xu vàng hơn in trước, bằng nhau thì xét xu bạc, rồi xu đồng.
Giới hạn: 1 ≤ K ≤ 100, 1 ≤ R ≤ 125, mọi số khác từ 0 đến 4.
''', '''
from collections import deque

k, r = map(int, input().split())
z, s, m, *can = map(int, input().split())
luat = [list(map(int, input().split())) for _ in range(r)]
so_lan = {(z, s, m): 0}
hang_doi = deque(so_lan)
gia_tri = []
while hang_doi:
    bo = hang_doi.popleft()
    if all(a >= b for a, b in zip(bo, can)):
        gia_tri.append(bo)
        continue
    if so_lan[bo] == k:
        continue
    for q in luat:
        moi = tuple(bo[i] - q[i] + q[i + 3] for i in range(3))
        if all(bo[i] >= q[i] for i in range(3)) and max(moi) <= 4 and moi not in so_lan:
            so_lan[moi] = so_lan[bo] + 1
            hang_doi.append(moi)
if gia_tri:
    print(len(gia_tri))
    for bo in sorted(gia_tri):
        print(*bo, so_lan[bo])
else:
    print(-1)
''', '''
Mỗi loại chỉ có 0 tới 4 xu nên cả thảy chỉ có 5 × 5 × 5 = 125 bộ khác nhau.
Coi mỗi bộ xu là một đỉnh, mỗi lần đổi là một bước đi. Số lần đổi ít nhất chính là đường đi ngắn nhất.
BFS từ bộ ban đầu. Gặp bộ có giá trị thì ghi lại và không đi tiếp từ đó, đã dùng đủ K lần cũng không đi tiếp. Sắp các bộ tìm được theo thứ tự đề yêu cầu rồi in.
''', ['3 2\n1 0 0 0 1 1\n1 0 0 0 2 0\n0 1 0 0 0 2', '2 1\n4 0 0 0 4 0\n1 0 0 0 1 0'], _suu_tap, _suu_tap2,
    an=[('5 1\n2 2 2 1 2 0\n1 1 1 0 0 0', 'Bộ ban đầu đã có giá trị.'), ('100 1\n0 0 4 4 0 0\n0 0 0 1 0 0', 'Quy tắc nhận mà không cần đưa.'),
        ('1 1\n0 4 0 1 0 0\n0 0 0 1 1 0', 'Đổi xong có loại vượt quá 4 xu nên không đổi được.')],
    lon=[(['100 125\n0 0 0 3 3 3\n', L(5, 124, (0, 2), (0, 2), (0, 2), (0, 2), (0, 2), (0, 2)), '\n4 4 4 0 0 0'], '125 quy tắc.')],
    ten={'mọi': '[0]'})


# ---------------------------------------------------------------- Khuôn thép
def _tich(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def _bao(diem):
    def nua(ds):
        h = []
        for p in ds:
            while len(h) > 1 and _tich(h[-2], h[-1], p) <= 0:
                h.pop()
            h.append(p)
        return h[:-1]
    ds = sorted(set(diem))
    return (nua(ds) + nua(ds[::-1]))[::-1] if len(ds) > 2 else []


def _trong(da_giac, p, du):
    return all(_tich(a, b, p) < du for a, b in zip(da_giac, da_giac[1:] + da_giac[:1]))


def _viet(*da_giac):
    return '\n'.join(f'{len(h)}\n' + '\n'.join(f'{x:g} {y:g}' for x, y in h) for h in da_giac)


def _khuon(r):
    while True:
        tam = _bao([(r.randint(0, 20), r.randint(0, 20)) for _ in range(r.randint(3, 7))])
        khuon = _bao([(r.randint(6, 34) / 2, r.randint(6, 34) / 2) for _ in range(r.randint(3, 5))])
        m = len(khuon)
        if len(tam) < 3 or m < 3 or not all(_trong(tam, p, -1e-6) for p in khuon):
            continue
        canh = [(khuon[i], khuon[(i + 1) % m]) for i in range(m)]
        if all(j - i in (1, m - 1) or not _cat_trong(canh[i], canh[j], tam) for i in range(m) for j in range(i + 1, m)):
            return _viet(tam, khuon)


def _giao(a, b, c, d):
    mau = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
    if abs(mau) < 1e-12:
        return None
    t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / mau
    return a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])


def _cat_trong(e, f, tam):
    p = _giao(*e, *f)
    return p is not None and _trong(tam, p, 1e-6)


def _khuon2(t):
    d = [float(x) for x in t.split()]
    n = int(d[0])
    tam = [(d[1 + 2 * i], d[2 + 2 * i]) for i in range(n)]
    d = d[1 + 2 * n:]
    m = int(d[0])
    khuon = [(d[1 + 2 * i], d[2 + 2 * i]) for i in range(m)]
    tot = 1e18
    for thu_tu in permutations(range(m)):
        hinh, tong = tam, 0
        for e in thu_tu:
            a, b = khuon[e], khuon[(e + 1) % m]
            giu, tren = [], []
            for p, q in zip(hinh, hinh[1:] + hinh[:1]):
                sp, sq = _tich(a, b, p), _tich(a, b, q)
                if sp < 1e-9:
                    giu.append(p)
                if abs(sp) < 1e-9:
                    tren.append(p)
                elif sp * sq < 0 and abs(sq) > 1e-9:
                    x = _giao(a, b, p, q)
                    giu.append(x)
                    tren.append(x)
            tong += max((math.dist(x, y) for x in tren for y in tren), default=0)
            hinh = giu
        tot = min(tot, tong)
    return f'{tot:.4f}'


def _tron(n, ban_kinh):
    return [(round(ban_kinh * math.cos(-2 * math.pi * i / n), 2), round(ban_kinh * math.sin(-2 * math.pi * i / n), 2)) for i in range(n)]


bai('voi05-d', 5, 'Hình học và nhận xét về thứ tự cắt', '''
Tấm thép là một đa giác lồi N đỉnh. Cần cắt từ tấm thép ra một cái khuôn là đa giác lồi M đỉnh nằm hẳn bên trong tấm thép, không chạm biên. Mỗi nhát cắt là một đường thẳng chứa một cạnh của khuôn, cắt đứt mảnh thép đang có làm hai; phần không chứa khuôn bị bỏ đi. Giá của nhát cắt là độ dài đoạn cắt thật sự trên mảnh thép đang có. Sau M nhát thì được khuôn.
Biết rằng hai đường thẳng chứa hai cạnh không kề nhau của khuôn không cắt nhau bên trong tấm thép. Hãy chọn thứ tự cắt để tổng giá nhỏ nhất.
Vào: dòng đầu là N; N dòng sau là tọa độ các đỉnh của tấm thép theo chiều kim đồng hồ; dòng tiếp theo là M; M dòng sau là tọa độ các đỉnh của khuôn theo chiều kim đồng hồ. Tọa độ là số thực.
Ra: tổng giá nhỏ nhất, viết với đúng 4 chữ số sau dấu chấm.
Giới hạn: 3 ≤ N ≤ 50, 3 ≤ M ≤ 50, tọa độ có trị tuyệt đối không quá 1000.
''', '''
from math import dist


def doc():
    n = int(input())
    return [tuple(map(float, input().split())) for _ in range(n)]


tam = doc()
khuon = doc()
n, m = len(tam), len(khuon)


def keo_dai(p, q):
    """Độ dài kéo từ q tới biên tấm thép theo hướng từ p sang q."""
    dx, dy = q[0] - p[0], q[1] - p[1]
    gan = float('inf')
    for i in range(n):
        a, b = tam[i - 1], tam[i]
        ex, ey = b[0] - a[0], b[1] - a[1]
        mau = dx * ey - dy * ex
        if abs(mau) > 1e-12:
            t = ((a[0] - q[0]) * ey - (a[1] - q[1]) * ex) / mau
            if t > 0:
                gan = min(gan, t)
    return gan * dist(p, q)


tong = 0
cung_chieu = []
for i in range(m):
    truoc, v, sau = khuon[i - 1], khuon[i], khuon[(i + 1) % m]
    x = keo_dai(truoc, v)
    y = keo_dai(sau, v)
    tong += dist(truoc, v) + min(x, y)
    cung_chieu.append(x - y)
if all(d > 0 for d in cung_chieu) or all(d < 0 for d in cung_chieu):
    tong += min(map(abs, cung_chieu))
print(f'{tong:.4f}')
''', '''
Nhát cắt theo một cạnh gồm chính cạnh đó và hai phần kéo dài ở hai đầu. Phần kéo dài qua đỉnh v mất đi khi nào?
Tại mỗi đỉnh, trong hai cạnh gặp nhau ở đó, cạnh cắt trước phải trả phần kéo dài qua đỉnh, cạnh cắt sau thì không. Mỗi đỉnh chọn phần ngắn hơn trong hai phần.
Kết quả là chu vi khuôn cộng phần ngắn hơn ở mọi đỉnh. Riêng khi mọi đỉnh đều chọn cùng một chiều thì cạnh nào cũng phải cắt trước cạnh kế tiếp, tạo thành vòng không thể xảy ra, nên phải đổi lựa chọn ở đỉnh có hai phần chênh nhau ít nhất.
''', ['4\n0 0\n0 10\n10 10\n10 0\n4\n2 3\n2 8\n6 8\n6 3', '4\n0 0\n0 12\n12 12\n12 0\n3\n3 3\n4 9\n9 5'], _khuon, _khuon2,
    an=[('3\n0 0\n0 20\n20 0\n3\n2 2\n2 9\n9 2', 'Khuôn đồng dạng với tấm thép.')],
    lon=[(_viet(_tron(50, 1000), _tron(50, 995.9)), 'Tấm thép và khuôn đều có 50 đỉnh.')],
    ten={'M': 'dong[1 + dong[0][0]]', 'độ': '[x for d in dong for x in d]'})
