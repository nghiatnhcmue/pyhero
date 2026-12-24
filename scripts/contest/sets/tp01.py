"""Đề ôn thi cấp Thành phố số 1."""
from itertools import combinations

from kit import B, E, M, R, T, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Số nguyên tố may mắn
def _nguyen_to(x):
    return x > 1 and all(x % d for d in range(2, int(x ** 0.5) + 1))


def _may_man(r):
    a, b = sorted(r.randint(1, r.choice([12, 60, 300])) for _ in range(2))
    return f'{a} {b}'


def _may_man2(t):
    a, b = so(t)
    return sum(_nguyen_to(x) and _nguyen_to(sum(map(int, str(x)))) for x in range(a, b + 1))


bai('tp01-a', 4, 'Sàng số nguyên tố', '''
Một số nguyên tố được gọi là may mắn nếu tổng các chữ số của nó cũng là số nguyên tố. Ví dụ 23 là số nguyên tố may mắn vì 2 + 3 = 5, còn 13 thì không vì 1 + 3 = 4.
Hãy đếm các số nguyên tố may mắn trong đoạn từ A tới B, kể cả A và B.
Vào: một dòng gồm hai số A và B.
Ra: số lượng số nguyên tố may mắn.
Giới hạn: 1 ≤ A ≤ B ≤ 10^6.
''', '''
a, b = map(int, input().split())
nguyen_to = [True] * (b + 1)
nguyen_to[0] = nguyen_to[1] = False
i = 2
while i * i <= b:
    if nguyen_to[i]:
        for j in range(i * i, b + 1, i):
            nguyen_to[j] = False
    i += 1
dem = 0
for x in range(a, b + 1):
    if nguyen_to[x]:
        tong = sum(int(c) for c in str(x))
        if nguyen_to[tong]:
            dem += 1
print(dem)
''', '''
Với B nhỏ, kiểm tra từng số bằng cách thử chia là đủ.
Với B tới 10^6 thì sàng một lần để biết mọi số nguyên tố không vượt quá B, sau đó mỗi số chỉ cần tra bảng.
Tổng các chữ số của một số không lớn hơn chính số đó, nên tra tổng trong cùng bảng sàng được. Duyệt từ A tới B, số nào nguyên tố và có tổng chữ số nguyên tố thì đếm.
''', ['10 30', '1 5'], _may_man, _may_man2,
    an=[('1 1', 'Số 1 không phải số nguyên tố.'), ('13 13', '13 nguyên tố nhưng 1 + 3 = 4.'), ('23 23', 'Đoạn chỉ có một số.')],
    lon=[('1 1000', 'B = 1000, thử chia từng số vẫn kịp.'), ('900000 1000000', 'Số lớn: thử chia từng số sẽ quá giờ.'),
         ('1 1000000', 'Đoạn dài nhất. Hãy sàng một lần rồi tra bảng.')],
    phan=(60, 'B ≤ 1000', lambda t: so(t)[1] <= 1000))


# ---------------------------------------------------------------- Bài 2. Đọc sách
def _sach(r):
    n = r.randint(1, 10)
    return f"{n} {r.randint(1, 40)}\n{' '.join(str(r.randint(1, 15)) for _ in range(n))}"


def _sach2(t):
    n, tg, *a = so(t)
    return max((j - i for i in range(n) for j in range(i + 1, n + 1) if sum(a[i:j]) <= tg), default=0)


bai('tp01-b', 4, 'Cửa sổ trượt', '''
Một cuốn sách có N chương, chương thứ i đọc hết A_i phút. Bạn Lan có T phút và muốn đọc một số chương liền nhau. Lan được chọn chương bắt đầu, đọc theo thứ tự trong sách, và chỉ mở một chương khi còn đủ thời gian đọc hết chương đó.
Lan đọc được nhiều nhất bao nhiêu chương?
Vào: dòng đầu là N và T; dòng hai là N số của dãy A.
Ra: số chương nhiều nhất, là 0 nếu không đọc được chương nào.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ T ≤ 10^9, 1 ≤ A_i ≤ 10^4.
''', '''
n, t = map(int, input().split())
a = list(map(int, input().split()))
dau = 0
tong = 0
nhieu_nhat = 0
for cuoi in range(n):
    tong += a[cuoi]
    while tong > t:
        tong -= a[dau]
        dau += 1
    nhieu_nhat = max(nhieu_nhat, cuoi - dau + 1)
print(nhieu_nhat)
''', '''
Cách dễ nghĩ nhất là thử mọi chương bắt đầu rồi cộng dần cho tới khi hết giờ.
Khi dời chương bắt đầu sang phải một bước, chương kết thúc không bao giờ phải lùi lại, nên không cần cộng lại từ đầu.
Giữ một cửa sổ các chương liền nhau: thêm chương mới vào bên phải, tổng vượt T thì bỏ bớt chương bên trái. Mỗi chương vào và ra cửa sổ nhiều nhất một lần nên chỉ cần khoảng 2N bước.
''', ['5 10\n4 3 2 6 5', '3 5\n7 6 9'], _sach, _sach2,
    an=[('1 5\n5', 'Thời gian vừa đúng bằng tổng.'), ('3 1\n2 1 1', 'Chỉ có 1 phút.'), ('4 100\n1 2 3 4', 'Đọc hết cả cuốn.')],
    lon=[(['1000 50000\n', R(3, 1000, 1, 10000)], 'N = 1000.'), (['100000 25000000\n', R(5, 100000, 1, 10000)], 'Cộng lại từ đầu với mỗi chương bắt đầu sẽ quá giờ.'),
         (['100000 1000000000\n', R(6, 100000, 10000, 10000)], 'Đọc hết 100000 chương, tổng thời gian vừa đúng T.')],
    phan=(50, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))


# ---------------------------------------------------------------- Bài 3. Robot thu hoạch
def _vuon(r):
    m, n = r.randint(1, 5), r.randint(1, 5)
    return f'{m} {n}\n' + '\n'.join(' '.join(str(r.randint(-9, 9)) for _ in range(n)) for _ in range(m))


def _vuon2(t):
    (m, n), *a = dong(t)
    tot = None
    # Chọn những bước nào trong m + n - 2 bước là bước đi xuống
    for xuong in combinations(range(m + n - 2), m - 1):
        i = j = 0
        tong = a[0][0]
        for buoc in range(m + n - 2):
            if buoc in xuong:
                i += 1
            else:
                j += 1
            tong += a[i][j]
        tot = tong if tot is None else max(tot, tong)
    return tot


bai('tp01-c', 5, 'Quy hoạch động trên bảng', '''
Khu vườn là một bảng gồm M hàng, N cột. Robot đi vào ô ở hàng i, cột j thì được A_ij điểm, số âm nghĩa là bị trừ điểm. Robot xuất phát ở ô góc trên bên trái, mỗi bước sang ô bên phải hoặc xuống ô bên dưới, và dừng ở ô góc dưới bên phải. Điểm của ô xuất phát và ô cuối cùng cũng được tính.
Tổng điểm lớn nhất robot nhận được là bao nhiêu?
Vào: dòng đầu là M và N; M dòng sau, mỗi dòng N số của bảng A.
Ra: tổng điểm lớn nhất.
Giới hạn: 1 ≤ M, N ≤ 300, |A_ij| ≤ 1000.
''', '''
m, n = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(m)]
# f[i][j]: tổng điểm lớn nhất khi robot vừa tới ô (i, j)
f = [[0] * n for _ in range(m)]
for i in range(m):
    for j in range(n):
        if i == 0 and j == 0:
            truoc = 0
        elif i == 0:
            truoc = f[0][j - 1]
        elif j == 0:
            truoc = f[i - 1][0]
        else:
            truoc = max(f[i - 1][j], f[i][j - 1])
        f[i][j] = truoc + a[i][j]
print(f[m - 1][n - 1])
''', '''
Bảng nhỏ thì thử mọi đường đi bằng đệ quy. Bảng 300 × 300 có quá nhiều đường đi.
Robot chỉ tới được một ô từ ô bên trên hoặc ô bên trái. Biết tổng tốt nhất ở hai ô đó thì biết tổng tốt nhất ở ô này.
Gọi f[i][j] là tổng lớn nhất khi tới ô (i, j) thì f[i][j] = max(f[i-1][j], f[i][j-1]) + A_ij. Hàng đầu và cột đầu chỉ có một đường đi. Đáp án là f ở ô góc dưới bên phải.
''', ['3 3\n1 2 3\n4 -5 6\n7 8 9', '1 4\n5 -2 -3 1'], _vuon, _vuon2,
    an=[('1 1\n-7', 'Chỉ có một ô và ô đó bị trừ điểm.'), ('4 1\n-1\n-2\n3\n-4', 'Chỉ có một cột nên chỉ có một đường đi.')],
    lon=[(['8 8\n', B(4, 8, 8, -1000, 1000)], 'Bảng 8 × 8.'), (['300 300\n', B(9, 300, 300, -1000, 1000)], 'Bảng 300 × 300: thử mọi đường đi sẽ không bao giờ xong.'),
         (['300 300\n', B(2, 300, 300, -1000, -1)], 'Mọi ô đều bị trừ điểm.')],
    phan=(50, 'M, N ≤ 8', lambda t: max(so(t)[:2]) <= 8))


# ---------------------------------------------------------------- Bài 4. Khu dân cư
def _khu(r):
    n = r.randint(1, 9)
    canh = [sorted(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, n))] if n > 1 else []
    return f'{n} {len(canh)}' + ''.join(f'\n{u} {v}' for u, v in canh)


def _khu2(t):
    (n, _), *canh = dong(t)
    nhom = list(range(n + 1))
    for u, v in canh:
        nhom = [nhom[u] if x == nhom[v] else x for x in nhom]
    dem = [nhom[1:].count(x) for x in set(nhom[1:])]
    return f'{len(dem)} {max(dem)}'


bai('tp01-d', 5, 'Duyệt đồ thị, thành phần liên thông', '''
Một xã có N hộ dân và M con đường, mỗi con đường nối hai hộ và đi được cả hai chiều. Hai hộ thuộc cùng một khu dân cư nếu đi được từ hộ này tới hộ kia, có thể qua các hộ khác.
Hãy cho biết xã có bao nhiêu khu dân cư và khu đông nhất có bao nhiêu hộ.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng gồm hai số u v là hai hộ có đường nối. Các hộ đánh số từ 1 tới N.
Ra: hai số trên một dòng: số khu dân cư và số hộ của khu đông nhất.
Giới hạn: 1 ≤ N ≤ 10000, 0 ≤ M ≤ 20000.
''', '''
n, m = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)
da_tham = [False] * (n + 1)
so_khu = 0
dong_nhat = 0
for s in range(1, n + 1):
    if da_tham[s]:
        continue
    so_khu += 1
    so_ho = 0
    da_tham[s] = True
    cho_xet = [s]
    while cho_xet:
        u = cho_xet.pop()
        so_ho += 1
        for v in ke[u]:
            if not da_tham[v]:
                da_tham[v] = True
                cho_xet.append(v)
    dong_nhat = max(dong_nhat, so_ho)
print(so_khu, dong_nhat)
''', '''
Coi mỗi hộ là một đỉnh, mỗi con đường là một cạnh. Mỗi khu dân cư là một nhóm đỉnh đi tới được nhau.
Từ một hộ chưa thăm, đi thăm mọi hộ tới được thì biết trọn một khu. Còn hộ chưa thăm thì còn khu mới.
Lưu danh sách hộ kề của từng hộ, thăm bằng ngăn xếp hoặc hàng đợi và đếm số hộ mỗi lần thăm. Mỗi hộ thăm một lần, mỗi đường xét hai lần. Dùng đệ quy thì phải tăng giới hạn độ sâu vì một khu có thể kéo dài 10000 hộ.
''', ['6 4\n1 2\n2 3\n4 5\n1 3', '3 0'], _khu, _khu2,
    an=[('1 0', 'Xã chỉ có một hộ.'), ('4 3\n1 2\n3 4\n2 3', 'Mọi hộ thuộc cùng một khu.')],
    lon=[(['100 80\n', E(3, 100, 80)], 'N = 100.'), (['10000 9999\n', T(5, 10000, 1)], 'Các hộ nối thành một hàng dài 10000 hộ: đệ quy thường sẽ quá sâu.'),
         (['10000 20000\n', E(8, 10000, 20000)], 'N = 10000, M = 20000.'), (['10000 6000\n', E(6, 10000, 6000)], 'Có nhiều khu nhỏ.')],
    phan=(50, 'N ≤ 100', lambda t: so(t)[0] <= 100))


# ---------------------------------------------------------------- Bài 5. Cảnh báo chi tiêu
def _chi(r):
    n, q = r.randint(1, 8), r.randint(1, 12)
    lenh = []
    for _ in range(q):
        if r.random() < 0.5:
            lenh.append(f'1 {r.randint(1, n)} {r.randint(1, 9)}')
        else:
            a, b = sorted(r.randint(1, n) for _ in range(2))
            lenh.append(f'2 {a} {b}')
    return f'{n} {q} {r.randint(1, 15)}\n' + '\n'.join(lenh)


def _chi2(t):
    (n, _, h), *lenh = dong(t)
    a, dem = [0] * (n + 1), 0
    for loai, u, v in lenh:
        if loai == 1:
            a[u] += v
        else:
            dem += sum(a[u:v + 1]) > h
    return dem


bai('tp01-e', 5, 'Cây chỉ số nhị phân (Fenwick)', '''
Cửa hàng ghi sổ chi tiêu của N ngày, lúc đầu ngày nào cũng ghi 0. Có Q thao tác làm lần lượt, mỗi thao tác thuộc một trong hai loại:
1 i x: ghi thêm vào ngày i một khoản chi x nghìn đồng.
2 l r: tính tổng tiền chi từ ngày l tới ngày r. Tổng lớn hơn H nghìn đồng thì có một lần cảnh báo.
Hãy đếm số lần cảnh báo.
Vào: dòng đầu là N, Q và H; Q dòng sau, mỗi dòng là một thao tác.
Ra: số lần cảnh báo.
Giới hạn: 1 ≤ N, Q ≤ 50000, 1 ≤ H ≤ 10^9, 1 ≤ x ≤ 1000, 1 ≤ l ≤ r ≤ N.
''', '''
import sys

doc = sys.stdin.readline
n, q, h = map(int, doc().split())
# cay[p] giữ tổng tiền của một nhóm ngày kết thúc tại ngày p
cay = [0] * (n + 1)


def them(p, x):
    while p <= n:
        cay[p] += x
        p += p & -p


def tong_dau(p):
    """Tổng tiền chi từ ngày 1 tới ngày p."""
    tong = 0
    while p > 0:
        tong += cay[p]
        p -= p & -p
    return tong


canh_bao = 0
for _ in range(q):
    loai, u, v = map(int, doc().split())
    if loai == 1:
        them(u, v)
    elif tong_dau(v) - tong_dau(u - 1) > h:
        canh_bao += 1
print(canh_bao)
''', '''
Cách trực tiếp là lưu tiền từng ngày, mỗi lần kiểm tra thì cộng từ ngày l tới ngày r. Cách này đúng nhưng chậm khi có nhiều lần kiểm tra trên đoạn dài.
Dùng mảng tổng cộng dồn thì kiểm tra nhanh, nhưng mỗi lần ghi thêm lại phải sửa cả mảng. Cần một cấu trúc mà cả hai việc đều nhanh.
Cây Fenwick làm mỗi việc trong khoảng log N bước: ghi thêm ở ngày p thì đi lên theo p += p & -p, tính tổng từ ngày 1 tới p thì đi xuống theo p -= p & -p. Tổng từ l tới r là tổng đầu của r trừ tổng đầu của l - 1.
''', ['5 5 10\n1 2 7\n2 1 5\n1 4 6\n2 2 4\n2 3 5', '3 2 1\n2 1 3\n1 1 5'], _chi, _chi2,
    an=[('1 3 5\n1 1 5\n2 1 1\n2 1 1', 'Tổng đúng bằng H thì chưa cảnh báo.'), ('4 1 1\n2 2 3', 'Chưa ghi khoản chi nào.')],
    lon=[(['1000 1000 40000\n', M(4, 1000, ['1', [1, 1000], [1, 1000]], ['2', 1000])], 'N = 1000, Q = 1000.'),
         (['50000 50000 1500000\n', M(7, 50000, ['1', [1, 50000], [1, 1000]], ['2', 50000], ['2', 50000])], 'Cộng từng ngày trong mỗi lần kiểm tra sẽ quá giờ.'),
         (['50000 50000 1000000000\n', M(9, 50000, ['1', [1, 50000], [1, 1000]], ['2', 50000])], 'H lớn nhất nên không có cảnh báo nào.')],
    phan=(40, 'N, Q ≤ 1000', lambda t: max(so(t)[:2]) <= 1000),
    ten={'x': '[d[2] for d in dong[1:] if d[0] == 1]', 'l': '[d[1] for d in dong[1:] if d[0] == 2]', 'r': '[d[2] for d in dong[1:] if d[0] == 2]'})
