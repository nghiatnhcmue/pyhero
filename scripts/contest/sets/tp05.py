"""Đề ôn thi cấp Thành phố số 5."""
from fractions import Fraction
from functools import cache
from itertools import combinations

from kit import E, I, R, T, X, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Cộng phân số
def _phan_so(r):
    n = r.randint(1, 5)
    return f'{n}\n' + '\n'.join(f'{r.randint(1, 12)} {r.randint(1, 12)}' for _ in range(n))


def _phan_so2(t):
    return str(sum(Fraction(a, b) for a, b in dong(t)[1:]))


bai('tp05-a', 4, 'Ước chung lớn nhất, rút gọn phân số', '''
Cho N phân số, phân số thứ i có tử số A_i và mẫu số B_i. Hãy tính tổng của N phân số và viết kết quả ở dạng phân số tối giản.
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm hai số A_i và B_i.
Ra: phân số tối giản viết dạng p/q. Nếu tổng là số nguyên thì chỉ in số nguyên đó.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ A_i, B_i ≤ 1000.
''', '''
from math import gcd

n = int(input())
tu, mau = 0, 1
for _ in range(n):
    a, b = map(int, input().split())
    # Quy đồng rồi cộng, sau đó rút gọn ngay để các số không phình to
    tu = tu * b + a * mau
    mau = mau * b
    u = gcd(tu, mau)
    tu //= u
    mau //= u
if mau == 1:
    print(tu)
else:
    print(f'{tu}/{mau}')
''', '''
Hai phân số a/b và c/d có tổng là (a*d + c*b) / (b*d). Cộng dần từng phân số vào tổng đang có.
Đừng dùng phép chia số thực vì kết quả sẽ bị làm tròn, không viết lại được thành phân số.
Chia cả tử và mẫu cho ước chung lớn nhất của chúng thì được phân số tối giản. Rút gọn sau mỗi lần cộng thì các số luôn nhỏ nhất có thể. Mẫu bằng 1 nghĩa là tổng là số nguyên.
''', ['3\n1 2\n1 3\n1 4', '2\n3 4\n5 4'], _phan_so, _phan_so2,
    an=[('1\n6 8', 'Một phân số chưa tối giản.'), ('1\n1 1', 'Kết quả là số nguyên.'), ('2\n1000 1\n1 1000', 'Tử và mẫu lớn nhất.')],
    lon=[(['200\n', I(3, 200, 801, 1, [997, 1000])], '200 phân số có mẫu số lớn.'),
         (['200\n', X(100, '1 997\n996 997', '\n')], 'Tổng của 200 phân số là số nguyên.')],
    phan=(60, 'N ≤ 2', lambda t: so(t)[0] <= 2))


# ---------------------------------------------------------------- Bài 2. Xếp sách vào thùng
def _sach(r):
    n = r.randint(1, 9)
    return f"{n} {r.randint(1, n)}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}"


def _sach2(t):
    n, k, *a = so(t)
    return min(max(sum(a[i:j]) for i, j in zip((0, *cat), (*cat, n))) for cat in combinations(range(1, n), k - 1))


bai('tp05-b', 4, 'Tìm kiếm nhị phân theo đáp án', '''
Thư viện chuyển nhà, có N cuốn sách đang đứng thành hàng trên kệ, cuốn thứ i nặng A_i gam. Người ta xếp tất cả sách vào K thùng. Để giữ thứ tự, mỗi thùng chứa một đoạn các cuốn đứng liền nhau trên kệ, thùng nào cũng có ít nhất một cuốn.
Hãy tìm cách xếp để thùng nặng nhất nhẹ nhất có thể.
Vào: dòng đầu là N và K; dòng hai là N số của dãy A.
Ra: khối lượng của thùng nặng nhất trong cách xếp tốt nhất.
Giới hạn: 1 ≤ K ≤ N ≤ 50000, 1 ≤ A_i ≤ 10^4.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))


def so_thung(suc_chua):
    """Số thùng ít nhất nếu mỗi thùng chứa được không quá suc_chua gam."""
    thung = 1
    tong = 0
    for x in a:
        if tong + x > suc_chua:
            thung += 1
            tong = 0
        tong += x
    return thung


thap = max(a)
cao = sum(a)
while thap < cao:
    giua = (thap + cao) // 2
    if so_thung(giua) <= k:
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Thử đặt câu hỏi ngược lại: nếu mỗi thùng chỉ chứa được M gam thì cần ít nhất mấy thùng?
Câu hỏi này dễ: xếp lần lượt, cuốn tiếp theo làm quá M thì mở thùng mới.
M càng lớn thì cần càng ít thùng, nên tìm kiếm nhị phân M nhỏ nhất mà số thùng cần dùng không quá K. M nằm trong khoảng từ cuốn nặng nhất tới tổng tất cả. Cần ít thùng hơn K cũng được, vì có thể tách bớt sách sang thùng khác mà thùng nặng nhất không nặng thêm.
''', ['5 3\n4 2 6 3 5', '4 1\n1 2 3 4'], _sach, _sach2,
    an=[('1 1\n7', 'Chỉ có một cuốn.'), ('4 4\n5 9 2 7', 'Mỗi cuốn một thùng.')],
    lon=[(['100 7\n', R(3, 100, 1, 10000)], 'N = 100.'), (['50000 700\n', R(4, 49999, 1, 9999), ' 10000'], 'Thử tăng M từng gam một sẽ quá giờ.'),
         (['50000 3\n', R(5, 50000, 1, 10)], 'Ít thùng, nhiều sách nhẹ.')],
    phan=(50, 'N ≤ 100', lambda t: so(t)[0] <= 100))


# ---------------------------------------------------------------- Bài 3. Trả tiền
def _tien(r):
    if r.random() < 0.25:
        return f"8 {r.randint(500, 900)}\n{' '.join(map(str, r.sample(range(1, 9), 8)))}"
    n = r.randint(1, 4)
    return f"{n} {r.randint(1, 30)}\n{' '.join(map(str, r.sample(range(1, 11), n)))}"


def _tien2(t):
    _, s, *c = so(t)

    @cache
    def cach(i, con):
        return int(con == 0) if i == len(c) else sum(cach(i + 1, x) for x in range(con, -1, -c[i]))
    return cach(0, s) % (10 ** 9 + 7)


bai('tp05-c', 5, 'Quy hoạch động đếm số cách', '''
Ngân hàng phát hành N loại tiền có mệnh giá khác nhau, loại thứ i có mệnh giá C_i đồng, mỗi loại có rất nhiều tờ. Hai cách trả tiền được coi là khác nhau nếu có ít nhất một loại tiền mà số tờ dùng khác nhau. Thứ tự đưa tiền không quan trọng.
Hỏi có bao nhiêu cách trả đúng S đồng?
Vào: dòng đầu là N và S; dòng hai là N số của dãy C.
Ra: phần dư của số cách khi chia cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ S ≤ 10000, 1 ≤ C_i ≤ 10000.
''', '''
n, s = map(int, input().split())
c = list(map(int, input().split()))
MOD = 10 ** 9 + 7
# cach[v]: số cách trả đúng v đồng bằng những loại tiền đã xét
cach = [0] * (s + 1)
cach[0] = 1
for x in c:
    for v in range(x, s + 1):
        cach[v] = (cach[v] + cach[v - x]) % MOD
print(cach[s])
''', '''
Với hai hoặc ba loại tiền, có thể dùng vòng lặp thử số tờ của từng loại.
Để không đếm trùng những cách chỉ khác thứ tự, hãy xét lần lượt từng loại tiền: các cách chỉ dùng loại 1, rồi các cách dùng loại 1 và 2, cứ thế.
Gọi cach[v] là số cách trả v đồng bằng các loại đã xét. Khi thêm loại mệnh giá x, mỗi cách trả v - x đồng cho thêm một cách trả v đồng: cach[v] += cach[v - x], với v tăng dần. Vòng lặp theo loại tiền phải nằm ngoài, vòng lặp theo v nằm trong.
''', ['3 5\n1 2 5', '2 7\n4 6'], _tien, _tien2,
    an=[('1 1\n1', 'Chỉ có một cách.'), ('2 3\n10000 3', 'Có mệnh giá lớn hơn số tiền cần trả.'), ('3 100\n1 5 10', 'S = 100.')],
    lon=[(['50 10000\n', ' '.join(map(str, range(1, 51)))], '50 loại tiền: thử số tờ từng loại sẽ không bao giờ xong.'),
         (['50 9999\n', ' '.join(map(str, range(2, 101, 2)))], 'Mệnh giá nào cũng chẵn mà số tiền lẻ.')],
    phan=(50, 'S ≤ 100', lambda t: so(t)[1] <= 100))


# ---------------------------------------------------------------- Bài 4. Ba điểm thẳng hàng
def _diem(r):
    k = r.randint(2, 4)
    o = [(x, y) for x in range(-k, k + 1) for y in range(-k, k + 1)]
    p = r.sample(o, r.randint(1, min(9, len(o))))
    return f'{len(p)}\n' + '\n'.join(f'{x} {y}' for x, y in p)


def _diem2(t):
    return sum((b[0] - a[0]) * (c[1] - a[1]) == (b[1] - a[1]) * (c[0] - a[0]) for a, b, c in combinations(dong(t)[1:], 3))


bai('tp05-d', 5, 'Hình học tọa độ, đếm bằng từ điển', '''
Trên mặt phẳng tọa độ có N điểm khác nhau. Hãy đếm số cách chọn ra ba điểm cùng nằm trên một đường thẳng. Thứ tự chọn không quan trọng.
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm hai số nguyên x y là tọa độ một điểm.
Ra: số bộ ba điểm thẳng hàng.
Giới hạn: 1 ≤ N ≤ 500, |x|, |y| ≤ 10^6.
''', '''
from math import gcd

n = int(input())
diem = [tuple(map(int, input().split())) for _ in range(n)]
dem = 0
for i in range(n):
    x0, y0 = diem[i]
    # huong[h]: số điểm đứng sau điểm i và nằm theo hướng h nhìn từ điểm i
    huong = {}
    for x, y in diem[i + 1:]:
        dx = x - x0
        dy = y - y0
        u = gcd(dx, dy)
        # Hai hướng ngược nhau cùng một đường thẳng nên đưa về cùng một cách viết
        if dx < 0 or (dx == 0 and dy < 0):
            u = -u
        h = (dx // u, dy // u)
        da_co = huong.get(h, 0)
        dem += da_co
        huong[h] = da_co + 1
print(dem)
''', '''
Ba điểm A, B, C thẳng hàng khi (xB - xA) * (yC - yA) = (yB - yA) * (xC - xA). Dùng ba vòng lặp thì N = 500 có hơn 20 triệu bộ ba.
Cố định điểm đứng đầu của bộ ba. Hai điểm còn lại phải nằm trên cùng một đường thẳng đi qua điểm này.
Với mỗi điểm i, viết hướng tới từng điểm đứng sau dưới dạng (dx, dy) đã chia cho ước chung lớn nhất và thống nhất dấu. Dùng từ điển đếm số điểm theo từng hướng: gặp một hướng đã có k điểm thì có thêm k bộ ba. Tổng cộng khoảng N * N / 2 bước.
''', ['5\n0 0\n1 1\n2 2\n3 0\n4 0', '4\n0 0\n1 0\n0 1\n1 1'], _diem, _diem2,
    an=[('1\n5 5', 'Chưa đủ ba điểm.'), ('3\n0 1000000\n0 -1000000\n0 7', 'Đường thẳng đứng.'), ('3\n1000000 -3\n-1000000 -3\n2 -3', 'Đường nằm ngang.')],
    lon=[(['50\n', I(3, 50, -20, 1, [1, 4])], 'N = 50.'), (['500\n', I(5, 500, -250, 1, [1, 12])], 'Ba vòng lặp với 500 điểm sẽ quá giờ.'),
         (['500\n', I(6, 500, -1000000, 4007, [-1000000, 1000000])], 'Các điểm nằm rải rác.')],
    phan=(50, 'N ≤ 50', lambda t: so(t)[0] <= 50),
    ten={'x': '[d[0] for d in dong[1:]]', 'y': '[d[1] for d in dong[1:]]'})


# ---------------------------------------------------------------- Bài 5. Cầu hỏng
def _cau(r):
    n = r.randint(2, 7)
    cau = [r.sample(range(1, n + 1), 2) for _ in range(r.randint(1, 10))]
    s, t = r.sample(range(1, n + 1), 2)
    return f'{n} {len(cau)} {s} {t}\n' + '\n'.join(f'{u} {v}' for u, v in cau)


def _cau2(d):
    (n, m, s, t), *cau = dong(d)
    for hong in range(m + 1):
        toi = {s}
        for _ in range(n):
            toi |= {b for u, v in cau[hong:] for a, b in ((u, v), (v, u)) if a in toi}
        if t not in toi:
            return hong


bai('tp05-e', 5, 'Hợp nhất tập hợp, xử lý ngược thời gian', '''
Có N hòn đảo nối với nhau bằng M cây cầu đi được hai chiều, các cầu đánh số từ 1 tới M. Trong một cơn bão, các cây cầu hỏng lần lượt theo đúng thứ tự: cầu 1 hỏng trước, rồi tới cầu 2, cuối cùng là cầu M.
Hỏi sau khi cây cầu thứ mấy hỏng thì từ đảo S không còn đi tới đảo T được nữa?
Vào: dòng đầu là N, M, S và T; M dòng sau, dòng thứ i gồm hai số u v là hai đảo được cầu i nối. Các đảo đánh số từ 1 tới N, S khác T.
Ra: số thứ tự của cây cầu đó, hoặc 0 nếu trước cơn bão đã không đi được từ S tới T.
Giới hạn: 2 ≤ N ≤ 20000, 1 ≤ M ≤ 50000.
''', '''
import sys

doc = sys.stdin.readline
n, m, s, t = map(int, doc().split())
cau = [tuple(map(int, doc().split())) for _ in range(m)]
cha = list(range(n + 1))


def goc(x):
    """Đảo đại diện cho nhóm đảo đi được tới nhau có chứa x."""
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x


dap_an = 0
# Đi ngược thời gian: cầu hỏng sau cùng được dựng lại trước tiên
for i in range(m, 0, -1):
    u, v = cau[i - 1]
    cha[goc(u)] = goc(v)
    if goc(s) == goc(t):
        dap_an = i
        break
print(dap_an)
''', '''
Cách trực tiếp: sau mỗi cây cầu hỏng lại loang từ S xem còn tới T không. Cách này phải loang tới M lần nên chậm.
Việc bỏ bớt cạnh rất khó theo dõi, nhưng việc thêm cạnh thì dễ. Hãy xem cơn bão theo thứ tự ngược: lúc cuối không còn cầu nào, rồi dựng lại cầu M, cầu M - 1, ...
Dùng cấu trúc hợp nhất tập hợp: mỗi cây cầu dựng lại sẽ gộp hai nhóm đảo. Cây cầu i làm S và T vào chung một nhóm lần đầu tiên chính là cây cầu mà khi nó hỏng thì S và T bị cắt rời. Dựng lại hết mà vẫn khác nhóm thì in 0.
''', ['4 5 1 4\n1 2\n2 4\n1 3\n3 4\n2 3', '4 2 1 4\n1 2\n3 4'], _cau, _cau2,
    an=[('2 1 1 2\n2 1', 'Chỉ có một cây cầu.'), ('3 3 1 3\n1 3\n1 2\n2 3', 'Cầu nối thẳng hỏng trước nhưng còn đường vòng.')],
    lon=[(['500 500 1 500\n', T(3, 500, 3), '\n1 500'], 'N = 500, M = 500.'), (['20000 50000 1 20000\n', E(4, 20000, 30001), '\n', T(5, 20000, 2)], 'Loang lại sau mỗi cây cầu hỏng sẽ quá giờ.'),
         (['20000 50000 20000 7\n', E(6, 19999, 50000)], 'Đảo S không có cây cầu nào.')],
    phan=(40, 'N, M ≤ 500', lambda t: max(so(t)[:2]) <= 500))
