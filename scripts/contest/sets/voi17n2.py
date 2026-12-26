"""VOI 2017, ngày 2."""
import random
from fractions import Fraction
from itertools import product

from kit import L, T, bai, dong


# ---------------------------------------------------------------- Tàu điện ngầm
def _tau(r):
    n = r.randint(2, 6)
    tuyen = [tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(1, 10))]
    s, e = r.sample(range(1, n + 1), 2)
    return '\n'.join([f'{n} {len(tuyen)} {s} {e} {r.randint(0, 3)}', *(f'{u} {v} {r.randint(1, 9)}' for u, v in tuyen)])


def _tau2(t):
    (_, m, s, e, d), *tuyen = dong(t)
    xa = 10 ** 15
    # gio[i]: thời gian ít nhất khi vừa xuống tuyến i
    gio = [t if u == s else xa for u, _, t in tuyen]
    for _ in range(m):
        for i, (_, v, _) in enumerate(tuyen):
            for j, (u, _, t) in enumerate(tuyen):
                if u == v:
                    gio[j] = min(gio[j], gio[i] + d * (i + 1) + j + 1 + t)
    tot = min([g for g, (_, v, _) in zip(gio, tuyen) if v == e], default=xa)
    return tot if tot < xa else -1


bai('voi17n2-a', 5, 'Dijkstra với chi phí đổi tuyến', '''
Thành phố có N nhà ga và M tuyến tàu điện ngầm một chiều đánh số từ 1 tới M. Tuyến thứ i chạy thẳng từ ga u tới ga v trong T giây, lúc nào cũng có tàu.
Các tuyến nằm ở những tầng khác nhau. Khi xuống tuyến i rồi lên tuyến j ở cùng một ga, hành khách phải đi bộ mất D × i + j giây.
Tính thời gian ít nhất để đi từ ga S tới ga E. Lần lên tàu đầu tiên và lần xuống tàu cuối cùng không phải đi bộ.
Vào: dòng đầu gồm năm số N, M, S, E, D; M dòng sau, dòng thứ i gồm ba số u v T của tuyến thứ i.
Ra: thời gian ít nhất, hoặc -1 nếu không đi tới được.
Giới hạn: 2 ≤ N ≤ 5000, 1 ≤ M ≤ 20000, 0 ≤ D ≤ 100, 1 ≤ T ≤ 10^6. Các ga đánh số từ 1 tới N, S khác E, u khác v.
''', '''
import heapq
import sys

VO_CUNG = 10 ** 18

doc = sys.stdin.readline
n, m, s, e, d = map(int, doc().split())
di = [[] for _ in range(n + 1)]
for i in range(1, m + 1):
    u, v, t = map(int, doc().split())
    di[u].append((i, v, t))
# Ga 0 là ga s lúc chưa đi tàu lần nào
di[0] = di[s]
# san_sang[x]: thời gian ít nhất để đứng ở ga x và đã trả xong phần đi bộ D * i của tuyến vừa xuống
san_sang = [VO_CUNG] * (n + 1)
san_sang[0] = 0
hang_doi = [(0, 0)]
tot = VO_CUNG
while hang_doi:
    gio, x = heapq.heappop(hang_doi)
    if gio > san_sang[x]:
        continue
    for i, v, t in di[x]:
        toi = gio + t
        if x > 0:
            toi += i
        if v == e:
            tot = min(tot, toi)
        if toi + d * i < san_sang[v]:
            san_sang[v] = toi + d * i
            heapq.heappush(hang_doi, (toi + d * i, v))
print(tot if tot < VO_CUNG else -1)
''', '''
Thời gian đi bộ khi đổi từ tuyến i sang tuyến j phụ thuộc cả hai tuyến. Nếu lấy mỗi tuyến làm một trạng thái thì có quá nhiều cặp phải xét.
Hãy tách D × i + j thành hai phần: phần D × i trả ngay khi xuống tuyến i, phần j trả khi lên tuyến j. Khi đã trả phần đầu thì việc đi tiếp không còn phụ thuộc vào tuyến vừa xuống.
Vậy mỗi ga chỉ cần một trạng thái: đang đứng ở ga và sẵn sàng đi tiếp. Dùng Dijkstra trên các trạng thái này. Hai chỗ đặc biệt là lần lên tàu đầu tiên không trả phần j, và khi tới ga E thì không trả phần D × i.
''', ['4 5 1 4 2\n1 2 3\n2 4 1\n1 3 1\n3 4 9\n2 3 1', '3 1 1 3 0\n1 2 5'], _tau, _tau2,
    an=[('2 1 2 1 100\n2 1 1000000', 'Đi thẳng một tuyến.'), ('4 4 1 4 1\n1 2 1\n2 3 1\n3 2 1\n2 4 1', 'Có tuyến quay lại.')],
    lon=[(['5000 20000 1 5000 100\n', T(3, 5000, 0, [1, 1000000]), '\n', L(4, 15001, [1, 5000], [1, 5000], [1, 1000000])], 'N và M lớn nhất.'), (['5000 14997 1 5000 1\n', T(5, 5000, 1, [1, 10]), '\n', T(6, 5000, 2, [1, 20]), '\n', T(7, 5000, 5, [1, 50])], 'Phải đổi tuyến rất nhiều lần.')],
    ten={'T': '[d[2] for d in dong[1:]]', 'E': 'dong[0][3]'})


# ---------------------------------------------------------------- Xâu đối xứng
def _can(x):
    return sum(x.count(c) % 2 for c in set(x)) <= 1


def _xau(r):
    n = r.randint(2, 7)
    chu = r.sample('abcdxyz', r.randint(1, 3))
    return f"{n} {r.randint(0, min(n - 2, 3))} {r.choice([1, r.randint(1, 30), r.randint(1, 300)])}\n{''.join(chu)}"


def _xau2(t):
    n, k, thu, w = t.split()
    n, k, thu = int(n), int(k), int(thu)
    for x in product(sorted(w), repeat=n):
        if _can(x) and sum(_can(x[:i]) for i in range(2, n)) >= k:
            thu -= 1
            if thu == 0:
                return ''.join(x)
    return -1


bai('voi17n2-b', 5, 'Đếm bằng quy hoạch động rồi dựng xâu thứ T', '''
Một xâu được gọi là cân nếu có thể đổi chỗ các ký tự của nó để được một xâu đọc xuôi và đọc ngược giống nhau. Ví dụ xâu aabbc cân vì đổi được thành abcba, còn xâu abca không cân.
Cho tập W gồm một số chữ cái thường và hai số N, K. Xét các xâu gồm N ký tự, ký tự nào cũng thuộc tập W. Xâu như vậy được gọi là tốt nếu thỏa mãn cả hai điều kiện:
- Bản thân xâu đó cân.
- Trong các phần đầu của xâu gồm 2, 3, ..., N - 1 ký tự có ít nhất K phần cân.
Xếp các xâu tốt theo thứ tự từ điển. Hãy tìm xâu đứng thứ T.
Vào: dòng đầu là N, K, T; dòng hai là các chữ cái của tập W viết liền nhau, không có chữ nào lặp lại, không theo thứ tự nào.
Ra: xâu tốt thứ T, hoặc -1 nếu có ít hơn T xâu tốt.
Giới hạn: 2 ≤ N ≤ 40, 0 ≤ K ≤ N - 2, 1 ≤ T ≤ 10^18, W có từ 1 tới 4 chữ cái.
''', '''
from functools import lru_cache

n, k, t = map(int, input().split())
w = sorted(input().strip())


def can(le):
    """le là tập các chữ cái xuất hiện lẻ lần, mỗi chữ cái một bit. Xâu cân khi tập này có không quá một chữ cái."""
    return le & (le - 1) == 0


def viet(dai, le, dat, chu):
    """Trạng thái mới sau khi viết thêm chữ cái thứ chu."""
    dai += 1
    le ^= 1 << chu
    if 2 <= dai < n and can(le):
        dat = min(k, dat + 1)
    return dai, le, dat


@lru_cache(maxsize=None)
def dem(dai, le, dat):
    """Số cách viết tiếp thành xâu tốt khi đã viết dai ký tự và đã có dat phần đầu cân, đếm tới k là đủ."""
    if dai == n:
        return 1 if can(le) and dat == k else 0
    return sum(dem(*viet(dai, le, dat, chu)) for chu in range(len(w)))


if dem(0, 0, 0) < t:
    print(-1)
else:
    trang_thai = (0, 0, 0)
    xau = ''
    while len(xau) < n:
        for chu in range(len(w)):
            moi = viet(*trang_thai, chu)
            if t <= dem(*moi):
                xau += w[chu]
                trang_thai = moi
                break
            t -= dem(*moi)
    print(xau)
''', '''
Một xâu cân khi có không quá một chữ cái xuất hiện lẻ lần. Vì vậy chỉ cần nhớ mỗi chữ cái đã xuất hiện chẵn hay lẻ lần, với 4 chữ cái chỉ có 16 trường hợp.
Đếm số cách viết tiếp thành xâu tốt khi biết: đã viết bao nhiêu ký tự, chữ cái nào đang xuất hiện lẻ lần, và đã có bao nhiêu phần đầu cân (từ K trở lên thì coi như bằng K). Dùng đệ quy có nhớ.
Dựng xâu thứ T từng ký tự: thử các chữ cái theo thứ tự tăng dần, nếu số xâu tốt bắt đầu bằng phần đã viết và chữ cái này từ T trở lên thì chọn nó, ngược lại trừ số đó khỏi T rồi thử chữ cái tiếp theo.
''', ['4 1 3\nba', '3 1 20\nabc'], _xau, _xau2,
    an=[('2 0 1\nz', 'Chỉ có một xâu.'), ('5 3 2\nab', 'Phần đầu nào cũng phải cân.')],
    lon=[('40 38 1000\nabcd', 'N và K lớn nhất.'), ('40 10 1000000000000000000\ndcba', 'T lớn nhất: không thể liệt kê từng xâu.'), ('39 0 123456789\nqwe', 'Không có điều kiện về phần đầu.')])


# ---------------------------------------------------------------- Đường cao tốc
def _cat_nhau(a, b, p, q):
    """Hai đoạn thẳng có điểm chung ngoài đầu mút chung hay không, tính bằng phân số."""
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = a, b, p, q
    d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3)
    if d == 0:
        if (x2 - x1) * (y3 - y1) != (y2 - y1) * (x3 - x1):
            return False
        truc = 0 if x1 != x2 else 1
        s1, s2 = sorted((a[truc], b[truc])), sorted((p[truc], q[truc]))
        lo, hi = max(s1[0], s2[0]), min(s1[1], s2[1])
        return lo < hi or (lo == hi and not {a, b} & {p, q})
    s = Fraction((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3), d)
    t = Fraction((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1), d)
    return 0 <= s <= 1 and 0 <= t <= 1 and not {a, b} & {p, q}


def _qua(a, b, c):
    return c not in (a, b) and _cat_nhau(a, b, c, c) if a != b else False


def _hai_mang(r, na, nb, canh, nhieu):
    """Hai mạng có cáp không cắt nhau, thử lần lượt các cặp trạm ngẫu nhiên."""
    diem = r.sample([(x, y) for x in range(canh) for y in range(canh)], na + nb) if canh < 50 else list(dict.fromkeys((r.randint(-canh, canh), r.randint(-canh, canh)) for _ in range(3 * (na + nb))))[:na + nb]
    mang, cap, chon = (diem[:na], diem[na:]), ([], []), []
    for k in range(2):
        for _ in range(60 * nhieu):
            if len(mang[k]) > 1 and len(cap[k]) < nhieu:
                i, j = r.sample(range(len(mang[k])), 2)
                p, q = mang[k][i], mang[k][j]
                thang = any((p[0] - c[0]) * (q[1] - c[1]) == (p[1] - c[1]) * (q[0] - c[0]) and min(p[0], q[0]) <= c[0] <= max(p[0], q[0]) and min(p[1], q[1]) <= c[1] <= max(p[1], q[1]) for c in diem if c not in (p, q))
                if not thang and not any(_cat_nhau(p, q, *c) for c in chon) and {p, q} not in [set(c) for c in chon]:
                    chon.append((p, q))
                    cap[k].append((i + 1, j + 1))
    ra = []
    for k in range(2):
        ra += [f'{len(mang[k])} {len(cap[k])}', *(f'{x} {y}' for x, y in mang[k]), *(f'{i} {j}' for i, j in cap[k])]
    return '\n'.join(ra)


def _cao(r):
    return _hai_mang(r, r.randint(1, 5), r.randint(1, 5), r.choice([4, 5, 7]), r.randint(0, 4))


def _cao2(t):
    d = dong(t)
    mang, cap = [], []
    while d:
        n, m = d[0]
        diem = [tuple(x) for x in d[1:n + 1]]
        mang.append(diem)
        cap += [(diem[i - 1], diem[j - 1]) for i, j in d[n + 1:n + m + 1]]
        d = d[n + m + 1:]

    def giua(a, b, c):
        # c nằm trên đoạn ab: có số s trong khoảng (0, 1) để c = a + s * (b - a)
        k = 0 if a[0] != b[0] else 1
        s = Fraction(c[k] - a[k], b[k] - a[k])
        return 0 < s < 1 and all(a[i] + s * (b[i] - a[i]) == c[i] for i in (0, 1))
    return sum(not any(_cat_nhau(a, b, p, q) for p, q in cap) and not any(giua(a, b, c) for c in mang[0] + mang[1] if c not in (a, b))
               for a in mang[0] for b in mang[1])


bai('voi17n2-c', 5, 'Hình học: kiểm tra hai đoạn thẳng cắt nhau', '''
Hai thành phố A và B có hai mạng đường cao tốc riêng. Mỗi mạng gồm một số nút giao, và một số đoạn đường thẳng, mỗi đoạn nối hai nút giao của cùng một mạng.
Mọi nút giao nằm ở các vị trí khác nhau trên bản đồ. Hai đoạn đường bất kỳ không có điểm chung nào, trừ trường hợp chúng cùng nối vào một nút giao. Không có đoạn đường nào đi qua một nút giao khác hai đầu của nó.
Người ta muốn làm thêm một đoạn đường thẳng nối một nút giao của mạng A với một nút giao của mạng B. Đoạn đường mới không được cắt đoạn đường nào đang có và không được đi qua nút giao nào khác hai đầu của nó.
Hãy đếm số cách chọn cặp nút giao để làm đoạn đường mới.
Vào: mô tả mạng A rồi tới mạng B. Mỗi mạng gồm một dòng ghi số nút giao N và số đoạn đường M, tiếp theo là N dòng, mỗi dòng gồm tọa độ x y của một nút giao, rồi M dòng, mỗi dòng gồm số thứ tự trong mạng của hai nút giao ở hai đầu một đoạn đường.
Ra: số cách chọn.
Giới hạn: 1 ≤ N ≤ 40, 0 ≤ M ≤ 40, tọa độ là số nguyên có giá trị tuyệt đối không quá 1000.
''', '''
def phia(p, q, r):
    """Dương, âm hoặc 0 khi r nằm bên trái, bên phải hoặc trên đường thẳng từ p tới q."""
    return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])


def lam_duoc(a, b):
    for c in nut:
        if c != a and c != b and phia(a, b, c) == 0:
            # c thẳng hàng với a, b. Nó nằm giữa khi hai hướng từ c tới a và tới b ngược nhau
            if (a[0] - c[0]) * (b[0] - c[0]) + (a[1] - c[1]) * (b[1] - c[1]) < 0:
                return False
    for p, q in duong:
        if phia(a, b, p) * phia(a, b, q) < 0 and phia(p, q, a) * phia(p, q, b) < 0:
            return False
    return True


mang = []
duong = []
for _ in range(2):
    n, m = map(int, input().split())
    diem = [tuple(map(int, input().split())) for _ in range(n)]
    mang.append(diem)
    for _ in range(m):
        i, j = map(int, input().split())
        duong.append((diem[i - 1], diem[j - 1]))
nut = mang[0] + mang[1]
dem = 0
for a in mang[0]:
    for b in mang[1]:
        if lam_duoc(a, b):
            dem += 1
print(dem)
''', '''
Có nhiều nhất 40 × 40 = 1600 cặp nút giao, với mỗi cặp hãy kiểm tra trực tiếp xem đoạn đường mới có bị vướng không.
Dùng tích có hướng để biết một điểm nằm ở bên nào của một đường thẳng. Hai đoạn thẳng cắt nhau khi hai đầu của đoạn này nằm ở hai phía của đoạn kia và ngược lại.
Đoạn đường mới còn có thể đi qua một nút giao khác. Nút giao c nằm trên đoạn ab khi c thẳng hàng với a, b và nằm giữa hai điểm này. Nếu đã loại các trường hợp đó thì chỉ còn phải kiểm tra đoạn đường mới có cắt hẳn đoạn đường nào không. Mọi phép tính đều dùng số nguyên nên không có sai số.
''', ['2 1\n0 0\n0 4\n1 2\n3 1\n3 1\n3 3\n6 2\n1 2', '1 0\n0 0\n2 0\n1 1\n2 2'], _cao, _cao2,
    an=[('1 0\n-1000 -1000\n1 0\n1000 1000', 'Mỗi thành phố chỉ có một nút giao.'), ('2 1\n0 0\n4 0\n1 2\n2 0\n2 1\n2 -1', 'Đoạn đường của mạng A không ngăn được đường mới.')],
    lon=[(_hai_mang(random.Random(5), 40, 40, 1000, 40), 'N và M lớn nhất.'), (_hai_mang(random.Random(8), 40, 40, 10, 12), 'Các nút giao nằm sát nhau, nhiều nút thẳng hàng.')],
    ten={'đối': 'max(abs(x) for d in dong for x in d)'})
