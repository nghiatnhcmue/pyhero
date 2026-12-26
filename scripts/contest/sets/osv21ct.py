"""Olympic Tin học Sinh viên 2021, khối Chuyên tin. PyHero viết lại đề, lời giải và test."""
from itertools import product
from math import dist

from kit import L, M, R, S, X, bai, dong, so


def _sa2(t):
    n, x, k = so(t)
    return sum(k == sum(a < b > c for a, b, c in zip(p, p[1:], p[2:])) for p in product(range(x), repeat=n)) % 1000000007


bai('osv21ct-a', 5, 'Quy hoạch động, tổng cộng dồn', '''
Trạm sạc có N ngăn đứng liền nhau. Mỗi ngăn có X chỗ đỗ xếp dọc, đánh số từ 1 đến X, và luôn có đúng một xe. Gọi p_i là số của chỗ đỗ xe ở ngăn i.
Ngăn i gọi là ngăn nổi bật nếu nó có cả ngăn bên trái và ngăn bên phải, đồng thời p_i lớn hơn cả p_{i-1} và p_{i+1}.
Hãy đếm số cách đỗ xe để có đúng K ngăn nổi bật.
Vào: một dòng gồm ba số N, X và K.
Ra: số dư khi chia số cách đỗ xe cho 1000000007.
Giới hạn: 1 ≤ N, X ≤ 80, 1 ≤ K ≤ 80.
''', '''
from itertools import accumulate

MOD = 1000000007
n, x, k = map(int, input().split())

def tong_truoc(ds):
    """Phần tử thứ i của kết quả là tổng các số đứng trước ds[i]."""
    return list(accumulate(ds, initial=0))[:-1]

def tong_sau(ds):
    return tong_truoc(ds[::-1])[::-1]

# len_[j][v]: số cách mà đã có j ngăn nổi bật, xe cuối ở chỗ v và chỗ này lớn hơn chỗ của xe trước
# khac[j][v]: giống như trên nhưng chỗ của xe cuối không lớn hơn chỗ của xe trước
len_ = [[0] * x for _ in range(k + 1)]
khac = [[0] * x for _ in range(k + 1)]
khac[0] = [1] * x
for _ in range(n - 1):
    len_moi, khac_moi = [], []
    for j in range(k + 1):
        ca_hai = [a + b for a, b in zip(len_[j], khac[j])]
        len_moi.append([a % MOD for a in tong_truoc(ca_hai)])
        # Đang lên mà đi xuống thì ngăn vừa rồi thành ngăn nổi bật
        xuong = [a + b for a, b in zip(khac[j], len_[j - 1])] if j else khac[j]
        khac_moi.append([(a + b) % MOD for a, b in zip(ca_hai, tong_sau(xuong))])
    len_, khac = len_moi, khac_moi
print((sum(len_[k]) + sum(khac[k])) % MOD)
''', '''
Xếp xe lần lượt từ ngăn 1. Để biết ngăn vừa xếp có nổi bật hay không, chỉ cần nhớ chỗ đỗ của xe cuối và xe cuối có đỗ cao hơn xe trước nó hay không.
Vậy cần đếm theo ba thứ: số ngăn nổi bật đã có, chỗ đỗ của xe cuối, và chiều đi lên hay không đi lên.
Thêm một xe ở chỗ cao hơn thì chiều thành đi lên. Thêm một xe ở chỗ thấp hơn trong khi đang đi lên thì số ngăn nổi bật tăng 1. Hai xe đỗ ngang nhau thì không tính là đi lên.
Nếu cộng lại từ đầu cho từng chỗ đỗ thì chậm. Dùng tổng cộng dồn: số cách từ mọi chỗ thấp hơn v là tổng của phần đứng trước v trong danh sách.
''', ['3 3 1', '5 2 2', '4 3 2'], lambda r: f'{r.randint(1, 6)} {r.randint(1, 4)} {r.randint(1, 3)}', _sa2,
    an=[('1 1 1', 'Chỉ có một ngăn nên không có ngăn nổi bật.'), ('6 1 1', 'Mỗi ngăn chỉ có một chỗ đỗ.'), ('6 4 1', 'Đúng một ngăn nổi bật.')],
    lon=[('80 80 20', 'N và X lớn nhất.'), ('80 80 80', 'K lớn nhất nên không có cách nào.'), ('79 80 39', 'Cứ hai ngăn lại có một ngăn nổi bật.')], ngoai=('p',))


def _cau(r):
    ra = [str(q := r.randint(1, 4))]
    for _ in range(q):
        d = r.randint(1, 6)
        ra += [''.join(r.choice('XXO') for _ in range(d)) for _ in range(2)]
    return '\n'.join(ra)


def _cau2(t):
    _, *d = t.split('\n')
    # Liệt kê mọi đường đi
    return [sum(all((a if c else b) == 'X' for a, b, c in zip(x, y, chon)) for chon in product((0, 1), repeat=len(x))) for x, y in zip(d[::2], d[1::2])]


bai('osv21ct-b', 4, 'Quy tắc nhân', '''
Một cây cầu kính gồm hai hàng ô, mỗi bước tiến lên một cột. Ở mỗi cột, robot đứng vào ô hàng trên hoặc ô hàng dưới, không phụ thuộc cột trước nó đứng ở hàng nào.
Ô ghi X là kính bền, ô ghi O là kính yếu, đứng vào thì vỡ. Robot phải đi qua hết các cột và chỉ đứng vào ô kính bền.
Công viên có N cây cầu. Với mỗi cây cầu, hãy đếm số đường đi khác nhau của robot. Hai đường đi khác nhau nếu có ít nhất một cột đứng ở hai hàng khác nhau.
Vào: dòng đầu là số N; tiếp theo là N cây cầu, mỗi cây cầu gồm hai dòng dài bằng nhau, chỉ có chữ cái in hoa X và O.
Ra: gồm N dòng, mỗi dòng là số dư khi chia số đường đi cho 1000000007.
Giới hạn: 1 ≤ N ≤ 100. Mỗi cây cầu có từ 1 tới 2000 cột.
''', '''
n = int(input())
for _ in range(n):
    tren = input()
    duoi = input()
    dem = 1
    for a, b in zip(tren, duoi):
        # Số ô kính bền của cột: 0, 1 hoặc 2
        dem = dem * ((a == 'X') + (b == 'X')) % 1000000007
    print(dem)
''', '''
Mỗi cột chọn một ô độc lập với các cột khác. Hãy xét từng cột có mấy ô kính bền.
Cột có hai ô bền thì có 2 cách, cột có một ô bền thì có 1 cách, cột không có ô bền nào thì không qua được.
Số đường đi của cả cây cầu bằng tích số cách của các cột. Chỉ cần một cột có 0 cách là cả tích bằng 0.
Lấy số dư sau mỗi lần nhân để số không quá dài.
''', ['2\nXOXX\nXXOX\nOX\nOX', '1\nXXX\nXXX'], _cau, _cau2,
    an=[('1\nX\nX', 'Cầu chỉ có một cột.'), ('2\nO\nO\nX\nO', 'Có cầu không qua được.'), ('1\nXOXOXO\nOXOXOX', 'Chỉ có đúng một đường đi.')],
    lon=[(['100\n', X(199, 'X' * 300, '\n'), '\n', 'X' * 300], 'N lớn nhất.'), (['2\n', X(2000, 'X'), '\n', X(2000, 'X'), '\n', S(3, 2000, 'XXXX'), '\n', X(1000, 'XO')], 'Cầu dài nhất.')])


def _tv2(t):
    (_, f, d), *p = dong(t)
    gan = [{j for j in range(len(p)) if dist(p[i], p[j]) < d} for i in range(len(p))]
    f1 = gan[f - 1] - {f - 1}
    f2 = set().union(*(gan[i] for i in f1)) - f1 - {f - 1}
    return f'{len(f1)} {len(f2)}'


bai('osv21ct-c', 4, 'Khoảng cách, tập hợp', '''
Có N người đang đứng trong một khu vực, người thứ i đứng ở điểm (X_i, Y_i). Người thứ F đang mang bệnh.
Người gần F là người khác F và đứng cách F một khoảng nhỏ hơn D. Người gần thứ hai là người đứng cách ít nhất một người gần F một khoảng nhỏ hơn D, nhưng không phải là F và không phải là người gần F.
Hãy đếm số người gần F và số người gần thứ hai.
Vào: dòng đầu là N, F và D; N dòng tiếp theo, mỗi dòng gồm X_i và Y_i.
Ra: một dòng gồm hai số cần tìm.
Giới hạn: 1 ≤ F ≤ N ≤ 1000, 1 ≤ D ≤ 10^6, |X_i|, |Y_i| ≤ 10^6.
''', '''
n, f, d = map(int, input().split())
nguoi = [tuple(map(int, input().split())) for _ in range(n)]

def gan(a, b):
    """So sánh bình phương khoảng cách để không phải tính căn bậc hai."""
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 < d * d

benh = nguoi.pop(f - 1)
gan_mot = [x for x in nguoi if gan(x, benh)]
con_lai = [x for x in nguoi if not gan(x, benh)]
gan_hai = [x for x in con_lai if any(gan(x, y) for y in gan_mot)]
print(len(gan_mot), len(gan_hai))
''', '''
Tìm những người gần F trước, rồi mới tìm người gần thứ hai trong số những người còn lại.
Khoảng cách giữa hai điểm tính bằng định lý Pythagoras: bình phương khoảng cách bằng tổng bình phương của hiệu hai hoành độ và hiệu hai tung độ.
Khoảng cách nhỏ hơn D khi bình phương khoảng cách nhỏ hơn D nhân D. So sánh như vậy chỉ dùng số nguyên nên không sợ sai số.
Tách riêng danh sách người gần F và danh sách còn lại thì không đếm một người hai lần. Hàm any dừng ngay khi gặp một người đủ gần.
''', ['5 2 3\n0 0\n1 1\n3 2\n5 3\n9 9', '4 1 5\n0 0\n3 4\n4 3\n0 4'], lambda r: f"{(n := r.randint(1, 8))} {r.randint(1, n)} {r.randint(1, 5)}\n" + '\n'.join(f'{r.randint(-5, 5)} {r.randint(-5, 5)}' for _ in range(n)), _tv2,
    an=[('1 1 1\n0 0', 'Chỉ có một người.'), ('3 1 2\n0 0\n0 0\n0 2', 'Hai người đứng cùng một điểm.'), ('4 4 2\n0 0\n1 0\n2 0\n3 0', 'Người mang bệnh ở cuối danh sách.')],
    lon=[(['1000 1000 150000\n', L(3, 1000, [-1000000, 1000000], [-1000000, 1000000])], 'N lớn nhất.'), (['1000 1 1000000\n-1000000 -1000000\n', X(999, '1000000 1000000', '\n')], 'Tọa độ lớn nhất, mọi người đứng xa nhau.'), (['1000 350 300000\n', L(5, 1000, [-500000, 500000], [-300000, 300000])], 'Nhiều người đứng gần nhau.')],
    ten={'F': 'dong[0][1]', 'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'})


def _pin(r):
    n, q = r.randint(1, 7), r.randint(1, 8)
    ra = [f'{n} {q}', ' '.join(str(r.randint(0, 9)) for _ in range(n))]
    for _ in range(q):
        k = r.choice([1, 2, 2, 3, 3])
        s = r.randint(1, n)
        e = r.randint(s, n)
        ra.append(f'1 {r.randint(0, 12)}' if k == 1 else f'2 {s} {e} {r.randint(1, 9)}' if k == 2 else f'3 {s} {e}')
    ra.append(f'3 1 {n}')
    ra[0] = f'{n} {q + 1}'
    return '\n'.join(ra)


def _pin2(t):
    _, a, *thao_tac = dong(t)
    kq = []
    for x in thao_tac:
        if x[0] == 1:
            for _ in range(x[1] % len(a)):
                a = [a[-1], *a[:-1]]
        elif x[0] == 2:
            i = min(range(x[1] - 1, x[2]), key=lambda j: (a[j], j))
            a[i] = x[3]
        else:
            kq.append(sum(a[x[1] - 1:x[2]]))
    return kq


bai('osv21ct-d', 5, 'Cây phân đoạn, dãy quay vòng', '''
Có N tấm pin xếp thành vòng tròn, đánh số vị trí từ 1 đến N theo chiều kim đồng hồ. Tấm ở vị trí i lúc đầu có công suất A_i. Có Q thao tác, mỗi thao tác thuộc một trong ba loại:
1 D: xoay cả vòng pin theo chiều kim đồng hồ D vị trí. Tấm ở vị trí i chuyển sang vị trí i + D, qua vị trí N thì quay lại vị trí 1.
2 S T P: trong các tấm đang ở vị trí từ S đến T, thay tấm có công suất nhỏ nhất bằng tấm mới có công suất P. Nếu nhiều tấm cùng nhỏ nhất thì thay tấm ở vị trí nhỏ nhất.
3 S T: tính tổng công suất của các tấm đang ở vị trí từ S đến T.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; Q dòng tiếp theo, mỗi dòng là một thao tác.
Ra: với mỗi thao tác loại 3, in tổng công suất trên một dòng. Có ít nhất một thao tác loại 3.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ Q ≤ 2000, 0 ≤ A_i ≤ 10^6, 0 ≤ D ≤ 10^6, 1 ≤ S ≤ T ≤ N, 1 ≤ P ≤ 10^6.
''', '''
n, q = map(int, input().split())
a = list(map(int, input().split()))
# Cây phân đoạn: nút i phụ trách các lá của nút 2i và 2i + 1
co = 1
while co < n:
    co *= 2
tong = [0] * co + a + [0] * (co - n)
# Mỗi lá nhớ cặp (công suất, vị trí) nên số nhỏ nhất là tấm yếu nhất, bằng nhau thì lấy vị trí nhỏ
be = [(0, 0)] * co + [(x, i) for i, x in enumerate(a)] + [(10 ** 7, 0)] * (co - n)
for i in range(co - 1, 0, -1):
    tong[i] = tong[2 * i] + tong[2 * i + 1]
    be[i] = min(be[2 * i], be[2 * i + 1])

def cac_nut(l, r):
    """Các nút phủ vừa khít những lá từ l tới r - 1."""
    l += co
    r += co
    ds = []
    while l < r:
        if l & 1:
            ds.append(l)
            l += 1
        if r & 1:
            r -= 1
            ds.append(r)
        l //= 2
        r //= 2
    return ds

# Tấm ban đầu ở chỗ x thì nay ở vị trí (x + lech) % n
lech = 0
for _ in range(q):
    loai, *so = map(int, input().split())
    if loai == 1:
        lech = (lech + so[0]) % n
        continue
    l = (so[0] - 1 - lech) % n
    r = l + so[1] - so[0] + 1
    # Đoạn vượt qua cuối dãy thì tách làm hai
    if r <= n:
        doan = [cac_nut(l, r)]
    else:
        doan = [cac_nut(l, n), cac_nut(0, r - n)]
    if loai == 3:
        print(sum(tong[i] for ds in doan for i in ds))
    else:
        # Trong mỗi phần lấy tấm yếu nhất, hai phần bằng nhau thì lấy phần đứng trước
        x, i = min((min(be[i] for i in ds) for ds in doan), key=lambda cap: cap[0])
        i += co
        tong[i] = so[2]
        be[i] = (so[2], i - co)
        while i > 1:
            i //= 2
            tong[i] = tong[2 * i] + tong[2 * i + 1]
            be[i] = min(be[2 * i], be[2 * i + 1])
''', '''
Đừng xoay thật cả dãy. Chỉ cần nhớ đã xoay tổng cộng bao nhiêu vị trí, rồi đổi vị trí hỏi về chỗ ban đầu trong dãy.
Sau khi đổi, đoạn cần xét có thể vượt qua cuối dãy. Khi đó tách thành hai phần: phần cuối dãy và phần đầu dãy.
Mỗi thao tác cần tổng của một đoạn, hoặc số nhỏ nhất của một đoạn, và có thay giá trị. Cây phân đoạn làm được cả ba việc trong khoảng vài chục bước.
Để chọn đúng tấm khi có nhiều tấm yếu bằng nhau, lưu cặp (công suất, vị trí). Khi đoạn bị tách đôi, phần đứng trước tương ứng với vị trí nhỏ hơn nên được ưu tiên.
''', ['5 5\n4 2 7 2 9\n3 2 4\n1 2\n2 1 5 8\n3 3 5\n3 1 2', '3 4\n5 5 5\n1 1\n2 1 3 9\n1 1\n3 2 2'], _pin, _pin2,
    an=[('1 1\n7\n3 1 1', 'Chỉ có một tấm pin và một thao tác.'), ('2 3\n0 4\n1 0\n2 1 2 6\n3 1 1', 'Xoay 0 vị trí thì không có gì thay đổi.'), ('4 3\n3 1 4 1\n1 3\n2 2 4 7\n3 1 4', 'Đoạn vượt qua cuối dãy.'), ('4 4\n2 2 2 2\n1 2\n2 1 4 9\n1 2\n3 1 1', 'Nhiều tấm yếu bằng nhau.')],
    lon=[(['20000 2000\n', R(3, 20000, 0, 1000000), '\n', M(4, 1800, [1, [0, 1000000]], [2, 20000, [1, 1000000]], [2, 20000, [1, 1000000]]), '\n', M(5, 200, [3, 20000])], 'N và Q lớn nhất.'), (['20000 2000\n', X(20000, '1000000', ' '), '\n1 1000000\n', X(999, '2 1 20000 1000000\n1 1000000', '\n'), '\n3 1 20000'], 'Công suất lớn nhất.'), (['20000 200\n', X(20000, '0', ' '), '\n', X(100, '2 1 20000 1\n3 1 20000', '\n')], 'Thay dần từng tấm.')],
    ten={'A': 'dong[1]', 'D': '[x[1] for x in dong[2:] if x[0] == 1]', 'S': '[x[1] for x in dong[2:] if x[0] > 1]', 'T': '[x[2] for x in dong[2:] if x[0] > 1]', 'P': '[x[3] for x in dong[2:] if x[0] == 2]'})
