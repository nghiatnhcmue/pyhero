"""VOI 2022, ngày 1."""
from functools import lru_cache
from itertools import combinations, product

from kit import A, L, R, W, X, bai, dong


# ---------------------------------------------------------------- Chọn cặp
def _cap(r):
    n = r.randint(1, 9)
    top = r.choice([3, 6, 12])
    return f"{n} {r.randint(0, 1)}\n{' '.join(str(r.randint(1, top)) for _ in range(n))}"


def _cap2(t):
    (_, d), a = dong(t)
    tot = 0
    for s in {x + y for x, y in combinations(a, 2)}:
        @lru_cache(maxsize=None)
        def ghep(con):
            if len(con) < 2:
                return 0
            x, *sau = con
            return max([ghep(tuple(sau))] + [1 + ghep(tuple(sau[:i] + sau[i + 1:])) for i, y in enumerate(sau) if s <= x + y <= s + d])
        tot = max(tot, ghep(tuple(sorted(a))))
    return tot


bai('voi22n1-a', 5, 'Ghép cặp tham lam theo từng tổng', '''
Đội kéo co có N bạn, sức của bạn thứ i là A_i. Thầy giáo muốn ghép các bạn thành những cặp đấu tập, mỗi bạn thuộc nhiều nhất một cặp. Sức của một cặp bằng tổng sức của hai bạn.
Để các cặp ngang tài ngang sức, sức của hai cặp bất kỳ phải chênh nhau không quá D, trong đó D bằng 0 hoặc bằng 1.
Tìm số cặp nhiều nhất ghép được.
Vào: dòng đầu là N và D; dòng hai gồm N số A_i.
Ra: số cặp nhiều nhất.
Giới hạn: 1 ≤ N ≤ 300, 0 ≤ D ≤ 1, 1 ≤ A_i ≤ 10^9.
''', '''
n, d = map(int, input().split())
a = list(map(int, input().split()))
dem = {}
for x in a:
    dem[x] = dem.get(x, 0) + 1
gia_tri = sorted(dem)
# theo_tong[s]: các cặp giá trị x <= y có tổng bằng s, ghi dưới dạng (y - x, x)
theo_tong = {}
for i, x in enumerate(gia_tri):
    for y in gia_tri[i:]:
        theo_tong.setdefault(x + y, []).append((y - x, x))
tot = 0
for s, cap in theo_tong.items():
    if d == 1:
        cap = cap + theo_tong.get(s + 1, [])
    con = {}
    so_cap = 0
    # Ghép hai giá trị cách xa nhau nhất trước
    for hieu, x in sorted(cap, reverse=True):
        y = x + hieu
        if hieu == 0:
            so_cap += con.get(x, dem[x]) // 2
        else:
            ghep = min(con.get(x, dem[x]), con.get(y, dem[y]))
            con[x] = con.get(x, dem[x]) - ghep
            con[y] = con.get(y, dem[y]) - ghep
            so_cap += ghep
    tot = max(tot, so_cap)
print(tot)
''', '''
Gọi s là sức nhỏ nhất của một cặp. Khi đó mọi cặp có sức bằng s hoặc bằng s + D. Hãy thử từng giá trị s có thể có.
Với s cố định, bạn có sức x chỉ ghép được với bạn có sức s - x, và nếu D = 1 thì thêm bạn có sức s + 1 - x. Mỗi giá trị chỉ có nhiều nhất hai giá trị ghép được, nên các giá trị nối với nhau thành những dãy.
Giá trị ở đầu một dãy chỉ ghép được với một giá trị duy nhất, nên cứ ghép nhiều nhất có thể. Làm vậy lần lượt từ đầu dãy, tức là xét các cặp giá trị theo hiệu từ lớn tới nhỏ.
Mỗi cặp giá trị chỉ được dùng cho nhiều nhất 2 số s, nên tất cả chỉ khoảng N × N phép ghép.
''', ['6 1\n1 2 3 4 5 9', '5 0\n4 4 4 4 1'], _cap, _cap2,
    an=[('1 1\n1000000000', 'Một bạn thì không ghép được cặp nào.'), ('4 0\n1 2 3 4', 'D bằng 0.'), ('8 1\n1 1 2 2 3 3 4 4', 'Có nhiều bạn cùng sức.')],
    lon=[(['300 1\n', A(300, 1, 1)], 'N lớn nhất, sức là các số liền nhau.'), (['300 1\n', R(3, 300, 1, 1000000000)], 'Sức ngẫu nhiên.'), (['300 0\n', R(4, 300, 1, 40)], 'Có nhiều bạn cùng sức.')])


# ---------------------------------------------------------------- Đặc trưng đồ thị
@lru_cache(maxsize=None)
def _moi_do_thi(n):
    canh = list(combinations(range(n), 2))
    ra = {}
    for chon in product((0, 1), repeat=len(canh)):
        a, bac = [0] * n, [0] * n
        for c, (i, j) in zip(chon, canh):
            a[j] += c
            bac[i] += c
            bac[j] += c
        ra[tuple(a)] = max(ra.get(tuple(a), 0), max(bac))
    return ra


def _dt(r):
    n = r.randint(1, 5)
    return f"{n} {r.randint(0, n - 1)}\n{' '.join(str(-1 if r.random() < 0.6 else r.randint(0, i)) for i in range(n))}"


def _dt2(t):
    (n, b), a = dong(t)
    return sum(m <= b and all(x in (-1, y) for x, y in zip(a, f)) for f, m in _moi_do_thi(n).items()) % (10 ** 9 + 7)


bai('voi22n1-b', 5, 'Đếm bằng quy hoạch động từ phải sang trái', '''
Cho một đồ thị vô hướng gồm N đỉnh đánh số từ 1 tới N, giữa hai đỉnh có nhiều nhất một cạnh. Đặc trưng của đồ thị là dãy A_1, A_2, ..., A_N, trong đó A_i là số đỉnh có số thứ tự nhỏ hơn i được nối với đỉnh i. Như vậy A_i là một số từ 0 tới i - 1.
Nhiều đồ thị khác nhau có thể có cùng đặc trưng. Một dãy đặc trưng gọi là an toàn nếu trong mọi đồ thị có đặc trưng đó, đỉnh nào cũng có không quá B cạnh.
Cho một dãy đặc trưng bị mất một số giá trị, chỗ bị mất ghi -1. Đếm số cách điền các chỗ bị mất để được một dãy đặc trưng an toàn.
Vào: dòng đầu là N và B; dòng hai gồm N số của dãy.
Ra: số dư của số cách điền khi chia cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 400, 0 ≤ B ≤ N - 1.
''', '''
CHIA = 10 ** 9 + 7

n, b = map(int, input().split())
a = list(map(int, input().split()))
# cach[c]: số cách điền các vị trí ở bên phải sao cho trong đó có đúng c số lớn hơn 0
cach = [1] + [0] * n
for i in range(n - 1, -1, -1):
    moi = [0] * (n + 1)
    for c in range(min(b, n - 1 - i) + 1):
        if a[i] <= 0:
            moi[c] += cach[c]
        if a[i] < 0:
            moi[c + 1] += cach[c] * min(i, b - c)
        elif 0 < a[i] <= b - c:
            moi[c + 1] += cach[c]
    cach = [x % CHIA for x in moi]
print(sum(cach) % CHIA)
''', '''
Khi biết dãy đặc trưng, đỉnh j có thể có nhiều nhất bao nhiêu cạnh? Nó có đúng A_j cạnh với các đỉnh đứng trước.
Mỗi đỉnh i đứng sau j mà có A_i từ 1 trở lên đều có thể chọn j làm một trong các đỉnh nối với nó. Vậy số cạnh lớn nhất của đỉnh j bằng A_j cộng với số vị trí đứng sau j có giá trị lớn hơn 0.
Dãy an toàn khi con số này không quá B ở mọi vị trí. Điền từ phải sang trái và chỉ cần nhớ c là số giá trị lớn hơn 0 đã điền.
Ở vị trí i, điền 0 thì c giữ nguyên, điền một số từ 1 trở lên thì c tăng 1. Số cách chọn số đó là số nhỏ hơn trong hai số i - 1 và B - c.
''', ['3 1\n-1 -1 -1', '4 2\n0 -1 2 -1'], _dt, _dt2,
    an=[('1 0\n-1', 'Đồ thị chỉ có một đỉnh.'), ('5 4\n0 1 2 3 4', 'Không có chỗ nào bị mất.'), ('5 2\n0 1 1 1 1', 'Dãy cho sẵn không an toàn.')],
    lon=[(['400 399\n', X(400, '-1', ' ')], 'N và B lớn nhất, mọi giá trị đều bị mất.'), (['400 150\n', X(200, '-1 0', ' ')], 'Biết một nửa số giá trị.'), (['400 60\n0 ', W(3, 399, '-1|-1|0|1', ' ')], 'B nhỏ hơn nhiều so với N.')])


# ---------------------------------------------------------------- Kết nối internet
def _net(r):
    n = r.randint(1, 5)
    top = r.choice([4, 9])
    return '\n'.join([f'{n} {r.randint(0, 5)} {r.randint(1, 3)}', *(f'{r.randint(0, top)} {r.randint(0, top)}' for _ in range(n))])


def _net2(t):
    (n, s, k), *d = dong(t)

    def xa(c):
        return abs(d[c[0]][0] - d[c[1]][0]) + abs(d[c[0]][1] - d[c[1]][1])
    cap = list(combinations(range(n), 2))
    san = [c for c in cap if xa(c) <= s]
    tot = []
    for m in range(k + 1):
        for them in combinations(cap, m):
            nhom = [{i} for i in range(n)]
            for i, j in (*san, *them):
                a, b = next(g for g in nhom if i in g), next(g for g in nhom if j in g)
                if a is not b:
                    nhom.remove(b)
                    a |= b
            tot.append((len(nhom), sum(map(xa, them))))
    return '{} {}'.format(*min(tot))


bai('voi22n1-c', 5, 'Cây khung nhỏ nhất', '''
Trên bản đồ có N ngôi nhà, khoảng cách giữa hai ngôi nhà ở tọa độ (x1, y1) và (x2, y2) bằng |x1 - x2| + |y1 - y2|. Hai ngôi nhà cách nhau không quá S thì tự kết nối được với nhau bằng sóng.
Người ta có thể kéo thêm cáp, mỗi sợi cáp nối hai ngôi nhà tùy chọn với chi phí bằng khoảng cách giữa chúng.
Những ngôi nhà kết nối được với nhau, trực tiếp hoặc qua các nhà khác, tạo thành một cụm. Hãy kéo nhiều nhất K sợi cáp sao cho số cụm còn lại ít nhất, và trong các cách như vậy thì tổng chi phí nhỏ nhất.
Vào: dòng đầu gồm ba số N, S, K; N dòng sau, mỗi dòng là tọa độ x y của một ngôi nhà. Có thể có nhiều ngôi nhà ở cùng tọa độ.
Ra: số cụm còn lại và tổng chi phí nhỏ nhất, cách nhau một dấu cách.
Giới hạn: 1 ≤ N ≤ 600, 0 ≤ S ≤ 10^9, 1 ≤ K ≤ 600, tọa độ từ 0 tới 10^9.
''', '''
import sys

VO_CUNG = 10 ** 10

doc = sys.stdin.readline
n, s, k = map(int, doc().split())
nha = [tuple(map(int, doc().split())) for _ in range(n)]
# Dựng cây khung nhỏ nhất: mỗi lần thêm ngôi nhà gần cây nhất
gan = [VO_CUNG] * n
con = set(range(1, n))
moi = 0
canh = []
while con:
    a, b = nha[moi]
    for i in con:
        x, y = nha[i]
        d = abs(a - x) + abs(b - y)
        if d < gan[i]:
            gan[i] = d
    moi = min(con, key=gan.__getitem__)
    con.remove(moi)
    canh.append(gan[moi])
phai_keo = sorted(d for d in canh if d > s)
print(max(1, len(phai_keo) + 1 - k), sum(phai_keo[:k]))
''', '''
Hãy tưởng tượng nối dần các ngôi nhà theo khoảng cách tăng dần, chỉ nối khi hai nhà còn ở hai cụm khác nhau. Đó chính là cách dựng cây khung nhỏ nhất.
Các cạnh có độ dài không quá S trên cây khung là những kết nối có sẵn bằng sóng. Mỗi cạnh dài hơn S ứng với một sợi cáp giúp giảm đúng một cụm.
Muốn giảm được nhiều cụm nhất với chi phí nhỏ nhất thì lấy K cạnh ngắn nhất trong các cạnh dài hơn S.
Có tới khoảng 180000 cặp nhà, sắp xếp hết thì hơi tốn. Dùng cách mỗi lần thêm vào cây ngôi nhà gần cây nhất: với mỗi nhà chỉ cần giữ khoảng cách nhỏ nhất tới cây.
''', ['5 2 1\n0 0\n1 1\n5 1\n9 9\n6 2', '3 1 5\n0 0\n0 4\n7 0'], _net, _net2,
    an=[('1 0 1\n1000000000 0', 'Chỉ có một ngôi nhà.'), ('4 1000000000 2\n0 0\n5 5\n5 5\n9 1', 'Mọi nhà đã tự kết nối.'), ('3 0 1\n4 4\n4 4\n6 5', 'Hai nhà ở cùng một chỗ.')],
    lon=[(['600 30000000 600\n', L(3, 600, [0, 1000000000], [0, 1000000000])], 'N và K lớn nhất.'), (['600 25000000 100\n', L(4, 600, [0, 1000000000], [0, 1000000000])], 'Không đủ cáp để nối hết.')],
    ten={'độ': '[x for d in dong[1:] for x in d]'})
