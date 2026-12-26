"""VOI 2024, ngày 1."""
from itertools import combinations

from kit import L, R, T, X, bai, dong


# ---------------------------------------------------------------- Ba đường truyền điện
def _ba(r):
    n, m = r.randint(2, 5), r.randint(1, 8)
    q = r.randint(1, 4)
    return '\n'.join([f'{n} {m} {q}', *(f'{r.randint(1, n)} {r.randint(1, n)} {r.randint(1, 9)}' for _ in range(m)), *(f'{r.randint(1, m)} {r.randint(1, 9)}' for _ in range(q))])


def _ba2(t):
    (n, m, _), *d = dong(t)
    tram = d[:m]

    def tot():
        duong = [(0, i) for i in range(1, n + 1)] + [(1, i) for i in range(1, n + 1)]
        return max(sum(w for h, c, w in tram if (0, h) in ba or (1, c) in ba) for ba in combinations(duong, 3))
    ra = [tot()]
    for i, them in d[m:]:
        tram[i - 1][2] += them
        ra.append(tot())
        tram[i - 1][2] -= them
    return ra


bai('voi24n1-a', 5, 'Thử mọi bộ ba, tính trước kết quả tốt nhất theo từng đường', '''
Khu công nghiệp được chia thành N hàng và N cột. Có M trạm điện, trạm thứ i nằm ở giao của hàng R_i và cột C_i, có nhu cầu W_i. Nhiều trạm có thể nằm ở cùng một chỗ.
Người ta sẽ xây đúng 3 đường truyền điện khác nhau. Mỗi đường chạy dọc theo trọn một hàng hoặc trọn một cột, và cấp điện cho mọi trạm nằm trên đó. Mỗi trạm được cấp điện chỉ tính nhu cầu một lần dù có hai đường đi qua.
Tính tổng nhu cầu lớn nhất của các trạm được cấp điện.
Ngoài ra có Q giả định không liên quan tới nhau. Mỗi giả định gồm hai số T và D: nếu nhu cầu của trạm thứ T tăng thêm D thì tổng lớn nhất là bao nhiêu?
Vào: dòng đầu là N, M, Q; M dòng tiếp theo, mỗi dòng gồm ba số R_i C_i W_i; Q dòng cuối, mỗi dòng gồm hai số T D.
Ra: Q + 1 dòng. Dòng đầu là kết quả lúc ban đầu, các dòng sau là kết quả của từng giả định.
Giới hạn: 2 ≤ N ≤ 40, 1 ≤ M ≤ 300, 1 ≤ Q ≤ 300, 1 ≤ W_i ≤ 10^5, 1 ≤ D ≤ 10^5.
''', '''
import sys

doc = sys.stdin.readline
n, m, q = map(int, doc().split())
# Đường 0 tới n - 1 là các hàng, đường n tới 2n - 1 là các cột
tong = [0] * (2 * n)
chung = [[0] * (2 * n) for _ in range(2 * n)]
tram = []
for _ in range(m):
    r, c, w = map(int, doc().split())
    r -= 1
    c += n - 1
    tram.append((r, c))
    tong[r] += w
    tong[c] += w
    chung[r][c] += w

# tot[x]: tổng nhu cầu lớn nhất khi một trong ba đường là đường x
tot = [0] * (2 * n)
for a in range(2 * n):
    for b in range(a + 1, 2 * n):
        hai = tong[a] + tong[b] - chung[a][b]
        for c in range(b + 1, 2 * n):
            x = hai + tong[c] - chung[a][c] - chung[b][c]
            if x > tot[a]:
                tot[a] = x
            if x > tot[b]:
                tot[b] = x
            if x > tot[c]:
                tot[c] = x
goc = max(tot)
print(goc)
for _ in range(q):
    t, d = map(int, doc().split())
    r, c = tram[t - 1]
    print(max(goc, max(tot[r], tot[c]) + d))
''', '''
Có 2 × N đường có thể xây, nên chỉ có khoảng 82000 bộ ba đường, thử hết một lần thì được. Nhưng không thể thử lại hết cho từng giả định.
Tổng nhu cầu của một bộ ba bằng tổng của ba đường trừ đi phần chung của từng cặp hàng và cột. Không có trạm nào nằm trên cả ba đường, vì luôn có hai đường cùng hướng.
Khi trạm T tăng thêm D, các bộ ba đi qua trạm này đều tăng đúng D, các bộ ba khác giữ nguyên.
Vì vậy trong lúc thử các bộ ba, với mỗi đường hãy ghi lại tổng lớn nhất của một bộ ba có chứa đường đó. Kết quả của giả định là số lớn hơn giữa kết quả ban đầu và D cộng với tổng tốt nhất của một bộ ba chứa hàng hoặc cột của trạm T.
''', ['3 4 2\n1 1 5\n2 3 4\n3 2 1\n1 3 2\n3 9\n2 1', '2 2 1\n1 2 3\n2 1 4\n1 5'], _ba, _ba2,
    an=[('2 1 1\n2 2 100000\n1 100000', 'Chỉ có một trạm.'), ('4 5 2\n1 1 2\n2 2 2\n3 3 2\n4 4 2\n4 4 1\n1 1\n5 3', 'Hai trạm nằm cùng một chỗ.')],
    lon=[(['40 300 300\n', L(3, 300, [1, 40], [1, 40], [1, 100000]), '\n', L(4, 300, [1, 300], [1, 100000])], 'N, M và Q lớn nhất.')],
    ten={'W': '[d[2] for d in dong[1:dong[0][1] + 1]]', 'D': '[d[1] for d in dong[dong[0][1] + 1:]]'})


# ---------------------------------------------------------------- Cải thiện đánh giá
def _dg(r):
    n = r.randint(2, 6)
    canh = [(r.randint(1, i - 1), i, r.randint(1, 9)) for i in range(2, n + 1)] + [(*r.sample(range(1, n + 1), 2), r.randint(1, 9)) for _ in range(r.randint(0, 5))]
    ds = []
    for _ in range(r.randint(1, 4)):
        t = r.randint(1, len(canh))
        ds.append(f'{t} {r.randint(1, canh[t - 1][2])}')
    return '\n'.join([f'{n} {len(canh)} {len(ds)}', *('{} {} {}'.format(*c) for c in canh), *ds])


def _dg2(t):
    (n, m, _), *d = dong(t)
    ra = []
    for i, moi in d[m:]:
        xa = [[0 if a == b else 10 ** 9 for b in range(n + 1)] for a in range(n + 1)]
        for j, (u, v, w) in enumerate(d[:m], 1):
            w = moi if i == j else w
            xa[u][v] = xa[v][u] = min(xa[u][v], w)
        for k in range(1, n + 1):
            for a in range(1, n + 1):
                for b in range(1, n + 1):
                    xa[a][b] = min(xa[a][b], xa[a][k] + xa[k][b])
        ra.append(' '.join(str(sum(xa[1][y] <= xa[1][x] and xa[2][y] <= xa[2][x] for y in range(1, n + 1))) for x in d[i - 1][:2]))
    return ra


bai('voi24n1-b', 5, 'Dijkstra, nhận xét về đường đi ngắn nhất', '''
Có N khu dân cư nối với nhau bởi M con đường hai chiều, từ khu nào cũng đi được tới mọi khu khác. Con đường thứ i nối khu U_i với khu V_i, đi hết W_i phút. Bệnh viện ở khu 1, trường học ở khu 2.
Hạng của khu X là số khu Y (tính cả chính X) mà thời gian đi nhanh nhất từ Y tới bệnh viện không lâu hơn từ X, và thời gian đi nhanh nhất từ Y tới trường học cũng không lâu hơn từ X. Hạng càng nhỏ càng tốt.
Có P phương án sửa đường, không liên quan tới nhau. Mỗi phương án gồm hai số T và Z: con đường thứ T được nâng cấp để chỉ còn đi hết Z phút.
Với mỗi phương án, tính hạng của hai khu ở hai đầu con đường được nâng cấp.
Vào: dòng đầu là N, M, P; M dòng tiếp theo, mỗi dòng gồm ba số U_i V_i W_i; P dòng cuối, mỗi dòng gồm hai số T Z.
Ra: P dòng, mỗi dòng gồm hai số là hạng của khu U_T và hạng của khu V_T sau khi nâng cấp con đường T.
Giới hạn: 2 ≤ N ≤ 1000, 1 ≤ M ≤ 5000, 1 ≤ P ≤ 200, 1 ≤ W_i ≤ 10^6, Z ≥ 1. Thời gian Z không lâu hơn thời gian cũ của con đường T.
''', '''
import heapq
import sys


def dijkstra(goc):
    xa = [10 ** 12] * (n + 1)
    xa[goc] = 0
    hang_doi = [(0, goc)]
    while hang_doi:
        gio, x = heapq.heappop(hang_doi)
        if gio == xa[x]:
            for y, w in ke[x]:
                if gio + w < xa[y]:
                    xa[y] = gio + w
                    heapq.heappush(hang_doi, (gio + w, y))
    return xa


def hang(x, y, z):
    """Hạng của khu x khi đường nối x với y chỉ còn đi hết z phút."""
    a = min(d1[x], d1[y] + z)
    b = min(d2[x], d2[y] + z)
    dem = sum(p <= a and q <= b for p, q in khu)
    # Nếu x có đường đi nhanh hơn trước thì chính x chưa được đếm
    return dem if a == d1[x] and b == d2[x] else dem + 1


doc = sys.stdin.readline
n, m, p = map(int, doc().split())
ke = [[] for _ in range(n + 1)]
duong = []
for _ in range(m):
    u, v, w = map(int, doc().split())
    duong.append((u, v))
    ke[u].append((v, w))
    ke[v].append((u, w))
d1 = dijkstra(1)
d2 = dijkstra(2)
khu = list(zip(d1[1:], d2[1:]))
for _ in range(p):
    t, z = map(int, doc().split())
    u, v = duong[t - 1]
    print(hang(u, v, z), hang(v, u, z))
''', '''
Chạy lại Dijkstra cho từng phương án thì chậm. Hãy chỉ chạy một lần từ bệnh viện và một lần từ trường học trên bản đồ ban đầu.
Khi nâng cấp đường nối x với y, thời gian mới từ x tới bệnh viện bằng số nhỏ hơn giữa thời gian cũ và Z cộng thời gian cũ từ y. Tới trường học cũng vậy.
Những khu khác cũng có thể đi nhanh hơn nhờ con đường này, liệu có phải tính lại cho chúng không? Nếu đường đi mới của khu Y phải qua con đường vừa nâng cấp theo hướng đi qua x, thì Y luôn ở xa hơn x nên không làm thay đổi hạng của x.
Vì vậy hạng mới của x bằng số khu Y có cả hai khoảng thời gian cũ không lâu hơn hai khoảng thời gian mới của x, chú ý tính cả chính x.
''', ['5 6 2\n1 3 4\n3 2 5\n1 4 2\n4 5 3\n5 2 9\n3 5 1\n6 1\n5 2', '2 1 1\n1 2 8\n1 3'], _dg, _dg2,
    an=[('3 3 3\n1 2 1000000\n2 3 1000000\n1 3 1000000\n1 1000000\n2 1\n3 1', 'Có phương án không làm đường nhanh hơn.'), ('4 4 2\n1 3 5\n3 2 5\n1 4 5\n4 2 5\n1 5\n1 4', 'Có hai khu ở vị trí giống nhau.')],
    lon=[(['1000 5000 200\n', T(3, 1000, 0, [1000, 1000000]), '\n', L(4, 4001, [1, 500], [501, 1000], [1000, 1000000]), '\n', L(5, 200, [1, 5000], [1, 1000])], 'N, M và P lớn nhất.'), (['1000 999 200\n', T(6, 1000, 1, [50, 60]), '\n', L(7, 200, [1, 999], [1, 50])], 'Các khu nối thành một hàng.')],
    ten={'W': '[d[2] for d in dong[1:dong[0][1] + 1]]'})


# ---------------------------------------------------------------- Thu mua nông sản
def _tm(r):
    n, k, q = r.randint(1, 6), r.randint(1, 3), r.randint(1, 4)
    return '\n'.join([f'{n} {k} {q}', ' '.join(str(r.randint(1, k)) for _ in range(n)), ' '.join(str(r.randint(1, 9)) for _ in range(k)),
                      *(f'{r.randint(1, i - 1)} {i}' for i in range(2, n + 1)), *(f'{r.randint(1, n)} {r.randint(1, k)}' for _ in range(q))])


def _tm2(t):
    (n, _, _), loai, gia, *d = dong(t)
    cha = {1: 0}
    while len(cha) < n:
        for u, v in d[:n - 1]:
            if (u in cha) != (v in cha):
                cha[v if u in cha else u] = u if u in cha else v

    def len_goc(x):
        return [x] + len_goc(cha[x]) if x else []

    def tong():
        ra = 0
        for u, v in combinations(range(1, n + 1), 2):
            a, b = len_goc(u), len_goc(v)
            chung = [x for x in a if x in b]
            qua = [loai[x - 1] for x in a + b if x not in chung] + [loai[chung[0] - 1]]
            ra += sum(gia[k - 1] * qua.count(k) ** 2 for k in set(qua))
        return ra
    kq = [tong()]
    for x, k in d[n - 1:]:
        loai[x - 1] = k
        kq.append(tong())
    return kq


bai('voi24n1-c', 5, 'Đổi thứ tự tính tổng trên cây', '''
Có N làng nối với nhau bằng N - 1 con đường, giữa hai làng bất kỳ có đúng một cách đi. Có K loại nông sản, làng thứ i bán loại A_i.
Với mỗi cặp làng khác nhau, một chuyến xe đi từ làng này tới làng kia và mua 1 tấn nông sản ở mỗi làng trên đường đi, kể cả hai làng ở hai đầu. Nếu trên xe có x tấn nông sản loại k thì phải trả x × x × C_k đồng cho loại đó.
Tính tổng số tiền phải trả cho tất cả các chuyến xe, mỗi cặp làng chỉ có một chuyến.
Sau đó có Q lần thay đổi nối tiếp nhau, mỗi lần gồm hai số T và B: từ nay làng T chuyển sang bán loại B. Tính lại tổng số tiền sau mỗi lần thay đổi.
Vào: dòng đầu là N, K, Q; dòng hai gồm N số A_i; dòng ba gồm K số C_k; N - 1 dòng tiếp theo, mỗi dòng là hai làng có đường nối; Q dòng cuối, mỗi dòng gồm hai số T B.
Ra: Q + 1 dòng, mỗi dòng là một tổng số tiền.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ K ≤ 20, 1 ≤ Q ≤ 200, 1 ≤ C_k ≤ 1000.
''', '''
import sys


def tinh_tu(t):
    """cung[y]: số chuyến xe đi qua cả làng t lẫn làng y. Riêng cung[t] là số chuyến đi qua làng t."""
    cha = [0] * (n + 1)
    nhanh = [0] * (n + 1)
    thu_tu = [t]
    for x in thu_tu:
        for y in ke[x]:
            if y != cha[x]:
                cha[y] = x
                nhanh[y] = y if x == t else nhanh[x]
                thu_tu.append(y)
    so = [1] * (n + 1)
    for x in reversed(thu_tu):
        so[cha[x]] += so[x]
    # Một đầu ở phía sau y, đầu kia ở ngoài nhánh của t có chứa y
    cung = [so[y] * (n - so[nhanh[y]]) for y in range(n + 1)]
    cung[t] = (n * n - 1 - sum(so[y] ** 2 for y in ke[t])) // 2
    return cung


def tien(t, k):
    """Số tiền tăng thêm khi làng t bán loại k."""
    return c[k] * (cung[t][t] + 2 * sum(so for so, x in zip(cung[t], a) if x == k))


doc = sys.stdin.readline
n, so_loai, q = map(int, doc().split())
loai = list(map(int, doc().split()))
c = [0] + list(map(int, doc().split()))
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, doc().split())
    ke[u].append(v)
    ke[v].append(u)
cung = [[]] + [tinh_tu(t) for t in range(1, n + 1)]
# a[x] = 0 nghĩa là làng x chưa bán gì. Lần lượt cho từng làng bắt đầu bán
a = [0] * (n + 1)
tong = 0
for t, k in enumerate(loai, 1):
    tong += tien(t, k)
    a[t] = k
print(tong)
for _ in range(q):
    t, b = map(int, doc().split())
    cu = a[t]
    a[t] = 0
    tong += tien(t, b) - tien(t, cu)
    a[t] = b
    print(tong)
''', '''
Đi lại từng chuyến xe sau mỗi lần thay đổi thì quá chậm. Hãy đổi cách tính tổng.
Nếu một xe đi qua x làng bán loại k thì x × x chính là số cặp có thứ tự (làng này, làng kia) cùng bán loại k trên đường đi, kể cả cặp gồm một làng với chính nó.
Vì vậy tổng số tiền bằng: với mỗi làng, C_k nhân số chuyến xe đi qua làng đó, cộng với 2 × C_k nhân số chuyến xe đi qua cả hai làng, cho mỗi cặp làng cùng bán loại k.
Số chuyến xe đi qua cả hai làng t và y bằng số làng nằm phía sau t nhân với số làng nằm phía sau y khi nhìn từ đoạn đường nối chúng. Tính sẵn bảng này cho mọi cặp làng bằng cách lần lượt lấy từng làng làm gốc.
Khi làng T đổi loại, chỉ những cặp có T thay đổi: trừ phần của loại cũ, cộng phần của loại mới, mỗi lần chỉ duyệt N làng.
''', ['4 2 2\n1 2 1 1\n3 5\n1 2\n2 3\n2 4\n2 1\n4 2', '2 2 1\n1 1\n4 1\n1 2\n1 2'], _tm, _tm2,
    an=[('1 1 1\n1\n1000\n1 1', 'Chỉ có một làng nên không có chuyến xe nào.'), ('3 2 2\n1 2 1\n7 2\n1 2\n2 3\n1 1\n3 2', 'Có lần thay đổi mà loại nông sản vẫn như cũ.')],
    lon=[(['300 20 200\n', R(3, 300, 1, 20), '\n', R(4, 20, 1, 1000), '\n', T(5, 300, 0), '\n', L(6, 200, [1, 300], [1, 20])], 'N, K và Q lớn nhất.'), (['300 1 200\n', X(300, '1', ' '), '\n1000\n', T(7, 300, 1), '\n', L(8, 200, [1, 300], [1, 1])], 'Các làng nối thành một hàng và bán cùng một loại.')],
    ten={'K': 'dong[0][1]', 'C_k': 'dong[2]'}, ngoai=('A', 'x'))
