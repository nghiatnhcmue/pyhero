"""Olympic Tin học Sinh viên 2023, khối Chuyên tin. PyHero viết lại đề, lời giải và test."""
from itertools import combinations
from math import gcd

from kit import M, R, S, T, X, bai, dong, so


def _hd(r):
    n = r.randint(1, 9)
    s = ''.join(r.choice('0011234567') for _ in range(n))
    ra = [str(r.choice([2, 3, 5, 7, 11, 13])), s, str(q := r.randint(1, 4))]
    return '\n'.join([*ra, *('{} {}'.format(*sorted((r.randint(1, n), r.randint(1, n)))) for _ in range(q))])


def _hd2(t):
    p, s, _, *hoi = t.split('\n')
    return [sum(int(s[i:j]) % int(p) == 0 for i in range(l - 1, r) for j in range(i + 1, r + 1)) for l, r in map(so, hoi)]


bai('osv23ct-a', 5, 'Số dư, đếm các cặp bằng nhau', '''
Cho xâu S gồm các chữ số và số nguyên tố P. Chỉ số hấp dẫn của một xâu là số đoạn chữ số liền nhau của xâu đó tạo thành một số chia hết cho P. Đoạn có thể bắt đầu bằng chữ số 0, ví dụ đoạn 026 là số 26. Hai đoạn ở vị trí khác nhau được tính là khác nhau.
Có Q câu hỏi, mỗi câu hỏi gồm hai số L và R. Hãy tính chỉ số hấp dẫn của xâu gồm các chữ số từ vị trí L tới vị trí R của S.
Vào: dòng đầu là số P; dòng hai là xâu S; dòng ba là số Q; Q dòng tiếp theo, mỗi dòng gồm L và R.
Ra: gồm Q dòng, mỗi dòng là một chỉ số hấp dẫn.
Giới hạn: 2 ≤ P ≤ 1000000007, S có từ 1 tới 5000 chữ số, 1 ≤ Q ≤ 200, 1 ≤ L ≤ R và R không vượt quá độ dài của S.
''', '''
from collections import Counter

p = int(input())
s = input()
n = len(s)
if p in (2, 5):
    # Chỉ cần xét chữ số tận cùng. so_cho[i], tong_cho[i]: số lượng và tổng các vị trí tận cùng được trong i chữ số đầu
    so_cho, tong_cho = [0], [0]
    for i, c in enumerate(s, 1):
        duoc = int(c) % p == 0
        so_cho.append(so_cho[-1] + duoc)
        tong_cho.append(tong_cho[-1] + i * duoc)
else:
    # du[i]: số tạo bởi các chữ số từ vị trí i tới cuối xâu, chia P lấy dư
    du = [0] * (n + 1)
    mu = 1
    for i in range(n - 1, -1, -1):
        du[i] = (du[i + 1] + int(s[i]) * mu) % p
        mu = mu * 10 % p

for _ in range(int(input())):
    l, r = map(int, input().split())
    if p in (2, 5):
        # Tận cùng ở vị trí i thì có i - L + 1 cách chọn chỗ bắt đầu
        print(tong_cho[r] - tong_cho[l - 1] - (so_cho[r] - so_cho[l - 1]) * (l - 1))
    else:
        print(sum(c * (c - 1) // 2 for c in Counter(du[l - 1:r + 1]).values()))
''', '''
Gọi D_i là số dư khi chia cho P của số tạo bởi các chữ số từ vị trí i tới hết xâu. Tính D_i từ cuối xâu về đầu xâu.
Số tạo bởi đoạn từ i tới j, nhân với một lũy thừa của 10, bằng hiệu của hai số ứng với D_i và D_{j+1}. Khi P khác 2 và 5 thì lũy thừa của 10 không chia hết cho P, nên đoạn chia hết cho P đúng khi hai số dư bằng nhau.
Vì vậy mỗi câu hỏi chỉ cần đếm số cặp bằng nhau trong một đoạn của dãy số dư. Có c số bằng nhau thì có c x (c - 1) / 2 cặp.
Khi P là 2 hoặc 5 thì cách trên sai. Lúc đó chỉ cần nhìn chữ số tận cùng: tận cùng ở vị trí i mà chia hết thì mọi chỗ bắt đầu đều được. Dùng tổng cộng dồn để trả lời ngay.
''', ['7\n21035\n2\n1 5\n2 4', '2\n1034\n2\n1 4\n3 3'], _hd, _hd2,
    an=[('3\n0\n1\n1 1', 'Số 0 chia hết cho mọi số.'), ('5\n50505\n2\n1 5\n2 5', 'P bằng 5 nên chỉ xét chữ số tận cùng.'), ('11\n1111\n2\n1 4\n2 3', 'Các đoạn có độ dài chẵn đều chia hết.')],
    lon=[(['7\n', S(3, 5000, '0123456789'), '\n200\n', '\n'.join(f'{i % 40 + 1} {5000 - i % 17}' for i in range(200))], 'S dài nhất và Q lớn nhất.'), (['1000000007\n', X(5000, '0'), '\n100\n', X(100, '1 5000', '\n')], 'P lớn nhất, mọi đoạn đều chia hết.'), (['2\n', S(5, 5000, '0123456789'), '\n200\n', '\n'.join(f'{i * 11 + 1} {5000 - i * 9}' for i in range(200))], 'P bằng 2.')],
    ten={'P': 'int(dong[0][0])', 'Q': 'int(dong[2][0])', 'L': '[int(x[0]) for x in dong[3:]]', 'R': '[int(x[1]) for x in dong[3:]]'}, ngoai=('D',))


def _keo(r):
    n, q = r.randint(1, 25), r.randint(1, 5)
    ra = [f'{n} {q}', ' '.join(str(r.randint(0, 9)) for _ in range(n))]
    for i in range(q):
        if i < q - 1 and r.random() < 0.4:
            ra.append(f'1 {r.randint(1, n)} {r.randint(0, 20)}')
        else:
            ra.append('2 {} {} {}'.format(*sorted((r.randint(1, n), r.randint(1, n))), r.randint(1, 9)))
    return '\n'.join(ra)


def _keo2(t):
    _, a, *viec = dong(t)
    kq = []
    for x in viec:
        if x[0] == 1:
            a[x[1] - 1] = x[2]
        else:
            kq.append(sum(a[i - 1] * (2 if i % x[3] == 0 or str(x[3]) in str(i) else 1) for i in range(x[1], x[2] + 1)))
    return kq


bai('osv23ct-b', 5, 'Cây chỉ số nhị phân', '''
Có N bạn xếp thành một hàng, đánh số từ 1 đến N. Bạn thứ i dự định được nhận A_i cái kẹo. Có Q thao tác thuộc hai loại:
1 I C: đổi số kẹo dự định của bạn thứ I thành C.
2 L R K: tính tổng số kẹo cần để phát cho các bạn từ L đến R. Khi phát, bạn nào có số thứ tự chia hết cho K hoặc có chứa chữ số K thì được nhận gấp đôi số kẹo dự định, các bạn khác nhận đúng số dự định.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; Q dòng tiếp theo, mỗi dòng là một thao tác.
Ra: với mỗi thao tác loại 2, in tổng số kẹo trên một dòng. Có ít nhất một thao tác loại 2.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ Q ≤ 2000, 0 ≤ A_i, C ≤ 10^9, 1 ≤ I ≤ N, 1 ≤ L ≤ R ≤ N, 1 ≤ K ≤ 9.
''', '''
from itertools import accumulate

n, q = map(int, input().split())
a = [0, *map(int, input().split())]
thao_tac = [list(map(int, input().split())) for _ in range(q)]

# he_so[k][i]: bạn i được nhận gấp mấy lần khi số được chọn là k
he_so = [[2 if k and (i % k == 0 or str(k) in str(i)) else 1 for i in range(n + 1)] for k in range(10)]
# cay[k] là cây chỉ số nhị phân của dãy số kẹo thật sự phát
cay = []
for k in range(10):
    tong = list(accumulate(x * y for x, y in zip(a, he_so[k])))
    cay.append([tong[i] - tong[i - (i & -i)] for i in range(n + 1)])

def tong_dau(k, i):
    """Tổng số kẹo phát cho i bạn đầu tiên."""
    s = 0
    while i > 0:
        s += cay[k][i]
        i -= i & -i
    return s

for loai, *so in thao_tac:
    if loai == 1:
        i, c = so
        them = c - a[i]
        a[i] = c
        for k in range(1, 10):
            j = i
            while j <= n:
                cay[k][j] += them * he_so[k][i]
                j += j & -j
    else:
        l, r, k = so
        print(tong_dau(k, r) - tong_dau(k, l - 1))
''', '''
Số K chỉ có 9 giá trị. Với mỗi giá trị của K, lập riêng một dãy ghi số kẹo thật sự mỗi bạn nhận được, bạn nào được gấp đôi thì nhân 2 sẵn.
Khi đó thao tác loại 2 chỉ là tính tổng một đoạn của dãy ứng với K, còn thao tác loại 1 đổi một phần tử ở cả 9 dãy.
Nếu cộng lại từng bạn cho mỗi thao tác thì có thể phải cộng hàng chục triệu lần. Cây chỉ số nhị phân tính tổng i phần tử đầu và đổi một phần tử đều chỉ trong khoảng 15 bước.
Ô thứ i của cây giữ tổng của một đoạn dài bằng bit 1 thấp nhất của i, tính bằng i & -i. Muốn có tổng thì cộng các ô khi bỏ dần bit thấp nhất, muốn đổi thì cập nhật các ô khi cộng dần bit thấp nhất.
''', ['12 4\n3 1 4 1 5 9 2 6 5 3 5 8\n2 1 12 5\n1 10 7\n2 9 12 1\n2 2 4 3', '3 1\n1 1 1\n2 1 3 1'], _keo, _keo2,
    an=[('1 1\n0\n2 1 1 1', 'Chỉ có một bạn.'), ('21 3\n' + ' '.join(['1'] * 21) + '\n2 1 21 2\n1 21 5\n2 12 21 2', 'Số 12, 20, 21 có chứa chữ số 2.'), ('9 2\n1 2 3 4 5 6 7 8 9\n1 9 0\n2 9 9 9', 'Đổi thành 0 cái kẹo.')],
    lon=[(['20000 2000\n', R(3, 20000, 0, 1000000000), '\n', M(4, 1800, [1, [1, 20000], [0, 1000000000]]), '\n', M(5, 200, [2, 20000, [1, 9]])], 'N và Q lớn nhất.'), (['20000 100\n', X(20000, '1000000000', ' '), '\n1 20000 1000000000\n', X(99, '2 1 20000 1', '\n')], 'Tổng lớn nhất.')],
    ten={'A': 'dong[1]', 'I': '[x[1] for x in dong[2:] if x[0] == 1]', 'C': '[x[2] for x in dong[2:] if x[0] == 1]', 'L': '[x[1] for x in dong[2:] if x[0] == 2]', 'R': '[x[2] for x in dong[2:] if x[0] == 2]', 'K': '[x[3] for x in dong[2:] if x[0] == 2]'})


def _fib2(t):
    a, b, m = so(t)
    f = [0, 1]
    while len(f) <= max(a, b):
        f.append(f[-1] + f[-2])
    return gcd(f[a], f[b]) % m


bai('osv23ct-c', 5, 'Số Fibonacci, ước chung lớn nhất', '''
Dãy số Fibonacci được tính như sau: F_0 = 0, F_1 = 1, từ F_2 trở đi mỗi số bằng tổng hai số đứng ngay trước nó.
Cho ba số nguyên dương A, B và M. Gọi U là ước chung lớn nhất của F_A và F_B. Hãy tính số dư khi chia U cho M.
Vào: một dòng gồm ba số A, B và M.
Ra: số dư khi chia U cho M.
Giới hạn: 1 ≤ A, B, M ≤ 10^12.
''', '''
from math import gcd

a, b, m = map(int, input().split())

def fib(n):
    """Trả về hai số F_n và F_(n+1), chia M lấy dư."""
    if n == 0:
        return 0, 1
    x, y = fib(n // 2)
    # F_2k = F_k x (2 F_(k+1) - F_k), F_(2k+1) = F_k^2 + F_(k+1)^2
    chan, le = x * (2 * y - x) % m, (x * x + y * y) % m
    if n % 2 == 0:
        return chan, le
    return le, (chan + le) % m

print(fib(gcd(a, b))[0] % m)
''', '''
F_A có thể dài hàng trăm tỉ chữ số nên không tính trực tiếp được. Hãy thử vài trường hợp nhỏ để đoán ra quy luật, ví dụ A = 6 và B = 9.
Dãy Fibonacci có tính chất đẹp: ước chung lớn nhất của F_A và F_B chính là số Fibonacci thứ G, với G là ước chung lớn nhất của A và B.
Còn phải tính F_G chia M lấy dư với G rất lớn. Cộng dần từ đầu thì quá lâu, vì vậy tính theo cách chia đôi: từ F_k và F_{k+1} suy ra ngay F_{2k} và F_{2k+1}.
Mỗi bước G giảm một nửa nên chỉ cần khoảng 40 bước. Lấy số dư ngay trong lúc tính để các số không bị dài ra.
''', ['12 8 100', '10 15 3'], lambda r: f'{r.randint(1, 40)} {r.randint(1, 40)} {r.randint(1, 60)}', _fib2,
    an=[('1 1 1', 'Mọi số chia 1 đều dư 0.'), ('7 9 5', 'Hai số nguyên tố cùng nhau.'), ('30 30 1000', 'A bằng B.'), ('2 4 1', 'M bằng 1.')],
    lon=[('1000000000000 1000000000000 1000000000000', 'Ba số lớn nhất.'), ('999999999999 666666666666 999999999989', 'Ước chung vẫn rất lớn.'), ('963761198400 321253732800 1000000007', 'Hai số có nhiều ước chung.')], ngoai=('U', 'F'))


def _dc2(t):
    (n, gh), h, *canh = dong(t)
    ke = [[] for _ in range(n)]
    for u, v in canh:
        ke[u - 1].append(v - 1)
        ke[v - 1].append(u - 1)

    def duong(u, v, cha=-1):
        if u == v:
            return [u]
        return next(([u, *d] for w in ke[u] if w != cha for d in [duong(w, v, u)] if d), None)
    tong = 0
    for x, y, z in combinations(range(n), 3):
        ds = [duong(x, y), duong(y, z), duong(x, z)]
        if max(h[v] for d in ds for v in d) == gh:
            tong += sum(len(d) - 1 for d in ds)
    return tong % 1000000007


bai('osv23ct-d', 5, 'Đếm trên cây theo đóng góp của cạnh', '''
Làng có N địa điểm, địa điểm i ở độ cao H_i. Có N - 1 đoạn đường nối các địa điểm, giữa hai địa điểm bất kỳ luôn đi được tới nhau.
Một vòng chạy được chọn bằng ba địa điểm khác nhau x < y < z: chạy theo đường ngắn nhất từ x tới y, rồi từ y tới z, rồi từ z về x. Độ dài vòng chạy là số đoạn đường phải chạy qua, đoạn chạy qua hai lần thì tính hai lần. Độ cao của vòng chạy là độ cao lớn nhất trong các địa điểm chạy qua.
Hãy tính tổng độ dài của mọi vòng chạy có độ cao đúng bằng C.
Vào: dòng đầu là N và C; dòng hai gồm N số H_i; N - 1 dòng tiếp theo, mỗi dòng gồm hai địa điểm U_j và V_j có đoạn đường nối với nhau.
Ra: số dư khi chia tổng độ dài cho 1000000007.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ C, H_i ≤ 10^9, 1 ≤ U_j, V_j ≤ N.
''', '''
n, c = map(int, input().split())
h = list(map(int, input().split()))
ke = [[] for _ in range(n)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u - 1].append(v - 1)
    ke[v - 1].append(u - 1)

cha = [-1] * n
thu_tu = [0]
for u in thu_tu:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            thu_tu.append(v)

def tong_khong_qua(cao):
    """Tổng độ dài các vòng chạy chỉ qua những địa điểm có độ cao không quá cao."""
    # Bỏ các địa điểm quá cao thì cây tách thành nhiều vùng. so_dinh[v]: số địa điểm cùng vùng nằm dưới v, kể cả v
    so_dinh = [1] * n
    noi = [False] * n
    for v in reversed(thu_tu[1:]):
        u = cha[v]
        if h[u] <= cao and h[v] <= cao:
            noi[v] = True
            so_dinh[u] += so_dinh[v]
    ca_vung = so_dinh[:]
    tong = 0
    for v in thu_tu:
        if noi[v]:
            ca_vung[v] = ca_vung[cha[v]]
            # Đoạn đường từ v lên cha được chạy qua bởi các cặp địa điểm nằm ở hai phía của nó
            so_cap = so_dinh[v] * (ca_vung[v] - so_dinh[v])
            tong += so_cap * (ca_vung[v] - 2)
    return tong

print((tong_khong_qua(c) - tong_khong_qua(c - 1)) % 1000000007)
''', '''
Độ cao đúng bằng C khó đếm trực tiếp. Hãy đếm các vòng chạy có độ cao không quá C rồi trừ đi các vòng chạy có độ cao không quá C - 1.
Với một mức độ cao, bỏ hết các địa điểm cao hơn mức đó. Cây tách thành nhiều vùng, cả ba địa điểm của một vòng chạy phải nằm trong cùng một vùng.
Độ dài một vòng chạy bằng tổng khoảng cách của ba cặp địa điểm. Trong vùng có s địa điểm, mỗi cặp địa điểm nằm trong đúng s - 2 vòng chạy, vì còn s - 2 cách chọn địa điểm thứ ba.
Tổng khoảng cách của mọi cặp thì tính theo từng đoạn đường: nếu một phía có a địa điểm thì đoạn đường đó được a x (s - a) cặp đi qua. Mỗi mức độ cao chỉ cần đi qua cây hai lượt.
''', ['5 3\n1 3 2 1 3\n1 2\n1 3\n3 4\n4 5', '3 2\n2 2 2\n1 2\n1 3'], lambda r: f"{(n := r.randint(1, 7))} {r.randint(1, 3)}\n{' '.join(str(r.randint(1, 3)) for _ in range(n))}" + ''.join(f'\n{r.randint(1, v - 1)} {v}' for v in range(2, n + 1)), _dc2,
    an=[('1 1\n1', 'Chỉ có một địa điểm.'), ('4 5\n1 2 3 4\n1 2\n2 3\n3 4', 'Không có địa điểm nào cao đúng bằng C.'), ('4 1\n1 2 1 1\n1 2\n2 3\n3 4', 'Địa điểm cao cắt cây thành hai phần.')],
    lon=[(['20000 7\n', R(3, 20000, 1, 7), '\n', T(4, 20000, 0)], 'N lớn nhất.'), (['20000 1000000000\n', X(20000, '1000000000', ' '), '\n', T(5, 20000, 1)], 'Các địa điểm nằm thành một hàng, độ cao lớn nhất.'), (['20000 3\n', ' '.join(str(i % 97 // 32 + 1) for i in range(20000)), '\n', T(6, 20000, 5)], 'Cây dài, có nhiều vùng.')],
    ten={'U': '[x[0] for x in dong[2:]] or [1, 1]', 'V': '[x[1] for x in dong[2:]] or [1, 1]'}, ngoai=('x', 'y', 'z'))
