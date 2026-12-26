"""ICPC miền Trung 2024. PyHero viết lại đề, lời giải và test.

Bài đổi câu hỏi để vừa sức hơn hoặc rõ nghĩa hơn:
d: đề gốc đổi các số sang hệ cơ số khác trước khi tính, bản này tính luôn với số đã cho.
m: đề gốc có nhiều bộ dữ liệu, bản này một bộ.
Các bài còn lại giữ nguyên yêu cầu, chỉ giảm kích thước.
"""
import random
from collections import deque
from functools import cache, cmp_to_key
from itertools import combinations, product
from math import lcm

from kit import R, X, bai, dong, so


def _trom2(t):
    (n, s, h), *do = dong(t)
    kq = 0
    for chon in product((0, 1), repeat=n):
        trong = [x for x, c in zip(do, chon) if c]
        ngoai = [x for x, c in zip(do, chon) if not c]
        if sum(k for k, _ in trong) <= s:
            kq = max(kq, sum(g for _, g in trong) + max([g for k, g in ngoai if k <= h], default=0))
    return kq


bai('icpc24mt-a', 5, 'Quy hoạch động, bài toán cái túi', '''
Một tên trộm lẻn vào căn nhà có N món đồ, món thứ i nặng K_i và có giá trị G_i.
Hắn mang theo một cái túi chỉ chịu được tổng khối lượng S. Một tay xách túi, tay còn lại hắn có thể cầm thêm nhiều nhất một món đồ nữa, miễn là món đó nặng không quá H.
Hãy tính tổng giá trị lớn nhất mà hắn mang đi được.
Vào: dòng đầu là N, S và H; N dòng tiếp theo, mỗi dòng gồm K_i và G_i.
Ra: tổng giá trị lớn nhất.
Giới hạn: 1 ≤ N ≤ 40, 1 ≤ S, H ≤ 10^9, 1 ≤ K_i ≤ 10^9, 1 ≤ G_i ≤ 50.
''', '''
VO_CUC = 10 ** 18
n, s, h = map(int, input().split())
do = [tuple(map(int, input().split())) for _ in range(n)]
tong = sum(g for k, g in do)

# tui[x]: khối lượng nhỏ nhất trong túi khi tổng giá trị là x, tay kia chưa cầm gì
# tay[x]: như trên, nhưng tay kia đã cầm thêm một món
tui = [0] + [VO_CUC] * tong
tay = [VO_CUC] * (tong + 1)
for k, g in do:
    for x in range(tong, g - 1, -1):
        tay[x] = min(tay[x], tay[x - g] + k)
        if k <= h:
            tay[x] = min(tay[x], tui[x - g])
        tui[x] = min(tui[x], tui[x - g] + k)
print(max(x for x in range(tong + 1) if min(tui[x], tay[x]) <= s))
''', '''
Khối lượng rất lớn nên không thể lập bảng theo khối lượng. Nhưng tổng giá trị nhỏ (không quá 40 x 50), nên lập bảng theo giá trị: với mỗi tổng giá trị x, tìm khối lượng nhỏ nhất phải để trong túi.
Tay còn lại chỉ có hai trạng thái: chưa cầm gì, hoặc đã cầm một món. Vì vậy dùng hai bảng.
Với mỗi món đồ có ba cách: bỏ qua, cho vào túi (khối lượng trong túi tăng thêm K), hoặc cầm trên tay (chỉ khi tay đang rảnh và món đồ nặng không quá H).
Duyệt x từ lớn xuống nhỏ để mỗi món chỉ được dùng một lần. Đáp số là x lớn nhất có khối lượng trong túi không quá S.
''', ['4 10 5\n6 7\n5 8\n4 3\n9 9', '2 3 1\n4 9\n2 5'],
    lambda r: '\n'.join([f'{(n := r.randint(1, 7))} {r.randint(1, 20)} {r.randint(1, 12)}', *(f'{r.randint(1, 12)} {r.randint(1, r.choice([5, 50]))}' for _ in range(n))]), _trom2,
    an=[('1 1 1\n1 1', 'Các số nhỏ nhất.'), ('1 5 5\n6 3', 'Không mang được món nào.'), ('2 4 9\n4 6\n9 8', 'Mỗi tay một món, vừa đúng sức chịu.'), ('3 1 100\n50 10\n60 20\n70 30', 'Túi không đựng được gì, chỉ cầm một món trên tay.')],
    lon=[(['40 1000000000 1000000000\n1000000000 50\n', X(13, '87654321 50\n93456789 49\n51234567 17', '\n')], 'Các số lớn nhất.')],
    ten={'K': '[x[0] for x in dong[1:]]', 'G': '[x[1] for x in dong[1:]]'})


def _bon2(t):
    (n, k), a = dong(t)
    ds = [x for x in product(range(n), repeat=4) if a[x[0]] & a[x[1]] & a[x[2]] & a[x[3]] == 0]
    return ' '.join(str(i + 1) for i in ds[k - 1]) if k <= len(ds) else -1


bai('icpc24mt-b', 5, 'Tìm phần tử thứ K, phép toán trên bit', '''
Cho dãy gồm N số A_1, A_2, ..., A_N. Một bộ bốn vị trí (i, j, p, q) được gọi là bộ đẹp nếu A_i AND A_j AND A_p AND A_q = 0. Các vị trí trong một bộ được phép trùng nhau. AND là phép toán trên từng bit, trong Python viết là &.
Xếp tất cả bộ đẹp theo thứ tự từ điển: so sánh i trước, nếu bằng nhau thì so sánh j, rồi tới p, rồi tới q.
Hãy tìm bộ đẹp thứ K.
Vào: dòng đầu là N và K; dòng thứ hai gồm N số A_i.
Ra: bốn số i, j, p, q của bộ đẹp thứ K. Nếu có ít hơn K bộ đẹp thì in -1.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ K ≤ 1600000000, 0 ≤ A_i ≤ 255.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))

# cach[t][x]: số cách chọn thêm t vị trí để kết quả AND với x bằng 0
cach = [[int(x == 0) for x in range(256)]]
for t in range(4):
    cach.append([sum(cach[t][x & y] for y in a) for x in range(256)])

if k > cach[4][255]:
    print(-1)
else:
    x = 255
    bo = []
    for t in range(3, -1, -1):
        i = 0
        while k > cach[t][x & a[i]]:
            k -= cach[t][x & a[i]]
            i += 1
        x &= a[i]
        bo.append(i + 1)
    print(*bo)
''', '''
Có tới N mũ 4 bộ nên không thể liệt kê. Cách làm quen thuộc khi tìm bộ thứ K là chọn từng vị trí một, mỗi lần chỉ cần biết có bao nhiêu bộ bắt đầu bằng những vị trí đã chọn.
Sau khi chọn vài vị trí, chỉ cần nhớ kết quả AND của chúng, gọi là x. Số này chỉ có 256 giá trị.
Gọi cach[t][x] là số cách chọn thêm t vị trí để kết quả cuối cùng bằng 0. Thử mọi số y cho vị trí tiếp theo: cach[t + 1][x] là tổng của cach[t][x AND y].
Khi chọn vị trí thứ nhất, thử i = 1, 2, 3, ...: nếu số bộ bắt đầu bằng i ít hơn K thì trừ đi rồi thử tiếp, nếu không thì chọn i. Làm tương tự cho ba vị trí sau.
''', ['4 7\n6 1 5 8', '3 1\n3 7 9'], lambda r: f"{(n := r.randint(1, 5))} {r.randint(1, r.choice([5, n ** 4, n ** 4 + 5]))}\n{' '.join(str(r.randint(0, r.choice([3, 15, 255]))) for _ in range(n))}", _bon2,
    an=[('1 1\n0', 'Chỉ có một số và số đó bằng 0.'), ('1 1\n5', 'Không có bộ đẹp nào.'), ('3 81\n0 0 0', 'Bộ cuối cùng.'), ('3 82\n0 0 0', 'Hỏi quá số bộ đẹp đúng một đơn vị.')],
    lon=[(['200 1600000000\n', X(200, '0', ' ')], 'N và K lớn nhất.'), (['200 1234567890\n', R(5, 199, 0, 255), ' 255'], 'Các số ngẫu nhiên.'), (['200 600000000\n', X(100, '239 254', ' ')], 'Không đủ K bộ.')], ngoai=('i', 'j', 'p', 'q', 'x'))


def _bcnn2(t):
    kq = []
    for a in dong(t)[2::2]:
        kq.append(sum(lcm(*c) for k in range(1, len(a) + 1) for c in combinations(a, k)) % 1000000007)
    return kq


bai('icpc24mt-c', 5, 'Quy hoạch động, bội chung nhỏ nhất', '''
Cho dãy gồm N số nguyên dương. Với mỗi cách chọn ra một số phần tử của dãy (ít nhất một phần tử), ta tính bội chung nhỏ nhất của các phần tử được chọn. Hai cách chọn khác nhau nếu có vị trí được chọn trong cách này mà không được chọn trong cách kia.
Hãy tính tổng của tất cả các bội chung nhỏ nhất đó.
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm hai dòng: dòng đầu là số N, dòng sau gồm N số A_i.
Ra: với mỗi bộ dữ liệu, in số dư khi chia tổng cho 1000000007.
Giới hạn: 1 ≤ T ≤ 10, 1 ≤ N ≤ 100, 1 ≤ A_i ≤ 20.
''', '''
from collections import Counter
from math import lcm

MOD = 10 ** 9 + 7
t = int(input())
for _ in range(t):
    n = int(input())
    dem = Counter(map(int, input().split()))
    # cach[b]: số cách chọn có bội chung nhỏ nhất là b, tính cả cách không chọn gì với b = 1
    cach = {1: 1}
    for x, so_lan in dem.items():
        moi = cach.copy()
        for b, c in cach.items():
            b = lcm(b, x)
            moi[b] = (moi.get(b, 0) + c * (2 ** so_lan - 1)) % MOD
        cach = moi
    print((sum(b * c for b, c in cach.items()) - 1) % MOD)
''', '''
Có 2 mũ N cách chọn nên không thể liệt kê. Nhưng các số không quá 20, nên bội chung nhỏ nhất chỉ nhận ít giá trị khác nhau: chưa tới 1000 giá trị.
Dùng từ điển cach, trong đó cach[b] là số cách chọn có bội chung nhỏ nhất bằng b. Thêm một số x: cách chọn cũ có bội chung b sẽ thành lcm(b, x).
Các số bằng nhau có tác dụng giống nhau, nên gộp lại: nếu x xuất hiện c lần thì có 2 mũ c - 1 cách chọn ít nhất một số trong đó.
Ban đầu coi như chưa chọn gì với bội chung bằng 1, nên cuối cùng phải trừ đi 1.
''', ['3\n2\n4 6\n3\n2 3 2\n1\n20', '1\n4\n10 15 6 1'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(1, 7))}\n{' '.join(str(r.randint(1, r.choice([4, 20]))) for _ in range(n))}" for _ in range(t))]), _bcnn2,
    an=[('2\n1\n1\n5\n1 1 1 1 1', 'Chỉ có số 1.'), ('1\n6\n12 12 12 12 12 12', 'Các số bằng nhau.')],
    lon=[(['10\n', X(5, '100\n' + ' '.join(str(i * 7 % 20 + 1) for i in range(100)) + '\n60\n' + ' '.join(str(20 - i % 20) for i in range(60)), '\n')], 'T, N và A_i lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})


def _keo2(t):
    a = tuple(dong(t)[1])

    def dem(x, y):
        # Chia từng chữ số, đếm số dư khác nhau trước khi lặp lại
        du, gap = (x * x + y * y) % (x * y), set()
        while du and du not in gap:
            gap.add(du)
            du = du * 10 % (x * y)
        return len(gap)

    @cache
    def an(v):
        if len(v) == 2:
            return dem(*v)
        return min(dem(v[i - 1], v[(i + 1) % len(v)]) + an(v[:i] + v[i + 1:]) for i in range(len(v)))
    return an(a)


bai('icpc24mt-d', 5, 'Quy hoạch động trên đoạn, số thập phân tuần hoàn', '''
An có N viên kẹo xếp thành vòng tròn, viên thứ i ghi số A_i. An ăn hết kẹo theo cách sau.
Mỗi lượt, An chọn một viên để ăn. Hai viên nằm hai bên viên đó, giả sử ghi số x và y, từ nay nằm cạnh nhau. An tính x/y + y/x, viết kết quả dưới dạng số thập phân rồi đếm số chữ số sau dấu phẩy: phần không lặp lại, cộng với phần lặp lại chỉ tính một lần.
Ví dụ 3/4 + 4/3 = 2,08(3) có 3 chữ số, 1/2 + 2/1 = 2,5 có 1 chữ số, 7/7 + 7/7 = 2 có 0 chữ số.
Khi chỉ còn hai viên, An làm phép tính trên với hai viên đó thêm một lần rồi ăn cả hai.
Hãy tìm thứ tự ăn để tổng số chữ số ít nhất, và in tổng đó. Trong đề gốc, các số còn được đổi sang hệ cơ số khác trước khi tính.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i theo thứ tự đi quanh vòng tròn.
Ra: tổng số chữ số ít nhất.
Giới hạn: 2 ≤ N ≤ 50, 1 ≤ A_i ≤ 40.
''', '''
from functools import cache
from math import gcd

n = int(input())
a = list(map(int, input().split()))

@cache
def dem(x, y):
    """Số chữ số sau dấu phẩy của x / y + y / x."""
    mau = x * y // gcd(x, y) ** 2  # mẫu số sau khi rút gọn
    chu_so = 0
    # Các thừa số 2 và 5 tạo ra phần không lặp lại
    while gcd(mau, 10) > 1:
        mau //= gcd(mau, 10)
        chu_so += 1
    if mau > 1:
        # Độ dài phần lặp lại: số lần nhân 10 để số dư trở về 1
        du = 10 % mau
        chu_so += 1
        while du != 1:
            du = du * 10 % mau
            chu_so += 1
    return chu_so

# tot[i][j]: tổng ít nhất để ăn hết các viên nằm giữa i và j, vòng tròn được viết hai lần
a += a
tot = [[0] * (2 * n) for _ in range(2 * n)]
for dai in range(2, n):
    for i in range(2 * n - dai):
        j = i + dai
        tot[i][j] = min(tot[i][k] + tot[k][j] for k in range(i + 1, j)) + dem(a[i], a[j])
print(min(tot[i][j] + tot[j][i + n] + dem(a[i], a[j]) for j in range(n) for i in range(j)))
''', '''
Trước hết cần đếm chữ số của x/y + y/x. Rút gọn x và y cho ước chung lớn nhất thì mẫu số là tích của chúng. Thừa số 2 và 5 ở mẫu tạo ra phần không lặp lại, phần còn lại của mẫu quyết định độ dài phần lặp lại: nhân 10 liên tiếp tới khi số dư trở về 1.
Để tìm thứ tự ăn, xét hai viên i và j được giữ lại. Các viên nằm giữa chúng bị ăn hết. Gọi k là viên cuối cùng bị ăn trong số đó: lúc ăn k thì hai bên chính là i và j.
Vậy tot[i][j] = tot[i][k] + tot[k][j] + dem(i, j), thử mọi k rồi lấy nhỏ nhất.
Hai viên cuối cùng i và j chia vòng tròn thành hai phần độc lập. Viết dãy hai lần liên tiếp thì phần vòng qua đầu dãy là đoạn từ j tới i + N.
''', ['4\n3 4 9 2', '2\n6 7'], lambda r: f"{(n := r.randint(2, 7))}\n{' '.join(str(r.randint(1, r.choice([6, 12, 40]))) for _ in range(n))}", _keo2,
    an=[('2\n5 5', 'Kết quả là số nguyên.'), ('3\n1 1 1', 'Các số đều bằng 1.'), ('5\n32 1 25 1 27', 'Mẫu số có nhiều thừa số 2 và 5.'), ('3\n37 40 23', 'Phần lặp lại rất dài.')],
    lon=[(['50\n', R(4, 49, 1, 40), ' 40'], 'N và A_i lớn nhất.')])


def _den2(t):
    d = t.split('\n')
    r, c, n = so(d[0])
    den = [(i, j) for i in range(r) for j in range(c) if d[i + 1][j] == 'S']
    dau = (0, 0, 0)
    kc, hang = {dau: 0}, deque([dau])
    while hang:
        x, y, da = o = hang.popleft()
        if da == 2 ** n - 1:
            return kc[o]
        for i, j in (x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1):
            if 0 <= i < r and 0 <= j < c and d[i + 1][j] != '#':
                moi = (i, j, da | (1 << den.index((i, j)) if (i, j) in den else 0))
                if moi not in kc:
                    kc[moi] = kc[o] + 1
                    hang.append(moi)
    return -1


def _dao(r, h=None, c=None, n=None, da=None):
    h, c = h or r.randint(1, 5), c or r.randint(2, 5)
    n = n or r.randint(1, min(4, h * c - 1))
    da = r.choice([0, 0.15, 0.35]) if da is None else da
    b = [['#' if r.random() < da else '.' for _ in range(c)] for _ in range(h)]
    b[0][0] = '.'
    for x in r.sample(range(1, h * c), n):
        b[x // c][x % c] = 'S'
    return '\n'.join([f'{h} {c} {n}', *map(''.join, b)])


bai('icpc24mt-e', 5, 'Tìm kiếm theo chiều rộng, quy hoạch động trên tập con', '''
Một hòn đảo trong trò chơi được vẽ thành bảng gồm R hàng và C cột. Mỗi ô là một trong ba loại: . là đất trống, # là núi, S là đền thờ. Nhân vật không đi vào ô núi được.
Nhân vật bắt đầu ở ô góc trên bên trái, ô này chắc chắn là đất trống. Mỗi giây nhân vật đi sang một ô có chung cạnh với ô đang đứng và không ra khỏi đảo.
Trên đảo có N đền thờ. Hỏi cần ít nhất bao nhiêu giây để ghé thăm đủ N đền thờ, theo thứ tự tùy ý?
Vào: dòng đầu là R, C và N; R dòng tiếp theo, mỗi dòng là một hàng của bảng.
Ra: số giây ít nhất, hoặc -1 nếu không thể thăm đủ.
Giới hạn: 1 ≤ R, C ≤ 30, 1 ≤ N ≤ 8.
''', '''
from collections import deque

VO_CUC = 10 ** 9
r, c, n = map(int, input().split())
bang = [input() for _ in range(r)]
den = [(i, j) for i in range(r) for j in range(c) if bang[i][j] == 'S']

def loang(x, y):
    """Thời gian đi từ ô (x, y) tới từng đền thờ."""
    tg = {(x, y): 0}
    hang = deque([(x, y)])
    while hang:
        x, y = hang.popleft()
        for i, j in (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1):
            if 0 <= i < r and 0 <= j < c and bang[i][j] != '#' and (i, j) not in tg:
                tg[i, j] = tg[x, y] + 1
                hang.append((i, j))
    return [tg.get(o, VO_CUC) for o in den]

tu = [loang(x, y) for x, y in den]
# tot[tap][i]: thời gian ít nhất để thăm các đền trong tap và đang đứng ở đền i
tot = [[VO_CUC] * n for _ in range(2 ** n)]
for i, x in enumerate(loang(0, 0)):
    tot[1 << i][i] = x
for tap in range(2 ** n):
    for i in range(n):
        for j in range(n):
            if not tap >> j & 1:
                moi = tap | 1 << j
                tot[moi][j] = min(tot[moi][j], tot[tap][i] + tu[i][j])
kq = min(tot[-1])
print(kq if kq < VO_CUC else -1)
''', '''
Trên đường đi chỉ có các đền thờ là quan trọng. Từ mỗi đền thờ và từ ô xuất phát, loang theo chiều rộng để biết thời gian đi tới từng đền thờ.
Còn lại là chọn thứ tự thăm. Có tới 8! thứ tự, nhưng chỉ cần nhớ hai điều: đã thăm những đền nào và đang đứng ở đền nào.
Ghi tập đền đã thăm bằng một số nhị phân. Gọi tot[tap][i] là thời gian ít nhất khi đã thăm các đền trong tap và đang ở đền i. Từ đó đi tiếp tới đền j chưa thăm.
Đền không tới được thì có thời gian rất lớn. Nếu đáp số vẫn rất lớn thì in -1.
''', ['3 4 3\n.#.S\nS...\n.S#.', '2 3 1\n.#S\n.#.'], _dao, _den2,
    an=[('1 2 1\n.S', 'Bảng nhỏ nhất.'), ('5 5 1\n.#...\n.#.#.\n.#.#.\n.#.#.\n...#S', 'Đường đi vòng vèo.'), ('3 3 2\n.S.\n.##\n.#S', 'Có đền thờ không tới được.')],
    lon=[(_dao(random.Random(8), 30, 30, 8, 0.25), 'Bảng lớn nhất, có tám đền thờ.'), (_dao(random.Random(2), 1, 30, 8, 0), 'Bảng chỉ có một hàng.'), (_dao(random.Random(3), 30, 1, 8, 0), 'Bảng chỉ có một cột.')])


def _cong2(t):
    d, kq = dong(t), []
    for n, can, *thich in zip(d[1::5], d[2::5], d[3::5], d[4::5], d[5::5]):
        chon = [[None] + [k for k in range(3) if x in thich[k][1:]] for x in range(1, n[0] + 1)]
        kq.append(max(sum(k is not None for k in p) for p in product(*chon) if all(p.count(k) <= can[k] for k in range(3))))
    return kq


def _cong(r):
    ra = [str(t := r.randint(1, 3))]
    for _ in range(t):
        n = r.randint(1, 6)
        ra += [str(n), ' '.join(str(r.randint(1, r.choice([min(2, n), n]))) for _ in range(3))]
        for _ in range(3):
            m = r.randint(1, r.choice([1, n]))
            ra.append(' '.join(map(str, [m, *r.sample(range(1, n + 1), m)])))
    return '\n'.join(ra)


def _cong3(n, can, ds):
    return '\n'.join([str(n), ' '.join(map(str, can)), *(' '.join(map(str, [len(x), *x])) for x in ds)])


bai('icpc24mt-f', 5, 'Ghép cặp, xét các tập con', '''
Công ty xây dựng có N công nhân, đánh số từ 1 đến N, và ba tòa nhà cần xây. Tòa nhà thứ k nhận nhiều nhất C_k công nhân.
Mỗi công nhân chỉ làm ở một tòa nhà, và chỉ nhận việc ở những tòa nhà mà mình thích. Có người thích cả ba tòa nhà, có người không thích tòa nhà nào.
Hỏi có thể giao việc cho nhiều nhất bao nhiêu công nhân?
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm năm dòng: dòng đầu là số N; dòng thứ hai gồm ba số C_1, C_2, C_3; ba dòng tiếp theo, dòng thứ k gồm số người thích tòa nhà thứ k, sau đó là số thứ tự của những người này.
Ra: với mỗi bộ dữ liệu, in số công nhân nhiều nhất được giao việc.
Giới hạn: 1 ≤ T ≤ 10, 1 ≤ N ≤ 1000, 1 ≤ C_k ≤ N, tòa nhà nào cũng có ít nhất một người thích.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    c = list(map(int, input().split()))
    thich = []
    for _ in range(3):
        m, *ds = map(int, input().split())
        thich.append(set(ds))

    chan = []
    for tap in range(8):
        # Tòa nhà trong tap chỉ tính số chỗ, những tòa nhà khác thì tính số người thích
        cho = 0
        nguoi = set()
        for k in range(3):
            if tap >> k & 1:
                cho += c[k]
            else:
                nguoi |= thich[k]
        chan.append(cho + len(nguoi))
    print(min(chan))
''', '''
Giao việc theo kiểu tham lam dễ sai: người thích nhiều tòa nhà có thể chiếm mất chỗ của người chỉ thích một tòa.
Hãy nghĩ xem điều gì ngăn không cho giao thêm việc. Chia ba tòa nhà thành hai nhóm. Nhóm thứ nhất nhận nhiều nhất bằng tổng số chỗ của chúng. Nhóm thứ hai nhận nhiều nhất bằng số người thích ít nhất một tòa trong nhóm.
Vậy với mỗi cách chia, tổng hai số đó là một mức không thể vượt qua. Có 2 x 2 x 2 = 8 cách chia, đáp số không thể lớn hơn mức nhỏ nhất.
Người ta chứng minh được luôn giao việc được cho đúng bằng mức nhỏ nhất đó (định lý luồng cực đại và lát cắt cực tiểu). Vì vậy chỉ cần thử 8 cách chia, đếm người bằng phép hợp của các tập hợp.
''', ['2\n6\n2 1 3\n4 1 2 3 4\n2 2 5\n1 5\n3\n1 1 1\n1 2\n1 2\n1 2', '1\n4\n1 1 2\n2 1 2\n3 1 2 3\n1 3'], _cong, _cong2,
    an=[('1\n1\n1 1 1\n1 1\n1 1\n1 1', 'Chỉ có một công nhân.'), ('1\n5\n5 5 5\n5 1 2 3 4 5\n5 5 4 3 2 1\n5 2 4 1 3 5', 'Ai cũng thích mọi tòa nhà.'), ('1\n6\n1 1 6\n3 1 2 3\n3 1 2 3\n1 4', 'Nhiều người cùng thích hai tòa nhà ít chỗ.')],
    lon=[('10\n' + '\n'.join(_cong3(1000 - i, [1000 - i if i % 3 == 0 else 100 * i, 40 * i + 1, 300 - 20 * i], [range(1, 1000 - i, 3), range(i + 1, 1000 - i, i + 2), range(500, 900 + 10 * i)]) for i in range(10)), 'T và N lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::5]]', 'C_k': '[y for x in dong[2::5] for y in x]'}, ngoai=('k',))

bai('icpc24mt-g', 4, 'Đếm ô trên bảng', '''
Một bảng gồm M hàng và N cột ô vuông. Hai ô khác nhau được gọi là hàng xóm nếu chúng có ít nhất một góc chung (có cạnh chung thì cũng có góc chung).
Hãy đếm số hàng xóm của ô nằm ở hàng P, cột Q.
Vào: dòng đầu là M và N, dòng thứ hai là P và Q.
Ra: số hàng xóm của ô (P, Q).
Giới hạn: 1 ≤ M, N ≤ 10^9, 1 ≤ P ≤ M, 1 ≤ Q ≤ N.
''', '''
m, n = map(int, input().split())
p, q = map(int, input().split())
hang = min(p + 1, m) - max(p - 1, 1) + 1
cot = min(q + 1, n) - max(q - 1, 1) + 1
print(hang * cot - 1)
''', '''
Các ô có góc chung với ô (P, Q) nằm ở hàng P - 1, P hoặc P + 1 và ở cột Q - 1, Q hoặc Q + 1.
Nếu ô nằm sát mép bảng thì có hàng hoặc cột không tồn tại. Lấy hàng đầu là max(P - 1, 1), hàng cuối là min(P + 1, M). Làm tương tự với cột.
Số ô bằng số hàng nhân số cột, rồi trừ đi chính ô (P, Q).
''', ['5 4\n3 2', '2 9\n1 9'], lambda r: f'{(m := r.randint(1, 6))} {(n := r.randint(1, 6))}\n{r.randint(1, m)} {r.randint(1, n)}',
    lambda t: [sum(max(abs(i - p), abs(j - q)) == 1 for i in range(1, m + 1) for j in range(1, n + 1)) for (m, n), (p, q) in [dong(t)]],
    an=[('1 1\n1 1', 'Bảng chỉ có một ô.'), ('1 7\n1 4', 'Bảng chỉ có một hàng.'), ('6 1\n6 1', 'Bảng chỉ có một cột.')], lon=[('1000000000 1000000000\n1000000000 1000000000', 'Các số lớn nhất.'), ('1000000000 1000000000\n500000000 1', 'Ô nằm sát mép bảng.')])


def _co2(t):
    (n, _), a, *hoi = dong(t)
    a, rua, kq = [0] + a, set(), []
    for x in hoi:
        if x[0] == 1:
            a[x[1]] = x[2]
        elif x[0] == 2:
            rua.add(x[1])
        else:
            _, l, r = x
            tong = 0
            for i in range(l, r + 1):
                dau = max([l] + [v + 1 for v in rua if v < i])
                tong += max(a[dau:i + 1]) - a[i]
            kq.append(tong)
    return kq


def _co(r, n=None, q=None):
    n, q = n or r.randint(1, 8), q or r.randint(1, 8)
    ra, chua = [f'{n} {q}', ' '.join(str(r.randint(1, 15)) for _ in range(n))], list(range(1, n + 1))
    r.shuffle(chua)
    for i in range(q):
        loai = r.choice([1, 2, 3, 3]) if i < q - 1 else 3
        if loai == 2 and chua:
            ra.append(f'2 {chua.pop()}')
        elif loai == 1:
            ra.append(f'1 {r.randint(1, n)} {r.randint(1, 15)}')
        else:
            ra.append('3 {} {}'.format(*sorted(r.choices(range(1, n + 1), k=2))))
    return '\n'.join(ra)


bai('icpc24mt-h', 4, 'Mô phỏng', '''
Trong một cuộc thi vẽ, bức tranh gồm N cột, cột thứ i cần nét vẽ rộng A_i ô. Người thi vẽ từ trái sang phải bằng một cây cọ bị hỏng: nét vẽ có thể rộng ra nhưng không thể hẹp lại, cho tới khi rửa cọ. Vì vậy nếu cột đang vẽ cần nét hẹp hơn một cột đã vẽ sau lần rửa cọ gần nhất thì sẽ có những ô bị tô thừa.
Ví dụ cần các nét 2, 5, 3, 4 mà không rửa cọ thì nét thật sự là 2, 5, 5, 5, tô thừa 0 + 0 + 2 + 1 = 3 ô.
Có Q yêu cầu, làm lần lượt từ trên xuống:
1 p x: từ nay cột p cần nét rộng x ô.
2 p: từ nay luôn rửa cọ ngay sau khi vẽ xong cột p.
3 l r: hỏi số ô tô thừa nếu chỉ vẽ các cột từ l đến r bằng một cây cọ sạch.
Vào: dòng đầu là N và Q; dòng thứ hai gồm N số A_i; Q dòng tiếp theo, mỗi dòng là một yêu cầu. Yêu cầu cuối cùng luôn thuộc loại 3, không có hai yêu cầu loại 2 nào có cùng số p.
Ra: với mỗi yêu cầu loại 3, in số ô tô thừa.
Giới hạn: 1 ≤ N, Q ≤ 500, 1 ≤ A_i, x ≤ 15, 1 ≤ p ≤ N, 1 ≤ l ≤ r ≤ N.
''', '''
n, q = map(int, input().split())
a = [0] + list(map(int, input().split()))
rua = [False] * (n + 1)
for _ in range(q):
    loai, *so = map(int, input().split())
    if loai == 1:
        p, x = so
        a[p] = x
    elif loai == 2:
        rua[so[0]] = True
    else:
        l, r = so
        net = 0  # độ rộng hiện tại của nét vẽ
        thua = 0
        for i in range(l, r + 1):
            net = max(net, a[i])
            thua += net - a[i]
            if rua[i]:
                net = 0
        print(thua)
''', '''
Theo dõi độ rộng của nét vẽ khi đi từ cột l tới cột r. Lúc đầu cọ sạch nên độ rộng là 0.
Tới cột i, nét vẽ không hẹp lại được nên độ rộng mới là số lớn hơn giữa độ rộng cũ và A_i. Số ô tô thừa ở cột này là độ rộng trừ A_i.
Nếu có rửa cọ sau cột i thì độ rộng trở về 0.
N và Q chỉ tới 500 nên mỗi câu hỏi đi qua từng cột là đủ nhanh. Trong đề gốc, N và Q rất lớn nên phải dùng cây phân đoạn.
''', ['6 5\n4 1 6 2 2 5\n3 1 6\n2 3\n3 1 6\n1 4 7\n3 2 6', '3 1\n9 8 7\n3 2 3'], _co, _co2,
    an=[('1 1\n5\n3 1 1', 'Chỉ có một cột.'), ('4 3\n5 4 3 2\n2 1\n2 4\n3 1 4', 'Rửa cọ sau cột đầu tiên và cột cuối cùng.'), ('5 3\n9 1 1 1 1\n1 1 1\n1 5 15\n3 1 5', 'Thay đổi độ rộng cần vẽ.')],
    lon=[(_co(random.Random(5), 500, 500), 'N và Q lớn nhất.'), ('500 200\n15 ' + ' '.join(str(i % 14 + 1) for i in range(499)) + '\n' + '\n'.join(f'3 {i} {500 - i}' for i in range(1, 201)), 'Không rửa cọ lần nào.')],
    ten={'A': 'dong[1]', 'x': '[x[2] for x in dong[2:] if x[0] == 1]', 'p': '[x[1] for x in dong[2:] if x[0] < 3]', 'l': '[x[1] for x in dong[2:] if x[0] == 3]', 'r': '[x[2] for x in dong[2:] if x[0] == 3]'})


def _sep2(t):
    (n,), tren, f = dong(t)
    tren = [0, 0] + tren
    to = []
    for i in range(1, n + 1):
        ds = [i]
        while ds[-1] > 1:
            ds.append(tren[ds[-1]])
        to.append(ds)
    duoc = set()
    for p in product(*to):
        met = [f[i - 1] * p.count(i) for i in range(1, n + 1)]
        duoc |= {i for i in range(n) if met[i] == max(met)}
    return len(duoc)


bai('icpc24mt-i', 5, 'Cây, tham lam từ dưới lên', '''
Một công ty có N nhân viên, đánh số từ 1 đến N. Người số 1 là giám đốc. Mỗi người khác có đúng một cấp trên trực tiếp, là người có số nhỏ hơn. Cấp trên của một người gồm cấp trên trực tiếp, cấp trên của cấp trên trực tiếp, và cứ thế tới giám đốc.
Mỗi người được giao đúng một công việc. Ai cũng có thể tự làm việc của mình hoặc đẩy việc đó cho một cấp trên bất kỳ của mình. Người thứ i phải làm m việc thì có độ mệt bằng m nhân với F_i.
Một người được gọi là có thể mệt nhất nếu tồn tại một cách phân công mà không ai có độ mệt lớn hơn người đó.
Hãy đếm số người có thể mệt nhất.
Vào: dòng đầu là số N; dòng thứ hai gồm N - 1 số, là cấp trên trực tiếp của người thứ 2, 3, ..., N; dòng thứ ba gồm N số F_i.
Ra: số người có thể mệt nhất.
Giới hạn: 2 ≤ N ≤ 300, 1 ≤ F_i ≤ 10^12.
''', '''
n = int(input())
tren = [0, 0] + list(map(int, input().split()))
f = [0] + list(map(int, input().split()))

nhom = [1] * (n + 1)  # số người trong nhóm gồm một người và mọi cấp dưới
for i in range(n, 1, -1):
    nhom[tren[i]] += nhom[i]

def co_the(x):
    """Người x nhận hết việc của cấp dưới, những người còn lại có giữ được độ mệt không quá x không?"""
    muc = f[x] * nhom[x]
    duoi = [False] * (n + 1)
    duoi[x] = True
    for i in range(x + 1, n + 1):
        duoi[i] = duoi[tren[i]]
    viec = [0] + [1] * n  # số việc đang nằm ở mỗi người
    for i in range(n, 0, -1):
        if not duoi[i]:
            viec[tren[i]] += max(0, viec[i] - muc // f[i])
    return viec[0] == 0

print(sum(co_the(x) for x in range(1, n + 1)))
''', '''
Muốn người x mệt nhất thì cho x nhận hết việc của mình và của mọi cấp dưới. Làm vậy x mệt nhiều nhất có thể, còn những người khác bớt việc đi. Gọi độ mệt này là mức W.
Còn lại phải kiểm tra: những người ngoài nhóm của x có chia được việc của họ sao cho không ai mệt quá W không?
Người thứ i làm được nhiều nhất W // F_i việc. Việc chỉ đẩy được lên trên, nên xét từ dưới lên: mỗi người giữ lại nhiều việc nhất có thể, phần dư đẩy cho cấp trên trực tiếp.
Cấp trên có số nhỏ hơn nên chỉ cần duyệt từ N về 1. Nếu tới giám đốc mà vẫn còn dư thì x không thể mệt nhất. Giám đốc luôn được tính vì có thể nhận hết mọi việc.
''', ['6\n1 1 2 2 3\n3 2 1 5 1 4', '3\n1 2\n1 10 3'], lambda r: f"{(n := r.randint(2, 6))}\n{' '.join(str(r.randint(max(1, i - r.choice([1, 9])), i)) for i in range(1, n))}\n{' '.join(str(r.randint(1, r.choice([2, 6, 20]))) for _ in range(n))}", _sep2,
    an=[('2\n1\n5 5', 'Nhỏ nhất, hai người bằng nhau.'), ('4\n1 1 1\n1 1 1 1', 'Ai cũng có thể mệt nhất.'), ('5\n1 2 3 4\n100 1 1 1 1', 'Người dưới cùng rất khỏe.')],
    lon=[(['300\n', X(299, '1', ' '), '\n', R(4, 299, 900000000000, 1000000000000), ' 1000000000000'], 'N và F_i lớn nhất.'), ('300\n' + ' '.join(str((i + 1) // 2) for i in range(1, 300)) + '\n' + ' '.join(str(10 ** 9 + i * i % 977 * 10 ** (i % 8)) for i in range(300)), 'Mỗi người có hai cấp dưới trực tiếp.'), ('300\n' + ' '.join(map(str, range(1, 300))) + '\n' + ' '.join(str(i % 50 + 1) for i in range(300)), 'Công ty xếp thành một hàng dọc.')],
    ten={'F': 'dong[2]'}, ngoai=('W', 'm', 'x'))


def _cay2(t):
    (n, q), *d = dong(t)
    ke = {i: [] for i in range(1, n + 1)}
    for u, v in d[:n - 1]:
        ke[u].append(v)
        ke[v].append(u)

    def di(x, z, cha):
        if x == z:
            return [x]
        for y in ke[x]:
            if y != cha:
                kq = di(y, z, x)
                if kq:
                    return [x] + kq
    return ['YES' if y in di(x, z, 0) else 'NO' for x, y, z in d[n - 1:]]


def _cay(r, n, q, gan):
    ten = r.sample(range(1, n + 1), n)
    canh = [r.sample([ten[i], ten[r.randint(max(0, i - gan), i - 1)]], 2) for i in range(1, n)]
    return '\n'.join([f'{n} {q}', *(f'{u} {v}' for u, v in canh), *(' '.join(map(str, r.sample(range(1, n + 1), 3))) for _ in range(q))])


bai('icpc24mt-j', 5, 'Cây, thứ tự duyệt theo chiều sâu', '''
Cây là đồ thị gồm N đỉnh và N - 1 cạnh, giữa hai đỉnh bất kỳ có đúng một đường đi không lặp lại đỉnh nào.
Cho một cây có các đỉnh đánh số từ 1 đến N và Q câu hỏi. Mỗi câu hỏi gồm ba đỉnh khác nhau x, y, z: đường đi từ x tới z có đi qua y không?
Vào: dòng đầu là N và Q; N - 1 dòng tiếp theo, mỗi dòng là hai đầu của một cạnh; Q dòng cuối, mỗi dòng gồm ba số x, y, z.
Ra: với mỗi câu hỏi, in YES hoặc NO.
Giới hạn: 3 ≤ N ≤ 3000, 1 ≤ Q ≤ 500.
''', '''
from bisect import bisect_right

n, q = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

# Duyệt cây từ đỉnh 1. Các đỉnh nằm dưới x có số thứ tự liền nhau, từ vao[x] đến ra[x]
cha = [0] * (n + 1)
vao = [0] * (n + 1)
con = [[] for _ in range(n + 1)]  # số thứ tự của các con
thu_tu = []
cho = [1]
while cho:
    x = cho.pop()
    vao[x] = len(thu_tu)
    con[cha[x]].append(vao[x])
    thu_tu.append(x)
    for y in ke[x]:
        if y != cha[x]:
            cha[y] = x
            cho.append(y)
ra = vao[:]
for x in reversed(thu_tu):
    ra[cha[x]] = max(ra[cha[x]], ra[x])

def huong(y, x):
    """Đứng ở y muốn tới x: 0 là đi lên phía cha, k là đi xuống con thứ k."""
    if vao[y] < vao[x] <= ra[y]:
        return bisect_right(con[y], vao[x])
    return 0

for _ in range(q):
    x, y, z = map(int, input().split())
    print('YES' if huong(y, x) != huong(y, z) else 'NO')
''', '''
Đứng ở đỉnh y nhìn ra, mỗi cạnh nối với y dẫn tới một phần riêng của cây. Đường đi từ x tới z đi qua y khi và chỉ khi x và z nằm ở hai phần khác nhau.
Chọn đỉnh 1 làm gốc. Mỗi đỉnh khác y hoặc nằm dưới một con của y, hoặc nằm ở phía cha của y.
Duyệt cây theo chiều sâu và ghi số thứ tự lúc gặp mỗi đỉnh. Các đỉnh nằm dưới y có số thứ tự liền nhau, nên kiểm tra được ngay x có nằm dưới y không.
Nếu có, tìm con của y chứa x bằng tìm kiếm nhị phân: đó là con có số thứ tự lớn nhất mà không vượt quá số thứ tự của x.
''', ['6 4\n3 1\n1 5\n5 2\n5 4\n6 3\n6 1 2\n2 5 4\n2 3 4\n1 2 5', '3 2\n2 3\n1 3\n1 3 2\n3 1 2'],
    lambda r: _cay(r, r.randint(3, 8), r.randint(1, 5), r.choice([1, 3, 9])), _cay2,
    an=[('4 3\n1 2\n1 3\n1 4\n2 1 3\n2 3 4\n1 4 2', 'Cây có một đỉnh ở giữa.'), ('5 3\n5 4\n4 3\n3 2\n2 1\n1 3 5\n3 1 5\n4 2 1', 'Cây là một đường thẳng.')],
    lon=[(_cay(random.Random(5), 3000, 500, 3000), 'N và Q lớn nhất.'), (_cay(random.Random(6), 3000, 500, 2), 'Cây rất cao.')], ngoai=('x', 'y', 'z'))


def _kien2(t):
    n, *d = t.split('\n')
    b = {(i, j): x for i, h in enumerate(d) for j, x in enumerate(h.split())}
    gia = {o: 0 if x == '*' else int(x) for o, x in b.items()}
    trong = [o for o in b if b[o] != '*']
    xa = {}
    for o in b:
        if b[o] == '*':
            kc = {o: 0}
            doi = True
            while doi:
                doi = False
                for x, y in b:
                    m = min((kc[k] for k in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)) if k in kc), default=None)
                    if m is not None and m + gia[x, y] < kc.get((x, y), 10 ** 18):
                        kc[x, y] = m + gia[x, y]
                        doi = True
            xa[o] = kc

    def gop(ds):
        if len(ds) == 1:
            return 0
        return min(min(sum(xa[k][o] for k in a + c) for o in trong) + gop([x for x in ds if x != a and x != c] + [a + c]) for a, c in combinations(ds, 2))
    return gop([(o,) for o in xa])


def _kien(r, n=None, k=None, hi=None):
    n = n or r.randint(2, 4)
    k = k or r.randint(1, min(4, n * n - 1))
    hi = hi or r.choice([3, 20])
    to = set(r.sample(range(n * n), k))
    return '\n'.join([str(n), *(' '.join('*' if i * n + j in to else str(r.randint(1, hi)) for j in range(n)) for i in range(n))])


bai('icpc24mt-k', 5, 'Dijkstra, quy hoạch động trên tập con', '''
Một bản đồ gồm N hàng và N cột. Ô ghi dấu * là tổ kiến, mỗi ô khác ghi một số nguyên dương là chi phí để đi vào ô đó. Đi vào ô có tổ kiến không tốn chi phí. Kiến đi được sang các ô có chung cạnh.
Lúc đầu mỗi tổ là một loài kiến khác nhau. Một nhà nghiên cứu muốn ghép tất cả thành một loài. Mỗi lần ghép, ông chọn hai loài và một ô không có tổ kiến, rồi dẫn kiến từ mọi tổ của hai loài đó tới ô đã chọn. Chi phí của lần ghép là tổng chi phí đường đi từ từng tổ tới ô đó, tính cả ô đó. Sau đó hai loài trở thành một loài, kiến trở về tổ cũ mà không tốn chi phí.
Hãy tính tổng chi phí nhỏ nhất để chỉ còn một loài.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm N ô cách nhau bởi dấu cách.
Ra: tổng chi phí nhỏ nhất.
Giới hạn: 2 ≤ N ≤ 15, có từ 1 đến 8 tổ kiến, có ít nhất một ô không phải là tổ kiến, chi phí của mỗi ô không quá 10^9.
''', '''
from heapq import heappush, heappop

VO_CUC = 10 ** 18
n = int(input())
bang = [input().split() for _ in range(n)]
gia = [[0 if x == '*' else int(x) for x in hang] for hang in bang]

def duong_di(x, y):
    """Chi phí nhỏ nhất từ ô (x, y) tới mọi ô."""
    kc = {(x, y): 0}
    hang = [(0, x, y)]
    while hang:
        d, x, y = heappop(hang)
        for i, j in (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1):
            # Đi vào một ô luôn tốn như nhau, nên lần đầu gặp ô nào thì đó đã là cách rẻ nhất
            if 0 <= i < n and 0 <= j < n and (i, j) not in kc:
                kc[i, j] = d + gia[i][j]
                heappush(hang, (kc[i, j], i, j))
    return kc

xa = [duong_di(i, j) for i in range(n) for j in range(n) if bang[i][j] == '*']
k = len(xa)

# gap[tap]: chi phí nhỏ nhất để kiến của mọi tổ trong tap gặp nhau ở một ô
gap = [VO_CUC] * 2 ** k
for i in range(n):
    for j in range(n):
        if bang[i][j] != '*':
            tong = [0]
            for kc in xa:
                tong += [t + kc[i, j] for t in tong]
            gap = list(map(min, gap, tong))

# tot[tap]: chi phí nhỏ nhất để các tổ trong tap thành một loài
tot = [0] * 2 ** k
for tap in range(1, 2 ** k):
    phan = (tap - 1) & tap  # một loài gồm các tổ trong phan, loài kia gồm các tổ còn lại
    if phan:
        tot[tap] = VO_CUC
    while phan:
        tot[tap] = min(tot[tap], tot[phan] + tot[tap ^ phan] + gap[tap])
        phan = (phan - 1) & tap
print(tot[-1])
''', '''
Trước hết, dùng Dijkstra từ mỗi tổ kiến để biết chi phí đi tới mọi ô. Đi vào ô nào thì trả chi phí của ô đó, ô tổ kiến có chi phí 0.
Xét lần ghép cuối cùng: một loài gồm các tổ trong tập X, loài kia gồm các tổ còn lại. Mọi tổ đều phải đi tới ô gặp nhau, nên chi phí của lần ghép chỉ phụ thuộc vào cả tập chứ không phụ thuộc cách chia.
Gọi gap[tap] là chi phí nhỏ nhất để mọi tổ trong tap gặp nhau: thử từng ô không có tổ rồi cộng các chi phí lại.
Gọi tot[tap] là chi phí nhỏ nhất để ghép các tổ trong tap thành một loài. Thử mọi cách chia tap thành hai phần, cộng chi phí của hai phần với gap[tap]. Vòng lặp phan = (phan - 1) & tap đi qua mọi tập con.
''', ['3\n* 7 *\n2 1 9\n4 * 3', '2\n5 *\n8 6'], _kien, _kien2,
    an=[('2\n* *\n* 9', 'Chỉ còn một ô trống.'), ('3\n* 1 1\n50 50 1\n* 1 1', 'Đi vòng rẻ hơn đi thẳng.'), ('4\n* 1 9 9\n1 9 9 9\n9 9 9 1\n9 9 1 *', 'Hai tổ ở hai góc.')],
    lon=[(_kien(random.Random(4), 15, 8, 10 ** 9), 'Bản đồ lớn nhất, tám tổ kiến.'), ('15\n' + '\n'.join(' '.join('*' if (i * 15 + j) % 29 == 3 else '1000000000' for j in range(15)) for i in range(15)), 'Ô nào cũng có chi phí lớn nhất.')])


def _ghep2(t):
    kq = []
    for n, k in dong(t)[1:]:
        s = ''.join(sorted(map(str, range(1, n + 1)), key=cmp_to_key(lambda a, b: -1 if a + b > b + a else a + b < b + a)))
        kq.append(s[k - 1] if k <= len(s) else -1)
    return kq


bai('icpc24mt-l', 5, 'Tìm kiếm nhị phân, đếm số', '''
Viết các số 1, 2, 3, ..., N liền nhau theo một thứ tự nào đó, ta được một số rất lớn. Hãy chọn thứ tự để số nhận được là lớn nhất. Ví dụ N = 12 thì số lớn nhất là 987654321211110, xếp theo thứ tự 9, 8, 7, 6, 5, 4, 3, 2, 12, 1, 11, 10.
Cho N và K, hãy tìm chữ số thứ K của số lớn nhất đó, tính từ trái sang.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm N và K.
Ra: với mỗi câu hỏi, in chữ số thứ K, hoặc -1 nếu số lớn nhất có ít hơn K chữ số.
Giới hạn: 1 ≤ T ≤ 20, 1 ≤ N, K ≤ 10^18.
''', '''
DAI = 40

def lap(x, so_chu_so):
    """Viết x lặp đi lặp lại rồi lấy DAI chữ số đầu."""
    return int((str(x) * (DAI // so_chu_so + 1))[:DAI])

def dem(n, moc):
    """Tổng số chữ số của các số không quá n mà khi viết lặp lại thì được ít nhất là moc."""
    tong = 0
    for d in range(1, len(str(n)) + 1):
        x = moc // 10 ** (DAI - d)  # d chữ số đầu của moc
        if lap(x, d) < moc:
            x += 1
        tong += max(0, min(n, 10 ** d - 1) - x + 1) * d
    return tong

t = int(input())
for _ in range(t):
    n, k = map(int, input().split())
    if dem(n, 10 ** (DAI - 1)) < k:
        print(-1)
        continue
    # Tìm mốc lớn nhất mà các số từ mốc trở lên có ít nhất k chữ số
    trai, phai = 10 ** (DAI - 1), 10 ** DAI
    while phai - trai > 1:
        giua = (trai + phai) // 2
        if dem(n, giua) >= k:
            trai = giua
        else:
            phai = giua
    vi_tri = k - dem(n, phai) - 1
    # Các số có cùng cách viết lặp lại đều do một khối chữ số lặp lại tạo thành
    d = 1
    while lap(trai // 10 ** (DAI - d), d) != trai:
        d += 1
    print(str(trai)[vi_tri % d])
''', '''
Đặt a trước b khi viết ab được số lớn hơn ba. Có một cách nhìn khác: viết a lặp đi lặp lại mãi, viết b lặp đi lặp lại mãi, số nào có dãy chữ số lớn hơn thì đứng trước. Ví dụ 9 đứng trước 98 vì 9999... lớn hơn 9898...
Các số không quá 19 chữ số, nên chỉ cần so sánh 40 chữ số đầu của các dãy lặp lại.
Cho một mốc gồm 40 chữ số, đếm được ngay có bao nhiêu số mà dãy lặp lại của nó không nhỏ hơn mốc: với mỗi độ dài d, chỉ cần xem d chữ số đầu của mốc. Từ đó biết tổng số chữ số của chúng.
Tìm kiếm nhị phân mốc lớn nhất có tổng ít nhất K. Đó chính là dãy lặp lại của số chứa chữ số thứ K. Vài số có thể có cùng dãy lặp lại, ví dụ 7, 77, 777, nhưng chúng đều gồm một khối chữ số lặp lại nên lấy số dư là ra chữ số cần tìm.
''', ['4\n12 9\n12 12\n12 15\n12 16', '1\n100 5'], lambda r: '\n'.join([str(t := r.randint(1, 4)), *(f'{(n := r.randint(1, r.choice([12, 130, 400])))} {r.randint(1, len("".join(map(str, range(1, n + 1)))) + 2)}' for _ in range(t))]), _ghep2,
    an=[('3\n1 1\n1 2\n9 9', 'Các số chỉ có một chữ số.'), ('4\n111 189\n111 190\n111 191\n111 192', 'Các số 1, 11, 111 đứng cạnh nhau.'), ('3\n1000 2893\n1000 2894\n1000 1', 'Chữ số cuối cùng và vượt quá một chữ số.')],
    lon=[('20\n1000000000000000000 1000000000000000000\n' + '\n'.join(f'{10 ** 18 - i ** 11} {10 ** 17 * (i % 10) + i ** 9 + 1}' for i in range(1, 19)) + '\n2 1000000000000000000', 'T, N và K lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]', 'K': '[x[1] for x in dong[1:]]'})


def _chay2(t):
    d = dong(t)
    n, m, q = d[0]
    kc = {(i, j): 0 if i == j else 10 ** 9 for i in range(1, n + 1) for j in range(1, n + 1)}
    for u, v, l in d[1:m + 1]:
        kc[u, v] = kc[v, u] = l
    for _ in range(n):
        for i, j, k in product(range(1, n + 1), repeat=3):
            kc[i, j] = min(kc[i, j], kc[i, k] + kc[k, j])
    kq = []
    for _, *s in d[m + 1:]:
        dau = [(i, frozenset()) for i in range(1, n + 1)]
        gap, hang = set(dau), deque(dau)
        while hang:
            i, co = hang.popleft()
            for j in range(1, n + 1):
                moi = j, co | {kc[i, j]}
                if j != i and kc[i, j] in s and moi not in gap:
                    gap.add(moi)
                    hang.append(moi)
        kq.append('Yes' if any(co == set(s) for _, co in gap) else 'No')
    return ' '.join(kq)


def _chay(r, n=None, m=None, q=None, hi=None, c=4):
    n = n or r.randint(1, 5)
    hi = hi or r.choice([2, 5])
    cap = [(i, r.randint(1, i - 1)) for i in range(2, n + 1)]
    khac = [x for x in combinations(range(1, n + 1), 2) if x not in cap and x[::-1] not in cap]
    cap += r.sample(khac, min(len(khac), r.randint(0, 3) if m is None else m - len(cap)))
    canh = [(u, v, r.randint(1, hi)) for u, v in cap]
    r.shuffle(canh)
    # Lấy phần lớn các số từ những khoảng cách có thật
    kc = [[0 if i == j else 10 ** 9 for j in range(n + 1)] for i in range(n + 1)]
    for u, v, l in canh:
        kc[u][v] = kc[v][u] = l
    for k in range(n + 1):
        for i in range(n + 1):
            for j in range(n + 1):
                kc[i][j] = min(kc[i][j], kc[i][k] + kc[k][j])
    that = sorted({x for h in kc for x in h if 0 < x < 10 ** 9}) or [1]
    ra = [f'{n} {len(canh)} {(q := q or r.randint(1, 4))}', *(f'{u} {v} {l}' for u, v, l in canh)]
    for _ in range(q):
        s = set(r.sample(that, min(len(that), r.randint(1, c))))
        if r.random() < 0.15:
            s = {*list(s)[1:], r.randint(1, 3 * hi)}
        ra.append(' '.join(map(str, [len(s), *sorted(s)])))
    return '\n'.join(ra)


bai('icpc24mt-m', 5, 'Đường đi ngắn nhất, các tập hợp rời nhau', '''
Ban tổ chức một giải chạy có bản đồ gồm N giao lộ và M con đường hai chiều. Từ giao lộ nào cũng đi được tới mọi giao lộ khác.
Giải chạy gồm một hoặc nhiều chặng. Mỗi chặng đi từ một giao lộ tới một giao lộ khác theo đường ngắn nhất. Chặng sau bắt đầu ở nơi chặng trước kết thúc.
Độ đa dạng của giải là tập hợp các độ dài khác nhau của các chặng. Ví dụ các chặng dài 3, 5, 3 thì độ đa dạng là tập gồm 3 và 5.
Có Q phương án, mỗi phương án là một tập hợp số. Với mỗi phương án, hãy cho biết có thể tổ chức một giải chạy có độ đa dạng đúng bằng tập hợp đó không.
Vào: dòng đầu là N, M và Q; M dòng tiếp theo, mỗi dòng gồm hai đầu của một con đường và độ dài L_i; Q dòng cuối, mỗi dòng gồm số C là số phần tử của tập hợp, sau đó là C số khác nhau viết theo thứ tự tăng dần.
Ra: một dòng gồm Q từ cách nhau bởi dấu cách, mỗi từ là Yes hoặc No.
Giới hạn: 1 ≤ N ≤ 40, 0 ≤ M ≤ 780, 1 ≤ Q ≤ 30, 1 ≤ L_i ≤ 10000, 1 ≤ C ≤ 20, các số trong tập hợp là số nguyên dương không quá 1000000, giữa hai giao lộ có nhiều nhất một con đường nối trực tiếp.
''', '''
from collections import defaultdict

VO_CUC = 10 ** 9
n, m, q = map(int, input().split())
kc = [[VO_CUC] * (n + 1) for _ in range(n + 1)]
for _ in range(m):
    u, v, dai = map(int, input().split())
    kc[u][v] = kc[v][u] = dai
for k in range(1, n + 1):
    for i in range(1, n + 1):
        xa = kc[i][k]
        kc[i] = [min(x, xa + y) for x, y in zip(kc[i], kc[k])]

cap = defaultdict(list)  # khoảng cách -> các cặp giao lộ cách nhau như vậy
for i in range(1, n + 1):
    for j in range(1, i):
        cap[kc[i][j]].append((i, j))

def goc(x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x

kq = []
for _ in range(q):
    c, *tap = map(int, input().split())
    cha = list(range(n + 1))
    for x in tap:
        for i, j in cap[x]:
            cha[goc(i)] = goc(j)
    # Tìm một nhóm giao lộ có đủ mọi độ dài trong tập hợp
    chung = set(range(n + 1))
    for x in tap:
        chung &= {goc(i) for i, j in cap[x]}
    kq.append('Yes' if chung else 'No')
print(*kq)
''', '''
Trước hết tính khoảng cách giữa mọi cặp giao lộ bằng thuật toán Floyd. Mỗi chặng tương ứng với một cặp giao lộ, có độ dài bằng khoảng cách của cặp đó.
Với một phương án, chỉ được dùng những cặp có khoảng cách nằm trong tập hợp. Hãy vẽ một đồ thị mới mà mỗi cặp như vậy là một cạnh.
Trong đồ thị mới, từ một giao lộ có thể đi qua lại mọi cạnh cùng nhóm với nó, vì đi rồi quay lại vẫn được. Vậy câu trả lời là Yes khi có một nhóm chứa đủ mọi độ dài trong tập hợp.
Dùng tập hợp rời nhau để gộp các giao lộ thành nhóm. Với mỗi độ dài, tìm các nhóm có cạnh mang độ dài đó, rồi lấy phần chung của tất cả.
''', ['5 4 4\n1 2 3\n2 3 4\n3 4 1\n4 5 6\n2 3 4\n2 3 6\n3 1 4 5\n1 2', '2 1 2\n2 1 7\n1 7\n2 7 14'], _chay, _chay2,
    an=[('1 0 1\n1 5', 'Chỉ có một giao lộ thì không có chặng nào.'), ('4 3 2\n1 2 1\n2 3 10\n3 4 2\n2 1 2\n3 1 2 10', 'Có đủ độ dài nhưng nằm ở hai nơi tách rời.'), ('3 3 1\n1 2 1\n2 3 1\n1 3 5\n1 5', 'Con đường nối trực tiếp không phải là đường ngắn nhất.')],
    lon=[(_chay(random.Random(4), 40, 780, 30, 10000, 20), 'N, M, Q và L_i lớn nhất.'), (_chay(random.Random(5), 40, 39, 30, 10000, 20), 'Bản đồ là một cây.'), ('2 1 2\n1 2 10000\n1 10000\n2 10000 1000000', 'Các độ dài lớn nhất.')],
    ten={'L': '[x[2] for x in dong[1:dong[0][1] + 1]]', 'C': '[x[0] for x in dong[dong[0][1] + 1:]]'})
