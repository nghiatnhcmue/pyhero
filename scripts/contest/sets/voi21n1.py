"""VOI 2021, ngày 1."""
from itertools import combinations

from kit import A, P, R, T, bai, dong


# ---------------------------------------------------------------- Tặng quà
def _qua(r):
    n = r.randint(1, 4)
    return f"{n} {r.randint(1, 3)}\n{' '.join(map(str, r.sample(range(1, 2 * n + 1), 2 * n)))}"


def _qua2(t):
    (n, d), a = dong(t)
    return max(m for m in range(n + 1) for c in combinations(a, 2 * m) if all(abs(x - y) <= d for x, y in zip(c, c[m:])))


bai('voi21n1-a', 5, 'Dãy con chung dài nhất, tìm kiếm nhị phân', '''
Có 2 × N món quà xếp thành một hàng. Giá của chúng là các số nguyên từ 1 tới 2 × N, mỗi giá có đúng một món.
Cô giáo chọn ra 2 × M món quà, giữ nguyên thứ tự của chúng trong hàng. M món đứng trước lần lượt tặng cho M bạn, mỗi bạn một món. M món đứng sau lại lần lượt tặng cho đúng M bạn đó theo thứ tự như lần trước.
Hai món quà của cùng một bạn phải có giá chênh nhau không quá D. Tìm M lớn nhất.
Vào: dòng đầu là N và D; dòng hai gồm 2 × N số là giá của các món quà theo thứ tự trong hàng.
Ra: số M lớn nhất.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ D ≤ 5.
''', '''
from bisect import bisect_left

n, d = map(int, input().split())
gia = list(map(int, input().split()))
vi_tri = {x: i for i, x in enumerate(gia)}
# hop[i]: vị trí của các món hợp với món thứ i, xếp từ phải sang trái
hop = []
for x in gia:
    hop.append(sorted((vi_tri[y] for y in range(x - d, x + d + 1) if y in vi_tri), reverse=True))
tot = 0
for cat in range(1, 2 * n):
    # Lượt một lấy trong cat món đầu, lượt hai lấy trong phần còn lại.
    # cuoi[k]: khi đã ghép k + 1 bạn, món lượt hai của bạn cuối nằm sớm nhất ở vị trí nào
    cuoi = []
    for i in range(cat):
        for j in hop[i]:
            if j < cat:
                break
            k = bisect_left(cuoi, j)
            cuoi[k:k + 1] = [j]
    tot = max(tot, len(cuoi))
print(tot)
''', '''
Thử mọi chỗ cắt hàng thành hai phần: lượt tặng đầu lấy quà ở phần trước, lượt tặng sau lấy quà ở phần sau. Khi đó bài toán giống tìm dãy con chung dài nhất, chỉ khác là hai món được ghép với nhau khi giá chênh không quá D.
Quy hoạch động thông thường tốn khoảng N × N phép tính cho mỗi chỗ cắt, tất cả là vài triệu phép tính, hơi chậm.
Mỗi món chỉ hợp với tối đa 2 × D món khác nên số cặp ghép được rất ít. Duyệt các món ở phần trước theo thứ tự, với mỗi món xét các vị trí ghép được ở phần sau từ phải sang trái, rồi cập nhật giống bài tìm dãy con tăng dài nhất bằng tìm kiếm nhị phân.
''', ['3 1\n1 3 5 2 6 4', '2 1\n1 4 3 2'], _qua, _qua2,
    an=[('1 1\n2 1', 'Chỉ có hai món quà.'), ('4 5\n8 7 6 5 4 3 2 1', 'Giá giảm dần.')],
    lon=[(['100 5\n', P(3, 200)], 'N và D lớn nhất.'), (['100 1\n', A(100, 1, 2), ' ', A(100, 2, 2)], 'Hai nửa hàng khớp với nhau hoàn toàn.'), (['100 5\n', A(200, 1, 1)], 'Giá tăng dần.')])


# ---------------------------------------------------------------- Mạng truyền thông
def _mang(r):
    n = r.randint(1, 8)
    a, b = sorted(r.randint(0, n - 1) for _ in range(2))
    return '\n'.join([f'{n} {r.randint(1, min(n, 5))} {a} {b}', *(f'{r.randint(1, i - 1)} {i}' for i in range(2, n + 1))])


def _mang2(t):
    (n, k, a, b), *canh = dong(t)

    def ben(bo):
        s = {bo[0]}
        for _ in range(n):
            s |= {y for c in canh if c != bo for x, y in (c, c[::-1]) if x in s}
        return s
    phia = [ben(c) for c in canh]
    return sum(a <= sum(0 < sum(x in s for x in nhom) < k for s in phia) <= b for nhom in combinations(range(1, n + 1), k))


bai('voi21n1-b', 5, 'Quy hoạch động trên cây, đếm theo hai chỉ số', '''
Một mạng gồm N máy tính nối với nhau bằng N - 1 dây cáp, giữa hai máy bất kỳ luôn có đường truyền.
Khi chọn một nhóm K máy, người ta cần bật một số dây cáp để mọi máy trong nhóm truyền được tin cho nhau, tin có thể đi qua các máy ngoài nhóm. Số dây cáp ít nhất phải bật gọi là độ rộng của nhóm.
Đếm số cách chọn nhóm K máy có độ rộng từ A tới B.
Vào: dòng đầu gồm bốn số N, K, A, B; N - 1 dòng sau, mỗi dòng là hai máy được nối bằng một dây cáp.
Ra: số cách chọn.
Giới hạn: 1 ≤ N ≤ 150, 1 ≤ K ≤ 5, K ≤ N, 0 ≤ A ≤ B ≤ N - 1.
''', '''
import sys


def gop(f, g):
    """Gộp hai phần cây cùng nối vào một máy."""
    kq = [[0] * (len(f[0]) + len(g[0]) - 1) for _ in range(k + 1)]
    for i in range(k + 1):
        for s, x in enumerate(f[i]):
            if x > 0:
                for j in range(k + 1 - i):
                    hang = kq[i + j]
                    for t, y in enumerate(g[j], s):
                        hang[t] += x * y
    return kq


doc = sys.stdin.readline
n, k, a, b = map(int, doc().split())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, doc().split())
    ke[u].append(v)
    ke[v].append(u)
cha = [0] * (n + 1)
thu_tu = [1]
for x in thu_tu:
    for y in ke[x]:
        if y != cha[x]:
            cha[y] = x
            thu_tu.append(y)

# f[x][j][s]: số cách chọn j máy trong phần cây từ x trở xuống sao cho nối chúng với x cần s dây
f = [[[1], [1]] + [[0] for _ in range(k - 1)] for _ in range(n + 1)]
so_nhom = 0
for x in reversed(thu_tu):
    so_nhom += sum(f[x][k][a:b + 1])
    # Nối lên máy cha thì tốn thêm một dây, trừ khi không chọn máy nào
    len_cha = [[0] + hang for hang in f[x]]
    len_cha[0] = [1] + [0] * len(f[x][0])
    if x > 1:
        # Nhóm nằm gọn ở phía dưới x thì đã đếm rồi, không đếm lại ở máy cha
        so_nhom -= sum(len_cha[k][a:b + 1])
        f[cha[x]] = gop(f[cha[x]], len_cha)
print(so_nhom)
''', '''
Các dây phải bật tạo thành một cây con nhỏ nhất chứa cả K máy. Hãy treo mạng lên máy số 1 và quy hoạch động trên cây.
Với mỗi máy x, đếm số cách chọn j máy trong phần từ x trở xuống sao cho nối chúng lại với nhau và với x cần đúng s dây. Khi gộp thêm một nhánh, hai chỉ số j và s đều cộng lại, nhánh có chọn máy thì thêm 1 dây nối lên x.
Mỗi nhóm cần được đếm đúng một lần, ở máy cao nhất của cây con nối nhóm đó. Tại máy x, lấy số cách của cả phần từ x trở xuống rồi trừ đi những nhóm nằm gọn trong một nhánh.
''', ['5 3 2 3\n1 2\n1 3\n3 4\n3 5', '3 1 1 2\n1 2\n2 3'], _mang, _mang2,
    an=[('1 1 0 0', 'Mạng chỉ có một máy.'), ('6 2 5 5\n1 2\n2 3\n3 4\n4 5\n5 6', 'Hai máy ở xa nhau nhất.')],
    lon=[(['150 5 0 149\n', T(3, 150, 0)], 'N và K lớn nhất, đếm mọi nhóm.'), (['150 5 60 90\n', T(4, 150, 1)], 'Các máy nối thành một hàng.'), (['150 4 10 30\n', T(5, 150, 12)], 'Cây có nhiều tầng.')])


# ---------------------------------------------------------------- Phép toán OR
def _phep(r):
    n = r.randint(1, 8)
    top = r.choice([3, 15, 63])
    l, h = sorted(r.randint(0, top) for _ in range(2))
    return f"{n} {r.randint(1, n)} {l} {h}\n{' '.join(str(r.randint(0, top)) for _ in range(n))}"


def _phep2(t):
    (_, k, l, r), a = dong(t)
    dem = 0
    for c in combinations(a, k):
        x = 0
        for y in c:
            x |= y
        dem += l <= x <= r and x % 3 == 0
    return dem


bai('voi21n1-c', 5, 'Đếm theo tập con của các bit', '''
Phép OR của hai số được tính trên cách viết nhị phân: một bit của kết quả bằng 1 khi bit đó bằng 1 ở ít nhất một trong hai số. Trong Python, phép này viết là x | y. Ví dụ 5 | 6 = 7.
Cho N số A_1, A_2, ..., A_N. Hãy đếm số cách chọn K vị trí khác nhau sao cho kết quả phép OR của K số ở các vị trí đó chia hết cho 3 và nằm trong khoảng từ L tới R, kể cả L và R.
Vào: dòng đầu gồm bốn số N, K, L, R; dòng hai gồm N số A_i.
Ra: số cách chọn.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ K ≤ 10, K ≤ N, 0 ≤ L ≤ R ≤ 4095, 0 ≤ A_i ≤ 4095.
''', '''
from math import comb

SO_BIT = 12


def dem_or(a, k):
    """cach[x]: số cách chọn k vị trí để phép OR cho kết quả đúng bằng x."""
    tat_ca = 1 << SO_BIT
    dem = [0] * tat_ca
    for x in a:
        dem[x] += 1
    # Sau vòng này dem[x] là số các số chỉ có bit 1 ở những chỗ mà x có bit 1
    for b in range(SO_BIT):
        for x in range(tat_ca):
            if x >> b & 1:
                dem[x] += dem[x ^ (1 << b)]
    # Chọn k số trong các số đó thì kết quả OR cũng chỉ có bit 1 ở những chỗ của x
    cach = [comb(y, k) for y in dem]
    # Trừ dần các cách có kết quả thiếu một bit nào đó của x
    for b in range(SO_BIT):
        for x in range(tat_ca):
            if x >> b & 1:
                cach[x] -= cach[x ^ (1 << b)]
    return cach


n, k, l, r = map(int, input().split())
a = list(map(int, input().split()))
cach = dem_or(a, k)
print(sum(cach[x] for x in range(l, r + 1) if x % 3 == 0))
''', '''
Có quá nhiều cách chọn K số nên không thể thử hết. Nhưng kết quả phép OR chỉ có 4096 giá trị, hãy đếm số cách cho từng giá trị.
Đếm số cách có kết quả đúng bằng x thì khó, đếm số cách mà kết quả chỉ có bit 1 ở những chỗ x có bit 1 thì dễ: cả K số đều phải như vậy. Nếu có c số như vậy thì số cách là số tổ hợp chập K của c.
Để tính c cho mọi x, xét từng bit một: với mỗi x có bit b bằng 1, cộng thêm kết quả của số giống x nhưng có bit b bằng 0.
Để có số cách mà kết quả đúng bằng x, làm ngược lại: với từng bit, trừ đi kết quả của số giống x nhưng có bit đó bằng 0. Cuối cùng cộng số cách của các x chia hết cho 3 trong khoảng đề cho.
''', ['4 2 1 7\n1 2 4 6', '3 3 0 3\n3 1 2'], _phep, _phep2,
    an=[('1 1 0 4095\n4095', 'Số lớn nhất.'), ('3 2 0 0\n0 0 0', 'Mọi số đều bằng 0.')],
    lon=[(['1000 10 0 4095\n', R(3, 1000, 0, 4095)], 'N và K lớn nhất.'), (['1000 2 1000 4000\n', R(4, 1000, 0, 4095)], 'Mỗi lần chọn hai số.')])
