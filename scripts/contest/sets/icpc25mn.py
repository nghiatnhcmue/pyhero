"""ICPC miền Nam 2025. PyHero viết lại đề, lời giải và test.

Đề gốc bài i cho vẽ một đa giác bất kỳ có đúng K đường chéo nằm bên trong. Bản này cho sẵn đa giác và hỏi số đường chéo,
như vậy chỉ có một đáp số.
"""
import random
from fractions import Fraction
from functools import cache
from itertools import product
from math import atan2, gcd, prod

from kit import R, X, bai, dong


def _hai_day2(t):
    d = dong(t)[1:]
    kq = []
    for (n, c, e), a, b in zip(d[::3], d[1::3], d[2::3]):
        tot = -1
        # Dò mức thấp nhất của từng dãy sau khi tăng
        for p in range(min(a), max(a) + max(b) - min(b) + c + e + 9):
            for q in range(min(b), max(b) + max(a) - min(a) + c + e + 9):
                x = [max(0, p - u, q - v) for u, v in zip(a, b)]
                if tot >= 0 and sum(x) >= tot:
                    break
                a1, b1 = [u + k for u, k in zip(a, x)], [v + k for v, k in zip(b, x)]
                if max(a1) - min(a1) <= c and max(b1) - min(b1) <= e:
                    tot = sum(x)
        kq.append(tot)
    return kq


def _hai_day(r):
    ra = []
    t = r.randint(1, 3)
    for _ in range(t):
        n = r.randint(1, 4)
        lech = r.choice([1, 3, 5])
        a = [r.randint(-4, 4) for _ in range(n)]
        b = [x + r.randint(-lech, lech) for x in a]
        ra += [f'{n} {r.randint(1, 4)} {r.randint(1, 4)}', ' '.join(map(str, a)), ' '.join(map(str, b))]
    return '\n'.join([str(t), *ra])


bai('icpc25mn-a', 5, 'Suy luận trên khoảng giá trị', '''
Có N cây đèn. Cây thứ i có độ sáng A_i và độ nóng B_i, các số này có thể âm. Mỗi lần vặn nút của một cây đèn thì cả độ sáng và độ nóng của cây đó đều tăng thêm 1. Có thể vặn một cây nhiều lần.
Người ta muốn độ sáng của cây sáng nhất và cây tối nhất chênh nhau không quá C, đồng thời độ nóng của cây nóng nhất và cây nguội nhất chênh nhau không quá D.
Hãy tính số lần vặn ít nhất.
Vào: dòng đầu là số T, số bộ dữ liệu. Mỗi bộ gồm ba dòng: dòng thứ nhất là N, C và D; dòng thứ hai gồm N số A_i; dòng thứ ba gồm N số B_i.
Ra: với mỗi bộ, in số lần vặn ít nhất trên một dòng, hoặc -1 nếu không thể đạt yêu cầu.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ N ≤ 1000, 1 ≤ C ≤ 10^9, 1 ≤ D ≤ 10^9, -10^9 ≤ A_i ≤ 10^9, -10^9 ≤ B_i ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    n, c, d = map(int, input().split())
    a = list(map(int, input().split()))
    b = list(map(int, input().split()))
    # p, q: mức thấp nhất của độ sáng và độ nóng sau khi vặn. Hiệu p - q phải nằm từ duoi tới tren
    hieu = [x - y for x, y in zip(a, b)]
    duoi, tren = max(hieu) - c, min(hieu) + d
    if duoi > tren:
        print(-1)
        continue
    p = max(max(a) - c, max(b) - d + duoi)
    q = max(max(b) - d, max(a) - c - tren)
    print(sum(max(0, p - x, q - y) for x, y in zip(a, b)))
''', '''
Gọi p là mức thấp nhất của độ sáng, q là mức thấp nhất của độ nóng sau khi vặn xong. Khi đó mọi độ sáng phải nằm từ p tới p + C, mọi độ nóng phải nằm từ q tới q + D.
Nếu biết p và q thì cây thứ i cần vặn ít nhất max(0, p - A_i, q - B_i) lần. Vậy p và q càng nhỏ thì càng tốt.
Vặn xong không được vượt quá mức trên. Từ đó có bốn điều kiện: p + C ≥ A_i, q + D ≥ B_i, p - q ≥ A_i - B_i - C và p - q ≤ A_i - B_i + D với mọi i.
Hiệu A_i - B_i không đổi khi vặn, nên hai điều kiện cuối cho một khoảng cố định của p - q. Khoảng này không có số nào thì in -1.
Còn lại thì lấy p và q nhỏ nhất: mỗi số lấy giá trị lớn hơn trong hai mức mà nó buộc phải đạt. Hai giá trị này luôn thỏa mãn cả bốn điều kiện.
''', ['2\n3 2 1\n0 5 2\n1 4 2\n2 1 1\n0 9\n5 5', '1\n4 1 2\n3 1 1 2\n0 0 1 -3'], _hai_day, _hai_day2,
    an=[('1\n1 1 1\n-3\n8', 'Chỉ có một cây đèn.'), ('1\n3 5 5\n1 2 3\n3 2 1', 'Không cần vặn lần nào.'), ('2\n2 1 4\n0 6\n0 1\n2 1 3\n0 6\n0 1', 'Vừa đủ để đạt yêu cầu.')],
    lon=[('1\n1000 1000 5000\n' + ' '.join(str(i * 7919 % 100003) for i in range(1000)) + '\n' + ' '.join(str(i * 7919 % 100003 + i * 31 % 5001 - 2500) for i in range(1000)), 'N lớn nhất.'),
         ('3\n2 1000000000 1000000000\n1000000000 -1000000000\n1000000000 -1000000000\n2 1 1\n-1000000000 1000000000\n-1000000000 1000000000\n2 1000000000 1\n1000000000 -1000000000\n-1000000000 1000000000', 'Các số lớn nhất và nhỏ nhất.'),
         ('5\n' + '\n'.join(f'3 {c} {d}\n5 9 -7\n{x} 4 -2' for c, d, x in ((3, 4, 0), (4, 3, 8), (9, 9, 1), (1, 7, 2), (5, 5, -9))), 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::3]]', 'C': '[x[1] for x in dong[1::3]]', 'D': '[x[2] for x in dong[1::3]]', 'A_i': '[y for x in dong[2::3] for y in x]', 'B_i': '[y for x in dong[3::3] for y in x]'})


def _tau_dien2(t):
    d = dong(t)
    n, m = d[0]
    c = [tuple(x) for x in d[1:m + 1]]
    kq = []
    for loai, x, y in d[m + 2:]:
        if loai == 1:
            n += 1
            c.append((n, x) if y else (x, n))
            continue
        da, hang = {x}, [x]
        for u in hang:
            for a, b in c:
                if a == u and b not in da:
                    da.add(b)
                    hang.append(b)
        kq.append('CO' if y in da else 'KHONG')
    return kq


def _tau_dien(r, n=None, m=None, q=None, mo=0.5, gan=99):
    n = n or r.randint(2, 5)
    m = m or r.randint(1, 7)
    q = q or r.randint(1, 8)
    ra = [f'{n} {m}', *(' '.join(map(str, r.sample(range(1, n + 1), 2))) for _ in range(m)), str(q)]
    for i in range(q):
        if i < q - 1 and r.random() < mo:
            ra.append(f'1 {r.randint(max(1, n - gan), n)} {r.randint(0, 1)}')
            n += 1
        else:
            ra.append(f'2 {r.randint(max(1, n - 2 * gan), n)} {r.randint(max(1, n - 2 * gan), n)}')
    return '\n'.join(ra)


def _chuoi_ga(q):
    """Hai chuỗi ga dài mở thêm từ ga 1 và ga 2, hỏi giữa hai đầu xa nhất."""
    k = (q - 4) // 2
    ra = ['3 2', '1 3', '3 2', str(2 * k + 4)]
    ga = {1: 1, 2: 2}
    so = 3
    for _ in range(k):
        for dau, huong in (1, 1), (2, 0):
            so += 1
            ra.append(f'1 {ga[dau]} {huong}')
            ga[dau] = so
    return '\n'.join([*ra, f'2 {so - 1} {so}', f'2 {so} {so - 1}', f'2 {so - 1} 3', f'2 3 {so - 1}'])


bai('icpc25mn-b', 5, 'Đồ thị có hướng, xử lý từng yêu cầu', '''
Thành phố có N ga tàu điện, đánh số từ 1 đến N, và M tuyến tàu một chiều. Lần lượt có Q việc xảy ra, mỗi việc thuộc một trong hai loại:
- 1 X D: mở thêm một ga mới, đánh số tiếp theo số lớn nhất đang có. Ga mới chỉ nối với ga X bằng một tuyến một chiều. Nếu D = 0 thì tuyến đi từ ga X tới ga mới, nếu D = 1 thì tuyến đi từ ga mới tới ga X.
- 2 X Y: một hành khách hỏi có đi tàu được từ ga X tới ga Y hay không, chỉ dùng các tuyến đang có.
Hãy trả lời các câu hỏi của hành khách.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm hai ga khác nhau U_i, V_i, nghĩa là có tuyến từ U_i tới V_i; dòng tiếp theo là số Q; Q dòng cuối là các việc. Các ga trong một việc đều đã có.
Ra: với mỗi câu hỏi, in CO hoặc KHONG trên một dòng.
Giới hạn: 2 ≤ N ≤ 300, 1 ≤ M ≤ 1000, 1 ≤ Q ≤ 1000, có ít nhất một câu hỏi.
''', '''
n, m = map(int, input().split())
di = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, input().split())
    di[u].append(v)

toi = {}

def cac_ga_toi(x):
    """Các ga ban đầu đi tới được từ ga ban đầu x. Tính một lần rồi cất lại."""
    if x not in toi:
        da = {x}
        hang = [x]
        for u in hang:
            for v in di[u]:
                if v not in da:
                    da.add(v)
                    hang.append(v)
        toi[x] = da
    return toi[x]

# noi[k]: ga cũ mà ga k nối vào và hướng của tuyến, chỉ dùng cho các ga mở thêm
noi = [None] * (n + 1)
q = int(input())
for _ in range(q):
    loai, x, y = map(int, input().split())
    if loai == 1:
        noi.append((x, y))
        continue
    # Ga có số lớn hơn chỉ đi ra hoặc đi vào được bằng tuyến nối với ga cũ của nó
    while x != y and max(x, y) > n:
        if x > y:
            ga, huong = noi[x]
            if huong == 0:
                break
            x = ga
        else:
            ga, huong = noi[y]
            if huong == 1:
                break
            y = ga
    if x == y or (max(x, y) <= n and y in cac_ga_toi(x)):
        print('CO')
    else:
        print('KHONG')
''', '''
Thêm một ga mới không làm thay đổi việc đi lại giữa các ga cũ, vì ga mới chỉ có một tuyến. Vậy giữa các ga ban đầu chỉ cần xét các tuyến ban đầu.
Với hai ga ban đầu, đi loang từ X để biết những ga nào tới được. Cất kết quả lại để dùng cho các câu hỏi sau.
Giả sử X là ga mở thêm và có số lớn hơn Y. Muốn rời X để tới Y thì phải qua tuyến nối X với ga cũ của nó. Nếu tuyến này đi vào X thì không tới được, nếu đi ra khỏi X thì thay X bằng ga cũ đó.
Tương tự, nếu Y có số lớn hơn thì chỉ vào được Y từ ga cũ của nó. Cứ lặp lại với số lớn hơn cho tới khi hai ga trùng nhau hoặc cả hai đều là ga ban đầu.
''', ['4 4\n1 2\n2 3\n3 1\n3 4\n7\n2 1 4\n1 4 0\n2 2 5\n2 5 1\n1 2 1\n2 6 5\n2 1 6', '2 1\n2 1\n3\n2 1 2\n2 2 1\n2 2 2'], _tau_dien, _tau_dien2,
    an=[('2 1\n1 2\n1\n2 1 2', 'Chỉ có một câu hỏi.'), ('2 1\n1 2\n7\n1 2 0\n1 3 0\n1 4 1\n2 1 4\n2 5 4\n2 4 5\n2 5 3', 'Các ga mở thêm nối tiếp nhau.'), ('3 3\n1 2\n1 2\n2 1\n5\n1 1 0\n1 1 1\n2 5 4\n2 4 5\n2 5 5', 'Hai ga mở thêm nối vào cùng một ga.')],
    lon=[(_tau_dien(random.Random(3), 300, 1000, 1000, 0.5), 'N, M và Q lớn nhất.'), (_tau_dien(random.Random(4), 300, 330, 1000, 0.6, 3), 'Nhiều ga mở thêm nối tiếp nhau.'), (_chuoi_ga(1000), 'Hai chuỗi ga rất dài.')],
    ngoai=('D', 'X', 'Y', 'U_i', 'V_i'))


def _tu_khoa2(t):
    d = t.split('\n')
    n, q = map(int, d[0].split())
    tu = [x.split() for x in d[1:n + 1]]
    kq = []
    for x in d[n + 2:]:
        l, r = map(int, x.split())
        doan = d[n + 1][l - 1:r]
        kq.append(sum(int(c) * sum(doan[i:i + len(s)] == s for i in range(len(doan))) for s, c in tu))
    return kq


def _tu_khoa(r, n=None, q=None, dai=None, abc=None, tu=None):
    abc = abc or r.choice(['ab', 'abc', 'a'])
    dai = dai or r.randint(1, 10)
    van = ''.join(r.choice(abc) for _ in range(dai))
    n, q = n or r.randint(1, 5), q or r.randint(1, 4)
    ds = {}
    for _ in range(9 * n):
        if len(ds) < n:
            k = r.randint(1, tu or 4)
            i = r.randrange(dai)
            s = van[i:i + k] if r.random() < 0.8 else ''.join(r.choice(abc) for _ in range(k))
            ds[s] = r.randint(1, 9)
    ra = [f'{len(ds)} {q}', *(f'{s} {c}' for s, c in ds.items()), van]
    for _ in range(q):
        a, b = sorted(r.randint(1, dai) for _ in range(2))
        ra.append(f'{a} {b}')
    return '\n'.join(ra)


bai('icpc25mn-c', 5, 'Tổng dồn cho từng từ', '''
Cho N từ đôi một khác nhau, từ thứ i có giá trị C_i, và một văn bản viết liền chỉ gồm các chữ cái thường.
Giá trị của một đoạn văn bản được tính như sau: mỗi lần từ thứ i xuất hiện trong đoạn thì cộng thêm C_i. Các lần xuất hiện có thể chồng lên nhau, và phải nằm trọn trong đoạn.
Có Q câu hỏi, mỗi câu hỏi cho hai số L và R. Hãy tính giá trị của đoạn văn bản từ chữ cái thứ L tới chữ cái thứ R.
Vào: dòng đầu là N và Q; N dòng tiếp theo, mỗi dòng gồm một từ và giá trị C_i của nó; dòng tiếp theo là văn bản; Q dòng cuối, mỗi dòng gồm L và R.
Ra: với mỗi câu hỏi, in giá trị của đoạn văn bản trên một dòng.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ Q ≤ 100, 1 ≤ C_i ≤ 10^9, mỗi từ có từ 1 đến 50 chữ cái, văn bản có từ 1 đến 1000 chữ cái, L ≤ R.
''', '''
n, q = map(int, input().split())
tu = []
for _ in range(n):
    s, c = input().split()
    tu.append((s, int(c)))
van_ban = input()

# dem[i][k]: số lần từ thứ i xuất hiện mà bắt đầu trước vị trí k (đếm từ 0)
dem = []
for s, c in tu:
    cong = [0]
    for k in range(len(van_ban)):
        cong.append(cong[-1] + van_ban.startswith(s, k))
    dem.append(cong)

for _ in range(q):
    l, r = map(int, input().split())
    tong = 0
    for (s, c), cong in zip(tu, dem):
        cuoi = r - len(s) + 1  # từ này phải bắt đầu trước vị trí cuoi thì mới nằm trọn trong đoạn
        if cuoi >= l:
            tong += c * (cong[cuoi] - cong[l - 1])
    print(tong)
''', '''
Nếu với mỗi câu hỏi lại dò cả đoạn văn bản cho từng từ thì mất nhiều lần so sánh lặp đi lặp lại.
Một từ có độ dài K nằm trọn trong đoạn từ L tới R khi nó bắt đầu từ vị trí L trở đi và không muộn hơn vị trí R - K + 1.
Vậy với mỗi từ, tính trước số lần xuất hiện có vị trí bắt đầu trước từng vị trí của văn bản. Số lần xuất hiện trong đoạn chỉ là một phép trừ.
Cẩn thận khi đoạn ngắn hơn từ: lúc đó không có lần xuất hiện nào. Đề gốc có tới 100000 từ và 100000 câu hỏi nên cần thêm cấu trúc dữ liệu để tìm các từ nhanh hơn.
''', ['4 3\nan 3\nana 5\nn 1\nban 7\nbananas\n1 7\n2 4\n3 3', '2 2\naa 1\naaa 10\naaaaa\n1 5\n4 5'], _tu_khoa, _tu_khoa2,
    an=[('1 1\nz 1000000000\nz\n1 1', 'Văn bản chỉ có một chữ cái.'), ('2 2\nabc 4\nabcabc 9\nabcabcab\n1 5\n2 8', 'Đoạn cắt ngang một từ.'), ('1 2\nxyz 3\nxy\n1 2\n2 2', 'Từ dài hơn văn bản.')],
    lon=[(['50 100\n' + '\n'.join('a' * i + f' {10 ** 9 - i}' for i in range(1, 51)) + '\n', X(1000, 'a'), '\n' + '\n'.join(f'{i + 1} {1000 - 3 * i}' for i in range(100))], 'Các từ và văn bản chỉ gồm chữ a, đáp số rất lớn.'),
         (_tu_khoa(random.Random(3), 50, 100, 1000, 'abc', 6), 'N và Q lớn nhất.')],
    ten={'C_i': '[x[1] for x in dong[1:n + 1]]'}, ngoai=('i', 'L', 'R', 'K'))


def _gia_kim2(t):
    n, k = map(int, t.split())

    @cache
    def tb(v, con):
        if con == 0:
            return Fraction(v)
        u = [d for d in range(1, v + 1) if v % d == 0]
        return sum(tb(d, con - 1) for d in u) / len(u)
    x = tb(n, k)
    return x.numerator * pow(x.denominator, -1, 1000000007) % 1000000007


bai('icpc25mn-d', 5, 'Kỳ vọng, phân tích ra thừa số nguyên tố', '''
Một nhà giả kim có thỏi vàng với độ tinh khiết N. Mỗi lần tinh luyện, thỏi vàng có độ tinh khiết V vỡ thành nhiều mảnh, độ tinh khiết của các mảnh đúng bằng tất cả các ước của V, mỗi ước một mảnh. Nhà giả kim chọn ngẫu nhiên một mảnh để làm tiếp, mảnh nào cũng có khả năng được chọn như nhau.
Hãy tính giá trị trung bình (kỳ vọng) của độ tinh khiết sau đúng K lần tinh luyện.
Giá trị này viết được thành phân số tối giản P / Q. Hãy in ra số X không âm, nhỏ hơn 1000000007 sao cho X × Q và P có cùng số dư khi chia cho 1000000007.
Vào: một dòng gồm N và K.
Ra: số X.
Giới hạn: 1 ≤ N ≤ 10^10, 1 ≤ K ≤ 1000.
''', '''
MOD = 10 ** 9 + 7
n, k = map(int, input().split())

def trung_binh(p, mu):
    """Trung bình của phần lũy thừa của p sau k lần, lúc đầu là p mũ mu."""
    tb = [pow(p, i, MOD) for i in range(mu + 1)]
    chia = [pow(i + 1, -1, MOD) for i in range(mu + 1)]
    for _ in range(k):
        # Đang có số mũ i thì lần sau số mũ là 0, 1, ..., i với khả năng như nhau
        tong = 0
        for i in range(mu + 1):
            tong += tb[i]
            tb[i] = tong * chia[i] % MOD
    return tb[mu]

kq = 1
p = 2
while p * p <= n:
    mu = 0
    while n % p == 0:
        n //= p
        mu += 1
    if mu > 0:
        kq = kq * trung_binh(p, mu) % MOD
    p += 1
if n > 1:
    kq = kq * trung_binh(n, 1) % MOD
print(kq)
''', '''
Số ước của N có thể rất nhiều, nhưng mọi ước đều được tạo từ các thừa số nguyên tố của N. Chọn ngẫu nhiên một ước cũng là chọn số mũ của từng thừa số nguyên tố một cách độc lập.
Khi các phần độc lập với nhau thì trung bình của tích bằng tích các trung bình. Vậy tính riêng cho từng thừa số nguyên tố rồi nhân lại.
Với thừa số p, chỉ cần biết số mũ. Nếu số mũ đang là i thì sau một lần, số mũ là một trong các số 0, 1, ..., i với khả năng như nhau.
Gọi tb[i] là trung bình sau một số lần nếu bắt đầu với số mũ i. Thêm một lần nữa thì tb[i] mới bằng trung bình cộng của tb[0], tb[1], ..., tb[i] cũ. Dùng tổng dồn để tính nhanh.
Phép chia được thay bằng phép nhân với nghịch đảo theo 1000000007, trong Python là pow(a, -1, 1000000007).
''', ['6 1', '8 2'], lambda r: f'{r.randint(1, r.choice([12, 72]))} {r.randint(1, 5)}', _gia_kim2,
    an=[('1 1', 'N nhỏ nhất.'), ('13 4', 'N là số nguyên tố.'), ('49 3', 'N là bình phương của một số nguyên tố.'), ('360 2', 'N có ba thừa số nguyên tố.')],
    lon=[('10000000000 1000', 'N và K lớn nhất.'), ('8589934592 1000', 'N là lũy thừa của 2.'), ('9999999967 999', 'N là số nguyên tố lớn.'), ('9998200081 7', 'N là bình phương của số nguyên tố lớn.')],
    ngoai=('P', 'Q', 'X', 'V'))


def _xoa_day2(t):
    d = dong(t)[1:]

    def tot(a, b):
        return a % b == 0 or b % a == 0 or all(a % i or b % i for i in range(2, min(a, b) + 1))

    def duoc(s, k):
        while len(s) > 1 and tot(s[0], s[1]):
            s = s[2:]
        if not s:
            return True
        return k > 0 and any(duoc((s[0] + x, *s[1:], x), k - 1) for x in range(2, 60))
    kq = []
    for (n,), a in zip(d[::2], d[1::2]):
        k = n % 2
        while not duoc(tuple(a), k):
            k += 2
        kq.append(k + (n + k) // 2)
    return kq


def _xoa_day(r, t=None, n=None, so=(4, 6, 6, 9, 10, 12, 15, 30, 33, 36)):
    t = t or r.randint(1, 3)
    ra = []
    for _ in range(t):
        k = n or r.randint(1, 5)
        ra += [str(k), ' '.join(str(r.choice(so)) for _ in range(k))]
    return '\n'.join([str(t), *ra])


bai('icpc25mn-e', 5, 'Ước chung lớn nhất, suy luận chẵn lẻ', '''
Cho dãy gồm N số nguyên dương viết từ trái sang phải. Có hai loại thao tác:
- Loại 1: nếu hai số đầu tiên của dãy nguyên tố cùng nhau, hoặc một trong hai số là bội của số kia, thì xóa cả hai số đó.
- Loại 2: nếu không làm được loại 1 thì chọn một số nguyên x lớn hơn 1, tăng số đầu tiên của dãy thêm x rồi viết thêm số x vào cuối dãy.
Khi dãy chỉ còn một số thì chỉ làm được thao tác loại 2.
Hãy tính số thao tác ít nhất để xóa hết dãy, kể cả các số được viết thêm.
Vào: dòng đầu là số T, số bộ dữ liệu. Mỗi bộ gồm hai dòng: dòng thứ nhất là số N, dòng thứ hai gồm N số A_i.
Ra: với mỗi bộ, in số thao tác ít nhất trên một dòng.
Giới hạn: 1 ≤ T ≤ 20, 1 ≤ N ≤ 500, 2 ≤ A_i ≤ 10^6.
''', '''
from math import gcd

def xoa_duoc(a, b):
    return gcd(a, b) in (1, a, b)

def uoc(n):
    nho = [d for d in range(1, int(n ** 0.5) + 1) if n % d == 0]
    return nho + [n // d for d in nho]

def ghep_duoc(p, q, a):
    """Có số x lớn hơn 1 nào để cặp (p + x, q) và cặp (a, x) đều xóa được không?"""
    if a % 2 == 1 or p % 2 == 0 or q % 2 == 1 or gcd(p, q, a) == 1:
        return True
    # Chỉ còn hai khả năng: x là ước của a, hoặc p + x là ước của q
    thu = uoc(a) + [d - p for d in uoc(q)]
    return any(x > 1 and xoa_duoc(p + x, q) and xoa_duoc(a, x) for x in thu)

t = int(input())
for _ in range(t):
    n = int(input())
    a = list(map(int, input().split()))
    hong = [i for i in range(0, n - 1, 2) if not xoa_duoc(a[i], a[i + 1])]
    them = len(hong)
    if (n + them) % 2 == 1:
        them += 1
    elif n % 2 == 1 and not ghep_duoc(a[hong[0]], a[hong[0] + 1], a[-1]):
        them += 2
    print(them + (n + them) // 2)
''', '''
Mỗi thao tác loại 2 thêm một số, mỗi thao tác loại 1 bớt hai số. Nếu dùng K thao tác loại 2 thì cần (N + K) / 2 thao tác loại 1. Vậy phải tìm K nhỏ nhất, và N + K phải chẵn.
Các số ban đầu được ghép thành cặp theo thứ tự: số thứ nhất với số thứ hai, số thứ ba với số thứ tư, ... Mỗi cặp không xóa được ngay cần ít nhất một thao tác loại 2, và một thao tác là đủ nếu chọn x thích hợp.
Các số x viết thêm lại được ghép cặp với nhau ở cuối dãy. Vì có rất nhiều cách chọn, luôn chọn được sao cho các cặp này xóa được ngay. Nếu còn lẻ một số thì cần thêm một thao tác loại 2.
Trường hợp khó: N lẻ và số cặp hỏng cũng lẻ. Khi đó số cuối cùng của dãy phải ghép với số x của cặp hỏng đầu tiên (p, q). Nếu không có x nào làm cả hai cặp cùng xóa được thì phải dùng thêm hai thao tác loại 2.
Muốn biết có x hay không, xét từng thừa số nguyên tố r của q và a: tránh các x mà p + x chia hết cho r (nếu r là ước của q) và x chia hết cho r (nếu r là ước của a). Với r từ 3 trở lên luôn còn cách chọn. Chỉ có r = 2 gây khó khi a chẵn, p lẻ, q chẵn. Lúc đó x phải là bội của a, là ước của a, hoặc p + x là ước của q.
''', ['3\n2\n6 4\n3\n9 6 5\n1\n12', '1\n4\n10 4 3 9'], _xoa_day, _xoa_day2,
    an=[('1\n1\n2', 'Chỉ có một số.'), ('2\n3\n33 30 6\n5\n8 4 33 30 6', 'Số cuối cùng không ghép được với số viết thêm.'), ('4\n3\n33 30 3\n3\n36 30 6\n3\n33 15 6\n3\n33 30 2', 'Số cuối cùng ghép được với số viết thêm.'),
        ('2\n3\n63 210 6\n3\n9 6 6', 'Phải chọn số viết thêm là ước của một số khác.'), ('2\n4\n6 4 9 6\n5\n6 4 9 6 7', 'Có hai cặp không xóa được ngay.')],
    lon=[(_xoa_day(random.Random(3), 20, 500), 'T và N lớn nhất.'), (_xoa_day(random.Random(4), 19, 499, (6, 10, 15, 30, 33, 510510, 999999, 999990)), 'Các số lớn, N lẻ.'),
         ('4\n3\n510543 510510 6\n3\n999999 30030 6\n2\n1000000 999998\n3\n999999 999990 2', 'Số lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A_i': '[y for x in dong[2::2] for y in x]'}, ngoai=('x', 'K', 'p', 'q', 'r', 'a'))


def _hap_thu2(t):
    d = dong(t)
    n, m = d[0]
    suc, kq = 1, []
    for u, x, a, f in d[n + 1:]:
        con = 1 + (x * suc + a) % f
        co = sorted((p for l, r, p in d[1:n + 1] if u in range(l, r + 1)), reverse=True)
        suc = 0
        while co and con:
            suc += co.pop()
            con -= 1
        kq.append(suc)
    return kq


def _hap_thu(r, n=None, m=None, lon=6, manh=9, he=9):
    n, m = n or r.randint(1, 6), m or r.randint(1, 5)
    ra = [f'{n} {m}']
    for _ in range(n):
        a, b = sorted(r.randint(1, lon) for _ in range(2))
        ra.append(f'{a} {b} {r.randint(1, manh)}')
    return '\n'.join([*ra, *(f'{r.randint(1, lon)} {r.randint(0, he)} {r.randint(0, he)} {r.randint(1, min(n + 2, he))}' for _ in range(m))])


bai('icpc25mn-f', 4, 'Sắp xếp, mô phỏng', '''
Trong một trò chơi, bạn là siêu anh hùng hấp thụ sức mạnh của quái vật. Có N quái vật. Quái vật thứ i có mặt từ thời điểm L_i tới hết thời điểm R_i và có sức mạnh P_i.
Bạn thực hiện lần lượt M lượt hấp thụ. Nhờ phép du hành thời gian, lượt thứ j diễn ra ở thời điểm T_j bất kỳ, không cần theo thứ tự.
Năng lượng của lượt thứ j là E = 1 + (D_j × W + A_j) mod F_j, trong đó W là tổng sức mạnh hấp thụ được ở lượt ngay trước đó (ở lượt đầu tiên thì W = 1), còn mod là phép lấy số dư.
Với năng lượng E, bạn hấp thụ sức mạnh của E quái vật yếu nhất đang có mặt ở thời điểm T_j. Nếu có ít hơn E quái vật thì hấp thụ tất cả. Quái vật không yếu đi và không biến mất sau khi bị hấp thụ.
Hãy tính tổng sức mạnh hấp thụ được ở từng lượt.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm L_i, R_i, P_i; M dòng cuối, mỗi dòng gồm T_j, D_j, A_j, F_j.
Ra: M dòng, dòng thứ j là tổng sức mạnh hấp thụ được ở lượt thứ j.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ M ≤ 200, 1 ≤ L_i ≤ R_i ≤ 1000, 1 ≤ P_i ≤ 10^7, 1 ≤ T_j ≤ 1000, 0 ≤ D_j ≤ 10^5, 0 ≤ A_j ≤ 10^5, 1 ≤ F_j ≤ 10^5.
''', '''
n, m = map(int, input().split())
quai = []
for _ in range(n):
    l, r, p = map(int, input().split())
    quai.append((p, l, r))
quai.sort()

w = 1
for _ in range(m):
    t, d, a, f = map(int, input().split())
    e = 1 + (d * w + a) % f
    # Danh sách quai đã xếp theo sức mạnh nên co_mat cũng tăng dần
    co_mat = [p for p, l, r in quai if l <= t <= r]
    w = sum(co_mat[:e])
    print(w)
''', '''
Các lượt phải làm theo đúng thứ tự, vì năng lượng của lượt sau phụ thuộc vào kết quả của lượt trước.
Ở mỗi lượt, lọc ra các quái vật có mặt ở thời điểm T_j rồi lấy E con yếu nhất.
Không cần sắp xếp lại ở mỗi lượt: xếp tất cả quái vật theo sức mạnh một lần ngay từ đầu, khi đó danh sách lọc ra cũng đã theo thứ tự.
Phép cắt danh sách của Python không báo lỗi khi E lớn hơn số phần tử, nên không cần xét riêng trường hợp có ít hơn E quái vật.
''', ['4 3\n1 3 7\n2 5 4\n2 2 9\n4 6 1\n2 1 1 3\n5 2 0 4\n7 1 1 1', '1 2\n1 1 5\n1 0 0 1\n1 3 2 9'], _hap_thu, _hap_thu2,
    an=[('1 1\n2 3 4\n1 5 5 5', 'Không có quái vật nào ở thời điểm đó.'), ('3 2\n1 2 6\n2 3 6\n2 2 6\n2 0 1 2\n2 1 0 7', 'Các quái vật có sức mạnh bằng nhau.')],
    lon=[(_hap_thu(random.Random(3), 1000, 200, 1000, 10 ** 7, 10 ** 5), 'N và M lớn nhất.'), ('1000 2\n' + '\n'.join(['1 1000 10000000'] * 1000) + '\n1000 100000 100000 100000\n1 99999 0 100000', 'Mọi quái vật đều có mặt và mạnh nhất.')],
    ten={'L_i': '[x[0] for x in dong[1:n + 1]]', 'R_i': '[x[1] for x in dong[1:n + 1]]', 'P_i': '[x[2] for x in dong[1:n + 1]]', 'T_j': '[x[0] for x in dong[n + 1:]]', 'D_j': '[x[1] for x in dong[n + 1:]]', 'A_j': '[x[2] for x in dong[n + 1:]]', 'F_j': '[x[3] for x in dong[n + 1:]]'},
    ngoai=('i', 'j', 'E', 'W'))


def _cong_tac2(t):
    (n, m), *c = dong(t)
    tong = Fraction(0)
    for lam in product((0, 1), repeat=m):
        xs = Fraction(1)
        bat, chi = set(), 0
        for co, (a, u, v) in zip(lam, c):
            xs *= Fraction(u, v) if co else 1 - Fraction(u, v)
            while co:
                chi += 1
                if a not in bat:
                    bat.add(a)
                    break
                bat.remove(a)
                a += 1
        tong += xs * chi
    return tong.numerator * pow(tong.denominator, -1, 998244353) % 998244353


def _cong_tac(r, n=None, m=None, v=6, gon=None):
    n, m = n or r.randint(1, 4), m or r.randint(1, 6)
    ra = [f'{n} {m}']
    for _ in range(m):
        y = r.randint(1, v)
        ra.append(f'{r.randint(0, gon if gon is not None else n)} {r.randint(0, y)} {y}')
    return '\n'.join(ra)


bai('icpc25mn-g', 5, 'Kỳ vọng, phân bố xác suất', '''
Có một dãy công tắc dài vô hạn, đánh số 0, 1, 2, ... từ trái sang phải. Lúc đầu mọi công tắc đều tắt.
Khi một công tắc chuyển từ tắt sang bật thì không có gì xảy ra thêm. Khi một công tắc chuyển từ bật sang tắt thì công tắc ngay bên phải nó cũng đổi trạng thái, và việc này có thể lan tiếp sang phải.
Có M thao tác xếp theo thứ tự. Thao tác thứ i là đổi trạng thái công tắc A_i. Thao tác này được thực hiện với xác suất U_i / V_i, nếu không thì bị bỏ qua. Các thao tác độc lập với nhau.
Chi phí của một thao tác là số công tắc đổi trạng thái, tính cả những công tắc bị lan tới.
Hãy tính giá trị trung bình (kỳ vọng) của tổng chi phí. Giá trị này viết được thành phân số tối giản P / Q. Hãy in ra số X không âm, nhỏ hơn 998244353 sao cho X × Q và P có cùng số dư khi chia cho 998244353.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm A_i, U_i và V_i.
Ra: số X.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ M ≤ 300, 0 ≤ A_i ≤ N, 0 ≤ U_i ≤ V_i, 1 ≤ V_i ≤ 10^6.
''', '''
MOD = 998244353
n, m = map(int, input().split())
# xs[a]: xác suất của các thao tác tác động thẳng vào công tắc a. Thêm 10 công tắc để việc lan truyền dừng hẳn
xs = [[] for _ in range(n + 11)]
for _ in range(m):
    a, u, v = map(int, input().split())
    xs[a].append(u * pow(v, -1, MOD) % MOD)

kq = 0
pb = [1]  # pb[k]: xác suất để công tắc đang xét đổi trạng thái đúng k lần
for ds in xs:
    # Công tắc bên trái đổi trạng thái 2k hoặc 2k + 1 lần thì có đúng k lần lan sang
    pb = [sum(pb[k:k + 2]) for k in range(0, len(pb), 2)]
    for p in ds:
        pb = [(x * (1 - p) + y * p) % MOD for x, y in zip(pb + [0], [0] + pb)]
    kq += sum(k * x for k, x in enumerate(pb))
print(kq % MOD)
''', '''
Tổng chi phí bằng tổng số lần đổi trạng thái của từng công tắc. Hãy tính riêng cho từng công tắc.
Một công tắc bắt đầu ở trạng thái tắt, nên cứ hai lần đổi thì có một lần chuyển từ bật sang tắt. Nếu công tắc đổi F lần thì nó lan sang bên phải đúng F // 2 lần, không phụ thuộc vào thứ tự các thao tác.
Vậy số lần đổi của công tắc i bằng số thao tác trực tiếp lên nó cộng với một nửa (làm tròn xuống) số lần đổi của công tắc i - 1.
Đi từ trái sang phải, giữ bảng xác suất của số lần đổi. Lấy một nửa thì gộp từng hai ô liền nhau. Thêm một thao tác có xác suất p thì ô k nhận phần không thực hiện từ ô k và phần thực hiện từ ô k - 1.
Sau công tắc N vẫn còn lan tiếp, nhưng mỗi bước số lần đổi giảm một nửa nên chỉ cần xét thêm khoảng 10 công tắc.
''', ['2 3\n0 1 2\n0 1 2\n1 1 3', '1 2\n0 1 1\n0 1 1'], _cong_tac, _cong_tac2,
    an=[('1 1\n1 0 5', 'Thao tác chắc chắn không được thực hiện.'), ('1 5\n0 1 1\n0 1 1\n0 1 1\n0 1 1\n1 1 1', 'Các thao tác chắc chắn được thực hiện, lan ra ngoài công tắc N.')],
    lon=[(_cong_tac(random.Random(3), 300, 300, 10 ** 6), 'N và M lớn nhất.'), (_cong_tac(random.Random(4), 300, 300, 10 ** 6, 0), 'Mọi thao tác đều vào công tắc 0.'), ('300 300\n' + '\n'.join(['300 1 1'] * 256 + ['300 999999 1000000'] * 44), 'Mọi thao tác đều vào công tắc N, lan đi xa nhất.')],
    ngoai=('P', 'Q', 'X', 'F', 'i', 'k', 'p'))


def _bo_nhieu2(t):
    a = dong(t)[1]
    tich = [prod(a[:i] + a[i + 1:]) for i in range(len(a))]
    tot = [x for x, y in zip(a, tich) if y == max(tich)]
    return [[max(tot), min(tot)]]


def _bo_nhieu(r):
    n = r.randint(2, 6)
    lo, hi = r.choice([(-5, 5), (-3, 0), (-9, -1), (0, 4), (-2, 2), (1, 9), (-9, 9)])
    return f"{n}\n{' '.join(str(r.randint(lo, hi)) for _ in range(n))}"


bai('icpc25mn-h', 4, 'Xét dấu của tích', '''
Trong giờ học xử lý dữ liệu, thầy giáo cho dãy gồm N số nguyên. Mỗi học sinh phải bỏ đi đúng một số, được coi là số bị nhiễu, sao cho tích của các số còn lại lớn nhất có thể.
Nếu có nhiều số mà bỏ đi đều được cùng tích lớn nhất thì Lan chọn bỏ số lớn nhất trong các số đó, còn Thanh chọn bỏ số nhỏ nhất.
Hãy cho biết Lan bỏ số nào và Thanh bỏ số nào.
Vào: dòng đầu là số N; dòng thứ hai gồm N số nguyên A_i.
Ra: một dòng gồm số mà Lan bỏ và số mà Thanh bỏ.
Giới hạn: 2 ≤ N ≤ 10000, -100000 ≤ A_i ≤ 100000.
''', '''
n = int(input())
a = list(map(int, input().split()))
am = [x for x in a if x < 0]
duong = [x for x in a if x > 0]
so_khong = n - len(am) - len(duong)

if so_khong >= 2:
    bo = a  # bỏ số nào thì tích cũng bằng 0
elif so_khong == 1:
    # Bỏ số 0 thì được tích của các số khác 0, bỏ số khác thì tích bằng 0
    bo = [0] if len(am) % 2 == 0 else am + duong
elif len(am) % 2 == 1:
    bo = [max(am)]
elif duong:
    bo = [min(duong)]
else:
    bo = [min(am)]
print(max(bo), min(bo))
''', '''
Tính tích của N - 1 số với mỗi cách bỏ thì quá lâu vì các tích có rất nhiều chữ số. Chỉ cần xét dấu và độ lớn.
Nếu có từ hai số 0 trở lên thì tích luôn bằng 0, bỏ số nào cũng như nhau.
Nếu có đúng một số 0: bỏ nó thì được tích của các số khác 0. Tích này dương thì nên bỏ số 0. Tích này âm thì nên giữ số 0 lại, tức là bỏ một số bất kỳ khác 0.
Nếu không có số 0 và có lẻ số âm: phải bỏ một số âm để tích thành dương. Nên bỏ số âm có giá trị tuyệt đối nhỏ nhất.
Nếu không có số 0 và có chẵn số âm: bỏ số dương nhỏ nhất. Khi không có số dương nào thì tích còn lại chắc chắn âm, lúc đó bỏ số âm có giá trị tuyệt đối lớn nhất.
''', ['5\n3 -2 5 -4 2', '4\n0 7 -3 2', '3\n0 5 0'], _bo_nhieu, _bo_nhieu2,
    an=[('2\n0 -5', 'Chỉ có hai số.'), ('4\n-2 -7 -1 -4', 'Mọi số đều âm, có chẵn số âm.'), ('3\n-2 -7 -4', 'Mọi số đều âm, có lẻ số âm.'), ('4\n0 -7 -3 2', 'Có một số 0 và chẵn số âm.'), ('3\n4 4 9', 'Mọi số đều dương.')],
    lon=[(['10000\n', X(4999, '-100000 100000', ' '), ' -99999 7'], 'N lớn nhất, có chẵn số âm.'), (['10000\n', X(9999, '-100000', ' '), ' -99999'], 'Mọi số đều âm.')])


def _goc_nhon(t):
    return [tuple(x) for x in dong(t)[1:]]


def _cheo2(t):
    p = _goc_nhon(t)
    n = len(p)

    def trong(x, y):
        """Điểm không nằm trên cạnh nào có nằm bên trong đa giác hay không."""
        co = False
        for (a, b), (c, d) in zip(p, p[1:] + p[:1]):
            if (b > y) != (d > y) and x < a + (c - a) * (y - b) / Fraction(d - b):
                co = not co
        return co

    def nho(i, j):
        (a, b), (c, d) = p[i], p[j]
        # Tìm các tham số s trong (0, 1) mà điểm trên đường chéo thuộc một cạnh
        for (e, f), (g, h) in zip(p, p[1:] + p[:1]):
            m = (c - a) * (h - f) - (d - b) * (g - e)
            if m:
                s = Fraction((e - a) * (h - f) - (f - b) * (g - e), m)
                k = Fraction((e - a) * (d - b) - (f - b) * (c - a), m)
                if 0 < s < 1 and 0 <= k <= 1:
                    return False
            elif (e - a) * (d - b) == (f - b) * (c - a):
                dai = (c - a) ** 2 + (d - b) ** 2
                s = sorted(Fraction((x - a) * (c - a) + (y - b) * (d - b), dai) for x, y in ((e, f), (g, h)))
                if s[0] < 1 and s[1] > 0:
                    return False
        return trong(Fraction(a + c, 2), Fraction(b + d, 2))
    return sum(nho(i, j) for i in range(n) for j in range(i + 2, n) if (i, j) != (0, n - 1))


def _thang(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def _da_giac(r, n=None, lon=4):
    """Đa giác đơn: chọn các điểm ngẫu nhiên rồi gỡ các cạnh cắt nhau."""
    n = n or r.randint(4, 7)
    while True:
        p = r.sample([(x, y) for x in range(lon + 1) for y in range(lon + 1)], n)
        for _ in range(60):
            doi = False
            for i in range(n):
                for j in range(i + 2, n):
                    a, b, c, d = p[i], p[i + 1], p[j], p[(j + 1) % n]
                    if (i, j) != (0, n - 1) and _cham(a, b, c, d):
                        p[i + 1:j + 1] = p[i + 1:j + 1][::-1]
                        doi = True
            if not doi:
                break
        if not doi and all(_thang(p[i - 2], p[i - 1], p[i]) for i in range(n)):
            if r.random() < 0.5:
                p.reverse()
            return _viet(p)


def _viet(p):
    return '\n'.join([str(len(p)), *(f'{x} {y}' for x, y in p)])


def _cham(a, b, c, d):
    for k in 0, 1:
        if max(a[k], b[k]) < min(c[k], d[k]) or max(c[k], d[k]) < min(a[k], b[k]):
            return False
    return _thang(a, b, c) * _thang(a, b, d) <= 0 and _thang(c, d, a) * _thang(c, d, b) <= 0


def _sao(r, n, lon):
    """Đa giác có thể nhìn thấy mọi đỉnh từ gốc tọa độ."""
    while True:
        huong = {}
        while len(huong) < n:
            x, y = r.randint(-lon, lon), r.randint(-lon, lon)
            if x or y:
                g = gcd(x, y)
                huong.setdefault((x // g, y // g), (x, y))
        p = sorted(huong.values(), key=lambda v: atan2(v[1], v[0]))
        goc = [_thang((0, 0), p[i - 1], p[i]) for i in range(n)]
        if min(goc) > 0 and all(_thang(p[i - 2], p[i - 1], p[i]) for i in range(n)):
            return _viet(p)


bai('icpc25mn-i', 5, 'Hình học, quay trái và quay phải', '''
Một đa giác có N đỉnh, các cạnh không cắt nhau và không chạm nhau, trừ hai cạnh liên tiếp gặp nhau ở đỉnh chung. Ba đỉnh liên tiếp không bao giờ thẳng hàng. Đa giác có thể bị lõm.
Đường chéo là đoạn thẳng nối hai đỉnh không kề nhau. Đường chéo được gọi là nằm hẳn bên trong nếu mọi điểm của nó, trừ hai đầu, đều nằm bên trong đa giác và không chạm vào cạnh hay đỉnh nào.
Đề gốc yêu cầu vẽ một đa giác có đúng K đường chéo như vậy. Bản này cho sẵn đa giác và yêu cầu đếm số đường chéo nằm hẳn bên trong.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm X_i và Y_i là tọa độ của một đỉnh. Các đỉnh được viết theo thứ tự đi quanh đa giác, có thể cùng chiều hoặc ngược chiều kim đồng hồ.
Ra: số đường chéo nằm hẳn bên trong.
Giới hạn: 4 ≤ N ≤ 40, -1000 ≤ X_i ≤ 1000, -1000 ≤ Y_i ≤ 1000.
''', '''
n = int(input())
p = [tuple(map(int, input().split())) for _ in range(n)]

def quay(a, b, c):
    """Dương nếu đi từ a tới b rồi rẽ trái để tới c, âm nếu rẽ phải, bằng 0 nếu thẳng hàng."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

# Xếp các đỉnh ngược chiều kim đồng hồ, khi đó bên trong luôn ở phía trái của mỗi cạnh
if sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(n)) < 0:
    p.reverse()

def huong_vao_trong(i, j):
    """Đi từ đỉnh i về phía đỉnh j thì lúc đầu có đi vào bên trong đa giác hay không."""
    truoc, a, sau, b = p[i - 1], p[i], p[(i + 1) % n], p[j]
    if quay(truoc, a, sau) > 0:
        return quay(a, sau, b) > 0 and quay(a, b, truoc) > 0
    return quay(a, sau, b) > 0 or quay(a, b, truoc) > 0

def cham(a, b, c, d):
    """Đoạn ab và đoạn cd có điểm chung hay không."""
    for k in 0, 1:
        if max(a[k], b[k]) < min(c[k], d[k]) or max(c[k], d[k]) < min(a[k], b[k]):
            return False
    return quay(a, b, c) * quay(a, b, d) <= 0 and quay(c, d, a) * quay(c, d, b) <= 0

dem = 0
for i in range(n):
    for j in range(i):
        # Hai đỉnh kề nhau thì hướng đi trùng với một cạnh nên cũng bị loại ở đây
        if huong_vao_trong(i, j):
            canh = [k for k in range(n) if not {i, j} & {k, (k + 1) % n}]
            if not any(cham(p[i], p[j], p[k], p[(k + 1) % n]) for k in canh):
                dem += 1
print(dem)
''', '''
Có không quá 40 x 39 / 2 đoạn nối hai đỉnh, kiểm tra từng đoạn một là đủ nhanh.
Công cụ chính là phép tính cho biết đi từ a tới b rồi tới c là rẽ trái hay rẽ phải. Chỉ dùng số nguyên nên không có sai số.
Đường chéo nằm hẳn bên trong khi thỏa mãn hai điều: lúc rời đỉnh đầu tiên nó đi vào bên trong, và trên đường đi nó không chạm vào cạnh nào không chứa hai đầu của nó.
Để kiểm tra điều thứ nhất, xếp các đỉnh ngược chiều kim đồng hồ (nhìn dấu của diện tích). Ở đỉnh lồi, hướng đi phải nằm giữa hai cạnh. Ở đỉnh lõm, hướng đi chỉ cần không nằm trong phần bên ngoài.
Để kiểm tra điều thứ hai, dùng cách xét hai đoạn thẳng có điểm chung: mỗi đoạn phải có hai đầu nằm về hai phía của đoạn kia hoặc nằm ngay trên đường thẳng, và hai hình chữ nhật bao quanh phải chạm nhau.
''', ['5\n0 0\n4 0\n4 3\n2 1\n0 3', '4\n0 0\n0 2\n2 2\n2 0'], _da_giac, _cheo2,
    an=[('6\n0 0\n2 1\n4 0\n4 4\n2 3\n0 4', 'Đa giác có hai đỉnh lõm.'), ('8\n0 0\n3 0\n3 1\n2 1\n2 2\n3 2\n3 3\n0 3', 'Có ba đỉnh thẳng hàng nhưng không liên tiếp.'), ('4\n0 0\n5 1\n1 1\n1 5', 'Tứ giác lõm.'),
        ('8\n0 0\n1 3\n2 0\n3 3\n4 0\n4 5\n2 4\n0 5', 'Đa giác có răng nhọn.')],
    lon=[(_sao(random.Random(3), 40, 1000), 'N lớn nhất.'), (_viet([(x, 0 if x % 2 else 900) for x in range(1, 39)] + [(1000, -1000), (-1000, -1000)]), 'Đa giác có nhiều răng nhọn.'), ('4\n-1000 -1000\n1000 -1000\n1000 1000\n-1000 1000', 'Tọa độ lớn nhất và nhỏ nhất.')],
    ten={'X_i': '[x[0] for x in dong[1:]]', 'Y_i': '[x[1] for x in dong[1:]]'}, ngoai=('K', 'i'))


def _oan_tu_ti2(t):
    # Mỗi hình thua hình đứng ngay sau nó trong vòng búa, bao, kéo
    a, b = (['BUA', 'BAO', 'KEO'].index(x) for x in t.split())
    return ['HOA', 'BAN 1', 'BAN 2'][(a - b) % 3]


bai('icpc25mn-j', 4, 'Rẽ nhánh, từ điển', '''
Hai bạn chơi một ván oẳn tù tì. Mỗi bạn ra một trong ba hình: BUA, KEO hoặc BAO.
Búa thắng kéo, kéo thắng bao, bao thắng búa. Nếu hai bạn ra cùng một hình thì hòa.
Hãy cho biết kết quả của ván chơi.
Vào: một dòng gồm hình của bạn thứ nhất và hình của bạn thứ hai, cách nhau một dấu cách.
Ra: BAN 1 nếu bạn thứ nhất thắng, BAN 2 nếu bạn thứ hai thắng, HOA nếu hòa.
Giới hạn: mỗi hình là một trong ba từ BUA, KEO, BAO.
''', '''
a, b = input().split()
# Hình bên trái thắng hình bên phải
thang = {'BUA': 'KEO', 'KEO': 'BAO', 'BAO': 'BUA'}
if a == b:
    print('HOA')
elif thang[a] == b:
    print('BAN 1')
else:
    print('BAN 2')
''', '''
Có ba khả năng cho mỗi bạn, tức là chín ván chơi khác nhau. Viết chín câu lệnh if thì dài và dễ nhầm.
Xét trường hợp hòa trước vì đơn giản nhất.
Dùng một từ điển ghi lại mỗi hình thắng hình nào. Nếu hình của bạn thứ hai đúng là hình bị hình của bạn thứ nhất thắng thì bạn thứ nhất thắng, còn lại là bạn thứ hai thắng.
''', ['BUA KEO', 'BAO BAO', 'KEO BUA'], lambda r: f"{r.choice(['BUA', 'KEO', 'BAO'])} {r.choice(['BUA', 'KEO', 'BAO'])}",
    _oan_tu_ti2,
    an=['BUA BUA', 'KEO KEO', 'BUA BAO', 'BAO BUA', 'KEO BAO', 'BAO KEO'])


def _can_bang2(t):
    (n,), a = dong(t)
    for x in range(sum(a) + 1):
        for i in range(n):
            b = a[:]
            b[i] += x
            if sum(b[:n // 2]) == sum(b[n // 2:]):
                return x


bai('icpc25mn-k', 4, 'Tổng của một đoạn, giá trị tuyệt đối', '''
Hà có N thùng hàng xếp thành một hàng, N là số chẵn, thùng thứ i nặng A_i. Một hàng được gọi là cân bằng nếu tổng khối lượng của nửa bên trái bằng tổng khối lượng của nửa bên phải.
Hà được chọn đúng một thùng rồi cho thêm vào thùng đó x đơn vị khối lượng, x là số nguyên không âm. Hãy tìm x nhỏ nhất để hàng trở nên cân bằng.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i.
Ra: số x nhỏ nhất.
Giới hạn: 2 ≤ N ≤ 10000, 0 ≤ A_i ≤ 1000, N chẵn.
''', '''
n = int(input())
a = list(map(int, input().split()))
nua = n // 2
print(abs(sum(a[:nua]) - sum(a[nua:])))
''', '''
Thêm vào một thùng bất kỳ thuộc nửa bên trái thì tổng của nửa bên trái tăng đúng x, tổng của nửa bên phải giữ nguyên. Vì vậy chọn thùng nào trong nửa đó cũng như nhau.
Phải thêm vào nửa nhẹ hơn, và thêm đúng bằng phần chênh lệch.
Đáp số là giá trị tuyệt đối của hiệu hai tổng. Nếu hai tổng đã bằng nhau thì x = 0.
''', ['6\n3 1 4 1 5 9', '4\n2 7 5 4'], lambda r: f"{(n := 2 * r.randint(1, 4))}\n{' '.join(str(r.randint(0, 9)) for _ in range(n))}", _can_bang2,
    an=[('2\n0 0', 'Ít thùng nhất, mọi khối lượng bằng 0.'), ('2\n9 4', 'Nửa bên trái nặng hơn.'), ('2\n4 9', 'Nửa bên phải nặng hơn.'), ('6\n1 2 3 3 2 1', 'Hàng đã cân bằng.')],
    lon=[(['10000\n', X(5000, '1000', ' '), ' ', X(5000, '0', ' ')], 'N lớn nhất, chênh lệch lớn nhất.'), (['10000\n', R(3, 10000, 0, 1000, ' ')], 'N lớn nhất.')], ngoai=('x', 'i'))


@cache
def _so_dep(n=4000):
    """Các số đẹp không quá n, tìm bằng cách cộng mọi cặp và mọi bộ ba có tổng chữ số bằng nhau."""
    nhom = {}
    for x in range(1, n + 1):
        nhom.setdefault(sum(map(int, str(x))), []).append(x)
    hai = ba = 0
    gioi_han = (1 << n + 1) - 1
    for ds in nhom.values():
        mot = sum(1 << x for x in ds)
        cap = bo = 0
        for x in ds:
            cap |= mot << x & gioi_han
        for x in ds:
            bo |= cap << x & gioi_han
        hai |= cap
        ba |= bo
    return [x for x in range(n + 1) if (hai & ba) >> x & 1]


def _dep(r):
    q = r.randint(1, 4)
    lon = r.choice([12, 100, 450, 4000])
    return '\n'.join([str(q), *(' '.join(map(str, sorted(r.randint(1, lon) for _ in range(2)))) for _ in range(q))])


bai('icpc25mn-l', 5, 'Suy luận trên tổng các chữ số', '''
Với mỗi số nguyên dương x, gọi S(x) là tổng các chữ số của x. Ví dụ S(2025) = 2 + 0 + 2 + 5 = 9.
Số nguyên dương n được gọi là đẹp nếu thỏa mãn cả hai điều:
- Có hai số nguyên dương a, b sao cho n = a + b và S(a) = S(b).
- Có ba số nguyên dương c, d, e sao cho n = c + d + e và S(c) = S(d) = S(e).
Có Q câu hỏi, mỗi câu hỏi cho hai số L và R. Hãy đếm các số đẹp từ L tới R.
Vào: dòng đầu là số Q; Q dòng tiếp theo, mỗi dòng gồm L và R.
Ra: với mỗi câu hỏi, in số lượng số đẹp trên một dòng.
Giới hạn: 1 ≤ Q ≤ 100, 1 ≤ L ≤ R ≤ 10^18.
''', '''
# Các bội của 3 không đẹp: chữ số đầu là 3, 6 hoặc 9, theo sau toàn chữ số 9, tổng các chữ số lẻ
ngoai_le = []
for dau in 3, 6, 9:
    for k in range(18):
        if (dau + 9 * k) % 2 == 1:
            ngoai_le.append(int(str(dau) + '9' * k))

q = int(input())
for _ in range(q):
    l, r = map(int, input().split())
    boi_ba = r // 3 - (l - 1) // 3
    print(boi_ba - sum(l <= x <= r for x in ngoai_le))
''', '''
Một số và tổng các chữ số của nó có cùng số dư khi chia cho 3. Từ n = c + d + e với ba tổng chữ số bằng nhau suy ra n chia hết cho 3.
Ngược lại, nếu n chia hết cho 3 thì tổng các chữ số của n cũng chia hết cho 3. Chia đều các đơn vị của từng chữ số cho ba số c, d, e, không cần nhớ, là được ba tổng bằng nhau.
Với điều kiện thứ nhất: nếu S(n) chẵn thì cũng chia đôi các đơn vị như vậy. Nếu S(n) lẻ thì khi cộng a và b phải có nhớ, vì mỗi lần nhớ làm tổng các chữ số giảm đi 9.
Muốn có nhớ ở một hàng thì chữ số của n ở hàng đó không được bằng 9, còn hàng cao hơn phải còn chữ số khác 0 để nhận phần nhớ. Chỉ khi mọi chữ số sau chữ số đầu tiên đều bằng 9 thì không làm được.
Vậy số đẹp là các bội của 3, trừ các số có dạng 3, 6 hoặc 9 theo sau toàn chữ số 9 và có tổng các chữ số lẻ, ví dụ 3, 9, 69, 399, 999. Có rất ít số như vậy nên chỉ cần liệt kê ra.
Bạn nên viết thêm chương trình thử hết với các số nhỏ để kiểm tra lại quy luật trước khi nộp.
''', ['3\n1 12\n60 72\n390 402', '1\n2 5'], _dep, lambda t: [sum(l <= x <= r for x in _so_dep()) for l, r in dong(t)[1:]],
    an=[('2\n3 3\n9 9', 'Các số lẻ có một chữ số không đẹp.'), ('4\n69 69\n66 66\n99 99\n999 999', 'Các số gồm toàn chữ số 9 ở cuối.'), ('3\n399 399\n699 699\n3999 3999', 'Tổng các chữ số có thể chẵn hoặc lẻ.')],
    lon=[('100\n' + '\n'.join(f'{10 ** (i % 18) + i * i * 7} {10 ** 18 - 10 ** (i % 17) * i}' for i in range(100)), 'Q lớn nhất, các số rất lớn.'), ('4\n1 1000000000000000000\n999999999999999999 1000000000000000000\n39999999999999999 39999999999999999\n699999999999999999 699999999999999999', 'R lớn nhất.')],
    ten={'L': '[x[0] for x in dong[1:]]', 'R': '[x[1] for x in dong[1:]]'}, ngoai=('x', 'n', 'a', 'b', 'c', 'd', 'e', 'S'))
