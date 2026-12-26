"""VOI 2015, ngày 1."""
from itertools import combinations
from math import gcd

from kit import E, R, T, bai, dong


# ---------------------------------------------------------------- Ruộng bậc thang
def _vien(r, i):
    """Bờ ruộng thứ i, càng ra ngoài i càng lớn: hình chữ nhật, hình thoi hoặc hình tám cạnh quanh gốc tọa độ."""
    kieu = r.randint(0, 2)
    a, b = 3 * i - r.randint(0, 1), 3 * i - r.randint(0, 1)
    dinh = [[(-a, -b), (a, -b), (a, b), (-a, b)], [(-a, -b), (0, -b), (a, -b + 1), (a, b), (-a, b)], [(-a, -b), (a, -b), (a, 0), (a - 1, b), (-a, b)]][kieu]
    k = r.randrange(len(dinh))
    dinh = dinh[k:] + dinh[:k]
    return dinh if r.random() < 0.5 else dinh[::-1]


def _ruong(r, m=None, mau=None):
    m = m or r.randint(1, 6)
    bo = []
    for i in range(1, m + 1):
        d = _vien(r, i)
        bo.append(f"{len(d)} {r.randint(1, mau or min(m, 3))} {' '.join(f'{x} {y}' for x, y in d)}")
    r.shuffle(bo)
    return '\n'.join([f'{m} {r.randint(0, m) if m < 10 else 12}', *bo])


def _ruong2(t):
    (m, k), *bo = dong(t)
    khoang = []
    for n, mau, *d in bo:
        x, y = d[::2], d[1::2]
        khoang.append((abs(sum((x[i] - x[i - 1]) * (y[i] + y[i - 1]) for i in range(n))), mau))
    khoang.sort()
    vanh = [s - (khoang[i - 1][0] if i else 0) for i, (s, _) in enumerate(khoang)]
    tot = 0
    for i in range(m):
        for j in range(i, m):
            mau = [c for _, c in khoang[i:j + 1]]
            if len(mau) - max(map(mau.count, mau)) <= k:
                tot = max(tot, sum(vanh[i:j + 1]))
    return f'{tot / 2:.1f}'


def _lon(seed, m, mau):
    import random
    return _ruong(random.Random(seed), m, mau)


bai('voi15n1-a', 5, 'Diện tích đa giác và cửa sổ trượt', '''
Trên một quả đồi có M bờ ruộng, nhìn từ trên cao mỗi bờ là một đa giác không tự cắt. Các bờ lồng vào nhau: với hai bờ bất kỳ thì một bờ nằm hoàn toàn bên trong bờ kia. Bờ nào cũng gọi là bờ ngoài của khoang ruộng nằm sát ngay bên trong nó. Như vậy khoang trong cùng là cả một đa giác, các khoang khác là phần nằm giữa hai bờ kề nhau.
Mỗi khoang đang trồng một loại hoa, các loại đánh số từ 1 tới M. Chủ ruộng được chọn không quá K khoang rồi trồng lại mỗi khoang đó bằng một loại hoa tùy ý.
Một vùng hoa gồm các khoang kề nhau liên tiếp trồng cùng một loại hoa. Hãy tìm diện tích lớn nhất của một vùng hoa có thể đạt được.
Vào: dòng đầu là M và K; M dòng sau, mỗi dòng mô tả một bờ ruộng, không theo thứ tự nào. Dòng đó gồm số đỉnh D, loại hoa H trồng trong khoang có bờ ngoài này, rồi 2 × D số x_1 y_1 x_2 y_2 ... là tọa độ các đỉnh theo một chiều đi quanh bờ.
Ra: diện tích lớn nhất, viết với đúng một chữ số sau dấu chấm.
Giới hạn: 1 ≤ M ≤ 60, 0 ≤ K ≤ M, 3 ≤ D ≤ 20, 1 ≤ H ≤ M, tọa độ là số nguyên có giá trị tuyệt đối không quá 10^6.
''', '''
m, k = map(int, input().split())
bo = []
for _ in range(m):
    d, h, *so = map(int, input().split())
    x = so[::2]
    y = so[1::2]
    # Hai lần diện tích của đa giác luôn là số nguyên
    s = 0
    for i in range(d):
        s += x[i - 1] * y[i] - x[i] * y[i - 1]
    bo.append((abs(s), h))
bo.sort()
# tong[i]: hai lần tổng diện tích của i khoang trong cùng
tong = [0] + [s for s, _ in bo]

lon_nhat = 0
for hoa in range(1, m + 1):
    # Các khoang từ dau tới i được trồng cùng loại hoa này
    dau = 0
    phai_doi = 0
    for i in range(m):
        if bo[i][1] != hoa:
            phai_doi += 1
        while phai_doi > k:
            if bo[dau][1] != hoa:
                phai_doi -= 1
            dau += 1
        lon_nhat = max(lon_nhat, tong[i + 1] - tong[dau])
print(f'{lon_nhat // 2}.{lon_nhat % 2 * 5}')
''', '''
Bờ nằm ngoài có diện tích lớn hơn bờ nằm trong. Vậy sắp xếp các bờ theo diện tích là được thứ tự các khoang từ trong ra ngoài, và diện tích mỗi khoang bằng hiệu của hai diện tích liền nhau.
Hai lần diện tích đa giác tính được bằng số nguyên: cộng x_i × y_(i+1) - x_(i+1) × y_i theo các cạnh rồi lấy giá trị tuyệt đối. Nhờ vậy kết quả in ra luôn chính xác.
Với mỗi loại hoa, tìm đoạn khoang liên tiếp có không quá K khoang phải trồng lại. Dùng cửa sổ trượt: mở rộng ra ngoài từng khoang, khi số khoang phải trồng lại vượt quá K thì bỏ bớt khoang ở phía trong. Tổng diện tích của đoạn lấy từ hiệu hai tổng.
''', ['3 1\n4 1 -1 -1 1 -1 1 1 -1 1\n4 1 -5 -5 5 -5 5 5 -5 5\n4 2 -3 -3 -3 3 3 3 3 -3', '1 0\n3 1 0 0 3 0 0 3'], _ruong, _ruong2,
    an=[('2 0\n4 1 -1000000 -1000000 1000000 -1000000 1000000 1000000 -1000000 1000000\n3 2 0 0 1 0 0 1', 'Diện tích rất lớn và không được trồng lại khoang nào.'), ('2 2\n3 2 0 0 5 0 0 5\n20 1 -9 -9 -8 -9 -7 -9 -6 -9 -5 -9 9 -9 9 -8 9 -7 9 -6 9 -5 9 9 8 9 7 9 6 9 5 9 -9 9 -9 8 -9 7 -9 6 -9 5', 'Được trồng lại mọi khoang.')],
    lon=[(_lon(3, 60, 3), 'M lớn nhất: thử mọi cách chọn khoang không thể xong.'), (_lon(4, 60, 60), 'Có nhiều loại hoa.')],
    ngoai=('x', 'y'), ten={'D': '[d[0] for d in dong[1:]]', 'H': '[d[1] for d in dong[1:]]', 'đối': '[x for d in dong[1:] for x in map(abs, d[2:])]'})


# ---------------------------------------------------------------- Chìa khóa mã số
def _khoa(r):
    ra = [str(r.randint(1, 3))]
    for _ in range(int(ra[0])):
        n, top = r.randint(1, 4), r.choice([12, 40])
        a = [r.randint(1, top) for _ in range(n)]
        x, y = r.choice(a), r.choice(a)
        ra += [f'{n} {r.choice([x // gcd(x, y) * y, gcd(x, y), r.randint(1, 60)])}', ' '.join(map(str, a))]
    return '\n'.join(ra)


def _khoa2(t):
    _, *d = dong(t)
    ra = []
    for (_, k), a in zip(d[::2], d[1::2]):
        s = set(a)
        while True:
            them = {gcd(x, y) for x in s for y in s} | {x // gcd(x, y) * y for x in s for y in s}
            if them <= s:
                break
            s |= them
        ra.append('YES' if k in s else 'NO')
    return ra


bai('voi15n1-b', 5, 'Ước chung, bội chung và phân tích thừa số nguyên tố', '''
Trên bảng có N số nguyên dương A_1, A_2, ..., A_N. Mỗi bước, ta chọn hai số đang có trên bảng, viết thêm lên bảng ước chung lớn nhất hoặc bội chung nhỏ nhất của hai số đó. Các số cũ vẫn giữ nguyên, và được làm bao nhiêu bước tùy ý.
Hỏi có thể viết được số K lên bảng không? Nếu K là một trong các số có sẵn thì câu trả lời là có.
Có Q bộ dữ liệu độc lập với nhau.
Vào: dòng đầu là Q. Mỗi bộ dữ liệu gồm hai dòng: dòng thứ nhất là N và K, dòng thứ hai là N số của dãy A.
Ra: Q dòng, mỗi dòng là YES nếu viết được số K, NO nếu không.
Giới hạn: 1 ≤ Q ≤ 5, 1 ≤ N ≤ 1000, 1 ≤ K ≤ 10^9, 1 ≤ A_i ≤ 10^9.
''', '''
from math import gcd


def uoc_nguyen_to(k):
    """Các lũy thừa p^e trong phân tích của k, kèm theo số nguyên tố p."""
    ra = []
    p = 2
    while p * p <= k:
        if k % p == 0:
            mu = 1
            while k % p == 0:
                k //= p
                mu *= p
            ra.append((mu, p))
        p += 1
    if k > 1:
        ra.append((k, k))
    return ra


def viet_duoc(k, a):
    if k == 1:
        return gcd(*a) == 1
    for mu, p in uoc_nguyen_to(k):
        # Số tốt nhất chia hết cho mu: ước chung của mọi số trên bảng chia hết cho mu
        chung = 0
        for x in a:
            if x % mu == 0:
                chung = gcd(chung, x)
        if chung == 0 or k % chung != 0:
            return False
    return True


q = int(input())
for _ in range(q):
    n, k = map(int, input().split())
    a = list(map(int, input().split()))
    print('YES' if viet_duoc(k, a) else 'NO')
''', '''
Phân tích K thành các lũy thừa của số nguyên tố, ví dụ 360 = 8 × 9 × 5. Muốn được K thì với mỗi lũy thừa, trên bảng phải viết được một số vừa chia hết cho lũy thừa đó, vừa là ước của K.
Lấy ước chung chỉ làm số nhỏ đi. Vậy với lũy thừa 8, hãy lấy mọi số trên bảng chia hết cho 8 rồi tính ước chung lớn nhất của chúng: đây là số nhỏ nhất viết được mà vẫn chia hết cho 8.
Nếu số này là ước của K với mọi lũy thừa thì lấy bội chung nhỏ nhất của chúng sẽ được đúng K. Nếu có một lũy thừa không làm được thì đáp án là NO. Riêng K = 1 thì cần ước chung của tất cả các số bằng 1.
''', ['2\n3 12\n4 6 9\n2 8\n4 6', '2\n2 1\n6 35\n1 7\n7'], _khoa, _khoa2,
    an=[('3\n1 1000000000\n1000000000\n1 1\n1\n1 1\n2', 'Bảng chỉ có một số.'), ('2\n3 30\n12 20 45\n3 6\n12 18 30', 'Số cần viết không có sẵn trên bảng.'), ('1\n3 60\n4 6 10', 'Phải làm nhiều bước.')],
    lon=[(['5\n1000 999999937\n', R(3, 999, 1, 1000000000), ' 999999937\n1000 1\n', R(4, 1000, 1, 1000000000), '\n1000 1\n', R(5, 1000, 1, 1000000000), '\n1000 999999937\n', R(6, 1000, 1, 1000000000), '\n1000 720720\n', R(7, 1000, 1, 1000000)], 'K là số nguyên tố rất lớn.')])


# ---------------------------------------------------------------- Kế hoạch cải tổ
def _cai(r):
    n = r.randint(2, 7)
    cap = [(i, j) if r.random() < 0.5 else (j, i) for i in range(1, n + 1) for j in range(1, i)]
    canh = r.sample(cap, r.randint(1, min(len(cap), n + 2)))
    return '\n'.join([f'{n} {len(canh)}', *(f'{u} {v}' for u, v in canh)])


def _cai2(t):
    (n, _), *canh = dong(t)
    co = {(min(c), max(c)) for c in canh}
    dem = 0
    for bo in co:
        for them in combinations(range(1, n + 1), 2):
            if them not in co:
                noi, toi = (co - {bo}) | {them}, {1}
                for _ in range(n):
                    toi |= {v for a, b in noi for u, v in ((a, b), (b, a)) if u in toi}
                dem += len(toi) == n
    return dem


bai('voi15n1-c', 5, 'Cạnh cầu và thành phần liên thông', '''
Đất nước có N thành phố và M tuyến đường hai chiều, mỗi tuyến nối hai thành phố khác nhau, giữa hai thành phố có nhiều nhất một tuyến.
Kế hoạch cải tổ gồm hai việc: hủy đúng một tuyến đường đang có, rồi mở một tuyến đường mới giữa hai thành phố mà trước khi cải tổ chưa có tuyến đường nối trực tiếp. Sau khi cải tổ, từ một thành phố phải đi được tới mọi thành phố khác.
Hãy đếm số cách cải tổ. Hai cách khác nhau nếu tuyến đường bị hủy khác nhau hoặc tuyến đường mở mới khác nhau.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng là hai thành phố được nối với nhau.
Ra: số cách cải tổ.
Giới hạn: 2 ≤ N ≤ 10000, 1 ≤ M ≤ 30000. Các thành phố đánh số từ 1 tới N.
''', '''
import sys


def tham(goc, ke, so, thap, con):
    """Duyệt sâu từ goc, trả về số thành phố đi tới được và số thành phố nằm phía dưới từng cạnh cầu."""
    cau = []
    dem = len(con)
    so[goc] = thap[goc] = dem
    con[goc] = 1
    ngan = [(goc, 0, iter(ke[goc]))]
    while ngan:
        u, cha, tiep = ngan[-1]
        for v in tiep:
            if v == cha:
                continue
            if so[v] == 0:
                dem += 1
                so[v] = thap[v] = dem
                con[v] = 1
                ngan.append((v, u, iter(ke[v])))
                break
            thap[u] = min(thap[u], so[v])
        else:
            # Đã xét hết đường đi từ u, quay về cha
            ngan.pop()
            if cha:
                thap[cha] = min(thap[cha], thap[u])
                con[cha] += con[u]
                if thap[u] == so[u]:
                    cau.append(con[u])
    return con[goc], cau


doc = sys.stdin.readline
n, m = map(int, doc().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, doc().split())
    ke[u].append(v)
    ke[v].append(u)
so = [0] * (n + 1)
thap = [0] * (n + 1)
con = [0] * (n + 1)
vung = []
cau = []
for i in range(1, n + 1):
    if so[i] == 0:
        co, cau_moi = tham(i, ke, so, thap, con)
        vung.append(co)
        cau += cau_moi

khong_cau = m - len(cau)
if len(vung) == 1:
    # Hủy tuyến không phải cầu: mở tuyến mới nào cũng được. Hủy cầu: phải nối lại hai phần bằng tuyến khác
    cach = khong_cau * (n * (n - 1) // 2 - m)
    for co in cau:
        cach += co * (n - co) - 1
elif len(vung) == 2:
    cach = khong_cau * vung[0] * vung[1]
else:
    cach = 0
print(cach)
''', '''
Gọi mỗi nhóm thành phố đi lại được với nhau là một vùng. Mở một tuyến đường mới chỉ gộp được hai vùng, nên nếu có từ 3 vùng trở lên thì không có cách nào.
Một tuyến đường là cầu nếu hủy nó thì vùng chứa nó bị tách làm hai. Có đúng 2 vùng: phải hủy một tuyến không phải cầu, rồi nối hai vùng, có (số thành phố vùng này) × (số thành phố vùng kia) cách.
Chỉ có 1 vùng: hủy tuyến không phải cầu thì mở tuyến nào chưa có cũng được. Hủy cầu tách thành hai phần gồm a và N - a thành phố thì tuyến mới phải nối hai phần đó và khác tuyến vừa hủy, có a × (N - a) - 1 cách. Tìm các cầu và số thành phố ở mỗi phần bằng duyệt sâu.
''', ['4 4\n1 2\n2 3\n3 1\n3 4', '5 4\n1 2\n2 3\n1 3\n4 5'], _cai, _cai2,
    an=[('2 1\n1 2', 'Không còn tuyến đường nào khác để mở.'), ('4 1\n1 2', 'Có quá nhiều vùng tách rời.'), ('4 2\n1 2\n3 4', 'Có hai vùng nhưng mọi tuyến đường đều là cầu.')],
    lon=[(['10000 30000\n', E(3, 10000, 30000)], 'N và M lớn nhất.'), (['10000 9999\n', T(4, 10000, 1)], 'Các thành phố nối thành một hàng dài.'), (['10000 10000\n', T(5, 10000, 2), '\n1 10000'], 'Có một vòng rất dài.')])
