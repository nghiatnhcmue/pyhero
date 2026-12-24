"""ICPC Quốc gia 2026. PyHero viết lại đề, lời giải và test. Bài m là bài I của đề gốc.

Đề gốc có bài nhận nhiều đáp án hoặc chấm bằng hỏi đáp, bản này đổi câu hỏi để chỉ có một đáp số:
f: cho sẵn các lần đo khoảng cách và hỏi các vị trí có thể, thay vì đuổi bắt bằng hỏi đáp. g: chỉ in tổng nhỏ nhất.
i: in chồng hồ sơ nhỏ nhất theo thứ tự từ điển. m: in số câu ít nhất thay vì một cuộc trò chuyện.
"""
import random
from fractions import Fraction
from itertools import combinations, permutations, product
from math import gcd

from kit import R, S, X, bai, dong


def _phien_ban2(t):
    def tach(s):
        ra = []
        for c in product((0, 1), repeat=len(s) - 1):
            x = s[0] + ''.join('.' * k + y for k, y in zip(c, s[1:]))
            p = x.split('.')
            if all(y == str(int(y)) for y in p):
                ra.append([int(y) for y in p])
        return ra
    return [sum(u < v for u in tach(a) for v in tach(b)) for a, b in (x.split() for x in t.split('\n')[1:])]


def _phien_ban(r):
    ra = []
    for _ in range(r.randint(1, 3)):
        abc = r.choice(['01', '012', '123', '0123456789'])
        a = ''.join(r.choice(abc) for _ in range(r.randint(1, 5)))
        b = a[:r.randint(0, len(a))] + ''.join(r.choice(abc) for _ in range(r.randint(0, 3)))
        ra.append(' '.join(r.sample([a, b or '0'], 2)))
    return '\n'.join([str(len(ra)), *ra])


bai('icpc26na-a', 5, 'Đếm bằng quy hoạch động trên hậu tố', '''
Một phiên bản phần mềm là dãy gồm một hoặc nhiều số nguyên không âm, gọi là các thành phần, viết liền nhau và ngăn cách bởi dấu chấm. Thành phần không được có chữ số 0 thừa ở đầu. Ví dụ 1.2.3, 10 và 0.7 là các phiên bản, còn 1.02 thì không.
Hai phiên bản được so sánh theo từng thành phần từ trái sang phải. Ở vị trí đầu tiên có hai thành phần khác nhau, phiên bản có thành phần nhỏ hơn là phiên bản nhỏ hơn, ví dụ 1.9 < 1.10. Nếu không có vị trí nào như vậy thì phiên bản có ít thành phần hơn là phiên bản nhỏ hơn, ví dụ 2.1 < 2.1.0.
Các dấu chấm của hai phiên bản đã bị mất, chỉ còn hai xâu chữ số A và B. Hãy đếm số cách viết lại dấu chấm vào A và B (có thể không viết dấu nào) để được hai phiên bản hợp lệ, trong đó phiên bản từ A nhỏ hơn phiên bản từ B.
Vào: dòng đầu là số T, số bộ dữ liệu; T dòng tiếp theo, mỗi dòng gồm hai xâu A và B cách nhau một dấu cách.
Ra: với mỗi bộ, in số dư khi chia số cách cho 1000000007 trên một dòng.
Giới hạn: 1 ≤ T ≤ 10, mỗi xâu có từ 1 đến 1000 chữ số.
''', '''
MOD = 10 ** 9 + 7

def cach_tach(s):
    """f[i]: số cách tách phần s[i:]. g[i]: tổng f[i] + f[i + 1] + ... tới hết."""
    f = [0] * len(s) + [1]
    g = [0] * len(s) + [1, 0]
    for i in range(len(s) - 1, -1, -1):
        f[i] = f[i + 1] if s[i] == '0' else g[i + 1]
        g[i] = (f[i] + g[i + 1]) % MOD
    return f, g

t = int(input())
for _ in range(t):
    a, b = input().split()
    fa, ga = cach_tach(a)
    fb, gb = cach_tach(b)
    ngan = min(len(a), len(b))

    # ngan_hon[i]: thành phần của a kết thúc từ vị trí i trở đi, thành phần của b dài hơn
    ngan_hon = [0] * (ngan + 2)
    for p in range(ngan, 0, -1):
        ngan_hon[p] = (ngan_hon[p + 1] + fa[p] * gb[p + 1]) % MOD

    chung = 0  # độ dài phần đầu giống nhau
    while chung < ngan and a[chung] == b[chung]:
        chung += 1
    # Hai thành phần dài bằng nhau: a nhỏ hơn khi chữ số khác nhau đầu tiên của a nhỏ hơn
    bang = 0
    if chung < ngan and a[chung] < b[chung]:
        bang = sum(fa[p] * fb[p] for p in range(chung + 1, ngan + 1))

    kq = 0
    cach, mo = 1, 0  # cach: số cách tách phần đầu a[:i]
    for i in range(chung + 1):
        if i == len(a):
            if len(b) > len(a):
                kq += cach * fb[i]
        elif i < len(b) and b[i] != '0':
            if a[i] == '0':
                kq += cach * fa[i + 1] * gb[i + 1]
            else:
                kq += cach * (ngan_hon[i + 1] + bang)
        if i < chung:
            tiep = (mo + cach) % MOD
            if a[i] != '0':
                mo = tiep
            cach = tiep
    print(kq % MOD)
''', '''
Hai phiên bản giống nhau ở vài thành phần đầu, rồi khác nhau ở một thành phần. Các thành phần giống nhau được viết từ cùng một phần đầu của A và B, nên hai thành phần khác nhau đầu tiên bắt đầu ở cùng một vị trí i.
Với mỗi vị trí i, số cách là tích của ba phần: số cách tách phần đầu chung, số cách chọn hai thành phần khác nhau, số cách tách phần còn lại.
Tính trước f[i] là số cách tách từ vị trí i tới hết xâu. Nếu chữ số ở i là 0 thì thành phần chỉ có thể là 0, ngược lại thành phần có thể kết thúc ở bất kỳ đâu.
Hai thành phần không có số 0 ở đầu: thành phần ngắn hơn là số nhỏ hơn. Nếu dài bằng nhau thì so sánh chữ số khác nhau đầu tiên, vị trí này không phụ thuộc vào i. Nhờ vậy cả hai loại đều tính được bằng tổng dồn.
Đừng quên hai trường hợp riêng: thành phần của A bằng 0, và cả xâu A là phần đầu của xâu B.
''', ['3\n21 23\n10 100\n5 50', '1\n120 12'], _phien_ban, _phien_ban2,
    an=[('1\n0 0', 'Hai phiên bản luôn bằng nhau.'), ('2\n1 10\n10 1', 'Một xâu là phần đầu của xâu kia.'), ('3\n0 1\n1 0\n00 01', 'Có thành phần bằng 0.'), ('2\n999 1000\n1000 999', 'Độ dài khác nhau.')],
    lon=[(['10\n', S(3, 1000, '0123456789'), ' ', S(3, 990, '0123456789'), '9999999999\n', S(4, 600, '12'), '1', S(5, 399, '01'), ' ', S(4, 600, '12'), '2', S(6, 399, '01'), '\n', S(7, 1000, '0'), ' ', S(7, 999, '0'), '\n', S(8, 1000, '1'), ' ', S(8, 1000, '1'), '\n', '\n'.join(['5 7', '40 400', '7 70', '12 1', '0 9', '31 4'])], 'T và độ dài lớn nhất.')])


def _tuong_hop_le(p, tuong, u, v):
    """Thêm bức tường u, v có giữ đúng các điều kiện của đề hay không."""
    def q(a, b, c):
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

    def tren(a, b, c):
        return q(a, b, c) == 0 and min(a[0], b[0]) <= c[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= c[1] <= max(a[1], b[1])
    if any(tren(p[u], p[v], p[w]) for w in range(len(p)) if w not in (u, v)):
        return False
    for a, b in tuong:
        if not {a, b} & {u, v} and q(p[a], p[b], p[u]) * q(p[a], p[b], p[v]) < 0 and q(p[u], p[v], p[a]) * q(p[u], p[v], p[b]) < 0:
            return False
    return not any(_ben_trong([p[i] for i in c], p[w]) for c in _vong([*tuong, (u, v)]) for w in range(len(p)) if w not in c)


def _ben_trong(vong, d):
    co = False
    for (a, b), (c, e) in zip(vong, vong[1:] + vong[:1]):
        if (b > d[1]) != (e > d[1]) and d[0] < a + (c - a) * (d[1] - b) / Fraction(e - b):
            co = not co
    return co


def _vong(tuong):
    """Mọi vòng khép kín không lặp đỉnh của đồ thị nhỏ."""
    ke = {}
    for a, b in tuong:
        ke.setdefault(a, []).append(b)
        ke.setdefault(b, []).append(a)
    ra = {}

    def di(d):
        for x in ke[d[-1]]:
            if x == d[0] and len(d) > 2:
                ra.setdefault(frozenset(zip(d, d[1:] + d[:1])) if d[1] < d[-1] else None, d[:])
            elif x > d[0] and x not in d:
                di([*d, x])
    for s in ke:
        di([s])
    ra.pop(None, None)
    return list(ra.values())


def _tuong2(t):
    d = dong(t)
    n, m = d[0]
    p, tuong = d[1:n + 1], [(a - 1, b - 1) for a, b in d[n + 1:]]
    kq = []
    for k in range(1, m + 1):
        vong = sorted(((abs(sum(p[a][0] * p[b][1] - p[b][0] * p[a][1] for a, b in zip(c, c[1:] + c[:1]))), set(c)) for c in _vong(tuong[:k])), key=lambda x: -x[0])
        tong = 0
        # Hai vòng có chung từ hai đỉnh trở lên thì thuộc cùng một vùng, vòng lớn nhất là biên của vùng
        while vong:
            s, dinh = vong[0]
            tong += s
            vong = [x for x in vong if len(x[1] & dinh) < 2]
        kq.append(tong)
    return [kq]


def _tuong(r):
    n = r.randint(2, 6)
    p = r.sample(list(product(range(5), repeat=2)), n)
    cap = list(combinations(range(n), 2))
    r.shuffle(cap)
    tuong = []
    for c in cap[:r.randint(1, 15)]:
        u, v = r.sample(c, 2)
        if _tuong_hop_le(p, tuong, u, v):
            tuong.append((u, v))
    if not tuong:
        return _tuong(r)
    return '\n'.join([f'{n} {len(tuong)}', *(f'{x} {y}' for x, y in p), *(f'{u + 1} {v + 1}' for u, v in tuong)])


def _tuong_lon(r, cum, n, m, canh):
    """Nhiều cụm tháp, mỗi cụm là đa giác lồi được chia bằng các đường chéo không cắt nhau, các cụm nối với nhau bằng cầu.

    Các tháp còn lại nằm trên một đường thẳng ở phía trên và nối tiếp nhau.
    """
    p, tuong = [], []
    for k in range(cum):
        diem = sorted({(r.randint(0, canh - 1), r.randint(0, canh - 1)) for _ in range(9 * canh)})
        bao = []
        for ds in diem, diem[::-1]:
            nua = []
            for x in ds:
                while len(nua) > 1 and (nua[-1][0] - nua[-2][0]) * (x[1] - nua[-2][1]) - (nua[-1][1] - nua[-2][1]) * (x[0] - nua[-2][0]) <= 0:
                    nua.pop()
                nua.append(x)
            bao += nua[:-1]
        dau = len(p)
        p += [(x + k * (canh + 1), y) for x, y in bao]

        def chia(a, b):
            if b - a > 1:
                c = r.randint(a + 1, b - 1)
                tuong.append((dau + a, dau + b))
                chia(a, c)
                chia(c, b)
            else:
                tuong.append((dau + a, dau + b))
        chia(0, len(bao) - 1)
        if k:
            truoc = max(range(cu, dau), key=lambda i: p[i])
            tuong.append((truoc, min(range(dau, len(p)), key=lambda i: p[i])))
        cu = dau
    for x in [0, *sorted(r.sample(range(1, 1000), n - len(p) - 2)), 1000]:
        p.append((x, 1000))
        if x:
            tuong.append((len(p) - 2, len(p) - 1))
    r.shuffle(tuong)
    tuong = tuong[:m]
    so = r.sample(range(len(p)), len(p))
    q = [None] * len(p)
    for i, x in enumerate(so):
        q[x] = p[i]
    return '\n'.join([f'{len(p)} {len(tuong)}', *(f'{x} {y}' for x, y in q), *(f'{so[u] + 1} {so[v] + 1}' for u, v in tuong)])


bai('icpc26na-b', 5, 'Đồ thị phẳng, diện tích đa giác', '''
Trong một trò chơi xây thành phố có N tòa tháp, tháp thứ i nằm ở điểm (X_i, Y_i). Người chơi lần lượt xây M bức tường, mỗi bức tường là đoạn thẳng nối hai tháp. Các bức tường được xây sao cho:
- Hai bức tường không cắt nhau, chỉ có thể gặp nhau ở tháp chung.
- Bức tường không đi qua tháp nào khác ngoài hai tháp ở hai đầu.
- Không có tháp nào nằm hẳn bên trong một đa giác có các cạnh là những bức tường.
Một điểm được bảo vệ nếu nó nằm trong một đa giác có các cạnh là những bức tường đã xây.
Sau mỗi bức tường, hãy tính hai lần tổng diện tích của phần được bảo vệ. Số này luôn là số nguyên.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm X_i và Y_i; M dòng cuối, mỗi dòng gồm số thứ tự của hai tháp được nối, theo thứ tự xây.
Ra: một dòng gồm M số, số thứ i ứng với lúc vừa xây xong bức tường thứ i.
Giới hạn: 2 ≤ N ≤ 200, 1 ≤ M ≤ 250, 0 ≤ X_i ≤ 1000, 0 ≤ Y_i ≤ 1000.
''', '''
from math import atan2

n, m = map(int, input().split())
p = [tuple(map(int, input().split())) for _ in range(n)]
noi = [[] for _ in range(n)]  # noi[u]: các tháp nối với u, xếp ngược chiều kim đồng hồ

def dien_tich(u, v):
    """Đi từ u tới v rồi luôn rẽ trái gắt nhất cho tới khi quay lại. Trả về hai lần diện tích có dấu."""
    tong = 0
    a, b = u, v
    while True:
        tong += p[a][0] * p[b][1] - p[b][0] * p[a][1]
        a, b = b, noi[b][noi[b].index(a) - 1]
        if (a, b) == (u, v):
            return tong

tong = 0
kq = []
for _ in range(m):
    u, v = map(int, input().split())
    u -= 1
    v -= 1
    for a, b in (u, v), (v, u):
        noi[a].append(b)
        noi[a].sort(key=lambda x: atan2(p[x][1] - p[a][1], p[x][0] - p[a][0]))
    trai, phai = dien_tich(u, v), dien_tich(v, u)
    # Một phía là vùng vừa khép kín (diện tích dương), phía kia là bên ngoài (diện tích âm)
    if min(trai, phai) < 0 < max(trai, phai):
        tong += max(trai, phai)
    kq.append(tong)
print(*kq)
''', '''
Các bức tường không cắt nhau nên chúng chia mặt phẳng thành các vùng. Phần được bảo vệ là hợp của mọi vùng khép kín, chỉ có vùng bên ngoài là không được bảo vệ.
Khi xây một bức tường nối hai tháp chưa liên thông thì không có vùng nào mới. Khi hai tháp đã liên thông thì bức tường chia một vùng thành hai.
Nếu vùng bị chia nằm bên trong thì phần được bảo vệ không đổi. Nếu bức tường được xây ở bên ngoài thì có thêm đúng một vùng khép kín mới.
Muốn đi quanh vùng ở bên trái của bức tường từ u tới v: tới mỗi tháp thì chọn bức tường tiếp theo bằng cách rẽ trái gắt nhất. Muốn vậy hãy xếp các bức tường ở mỗi tháp theo góc.
Trong lúc đi, tính diện tích có dấu. Vùng khép kín cho số dương, còn vùng bên ngoài cho số âm hoặc bằng 0.
''', ['5 6\n0 0\n3 0\n3 3\n0 3\n5 1\n1 2\n2 3\n3 1\n3 4\n4 1\n2 5', '6 7\n0 0\n2 0\n1 2\n4 0\n6 0\n5 2\n1 2\n2 3\n1 3\n2 4\n4 5\n5 6\n6 4'], _tuong, _tuong2,
    an=[('2 1\n0 0\n1 1\n2 1', 'Chỉ có một bức tường.'), ('5 5\n0 0\n4 0\n4 4\n0 4\n6 1\n1 2\n2 3\n3 4\n4 1\n5 2', 'Bức tường cuối không khép kín vùng nào.'), ('5 7\n0 0\n4 0\n4 4\n0 4\n6 2\n1 2\n2 5\n5 3\n3 4\n4 1\n2 3\n1 3', 'Vùng bên trong bị chia nhỏ dần.')],
    lon=[(_tuong_lon(random.Random(3), 9, 200, 250, 110), 'N và M lớn nhất.'), (_tuong_lon(random.Random(4), 3, 100, 120, 330), 'Các vùng có diện tích lớn.')],
    ten={'X_i': '[x[0] for x in dong[1:n + 1]]', 'Y_i': '[x[1] for x in dong[1:n + 1]]'}, ngoai=('i',))


def _keo_mau2(t):
    c = tuple(sorted(dong(t)[1]))
    cac = {c: 0}
    hang = [c]
    buoc = []
    for s in hang:
        if len(s) == 1:
            buoc.append([])
            continue
        cap = [(i, j) for i in range(len(s)) for j in range(len(s)) if i != j]
        tong = sum(s[i] * s[j] for i, j in cap)
        b = []
        for i, j in cap:
            x = list(s)
            x[i] += 1
            x[j] -= 1
            x = tuple(sorted(y for y in x if y))
            if x not in cac:
                cac[x] = len(cac)
                hang.append(x)
            b.append((cac[x], Fraction(s[i] * s[j], tong)))
        buoc.append(b)
    n = len(hang)
    a = [[Fraction(i == j) for j in range(n)] + [Fraction(bool(buoc[i]))] for i in range(n)]
    for i, b in enumerate(buoc):
        for j, xs in b:
            a[i][j] -= xs
    for i in range(n):
        k = next(k for k in range(i, n) if a[k][i])
        a[i], a[k] = a[k], a[i]
        a[i] = [x / a[i][i] for x in a[i]]
        for k in range(n):
            if k != i and a[k][i]:
                h = a[k][i]
                a[k] = [x - h * y for x, y in zip(a[k], a[i])]
    x = a[0][n]
    return x.numerator * pow(x.denominator, -1, 1000000007) % 1000000007


def _keo_mau(r):
    n = r.randint(1, 4)
    c = [1] * n
    for _ in range(r.randint(0, 7 - n)):
        c[r.randrange(n)] += 1
    return f"{n}\n{' '.join(map(str, c))}"


bai('icpc26na-c', 5, 'Kỳ vọng, tìm đại lượng giảm đều', '''
Một hũ có rất nhiều viên kẹo thần kỳ thuộc N màu, màu thứ i có C_i viên.
Chừng nào trong hũ còn ít nhất hai màu thì lặp lại việc sau:
- Chọn ngẫu nhiên hai viên kẹo khác màu, mọi cặp hai viên khác màu có khả năng được chọn như nhau.
- Chọn ngẫu nhiên một trong hai viên đó, khả năng như nhau, rồi đổi màu của nó thành màu của viên kia.
Hãy tính số lần trung bình (kỳ vọng) phải làm cho tới khi mọi viên kẹo cùng một màu.
Giá trị này viết được thành phân số tối giản P / Q. Hãy in ra số X không âm, nhỏ hơn 1000000007 sao cho X × Q và P có cùng số dư khi chia cho 1000000007.
Vào: dòng đầu là số N; dòng thứ hai gồm N số C_i.
Ra: số X.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ C_i ≤ 10^9.
''', '''
n = int(input())
c = list(map(int, input().split()))
tong = sum(c)
# Số cặp kẹo khác màu
cap = (tong ** 2 - sum(x ** 2 for x in c)) // 2
print(cap % (10 ** 9 + 7))
''', '''
Hãy thử với hai màu có a và b viên. Mỗi lần làm, số viên màu thứ nhất tăng 1 hoặc giảm 1 với khả năng như nhau. Đây là bài toán quen thuộc và đáp số là a x b.
Với nhiều màu, hãy tìm một đại lượng thay đổi trung bình đúng bằng nhau sau mỗi lần làm, dù đang chọn cặp màu nào.
Xét tổng các bình phương của số viên mỗi màu. Nếu chọn hai màu có a và b viên thì tổng này thay đổi 2a - 2b + 2 hoặc 2b - 2a + 2, trung bình là tăng 2.
Tổng số viên không đổi nên số cặp kẹo khác màu giảm trung bình đúng 1 sau mỗi lần làm. Khi kết thúc, số cặp này bằng 0.
Vậy số lần trung bình đúng bằng số cặp kẹo khác màu lúc đầu. Đáp số là số nguyên, chỉ cần lấy số dư.
''', ['3\n2 1 2', '2\n3 4'], _keo_mau, _keo_mau2,
    an=[('1\n1', 'Chỉ có một viên kẹo.'), ('1\n6', 'Mọi viên kẹo đã cùng màu.'), ('4\n1 1 1 1', 'Mọi viên kẹo khác màu nhau.')],
    lon=[(['300\n', X(300, '1000000000', ' ')], 'N và C lớn nhất.'), (['300\n', R(3, 300, 1, 10 ** 9, ' ')], 'N lớn nhất.'), ('2\n1000000000 999999999', 'Đáp số vượt quá 1000000007 rất nhiều.')], ngoai=('P', 'Q', 'X', 'a', 'b'))


def _nu_hoang2(t):
    (n,), *c = dong(t)
    ke = [set() for _ in range(n)]
    for u, v in c:
        ke[u].add(v)
        ke[v].add(u)

    def di():
        thu_tu, da = [], set()

        def tham(u):
            thu_tu.append(u)
            da.add(u)
            for v in sorted(ke[u]):
                if v not in da:
                    tham(v)
        tham(0)
        return thu_tu
    goc = di()
    dem = 0
    for u, v in combinations(range(n), 2):
        if v not in ke[u]:
            ke[u].add(v)
            ke[v].add(u)
            dem += di() == goc
            ke[u].remove(v)
            ke[v].remove(u)
    return dem


def _nu_hoang(r, n=None, gan=None, xao=None):
    """xao: tỉ lệ đổi chỗ các số, nhỏ thì con gần như luôn có số lớn hơn cha."""
    n = n or r.randint(3, 8)
    gan = gan or r.choice([1, 2, 9])
    so = list(range(1, n))
    for _ in range(int(n * (r.choice([0, 0.3, 2]) if xao is None else xao))):
        i, j = r.randrange(n - 1), r.randrange(n - 1)
        so[i], so[j] = so[j], so[i]
    so = [0, *so]
    c = [r.sample((so[r.randint(max(0, i - gan), i - 1)], so[i]), 2) for i in range(1, n)]
    r.shuffle(c)
    return '\n'.join([str(n), *(f'{u} {v}' for u, v in c)])


bai('icpc26na-d', 5, 'Duyệt cây theo chiều sâu, đếm cặp', '''
Vương quốc Exordia có N thành phố, đánh số từ 0 đến N - 1, nối với nhau bằng N - 1 con đường hai chiều sao cho luôn đi được giữa hai thành phố bất kỳ.
Hằng năm nữ hoàng vi hành theo quy tắc sau. Bà bắt đầu ở kinh đô, thành phố 0. Ở mỗi thành phố:
- Nếu còn thành phố chưa thăm nối trực tiếp với nơi đang đứng thì bà tới thành phố có số nhỏ nhất trong các thành phố đó.
- Nếu không còn, bà quay lại thành phố mà từ đó bà đã tới đây lần đầu. Nếu đang ở kinh đô thì chuyến đi kết thúc.
Thứ tự thăm là dãy các thành phố theo thứ tự được thăm lần đầu.
Nữ hoàng muốn xây thêm đúng một con đường nối hai thành phố chưa nối trực tiếp với nhau, nhưng thứ tự thăm phải giữ nguyên như cũ. Hãy đếm số cách xây con đường đó.
Vào: dòng đầu là số N; N - 1 dòng tiếp theo, mỗi dòng gồm hai thành phố được nối bởi một con đường.
Ra: số cách xây.
Giới hạn: 3 ≤ N ≤ 2000.
''', '''
from bisect import bisect_left, insort

n = int(input())
ke = [[] for _ in range(n)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

thu_tu = []         # thứ tự thăm
het = [0] * n       # het[u]: vị trí trong thu_tu ngay sau khi thăm xong mọi thành phố đi qua u
duong = []          # các thành phố trên đường từ kinh đô tới nơi đang đứng, không kể kinh đô, xếp tăng dần
dem = 0
viec = [0]
while viec:
    u = viec.pop()
    if u < 0:
        # Đã thăm xong mọi thành phố đi qua ~u
        het[~u] = len(thu_tu)
        duong.remove(~u)
        continue
    thu_tu.append(u)
    # Đường mới nối u với một thành phố phía trước nó trên đường đi
    dem += bisect_left(duong, u)
    if u > 0:
        insort(duong, u)
        viec.append(~u)
    # ke[u] chỉ còn các thành phố được thăm từ u
    ke[u].sort(reverse=True)
    for v in ke[u]:
        ke[v].remove(u)
        viec.append(v)

# Đường mới nối u với thành phố được thăm ngay sau khi rời hẳn u
for u in range(1, n):
    if het[u] < n and max(ke[u], default=0) < thu_tu[het[u]]:
        dem += 1
print(dem)
''', '''
Gọi u là thành phố được thăm trước, v là thành phố được thăm sau trong hai đầu của con đường mới. Có hai trường hợp.
Trường hợp một: trên đường từ kinh đô tới v có đi qua u, đi tiếp từ u thì tới c rồi mới tới v. Đứng ở u, nữ hoàng thấy thêm v. Thứ tự giữ nguyên khi v lớn hơn c, vì khi đó bà vẫn tới c trước, rồi thăm v như cũ.
Vậy với mỗi v, đếm số thành phố c trên đường từ kinh đô tới v (không kể kinh đô và v) có số nhỏ hơn v. Giữ đường đi hiện tại trong một danh sách luôn xếp tăng dần để đếm bằng tìm kiếm nhị phân.
Trường hợp hai: u đã được thăm xong hoàn toàn trước khi tới v. Có đường mới thì bà sẽ đi thẳng từ u tới v. Vậy v phải là thành phố được thăm ngay sau khi rời hẳn u, và v phải lớn hơn mọi thành phố được thăm từ u.
Trong trường hợp hai mỗi u chỉ có nhiều nhất một v, nên chỉ cần kiểm tra N lần.
''', ['5\n0 1\n1 3\n3 4\n0 2', '4\n0 3\n3 1\n1 2'], _nu_hoang, _nu_hoang2,
    an=[('3\n0 1\n1 2', 'Ba thành phố trên một đường thẳng.'), ('3\n0 2\n2 1', 'Đường mới làm đổi thứ tự thăm.'), ('6\n0 1\n0 2\n0 3\n0 4\n0 5', 'Mọi thành phố nối trực tiếp với kinh đô.')],
    lon=[(_nu_hoang(random.Random(3), 2000, 2000, 2), 'N lớn nhất.'), (_nu_hoang(random.Random(4), 2000, 2, 0.05), 'Đường đi rất dài, số tăng gần đều.')])


bai('icpc26na-e', 4, 'Thử mọi trường hợp', '''
Cho số nguyên K. Xét hai số có ba chữ số X và Y thỏa mãn:
- Sáu chữ số của X và Y đôi một khác nhau.
- Chữ số hàng trăm của Y bằng K lần chữ số hàng đơn vị của X.
Chữ số hàng trăm của mỗi số phải khác 0. Hãy tìm giá trị nhỏ nhất của X + Y. Luôn có ít nhất một cặp số như vậy.
Vào: số K.
Ra: giá trị nhỏ nhất của X + Y.
Giới hạn: 2 ≤ K ≤ 9.
''', '''
k = int(input())
kq = 2000
for x in range(100, 1000):
    tram = k * (x % 10)
    if 1 <= tram <= 9:
        for y in range(100 * tram, 100 * tram + 100):
            if len(set(f'{x}{y}')) == 6:
                kq = min(kq, x + y)
print(kq)
''', '''
Mỗi số có 900 giá trị, thử mọi cặp thì có 810000 cặp, hơi nhiều nhưng đã gần được.
Khi đã chọn X thì chữ số hàng trăm của Y bị xác định hoàn toàn. Vì vậy với mỗi X chỉ cần thử 100 giá trị của Y.
Bỏ qua các X mà K lần chữ số hàng đơn vị bằng 0 hoặc lớn hơn 9.
Kiểm tra sáu chữ số khác nhau: viết hai số liền nhau thành một xâu rồi đưa vào tập hợp, tập hợp phải có đúng 6 phần tử.
''', ['3', '9'], lambda r: str(r.randint(2, 9)), lambda t: min(100 * a + 10 * b + c + 100 * d + 10 * e + f for a, b, c, d, e, f in permutations(range(10), 6) if a and d == int(t) * c > 0),
    an=['2', '4', '5', '6', '7', '8'])


def _do2(t):
    d = dong(t)[1:]
    (a, b, c), = d[:1]
    co = []
    x = a
    while (x - a) ** 2 <= c:
        for u in {x, 2 * a - x}:
            y = b
            while (u - a) ** 2 + (y - b) ** 2 < c:
                y += 1
            co += [(u, v) for v in {y, 2 * b - y} if all((u - e) ** 2 + (v - f) ** 2 == g for e, f, g in d) and max(abs(u), abs(v)) <= 100000]
        x += 1
    return [len(co), min(co)]


def _do(r, n=None, lon=9, d=None):
    n = n or r.randint(1, 3)
    x, y = d or (r.randint(-lon, lon), r.randint(-lon, lon))
    ra = [str(n)]
    for _ in range(n):
        a, b = r.choice([(r.randint(-lon, lon), r.randint(-lon, lon)), (r.randint(-3, 3), r.randint(-3, 3)), (0, 0)])
        ra.append(f'{a} {b} {(a - x) ** 2 + (b - y) ** 2}')
    return '\n'.join(ra)


bai('icpc26na-f', 4, 'Điểm nguyên trên đường tròn', '''
Tên trộm Bash đang trốn ở một điểm (X, Y) của thiên hà, X và Y là các số nguyên từ -100000 đến 100000. Thám tử Alexia có máy đo. Mỗi khi đứng ở một điểm, máy cho biết bình phương khoảng cách từ đó tới chỗ của Bash.
Alexia đã đo N lần ở N điểm trong lúc Bash đứng yên. Lần thứ i, Alexia đứng ở điểm (A_i, B_i) và máy cho số D_i, tức là (A_i - X)^2 + (B_i - Y)^2 = D_i.
Đề gốc là bài hỏi đáp, phải đuổi bắt Bash khi Bash di chuyển ngẫu nhiên. Bản này yêu cầu tìm các vị trí có thể của Bash từ các lần đo.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm A_i, B_i và D_i. Dữ liệu bảo đảm có ít nhất một vị trí phù hợp.
Ra: dòng đầu là số vị trí có thể của Bash. Dòng thứ hai là tọa độ của vị trí có X nhỏ nhất, nếu có nhiều vị trí như vậy thì chọn vị trí có Y nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 20, -100000 ≤ A_i ≤ 100000, -100000 ≤ B_i ≤ 100000, 0 ≤ D_i ≤ 10^10.
''', '''
from math import isqrt

LON = 100000
n = int(input())
do = [tuple(map(int, input().split())) for _ in range(n)]
a, b, d = do[0]
co_the = set()
for x in range(max(-LON, a - isqrt(d)), min(LON, a + isqrt(d)) + 1):
    con = d - (x - a) ** 2
    cao = isqrt(con)
    if cao * cao == con:
        for y in b - cao, b + cao:
            if abs(y) <= LON and all((u - x) ** 2 + (v - y) ** 2 == e for u, v, e in do):
                co_the.add((x, y))
print(len(co_the))
print(*min(co_the))
''', '''
Biết một lần đo thì Bash nằm trên đường tròn có tâm là chỗ đứng của Alexia. Có rất ít điểm nguyên nằm trên một đường tròn.
Bán kính không quá 100000, nên có thể thử mọi giá trị của X. Với mỗi X, phần còn lại của D phải là một số chính phương.
Dùng isqrt để lấy phần nguyên của căn bậc hai. Hàm này tính với số nguyên nên không có sai số như sqrt.
Mỗi X cho nhiều nhất hai giá trị Y đối xứng nhau. Khi hai giá trị trùng nhau thì chỉ được đếm một lần, vì vậy cất các vị trí vào tập hợp.
Cuối cùng kiểm tra lại từng vị trí với mọi lần đo khác, và bỏ các vị trí nằm ngoài thiên hà.
''', ['1\n1 2 25', '3\n0 0 50\n8 1 1\n4 4 18'], _do, _do2,
    an=[('1\n5 -5 0', 'Alexia đứng đúng chỗ của Bash.'), ('2\n0 0 25\n0 0 25', 'Hai lần đo ở cùng một chỗ.'), ('2\n0 0 65\n5 0 50', 'Còn hai vị trí đối xứng nhau.'), ('1\n-100000 0 25', 'Một số điểm nằm ngoài thiên hà.'), ('1\n7 100000 25', 'Một số điểm nằm phía trên thiên hà.')],
    lon=[('1\n0 0 10000000000', 'D lớn nhất.'), ('1\n-20 35 9241938225', 'Đường tròn lớn có nhiều điểm nguyên.'), (_do(random.Random(4), 20, 35000), 'N lớn nhất.'), ('2\n100000 -100000 10000000000\n100000 100000 10000000000', 'Alexia đứng ở góc của thiên hà.')],
    ten={'A_i': '[x[0] for x in dong[1:]]', 'B_i': '[x[1] for x in dong[1:]]', 'D_i': '[x[2] for x in dong[1:]]'}, ngoai=('X', 'Y', 'i'))


def _day_gcd2(t):
    kq = []
    for b in dong(t)[2::2]:
        tot = None
        # Mỗi số không cần lớn hơn tích hai số bên cạnh nó
        def thu(i, truoc, tong):
            nonlocal tot
            if tot is not None and tong >= tot:
                return
            if i == len(b) + 1:
                tot = tong
                return
            for x in range(1, (b[i - 1] if i else 1) * (b[i] if i < len(b) else 1) + 1):
                if i == 0 or gcd(truoc, x) == b[i - 1]:
                    thu(i + 1, x, tong + x)
        thu(0, 0, 0)
        kq.append(-1 if tot is None else tot)
    return kq


def _day_gcd(r):
    ra = []
    for _ in range(r.randint(1, 3)):
        n = r.randint(2, 5)
        if r.random() < 0.6:
            a = [r.choice([1, 2, 3, 4, 6, 8, 12]) for _ in range(n)]
            b = [gcd(x, y) for x, y in zip(a, a[1:])]
        else:
            b = [r.choice([1, 1, 2, 3, 4, 6]) for _ in range(n - 1)]
        ra += [str(n), ' '.join(map(str, b))]
    return '\n'.join([str(len(ra) // 2), *ra])


def _day_gcd_lon(r, t, n, hong=()):
    ra = []
    nt = [2, 3, 5, 7, 11, 13, 17, 19, 23]
    for i in range(t):
        a = []
        for _ in range(n):
            x = 1
            while x < 10 ** 8:
                x *= r.choice(nt)
            a.append(x)
        b = [gcd(x, y) for x, y in zip(a, a[1:])]
        if i in hong:
            b[n // 2 - 1:n // 2 + 2] = [6, 1, 9]
        ra += [str(n), ' '.join(map(str, b))]
    return '\n'.join([str(t), *ra])


bai('icpc26na-g', 5, 'Ước chung lớn nhất và bội chung nhỏ nhất', '''
Với dãy A gồm N số nguyên dương, dãy ước chung của A là dãy B gồm N - 1 số, trong đó B_i là ước chung lớn nhất của A_i và A_(i+1). Ví dụ dãy ước chung của 4, 6, 9 là 2, 3.
Cho dãy B. Hãy tìm dãy A gồm các số nguyên dương có dãy ước chung đúng bằng B sao cho tổng các số của A nhỏ nhất có thể.
Đề gốc yêu cầu in dãy A. Bản này chỉ yêu cầu in tổng nhỏ nhất.
Vào: dòng đầu là số T, số bộ dữ liệu. Mỗi bộ gồm hai dòng: dòng thứ nhất là số N, dòng thứ hai gồm N - 1 số B_i.
Ra: với mỗi bộ, in tổng nhỏ nhất trên một dòng, hoặc -1 nếu không có dãy A nào.
Giới hạn: 1 ≤ T ≤ 10, 2 ≤ N ≤ 1000, 1 ≤ B_i ≤ 10^9.
''', '''
from math import gcd, lcm

t = int(input())
for _ in range(t):
    n = int(input())
    b = list(map(int, input().split()))
    # A_i phải là bội của cả hai số cạnh nó trong dãy B
    a = [lcm(x, y) for x, y in zip([1] + b, b + [1])]
    if all(gcd(x, y) == z for x, y, z in zip(a, a[1:], b)):
        print(sum(a))
    else:
        print(-1)
''', '''
Số A_i chia hết cho cả hai ước chung mà nó tạo ra, là B_(i-1) và B_i. Vậy A_i phải là bội của bội chung nhỏ nhất của hai số này.
Lấy A_i đúng bằng bội chung nhỏ nhất đó thì mỗi số đều nhỏ nhất có thể, nên tổng cũng nhỏ nhất. Số đầu và số cuối chỉ có một số cạnh bên, chọn đúng bằng số đó.
Còn phải kiểm tra lại: ước chung của hai số liền nhau có đúng bằng B_i không? Nó luôn chia hết cho B_i nhưng có thể lớn hơn, ví dụ B = 4, 1, 2.
Nếu với dãy A nhỏ nhất mà ước chung đã lớn hơn B_i thì mọi dãy A khác cũng vậy, vì các số khác đều là bội của các số này. Khi đó in -1.
''', ['3\n4\n2 3 2\n4\n4 1 2\n2\n5', '1\n5\n6 2 4 3'], _day_gcd, _day_gcd2,
    an=[('1\n2\n1', 'Chỉ có hai số.'), ('2\n3\n1 1\n3\n6 6', 'Mọi ước chung bằng nhau.'), ('1\n4\n6 1 4', 'Hai số cách nhau vẫn có ước chung.')],
    lon=[(_day_gcd_lon(random.Random(3), 10, 1000, (2, 7)), 'T và N lớn nhất.'), ('2\n4\n1000000000 999999999 1000000000\n3\n1000000000 1000000000', 'Các số lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'B_i': '[y for x in dong[2::2] for y in x]'}, ngoai=('A_i', 'i'))


def _robot2(t):
    d = t.split('\n')
    kq = []
    for x in d[2:]:
        k, u = x.split()
        o = [0]
        for i in range(len(d[1]) + 1):
            for c in (u if i == int(k) else '') + d[1][i:i + 1]:
                o.append(o[-1] + {'U': 1j, 'D': -1j, 'L': -1, 'R': 1}[c])
        kq.append(len(set(o)))
    return kq


def _robot(r, n=None, q=None, abc=None):
    n, q = n or r.randint(1, 9), q or r.randint(1, 4)
    abc = abc or r.choice(['UDLR', 'UR', 'LR', 'URL'])
    ra = [f'{n} {q}', ''.join(r.choice(abc) for _ in range(n))]
    return '\n'.join([*ra, *(f"{r.randint(0, n)} {''.join(r.choice('UDLR') for _ in range(r.randint(1, 4 if n < 10 else 10)))}" for _ in range(q))])


bai('icpc26na-h', 4, 'Mô phỏng, tập hợp', '''
Một con rô bốt lau nhà chạy trên nền nhà rất rộng gồm các ô vuông. Rô bốt bắt đầu ở ô (0, 0) và làm theo chương trình là một xâu gồm N ký tự. Từ ô (x, y), các lệnh có nghĩa như sau: U đi tới ô (x, y + 1), D đi tới ô (x, y - 1), L đi tới ô (x - 1, y), R đi tới ô (x + 1, y).
Minh thấy rô bốt đi qua ít ô quá nên muốn chèn thêm một đoạn lệnh vào chương trình. Có Q phương án. Phương án thứ j chèn đoạn lệnh S_j vào ngay sau ký tự thứ P_j của chương trình ban đầu, nếu P_j = 0 thì chèn vào đầu chương trình. Các phương án không liên quan tới nhau.
Với mỗi phương án, hãy đếm số ô khác nhau mà rô bốt đi qua, tính cả ô (0, 0).
Vào: dòng đầu là N và Q; dòng thứ hai là chương trình ban đầu; Q dòng tiếp theo, mỗi dòng gồm P_j và S_j.
Ra: với mỗi phương án, in số ô khác nhau trên một dòng.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ Q ≤ 100, 0 ≤ P_j ≤ N, mỗi đoạn lệnh S_j có từ 1 đến 10 ký tự.
''', '''
BUOC = {'U': (0, 1), 'D': (0, -1), 'L': (-1, 0), 'R': (1, 0)}
n, q = map(int, input().split())
goc = input()
for _ in range(q):
    p, them = input().split()
    p = int(p)
    x = y = 0
    da_qua = {(0, 0)}
    for lenh in goc[:p] + them + goc[p:]:
        dx, dy = BUOC[lenh]
        x += dx
        y += dy
        da_qua.add((x, y))
    print(len(da_qua))
''', '''
Tạo chương trình mới bằng cách cắt chương trình ban đầu thành hai phần rồi nối: phần trước vị trí P, đoạn chèn thêm, phần sau.
Cho rô bốt chạy thử, ghi lại mọi ô đã đi qua vào một tập hợp. Tập hợp tự bỏ các ô trùng nhau nên chỉ cần in số phần tử.
Đừng quên ô xuất phát (0, 0), và nhớ rằng P = 0 vẫn đúng với cách cắt xâu của Python.
Mỗi phương án cần khoảng N bước, tổng cộng khoảng 100000 bước. Đề gốc có 100000 phương án nên phải tính trước số ô của phần đầu, phần cuối và chỗ hai phần chồng lên nhau.
''', ['6 3\nRRUULL\n0 D\n3 LL\n6 LDD', '1 1\nU\n1 D'], _robot, _robot2,
    an=[('4 2\nLRLR\n2 U\n0 RL', 'Rô bốt đi qua đi lại.'), ('8 2\nURDLURDL\n4 R\n8 UU', 'Rô bốt đi vòng tròn.')],
    lon=[(_robot(random.Random(3), 1000, 100), 'N và Q lớn nhất.'), (_robot(random.Random(4), 1000, 100, 'UDLRRU'), 'Rô bốt đi xa dần.')],
    ten={'P_j': '[x[0] for x in dong[2:]]'}, ngoai=('j', 'S_j', 'x', 'y', 'P'))


def _phong_van2(t):
    d = [x.split() for x in t.split('\n')]
    n = int(d[0][0])
    diem = [tuple(map(int, x)) for x in d[1:n + 1]]
    hon = {(u, v): sum(a > b for a, b in zip(diem[u], diem[v])) > 1 for u, v in permutations(range(n), 2)}
    kq = []
    for loai, *x in d[n + 1:]:
        x = [int(y) - 1 for y in x]
        if loai == 'STACK':
            kq.append(next([u + 1 for u in p] for p in permutations(range(n)) if all(hon[c] for c in zip(p, p[1:]))))
        elif loai == 'REV':
            hon[x[0], x[1]], hon[x[1], x[0]] = hon[x[1], x[0]], hon[x[0], x[1]]
        else:
            for v in range(n):
                if v != x[0]:
                    hon[x[0], v] = loai == 'UP'
                    hon[v, x[0]] = loai == 'DOWN'
    return kq


def _phong_van(r, n=None, q=None, chong=0.4, doi=0.6):
    n, q = n or r.randint(1, 6), q or r.randint(1, 7)
    lon = 12 if n < 10 else 1000
    c = [r.sample([lon, *r.sample(range(1, lon), n - 1)], n) for _ in range(3)]
    ra = [f'{n} {q}', *(' '.join(map(str, x)) for x in zip(*c))]
    for i in range(q):
        if i == q - 1 or r.random() < chong:
            ra.append('STACK')
        elif n > 1 and r.random() < doi:
            ra.append('REV {} {}'.format(*r.sample(range(1, n + 1), 2)))
        else:
            ra.append(f"{r.choice(['UP', 'DOWN'])} {r.randint(1, n)}")
    return '\n'.join(ra)


bai('icpc26na-i', 5, 'Đồ thị thi đấu, chọn dần theo thứ tự', '''
Có N ứng viên cho một vị trí. Ba người phỏng vấn cho ứng viên i các điểm A_i, B_i, C_i. Không người phỏng vấn nào cho hai ứng viên cùng một điểm. Lúc đầu, ứng viên u được coi là tốt hơn ứng viên v nếu u có điểm cao hơn v ở ít nhất hai trong ba người phỏng vấn. Quan hệ này không có tính bắc cầu.
Có Q sự kiện xảy ra lần lượt, thuộc bốn loại:
- UP x: từ bây giờ x tốt hơn mọi ứng viên khác.
- DOWN x: từ bây giờ mọi ứng viên khác đều tốt hơn x.
- REV x y: đảo ngược kết quả so sánh giữa x và y.
- STACK: sếp yêu cầu xếp N hồ sơ thành một chồng, sao cho mỗi hồ sơ đều tốt hơn hồ sơ nằm ngay bên dưới nó. Chỉ so sánh hai hồ sơ nằm sát nhau.
Mỗi sự kiện chỉ thay đổi các so sánh được nhắc tới, các so sánh khác giữ nguyên. Có thể chứng minh lúc nào cũng xếp được chồng hồ sơ.
Đề gốc nhận mọi cách xếp. Bản này yêu cầu cách xếp đứng đầu theo thứ tự từ điển: hồ sơ trên cùng có số nhỏ nhất, rồi tới hồ sơ thứ hai có số nhỏ nhất, cứ như vậy.
Vào: dòng đầu là N và Q; N dòng tiếp theo, mỗi dòng gồm A_i, B_i, C_i; Q dòng cuối, mỗi dòng là một sự kiện. Có ít nhất một sự kiện STACK.
Ra: với mỗi sự kiện STACK, in một dòng gồm N số là thứ tự các hồ sơ từ trên xuống dưới.
Giới hạn: 1 ≤ N ≤ 60, 1 ≤ Q ≤ 500, 1 ≤ A_i, B_i, C_i ≤ 1000.
''', '''
n, q = map(int, input().split())
diem = [tuple(map(int, input().split())) for _ in range(n)]
# hon[u][v]: ứng viên u có tốt hơn ứng viên v hay không
hon = [[sum(x > y for x, y in zip(a, b)) >= 2 for b in diem] for a in diem]

def xep_chong():
    con = set(range(n))
    thang = [sum(h) for h in hon]  # số ứng viên trong con mà mỗi người tốt hơn
    chong = []
    while con:
        # Nhóm đứng đầu: nhóm nhỏ nhất mà mọi người trong nhóm đều tốt hơn mọi người ngoài nhóm
        nhom = []
        tong = 0
        for u in sorted(con, key=lambda x: -thang[x]):
            nhom.append(u)
            tong += thang[u]
            k = len(nhom)
            if tong == k * (k - 1) // 2 + k * (len(con) - k):
                break
        # Người nào trong nhóm này cũng có thể đứng trên cùng của phần còn lại
        chon = min(u for u in nhom if not chong or hon[chong[-1]][u])
        chong.append(chon)
        con.remove(chon)
        for u in con:
            thang[u] -= hon[u][chon]
    return chong

for _ in range(q):
    loai, *so = input().split()
    so = [int(x) - 1 for x in so]
    if loai == 'STACK':
        print(*[u + 1 for u in xep_chong()])
    elif loai == 'REV':
        x, y = so
        hon[x][y], hon[y][x] = hon[y][x], hon[x][y]
    else:
        x = so[0]
        for y in range(n):
            if y != x:
                hon[x][y] = loai == 'UP'
                hon[y][x] = loai == 'DOWN'
''', '''
Lưu một bảng cho biết ai tốt hơn ai. Mỗi sự kiện UP, DOWN chỉ sửa một hàng và một cột, REV chỉ sửa hai ô.
Muốn có cách xếp đứng đầu thì chọn dần từ trên xuống: mỗi lần lấy ứng viên có số nhỏ nhất mà phần còn lại vẫn xếp được. Vậy cần biết ai có thể đứng trên cùng của một nhóm.
Ứng viên u đứng trên cùng được khi từ u có thể đi tới mọi người còn lại qua các bước "tốt hơn". Những người như vậy tạo thành nhóm nhỏ nhất mà ai trong nhóm cũng tốt hơn mọi người ngoài nhóm.
Tìm nhóm này bằng cách đếm: xếp mọi người theo số người mà họ tốt hơn, từ nhiều tới ít. Nhóm k người đầu tiên thắng hết người ngoài khi tổng số lần thắng của họ đúng bằng k(k - 1) / 2 + k x (số người ngoài nhóm).
Sau khi chọn một người, xóa người đó và trừ số lần thắng của những người còn lại. Người tiếp theo phải thuộc nhóm đứng đầu mới và phải thua người vừa chọn.
''', ['3 4\n5 1 7\n2 6 3\n4 8 1\nSTACK\nUP 3\nREV 1 2\nSTACK', '4 2\n1 2 3\n2 3 1\n3 1 2\n9 9 9\nDOWN 4\nSTACK'], _phong_van, _phong_van2,
    an=[('1 3\n4 4 4\nSTACK\nUP 1\nSTACK', 'Chỉ có một ứng viên.'), ('5 1\n1 5 9\n2 6 7\n3 4 8\n7 1 6\n8 2 5\nSTACK', 'So sánh không có tính bắc cầu.'), ('2 3\n1 1 1\n2 2 2\nREV 2 1\nSTACK\nREV 2 1', 'Đảo ngược kết quả so sánh.')],
    lon=[(_phong_van(random.Random(3), 60, 500, 0.02, 0.9), 'N và Q lớn nhất.'), (_phong_van(random.Random(4), 60, 400, 0.02, 0.5), 'Nhiều sự kiện UP và DOWN.')],
    ten={'A_i': '[x[0] for x in dong[1:n + 1]]', 'B_i': '[x[1] for x in dong[1:n + 1]]', 'C_i': '[x[2] for x in dong[1:n + 1]]'}, ngoai=('u', 'v', 'x', 'y', 'i'))


def _bang_nhau2(s):
    n = len(s)
    kq = [min(sum(len(set(x[i:i + k])) == 1 for i in range(n - k + 1)) for x in {s[:i] + c + s[i + 1:] for i in range(n) for c in {*s, 'Q', 'Z', s[i]}}) for k in range(1, n + 1)]
    return [kq]


def _bang_nhau(r):
    n = r.randint(1, 9)
    lap = r.choice([0.3, 0.6, 0.85])
    s = r.choice('ABC')
    while len(s) < n:
        s += s[-1] if r.random() < lap else r.choice('ABC')
    return s


bai('icpc26na-j', 5, 'Đếm theo các đoạn bằng nhau', '''
Cho xâu S gồm các chữ cái in hoa. Với số nguyên dương K, một đoạn K ký tự liên tiếp của S được gọi là đoạn K đều nếu mọi ký tự của nó giống nhau. Hai đoạn bắt đầu ở hai vị trí khác nhau thì được tính là khác nhau. Ví dụ xâu AAAB có hai đoạn 2 đều và một đoạn 3 đều.
Bạn được thay nhiều nhất một ký tự của S bằng một chữ cái in hoa bất kỳ. Với mỗi K từ 1 tới độ dài của S, hãy tìm số đoạn K đều ít nhất có thể sau khi thay. Mỗi giá trị của K được xét riêng, có thể thay ở chỗ khác nhau.
Vào: xâu S.
Ra: một dòng gồm các đáp số ứng với K = 1, 2, 3, ... tới độ dài của S.
Giới hạn: S có từ 1 đến 500 chữ cái.
''', '''
from itertools import groupby

s = input()
n = len(s)
doan = [len(list(g)) for _, g in groupby(s)]
dai = max(doan)
nhieu = [0] * (n + 2)  # nhieu[k]: số đoạn bằng nhau có độ dài từ k trở lên
for d in doan:
    nhieu[d] += 1
for k in range(n, 0, -1):
    nhieu[k] += nhieu[k + 1]

kq = [0] * (n + 1)
tong = 0
for k in range(n, 0, -1):
    # Mỗi đoạn dài d góp d - k + 1, nên khi k giảm 1 thì mỗi đoạn dài từ k trở lên góp thêm 1
    tong += nhieu[k]
    # Thay một ký tự ở giữa đoạn dài nhất
    kq[k] = tong - max(0, min(k, dai - k + 1))
kq[1] = n
print(*kq[1:])
''', '''
Cắt xâu thành các đoạn dài nhất gồm những ký tự giống nhau. Đoạn dài d có d - K + 1 đoạn K đều nếu d ≥ K, ngược lại thì không có.
Thay một ký tự bằng chữ cái khác với cả hai ký tự bên cạnh thì không tạo ra đoạn K đều mới nào (với K từ 2 trở lên). Có 26 chữ cái nên luôn chọn được.
Khi thay ký tự ở vị trí nào thì mọi đoạn K đều chứa vị trí đó bị mất. Vị trí ở giữa đoạn dài d làm mất nhiều nhất, là min(K, d - K + 1) đoạn. Số này lớn nhất với đoạn dài nhất.
Tính tổng số đoạn K đều cho mọi K bằng cách đi từ K lớn về K nhỏ: khi K giảm 1 thì mỗi đoạn dài từ K trở lên góp thêm một.
Trường hợp K = 1 phải xét riêng: ký tự nào cũng là một đoạn 1 đều, thay cách nào cũng còn đủ.
''', ['AABBBB', 'Z', 'XYXYX'], _bang_nhau, _bang_nhau2,
    an=[('AAAAAAA', 'Mọi ký tự giống nhau.'), ('AABB', 'Hai đoạn dài bằng nhau.'), ('ABBBA', 'Đoạn dài nhất ở giữa.')],
    lon=[([X(500, 'A')], 'Xâu dài nhất, mọi ký tự giống nhau.'), ([X(150, 'B'), X(150, 'A'), X(51, 'AB'), X(98, 'C')], 'Có nhiều đoạn dài ngắn khác nhau.')], ngoai=('K', 'd'))


def _bang_diem2(t):
    d = [x.split() for x in t.split('\n')]
    n, m = map(int, d[0])
    hoi = [(i, j) for i in range(n) for j in range(m) if d[i + 1][j][0] == '?']
    tong = [0] * n
    for c in product((0, 1), repeat=len(hoi)):
        duoc = {x for x, y in zip(hoi, c) if y}
        bang = []
        for i in range(n):
            lam = [int(o[1:]) for j, o in enumerate(d[i + 1]) if o[0] == '+' or (i, j) in duoc]
            bang.append((-len(lam), sum(lam), i))
        for hang, (_, _, i) in enumerate(sorted(bang), 1):
            tong[i] += hang
    return ['{}/{}'.format(*Fraction(x, 2 ** len(hoi)).as_integer_ratio()) for x in tong]


def _bang_diem(r, n=None, m=None, lon=5, hoi=0.4):
    nho = n is None
    n, m = n or r.randint(1, 4), m or r.randint(1, 3)
    con = 9
    ra = [f'{n} {m}']
    for _ in range(n):
        h = []
        for _ in range(m):
            x = r.random()
            if x < hoi and (con > 0 or not nho):
                h.append(f'?{r.randint(1, lon)}')
                con -= 1
            else:
                h.append(f'+{r.randint(1, lon)}' if x < 0.8 else '-')
        ra.append(' '.join(h))
    return '\n'.join(ra)


bai('icpc26na-k', 5, 'Kỳ vọng, sắp xếp mọi khả năng', '''
Một cuộc thi có N đội và M bài. Các đội được xếp hạng từ 1 tới N theo quy tắc: đội giải được nhiều bài hơn đứng trên. Nếu số bài bằng nhau thì đội có tổng điểm phạt nhỏ hơn đứng trên. Nếu vẫn bằng nhau thì đội có số thứ tự nhỏ hơn đứng trên.
Bảng điểm bị đóng băng trong giờ cuối cùng. Ô ở hàng i, cột j cho biết tình trạng bài j của đội i:
- Dấu + kèm số P, ví dụ +20: đội đã giải được bài này và bị cộng P điểm phạt.
- Dấu -: đội không giải được bài này.
- Dấu ? kèm số P, ví dụ ?20: chưa biết kết quả. Khi mở bảng, ô này biến thành +P hoặc - với khả năng như nhau, không phụ thuộc vào các ô khác.
Với mỗi đội, hãy tính thứ hạng trung bình (kỳ vọng) sau khi mở bảng.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm M ô cách nhau một dấu cách.
Ra: N dòng, dòng thứ i là thứ hạng trung bình của đội i, viết dưới dạng phân số tối giản x/y với y dương. Nếu là số nguyên thì y = 1.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ M ≤ 8, 1 ≤ P ≤ 20000.
''', '''
from fractions import Fraction

n, m = map(int, input().split())
kha_nang = []  # (số bài đổi dấu, điểm phạt, đội, trọng số)
for i in range(n):
    ds = [(0, 0)]
    for o in input().split():
        if o != '-':
            them = [(bai - 1, phat + int(o[1:])) for bai, phat in ds]
            ds = them if o[0] == '+' else ds + them
    # Mỗi khả năng của đội i có xác suất 1 / len(ds), viết thành nang / 2 ** m
    nang = 2 ** m // len(ds)
    kha_nang += [(bai, phat, i, nang) for bai, phat in ds]
kha_nang.sort()

tren = 0           # tổng trọng số của các khả năng đứng trên
rieng = [0] * n    # phần của chính đội đó trong tổng trên
tong = [0] * n
for _, _, i, nang in kha_nang:
    tong[i] += (tren - rieng[i]) * nang
    tren += nang
    rieng[i] += nang
for x in tong:
    hang = 1 + Fraction(x, 4 ** m)
    print(f'{hang.numerator}/{hang.denominator}')
''', '''
Thứ hạng của một đội bằng 1 cộng với số đội đứng trên. Theo tính chất của kỳ vọng, thứ hạng trung bình bằng 1 cộng với tổng xác suất để từng đội khác đứng trên đội đó.
Mỗi đội có nhiều nhất 2 mũ M khả năng về số bài và điểm phạt, các khả năng này đều có cùng xác suất.
So sánh từng cặp đội với mọi cặp khả năng thì chậm. Hãy đưa mọi khả năng của mọi đội vào một danh sách chung rồi sắp xếp từ hạng cao tới hạng thấp.
Đi dọc danh sách và cộng dồn trọng số của các khả năng đã đi qua. Khi gặp một khả năng của đội i, tổng trọng số phía trước trừ đi phần của chính đội i cho biết trung bình có bao nhiêu đội đứng trên.
Dùng số nguyên cho trọng số, chỉ đổi thành phân số ở bước cuối để kết quả chính xác và đã tối giản.
''', ['3 2\n+5 ?3\n?4 +5\n- +1', '2 1\n?7\n?7'], _bang_diem, _bang_diem2,
    an=[('1 1\n-', 'Chỉ có một đội.'), ('3 1\n+9\n+9\n-', 'Đã biết mọi kết quả, có đội bằng điểm.'), ('2 3\n?1 ?1 ?1\n+1 - -', 'Có nhiều khả năng giống nhau.')],
    lon=[(_bang_diem(random.Random(3), 100, 8, 20000, 0.7), 'N và M lớn nhất.'), ('100 8\n' + '\n'.join(' '.join(['?20000'] * 8) for _ in range(100)), 'Mọi ô đều chưa biết.')],
    ten={'P': '[int(str(y)[1:]) if str(y)[0] in "+?" else int(y) for x in dong[1:] for y in x if str(y) != "-"]'}, ngoai=('i', 'j', 'x', 'y'))


def _bot_ngot2(t):
    _, c, a = dong(t)
    n = len(c)
    return max(sum({c[i]: a[i] for i in range(l, r + 1)}.values()) for l in range(n) for r in range(l, n))


def _bot_ngot(r, n=None, loai=None, lon=9):
    n = n or r.randint(1, 8)
    loai = min(n, loai or r.randint(1, n))
    return f"{n}\n{' '.join(str(r.randint(1, loai)) for _ in range(n))}\n{' '.join(str(r.randint(-lon, r.choice([lon, lon, 0]))) for _ in range(n))}"


bai('icpc26na-l', 5, 'Duyệt mọi đoạn, tập hợp', '''
Thực đơn của một nhà hàng có N món, món thứ i thuộc loại C_i. Cho thêm bột ngọt vào món thứ i thì độ ngon của món đó tăng A_i, số A_i có thể âm.
Nếu cho bột ngọt vào nhiều món cùng loại thì chỉ món cuối cùng của loại đó trong các món được cho thêm mới thay đổi độ ngon, các món trước cùng loại không đổi.
Đầu bếp chọn một đoạn gồm ít nhất một món, từ món L tới món R, rồi cho bột ngọt vào mọi món trong đoạn. Hãy tìm tổng độ ngon tăng thêm lớn nhất có thể.
Vào: dòng đầu là số N; dòng thứ hai gồm N số C_i; dòng thứ ba gồm N số A_i.
Ra: tổng độ ngon tăng thêm lớn nhất.
Giới hạn: 1 ≤ N ≤ 600, 1 ≤ C_i ≤ N, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
c = list(map(int, input().split()))
a = list(map(int, input().split()))
kq = a[0]
for r in range(n):
    # Cố định món cuối cùng, mở rộng đoạn dần sang trái
    da_co = set()
    tong = 0
    for l in range(r, -1, -1):
        if c[l] not in da_co:
            da_co.add(c[l])
            tong += a[l]
            kq = max(kq, tong)
print(kq)
''', '''
Trong một đoạn, mỗi loại chỉ tính món cuối cùng. Vì vậy nên đi từ phải sang trái: món đầu tiên gặp của mỗi loại chính là món được tính.
Cố định món cuối R của đoạn rồi mở rộng sang trái từng món. Nếu loại của món mới chưa gặp thì cộng A của nó, nếu đã gặp thì tổng không đổi.
Ghi các loại đã gặp vào một tập hợp để kiểm tra nhanh. Có khoảng N x N / 2 đoạn, mỗi đoạn chỉ tốn một bước.
Đáp số có thể âm, vì phải chọn ít nhất một món. Đừng khởi tạo đáp số bằng 0.
Đề gốc có tới một triệu món nên phải dùng cây phân đoạn để cập nhật mọi đầu trái cùng lúc.
''', ['5\n2 1 2 3 1\n4 -3 1 5 2', '3\n1 1 1\n-5 -2 -9'], _bot_ngot, _bot_ngot2,
    an=[('1\n1\n-1000000000', 'Chỉ có một món.'), ('4\n1 2 1 2\n9 8 -7 -6', 'Món sau làm mất tác dụng của món trước.'), ('4\n1 2 3 4\n5 -4 6 1', 'Mọi món khác loại nhau.')],
    lon=[(['600\n', R(3, 600, 1, 600, ' '), '\n', R(4, 600, -10 ** 9, 10 ** 9, ' ')], 'N lớn nhất.'), (['600\n', R(5, 600, 1, 9, ' '), '\n', R(6, 600, -10 ** 9, 2 * 10 ** 8, ' ')], 'Có ít loại món.'), (['600\n', ' '.join(map(str, range(1, 601))), '\n', X(600, '1000000000', ' ')], 'Đáp số lớn nhất.')], ngoai=('L', 'R', 'A'))


def _noi_chuyen2(t):
    d = t.split('\n')
    trang = [(i, j) for i, h in enumerate(d[1:]) for j, o in enumerate(h) if o == 'W']

    def dung(o, truoc, k, vua, ai, loai):
        """Câu nói có đúng không nếu ô bí mật là o."""
        minh = [x for x in k if x[ai] == o[ai]]
        kia_biet = [sum(y[1 - ai] == x[1 - ai] for y in k) == 1 for x in minh]
        if loai == 1:
            return len(minh) != 1
        if loai == 2:
            return len(minh) == 1
        if loai == 3:
            return not any(kia_biet)
        if loai == 4:
            return any(kia_biet) and not all(kia_biet)
        if loai == 5:
            return vua == 1 - ai and len(minh) == 1 and sum(x[ai] == o[ai] for x in truoc) != 1
        return kia_biet.count(False) == 1
    dau = (frozenset(trang),) * 2 + (None,)
    lop, da, kq = [dau], {dau}, {}
    buoc = 0
    while lop:
        moi = []
        for truoc, k, vua in lop:
            if len(k) == 1:
                kq.setdefault(*k, buoc)
            for ai, loai in product((0, 1), range(1, 7)):
                s = (k, frozenset(o for o in k if dung(o, truoc, k, vua, ai, loai)), ai)
                if s[1] and s not in da:
                    da.add(s)
                    moi.append(s)
        lop = moi
        buoc += 1
    return [(i + 1, j + 1, kq.get((i, j), -1)) for i, j in trang]


def _noi_chuyen(r):
    h, c = r.randint(1, 4), r.randint(1, 4)
    p = r.choice([0.3, 0.5, 0.7])
    b = [''.join('BW'[r.random() < p] for _ in range(c)) for _ in range(h)]
    if 'W' not in ''.join(b):
        b[-1] = 'W' + b[-1][1:]
    return '\n'.join([f'{h} {c}', *b])


bai('icpc26na-m', 5, 'Suy luận về hiểu biết chung, tìm kiếm theo chiều rộng', '''
Cho bảng gồm R hàng và C cột, mỗi ô màu trắng (W) hoặc màu đen (B). Người dẫn trò chọn một ô trắng làm ô bí mật, chỉ nói riêng cho An biết hàng của ô đó và chỉ nói riêng cho Bình biết cột của ô đó. Cả hai bạn đều thấy bảng, suy luận hoàn hảo, không bao giờ nói sai, và đều biết những điều này về nhau.
Sau đó hai bạn trò chuyện. Mỗi lượt có một bạn nói một câu, thứ tự tùy ý, một bạn có thể nói nhiều câu liền. Có sáu loại câu:
- Loại 1: Tôi không biết ô bí mật.
- Loại 2: Tôi biết ô bí mật.
- Loại 3: Tôi biết chắc rằng bạn không biết ô bí mật.
- Loại 4: Tôi không rõ bạn có biết ô bí mật hay không. Tức là trong các ô mà người nói thấy có thể là ô bí mật, có ô làm cho người kia biết và có ô làm cho người kia không biết.
- Loại 5: Trước khi bạn nói câu vừa rồi thì tôi không biết ô bí mật, nhưng bây giờ thì tôi biết. Câu này chỉ được nói ngay sau một câu của người kia.
- Loại 6: Nếu bạn nói rằng bạn không biết ô bí mật thì tôi sẽ biết. Tức là trong các ô mà người nói thấy có thể là ô bí mật, có đúng một ô làm cho người kia không biết.
Mỗi câu phải đúng ở thời điểm nói, tính cả những gì suy ra được từ mọi câu trước đó.
Cuộc trò chuyện thành công nếu sau câu cuối cùng, một người ngoài chỉ nhìn bảng và nghe các câu nói cũng biết được ô bí mật.
Đề gốc yêu cầu in ra một cuộc trò chuyện. Bản này hỏi số câu ít nhất của một cuộc trò chuyện thành công.
Vào: dòng đầu là R và C; R dòng tiếp theo, mỗi dòng gồm C ký tự W hoặc B. Có ít nhất một ô trắng.
Ra: với mỗi ô trắng, từ hàng trên xuống hàng dưới và trong một hàng thì từ trái sang phải, in một dòng gồm số hàng, số cột và số câu ít nhất nếu ô đó là ô bí mật. Nếu không thể thành công thì in -1 thay cho số câu.
Giới hạn: 1 ≤ R ≤ 7, 1 ≤ C ≤ 7.
''', '''
r, c = map(int, input().split())
bang = [input() for _ in range(r)]
trang = [(i, j) for i in range(r) for j in range(c) if bang[i][j] == 'W']

def chia(k, ai):
    """Chia các ô của k theo hàng (ai = 0, An) hoặc theo cột (ai = 1, Bình)."""
    nhom = {}
    for o in k:
        nhom.setdefault(o[ai], []).append(o)
    return nhom

def nghe(truoc, k, vua_noi, ai, loai):
    """Các ô của k mà bạn ai có thể nói đúng câu loại này. truoc là tập ô có thể trước câu vừa rồi."""
    cu, minh, kia = chia(truoc, ai), chia(k, ai), chia(k, 1 - ai)
    con = []
    for so, ds in minh.items():
        # Số ô làm cho người kia biết ô bí mật
        biet = sum(len(kia[o[1 - ai]]) == 1 for o in ds)
        dung = [
            len(ds) > 1,
            len(ds) == 1,
            biet == 0,
            0 < biet < len(ds),
            vua_noi == 1 - ai and len(cu[so]) > 1 and len(ds) == 1,
            len(ds) - biet == 1,
        ]
        if dung[loai]:
            con += ds
    return frozenset(con)

# Trạng thái: tập ô có thể trước câu vừa rồi, tập ô có thể bây giờ, người vừa nói
dau = (frozenset(trang), frozenset(trang), None)
so_cau = {dau: 0}
hang = [dau]
kq = {}
for tt in hang:
    truoc, k, vua_noi = tt
    if len(k) == 1:
        kq.setdefault(min(k), so_cau[tt])
    for ai in 0, 1:
        for loai in range(6):
            moi = (k, nghe(truoc, k, vua_noi, ai, loai), ai)
            # Câu không loại được ô nào thì không giúp ích gì
            if 0 < len(moi[1]) < len(k) and moi not in so_cau:
                so_cau[moi] = so_cau[tt] + 1
                hang.append(moi)
for i, j in trang:
    print(i + 1, j + 1, kq.get((i, j), -1))
''', '''
Hãy nhìn cuộc trò chuyện bằng con mắt của người ngoài. Người ngoài giữ một tập các ô có thể là ô bí mật, lúc đầu là mọi ô trắng.
Từ tập ô này suy ra được hiểu biết của hai bạn: nếu ô bí mật là o thì An coi mọi ô của tập nằm cùng hàng với o là có thể, Bình thì coi mọi ô cùng cột với o.
Mỗi câu nói cho người ngoài biết thêm: chỉ giữ lại những ô mà với chúng câu nói đó là đúng. Việc này không phụ thuộc vào ô bí mật thật sự là ô nào.
Câu loại 5 còn cần biết tình hình trước câu vừa rồi và ai vừa nói. Vì vậy trạng thái gồm ba phần: tập ô trước câu vừa rồi, tập ô bây giờ, người vừa nói.
Tìm kiếm theo chiều rộng trên các trạng thái. Lần đầu tiên gặp tập chỉ còn một ô thì số câu đã nói là đáp số cho ô đó. Số trạng thái rất nhỏ vì tập ô chỉ có thể bớt đi.
''', ['3 3\nWWB\nBWW\nBBW', '2 3\nWWW\nWWW'], _noi_chuyen, _noi_chuyen2,
    an=[('1 1\nW', 'Chỉ có một ô trắng.'), ('2 2\nWB\nBW', 'Hai bạn đều biết ngay nhưng người ngoài thì không.'), ('1 4\nWBWW', 'An luôn không biết, Bình luôn biết.'), ('4 1\nW\nW\nB\nW', 'Bảng chỉ có một cột.')],
    lon=[('7 7\nWWBBBBB\nBWWBBBB\nBBWWBBB\nBBBWWBB\nBBBBWWB\nBBBBBWW\nBBBBBBW', 'R và C lớn nhất, các ô nối tiếp nhau.'), ('7 7\nWBWBWBB\nBWWBBBW\nWWBBWBB\nBBBWWBW\nBWBWBBB\nWBBBBWW\nBBWBBWB', 'R và C lớn nhất.'), ('7 7\n' + '\n'.join(['W' * 7] * 7), 'Mọi ô đều trắng.')])
