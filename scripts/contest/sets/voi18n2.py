"""VOI 2018, ngày 2."""
from kit import A, B, L, R, T, U, bai, dong, so


# ---------------------------------------------------------------- Phần thưởng
def _pt(r):
    n = r.randint(1, 5)
    k, c, p = r.randint(1, 3), r.randint(1, n), r.randint(1, 5)
    pa = [' '.join(str(r.randint(1, n - c + 1)) for _ in range(2 * p)) for _ in range(k)]
    return '\n'.join([f'{n} {k} {c} {p}', *(' '.join(str(r.randint(0, 9)) for _ in range(n)) for _ in range(n)), *pa])


def _pt2(t):
    (n, _, c, _), *d = dong(t)
    tot = 0
    for pa in d[n:]:
        phu = {(x + i, y + j) for x, y in zip(pa[::2], pa[1::2]) for i in range(c) for j in range(c)}
        tot = max(tot, sum(d[x - 1][y - 1] for x, y in phu))
    return tot


bai('voi18n2-a', 5, 'Tổng tiền tố hai chiều, bù trừ', '''
Một bảng gồm N hàng và N cột, mỗi ô ghi giá trị của một phần thưởng. Người thắng cuộc được chọn một trong K phương án nhận thưởng.
Mỗi phương án gồm P hình vuông, mỗi hình vuông phủ R hàng và R cột liên tiếp của bảng. Người thắng cuộc nhận phần thưởng ở mọi ô được ít nhất một hình vuông phủ lên, ô nào cũng chỉ được nhận một lần dù có nhiều hình vuông cùng phủ.
Tìm tổng giá trị lớn nhất có thể nhận được.
Vào: dòng đầu gồm bốn số N, K, R, P; N dòng tiếp theo, mỗi dòng gồm N số của bảng; K dòng cuối, mỗi dòng gồm 2 × P số x_1 y_1 x_2 y_2 ... là hàng và cột của ô góc trên bên trái của từng hình vuông. Các hình vuông đều nằm gọn trong bảng và có thể trùng nhau.
Ra: tổng giá trị lớn nhất.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ K ≤ 1000, 1 ≤ R ≤ N, 1 ≤ P ≤ 5, các số trong bảng từ 0 tới 10^9.
''', '''
import sys
from itertools import accumulate


def nhan(goc, i, x1, y1, x2, y2):
    """Tổng giá trị của phần nằm trong khung (x1, y1, x2, y2) mà các hình vuông từ thứ i trở đi phủ lên."""
    if i == len(goc):
        return 0
    x, y = goc[i]
    a = max(x1, x)
    b = max(y1, y)
    c = min(x2, x + r)
    d = min(y2, y + r)
    con_lai = nhan(goc, i + 1, x1, y1, x2, y2)
    if a >= c or b >= d:
        return con_lai
    # Phần của hình vuông thứ i, cộng phần của các hình sau, trừ phần bị tính hai lần
    rieng = p[c][d] - p[a][d] - p[c][b] + p[a][b]
    return rieng + con_lai - nhan(goc, i + 1, a, b, c, d)


doc = sys.stdin.readline
n, k, r, so_hinh = map(int, doc().split())
p = [[0] * (n + 1)]
for _ in range(n):
    hang = map(int, doc().split())
    p.append([x + y for x, y in zip(p[-1], [0] + list(accumulate(hang)))])
tot = 0
for _ in range(k):
    so = [int(x) - 1 for x in doc().split()]
    goc = list(zip(so[::2], so[1::2]))
    tot = max(tot, nhan(goc, 0, 0, 0, n, n))
print(tot)
''', '''
Đánh dấu từng ô được phủ thì quá chậm khi hình vuông lớn và có nhiều phương án. Hãy dùng tổng tiền tố hai chiều để tính ngay tổng của một hình chữ nhật.
Với hai hình vuông: cộng tổng của hai hình rồi trừ tổng của phần chung, vì phần chung đã bị tính hai lần. Phần chung của hai hình vuông cũng là một hình chữ nhật.
Với nhiều hình vuông thì làm tương tự: tổng của các hình từ thứ i trở đi bằng tổng của hình thứ i, cộng tổng của các hình sau nó, trừ tổng của các hình sau nó nhưng chỉ tính trong khung của hình thứ i. Viết thành hàm đệ quy, mỗi phương án có nhiều nhất 2^5 lần gọi cần tính.
''', ['4 2 2 2\n1 2 3 4\n5 6 7 8\n9 1 2 3\n4 5 6 7\n1 1 2 2\n1 3 3 3', '1 1 1 1\n5\n1 1'], _pt, _pt2,
    an=[('2 1 2 5\n1000000000 0\n0 1000000000\n1 1 1 1 1 1 1 1 1 1', 'Các hình vuông trùng khít lên nhau.'), ('3 1 2 4\n1 2 4\n8 16 32\n64 128 256\n1 1 1 2 2 1 2 2', 'Bốn hình vuông phủ kín bảng.')],
    lon=[(['300 1000 100 5\n', B(3, 300, 300, 0, 1000000000), '\n', L(4, 1000, *[[1, 201]] * 10)], 'N và K lớn nhất.'), (['300 1000 290 5\n', B(5, 300, 300, 0, 9), '\n', L(6, 1000, *[[1, 11]] * 10)], 'Các hình vuông rất lớn và chồng lên nhau gần hết.')],
    ten={'P': 'dong[0][3]', 'bảng': '[x for d in dong[1:dong[0][0] + 1] for x in d]'})


# ---------------------------------------------------------------- Người đặc biệt
def _db(r):
    n = r.randint(1, 8)
    ds = r.sample(range(1, n + 1), r.randint(1, max(1, n // 2)))
    tin = ['{} {}'.format(*r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, 14))] if n > 1 else []
    return '\n'.join([f'{n} {r.randint(1, 3)} {len(ds)} {len(tin)}', ' '.join(map(str, ds)), *tin])


def _db2(t):
    (n, k, _, _), ds, *tin = dong(t)
    ds = set(ds)
    while True:
        them = {x for x in range(1, n + 1) if x not in ds and len({v for a, b in tin for u, v in ((a, b), (b, a)) if u == x and v in ds}) >= k}
        if not them:
            return len(ds)
        ds |= them


bai('voi18n2-b', 4, 'Lan truyền trên đồ thị bằng hàng đợi', '''
Trong một nhóm có N người, đánh số từ 1 tới N, lúc đầu có S người được coi là đặc biệt. Người ta thu được nội dung M tin nhắn, mỗi tin nhắn được trao đổi giữa hai người trong nhóm, nhưng không biết tin nào được gửi trước, tin nào được gửi sau.
Theo quy ước, một người chưa đặc biệt sẽ trở thành đặc biệt ngay khi đã trao đổi tin nhắn với ít nhất K người khác nhau mà vào lúc trao đổi những người đó đã là người đặc biệt.
Nếu được chọn thứ tự gửi của M tin nhắn thì cuối cùng có thể có nhiều nhất bao nhiêu người đặc biệt?
Vào: dòng đầu gồm bốn số N, K, S, M; dòng hai là số thứ tự của S người đặc biệt lúc đầu; M dòng sau, mỗi dòng là hai người trao đổi một tin nhắn. Hai người có thể trao đổi nhiều tin nhắn với nhau.
Ra: số người đặc biệt nhiều nhất, tính cả S người lúc đầu.
Giới hạn: 1 ≤ S ≤ N ≤ 10000, 1 ≤ K ≤ 10, 0 ≤ M ≤ 30000.
''', '''
import sys

doc = sys.stdin.readline
n, k, s, m = map(int, doc().split())
hang_doi = list(map(int, doc().split()))
ban = [set() for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, doc().split())
    ban[u].add(v)
    ban[v].add(u)
dac_biet = [False] * (n + 1)
for x in hang_doi:
    dac_biet[x] = True
# dem[x]: số người đặc biệt đã trao đổi tin nhắn với x
dem = [0] * (n + 1)
for x in hang_doi:
    for y in ban[x]:
        dem[y] += 1
        if not dac_biet[y] and dem[y] >= k:
            dac_biet[y] = True
            hang_doi.append(y)
print(len(hang_doi))
''', '''
Được chọn thứ tự tin nhắn, nên khi một người có tin nhắn với từ K người đặc biệt trở lên thì chỉ cần xếp các tin nhắn đó sau lúc những người kia đã là người đặc biệt.
Có thêm người đặc biệt thì chỉ có lợi cho những người khác. Vì vậy cứ thêm dần, tới khi không thêm được ai nữa thì đó là số người nhiều nhất.
Để làm nhanh, đưa những người đặc biệt vào hàng đợi. Lấy ra từng người, tăng số đếm của mỗi người đã nhắn tin với họ. Ai có số đếm đạt tới K thì trở thành đặc biệt và vào hàng đợi. Nhớ rằng hai người nhắn nhiều tin với nhau cũng chỉ tính một lần.
''', ['6 2 2 6\n1 2\n1 3\n2 3\n3 4\n1 4\n4 5\n5 6', '4 2 1 3\n1\n1 2\n1 2\n2 3'], _db, _db2,
    an=[('1 1 1 0\n1', 'Nhóm chỉ có một người.'), ('5 1 1 4\n5\n5 4\n4 3\n3 2\n2 1', 'Lan truyền lần lượt qua từng người.')],
    lon=[(['10000 1 1 30000\n1\n', T(3, 10000, 0), '\n', L(4, 20001, [1, 5000], [5001, 10000])], 'N và M lớn nhất.'), (['10000 10 1000 30000\n', A(1000, 1, 1), '\n', L(5, 30000, [1, 1500], [1501, 4000])], 'K lớn nhất.'),
         (['10000 2 2 29994\n1 2\n', T(6, 10000, 1), '\n', T(7, 10000, 2), '\n', T(8, 9997, 3)], 'Lan truyền theo một hàng dài.')])


# ---------------------------------------------------------------- Dãy xấp xỉ tăng
def _xx(r):
    n = r.randint(1, 7)
    return f"{n}\n{' '.join(str(r.randint(0, r.choice([5, 12]))) for _ in range(n))}"


def _xx2(t):
    n, *a = so(t)
    # truoc[v]: chi phí nhỏ nhất khi số cuối của dãy B đúng bằng v
    truoc = {-10 ** 12: 0}
    for x in a:
        truoc = {v: abs(x - v) + min((c for u, c in truoc.items() if u < v), default=10 ** 15)
                 for v in {y + k for y in a for k in range(-n, n + 1)}}
    return min(truoc.values())


bai('voi18n2-c', 5, 'Hàng đợi ưu tiên, kỹ thuật giữ độ dốc', '''
Cho dãy A gồm N số nguyên. Dãy B gồm N số nguyên được gọi là dãy tăng nếu B_1 < B_2 < ... < B_N. Dãy B được dùng mọi số nguyên, kể cả các số nhỏ hơn 0.
Khoảng cách giữa hai dãy là tổng của các giá trị |A_i - B_i| với i từ 1 tới N.
Hãy tìm khoảng cách nhỏ nhất giữa A và một dãy tăng.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: khoảng cách nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 50000, 0 ≤ A_i ≤ 10^9.
''', '''
import heapq

n = int(input())
a = list(map(int, input().split()))
# Hàng đợi lưu số đối để lấy ra được số lớn nhất
lon = []
tong = 0
for i in range(n):
    # Trừ đi i thì điều kiện tăng chỉ còn là không giảm
    x = a[i] - i
    heapq.heappush(lon, -x)
    dinh = -lon[0]
    if dinh > x:
        # Hạ số lớn nhất ở phía trước xuống bằng x
        tong += dinh - x
        heapq.heapreplace(lon, -x)
print(tong)
''', '''
Đổi biến trước: đặt C_i = A_i - i và D_i = B_i - i. Khoảng cách không đổi, còn điều kiện B tăng trở thành D không giảm, dễ xử lý hơn vì D là các số nguyên liền kề được phép bằng nhau.
Với N nhỏ có thể quy hoạch động: giá trị tốt nhất của D_i luôn là một trong các số C. Cách này cần khoảng N × N phép tính, quá chậm khi N = 50000.
Cách nhanh: xét từng số C_i, đưa nó vào hàng đợi ưu tiên. Nếu số lớn nhất trong hàng đợi lớn hơn C_i thì hai số này đang ngược thứ tự, phải tốn ít nhất hiệu của chúng để đưa về bằng nhau. Cộng hiệu đó vào đáp án, bỏ số lớn nhất ra và thay bằng C_i.
''', ['5\n9 4 8 20 14', '3\n1 2 3'], _xx, _xx2,
    an=[('1\n1000000000', 'Dãy chỉ có một số.'), ('4\n0 0 0 0', 'Các số bằng nhau, phải dùng cả số âm.'), ('5\n9 7 5 3 1', 'Dãy giảm dần.')],
    lon=[(['50000\n', R(3, 50000, 0, 1000000000)], 'N lớn nhất.'), (['50000\n', A(50000, 50000, -1)], 'Dãy giảm dần rất dài.'), (['50000\n', U(4, 50000, 0, 0, 3)], 'Dãy gần như đã tăng.')])
