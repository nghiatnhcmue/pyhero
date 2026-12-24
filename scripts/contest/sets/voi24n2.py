"""VOI 2024, ngày 2."""
import heapq

from kit import A, L, R, T, X, bai, dong


# ---------------------------------------------------------------- Sản xuất gỗ
def _sx(r):
    n = r.randint(1, 4)
    a = [r.randint(1, 4) for _ in range(n)]
    x, y = sorted(r.sample(range(1, 6), 2))
    return f"{n} {x} {y} {r.randint(1, 9)} {r.randint(1, 9)}\n{' '.join(map(str, a))}"


def _sx2(t):
    (_, x, y, c, d), a = dong(t)
    cho = [(0, tuple(a))]
    tot = {tuple(a): 0}
    while cho:
        gia, v = heapq.heappop(cho)
        if gia > tot[v]:
            continue
        if set(v) <= {x, y}:
            return gia
        ke = [(gia + c, (*v[:i], k, z - k, *v[i + 1:])) for i, z in enumerate(v) for k in range(1, z)]
        ke += [(gia + d, (*v[:i], v[i] + v[i + 1], *v[i + 2:])) for i in range(len(v) - 1)]
        for g, w in ke:
            if g < tot.get(w, 10 ** 9):
                tot[w] = g
                heapq.heappush(cho, (g, w))
    return -1


bai('voi24n2-a', 5, 'Quy hoạch động trên các chỗ nối, nghịch đảo theo số dư', '''
Trên dây chuyền có N thanh gỗ xếp nối tiếp nhau thành một hàng, thanh thứ i dài A_i. Máy làm được hai việc:
- Cắt một thanh thành hai thanh có độ dài nguyên, hai thanh này nằm ngay tại chỗ của thanh cũ. Mỗi lần cắt tốn C đồng.
- Dán hai thanh nằm liền nhau thành một thanh. Mỗi lần dán tốn D đồng.
Thứ tự các thanh trên dây chuyền không đổi chỗ được. Cuối cùng, mọi thanh phải có độ dài bằng P hoặc bằng Q.
Tính số tiền ít nhất.
Vào: dòng đầu gồm năm số N, P, Q, C, D; dòng hai gồm N số A_i.
Ra: số tiền ít nhất, hoặc -1 nếu không làm được.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ P < Q ≤ 10^9, 1 ≤ C, D ≤ 1000, 1 ≤ A_i ≤ 10^9.
''', '''
from math import gcd

VO_CUNG = 10 ** 18


def it_thanh(dai):
    """Số thanh ít nhất, mỗi thanh dài p hoặc q, để tổng độ dài đúng bằng dai. Không được thì trả về 0."""
    if dai % uoc > 0:
        return 0
    dai //= uoc
    # Dùng thanh q nhiều nhất có thể, tức là dùng thanh p ít nhất
    so_p = dai * nghich_dao % q
    if so_p * p > dai:
        return 0
    return so_p + (dai - so_p * p) // q


n, p, q, c, d = map(int, input().split())
a = list(map(int, input().split()))
uoc = gcd(p, q)
p //= uoc
q //= uoc
# p * nghich_dao chia cho q dư 1
nghich_dao = pow(p, -1, q)
dau = [0]
for x in a:
    dau.append(dau[-1] + x)
# tot[j]: số tiền ít nhất cho j thanh đầu tiên khi chỗ nối ngay sau thanh thứ j được giữ nguyên
tot = [0] + [VO_CUNG] * n
for j in range(1, n + 1):
    for i in range(j):
        so = it_thanh(dau[j] - dau[i])
        if so > 0:
            # Dán hết các thanh từ i + 1 tới j rồi cắt lại
            tot[j] = min(tot[j], tot[i] + (j - i - 1) * d + (so - 1) * c)
print(tot[n] if tot[n] < VO_CUNG else -1)
''', '''
Hãy nghĩ tới các chỗ nối giữa hai thanh liền nhau. Chỗ nối cũ nào không còn trong kết quả thì tốn một lần dán, chỗ nối mới nào chưa có thì tốn một lần cắt.
Xét các chỗ nối cũ được giữ lại. Giữa hai chỗ nối được giữ liền nhau, ta dán tất cả các thanh lại rồi cắt thành các thanh dài P và Q. Số lần dán đã biết, còn số lần cắt càng ít khi số thanh càng ít.
Vì Q dài hơn P nên muốn ít thanh thì dùng nhiều thanh Q nhất có thể, tức là dùng ít thanh P nhất. Số thanh P chỉ phụ thuộc vào số dư khi chia cho Q, tính ngay được nhờ số nghịch đảo của P theo Q. Trong Python, số nghịch đảo này là pow(P, -1, Q) sau khi đã chia P và Q cho ước chung lớn nhất.
Quy hoạch động: số tiền ít nhất tới chỗ nối j bằng số nhỏ nhất khi thử mọi chỗ nối được giữ đứng trước nó.
''', ['3 2 5 3 4\n4 3 7', '2 4 6 1 1\n3 4'], _sx, _sx2,
    an=[('1 1 1000000000 1000 1000\n1000000000', 'Không cần làm gì.'), ('3 1 2 5 2\n1 2 1', 'Mọi thanh đã có độ dài phù hợp.'), ('4 3 5 2 1\n1 1 1 4', 'Tổng độ dài là 7 nên không làm được.')],
    lon=[(['300 999999937 1000000000 1000 1000\n', R(3, 300, 1, 1000000000)], 'N lớn nhất, P và Q rất lớn.'), (['300 7 11 3 5\n', R(4, 300, 1, 40)], 'Có rất nhiều cách làm.'), (['300 6 9 1 1000\n', R(5, 300, 1, 1000000)], 'P và Q có ước chung lớn hơn 1.')],
    ten={'P': 'dong[0][1]', 'Q': 'dong[0][2]'})


# ---------------------------------------------------------------- Mạng truyền tin
def _mt(r):
    n = r.randint(1, 8)
    return '\n'.join([str(n), *(f'{r.randint(1, i - 1)} {i} {r.randint(1, 9)}' for i in range(2, n + 1))])


def _mt2(t):
    (n,), *d = dong(t)
    vo = 10 ** 9
    dai = [[0 if i == j else vo for j in range(n)] for i in range(n)]
    hep = [[vo if i == j else 0 for j in range(n)] for i in range(n)]
    for u, v, w in d:
        dai[u - 1][v - 1] = dai[v - 1][u - 1] = 1
        hep[u - 1][v - 1] = hep[v - 1][u - 1] = w
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dai[i][k] + dai[k][j] < dai[i][j]:
                    dai[i][j] = dai[i][k] + dai[k][j]
                    hep[i][j] = min(hep[i][k], hep[k][j])
    diem = [sum(hep[i][j] * dai[i][j] ** 2 for j in range(n) if j != i) for i in range(n)]
    return f'{diem.index(max(diem)) + 1} {max(diem)}'


bai('voi24n2-b', 4, 'Duyệt cây từ từng đỉnh', '''
Mạng truyền tin gồm N máy nối với nhau bằng N - 1 đường truyền, giữa hai máy bất kỳ có đúng một cách truyền tin. Đường truyền nối hai máy u và v có băng thông W.
Khi truyền tin từ máy r tới máy x qua d đường truyền, tốc độ bằng băng thông nhỏ nhất trong các đường truyền đó, và chi phí bằng tốc độ nhân với d × d.
Chi phí của máy r bằng tổng chi phí khi truyền tin từ r tới từng máy còn lại. Tìm máy có chi phí lớn nhất.
Vào: dòng đầu là N; N - 1 dòng sau, mỗi dòng gồm ba số u v W.
Ra: số thứ tự của máy có chi phí lớn nhất và chi phí đó. Nếu có nhiều máy thì chọn máy có số thứ tự nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ W ≤ 10^9.
''', '''
import sys


def chi_phi(r):
    """Tổng chi phí khi truyền tin từ máy r tới mọi máy khác."""
    tong = 0
    # Mỗi phần tử: máy đang xét, máy đứng trước nó, băng thông nhỏ nhất và số đường truyền đã qua
    ngan = [(r, 0, 10 ** 9, 0)]
    while ngan:
        x, truoc, hep, d = ngan.pop()
        tong += hep * d * d
        for y, w in ke[x]:
            if y != truoc:
                ngan.append((y, x, min(hep, w), d + 1))
    return tong


doc = sys.stdin.readline
n = int(doc())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v, w = map(int, doc().split())
    ke[u].append((v, w))
    ke[v].append((u, w))
tot = 1
cao = chi_phi(1)
for r in range(2, n + 1):
    x = chi_phi(r)
    if x > cao:
        tot = r
        cao = x
print(tot, cao)
''', '''
Giữa hai máy chỉ có một đường đi, nên khi đi từ r tới x chỉ cần nhớ hai điều: băng thông nhỏ nhất trên đường đi và số đường truyền đã qua.
Nếu với mỗi cặp máy lại tìm đường đi từ đầu thì phải làm khoảng N × N lượt, mỗi lượt có thể đi qua N máy, quá chậm.
Khi đi từ máy x sang máy y kề nó, hai giá trị này cập nhật được ngay. Vì vậy chỉ cần một lượt duyệt từ r là biết chi phí tới mọi máy.
Làm như vậy với từng máy r, tất cả chỉ khoảng N × N bước. Nên dùng ngăn xếp thay cho hàm đệ quy, vì các máy có thể nối thành một hàng rất dài.
''', ['4\n1 2 5\n2 3 2\n2 4 7', '3\n3 1 4\n1 2 4'], _mt, _mt2,
    an=[('1', 'Chỉ có một máy.'), ('2\n2 1 1000000000', 'Hai máy có chi phí bằng nhau.')],
    lon=[(['500\n', T(3, 500, 0, [1, 1000000000])], 'N lớn nhất.'), (['500\n', T(4, 500, 1, [1, 1000])], 'Các máy nối thành một hàng.')],
    ten={'W': '[d[2] for d in dong[1:]] or [1]'})


# ---------------------------------------------------------------- Bài tập đêm giáng sinh
def _moi_cach(c):
    if not c:
        return [()]
    return [(k, *sau) for k in range(len(c), 0, -1) if len(set(c[:k])) == k for sau in _moi_cach(c[k:])]


def _gs(r):
    m = r.randint(1, 9)
    c = [r.randint(1, r.choice([2, 3, 6])) for _ in range(m)]
    hoi = []
    for _ in range(r.randint(1, 4)):
        a, b = sorted(r.randint(1, m) for _ in range(2))
        so = len(_moi_cach(c[a - 1:b]))
        hoi.append(f'{a} {b} {r.randint(1, so)} {r.randint(1, so)}')
    return '\n'.join([f'{m} {len(hoi)}', ' '.join(map(str, c)), *hoi])


def _gs2(t):
    _, c, *hoi = dong(t)
    ra = []
    for a, b, x, y in hoi:
        cach = _moi_cach(c[a - 1:b])
        u, v = cach[x - 1], cach[y - 1]
        k = 0
        while k < min(len(u), len(v)) and u[k] == v[k]:
            k += 1
        ra.append(k)
    return ra


bai('voi24n2-c', 5, 'Đếm cách chia, tìm cách chia thứ X', '''
Có M hộp quà xếp thành một hàng, hộp thứ i có màu C_i.
Với hai số L và R, người ta chia các hộp từ L tới R thành những túi quà. Mỗi túi gồm một số hộp liền nhau và không có hai hộp cùng màu. Mỗi cách chia được ghi lại bằng dãy số hộp của các túi, từ trái sang phải.
Xếp tất cả các cách chia thành danh sách: so sánh hai cách chia tại túi đầu tiên có số hộp khác nhau, cách nào có túi đó nhiều hộp hơn thì đứng trước.
Có N câu hỏi, mỗi câu gồm bốn số L, R, X, Y. Hỏi cách chia đứng thứ X và cách chia đứng thứ Y giống nhau ở bao nhiêu túi đầu tiên?
Vào: dòng đầu là M và N; dòng hai gồm M số C_i; N dòng sau, mỗi dòng gồm bốn số L R X Y. Danh sách của mỗi câu hỏi có ít nhất X và ít nhất Y cách chia.
Ra: N dòng, mỗi dòng là câu trả lời của một câu hỏi. Nếu X = Y thì mọi túi đều giống nhau, câu trả lời là số túi của cách chia đó.
Giới hạn: 1 ≤ M ≤ 1000, 1 ≤ N ≤ 30, 1 ≤ C_i ≤ 1000, 1 ≤ L ≤ R ≤ M, 1 ≤ X, Y ≤ 10^18.
''', '''
import sys


def tui_dau(i, x):
    """Trong các cách chia từ hộp i, cách thứ x có túi đầu kết thúc trước hộp nào,
    và nó đứng thứ mấy trong các cách có cùng túi đầu."""
    j = min(xa[i], r)
    while x > cach[j]:
        x -= cach[j]
        j -= 1
    return j, x


doc = sys.stdin.readline
m, n = map(int, doc().split())
c = list(map(int, doc().split()))
# xa[i]: túi bắt đầu từ hộp i dài nhất thì dừng ngay trước hộp nào
xa = [m] * (m + 1)
gap = {}
for i in range(m - 1, -1, -1):
    xa[i] = min(xa[i + 1], gap.get(c[i], m))
    gap[c[i]] = i

for _ in range(n):
    l, r, x, y = map(int, doc().split())
    l -= 1
    # cach[i]: số cách chia các hộp từ i tới hết, tong[i]: tổng của cach từ i trở đi
    cach = [0] * r + [1]
    tong = [0] * r + [1, 0]
    for i in range(r - 1, l - 1, -1):
        cach[i] = tong[i + 1] - tong[min(xa[i], r) + 1]
        tong[i] = tong[i + 1] + cach[i]
    i = l
    dem = 0
    while i < r:
        a, x = tui_dau(i, x)
        b, y = tui_dau(i, y)
        if a != b:
            break
        i = a
        dem += 1
    print(dem)
''', '''
Với mỗi hộp i, tìm trước túi dài nhất bắt đầu từ đó mà không có hai hộp cùng màu.
Gọi f(i) là số cách chia các hộp từ i tới R. Túi đầu tiên có thể dừng trước hộp i + 1, i + 2, ... nên f(i) bằng tổng của các f tương ứng, đó là các số liền nhau nên dùng tổng cộng dồn. Kết quả rất lớn nhưng Python tính được với số nguyên lớn tùy ý.
Tìm cách chia thứ X: thử túi đầu tiên từ dài nhất tới ngắn nhất. Nếu X không quá số cách chia của phần còn lại thì chọn túi đó, ngược lại trừ số cách này khỏi X rồi thử túi ngắn hơn một hộp.
Đi đồng thời với cả X và Y, đếm số túi cho tới khi hai bên chọn hai túi khác nhau.
''', ['6 3\n1 2 1 3 3 2\n1 6 1 2\n1 4 3 6\n2 5 2 2', '3 2\n5 5 5\n1 3 1 1\n1 1 1 1'], _gs, _gs2,
    an=[('1 1\n1000\n1 1 1 1', 'Chỉ có một hộp.'), ('5 3\n1 2 3 4 5\n1 5 1 16\n1 5 1 2\n1 5 9 10', 'Các hộp đều khác màu.')],
    lon=[(['1000 30\n', R(3, 1000, 1, 1000), '\n', L(4, 30, [1, 300], [700, 1000], [1, 1000000000000000000], [1, 1000000000000000000])], 'M, N và X lớn nhất.'),
         (['1000 30\n', A(1000, 1, 1), '\n1 1000 1 1000000000000000000\n1 1000 1000000000000000000 999999999999999999\n', L(5, 28, [1, 100], [900, 1000], [1, 9], [1, 9])], 'Mọi hộp đều khác màu.'),
         (['1000 30\n', X(500, '7 8', ' '), '\n', L(6, 30, [1, 100], [900, 1000], [1, 1000000], [1, 1000000])], 'Chỉ có hai màu xen kẽ.')],
    ten={'X': '[d[2] for d in dong[2:]]', 'Y': '[d[3] for d in dong[2:]]', 'L': '[d[0] for d in dong[2:]]', 'R': '[d[1] for d in dong[2:]]'})
