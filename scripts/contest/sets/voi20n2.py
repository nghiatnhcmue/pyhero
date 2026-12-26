"""VOI 2020, ngày 2."""
import random
from itertools import combinations, product

from kit import R, T, X, bai, dong


# ---------------------------------------------------------------- Giàn đèn
def _den(r):
    m, n = r.randint(1, 3), r.randint(1, 3)
    o = [(i, j) for i in range(1, m + 1) for j in range(1, n + 1)]
    goc = r.sample(o, r.randint(1, min(5, len(o))))
    cong_tac = [(i, j, r.randint(i, m), r.randint(j, n)) for i, j in goc]
    mau = r.randint(1, 2)
    den = [[mau] * n for _ in range(m)]
    for a, b, c, d in cong_tac:
        k = r.randint(0, 2)
        for i in range(a - 1, c):
            for j in range(b - 1, d):
                den[i][j] = (den[i][j] + k) % 3
    if r.random() < 0.2:
        den[r.randrange(m)][r.randrange(n)] = r.randint(0, 2)
    return '\n'.join([f'{m} {n} {len(goc)}', *(' '.join(map(str, h)) for h in den), *('{} {} {} {}'.format(*c) for c in cong_tac)])


def _den2(t):
    (m, _, _), *d = dong(t)
    den, cong_tac = d[:m], d[m:]
    tot = -1
    for lan in product(range(3), repeat=len(cong_tac)):
        mau = {(x + sum(k for k, (a, b, c, e) in zip(lan, cong_tac) if a <= i <= c and b <= j <= e)) % 3
               for i, h in enumerate(den, 1) for j, x in enumerate(h, 1)}
        if mau in ({1}, {2}) and (tot < 0 or sum(lan) < tot):
            tot = sum(lan)
    return tot


_COT = [i * i % 3 for i in range(200)]
bai('voi20n2-a', 5, 'Tham lam theo thứ tự ô, mảng hiệu hai chiều', '''
Một giàn đèn gồm M hàng và N cột. Mỗi bóng đèn có ba trạng thái: 0 là tắt, 1 là sáng màu xanh, 2 là sáng màu đỏ.
Có K công tắc. Mỗi công tắc điều khiển các đèn nằm trong một hình chữ nhật, từ hàng X1 tới hàng X2 và từ cột Y1 tới cột Y2. Mỗi lần bấm công tắc, mọi đèn trong hình chữ nhật đó đổi trạng thái: 0 thành 1, 1 thành 2, 2 thành 0. Không có hai công tắc nào có cùng ô góc trên bên trái.
Tìm số lần bấm ít nhất để tất cả các đèn cùng sáng một màu.
Vào: dòng đầu là M, N, K; M dòng tiếp theo, mỗi dòng gồm N số là trạng thái ban đầu của các đèn; K dòng cuối, mỗi dòng gồm bốn số X1 Y1 X2 Y2 của một công tắc.
Ra: số lần bấm ít nhất, hoặc -1 nếu không làm được.
Giới hạn: 1 ≤ M, N ≤ 200, 1 ≤ K ≤ 1000, 1 ≤ X1 ≤ X2 ≤ M, 1 ≤ Y1 ≤ Y2 ≤ N.
''', '''
import sys


def so_lan_bam(dich):
    """Số lần bấm ít nhất để mọi đèn có trạng thái dich, hoặc -1."""
    # them: mảng hiệu hai chiều của số lần bấm tác động lên từng đèn
    them = [[0] * (n + 2) for _ in range(m + 2)]
    tren = [0] * (n + 1)
    tong = 0
    for i in range(1, m + 1):
        nay = [0] * (n + 1)
        for j in range(1, n + 1):
            lan = tren[j] + nay[j - 1] - tren[j - 1] + them[i][j]
            can = (dich - den[i - 1][j - 1] - lan) % 3
            if can > 0:
                # Chỉ còn công tắc có góc ở đúng ô này đổi được đèn này
                if (i, j) not in cong_tac:
                    return -1
                x, y = cong_tac[i, j]
                tong += can
                lan += can
                them[i][y + 1] -= can
                them[x + 1][j] -= can
                them[x + 1][y + 1] += can
            nay[j] = lan
        tren = nay
    return tong


doc = sys.stdin.readline
m, n, k = map(int, doc().split())
den = [list(map(int, doc().split())) for _ in range(m)]
cong_tac = {}
for _ in range(k):
    x1, y1, x2, y2 = map(int, doc().split())
    cong_tac[x1, y1] = (x2, y2)
xanh = so_lan_bam(1)
do = so_lan_bam(2)
if xanh < 0 or do < 0:
    print(max(xanh, do))
else:
    print(min(xanh, do))
''', '''
Bấm một công tắc 3 lần thì như chưa bấm, và thứ tự bấm không quan trọng. Vậy mỗi công tắc chỉ cần bấm 0, 1 hoặc 2 lần.
Chọn trước màu đích rồi xét các đèn từ trên xuống dưới, từ trái sang phải. Đèn đầu tiên chỉ bị tác động bởi công tắc có góc trên bên trái ở đúng ô đó, nên số lần bấm công tắc này là bắt buộc.
Làm tiếp như vậy: khi tới một đèn, mọi công tắc khác tác động tới nó đều đã được quyết định. Nếu đèn chưa đúng màu mà ô đó không phải góc của công tắc nào thì không làm được.
Để biết nhanh một đèn đã bị đổi mấy lần, dùng mảng hiệu hai chiều: mỗi lần bấm chỉ ghi vào 4 góc, vừa xét vừa cộng dồn. Làm với cả hai màu đích rồi lấy kết quả nhỏ hơn.
''', ['2 3 3\n0 0 1\n1 1 2\n1 1 1 2\n2 3 2 3\n1 1 2 3'.replace('1 1 2 3', '1 3 1 3'), '1 2 1\n0 1\n1 1 1 2'], _den, _den2,
    an=[('1 1 1\n1\n1 1 1 1', 'Đèn đã sáng sẵn.'), ('2 2 1\n0 0\n0 0\n1 1 2 2', 'Bấm một lần hoặc hai lần đều được.')],
    lon=[(['200 200 200\n', X(200, ' '.join(map(str, _COT)), '\n'), '\n', '\n'.join(f'1 {j} 200 {j}' for j in range(1, 201))], 'M và N lớn nhất.'),
         (['200 200 1000\n', X(200, ' '.join('0' * 200), '\n'), '\n', '\n'.join(f'{i} {j} {i} {j}' for i in range(2, 7) for j in range(1, 200)), '\n1 1 200 200\n', '\n'.join(f'9 {j} 9 {j}' for j in range(1, 5))], 'K lớn nhất.')])


# ---------------------------------------------------------------- Tòa nhà
def _chia(r, n, canh, bo):
    """Chia hình vuông thành nhiều hình chữ nhật rồi bỏ bớt một số."""
    nha = [(0, 0, canh, canh)]
    while len(nha) < n:
        i = r.randrange(len(nha))
        a, b, c, d = nha[i]
        if r.random() < 0.5 and c - a > 1:
            x = r.randint(a + 1, c - 1)
            nha[i:i + 1] = [(a, b, x, d), (x, b, c, d)]
        elif d - b > 1:
            y = r.randint(b + 1, d - 1)
            nha[i:i + 1] = [(a, b, c, y), (a, y, c, d)]
    r.shuffle(nha)
    nha = nha[bo:]
    return '\n'.join([str(len(nha)), *(f'{a} {d} {c} {b}' for a, b, c, d in nha)])


def _nha(r):
    n = r.randint(1, 8)
    return _chia(r, n + r.randint(0, n), r.randint(5, 7), 0) if r.random() < 0.15 else (lambda b: _chia(r, n + b, r.randint(5, 7), b))(r.randint(1, 8))


def _nha2(t):
    (n,), *nha = dong(t)

    def cham(p, q):
        return {(x, y) for x in range(p[0], p[2] + 1) for y in range(p[3], p[1] + 1)} & {(x, y) for x in range(q[0], q[2] + 1) for y in range(q[3], q[1] + 1)}
    canh = [(i, j) for i, j in combinations(range(n), 2) if cham(nha[i], nha[j])]

    def toi(a, bo):
        s = {a}
        for _ in range(n):
            s |= {y for c in canh if c != bo for x, y in (c, c[::-1]) if x in s}
        return s
    return min([abs(len(toi(a, (a, b))) - len(toi(b, (a, b)))) for a, b in canh if b not in toi(a, (a, b))], default=-1)


bai('voi20n2-b', 5, 'Dựng đồ thị, tìm cạnh cầu', '''
Khu phố có N tòa nhà. Nhìn từ trên xuống, mỗi tòa nhà là một hình chữ nhật có cạnh song song với trục tọa độ, không có hai tòa nhà nào chồng lên nhau.
Hai tòa nhà chạm vào nhau, dù chỉ ở một góc, thì có một lối đi thông nhau. Một lối đi gọi là độc đạo nếu khi đóng lối đi đó thì không còn cách nào đi từ tòa nhà này sang tòa nhà kia, kể cả đi qua các tòa nhà khác.
Khi đóng một lối đi độc đạo giữa hai tòa nhà a và b, gọi p là số tòa nhà có thể đi tới từ a, tính cả a, và q là số tòa nhà có thể đi tới từ b, tính cả b. Hãy tìm giá trị nhỏ nhất của |p - q| khi xét mọi lối đi độc đạo.
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm bốn số x1 y1 x2 y2: tọa độ góc trên bên trái và góc dưới bên phải của một tòa nhà.
Ra: giá trị nhỏ nhất, hoặc -1 nếu không có lối đi độc đạo nào.
Giới hạn: 1 ≤ N ≤ 300, x1 < x2, y1 > y2, các tọa độ từ 0 tới 10^9.
''', '''
def tham(x, cha):
    """Đi theo chiều sâu từ tòa nhà x, đếm số tòa nhà nằm phía dưới và tìm các lối đi độc đạo."""
    thu_tu.append(x)
    vao[x] = len(thu_tu)
    thap[x] = vao[x]
    for y in ke[x]:
        if vao[y] == 0:
            tham(y, x)
            so_nha[x] += so_nha[y]
            thap[x] = min(thap[x], thap[y])
            if thap[y] > vao[x]:
                doc_dao.append(y)
        elif y != cha:
            thap[x] = min(thap[x], vao[y])


n = int(input())
nha = [tuple(map(int, input().split())) for _ in range(n)]
ke = [[] for _ in range(n)]
for i in range(n):
    trai, tren, phai, duoi = nha[i]
    for j in range(i):
        x1, y1, x2, y2 = nha[j]
        if x1 <= phai and trai <= x2 and y2 <= tren and duoi <= y1:
            ke[i].append(j)
            ke[j].append(i)

# vao[x]: thứ tự thăm, bằng 0 khi chưa thăm. thap[x]: thứ tự nhỏ nhất vòng lên tới được từ phần dưới x
thu_tu = []
vao = [0] * n
thap = [0] * n
so_nha = [1] * n
tot = n
for goc in range(n):
    if vao[goc] == 0:
        doc_dao = []
        tham(goc, -1)
        for y in doc_dao:
            tot = min(tot, abs(so_nha[goc] - 2 * so_nha[y]))
print(tot if tot < n else -1)
''', '''
Coi mỗi tòa nhà là một đỉnh, mỗi lối đi là một cạnh. Hai hình chữ nhật chạm nhau khi khoảng hoành độ của chúng có điểm chung và khoảng tung độ của chúng cũng có điểm chung. Với N nhỏ, xét hết các cặp tòa nhà là được.
Lối đi độc đạo chính là cạnh cầu của đồ thị. Thử bỏ từng lối đi rồi đi lại từ đầu thì quá chậm.
Đi theo chiều sâu và ghi thứ tự thăm của mỗi đỉnh. Từ phần nằm dưới y, nếu không có cạnh nào vòng lên tới đỉnh cha x hoặc cao hơn thì cạnh nối x với y là cầu.
Khi bỏ cầu này, một bên có đúng số đỉnh nằm dưới y, bên kia có số đỉnh còn lại của cả vùng liên thông, nên tính được hiệu ngay.
''', ['5\n0 2 2 0\n2 2 4 0\n4 4 5 2\n5 6 7 4\n0 9 1 8', '4\n0 1 1 0\n1 1 2 0\n0 2 1 1\n1 2 2 1'], _nha, _nha2,
    an=[('1\n0 1000000000 1000000000 0', 'Chỉ có một tòa nhà.'), ('2\n0 5 5 0\n5 9 9 5', 'Hai tòa nhà chỉ chạm nhau ở một góc.')],
    lon=[(_chia(random.Random(3), 420, 60, 120), 'N lớn nhất.'), (['300\n', '\n'.join(f'{i} {i + 1} {i + 1} {i}' for i in range(300))], 'Các tòa nhà nối nhau thành một hàng chéo.')],
    ten={'độ': '[x for d in dong[1:] for x in d]'})


# ---------------------------------------------------------------- Động đất
def _dat(r):
    n = r.randint(1, 7)
    return '\n'.join([f'{n} {r.randint(1, 5)}', ' '.join(str(r.randint(0, 12)) for _ in range(n)), *(f'{r.randint(1, i - 1)} {i} {r.randint(1, 9)}' for i in range(2, n + 1))])


def _dat2(t):
    (n, c), dan, *canh = dong(t)
    it, du = divmod(sum(dan), n)
    ben = []
    for bo in canh:
        s = {bo[0]}
        for _ in range(n):
            s |= {y for u, v, _ in canh if [u, v] != bo[:2] for x, y in ((u, v), (v, u)) if x in s}
        ben.append(s)
    return min(sum(-(-abs(sum(dan[x - 1] - it - (x in them) for x in s)) // c) * d for s, (_, _, d) in zip(ben, canh))
               for them in map(set, combinations(range(1, n + 1), du)))


bai('voi20n2-c', 5, 'Quy hoạch động cái túi trên cây', '''
Vùng bị động đất có N thành phố, nối với nhau bằng N - 1 con đường sao cho từ thành phố nào cũng đi được tới mọi thành phố khác. Thành phố thứ i hiện có P_i người.
Người ta muốn chuyển bớt dân giữa các thành phố để chênh lệch giữa thành phố đông nhất và thành phố ít người nhất là nhỏ nhất có thể.
Mỗi chuyến xe chở không quá C người từ một thành phố sang một thành phố có đường nối trực tiếp, tốn D đồng, với D là chi phí riêng của con đường đó.
Tính số tiền ít nhất phải trả.
Vào: dòng đầu là N và C; dòng hai gồm N số P_i; N - 1 dòng sau, mỗi dòng gồm ba số u v D.
Ra: số tiền ít nhất.
Giới hạn: 1 ≤ N ≤ 400, 1 ≤ C ≤ 1000, 0 ≤ P_i ≤ 10^6, 1 ≤ D ≤ 1000.
''', '''
import sys

VO_CUNG = 10 ** 18

doc = sys.stdin.readline
n, c = map(int, doc().split())
p = [0] + list(map(int, doc().split()))
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v, d = map(int, doc().split())
    ke[u].append((v, d))
    ke[v].append((u, d))
# Cuối cùng mỗi thành phố có it người, riêng du thành phố có thêm 1 người
it = sum(p) // n
du = sum(p) % n

cha = [0] * (n + 1)
gia_duong = [0] * (n + 1)
thu_tu = [1]
for x in thu_tu:
    for y, d in ke[x]:
        if y != cha[x]:
            cha[y] = x
            gia_duong[y] = d
            thu_tu.append(y)

# tot[x][k]: số tiền ít nhất cho phần cây từ x trở xuống khi trong đó có k thành phố được thêm 1 người
tot = [[0, 0] for _ in range(n + 1)]
for x in reversed(thu_tu[1:]):
    so_thanh_pho = len(tot[x]) - 1
    thua = p[x] - it * so_thanh_pho
    # Số người đi qua con đường nối x với cha đã được xác định
    con = [gia + (abs(thua - k) + c - 1) // c * gia_duong[x] for k, gia in enumerate(tot[x])]
    y = cha[x]
    p[y] += p[x]
    moi = [VO_CUNG] * (len(tot[y]) + so_thanh_pho)
    for i, a in enumerate(tot[y]):
        for j, b in enumerate(con):
            if a + b < moi[i + j]:
                moi[i + j] = a + b
    tot[y] = moi
print(tot[1][du])
''', '''
Chênh lệch nhỏ nhất có được khi mọi thành phố có số người bằng phần nguyên của trung bình, riêng một số thành phố có thêm đúng 1 người. Số thành phố được thêm bằng số dư của tổng số dân khi chia cho N.
Bỏ một con đường thì vùng chia thành hai phần. Nếu biết phần phía dưới có bao nhiêu thành phố được thêm 1 người thì biết ngay số người phải đi qua con đường này, và số chuyến xe bằng số người chia C làm tròn lên.
Vì vậy chỉ còn phải chọn thành phố nào được thêm. Quy hoạch động trên cây: với mỗi thành phố x và mỗi số k, lưu số tiền ít nhất trong phần cây từ x trở xuống khi có k thành phố được thêm.
Ghép các nhánh vào x giống bài toán cái túi. Mỗi cặp thành phố chỉ được tính một lần nên tất cả chỉ khoảng N × N phép tính.
''', ['4 3\n7 0 3 1\n1 2 2\n1 3 1\n3 4 5', '2 10\n5 4\n1 2 3'], _dat, _dat2,
    an=[('1 1\n0', 'Chỉ có một thành phố.'), ('3 1000\n0 1000000 2\n2 1 1000\n2 3 1', 'Phải chuyển rất nhiều người.')],
    lon=[(['400 7\n', R(3, 400, 0, 1000000), '\n', T(4, 400, 0, [1, 1000])], 'N lớn nhất.'), (['400 1000\n', R(5, 400, 0, 1000), '\n', T(6, 400, 1, [1, 9])], 'Các thành phố nối thành một hàng.'), (['400 1\n', R(7, 400, 0, 1), '\n', T(8, 400, 5, [1, 1000])], 'Mỗi xe chỉ chở được một người.')],
    ten={'P': 'dong[1]', 'D': '[d[2] for d in dong[2:]] or [1]'})
