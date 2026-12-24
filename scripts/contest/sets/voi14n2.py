"""VOI 2014, ngày 2."""
from itertools import combinations

from kit import E, L, R, T, bai, dong


# ---------------------------------------------------------------- Trò chơi với những viên bi
def _bi(r):
    n = r.randint(2, 4)
    canh = r.choice([3, 4, 6])
    o = r.sample([(i, j) for i in range(-1, canh) for j in range(canh)], 2 * n)
    return '\n'.join([str(n), *(f'{x} {y}' for x, y in o)])


def _bi2(t):
    (n,), *p = dong(t)
    for i, j, k in combinations(range(2 * n), 3):
        (a, b), (c, d), (e, f) = p[i], p[j], p[k]
        if len({x < n for x in (i, j, k)}) == 2 and (c - a) * (f - b) == (d - b) * (e - a):
            return [(i + 1, j + 1, k + 1)]
    return -1


bai('voi14n2-a', 5, 'Ba điểm thẳng hàng, gom nhóm theo hướng', '''
Trên mặt bàn có 2N viên bi ở 2N vị trí khác nhau. Các viên từ 1 tới N màu đỏ, các viên từ N + 1 tới 2N màu xanh.
Hãy tìm ba viên bi i, j, k (i < j < k) nằm trên cùng một đường thẳng và không cùng một màu.
Nếu có nhiều cách chọn thì lấy cách có i nhỏ nhất, còn nhiều cách nữa thì lấy j nhỏ nhất, rồi tới k nhỏ nhất.
Vào: dòng đầu là N; 2N dòng sau, dòng thứ i gồm hai số X_i, Y_i là tọa độ của viên bi thứ i.
Ra: ba số i, j, k trên một dòng, hoặc -1 nếu không có ba viên bi nào thỏa mãn.
Giới hạn: 2 ≤ N ≤ 300, -10^6 ≤ X_i, Y_i ≤ 10^6.
''', '''
import sys
from math import gcd


def tim(n, x, y):
    for i in range(2 * n):
        # Gom các viên bi đứng sau i theo hướng nhìn từ i
        nhom = {}
        tot = (2 * n, 0)
        for j in range(i + 1, 2 * n):
            a = x[j] - x[i]
            b = y[j] - y[i]
            g = gcd(a, b)
            # Hai hướng ngược nhau cũng nằm trên một đường thẳng
            if a < 0 or (a == 0 and b < 0):
                g = -g
            huong = (a // g, b // g)
            if huong not in nhom:
                nhom[huong] = j
            else:
                dau = nhom[huong]
                if (dau < tot[0]) and not (i < n) == (dau < n) == (j < n):
                    tot = (dau, j)
        if tot[1] > 0:
            return i + 1, tot[0] + 1, tot[1] + 1
    return (-1,)


doc = sys.stdin.readline
n = int(doc())
x, y = [], []
for _ in range(2 * n):
    a, b = map(int, doc().split())
    x.append(a)
    y.append(b)
print(*tim(n, x, y))
''', '''
Thử mọi bộ ba viên bi thì quá chậm. Hãy cố định viên bi i nhỏ nhất rồi xét các viên bi đứng sau nó.
Hai viên bi j và k thẳng hàng với i khi hướng từ i tới j và hướng từ i tới k giống nhau hoặc ngược nhau. Hướng (a, b) được rút gọn bằng cách chia cho ước chung lớn nhất, rồi đổi dấu nếu cần để hai hướng ngược nhau trở thành một.
Dùng từ điển ghi lại viên bi đầu tiên của mỗi hướng. Khi gặp thêm viên bi k cùng hướng với viên bi đầu tiên j mà ba viên không cùng màu thì ta có một bộ ba. Lấy bộ có j nhỏ nhất, viên k gặp đầu tiên cũng là viên nhỏ nhất. Viên i đầu tiên có bộ ba cho ngay đáp án.
''', ['3\n0 0\n2 1\n5 5\n1 3\n4 2\n6 6', '2\n0 0\n1 0\n0 1\n1 1'], _bi, _bi2,
    an=[('2\n-1000000 -1000000\n1000000 1000000\n0 0\n5 6', 'Viên bi thứ ba nằm giữa hai viên bi đầu.'), ('3\n0 0\n1 1\n2 2\n9 0\n0 7\n5 1', 'Ba viên bi thẳng hàng nhưng cùng màu.')],
    lon=[(['300\n', L(3, 600, [-1000000, 1000000], [-1000000, 1000000])], 'N lớn nhất, các viên bi rải khắp mặt bàn.'), ('300\n' + '\n'.join(f'{i} {i * i}' for i in range(-300, 300)), 'Không có ba viên bi nào thẳng hàng.')],
    ten={'X': '[d[0] for d in dong[1:]]', 'Y': '[d[1] for d in dong[1:]]'}, ngoai=('i', 'j', 'k'))


# ---------------------------------------------------------------- Chất lượng dịch vụ
def _qos(r):
    n = r.randint(2, 6)
    cap = [(i, i + 1) for i in range(1, n)] if r.random() < 0.7 else []
    khac = [(i, j) for i in range(1, n + 1) for j in range(1, n + 1) if i != j and (i, j) not in cap]
    cap += r.sample(khac, r.randint(1, min(len(khac), 8)))
    r.shuffle(cap)
    return '\n'.join([f'{n} {len(cap)} {r.randint(2, n)} {r.randint(1, 5)}', *(f'{u} {v} {r.randint(2, 5)}' for u, v in cap)])


def _qos2(t):
    (n, _, cuoi, k), *canh = dong(t)
    tim = []

    def di(duong, tre):
        if duong[-1] == cuoi:
            tim.append((tre, duong))
            return
        for u, v, c in canh:
            if u == duong[-1] and v not in duong:
                di((*duong, v), tre + c)
    di((1,), 0)
    if not tim:
        return -1
    moc = min(tim)[0] + min(c for _, _, c in canh)
    tim = sorted(d for tre, d in tim if tre <= moc)
    return [tim[k - 1]] if len(tim) >= k else -1


bai('voi14n2-b', 5, 'Đếm đường đi, tìm đường thứ K theo thứ tự', '''
Mạng có N nút và M kênh truyền một chiều, mỗi kênh đi từ nút u tới nút v và có độ trễ C. Theo mỗi chiều, giữa hai nút có nhiều nhất một kênh. Độ trễ của một đường truyền bằng tổng độ trễ của các kênh trên đường.
Gọi D là độ trễ nhỏ nhất của một đường truyền từ nút 1 tới nút T, gọi E là độ trễ nhỏ nhất trong tất cả các kênh. Một đường truyền từ nút 1 tới nút T đạt chất lượng nếu có độ trễ không quá D + E.
Mỗi đường truyền được ghi lại bằng dãy các nút đi qua. Xếp các đường đạt chất lượng theo thứ tự: so sánh nút đầu tiên khác nhau, đường nào có nút nhỏ hơn thì đứng trước. Hãy tìm đường đứng thứ K.
Vào: dòng đầu gồm bốn số N, M, T, K; M dòng sau, mỗi dòng gồm ba số u v C.
Ra: các nút của đường truyền đứng thứ K trên một dòng, hoặc -1 nếu có ít hơn K đường đạt chất lượng.
Giới hạn: 2 ≤ N ≤ 1000, 1 ≤ M ≤ 5000, 2 ≤ T ≤ N, 1 ≤ K ≤ 10^9, 1 ≤ C ≤ 50, u khác v.
''', '''
import heapq
import sys

VO_CUNG = 10 ** 9


def tre_toi(t, ve, n):
    """Độ trễ nhỏ nhất từ mỗi nút tới nút t, đi ngược các kênh từ t."""
    d = [VO_CUNG] * (n + 1)
    d[t] = 0
    hang_doi = [(0, t)]
    while hang_doi:
        x, v = heapq.heappop(hang_doi)
        if x > d[v]:
            continue
        for u, c in ve[v]:
            if x + c < d[u]:
                d[u] = x + c
                heapq.heappush(hang_doi, (x + c, u))
    return d


def tim(n, t, k, e, ve):
    d = tre_toi(t, ve, n)
    if d[1] == VO_CUNG:
        return [-1]
    # ra[u]: các kênh (v, phần trễ thêm so với đường nhanh nhất), bỏ kênh làm trễ quá e
    ra = [[] for _ in range(n + 1)]
    for v in range(1, n + 1):
        for u, c in ve[v]:
            if d[v] < VO_CUNG and c + d[v] - d[u] <= e:
                ra[u].append((v, c + d[v] - d[u]))
    # dem[s][u]: số đường từ u tới t mà tổng phần trễ thêm không quá s, đếm tới k là đủ
    thu_tu = sorted(range(1, n + 1), key=lambda u: d[u])
    dem = []
    for s in range(e + 1):
        nay = [0] * (n + 1)
        dem.append(nay)
        nay[t] = 1
        for u in thu_tu:
            if u != t:
                tong = 0
                for v, them in ra[u]:
                    if them <= s:
                        tong += dem[s - them][v]
                nay[u] = min(tong, k)
    if dem[e][1] < k:
        return [-1]
    duong = [1]
    con = e
    while duong[-1] != t:
        for v, them in sorted(ra[duong[-1]]):
            if them <= con:
                if k <= dem[con - them][v]:
                    duong.append(v)
                    con -= them
                    break
                k -= dem[con - them][v]
    return duong


doc = sys.stdin.readline
n, m, t, k = map(int, doc().split())
ve = [[] for _ in range(n + 1)]
e = VO_CUNG
for _ in range(m):
    u, v, c = map(int, doc().split())
    ve[v].append((u, c))
    e = min(e, c)
print(*tim(n, t, k, e, ve))
''', '''
Tính độ trễ nhỏ nhất từ mỗi nút tới nút T bằng Dijkstra đi ngược các kênh. Khi đó mỗi kênh (u, v) có một phần trễ thêm: C + (độ trễ từ v tới T) - (độ trễ từ u tới T), luôn không âm.
Một đường truyền đạt chất lượng khi tổng phần trễ thêm của các kênh trên đường không quá E. Đi vòng lại một nút phải tốn ít nhất hai kênh, tức ít nhất 2E, nên các đường này không đi qua nút nào hai lần.
Đếm số đường từ mỗi nút tới T với từng mức trễ thêm còn được dùng, mức nhỏ trước, trong cùng một mức thì nút gần T trước. Sau đó đi từ nút 1: xét các nút kế tiếp theo thứ tự tăng dần, nếu số đường đi qua nút đó từ K trở lên thì đi vào, ngược lại trừ số đó khỏi K rồi xét nút tiếp theo.
''', ['5 7 5 3\n1 2 2\n1 3 3\n2 4 2\n3 4 2\n4 5 3\n2 5 6\n3 5 9', '3 2 3 2\n1 2 1\n2 3 1'], _qos, _qos2,
    an=[('2 1 2 1\n1 2 50', 'Mạng chỉ có một kênh.'), ('4 3 4 1\n1 2 1\n2 3 1\n4 3 1', 'Không có đường tới nút T.'), ('5 6 5 1\n1 2 2\n2 3 3\n2 4 2\n3 5 2\n4 5 2\n1 5 4', 'Đi qua nút 2 là đã dùng hết phần trễ được phép.')],
    lon=[(['1000 5000 1000 1000000000\n', T(3, 1000, 1, [20, 20]), '\n', T(4, 1000, 3, [20, 22]), '\n', T(5, 1000, 5, [40, 45]), '\n', T(6, 1000, 8, [45, 50]), '\n', T(7, 1000, 9, [47, 50]), '\n1 7 50\n1 8 50\n1 9 50\n1 6 50\n1 5 50'], 'N, M, K lớn nhất.') ,
         (['1000 4000 2 5\n', E(8, 1000, 4000, [1, 50])], 'Mạng ngẫu nhiên.')],
    ten={'T': 'dong[0][2]', 'K': 'dong[0][3]'})


# ---------------------------------------------------------------- Chọn công việc
def _viec(r):
    n = r.randint(1, 8)
    rb = [tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, 9))] if n > 1 else []
    return '\n'.join([f'{n} {len(rb)}', ' '.join(str(r.randint(-9, 9)) for _ in range(n)), *(f'{u} {v}' for u, v in rb)])


def _viec2(t):
    (n, _), p, *rb = dong(t)
    return max(sum(p[i] for i in range(n) if tap >> i & 1) for tap in range(2 ** n) if all(tap >> v - 1 & 1 or not tap >> u - 1 & 1 for u, v in rb))


bai('voi14n2-c', 5, 'Luồng cực đại, lát cắt nhỏ nhất', '''
Công ty có N việc có thể nhận. Làm việc thứ i thì lãi P_i đồng, P_i âm nghĩa là việc đó bị lỗ. Có M ràng buộc, ràng buộc (u, v) nghĩa là: nếu nhận việc u thì cũng phải nhận việc v.
Công ty được nhận bao nhiêu việc tùy ý, cũng có thể không nhận việc nào. Hãy chọn các việc để tổng số tiền lãi lớn nhất.
Vào: dòng đầu là N và M; dòng hai là N số của dãy P; M dòng sau, mỗi dòng gồm hai số u và v.
Ra: tổng số tiền lãi lớn nhất.
Giới hạn: 1 ≤ N ≤ 100, 0 ≤ M ≤ 500, -10^6 ≤ P_i ≤ 10^6. Các việc đánh số từ 1 tới N, u khác v.
''', '''
from collections import deque

VO_CUNG = 10 ** 12

n, m = map(int, input().split())
p = list(map(int, input().split()))
# Mạng gồm nguồn 0, các việc từ 1 tới n và đích n + 1. con[u][v]: lượng còn chảy được từ u sang v
con = [{} for _ in range(n + 2)]


def them_ong(u, v, suc):
    con[u][v] = con[u].get(v, 0) + suc
    con[v].setdefault(u, 0)


for i in range(n):
    if p[i] > 0:
        them_ong(0, i + 1, p[i])
    elif p[i] < 0:
        them_ong(i + 1, n + 1, -p[i])
for _ in range(m):
    u, v = map(int, input().split())
    them_ong(u, v, VO_CUNG)


def tang_luong():
    """Tìm đường ngắn nhất từ nguồn tới đích còn chảy được, trả về lượng chảy thêm."""
    truoc = {0: 0}
    hang_doi = deque([0])
    while hang_doi and n + 1 not in truoc:
        u = hang_doi.popleft()
        for v, suc in con[u].items():
            if suc > 0 and v not in truoc:
                truoc[v] = u
                hang_doi.append(v)
    if n + 1 not in truoc:
        return 0
    duong = []
    v = n + 1
    while v != 0:
        duong.append((truoc[v], v))
        v = truoc[v]
    luong = min(con[u][v] for u, v in duong)
    for u, v in duong:
        con[u][v] -= luong
        con[v][u] += luong
    return luong


lai = sum(x for x in p if x > 0)
while True:
    luong = tang_luong()
    if luong == 0:
        break
    lai -= luong
print(lai)
''', '''
Bắt đầu với tổng tiền lãi của mọi việc có lãi. Mỗi việc có lãi mà không nhận thì mất phần lãi đó, mỗi việc lỗ phải nhận thì mất phần lỗ. Cần làm cho tổng số tiền mất đi nhỏ nhất.
Dựng một mạng ống nước: nguồn nối tới mỗi việc có lãi bằng ống có sức chứa bằng tiền lãi, mỗi việc lỗ nối tới đích bằng ống có sức chứa bằng tiền lỗ, mỗi ràng buộc (u, v) là một ống từ u tới v có sức chứa vô hạn.
Cắt một số ống để nước không chảy được từ nguồn tới đích chính là chọn việc nào không nhận và việc lỗ nào phải nhận. Lát cắt nhỏ nhất bằng luồng lớn nhất. Vậy đáp án bằng tổng tiền lãi trừ đi luồng cực đại.
''', ['4 3\n10 -4 -3 5\n1 2\n1 3\n4 3', '2 1\n5 -9\n1 2'], _viec, _viec2,
    an=[('1 0\n-1000000', 'Việc duy nhất bị lỗ.'), ('1 0\n1000000', 'Việc duy nhất có lãi.'), ('3 3\n4 -1 -2\n1 2\n2 3\n3 1', 'Các việc ràng buộc lẫn nhau thành vòng.'), ('3 2\n0 7 -7\n2 3\n1 3', 'Có việc không lãi không lỗ.')],
    lon=[(['100 500\n', R(3, 100, -1000000, 1000000), '\n', E(4, 100, 500)], 'N và M lớn nhất.'), (['100 500\n', R(5, 50, 1, 1000000), ' ', R(6, 50, -1000000, -1), '\n', E(7, 50, 200), '\n', L(8, 300, [1, 50], [51, 100])], 'Việc có lãi phụ thuộc nhiều việc lỗ.')])
