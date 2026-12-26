"""VOI 2010."""
from itertools import product

from kit import L, R, T, bai, dong, so


# ---------------------------------------------------------------- Dãy con chung không liền kề dài nhất
def _chung(r):
    m, n, top = r.randint(1, 8), r.randint(1, 8), r.randint(1, 4)
    return f"{m} {n}\n{' '.join(str(r.randint(1, top)) for _ in range(m))}\n{' '.join(str(r.randint(1, top)) for _ in range(n))}"


def _chung2(t):
    (m, n), a, b = dong(t)

    def con(d):
        return {tuple(x for x, c in zip(d, chon) if c) for chon in product((0, 1), repeat=len(d)) if (1, 1) not in zip(chon, chon[1:])}
    return max(map(len, con(a) & con(b)))


bai('voi10-a', 4, 'Quy hoạch động trên hai dãy', '''
Từ một dãy số, chọn ra vài số sao cho không có hai số nào được chọn đứng cạnh nhau trong dãy, giữ nguyên thứ tự. Ta được một dãy con không liền kề.
Cho dãy A gồm M số và dãy B gồm N số. Hãy tìm dãy dài nhất vừa là dãy con không liền kề của A, vừa là dãy con không liền kề của B.
Vào: dòng đầu là M và N; dòng hai là M số của dãy A; dòng ba là N số của dãy B.
Ra: độ dài của dãy tìm được, bằng 0 nếu hai dãy không có số nào chung.
Giới hạn: 1 ≤ M, N ≤ 500, 1 ≤ A_i, B_i ≤ 1000.
''', '''
def dai_nhat(m, n, a, b):
    # d[i][j]: đáp án khi chỉ dùng i - 1 số đầu của a và j - 1 số đầu của b
    d = [[0] * (n + 2) for _ in range(m + 2)]
    for i in range(2, m + 2):
        hang = d[i]
        tren = d[i - 1]
        cach = d[i - 2]
        x = a[i - 2]
        for j in range(2, n + 2):
            tot = max(tren[j], hang[j - 1])
            if x == b[j - 2]:
                tot = max(tot, cach[j - 2] + 1)
            hang[j] = tot
    return d[m + 1][n + 1]


m, n = map(int, input().split())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
print(dai_nhat(m, n, a, b))
''', '''
Bài này gần giống bài dãy con chung dài nhất. Gọi d[i][j] là đáp án khi chỉ dùng i số đầu của A và j số đầu của B.
Có thể bỏ số cuối của một trong hai dãy: d[i][j] không nhỏ hơn d[i - 1][j] và d[i][j - 1].
Nếu A_i bằng B_j thì có thể ghép hai số này. Khi đó không được dùng số đứng ngay trước ở cả hai dãy, nên d[i][j] = d[i - 2][j - 2] + 1. Thêm sẵn một hàng và một cột số 0 ở đầu bảng để khỏi xét riêng trường hợp i = 1 hoặc j = 1.
''', ['4 5\n4 9 2 4\n1 9 7 3 4', '3 3\n5 5 5\n5 5 5'], _chung, _chung2,
    an=[('1 1\n1000\n1000', 'Mỗi dãy chỉ có một số.'), ('3 2\n1 2 3\n7 8', 'Hai dãy không có số nào chung.'), ('4 4\n1 2 3 4\n1 2 3 4', 'Hai dãy giống nhau nhưng không được chọn hai số liền nhau.')],
    lon=[(['500 500\n', R(3, 500, 1, 3), '\n', R(4, 500, 1, 3)], 'M = N = 500.'), (['500 499\n', R(5, 500, 1, 1000), '\n', R(6, 499, 1, 1000)], 'Các số ít khi trùng nhau.')])


# ---------------------------------------------------------------- Ổn định
def _on(r):
    n = r.randint(1, 6)
    canh = [tuple(r.randint(1, n) for _ in range(2)) for _ in range(r.randint(1, 13))]
    return '\n'.join([f'{n} {len(canh)} {r.randint(1, n)}', *(f'{u} {v}' for u, v in canh)])


def _on2(t):
    (n, _, s), *canh = dong(t)
    noi = {tuple(x) for x in canh}
    dem, lop, da = 0, {s: 1}, {s}
    while lop:
        moi = {v: sum(c for u, c in lop.items() if (u, v) in noi) for v in range(1, n + 1) if v not in da}
        lop = {v: c for v, c in moi.items() if c}
        da |= set(lop)
        dem += sum(c > 1 for c in lop.values())
    return dem


bai('voi10-b', 4, 'BFS và đếm số đường đi ngắn nhất', '''
Mạng có N máy và M đường truyền một chiều, đường (u, v) chuyển tin từ máy u tới máy v. Tin từ máy chủ S luôn được gửi tới mỗi máy theo lộ trình đi qua ít đường truyền nhất.
Một máy là ổn định nếu có ít nhất hai lộ trình ngắn nhất khác nhau từ S tới máy đó. Hai lộ trình khác nhau khi dãy các máy đi qua khác nhau. Hãy đếm số máy ổn định.
Vào: dòng đầu gồm ba số N, M, S; M dòng sau, mỗi dòng là u và v của một đường truyền. Một đường truyền có thể được ghi nhiều lần, cũng có thể có u = v.
Ra: số máy ổn định.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ M ≤ 50000. Các máy đánh số từ 1 tới N.
''', '''
import sys

doc = sys.stdin.readline
n, m, s = map(int, doc().split())
# Dùng tập hợp để bỏ các đường truyền ghi lặp lại
ke = [set() for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, doc().split())
    ke[u].add(v)
xa = [-1] * (n + 1)
xa[s] = 0
# so_duong[v]: số lộ trình ngắn nhất tới v, đếm tới 2 là đủ
so_duong = [0] * (n + 1)
so_duong[s] = 1
hang_doi = [s]
for u in hang_doi:
    for v in ke[u]:
        if xa[v] == -1:
            xa[v] = xa[u] + 1
            hang_doi.append(v)
        if xa[v] == xa[u] + 1:
            so_duong[v] = min(2, so_duong[v] + so_duong[u])
print(so_duong.count(2))
''', '''
Loang từ S bằng BFS để biết mỗi máy cách S bao nhiêu đường truyền.
Lộ trình ngắn nhất tới v luôn đi qua một máy u có khoảng cách nhỏ hơn đúng 1 rồi theo đường truyền (u, v). Vậy số lộ trình ngắn nhất tới v bằng tổng số lộ trình ngắn nhất tới các máy u như thế.
Tính ngay trong lúc loang: khi xét đường truyền (u, v) mà khoảng cách của v bằng khoảng cách của u cộng 1 thì cộng số lộ trình của u vào v. Số lộ trình có thể rất lớn, chỉ cần đếm tới 2. Nhớ bỏ các đường truyền ghi lặp lại.
''', ['5 6 1\n1 2\n1 3\n2 4\n3 4\n4 5\n1 5', '3 4 1\n1 2\n1 2\n2 3\n3 3'], _on, _on2,
    an=[('1 1 1\n1 1', 'Mạng chỉ có một máy.'), ('4 3 2\n1 2\n3 4\n4 3', 'Từ S không tới được máy nào khác.')],
    lon=[(['10000 50000 1\n', T(3, 10000, 0), '\n', L(4, 40001, [1, 10000], [1, 10000])], 'N và M lớn nhất.'),
         (['10000 49995 1\n', T(5, 10000, 1), '\n', T(6, 10000, 2), '\n', T(7, 10000, 2), '\n', T(8, 10000, 3), '\n', T(9, 10000, 1)], 'Mạng rất dài, có đường truyền ghi lặp lại.')])


# ---------------------------------------------------------------- Mã số thuế
CHU_SO = '0123456789abcdefghijklmnopqrstuvwxyz'


def _doi(x):
    return (_doi(x // 36) if x > 35 else '') + CHU_SO[x % 36]


def _nhom(n, moc, p):
    duoi, tren = ([1, *moc, 36][(p - 1) // 2 + i] for i in (0, 1))
    return [x for x in range(1, n + 1) if duoi <= CHU_SO.index(max(_doi(x))) < tren]


def _thue(r):
    while True:
        n, k = r.choice([r.randint(1, 40), r.randint(30, 3000)]), r.randint(1, 4)
        moc = sorted(r.sample(range(2, 36), k))
        p = r.randint(1, 2 * k + 2)
        nhom = _nhom(n, moc, p)
        if nhom:
            return f"{n} {k} {p} {r.randint(1, len(nhom))}\n{' '.join(map(str, moc))}"


def _thue2(t):
    n, _, p, q, *moc = so(t)
    nhom = _nhom(n, moc, p)
    return _doi(nhom[q - 1] if p % 2 else nhom[-q])


bai('voi10-c', 5, 'Đếm theo chữ số và tìm kiếm nhị phân', '''
Mã số thuế của N người là các số từ 1 tới N viết trong hệ cơ số 36. Hệ này dùng các chữ số từ 0 tới 9 rồi tới các chữ cái a, b, ..., z, trong đó a có giá trị 10, b có giá trị 11, ..., z có giá trị 35.
Các mã được chia thành K + 1 nhóm theo chữ số có giá trị lớn nhất trong mã, dựa vào K mốc C_1 < C_2 < ... < C_K. Nhóm 1 gồm các mã có chữ số lớn nhất nhỏ hơn C_1. Nhóm j gồm các mã có chữ số lớn nhất từ C_(j-1) tới C_j - 1. Nhóm K + 1 gồm các mã còn lại.
Nhóm j do hai phòng mang số 2j - 1 và 2j phụ trách. Phòng số lẻ nhận hồ sơ lần lượt từ mã nhỏ nhất của nhóm trở lên, phòng số chẵn nhận lần lượt từ mã lớn nhất của nhóm trở xuống.
Hỏi hồ sơ thứ Q mà phòng số P nhận có mã là gì?
Vào: dòng đầu gồm bốn số N, K, P, Q; dòng hai là K mốc theo thứ tự tăng dần.
Ra: mã số thuế tìm được, viết bằng chữ thường.
Giới hạn: 1 ≤ N ≤ 10^15, 1 ≤ K ≤ 10, 2 ≤ C_i ≤ 35, 1 ≤ P ≤ 22, Q ≥ 1. Có phòng số P, và nhóm của phòng này có ít nhất Q mã.
''', '''
def dem(x, c):
    """Đếm các số từ 0 tới x có mọi chữ số trong hệ cơ số 36 đều nhỏ hơn c."""
    chu_so = []
    while x > 0:
        chu_so.append(x % 36)
        x //= 36
    tong = 0
    for i in range(len(chu_so) - 1, -1, -1):
        # Đặt ở đây một chữ số nhỏ hơn thì i chữ số sau được chọn tùy ý
        tong += min(chu_so[i], c) * c ** i
        if chu_so[i] >= c:
            return tong
    return tong + 1


n, k, p, q = map(int, input().split())
c = [1] + list(map(int, input().split())) + [36]
nhom = (p + 1) // 2
duoi = c[nhom - 1]
tren = c[nhom]
thu = q
if p % 2 == 0:
    thu = dem(n, tren) - dem(n, duoi) - q + 1
# Tìm số nhỏ nhất mà từ 1 tới số đó có đủ thu mã của nhóm
thap = 1
cao = n
while thap < cao:
    giua = (thap + cao) // 2
    if dem(giua, tren) - dem(giua, duoi) >= thu:
        cao = giua
    else:
        thap = giua + 1
ma = ''
while thap > 0:
    ma = '0123456789abcdefghijklmnopqrstuvwxyz'[thap % 36] + ma
    thap //= 36
print(ma)
''', '''
Trước hết hãy viết hàm đếm các số từ 0 tới x mà mọi chữ số trong hệ cơ số 36 đều nhỏ hơn c.
Đi từ chữ số cao nhất của x xuống: nếu đặt một chữ số nhỏ hơn chữ số của x thì các chữ số sau được chọn tùy ý, mỗi vị trí có c cách. Nếu chữ số của x đã từ c trở lên thì dừng lại.
Số mã của một nhóm trong khoảng từ 1 tới x bằng hiệu của hai lần đếm với hai mốc liền nhau. Hiệu này không giảm khi x tăng, nên tìm kiếm nhị phân được số nhỏ nhất có đủ thứ tự cần tìm. Với phòng số chẵn, hồ sơ thứ Q tính từ lớn xuống là mã đứng thứ (số mã của nhóm - Q + 1) tính từ nhỏ lên.
''', ['50 2 3 4\n10 20', '50 2 4 4\n10 20', '1000 1 3 100\n30'], _thue, _thue2,
    an=[('1 1 1 1\n2', 'Chỉ có một người.'), ('36 1 4 1\n35', 'Nhóm sau cùng chỉ có một mã.')],
    lon=[('1000000000000000 10 22 123456789012\n2 5 8 11 14 17 20 25 30 35', 'N = 10^15: phải đếm bằng công thức.'), ('999999999999999 3 2 1000\n2 10 35', 'Nhóm chỉ gồm các mã viết bằng chữ số 0 và 1.'), ('1000000000000000 2 3 777777777\n7 21', 'Phòng số lẻ, số thứ tự rất lớn.')],
    ten={'P': 'dong[0][2]', 'Q': 'dong[0][3]', 'C': 'dong[1]'})
