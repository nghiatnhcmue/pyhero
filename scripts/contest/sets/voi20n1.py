"""VOI 2020, ngày 1."""
import random
from functools import lru_cache

from kit import A, L, R, X, bai, dong


# ---------------------------------------------------------------- Phần thưởng
def _the(r):
    n = r.randint(2, 8)
    return f"{n} {r.randint(1, n // 2)}\n{' '.join(str(r.randint(0, 9)) for _ in range(n))}"


def _the2(t):
    (_, k), a = dong(t)

    @lru_cache(maxsize=None)
    def di(hang, k):
        if k == 0:
            return 0
        if len(hang) < 2 * k:
            return -10 ** 9
        cach = [di(hang[1:], k), di(hang[:-1], k)]
        for x, y, con in ((hang[0], hang[1], hang[2:]), (hang[-1], hang[-2], hang[:-2]), (hang[0], hang[-1], hang[1:-1])):
            cach.append(abs(x - y) + di(con, k - 1))
        return max(cach)
    return di(tuple(a), k)


bai('voi20n1-a', 5, 'Quy hoạch động trên đoạn', '''
Trên bàn có N tấm thẻ xếp thành một hàng, tấm thẻ thứ i ghi số A_i. Mỗi lượt, người chơi làm một trong hai việc:
- Bỏ đi tấm thẻ ở đầu hàng hoặc ở cuối hàng, không được thưởng.
- Lấy một cặp thẻ: hai tấm ở đầu hàng, hoặc hai tấm ở cuối hàng, hoặc một tấm ở đầu và một tấm ở cuối hàng. Tiền thưởng bằng số lớn trừ số nhỏ trong hai số ghi trên cặp thẻ.
Người chơi phải lấy đúng K cặp thẻ. Tìm tổng tiền thưởng lớn nhất.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: tổng tiền thưởng lớn nhất.
Giới hạn: 2 ≤ N ≤ 100, 1 ≤ K ≤ 15, 0 ≤ A_i ≤ 10^9. Trên bàn luôn có đủ thẻ để lấy K cặp.
''', '''
KHONG_THE = -10 ** 18

n, k = map(int, input().split())
a = list(map(int, input().split()))
# truoc[d][i]: tiền lớn nhất khi trên bàn còn d tấm thẻ kể từ thẻ i và phải lấy thêm số cặp của vòng trước
truoc = [[0] * (n - d + 1) for d in range(n + 1)]
for _ in range(k):
    nay = [[KHONG_THE] * (n - d + 1) for d in range(n + 1)]
    for d in range(2, n + 1):
        bo = nay[d - 1]
        lay = truoc[d - 2]
        for i in range(n - d + 1):
            j = i + d - 1
            nay[d][i] = max(
                bo[i], bo[i + 1],
                lay[i + 2] + abs(a[i] - a[i + 1]),
                lay[i] + abs(a[j] - a[j - 1]),
                lay[i + 1] + abs(a[i] - a[j]))
    truoc = nay
print(truoc[n][0])
''', '''
Dù làm cách nào, các tấm thẻ còn lại trên bàn luôn nằm liền nhau trong hàng ban đầu. Vì vậy chỉ cần biết còn lại những thẻ từ đâu tới đâu và còn phải lấy bao nhiêu cặp.
Từ một tình huống có 5 cách đi: bỏ thẻ đầu, bỏ thẻ cuối, hoặc lấy một trong ba kiểu cặp thẻ. Sau mỗi cách đi, hàng ngắn lại một hoặc hai thẻ.
Tính theo số cặp phải lấy tăng dần, với mỗi số cặp lại tính theo độ dài hàng tăng dần. Có khoảng K × N × N / 2 tình huống, mỗi tình huống xét 5 cách đi.
''', ['6 2\n3 9 1 7 7 2', '4 1\n5 1 8 2'], _the, _the2,
    an=[('2 1\n0 1000000000', 'Chỉ có hai tấm thẻ.'), ('6 3\n1 2 4 8 16 32', 'Phải lấy hết mọi tấm thẻ.')],
    lon=[(['100 15\n', R(3, 100, 0, 1000000000)], 'N và K lớn nhất.'), (['100 1\n', A(100, 1, 5)], 'Chỉ lấy một cặp thẻ.')])


# ---------------------------------------------------------------- Đi xe buýt
def _bus(r):
    n = r.randint(2, 6)
    top = r.choice([3, 9, 100])
    canh = [(r.randint(1, 2), *r.sample(range(1, n + 1), 2), r.randint(1, top)) for _ in range(r.randint(1, 10))]
    return '\n'.join(['{} {} {} {}'.format(n, len(canh), *r.sample(range(1, n + 1), 2)), *('{} {} {} {}'.format(*c) for c in canh)])


def _bus2(t):
    (_, _, s, e), *canh = dong(t)
    tot = -1
    for x in {0} | {c for h, _, _, c in canh if h == 1}:
        for y in {0} | {c for h, _, _, c in canh if h == 2}:
            toi = {s}
            for _ in canh:
                for h, u, v, c in canh:
                    if c <= (x if h == 1 else y) and toi & {u, v}:
                        toi |= {u, v}
            if e in toi and (tot < 0 or x + y < tot):
                tot = x + y
    return tot


bai('voi20n1-b', 5, 'Hai con trỏ, kiểm tra đường đi bằng BFS', '''
Thành phố có N trạm xe buýt và M tuyến xe chạy hai chiều, mỗi tuyến nối hai trạm. Mỗi tuyến thuộc hãng 1 hoặc hãng 2 và có giá C.
Hành khách mua vé tháng riêng của từng hãng. Có vé tháng X đồng của hãng 1 thì được đi mọi tuyến của hãng 1 có giá không quá X. Có vé tháng Y đồng của hãng 2 thì được đi mọi tuyến của hãng 2 có giá không quá Y. Không mua vé của hãng nào thì coi như vé của hãng đó giá 0 đồng và không đi được tuyến nào của hãng đó.
Tìm tổng số tiền X + Y ít nhất để đi được từ trạm S tới trạm T.
Vào: dòng đầu là N, M, S, T; M dòng sau, mỗi dòng gồm bốn số H u v C: hãng, hai trạm được nối và giá.
Ra: số tiền ít nhất, hoặc -1 nếu không có cách nào đi được.
Giới hạn: 2 ≤ N ≤ 500, 1 ≤ M ≤ 2000, 1 ≤ C ≤ 100. Các trạm đánh số từ 1 tới N, S khác T, u khác v.
''', '''
import sys


def di_duoc(x, y):
    """Có vé x đồng của hãng 1 và vé y đồng của hãng 2 thì đi được từ s tới t không."""
    ve = (0, x, y)
    da_toi = [False] * (n + 1)
    da_toi[s] = True
    hang_doi = [s]
    for u in hang_doi:
        for v, h, c in ke[u]:
            if c <= ve[h] and not da_toi[v]:
                da_toi[v] = True
                hang_doi.append(v)
    return da_toi[t]


doc = sys.stdin.readline
n, m, s, t = map(int, doc().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    h, u, v, c = map(int, doc().split())
    ke[u].append((v, h, c))
    ke[v].append((u, h, c))
tot = -1
y = 100
for x in range(101):
    # Vé hãng 1 càng đắt thì vé hãng 2 càng có thể rẻ đi, nên y chỉ giảm
    while y >= 0 and di_duoc(x, y):
        if tot < 0 or x + y < tot:
            tot = x + y
        y -= 1
print(tot)
''', '''
Khi đã biết giá hai vé thì chỉ cần một lượt BFS trên các tuyến được phép đi để biết có tới được T không.
Giá vé chỉ từ 0 tới 100 đồng nên có khoảng 10000 cặp giá, thử hết thì hơi chậm. Hãy để ý: nếu vé hãng 1 đắt lên thì vé hãng 2 cần có chỉ rẻ đi hoặc giữ nguyên.
Dùng hai con trỏ: cho X tăng dần từ 0, Y bắt đầu từ 100. Với mỗi X, chừng nào còn đi được thì ghi nhận X + Y rồi giảm Y. Mỗi lần kiểm tra thì hoặc X tăng hoặc Y giảm, nên chỉ có khoảng 200 lượt BFS.
''', ['4 5 1 4\n1 1 2 3\n2 2 4 5\n2 1 3 2\n1 3 4 4\n1 1 4 9', '3 2 1 3\n1 1 2 1\n2 1 2 1'], _bus, _bus2,
    an=[('2 1 2 1\n2 1 2 100', 'Chỉ cần vé của một hãng.'), ('3 3 1 3\n1 1 2 100\n2 2 3 100\n1 1 3 100', 'Các tuyến có giá cao nhất.')],
    lon=[(['500 2000 1 500\n', L(3, 1000, [1, 1], [1, 260], [240, 500], [1, 100]), '\n', L(4, 1000, [2, 2], [1, 230], [231, 500], [1, 100])], 'N và M lớn nhất.'),
         (['500 499 1 500\n', X(1, '1 1 2 7\n'), '\n'.join(f'{1 + i % 2} {i} {i + 1} {i % 100 + 1}' for i in range(2, 500))], 'Các trạm nối thành một hàng dài.')],
    ten={'C': '[d[3] for d in dong[1:]]'})


# ---------------------------------------------------------------- Các chòm sao
def _da_giac(r, canh, o):
    """Đa giác vuông góc ngẫu nhiên trên lưới, là viền của một nhóm ô liền nhau."""
    while True:
        nhom = {(r.randrange(canh), r.randrange(canh))}
        for _ in range(o):
            x, y = r.choice(sorted(nhom))
            dx, dy = r.choice([(0, 1), (1, 0), (0, -1), (-1, 0)])
            if 0 <= x + dx < canh and 0 <= y + dy < canh:
                nhom.add((x + dx, y + dy))
        ngoai, cho = {(-1, -1)}, [(-1, -1)]
        for x, y in cho:
            for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if -1 <= p[0] <= canh and -1 <= p[1] <= canh and p not in nhom and p not in ngoai:
                    ngoai.add(p)
                    cho.append(p)
        dinh, tot = [], len(ngoai) + len(nhom) == (canh + 2) ** 2
        for x in range(canh + 1):
            for y in range(canh + 1):
                goc = [(x - 1, y - 1) in nhom, (x, y - 1) in nhom, (x, y) in nhom, (x - 1, y) in nhom]
                if sum(goc) % 2:
                    dinh.append((x, y))
                elif goc in ([True, False, True, False], [False, True, False, True]):
                    tot = False
        if tot:
            r.shuffle(dinh)
            return dinh


def _ghi_sao(r, d, chom):
    return '\n'.join([f'{len(chom)} {d}', *(f"{len(c)} {r.choice([0, 90, 180, 270])} {' '.join(f'{x} {y}' for x, y in c)}" for c in chom)])


def _sao(r):
    return _ghi_sao(r, r.choice([0, r.randint(1, 9)]), [[(x + a, y + b) for x, y in _da_giac(r, r.randint(1, 4), r.randint(0, 9))]
                                                       for a, b in [(r.randint(-3, 3), r.randint(-3, 3)) for _ in range(r.randint(1, 3))]])


def _sao2(t):
    (_, d), *chom = dong(t)
    o = set()
    for _, goc, *so in chom:
        p = list(zip(so[::2], so[1::2]))
        for _ in range(d * goc // 90 % 4):
            a, b = p[0]
            p = [(a + y - b, b - x + a) for x, y in p]
        # Cạnh dọc nối các đỉnh cùng hoành độ theo từng cặp từ thấp lên cao
        doc = []
        for x in {x for x, _ in p}:
            ys = sorted(y for z, y in p if z == x)
            doc += [(x, *c) for c in zip(ys[::2], ys[1::2])]
        for x in range(min(p)[0], max(p)[0]):
            for y in range(min(q[1] for q in p), max(q[1] for q in p)):
                if sum(a <= x and b <= y < c for a, b, c in doc) % 2:
                    o.add((x, y))
    return len(o)


def _cot(r, k, x0, y0, rong, cao):
    """Đa giác hình các cột cao thấp khác nhau đứng cạnh nhau."""
    xs = sorted(r.sample(range(1, rong), k - 1))
    h, p = [], [(x0, y0)]
    while len(h) < k:
        c = r.randint(1, cao)
        if not h or c != h[-1]:
            h.append(c)
    for i, (a, b) in enumerate(zip([0, *xs], [*xs, rong])):
        p += [(x0 + a, y0 + h[i]), (x0 + b, y0 + h[i])]
    p.append((x0 + rong, y0))
    r.shuffle(p)
    return p


def _sao_lon(seed, n, k, day):
    r = random.Random(seed)
    return _ghi_sao(r, day, [_cot(r, k, r.randint(-200, 200), r.randint(-200, 200), r.randint(k, 700), r.randint(300, 700)) for _ in range(n)])


bai('voi20n1-c', 5, 'Hình học, quét theo trục hoành', '''
Trên bản đồ bầu trời có N chòm sao. Các ngôi sao của một chòm là các đỉnh của một đa giác không tự cắt, mọi cạnh song song với trục tọa độ, hai cạnh liền nhau luôn vuông góc với nhau. Biết vị trí các đỉnh thì chỉ có duy nhất một đa giác như vậy.
Mỗi ngày, cả chòm sao quay quanh ngôi sao đầu tiên của nó một góc R độ theo chiều kim đồng hồ.
Sau D ngày, hãy tính diện tích phần bầu trời nằm trong ít nhất một đa giác.
Vào: dòng đầu là N và D; mỗi dòng trong N dòng sau mô tả một chòm sao: số ngôi sao G, góc R, rồi tới 2 × G số là tọa độ x y của lần lượt từng ngôi sao. Trừ ngôi sao đầu tiên là tâm quay, thứ tự của các ngôi sao không có ý nghĩa gì.
Ra: diện tích cần tính.
Giới hạn: 1 ≤ N ≤ 50, 0 ≤ D ≤ 10^9, G ≥ 4, tổng số ngôi sao không quá 500, R là một trong các số 0, 90, 180, 270, tọa độ có giá trị tuyệt đối không quá 1000.
''', '''
import sys


def do_dai(bien):
    """Tổng độ dài các phần nằm trong ít nhất một đa giác trên đường thẳng đứng đang xét."""
    doan = []
    for cac_y in bien:
        y = sorted(cac_y)
        doan += zip(y[::2], y[1::2])
    doan.sort()
    tong = 0
    toi = -10 ** 9
    for thap, cao in doan:
        if cao > toi:
            tong += cao - max(thap, toi)
            toi = cao
    return tong


doc = sys.stdin.readline
n, d = map(int, doc().split())
dinh = []
for i in range(n):
    _, r, *so = map(int, doc().split())
    sao = list(zip(so[::2], so[1::2]))
    a, b = sao[0]
    for x, y in sao:
        x -= a
        y -= b
        for _ in range(r * d // 90 % 4):
            x, y = y, -x
        dinh.append((x + a, y + b, i))
dinh.sort()
# bien[i]: tung độ của các cạnh ngang của chòm sao i mà đường thẳng đứng đang cắt qua
bien = [set() for _ in range(n)]
dien_tich = 0
truoc = dinh[0][0]
for x, y, i in dinh:
    if x > truoc:
        dien_tich += (x - truoc) * do_dai(bien)
        truoc = x
    bien[i] ^= {y}
print(dien_tich)
''', '''
Quay 4 lần góc 90 độ thì trở lại như cũ, nên chỉ cần quay (R × D / 90) chia 4 lấy dư lần. Một điểm lệch so với tâm quay (x, y) sẽ thành (y, -x) sau khi quay 90 độ theo chiều kim đồng hồ.
Không cần tìm thứ tự các đỉnh. Hãy tưởng tượng một đường thẳng đứng quét từ trái sang phải: nó cắt các cạnh ngang của đa giác tại một số tung độ, xếp theo thứ tự thì phần nằm trong đa giác là từ tung độ thứ 1 tới thứ 2, từ thứ 3 tới thứ 4, ...
Mỗi cạnh ngang bắt đầu ở một đỉnh và kết thúc ở một đỉnh. Vì vậy khi đường quét đi qua một đỉnh, tung độ của đỉnh đó hoặc được thêm vào, hoặc bị bỏ khỏi tập các tung độ.
Giữa hai hoành độ liền nhau, các tập này không đổi. Gộp các đoạn của mọi chòm sao lại, tính tổng độ dài rồi nhân với khoảng cách giữa hai hoành độ.
''', ['2 1\n4 90 0 0 2 0 2 1 0 1\n6 0 1 0 1 2 3 0 3 1 2 1 2 2', '1 5\n4 0 0 0 0 3 2 3 2 0'], _sao, _sao2,
    an=[('1 1000000000\n4 270 1000 1000 999 1000 1000 999 999 999', 'D lớn nhất.'), ('2 0\n4 180 0 0 1 0 0 1 1 1\n4 90 -1000 0 -1000 1 0 0 0 1', 'Hai chòm sao chỉ chạm nhau.')],
    lon=[(_sao_lon(4, 50, 4, 999999999), 'N lớn nhất, tổng cộng 500 ngôi sao.'), (_sao_lon(5, 5, 49, 2), 'Mỗi chòm có 100 ngôi sao.')],
    ten={'G': '[d[0] for d in dong[1:]]', 'sao': 'sum(d[0] for d in dong[1:])', 'đối': 'max(abs(x) for d in dong[1:] for x in d[2:])'})
