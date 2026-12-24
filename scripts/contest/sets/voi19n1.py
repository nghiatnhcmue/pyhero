"""VOI 2019, ngày 1."""
from functools import lru_cache
from itertools import permutations, product

from kit import B, L, M, T, bai, dong


# ---------------------------------------------------------------- Năng lượng mặt trời
def _pin(r):
    m, n, q = r.randint(1, 4), r.randint(1, 4), r.randint(0, 6)

    def lenh(loai):
        if loai == 0:
            return f'0 {r.randint(0, 6)} {r.randint(0, 6)}'
        return '1 {} {} {} {}'.format(*sorted(r.randint(1, m) for _ in range(2)), *sorted(r.randint(1, n) for _ in range(2)))
    return '\n'.join([f'{m} {n}', *(' '.join(str(r.randint(0, 9)) for _ in range(n)) for _ in range(m)), str(q + 1),
                      *(lenh(r.randint(0, 1)) for _ in range(q)), lenh(1)])


def _pin2(t):
    (m, n), *d = dong(t)
    bang, tong = d[:m], 0
    for x in d[m + 1:]:
        if x[0] == 0:
            for _ in range(x[1] % n):
                bang = [h[1:] + h[:1] for h in bang]
            for _ in range(x[2] % m):
                bang = bang[1:] + bang[:1]
        else:
            tong += sum(sum(h[x[3] - 1:x[4]]) for h in bang[x[1] - 1:x[2]])
    return tong


bai('voi19n1-a', 4, 'Tổng tiền tố hai chiều trên bảng dịch vòng', '''
Các tấm pin mặt trời xếp thành bảng gồm M hàng và N cột, mỗi ô ghi lượng điện của một tấm pin. Có Q lệnh, mỗi lệnh thuộc một trong hai loại:
- Lệnh 0 X Y: dịch vòng cả bảng sang trái X cột, sau đó dịch vòng lên trên Y hàng. Khi dịch vòng sang trái một cột, mỗi cột dời sang trái một vị trí, riêng cột đầu tiên chuyển xuống cuối. Dịch vòng lên trên một hàng cũng tương tự.
- Lệnh 1 U S V T: tính tổng lượng điện của các ô đang nằm từ hàng U tới hàng S và từ cột V tới cột T.
Hãy tính tổng của tất cả các kết quả mà các lệnh loại 1 tìm được.
Vào: dòng đầu là M và N; M dòng tiếp theo, mỗi dòng gồm N số; dòng tiếp theo là Q; Q dòng cuối, mỗi dòng là một lệnh.
Ra: tổng của các kết quả.
Giới hạn: 1 ≤ M, N ≤ 300, 1 ≤ Q ≤ 5000, 0 ≤ X, Y ≤ 10^9, U ≤ S, V ≤ T, các số trong bảng từ 0 tới 10^6.
''', '''
import sys
from itertools import accumulate

doc = sys.stdin.readline
m, n = map(int, doc().split())
# Chép bảng thêm một lần theo mỗi chiều để phần bị vòng qua mép vẫn là một hình chữ nhật liền
bang = [list(map(int, doc().split())) * 2 for _ in range(m)]
p = [[0] * (2 * n + 1)]
for hang in bang * 2:
    p.append([x + y for x, y in zip(p[-1], [0] + list(accumulate(hang)))])
q = int(doc())
trai = 0
tren = 0
tong = 0
for _ in range(q):
    loai, *so = map(int, doc().split())
    if loai == 0:
        x, y = so
        trai = (trai + x) % n
        tren = (tren + y) % m
    else:
        u, s, v, t = so
        a = tren + u - 1
        b = tren + s
        c = trai + v - 1
        d = trai + t
        tong += p[b][d] - p[a][d] - p[b][c] + p[a][c]
print(tong)
''', '''
Dịch cả bảng thật sự ở mỗi lệnh thì quá chậm. Hãy để yên bảng gốc và chỉ nhớ đã dịch tất cả bao nhiêu cột, bao nhiêu hàng.
Dịch đủ N cột thì bảng trở lại như cũ, nên chỉ cần giữ số dư khi chia cho N. Số hàng đã dịch cũng vậy.
Ô ở hàng i, cột j lúc này chính là ô ở hàng i + số hàng đã dịch, cột j + số cột đã dịch của bảng gốc, có thể vòng qua mép. Chép bảng gốc thành bảng to gấp đôi theo mỗi chiều thì không còn phải lo việc vòng qua mép, rồi dùng tổng tiền tố hai chiều để trả lời ngay từng lệnh.
''', ['2 3\n1 2 3\n4 5 6\n3\n1 1 1 1 2\n0 1 0\n1 1 2 2 3', '1 1\n7\n2\n0 5 5\n1 1 1 1 1'], _pin, _pin2,
    an=[('3 2\n1 2\n3 4\n5 6\n1\n1 1 3 1 2', 'Không có lệnh dịch nào.'), ('2 2\n1 0\n0 0\n3\n0 1000000000 1\n0 1 1000000000\n1 2 2 2 2', 'Số lần dịch rất lớn.'), ('1 1\n1000000\n1\n1 1 1 1 1', 'Bảng chỉ có một ô.')],
    lon=[(['300 300\n', B(3, 300, 300, 0, 1000000), '\n5000\n', M(4, 5000, ['0', [0, 1000000000], [0, 1000000000]], ['1', 300, [1, 150], [150, 300]])], 'M, N và Q lớn nhất.'),
         (['300 1\n', B(5, 300, 1, 0, 1000), '\n5000\n', M(6, 5000, ['0', [0, 9], [0, 400]], ['1', 300, [1, 1], [1, 1]], ['1', 300, [1, 1], [1, 1]])], 'Bảng chỉ có một cột.')],
    ten={'bảng': '[x for d in dong[1:dong[0][0] + 1] for x in d]', 'X': '[d[1] for d in dong[dong[0][0] + 2:] if d[0] == 0] or [1]', 'Y': '[d[2] for d in dong[dong[0][0] + 2:] if d[0] == 0] or [1]'})


# ---------------------------------------------------------------- Tập thể dục
def _td(r):
    n = r.randint(2, 5)
    canh = [(r.randint(1, i - 1), i) for i in range(2, n + 1)] + [tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, 4))]
    k = r.randint(1, 3)
    return '\n'.join([f'{n} {len(canh)} {k}', *(f'{u} {v} {r.randint(1, 3)}' for u, v in canh), '{} {}'.format(*r.sample(range(1, n + 1), 2)),
                      *('{} {} {}'.format(r.randint(0, 1), *r.sample(range(1, n + 1), 2)) for _ in range(k))])


def _td2(t):
    (n, m, _), *d = dong(t)
    canh, (a, b), ban = d[:m], d[m], d[m + 1:]

    def duong(a, b):
        ra = []

        def di(u, qua, gio, chang):
            if u == b:
                ra.append((gio, chang))
            else:
                for i, (x, y, w) in enumerate(canh):
                    for x, y in ((x, y), (y, x)):
                        if x == u and y not in qua:
                            di(y, qua | {y}, gio + w, chang + [(gio, i, x)])
        di(a, {a}, 0, [])
        return [c for g, c in ra if g == min(ra)[0]]
    tot = 0
    for nam in duong(a, b):
        chon = []
        for p, x, y in ban:
            cach = {frozenset()}
            for c in duong(x, y):
                for lech in {g - h for g, i, u in nam for h, j, v in c if (i, u) == (j, v)} if p else {0}:
                    cach.add(frozenset(z for z in nam if (z[0] - lech, z[1], z[2]) in c))
            chon.append(cach)
        tot = max(tot, max(sum(canh[i][2] for _, i, _ in frozenset().union(*c)) for c in product(*chon)))
    return tot


bai('voi19n1-b', 5, 'Dijkstra và quy hoạch động trên các đường đi ngắn nhất', '''
Khu phố có N ngã ba và M con đường hai chiều, từ ngã ba nào cũng đi được tới mọi ngã ba khác. Con đường nối hai ngã ba u và v chạy bộ hết W phút.
Nam chạy từ ngã ba A tới ngã ba B, xuất phát lúc 0 phút. K người bạn của Nam cũng chạy bộ, mỗi người có ngã ba xuất phát và ngã ba đích riêng. Ai cũng chạy theo một đường đi ngắn nhất của mình và không dừng lại giữa đường.
Có hai kiểu bạn:
- Bạn khó tính (P = 0) luôn xuất phát lúc 0 phút.
- Bạn dễ tính (P = 1) có thể xuất phát sớm hơn hoặc muộn hơn tùy ý.
Nam chạy cùng bạn trên một con đường nếu hai người vào con đường đó cùng lúc và chạy cùng chiều.
Nam được sắp xếp đường đi cho mọi người, kể cả mình, và giờ xuất phát của các bạn dễ tính. Hỏi tổng thời gian Nam chạy có ít nhất một người bạn bên cạnh nhiều nhất là bao nhiêu phút?
Vào: dòng đầu là N, M, K; M dòng tiếp theo, mỗi dòng gồm ba số u v W; dòng tiếp theo là A và B; K dòng cuối, mỗi dòng gồm P, ngã ba xuất phát và ngã ba đích của một người bạn.
Ra: tổng số phút nhiều nhất.
Giới hạn: 2 ≤ N ≤ 300, 1 ≤ M ≤ 1000, 1 ≤ K ≤ 4, 1 ≤ W ≤ 1000. Mỗi người có ngã ba xuất phát khác ngã ba đích.
''', '''
import heapq
import sys
from itertools import product

VO_CUNG = 10 ** 9
# Với một bạn dễ tính: 0 là chưa chạy cùng Nam, 1 là đang chạy cùng, 2 là đã tách ra.
# TIEP cho biết các khả năng sau khi Nam qua một con đường, tùy bạn đó có chạy cùng được không
TIEP = {(0, False): (0,), (0, True): (0, 1), (1, False): (2,), (1, True): (1,), (2, False): (2,), (2, True): (2,)}


def dijkstra(goc):
    xa = [VO_CUNG] * (n + 1)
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


def tren_duong(nguoi, u, v, w):
    """Con đường từ u sang v có nằm trên một đường đi ngắn nhất của người này không."""
    tu_dau, toi_dich, dai = nguoi
    return tu_dau[u] + w + toi_dich[v] == dai


def nguoi_chay(x, y):
    tu_dau = dijkstra(x)
    return tu_dau, dijkstra(y), tu_dau[y]


doc = sys.stdin.readline
n, m, k = map(int, doc().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v, w = map(int, doc().split())
    ke[u].append((v, w))
    ke[v].append((u, w))
a, b = map(int, doc().split())
nam = nguoi_chay(a, b)
kho = []
de = []
for _ in range(k):
    p, x, y = map(int, doc().split())
    if p == 0:
        kho.append(nguoi_chay(x, y))
    else:
        de.append(nguoi_chay(x, y))

# tot[x]: với mỗi tình trạng của các bạn dễ tính khi Nam tới x, tổng thời gian có bạn nhiều nhất
tot = [{} for _ in range(n + 1)]
tot[a][(0,) * len(de)] = 0
gio = nam[0]
for u in sorted(range(1, n + 1), key=lambda x: gio[x]):
    for v, w in ke[u]:
        if tren_duong(nam, u, v, w):
            co_kho = any(ban[0][u] == gio[u] and tren_duong(ban, u, v, w) for ban in kho)
            duoc = [tren_duong(ban, u, v, w) for ban in de]
            for cu, phut in tot[u].items():
                for moi in product(*[TIEP[x] for x in zip(cu, duoc)]):
                    co_ban = co_kho or 1 in moi
                    tong = phut + w * co_ban
                    if tong > tot[v].get(moi, -1):
                        tot[v][moi] = tong
print(max(tot[b].values()))
''', '''
Con đường từ u sang v nằm trên một đường đi ngắn nhất từ X tới Y khi khoảng cách từ X tới u, cộng W, cộng khoảng cách từ v tới Y bằng đúng khoảng cách từ X tới Y. Chạy Dijkstra từ điểm đầu và điểm cuối của mỗi người để kiểm tra điều này.
Bạn khó tính chạy cùng Nam trên con đường từ u khi con đường đó nằm trên đường ngắn nhất của cả hai và hai người tới u cùng lúc. Các con đường thỏa mãn luôn liền nhau, nên bạn đó chạy cùng Nam được hết.
Bạn dễ tính chọn được giờ xuất phát, nhưng chỉ chọn một lần. Vì vậy bạn đó chạy cùng Nam đúng một đoạn liền nhau, sau khi đã tách ra thì không chạy cùng được nữa.
Với mỗi ngã ba, lưu tình trạng của từng bạn dễ tính (chưa chạy cùng, đang chạy cùng, đã tách ra) và tổng thời gian tốt nhất. Xét các ngã ba theo thứ tự Nam tới được, từ gần tới xa.
''', ['5 5 2\n1 2 2\n2 3 2\n3 4 2\n4 5 2\n1 5 9\n1 5\n0 1 2\n1 3 5', '3 3 1\n1 2 1\n2 3 1\n1 3 5\n1 3\n0 3 1'], _td, _td2,
    an=[('2 1 1\n1 2 1000\n1 2\n1 1 2', 'Chỉ có một con đường.'), ('4 4 2\n1 2 1\n2 4 1\n1 3 1\n3 4 1\n1 4\n0 1 3\n1 2 4', 'Mỗi bạn hợp với một đường đi khác nhau.')],
    lon=[(['300 1000 4\n', T(3, 300, 3, [1, 3]), '\n', L(4, 701, [1, 150], [151, 300], [100, 1000]), '\n1 300\n1 5 200\n1 20 290\n1 40 150\n1 2 299'], 'N, M, K lớn nhất, bạn nào cũng dễ tính.'),
         (['300 1000 4\n', T(5, 300, 9, [1, 2]), '\n', L(6, 701, [1, 150], [151, 300], [1, 2]), '\n1 300\n0 1 200\n1 3 290\n0 1 250\n1 7 260'], 'Có rất nhiều đường đi ngắn nhất.')],
    ten={'W': '[d[2] for d in dong[1:dong[0][1] + 1]]'})


# ---------------------------------------------------------------- Số siêu đối xứng
@lru_cache(maxsize=None)
def _gan(chu):
    def dx(x):
        return x == x[::-1]
    return any(dx(x) and dx(x[:len(x) // 2]) for x in permutations(chu))


def _sdx(r):
    p = r.randint(1, 10 ** r.randint(1, 6) - 1)
    return f'{p} {p + r.randint(0, 99 if p < 10 ** 5 else 20)}'


def _sdx2(t):
    p, q = map(int, t.split())
    return sum(_gan(''.join(sorted(str(x)))) for x in range(p, q + 1))


bai('voi19n1-c', 5, 'Quy hoạch động theo chữ số', '''
Một dãy chữ số gọi là đối xứng nếu đọc từ trái sang phải hay từ phải sang trái đều như nhau. Dãy không có chữ số nào hoặc chỉ có một chữ số cũng là dãy đối xứng.
Một dãy gồm K chữ số gọi là siêu đối xứng nếu nó đối xứng và phần gồm K // 2 chữ số đầu tiên của nó cũng đối xứng. Ví dụ dãy 1213121 là siêu đối xứng vì 121 cũng đối xứng, còn dãy 1221 thì không.
Một số nguyên dương gọi là số đẹp nếu có thể đổi chỗ các chữ số của nó để được một dãy siêu đối xứng. Dãy này được phép bắt đầu bằng chữ số 0, ví dụ 100 là số đẹp vì đổi được thành 010.
Đếm các số đẹp từ P tới Q.
Vào: một dòng gồm hai số P và Q.
Ra: số lượng số đẹp.
Giới hạn: 1 ≤ P ≤ Q ≤ 10^18.
''', '''
from functools import lru_cache

# Các trường hợp là số đẹp. Bộ (a, b, c, d) nghĩa là trong 10 chữ số từ 0 tới 9
# có a, b, c, d chữ số mà số lần xuất hiện chia cho 4 dư 0, 1, 2, 3
DEP = {(10, 0, 0, 0), (9, 1, 0, 0), (9, 0, 1, 0), (9, 0, 0, 1), (8, 1, 1, 0)}


@lru_cache(maxsize=None)
def dem(con, nhom):
    """Số cách viết tiếp con chữ số nữa để được một số đẹp."""
    if con == 0:
        return 1 if nhom in DEP else 0
    cach = 0
    for du in range(4):
        if nhom[du]:
            moi = list(nhom)
            moi[du] -= 1
            moi[(du + 1) % 4] += 1
            cach += nhom[du] * dem(con - 1, tuple(moi))
    return cach


def nho_hon(x):
    """Số lượng số đẹp nhỏ hơn x."""
    chu = str(x)
    tong = 0
    for dai in range(1, len(chu)):
        tong += 9 * dem(dai - 1, (9, 1, 0, 0))
    lan = [0] * 10
    for i, c in enumerate(chu):
        for d in range(int(c)):
            if i > 0 or d > 0:
                lan[d] += 1
                du = [y % 4 for y in lan]
                tong += dem(len(chu) - i - 1, tuple(du.count(y) for y in range(4)))
                lan[d] -= 1
        lan[int(c)] += 1
    return tong


p, q = map(int, input().split())
print(nho_hon(q + 1) - nho_hon(p))
''', '''
Trong dãy siêu đối xứng, phần đầu và phần cuối giống hệt nhau, và mỗi phần lại đối xứng. Vì vậy mỗi chữ số xuất hiện theo từng nhóm 4 lần, trừ chữ số ở giữa cả dãy (thêm 1 lần) và chữ số ở giữa mỗi phần (thêm 2 lần).
Do đó một số là số đẹp khi, xét số lần xuất hiện của từng chữ số chia cho 4, mọi số dư đều bằng 0, hoặc có đúng một số dư khác 0, hoặc có đúng một số dư 1 và một số dư 2.
Đếm các số nhỏ hơn X bằng cách viết từng chữ số từ trái sang phải: khi viết một chữ số nhỏ hơn chữ số của X ở vị trí đó thì các chữ số sau được viết tùy ý.
Khi viết tùy ý, chỉ cần biết còn bao nhiêu chữ số và có bao nhiêu chữ số mang mỗi số dư, không cần biết cụ thể là chữ số nào. Số tình huống khác nhau rất ít nên dùng đệ quy có nhớ là đủ nhanh.
''', ['1 30', '1210 1230'], _sdx, _sdx2,
    an=[('1 1', 'Số nhỏ nhất.'), ('99999 100010', 'Hai đầu có số chữ số khác nhau.'), ('100000 100011', 'Số có nhiều chữ số 0.')],
    lon=[('1 1000000000000000000', 'P nhỏ nhất, Q lớn nhất.'), ('123456789012345678 987654321098765432', 'Hai số có cùng 18 chữ số.'), ('999999999999999999 1000000000000000000', 'P và Q đều rất lớn.')],
    ngoai=('K',))
