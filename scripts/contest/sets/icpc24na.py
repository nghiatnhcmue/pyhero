"""ICPC Quốc gia 2024. PyHero viết lại đề, lời giải và test.

Bài đổi câu hỏi để chỉ có một đáp số:
h: đề gốc nhận mọi cách khôi phục, bản này yêu cầu cách có thứ tự từ điển nhỏ nhất.
j: đề gốc yêu cầu in cả cách lấy, bản này chỉ hỏi có lấy hết được không.
"""
import random
from collections import Counter
from fractions import Fraction
from functools import cache
from itertools import combinations, product

from kit import E, R, X, bai, dong, so


def _nhieu(r, lan, mot):
    """T bộ dữ liệu nhỏ, mỗi bộ do mot(r) sinh ra."""
    return '\n'.join([str(t := r.randint(1, lan)), *(mot(r) for _ in range(t))])


bai('icpc24na-a', 4, 'Đếm bằng tổ hợp', '''
Bash có N đoạn thẳng, đoạn thứ i dài 2^(A_i) (2 mũ A_i). Bash muốn chọn ba đoạn khác nhau để ghép thành một tam giác. Ba đoạn ghép được thành tam giác khi tổng độ dài hai đoạn bất kỳ lớn hơn độ dài đoạn còn lại.
Hỏi có bao nhiêu cách chọn ba đoạn?
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm hai dòng: dòng đầu là số N, dòng sau gồm N số A_i.
Ra: với mỗi bộ dữ liệu, in số cách chọn trên một dòng.
Giới hạn: 1 ≤ T ≤ 100, N ≥ 3, tổng các số N không quá 20000, 0 ≤ A_i ≤ 10^9.
''', '''
from collections import Counter

t = int(input())
for _ in range(t):
    n = int(input())
    dem = Counter(input().split())
    ngan = 0  # số đoạn ngắn hơn đoạn đang xét
    kq = 0
    for a in sorted(dem, key=int):
        c = dem[a]
        # Hai đoạn dài nhất bằng nhau, đoạn thứ ba bằng hoặc ngắn hơn
        kq += c * (c - 1) * (c - 2) // 6 + c * (c - 1) // 2 * ngan
        ngan += c
    print(kq)
''', '''
Độ dài 2 mũ A_i có thể rất lớn nên không tính ra được. Hãy so sánh bằng các số A_i.
Gọi x ≤ y ≤ z là số mũ của ba đoạn. Nếu y < z thì 2^x + 2^y nhiều nhất bằng 2^y + 2^y = 2^(y + 1), không lớn hơn 2^z. Vậy không ghép được.
Nếu y = z thì chắc chắn ghép được, dù đoạn thứ ba ngắn bao nhiêu.
Vậy với mỗi giá trị xuất hiện c lần: chọn cả ba đoạn bằng nhau có C(c, 3) cách, chọn hai đoạn bằng nhau rồi thêm một đoạn ngắn hơn có C(c, 2) nhân với số đoạn ngắn hơn.
''', ['2\n5\n4 1 4 0 4\n3\n7 8 9', '1\n4\n6 6 2 2'], lambda r: _nhieu(r, 3, lambda r: f"{(n := r.randint(3, 9))}\n{' '.join(str(r.randint(0, r.choice([2, 7]))) for _ in range(n))}"),
    lambda t: [sum(2 * max(c) < sum(c) for c in combinations([2 ** x for x in a], 3)) for a in dong(t)[2::2]],
    an=[('1\n3\n0 0 0', 'Ba đoạn dài 1.'), ('2\n3\n5 5 9\n3\n5 9 9', 'Hai đoạn ngắn bằng nhau khác với hai đoạn dài bằng nhau.')],
    lon=[(['1\n20000\n', R(3, 19999, 0, 9000), ' 1000000000'], 'N và A_i lớn nhất.'), (['1\n20000\n', X(20000, '5', ' ')], 'Mọi đoạn bằng nhau.'), (['100\n', '\n'.join(f"9\n{' '.join(str(i * j % 7 + 9) for j in range(9))}" for i in range(100))], 'T lớn nhất.')],
    ten={'N': '[int(x[0]) for x in dong[1::2]]', 'A': '[int(y) for x in dong[2::2] for y in x]'})


def _pho2(t):
    d, i, kq = dong(t), 1, []
    while i < len(d):
        w, h, n = d[i]
        yc = d[i + 1:i + 1 + n]
        i += n + 1

        def toi(doc, ngang, a, b, c, e):
            """Đi từ (a, b) tới (c, e) mà rẽ nhiều nhất một lần."""
            def thang(x, y, u, v):
                if (x, y) == (u, v):
                    return True
                return x == u and (1 if v > y else -1) in doc[x] or y == v and (1 if u > x else -1) in ngang[y]
            return thang(a, b, c, b) and thang(c, b, c, e) or thang(a, b, a, e) and thang(a, e, c, e)
        dem = 0
        for hai in range(-1, w + h + 2):
            for bo in product((1, -1), repeat=w + h + 2 - (hai >= 0)):
                o = [(x,) for x in bo]
                if hai >= 0:
                    o.insert(hai, (1, -1))
                doc, ngang = o[:w + 1], o[w + 1:]
                dem += all(toi(doc, ngang, *y) and toi(doc, ngang, *y[2:], *y[:2]) for y in yc)
        kq.append(dem % 998244353)
    return kq


def _pho(r, w, h, n):
    ra = [f'{w} {h} {n}']
    for _ in range(n):
        ra.append(' '.join(map(str, [r.randint(0, w), r.randint(0, h), r.randint(0, w), r.randint(0, h)])))
    return '\n'.join(ra)


def _pho3(r, w, h, n, o):
    """Các yêu cầu nằm trong những ô o x o rời nhau nên không mâu thuẫn."""
    ra = [f'{w} {h} {n}']
    for i in range(n):
        x, y = r.randrange(0, w - o, o + 1), r.randrange(0, h - o, o + 1)
        ra.append(r.choice([f'{x} {y} {x + o} {y + o}', f'{x + o} {y} {x} {y + o}']))
    return '\n'.join(ra)


bai('icpc24na-b', 5, 'Hợp nhất tập hợp có tính chẵn lẻ', '''
Khu đô thị là hình chữ nhật W x H. Có W + 1 đại lộ dọc ở x = 0, 1, ..., W và H + 1 đại lộ ngang ở y = 0, 1, ..., H.
Ban quản lý quy định chiều đi cho các đại lộ: mỗi đại lộ dọc chỉ được đi lên hoặc chỉ được đi xuống, mỗi đại lộ ngang chỉ được đi sang trái hoặc chỉ được đi sang phải. Được phép giữ lại nhiều nhất một đại lộ cho đi cả hai chiều.
Có N yêu cầu ưu tiên. Mỗi yêu cầu gồm hai địa điểm (U, V) và (P, Q): phải đi được từ địa điểm thứ nhất tới địa điểm thứ hai mà rẽ nhiều nhất một lần, và đi ngược lại cũng rẽ nhiều nhất một lần. Rẽ là chuyển từ đại lộ dọc sang đại lộ ngang hoặc ngược lại.
Có bao nhiêu cách quy định chiều đi thỏa mãn mọi yêu cầu?
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm: một dòng W, H và N; N dòng, mỗi dòng là một yêu cầu gồm bốn số U, V, P, Q.
Ra: với mỗi bộ dữ liệu, in số dư khi chia số cách cho 998244353.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ W, H ≤ 40, 1 ≤ N ≤ 40, 0 ≤ U, P ≤ W, 0 ≤ V, Q ≤ H.
''', '''
MOD = 998244353
t = int(input())
for _ in range(t):
    w, h, n = map(int, input().split())
    tat_ca = w + h + 2  # đại lộ dọc x có số x, đại lộ ngang y có số w + 1 + y
    vong = []
    hai_chieu = set()  # các đại lộ bắt buộc phải đi được hai chiều
    for _ in range(n):
        u, v, p, q = map(int, input().split())
        if u != p and v != q:
            if u > p:
                u, v, p, q = p, q, u, v
            tren = int(q > v)
            # Bốn đại lộ quanh hình chữ nhật và chiều của chúng khi đi theo một vòng
            vong.append([(w + 1 + v, 1), (p, tren), (w + 1 + q, 0), (u, 1 - tren)])
        elif v != q:
            hai_chieu.add(u)
        elif u != p:
            hai_chieu.add(w + 1 + v)

    def dem(bo):
        """Số cách khi đại lộ bo đi được hai chiều (bo = -1: không có đại lộ nào)."""
        if hai_chieu - {bo}:
            return 0
        cha = list(range(tat_ca))
        lech = [0] * tat_ca  # chiều của mỗi đại lộ khác hay giống chiều của cha

        def goc(x):
            d = 0
            while cha[x] != x:
                d ^= lech[x]
                x = cha[x]
            return x, d

        nhom = tat_ca - (bo >= 0)
        for ds in vong:
            (a, ca), *con = [x for x in ds if x[0] != bo]
            for b, cb in con:
                (ga, da), (gb, db) = goc(a), goc(b)
                khac = da ^ db ^ ca ^ cb
                if ga != gb:
                    cha[ga] = gb
                    lech[ga] = khac
                    nhom -= 1
                elif khac:
                    return 0
        return 2 ** nhom

    print(sum(dem(bo) for bo in range(-1, tat_ca)) % MOD)
''', '''
Xét một yêu cầu mà hai địa điểm khác cả hoành độ và tung độ. Hai cách đi chỉ rẽ một lần tạo thành bốn cạnh của một hình chữ nhật. Muốn vừa đi vừa về được thì bốn đại lộ này phải tạo thành một vòng tròn, theo chiều này hoặc theo chiều kia.
Vậy chỉ cần biết chiều của một trong bốn đại lộ là biết ba đại lộ còn lại. Nếu một trong bốn đại lộ đi được hai chiều thì ba đại lộ kia vẫn phải theo đúng quy luật này.
Hai địa điểm nằm trên cùng một đại lộ thì đại lộ đó bắt buộc phải đi được hai chiều.
Thử từng đại lộ làm đại lộ hai chiều (và trường hợp không có). Gộp những đại lộ phụ thuộc nhau thành nhóm, mỗi đại lộ nhớ chiều của nó giống hay khác đại lộ đứng đầu nhóm. Nếu gặp mâu thuẫn thì có 0 cách, không thì mỗi nhóm có 2 cách chọn, tức là 2 mũ số nhóm.
''', ['2\n1 1 1\n0 1 1 0\n2 1 2\n0 0 1 1\n1 0 2 1', '1\n1 2 2\n1 0 1 2\n0 0 1 1'], lambda r: _nhieu(r, 2, lambda r: _pho(r, *r.choice([(1, 1), (1, 2), (2, 1), (2, 2)]), r.choice([1, 1, 2, 3]))), _pho2,
    an=[('1\n1 1 1\n1 1 1 1', 'Hai địa điểm trùng nhau.'), ('2\n2 2 2\n0 0 0 1\n0 0 1 0\n2 2 2\n1 0 1 2\n1 1 1 2', 'Hai địa điểm nằm trên cùng một đại lộ.'), ('1\n2 2 3\n0 0 1 1\n1 0 2 1\n0 0 2 1', 'Các yêu cầu mâu thuẫn với nhau.')],
    lon=[('5\n' + '\n'.join([_pho3(random.Random(1), 40, 40, 40, 1), _pho3(random.Random(2), 40, 40, 40, 2), _pho3(random.Random(3), 40, 39, 9, 3), '40 40 40\n' + '\n'.join(f'{i} {i} {i + 1} {i + 1}' for i in range(40)), '40 40 40\n' + '\n'.join(['7 3 7 29'] * 20 + [f'7 {i} 8 {i + 1}' for i in range(20)])]), 'T, W, H và N lớn nhất.')],
    ten={'W': '[x[0] for x in dong[1:] if len(x) == 3]', 'H': '[x[1] for x in dong[1:] if len(x) == 3]', 'N': '[x[2] for x in dong[1:] if len(x) == 3]', 'U': '[x[0] for x in dong if len(x) == 4]', 'V': '[x[1] for x in dong if len(x) == 4]', 'P': '[x[2] for x in dong if len(x) == 4]', 'Q': '[x[3] for x in dong if len(x) == 4]'}, ngoai=('x', 'y'))


def _the2(t):
    (n, k, _), v, *q = dong(t)
    dem = Counter(v)
    ra = []
    for x in [None, *q]:
        if x:
            for y in range(x[0], x[1] + 1):
                dem[y] = x[2]
        gt = [y for y in dem if dem[y]]
        tot = 0
        for m in range(1 << len(gt)):
            c = {y for i, y in enumerate(gt) if m >> i & 1}
            if not any(all(y + j in c for j in range(k)) for y in c):
                tot = max(tot, sum(dem[y] for y in c))
        ra.append(tot + 1 if tot < sum(dem.values()) else -1)
    return ra


def _the(r):
    n, k, q = r.randint(1, 8), r.randint(1, 4), r.randint(1, 3)
    ra = [f'{n} {k} {q}', ' '.join(str(r.randint(1, 8)) for _ in range(n))]
    for _ in range(q):
        a = r.randint(1, 8)
        ra.append(f'{a} {min(8, a + r.randint(0, 4))} {r.randint(1, 5)}')
    return '\n'.join(ra)


bai('icpc24na-c', 5, 'Quy hoạch động, trường hợp xấu nhất', '''
Một hộp đen chứa N thẻ, trên mỗi thẻ có ghi một số. Mỗi lượt chơi, bạn nói một số nguyên dương T, rồi người quản trò lấy ra đúng T thẻ do người đó tự chọn. Bạn thắng nếu trong các thẻ lấy ra có K thẻ ghi K số nguyên liên tiếp. Sau lượt chơi, mọi thẻ được trả lại hộp.
Bạn muốn chắc chắn thắng, dù người quản trò lấy những thẻ nào, và muốn số T nhỏ nhất có thể.
Hãy tìm T cho lượt chơi đầu tiên và cho Q lượt chơi tiếp theo. Trước mỗi lượt tiếp theo, người quản trò cho ba số L, R, C: với mỗi số từ L đến R, bỏ hết các thẻ ghi số đó rồi thêm vào C thẻ mới ghi số đó. Các thay đổi được giữ lại cho những lượt sau.
Vào: dòng đầu là N, K và Q; dòng hai gồm N số ghi trên các thẻ; Q dòng tiếp theo, mỗi dòng gồm L, R và C.
Ra: gồm Q + 1 dòng, mỗi dòng là số T nhỏ nhất của một lượt chơi, hoặc -1 nếu lấy hết thẻ ra vẫn không thắng được.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ K ≤ 5, 1 ≤ Q ≤ 100, các số ghi trên thẻ từ 1 đến 300, 1 ≤ L ≤ R ≤ 300, 1 ≤ C ≤ 10^9.
''', '''
LON = 300
n, k, q = map(int, input().split())
dem = [0] * (LON + 1)
for x in map(int, input().split()):
    dem[x] += 1

def it_nhat():
    # tot[j]: số thẻ nhiều nhất lấy ra được mà vẫn thua, khi j số vừa xét gần nhất đều có thẻ được lấy
    tot = [0] + [-1] * (k - 1)
    for c in dem:
        # Hoặc bỏ qua số này, hoặc lấy hết c thẻ ghi số này
        lay = [x + c if x >= 0 else -1 for x in tot[:-1]] if c > 0 else [-1] * (k - 1)
        tot = [max(tot), *lay]
    nhieu = max(tot)
    return nhieu + 1 if nhieu < sum(dem) else -1

print(it_nhat())
for _ in range(q):
    l, r, c = map(int, input().split())
    for x in range(l, r + 1):
        dem[x] = c
    print(it_nhat())
''', '''
Nghĩ như người quản trò: lấy được nhiều nhất bao nhiêu thẻ mà bạn vẫn thua? Thêm một thẻ nữa thì chắc chắn bạn thắng, đó chính là T.
Nếu đã lấy một thẻ ghi số x thì nên lấy hết các thẻ ghi số x, vì chúng không làm bạn dễ thắng hơn.
Vậy bài toán trở thành: chọn một số giá trị sao cho không có K giá trị liên tiếp nào cùng được chọn, tổng số thẻ của các giá trị được chọn lớn nhất.
Xét các giá trị từ nhỏ tới lớn. Gọi tot[j] là tổng lớn nhất khi j giá trị gần nhất đều được chọn, với j từ 0 đến K - 1. Bỏ qua giá trị x thì j về 0, chọn giá trị x thì j tăng 1. Nếu tổng lớn nhất đã là tất cả các thẻ thì không thể thắng.
''', ['5 2 2\n3 4 4 6 7\n5 5 2\n9 9 1', '3 3 1\n1 2 4\n3 3 5'], _the, _the2,
    an=[('1 1 1\n8\n2 2 1', 'K bằng 1 thì chỉ cần một thẻ.'), ('4 5 2\n1 2 3 4\n6 6 1\n5 5 1', 'Chỉ thắng được khi có đủ năm số liên tiếp.')],
    lon=[(['1000 5 100\n', R(3, 998, 1, 300), ' 1 300\n1 300 1000000000\n', '\n'.join(f'{i * 37 % 290 + 1} {i * 37 % 290 + i % 11 + 1} {i * 7919 * 104729 % 1000000000 + 1}' for i in range(1, 100))], 'N, K, Q và C lớn nhất.'), (['1000 3 1\n', R(4, 1000, 1, 300), '\n299 300 1'], 'Chỉ có một lần thay đổi.')],
    ten={'L': '[x[0] for x in dong[2:]]', 'R': '[x[1] for x in dong[2:]]', 'C': '[x[2] for x in dong[2:]]'}, ngoai=('T', 'x'))

_NHIP = ['Guiding Beat', 'Warning Beat', 'Resting Phase']

bai('icpc24na-d', 4, 'Chia lấy dư', '''
Trên hành tinh cát Dune, những chiếc trống dẫn đường cho các đoàn người. Khi được bật, mỗi chiếc trống lặp lại mãi ba giai đoạn theo thứ tự:
Guiding Beat (nhịp dẫn đường) kéo dài đúng G phút.
Warning Beat (nhịp cảnh báo) kéo dài đúng W phút.
Resting Phase (nghỉ) kéo dài đúng R phút.
Trống đã được bật cách đây T phút rưỡi, tức là T + 0.5 phút. Hỏi trống đang ở giai đoạn nào?
Vào: dòng đầu là số chiếc trống N; N dòng tiếp theo, mỗi dòng gồm bốn số G, W, R và T.
Ra: với mỗi chiếc trống, in tên giai đoạn bằng tiếng Anh như trên: Guiding Beat, Warning Beat hoặc Resting Phase.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ G, W, R ≤ 1000, 0 ≤ T ≤ 3000.
''', '''
n = int(input())
for _ in range(n):
    g, w, r, t = map(int, input().split())
    # Bỏ đi các chu kỳ đã qua trọn vẹn
    t %= g + w + r
    if t < g:
        print('Guiding Beat')
    elif t < g + w:
        print('Warning Beat')
    else:
        print('Resting Phase')
''', '''
Ba giai đoạn hợp thành một chu kỳ dài G + W + R phút. Sau mỗi chu kỳ, mọi thứ lặp lại như cũ.
Vậy chỉ cần biết đã qua bao lâu kể từ đầu chu kỳ hiện tại: lấy số dư khi chia T cho độ dài chu kỳ. Nửa phút lẻ chỉ để tránh rơi đúng lúc chuyển giai đoạn.
Nếu số dư nhỏ hơn G thì đang ở giai đoạn đầu, nhỏ hơn G + W thì đang ở giai đoạn hai, còn lại là giai đoạn ba.
''', ['3\n4 2 3 5\n4 2 3 12\n4 2 3 8', '1\n10 10 10 0'], lambda r: '\n'.join([str(n := r.randint(1, 6)), *(f'{r.randint(1, 5)} {r.randint(1, 5)} {r.randint(1, 5)} {r.randint(0, 30)}' for _ in range(n))]),
    lambda t: [next(x for i, x in enumerate(__import__('itertools').chain.from_iterable([[_NHIP[0]] * g + [_NHIP[1]] * w + [_NHIP[2]] * r] * (s + 1))) if i == s) for g, w, r, s in dong(t)[1:]],
    an=[('6\n3 5 2 2\n3 5 2 3\n3 5 2 7\n3 5 2 8\n3 5 2 9\n3 5 2 10', 'Các thời điểm ở sát lúc chuyển giai đoạn.'), ('2\n1000 1000 1000 2999\n1000 1000 1000 3000', 'Các giai đoạn dài nhất.')],
    lon=[('100\n' + '\n'.join(f'{i * 37 % 1000 + 1} {i * 91 % 1000 + 1} {i * 53 % 1000 + 1} {i * 331 % 3001}' for i in range(100)), 'N lớn nhất.')])


def _cat2(t):
    (n, m), *c = dong(t)

    def lien(bo):
        toi, hang = {1}, [1]
        for u in hang:
            for i, (a, b) in enumerate(c):
                if i not in bo and u in (a, b) and (v := a + b - u) not in toi:
                    toi.add(v)
                    hang.append(v)
        return len(toi) == n
    return sum(not lien(bo) for bo in combinations(range(m), 3))


def _cat(r):
    n = r.randint(3, 6)
    moi = list(combinations(range(1, n + 1), 2))
    m = r.randint(max(3, n - 1), min(len(moi), 9))
    cay = {tuple(sorted((i, r.randint(1, i - 1)))) for i in range(2, n + 1)}
    con = [c for c in moi if c not in cay]
    r.shuffle(con)
    ds = [*cay, *con[:m - len(cay)]]
    r.shuffle(ds)
    return '\n'.join([f'{n} {len(ds)}', *(' '.join(map(str, c)) for c in ds)])


bai('icpc24na-e', 5, 'Cây khung, phép XOR trên các cạnh', '''
Cho đồ thị gồm N đỉnh và M cạnh. Đồ thị liên thông: từ đỉnh nào cũng đi được tới mọi đỉnh khác. Giữa hai đỉnh có nhiều nhất một cạnh, không có cạnh nối một đỉnh với chính nó.
Hãy đếm số cách xóa đúng 3 cạnh để đồ thị còn lại không liên thông nữa.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm hai đỉnh được nối bởi một cạnh.
Ra: số cách xóa.
Giới hạn: 3 ≤ N ≤ 300, 3 ≤ M ≤ 300.
''', '''
from collections import Counter

n, m = map(int, input().split())
ke = [[] for _ in range(n + 1)]
canh = []
for i in range(m):
    u, v = map(int, input().split())
    canh.append((u, v))
    ke[u].append((v, i))
    ke[v].append((u, i))

# Dựng cây khung bằng cách loang từ đỉnh 1
cha = [0] * (n + 1)
canh_cha = [-1] * (n + 1)
thu_tu = [1]
for u in thu_tu:
    for v, i in ke[u]:
        if v != 1 and canh_cha[v] < 0:
            cha[v] = u
            canh_cha[v] = i
            thu_tu.append(v)

# Mỗi cạnh ngoài cây có một bit riêng. Giá trị của cạnh trong cây là XOR
# của mọi cạnh ngoài cây đi vòng qua nó.
gia_tri = [0] * m
o_dinh = [0] * (n + 1)
trong_cay = set(canh_cha)
for i, (u, v) in enumerate(canh):
    if i not in trong_cay:
        gia_tri[i] = 1 << i
        o_dinh[u] ^= 1 << i
        o_dinh[v] ^= 1 << i
for v in reversed(thu_tu[1:]):
    gia_tri[canh_cha[v]] = o_dinh[v]
    o_dinh[cha[v]] ^= o_dinh[v]

# Đếm các bộ ba cạnh mà xóa đi đồ thị vẫn liên thông
dem = Counter(x for x in gia_tri if x)
mot = hai = ba = 0
for c in dem.values():
    ba += hai * c
    hai += mot * c
    mot += c
khac = list(dem)
bang_0 = 0
for i, a in enumerate(khac):
    for b in khac[:i]:
        if a ^ b in dem:
            bang_0 += dem[a] * dem[b] * dem[a ^ b]
print(m * (m - 1) * (m - 2) // 6 - (ba - bang_0 // 3))
''', '''
Dựng một cây khung của đồ thị. Mỗi cạnh ngoài cây cùng với đường đi trong cây tạo thành một chu trình.
Cho mỗi cạnh ngoài cây một bit riêng. Giá trị của một cạnh trong cây là XOR các bit của những cạnh ngoài cây mà chu trình của chúng đi qua nó.
Tính chất: xóa một nhóm cạnh làm đồ thị mất liên thông khi và chỉ khi trong nhóm có một số cạnh (ít nhất một) mà XOR các giá trị của chúng bằng 0. Ví dụ cạnh có giá trị 0 là cầu, hai cạnh có giá trị bằng nhau thì xóa cả hai là mất liên thông.
Vậy bộ ba vẫn giữ được liên thông khi ba giá trị khác 0, khác nhau từng đôi và XOR của cả ba khác 0. Đếm số bộ ba khác 0 và khác nhau từng đôi, trừ đi các bộ có XOR bằng 0 (thử mọi cặp a, b rồi tìm a ^ b), rồi lấy tổng số bộ ba trừ đi kết quả này.
''', ['4 5\n1 2\n2 3\n3 4\n4 1\n1 3', '4 3\n1 2\n3 2\n2 4'], _cat, _cat2,
    an=[('3 3\n1 2\n2 3\n3 1', 'Đồ thị là một tam giác.'), ('4 6\n1 2\n1 3\n1 4\n2 3\n2 4\n3 4', 'Mọi cặp đỉnh đều có cạnh nối.'), ('5 4\n1 2\n2 3\n3 4\n4 5', 'Cạnh nào cũng là cầu.')],
    lon=[(['100 300\n', E(3, 100, 300)], 'M lớn nhất.'), (['300 300\n', '\n'.join(f'{i} {i % 300 + 1}' for i in range(1, 301))], 'Đồ thị là một chu trình dài.'), (['200 298\n', '\n'.join([f'{i} {i + 1}' for i in range(1, 100)] + [f'{i} {i + 1}' for i in range(101, 200)] + [f'{i} {i + 100}' for i in range(1, 101)])], 'Đồ thị hình chiếc thang.')])


@cache
def _trung(a):
    return Fraction(0) if a <= 0 else 1 + (_trung(a - 3) + _trung(a - 4) + _trung(a - 5)) / 3


bai('icpc24na-f', 5, 'Kỳ vọng, lũy thừa ma trận', '''
Alice tập luyện với N hình nộm, hình nộm thứ i có A_i máu. Hình nộm hết máu thì bị hạ.
Mỗi lần Alice dùng chiêu, một hình nộm chưa bị hạ được chọn ngẫu nhiên, hình nộm nào còn nhiều máu hơn thì dễ được chọn hơn (xác suất tỉ lệ với số máu hiện tại). Hình nộm được chọn bị trừ 3, 4 hoặc 5 máu, ba khả năng này như nhau. Nếu nó còn ít máu hơn số bị trừ thì nó chỉ hết máu, phần thừa không chuyển sang hình nộm khác.
Tính số lần dùng chiêu trung bình (giá trị kỳ vọng) để hạ hết các hình nộm.
Kết quả là một phân số tối giản P / Q. Hãy in số nguyên không âm X nhỏ hơn 998244353 sao cho X x Q và P có cùng số dư khi chia cho 998244353.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số X.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ A_i ≤ 10^18.
''', '''
MOD = 998244353
BA = pow(3, -1, MOD)

def nhan(a, b):
    cot = list(zip(*b))
    return [[sum(x * y for x, y in zip(h, c)) % MOD for c in cot] for h in a]

# Trạng thái: e(a), e(a - 1), ..., e(a - 4), 1
# e(a + 1) = 1 + (e(a - 2) + e(a - 3) + e(a - 4)) / 3
buoc = [[0, 0, BA, BA, BA, 1]]
buoc += [[int(i == j) for j in range(6)] for i in range(4)]
buoc += [[0, 0, 0, 0, 0, 1]]

n = int(input())
a = list(map(int, input().split()))
luy_thua = [buoc]  # tiến 1, 2, 4, 8, ... bước
while 2 ** len(luy_thua) <= max(a):
    luy_thua.append(nhan(luy_thua[-1], luy_thua[-1]))

tong = 0
for x in a:
    tt = [0, 0, 0, 0, 0, 1]
    for i, m in enumerate(luy_thua):
        if x >> i & 1:
            tt = [sum(p * q for p, q in zip(h, tt)) % MOD for h in m]
    tong += tt[0]
print(tong % MOD)
''', '''
Mỗi lần dùng chiêu luôn trúng đúng một hình nộm chưa bị hạ. Vậy tổng số lần dùng chiêu bằng tổng số lần trúng của từng hình nộm.
Số lần trúng để hạ một hình nộm chỉ phụ thuộc vào số máu của nó, không phụ thuộc vào thứ tự được chọn. Do đó các xác suất chọn hình nộm không ảnh hưởng gì tới kết quả!
Gọi e(a) là số lần trúng trung bình để hạ hình nộm có a máu. Ta có e(a) = 1 + (e(a - 3) + e(a - 4) + e(a - 5)) / 3, với e(a) = 0 khi a không dương.
A_i rất lớn nên dùng lũy thừa ma trận: mỗi bước biến bộ năm giá trị liên tiếp thành bộ năm tiếp theo. Tính sẵn các ma trận tiến 1, 2, 4, 8, ... bước rồi ghép lại theo các bit của A_i. Chia cho 3 theo số dư là nhân với nghịch đảo của 3.
''', ['2\n2 4', '3\n1 7 12'], lambda r: f"{(n := r.randint(1, 4))}\n{' '.join(str(r.randint(1, r.choice([6, 40]))) for _ in range(n))}",
    lambda t: (lambda f: f.numerator * pow(f.denominator, -1, 998244353) % 998244353)(sum(map(_trung, so(t)[1:]))),
    an=[('1\n1', 'Chỉ cần một lần.'), ('1\n3', 'Chắc chắn hạ được sau một lần.'), ('5\n1 2 3 4 5', 'Các hình nộm có ít máu.')],
    lon=[(['100\n', R(3, 98, 1, 1000000000000000000), ' 1000000000000000000 999999999999999999'], 'N và A_i lớn nhất.')], ten={'A': 'dong[1]'}, ngoai=('P', 'Q', 'X'))


def _doan2(t):
    d, i, kq = dong(t), 1, []
    while i < len(d):
        a, q = d[i + 1], d[i + 2]
        i += 3
        n = len(a)
        for k in q:
            tot = Counter()

            def di(j, dem):
                if j >= n:
                    tot[dem] += 1
                    return
                di(j + 1, dem)
                for e in range(j + k, n + 1):
                    if len(set(a[j:e])) == e - j:
                        di(e, dem + 1)
            di(0, 0)
            kq.append(f'{max(tot)} {tot[max(tot)] % 998244353}')
    return kq


bai('icpc24na-g', 5, 'Quy hoạch động, tổng cộng dồn, cửa sổ trượt', '''
Cho dãy A gồm N số và một số K. Hãy chọn một số đoạn của dãy sao cho:
Mỗi đoạn gồm ít nhất K phần tử liên tiếp.
Trong mỗi đoạn, các phần tử khác nhau từng đôi.
Hai đoạn khác nhau không có chung phần tử nào.
Tìm số đoạn nhiều nhất chọn được, và đếm số cách chọn để đạt được số đoạn nhiều nhất đó. Hai cách chọn khác nhau nếu có một đoạn thuộc cách này mà không thuộc cách kia. Nếu không chọn được đoạn nào thì coi như có 1 cách.
Với mỗi dãy, hãy trả lời cho Q giá trị khác nhau của K.
Vào: dòng đầu là số dãy T. Mỗi dãy gồm ba dòng: dòng đầu là N và Q, dòng hai gồm N số A_i, dòng ba gồm Q giá trị của K.
Ra: với mỗi giá trị của K, in một dòng gồm số đoạn nhiều nhất và số dư khi chia số cách chọn cho 998244353.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ N ≤ 2000, 1 ≤ Q ≤ 10, tổng các số N không quá 4000, 1 ≤ A_i ≤ 10^9, 1 ≤ K ≤ N.
''', '''
MOD = 998244353
t = int(input())
for _ in range(t):
    n, q = map(int, input().split())
    a = list(map(int, input().split()))
    # trai[i]: đoạn dài nhất kết thúc ở phần tử thứ i mà không có số trùng nhau bắt đầu sau trai[i] phần tử
    trai = [0] * (n + 1)
    gan = {}
    for i, x in enumerate(a, 1):
        trai[i] = max(trai[i - 1], gan.get(x, 0))
        gan[x] = i

    for k in map(int, input().split()):
        nhieu = [0]     # nhieu[i]: số đoạn nhiều nhất trong i phần tử đầu
        cong = [0, 1]   # tổng cộng dồn của số cách
        dau = [0]       # dau[c]: chỗ đầu tiên có số đoạn nhiều nhất bằng c
        for i in range(1, n + 1):
            c = nhieu[-1]
            cach = cong[-1] - cong[-2]  # phần tử thứ i không thuộc đoạn nào
            j = i - k
            if j >= trai[i]:
                # Đoạn cuối bắt đầu sau phần tử thứ x, với x từ trai[i] đến j
                them = cong[j + 1] - cong[max(trai[i], dau[nhieu[j]])]
                if nhieu[j] == c:  # nhiều hơn trước được một đoạn
                    c += 1
                    cach = 0
                    dau.append(i)
                cach += them
            nhieu.append(c)
            cong.append((cong[-1] + cach) % MOD)
        print(nhieu[n], (cong[-1] - cong[-2]) % MOD)
''', '''
Với mỗi vị trí i, tìm đoạn dài nhất kết thúc ở i mà không có hai số trùng nhau. Điểm bắt đầu của nó chỉ dịch sang phải khi i tăng, tính bằng cách nhớ lần xuất hiện gần nhất của mỗi số.
Gọi nhieu[i] là số đoạn nhiều nhất trong i phần tử đầu, kèm theo số cách. Phần tử thứ i hoặc không thuộc đoạn nào, hoặc là phần tử cuối của một đoạn bắt đầu sau phần tử thứ x.
Số x chạy từ trai[i] đến i - K. Vì nhieu không giảm nên giá trị lớn nhất nằm ở x = i - K. Những x có cùng giá trị đó tạo thành một khúc liền nhau.
Vậy tổng số cách của khúc này lấy được từ tổng cộng dồn, không cần chạy lại từng x. Mỗi giá trị của K chỉ tốn khoảng N bước.
''', ['1\n6 3\n3 1 3 2 1 1\n2 3 4', '2\n3 1\n5 5 5\n1\n4 2\n7 8 9 7\n1 2'], lambda r: _nhieu(r, 2, lambda r: f"{(n := r.randint(1, 8))} {(q := r.randint(1, 3))}\n{' '.join(str(r.randint(1, r.choice([3, 9]))) for _ in range(n))}\n{' '.join(str(r.randint(1, r.choice([n, (n + 1) // 2]))) for _ in range(q))}"), _doan2,
    an=[('1\n1 1\n4\n1', 'Dãy chỉ có một phần tử.'), ('1\n7 7\n1 2 3 4 5 6 7\n1 2 3 4 5 6 7', 'Mọi phần tử khác nhau.'), ('1\n6 2\n2 2 2 2 2 2\n1 2', 'Mọi phần tử bằng nhau.')],
    lon=[(['2\n2000 10\n', R(3, 1999, 1, 1000000000), ' 1000000000\n1 2 3 5 10 50 300 999 1000 2000\n2000 10\n', R(4, 2000, 1, 50), '\n1 2 3 4 5 6 7 8 9 12'], 'N và Q lớn nhất.'), (['5\n', X(5, '6 1\n1 2 1 3 2 1\n2', '\n')], 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::3]]', 'Q': '[x[1] for x in dong[1::3]]', 'A': '[y for x in dong[2::3] for y in x]', 'K': '[y for x in dong[3::3] for y in x]'})


def _giua2(t):
    d, i, kq = dong(t), 1, []
    while i < len(d):
        (n, x), b = d[i], d[i + 1]
        i += 2
        cho = [j for j, y in enumerate(b) if y < 0]
        # Chỉ cần thử các số nhỏ hơn, bằng và lớn hơn x
        for c in product(sorted({0, x, x + 1}), repeat=len(cho)):
            for j, y in zip(cho, c):
                b[j] = y
            if sorted(b)[n // 2] == x:
                kq += ['YES', ' '.join(map(str, b))]
                break
        else:
            kq.append('NO')
    return kq


def _giua(r):
    n = r.choice([1, 3, 5, 7])
    hi = r.choice([3, 9])
    return f"{n} {r.randint(0, hi)}\n{' '.join(str(-1 if r.random() < 0.4 else r.randint(0, hi)) for _ in range(n))}"


bai('icpc24na-h', 4, 'Trung vị, tham lam', '''
Trung vị của một dãy có N số, với N lẻ, là số đứng chính giữa sau khi xếp dãy tăng dần. Ví dụ trung vị của dãy 4, 8, 6, 0, 2 là 4.
Cho số X và dãy B gồm N số nguyên không âm, trong đó vài số bị mất, chỗ bị mất được ghi là -1. Hãy điền các số nguyên không âm vào những chỗ bị mất để trung vị của dãy đúng bằng X.
Đề gốc nhận mọi cách điền. Bản này yêu cầu cách có thứ tự từ điển nhỏ nhất: chỗ bị mất đầu tiên được điền số nhỏ nhất có thể, sau đó tới chỗ bị mất thứ hai, cứ thế tiếp tục.
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm hai dòng: dòng đầu là N và X, dòng sau gồm N số của dãy B.
Ra: với mỗi bộ dữ liệu, in YES rồi in dãy đã điền trên dòng tiếp theo, hoặc chỉ in NO nếu không có cách nào.
Giới hạn: 1 ≤ T ≤ 30, N ≥ 1 và N lẻ, tổng các số N không quá 200, 0 ≤ X ≤ 10^9, các số của dãy B từ -1 đến 10^9.
''', '''
t = int(input())
for _ in range(t):
    n, x = map(int, input().split())
    b = list(map(int, input().split()))
    be = sum(0 <= y < x for y in b)
    lon = sum(y > x for y in b)
    nua = n // 2
    if be > nua or lon > nua:
        print('NO')
        continue
    for i in range(n):
        if b[i] == -1:
            # Còn được phép có thêm số nhỏ hơn x thì điền 0
            if be < nua:
                b[i] = 0
                be += 1
            else:
                b[i] = x
    print('YES')
    print(*b)
''', '''
Trung vị bằng X khi có nhiều nhất N // 2 số nhỏ hơn X và nhiều nhất N // 2 số lớn hơn X.
Vậy nếu những số đã biết vi phạm một trong hai điều này thì không có cách nào. Ngược lại luôn có cách: điền X vào mọi chỗ bị mất.
Muốn dãy nhỏ nhất theo thứ tự từ điển thì điền số 0 vào các chỗ bị mất từ trái sang phải, chừng nào số lượng số nhỏ hơn X chưa tới N // 2.
Hết lượt thì phải điền số không nhỏ hơn X, nhỏ nhất là chính X. Nếu X bằng 0 thì điền số nào cũng là 0 nên không sao.
''', ['3\n5 6\n9 -1 -1 7 -1\n3 4\n5 8 -1\n1 3\n3', '1\n3 0\n-1 2 0'], lambda r: _nhieu(r, 3, _giua), _giua2,
    an=[('2\n1 7\n-1\n1 7\n8', 'Dãy chỉ có một số.'), ('2\n5 4\n1 2 3 -1 -1\n5 4\n1 2 4 5 6', 'Quá nhiều số nhỏ hơn X.'), ('1\n5 9\n-1 -1 -1 -1 -1', 'Mọi số đều bị mất.')],
    lon=[('2\n199 1000000000\n' + ' '.join('-1' if i % 3 else str(i * 5000000) for i in range(198)) + ' 1000000000\n1 0\n0', 'N và X lớn nhất.'), ('30\n' + '\n'.join(f"3 {i}\n{i * 7 % 11} {i * 5 % 40 - 1} -1" for i in range(30)), 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2] if len(x) == 2]', 'X': '[x[1] for x in dong[1::2] if len(x) == 2]', 'B': '[y for x in dong[2::2] for y in x]'})


@cache
def _lat_toi(a):
    toi, hang = {a}, [a]
    for s in hang:
        for i in range(len(s)):
            for j in range(i + 2, len(s) + 1, 2):
                if s[i:j] == s[i:j][::-1]:
                    x = s[:i] + s[i:j].translate({48: 49, 49: 48}) + s[j:]
                    if x not in toi:
                        toi.add(x)
                        hang.append(x)
    return toi


def _lat(r):
    n = r.randint(2, 7)
    a = ''.join(r.choice('01') for _ in range(n))
    b = r.choice(sorted(_lat_toi(a))) if r.random() < 0.5 else ''.join(r.choice('01') for _ in range(n))
    return f'{n}\n{a}\n{b}'


bai('icpc24na-i', 5, 'Tìm đại lượng không đổi', '''
Cho hai xâu A và B, mỗi xâu gồm N ký tự 0 và 1. Bạn được thực hiện thao tác sau bao nhiêu lần cũng được, kể cả không lần nào:
Chọn một đoạn liên tiếp của A có độ dài chẵn và đọc xuôi hay đọc ngược đều giống nhau, rồi đổi mọi ký tự trong đoạn đó: 0 thành 1, 1 thành 0.
Có biến được xâu A thành xâu B không?
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm ba dòng: số N, xâu A và xâu B.
Ra: với mỗi bộ dữ liệu, in YES hoặc NO.
Giới hạn: 1 ≤ T ≤ 100, 2 ≤ N ≤ 100.
''', '''
def dac_trung(s):
    """Số vị trí mà ký tự khác với xâu xen kẽ 0101..."""
    return sum(int(c) != i % 2 for i, c in enumerate(s))

t = int(input())
for _ in range(t):
    n = int(input())
    a = input()
    b = input()
    print('YES' if dac_trung(a) == dac_trung(b) else 'NO')
''', '''
Thử với đoạn ngắn nhất: đoạn dài 2 phải là 00 hoặc 11, và thao tác biến 00 thành 11 hoặc ngược lại.
Đổi cách nhìn: viết lại xâu bằng cách đổi mọi ký tự ở vị trí lẻ (0 thành 1, 1 thành 0). Khi đó 00 và 11 trở thành 01 và 10, còn thao tác trở thành đổi chỗ hai ký tự khác nhau đứng cạnh nhau!
Đổi chỗ như vậy nhiều lần thì xếp được các số 1 vào bất cứ đâu, nhưng số lượng số 1 không đổi.
Đoạn dài hơn cũng vậy: hai vị trí đối xứng trong đoạn có tính chẵn lẻ khác nhau, nên trong xâu viết lại, đoạn đó có đúng một nửa là số 1, đổi hết thì vẫn là một nửa. Vậy A biến được thành B khi số lượng số 1 trong hai xâu viết lại bằng nhau.
''', ['3\n4\n0011\n1100\n4\n0101\n0100\n6\n001101\n111101', '1\n2\n00\n11'], lambda r: _nhieu(r, 3, _lat), lambda t: (lambda d: ['YES' if b in _lat_toi(a) else 'NO' for a, b in zip(d[2::3], d[3::3])])(t.split('\n')),
    an=[('2\n5\n01010\n01010\n5\n01010\n10101', 'Không thực hiện được thao tác nào.'), ('2\n3\n000\n110\n3\n000\n101', 'Xâu có độ dài lẻ.')],
    lon=[('100\n' + '\n'.join(f"100\n{(i * 0x9E3779B97F4A7C15F39CC0605CEDC834) % 2 ** 100:0100b}\n{((i // 2 * 2 + 1) * 0xD1B54A32D192ED03A1B2C3D4E5F60718) % 2 ** 100:0100b}" for i in range(98)) + f"\n100\n{'0' * 100}\n{'1' * 100}\n100\n{'0011' * 25}\n{'1001' * 25}", 'T và N lớn nhất.')],
    ten={'N': '[int(x[0]) for x in dong[1::3]]'}, ngoai=('A', 'B'))


def _chuan(s):
    return min((s[j:] + s[:j] for j in range(len(s))), default='')


@cache
def _lay(s, k):
    """Lấy hết được vòng đá s không, k = 0: lần này lấy grg."""
    if not s:
        return True
    n, ss = len(s), s + s
    return any(_lay(x, 1 - k) for x in {_chuan(ss[i + 3:i + n]) for i in range(n) if ss.startswith(('grg', 'rgr')[k], i)})


def _vong(r, n, k):
    """Vòng đá có k khúc dài 2 ở mỗi màu, các khúc còn lại dài 1."""
    khuc = [[2] * k + [1] * (3 * n - 2 * k) for _ in range(2)]
    for x in khuc:
        r.shuffle(x)
    s = ''.join('g' * a + 'r' * b for a, b in zip(*khuc))
    i = r.randrange(6 * n)
    return f'{n}\n{s[i:] + s[:i]}'


bai('icpc24na-j', 5, 'Tìm đại lượng giảm dần', """
Biboo có một chuỗi vòng tròn gồm 3 x N viên đá xanh (g) và 3 x N viên đá đỏ (r). Trên vòng không có ba viên liên tiếp nào cùng màu.
Biboo làm quà bằng cách lấy ra ba viên đang đứng liên tiếp trên vòng, đọc theo chiều kim đồng hồ. Sau khi lấy, các viên còn lại dồn vào sát nhau thành vòng tròn nhỏ hơn. Lần thứ nhất phải lấy được ba viên g, r, g; lần thứ hai phải lấy được ba viên r, g, r; lần thứ ba lại là g, r, g, cứ xen kẽ như vậy cho tới khi hết đá.
Đề gốc yêu cầu in cách lấy. Bản này chỉ hỏi: Biboo có lấy hết được các viên đá không?
Vào: dòng đầu là số vòng đá T. Mỗi vòng gồm hai dòng: số N và xâu gồm 6 x N ký tự là các viên đá theo chiều kim đồng hồ.
Ra: với mỗi vòng đá, in YES hoặc NO.
Giới hạn: 1 ≤ T ≤ 20, N ≥ 1, tổng các số N không quá 5000.
""", """
t = int(input())
for _ in range(t):
    n = int(input())
    s = input()
    # Đếm số chỗ hai viên cạnh nhau khác màu, kể cả chỗ nối cuối xâu với đầu xâu
    doi = sum(s[i] != s[i - 1] for i in range(6 * n))
    print('YES' if doi >= 4 * n else 'NO')
""", """
Đếm số chỗ trên vòng mà hai viên cạnh nhau khác màu. Mỗi lần lấy ba viên thì số này thay đổi thế nào?
Vẽ ra các trường hợp: lấy g, r, g thì mất hai chỗ đổi màu ở hai bên viên r, ngoài ra có thể mất thêm hai chỗ nữa. Vậy mỗi lần lấy, số chỗ đổi màu giảm ít nhất 2.
Phải lấy tất cả 2 x N lần và cuối cùng không còn chỗ nào, nên lúc đầu phải có ít nhất 4 x N chỗ đổi màu.
Ngược lại, nếu có từ 4 x N chỗ đổi màu trở lên thì luôn có cách lấy hết. Bạn có thể tin điều này bằng cách viết chương trình thử mọi cách lấy với N nhỏ.
""".strip('\n') + '\n', ['3\n1\ngrrgrg\n2\nrrggrrggrrgg\n2\nggrgrrgrgrgr', '1\n1\nrgrgrg'], lambda r: _nhieu(r, 3, lambda r: _vong(r, n := r.randint(1, 4), r.choice([n, n + 1 if n > 1 else n, r.randint(0, 3 * n // 2)]))), lambda t: ['YES' if _lay(_chuan(s), 0) else 'NO' for s in t.split('\n')[2::2]],
    an=[('3\n1\nggrrgr\n1\ngrgrgr\n1\nrgrrgg', 'Các vòng nhỏ nhất.'), ('2\n2\nrggrrggrrggr\n2\nrgrrggrrggrg', 'Đá xanh hoặc đá đỏ nối từ cuối xâu sang đầu xâu.'), ('1\n3\nggrggrrggrrggrrgrr', 'Lấy được vài lần đầu rồi bị kẹt.')],
    lon=[('3\n' + '\n'.join([_vong(random.Random(1), 2500, 2500), _vong(random.Random(2), 2499, 2500), '1\nrgrgrg']), 'N lớn nhất.'), ('20\n' + '\n'.join(_vong(random.Random(i), i + 2, i + 2 + i % 2) for i in range(1, 21)), 'T lớn nhất.')],
    ten={'N': '[int(x[0]) for x in dong[1::2]]'})


def _am2(t):
    d, i, kq = t.split('\n'), 1, []
    while i < len(d):
        n, a, b = so(d[i])
        s = int(d[i + 1], 2)
        i += 2
        toi, hang = {s}, [s]
        for x in hang:
            for l in range(a, b + 1):
                for j in range(n - l + 1):
                    y = x ^ (((1 << l) - 1) << j)
                    if y not in toi:
                        toi.add(y)
                        hang.append(y)
        kq.append('YES' if (1 << n) - 1 in toi else 'NO')
    return kq


def _am(r):
    n = r.randint(1, 7)
    a, b = sorted((r.randint(1, n), r.randint(1, n)))
    return f"{n} {r.choice([a, b])} {b}\n{''.join(r.choice('01') for _ in range(n))}"


bai('icpc24na-k', 5, 'Mảng hiệu, thành phần liên thông', '''
Henya có N chiếc ấm đun nước xếp thành một hàng, vài chiếc đang bật, những chiếc còn lại đang tắt. Khi mọi ấm đều bật, chúng sẽ cùng sôi và tạo thành một bản nhạc.
Mỗi lần, bạn được chọn một số ấm liên tiếp, ít nhất A chiếc và nhiều nhất B chiếc, rồi đổi trạng thái của chúng: đang bật thành tắt, đang tắt thành bật.
Có thể làm cho mọi ấm đều bật không?
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm hai dòng: dòng đầu là N, A và B, dòng sau là xâu gồm N ký tự, 1 là đang bật và 0 là đang tắt.
Ra: với mỗi bộ dữ liệu, in YES hoặc NO.
Giới hạn: 1 ≤ T ≤ 50, 1 ≤ A ≤ B ≤ N ≤ 100.
''', '''
t = int(input())
for _ in range(t):
    n, a, b = map(int, input().split())
    s = input()
    # khac[i] = 1 nếu ấm thứ i và ấm ngay trước nó khác nhau (hai đầu coi như có ấm đang bật)
    day = '1' + s + '1'
    khac = [int(day[i] != day[i + 1]) for i in range(n + 1)]

    # Đổi các ấm từ i đến j - 1 chỉ làm đổi khac[i] và khac[j], nối i với j
    nhom = list(range(n + 1))
    for i in range(n + 1):
        for j in range(i + a, min(i + b, n) + 1):
            if nhom[i] != nhom[j]:
                cu, moi = nhom[j], nhom[i]
                nhom = [moi if x == cu else x for x in nhom]

    tong = [0] * (n + 1)
    for i in range(n + 1):
        tong[nhom[i]] += khac[i]
    print('YES' if all(x % 2 == 0 for x in tong) else 'NO')
''', '''
Đổi trạng thái của một đoạn dài thì có nhiều ấm thay đổi. Nhưng nếu chỉ nhìn vào chỗ hai ấm cạnh nhau khác nhau thì chỉ có hai chỗ thay đổi: đầu đoạn và ngay sau cuối đoạn.
Thêm vào mỗi đầu một chiếc ấm luôn bật. Có N + 1 chỗ giữa hai ấm cạnh nhau. Mọi ấm đều bật khi không còn chỗ nào khác nhau.
Mỗi thao tác đổi hai chỗ i và j, với j - i từ A đến B. Nối i với j. Đi theo các chỗ được nối thì đổi được bất kỳ hai chỗ nào trong cùng một nhóm mà không ảnh hưởng tới chỗ khác.
Vậy câu trả lời là YES khi trong mỗi nhóm, số chỗ khác nhau là số chẵn: cứ hai chỗ một thì xóa được hết.
''', ['3\n5 2 2\n01101\n5 2 3\n01101\n4 4 4\n0000', '1\n1 1 1\n0'], lambda r: _nhieu(r, 3, _am), _am2,
    an=[('2\n6 3 3\n000111\n6 3 3\n100011', 'Mỗi lần phải đổi đúng ba ấm.'), ('2\n4 2 4\n1111\n4 4 4\n0111', 'Mọi ấm đã bật sẵn.')],
    lon=[('50\n' + '\n'.join(f"100 {(a := [1, 100, 50, 7, 33][i % 5])} {min(100, a + [99, 0, 0, 0, 30][i % 5])}\n{(i + 1) * 0x9E3779B97F4A7C15F39CC0605CEDC834 % 2 ** 100:0100b}" for i in range(50)), 'T và N lớn nhất.'), ('3\n100 50 50\n' + '0' * 50 + '1' * 50 + '\n100 20 20\n' + '0' * 60 + '1' * 40 + '\n100 1 100\n' + '01' * 50, 'Đổi nhiều ấm cùng lúc.')],
    ten={'N': '[int(x[0]) for x in dong[1::2]]', 'A': '[int(x[1]) for x in dong[1::2]]', 'B': '[int(x[2]) for x in dong[1::2]]'})


def _tat_buoc(m):
    """Các trạng thái đi tới được từ một tầng, m là tập các đèn đang sáng."""
    for c in range(m.bit_length()):
        if m >> c & 1:
            for k in range(3):
                for bo in combinations(range(c), k):
                    yield m ^ 1 << c ^ sum(1 << x for x in bo)


@cache
def _tat_g(m):
    co = {_tat_g(x) for x in _tat_buoc(m)}
    return next(i for i in range(len(co) + 1) if i not in co)


def _tat2(t):
    kq = []
    for a in dong(t)[2::2]:
        g = [_tat_g(1 << x - 1) for x in a]
        x = 0
        for y in g:
            x ^= y
        kq.append(f'Bash {sum(_tat_g(z) == x ^ y for y, h in zip(g, a) for z in _tat_buoc(1 << h - 1))}' if x else 'Chikapu')
    return kq


bai('icpc24na-l', 5, 'Giá trị Grundy, đếm cặp theo phép XOR', '''
Tòa nhà có N tầng, tầng thứ i có A_i chiếc đèn xếp thành một hàng, đánh số từ 1 đến A_i từ trái sang phải. Lúc đầu, ở mỗi tầng chỉ có chiếc đèn ngoài cùng bên phải đang sáng.
Bash và Chikapu thay phiên nhau chơi, Bash đi trước. Mỗi lượt gồm ba việc:
Chọn một tầng.
Chọn một chiếc đèn C đang sáng ở tầng đó và tắt nó.
Chọn thêm 0, 1 hoặc 2 chiếc đèn bất kỳ ở cùng tầng, bên trái đèn C, rồi đổi trạng thái của chúng (đang sáng thì tắt, đang tắt thì bật).
Ai tắt được chiếc đèn cuối cùng làm cho cả tòa nhà tối hẳn thì thắng. Cả hai đều chơi hay nhất có thể. Ai thắng? Nếu Bash thắng, hãy đếm số cách đi lượt đầu tiên mà sau đó Bash chắc chắn thắng.
Vào: dòng đầu là số ván T. Mỗi ván gồm hai dòng: dòng đầu là số N, dòng sau gồm N số A_i.
Ra: với mỗi ván, in Bash rồi tới số cách đi lượt đầu tiên, cách nhau một dấu cách; hoặc in Chikapu.
Giới hạn: 1 ≤ T ≤ 20, N ≥ 1, tổng các số N không quá 2000, 1 ≤ A_i ≤ 10^18.
''', '''
def grundy(a):
    """Giá trị của một tầng chỉ có đèn thứ a đang sáng."""
    x = 2 * (a - 1)
    return x if x.bit_count() % 2 == 1 else x + 1

def so_cap(m, s):
    """Số cặp {p, q} với 0 <= p, q < m và p ^ q = s (s khác 0)."""
    dem = 0
    for j in range(m.bit_length()):
        if m >> j & 1:
            # Xét các số p có phần đầu giống m tới bit j, bit j bằng 0, j bit cuối tùy ý
            dau = (m >> j) ^ 1 ^ (s >> j)
            if dau < m >> j:
                dem += 2 ** j
            elif dau == m >> j:
                dem += m % 2 ** j
    return dem // 2

t = int(input())
for _ in range(t):
    n = int(input())
    a = list(map(int, input().split()))
    x = 0
    for y in a:
        x ^= grundy(y)
    if x == 0:
        print('Chikapu')
        continue
    dem = 0
    for y in a:
        # Sau lượt đi, tầng này phải có giá trị bằng can
        can = x ^ grundy(y)
        if can == 0:
            dem += 1  # chỉ tắt đèn
        elif can.bit_count() % 2 == 1:
            dem += can // 2 < y - 1  # bật thêm một đèn
        else:
            dem += so_cap(y - 1, can // 2)  # bật thêm hai đèn
    print('Bash', dem)
''', '''
Mỗi chiếc đèn đang sáng coi như một trò chơi riêng, giá trị Grundy của cả tòa nhà là XOR giá trị của mọi đèn đang sáng. Bash thắng khi XOR khác 0.
Tính thử giá trị của một đèn đang sáng ở vị trí 1, 2, 3, ...: được 1, 2, 4, 7, 8, 11, 13, 14, .... Đó là các số có số lượng bit 1 là số lẻ. Đèn ở vị trí a có giá trị 2 x (a - 1) hoặc 2 x (a - 1) + 1, chọn số nào có số lượng bit 1 lẻ.
Lượt đầu tiên ở một tầng phải làm giá trị của tầng đó đổi thành can, bằng XOR giá trị của các tầng khác. Nếu can bằng 0 thì chỉ tắt đèn. Nếu can có số lượng bit 1 lẻ thì phải bật đúng một đèn. Nếu chẵn thì phải bật hai đèn có XOR giá trị bằng can.
Trường hợp cuối trở thành đếm các cặp p, q nhỏ hơn A_i - 1 mà p ^ q = can // 2. Chia các số nhỏ hơn A_i - 1 thành nhiều nhất 60 khối theo bit, mỗi khối đếm được ngay.
''', ['3\n1\n4\n2\n5 5\n3\n6 2 3', '1\n2\n1 3'], lambda r: _nhieu(r, 3, lambda r: f"{(n := r.randint(1, 4))}\n{' '.join(str(r.randint(1, 8)) for _ in range(n))}"), _tat2,
    an=[('2\n1\n1\n2\n1 1', 'Mỗi tầng chỉ có một đèn.'), ('1\n2\n9 2', 'Có nhiều cách bật thêm hai đèn.'), ('2\n4\n1 2 3 4\n4\n5 6 7 8', 'Các tầng có số đèn liên tiếp nhau.')],
    lon=[(['3\n1000\n', R(3, 999, 1, 1000000000000000000), ' 1000000000000000000\n2\n1000000000000000000 999999999999999999\n998\n', R(4, 998, 999999999000000000, 1000000000000000000)], 'N và A_i lớn nhất.'), ('20\n' + '\n'.join(f'3\n{i * 3 + 1} {i * 5 + 40} {i * i + 99}' for i in range(20)), 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'}, ngoai=('C',))
