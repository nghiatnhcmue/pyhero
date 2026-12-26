"""VOI 2007."""
from itertools import product

from kit import L, T, W, bai, dong, so

TAM_GIAC = [k * (k + 1) // 2 for k in range(1, 12)]


# ---------------------------------------------------------------- Dãy con không giảm dài nhất
def _tam(r):
    n = r.randint(1, 12)
    return f"{n}\n{' '.join(str(r.choice(TAM_GIAC[:6]) if r.random() < 0.8 else r.randint(1, 30)) for _ in range(n))}"


def _tam2(t):
    n, *a = so(t)
    return max([0] + [j - i for i in range(n) for j in range(i + 1, n + 1) if set(a[i:j]) <= set(TAM_GIAC) and a[i:j] == sorted(a[i:j])])


bai('voi07-a', 4, 'Duyệt dãy, nhận biết số tam giác', '''
Các số 1, 3, 6, 10, 15, ... gọi là số tam giác, số thứ k bằng 1 + 2 + ... + k. Cho dãy gồm N số nguyên dương A_1, A_2, ..., A_N.
Hãy tìm đoạn dài nhất gồm các số đứng liền nhau trong dãy sao cho số nào cũng là số tam giác và từ trái sang phải các số không giảm.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: độ dài của đoạn tìm được, bằng 0 nếu dãy không có số tam giác nào.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ 10^9.
''', '''
from math import isqrt


def la_tam_giac(x):
    # k * (k + 1) / 2 = x nghĩa là 8x + 1 = (2k + 1) mũ 2
    return isqrt(8 * x + 1) ** 2 == 8 * x + 1


n = int(input())
a = list(map(int, input().split()))
dai_nhat = 0
dai = 0
for i in range(n):
    if not la_tam_giac(a[i]):
        dai = 0
    elif dai > 0 and a[i] >= a[i - 1]:
        dai += 1
    else:
        dai = 1
    dai_nhat = max(dai_nhat, dai)
print(dai_nhat)
''', '''
Duyệt dãy một lượt và giữ độ dài của đoạn đang xét, kết thúc ở số hiện tại.
Gặp số không phải số tam giác thì đoạn bị cắt, độ dài về 0. Gặp số tam giác nhỏ hơn số đứng trước thì bắt đầu một đoạn mới có độ dài 1.
Nhận biết số tam giác: x = k(k + 1) / 2 khi và chỉ khi 8x + 1 là số chính phương. Cũng có thể tạo sẵn tập các số tam giác tới 10^9, chỉ có khoảng 45 nghìn số.
''', ['8\n3 6 10 4 1 1 3 2', '3\n2 4 5'], _tam, _tam2,
    an=[('1\n1000000000', 'Dãy chỉ có một số và không phải số tam giác.'), ('5\n10 6 3 1 1', 'Các số tam giác giảm dần.')],
    lon=[(['100000\n', W(3, 100000, '1|3|6|10|10|15|15|999961560')], 'N lớn nhất.'), (['100000\n', W(4, 50000, '6'), ' ', W(5, 50000, '10')], 'Cả dãy là một đoạn không giảm.')])


# ---------------------------------------------------------------- Siêu thị may mắn
def _sieu(r):
    n = r.randint(1, 4)
    return f'{n} {r.randint(1, 25)}\n' + '\n'.join(f'{r.randint(1, 9)} {r.randint(1, 5)}' for _ in range(n))


def _sieu2(t):
    (n, s), *hang = dong(t)
    return sum(sum(x * c for x, (c, _) in zip(mua, hang)) == s for mua in product(*(range(min(m, s // c) + 1) for c, m in hang)))


bai('voi07-b', 5, 'Quy hoạch động đếm số cách mua có giới hạn', '''
Siêu thị có N mặt hàng, mặt hàng thứ i giá C_i nghìn đồng và còn M_i sản phẩm. Khách nào mua hàng với tổng số tiền đúng bằng S nghìn đồng thì được tặng quà.
Hỏi có bao nhiêu cách mua để được tặng quà? Hai cách mua khác nhau nếu có một mặt hàng được mua với số lượng khác nhau.
Vào: dòng đầu là N và S; N dòng sau, mỗi dòng gồm hai số C_i và M_i.
Ra: phần dư của số cách mua khi chia cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ S ≤ 10000, 1 ≤ C_i ≤ 10000, 1 ≤ M_i ≤ 10^9.
''', '''
MOD = 10 ** 9 + 7

n, s = map(int, input().split())
# cach[v]: số cách mua hết đúng v nghìn đồng với các mặt hàng đã xét
cach = [0] * (s + 1)
cach[0] = 1
for _ in range(n):
    c, m = map(int, input().split())
    qua = (m + 1) * c
    moi = cach[:]
    for v in range(c, s + 1):
        # Mua thêm một sản phẩm so với cách mua v - c, trừ đi các cách đã mua quá m sản phẩm
        them = moi[v - c]
        if v >= qua:
            them -= cach[v - qua]
        moi[v] = (moi[v] + them) % MOD
    cach = moi
print(cach[s])
''', '''
Xét lần lượt từng mặt hàng. Gọi cach[v] là số cách mua hết đúng v nghìn đồng với các mặt hàng đã xét.
Thêm mặt hàng giá c, còn m sản phẩm thì moi[v] = cach[v] + cach[v - c] + ... + cach[v - m * c]. Tính tổng này từ đầu cho mỗi v thì chậm.
So sánh moi[v] với moi[v - c]: hai tổng chỉ khác nhau ở số đầu và số cuối. Vì vậy moi[v] = cach[v] + moi[v - c] - cach[v - (m + 1) * c], mỗi ô chỉ cần hai phép tính.
''', ['3 10\n2 3\n5 2\n3 4', '2 7\n4 5\n2 9'], _sieu, _sieu2,
    an=[('1 1\n1 1000000000', 'Chỉ có một mặt hàng.'), ('2 3\n10000 2\n1 2', 'Có mặt hàng quá đắt, mặt hàng kia không đủ số lượng.')],
    lon=[(['50 10000\n', L(3, 50, [1, 60], [1, 40])], 'Thử mọi số lượng của từng mặt hàng sẽ không bao giờ xong.'), (['50 9999\n', L(4, 50, [1, 100], [1000, 1000000000])], 'Số lượng còn rất nhiều.')])


# ---------------------------------------------------------------- Robot cứu hỏa
def _robot(r):
    n = r.randint(2, 6)
    canh = [(r.randint(1, i - 1), i) for i in range(2, n + 1)] + [tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, 6))]
    tram = [1, *(r.randint(0, 1) for _ in range(n - 2)), 1]
    dong_canh = '\n'.join(f'{u} {v} {r.randint(1, 4)} {r.randint(1, 9)}' for u, v in canh)
    return f"{n} {len(canh)}\n{' '.join(map(str, tram))}\n{dong_canh}"


def _robot2(t):
    (n, _), tram, *canh = dong(t)
    tim = []

    def di(u, qua, gio, dung, can):
        if u == n:
            tim.append((gio, can))
            return
        for a, b, g, c in canh:
            for x, y in ((a, b), (b, a)):
                if x == u and y not in qua:
                    di(y, qua | {y}, gio + g, 0 if tram[y - 1] else dung + c, max(can, dung + c))
    di(1, {1}, 0, 0, 0)
    return min(tim)[1]


bai('voi07-c', 5, 'Dijkstra và tìm kiếm nhị phân theo đáp án', '''
Thành phố có N giao lộ và M đoạn đường hai chiều. Robot cứu hỏa đi hết đoạn đường (u, v) trong T giây và tiêu tốn C đơn vị năng lượng. Ở một số giao lộ có trạm tiếp năng lượng, tới đó bình chứa của robot được nạp đầy ngay lập tức, không mất thời gian. Giao lộ 1 và giao lộ N luôn có trạm.
Robot cần đi từ giao lộ 1 tới giao lộ N trong thời gian ngắn nhất có thể. Trong các đường đi nhanh nhất đó, robot được chọn đường tùy ý.
Tìm dung tích nhỏ nhất của bình chứa để robot làm được việc này.
Vào: dòng đầu là N và M; dòng hai gồm N số 0 hoặc 1, số thứ i bằng 1 nếu giao lộ i có trạm; M dòng sau, mỗi dòng gồm bốn số u v T C. Các giao lộ đánh số từ 1 tới N, luôn có đường đi từ 1 tới N.
Ra: dung tích nhỏ nhất.
Giới hạn: 2 ≤ N ≤ 500, 1 ≤ M ≤ 10000, 1 ≤ T, C ≤ 10^4.
''', '''
import heapq
import sys

doc = sys.stdin.readline
n, m = map(int, doc().split())
co_tram = [0] + list(map(int, doc().split()))
duong = [tuple(map(int, doc().split())) for _ in range(m)]
ke = [[] for _ in range(n + 1)]
for u, v, t, c in duong:
    ke[u].append((v, t))
    ke[v].append((u, t))


def nhanh_nhat(goc):
    """Thời gian ít nhất từ giao lộ goc tới mọi giao lộ."""
    d = [10 ** 12] * (n + 1)
    d[goc] = 0
    hang_doi = [(0, goc)]
    while hang_doi:
        x, u = heapq.heappop(hang_doi)
        if x > d[u]:
            continue
        for v, t in ke[u]:
            if x + t < d[v]:
                d[v] = x + t
                heapq.heappush(hang_doi, (d[v], v))
    return d


tu_dau = nhanh_nhat(1)
toi_cuoi = nhanh_nhat(n)
# Chỉ giữ các đoạn đường nằm trên một đường đi nhanh nhất
tiep = [[] for _ in range(n + 1)]
for u, v, t, c in duong:
    for a, b in ((u, v), (v, u)):
        if tu_dau[a] + t + toi_cuoi[b] == tu_dau[n]:
            tiep[a].append((b, c))
thu_tu = sorted(range(1, n + 1), key=lambda x: tu_dau[x])


def du(w):
    """Bình chứa w đơn vị có đủ để tới giao lộ n không."""
    # con[u]: năng lượng còn lại nhiều nhất khi tới u, -1 là không tới được
    con = [-1] * (n + 1)
    con[1] = w
    for u in thu_tu:
        if con[u] >= 0:
            co = w if co_tram[u] else con[u]
            for v, c in tiep[u]:
                con[v] = max(con[v], co - c)
    return con[n] >= 0


thap = 1
cao = 10 ** 4 * n
while thap < cao:
    giua = (thap + cao) // 2
    if du(giua):
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Trước hết chỉ quan tâm tới thời gian: tính thời gian ít nhất từ giao lộ 1 tới mọi nơi và từ mọi nơi tới giao lộ N bằng Dijkstra.
Đoạn đường (u, v) nằm trên một đường đi nhanh nhất khi thời gian từ 1 tới u, cộng T, cộng thời gian từ v tới N đúng bằng thời gian ít nhất từ 1 tới N. Bỏ hết các đoạn khác.
Dung tích càng lớn càng dễ đi, nên tìm kiếm nhị phân dung tích w. Để kiểm tra một w, xét các giao lộ theo thời gian tới tăng dần và giữ năng lượng còn lại nhiều nhất ở mỗi nơi, gặp trạm thì đầy lại bằng w. Tới được giao lộ N thì w là đủ.
''', ['5 6\n1 0 1 0 1\n1 2 2 5\n2 5 4 6\n1 3 3 4\n3 5 3 7\n1 4 1 9\n4 5 9 1', '2 1\n1 1\n1 2 1 1'], _robot, _robot2,
    an=[('2 2\n1 1\n1 2 5 10000\n2 1 10000 1', 'Phải chọn đường nhanh dù tốn năng lượng hơn.'), ('4 4\n1 1 0 1\n1 2 1 3\n2 4 1 4\n1 3 1 1\n3 4 1 5', 'Có hai đường nhanh như nhau.')],
    lon=[(['500 10000\n1 ', W(3, 498, '0|0|0|1'), ' 1\n', T(4, 500, 4, [1, 3], [1, 10000]), '\n', T(5, 500, 8, [2, 6], [1, 10000]), '\n', L(6, 9002, [1, 60], [400, 500], [9000, 10000], [1, 10000])], 'N = 500, M = 10000.'),
         (['500 499\n1 ', W(7, 498, '0'), ' 1\n', T(8, 500, 1, [1, 10000], [9000, 10000])], 'Đường đi rất dài, không có trạm ở giữa.')],
    ten={'t': '[d[2] for d in dong[2:]]', 'c': '[d[3] for d in dong[2:]]'})
