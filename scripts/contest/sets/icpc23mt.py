"""ICPC miền Trung 2023. PyHero viết lại đề, lời giải và test.

Bài đổi câu hỏi để chỉ có một đáp số:
e: đề gốc là bài tương tác và phải tự nghĩ ra cách hẹn, bản này cho sẵn cách hẹn.
j: đề gốc yêu cầu in cả cách tô, bản này chỉ hỏi số điểm.
k: đề gốc yêu cầu in các điểm chạm, bản này chỉ hỏi số lần chạm.
"""
from cmath import exp
from functools import cache, reduce
from itertools import combinations, product
from math import gcd, hypot, pi

from kit import G, R, S, T, U, X, bai, dong, so

bai('icpc23mt-a', 5, 'Ngăn xếp đơn điệu, tổng cộng dồn', '''
Nước Alpha có N hòn đảo xếp thành một hàng, từ đảo i chỉ đi được sang đảo i + 1. Khi tới đảo i, Tuấn nhận được M_i đồng, nếu M_i âm thì Tuấn phải nộp phạt.
Tuấn được một phù thủy cho dùng phép hai lần: một lần để bay tới một hòn đảo tùy chọn, một lần để bay về nhà từ hòn đảo đang đứng. Từ đảo đầu tiên, Tuấn đi lần lượt qua các đảo tiếp theo, có thể về nhà ngay ở đảo đầu tiên. Đổi lại, Tuấn phải trả cho phù thủy số tiền bằng số M_i lớn nhất trong các đảo đã qua. Nếu số lớn nhất đó âm thì ngược lại, phù thủy bù cho Tuấn đúng số tiền ấy.
Hỏi Tuấn kiếm được nhiều nhất bao nhiêu tiền?
Vào: dòng đầu là số N; dòng hai gồm N số M_i.
Ra: số tiền nhiều nhất.
Giới hạn: 1 ≤ N ≤ 30000, -500 ≤ M_i ≤ 500.
''', '''
from itertools import accumulate

n = int(input())
m = list(map(int, input().split()))
cong = [0, *accumulate(m)]

# it[i]: tổng cộng dồn nhỏ nhất ở các chỗ bắt đầu mà đảo i vẫn là đảo nhiều tiền nhất
it = [0] * n
ngan = []
for i in range(n):
    it[i] = cong[i]
    while ngan and m[ngan[-1]] <= m[i]:
        it[i] = min(it[i], it[ngan.pop()])
    ngan.append(i)

tot = 0
ngan = []  # mỗi phần tử: (đảo, tổng cộng dồn lớn nhất ở các chỗ kết thúc)
for i in range(n - 1, -1, -1):
    nhieu = cong[i + 1]
    while ngan and m[ngan[-1][0]] <= m[i]:
        nhieu = max(nhieu, ngan.pop()[1])
    ngan.append((i, nhieu))
    tot = max(tot, nhieu - it[i] - m[i])
print(tot)
''', '''
Tuấn đi qua một đoạn đảo liền nhau, tiền kiếm được bằng tổng của đoạn trừ số lớn nhất trong đoạn. Đoạn chỉ có một đảo thì được đúng 0 đồng.
Thử mọi đoạn thì có khoảng 450 triệu đoạn. Hãy đổi cách nghĩ: chọn trước đảo có số lớn nhất, rồi mở rộng đoạn sang hai bên cho tổng lớn nhất.
Đoạn được mở rộng sang trái tới khi gặp một số lớn hơn, sang phải cũng vậy. Tổng của đoạn bằng hiệu hai tổng cộng dồn, nên bên trái cần tổng cộng dồn nhỏ nhất, bên phải cần tổng cộng dồn lớn nhất.
Dùng ngăn xếp: khi gặp một số không nhỏ hơn số ở đỉnh thì lấy số ở đỉnh ra và gộp kết quả của nó vào. Mỗi đảo vào và ra khỏi ngăn xếp đúng một lần nên chỉ tốn khoảng N bước.
''', ['6\n4 -2 5 5 -9 3', '3\n-1 -7 -2'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(-9, 9)) for _ in range(n))}",
    lambda t: (lambda a: max(sum(a[i:j]) - max(a[i:j]) for i in range(len(a)) for j in range(i + 1, len(a) + 1)))(so(t)[1:]),
    an=[('1\n500', 'Chỉ có một đảo.'), ('5\n7 7 7 7 7', 'Các đảo có số tiền bằng nhau.'), ('7\n1 2 3 4 3 2 1', 'Nên đi qua mọi đảo.')],
    lon=[(['30000\n', R(3, 29998, -500, 500), ' 500 -500'], 'N lớn nhất.'), (['30000\n', R(4, 30000, -5, 500)], 'Hầu hết các đảo đều cho tiền.'), (['30000\n', ' '.join(str(500 - i // 60) for i in range(30000))], 'Số tiền giảm dần.')], ten={'M': 'dong[1]'})


def _bien2(t):
    _, a, _, *hoi = dong(t)

    @cache
    def di(x, y, k):
        if k == 0:
            return int(x == y)
        return sum(di(z, y, k - 1) for z in a if x < z <= y and gcd(x, z) == 1)
    return [di(x, y, k + 2) % 2023 for x, y, k in hoi]


def _bien(r):
    n = r.randint(1, 8)
    a = r.sample(range(1, 20), n)
    q = r.randint(1, 5)
    hoi = ['{} {} {}'.format(*sorted((r.choice(a), r.choice(a))), r.randint(1, min(n, 4))) for _ in range(q)]
    return '\n'.join([str(n), ' '.join(map(str, a)), str(q), *hoi])


bai('icpc23mt-b', 5, 'Đếm đường đi theo số bước', '''
Câu lạc bộ có N thành viên, thành viên thứ i ở nhà số A_i, các số nhà đều khác nhau. Người ở nhà số x chỉ được chuyển tin trực tiếp cho người ở nhà số y khi x < y và hai số x, y nguyên tố cùng nhau (ước chung lớn nhất bằng 1).
Có Q câu hỏi, mỗi câu hỏi gồm ba số U, V, K: có bao nhiêu cách chuyển tin từ nhà số U tới nhà số V sao cho ở giữa có đúng K + 1 người khác nhận tin rồi chuyển tiếp? Hai cách khác nhau nếu có một người nhận tin ở cách này mà không nhận ở cách kia.
Vào: dòng đầu là số N; dòng hai gồm N số A_i; dòng ba là số Q; Q dòng tiếp theo, mỗi dòng gồm U, V và K, trong đó U và V là số nhà của hai thành viên (có thể là một người).
Ra: với mỗi câu hỏi, in số dư khi chia số cách cho 2023, mỗi số trên một dòng.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ A_i ≤ 10^5, 1 ≤ Q ≤ 500, U ≤ V, 1 ≤ K ≤ N.
''', '''
from math import gcd

n = int(input())
a = sorted(map(int, input().split()))
thu = {x: i for i, x in enumerate(a)}
# truoc[j]: những người chuyển tin trực tiếp được cho người thứ j
truoc = [[i for i in range(j) if gcd(a[i], a[j]) == 1] for j in range(n)]

# cach[i][k][j]: số cách chuyển từ người thứ i tới người thứ j qua k lần
cach = []
for i in range(n):
    bang = [[0] * n]
    bang[0][i] = 1
    for k in range(n + 2):
        cu = bang[-1]
        bang.append([sum(cu[x] for x in truoc[j]) % 2023 if j > i + k else 0 for j in range(n)])
    cach.append(bang)

for _ in range(int(input())):
    u, v, k = map(int, input().split())
    print(cach[thu[u]][k + 2][thu[v]])
''', '''
Tin chỉ đi từ số nhà nhỏ tới số nhà lớn, nên sắp xếp các số nhà tăng dần trước.
Cố định người đầu tiên. Gọi cach[k][j] là số cách để tin tới người thứ j sau đúng k lần chuyển.
Người chuyển tin cho người thứ j ở lần cuối là một người i đứng trước j, có số nhà nguyên tố cùng nhau với nhà của j. Cộng cach[k - 1][i] của mọi người như vậy. Có K + 1 người ở giữa nghĩa là có K + 2 lần chuyển.
Tính sẵn bảng này cho mọi người đầu tiên rồi mới trả lời câu hỏi, mỗi câu hỏi chỉ cần tra bảng. Sau k lần chuyển thì tin đi qua ít nhất k người đứng sau người đầu tiên, nhờ đó bỏ được nhiều ô chắc chắn bằng 0.
''', ['6\n9 4 1 5 6 7\n4\n1 9 1\n1 9 2\n4 9 1\n7 7 1', '4\n1 2 3 4\n2\n1 4 1\n1 4 2'], _bien, _bien2,
    an=[('1\n5\n1\n5 5 1', 'Chỉ có một thành viên.'), ('4\n2 4 6 8\n2\n2 8 1\n2 6 2', 'Mọi số nhà đều chẵn.'), ('5\n1 2 3 5 7\n4\n1 7 1\n1 7 2\n1 7 3\n1 7 5', 'Chuyển tin qua tất cả mọi người.')],
    lon=[(['50\n', ' '.join(map(str, range(99951, 100001))), '\n500\n', '\n'.join(f'{99951 + i % 9} {100000 - i % 7} {i % 30 + 1}' for i in range(499)), '\n99951 100000 50'], 'N, Q và A_i lớn nhất.'), (['50\n', ' '.join(map(str, range(1, 51))), '\n200\n', '\n'.join(f'1 {50 - i % 20} {i % 25 + 5}' for i in range(200))], 'Có rất nhiều cách chuyển tin.')],
    ten={'A': 'dong[1]', 'Q': 'dong[2][0]', 'U': '[x[0] for x in dong[3:]]', 'V': '[x[1] for x in dong[3:]]', 'K': '[x[2] for x in dong[3:]]'}, ngoai=('x', 'y'))

bai('icpc23mt-c', 5, 'Đếm tập con theo ước chung', '''
Cho dãy A gồm N số nguyên dương. Mỗi tập con là một cách chọn ra một hay nhiều phần tử của dãy, hai phần tử ở hai vị trí khác nhau được xem là khác nhau dù có giá trị bằng nhau.
Với mỗi tập con, lấy ước chung lớn nhất của các số trong đó (tập con có một số thì ước chung lớn nhất là chính số đó). Hãy tính tổng của tất cả các ước chung lớn nhất này.
Vào: dòng đầu là số dãy T. Mỗi dãy gồm hai dòng: dòng đầu là số N, dòng sau gồm N số A_i.
Ra: với mỗi dãy, in số dư khi chia tổng cho 1000000007.
Giới hạn: 1 ≤ T ≤ 20, 1 ≤ N ≤ 100, 1 ≤ A_i ≤ 1000.
''', '''
MOD = 10 ** 9 + 7
LON = 1000
t = int(input())
for _ in range(t):
    n = int(input())
    dem = [0] * (LON + 1)
    for x in map(int, input().split()):
        dem[x] += 1
    tong = 0
    tap = [0] * (LON + 1)  # tap[d]: số tập con có ước chung lớn nhất đúng bằng d
    for d in range(LON, 0, -1):
        # Mọi số được chọn phải là bội của d, rồi bỏ các tập có ước chung lớn hơn
        so = 2 ** sum(dem[d::d]) - 1
        if so > 0:
            tap[d] = so - sum(tap[2 * d::d])
            tong += tap[d] * d
    print(tong % MOD)
''', '''
Có tới 2 mũ 100 tập con nên không thể liệt kê. Nhưng ước chung lớn nhất chỉ nhận các giá trị từ 1 đến 1000.
Với mỗi d, hãy đếm số tập con có ước chung lớn nhất đúng bằng d, rồi nhân với d và cộng lại.
Đếm dễ hơn: số tập con mà mọi số đều chia hết cho d. Nếu có m số chia hết cho d thì có 2 mũ m trừ 1 tập con như vậy.
Các tập này có ước chung lớn nhất là d, 2 x d, 3 x d, .... Tính lần lượt d từ lớn tới nhỏ thì đã biết số tập của 2 x d, 3 x d, ..., chỉ cần trừ đi.
''', ['2\n3\n4 6 9\n2\n5 5', '1\n1\n12'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(1, 7))}\n{' '.join(str(r.choice([r.randint(1, 30), 12, 18])) for _ in range(n))}" for _ in range(t))]),
    lambda t: [sum(gcd(*c) for k in range(1, len(a) + 1) for c in combinations(a, k)) % 1000000007 for a in dong(t)[2::2]],
    an=[('1\n4\n1 1 1 1', 'Mọi số đều bằng 1.'), ('2\n3\n1000 500 250\n3\n997 991 983', 'Các số lớn.')],
    lon=[(['20\n', '\n'.join(f"100\n{' '.join(str((i * j * 37 + j * 11) % 1000 + 1) for i in range(100))}" for j in range(1, 21))], 'T và N lớn nhất.'), (['1\n100\n', X(100, '1000', ' ')], 'Mọi số đều lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})


def _no2(t):
    dau, *b = t.split('\n')
    n, m, k = so(dau)

    def du(v):
        # Đếm số bom ít nhất của từng khúc bằng quy hoạch động
        dem = 0
        for h in b:
            for khuc in h.split('#'):
                d = len(khuc)
                it = [0] + [10 ** 9] * d
                for i in range(1, d + 1):
                    if khuc[i - 1] == '.':
                        it[i] = it[i - 1]
                    for c in range(max(0, i - 1 - v), d):
                        it[i] = min(it[i], it[max(0, c - v)] + 1)
                dem += it[d]
        return dem <= k
    return next((v for v in range(m + 1) if du(v)), -1)


def _no(r):
    n, m = r.randint(1, 4), r.randint(1, 8)
    return f'{n} {m} {r.randint(1, 6)}\n' + '\n'.join(''.join(r.choice('#..xx.') for _ in range(m)) for _ in range(n))


bai('icpc23mt-d', 5, 'Tìm kiếm nhị phân, tham lam', '''
Bản đồ của một trò chơi là bảng N hàng, M cột. Mỗi ô là tường (#), ô trống (.) hoặc quân địch (x).
Bom có sức nổ V đặt ở một ô sẽ nổ lan theo chiều ngang, sang mỗi bên tối đa V ô, gặp tường thì dừng lại và không phá được tường. Bom chỉ được đặt ở ô không phải là tường, kể cả ô có quân địch. Một ô có thể đặt nhiều quả bom.
Alice mua đúng K quả bom có cùng sức nổ V. Hỏi V nhỏ nhất là bao nhiêu để Alice diệt được hết quân địch?
Vào: dòng đầu là N, M và K; N dòng tiếp theo, mỗi dòng gồm M ký tự của bản đồ.
Ra: số V nhỏ nhất (bom có sức nổ 0 chỉ nổ ở ô đặt bom), hoặc -1 nếu với V nào cũng không diệt hết được.
Giới hạn: N ≥ 1, M ≥ 1, N x M ≤ 10000, 1 ≤ K ≤ 10000. Bản đồ có ít nhất một ô không phải là tường.
''', '''
n, m, k = map(int, input().split())
khuc = []  # vị trí các quân địch trong từng khúc không có tường
for _ in range(n):
    for doan in input().split('#'):
        dich = [i for i, c in enumerate(doan) if c == 'x']
        if dich:
            khuc.append(dich)

def du_bom(v):
    dem = 0
    for dich in khuc:
        toi = -1  # đã diệt hết quân địch tới vị trí này
        for x in dich:
            if x > toi:
                # Đặt bom cách quân địch này v ô về bên phải
                dem += 1
                toi = x + 2 * v
    return dem <= k

if len(khuc) > k:
    print(-1)
else:
    thap, cao = 0, m
    while thap < cao:
        giua = (thap + cao) // 2
        if du_bom(giua):
            cao = giua
        else:
            thap = giua + 1
    print(thap)
''', '''
Tường chia mỗi hàng thành nhiều khúc, bom ở khúc này không ảnh hưởng tới khúc khác. Mỗi khúc có quân địch cần ít nhất một quả bom.
Giả sử đã biết V, cần ít nhất bao nhiêu quả bom cho một khúc? Xét quân địch ở ngoài cùng bên trái, phải có một quả bom diệt được nó.
Đặt quả bom đó càng xa về bên phải càng tốt: cách quân địch này đúng V ô (hoặc ở ô cuối khúc nếu hết chỗ). Khi đó mọi quân địch cách nó không quá 2 x V ô cũng bị diệt. Lặp lại với quân địch tiếp theo còn sống.
V càng lớn thì cần càng ít bom, nên tìm V nhỏ nhất bằng tìm kiếm nhị phân.
''', ['2 9 3\nx..x.x..x\n.x#x...#.', '1 5 1\nx#x..'], _no, _no2,
    an=[('1 1 1\nx', 'Bản đồ chỉ có một ô.'), ('2 3 1\n...\n.#.', 'Không có quân địch.'), ('1 7 1\nx.....x', 'Một quả bom phải diệt hai quân địch ở hai đầu.')],
    lon=[(['100 100 700\n', G(3, 100, 100, '......x...#x')], 'Bản đồ lớn nhất.'), (['1 10000 7\n', S(4, 10000, '...x..')], 'Chỉ có một hàng rất dài.'), (['1 10000 10000\n', X(10000, 'x')], 'K lớn nhất.')])

bai('icpc23mt-e', 5, 'Phép XOR', '''
Trong phòng chơi có 2 mũ N chiếc hộp giống hệt nhau, đánh số từ 0. Trên mỗi hộp có một lá cờ màu xanh hoặc đỏ. An vào phòng trước, nhìn thấy màu của mọi lá cờ và thấy người quản trò giấu quà vào một hộp. An phải đổi màu đúng một lá cờ rồi ra khỏi phòng.
Sau đó Bình vào phòng và chỉ được mở một hộp. Hai bạn đã hẹn trước: Bình lấy XOR (phép ^ trong Python) số của tất cả các hộp có cờ đỏ, kết quả là số của hộp có quà. Nếu không có cờ đỏ nào thì kết quả là 0.
Đề gốc yêu cầu tự nghĩ ra cách hẹn, bản này đã cho sẵn. Với mỗi lần chơi, An phải đổi màu lá cờ của hộp số mấy?
Vào: dòng đầu là N và số lần chơi T. Mỗi lần chơi gồm hai dòng: dòng đầu là màu các lá cờ từ hộp số 0 trở đi, viết liền nhau, 0 là cờ xanh và 1 là cờ đỏ; dòng sau là số P của hộp có quà.
Ra: với mỗi lần chơi, in số của hộp mà An phải đổi màu lá cờ. Luôn có đúng một cách.
Giới hạn: 1 ≤ N ≤ 6, 1 ≤ T ≤ 100, 0 ≤ P < 2^N.
''', '''
n, t = map(int, input().split())
for _ in range(t):
    co = input()
    p = int(input())
    # XOR hiện tại của các hộp có cờ đỏ
    x = 0
    for i, mau in enumerate(co):
        if mau == '1':
            x ^= i
    # Đổi màu cờ của hộp c làm x thành x ^ c
    print(x ^ p)
''', '''
Khi đổi màu lá cờ của hộp số c, kết quả XOR thay đổi thế nào? Nếu cờ từ xanh thành đỏ thì có thêm c trong phép XOR.
Nếu cờ từ đỏ thành xanh thì bớt c đi. Nhưng c ^ c = 0 nên bớt c cũng giống như XOR thêm c một lần nữa.
Vậy cả hai trường hợp, kết quả đều đổi từ x thành x ^ c. An cần x ^ c bằng số của hộp có quà P.
XOR cả hai vế với x thì được c = x ^ P. Số này luôn từ 0 đến 2 mũ N trừ 1 nên luôn có hộp để đổi, kể cả hộp số 0 khi kết quả đã đúng sẵn.
''', ['2 3\n0110\n1\n0000\n0\n1011\n3', '1 1\n11\n0'], lambda r: '\n'.join([f'{(n := r.randint(1, 4))} {(t := r.randint(1, 4))}', *(''.join(r.choice('01') for _ in range(2 ** n)) + f'\n{r.randrange(2 ** n)}' for _ in range(t))]),
    lambda t: (lambda d: [next(c for c in range(len(co)) if reduce(lambda a, b: a ^ b, [i for i in range(len(co)) if (co[i] == '1') != (i == c)], 0) == int(p)) for co, p in zip(d[1::2], d[2::2])])(t.split('\n')),
    an=[('1 4\n00\n0\n00\n1\n01\n0\n01\n1', 'Chỉ có hai hộp.'), ('3 2\n11111111\n0\n11111111\n7', 'Mọi cờ đều đỏ.')],
    lon=[(['6 100\n', '\n'.join(f'{(i * 0x9E3779B97F4A7C15) % 2 ** 64:064b}\n{i * 29 % 64}' for i in range(1, 101))], 'N và T lớn nhất.')],
    ten={'P': '[int(x[0]) for x in dong[2::2]]', 'T': 'int(dong[0][1])', 'N': 'int(dong[0][0])'})


def _tra2(t):
    (n,), *d = dong(t)
    ke = {i: [] for i in range(1, n + 1)}
    for i, (a, b, *_) in enumerate(d):
        ke[a].append((b, i))
        ke[b].append((a, i))
    dem = [0] * len(d)

    def di(u, v, cha):
        if u == v:
            return True
        for x, i in ke[u]:
            if x != cha and di(x, v, u):
                dem[i] += 1
                return True
        return False
    for i in range(1, n):
        di(i, i + 1, 0)
    return sum(min(k * a, b) for k, (_, _, a, b) in zip(dem, d))


bai('icpc23mt-f', 5, 'Tổ tiên chung gần nhất, cộng dồn trên cây', '''
Suika muốn uống trà sữa ở N thị trấn, đánh số từ 1 đến N. Các thị trấn được nối với nhau bằng N - 1 tuyến tàu hai chiều, từ thị trấn này luôn đi được tới mọi thị trấn khác.
Suika bắt đầu ở thị trấn 1, sau đó đi tới thị trấn 2, rồi tới thị trấn 3, cứ thế cho tới thị trấn N. Mỗi lần đi Suika chọn đường ngắn nhất, có thể đi ngang qua các thị trấn khác.
Tuyến tàu thứ i nối thị trấn A_i với thị trấn B_i và có hai loại vé: vé một lượt giá C_i đồng, mỗi lần đi qua tuyến phải mua một vé; và vé nhiều lượt giá D_i đồng, mua một lần rồi đi bao nhiêu lần cũng được.
Tính số tiền vé ít nhất cho cả chuyến đi.
Vào: dòng đầu là số N; N - 1 dòng tiếp theo, mỗi dòng gồm A_i, B_i, C_i và D_i.
Ra: số tiền ít nhất.
Giới hạn: 2 ≤ N ≤ 5000, 1 ≤ A_i, B_i ≤ N, 1 ≤ C_i, D_i ≤ 100000.
''', '''
n = int(input())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    a, b, c, d = map(int, input().split())
    ke[a].append((b, c, d))
    ke[b].append((a, c, d))

cha = [0] * (n + 1)
sau = [0] * (n + 1)
ve = [(0, 0)] * (n + 1)  # giá hai loại vé của tuyến nối mỗi thị trấn với cha
thu_tu = [1]
for u in thu_tu:
    for v, c, d in ke[u]:
        if v != cha[u]:
            cha[v] = u
            sau[v] = sau[u] + 1
            ve[v] = (c, d)
            thu_tu.append(v)

# nhay[j][v]: thị trấn có được khi đi từ v lên phía gốc 2 mũ j bước
nhay = [cha]
for _ in range(12):
    truoc = nhay[-1]
    nhay.append([truoc[x] for x in truoc])

def to_tien_chung(u, v):
    if sau[u] < sau[v]:
        u, v = v, u
    for j in range(13):
        if (sau[u] - sau[v]) >> j & 1:
            u = nhay[j][u]
    if u == v:
        return u
    for bang in reversed(nhay):
        if bang[u] != bang[v]:
            u = bang[u]
            v = bang[v]
    return cha[u]

# dem[v]: số lần đi qua tuyến nối v với cha, cộng dồn từ dưới lên
dem = [0] * (n + 1)
for i in range(1, n):
    dem[i] += 1
    dem[i + 1] += 1
    dem[to_tien_chung(i, i + 1)] -= 2
tong = 0
for v in reversed(thu_tu):
    dem[cha[v]] += dem[v]
    c, d = ve[v]
    tong += min(dem[v] * c, d)
print(tong)
''', '''
Nếu biết mỗi tuyến tàu được đi qua bao nhiêu lần thì xong: chọn loại vé rẻ hơn cho từng tuyến rồi cộng lại.
Các thị trấn và tuyến tàu tạo thành một cây. Lấy thị trấn 1 làm gốc. Đường đi từ i tới i + 1 đi lên tới tổ tiên chung gần nhất của hai thị trấn rồi đi xuống.
Thay vì đếm từng tuyến trên đường đi, ghi +1 ở i, +1 ở i + 1 và -2 ở tổ tiên chung gần nhất. Sau khi ghi hết, cộng dồn từ dưới lên: tổng ở một thị trấn chính là số lần đi qua tuyến nối nó với cha.
Tìm tổ tiên chung gần nhất bằng bảng nhảy: từ mỗi thị trấn, lưu nơi tới được khi đi lên 1, 2, 4, 8, ... bước.
''', ['4\n1 3 2 3\n3 2 4 9\n4 1 5 1', '3\n2 1 7 7\n3 2 1 2'], lambda r: '\n'.join([str(n := r.randint(2, 9)), *('{} {} {} {}'.format(*r.sample([i, r.randint(max(1, i - r.choice([1, 9])), i - 1)], 2), r.randint(1, 9), r.randint(1, 20)) for i in range(2, n + 1))]), _tra2,
    an=[('2\n1 2 100000 100000', 'Chỉ có hai thị trấn.'), ('6\n1 6 3 10\n6 5 3 10\n5 4 3 10\n4 3 3 10\n3 2 3 10', 'Các thị trấn nối thành một hàng.'), ('5\n5 1 2 6\n5 2 2 6\n5 3 2 6\n5 4 2 6', 'Mọi thị trấn nối với một thị trấn.')],
    lon=[(['5000\n', T(3, 5000, 0, [1, 100000], [1, 100000])], 'N lớn nhất.'), (['5000\n', '\n'.join(f'{i} {i + 1} 3 1000' for i in range(1, 5000))], 'Các thị trấn nối thành một hàng dài.'), (['5000\n', T(5, 5000, 9, [1, 100], [1, 100000])], 'Cây rất cao.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]', 'C': '[x[2] for x in dong[1:]]', 'D': '[x[3] for x in dong[1:]]'})

_LASKER = [0]
for _i in range(1, 41):
    _LASKER.append(min(set(range(_i + 5)) - set(_LASKER) - {_LASKER[a] ^ _LASKER[_i - a] for a in range(1, _i)}))

bai('icpc23mt-g', 5, 'Giá trị Grundy, tìm quy luật', '''
Alice và Bob chơi với các đống sỏi, đống thứ i có A_i viên. Hai người thay phiên nhau đi, Alice đi trước. Đến lượt mình, mỗi người phải làm một trong hai việc:
Chọn một đống và bốc đi ít nhất một viên, có thể bốc hết cả đống.
Chọn một đống có từ hai viên trở lên và tách nó thành hai đống, mỗi đống có ít nhất một viên.
Ai đến lượt mà không còn viên sỏi nào thì thua. Cả hai đều chơi hay nhất có thể. Ai thắng?
Vào: dòng đầu là số ván T. Mỗi ván gồm hai dòng: dòng đầu là số đống N, dòng sau gồm N số A_i.
Ra: với mỗi ván, in Alice hoặc Bob, là tên người thắng.
Giới hạn: 1 ≤ T ≤ 20, 1 ≤ N ≤ 1000, tổng các số N không quá 2000, 1 ≤ A_i ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    x = 0
    for a in map(int, input().split()):
        # Giá trị Grundy của đống có a viên: đổi chỗ hai số cuối trong mỗi nhóm bốn số
        if a % 4 == 3:
            a += 1
        elif a % 4 == 0:
            a -= 1
        x ^= a
    print('Alice' if x != 0 else 'Bob')
''', '''
Các đống độc lập với nhau nên dùng giá trị Grundy. Giá trị g(a) của đống có a viên là số không âm nhỏ nhất không có trong các giá trị của những thế đi tới được. Alice thắng khi XOR các giá trị này khác 0.
Từ đống a viên có thể tới g(0), g(1), ..., g(a - 1) khi bốc sỏi, và tới g(b) ^ g(a - b) khi tách đống.
A_i rất lớn nên không tính trực tiếp được. Hãy viết chương trình tính g cho các số nhỏ rồi in ra xem.
Kết quả là 1, 2, 4, 3, 5, 6, 8, 7, 9, 10, 12, 11, ...: giống hệt a, chỉ đổi chỗ hai số cuối trong mỗi nhóm bốn số.
''', ['3\n2\n3 4\n3\n1 2 4\n2\n5 5', '1\n1\n2'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(1, 4))}\n{' '.join(str(r.randint(1, r.choice([5, 40]))) for _ in range(n))}" for _ in range(t))]),
    lambda t: ['Alice' if reduce(lambda x, y: x ^ _LASKER[y], a, 0) else 'Bob' for a in dong(t)[2::2]],
    an=[('1\n1\n1', 'Chỉ có một viên sỏi.'), ('4\n3\n1 2 3\n3\n1 2 4\n3\n4 8 11\n3\n4 8 16', 'Các số ở cuối nhóm bốn số.')],
    lon=[(['3\n1000\n', R(3, 999, 1, 1000000000), ' 1000000000\n999\n', X(333, '7 8 15', ' '), '\n1\n999999999'], 'N và A_i lớn nhất.'), (['20\n', X(10, '3\n5 6 3\n2\n9 9', '\n')], 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})


def _kham2(t):
    (n, m), a, *yc = dong(t)
    kq = 0
    for x, y, z in yc:
        for d in a:
            if sum(x <= q - p <= y for p, q in combinations([v for v in a if v <= d], 2)) >= z:
                kq = max(kq, d)
                break
        else:
            return -1
    return kq


def _kham(r):
    n, m = r.randint(2, 9), r.randint(1, 3)
    ra = [f'{n} {m}', ' '.join(map(str, sorted(r.sample(range(1, 30), n))))]
    for _ in range(m):
        x = r.randint(1, 8)
        ra.append(f'{x} {x + r.randint(0, 9)} {r.randint(1, r.choice([2, 5, 12]))}')
    return '\n'.join(ra)


bai('icpc23mt-h', 5, 'Hai con trỏ, đếm cặp', '''
Chi phải đi khám sức khỏe. Chi có N ngày rảnh, ngày thứ i cách hôm nay A_i ngày. Vào mỗi ngày rảnh, Chi đều tới bệnh viện và làm mọi loại xét nghiệm.
Bác sĩ cần kết luận M xét nghiệm. Mỗi bộ tài liệu của một xét nghiệm là kết quả so sánh giữa hai ngày khám khác nhau. Xét nghiệm thứ j cần ít nhất Z_j bộ tài liệu, và hai ngày khám trong mỗi bộ phải cách nhau ít nhất X_j ngày, nhiều nhất Y_j ngày. Một ngày khám được dùng cho nhiều bộ tài liệu.
Hỏi sớm nhất là vào ngày nào thì Chi có đủ tài liệu cho tất cả các xét nghiệm?
Vào: dòng đầu là N và M; dòng hai gồm N số A_i tăng dần; M dòng tiếp theo, mỗi dòng gồm X_j, Y_j và Z_j.
Ra: số ngày tính từ hôm nay tới ngày đó, hoặc -1 nếu đi khám hết các ngày rảnh vẫn không đủ.
Giới hạn: 2 ≤ N ≤ 2000, 1 ≤ M ≤ 40, 1 ≤ A_i ≤ 10^9, 1 ≤ X_j ≤ Y_j ≤ 10^9, 1 ≤ Z_j ≤ 10^9.
''', '''
n, m = map(int, input().split())
a = list(map(int, input().split()))

def ngay_du(x, y, z):
    dem = 0
    xa = gan = 0
    for ngay in a:
        # Các ngày khám từ vị trí xa tới trước vị trí gan cách ngày này từ x đến y ngày
        while ngay - a[gan] >= x:
            gan += 1
        while ngay - a[xa] > y:
            xa += 1
        dem += gan - xa
        if dem >= z:
            return ngay
    return -1

kq = [ngay_du(*map(int, input().split())) for _ in range(m)]
print(-1 if -1 in kq else max(kq))
''', '''
Xét riêng từng xét nghiệm: tìm ngày sớm nhất có đủ Z bộ tài liệu. Kết quả chung là ngày muộn nhất trong các ngày này.
Đi qua các ngày khám theo thứ tự. Ngày khám mới tạo thêm bao nhiêu bộ tài liệu? Đó là số ngày khám trước cách nó từ X đến Y ngày.
Vì các ngày tăng dần nên những ngày khám trước thỏa mãn luôn nằm liền nhau trong danh sách. Giữ hai con trỏ ở hai đầu của khúc này.
Khi sang ngày khám tiếp theo, cả hai con trỏ chỉ dịch sang phải. Mỗi xét nghiệm chỉ tốn khoảng 3 x N bước.
''', ['6 2\n2 3 5 9 10 14\n1 3 3\n4 5 2', '3 1\n1 5 6\n2 3 1'], _kham, _kham2,
    an=[('2 1\n1 1000000000\n1 1000000000 1', 'Hai ngày rảnh rất xa nhau.'), ('4 2\n1 2 3 4\n1 1 3\n1 3 7', 'Không đủ tài liệu cho một xét nghiệm.'), ('5 1\n2 4 6 8 10\n4 4 3', 'Hai ngày khám phải cách nhau đúng 4 ngày.')],
    lon=[(['2000 40\n', U(3, 2000, 1, 1, 900), '\n', '\n'.join(f'{i * 900 + 1} {i * 7000 + 9000} {i * 9000 + 3000}' for i in range(40))], 'N và M lớn nhất.'), (['2000 3\n', ' '.join(map(str, range(1, 2001))), '\n1 1999 1999000\n1000000000 1000000000 1\n1 1 1000000000'], 'Z_j lớn nhất.')],
    ten={'A': 'dong[1]', 'X': '[x[0] for x in dong[2:]]', 'Y': '[x[1] for x in dong[2:]]', 'Z': '[x[2] for x in dong[2:]]'})


def _ngan2(t):
    dau, *b = t.split('\n')
    n, m = so(dau)
    o = [(i, j) for i in range(n) for j in range(m) if b[i][j] == '.']

    def vung(bo):
        kq = {}
        for goc in o:
            if goc != bo and goc not in kq:
                kq[goc] = goc
                hang = [goc]
                for x, y in hang:
                    for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                        if p in o and p != bo and p not in kq:
                            kq[p] = goc
                            hang.append(p)
        return kq
    ban = [vung(None), *map(vung, o)]
    return 2 * sum(any(u in v and w in v and v[u] != v[w] for v in ban) for u, w in combinations(o, 2))


bai('icpc23mt-i', 5, 'Khớp và thành phần song liên thông', '''
Lâu đài là một bảng N hàng, M cột. Ô # là tường, ô . là ô trống. Dwayne và Megan đứng ở hai ô trống khác nhau, mỗi bước mỗi người chỉ đi được sang ô trống chung cạnh.
Một người khác muốn chia cắt họ, tức là làm cho không còn đường đi nào giữa hai người. Người này được xây thêm nhiều nhất một ô tường ở một ô trống, trừ hai ô mà Dwayne và Megan đang đứng.
Có bao nhiêu cách chọn chỗ đứng cho Dwayne và Megan để họ có thể bị chia cắt? Đổi chỗ hai người thì được một cách khác.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm M ký tự # hoặc . viết liền nhau. Có ít nhất hai ô trống.
Ra: số cách chọn.
Giới hạn: 1 ≤ N, M ≤ 40.
''', '''
n, m = map(int, input().split())
bang = [input() for _ in range(n)]
trong = [(i, j) for i in range(n) for j in range(m) if bang[i][j] == '.']

def ke(i, j):
    return [(x, y) for x, y in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)) if 0 <= x < n and 0 <= y < m and bang[x][y] == '.']

tong = len(trong) * (len(trong) - 1)
thu = {}  # thứ tự được thăm của mỗi ô
thap = {}  # ô thăm sớm nhất mà nhánh dưới mỗi ô nối tới được
for goc in trong:
    if goc in thu:
        continue
    thu[goc] = thap[goc] = len(thu)
    cho = [goc]  # các ô chưa được xếp vào nhóm nào
    duong = [(goc, iter(ke(*goc)))]
    while duong:
        u, con = duong[-1]
        v = next(con, None)
        if v is None:
            duong.pop()
            if duong:
                cha = duong[-1][0]
                thap[cha] = min(thap[cha], thap[u])
                if thap[u] == thu[cha]:
                    # Nhóm gồm ô cha và các ô được thăm từ u trở đi, một bức tường không chia cắt được nhóm này
                    cho, nhom = cho[:cho.index(u)], len(cho) - cho.index(u) + 1
                    tong -= nhom * (nhom - 1)
        elif v in thu:
            thap[u] = min(thap[u], thu[v])
        else:
            thu[v] = thap[v] = len(thu)
            cho.append(v)
            duong.append((v, iter(ke(*v))))
print(tong)
''', '''
Đếm ngược lại: lấy tất cả các cách chọn trừ đi những cách không thể chia cắt. Hai người không thể bị chia cắt khi họ đi được tới nhau và không có ô nào mà mọi đường đi đều phải qua.
Coi mỗi ô trống là một đỉnh, hai ô chung cạnh thì nối với nhau. Các đỉnh được chia thành những nhóm gọi là thành phần song liên thông: trong một nhóm, bỏ đi một đỉnh bất kỳ thì các đỉnh còn lại vẫn đi được tới nhau.
Hai người không thể bị chia cắt đúng khi họ đứng trong cùng một nhóm. Hai nhóm khác nhau có chung nhiều nhất một đỉnh nên không bị đếm trùng.
Tìm các nhóm bằng một lần duyệt theo chiều sâu: khi nhánh dưới u không nối tới ô nào được thăm trước cha của u thì u cùng các ô chưa xếp nhóm phía sau nó và ô cha tạo thành một nhóm. Dùng ngăn xếp thay cho đệ quy vì đường đi có thể rất dài.
''', ['3 5\n..#..\n.....\n..#..', '2 4\n.#..\n#...'], lambda r: f"{(n := r.randint(1, 4))} {(m := r.randint(2, 5))}\n" + '\n'.join([*(''.join(r.choice(r.choice(['.#', '..#'])) for _ in range(m)) for _ in range(n - 1)), '..' + ''.join(r.choice('.#') for _ in range(m - 2))]), _ngan2,
    an=[('1 2\n..', 'Hai người phải đứng cạnh nhau.'), ('5 1\n.\n.\n.\n#\n.', 'Lâu đài chỉ có một cột.'), ('3 3\n...\n.#.\n...', 'Các ô trống tạo thành một vòng.'), ('3 3\n.#.\n###\n.#.', 'Không ô nào kề nhau.')],
    lon=[(['40 40\n', G(3, 40, 40, '...#')], 'N và M lớn nhất.'), (['40 40\n', X(40, '.' * 40, '\n')], 'Không có tường.'), (['40 40\n', '\n'.join('.' * 40 if i % 2 == 0 else '#' * 39 + '.' if i % 4 == 1 else '.' + '#' * 39 for i in range(40))], 'Đường đi ngoằn ngoèo rất dài.')])


def _to2(t):
    d = t.split('\n')
    n, m, diem = so(d[0])
    a, b = [0, *so(d[1])], [0, *so(d[2])]
    return max(diem * sum(s[i:i + m] == d[3] for i in range(n - m + 1)) - a[s.count('R')] - b[s.count('B')] for s in map(''.join, product('RB', repeat=n)))


def _to(r):
    n = r.randint(1, 8)
    m = r.randint(1, min(n, 4))
    hi = r.choice([9, 60])
    return '\n'.join([f'{n} {m} {r.randint(1, 20)}', *(' '.join(str(r.randint(1, hi)) for _ in range(n)) for _ in range(2)), ''.join(r.choice('RB') for _ in range(m))])


bai('icpc23mt-j', 5, 'Quy hoạch động, khớp xâu', '''
Trí phải tô một băng giấy gồm N ô, mỗi ô tô màu đỏ (R) hoặc xanh (B). Mỗi chiếc bút chỉ tô được một ô. Lúc đầu Trí có 0 điểm. Lấy i chiếc bút đỏ thì bị trừ A_i điểm, lấy j chiếc bút xanh thì bị trừ B_j điểm. Không lấy chiếc nào thì không bị trừ.
Có một băng mẫu gồm M ô đã tô sẵn. Với mỗi đoạn M ô liền nhau trên băng của Trí có màu giống hệt băng mẫu, Trí được cộng D điểm. Các đoạn này có thể chồng lên nhau.
Trí lấy vừa đủ số bút cần dùng. Hỏi Trí được nhiều nhất bao nhiêu điểm? Kết quả có thể âm. Đề gốc yêu cầu in thêm cách tô.
Vào: dòng đầu là N, M và D; dòng hai gồm N số A_1, ..., A_N; dòng ba gồm N số B_1, ..., B_N; dòng bốn là xâu gồm M ký tự R hoặc B, là màu của băng mẫu.
Ra: số điểm nhiều nhất.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ M ≤ 10, M ≤ N, 1 ≤ D ≤ 10^6, 1 ≤ A_i, B_i ≤ 10^9.
''', '''
n, m, d = map(int, input().split())
a = [0, *map(int, input().split())]
b = [0, *map(int, input().split())]
mau = input()

def khop(s):
    """Độ dài lớn nhất của đoạn cuối của s mà cũng là đoạn đầu của băng mẫu."""
    while not mau.startswith(s):
        s = s[1:]
    return len(s)

buoc = [[khop(mau[:k] + c) for c in 'RB'] for k in range(m + 1)]

AM = -10 ** 18
# tot[r][k]: số đoạn giống mẫu nhiều nhất khi đã tô r ô đỏ và đang khớp k ô đầu của mẫu
tot = [[0] + [AM] * m]
for i in range(n):
    moi = [[AM] * (m + 1) for _ in range(i + 2)]
    for r in range(i + 1):
        for k in range(m + 1):
            if tot[r][k] >= 0:
                for mau_to, them in ((0, 1), (1, 0)):
                    k2 = buoc[k][mau_to]
                    diem = tot[r][k] + (k2 == m)
                    moi[r + them][k2] = max(moi[r + them][k2], diem)
    tot = moi
print(max(max(tot[r]) * d - a[r] - b[n - r] for r in range(n + 1)))
''', '''
Số điểm bị trừ chỉ phụ thuộc vào số ô đỏ. Vậy với mỗi số ô đỏ, cần tìm cách tô có nhiều đoạn giống băng mẫu nhất.
Tô lần lượt từ trái sang phải. Để biết khi nào có thêm một đoạn giống mẫu, cần nhớ gì? Chỉ cần nhớ đoạn cuối vừa tô đang khớp bao nhiêu ô đầu của băng mẫu.
Gọi k là số ô đang khớp. Tô thêm một ô thì k chuyển sang giá trị mới, tính sẵn được cho mọi k và hai màu. Khi k bằng M thì được thêm một đoạn giống mẫu.
Vậy trạng thái gồm số ô đã tô, số ô đỏ và k. Có khoảng 100 x 100 x 11 trạng thái, mỗi trạng thái có hai cách tô tiếp.
''', ['5 2 7\n3 5 9 9 20\n1 2 4 8 16\nRB', '4 3 2\n9 9 9 9\n9 9 9 30\nBBB'], _to, _to2,
    an=[('1 1 1\n5\n3\nR', 'Chỉ có một ô.'), ('6 3 1000000\n1 1 1 1 1 1\n1 1 1 1 1 1\nRBR', 'Các đoạn giống mẫu chồng lên nhau.'), ('5 4 1\n9 9 9 9 9\n9 9 9 9 1\nRRRR', 'Không nên theo băng mẫu.')],
    lon=[(['100 10 1000000\n', R(3, 99, 1, 1000000000), ' 1000000000\n', R(4, 99, 1, 1000000000), ' 1000000000\nRBRRBRBRRB'], 'N, M và D lớn nhất.'), (['100 10 800000\n', ' '.join(str(i * i * 300 + 1) for i in range(1, 101)), '\n', ' '.join(str(i * 90000) for i in range(1, 101)), '\nRRBRRBRRBR'], 'Càng nhiều bút càng bị trừ nhiều.')],
    ten={'A': 'dong[1]', 'B': 'dong[2]'})


def _bida2(t, chat=False):
    d = dong(t)
    dinh = list(zip(d[0][::2], d[0][1::2]))
    xr, yr, xw, yw, r = d[1]
    a, v = d[2]
    if hypot(xr - xw, yr - yw) <= 2 * r:
        raise ValueError('hai bóng chạm nhau')
    canh = []
    for (x1, y1), (x2, y2) in zip(dinh, dinh[1:] + dinh[:1]):
        dai = hypot(x2 - x1, y2 - y1)
        p, q = (y1 - y2) / dai, (x2 - x1) / dai
        e = p * x1 + q * y1
        if p * xr + q * yr < e:
            p, q, e = -p, -q, -e
        canh.append((p, q, e + r))
    if min(p * x + q * y - e for p, q, e in canh for x, y in ((xr, yr), (xw, yw))) < 0.5:
        raise ValueError('bóng quá sát cạnh')
    kq = 0

    def hon(x, y):
        """So sánh x > y, quá gần nhau thì dữ liệu không dùng được."""
        if abs(x - y) < 1e-6 * max(1, abs(y)):
            if chat:
                raise ValueError('trường hợp quá sát')
            return False
        return x > y

    def di(day, ban, dich, cac_dich):
        nonlocal kq
        k = len(day)
        # Trải phẳng: đường đi thành đoạn thẳng từ bóng đỏ tới ảnh của đích
        if k:
            dx, dy = dich[0] - xr, dich[1] - yr
            dai = hypot(dx, dy)
            moc, ok = [0.0], True
            for j, (p, q, e) in enumerate(cac_dich['canh']):
                doc = p * dx + q * dy
                if abs(doc) < 1e-9 * dai or not ok:
                    ok = False
                    break
                s = (e - p * xr - q * yr) / doc
                if not (hon(s, moc[-1]) and hon(1, s)) or doc > 0:
                    ok = False
                    break
                x, y = xr + s * dx, yr + s * dy
                if not all(hon(p2 * x + q2 * y, e2) for i, (p2, q2, e2) in enumerate(cac_dich['ban'][j]) if i != day[j]):
                    ok = False
                    break
                wx, wy = cac_dich['w'][j]
                g = max(moc[-1], min(s, ((wx - xr) * dx + (wy - yr) * dy) / dai ** 2))
                if not hon(hypot(xr + g * dx - wx, yr + g * dy - wy), 2 * r):
                    ok = False
                    break
                moc.append(s)
            if ok:
                moc.append(1.0)
                if not hon(2 * a * sum(4 ** i * (moc[i + 1] - moc[i]) for i in range(k + 1)) * dai, v * v):
                    kq = max(kq, k)
        if 4 ** (k + 1) * 4 * r * a <= v * v:
            for c in range(4):
                if not day or c != day[-1]:
                    p, q, e = ban[c]
                    moi = []
                    for p2, q2, e2 in ban:
                        h = 2 * (p * p2 + q * q2)
                        moi.append((p2 - h * p, q2 - h * q, e2 - h * e))
                    h = 2 * (p * dich[0] + q * dich[1] - e)
                    w = (dich[0] - h * p, dich[1] - h * q)
                    di([*day, c], moi, w, {'canh': [*cac_dich['canh'], ban[c]], 'ban': [*cac_dich['ban'], ban], 'w': [*cac_dich['w'], dich]})
    di([], canh, (xw, yw), {'canh': [], 'ban': [], 'w': []})
    return kq


def _bida(r):
    while True:
        x, y = r.randint(12, 24), r.randint(12, 24)
        dinh = [(r.randint(1, 5), r.randint(1, 5)), (r.randint(1, 5), y - r.randint(0, 4)), (x - r.randint(0, 4), y - r.randint(0, 4)), (x - r.randint(0, 4), r.randint(1, 5))]
        t = '\n'.join([' '.join(f'{a} {b}' for a, b in dinh), f'{r.randint(6, x - 6)} {r.randint(6, y - 6)} {r.randint(6, x - 6)} {r.randint(6, y - 6)} {r.randint(1, 2)}', f'{r.randint(1, 5)} {r.choice([r.randint(3, 20), r.randint(10, 60), 70])}'])
        try:
            _bida2(t, True)
            return t
        except (ValueError, ZeroDivisionError):
            pass


bai('icpc23mt-k', 5, 'Hình học phản xạ, thử mọi thứ tự chạm', '''
Trí tự làm một bàn bida hình tứ giác lồi. Trên bàn có một quả bóng đỏ và một dấu tròn trắng, cả hai đều có bán kính R cm. Trí muốn đánh sao cho quả bóng dừng lại đúng trên dấu trắng (hai tâm trùng nhau).
Khi lăn, bóng đi thẳng và chậm dần đều: mỗi giây vận tốc giảm A cm/s. Bóng chạm cạnh bàn khi tâm bóng cách cạnh đúng R cm, lúc đó nó bật ra như ánh sáng gặp gương, và vận tốc ngay sau khi bật chỉ còn một nửa. Trí được chọn hướng đánh và vận tốc ban đầu, nhưng vận tốc ban đầu không vượt quá V cm/s.
Trí muốn bóng chạm cạnh bàn càng nhiều lần càng tốt trước khi tới dấu trắng. Trước lần chạm cạnh cuối cùng, và cả lúc đó, bóng không được chạm vào dấu trắng, tức là khoảng cách hai tâm phải lớn hơn 2 x R.
Hỏi bóng chạm cạnh bàn được nhiều nhất bao nhiêu lần? Đề gốc yêu cầu in thêm các điểm chạm.
Vào: dòng đầu gồm tám số là tọa độ x, y của bốn đỉnh bàn theo thứ tự đi quanh bàn; dòng hai gồm năm số: tọa độ tâm bóng đỏ, tọa độ tâm dấu trắng và bán kính R; dòng ba gồm hai số A và V.
Ra: số lần chạm cạnh bàn nhiều nhất, là 0 nếu không có cách đánh nào chạm cạnh rồi tới được dấu trắng.
Giới hạn: các tọa độ là số nguyên từ 1 đến 1000, 1 ≤ R ≤ 3, 1 ≤ A ≤ 1000, 1 ≤ V ≤ 500. Lúc đầu bóng không chạm vào dấu trắng, bóng và dấu trắng cách mọi cạnh bàn ít nhất 0.5 cm. Đường đi tốt nhất không phụ thuộc vào sai số dưới 10^-6.
''', '''
from itertools import product
from math import hypot

so = list(map(int, input().split()))
dinh = list(zip(so[::2], so[1::2]))
xd, yd, xt, yt, r = map(int, input().split())
a, v = map(int, input().split())

# Tâm bóng nằm trong bàn thu nhỏ: p * x + q * y >= e với mỗi cạnh
canh = []
for i in range(4):
    x1, y1 = dinh[i - 1]
    x2, y2 = dinh[i]
    dai = hypot(x2 - x1, y2 - y1)
    p, q = (y1 - y2) / dai, (x2 - x1) / dai
    e = p * x1 + q * y1
    if p * xd + q * yd < e:
        p, q, e = -p, -q, -e
    canh.append((p, q, e + r))

def guong(x, y, c):
    """Ảnh của điểm (x, y) qua cạnh c."""
    p, q, e = canh[c]
    k = 2 * (p * x + q * y - e)
    return x - k * p, y - k * q

def xa_dich(x, y, u, w):
    """Khoảng cách từ dấu trắng tới đoạn thẳng nối (x, y) với (u, w)."""
    dx, dy = u - x, w - y
    t = ((xt - x) * dx + (yt - y) * dy) / (dx * dx + dy * dy)
    t = max(0, min(1, t))
    return hypot(x + t * dx - xt, y + t * dy - yt)

def danh_duoc(day):
    """Có đánh được để bóng chạm lần lượt các cạnh trong day rồi tới dấu trắng không?"""
    gx, gy = xt, yt
    for c in reversed(day):
        gx, gy = guong(gx, gy, c)
    x, y = xd, yd
    tong = 0
    he_so = 1
    for c in day:
        # Đi thẳng tới (gx, gy), cạnh nào gặp đầu tiên?
        gan, cham = 1, -1
        for i, (p, q, e) in enumerate(canh):
            truoc, sau = p * x + q * y - e, p * gx + q * gy - e
            if sau < 0 and truoc / (truoc - sau) < gan:
                gan, cham = truoc / (truoc - sau), i
        if cham != c or gan < 1e-9:
            return False  # gan gần bằng 0 khi bóng vừa đi đúng vào góc bàn
        x2, y2 = x + (gx - x) * gan, y + (gy - y) * gan
        if xa_dich(x, y, x2, y2) <= 2 * r:
            return False
        tong += he_so * hypot(x2 - x, y2 - y)
        he_so *= 4
        x, y = x2, y2
        gx, gy = guong(gx, gy, c)
    tong += he_so * hypot(gx - x, gy - y)
    return 2 * a * tong <= v * v

nhieu = 0
k = 1
while 4 ** k * 4 * a * r <= v * v:
    for day in product(range(4), repeat=k):
        if all(c != d for c, d in zip(day, day[1:])) and danh_duoc(day):
            nhieu = k
            break
    k += 1
print(nhieu)
''', '''
Tâm bóng luôn cách mỗi cạnh ít nhất R, nên thu nhỏ bàn vào R rồi coi quả bóng là một điểm. Điểm này bật lại như ánh sáng gặp gương.
Muốn đi từ một điểm, bật vào cạnh c rồi tới đích thì ngắm thẳng vào ảnh của đích qua cạnh c. Bật nhiều lần thì lấy ảnh nhiều lần, bắt đầu từ cạnh cuối cùng.
Tính ngược để biết vận tốc: bóng đi quãng d thì bình phương vận tốc giảm 2 x A x d. Mỗi lần bật, vận tốc giảm một nửa nên bình phương giảm bốn lần. Vậy bình phương vận tốc ban đầu bằng 2 x A x (d0 + 4 x d1 + 16 x d2 + ...).
Quãng cuối dài hơn 2 x R nên khi bật k lần, bình phương vận tốc ban đầu lớn hơn 4 mũ k x 4 x A x R. Do đó k không quá 7, thử hết mọi thứ tự các cạnh được.
''', ['2 1 1 15 16 18 20 3\n8 6 12 11 1\n3 40', '1 1 1 21 30 21 30 1\n7 9 21 12 2\n5 14'], _bida, _bida2,
    an=[('1 1 3 14 16 15 14 2\n7 7 11 10 1\n1000 1', 'Vận tốc quá nhỏ.'), ('1 5 7 30 41 26 33 2\n12 14 28 17 3\n1 60', 'Bán kính lớn nhất.'), ('18 3 16 20 1 15 1 1\n11 12 6 8 1\n3 40', 'Các đỉnh được liệt kê ngược chiều kim đồng hồ.'), ('2 2 2 16 16 16 16 2\n9 5 9 13 1\n1 450', 'Bàn hình vuông, bóng có thể đi đúng vào góc bàn.')],
    lon=[('1 1 7 1000 1000 990 950 13\n300 410 720 505 3\n1 500', 'Bàn lớn nhất.'), ('2 1 1 17 22 19 19 3\n6 7 15 11 1\n1 500', 'Vận tốc rất lớn trên bàn nhỏ.')],
    ten={'R': 'dong[1][4]', 'A': 'dong[2][0]', 'V': 'dong[2][1]'})

_CAU = 'Welcome Hue University of Sciences'.split()


def _chu2(t):
    d, i, kq = t.split('\n'), 1, []
    while i < len(d):
        n = int(d[i])
        tu = ' '.join(d[i + 1:i + 1 + n]).split()
        i += n + 1
        cach = [1, 0, 0, 0, 0, 0]
        for x in tu:
            for k in range(5, 0, -1):
                if x == _CAU[k - 1]:
                    cach[k] += cach[k - 1]
        kq.append('Yes' if cach[5] else 'No')
    return kq


def _chu(r):
    ra = [str(t := r.randint(1, 3))]
    for _ in range(t):
        tu = [w for w in _CAU for _ in range(r.choice([1, 1, 1, 1, 1, 0, 2]))]
        for _ in range(r.randint(0, 5)):
            tu.insert(r.randint(0, len(tu)), r.choice([*_CAU, 'hue', 'city', 'WELCOME', 'OF', 'Science', 'Huế']))
        if r.random() < 0.3:
            r.shuffle(tu)
        tu = tu or ['x']
        dg = []
        while tu:
            k = r.randint(1, 4)
            dg.append(' '.join(tu[:k]))
            tu = tu[k:]
        ra += [str(len(dg)), *dg]
    return '\n'.join(ra)


bai('icpc23mt-l', 4, 'Tìm dãy con trong văn bản', '''
Bảng điện tử của trường cần hiện dòng chữ: Welcome Hue University of Sciences
Bi không gõ dòng chữ này mà chép một đoạn văn bản có sẵn rồi xóa bớt các từ thừa. Các từ còn lại giữ nguyên thứ tự, đọc từ trên xuống dưới, từ trái sang phải. Chữ hoa và chữ thường được xem là khác nhau.
Với mỗi đoạn văn bản, hỏi Bi có tạo được dòng chữ trên không?
Vào: dòng đầu là số văn bản T. Mỗi văn bản có dòng đầu là số dòng N, sau đó là N dòng, mỗi dòng gồm một hay nhiều từ cách nhau một dấu cách.
Ra: với mỗi văn bản, in Yes nếu tạo được, No nếu không.
Giới hạn: 1 ≤ T ≤ 20, 1 ≤ N ≤ 100, mỗi dòng có nhiều nhất 100 ký tự.
''', '''
CAU = 'Welcome Hue University of Sciences'.split()
t = int(input())
for _ in range(t):
    n = int(input())
    da_co = 0  # đã tìm được bao nhiêu từ đầu của dòng chữ
    for _ in range(n):
        for tu in input().split():
            if da_co < len(CAU) and tu == CAU[da_co]:
                da_co += 1
    print('Yes' if da_co == len(CAU) else 'No')
''', '''
Tách văn bản thành từng từ, đọc theo thứ tự từ trên xuống dưới. Phải tìm lần lượt năm từ của dòng chữ.
Từ đầu tiên cần tìm là Welcome. Gặp Welcome lần đầu thì lấy ngay, vì lấy càng sớm thì phần văn bản còn lại càng dài.
Sau đó tìm Hue ở phần sau, rồi tới các từ tiếp theo. Chỉ cần một biến nhớ đã tìm được bao nhiêu từ.
So sánh hai xâu trong Python đã phân biệt chữ hoa và chữ thường nên không cần xử lý thêm.
''', ['2\n3\nWelcome to Hue\nUniversity\nof Education and Sciences\n2\nWelcome Hue University\nSciences of life', '1\n1\nwelcome hue university of sciences'], _chu, _chu2,
    an=[('1\n1\nWelcome Hue University of Sciences', 'Văn bản đúng bằng dòng chữ.'), ('2\n5\nSciences\nof\nUniversity\nHue\nWelcome\n5\nWelcome\nHue\nUniversity\nof\nSciences', 'Các từ có đủ nhưng sai thứ tự.')],
    lon=[(['20\n', X(9, '2\nWelcome Hue University\nof Science\n1\nHue Welcome Hue University of of Sciences', '\n'), '\n100\n', X(99, 'Hue University of Welcome Sciences', '\n'), '\nthe end\n100\n', X(100, 'Sciences of University Hue', '\n')], 'T và N lớn nhất.'), (['1\n100\n', X(20, 'Welcome\nHue\nof\nUniversity\nhue', '\n')], 'Mỗi dòng một từ.')],
    ten={'T': 'int(dong[0][0])', 'N': '[int(x[0]) for x in dong[1:] if len(x) == 1 and str(x[0]).isdigit()]'})


def _tg2(t):
    kq = []
    w = exp(1j * pi / 3)
    for xa, ya, xb, yb, xc, yc in dong(t)[1:]:
        dinh = [complex(xa, ya), complex(xb, yb), complex(xc, yc)]

        def dat(goc):
            """Tam giác đều cạnh 1 quay một góc, vẽ tam giác đồng dạng với ABC đi qua ba đỉnh của nó."""
            q = [0, exp(1j * goc), exp(1j * goc) * w]
            d = [dinh[1] - dinh[0], dinh[2] - dinh[1], dinh[0] - dinh[2]]
            dau = []
            for i in range(3):
                # Giao của đường qua q[i - 1] theo hướng d[i - 1] với đường qua q[i] theo hướng d[i]
                a, u, b, v = q[i - 1], d[i - 1], q[i], d[i]
                s = ((b - a).conjugate() * v).imag / (u.conjugate() * v).imag
                dau.append(a + s * u)
            k = ((dau[1] - dau[0]) / d[0]).real
            if k <= 0:
                return -1, 0
            # q[i] phải nằm trên cạnh thứ i
            return min(min(((q[i] - dau[i]) / d[i]).real / k, 1 - ((q[i] - dau[i]) / d[i]).real / k) for i in range(3)), 1 / k
        buoc = 1440
        trong = [i for i in range(buoc) if dat(2 * pi * i / buoc)[0] >= 0]
        if not trong:
            raise ValueError('khoảng góc quá hẹp')
        dau = next(i for i in trong if (i - 1) % buoc not in trong)
        cuoi = next(i for i in trong if (i + 1) % buoc not in trong)
        cuoi += buoc * (cuoi < dau)

        def bien(tr, ng):
            for _ in range(60):
                g = (tr + ng) / 2
                tr, ng = (g, ng) if dat(g)[0] >= 0 else (tr, g)
            return tr
        lo, hi = bien(2 * pi * dau / buoc, 2 * pi * (dau - 1) / buoc), bien(2 * pi * cuoi / buoc, 2 * pi * (cuoi + 1) / buoc)
        lon = max(dat(lo)[1], dat(hi)[1])
        for _ in range(100):
            m1, m2 = lo + (hi - lo) / 3, hi - (hi - lo) / 3
            lo, hi = (lo, m2) if dat(m1)[1] < dat(m2)[1] else (m1, hi)
        nho = dat(lo)[1]
        if any(abs(x * 10 ** 3 % 1 - 0.5) < 0.01 for x in (lon, nho)):
            raise ValueError('khó làm tròn')
        kq.append(f'{lon:.3f} {nho:.3f}')
    return kq


def _tg(r):
    while True:
        ra = []
        while len(ra) < 2:
            p = [r.randint(-9, 9) for _ in range(6)]
            if (p[2] - p[0]) * (p[5] - p[1]) - (p[3] - p[1]) * (p[4] - p[0]) > 0:
                ra.append(' '.join(map(str, p)))
        t = '\n'.join([str(k := r.randint(1, 2)), *ra[:k]])
        try:
            _tg2(t)
            return t
        except (ValueError, StopIteration, ZeroDivisionError):
            pass


bai('icpc23mt-m', 5, 'Hình học, hệ phương trình tuyến tính', '''
Trên mặt phẳng cho tam giác ABC. Xét các tam giác đều PQR có đỉnh P nằm trên cạnh AB, đỉnh Q nằm trên cạnh BC và đỉnh R nằm trên cạnh CA (được phép trùng với đỉnh của tam giác ABC).
Hãy tính độ dài cạnh của tam giác đều lớn nhất và của tam giác đều nhỏ nhất như vậy.
Vào: dòng đầu là số tam giác T; T dòng tiếp theo, mỗi dòng gồm sáu số nguyên là tọa độ x, y của A, của B và của C, liệt kê ngược chiều kim đồng hồ.
Ra: với mỗi tam giác, in độ dài cạnh lớn nhất rồi tới độ dài cạnh nhỏ nhất trên một dòng, viết với đúng 3 chữ số sau dấu chấm.
Giới hạn: 1 ≤ T ≤ 100, các tọa độ từ -1000 đến 1000, ba đỉnh không thẳng hàng.
''', '''
W = complex(0.5, 0.75 ** 0.5)  # nhân với W là quay 60 độ ngược chiều kim đồng hồ

def tich(u, v):
    return u.real * v.imag - u.imag * v.real

t = int(input())
for _ in range(t):
    so = list(map(int, input().split()))
    a, b, c = (complex(*so[i:i + 2]) for i in (0, 2, 4))
    # P = a + p * (b - a), Q = b + q * (c - b), R = c + r * (a - c)
    # Điều kiện R - P = W * (Q - P) viết thành: p * he[0] + q * he[1] + r * he[2] = phai
    he = [(b - a) * (W - 1), W * (b - c), a - c]
    phai = a - c + W * (b - a)

    # Hai phương trình, ba ẩn: các nghiệm là goc + s * huong
    huong = [tich(he[1], he[2]), tich(he[2], he[0]), tich(he[0], he[1])]
    i = max(range(3), key=lambda k: abs(huong[k]))
    j, k = (i + 1) % 3, (i + 2) % 3
    goc = [0] * 3
    goc[j] = tich(phai, he[k]) / huong[i]
    goc[k] = tich(he[j], phai) / huong[i]

    # p, q, r đều phải nằm trong đoạn từ 0 đến 1
    thap, cao = -1e18, 1e18
    for x, d in zip(goc, huong):
        s1, s2 = sorted((-x / d, (1 - x) / d))
        thap = max(thap, s1)
        cao = min(cao, s2)

    # Q - P = u + s * v
    u = b + goc[1] * (c - b) - a - goc[0] * (b - a)
    v = huong[1] * (c - b) - huong[0] * (b - a)
    gan = -(u.real * v.real + u.imag * v.imag) / abs(v) ** 2
    gan = max(thap, min(cao, gan))
    lon = max(abs(u + thap * v), abs(u + cao * v))
    print(f'{lon:.3f} {abs(u + gan * v):.3f}')
''', '''
Viết P = A + p x (B - A), Q = B + q x (C - B), R = C + r x (A - C), với p, q, r từ 0 đến 1. Mỗi bộ ba số p, q, r cho một tam giác PQR.
Tam giác PQR đều khi quay vectơ PQ một góc 60 độ thì được vectơ PR. Dùng số phức: quay 60 độ là nhân với một số phức cố định.
Điều kiện này gồm hai phương trình bậc nhất với ba ẩn p, q, r. Vậy các nghiệm nằm trên một đường thẳng trong không gian ba chiều, viết được dạng gốc + s x hướng.
Ba điều kiện từ 0 đến 1 cho một khoảng giá trị của s. Bình phương độ dài PQ là hàm bậc hai của s: lớn nhất ở một trong hai đầu khoảng, nhỏ nhất ở đáy của hàm bậc hai hoặc ở đầu khoảng gần đáy nhất.
''', ['2\n0 0 5 0 1 4\n-3 2 0 -4 6 1', '1\n0 0 7 0 0 9'], _tg, _tg2,
    an=[('1\n0 0 10 0 5 1', 'Tam giác rất dẹt.'), ('1\n-1000 -1000 1000 -1000 -1000 1000', 'Tam giác vuông lớn nhất.')],
    lon=[(['100\n', '\n'.join(f'{-1000 + i * 4} {-900 + i * 9} {900 - i * 5} {-1000 + i * 11} {i * 13 - 700} {1000 - i * 2}' for i in range(100))], 'T lớn nhất.')],
    ngoai=('A', 'B', 'C', 'P', 'Q', 'R', 'ABC', 'PQR', 'AB', 'BC', 'CA'))
