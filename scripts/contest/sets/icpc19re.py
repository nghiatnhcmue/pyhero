"""ICPC Việt Nam 2019, vòng Regional Đà Nẵng. Đề công bố ở open.kattis.com. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from functools import lru_cache
from itertools import permutations, product

from kit import A, I, L, R, X, bai, dong, so


def _tm2(t):
    r, c = so(t)

    def dung(*mau):
        return sorted(map(mau.count, 'RGB')) == [0, 2, 2]
    bang = {tren: 1 for tren in product('RGB', repeat=c)}
    for _ in range(r):
        moi = {}
        for tren, k in bang.items():
            # Tô từng ô từ trái sang phải, nhớ cạnh phải vừa tô
            cho = {((), trai): 1 for trai in 'RGB'}
            for m in tren:
                sau = {}
                for (duoi, trai), x in cho.items():
                    for a, b in product('RGB', repeat=2):
                        if dung(m, trai, a, b):
                            sau[duoi + (a,), b] = sau.get((duoi + (a,), b), 0) + x
                cho = sau
            for (duoi, _), x in cho.items():
                moi[duoi] = moi.get(duoi, 0) + k * x
        bang = moi
    return sum(bang.values()) % 1000000007


bai('icpc19re-a', 4, 'Quy tắc nhân, lũy thừa theo số dư', '''
Một khung cửa kính có R hàng và C cột ô vuông nhỏ. Người thợ sơn mọi cạnh của các ô vuông nhỏ bằng ba màu đỏ, xanh lá, xanh dương, mỗi cạnh một màu. Cạnh chung của hai ô kề nhau chỉ được sơn một lần.
Khung cửa đẹp nếu bốn cạnh của mỗi ô vuông nhỏ có đúng hai màu, mỗi màu sơn đúng hai cạnh.
Hỏi có bao nhiêu cách sơn để được khung cửa đẹp?
Vào: một dòng gồm hai số R và C.
Ra: số dư khi chia số cách sơn cho 1000000007.
Giới hạn: 1 ≤ R, C ≤ 10^9.
''', '''
CHIA = 1000000007
r, c = map(int, input().split())
# Ô đầu tiên: 18 cách. Ô đã biết một cạnh: 6 cách. Ô đã biết hai cạnh: 2 cách
cach = 18 * pow(6, r + c - 2, CHIA) * pow(2, (r - 1) * (c - 1), CHIA)
print(cach % CHIA)
''', '''
Sơn lần lượt từng ô, từ trái sang phải, từ trên xuống dưới. Khi tới một ô, một số cạnh của nó đã được sơn từ trước.
Ô ở góc trên bên trái chưa có cạnh nào được sơn: chọn 2 màu trong 3 màu có 3 cách, chọn 2 cạnh cho màu thứ nhất có 6 cách, tất cả 18 cách.
Các ô còn lại của hàng đầu và cột đầu đã có một cạnh được sơn: chọn màu thứ hai có 2 cách, chọn cạnh cùng màu với cạnh đã sơn có 3 cách, tất cả 6 cách.
Các ô khác đã có hai cạnh được sơn. Nếu hai cạnh cùng màu thì hai cạnh còn lại phải cùng một trong 2 màu kia. Nếu khác màu thì hai cạnh còn lại dùng đúng hai màu đó, đổi chỗ được. Lúc nào cũng có 2 cách.
Nhân tất cả lại. R và C rất lớn nên dùng hàm pow có ba tham số để tính lũy thừa theo số dư.
''', ['1 1', '2 2', '3 2'], lambda r: f'{r.randint(1, 4)} {r.randint(1, 3)}', _tm2,
    an=[('1 3', 'Chỉ có một hàng.'), ('4 1', 'Chỉ có một cột.')],
    lon=[('1000000000 1000000000', 'R và C lớn nhất.'), ('999999999 1', 'Chỉ có một cột rất dài.'), ('123456 987654321', 'R và C bất kỳ.')])


def _kh(r):
    n, h = r.randint(1, 4), r.randint(1, 6)
    trong = [(l, p) for l in range(1, n + 1) for p in range(1, h + 1)]
    r.shuffle(trong)
    day = []
    for s in range(1, h):
        cot = [l for l in range(1, n + 1) if r.random() < 0.6]
        r.shuffle(cot)
        while len(cot) > 1:
            u, v = cot.pop(), cot.pop()
            day.append(f'{s} {u} {v} {r.randint(1, 4)}')
            trong.remove((u, s))
            trong.remove((v, s))
    r.shuffle(day)
    chuoi = [f'{p} {l} {r.randint(1, 4)} {r.randint(1, 4)}' for l, p in trong[:r.randint(0, 6)]]
    return '\n'.join([f'{n} {h} {len(day)} {len(chuoi)}', *day, *(f'{r.randint(1, 4)} {r.randint(1, 3)}' for _ in range(n)), *chuoi])


def _kh2(t):
    (n, h, r, _), *ds = dong(t)
    noi = {}
    for s, u, v, b in ds[:r]:
        noi[u, s], noi[v, s] = (v, b), (u, b)
    chuoi = {(l, p): (x, y) for p, l, x, y in ds[r + n:]}
    dem = 0
    for i, (c, d) in enumerate(ds[r:r + n], 1):
        cot, giay = i, 0
        for cao in range(1, h + 1):
            giay += c
            if (cot, cao) in chuoi:
                x, y = chuoi[cot, cao]
                dem += any(giay == g for k in range(giay + 1) for g in range(k * (x + y) + 1, k * (x + y) + x + 1))
            if (cot, cao) in noi:
                cot, b = noi[cot, cao]
                giay += b * d
    return dem


bai('icpc19re-b', 5, 'Mô phỏng theo thứ tự độ cao', '''
Có N cây cột đánh số từ 1 đến N. Mỗi cột có các nấc ở độ cao 0, 1, 2, ..., H mét. Có R sợi dây nằm ngang, mỗi sợi nối hai nấc cùng độ cao của hai cột khác nhau. Mỗi nấc có nhiều nhất một sợi dây. Nấc 0 và nấc H không có dây.
Lúc đầu chú khỉ thứ i đứng ở nấc 0 của cột i. Khỉ thứ i leo lên một nấc hết C giây, đi 1 mét dây hết D giây, mỗi con có C và D riêng. Các chú khỉ cùng xuất phát và luôn leo lên. Tới nấc có dây thì khỉ đi hết sợi dây sang cột kia, rồi leo tiếp từ đó. Lên tới nấc H thì khỉ dừng lại. Hai con khỉ gặp nhau vẫn đi qua nhau được.
Có K chỗ mọc chuối, đều ở các nấc không có dây. Mỗi chỗ có hai số X và Y: chuối có trên cây trong X giây đầu tiên, từ giây 1 đến giây X, rồi rụng và không có chuối trong Y giây tiếp theo. Sau đó lại lặp lại y như vậy mãi. Khỉ tới đúng vào giây có chuối thì ăn được một quả.
Hỏi các chú khỉ ăn được tất cả bao nhiêu quả chuối?
Vào: dòng đầu là N, H, R và K. R dòng tiếp theo, mỗi dòng gồm bốn số S, U, V, B, cho biết có sợi dây dài B mét nối nấc độ cao S của cột U với nấc độ cao S của cột V. N dòng tiếp theo, dòng thứ i gồm hai số C, D của khỉ thứ i. K dòng cuối, mỗi dòng gồm bốn số P, Q, X, Y, cho biết có một chỗ mọc chuối ở nấc độ cao P của cột Q.
Ra: số quả chuối ăn được.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ H ≤ 10^9, 0 ≤ R, K ≤ 20000, 1 ≤ U, V, Q ≤ N, 1 ≤ S < H, 1 ≤ P ≤ H, 1 ≤ B, C, D, X, Y ≤ 10^4.
''', '''
n, h, r, k = map(int, input().split())
viec = []
for _ in range(r):
    s, u, v, b = map(int, input().split())
    viec.append((s, 'day', u, v, b))
khi = [(0, 0)] + [tuple(map(int, input().split())) for _ in range(n)]
for _ in range(k):
    p, q, x, y = map(int, input().split())
    viec.append((p, 'chuoi', q, x, y))
viec.sort()
# tren[i]: con khỉ đang leo trên cột i. giay[i]: số giây khỉ i đã đi trên các sợi dây
tren = list(range(n + 1))
giay = [0] * (n + 1)
dem = 0
for cao, loai, i, a, b in viec:
    if loai == 'day':
        tren[i], tren[a] = tren[a], tren[i]
        for con in (tren[i], tren[a]):
            giay[con] += b * khi[con][1]
    else:
        con = tren[i]
        luc = cao * khi[con][0] + giay[con]
        if (luc - 1) % (a + b) < a:
            dem += 1
print(dem)
''', '''
Theo dõi từng con khỉ leo từng nấc thì quá chậm. Hãy để ý: ở mỗi độ cao, trên mỗi cột có đúng một con khỉ đi qua.
Mỗi sợi dây chỉ làm một việc: hai con khỉ ở hai cột đổi chỗ cho nhau, và mỗi con tốn thêm thời gian đi dây.
Vậy hãy sắp xếp mọi sợi dây và mọi chỗ mọc chuối theo độ cao, xử lý lần lượt từ thấp lên cao. Luôn nhớ con khỉ nào đang ở cột nào, và mỗi con đã đi dây hết bao nhiêu giây.
Tới một chỗ mọc chuối thì biết ngay con khỉ nào đi qua và đi qua lúc nào: độ cao nhân C, cộng với thời gian đi dây. Dùng phép chia lấy dư cho X + Y để biết lúc đó có chuối không.
''', ['1 3 0 2\n2 9\n1 1 1 2\n3 1 2 3', '2 2 1 2\n1 1 2 1\n1 2\n2 1\n2 1 3 1\n2 2 2 3', '3 4 2 1\n1 1 2 3\n2 2 3 1\n1 1\n1 2\n2 1\n4 3 4 5'], _kh, _kh2,
    an=[('1 1 0 0\n1 1', 'Không có dây, không có chuối.'), ('1 1 0 1\n1 1\n1 1 1 1', 'Khỉ tới đúng giây đầu tiên.')],
    lon=[(['20000 1000000000 20000 20000\n', I(3, 20000, 1, 2, [1, 10000], [10001, 20000], [1, 10000]), '\n', L(4, 20000, [1, 10000], [1, 10000]), '\n', I(5, 20000, 1000000000, -2, [1, 20000], [1, 10000], [1, 10000])], 'Mọi số đều lớn nhất.'),
         (['20000 100000 20000 20000\n', I(6, 20000, 2, 2, [1, 10], [11, 20], [1, 9]), '\n', X(20000, '3 7', '\n'), '\n', I(7, 20000, 1, 2, [1, 20], [1, 5], [1, 5])], 'Các dây tập trung ở vài cột.'),
         (['2 1000000000 1 1\n999999999 2 1 10000\n10000 10000\n10000 10000\n1000000000 1 10000 10000'], 'Dây ở ngay dưới nấc cao nhất.')],
    ten={'S': '[x[0] for x in dong[1:1 + dong[0][2]]]', 'U': '[x[1] for x in dong[1:1 + dong[0][2]]]', 'V': '[x[2] for x in dong[1:1 + dong[0][2]]]', 'B': '[x[3] for x in dong[1:1 + dong[0][2]]]',
         'C': '[x[0] for x in dong[1 + dong[0][2]:][:dong[0][0]]]', 'D': '[x[1] for x in dong[1 + dong[0][2]:][:dong[0][0]]]',
         'P': '[x[0] for x in dong[1 + dong[0][2] + dong[0][0]:]]', 'Q': '[x[1] for x in dong[1 + dong[0][2] + dong[0][0]:]]', 'X': '[x[2] for x in dong[1 + dong[0][2] + dong[0][0]:]]', 'Y': '[x[3] for x in dong[1 + dong[0][2] + dong[0][0]:]]'}, ngoai=('i',))


_NT = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]


def _dx2(t):
    n, p, k = so(t)
    nua = (n + 1) // 2
    dem = 0
    for x in range(10 ** (nua - 1) if n > 1 else 0, 10 ** nua):
        s = str(x)
        dem += int(s + s[::-1][n % 2:]) % p == k
    return dem % 1000000007


bai('icpc19re-c', 5, 'Đếm theo số dư, lũy thừa nhanh', '''
Số đối xứng là số đọc xuôi hay đọc ngược đều như nhau, và không có chữ số 0 thừa ở đầu. Ví dụ 0, 9, 44, 12321 là các số đối xứng, còn 010, 123, 100 thì không.
Cho N, P và K, trong đó P là số nguyên tố. Hãy đếm các số đối xứng có đúng N chữ số và chia cho P thì dư K.
Vào: một dòng gồm ba số N, P và K.
Ra: số dư khi chia số lượng tìm được cho 1000000007.
Giới hạn: 1 ≤ N ≤ 10^18, 2 ≤ P ≤ 47, 0 ≤ K < P.
''', '''
CHIA = 1000000007
n, p, k = map(int, input().split())

def nhan(a, b):
    """a[x], b[y]: số cách để được số dư x, y. Trả về số cách để được số dư x + y."""
    kq = [0] * p
    for x in range(p):
        for y in range(p):
            kq[(x + y) % p] += a[x] * b[y]
    return [v % CHIA for v in kq]

def cap(i, tu):
    """Chọn chữ số từ tu đến 9 cho hai vị trí đối xứng: thứ i tính từ trái và thứ i tính từ phải."""
    gia = pow(10, i, p) + pow(10, n - 1 - i, p)
    kq = [0] * p
    for d in range(tu, 10):
        kq[d * gia % p] += 1
    return kq

def dem():
    kq = [1] + [0] * (p - 1)
    nua = n // 2
    if n % 2 == 1:
        # Chữ số đứng giữa
        kq = [0] * p
        for d in range(10):
            kq[d * pow(10, nua, p) % p] += 1
    if nua == 0:
        return kq[k]
    kq = nhan(kq, cap(0, 1))
    # Cứ sau p - 1 cặp thì các cặp lặp lại như cũ
    lap, du = divmod(nua - 1, p - 1)
    vong = [1] + [0] * (p - 1)
    for i in range(1, min(nua, p)):
        vong = nhan(vong, cap(i, 0))
        if i == du:
            kq = nhan(kq, vong)
    while lap > 0:
        if lap % 2 == 1:
            kq = nhan(kq, vong)
        vong = nhan(vong, vong)
        lap //= 2
    return kq[k]

print(dem())
''', '''
Số đối xứng được quyết định bởi nửa đầu. Chữ số ở vị trí thứ i từ trái và thứ i từ phải luôn bằng nhau, nên hãy chọn cùng lúc từng cặp.
Nếu chọn chữ số d cho cặp thứ i thì số đó tăng thêm d x (10^i + 10^(N - 1 - i)). Chỉ cần nhớ số dư khi chia cho P: có bao nhiêu cách chọn để được mỗi số dư. Thêm một cặp thì ghép hai bảng số cách.
Cặp ngoài cùng không được chọn chữ số 0. Nếu N lẻ thì còn chữ số đứng giữa, chọn riêng. Riêng N = 1 thì số 0 được tính.
N rất lớn nên không thể ghép từng cặp. Vì P là số nguyên tố nên số dư của 10^i lặp lại sau P - 1 bước. Tính bảng của một vòng P - 1 cặp, rồi dùng lũy thừa nhanh để ghép nhiều vòng.
''', ['1 3 0', '2 11 0', '5 7 3'], lambda r: f"{r.randint(1, 7)} {(p := r.choice(_NT[:r.randint(1, 15)]))} {r.randrange(p)}", _dx2,
    an=[('1 2 0', 'Số 0 cũng được tính.'), ('6 5 1', 'P là ước của 10.'), ('8 3 2', 'Vừa hết một số vòng.')],
    lon=[('1000000000000000000 47 46', 'N và P lớn nhất.'), ('999999999999999999 47 0', 'N lẻ và rất lớn.'), ('1000000000000000000 2 1', 'P nhỏ nhất.'), ('123456789012345678 43 17', 'Dữ liệu bất kỳ.')],
    ngoai=('i', 'd'))


def _gio(x):
    return f'{x // 60:02d}:{x % 60:02d}'


def _hk2(t):
    kq = []
    for dg in t.split('\n')[1:]:
        tu, den, g = dg.split()
        tu, den = (int(x[:2]) * 60 + int(x[3:]) for x in (tu, den))
        dem = 0
        # Hai kim tạo góc nguyên độ chỉ ở các thời điểm là bội của 1/11 phút
        for x in range(tu * 11, den * 11 + 1):
            luc = Fraction(x, 11)
            goc = (luc * 6 - luc / 2) % 360
            dem += min(goc, 360 - goc) == int(g)
        kq.append(dem)
    return kq


bai('icpc19re-d', 5, 'Chuyển động đều, đếm bội số trong một đoạn', '''
Trên một chiếc đồng hồ kim, kim phút quay một vòng hết 60 phút, kim giờ quay một vòng hết 12 giờ. Cả hai kim quay đều và liên tục, lúc 00:00 thì trùng nhau.
Góc giữa hai kim là góc nhỏ hơn trong hai góc mà chúng tạo ra, nên có số đo từ 0 đến 180 độ.
Cho hai thời điểm trong cùng một ngày và số G. Hỏi từ thời điểm thứ nhất đến thời điểm thứ hai, tính cả hai thời điểm đó, có bao nhiêu lúc góc giữa hai kim bằng đúng G độ?
Vào: dòng đầu là số T, số câu hỏi; T dòng tiếp theo, mỗi dòng gồm hai thời điểm và số G. Mỗi thời điểm viết dạng hh:mm, từ 00:00 đến 23:59. Thời điểm thứ nhất không muộn hơn thời điểm thứ hai.
Ra: gồm T dòng, mỗi dòng là kết quả của một câu hỏi.
Giới hạn: 1 ≤ T ≤ 100, 0 ≤ G ≤ 180.
''', '''
def doi(gio):
    """Đổi hh:mm thành số lần 1/11 phút tính từ 00:00."""
    h, m = map(int, gio.split(':'))
    return 11 * (60 * h + m)

t = int(input())
for _ in range(t):
    tu, den, g = input().split()
    tu = doi(tu)
    den = doi(den)
    g = int(g)
    dem = 0
    # Sau mỗi 1/11 phút, kim phút vượt kim giờ thêm nửa độ. Vượt đủ 720 lần nửa độ thì hai kim lại trùng nhau
    for du in {2 * g, (720 - 2 * g) % 720}:
        dem += (den - du) // 720 - (tu - 1 - du) // 720
    print(dem)
''', '''
Mỗi phút, kim phút quay được 6 độ, kim giờ quay được nửa độ. Vậy mỗi phút kim phút vượt lên thêm 5,5 độ.
Đổi đơn vị để tránh số lẻ: sau mỗi 1/11 phút, kim phút vượt thêm đúng nửa độ. Lấy 1/11 phút làm đơn vị thời gian và nửa độ làm đơn vị góc.
Gọi x là số đơn vị thời gian tính từ 00:00. Góc giữa hai kim bằng G độ khi x chia cho 720 dư 2G, hoặc dư 720 - 2G. Với G = 0 và G = 180 thì hai trường hợp này là một.
Đếm các số x trong một đoạn có số dư cho trước bằng phép chia lấy phần nguyên, không cần thử từng số.
''', ['3\n00:00 11:59 0\n03:00 03:00 90\n06:00 07:00 180', '2\n12:00 12:59 45\n09:15 20:40 90'],
    lambda r: '\n'.join([str(q := r.randint(1, 2)), *(f"{_gio((d := sorted(r.randrange(1440) for _ in range(2)))[0])} {_gio(min(d[1], d[0] + r.choice([0, 5, 200])))} {r.choice([0, 90, 180, r.randint(0, 180)])}" for _ in range(q))]), _hk2,
    an=[('1\n00:00 00:00 0', 'Đúng lúc hai kim trùng nhau.'), ('2\n12:00 12:00 180\n18:00 18:00 180', 'Hai thời điểm trùng nhau.')],
    lon=[('4\n00:00 23:59 0\n00:00 23:59 90\n00:00 23:59 180\n00:00 23:59 1', 'Cả ngày.'), ('100\n' + '\n'.join(f'{_gio(i * 7)} {_gio(1439 - i * 5)} {i * 37 % 181}' for i in range(100)), 'T lớn nhất.')],
    ngoai=('x',))


def _or(r):
    n, q = r.randint(1, 9), r.randint(1, 3)
    hoi = []
    for _ in range(q):
        a, b = sorted(r.randint(1, n) for _ in range(2))
        u, v = sorted(r.randint(1, b - a + 1) for _ in range(2))
        hoi.append(f'{a} {b} {u} {v}')
    return '\n'.join([f'{n} {q}', ' '.join(str(r.choice([1, 2, 4, 5, 8, 9])) for _ in range(n)), *hoi])


def _or2(t):
    _, a, *hoi = dong(t)
    kq = []
    for l, r, u, v in hoi:
        s = sorted(a[l - 1:r])[u - 1:v]
        tong = 0
        for it in (1, 2, 3):
            f = 0
            for x in {x for x in s if s.count(x) >= it}:
                f |= x
            tong += f
        kq.append(tong)
    return kq


bai('icpc19re-e', 4, 'Dãy đã sắp xếp, phép or', '''
Cho dãy A gồm N số. Có Q câu hỏi, mỗi câu cho bốn số L, R, U, V và được trả lời như sau:
Lấy các số từ A_L đến A_R, sắp xếp từ nhỏ đến lớn, rồi chỉ giữ lại các số từ vị trí U đến vị trí V của dãy đã sắp xếp.
Gọi F1 là kết quả phép or của mọi giá trị có mặt trong phần giữ lại. Gọi F2 là kết quả phép or của mọi giá trị xuất hiện ít nhất 2 lần. Gọi F3 là kết quả phép or của mọi giá trị xuất hiện ít nhất 3 lần. Nếu không có giá trị nào như vậy thì kết quả bằng 0.
Câu trả lời là F1 + F2 + F3. Dãy A không bị thay đổi sau mỗi câu hỏi.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; Q dòng tiếp theo, mỗi dòng gồm bốn số L, R, U, V.
Ra: gồm Q dòng, mỗi dòng là câu trả lời của một câu hỏi.
Giới hạn: 1 ≤ N ≤ 2000, 1 ≤ Q ≤ 100, 1 ≤ A_i ≤ 10^9, 1 ≤ L ≤ R ≤ N, 1 ≤ U ≤ V ≤ R - L + 1.
''', '''
def tra_loi(s):
    """s: phần giữ lại, đã sắp xếp nên các số bằng nhau đứng liền nhau."""
    f1 = f2 = f3 = 0
    for i, x in enumerate(s):
        f1 |= x
        if i >= 1 and s[i - 1] == x:
            f2 |= x
            if i >= 2 and s[i - 2] == x:
                f3 |= x
    return f1 + f2 + f3

n, q = map(int, input().split())
a = list(map(int, input().split()))
for _ in range(q):
    l, r, u, v = map(int, input().split())
    print(tra_loi(sorted(a[l - 1:r])[u - 1:v]))
''', '''
Phép or viết trong Python là dấu |. Kết quả có bit 1 ở những chỗ mà ít nhất một số có bit 1. Lấy or một số với chính nó thì không thay đổi.
Dùng cách cắt dãy để lấy các số từ L đến R, hàm sorted để sắp xếp, rồi cắt tiếp từ U đến V. Chú ý Python đánh số từ 0.
Không cần đếm số lần xuất hiện. Dãy đã sắp xếp nên các số bằng nhau đứng liền nhau: số giống số đứng ngay trước nó thì xuất hiện ít nhất 2 lần.
Tương tự, số giống cả hai số đứng ngay trước nó thì xuất hiện ít nhất 3 lần.
''', ['9 3\n3 2 2 7 2 1 5 5 7\n1 9 2 8\n4 4 1 1\n1 5 1 3', '4 2\n8 8 8 8\n1 4 1 4\n2 3 1 2'], _or, _or2,
    an=[('1 1\n1000000000\n1 1 1 1', 'Dãy chỉ có một số.'), ('5 1\n6 6 6 6 6\n1 5 2 4', 'Đúng ba số bằng nhau.')],
    lon=[(['2000 100\n', R(3, 2000, 1, 1000000000), '\n', X(99, '1 2000 1 2000', '\n'), '\n1 2000 3 1990'], 'N và Q lớn nhất.'), (['2000 100\n', R(4, 2000, 1, 1000), '\n', A(100, 1, 1, ' 2000 5 1500\n'), ' 2000 5 1500'], 'Nhiều số bằng nhau.')],
    ten={'L': '[x[0] for x in dong[2:]]', 'R': '[x[1] for x in dong[2:]]', 'U': '[x[2] for x in dong[2:]]', 'V': '[x[3] for x in dong[2:]]'}, ngoai=('F1', 'F2', 'F3'))


def _bt(r):
    ds = []
    for _ in range(r.randint(1, 5)):
        a = r.randint(0, 5)
        ds.append((a, max(1, a + r.randint(0, 9)), r.randint(1, 5)))
    t = max(1, r.randint(sum(a for a, _, _ in ds), sum(b for _, b, _ in ds)))
    return '\n'.join([f'{len(ds)} {t}', *(' '.join(map(str, x)) for x in ds)])


def _bt2(t):
    (_, tong), *ds = dong(t)
    # Thử mọi cách chọn: phòng nào nhận ít nhất, phòng nào nhận nhiều nhất, phòng nào chia theo tỉ lệ
    for kieu in product('anb', repeat=len(ds)):
        con = tong - sum({'a': a, 'b': b, 'n': 0}[k] for k, (a, b, _) in zip(kieu, ds))
        d = sum(x[2] for k, x in zip(kieu, ds) if k == 'n')
        if d == 0:
            tu = max((Fraction(b, e) for k, (_, b, e) in zip(kieu, ds) if k == 'b'), default=0)
            den = min((Fraction(a, e) for k, (a, _, e) in zip(kieu, ds) if k == 'a'), default=10 ** 9)
            if con != 0 or tu > den:
                continue
            c = Fraction(tu)
        else:
            c = Fraction(con, d)
        if all({'a': c * e <= a, 'b': c * e >= b, 'n': a <= c * e <= b}[k] for k, (a, b, e) in zip(kieu, ds)):
            return ' '.join(str(int({'a': a, 'b': b, 'n': c * e}[k])) for k, (a, b, e) in zip(kieu, ds))


bai('icpc19re-f', 5, 'Tìm kiếm nhị phân trên các mốc, phân số', '''
Một máy chủ mỗi giây gửi được đúng T gói tin cho N phòng máy. Phòng thứ i phải nhận từ A_i đến B_i gói, và có mức ưu tiên D_i.
Nếu không có giới hạn thì phòng thứ i sẽ nhận phần công bằng là Y_i = T x D_i / (D_1 + D_2 + ... + D_N).
Hãy chia lại cho mỗi phòng X_i gói, X_i có thể không phải số nguyên, sao cho X_i không ra ngoài giới hạn của phòng, tổng các X_i bằng T, và tổng của các số (X_i - Y_i)^2 / Y_i nhỏ nhất. Đề bài bảo đảm có đúng một cách chia tốt nhất.
Vào: dòng đầu là N và T; N dòng tiếp theo, mỗi dòng gồm ba số A_i, B_i và D_i.
Ra: một dòng gồm N số, số thứ i là phần nguyên của X_i, tức là bỏ phần lẻ.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ T ≤ 10^6, 0 ≤ A_i ≤ B_i ≤ 10^6, 1 ≤ B_i, 1 ≤ D_i ≤ 10^6. Tổng các A_i không quá T, tổng các B_i không nhỏ hơn T.
''', '''
from fractions import Fraction

n, t = map(int, input().split())
phong = [tuple(map(int, input().split())) for _ in range(n)]

def chia(muc):
    """Mỗi phòng nhận muc x D gói, nhưng không ra ngoài giới hạn."""
    return [min(max(muc * d, a), b) for a, b, d in phong]

# Tại các mốc này, có phòng bắt đầu hoặc thôi thay đổi số gói
moc = sorted({Fraction(x, d) for a, b, d in phong for x in (a, b)})
trai, phai = 0, len(moc) - 1
while trai < phai:
    giua = (trai + phai + 1) // 2
    if sum(chia(moc[giua])) <= t:
        trai = giua
    else:
        phai = giua - 1
muc = moc[trai]
# Từ mốc này trở lên, chỉ các phòng sau còn nhận thêm được
uu_tien = sum(d for a, b, d in phong if a <= muc * d < b)
if uu_tien > 0:
    muc += Fraction(t - sum(chia(muc)), uu_tien)
print(*(int(x) for x in chia(muc)))
''', '''
Nếu không có giới hạn thì X_i tỉ lệ với D_i, tức là X_i bằng một mức chung nhân với D_i.
Khi có giới hạn, cách chia tốt nhất vẫn có một mức chung như vậy: phòng nào vượt quá B_i thì chỉ nhận B_i, phòng nào thiếu so với A_i thì được nhận A_i, các phòng còn lại nhận đúng mức chung nhân D_i.
Mức chung càng cao thì tổng số gói càng lớn. Vậy cần tìm mức chung để tổng đúng bằng T. Các phòng chỉ đổi trạng thái tại các mốc A_i / D_i và B_i / D_i.
Sắp xếp các mốc, dùng tìm kiếm nhị phân để biết mức chung nằm giữa hai mốc nào. Giữa hai mốc, tổng tăng đều nên tính được mức chung bằng một phép chia. Dùng Fraction để không bị sai số khi lấy phần nguyên.
''', ['3 10\n0 10 1\n0 10 1\n0 10 1', '4 20\n0 2 900\n3 9 2\n5 9 1\n0 9 2', '2 9\n1 4 3\n2 5 7'], _bt, _bt2,
    an=[('1 1\n0 1 1', 'Chỉ có một phòng.'), ('3 6\n1 5 9\n2 7 1\n3 8 4', 'Mọi phòng đều nhận ít nhất.'), ('2 7\n0 9 1000000\n0 9 1', 'Mức ưu tiên chênh lệch rất lớn.')],
    lon=[(['300 1000000\n', L(3, 300, [0, 1000], [1000, 1000000], [1, 1000000])], 'N và T lớn nhất.'), (['300 1000000\n', L(4, 300, [0, 3000], [3000, 4000], [1, 1000])], 'Nhiều phòng nhận mức tối đa.'), ('2 1000000\n0 1000000 1000000\n0 1000000 999999', 'Giới hạn rộng nhất.'), ('1 1000000\n1000000 1000000 7', 'Giới hạn dưới bằng giới hạn trên.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]', 'D': '[x[2] for x in dong[1:]]'}, ngoai=('X', 'Y'))


@lru_cache(None)
def _sinh_so(top):
    d, cho, da_xep = {1: 0}, [1], set()
    for a in cho:
        s = str(a)
        ke = [a + 1]
        if ''.join(sorted(s)) not in da_xep:
            da_xep.add(''.join(sorted(s)))
            ke += [int(''.join(p)) for p in permutations(s) if p[0] != '0']
        for b in ke:
            if b <= top and b not in d:
                d[b] = d[a] + 1
                cho.append(b)
    return d


bai('icpc19re-g', 5, 'Tham lam trên các chữ số', '''
Bắt đầu từ số 1, mỗi lần bạn được làm một trong hai việc:
Cộng thêm 1 vào số đang có.
Sắp xếp lại các chữ số của số đang có theo thứ tự tùy ý, nhưng chữ số đầu tiên không được bằng 0.
Với mỗi số X cho trước, hỏi cần ít nhất bao nhiêu lần để được số X?
Vào: dòng đầu là số T, số câu hỏi; T dòng tiếp theo, mỗi dòng là một số X.
Ra: gồm T dòng, mỗi dòng là số lần ít nhất.
Giới hạn: 1 ≤ T ≤ 500, 1 ≤ X ≤ 10^9.
''', '''
def it_nhat(x):
    s = str(x)
    khac_0 = len(s) - s.count('0')
    if khac_0 == 1 and s[0] != '1':
        # Các số như 7, 200, 5000 chỉ có thể nhận được bằng cách cộng 1
        return it_nhat(x - 1) + 1
    # Từ 1 tới số nhỏ nhất có cùng số chữ số với x
    k = len(s) - 1
    lan = k * (5 * k + 4)
    # Tăng từng chữ số, mỗi lần đổi sang chữ số khác thì phải sắp xếp lại một lần
    lan += sum(map(int, s)) - 1 + khac_0 - 1
    if s[-1] == '0':
        lan += 1
    if '1' in s[:-1]:
        lan -= 1
    return lan

t = int(input())
for _ in range(t):
    print(it_nhat(int(input())))
''', '''
Muốn có thêm một chữ số thì chỉ có một cách: tăng tới 9, 99, 999, ... rồi cộng 1 để được 10, 100, 1000, ... Hãy tính trước số lần để tới mỗi số tròn này.
Từ một số tròn như 1000, muốn được X thì phải tăng từng chữ số. Cộng 1 chỉ làm tăng chữ số cuối, nên tăng xong một chữ số thì sắp xếp lại để đưa chữ số khác về cuối.
Tổng số lần cộng 1 bằng tổng các chữ số của X trừ đi 1, vì đã có sẵn một chữ số 1. Số lần sắp xếp lại phụ thuộc vào số chữ số khác 0.
Xét kỹ ba trường hợp. X có chữ số 1 ở chỗ khác chỗ cuối thì dùng luôn chữ số 1 có sẵn, bớt một lần sắp xếp. X tận cùng bằng 0 thì cuối cùng phải sắp xếp thêm một lần. X chỉ có một chữ số khác 0, như 200, thì phải đi qua 199.
''', ['4\n7\n20\n21\n305', '3\n100\n999\n1000'], lambda r: '\n'.join([str(q := r.randint(1, 4)), *(str(r.randint(1, r.choice([9, 99, 999, 9999]))) for _ in range(q))]), lambda t: [_sinh_so(9999)[x] for x in so(t)[1:]],
    an=[('1\n1', 'Không cần làm gì.'), ('6\n10\n11\n12\n101\n110\n1111', 'Có sẵn chữ số 1.'), ('4\n200\n2000\n9000\n30', 'Chỉ có một chữ số khác 0.')],
    lon=[('5\n1000000000\n999999999\n900000000\n123456789\n100000001', 'X lớn nhất.'), (['500\n', R(3, 500, 1, 1000000000, '\n')], 'T lớn nhất.')],
    ten={'X': '[x[0] for x in dong[1:]]'})


def _hj(r):
    h, c = r.choice([(1, r.randint(1, 6)), (r.randint(1, 6), 1), (r.randint(1, 3), r.randint(1, 3)), (2, 4), (3, 3), (4, 3)])
    o = [[r.random() < 0.55 for _ in range(c)] for _ in range(h)]

    def goi_y(ds):
        doan = [len(x) for x in ''.join('#' if x else '.' for x in ds).split('.') if x]
        return ' '.join(map(str, [len(doan), *doan]))
    hang, cot = [goi_y(x) for x in o], [goi_y(x) for x in zip(*o)]
    if r.random() < 0.2:
        cot[r.randrange(c)] = r.choice(['0', '1 1'])
    return '\n'.join([f'{h} {c}', *hang, *cot])


def _hj2(t):
    (h, c), *gy = dong(t)
    dem = 0
    for x in range(2 ** (h * c)):
        o = [[x >> (i * c + j) & 1 for j in range(c)] for i in range(h)]
        for ds, g in zip(o + [list(z) for z in zip(*o)], gy):
            doan, dai = [], 0
            for v in ds + [0]:
                if v:
                    dai += 1
                elif dai:
                    doan.append(dai)
                    dai = 0
            if [len(doan), *doan] != g:
                break
        else:
            dem += 1
    return dem


bai('icpc19re-h', 5, 'Quay lui có loại sớm', '''
Trong trò chơi tô ô, bạn có một bảng gồm R hàng và C cột, mỗi ô được tô đen hoặc để trắng. Bên cạnh mỗi hàng và mỗi cột có một dãy số gợi ý.
Dãy gợi ý cho biết độ dài của từng đoạn ô đen liền nhau, tính từ trái sang phải với hàng và từ trên xuống dưới với cột. Giữa hai đoạn có ít nhất một ô trắng. Ví dụ gợi ý 1 2 nghĩa là có đúng hai đoạn, đoạn thứ nhất dài 1 ô, đoạn thứ hai dài 2 ô. Dãy gợi ý rỗng nghĩa là mọi ô đều trắng.
Hỏi có bao nhiêu cách tô đúng với tất cả các gợi ý?
Vào: dòng đầu là R và C; R dòng tiếp theo là gợi ý của các hàng, C dòng cuối là gợi ý của các cột. Mỗi dòng gợi ý gồm số K là số đoạn, tiếp theo là K số độ dài các đoạn.
Ra: số cách tô.
Giới hạn: 1 ≤ R, C ≤ 6.
''', '''
from itertools import product

def cac_cach(dai):
    """Mọi cách tô một dãy có dai ô đúng với gợi ý đọc từ bàn phím."""
    _, *goi_y = map(int, input().split())
    return [''.join(o) for o in product('.#', repeat=dai) if [len(x) for x in ''.join(o).split('.') if x] == goi_y]

r, c = map(int, input().split())
hang = [cac_cach(c) for _ in range(r)]
# dau[j]: mọi phần đầu có thể có của cột j
dau = [{cach[:i] for cach in cac_cach(r) for i in range(r + 1)} for _ in range(c)]

def dem(i, cot):
    """Đã tô i hàng, cot là phần đã tô của các cột. Đếm số cách tô các hàng còn lại."""
    if i == r:
        return 1
    tong = 0
    for h in hang[i]:
        moi = [x + o for x, o in zip(cot, h)]
        if all(x in d for x, d in zip(moi, dau)):
            tong += dem(i + 1, moi)
    return tong

print(dem(0, [''] * c))
''', '''
Thử mọi cách tô cả bảng thì có tới 2^36 cách. Hãy tô từng hàng, và chỉ dùng những cách tô đúng với gợi ý của hàng đó.
Với mỗi hàng, liệt kê trước mọi cách tô đúng gợi ý. Một hàng 6 ô có nhiều nhất 10 cách. Để kiểm tra một cách tô, tách chuỗi ở các ô trắng rồi xem độ dài các đoạn đen.
Không chờ tô xong cả bảng mới kiểm tra các cột. Tô xong mỗi hàng thì xem phần đã tô của từng cột có còn là phần đầu của một cách tô đúng hay không, nếu không thì bỏ ngay.
Liệt kê trước mọi phần đầu hợp lệ của từng cột và cất vào tập hợp để kiểm tra nhanh. Tô được hết các hàng thì tính là một cách.
''', ['2 2\n1 1\n1 1\n1 1\n1 1', '2 3\n1 3\n2 1 1\n1 2\n1 1\n1 2', '1 2\n0\n1 1\n1 1'], _hj, _hj2,
    an=[('1 1\n0\n0', 'Ô duy nhất để trắng.'), ('1 1\n1 1\n1 1', 'Ô duy nhất tô đen.')],
    lon=[(['6 6\n', X(12, '1 1', '\n')], 'Mỗi hàng và mỗi cột một ô đen.'), (['6 6\n', X(12, '2 1 1', '\n')], 'Mỗi hàng và mỗi cột hai đoạn.'), (['6 6\n', X(12, '1 6', '\n')], 'Tô đen cả bảng.'), ('6 6\n1 2\n1 2\n1 2\n1 2\n1 2\n1 2\n1 2\n1 2\n1 2\n1 2\n1 2\n1 2', 'Mỗi hàng và mỗi cột một đoạn dài 2 ô.')])


def _cd(r):
    n, k = r.randint(1, 6), r.randint(1, 4)
    p = r.sample(range(1, n + 1), n)
    ra = [f'{n} {k}']
    for _ in range(k):
        chon = r.sample(range(1, n + 1), r.randint(1, n))
        ra += [' '.join(map(str, chon)), ' '.join(map(str, sorted((p[x - 1] for x in chon), key=lambda _: r.random())))]
    return '\n'.join(ra)


def _cd2(t):
    (n, _), *ds = dong(t)
    co = [set() for _ in range(n)]
    for p in permutations(range(1, n + 1)):
        # p[i]: đèn do công tắc i + 1 điều khiển
        if all({p[x - 1] for x in a} == set(b) for a, b in zip(ds[::2], ds[1::2])):
            for i, d in enumerate(p, 1):
                co[d - 1].add(i)
    return ' '.join(str(min(x)) if len(x) == 1 else '0' for x in co)


def _den(n, lan):
    # Đèn của công tắc x là x * 7 % n + 1, lần thử thứ j bấm các công tắc có bit j bằng 1
    ra = [f'{n} {lan}']
    for j in range(lan):
        chon = [x for x in range(1, n + 1) if x >> j & 1]
        ra += [' '.join(map(str, chon)), ' '.join(str(x * 7 % n + 1) for x in reversed(chon))]
    return '\n'.join(ra)


bai('icpc19re-i', 5, 'Dấu vết nhị phân', '''
Một ngôi nhà có N công tắc và N bóng đèn, đều đánh số từ 1 đến N. Mỗi công tắc điều khiển đúng một bóng đèn, mỗi bóng đèn do đúng một công tắc điều khiển, nhưng không ai nhớ công tắc nào ứng với bóng đèn nào.
Người ta đã thử K lần. Mỗi lần bấm một số công tắc, mỗi công tắc bấm một cái, rồi ghi lại những bóng đèn vừa đổi trạng thái từ sáng thành tắt hoặc từ tắt thành sáng.
Với mỗi bóng đèn, hãy cho biết công tắc điều khiển nó. Nếu kết quả các lần thử chưa đủ để biết chắc thì ghi 0.
Vào: dòng đầu là N và K. Tiếp theo là K lần thử, mỗi lần gồm hai dòng: dòng thứ nhất là số thứ tự của các công tắc được bấm, dòng thứ hai là số thứ tự của các bóng đèn đổi trạng thái. Mỗi lần thử bấm ít nhất một công tắc.
Ra: một dòng gồm N số, số thứ i là công tắc điều khiển bóng đèn i, hoặc 0.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ K ≤ 10.
''', '''
n, k = map(int, input().split())
# Dấu vết: cộng 2^j nếu có mặt trong lần thử thứ j
cong_tac = [-1] + [0] * n
den = [-1] + [0] * n
for j in range(k):
    for dau_vet in (cong_tac, den):
        for x in map(int, input().split()):
            dau_vet[x] += 2 ** j
kq = []
for i in range(1, n + 1):
    # Bóng đèn và công tắc của nó luôn có cùng dấu vết
    if den.count(den[i]) == 1:
        kq.append(cong_tac.index(den[i]))
    else:
        kq.append(0)
print(*kq)
''', '''
Chọn một công tắc và ghi lại nó được bấm ở những lần thử nào. Bóng đèn của nó sẽ đổi trạng thái đúng ở những lần đó, không hơn không kém.
Vậy mỗi công tắc và mỗi bóng đèn có một dấu vết là tập các lần thử mà nó có mặt. Bóng đèn chỉ có thể ứng với công tắc có cùng dấu vết.
Nếu chỉ có một bóng đèn mang dấu vết đó thì biết chắc công tắc. Nếu có từ hai bóng đèn trở lên thì đổi chỗ chúng cho nhau vẫn đúng, nên chưa biết chắc.
Lưu dấu vết thành một số: có mặt ở lần thử thứ j thì cộng thêm 2^j. Nhờ cách này, chỉ cần 9 lần thử khéo léo là phân biệt được 500 công tắc.
''', ['3 2\n1 2\n3 1\n2\n1', '4 1\n1 3\n2 4', '2 1\n1 2\n2 1'], _cd, _cd2,
    an=[('1 1\n1\n1', 'Chỉ có một công tắc.'), ('3 1\n2\n2', 'Có những công tắc chưa bấm lần nào.')],
    lon=[(_den(500, 9), 'Đủ để biết mọi bóng đèn.'), (_den(500, 5).replace('500 5', '500 10', 1) + ''.join(f'\n{x}\n{x * 7 % 500 + 1}' for x in (3, 50, 77, 120, 499)), 'Nhiều lần thử nhưng vẫn chưa đủ.')],
    ten={'N': 'dong[0][0]', 'K': 'dong[0][1]'}, ngoai=('i', 'j'))


def _ck(r):
    n = r.randint(1, 7)
    cha = [0, 0] + [r.randint(max(1, i - r.choice([1, 6])), i - 1) for i in range(2, n + 1)]

    def xa(u, v):
        k = 0
        while u != v:
            u, v = min(u, v), cha[max(u, v)]
            k += 1
        return k
    cap = {}
    for u, v in product(range(1, n + 1), repeat=2):
        cap.setdefault(xa(u, v), []).append(f'{u} {v}')
    ds = [' '.join(r.choice(nhom) for _ in range(2)) for nhom in r.choices(list(cap.values()), k=r.randint(1, 3))]
    return '\n'.join([f'{n} {len(ds)}', ' '.join(str(r.randint(1, 9)) for _ in range(n)), ' '.join(map(str, cha[2:])), *ds])


def _ck2(t):
    dau, a, cha, *ds = t.split('\n')
    n, a = so(dau)[0], so(a)
    ke = {i: set() for i in range(1, n + 1)}
    for i, p in enumerate(so(cha), 2):
        ke[i].add(p)
        ke[p].add(i)

    def duong(u, v, truoc=0):
        if u == v:
            return [u]
        for w in ke[u] - {truoc}:
            sau = duong(w, v, u)
            if sau:
                return [u, *sau]
        return []
    nhom = list(range(n + 1))
    for u, v, x, y in map(so, ds):
        for p, q in zip(duong(u, v), duong(x, y)):
            nhom = [nhom[p] if g == nhom[q] else g for g in nhom]
    tong = 0
    for g in set(nhom[1:]):
        gt = [a[i - 1] for i in range(1, n + 1) if nhom[i] == g]
        tong += min(sum(abs(x - m) for x in gt) for m in range(10))
    return tong


bai('icpc19re-j', 5, 'Đường đi trên cây, gộp nhóm, trung vị', '''
Một vương quốc kiến có N tổ đánh số từ 1 đến N, tổ thứ i được chia A_i phần thức ăn. Các tổ nối với nhau bằng N - 1 đường hầm. Với mỗi tổ i từ 2 đến N, có một đường hầm nối tổ i với tổ P_i.
Bầy kiến gửi lên Q yêu cầu. Mỗi yêu cầu cho bốn tổ U, V, X, Y. Đường đi từ U đến V và đường đi từ X đến Y có số tổ bằng nhau. Bầy kiến muốn tổ thứ nhất của hai đường đi có phần thức ăn bằng nhau, tổ thứ hai của hai đường đi cũng bằng nhau, cứ như vậy tới tổ cuối cùng.
Mỗi phút, kiến chúa có thể tăng hoặc giảm phần thức ăn của một tổ đúng 1 đơn vị. Hỏi cần ít nhất bao nhiêu phút để mọi yêu cầu đều được đáp ứng?
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; dòng ba gồm N - 1 số P_i, lần lượt với i từ 2 đến N, để trống nếu N = 1; Q dòng tiếp theo, mỗi dòng gồm bốn số U, V, X, Y.
Ra: số phút ít nhất.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ Q ≤ 100, 1 ≤ A_i ≤ 10^9, 1 ≤ P_i < i, 1 ≤ U, V, X, Y ≤ N.
''', '''
n, q = map(int, input().split())
a = [0] + list(map(int, input().split()))
cha = [0, 0] + list(map(int, input().split()))
dai_dien = list(range(n + 1))

def goc(x):
    while dai_dien[x] != x:
        dai_dien[x] = dai_dien[dai_dien[x]]
        x = dai_dien[x]
    return x

def duong(u, v):
    """Các tổ trên đường đi từ u đến v."""
    dau, cuoi = [u], [v]
    while dau[-1] != cuoi[-1]:
        # Tổ có số lớn hơn không thể là tổ gặp nhau, nên đi ngược lên từ tổ đó
        nhanh = dau if dau[-1] > cuoi[-1] else cuoi
        nhanh.append(cha[nhanh[-1]])
    return dau + cuoi[:-1][::-1]

for _ in range(q):
    u, v, x, y = map(int, input().split())
    for i, j in zip(duong(u, v), duong(x, y)):
        dai_dien[goc(i)] = goc(j)
nhom = {}
for i in range(1, n + 1):
    nhom.setdefault(goc(i), []).append(a[i])
phut = 0
for ds in nhom.values():
    ds.sort()
    giua = ds[len(ds) // 2]
    phut += sum(abs(x - giua) for x in ds)
print(phut)
''', '''
Mỗi yêu cầu cho biết nhiều cặp tổ phải bằng nhau. Nếu tổ 1 bằng tổ 2 và tổ 2 bằng tổ 3 thì cả ba tổ phải bằng nhau. Hãy gộp các tổ phải bằng nhau vào cùng một nhóm.
Để tìm đường đi từ U đến V: mỗi tổ có tổ cha là P_i, luôn có số nhỏ hơn. Lấy tổ có số lớn hơn trong hai tổ, đi ngược lên tổ cha, lặp lại cho tới khi hai bên gặp nhau.
Dùng cấu trúc các tập rời nhau: mỗi nhóm có một tổ đại diện, gộp hai nhóm thì cho tổ đại diện này trỏ tới tổ đại diện kia.
Trong mỗi nhóm, mọi tổ phải về cùng một số. Chọn số đứng giữa sau khi sắp xếp thì tổng số phút nhỏ nhất. Cộng kết quả của các nhóm lại.
''', ['5 3\n4 1 1 3 1\n1 1 3 3\n2 3 4 5\n1 3 3 4\n4 4 5 5', '4 1\n5 8 2 9\n1 2 3\n1 3 4 2', '1 1\n5\n\n1 1 1 1'], _ck, _ck2,
    an=[('2 1\n3 9\n1\n1 2 2 1', 'Đi xuôi và đi ngược cùng một đường.'), ('6 2\n1 9 4 4 7 2\n1 1 1 1 1\n2 3 4 5\n3 6 5 2', 'Mọi tổ đều nối với tổ 1.')],
    lon=[('2 1\n1000000000 1\n1\n1 2 2 1', 'Hai tổ chênh lệch nhiều nhất.'), (['500 100\n', R(3, 500, 1, 1000000000), '\n', A(499, 1, 1), '\n1 250 500 251\n', X(99, '1 400 101 500', '\n')], 'Các tổ nằm trên một đường dài.'), (['500 100\n', R(4, 500, 1, 1000000000), '\n', X(499, '1', ' '), '\n', L(5, 100, *[[2, 2], [3, 200], [201, 400], [401, 500]])], 'Mọi tổ đều nối với tổ 1.')],
    ten={'A': 'dong[1]', 'P': 'dong[2]', 'U': '[x[0] for x in dong[3:]]', 'V': '[x[1] for x in dong[3:]]', 'X': '[x[2] for x in dong[3:]]', 'Y': '[x[3] for x in dong[3:]]'}, ngoai=('i',))


def _dn2(t):
    _, a = dong(t)
    dich, lop, lan = tuple(sorted(a)), {tuple(a)}, 0
    while dich not in lop:
        lop |= {x[:i] + x[i:j][::-1] + x[j:] for x in lop for i in range(len(x)) for j in range(i + 2, len(x) + 1)
                if all(p < q for p, q in zip(x[i:j], x[i + 1:j])) or all(p > q for p, q in zip(x[i:j], x[i + 1:j]))}
        lan += 1
    return lan


bai('icpc19re-k', 5, 'Duyệt theo chiều rộng trên các hoán vị', '''
Có N tấm thẻ đánh số từ 1 đến N, xếp thành một hàng theo thứ tự nào đó.
Mỗi lần, bạn được chọn một đoạn gồm các thẻ liền nhau, với điều kiện các số trong đoạn đang tăng dần hoặc đang giảm dần từ trái sang phải, rồi đảo ngược thứ tự của đoạn đó.
Hỏi cần ít nhất bao nhiêu lần để các thẻ được xếp theo thứ tự 1, 2, 3, ..., N?
Vào: dòng đầu là số N; dòng hai gồm N số là thứ tự ban đầu của các thẻ, mỗi số từ 1 đến N xuất hiện đúng một lần.
Ra: số lần ít nhất.
Giới hạn: 1 ≤ N ≤ 7.
''', '''
from collections import deque

n = int(input())
dau = tuple(map(int, input().split()))
dich = tuple(range(1, n + 1))

def mot_lan(the):
    """Mọi thứ tự nhận được sau một lần đảo."""
    for trai in range(n - 1):
        for phai in range(trai + 2, n + 1):
            doan = the[trai:phai]
            nguoc = doan[::-1]
            if tuple(sorted(doan)) not in (doan, nguoc):
                # Đoạn này không tăng cũng không giảm, kéo dài thêm cũng vô ích
                break
            yield the[:trai] + nguoc + the[phai:]

lan = {dau: 0}
hang = deque([dau])
while dich not in lan:
    the = hang.popleft()
    for moi in mot_lan(the):
        if moi not in lan:
            lan[moi] = lan[the] + 1
            hang.append(moi)
print(lan[dich])
''', '''
Có nhiều nhất 7 thẻ nên chỉ có 5040 thứ tự khác nhau. Hãy coi mỗi thứ tự là một trạng thái.
Từ một trạng thái, thử mọi đoạn đang tăng hoặc đang giảm, đảo ngược thì được trạng thái mới. Đoạn gồm hai thẻ thì lúc nào cũng đảo được.
Duyệt theo chiều rộng: xét hết các trạng thái cần 1 lần, rồi tới các trạng thái cần 2 lần, cứ thế tiếp tục. Lần đầu gặp thứ tự 1, 2, ..., N thì đó là số lần ít nhất.
Lưu mỗi trạng thái bằng một tuple để dùng làm khóa của từ điển, nhờ đó không xét lại trạng thái cũ.
''', ['3\n3 1 2', '5\n5 4 3 2 1', '4\n2 4 1 3'], lambda r: f"{(n := r.randint(1, 5))}\n{' '.join(map(str, r.sample(range(1, n + 1), n)))}", _dn2,
    an=[('1\n1', 'Chỉ có một thẻ.'), ('5\n1 2 3 4 5', 'Đã đúng thứ tự.')],
    lon=[('7\n4 1 6 3 7 2 5', 'N lớn nhất.'), ('7\n2 4 6 1 3 5 7', 'Hai đoạn tăng.'), ('7\n7 1 6 2 5 3 4', 'Thẻ lớn và thẻ nhỏ xen kẽ.')])


def _lt(r):
    n = r.randint(1, 4)
    hang, cot, chu = (r.sample(range(n), n) for _ in range(3))
    k = r.randint(0, n)
    return '\n'.join([str(n), *(' '.join(str(chu[(i + j) % n] + 1 if (i + j) % n < k else 0) for j in cot) for i in hang)])


def _lt2(t):
    (n,), *o = dong(t)

    def dien(i, cot):
        if i == n:
            return 1
        return sum(dien(i + 1, [c | {x} for c, x in zip(cot, p)]) for p in permutations(range(1, n + 1))
                   if all(x not in c and (a == x or a == 0) for x, c, a in zip(p, cot, o[i])))
    return dien(0, [set()] * n)


bai('icpc19re-l', 5, 'Quy hoạch động theo tập ô trống', '''
Bảng La-tinh cỡ N là bảng gồm N hàng và N cột, mỗi ô ghi một số từ 1 đến N, sao cho trong mỗi hàng và trong mỗi cột không có số nào xuất hiện hai lần.
Bạn Nam đã điền một số ô của bảng. Nam điền theo từng số: đã điền số nào thì điền luôn cho đủ N lần, mỗi hàng một lần và mỗi cột một lần. Các ô còn lại để trống, ghi bằng số 0.
Hỏi có bao nhiêu cách điền nốt các ô trống để được bảng La-tinh?
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm N số là một hàng của bảng.
Ra: số cách điền.
Giới hạn: 1 ≤ N ≤ 5.
''', '''
from functools import lru_cache

n = int(input())
bang = [list(map(int, input().split())) for _ in range(n)]
# Tập ô trống ghi bằng một số nhị phân, ô ở hàng i, cột j ứng với bit i * n + j
trong = sum(2 ** (i * n + j) for i in range(n) for j in range(n) if bang[i][j] == 0)

def dat(i, con):
    """Đặt một số vào các hàng từ i trở đi, trả về mọi tập ô trống còn lại."""
    if i == n:
        return [con]
    kq = []
    for j in range(n):
        if con >> (i * n + j) & 1 and j not in dung:
            dung.append(j)
            kq += dat(i + 1, con - 2 ** (i * n + j))
            dung.pop()
    return kq

dung = []

@lru_cache(None)
def dem(con):
    """Số cách điền kín các ô trống, mỗi lần đặt trọn một số."""
    if con == 0:
        return 1
    return sum(dem(moi) for moi in dat(0, con))

print(dem(trong))
''', '''
Điền từng ô một thì phải nhớ quá nhiều thứ. Hãy làm giống bạn Nam: chọn một số, điền đủ N lần, rồi chuyển sang số tiếp theo.
Đặt một số nghĩa là ở mỗi hàng chọn một ô trống, các ô được chọn nằm ở các cột khác nhau.
Đặt xong thì chỉ cần nhớ những ô nào còn trống, không cần nhớ ô nào đã ghi số gì. Hai cách đặt khác nhau có thể để lại cùng một tập ô trống.
Vì vậy dùng lru_cache để mỗi tập ô trống chỉ tính một lần. Với bảng trống cỡ 5 có 161280 cách điền, nhưng số tập ô trống khác nhau ít hơn rất nhiều.
''', ['3\n2 0 0\n0 2 0\n0 0 2', '2\n0 0\n0 0', '4\n1 0 0 2\n0 1 2 0\n0 2 1 0\n2 0 0 1'], _lt, _lt2,
    an=[('1\n0', 'Bảng nhỏ nhất, còn trống.'), ('1\n1', 'Bảng nhỏ nhất, đã điền xong.'), ('3\n1 2 3\n3 1 2\n2 3 1', 'Bảng đã điền xong.')],
    lon=[('5\n0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0', 'Bảng cỡ 5 còn trống.'), ('5\n3 0 0 0 0\n0 0 3 0 0\n0 0 0 0 3\n0 3 0 0 0\n0 0 0 3 0', 'Đã điền một số.'), ('5\n1 2 0 0 0\n2 0 1 0 0\n0 1 0 0 2\n0 0 0 2 1\n0 0 2 1 0', 'Đã điền hai số.')])


def _md2(t):
    a, b, c, n = so(t)
    return 'YES' if any(x + y + z == n for x in range(1, a + 1) for y in range(1, b + 1) for z in range(1, c + 1)) else 'NO'


bai('icpc19re-m', 4, 'Câu lệnh điều kiện', '''
Thầy giáo cần soạn một đề thi có đúng N bài, trong đó phải có ít nhất 1 bài dễ, ít nhất 1 bài vừa và ít nhất 1 bài khó.
Hiện thầy có sẵn A bài dễ, B bài vừa và C bài khó. Mỗi bài chỉ được dùng một lần. Hỏi thầy có soạn được đề thi như vậy không?
Vào: một dòng gồm bốn số A, B, C và N.
Ra: YES nếu soạn được, NO nếu không.
Giới hạn: 0 ≤ A, B, C ≤ 10, 1 ≤ N ≤ 20.
''', '''
a, b, c, n = map(int, input().split())
if min(a, b, c) >= 1 and 3 <= n <= a + b + c:
    print('YES')
else:
    print('NO')
''', '''
Mỗi loại phải có ít nhất 1 bài, nên cả A, B và C đều phải từ 1 trở lên. Điều này viết gọn được bằng hàm min.
Lấy mỗi loại 1 bài thì đã có 3 bài, nên N phải từ 3 trở lên.
Thầy có tất cả A + B + C bài, nên N không được vượt quá số này. Nếu cả ba điều kiện đều đúng thì lấy mỗi loại 1 bài trước, rồi lấy thêm bài bất kỳ cho đủ N.
''', ['0 4 4 5', '3 8 5 14', '2 1 1 5'], lambda r: ' '.join(map(str, [*(r.choice([0, 1, 1, 2, 3, 6]) for _ in range(3)), r.randint(1, 12)])), _md2,
    an=[('1 1 1 3', 'Vừa đủ mỗi loại một bài.'), ('5 5 5 2', 'Đề quá ngắn.'), ('5 0 5 4', 'Không có bài vừa.'), ('5 5 0 4', 'Không có bài khó.'), ('10 10 10 20', 'Mọi số đều lớn nhất.'), ('10 5 4 20', 'Thiếu đúng một bài.'), ('1 1 1 1', 'Đề chỉ có một bài.')],
    lon=[('10 9 1 20', 'Dùng hết mọi bài.')])
