"""Đề ôn thi cấp Thành phố số 2. Vào ra bằng tệp."""
import math
from fractions import Fraction
from functools import cache

from kit import I, L, R, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Đèn nhấp nháy
def _den(r):
    n = r.randint(1, 6)
    return f"{n}\n{' '.join(str(r.randint(1, r.choice([10, 10, 40]))) for _ in range(n))}"


def _den2(t):
    a, bcnn = so(t)[1:], 1
    for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        bcnn *= max(p ** k for k in range(6) if k == 0 or any(x % p ** k == 0 for x in a))
    return f'{bcnn} {sum(bcnn // x for x in a)}'


bai('tp02-a', 4, 'Bội chung nhỏ nhất', '''
Phố có N dây đèn trang trí, dây thứ i cứ đúng A_i giây lại nháy một lần. Lúc 0 giây mọi dây cùng nháy. Gọi T là thời điểm gần nhất sau đó mà mọi dây lại cùng nháy.
Hãy tính T và tổng số lần nháy của tất cả các dây trong thời gian từ sau lúc 0 giây tới hết giây thứ T.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: hai số trên một dòng: T và tổng số lần nháy.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ A_i ≤ 40.
''', '''
from math import gcd

with open('BAI1.INP') as f:
    n = int(f.readline())
    a = list(map(int, f.readline().split()))
bcnn = 1
for x in a:
    bcnn = bcnn * x // gcd(bcnn, x)
so_lan = 0
for x in a:
    so_lan += bcnn // x
with open('BAI1.OUT', 'w') as f:
    print(bcnn, so_lan, file=f)
''', '''
Dây thứ i nháy ở các giây là bội của A_i. Mọi dây cùng nháy ở giây là bội chung của tất cả các A_i.
T là bội chung nhỏ nhất của N số. T có thể rất lớn nên không thể thử từng giây.
Bội chung nhỏ nhất của hai số x và y là x * y // gcd(x, y). Gộp dần từng số vào kết quả là được bội chung của cả dãy. Trong T giây, dây thứ i nháy T // A_i lần.
''', ['3\n4 6 10', '2\n5 5'], _den, _den2, tep='BAI1',
    an=[('1\n1', 'Chỉ có một dây, giây nào cũng nháy.'), ('3\n2 4 8', 'Số lớn chia hết cho các số còn lại.')],
    lon=[(['40\n' + ' '.join(map(str, range(1, 41)))], 'T có 16 chữ số: thử từng giây sẽ không bao giờ xong.'), (['50\n', R(3, 50, 20, 40)], '50 dây đèn.')],
    phan=(60, 'A_i ≤ 10', lambda t: max(so(t)[1:]) <= 10))


# ---------------------------------------------------------------- Bài 2. Cưa gỗ
def _go(r):
    a = [r.randint(1, 20) for _ in range(r.randint(1, 7))]
    return f"{len(a)} {r.randint(1, sum(a))}\n{' '.join(map(str, a))}"


def _go2(t):
    _, m, *a = so(t)
    return next(h for h in range(max(a), -1, -1) if sum(max(0, x - h) for x in a) >= m)


bai('tp02-b', 4, 'Tìm kiếm nhị phân theo đáp án', '''
Xưởng gỗ có N cây gỗ dựng đứng, cây thứ i cao A_i mét. Người thợ đặt lưỡi cưa ở độ cao H mét rồi cưa một lượt qua tất cả các cây. Cây nào cao hơn H thì phần phía trên độ cao H bị cắt xuống, cây thấp hơn hoặc bằng H thì giữ nguyên.
Xưởng cần lấy được ít nhất M mét gỗ. Hãy tìm số nguyên H lớn nhất để lấy đủ gỗ.
Vào: dòng đầu là N và M; dòng hai là N số của dãy A.
Ra: số H lớn nhất.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ A_i ≤ 10^9, 1 ≤ M ≤ 10^12. Tổng chiều cao của các cây luôn đủ M mét.
''', '''
with open('BAI2.INP') as f:
    n, m = map(int, f.readline().split())
    a = list(map(int, f.readline().split()))
thap = 0
cao = max(a)
while thap < cao:
    h = (thap + cao + 1) // 2
    lay_duoc = sum(x - h for x in a if x > h)
    if lay_duoc >= m:
        thap = h
    else:
        cao = h - 1
with open('BAI2.OUT', 'w') as f:
    print(thap, file=f)
''', '''
Biết H thì tính được ngay số mét gỗ lấy được: cộng A_i - H của những cây cao hơn H.
H càng cao thì lấy được càng ít gỗ. Vì vậy các giá trị H lấy đủ gỗ nằm liền nhau từ 0 tới đáp án.
Tìm kiếm nhị phân trên H trong đoạn từ 0 tới cây cao nhất: thử H ở giữa, đủ gỗ thì tìm tiếp phần cao hơn, thiếu gỗ thì tìm phần thấp hơn. Chỉ cần khoảng 30 lần thử, mỗi lần duyệt N cây.
''', ['4 7\n20 15 10 17', '5 20\n4 42 40 26 46'], _go, _go2, tep='BAI2',
    an=[('1 1\n1', 'Phải cắt sát mặt đất.'), ('3 6\n1 2 3', 'Phải lấy hết gỗ nên H = 0.'), ('3 3\n5 5 5', 'Các cây cao bằng nhau.')],
    lon=[(['1000 100000\n', R(4, 1000, 1, 1000)], 'N = 1000.'), (['50000 1000000000000\n', R(5, 50000, 1, 1000000000)], 'Thử từng giá trị H sẽ quá giờ.'),
         (['50000 1\n', R(8, 50000, 1, 1000000000)], 'Chỉ cần 1 mét gỗ.'), ('2 1500000000\n1000000000 1000000000', 'Hai cây cao nhất có thể.')],
    phan=(50, 'N ≤ 1000 và A_i ≤ 1000', lambda t: so(t)[0] <= 1000 and max(so(t)[2:]) <= 1000))


# ---------------------------------------------------------------- Bài 3. Lát lối đi
def _lat(r):
    return str(r.choice([r.randint(1, 15), r.randint(16, 70)]))


def _lat2(t):
    @cache
    def dem(con, sau_vuong):
        """Số cách lát phần còn lại, biết viên ngay trước có phải gạch vuông không."""
        if con < 2:
            return 1
        return dem(con - 1, False) + dem(con - 2, False) + (0 if sau_vuong else dem(con - 2, True))
    return dem(int(t), False) % (10 ** 9 + 7)


bai('tp02-c', 5, 'Quy hoạch động đếm cấu hình', '''
Lối đi trong vườn rộng 2 mét, dài N mét. Người thợ lát kín lối đi bằng hai loại gạch: gạch 1 × 2 mét, đặt dọc hay ngang đều được, và gạch vuông 2 × 2 mét. Các viên gạch không đè lên nhau và không thừa ra ngoài. Để đẹp mắt, hai viên gạch vuông không được nằm sát nhau.
Hỏi có bao nhiêu cách lát?
Vào: một số N.
Ra: phần dư của số cách lát khi chia cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 10^5.
''', '''
with open('BAI3.INP') as f:
    n = int(f.read())
MOD = 10 ** 9 + 7
# thuong[i], vuong[i]: số cách lát i mét đầu mà phần cuối là gạch 1 x 2, là gạch vuông
thuong = [0] * (n + 1)
vuong = [0] * (n + 1)
thuong[0] = 1
for i in range(1, n + 1):
    thuong[i] = thuong[i - 1] + vuong[i - 1]
    if i >= 2:
        thuong[i] += thuong[i - 2] + vuong[i - 2]
        vuong[i] = thuong[i - 2]
    thuong[i] %= MOD
with open('BAI3.OUT', 'w') as f:
    print((thuong[n] + vuong[n]) % MOD, file=f)
''', '''
Nhìn vào phần cuối của lối đi: hoặc là một viên 1 × 2 đặt chắn ngang (dài thêm 1 mét), hoặc hai viên 1 × 2 nằm dọc (dài thêm 2 mét), hoặc một viên vuông (dài thêm 2 mét).
Điều kiện hai viên vuông không sát nhau làm cho cần nhớ thêm: phần cuối vừa lát có phải gạch vuông hay không.
Gọi thuong[i] và vuong[i] là số cách lát i mét kết thúc bằng gạch 1 × 2 và bằng gạch vuông. Khi đó thuong[i] = thuong[i-1] + vuong[i-1] + thuong[i-2] + vuong[i-2], còn vuong[i] = thuong[i-2]. Nhớ lấy dư ở mỗi bước.
''', ['2', '4'], _lat, _lat2, tep='BAI3',
    an=[('1', 'Lối đi ngắn nhất.'), ('15', 'Đếm bằng cách thử hết vẫn kịp.'), ('45', 'Kết quả vượt quá 10^9 + 7, nhớ lấy dư.')],
    lon=[('99999', 'N gần lớn nhất.'), ('100000', 'N lớn nhất: đệ quy không nhớ kết quả sẽ quá giờ.')],
    phan=(50, 'N ≤ 15', lambda t: int(t) <= 15))


# ---------------------------------------------------------------- Bài 4. Đo đất
def _dat(r):
    while True:
        huong = {}
        for _ in range(r.randint(3, 8)):
            x, y = r.randint(-3, 3), r.randint(-3, 3)
            if x or y:
                g = math.gcd(x, y)
                huong[x // g, y // g] = r.randint(1, 2)
        goc = sorted(huong, key=lambda d: math.atan2(d[1], d[0]))
        # Đi quanh gốc tọa độ, hai đỉnh liền nhau lệch dưới nửa vòng thì đa giác không tự cắt
        if len(goc) >= 3 and all(a[0] * b[1] - a[1] * b[0] > 0 for a, b in zip(goc, goc[1:] + goc[:1])):
            break
    dx, dy = r.randint(-5, 5), r.randint(-5, 5)
    dinh = [(x * huong[x, y] + dx, y * huong[x, y] + dy) for x, y in goc]
    if r.random() < 0.5:
        dinh.reverse()
    return f'{len(dinh)}\n' + '\n'.join(f'{x} {y}' for x, y in dinh)


def _dat2(t):
    _, *p = dong(t)
    canh = list(zip(p, p[1:] + p[:1]))
    s = abs(sum(Fraction((c - a) * (b + d), 2) for (a, b), (c, d) in canh))
    coc = {(x, y) for (a, b), (c, d) in canh for x in range(min(a, c), max(a, c) + 1) for y in range(min(b, d), max(b, d) + 1)
           if (x - a) * (d - b) == (y - b) * (c - a)} if max(abs(v) for q in p for v in q) < 100 else None
    return [f'{float(s):.1f}', len(coc) if coc else sum(math.gcd(c - a, d - b) for (a, b), (c, d) in canh)]


bai('tp02-d', 5, 'Hình học tọa độ, diện tích đa giác', '''
Một mảnh đất hình đa giác có N đỉnh, cho theo thứ tự đi một vòng quanh mép đất. Các cạnh không cắt nhau. Người ta đóng cọc ở mọi điểm có tọa độ nguyên nằm trên mép đất, kể cả các đỉnh.
Hãy tính diện tích mảnh đất và số cọc cần dùng.
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm hai số nguyên x y là tọa độ một đỉnh.
Ra: dòng đầu là diện tích, viết với đúng 1 chữ số sau dấu chấm; dòng hai là số cọc.
Giới hạn: 3 ≤ N ≤ 10000, |x|, |y| ≤ 10^6.
''', '''
from math import gcd

with open('BAI4.INP') as f:
    n = int(f.readline())
    dinh = [tuple(map(int, f.readline().split())) for _ in range(n)]
tong = 0
coc = 0
for i in range(n):
    # dinh[-1] là đỉnh cuối, nối với đỉnh đầu
    x1, y1 = dinh[i - 1]
    x2, y2 = dinh[i]
    tong += x1 * y2 - x2 * y1
    coc += gcd(abs(x1 - x2), abs(y1 - y2))
with open('BAI4.OUT', 'w') as f:
    print(f'{abs(tong) / 2:.1f}', file=f)
    print(coc, file=f)
''', '''
Với tam giác hay tứ giác có thể cắt thành các hình quen thuộc. Với đa giác bất kỳ hãy dùng công thức theo tọa độ các đỉnh.
Hai lần diện tích bằng trị tuyệt đối của tổng x1 * y2 - x2 * y1 lấy trên mọi cạnh, trong đó (x1, y1) và (x2, y2) là hai đầu của cạnh.
Trên cạnh nối hai điểm nguyên lệch nhau dx và dy, số điểm nguyên không kể một đầu là gcd(dx, dy). Cộng qua mọi cạnh thì mỗi cọc được đếm đúng một lần. Đừng quên cạnh nối đỉnh cuối với đỉnh đầu.
''', ['4\n0 0\n4 0\n4 3\n0 3', '3\n0 0\n5 0\n0 3'], _dat, _dat2, tep='BAI4',
    an=[('4\n1000000 1000000\n-1000000 1000000\n-1000000 -1000000\n1000000 -1000000', 'Tọa độ lớn nhất, các đỉnh đi ngược chiều kim đồng hồ.')],
    lon=[(['10000\n', I(3, 5000, 0, 7, [-1000, 0]), '\n', I(5, 5000, 34993, -7, [1, 1000])], '10000 đỉnh.')],
    phan=(50, 'N ≤ 4', lambda t: so(t)[0] <= 4),
    ten={'x': '[d[0] for d in dong[1:]]', 'y': '[d[1] for d in dong[1:]]'})


# ---------------------------------------------------------------- Bài 5. Xếp hộp
def _hop(r):
    n, top = r.randint(1, 9), r.choice([4, 12])
    return f'{n}\n' + '\n'.join(f'{r.randint(1, top)} {r.randint(1, top)}' for _ in range(n))


def _hop2(t):
    hop = sorted(map(tuple, dong(t)[1:]))
    f = []
    for i, (d, w) in enumerate(hop):
        f.append(1 + max((f[j] for j in range(i) if hop[j][0] < d and hop[j][1] < w), default=0))
    return max(f)


bai('tp02-e', 5, 'Dãy con tăng dài nhất bằng tìm kiếm nhị phân', '''
Cửa hàng có N chiếc hộp, hộp thứ i dài D_i và rộng R_i. Hộp này đặt lọt vào trong hộp kia khi cả chiều dài và chiều rộng đều nhỏ hơn hẳn. Không được xoay hộp. Người ta chọn một số hộp rồi đặt lồng vào nhau: hộp nhỏ nhất nằm trong hộp thứ hai, hộp thứ hai nằm trong hộp thứ ba, cứ như vậy.
Nhiều nhất bao nhiêu hộp lồng được vào nhau?
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm hai số D_i và R_i.
Ra: số hộp nhiều nhất.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ D_i, R_i ≤ 10^6.
''', '''
from bisect import bisect_left

with open('BAI5.INP') as f:
    n = int(f.readline())
    hop = [tuple(map(int, f.readline().split())) for _ in range(n)]
# Cùng chiều dài thì xếp chiều rộng giảm dần, để hai hộp dài bằng nhau không bị chọn chung
hop.sort(key=lambda h: (h[0], -h[1]))
# cuoi[k]: chiều rộng nhỏ nhất của hộp ngoài cùng khi lồng được k + 1 hộp
cuoi = []
for dai, rong in hop:
    k = bisect_left(cuoi, rong)
    if k == len(cuoi):
        cuoi.append(rong)
    else:
        cuoi[k] = rong
with open('BAI5.OUT', 'w') as f:
    print(len(cuoi), file=f)
''', '''
Sắp các hộp theo chiều dài tăng dần thì chỉ còn phải chọn một dãy có chiều rộng tăng dần. Với N nhỏ, tính độ dài dãy tốt nhất kết thúc ở từng hộp bằng hai vòng lặp.
Hai hộp dài bằng nhau không lồng được. Hãy xếp chiều rộng của chúng giảm dần để không dãy tăng nào chọn cả hai.
Để nhanh hơn, giữ cuoi[k] là chiều rộng nhỏ nhất có thể của hộp ngoài cùng khi đã lồng k + 1 hộp. Dãy này luôn tăng, nên mỗi hộp mới chỉ cần tìm kiếm nhị phân chỗ thay thế. Tổng cộng khoảng N log N bước.
''', ['5\n5 4\n6 4\n6 7\n2 3\n1 1', '3\n4 5\n4 6\n4 7'], _hop, _hop2, tep='BAI5',
    an=[('1\n1 1', 'Chỉ có một hộp.'), ('3\n1 3\n2 3\n3 3', 'Các hộp rộng bằng nhau.'), ('2\n1000000 1000000\n999999 999999', 'Hộp lớn nhất có thể.')],
    lon=[(['1000\n', L(3, 1000, [1, 1000000], [1, 1000000])], 'N = 1000.'), (['50000\n', L(4, 50000, [1, 1000000], [1, 1000000])], 'So từng cặp hộp sẽ quá giờ.'),
         (['50000\n', I(6, 50000, 1, 20, [1, 100])], 'Nhiều hộp có chiều rộng bằng nhau.')],
    phan=(40, 'N ≤ 1000', lambda t: so(t)[0] <= 1000),
    ten={'d': '[d[0] for d in dong[1:]]', 'r': '[d[1] for d in dong[1:]]'})
