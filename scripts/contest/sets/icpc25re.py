"""ICPC vòng Regional (TP. Hồ Chí Minh) 2025. PyHero viết lại đề, lời giải và test.

Đề gốc có bài nhận nhiều đáp án hoặc chấm bằng hỏi đáp, bản này đổi câu hỏi để chỉ có một đáp số:
d: chọn cách điền có thứ tự từ điển nhỏ nhất. f: chỉ in xâu, không in các bước. h: chỉ in độ dài.
j: chỉ in lợi nhuận. l: cho sẵn danh sách liên kết. m: hỏi mức tăng lớn nhất khi nhân thành một ma trận.
"""
import random
from decimal import Decimal, getcontext
from fractions import Fraction
from functools import cache
from itertools import combinations, permutations, product
from math import atan2, gcd, inf

from kit import S, X, bai, dong, lam_tron

getcontext().prec = 40


def _khoang2(t):
    (n, k), h, s = dong(t)
    h = [0, *h]
    return min(max((h[v] - h[u]) * sum(s[u:v]) for u, v in zip((0, *c), (*c, n))) for c in combinations(range(1, n), k - 1))


def _khoang(r, n=None, k=None, h=20, s=9):
    n = n or r.randint(1, 8)
    k = k or r.randint(1, n)
    return f"{n} {k}\n{' '.join(map(str, sorted(r.sample(range(1, h + 1), n))))}\n{' '.join(str(r.randint(1, s)) for _ in range(n))}"


bai('icpc25re-a', 5, 'Tìm nhị phân theo đáp số', '''
Để đưa thuyền lên núi, người ta xây một dãy gồm N khoang nâng. Khoang thứ i có đáy ở độ cao H_(i - 1), đỉnh ở độ cao H_i và diện tích đáy S_i, với H_0 = 0. Lượng nước mà khoang này cần là S_i x (H_i - H_(i - 1)).
Để bớt chi phí, người ta gộp dần các khoang cho tới khi còn đúng K khoang. Mỗi lần gộp, chọn hai khoang liên tiếp và thay bằng một khoang mới: khoang mới đi từ đáy của khoang dưới tới đỉnh của khoang trên, diện tích đáy bằng tổng hai diện tích đáy.
Lượng nước của cả hệ thống là lượng nước lớn nhất mà một khoang cần. Hãy tìm cách gộp để lượng nước của hệ thống nhỏ nhất.
Vào: dòng đầu là N và K; dòng thứ hai gồm N số H_1, H_2, ..., H_N; dòng thứ ba gồm N số S_i.
Ra: lượng nước nhỏ nhất của hệ thống.
Giới hạn: 1 ≤ K ≤ N ≤ 2000, 0 < H_1 < H_2 < ... < H_N ≤ 10^6, 1 ≤ S_i ≤ 10^6.
''', '''
n, k = map(int, input().split())
h = [0] + list(map(int, input().split()))
s = list(map(int, input().split()))
khoang = [(h[i + 1] - h[i], s[i]) for i in range(n)]

def gop(m):
    """Số khoang ít nhất nếu mỗi khoang chỉ được cần không quá m nước."""
    dem, cao, day = 1, 0, 0
    for c, d in khoang:
        cao += c
        day += d
        if cao * day > m:
            dem += 1
            cao, day = c, d
    return dem

thap = max(c * d for c, d in khoang)
cao = h[n] * sum(s)
while thap < cao:
    giua = (thap + cao) // 2
    if gop(giua) <= k:
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Gộp nhiều khoang liên tiếp thì được một khoang có độ cao bằng tổng các độ cao và diện tích đáy bằng tổng các diện tích đáy, không phụ thuộc vào thứ tự gộp.
Tìm trực tiếp cách gộp tốt nhất thì khó. Hãy đổi câu hỏi: nếu mỗi khoang chỉ được cần không quá m nước thì còn lại ít nhất bao nhiêu khoang?
Câu hỏi này trả lời được bằng tham lam: đi từ dưới lên, gộp thêm khoang tiếp theo chừng nào còn không quá m, nếu quá thì mở khoang mới.
Nếu số khoang ít nhất không quá K thì m dùng được, vì tách bớt một khoang đã gộp chỉ làm lượng nước giảm. m càng lớn thì càng dễ, nên tìm nhị phân m nhỏ nhất dùng được.
''', ['4 2\n2 3 6 7\n5 1 2 4', '3 3\n1 4 6\n2 2 7'], _khoang, _khoang2,
    an=[('1 1\n5\n6', 'Chỉ có một khoang.'), ('5 1\n1 2 3 4 5\n1 1 1 1 1', 'Gộp hết thành một khoang.'), ('6 3\n1 2 3 4 5 6\n9 1 1 1 1 9', 'Hai đầu có diện tích lớn.')],
    lon=[(_khoang(random.Random(3), 2000, 40, 10 ** 6, 10 ** 6), 'N lớn nhất.'), ('2 1\n1 1000000\n1000000 1000000', 'Độ cao và diện tích lớn nhất.'), (_khoang(random.Random(4), 2000, 2000, 10 ** 6, 10 ** 6), 'K bằng N.')],
    ten={'H_1': 'dong[1][0]', 'H_N': 'dong[1][-1]', 'S_i': 'dong[2]'}, ngoai=('i', 'H_0', 'H_2', 'H_i'))


def _bang2(t):
    d = [x.split() for x in t.split('\n')]
    r, c = map(int, d[0][:2])
    son = set()
    kq = []
    o = list(product(range(r), range(c)))
    for loai, *x in d[1:]:
        i, j = int(x[0]) - 1, int(x[1]) - 1
        if loai != '?':
            son ^= {((i, j), (i + 1, j) if loai == 'N' else (i, j + 1))}
            continue
        canh = [((a, b), (a + x, b + y)) for a, b in o for x, y in ((0, 1), (1, 0)) if a + x < r and b + y < c]
        vung = {x: x for x in o}
        for _ in o:
            for u, v in canh:
                if (u, v) not in son:
                    vung[u] = vung[v] = min(vung[u], vung[v])
        if any(vung[u] == vung[v] for u, v in son):
            kq.append('LOI')
            continue
        goc = sorted(set(vung.values()))
        mau = [dict(zip(goc, m)) for m in product((0, 1), repeat=len(goc)) if m[0] == 0]
        mau = [m for m in mau if all(m[vung[u]] != m[vung[v]] for u, v in son)]
        kq.append(('DO', 'XANH')[mau[0][vung[i, j]]] if mau else 'KHONG')
    return kq


def _bang(r, h=None, c=None, q=None):
    h, c = h or r.randint(1, 3), c or r.randint(1, 3)
    if h * c == 1:
        c = 2
    canh = [f'N {i} {j}' for i in range(1, h) for j in range(1, c + 1)] + [f'D {i} {j}' for i in range(1, h + 1) for j in range(1, c)]
    mau = [[r.random() < 0.4 for _ in range(c)] for _ in range(h)]

    def khac(x):
        k, i, j = x.split()
        i, j = int(i) - 1, int(j) - 1
        return mau[i][j] != (mau[i + 1][j] if k == 'N' else mau[i][j + 1])

    def hoi():
        return f'? {r.randint(1, h)} {r.randint(1, c)}'
    ra = [x for x in canh if khac(x)]
    r.shuffle(ra)
    ra.append(hoi())
    while len(ra) < (q or r.randint(len(ra), len(ra) + 8)):
        x = [r.choice(canh) for _ in range(r.choice([1, 1, 2]))]
        ra += [*x, hoi(), *x, hoi()]
    ra = ra[:q] if q else ra
    if ra[-1][0] != '?':
        ra[-1] = hoi()
    return '\n'.join([f'{h} {c} {len(ra)}', *ra])


bai('icpc25re-b', 5, 'Tìm kiếm trên bảng, tô hai màu', '''
Cho một bảng gồm R hàng và C cột. Lúc đầu chưa có cạnh nào được sơn. Có Q lệnh thuộc ba loại:
N i j: xét cạnh chung nằm ngang giữa ô (i, j) và ô (i + 1, j) ở ngay bên dưới. Nếu cạnh chưa được sơn thì sơn nó, nếu đã được sơn thì xóa lớp sơn.
D i j: làm như vậy với cạnh chung thẳng đứng giữa ô (i, j) và ô (i, j + 1) ở ngay bên phải.
? i j: hỏi về ô (i, j) như mô tả dưới đây.
Hai ô có chung cạnh đi được sang nhau nếu cạnh chung của chúng chưa được sơn. Các ô đi được tới nhau tạo thành một vùng. Người ta muốn tô mỗi vùng một màu, đỏ hoặc xanh, sao cho hai ô có chung một cạnh đã sơn luôn khác màu nhau, và ô (1, 1) có màu đỏ.
Với mỗi câu hỏi:
- Nếu có một cạnh đã sơn mà hai ô ở hai bên thuộc cùng một vùng thì in LOI.
- Nếu không có cạnh như vậy nhưng cũng không có cách tô màu nào thì in KHONG.
- Nếu tô được thì màu của mỗi ô là duy nhất. In DO nếu ô (i, j) có màu đỏ, in XANH nếu có màu xanh.
Vào: dòng đầu là R, C và Q; Q dòng tiếp theo, mỗi dòng là một lệnh.
Ra: kết quả của mỗi câu hỏi trên một dòng.
Giới hạn: 1 ≤ R ≤ 12, 1 ≤ C ≤ 12, 1 ≤ Q ≤ 400, bảng có ít nhất hai ô, có ít nhất một câu hỏi.
''', '''
r, c, q = map(int, input().split())
son = set()

def canh_ke(i, j):
    """Các ô kề với ô (i, j) và cạnh chung đã được sơn hay chưa."""
    if i > 1:
        yield i - 1, j, ('N', i - 1, j) in son
    if i < r:
        yield i + 1, j, ('N', i, j) in son
    if j > 1:
        yield i, j - 1, ('D', i, j - 1) in son
    if j < c:
        yield i, j + 1, ('D', i, j) in son

def vung(o):
    """Mọi ô đi được tới từ ô o mà không qua cạnh đã sơn."""
    da_toi = {o}
    hang = [o]
    for i, j in hang:
        for a, b, da_son in canh_ke(i, j):
            if not da_son and (a, b) not in da_toi:
                da_toi.add((a, b))
                hang.append((a, b))
    return da_toi

def to_mau():
    """Đi khắp bảng: qua cạnh đã sơn thì đổi màu, qua cạnh chưa sơn thì giữ nguyên màu."""
    mau = {(1, 1): 0}
    hang = [(1, 1)]
    for i, j in hang:
        for a, b, da_son in canh_ke(i, j):
            m = mau[i, j] ^ da_son
            if (a, b) not in mau:
                mau[a, b] = m
                hang.append((a, b))
            elif mau[a, b] != m:
                return None
    return mau

for _ in range(q):
    loai, i, j = input().split()
    i, j = int(i), int(j)
    if loai != '?':
        son ^= {(loai, i, j)}
        continue
    mau = to_mau()
    if mau:
        print('XANH' if mau[i, j] else 'DO')
        continue
    loi = False
    con = {(a, b) for a in range(1, r + 1) for b in range(1, c + 1)}
    while con and not loi:
        nhom = vung(next(iter(con)))
        con -= nhom
        loi = any(da_son and (x, y) in nhom for a, b in nhom for x, y, da_son in canh_ke(a, b))
    print('LOI' if loi else 'KHONG')
''', '''
Bắt đầu từ ô (1, 1) có màu đỏ rồi đi khắp bảng, kể cả đi qua cạnh đã sơn. Qua cạnh chưa sơn thì hai ô cùng màu, qua cạnh đã sơn thì hai ô khác màu. Vì vậy màu của mọi ô đều bị bắt buộc.
Nếu tới một ô đã có màu mà màu bị bắt buộc lần này lại khác thì không tô được.
Khi không tô được, cần phân biệt LOI và KHONG. Tìm từng vùng bằng cách đi loang chỉ qua các cạnh chưa sơn, rồi xem có cạnh đã sơn nào nối hai ô của cùng một vùng không.
Nếu tô được thì chắc chắn không có lỗi, vì hai bên một cạnh đã sơn khác màu nhau nên không thể cùng vùng. Mỗi câu hỏi chỉ cần đi qua khoảng R x C ô.
''', ['2 3 7\nN 1 1\n? 2 1\nD 1 1\n? 1 1\n? 1 3\nD 2 1\n? 2 1', '1 2 3\nD 1 1\n? 1 1\n? 1 2'], _bang, _bang2,
    an=[('1 2 1\n? 1 2', 'Chưa có cạnh nào được sơn.'), ('2 1 5\n? 2 1\nN 1 1\n? 2 1\nN 1 1\n? 2 1', 'Sơn rồi lại xóa.'), ('2 2 6\nN 1 1\nN 1 2\nD 1 1\n? 1 1\nD 2 1\n? 2 2', 'Có ba vùng đôi một kề nhau.'), ('3 3 5\nN 1 2\nD 2 1\nD 2 2\nN 2 2\n? 2 2', 'Ô ở giữa bị ngăn cách với các ô còn lại.')],
    lon=[(_bang(random.Random(3), 12, 12, 400), 'R, C và Q lớn nhất.'), (_bang(random.Random(5), 1, 12, 60), 'Bảng chỉ có một hàng.'), (_bang(random.Random(6), 12, 1, 60), 'Bảng chỉ có một cột.')], ngoai=('i', 'j'))


def _cat2(t):
    d = [x.split() for x in t.split('\n')]
    w, h = map(int, d[0][:2])
    con = set(product(range(w), range(h)))
    kq = []
    for x, y, a, b in d[1:]:
        x, y = int(x), int(y)
        lay = {(i, j) for i, j in con if (i < x if a == 'L' else i >= x) and (j < y if b == 'D' else j >= y)}
        con -= lay
        kq.append(len(lay))
    return kq


def _cat(r, w=None, h=None, q=None):
    w, h, q = w or r.randint(1, 7), h or r.randint(1, 7), q or r.randint(1, 6)
    return '\n'.join([f'{w} {h} {q}', *(f"{r.randint(0, w)} {r.randint(0, h)} {r.choice('LR')} {r.choice('UD')}" for _ in range(q))])


def _cat_mep(r, w, h, q):
    """Mỗi lần chỉ cắt một miếng nhỏ ở góc nên bánh còn lại rất lâu."""
    ra = [f'{w} {h} {q}']
    for i in range(q):
        a, b = r.choice('LR'), r.choice('UD')
        x, y = (i + 1) * w // (3 * q), (q - i) * h // (3 * q)
        ra.append(f"{x if a == 'L' else w - x} {y if b == 'D' else h - y} {a} {b}")
    return '\n'.join(ra)


bai('icpc25re-c', 5, 'Chia mặt phẳng thành các dải', '''
Một cái bánh hình chữ nhật nằm trên mặt phẳng tọa độ, góc dưới bên trái ở điểm (0, 0), góc trên bên phải ở điểm (W, H).
Có Q người bạn lần lượt tới xin bánh. Người thứ i chỉ vào điểm (X_i, Y_i) rồi yêu cầu cắt hai nhát thẳng từ điểm đó: một nhát đi ngang sang trái (L) hoặc sang phải (R), một nhát đi lên trên (U) hoặc xuống dưới (D). Người đó được nhận toàn bộ phần bánh còn lại nằm trong góc vuông tạo bởi hai nhát cắt.
Ví dụ với R và U, người đó nhận mọi phần bánh có tọa độ x từ X_i trở lên và tọa độ y từ Y_i trở lên mà chưa ai lấy.
Hãy tính diện tích phần bánh mà mỗi người nhận được.
Vào: dòng đầu là W, H và Q; Q dòng tiếp theo, mỗi dòng gồm X_i, Y_i, một chữ L hoặc R, và một chữ U hoặc D.
Ra: gồm Q dòng, mỗi dòng là diện tích một người nhận được.
Giới hạn: 1 ≤ W ≤ 10^9, 1 ≤ H ≤ 10^9, 1 ≤ Q ≤ 500, 0 ≤ X_i ≤ W, 0 ≤ Y_i ≤ H.
''', '''
w, h, q = map(int, input().split())
yeu_cau = []
for _ in range(q):
    x, y, ngang, doc = input().split()
    yeu_cau.append((int(x), int(y), ngang, doc))

# Chia bánh thành các dải thẳng đứng. Trong mỗi dải, phần bánh còn lại luôn là một đoạn liền
moc = sorted({0, w} | {x for x, _, _, _ in yeu_cau})
rong = [v - u for u, v in zip(moc, moc[1:])]
duoi = [0] * len(rong)
tren = [h] * len(rong)
so = {x: i for i, x in enumerate(moc)}

for x, y, ngang, doc in yeu_cau:
    dai = range(so[x]) if ngang == 'L' else range(so[x], len(rong))
    nhan = 0
    for i in dai:
        # Chỗ cắt nằm ngoài phần bánh còn lại thì kéo về mép
        cat = min(max(y, duoi[i]), tren[i])
        if doc == 'U':
            nhan += (tren[i] - cat) * rong[i]
            tren[i] = cat
        else:
            nhan += (cat - duoi[i]) * rong[i]
            duoi[i] = cat
    print(nhan)
''', '''
Sau vài lần cắt, phần bánh còn lại có hình bậc thang ở cả bốn góc, rất khó tính trực tiếp.
Hãy kẻ các đường thẳng đứng qua mọi X_i. Trong mỗi dải giữa hai đường, mỗi lần cắt lấy đi toàn bộ phần phía trên hoặc phía dưới một độ cao. Vì vậy phần còn lại trong mỗi dải luôn là một hình chữ nhật, chỉ cần nhớ mép dưới và mép trên.
Với mỗi người, xét các dải nằm bên trái hoặc bên phải X_i. Diện tích nhận được ở mỗi dải là phần bị lấy đi nhân với bề rộng của dải.
Nếu Y_i nằm ngoài phần còn lại của dải thì lấy hết hoặc không lấy được gì, xử lý bằng cách kéo Y_i về mép gần nhất. Tổng cộng khoảng Q x Q bước.
''', ['10 5 3\n6 2 R U\n8 4 L D\n3 0 L U', '4 4 3\n2 2 L D\n2 2 R U\n0 0 R U'], _cat, _cat2,
    an=[('3 2 1\n1 1 L U', 'Chỉ có một người xin bánh.'), ('1 1 2\n0 0 R U\n0 0 R U', 'Người đầu tiên lấy hết bánh.'), ('6 6 2\n0 3 L U\n6 6 R U', 'Góc vuông không chứa phần bánh nào.'), ('5 5 5\n2 2 L D\n3 3 R U\n2 4 L U\n4 2 R D\n0 0 R U', 'Cắt cả bốn góc rồi lấy phần ở giữa.')],
    lon=[(_cat(random.Random(3), 10 ** 9, 10 ** 9, 500), 'W, H và Q lớn nhất.'), (_cat_mep(random.Random(4), 10 ** 9, 10 ** 9, 140), 'Bánh còn lại rất lâu.'), ('1000000000 1000000000 4\n0 1000000000 L U\n1000000000 0 R D\n1000000000 1000000000 L D\n0 0 R U', 'Các điểm nằm ở góc bánh.')],
    ten={'X_i': '[int(x[0]) for x in dong[1:]]', 'Y_i': '[int(x[1]) for x in dong[1:]]'}, ngoai=('i', 'x', 'y'))


def _luoi2(t):
    r, c, k = dong(t)[0]
    a = [[i * c + j + 1 for j in range(c)] for i in range(r)]
    doan = [x[j:j + k] for x in a for j in range(c - k + 1)] + [[a[i + x][j] for x in range(k)] for i in range(r - k + 1) for j in range(c)]
    # Mọi đoạn đều chia hết nên không cách điền nào tốt hơn, và đây là cách điền nhỏ nhất theo thứ tự từ điển
    assert all(sum(x) % k == 0 for x in doan)
    return [len(doan), *a]


bai('icpc25re-d', 4, 'Suy luận, tổng của các số cách đều', '''
Cho một bảng gồm R hàng và C cột, cần điền các số từ 1 đến R x C vào bảng, mỗi ô một số, mỗi số dùng đúng một lần.
Cho số lẻ K. Một đoạn gồm K ô liên tiếp trên cùng một hàng hoặc trên cùng một cột được gọi là đẹp nếu tổng các số trong đoạn chia hết cho K.
Hãy tìm cách điền có nhiều đoạn đẹp nhất. Đề gốc nhận mọi cách tốt nhất. Bản này yêu cầu chọn cách sau: đọc các số trong bảng theo từng hàng từ trên xuống dưới, mỗi hàng từ trái sang phải, thì số đầu tiên phải nhỏ nhất, nếu bằng nhau thì số thứ hai phải nhỏ nhất, cứ như vậy.
Vào: một dòng gồm R, C và K.
Ra: dòng đầu là số đoạn đẹp của cách điền tìm được; R dòng tiếp theo, mỗi dòng gồm C số là một hàng của bảng.
Giới hạn: 3 ≤ R ≤ 25, 3 ≤ C ≤ 25, 3 ≤ K ≤ R, K ≤ C, K là số lẻ.
''', '''
r, c, k = map(int, input().split())
print(r * (c - k + 1) + c * (r - k + 1))
for i in range(r):
    print(*range(i * c + 1, (i + 1) * c + 1))
''', '''
Hãy thử cách điền đơn giản nhất: 1, 2, 3, ... lần lượt theo từng hàng.
K số liên tiếp trên một hàng là K số nguyên liên tiếp. Vì K lẻ nên có số đứng chính giữa, và tổng bằng K nhân với số đó, luôn chia hết cho K.
K số liên tiếp trên một cột thì cách đều nhau C đơn vị. Tổng cũng bằng K nhân với số đứng chính giữa.
Vậy mọi đoạn đều đẹp, không thể có cách nào tốt hơn. Cách điền này cũng là cách nhỏ nhất theo thứ tự yêu cầu. Mỗi hàng có C - K + 1 đoạn, mỗi cột có R - K + 1 đoạn.
''', ['3 4 3', '5 6 5'], lambda r: f"{(a := r.randint(3, 9))} {(b := r.randint(3, 9))} {r.randrange(3, min(a, b) + 1, 2)}", _luoi2,
    an=[('3 3 3', 'Bảng nhỏ nhất.'), ('3 9 3', 'Bảng thấp và rộng.'), ('7 4 3', 'Số hàng nhiều hơn số cột.')],
    lon=[('25 25 25', 'R, C và K lớn nhất.'), ('25 25 3', 'K nhỏ nhất.'), ('24 25 11', 'R chẵn và C lẻ.')])


def _thu_phi2(t):
    d = dong(t)
    n, m = d[0]
    a, canh = d[1], d[2:]
    for k in range(m + 1):
        for tram in combinations(range(m), k):
            nhom = list(range(n))
            for _ in range(n):
                for i, (u, v) in enumerate(canh):
                    if i not in tram:
                        nhom[u - 1] = nhom[v - 1] = min(nhom[u - 1], nhom[v - 1])
            if all(nhom[u] != nhom[v] or (a[u], a[v]) not in {(1, 2), (2, 3), (3, 4), (4, 1), (2, 1), (3, 2), (4, 3), (1, 4)} for u in range(n) for v in range(n)):
                return k


def _thu_phi(r, n=None, m=None):
    n = n or r.randint(4, 6)
    m = m or r.randint(n - 1, n + 2)
    a = [1, 2, 3, 4, *(r.randint(1, 4) for _ in range(n - 4))]
    r.shuffle(a)
    canh = [(r.randint(1, i - 1), i) for i in range(2, n + 1)] + [(r.randint(1, n), r.randint(1, n)) for _ in range(m - n + 1)]
    r.shuffle(canh)
    return '\n'.join([f'{n} {m}', ' '.join(map(str, a)), *(f'{u} {v}' for u, v in canh)])


bai('icpc25re-e', 4, 'Suy luận, duyệt các cạnh', '''
Một thành phố có 4 quận, đánh số từ 1 đến 4. Các quận được chia thành N phường, phường thứ i thuộc quận A_i, quận nào cũng có ít nhất một phường.
Thành phố có M con đường hai chiều, mỗi con đường nối hai phường. Có thể có nhiều con đường nối cùng một cặp phường, và có thể có con đường nối một phường với chính nó. Giữa hai phường bất kỳ luôn có đường đi.
Bốn cặp quận hay bị kẹt xe là: 1 và 2, 2 và 3, 3 và 4, 4 và 1. Người ta muốn đặt trạm thu phí trên một số con đường sao cho mọi đường đi từ một phường của quận này tới một phường của quận kia trong cùng một cặp hay kẹt xe đều đi qua ít nhất một con đường có trạm.
Hãy tìm số con đường ít nhất cần đặt trạm.
Vào: dòng đầu là N và M; dòng thứ hai gồm N số A_i; M dòng tiếp theo, mỗi dòng là hai phường ở hai đầu của một con đường.
Ra: số con đường ít nhất cần đặt trạm.
Giới hạn: 4 ≤ N ≤ 1000, N - 1 ≤ M ≤ 3000, 1 ≤ A_i ≤ 4.
''', '''
n, m = map(int, input().split())
quan = [0] + list(map(int, input().split()))
dem = 0
for _ in range(m):
    u, v = map(int, input().split())
    # Hai quận chẵn lẻ khác nhau thì luôn là một cặp hay kẹt xe
    if (quan[u] + quan[v]) % 2 == 1:
        dem += 1
print(dem)
''', '''
Bài toán trông giống bài tìm lát cắt nhỏ nhất, nhưng hãy để ý là phường nào cũng thuộc một quận.
Cặp quận hay kẹt xe luôn gồm một quận số lẻ và một quận số chẵn. Ngược lại, một quận số lẻ và một quận số chẵn bất kỳ luôn là một cặp hay kẹt xe.
Con đường nối trực tiếp một phường quận lẻ với một phường quận chẵn đã là một đường đi giữa hai quận hay kẹt xe, nên bắt buộc phải có trạm.
Đặt trạm trên tất cả các con đường như vậy là đủ: đi từ quận lẻ sang quận chẵn thì phải có lúc đi qua một con đường nối phường quận lẻ với phường quận chẵn. Vậy chỉ cần đếm.
''', ['5 5\n1 2 3 4 3\n1 3\n3 5\n5 4\n4 2\n1 5', '4 4\n1 2 3 4\n1 2\n2 3\n3 4\n4 1'], _thu_phi, _thu_phi2,
    an=[('4 3\n1 3 2 4\n1 2\n2 3\n3 4', 'Ít phường và ít đường nhất.'), ('4 6\n4 3 2 1\n1 1\n1 3\n3 1\n3 4\n4 2\n2 2', 'Có đường nối một phường với chính nó, có hai đường trùng nhau.')],
    lon=[(_thu_phi(random.Random(3), 1000, 3000), 'N và M lớn nhất.'), (_thu_phi(random.Random(4), 1000, 999), 'M nhỏ nhất.')], ten={'A_i': 'dong[1]'}, ngoai=('i',))


def _nen2(t):
    s = t.split('\n')[1]
    n = len(s)

    @cache
    def con(i, j):
        """Đoạn từ i tới trước j biến được thành những chữ cái nào."""
        if j - i == 1:
            return frozenset(s[i])
        return frozenset({'A': 'B', 'B': 'A'}[c] for k in range(i + 1, j) for c in con(i, k) & con(k, j))
    tot = [''] * (n + 1)
    for i in range(n - 1, -1, -1):
        tot[i] = min(c + tot[j] for j in range(i + 1, n + 1) for c in con(i, j))
    return tot[0]


def _nen(r):
    n = r.randint(1, 9)
    s = ''.join('AB'[(i + r.randint(0, 1) * (r.random() < 0.4)) % 2] for i in range(n))
    if r.random() < 0.3:
        s = r.choice(['BA' * r.randint(0, 3) + x + 'AB' * r.randint(0, 3) for x in ('BBB', 'BAAB', 'AAA', 'ABBA', 'BB')])
    return f'{len(s)}\n{s}'


bai('icpc25re-f', 5, 'Đại lượng không đổi, tìm quy luật', '''
Cho một xâu chỉ gồm các chữ A và B. Mỗi lần nén, chọn hai chữ giống nhau đứng cạnh nhau rồi thay cả hai bằng một chữ còn lại: AA thành B, BB thành A. Có thể nén bao nhiêu lần cũng được, kể cả không lần nào.
Trong mọi xâu có thể nhận được, kể cả xâu ban đầu, hãy tìm xâu đứng đầu theo thứ tự từ điển. Theo thứ tự này thì A đứng trước AA, AA đứng trước AB, AB đứng trước B.
Ví dụ BAA nén thành BB, rồi nén thành A.
Đề gốc yêu cầu in cả các bước nén, bản này chỉ yêu cầu in xâu tìm được.
Vào: dòng đầu là số N, dòng thứ hai là xâu gồm N chữ A hoặc B.
Ra: xâu tìm được.
Giới hạn: 1 ≤ N ≤ 3000.
''', '''
n = int(input())
s = input()
# Các cặp chữ giống nhau đứng cạnh nhau
cap = [x for x, y in zip(s, s[1:]) if x == y]
# Coi A là 1, B là 2 thì mỗi lần nén không làm đổi số dư của tổng khi chia cho 3
du = (s.count('A') + 2 * s.count('B')) % 3
if not cap:
    print(s)
elif du == 1:
    print('A')
elif du == 2:
    print('AA')
elif s[0] == s[-1] == 'B' and (cap == ['A'] or cap == ['B', 'B'] and 'BBB' in s):
    # Chỉ có một chỗ nén được, nén xong lại ra một xâu cùng dạng
    print('AB')
else:
    print('AAA')
''', '''
Coi A là số 1 và B là số 2. AA có tổng 2, bằng B. BB có tổng 4, chia 3 dư 1, bằng A. Vậy số dư của tổng khi chia cho 3 không bao giờ thay đổi.
Nếu không có hai chữ giống nhau đứng cạnh nhau thì không nén được, đáp số là chính xâu đã cho.
Nếu số dư là 1 thì xâu tốt nhất có thể mong đợi là A, số dư là 2 thì là AA, số dư là 0 thì là AAA. Hãy viết một chương trình thử mọi cách nén với các xâu ngắn để xem khi nào không đạt được.
Kết quả thử cho thấy chỉ có một ngoại lệ, khi số dư là 0: xâu bắt đầu và kết thúc bằng B, các chữ xen kẽ nhau, trừ đúng một chỗ có AA hoặc đúng một chỗ có BBB. Mỗi cách nén một xâu như vậy lại cho một xâu cùng dạng, cho tới khi chỉ còn AB hoặc BA. Khi đó đáp số là AB.
''', ['5\nBBABA', '4\nBAAB'], _nen, _nen2,
    an=[('1\nB', 'Xâu chỉ có một chữ.'), ('6\nBABABA', 'Không nén được.'), ('3\nBBB', 'Chỉ nén được thành AB hoặc BA.'), ('3\nAAA', 'Xâu đã là tốt nhất.'), ('7\nBABBBAB', 'Có đúng một chỗ BBB.'), ('5\nBBABB', 'Có hai chỗ BB.'), ('6\nABAABB', 'Bắt đầu bằng A.'), ('8\nBAABABBA', 'Kết thúc bằng A.')],
    lon=[(['3000\n', S(3, 3000, 'AB')], 'N lớn nhất.'), (['3000\n', X(749, 'BA'), 'BAAB', X(749, 'AB')], 'Chỉ có một chỗ AA trong một xâu rất dài.'), (['2999\n', X(600, 'BA'), 'BBB', X(898, 'AB')], 'Chỉ có một chỗ BBB.'), (['3000\n', X(1500, 'AB')], 'Các chữ xen kẽ nhau.')])


def _danh_boss2(t):
    @cache
    def gioi_han(y):
        return sum(y // k for k in range(1, y + 1))

    @cache
    def thang(n, x):
        return any(y == n or not thang(n - y, gioi_han(y)) for y in range(1, min(n, x) + 1))
    return ['TRUOC' if thang(n, x) else 'SAU' for n, x in dong(t)[1:]]


bai('icpc25re-g', 5, 'Trò chơi, quy hoạch động', '''
Hai bạn cùng đánh một con quái vật có N điểm máu, và thay nhau ra đòn. Ai ra đòn cuối cùng, làm quái vật còn 0 điểm máu, thì được nhận thưởng.
Quái vật có một mức chịu đòn, lúc đầu là X. Mỗi đòn phải lấy đi một số nguyên điểm máu, ít nhất là 1 và nhiều nhất bằng mức chịu đòn hiện tại. Bạn tới lượt được tự chọn số này, nhưng không được lớn hơn số máu còn lại.
Sau mỗi đòn lấy đi y điểm máu, mức chịu đòn trở thành y // 1 + y // 2 + ... + y // y, trong đó // là phép chia lấy phần nguyên. Ví dụ sau đòn lấy đi 3 điểm, mức chịu đòn là 3 + 1 + 1 = 5.
Cả hai đều chơi tốt nhất. Hỏi bạn đi trước hay bạn đi sau chắc chắn được nhận thưởng?
Vào: dòng đầu là số ván chơi T; T dòng tiếp theo, mỗi dòng gồm N và X.
Ra: với mỗi ván, in TRUOC nếu bạn đi trước thắng, in SAU nếu bạn đi sau thắng.
Giới hạn: 1 ≤ T ≤ 200, 1 ≤ X ≤ N ≤ 20000.
''', '''
t = int(input())
van = [tuple(map(int, input().split())) for _ in range(t)]
lon = max(n for n, x in van)

# muc[y]: mức chịu đòn sau một đòn lấy đi y điểm, bằng tổng số ước của các số từ 1 đến y
muc = [0] * (lon + 1)
for i in range(1, lon + 1):
    for j in range(i, lon + 1, i):
        muc[j] += 1
for y in range(1, lon + 1):
    muc[y] += muc[y - 1]

# it[n]: khi quái vật còn n điểm máu, đòn nhỏ nhất giúp bạn tới lượt chắc chắn thắng
it = [10 ** 9] * (lon + 1)
for n in range(1, lon + 1):
    y = 1
    # Bạn kia thắng nếu mức chịu đòn mới đủ cho đòn mà bạn ấy cần
    while muc[y] >= it[n - y]:
        y += 1
    it[n] = y

for n, x in van:
    print('TRUOC' if x >= it[n] else 'SAU')
''', '''
Trạng thái gồm số máu n và mức chịu đòn x. Mức chịu đòn càng lớn thì bạn tới lượt càng có nhiều lựa chọn, nên chỉ cần biết với mỗi n thì mức chịu đòn ít nhất phải là bao nhiêu mới thắng.
Gọi it[n] là đòn nhỏ nhất giúp thắng khi còn n điểm máu. Bạn tới lượt thắng khi và chỉ khi x ≥ it[n].
Lấy đi y điểm là đòn thắng nếu bạn kia không thắng được: mức chịu đòn mới nhỏ hơn it[n - y]. Nếu y = n thì thắng ngay, nên đặt it[0] là một số rất lớn. Thử y từ 1 trở lên cho tới khi gặp đòn thắng.
Tổng y // 1 + y // 2 + ... + y // y chính là tổng số ước của các số từ 1 đến y, tính sẵn cho mọi y bằng cách sàng. Với hầu hết n thì it[n] rất nhỏ nên vòng lặp chạy nhanh.
''', ['3\n5 2\n6 1\n4 3', '2\n9 2\n12 12'], lambda r: '\n'.join([str(t := r.randint(1, 4)), *(f'{(n := r.randint(1, 22))} {r.randint(1, r.choice([min(n, 4), n]))}' for _ in range(t))]), _danh_boss2,
    an=[('1\n7 2', 'Chỉ có một ván.'), ('2\n1 1\n2 1', 'Mỗi đòn chỉ lấy đi được một điểm.'), ('6\n8 1\n8 2\n8 3\n8 5\n8 7\n8 8', 'Nhiều mức chịu đòn khác nhau.')],
    lon=[('200\n20000 20000\n' + '\n'.join(f'{20000 - i * i // 2} {i % 9 + 1}' for i in range(199)), 'T và N lớn nhất.'), ('200\n' + '\n'.join(f'{i} {min(i, i % 23 + 1)}' for i in range(1, 201)), 'Nhiều ván nhỏ.')],
    ten={'N': '[x[0] for x in dong[1:]]', 'X': '[x[1] for x in dong[1:]]'}, ngoai=('y',))


def _duong_loi2(t):
    d = dong(t)[1:]
    kc = [[(Decimal((a - c) ** 2 + (b - e) ** 2)).sqrt() for c, e in d] for a, b in d]
    return lam_tron(Fraction(min(sum(kc[u][v] for u, v in zip(p, p[1:])) for p in permutations(range(len(d))) if p[0] < p[-1])), 3)


def _bao_loi(p):
    p = sorted(set(p))
    ra = []
    for q in (p, p[::-1]):
        nua = []
        for x in q:
            while len(nua) > 1 and (nua[-1][0] - nua[-2][0]) * (x[1] - nua[-2][1]) - (nua[-1][1] - nua[-2][1]) * (x[0] - nua[-2][0]) <= 0:
                nua.pop()
            nua.append(x)
        ra += nua[:-1]
    return ra


def _duong_loi(r):
    while True:
        p = _bao_loi([(r.randint(0, 9), r.randint(0, r.choice([2, 9]))) for _ in range(r.randint(4, 14))])
        if 3 <= len(p) <= 7:
            k = r.randrange(len(p))
            return '\n'.join([str(len(p)), *(f'{x} {y}' for x, y in p[k:] + p[:k])])


def _da_giac_lon(r, n, lon, nhan):
    huong = [(x, y) for x in range(-lon, lon + 1) for y in range(lon + 1) if gcd(x, y) == 1 and (y > 0 or x > 0)]
    canh = sorted(r.sample(huong, n // 2), key=lambda v: atan2(v[1], v[0]))
    canh = [(x * k, y * k) for x, y in canh for k in [r.randint(1, nhan)]]
    canh += [(-x, -y) for x, y in canh]
    p = [(0, 0)]
    for x, y in canh[:-1]:
        p.append((p[-1][0] + x, p[-1][1] + y))
    a, b = min(x for x, _ in p), min(y for _, y in p)
    return '\n'.join([str(n), *(f'{x - a} {y - b}' for x, y in p)])


bai('icpc25re-h', 5, 'Hình học, quy hoạch động trên đoạn', '''
Cho N điểm là các đỉnh của một đa giác lồi, liệt kê theo thứ tự ngược chiều kim đồng hồ. Không có ba đỉnh liên tiếp nào thẳng hàng.
Bình muốn đi qua mỗi đỉnh đúng một lần, bắt đầu từ đỉnh nào cũng được và kết thúc ở đỉnh nào cũng được. Từ một đỉnh, Bình đi thẳng tới đỉnh tiếp theo.
Hãy tìm độ dài ngắn nhất của đường đi. Đề gốc yêu cầu in thứ tự các đỉnh, bản này chỉ yêu cầu in độ dài.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai tọa độ x_i và y_i của một đỉnh.
Ra: độ dài ngắn nhất, làm tròn tới 3 chữ số thập phân.
Giới hạn: 3 ≤ N ≤ 200, 0 ≤ x_i ≤ 10000, 0 ≤ y_i ≤ 10000.
''', '''
from math import dist

n = int(input())
d = [tuple(map(int, input().split())) for _ in range(n)]
canh = [dist(d[i], d[(i + 1) % n]) for i in range(n)]

# Xét các đỉnh i, i + 1, ... liên tiếp nhau trên đa giác, số đỉnh tăng dần
# trai[i], phai[i]: đường ngắn nhất đi qua hết các đỉnh này và đang đứng ở đỉnh đầu hoặc đỉnh cuối
trai = [0.0] * n
phai = [0.0] * n
for k in range(1, n):
    moi_trai, moi_phai = [], []
    for i in range(n):
        sau = (i + 1) % n
        cuoi = (i + k) % n
        cheo = dist(d[i], d[cuoi])
        moi_trai.append(min(trai[sau] + canh[i], phai[sau] + cheo))
        moi_phai.append(min(trai[i] + cheo, phai[i] + canh[cuoi - 1]))
    trai, phai = moi_trai, moi_phai
print(f'{min(trai + phai):.3f}')
''', '''
Đường đi ngắn nhất không bao giờ tự cắt: nếu hai đoạn cắt nhau thì đổi cách nối bốn đầu mút sẽ được đường ngắn hơn.
Từ đỉnh bắt đầu, nếu Bình đi thẳng tới một đỉnh không kề thì các đỉnh còn lại bị chia thành hai phía, và không thể đi hết cả hai phía mà không cắt đoạn vừa đi. Vì vậy lúc nào các đỉnh đã đi qua cũng nằm liên tiếp nhau trên đa giác.
Bình luôn đứng ở một trong hai đầu của dãy đỉnh đã đi qua. Bước tiếp theo là sang đỉnh kề với đầu này hoặc đỉnh kề với đầu kia.
Quy hoạch động theo số đỉnh đã đi qua: với mỗi dãy đỉnh liên tiếp, giữ độ dài ngắn nhất khi đang đứng ở đầu trái và khi đang đứng ở đầu phải. Có khoảng N x N dãy đỉnh.
''', ['5\n0 0\n4 0\n5 2\n2 4\n0 3', '3\n0 0\n7 0\n0 1'], _duong_loi, _duong_loi2,
    an=[('4\n0 0\n9 0\n9 1\n0 1', 'Hình chữ nhật dẹt.'), ('6\n2 0\n4 0\n6 1\n4 2\n2 2\n0 1', 'Hình lục giác.')],
    lon=[(_da_giac_lon(random.Random(3), 200, 15, 9), 'N lớn nhất.'), ('4\n0 0\n10000 0\n10000 10000\n0 10000', 'Tọa độ lớn nhất.'), (_da_giac_lon(random.Random(5), 120, 40, 2), 'Nhiều đỉnh, các cạnh dài ngắn khác nhau.')],
    ten={'x_i': '[x[0] for x in dong[1:]]', 'y_i': '[x[1] for x in dong[1:]]'}, ngoai=('i',))


def _nghich2(t):
    (n, k), c = dong(t)
    ds = [x for x in sorted(set(permutations(c))) if x >= tuple(c)]
    assert len(ds) > k
    return sum(x > y for a in ds[:k + 1] for x, y in combinations(a, 2))


def _nghich(r):
    n = r.randint(1, 6)
    c = [r.randint(1, r.choice([2, n])) for _ in range(n)]
    c = [min(x, n) for x in c]
    con = sum(x > tuple(c) for x in set(permutations(c)))
    return f"{n} {r.randint(0, r.choice([con, min(con, 5)]))}\n{' '.join(map(str, c))}"


bai('icpc25re-i', 5, 'Hoán vị kế tiếp, nghịch thế', '''
Thầy Hành viết lên bảng một dãy gồm N số, trong đó không có giá trị nào xuất hiện quá 10 lần. Sau đó K bạn lần lượt lên bảng. Mỗi bạn viết một dãy mới bằng cách đổi chỗ các số của dãy ngay trước đó, sao cho dãy mới đứng ngay sau dãy trước đó theo thứ tự từ điển.
Nói cách khác, trong mọi cách xếp lại các số mà cho dãy lớn hơn dãy trước đó, bạn ấy viết dãy nhỏ nhất. Khi so sánh hai dãy, xét số đầu tiên khác nhau. Dữ liệu bảo đảm bạn nào cũng viết được.
Một nghịch thế của một dãy là một cặp vị trí mà số đứng trước lớn hơn số đứng sau. Hãy tính tổng số nghịch thế của tất cả K + 1 dãy trên bảng.
Vào: dòng đầu là N và K; dòng thứ hai gồm N số C_i của dãy đầu tiên.
Ra: tổng số nghịch thế.
Giới hạn: 1 ≤ N ≤ 500, 0 ≤ K ≤ 10000, 1 ≤ C_i ≤ N.
''', '''
from bisect import bisect_left, bisect_right

n, k = map(int, input().split())
c = list(map(int, input().split()))
nghich = sum(x > y for i, x in enumerate(c) for y in c[i + 1:])
tong = nghich
for _ in range(k):
    # Tìm đoạn cuối dài nhất không tăng, x là số đứng ngay trước đoạn đó
    i = n - 2
    while c[i] >= c[i + 1]:
        i -= 1
    x = c[i]
    duoi = c[i + 1:]
    # Bớt các nghịch thế nằm trong đoạn từ x tới cuối dãy
    dau = 0
    for j in range(1, len(duoi)):
        if duoi[j] != duoi[j - 1]:
            dau = j
        nghich -= dau
    duoi.reverse()
    nghich -= bisect_left(duoi, x)
    # Đổi chỗ x với số nhỏ nhất lớn hơn x, phần còn lại xếp tăng dần
    j = bisect_right(duoi, x)
    c[i], duoi[j] = duoi[j], x
    c[i + 1:] = duoi
    nghich += bisect_left(duoi, c[i])
    tong += nghich
print(tong)
''', '''
Muốn có dãy kế tiếp: từ cuối dãy, tìm đoạn dài nhất không tăng. Số x đứng ngay trước đoạn đó được đổi chỗ với số nhỏ nhất trong đoạn mà lớn hơn x, rồi xếp phần sau tăng dần.
Đếm lại nghịch thế của cả dãy sau mỗi bước thì mất N x N phép so sánh, nhân với K sẽ quá lâu.
Phần đầu của dãy không thay đổi, và tập các số ở phần sau cũng không thay đổi. Vì vậy chỉ những nghịch thế nằm trọn trong phần sau, tính cả x, mới thay đổi.
Trừ đi số nghịch thế cũ của phần sau rồi cộng số nghịch thế mới. Sau khi xếp tăng dần thì chỉ còn các nghịch thế với số đứng đầu. Các số ít trùng nhau nên trung bình phần sau chỉ dài vài số.
''', ['5 3\n3 1 4 2 1', '4 0\n4 3 2 1'], _nghich, _nghich2,
    an=[('1 0\n1', 'Dãy chỉ có một số.'), ('3 5\n1 2 3', 'Viết hết mọi cách xếp.'), ('6 4\n2 2 5 5 3 3', 'Có nhiều số trùng nhau.'), ('6 1\n1 6 5 4 3 2', 'Phần thay đổi rất dài.')],
    lon=[('500 10000\n' + ' '.join(str(i * 7 % 50 + 1) for i in range(500)), 'N và K lớn nhất.'), ('500 10000\n' + ' '.join(map(str, [1, *range(500, 1, -1)])), 'Bắt đầu với phần thay đổi dài nhất.')], ngoai=('i',))


def _nong2(t):
    d = dong(t)
    m, k, a, b = d[0]
    c = [d[1 + s * m:1 + s * m + m] for s in range(3)]
    w1, w3 = d[-2:]
    chon = [(x, 0, z) for x in range(k + 1) for z in range(k + 1)] + [(0, y, 0) for y in range(1, k + 1)]
    tot = [-inf] * (2 * m + 1)
    for cach in product(chon, repeat=m):
        x1 = [sum(x[0] == j for x in cach) for j in range(1, k + 1)]
        x3 = [sum(x[2] == j for x in cach) for j in range(1, k + 1)]
        if sum(x1) <= a and sum(x3) <= b:
            loi = sum(c[s][i][x[s] - 1] for i, x in enumerate(cach) for s in range(3) if x[s])
            loi -= sum(x * x * w for x, w in zip(x1, w1)) + sum(x * x * w for x, w in zip(x3, w3))
            p = sum(y > 0 for x in cach for y in x)
            tot[p] = max(tot[p], loi)
    return ['KHONG' if x == -inf else x for x in tot[1:]]


def _nong(r, m=None, k=None, a=None, b=None, lon=20, nang=6):
    m, k = m or r.randint(1, 3), k or r.randint(1, 2)
    a, b = a or r.randint(1, m), b or r.randint(1, m)
    ra = [f'{m} {k} {a} {b}']
    ra += [' '.join(str(r.randint(1, lon)) for _ in range(k)) for _ in range(3 * m)]
    ra += [' '.join(str(r.randint(1, nang)) for _ in range(k)) for _ in range(2)]
    return '\n'.join(ra)


bai('icpc25re-j', 5, 'Luồng cực đại chi phí nhỏ nhất', '''
Một hợp tác xã có M hộ và K loại cây trồng. Một năm có ba vụ: vụ xuân là vụ 1, vụ hè thu là vụ 2, vụ đông là vụ 3. Trong mỗi vụ, mỗi hộ trồng nhiều nhất một loại cây và thu được một đơn vị nông sản. Hộ i trồng cây j trong vụ s thì lãi C[s][i][j].
Không hộ nào chịu trồng trong hai vụ liên tiếp. Vì vậy mỗi hộ hoặc chỉ trồng vụ hè thu, hoặc chỉ có thể trồng vụ xuân và vụ đông.
Nông sản vụ hè thu được bán ngay tại ruộng. Nông sản vụ xuân và vụ đông phải chở về kho: trong vụ s, nếu có x hộ cùng trồng cây j thì tốn x x x x W[s][j] tiền chở. Kho chỉ chứa được nhiều nhất A đơn vị trong vụ xuân và nhiều nhất B đơn vị trong vụ đông.
Với mỗi số P từ 1 đến 2 x M, nếu cả năm thu được đúng P đơn vị nông sản thì lãi nhiều nhất bao nhiêu, sau khi trừ tiền chở?
Vào: dòng đầu là M, K, A và B; tiếp theo là ba bảng ứng với ba vụ, mỗi bảng gồm M dòng, mỗi dòng có K số C[s][i][j]; hai dòng cuối, mỗi dòng có K số, là W[1][j] và W[3][j].
Ra: gồm 2 x M dòng ứng với P = 1, 2, ..., 2 x M. Mỗi dòng là số tiền lãi nhiều nhất, có thể âm, hoặc KHONG nếu không thể thu được đúng P đơn vị.
Giới hạn: 1 ≤ M ≤ 12, 1 ≤ K ≤ 6, 1 ≤ A ≤ M, 1 ≤ B ≤ M, các số C và W từ 1 đến 10^6.
''', '''
from collections import deque

VO_CUC = 10 ** 18
m, k, a, b = map(int, input().split())
lai = [[list(map(int, input().split())) for _ in range(m)] for _ in range(3)]
nang = [list(map(int, input().split())) for _ in range(2)]

# Các nút: nguồn, đích, kho xuân, kho đông, mỗi hộ hai nút, mỗi loại cây hai nút
NGUON, DICH, XUAN, DONG = 0, 1, 2, 3
ho = [[4 + i, 4 + m + i] for i in range(m)]
cay = [[4 + 2 * m + j, 4 + 2 * m + k + j] for j in range(k)]
ke = [[] for _ in range(4 + 2 * m + 2 * k)]
toi, con, gia = [], [], []

def them(u, v, suc, phi):
    for x, y, s, p in (u, v, suc, phi), (v, u, 0, -phi):
        ke[x].append(len(toi))
        toi.append(y)
        con.append(s)
        gia.append(p)

them(XUAN, DICH, a, 0)
them(NGUON, DONG, b, 0)
for i in range(m):
    them(NGUON, ho[i][0], 1, 0)
    them(ho[i][1], DICH, 1, 0)
    # Trồng vụ hè thu thì dùng cả hai nút của hộ
    them(ho[i][0], ho[i][1], 1, -max(lai[1][i]))
    for j in range(k):
        them(ho[i][0], cay[j][0], 1, -lai[0][i][j])
        them(cay[j][1], ho[i][1], 1, -lai[2][i][j])
for j in range(k):
    # x * x = 1 + 3 + 5 + ..., đơn vị thứ x tốn thêm 2 * x - 1 lần
    for x in range(1, m + 1):
        them(cay[j][0], XUAN, 1, (2 * x - 1) * nang[0][j])
        them(DONG, cay[j][1], 1, (2 * x - 1) * nang[1][j])

tong = 0
for p in range(1, 2 * m + 1):
    # Tìm đường đi rẻ nhất từ nguồn tới đích, giá có thể âm
    kc = [VO_CUC] * len(ke)
    kc[NGUON] = 0
    truoc = [-1] * len(ke)
    hang = deque([NGUON])
    trong_hang = [False] * len(ke)
    while hang:
        u = hang.popleft()
        trong_hang[u] = False
        for c in ke[u]:
            v = toi[c]
            if con[c] and kc[u] + gia[c] < kc[v]:
                kc[v] = kc[u] + gia[c]
                truoc[v] = c
                if not trong_hang[v]:
                    trong_hang[v] = True
                    hang.append(v)
    if kc[DICH] == VO_CUC:
        print('KHONG')
        continue
    v = DICH
    while v != NGUON:
        c = truoc[v]
        con[c] -= 1
        con[c ^ 1] += 1
        v = toi[c ^ 1]
    tong -= kc[DICH]
    print(tong)
''', '''
Coi mỗi đơn vị nông sản là một đơn vị nước chảy từ nguồn tới đích, chi phí bằng số tiền lãi đổi dấu. Cần tìm chi phí nhỏ nhất với mỗi lượng nước P.
Điều khó là một hộ hoặc trồng vụ hè thu, hoặc trồng vụ xuân và vụ đông. Hãy tách mỗi hộ thành hai nút u và v. Vụ xuân đi theo đường nguồn, u, cây, kho xuân, đích. Vụ đông đi theo đường nguồn, kho đông, cây, v, đích. Vụ hè thu đi theo đường nguồn, u, v, đích nên chiếm cả hai nút.
Tiền chở là x x x lần W, không tỉ lệ với x. Nhưng x x x = 1 + 3 + 5 + ... + (2x - 1), nên thay một ống bằng nhiều ống nhỏ có giá W, 3W, 5W, ... Đường rẻ nhất sẽ tự dùng ống rẻ trước.
Mỗi lần tìm đường rẻ nhất rồi cho thêm một đơn vị nước chảy qua, ta được kết quả tốt nhất cho P tăng dần. Khi không còn đường đi thì mọi P lớn hơn đều không thể.
''', ['2 1 1 2\n7\n4\n9\n2\n5\n8\n1\n2', '2 2 1 1\n3 5\n6 2\n4 4\n9 1\n8 3\n2 7\n2 1\n1 3'], _nong, _nong2,
    an=[('1 1 1 1\n5\n9\n6\n1\n2', 'Chỉ có một hộ và một loại cây.'), ('3 1 3 3\n1\n1\n1\n1\n1\n1\n1\n1\n1\n50\n50', 'Trồng cả năm thì lỗ nặng.')],
    lon=[(_nong(random.Random(3), 12, 6, 12, 12, 10 ** 6, 10 ** 5), 'M, K, A và B lớn nhất.'), ('2 1 2 1\n1000000\n1\n1000000\n1\n1000000\n1\n1\n1000000', 'Các số lớn nhất và nhỏ nhất.'), (_nong(random.Random(5), 12, 3, 4, 1, 1000, 300), 'Kho nhỏ.')],
    ten={'C': '[y for x in dong[1:-2] for y in x]', 'W': 'dong[-2] + dong[-1]'}, ngoai=('i', 'j', 's', 'x', 'P'))


def _loat2(t):
    kq = []
    for x in t.split('\n')[1:]:
        k, s = x.split()
        k = int(k)
        xong = [i for i in range(1, len(s) + 1) if max(s[:i].count('A'), s[:i].count('B')) * 2 > k]
        if not xong:
            kq.append('DANG DAU')
        elif xong[0] < len(s):
            kq.append('SAI')
        else:
            kq.append(max('AB', key=s.count) + ' THANG')
    return kq


def _loat(r, t=None, k=None):
    t = t or r.randint(1, 5)
    ra = [str(t)]
    for _ in range(t):
        n = k or r.randrange(1, 10, 2)
        lech = r.choice([0.5, 0.5, 0.3, 0.8, 0.05])
        s = ''.join('AB'[r.random() < lech] for _ in range(n))
        i = next(i for i in range(1, n + 1) if max(s[:i].count('A'), s[:i].count('B')) * 2 > n)
        ra.append(f'{n} {s[:r.choice([i, i, max(1, i - r.randint(1, 3)), min(n, i + r.randint(1, 3))])]}')
    return '\n'.join(ra)


bai('icpc25re-k', 4, 'Mô phỏng, xử lý xâu', '''
Hai đội A và B đấu một loạt nhiều nhất K trận, K là số lẻ. Trận nào cũng có một đội thắng. Đội thắng nhiều trận hơn là đội thắng cả loạt.
Ngay khi có một đội chắc chắn thắng cả loạt, dù các trận sau có kết quả thế nào, thì loạt đấu dừng lại.
Hạnh nghe được kết quả của một số trận đầu tiên, viết thành một xâu gồm các chữ A và B theo tên đội thắng từng trận. Nhưng có thể Hạnh nghe nhầm.
Hãy cho biết theo xâu đó thì loạt đấu thế nào.
Vào: dòng đầu là số trường hợp T; T dòng tiếp theo, mỗi dòng gồm số K và xâu kết quả. Xâu có ít nhất 1 ký tự và không dài hơn K.
Ra: với mỗi trường hợp, in A THANG hoặc B THANG nếu một đội đã thắng cả loạt, in DANG DAU nếu loạt chưa kết thúc, in SAI nếu xâu không thể là kết quả thật.
Giới hạn: 1 ≤ T ≤ 50, 1 ≤ K ≤ 999, K là số lẻ.
''', '''
t = int(input())
for _ in range(t):
    k, s = input().split()
    can = int(k) // 2 + 1  # số trận cần thắng để chắc chắn thắng cả loạt
    a = s.count('A')
    b = s.count('B')
    if max(a, b) < can:
        print('DANG DAU')
    elif max(s[:-1].count('A'), s[:-1].count('B')) == can - 1:
        # Trận cuối cùng trong xâu là trận quyết định
        print('A THANG' if a > b else 'B THANG')
    else:
        print('SAI')
''', '''
K lẻ nên đội nào thắng K // 2 + 1 trận thì chắc chắn thắng cả loạt, đội kia không đuổi kịp được nữa.
Nếu chưa đội nào đủ số trận thắng đó thì loạt đấu vẫn đang diễn ra.
Loạt đấu dừng ngay khi có đội đủ số trận thắng. Vì vậy trận cuối cùng trong xâu phải chính là trận quyết định.
Bỏ trận cuối ra thì chưa đội nào được đủ số trận thắng. Nếu đã có đội đủ từ trước đó thì xâu là sai, vì những trận sau không thể diễn ra.
''', ['4\n3 AA\n3 AB\n3 AAB\n5 BBAB', '2\n1 B\n7 AAAAA'], _loat, _loat2,
    an=[('1\n9 AABBAAB', 'Chưa đội nào thắng đủ số trận.'), ('3\n5 ABABA\n5 ABABB\n5 AABB', 'Phải đấu tới trận cuối.'), ('3\n5 BBB\n5 BBBA\n5 BBBB', 'Loạt đấu đáng lẽ đã dừng.')],
    lon=[(_loat(random.Random(3), 50, 39), 'T lớn nhất.'), ('4\n999 ' + 'AB' * 499 + '\n999 ' + 'AB' * 499 + 'B\n999 ' + 'A' * 500 + '\n999 ' + 'B' * 501, 'K lớn nhất.')])


def _vong2(t):
    (n,), sau = dong(t)
    duong = [1]
    while duong[-1] not in duong[:-1]:
        duong.append(sau[duong[-1] - 1])
    return len(duong) - 1 - duong.index(duong[-1])


def _vong(r, n=None, truoc=None):
    """Danh sách có đúng truoc nút nằm ngoài vòng, các nút còn lại không ai đi tới."""
    n = n or r.randint(1, 9)
    dai = r.randint(1, n)
    truoc = r.randint(0, dai - 1) if truoc is None else truoc
    p = [1, *r.sample(range(2, n + 1), n - 1)]
    sau = [r.randint(1, n) for _ in range(n + 1)]
    for u, v in zip(p[:dai], p[1:dai] + [p[min(truoc, dai - 1)]]):
        sau[u] = v
    return f"{n}\n{' '.join(map(str, sau[1:]))}"


bai('icpc25re-l', 4, 'Danh sách liên kết, vòng lặp', '''
Trong một danh sách liên kết, mỗi nút cho biết nút tiếp theo. Có N nút đánh số từ 1 đến N, sau nút i là nút S_i. Nút S_i cũng có thể chính là nút i.
Bắt đầu từ nút 1 rồi cứ đi tới nút tiếp theo thì tới một lúc sẽ gặp lại một nút đã đi qua, và từ đó đi mãi theo một vòng.
Hãy tính số nút của vòng đó.
Đề gốc là bài hỏi đáp: không cho biết số thứ tự của nút, chỉ cho đánh dấu các nút khi đi qua. Bản này cho sẵn cả danh sách.
Vào: dòng đầu là số N; dòng thứ hai gồm N số S_i.
Ra: số nút của vòng.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ S_i ≤ N.
''', '''
n = int(input())
sau = [0] + list(map(int, input().split()))
# buoc[u]: tới nút u lần đầu tiên ở bước thứ mấy
buoc = {}
u = 1
while u not in buoc:
    buoc[u] = len(buoc)
    u = sau[u]
print(len(buoc) - buoc[u])
''', '''
Bắt đầu từ nút 1, đi theo từng nút và ghi nhớ mỗi nút được tới ở bước thứ mấy.
Dừng lại khi tới một nút đã có trong ghi nhớ. Đó là nút đầu tiên của vòng.
Có thể có một số nút nằm trước vòng, không được tính các nút đó.
Số nút của vòng bằng số bước đã đi trừ đi bước đầu tiên tới nút đó. Dùng từ điển hoặc một danh sách để tra ngay một nút đã đi qua hay chưa, vì tìm trong một danh sách dài sẽ rất chậm.
''', ['6\n4 2 6 3 1 4', '4\n2 3 4 1'], _vong, _vong2,
    an=[('1\n1', 'Chỉ có một nút.'), ('5\n2 3 4 5 5', 'Vòng chỉ có một nút.'), ('5\n1 1 1 1 1', 'Nút 1 trỏ tới chính nó.')],
    lon=[('5000\n' + ' '.join(str((i * 1234 + 17) % 5000 + 1) for i in range(5000)), 'N lớn nhất.'), ('5000\n' + ' '.join(str(i % 5000 + 1) for i in range(1, 5001)), 'Vòng đi qua mọi nút.'), ('5000\n' + ' '.join(str(min(i + 1, 5000) if i < 5000 else 2500) for i in range(1, 5001)), 'Có nhiều nút nằm trước vòng.')], ten={'S_i': 'dong[1]'}, ngoai=('i',))


def _ma_tran2(t):
    m = dong(t)[1:]
    kq = 0
    for k in range(2, len(m) + 1):
        for c in permutations(m, k):
            if all(x[1] == y[0] for x, y in zip(c, c[1:])):
                kq = max(kq, c[0][0] * c[-1][1] - sum(a * b for a, b in c))
    return kq or -1


def _ma_tran(r, n=None, so_moc=None, lon=30):
    n = n or r.randint(1, 6)
    moc = r.sample(range(1, lon + 1), so_moc or r.randint(2, 5))
    return '\n'.join([str(n), *(f'{r.choice(moc)} {r.choice(moc)}' for _ in range(n))])


bai('icpc25re-m', 5, 'Đưa về đường đi ngắn nhất', '''
Một ma trận có a hàng và b cột có kích thước a x b. Chỉ nhân được ma trận thứ nhất với ma trận thứ hai nếu số cột của ma trận thứ nhất bằng số hàng của ma trận thứ hai. Nhân ma trận có p hàng, q cột với ma trận có q hàng, r cột thì được một ma trận có p hàng, r cột.
An có N ma trận. An chọn từ hai ma trận trở lên, xếp chúng theo một thứ tự nhân được rồi nhân tất cả lại thành một ma trận. Mỗi ma trận chỉ dùng được một lần.
Mức tăng là kích thước của ma trận kết quả trừ đi tổng kích thước của các ma trận đã chọn. Thường thì mức tăng là số âm, nhưng đôi khi lại là số dương.
Đề gốc hỏi một cách nhân bất kỳ làm tăng tổng kích thước. Bản này hỏi mức tăng lớn nhất. Nếu không có cách nào cho mức tăng dương thì in -1.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm số hàng a_i và số cột b_i của một ma trận.
Ra: mức tăng lớn nhất, hoặc -1.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ a_i ≤ 10^6, 1 ≤ b_i ≤ 10^6.
''', '''
from heapq import heapify, heappop, heappush

n = int(input())
ke = {}
for _ in range(n):
    a, b = map(int, input().split())
    ke.setdefault(a, []).append(b)

tang = 0
for p in ke:
    # it[q]: tổng kích thước nhỏ nhất của một dãy nhân được có p hàng ở đầu và q cột ở cuối
    it = {}
    hang = [(p * q, q) for q in ke[p]]
    heapify(hang)
    while hang:
        tong, q = heappop(hang)
        if q in it:
            continue
        it[q] = tong
        tang = max(tang, p * q - tong)
        for r in ke.get(q, []):
            heappush(hang, (tong + q * r, r))
print(tang if tang > 0 else -1)
''', '''
Coi mỗi giá trị của số hàng hoặc số cột là một địa điểm. Ma trận có a hàng, b cột là con đường một chiều từ a tới b, dài a x b.
Một dãy ma trận nhân được chính là một đường đi. Đi từ p tới r thì kết quả có kích thước p x r, còn tổng kích thước các ma trận đã dùng là độ dài đường đi.
Vậy với mỗi cặp p, r cần đường đi ngắn nhất từ p tới r, mức tăng là p x r trừ đi độ dài đó. Các độ dài đều dương nên dùng được thuật toán Dijkstra.
Chạy Dijkstra từ mỗi giá trị p. Đường đi có thể quay lại chính p, nên hãy bắt đầu từ các con đường xuất phát từ p chứ không đặt khoảng cách tới p bằng 0. Chỉ dùng một ma trận thì mức tăng bằng 0 nên không ảnh hưởng tới kết quả.
''', ['4\n20 3\n3 15\n15 2\n2 40', '3\n4 5\n5 6\n9 9'], _ma_tran, _ma_tran2,
    an=[('1\n3 7', 'Chỉ có một ma trận.'), ('2\n30 1\n1 30', 'Kết quả có số hàng bằng số cột.'), ('3\n10 5\n5 10\n5 10', 'Có hai ma trận giống nhau, mức tăng bằng 0.'), ('4\n50 2\n2 7\n7 1\n1 60', 'Nên nhân nhiều ma trận.')],
    lon=[(_ma_tran(random.Random(3), 200, 60, 10 ** 6), 'N lớn nhất.'), ('2\n1000000 1\n1 1000000', 'Các số lớn nhất và nhỏ nhất.'), ('200\n' + '\n'.join(f'{1000 - 5 * i} {995 - 5 * i}' for i in range(199)) + '\n5 900', 'Các ma trận nối thành một dãy dài.')], ngoai=('a', 'b', 'p', 'q', 'r'))
