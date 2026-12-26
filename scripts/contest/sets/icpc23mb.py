"""ICPC miền Bắc 2023. PyHero viết lại đề, lời giải và test.

Bài đổi câu hỏi để chỉ có một đáp số:
j: đề gốc yêu cầu viết một chương trình bằng ngôn ngữ KAMI, bản này yêu cầu chạy chương trình cho trước.
k: đề gốc cho vận tốc theo độ dài, bản này cho quãng trượt mỗi giây để mọi thời điểm là phân số.
"""
import random
from fractions import Fraction
from functools import cache
from itertools import combinations, permutations, product
from math import gcd

from kit import L, M, S, bai, dong, so

_FIB = [2, 3]
while _FIB[-1] < 10 ** 4:
    _FIB.append(_FIB[-1] + _FIB[-2])


def _fib2(t):
    def di(n, tu):
        return int(n == 1) + sum(di(n // f, f) for f in _FIB if tu <= f <= n and n % f == 0)
    return [di(n, 2) for n in so(t)[1:]]


bai('icpc23mb-a', 5, 'Đệ quy có nhớ, đếm cách phân tích', '''
Dãy Fibonacci bắt đầu bằng 1, 1, mỗi số tiếp theo bằng tổng hai số đứng ngay trước: 1, 1, 2, 3, 5, 8, 13, 21, 34, ....
Cho số N. Hỏi có bao nhiêu cách viết N thành tích của một hay nhiều số Fibonacci lớn hơn 1? Một số được dùng nhiều lần. Hai cách chỉ khác nhau thứ tự các thừa số thì tính là một. Ví dụ 16 có hai cách: 2 x 2 x 2 x 2 và 2 x 8.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng là một số N.
Ra: với mỗi câu hỏi, in số cách trên một dòng.
Giới hạn: 1 ≤ T ≤ 20, 2 ≤ N ≤ 10^18.
''', '''
from functools import cache

fib = [2, 3]
while fib[-1] < 10 ** 18:
    fib.append(fib[-1] + fib[-2])

@cache
def dem(n, i):
    """Số cách viết n thành tích, chỉ dùng i số Fibonacci nhỏ nhất."""
    if n == 1:
        return 1
    if i == 0:
        return 0
    f = fib[i - 1]
    # Hoặc không dùng số f nữa, hoặc dùng thêm một số f
    kq = dem(n, i - 1)
    if n % f == 0:
        kq += dem(n // f, i)
    return kq

t = int(input())
for _ in range(t):
    print(dem(int(input()), len(fib)))
''', '''
Các số Fibonacci tăng rất nhanh nên chỉ có khoảng 86 số không vượt quá 10^18.
Để không đếm trùng các cách chỉ khác thứ tự, hãy quy định dùng các số Fibonacci từ lớn tới nhỏ.
Gọi dem(n, i) là số cách viết n khi chỉ được dùng i số nhỏ nhất. Hoặc bỏ hẳn số lớn nhất trong i số đó, hoặc dùng nó một lần nếu n chia hết, rồi viết tiếp phần còn lại.
Nhớ lại các kết quả đã tính. Số n chỉ nhận các giá trị là ước của N nên số trạng thái khác nhau rất ít.
''', ['4\n5\n16\n11\n24', '1\n9'], lambda r: f"{(t := r.randint(1, 5))}\n" + '\n'.join(str(r.choice([r.randint(2, 60), 2 ** r.randint(1, 5) * 3 ** r.randint(0, 3) * r.choice([1, 5, 13])])) for _ in range(t)), _fib2,
    an=[('3\n2\n3\n4', 'Các số nhỏ nhất.'), ('4\n144\n288\n6765\n7', 'N là số Fibonacci hoặc gần số Fibonacci.')],
    lon=[(['20\n1000000000000000000\n576460752303423488\n679891637638612258\n679891637638612259\n387420489000000000\n', L(3, 15, [2, 1000000000000])], 'T và N lớn nhất.')], ten={'N': '[x[0] for x in dong[1:]]'})


def _rb2(t):
    d = t.split('\n')
    k, _ = so(d[0])
    x = y = 0
    o = {(i, j) for i in range(k) for j in range(k)}
    for h in d[1:]:
        c, a = h.split()
        for _ in range(int(a)):
            x += (c == 'E') - (c == 'W')
            y += (c == 'N') - (c == 'S')
            o |= {(x + i, y + j) for i in range(k) for j in range(k)}
    return len(o)


bai('icpc23mb-b', 5, 'Diện tích hợp các hình chữ nhật', '''
Một robot lau nhà hình vuông cạnh K đứng trên mặt phẳng, các cạnh song song với hai trục tọa độ. Lúc đầu góc dưới bên trái của robot ở điểm (0, 0), góc trên bên phải ở điểm (K, K).
Robot di chuyển M lần. Mỗi lần đi theo một hướng: N là lên trên (y tăng), S là xuống dưới (y giảm), W là sang trái (x giảm), E là sang phải (x tăng), và đi một quãng dài A_i. Robot làm sạch mọi chỗ nằm dưới nó, kể cả trong lúc đang đi.
Tính tổng diện tích đã được làm sạch.
Vào: dòng đầu là K và M; M dòng tiếp theo, mỗi dòng gồm một chữ cái chỉ hướng và số A_i.
Ra: diện tích đã được làm sạch.
Giới hạn: 1 ≤ K ≤ 10^4, 1 ≤ M ≤ 300, 1 ≤ A_i ≤ 10^9.
''', '''
HUONG = {'N': (0, 1), 'S': (0, -1), 'W': (-1, 0), 'E': (1, 0)}
k, m = map(int, input().split())
x = y = 0
hinh = []  # các hình chữ nhật đã quét qua: (y dưới, y trên, x trái, x phải)
for _ in range(m):
    huong, a = input().split()
    dx, dy = HUONG[huong]
    x2 = x + dx * int(a)
    y2 = y + dy * int(a)
    hinh.append((min(y, y2), max(y, y2) + k, min(x, x2), max(x, x2) + k))
    x, y = x2, y2

hinh.sort()
moc = sorted({h[2] for h in hinh} | {h[3] for h in hinh})
tong = 0
for trai, phai in zip(moc, moc[1:]):
    # Trong dải từ x = trai tới x = phai, gộp các đoạn y của những hình phủ kín dải
    toi = -10 ** 20
    cao = 0
    for y1, y2, x1, x2 in hinh:
        if x1 <= trai and phai <= x2 and y2 > toi:
            cao += y2 - max(y1, toi)
            toi = y2
    tong += cao * (phai - trai)
print(tong)
''', '''
Mỗi lần di chuyển, vùng robot quét qua là một hình chữ nhật. Vậy cần tính diện tích phần hợp của M hình chữ nhật.
Tọa độ rất lớn nên không thể đánh dấu từng ô vuông. Nhưng chỉ có nhiều nhất 2 x M giá trị x khác nhau ở các cạnh trái và phải.
Các giá trị này chia mặt phẳng thành các dải dọc. Trong một dải, mỗi hình chữ nhật hoặc phủ kín theo chiều ngang, hoặc không chạm tới.
Với mỗi dải, gộp các đoạn y của những hình phủ dải đó. Sắp xếp sẵn theo y dưới thì chỉ cần đi qua một lượt, cộng phần nhô lên cao hơn chỗ đã phủ. Diện tích của dải bằng tổng chiều cao nhân bề rộng.
''', ['2 4\nN 3\nE 4\nS 5\nW 1', '1 3\nE 5\nW 2\nW 6'], lambda r: f"{r.randint(1, 3)} {(m := r.randint(1, 7))}\n" + '\n'.join(f"{r.choice('NSEW')} {r.randint(1, 6)}" for _ in range(m)), _rb2,
    an=[('1 1\nS 1', 'Chỉ có một lần di chuyển.'), ('3 4\nE 3\nN 3\nW 3\nS 3', 'Robot đi một vòng và phủ kín ở giữa.'), ('1 4\nE 9\nN 9\nW 9\nS 9', 'Robot đi một vòng và chừa lại ở giữa.')],
    lon=[(['10000 300\nN 1000000000\n', M(3, 299, *[[c, [1, 1000000000]] for c in 'NSEW'])], 'K, M và A_i lớn nhất.'), (['10000 300\n', M(4, 300, *[[c, [1, 20000]] for c in 'NSEW'])], 'Các hình chồng lên nhau rất nhiều.')],
    ten={'A': '[int(x[1]) for x in dong[1:]]', 'K': 'int(dong[0][0])', 'M': 'int(dong[0][1])'})

bai('icpc23mb-c', 5, 'Quy hoạch động theo thời gian chờ', '''
Cho tập A gồm M số nguyên dương khác nhau. Xét các dãy gồm N số, mỗi số được chọn trong tập A.
Một dãy được gọi là đẹp nếu với mọi số x, hai lần xuất hiện bất kỳ của x trong dãy cách nhau ít nhất x vị trí. Nói cách khác, nếu số ở vị trí i và số ở vị trí j cùng bằng x, với i < j, thì j - i ≥ x.
Đếm số dãy đẹp.
Vào: dòng đầu là N và M; dòng hai gồm M số của tập A theo thứ tự tăng dần.
Ra: số dư khi chia số dãy đẹp cho 1000000007.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ M ≤ 6, các số trong tập A từ 1 đến 6.
''', '''
from collections import defaultdict
from functools import cache

MOD = 10 ** 9 + 7
n, m = map(int, input().split())
a = list(map(int, input().split()))

@cache
def buoc(cho):
    """Các trạng thái có được khi viết thêm một số. cho[i]: còn phải chờ bao lâu mới được dùng lại a[i]."""
    sau = [max(0, c - 1) for c in cho]
    return [(*sau[:i], a[i] - 1, *sau[i + 1:]) for i in range(m) if cho[i] == 0]

dem = {(0,) * m: 1}
for _ in range(n):
    moi = defaultdict(int)
    for cho, so in dem.items():
        for x in buoc(cho):
            moi[x] += so
    dem = {x: so % MOD for x, so in moi.items()}
print(sum(dem.values()) % MOD)
''', '''
Viết dãy từ trái sang phải. Để biết số nào được viết tiếp, cần nhớ gì về các số đã viết?
Sau khi viết số x thì phải chờ thêm x - 1 vị trí nữa mới được viết lại x. Vậy với mỗi số trong tập A, chỉ cần nhớ còn phải chờ bao lâu.
Bộ các thời gian chờ là một trạng thái. Số x có x khả năng (từ 0 tới x - 1), nên có nhiều nhất 1 x 2 x 3 x 4 x 5 x 6 = 720 trạng thái.
Gọi dem[trạng thái] là số cách viết để tới trạng thái đó. Mỗi bước, chọn một số không phải chờ, các thời gian chờ khác giảm 1. Có thể có trạng thái không viết tiếp được, khi đó các dãy ấy bị loại.
''', ['4 2\n2 3', '3 3\n1 2 4'], lambda r: f"{r.randint(1, 6)} {(m := r.randint(1, 4))}\n{' '.join(map(str, sorted(r.sample(range(1, 7), m))))}",
    lambda t: (lambda n, a: sum(all(d[i] != d[j] for i in range(n) for j in range(max(0, i - d[i] + 1), i)) for d in product(a, repeat=n)) % 1000000007)(so(t)[0], so(t)[2:]),
    an=[('1 1\n6', 'Chỉ có một số.'), ('2 1\n6', 'Không viết được dãy nào.'), ('5 1\n1', 'Số 1 dùng bao nhiêu lần cũng được.')],
    lon=[('100 6\n1 2 3 4 5 6', 'N và M lớn nhất.'), ('100 3\n2 4 6', 'Mọi số đều phải chờ.')], ten={'A': 'dong[1]'})

bai('icpc23mb-d', 5, 'Quy hoạch động trạng thái theo hàng', '''
Cho bảng N hàng, M cột, mỗi ô được tô đen hoặc để trắng. Bảng được gọi là đẹp nếu có đúng K ô đen và không có hai ô đen nào chung cạnh hoặc chung góc.
Đếm số cách tô để được bảng đẹp.
Vào: một dòng gồm ba số N, M và K.
Ra: số dư khi chia số cách tô cho 123456789.
Giới hạn: N ≥ 1, M ≥ 1, 1 ≤ K ≤ N x M ≤ 100.
''', '''
MOD = 123456789
n, m, k = map(int, input().split())
if m > n:
    n, m = m, n  # xoay bảng để mỗi hàng ngắn hơn

if k > (n + 1) // 2 * ((m + 1) // 2):
    print(0)  # mỗi khối 2 x 2 chứa nhiều nhất một ô đen
else:
    # Mỗi cách tô một hàng là một số nhị phân không có hai bit 1 liền nhau
    hang = [x for x in range(2 ** m) if x & x << 1 == 0]
    hop = {x: [y for y in hang if y & (x | x << 1 | x >> 1) == 0] for x in hang}

    # dem[x][d]: số cách tô khi hàng cuối là x và đã có d ô đen
    dem = {x: [0] * (k + 1) for x in hang}
    dem[0][0] = 1
    for _ in range(n):
        moi = {}
        for x in hang:
            tong = [0] * (k + 1)
            for y in hop[x]:
                tong = [p + q for p, q in zip(tong, dem[y])]
            them = x.bit_count()
            moi[x] = [0] * them + [p % MOD for p in tong[:k + 1 - them]]
        dem = moi
    print(sum(d[k] for d in dem.values()) % MOD)
''', '''
Tô lần lượt từng hàng. Hàng mới chỉ phụ thuộc vào hàng ngay trước nó, nên chỉ cần nhớ cách tô hàng cuối và số ô đen đã dùng.
Coi mỗi hàng là một số nhị phân, bit 1 là ô đen. Trong một hàng không được có hai bit 1 liền nhau.
Hai hàng kề nhau x và y hợp lệ khi y không có bit 1 nào trùng với x, với x dịch trái 1 và với x dịch phải 1.
Số ô của bảng không quá 100 nên xoay bảng để mỗi hàng có nhiều nhất 10 ô, khi đó chỉ có 144 cách tô một hàng. Nếu K lớn hơn số khối 2 x 2 cần để phủ kín bảng thì chắc chắn không có cách nào.
''', ['3 2 2', '1 4 2'], lambda r: f"{(n := r.randint(1, 4))} {(m := r.randint(1, 12 // n if n < 4 else 3))} {r.randint(1, min(n * m, 5))}",
    lambda t: (lambda n, m, k: sum(all(max(abs(a - c), abs(b - d)) > 1 for (a, b), (c, d) in combinations(o, 2)) for o in combinations(list(product(range(n), range(m))), k)) % 123456789)(*so(t)),
    an=[('1 1 1', 'Bảng chỉ có một ô.'), ('3 3 4', 'Các ô đen phải ở bốn góc.'), ('3 3 5', 'Không đủ chỗ.'), ('2 2 2', 'Hai ô bất kỳ đều chạm nhau.')],
    lon=[('10 10 12', 'Bảng vuông lớn nhất.'), ('5 20 100', 'K lớn nhất.'), ('100 1 30', 'Bảng chỉ có một cột.'), ('1 100 47', 'Bảng chỉ có một hàng.'), ('10 10 25', 'Các ô đen dày đặc nhất.')], ngoai=())

bai('icpc23mb-e', 4, 'Công thức đếm', '''
Chiếc bánh pizza có dạng đa giác lồi N cạnh. Người ta cắt bánh theo tất cả các đường chéo của đa giác. Biết rằng không có ba đường chéo nào cùng đi qua một điểm nằm bên trong bánh.
Hỏi chiếc bánh bị chia thành bao nhiêu miếng?
Vào: một dòng là số N.
Ra: số dư khi chia số miếng bánh cho 987654321.
Giới hạn: 3 ≤ N ≤ 10^18.
''', '''
n = int(input())
cheo = n * (n - 3) // 2
giao = n * (n - 1) * (n - 2) * (n - 3) // 24
print((1 + cheo + giao) % 987654321)
''', '''
Vẽ dần từng đường chéo và đếm xem mỗi đường làm tăng thêm bao nhiêu miếng.
Một đường chéo mới cắt các đường cũ tại d điểm thì nó bị chia thành d + 1 khúc, mỗi khúc chia một miếng bánh thành hai. Vậy số miếng tăng thêm d + 1.
Cộng lại: số miếng bằng 1 cộng số đường chéo cộng số giao điểm.
Mỗi đỉnh nối được với N - 3 đỉnh khác không kề, nên có N x (N - 3) / 2 đường chéo. Cứ chọn 4 đỉnh thì có đúng một giao điểm của hai đường chéo, nên có N x (N - 1) x (N - 2) x (N - 3) / 24 giao điểm. Python tính được số rất lớn nên chỉ cần lấy số dư ở cuối.
''', ['6', '7'], lambda r: str(r.randint(3, 12)),
    lambda t: (lambda c: (1 + len(c) + sum(a < x < b < y or x < a < y < b for (a, b), (x, y) in combinations(c, 2))) % 987654321)([(a, b) for a, b in combinations(range(int(t)), 2) if 1 < b - a < int(t) - 1]),
    an=[('3', 'Tam giác không có đường chéo.'), ('5', 'Ngũ giác.')], lon=[('1000000000000000000', 'N lớn nhất.'), ('987654323', 'N gần số chia.')])


def _cq(r, n, q, hi):
    gt = [r.randint(0, hi) for _ in range(n)]
    cha = {0: -1, **{i: r.randint(max(0, i - r.choice([1, 2, 9])), i - 1) for i in range(1, n)}}
    canh = [f'{a} {b}' if r.random() < 0.5 else f'{b} {a}' for a, b in cha.items() if b >= 0]
    r.shuffle(canh)
    ra, moi = [], n

    def duong(u):
        while u >= 0:
            yield u
            u = cha[u]
    for i in range(q):
        k = r.random()
        if k < 0.3 and i < q - 1:
            u = r.choice(list(cha))
            for v in cha:
                if cha[v] == u:
                    cha[v] = moi
            cha[moi] = u
            moi += 1
            ra.append(f'1 {u} {r.randint(0, hi)}')
        elif k < 0.5 and i < q - 1 and len(cha) > 1:
            u = r.choice([x for x in cha if x])
            for v in cha:
                if cha[v] == u:
                    cha[v] = cha[u]
            del cha[u]
            ra.append(f'2 {u}')
        else:
            u, v = r.choice(list(cha)), r.choice(list(cha))
            a, b = list(duong(u)), list(duong(v))
            ra.append(f'3 {u} {v} {r.randint(1, len(set(a) ^ set(b)) + 1)}')
    return '\n'.join([f'{n} {q}', ' '.join(map(str, gt)), *canh, *ra])


def _cq2(t):
    (n, q), gt, *d = dong(t)
    ke = {i: set() for i in range(n)}
    for u, v in d[:n - 1]:
        ke[u].add(v)
        ke[v].add(u)

    def toi(u, v, bo=-1):
        """Đường đi từ u tới v, không qua đỉnh bo."""
        if u == v:
            return [u]
        for x in ke[u]:
            if x != bo and (p := toi(x, v, u)):
                return [u, *p]
        return None
    for k, u, *v in d[n - 1:]:
        cha = toi(u, 0)[1] if u and k < 3 else None
        if k == 1:
            m = len(gt)
            gt.append(v[0])
            ke[m] = {x for x in ke[u] if x != cha} | {u}
            for x in ke[m]:
                ke[x].add(m)
                ke[x].discard(u)
            ke[u] = {m} | ({cha} if cha is not None else set())
            ke[m].discard(m)
        elif k == 2:
            for x in ke.pop(u):
                ke[x].discard(u)
                if x != cha:
                    ke[x].add(cha)
                    ke[cha].add(x)
        else:
            yield sorted(gt[x] for x in toi(u, v[0]))[v[1] - 1]


bai('icpc23mb-f', 5, 'Mô phỏng cây, đường đi trên cây', '''
Cho cây gồm N đỉnh đánh số từ 0 đến N - 1, gốc là đỉnh 0. Mỗi đỉnh có một giá trị. Hãy xử lý Q yêu cầu thuộc ba loại:
1 u w: thêm một đỉnh mới có giá trị w làm con của đỉnh u. Mọi đỉnh trước đó là con của u thì chuyển thành con của đỉnh mới. Đỉnh mới được đánh số tiếp theo: đỉnh thêm vào đầu tiên là N, tiếp theo là N + 1, ....
2 u: xóa đỉnh u, các con của u trở thành con của cha của u. Đỉnh u không phải là gốc.
3 u v k: hỏi giá trị nhỏ thứ k trong các đỉnh trên đường đi từ u đến v (tính cả u và v). Số k không vượt quá số đỉnh trên đường đi.
Các đỉnh được nhắc tới trong mỗi yêu cầu đều đang có trên cây.
Vào: dòng đầu là N và Q; dòng hai gồm N giá trị của các đỉnh từ 0 đến N - 1; N - 1 dòng tiếp theo, mỗi dòng gồm hai đỉnh được nối với nhau; Q dòng cuối, mỗi dòng là một yêu cầu. Có ít nhất một yêu cầu loại 3.
Ra: với mỗi yêu cầu loại 3, in kết quả trên một dòng.
Giới hạn: 1 ≤ N, Q ≤ 300, các giá trị từ 0 đến 10^9.
''', '''
n, q = map(int, input().split())
gia_tri = list(map(int, input().split()))
ke = [[] for _ in range(n)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

# Tìm cha và danh sách con của từng đỉnh bằng cách loang từ gốc
cha = [-1] * n
con = [[] for _ in range(n)]
hang = [0]
for u in hang:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            con[u].append(v)
            hang.append(v)

def len_goc(u):
    duong = []
    while u != -1:
        duong.append(u)
        u = cha[u]
    return duong

for _ in range(q):
    loai, u, *so = map(int, input().split())
    if loai == 1:
        moi = len(cha)
        gia_tri.append(so[0])
        cha.append(u)
        con.append(con[u])
        for v in con[u]:
            cha[v] = moi
        con[u] = [moi]
    elif loai == 2:
        p = cha[u]
        con[p].remove(u)
        con[p] += con[u]
        for v in con[u]:
            cha[v] = p
    else:
        a, b = len_goc(u), len_goc(so[0])
        # Bỏ phần chung của hai đường lên gốc, chỉ giữ lại đỉnh chung thấp nhất
        while len(a) > 1 and len(b) > 1 and a[-2] == b[-2]:
            a.pop()
            b.pop()
        b.pop()
        print(sorted(gia_tri[x] for x in a + b)[so[1] - 1])
''', '''
Với mỗi đỉnh, lưu cha và danh sách các con. Loang từ gốc để biết đỉnh nào là cha của đỉnh nào.
Yêu cầu loại 1 và loại 2 chỉ thay đổi cha của các con của u, sửa trực tiếp trên hai mảng này.
Với yêu cầu loại 3, đi từ u lên gốc và từ v lên gốc. Hai đường này có chung một đoạn ở phía gốc, bỏ đoạn đó đi nhưng giữ lại đỉnh chung thấp nhất thì được đường đi từ u đến v.
Sắp xếp giá trị của các đỉnh trên đường đi rồi lấy số thứ k. Đường đi có nhiều nhất 600 đỉnh nên 300 yêu cầu vẫn chạy nhanh. Đề gốc có dữ liệu lớn hơn nhiều nên cần cấu trúc dữ liệu phức tạp hơn.
''', ['4 6\n5 2 8 2\n0 1\n2 1\n0 3\n3 2 3 3\n1 0 6\n3 2 3 4\n2 1\n3 2 3 2\n3 4 4 1', '1 2\n7\n1 0 3\n3 1 0 1'], lambda r: _cq(r, r.randint(1, 7), r.randint(1, 8), r.choice([5, 50])), lambda t: list(_cq2(t)),
    an=[('1 1\n0\n3 0 0 1', 'Cây chỉ có gốc.'), ('3 4\n4 1 9\n0 1\n0 2\n2 1\n2 2\n1 0 5\n3 3 0 2', 'Xóa hết các đỉnh trừ gốc.')],
    lon=[(_cq(random.Random(3), 300, 300, 10 ** 9), 'N và Q lớn nhất.'), ('300 300\n' + ' '.join(str(i * 7919 % 1000000001) for i in range(300)) + '\n' + '\n'.join(f'{i} {i + 1}' for i in range(299)) + '\n' + '\n'.join(f'3 {i} {299 - i} {abs(299 - 2 * i) // 2 + 1}' if i % 3 else f'1 {i} {10 ** 9 - i}' for i in range(300)), 'Cây là một đường thẳng dài.')],
    ten={'N': 'int(dong[0][0])', 'Q': 'int(dong[0][1])'}, ngoai=('u', 'v', 'w', 'k'))

bai('icpc23mb-g', 5, 'Đếm xâu khác nhau, bớt phần đếm trùng', '''
Cho xâu S gồm N ký tự. Xóa đúng K ký tự của S rồi ghép các ký tự còn lại theo thứ tự cũ.
Hỏi có thể nhận được bao nhiêu xâu khác nhau?
Vào: dòng đầu là N và K; dòng hai là xâu S.
Ra: số dư khi chia số xâu khác nhau cho 1000000007.
Giới hạn: 2 ≤ N ≤ 10000, 1 ≤ K ≤ 10, K < N, xâu S gồm các chữ cái thường.
''', '''
MOD = 10 ** 9 + 7
n, k = map(int, input().split())
s = input()
# f[i][j]: số xâu khác nhau có được từ i ký tự đầu khi xóa đúng j ký tự
f = [[1] + [0] * k]
gan = {}  # lần xuất hiện gần nhất của mỗi chữ cái
for i in range(1, n + 1):
    c = s[i - 1]
    truoc = f[i - 1]
    # Hoặc giữ ký tự thứ i, hoặc xóa nó
    hang = [truoc[0]] + [truoc[j] + truoc[j - 1] for j in range(1, k + 1)]
    if c in gan and i - gan[c] <= k:
        # Những xâu kết thúc bằng c mà lấy c ở lần xuất hiện trước đã bị đếm hai lần
        p = gan[c]
        for j in range(i - p, k + 1):
            hang[j] -= f[p - 1][j - (i - p)]
    gan[c] = i
    f.append([x % MOD for x in hang])
print(f[n][k])
''', '''
Gọi f[i][j] là số xâu khác nhau có được từ i ký tự đầu của S khi xóa đúng j ký tự.
Ký tự thứ i có hai khả năng: giữ lại thì còn f[i - 1][j] xâu, xóa đi thì còn f[i - 1][j - 1] xâu. Cộng lại thì có xâu bị đếm hai lần.
Xâu bị đếm hai lần là xâu kết thúc bằng chữ cái c = S[i], có được cả khi xóa ký tự thứ i, nhờ một chữ c đứng trước.
Gọi p là lần xuất hiện gần nhất của c trước vị trí i. Khi đó phải xóa hết các ký tự từ p + 1 tới i, và phần đầu lấy từ p - 1 ký tự đầu với j - (i - p) lần xóa. Trừ đi f[p - 1][j - (i - p)] là xong. Chỉ cần xét khi i - p không quá K.
''', ['5 2\nabcab', '4 1\naabb'], lambda r: f"{(n := r.randint(2, 9))} {r.randint(1, min(n - 1, 5))}\n{''.join(r.choice(r.choice(['ab', 'abc'])) for _ in range(n))}",
    lambda t: (lambda k, s: len({''.join(c) for c in combinations(s, len(s) - k)}) % 1000000007)(int(t.split()[1]), t.split()[2]),
    an=[('2 1\nxx', 'Hai ký tự giống nhau.'), ('2 1\nxy', 'Hai ký tự khác nhau.'), ('11 10\nabcdefghijk', 'Chỉ còn lại một ký tự.'), ('8 3\nzzzzzzzz', 'Mọi ký tự giống nhau.')],
    lon=[(['10000 10\n', S(3, 10000, 'ab')], 'N và K lớn nhất.'), (['10000 10\n', S(4, 10000, 'abcdefghijklmnopqrstuvwxyz')], 'Nhiều chữ cái khác nhau.')], ngoai=('S',))


def _nt2(t):
    n, m, k = so(t)
    dem = 0
    for p in permutations(range(1, n + 1)):
        dem += sum(p[i] > p[j] for i in range(n) for j in range(i + 1, n)) == m
        if dem == k:
            return ' '.join(map(str, p))
    return -1


bai('icpc23mb-h', 5, 'Đếm nghịch thế, tìm phần tử thứ K', '''
Cho hoán vị P gồm các số từ 1 đến N, mỗi số xuất hiện đúng một lần. Một nghịch thế là một cặp vị trí i < j mà P_i > P_j.
Cho ba số N, M và K. Xếp tất cả các hoán vị gồm N số có đúng M nghịch thế theo thứ tự từ điển (so sánh số đầu tiên trước, nếu bằng nhau thì so sánh số tiếp theo). Hãy tìm hoán vị thứ K.
Vào: một dòng gồm ba số N, M và K.
Ra: hoán vị thứ K trên một dòng, hoặc -1 nếu có ít hơn K hoán vị như vậy.
Giới hạn: 1 ≤ N ≤ 60, 0 ≤ M ≤ N x (N - 1) / 2, 1 ≤ K ≤ 10^18.
''', '''
n, m, k = map(int, input().split())
# dem[i][x]: số hoán vị gồm i số có đúng x nghịch thế
dem = [[1] + [0] * m]
for i in range(1, n + 1):
    truoc = dem[-1]
    hang = []
    tong = 0
    for x in range(m + 1):
        # Số đứng đầu tạo ra từ 0 đến i - 1 nghịch thế
        tong += truoc[x]
        if x >= i:
            tong -= truoc[x - i]
        hang.append(tong)
    dem.append(hang)

if dem[n][m] < k:
    print(-1)
else:
    con = list(range(1, n + 1))
    kq = []
    while con:
        # Chọn số nhỏ thứ i (tính từ 0) thì có i số nhỏ hơn nằm sau nó
        for i in range(len(con)):
            so = dem[len(con) - 1][m - i]
            if k <= so:
                break
            k -= so
        kq.append(con.pop(i))
        m -= i
    print(*kq)
''', '''
Trước hết đếm: có bao nhiêu hoán vị gồm i số có đúng x nghịch thế? Nếu số đứng đầu lớn hơn d số khác thì nó tạo ra d nghịch thế, phần sau là một hoán vị gồm i - 1 số có x - d nghịch thế.
Vậy dem[i][x] là tổng của dem[i - 1][x - d] với d từ 0 đến i - 1. Dùng một tổng trượt để không phải cộng lại từ đầu.
Để tìm hoán vị thứ K, chọn từng số từ trái sang phải. Thử số nhỏ nhất còn lại trước: biết ngay có bao nhiêu hoán vị bắt đầu như vậy.
Nếu K không vượt quá số đó thì chọn, còn không thì trừ đi và thử số tiếp theo. Các số trong Python lớn bao nhiêu cũng được nên không lo tràn số.
''', ['4 2 4', '3 3 2'], lambda r: f"{(n := r.randint(1, 6))} {r.randint(0, n * (n - 1) // 2)} {r.randint(1, r.choice([3, 30]))}", _nt2,
    an=[('1 0 1', 'Chỉ có một hoán vị.'), ('5 10 1', 'Hoán vị giảm dần.'), ('4 3 6', 'K đúng bằng số hoán vị.'), ('4 3 7', 'K hơn số hoán vị đúng 1.')],
    lon=[('60 885 1000000000000000000', 'N và K lớn nhất.'), ('60 1770 1', 'M lớn nhất.'), ('60 30 987654321987654', 'Ít nghịch thế.')], ngoai=('P', 'i', 'j'))


@cache
def _nim_thua(o):
    """Người tới lượt có thua không, thử mọi nước đi."""
    n = len(o)
    for c in [*combinations(range(n), 1), *combinations(range(n), 2)]:
        for moi in product(*(range(o[i]) for i in c)):
            p = list(o)
            for i, x in zip(c, moi):
                p[i] = x
            if _nim_thua(tuple(sorted(p))):
                return False
    return True


bai('icpc23mb-i', 5, 'Trò chơi Nim mở rộng, biến đổi theo cơ số 3', '''
An và Bình chơi một trò chơi bốc sỏi. Bình chọn trước một dãy gồm N số khác nhau A_1, A_2, ..., A_N. Sau đó An xếp K đống sỏi thành một hàng, số viên của mỗi đống phải là một số trong dãy của Bình. Vậy có tất cả N mũ K cách xếp.
Hai bạn thay phiên nhau đi, An đi trước. Mỗi lượt phải chọn 1 hoặc 2 đống, rồi bốc ở mỗi đống đã chọn ít nhất một viên. Số viên bốc ở hai đống có thể khác nhau. Ai đến lượt mà không còn viên sỏi nào thì thua.
Cả hai đều chơi hay nhất có thể. Hỏi có bao nhiêu cách xếp làm cho Bình thắng?
Vào: dòng đầu là N và K; dòng hai gồm N số A_i theo thứ tự tăng dần.
Ra: số dư khi chia số cách xếp cho 1000000009.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ K ≤ 10^18, 1 ≤ A_i ≤ 100.
''', '''
MOD = 10 ** 9 + 9
W = pow(13, (MOD - 1) // 3, MOD)  # W khác 1 nhưng W mũ 3 bằng 1
W2 = W * W % MOD

n, k = map(int, input().split())
BIT = 7
f = [0] * 3 ** BIT
for a in map(int, input().split()):
    # Viết a ở hệ nhị phân rồi đọc các chữ số đó như một số ở hệ cơ số 3
    f[int(f'{a:b}', 3)] += 1

for b in range(BIT):
    buoc = 3 ** b
    for i in range(3 ** BIT):
        if i // buoc % 3 == 0:
            x, y, z = f[i], f[i + buoc], f[i + 2 * buoc]
            f[i] = (x + y + z) % MOD
            f[i + buoc] = (x + W * y + W2 * z) % MOD
            f[i + 2 * buoc] = (x + W2 * y + W * z) % MOD

tong = sum(pow(x, k, MOD) for x in f)
print(tong * pow(3 ** BIT, -1, MOD) % MOD)
''', '''
Trong trò Nim quen thuộc (mỗi lượt một đống), người đi trước thua khi với mỗi bit, số đống có bit đó bằng 1 là số chẵn. Khi được bốc tới 2 đống thì điều kiện đổi thành: với mỗi bit, số đống có bit đó bằng 1 chia hết cho 3.
Vậy cần đếm số dãy gồm K số của A mà ở mỗi bit, tổng các bit chia hết cho 3. Đó là phép cộng theo từng chữ số ở hệ cơ số 3, không nhớ.
Các số tới 100 có 7 bit nên có 3 mũ 7 = 2187 trạng thái. Nhân K lần từng bước thì quá lâu vì K rất lớn.
Dùng phép biến đổi giống biến đổi Fourier cho từng chữ số cơ số 3, với W là căn bậc ba của 1 theo số chia. Sau khi biến đổi, việc cộng K lần trở thành lũy thừa bậc K của từng phần tử. Biến đổi ngược tại trạng thái 0 chỉ là lấy tổng rồi chia cho 3 mũ 7.
''', ['3 3\n1 2 3', '2 4\n1 3'], lambda r: f"{(n := r.randint(1, 4))} {r.randint(1, 3)}\n{' '.join(map(str, sorted(r.sample(range(1, 6), n))))}",
    lambda t: sum(_nim_thua(tuple(sorted(x))) for x in product(so(t)[2:], repeat=so(t)[1])) % 1000000009,
    an=[('1 1\n1', 'An luôn thắng.'), ('1 3\n5', 'Ba đống bằng nhau.'), ('2 5\n1 2', 'Nhiều đống nhỏ.')],
    lon=[('100 1000000000000000000\n' + ' '.join(map(str, range(1, 101))), 'N và K lớn nhất.'), ('7 999999999999\n1 2 4 8 16 32 64', 'Các số là lũy thừa của 2.')], ten={'A': 'dong[1]'})


def _km(r, m, bien, gt):
    ra = []
    for _ in range(m):
        k = r.choice(['ADD', 'ADD', 'MUL', 'MUL', 'MOD'])
        ra.append(' '.join([k, *(r.choice(bien) for _ in range(2 if k == 'MOD' else 3))]))
    return '\n'.join([f"{r.choice([3, 5, 7, 11, 101, 1000000007])} {m} {len(gt)}", *ra, *map(str, gt)])


def _km2(t):
    dau, *d = t.split('\n')
    p, m, q = so(dau)
    kq = []
    for n in d[m:]:
        o = [0] * 676
        o[0] = int(n)

        def vt(ten):
            return (ord(ten[0]) - 65) * 26 + ord(ten[1]) - 65
        for x in d[:m]:
            k, *b = x.split()
            b = [vt(c) for c in b]
            o[b[-1]] = o[b[0]] % p if k == 'MOD' else (o[b[0]] + o[b[1]] if k == 'ADD' else o[b[0]] * o[b[1]]) % 2 ** 64
        kq.append(o[0])
    return kq


bai('icpc23mb-j', 4, 'Viết trình thông dịch', '''
KAMI là một ngôn ngữ lập trình đơn giản. Có 676 biến, tên mỗi biến là hai chữ cái in hoa: AA, AB, AC, ..., ZZ. Mỗi biến chứa một số nguyên không âm nhỏ hơn 2^64. Có ba loại lệnh:
ADD X Y Z: gán cho biến Z số dư khi chia tổng của biến X và biến Y cho 2^64.
MUL X Y Z: gán cho biến Z số dư khi chia tích của biến X và biến Y cho 2^64.
MOD X Y: gán cho biến Y số dư khi chia biến X cho P, với P là một số cho trước.
Các biến trong một lệnh có thể trùng nhau. Lúc bắt đầu, biến AA chứa dữ liệu đầu vào, mọi biến khác bằng 0. Kết quả của chương trình là số chứa trong biến AA khi đã chạy hết các lệnh.
Đề gốc yêu cầu viết một chương trình KAMI. Bản này cho sẵn chương trình, hãy chạy nó với Q dữ liệu đầu vào khác nhau, mỗi lần chạy đều bắt đầu lại từ đầu.
Vào: dòng đầu là P, M và Q; M dòng tiếp theo, mỗi dòng là một lệnh, theo thứ tự chạy; Q dòng cuối, mỗi dòng là một dữ liệu đầu vào.
Ra: gồm Q dòng, mỗi dòng là kết quả của một lần chạy.
Giới hạn: 3 ≤ P ≤ 10^9 + 7, 1 ≤ M ≤ 500, 1 ≤ Q ≤ 20, mỗi dữ liệu đầu vào là số nguyên dương nhỏ hơn 2^64.
''', '''
from collections import defaultdict

p, m, q = map(int, input().split())
lenh = [input().split() for _ in range(m)]
for _ in range(q):
    bien = defaultdict(int)
    bien['AA'] = int(input())
    for loai, *ten in lenh:
        x = bien[ten[0]]
        y = bien[ten[1]]
        if loai == 'ADD':
            bien[ten[2]] = (x + y) % 2 ** 64
        elif loai == 'MUL':
            bien[ten[2]] = x * y % 2 ** 64
        else:
            bien[ten[1]] = x % p
    print(bien['AA'])
''', '''
Đọc hết các lệnh trước, lưu thành danh sách. Mỗi dữ liệu đầu vào thì chạy lại toàn bộ danh sách đó.
Dùng từ điển để lưu giá trị các biến, khóa là tên biến. Biến chưa được gán thì có giá trị 0, defaultdict(int) làm sẵn việc này.
Với mỗi lệnh, xét từ đầu tiên để biết loại lệnh rồi tính toán. Hãy đọc giá trị các biến nguồn trước khi gán, vì biến đích có thể trùng với biến nguồn.
Số trong Python không bị tràn nên phải tự lấy số dư khi chia cho 2^64 sau mỗi phép cộng và phép nhân.
''', ['5 4 3\nMUL AA AA AB\nADD AB AA AC\nMOD AC AA\nADD AA AA AA\n1\n3\n18446744073709551615', '3 2 1\nADD AA ZZ XY\nMOD XY AA\n8'], lambda r: _km(r, r.randint(1, 7), ['AA', 'AB', 'BA', 'ZZ'], [r.choice([r.randint(1, 20), 2 ** 64 - r.randint(1, 5)]) for _ in range(r.randint(1, 3))]), _km2,
    an=[('3 1 1\nMUL AA AA AA\n1', 'Chỉ có một lệnh.'), ('7 1 2\nMUL AA AB AA\n5\n9', 'Nhân với biến chưa được gán.'), ('1000000007 2 1\nADD AA AA AA\nMUL AA AA AA\n18446744073709551615', 'Kết quả vượt quá 2^64.')],
    lon=[(_km(random.Random(4), 500, ['AA', 'AB', 'CD', 'QX', 'ZZ', 'ZA'], [2 ** 64 - 1, 1, *(7919 ** 5 * i % 2 ** 64 for i in range(1, 19))]), 'M và Q lớn nhất.')],
    ten={'P': 'int(dong[0][0])', 'M': 'int(dong[0][1])', 'Q': 'int(dong[0][2])'}, ngoai=('X', 'Y', 'Z'))


def _gay2(t):
    d, i, kq = dong(t), 1, []
    while i < len(d):
        x0, y0, dx, dy, lau = d[i]
        q = d[i + 1][0]
        phep = d[i + 2:i + 2 + q]
        i += q + 2

        def trung(s):
            for ox, oy, ax, ay, bx, by, l, r in phep:
                if l <= s <= r:
                    p = (x0 + dx * s - ox, y0 + dy * s - oy)
                    a, b = (ax - ox, ay - oy), (bx - ox, by - oy)
                    ap, pb, ab = a[0] * p[1] - a[1] * p[0], p[0] * b[1] - p[1] * b[0], a[0] * b[1] - a[1] * b[0]
                    # Quay theo chiều kim đồng hồ từ OA tới OP rồi tới OB
                    if ab < 0 and ap <= 0 and pb <= 0 or ab > 0 and not (ap > 0 and pb > 0):
                        return True
            return False
        moc = set()
        for ox, oy, ax, ay, bx, by, l, r in phep:
            moc |= {Fraction(l), Fraction(r)}
            for ex, ey in ((ax - ox, ay - oy), (bx - ox, by - oy)):
                doc = ex * dy - ey * dx
                if doc:
                    s = Fraction(-(ex * (y0 - oy) - ey * (x0 - ox)), doc)
                    if l <= s <= r:
                        moc.add(s)
        moc = sorted(moc)
        dai = tot = 0
        for u, v in zip(moc, moc[1:]):
            dai = dai + v - u if trung((u + v) / 2) else 0
            tot = max(tot, dai)
        kq.append('FAINTED' if tot >= lau else 'GIT GUD')
    return kq


def _gay(r):
    ra = [str(t := r.randint(1, 2))]
    for _ in range(t):
        while True:
            dx, dy = r.randint(-2, 2), r.randint(-2, 2)
            if dx or dy:
                break
        q = r.randint(1, 3)
        ra += [f'{r.randint(-6, 6)} {r.randint(-6, 6)} {dx} {dy} {r.randint(1, 5)}', str(q)]
        while q:
            ox, oy, ax, ay, bx, by = (r.randint(-5, 5) for _ in range(6))
            if (ax - ox) * (by - oy) != (ay - oy) * (bx - ox):
                l = r.randint(0, 6)
                ra.append(f'{ox} {oy} {ax} {ay} {bx} {by} {l} {l + r.randint(1, 8)}')
                q -= 1
    return '\n'.join(ra)


def _gay3(r, q):
    ra = []
    while len(ra) < q:
        ox, oy, ax, ay, bx, by = (r.randint(-10 ** 6, 10 ** 6) for _ in range(6))
        if (ax - ox) * (by - oy) != (ay - oy) * (bx - ox):
            l = r.randint(0, 9 * 10 ** 5)
            ra.append(f'{ox} {oy} {ax} {ay} {bx} {by} {l} {l + r.randint(1, 30000)}')
    return '\n'.join(ra)


bai('icpc23mb-k', 5, 'Hình học, gộp các khoảng thời gian', '''
Bạn đang trượt trên sàn băng, bắt đầu từ điểm (X, Y) lúc 0 giây. Cứ mỗi giây bạn trượt đều được thêm một quãng: tọa độ x tăng DX, tọa độ y tăng DY.
Phù thủy đọc Q câu thần chú. Mỗi câu ứng với ba điểm O, A, B không thẳng hàng và hai thời điểm L, R. Từ giây L đến giây R, một cành cây dài vô hạn quét liên tục từ tia OA theo chiều kim đồng hồ tới tia OB rồi quét ngược lại, nhanh như chớp. Vùng bị quét gồm mọi tia nằm giữa OA và OB theo chiều đó, kể cả hai tia này. Vùng quét có thể rộng hơn nửa mặt phẳng.
Bạn bị đánh trúng tại một thời điểm từ L đến R (tính cả L và R) nếu lúc đó bạn đứng trong vùng bị quét. Bạn sẽ ngất nếu bị đánh trúng liên tục, không ngừng lúc nào, trong ít nhất H giây, tính chung mọi câu thần chú.
Vào: dòng đầu là số lần chơi T. Mỗi lần chơi gồm: một dòng X, Y, DX, DY, H; một dòng là số Q; Q dòng, mỗi dòng gồm tám số: tọa độ của O, tọa độ của A, tọa độ của B, rồi L và R.
Ra: với mỗi lần chơi, in FAINTED nếu bạn ngất, GIT GUD nếu không.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ Q ≤ 200, 1 ≤ H ≤ 10^6, 0 ≤ L < R ≤ 10^6, các tọa độ có giá trị tuyệt đối không quá 10^6, DX và DY từ -10 đến 10 và không cùng bằng 0.
''', '''
from fractions import Fraction

def tich(ax, ay, bx, by):
    return ax * by - ay * bx

def luc_khong_am(c, d, l, r):
    """Các thời điểm t từ l đến r mà c + d * t >= 0, là một đoạn, có thể rỗng (đầu lớn hơn cuối)."""
    if d > 0:
        return max(l, Fraction(-c, d)), r
    if d < 0:
        return l, min(r, Fraction(-c, d))
    return (l, r) if c >= 0 else (r + 1, r)

t = int(input())
for _ in range(t):
    x, y, dx, dy, h = map(int, input().split())
    trung = []
    for _ in range(int(input())):
        ox, oy, ax, ay, bx, by, l, r = map(int, input().split())
        ax, ay, bx, by = ax - ox, ay - oy, bx - ox, by - oy
        # Đứng ở phía kim đồng hồ của tia OA, và ở phía ngược lại của tia OB
        a1, a2 = luc_khong_am(-tich(ax, ay, x - ox, y - oy), -tich(ax, ay, dx, dy), l, r)
        b1, b2 = luc_khong_am(tich(bx, by, x - ox, y - oy), tich(bx, by, dx, dy), l, r)
        if tich(ax, ay, bx, by) < 0:
            trung.append((max(a1, b1), min(a2, b2)))
        else:
            # Vùng quét rộng hơn nửa mặt phẳng: chỉ cần một trong hai điều kiện
            trung += [(a1, a2), (b1, b2)]

    trung = sorted(k for k in trung if k[0] <= k[1])
    ngat = False
    dau = cuoi = -1
    for a, b in trung:
        if a > cuoi:
            dau = a
        cuoi = max(cuoi, b)
        if cuoi - dau >= h:
            ngat = True
    print('FAINTED' if ngat else 'GIT GUD')
''', '''
Tích có hướng của hai vectơ cho biết vectơ thứ hai nằm về phía nào của vectơ thứ nhất: dương là ngược chiều kim đồng hồ, âm là cùng chiều.
Khi góc quét nhỏ hơn 180 độ, bạn ở trong vùng quét nếu ở phía kim đồng hồ của tia OA và ở phía ngược lại của tia OB. Khi góc quét lớn hơn 180 độ thì chỉ cần một trong hai điều đó.
Vị trí của bạn thay đổi đều theo thời gian nên mỗi điều kiện có dạng c + d x t ≥ 0. Các thời điểm thỏa mãn tạo thành một đoạn, tính bằng phân số để không bị sai số.
Có danh sách các đoạn thời gian bị đánh trúng thì sắp xếp theo đầu đoạn rồi gộp những đoạn chạm nhau. Có đoạn gộp nào dài từ H trở lên thì bạn ngất.
''', ['2\n0 0 1 0 3\n1\n4 4 7 1 1 1 0 9\n0 0 1 0 6\n2\n4 4 7 1 1 1 0 9\n6 3 9 -3 4 -5 5 8', '1\n-3 1 2 1 4\n1\n0 0 0 5 5 5 1 6'], _gay, _gay2,
    an=[('1\n0 0 0 1 1\n1\n5 5 6 5 5 6 0 1', 'Vùng quét rộng hơn nửa mặt phẳng.'), ('1\n1 0 1 0 1\n1\n0 0 1 0 0 -1 0 1', 'Đi dọc theo tia OA.'), ('1\n0 5 1 0 4\n2\n2 6 6 2 -2 2 0 3\n4 7 6 5 2 5 2 9', 'Hai lần bị đánh trúng chạm nhau.')],
    lon=[(['2\n-1000000 -1000000 10 10 80000\n200\n', _gay3(random.Random(5), 199), '\n0 0 1 0 0 -1 0 1000000\n1000000 1000000 -10 -9 1000000\n200\n', _gay3(random.Random(6), 200)], 'Q và H lớn nhất.'), (['5\n', '\n'.join(f'{i} 0 1 -1 {i * 3}\n1\n0 0 1 0 -1 -1 0 9' for i in range(1, 6))], 'T lớn nhất.')],
    ten={'T': 'dong[0][0]', 'Q': '[x[0] for x in dong[1:] if len(x) == 1]', 'H': '[x[4] for x in dong if len(x) == 5]', 'L': '[x[6] for x in dong if len(x) == 8]', 'R': '[x[7] for x in dong if len(x) == 8]'}, ngoai=('X', 'Y', 'DX', 'DY', 'O', 'A', 'B', 'OA', 'OB'))

bai('icpc23mb-l', 5, 'Hàm phi Euler, sàng', '''
Với số nguyên dương n, gọi phi(n) là số các số nguyên k từ 1 đến n sao cho n và k nguyên tố cùng nhau (ước chung lớn nhất của n và k bằng 1). Ví dụ phi(6) = 2 vì chỉ có 1 và 5.
Cho hai số A và B. Hãy tính tổng phi(A) + phi(2 x A) + phi(3 x A) + ... + phi(B x A).
Vào: một dòng gồm hai số A và B.
Ra: số dư khi chia tổng cho 998244353.
Giới hạn: 1 ≤ A ≤ 5 x 10^6, 1 ≤ B ≤ 50000.
''', '''
from math import gcd

a, b = map(int, input().split())

# Tính phi của mọi số từ 1 đến b bằng sàng
phi = list(range(b + 1))
for p in range(2, b + 1):
    if phi[p] == p:
        for x in range(p, b + 1, p):
            phi[x] -= phi[x] // p

# Tính phi(a) bằng cách phân tích a ra thừa số nguyên tố
phi_a = a
con = a
p = 2
while p * p <= con:
    if con % p == 0:
        phi_a -= phi_a // p
        while con % p == 0:
            con //= p
    p += 1
if con > 1:
    phi_a -= phi_a // con

tong = 0
for i in range(1, b + 1):
    g = gcd(a, i)
    tong += phi[i] * g // phi[g]
print(tong * phi_a % 998244353)
''', '''
Hàm phi tính được từ các ước nguyên tố: phi(n) bằng n nhân với (1 - 1/p) cho mọi số nguyên tố p là ước của n.
Khi nhân phi(A) với phi(i), các thừa số (1 - 1/p) của những số nguyên tố chung bị nhân hai lần. Các số nguyên tố chung đó chính là ước nguyên tố của g = gcd(A, i).
Vậy phi(A x i) = phi(A) x phi(i) x g / phi(g). Chỉ cần biết phi(A) và phi của các số từ 1 đến B.
Dùng sàng để tính phi của mọi số từ 1 đến B: với mỗi số nguyên tố p, giảm phi của các bội của p đi 1/p. Riêng A có thể lớn hơn B nên phân tích A bằng cách thử các ước tới căn bậc hai.
''', ['4 3', '15 6'], lambda r: f'{r.randint(1, 40)} {r.randint(1, 25)}', lambda t: (lambda a, b: sum(sum(gcd(a * i, k) == 1 for k in range(1, a * i + 1)) for i in range(1, b + 1)) % 998244353)(*so(t)),
    an=[('1 1', 'Hai số nhỏ nhất.'), ('1 10', 'Tổng của các phi(i).'), ('49 14', 'A là bình phương của một số nguyên tố.'), ('30 1', 'Chỉ có một số hạng.')],
    lon=[('5000000 50000', 'A và B lớn nhất.'), ('4999999 50000', 'A có ít ước.'), ('4849845 49999', 'A có nhiều ước nguyên tố.')], ngoai=('n', 'k'))
