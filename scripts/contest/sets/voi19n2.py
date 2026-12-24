"""VOI 2019, ngày 2."""
from itertools import combinations, product
from math import atan2, dist, gcd

from kit import G, S, X, bai, dong


# ---------------------------------------------------------------- Nén xâu
def _nen(r):
    p, q = r.randint(1, 3), r.randint(1, 3)
    m = p + q + r.randint(0, 12)
    abc = r.choice(['ab', 'abc'])
    return f"{m} {p} {q} {r.randint(0, p + q)}\n{''.join(r.choice(abc) for _ in range(m))}"


def _nen2(t):
    m, p, q, r, s = t.split()
    m, p, q, r = int(m), int(p), int(q), int(r)
    tot = m
    for doi in range(min(r, p + q) + 1):
        for vt in combinations(range(p + q), doi):
            for moi in product(sorted(set(s)), repeat=doi):
                x = list(s)
                for i, c in zip(vt, moi):
                    x[i] = c
                f = [''.join(x[q:q + p]), ''.join(x[:q])]
                while len(f[-1]) < m:
                    f.append(f[-1] + f[-2])
                tot = min(tot, sum(a != b for a, b in zip(x, f[-1])))
    return tot


bai('voi19n2-a', 5, 'Tìm vị trí gốc của từng ký tự, chọn tham lam', '''
Từ hai xâu U và V, người ta tạo ra dãy các xâu F_1 = U, F_2 = V, còn từ F_3 trở đi, mỗi xâu bằng xâu đứng ngay trước nó nối với xâu đứng trước nữa: F_3 = F_2 F_1, F_4 = F_3 F_2, ...
Để nén một xâu T gồm M ký tự, máy lấy V là Q ký tự đầu tiên của T và U là P ký tự tiếp theo, rồi tạo dãy trên tới khi được một xâu có từ M ký tự trở lên. Độ sai là số vị trí trong M vị trí đầu mà xâu này khác xâu T.
Cho xâu S gồm M ký tự. Trước khi nén, được đổi nhiều nhất R ký tự trong P + Q ký tự đầu tiên của S thành chữ cái khác. Sau khi đổi, xâu mới chính là xâu T đem nén. Tìm độ sai nhỏ nhất.
Vào: dòng đầu gồm bốn số M, P, Q, R; dòng hai là xâu S gồm các chữ cái thường.
Ra: độ sai nhỏ nhất.
Giới hạn: 2 ≤ M ≤ 50000, P ≥ 1, Q ≥ 1, P + Q ≤ M, 0 ≤ R ≤ P + Q.
''', '''
m, p, q, r = map(int, input().split())
s = input().strip()
# goc[i]: ký tự thứ i của xâu được tạo ra là bản sao của ký tự nào trong p + q ký tự đầu
truoc = list(range(q, q + p))
goc = list(range(q))
while len(goc) < m:
    truoc, goc = goc, goc + truoc
# dem[j]: ở các vị trí là bản sao của ký tự j, mỗi chữ cái xuất hiện mấy lần trong s
dem = [{} for _ in range(p + q)]
for i in range(p + q, m):
    d = dem[goc[i]]
    d[s[i]] = d.get(s[i], 0) + 1
sai = m - p - q
bot = []
for c, d in zip(s, dem):
    dung = d.get(c, 0)
    sai -= dung
    bot.append(max(d.values(), default=0) - dung)
bot.sort(reverse=True)
print(sai - sum(bot[:r]))
''', '''
Mỗi ký tự của xâu được tạo ra đều là bản sao của một ký tự nào đó trong P + Q ký tự đầu tiên. Hãy tìm xem nó là bản sao của ký tự thứ mấy.
Muốn vậy, làm đúng quy tắc nối xâu nhưng thay các ký tự bằng số thứ tự của chúng.
Gom các vị trí từ P + Q trở đi theo ký tự gốc. Nếu giữ nguyên ký tự gốc thì đúng ở những vị trí có cùng chữ cái với nó. Nếu đổi thì nên đổi thành chữ cái xuất hiện nhiều nhất trong nhóm. Mỗi ký tự gốc cho biết đổi nó thì bớt được bao nhiêu chỗ sai, chọn R ký tự bớt được nhiều nhất.
''', ['8 1 2 1\nabcabbbc', '3 1 1 0\naba'], _nen, _nen2,
    an=[('2 1 1 2\nxy', 'Xâu T chỉ gồm U và V nên không có chỗ nào sai.'), ('9 2 1 3\nabcccbacb', 'Được đổi mọi ký tự gốc.')],
    lon=[(['50000 20 31 25\n', S(3, 50000, 'abc')], 'M lớn nhất.'), (['50000 20000 5000 9000\n', S(4, 50000, 'ab')], 'U và V rất dài.'), (['50000 1 1 0\n', X(25000, 'ab')], 'U và V chỉ có một ký tự.')],
    ngoai=('F', 'T', 'U', 'V'))


# ---------------------------------------------------------------- Thử nghiệm robot
def _tn(r):
    n = r.randint(1, 4)
    abc = r.choice(['ST.', 'ST.*', 'SSTT..*#', 'STS#'])
    return f'{n}\n' + '\n'.join(''.join(r.choice(abc) for _ in range(n)) for _ in range(3))


def _tn2(t):
    n, *g = t.split()
    n = int(n)
    xuat_phat = [(i, j) for i in range(3) for j in range(n) if g[i][j] == 'S']

    def duong(o, qua, sao):
        """Mọi tập ô của một đường đi từ o tới một ô T."""
        for x, y in ((o[0] + 1, o[1]), (o[0] - 1, o[1]), (o[0], o[1] + 1), (o[0], o[1] - 1)):
            if 0 <= x < 3 and 0 <= y < n and (x, y) not in qua:
                c = g[x][y]
                if c == 'T':
                    yield qua | {(x, y)}
                elif c == '.' or (c == '*' and not sao):
                    yield from duong((x, y), qua | {(x, y)}, sao or c == '*')

    def chon(k, dung):
        if k == len(xuat_phat):
            return 0
        tot = chon(k + 1, dung)
        for d in {frozenset(x) for x in duong(xuat_phat[k], {xuat_phat[k]}, False)}:
            if not d & dung:
                tot = max(tot, 1 + chon(k + 1, dung | d))
        return tot
    return chon(0, frozenset())


bai('voi19n2-b', 5, 'Quy hoạch động theo đường biên trên bảng 3 hàng', '''
Bãi thử robot là một bảng gồm 3 hàng và N cột. Mỗi ô ghi một ký tự:
- S là nơi đặt sẵn một robot, T là đích.
- Dấu chấm là ô trống, dấu * là ô gồ ghề, dấu # là vật cản.
Trong một lần thử, một robot đi từ một ô S tới một ô T, mỗi bước sang một ô chung cạnh. Robot không được vào ô có vật cản, không đi qua ô S hay ô T nào khác ngoài điểm đầu và điểm cuối, và chỉ được qua nhiều nhất một ô gồ ghề.
Mỗi ô của bảng chỉ được dùng trong nhiều nhất một lần thử, và một lần thử không qua ô nào hai lần.
Hỏi có thể làm được nhiều nhất bao nhiêu lần thử?
Vào: dòng đầu là N; 3 dòng sau, mỗi dòng gồm N ký tự.
Ra: số lần thử nhiều nhất.
Giới hạn: 1 ≤ N ≤ 30.
''', '''
# Mỗi đầu dây trên đường biên là một cặp (loại, số ô gồ ghề đã qua).
# Loại 0: không có dây, 1: dây nối với một ô S, 2: dây nối với một ô T,
# từ 3 trở đi: dây chưa nối với ô S hay T nào, hai đầu của nó có cùng loại
TRONG = (0, 0)


def thay(bien, loai, moi):
    """Đổi đầu còn lại của dây có loại này."""
    if loai < 3:
        return bien
    return tuple(moi if x[0] == loai else x for x in bien)


def noi(bien, x, y, sao):
    """Nối hai đầu dây x và y ở ô hiện tại. Trả về đường biên mới và số lần thử vừa hoàn thành."""
    sao += x[1] + y[1]
    if sao > 1 or x[0] == y[0]:
        return []
    a, b = sorted((x[0], y[0]))
    if b < 3:
        return [(bien, 1)]
    return [(thay(thay(bien, b, (a, sao)), a, (a, sao)), 0)]


def dat(bien, r, ngang, doc):
    """Đặt đầu dây sang phải ở hàng r và đầu dây xuống dưới."""
    return bien[:r] + (ngang,) + bien[r + 1:3] + (doc,)


def qua_o(bien, o, r, phai, duoi):
    """Mọi cách dùng ô ở hàng r, phai và duoi cho biết có được đi sang phải, xuống dưới không."""
    den = [x for x in (bien[r], bien[3]) if x != TRONG]
    con = dat(bien, r, TRONG, TRONG)
    cach = [] if den else [(con, 0)]
    if o == '#':
        return cach
    sao = 1 if o == '*' else 0
    dau = {'S': (1, 0), 'T': (2, 0)}.get(o)
    if len(den) == 2:
        return [] if dau else noi(con, *den, sao)
    if den and dau:
        return noi(con, den[0], dau, 0)
    if den:
        loai = den[0][0]
        dau = (loai, den[0][1] + sao)
        if dau[1] > 1:
            return []
        con = thay(con, loai, dau)
    if dau:
        if phai:
            cach.append((dat(con, r, dau, TRONG), 0))
        if duoi:
            cach.append((dat(con, r, TRONG, dau), 0))
    elif phai and duoi:
        cach.append((dat(con, r, (9, sao), (9, sao)), 0))
    return cach


def chuan(bien):
    """Đánh số lại các loại dây từ 3 trở đi theo thứ tự gặp, để không lưu trùng."""
    ten = {}
    return tuple((ten.setdefault(x, len(ten) + 3) if x > 2 else x, s) for x, s in bien)


n = int(input())
bang = [input().strip() for _ in range(3)]
# Đường biên gồm đầu dây sang phải ở 3 hàng và đầu dây xuống dưới từ ô vừa xét
tot = {(TRONG,) * 4: 0}
for c in range(n):
    for r in range(3):
        moi = {}
        for bien, dem in tot.items():
            for b, them in qua_o(bien, bang[r][c], r, c < n - 1, r < 2):
                b = chuan(b)
                if dem + them > moi.get(b, -1):
                    moi[b] = dem + them
        tot = moi
print(max(tot.values()))
''', '''
Bảng chỉ có 3 hàng, nên hãy xét từng ô theo thứ tự: hết cột này tới cột khác, trong mỗi cột từ trên xuống dưới. Khi xét tới một ô, phần đã xét chỉ liên quan tới phần chưa xét qua tối đa 4 chỗ: ba chỗ đi sang phải ở ba hàng và một chỗ đi xuống dưới.
Tại mỗi chỗ có thể có một đường đi dở dang vắt qua. Cần nhớ đầu kia của nó đã gắn với ô S, với ô T, hay cũng đang dở dang ở một trong ba chỗ còn lại, và nó đã qua ô gồ ghề nào chưa.
Ở mỗi ô: bỏ trống, nối hai đường đi dở dang, kéo dài một đường, hoặc bắt đầu một đường mới. Khi nối đường gắn với S và đường gắn với T thì có thêm một lần thử. Không được nối hai đường cùng gắn với S, cùng gắn với T, hoặc nối hai đầu của cùng một đường.
Với mỗi tình trạng của 4 chỗ này chỉ cần giữ số lần thử nhiều nhất.
''', ['4\nS.*T\n#S.T\nT..S', '3\nS*T\n.*.\n###'], _tn, _tn2,
    an=[('1\nS\nT\n#', 'Bảng chỉ có một cột.'), ('5\nS...T\n.###.\nT...S', 'Hai đường đi phải tránh nhau.'), ('5\nS.#.T\n#.*.#\nT.#.S', 'Muốn sang bên kia phải qua ô gồ ghề.')],
    lon=[(['30\n', G(3, 3, 30, 'ST....*')], 'N lớn nhất.'), (['30\n', G(4, 3, 30, 'SST*..')], 'Có nhiều robot và nhiều ô gồ ghề.'), (['30\nS', X(28, '.'), 'T\n', X(30, '.'), '\nT', X(28, '.'), 'S'], 'Hai đường đi rất dài.')])


# ---------------------------------------------------------------- Thiết kế đường điện
def _bao(diem):
    """Đa giác lồi nhỏ nhất chứa các điểm, theo thứ tự đi vòng, không có ba đỉnh thẳng hàng."""
    diem = sorted(set(diem))

    def nua(ds):
        ra = []
        for p in ds:
            while len(ra) > 1 and (ra[-1][0] - ra[-2][0]) * (p[1] - ra[-2][1]) - (ra[-1][1] - ra[-2][1]) * (p[0] - ra[-2][0]) <= 0:
                ra.pop()
            ra.append(p)
        return ra[:-1]
    return nua(diem) + nua(diem[::-1])


def _de_dien(da_giac, c, d):
    return '\n'.join([str(len(da_giac)), *(f'{x} {y}' for x, y in [*da_giac, c, d])])


def _dien(r):
    k = r.choice([4, 9, 60])
    while True:
        p = _bao([(r.randint(-k, k), r.randint(-k, k)) for _ in range(r.randint(3, 8))])
        c, d = ((r.randint(-k, k), r.randint(-k, k)) for _ in range(2))
        if len(p) > 2 and len({c, d, *p[:2]}) == 4:
            i = r.randrange(len(p))
            return _de_dien(p[i:] + p[:i], c, d)


def _dien2(t):
    (n,), *d = dong(t)
    p, bon = d[:n], [d[0], d[1], d[n], d[n + 1]]
    canh = [dist(p[i], p[i - 1]) for i in range(n)]
    canh.pop(1)

    tot = 1e18
    for i, j in ((1, 2), (1, 3), (2, 3)):
        k = 6 - i - j
        hai, kia = (bon[0], bon[k]), (bon[i], bon[j])
        t2 = [(x + y) / 2 + 0.01 for x, y in zip(*kia)]
        cu = 1e18
        for _ in range(4000):
            s1, _ = _gan_tam((*hai, t2))
            t2, _ = _gan_tam((*kia, s1))
            gia = sum(dist(s1, z) for z in hai) + dist(s1, t2) + sum(dist(t2, z) for z in kia)
            if cu - gia < 1e-9:
                break
            cu = gia
        tot = min(tot, gia)
    return f'{sum(canh) - max(canh) + tot:.2f}'


def _gan_tam(ba):
    """Điểm nối tốt nhất của ba điểm: đỉnh của góc từ 120 độ trở lên, hoặc điểm nhìn ba cạnh dưới góc 120 độ."""
    for i in range(3):
        a, b, c = ba[i], ba[i - 1], ba[i - 2]
        x, y = dist(a, b), dist(a, c)
        if x < 1e-12 or y < 1e-12 or ((b[0] - a[0]) * (c[0] - a[0]) + (b[1] - a[1]) * (c[1] - a[1])) / (x * y) <= -0.5:
            return a, x + y
    # Tọa độ theo khoảng cách với trọng số 1 / sin(góc + 60 độ)
    from math import acos, pi, sin
    tr = []
    for i in range(3):
        a, b, c = ba[i], ba[i - 1], ba[i - 2]
        x, y, z = dist(a, b), dist(a, c), dist(b, c)
        goc = acos(max(-1, min(1, (x * x + y * y - z * z) / (2 * x * y))))
        tr.append(z / sin(goc + pi / 3))
    p = [sum(w * q[k] for w, q in zip(tr, ba)) / sum(tr) for k in (0, 1)]
    return p, sum(dist(p, q) for q in ba)


def _da_giac_lon(n):
    """Đa giác lồi có n đỉnh: đi theo các hướng khác nhau, sắp theo góc."""
    huong = sorted({(x, y) for x in range(-12, 13) for y in range(-12, 13) if gcd(x, y) == 1}, key=lambda h: h[0] ** 2 + h[1] ** 2)[:n // 2 * 2]
    huong.sort(key=lambda h: atan2(h[1], h[0]))
    x = y = 0
    ra = []
    for a, b in huong:
        ra.append((x - 20, y - 60))
        x, y = x + a, y + b
    return ra


bai('voi19n2-c', 5, 'Hình học, thu hẹp dần đoạn tìm kiếm', '''
Khu vườn được rào theo một đa giác lồi có N đỉnh, ở mỗi đỉnh có một bóng đèn. Cạnh nối đèn thứ 1 và đèn thứ 2 là cổng ra vào. Ngoài ra có hai máy phát điện C và D.
Hệ thống dây điện gồm hai phần:
- Dây ngầm nối đèn 1, đèn 2, máy C và máy D với nhau. Dây ngầm đi theo các đoạn thẳng tùy ý, được cắt nhau và được thêm các điểm nối ở bất kỳ đâu.
- Dây nổi mắc dọc theo một số cạnh của hàng rào, trừ cạnh cổng.
Sau khi mắc xong, từ mỗi bóng đèn phải có đường dây dẫn tới máy phát. Tính tổng độ dài ít nhất của cả hai phần dây.
Vào: dòng đầu là N; N dòng tiếp theo là tọa độ của các đèn từ 1 tới N, theo thứ tự đi vòng quanh khu vườn; hai dòng cuối là tọa độ của máy C và máy D.
Ra: tổng độ dài ít nhất, làm tròn tới 2 chữ số sau dấu chấm.
Giới hạn: 3 ≤ N ≤ 100, tọa độ là số nguyên có giá trị tuyệt đối không quá 1000. Đèn 1, đèn 2, máy C và máy D nằm ở bốn vị trí khác nhau.
''', '''
from math import dist, sqrt

# Tỉ lệ vàng: thu hẹp đoạn theo tỉ lệ này thì mỗi bước chỉ phải tính thêm một giá trị của hàm
VANG = (sqrt(5) - 1) / 2


def noi_ba(p, q, r):
    """Độ dài dây ngắn nhất nối ba điểm khi được thêm một điểm nối."""
    x, y, z = sorted((dist(p, q), dist(q, r), dist(p, r)))
    if x * x + y * y + x * y <= z * z:
        # Có một góc từ 120 độ trở lên thì nối thẳng tại đỉnh đó
        return x + y
    dien_tich_2 = abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))
    return sqrt((x * x + y * y + z * z) / 2 + sqrt(3) * dien_tich_2)


def nho_nhat(f, thap, cao):
    """Giá trị nhỏ nhất của một hàm giảm dần rồi tăng dần, tìm bằng cách thu hẹp dần đoạn chứa nó."""
    a = cao - VANG * (cao - thap)
    b = thap + VANG * (cao - thap)
    fa = f(a)
    fb = f(b)
    for _ in range(38):
        if fa < fb:
            cao = b
            b, fb = a, fa
            a = cao - VANG * (cao - thap)
            fa = f(a)
        else:
            thap = a
            a, fa = b, fb
            b = thap + VANG * (cao - thap)
            fb = f(b)
    return min(fa, fb)


def noi_bon(p, q, r, s):
    """Dây ngắn nhất khi p, q gặp nhau ở một điểm nối, còn r, s gặp nhau ở một điểm nối khác."""
    xs, ys = zip(p, q, r, s)

    def gia(x, y):
        diem = (x, y)
        return noi_ba(p, q, diem) + dist(diem, r) + dist(diem, s)
    return nho_nhat(lambda x: nho_nhat(lambda y: gia(x, y), min(ys), max(ys)), min(xs), max(xs))


n = int(input())
den = [tuple(map(int, input().split())) for _ in range(n)]
c = tuple(map(int, input().split()))
d = tuple(map(int, input().split()))
a = den[0]
b = den[1]
ngam = min(noi_bon(a, b, c, d), noi_bon(a, c, b, d), noi_bon(a, d, b, c))
canh = [dist(den[i - 1], den[i]) for i in range(n) if i != 1]
print(f'{ngam + sum(canh) - max(canh):.2f}')
''', '''
Hai phần dây tính riêng được. Đèn 1 và đèn 2 đã có điện nhờ dây ngầm, các đèn còn lại nằm trên một dãy cạnh nối từ đèn 2 vòng về đèn 1. Chỉ cần bỏ đi một cạnh trong dãy đó, nên bỏ cạnh dài nhất.
Với ba điểm, dây ngắn nhất có một điểm nối nhìn ba điểm dưới các góc 120 độ. Độ dài khi đó bằng căn bậc hai của (tổng bình phương ba cạnh chia 2, cộng căn 3 nhân với 2 lần diện tích). Nếu tam giác có góc từ 120 độ trở lên thì chỉ cần hai cạnh của góc đó.
Với bốn điểm, dây ngắn nhất dùng hai điểm nối: hai điểm đầu gặp nhau ở điểm nối thứ nhất, hai điểm kia gặp nhau ở điểm nối thứ hai. Có 3 cách chia cặp.
Khi đã biết điểm nối thứ hai thì phần còn lại là bài toán ba điểm. Tổng độ dài theo tọa độ của điểm nối này là một hàm giảm rồi tăng, nên lấy hai điểm bên trong đoạn đang xét, so sánh rồi bỏ đi phần không thể chứa giá trị nhỏ nhất. Tìm x theo cách đó, với mỗi x lại tìm y cũng theo cách đó.
''', ['4\n0 0\n4 0\n4 3\n0 3\n0 -3\n4 -3', '3\n0 0\n10 0\n5 6\n-3 1\n12 2'], _dien, _dien2,
    an=[('3\n0 0\n5 0\n2 3\n9 0\n14 0', 'Bốn điểm cần nối ngầm nằm trên một đường thẳng.'), ('4\n0 0\n10 0\n10 10\n0 10\n5 5\n5 20', 'Có máy phát nằm trong vườn.')],
    lon=[(_de_dien(_da_giac_lon(100), (-1000, 1000), (1000, -1000)), 'N lớn nhất, hai máy phát ở rất xa.'), (_de_dien([(0, 0), (1, 0), (0, 1)], (1000, 999), (999, 1000)), 'Hai cặp điểm cách nhau rất xa.')],
    ten={'đối': 'max(abs(x) for d in dong for x in d)'})
