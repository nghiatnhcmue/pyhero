"""Đề ôn thi cấp Thành phố số 4. Vào ra bằng tệp."""
from kit import A, E, R, T, W, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Số có nhiều ước nhất
def _uoc(r):
    n = r.randint(1, 7)
    return f"{n}\n{' '.join(str(r.randint(1, r.choice([12, 40, 200]))) for _ in range(n))}"


def _uoc2(t):
    dem = {x: sum(x % d == 0 for d in range(1, x + 1)) for x in so(t)[1:]}
    x = min(dem, key=lambda x: (-dem[x], x))
    return f'{x} {dem[x]}'


bai('tp04-a', 4, 'Đếm ước số', '''
Cho N số nguyên dương A_1, A_2, ..., A_N. Hãy tìm số có nhiều ước nhất trong N số đó. Nếu nhiều số cùng có số ước nhiều nhất thì chọn số nhỏ nhất. Ước của một số tính cả 1 và chính số đó.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: hai số trên một dòng: số tìm được và số ước của nó.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ A_i ≤ 10^6.
''', '''
def so_uoc(x):
    dem = 0
    d = 1
    while d * d < x:
        if x % d == 0:
            dem += 2
        d += 1
    if d * d == x:
        dem += 1
    return dem


with open('BAI1.INP') as f:
    n = int(f.readline())
    a = list(map(int, f.readline().split()))
tot = 0
nhieu = 0
for x in a:
    u = so_uoc(x)
    if u > nhieu or (u == nhieu and x < tot):
        tot = x
        nhieu = u
with open('BAI1.OUT', 'w') as f:
    print(tot, nhieu, file=f)
''', '''
Viết một hàm đếm ước của x rồi dùng cho từng số.
Thử mọi d từ 1 tới x thì mất tới một triệu bước cho mỗi số. Các ước luôn đi thành cặp d và x // d, nên chỉ cần thử d tới căn bậc hai của x.
Mỗi d nhỏ hơn căn bậc hai mà x chia hết thì đếm hai ước. Nếu x là số chính phương thì căn bậc hai chỉ đếm một lần. Khi so sánh nhớ xét trường hợp số ước bằng nhau thì lấy số nhỏ hơn.
''', ['5\n12 7 18 16 5', '3\n9 4 25'], _uoc, _uoc2, tep='BAI1',
    an=[('1\n1', 'Số 1 chỉ có một ước.'), ('4\n36 48 24 36', 'Có số chính phương.')],
    lon=[(['1000\n', R(3, 999, 1, 1000), ' 1000'], 'Các số tới 1000, thử hết mọi ước vẫn kịp.'), (['1000\n', R(4, 999, 500000, 1000000), ' 1000000'], 'Thử hết mọi ước của từng số sẽ quá giờ.')],
    phan=(60, 'A_i ≤ 1000', lambda t: max(so(t)[1:]) <= 1000))


# ---------------------------------------------------------------- Bài 2. Hái trái cây
def _cay(r):
    n = r.randint(1, 10)
    return f"{n} {r.randint(1, min(n, 4))}\n{' '.join(str(r.randint(1, 5)) for _ in range(n))}"


def _cay2(t):
    n, k, *a = so(t)
    return max(j - i for i in range(n) for j in range(i + 1, n + 1) if len(set(a[i:j])) <= k)


bai('tp04-b', 4, 'Hai con trỏ và từ điển đếm', '''
Dọc con đường làng có N cây ăn quả, cây thứ i cho quả loại A_i. Bạn Minh mang theo K chiếc giỏ. Mỗi giỏ chỉ đựng quả cùng một loại, đựng bao nhiêu cũng được. Minh chọn một cây để bắt đầu rồi đi về phía cuối đường, tới cây nào cũng hái đúng một quả. Minh dừng lại khi gặp quả không bỏ được vào giỏ nào hoặc khi hết cây.
Minh hái được nhiều nhất bao nhiêu quả?
Vào: dòng đầu là N và K; dòng hai là N số của dãy A.
Ra: số quả nhiều nhất.
Giới hạn: 1 ≤ K ≤ N ≤ 10^5, 1 ≤ A_i ≤ 10^9.
''', '''
with open('BAI2.INP') as f:
    n, k = map(int, f.readline().split())
    a = list(map(int, f.readline().split()))
# dem[x]: số quả loại x trong đoạn từ dau tới cuoi
dem = {}
dau = 0
nhieu_nhat = 0
for cuoi in range(n):
    x = a[cuoi]
    dem[x] = dem.get(x, 0) + 1
    while len(dem) > k:
        y = a[dau]
        dem[y] -= 1
        if dem[y] == 0:
            del dem[y]
        dau += 1
    nhieu_nhat = max(nhieu_nhat, cuoi - dau + 1)
with open('BAI2.OUT', 'w') as f:
    print(nhieu_nhat, file=f)
''', '''
Bài toán hỏi đoạn cây liền nhau dài nhất có không quá K loại quả khác nhau.
Giữ một đoạn đang xét. Thêm cây mới vào bên phải, nếu có hơn K loại thì bỏ dần cây bên trái cho tới khi còn K loại.
Dùng từ điển đếm số quả của từng loại trong đoạn. Loại nào giảm về 0 thì xóa khỏi từ điển, nhờ đó len(dem) luôn là số loại khác nhau. Mỗi cây được thêm và bỏ nhiều nhất một lần.
''', ['7 2\n1 2 1 3 3 1 3', '3 3\n5 6 7'], _cay, _cay2, tep='BAI2',
    an=[('1 1\n1000000000', 'Chỉ có một cây.'), ('6 1\n2 2 3 3 3 2', 'Chỉ có một chiếc giỏ.')],
    lon=[(['1000 5\n', R(3, 1000, 1, 12)], 'N = 1000.'), (['100000 200\n', R(4, 100000, 1, 220)], 'Với mỗi cây bắt đầu lại đếm từ đầu sẽ quá giờ.'),
         (['100000 100000\n', R(5, 100000, 1, 1000000000)], 'Đủ giỏ cho mọi loại quả.')],
    phan=(50, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))


# ---------------------------------------------------------------- Bài 3. Cắt thanh nhôm
def _nhom(r):
    n = r.randint(1, 9)
    return f"{n} {r.randint(0, 6)}\n{' '.join(str(r.randint(1, 8) * r.randint(1, i + 1)) for i in range(n))}"


def _nhom2(t):
    n, c, *p = so(t)
    tot = 0
    for cat in range(1 << (n - 1)):
        doan, dai = [], 1
        for i in range(n - 1):
            if cat >> i & 1:
                doan.append(dai)
                dai = 0
            dai += 1
        tot = max(tot, sum(p[x - 1] for x in doan + [dai]) - c * len(doan))
    return tot


bai('tp04-c', 5, 'Quy hoạch động tối ưu', '''
Xưởng cơ khí có một thanh nhôm dài N mét. Một đoạn nhôm dài i mét bán được P_i nghìn đồng. Người thợ được cắt thanh nhôm thành các đoạn có độ dài là số nguyên mét, mỗi nhát cắt tốn C nghìn đồng tiền công. Cũng có thể để nguyên thanh, không cắt nhát nào.
Tính số tiền lớn nhất thu được sau khi trừ tiền công cắt.
Vào: dòng đầu là N và C; dòng hai là N số P_1, P_2, ..., P_N.
Ra: số tiền lớn nhất, tính bằng nghìn đồng.
Giới hạn: 1 ≤ N ≤ 1000, 0 ≤ C ≤ 1000, 1 ≤ P_i ≤ 10^6.
''', '''
with open('BAI3.INP') as f:
    n, c = map(int, f.readline().split())
    p = [0] + list(map(int, f.readline().split()))
# tot[d]: số tiền lớn nhất thu được từ thanh dài d mét
tot = [0] * (n + 1)
for d in range(1, n + 1):
    tot[d] = p[d]
    for i in range(1, d):
        tot[d] = max(tot[d], p[i] - c + tot[d - i])
with open('BAI3.OUT', 'w') as f:
    print(tot[n], file=f)
''', '''
Thanh dài N mét có N - 1 chỗ có thể cắt, mỗi chỗ cắt hoặc không cắt, nên có 2^(N-1) cách. Chỉ thử hết được khi N nhỏ.
Xét đoạn đầu tiên bên trái dài i mét: phần còn lại là một thanh dài N - i mét, cũng cần cắt sao cho được nhiều tiền nhất.
Gọi tot[d] là số tiền lớn nhất với thanh dài d mét. Để nguyên thì được P_d. Cắt đoạn đầu dài i thì được P_i - C + tot[d - i]. Tính tot theo d tăng dần, mỗi d thử mọi i.
''', ['4 1\n2 7 8 11', '5 3\n1 2 3 4 20'], _nhom, _nhom2, tep='BAI3',
    an=[('1 0\n1', 'Không cắt được nữa.'), ('3 0\n4 5 6', 'Cắt không mất tiền.')],
    lon=[(['15 100\n', R(3, 15, 1, 1000)], 'N = 15.'), (['1000 1000\n', R(4, 999, 1, 1000000), ' 1000000'], 'Thử mọi cách cắt sẽ không bao giờ xong.'),
         (['1000 7\n', A(1000, 10, 9)], 'Giá tăng đều theo độ dài.')],
    phan=(50, 'N ≤ 15', lambda t: so(t)[0] <= 15), ten={'p': 'dong[1]'})


# ---------------------------------------------------------------- Bài 4. Đón bạn
def _don(r):
    n = r.randint(3, 7)
    canh = [f'{u} {v} {r.randint(1, 20)}' for u, v in (r.sample(range(1, n + 1), 2) for _ in range(r.randint(1, 2 * n)))]
    return f'{n} {len(canh)} {r.randint(2, n - 1)}\n' + '\n'.join(canh)


def _don2(t):
    (n, _, k), *canh = dong(t)
    vo_cung = 10 ** 15
    d = [[0 if i == j else vo_cung for j in range(n + 1)] for i in range(n + 1)]
    for u, v, w in canh:
        d[u][v] = d[v][u] = min(d[u][v], w)
    for x in range(1, n + 1):
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                d[i][j] = min(d[i][j], d[i][x] + d[x][j])
    tong = d[1][k] + d[k][n]
    return tong if tong < vo_cung else -1


bai('tp04-d', 5, 'Đường đi ngắn nhất (Dijkstra)', '''
Thành phố có N giao lộ và M con đường hai chiều, con đường thứ i nối hai giao lộ u, v và dài d mét. Bạn Hà đi từ giao lộ 1 tới giao lộ N và phải ghé qua giao lộ K để đón bạn. Hà được đi qua một giao lộ hay một con đường nhiều lần.
Tính quãng đường ngắn nhất Hà phải đi.
Vào: dòng đầu là N, M và K; M dòng sau, mỗi dòng gồm ba số u v d. Các giao lộ đánh số từ 1 tới N.
Ra: quãng đường ngắn nhất, hoặc -1 nếu không đi được.
Giới hạn: 3 ≤ N ≤ 5000, 1 ≤ M ≤ 20000, 1 < K < N, 1 ≤ d ≤ 10^6.
''', '''
import heapq

with open('BAI4.INP') as f:
    n, m, k = map(int, f.readline().split())
    ke = [[] for _ in range(n + 1)]
    for _ in range(m):
        u, v, d = map(int, f.readline().split())
        ke[u].append((v, d))
        ke[v].append((u, d))
VO_CUNG = 10 ** 18
# xa[u]: quãng đường ngắn nhất từ giao lộ k tới u
xa = [VO_CUNG] * (n + 1)
xa[k] = 0
hang_doi = [(0, k)]
while hang_doi:
    qd, u = heapq.heappop(hang_doi)
    if qd > xa[u]:
        continue
    for v, d in ke[u]:
        if qd + d < xa[v]:
            xa[v] = qd + d
            heapq.heappush(hang_doi, (xa[v], v))
tong = xa[1] + xa[n]
if tong >= VO_CUNG:
    tong = -1
with open('BAI4.OUT', 'w') as f:
    print(tong, file=f)
''', '''
Hành trình gồm hai chặng độc lập: từ 1 tới K và từ K tới N. Mỗi chặng đi theo đường ngắn nhất.
Đường đi được cả hai chiều nên quãng đường từ 1 tới K bằng quãng đường từ K tới 1. Vì vậy chỉ cần tìm đường ngắn nhất từ một nơi là K.
Chạy Dijkstra từ K với hàng đợi ưu tiên: mỗi lần lấy giao lộ gần nhất chưa chốt rồi thử đi tiếp sang các giao lộ kề. Đáp án là tổng khoảng cách tới 1 và tới N. Nếu một trong hai nơi không tới được thì in -1.
''', ['5 6 4\n1 2 3\n2 3 4\n3 5 2\n1 3 10\n3 4 1\n2 4 9', '4 2 2\n1 2 5\n3 4 6'], _don, _don2, tep='BAI4',
    an=[('3 2 2\n1 2 1\n2 3 1000000', 'Chỉ có một đường đi.'), ('3 1 2\n1 2 5', 'Chỉ có một con đường, không tới được nơi đến.'), ('3 2 2\n1 3 1\n3 2 4', 'Phải đi qua nơi đến rồi quay lại.')],
    lon=[(['100 400 50\n', T(3, 100, 5, [1, 1000]), '\n', E(4, 100, 301, [1, 5000])], 'N = 100.'),
         (['5000 20000 2500\n', T(5, 5000, 3, [1, 100000]), '\n', E(6, 5000, 15001, [500000, 1000000])], 'Mỗi lần tìm giao lộ gần nhất mà duyệt hết N giao lộ thì sẽ chậm.'),
         (['5000 19999 4999\n', E(7, 4998, 19999, [1, 1000000])], 'Có giao lộ không nối với nơi nào.')],
    phan=(50, 'N ≤ 100', lambda t: so(t)[0] <= 100))


# ---------------------------------------------------------------- Bài 5. Bảng quảng cáo
def _bang(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(str(r.randint(1, r.choice([4, 12]))) for _ in range(n))}"


def _bang2(t):
    n, *a = so(t)
    return max((j - i) * min(a[i:j]) for i in range(n) for j in range(i + 1, n + 1))


bai('tp04-e', 5, 'Ngăn xếp đơn điệu', '''
Trên một con phố có N tòa nhà xây sát nhau thành một hàng, tòa nào cũng rộng 1 mét, tòa thứ i cao A_i mét. Người ta muốn treo một tấm bảng quảng cáo hình chữ nhật lên mặt trước của dãy nhà. Các cạnh của bảng nằm ngang và thẳng đứng, bảng không được nhô ra ngoài các tòa nhà.
Tính diện tích lớn nhất của tấm bảng.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: diện tích lớn nhất, tính bằng mét vuông.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ 10^9.
''', '''
with open('BAI5.INP') as f:
    n = int(f.readline())
    a = list(map(int, f.readline().split()))
lon_nhat = 0
# Ngăn xếp giữ các cặp (vị trí trái nhất mà bảng cao h còn kéo tới được, h), h tăng dần
chong = []
# Thêm một tòa nhà cao 0 ở cuối để lấy hết các cặp còn lại ra
for i, cao in enumerate(a + [0]):
    trai = i
    while chong and chong[-1][1] >= cao:
        trai, h = chong.pop()
        lon_nhat = max(lon_nhat, h * (i - trai))
    chong.append((trai, cao))
with open('BAI5.OUT', 'w') as f:
    print(lon_nhat, file=f)
''', '''
Tấm bảng lớn nhất luôn cao bằng đúng một tòa nhà nào đó. Với mỗi tòa nhà, hãy tìm xem bảng cao bằng tòa nhà ấy kéo sang trái và sang phải được bao xa.
Kéo từng bước sang hai bên thì mất khoảng N × N bước. Cần biết ngay tòa nhà thấp hơn gần nhất ở mỗi bên.
Dùng ngăn xếp giữ các chiều cao tăng dần. Gặp tòa nhà thấp hơn thì các chiều cao lớn hơn ở đỉnh ngăn xếp không kéo sang phải được nữa: lấy ra, tính diện tích rồi ghi lại vị trí trái nhất cho tòa nhà mới. Mỗi tòa nhà vào và ra ngăn xếp đúng một lần.
''', ['7\n2 1 5 6 2 3 1', '4\n3 3 3 3'], _bang, _bang2, tep='BAI5',
    an=[('1\n1000000000', 'Chỉ có một tòa nhà.'), ('5\n1 2 3 4 5', 'Các tòa nhà cao dần.'), ('5\n5 4 3 2 1', 'Các tòa nhà thấp dần.')],
    lon=[(['1000\n', R(3, 1000, 1, 1000)], 'N = 1000.'), (['100000\n', A(100000, 1, 1)], 'Các tòa nhà cao dần: kéo từng bước sang hai bên sẽ quá giờ.'),
         (['100000\n', W(4, 100000, '7|8|9|1000000000')], 'Nhiều tòa nhà cao gần bằng nhau.')],
    phan=(40, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))
