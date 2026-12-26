"""Đề ôn thi cấp Thành phố số 7."""
import math
from itertools import combinations, product

from kit import A, D, E, R, T, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Chữ số 0 tận cùng
def _khong(r):
    a = r.randint(1, r.choice([5, 60, 700]))
    return f'{a} {a + r.randint(0, r.choice([3, 30]))}'


def _khong2(t):
    a, b = so(t)
    tich = str(math.prod(range(a, b + 1)))
    return len(tich) - len(tich.rstrip('0'))


bai('tp07-a', 4, 'Phân tích thừa số, đếm bội', '''
Cho hai số nguyên dương A và B. Gọi P là tích của tất cả các số nguyên từ A tới B: P = A × (A + 1) × ... × B.
Hỏi P có bao nhiêu chữ số 0 liền nhau ở tận cùng?
Vào: một dòng gồm hai số A và B.
Ra: số chữ số 0 ở tận cùng của P.
Giới hạn: 1 ≤ A ≤ B ≤ 10^18.
''', '''
def so_lan(n, p):
    """Số thừa số nguyên tố p có trong tích 1 x 2 x ... x n."""
    dem = 0
    while n > 0:
        n //= p
        dem += n
    return dem


a, b = map(int, input().split())
so_2 = so_lan(b, 2) - so_lan(a - 1, 2)
so_5 = so_lan(b, 5) - so_lan(a - 1, 5)
print(min(so_2, so_5))
''', '''
Một chữ số 0 ở tận cùng sinh ra từ một thừa số 10 = 2 × 5. Vậy cần đếm số thừa số 2 và số thừa số 5 trong tích.
Số chữ số 0 bằng số nhỏ hơn trong hai số đếm đó. Đừng chỉ đếm thừa số 5: đoạn từ 25 tới 25 có hai thừa số 5 nhưng không có chữ số 0 nào.
Trong tích từ 1 tới n, số thừa số 5 là n // 5 + n // 25 + n // 125 + ... Thừa số trong đoạn từ A tới B bằng của tích từ 1 tới B trừ đi của tích từ 1 tới A - 1. Cách này chỉ cần vài chục phép chia dù B rất lớn.
''', ['3 11', '25 25'], _khong, _khong2,
    an=[('1 1', 'Tích bằng 1.'), ('10 10', 'Đoạn chỉ có một số.'), ('125 127', 'Nhiều thừa số 5, ít thừa số 2.')],
    lon=[('1 1000', 'B = 1000: tính luôn tích P vẫn kịp.'), ('1 1000000000000000000', 'Không thể nhân từng số.'),
         ('931322574615478515 931322574615478626', 'Đoạn ngắn gồm các số rất lớn.')],
    phan=(60, 'B ≤ 1000', lambda t: so(t)[1] <= 1000))


# ---------------------------------------------------------------- Bài 2. Ba món quà
def _qua(r):
    a = r.sample(range(1, 21), r.randint(3, 10))
    return f"{len(a)} {r.choice([sum(r.sample(a, 3)), r.randint(6, 50)])}\n{' '.join(map(str, a))}"


def _qua2(t):
    _, s, *a = so(t)
    return sum(sum(bo) == s for bo in combinations(a, 3))


bai('tp07-b', 4, 'Sắp xếp và hai con trỏ', '''
Cửa hàng có N món quà với giá khác nhau, món thứ i giá A_i nghìn đồng. Bạn Mai muốn mua đúng 3 món có tổng giá tiền đúng bằng S nghìn đồng.
Hỏi Mai có bao nhiêu cách chọn? Thứ tự chọn không quan trọng.
Vào: dòng đầu là N và S; dòng hai là N số của dãy A.
Ra: số cách chọn.
Giới hạn: 3 ≤ N ≤ 1000, 1 ≤ A_i ≤ 10^6, 1 ≤ S ≤ 3 × 10^6.
''', '''
n, s = map(int, input().split())
a = sorted(map(int, input().split()))
cach = 0
for i in range(n - 2):
    # a[i] là món rẻ nhất, tìm hai món còn lại ở bên phải
    trai = i + 1
    phai = n - 1
    while trai < phai:
        tong = a[i] + a[trai] + a[phai]
        if tong == s:
            cach += 1
            trai += 1
            phai -= 1
        elif tong < s:
            trai += 1
        else:
            phai -= 1
print(cach)
''', '''
Ba vòng lặp với N = 1000 có hơn 160 triệu bộ ba, quá chậm.
Cố định món rẻ nhất thì bài toán còn lại là tìm hai món có tổng cho trước.
Sắp xếp giá tăng dần. Với mỗi món i, đặt một con trỏ ngay sau i và một con trỏ ở cuối dãy. Tổng nhỏ hơn S thì dời con trỏ trái sang phải để tăng tổng, lớn hơn S thì dời con trỏ phải sang trái. Mỗi món i chỉ mất khoảng N bước.
''', ['5 12\n1 5 3 4 7', '3 10\n2 3 4'], _qua, _qua2,
    an=[('4 1\n1 2 3 4', 'Không đủ tiền mua ba món.'), ('3 6\n3 1 2', 'Mua hết cả ba món.')],
    lon=[(['100 150\n', D(3, 100, 1, 120)], 'N = 100.'), (['1000 6000\n', D(4, 1000, 1, 4000)], 'Ba vòng lặp sẽ quá giờ.'),
         (['1000 3000000\n', A(1000, 1000000, -7)], 'S lớn nhất nhưng các món có giá khác nhau.')],
    phan=(50, 'N ≤ 100', lambda t: so(t)[0] <= 100))


# ---------------------------------------------------------------- Bài 3. Sơn hàng rào
def _rao(r):
    if r.random() < 0.6:
        return f'{r.randint(1, 7)} {r.randint(1, 4)}'
    return f'{r.randint(1, 60)} {r.choice([1, 2, 3, r.randint(4, 10 ** 9)])}'


def _rao2(t):
    n, k = so(t)
    if n <= 7 and k <= 4:
        return sum(all(len(set(m[i:i + 3])) > 1 for i in range(n - 2)) for m in product(range(k), repeat=n))
    # f[i] = (f[i-1] + f[i-2]) * (k - 1)
    f = [k, k * k]
    while len(f) < n:
        f.append((f[-1] + f[-2]) * (k - 1))
    return f[n - 1] % (10 ** 9 + 7)


bai('tp07-c', 5, 'Quy hoạch động đếm cấu hình', '''
Hàng rào có N thanh gỗ xếp thành một hàng. Mỗi thanh được sơn một trong K màu. Để hàng rào không đơn điệu, không được có ba thanh liền nhau cùng một màu.
Hỏi có bao nhiêu cách sơn?
Vào: một dòng gồm hai số N và K.
Ra: phần dư của số cách sơn khi chia cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ K ≤ 10^9.
''', '''
n, k = map(int, input().split())
MOD = 10 ** 9 + 7
# khac: số cách mà thanh cuối khác màu thanh trước nó. giong: số cách mà hai thanh cuối cùng màu.
khac = k
giong = 0
for _ in range(n - 1):
    khac, giong = (khac + giong) * (k - 1) % MOD, khac
print((khac + giong) % MOD)
''', '''
Hàng rào ngắn thì thử mọi cách sơn. Hàng rào dài thì hãy sơn từ trái sang phải và chỉ nhớ những gì cần cho thanh tiếp theo.
Khi sơn thanh tiếp theo, chỉ cần biết hai thanh cuối có cùng màu hay không: nếu cùng màu thì thanh mới bắt buộc phải khác màu.
Giữ hai số: khac là số cách có thanh cuối khác thanh trước, giong là số cách có hai thanh cuối cùng màu. Thêm một thanh thì khac mới bằng (khac + giong) * (K - 1), còn giong mới bằng khac cũ.
''', ['3 2', '4 3'], _rao, _rao2,
    an=[('1 1', 'Chỉ có một thanh.'), ('3 1', 'Chỉ có một màu nên ba thanh bị trùng.'), ('2 1000000000', 'Rất nhiều màu.'), ('8 4', 'Thử mọi cách sơn vẫn kịp.')],
    lon=[('100000 3', 'Thử mọi cách sơn sẽ không bao giờ xong.'), ('100000 999999999', 'Nhớ lấy dư ở mỗi bước.'), ('99999 1', 'Hàng rào dài, chỉ có một màu.')],
    phan=(50, 'N ≤ 8 và K ≤ 4', lambda t: so(t)[0] <= 8 and so(t)[1] <= 4))


# ---------------------------------------------------------------- Bài 4. Phiếu đi xe miễn phí
def _phieu(r):
    n = r.randint(2, 7)
    canh = [f'{u} {v} {r.randint(1, 20)}' for u, v in (r.sample(range(1, n + 1), 2) for _ in range(r.randint(1, 2 * n)))]
    return f'{n} {len(canh)}\n' + '\n'.join(canh)


def _phieu2(t):
    (n, _), *canh = dong(t)
    vo_cung = 10 ** 15

    def ngan_nhat(ds):
        d = [vo_cung] * (n + 1)
        d[1] = 0
        for _ in range(n):
            for u, v, c in ds:
                d[v] = min(d[v], d[u] + c)
                d[u] = min(d[u], d[v] + c)
        return d[n]
    tot = min(ngan_nhat([(u, v, 0 if i == j else c) for j, (u, v, c) in enumerate(canh)]) for i in range(len(canh)))
    return tot if tot < vo_cung else -1


bai('tp07-d', 5, 'Dijkstra với trạng thái mở rộng', '''
Có N thành phố và M tuyến xe khách chạy hai chiều, mỗi tuyến nối hai thành phố và có một giá vé. Bạn Phúc đi từ thành phố 1 tới thành phố N. Phúc có một phiếu miễn phí, dùng được cho đúng một chuyến xe bất kỳ trên hành trình.
Tính số tiền ít nhất Phúc phải trả.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng gồm ba số u v c cho biết tuyến xe giữa hai thành phố u và v có giá c nghìn đồng. Các thành phố đánh số từ 1 tới N.
Ra: số tiền ít nhất, hoặc -1 nếu không tới được thành phố N.
Giới hạn: 2 ≤ N ≤ 3000, 1 ≤ M ≤ 10000, 1 ≤ c ≤ 10^6.
''', '''
import heapq

n, m = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v, c = map(int, input().split())
    ke[u].append((v, c))
    ke[v].append((u, c))
VO_CUNG = 10 ** 18
# re[u][p]: số tiền ít nhất để tới u, p = 1 nếu đã dùng phiếu
re = [[VO_CUNG, VO_CUNG] for _ in range(n + 1)]
re[1][0] = 0
hang_doi = [(0, 1, 0)]
while hang_doi:
    tien, u, p = heapq.heappop(hang_doi)
    if tien > re[u][p]:
        continue
    for v, c in ke[u]:
        # Trả tiền cho chuyến này
        if tien + c < re[v][p]:
            re[v][p] = tien + c
            heapq.heappush(hang_doi, (tien + c, v, p))
        # Hoặc dùng phiếu nếu còn
        if p == 0 and tien < re[v][1]:
            re[v][1] = tien
            heapq.heappush(hang_doi, (tien, v, 1))
print(re[n][1] if re[n][1] < VO_CUNG else -1)
''', '''
Tìm đường rẻ nhất rồi bỏ chuyến đắt nhất trên đường đó có thể sai, vì một đường khác có thể rẻ hơn khi được miễn một chuyến rất đắt.
Tình trạng của Phúc gồm hai điều: đang ở thành phố nào và đã dùng phiếu chưa.
Coi mỗi cặp (thành phố, đã dùng phiếu hay chưa) là một đỉnh rồi chạy Dijkstra. Từ mỗi đỉnh có hai cách đi tiếp: trả tiền và giữ nguyên tình trạng phiếu, hoặc dùng phiếu nếu còn thì đi miễn phí. Đi ít nhất một chuyến nên lúc tới nơi luôn nên dùng phiếu rồi.
''', ['4 5\n1 2 5\n2 4 6\n1 3 2\n3 4 20\n2 3 1', '3 1\n1 2 5'], _phieu, _phieu2,
    an=[('2 1\n1 2 1000000', 'Chỉ có một chuyến và được miễn phí.'), ('5 5\n1 2 3\n2 3 3\n3 5 3\n1 4 1\n4 5 100', 'Đường đắt nhất lúc đầu lại rẻ nhất khi dùng phiếu.')],
    lon=[(['100 300\n', T(3, 100, 4, [1, 1000]), '\n', E(4, 100, 201, [500, 5000])], 'N = 100, M = 300.'),
         (['3000 10000\n', T(5, 3000, 3, [1, 1000]), '\n', E(6, 3000, 7001, [100000, 1000000])], 'Thử miễn phí từng tuyến rồi tìm đường lại từ đầu sẽ quá giờ.'),
         (['3000 10000\n', E(7, 3000, 10000, [1, 1000000])], 'Nhiều đường đi khác nhau.')],
    phan=(50, 'N ≤ 100 và M ≤ 300', lambda t: so(t)[0] <= 100 and so(t)[1] <= 300))


# ---------------------------------------------------------------- Bài 5. Xếp lại hàng
def _hang(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(str(r.randint(1, r.choice([4, 30]))) for _ in range(n))}"


def _hang2(t):
    n, *a = so(t)
    doi = 0
    # Đếm số lần đổi chỗ của cách sắp xếp nổi bọt
    for _ in range(n):
        for i in range(n - 1):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                doi += 1
    return doi


bai('tp07-e', 5, 'Đếm nghịch thế bằng sắp xếp trộn', '''
N bạn đứng thành một hàng dọc, bạn đứng thứ i cao A_i mm. Thầy giáo muốn xếp lại để chiều cao từ đầu hàng tới cuối hàng không giảm. Mỗi lần, thầy cho hai bạn đứng liền nhau đổi chỗ.
Cần ít nhất bao nhiêu lần đổi chỗ?
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: số lần đổi chỗ ít nhất.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ A_i ≤ 10^6.
''', '''
def sap_xep(a):
    """Trả về dãy đã sắp tăng dần và số lần đổi chỗ ít nhất."""
    if len(a) <= 1:
        return a, 0
    giua = len(a) // 2
    trai, dem_trai = sap_xep(a[:giua])
    phai, dem_phai = sap_xep(a[giua:])
    dem = dem_trai + dem_phai
    ket_qua = []
    i = 0
    for x in phai:
        while i < len(trai) and trai[i] <= x:
            ket_qua.append(trai[i])
            i += 1
        # Các bạn còn lại ở nửa trái đều cao hơn x nên x phải đổi chỗ với từng bạn đó
        dem += len(trai) - i
        ket_qua.append(x)
    return ket_qua + trai[i:], dem


n = int(input())
a = list(map(int, input().split()))
print(sap_xep(a)[1])
''', '''
Mỗi lần đổi chỗ hai bạn liền nhau chỉ sửa được đúng một cặp đứng sai thứ tự.
Vì vậy số lần ít nhất bằng số cặp mà bạn đứng trước cao hơn bạn đứng sau. Hai vòng lặp đếm được số cặp này nhưng chậm khi N lớn.
Chia hàng thành hai nửa, đếm trong từng nửa bằng đệ quy và sắp xếp mỗi nửa. Khi trộn hai nửa đã sắp, mỗi lần lấy một bạn ở nửa phải thì cộng thêm số bạn còn lại ở nửa trái, vì họ đều cao hơn. Tổng cộng khoảng N log N bước.
''', ['5\n3 1 4 1 5', '4\n4 3 2 1'], _hang, _hang2,
    an=[('1\n1', 'Chỉ có một bạn.'), ('5\n2 2 2 2 2', 'Các bạn cao bằng nhau thì không cần đổi chỗ.')],
    lon=[(['1000\n', R(3, 1000, 1, 1000)], 'N = 1000.'), (['50000\n', R(4, 49999, 1, 1000000), ' 1000000'], 'So từng cặp sẽ quá giờ.'),
         (['50000\n', A(50000, 50000, -1)], 'Hàng đang xếp ngược hoàn toàn.')],
    phan=(40, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))
