"""VOI 2025, ngày 2."""
from collections import Counter
from functools import lru_cache
from itertools import permutations, product

from kit import A, D, L, M, P, bai, dong


# ---------------------------------------------------------------- Vòng tròn
def _vt(r):
    n = r.randint(2, 7)
    m = r.randint(1, min(4, n - 1))
    l = r.randint(1, min(4, n - m))
    o = r.sample(range(1, n + 1), m + l)
    return f"{n} {m} {l}\n{' '.join(map(str, o[:m]))}\n{' '.join(map(str, o[m:]))}"


def _vt2(t):
    (n, m, l), p, q = dong(t)

    def khoi(s, dai):
        return [(s + i) % n + 1 for i in range(dai)]

    def ton(ds):
        return [min(sum(min(abs(a - b), n - abs(a - b)) for a, b in zip(ds, xep)) for xep in permutations(khoi(s, len(ds)))) for s in range(n)]
    x, y = ton(p), ton(q)
    return min(x[s] + y[t] for s in range(n) for t in range(n) if not set(khoi(s, m)) & set(khoi(t, l)))


bai('voi25n2-a', 5, 'Tổng cộng dồn trên vòng tròn, số ở giữa', '''
Trên sân có N ô xếp thành một vòng tròn, đánh số từ 1 tới N theo chiều kim đồng hồ, ô N nằm cạnh ô 1. Có M em lớp Toán và L em lớp Văn đang đứng ở các ô khác nhau.
Các em đổi chỗ sao cho mỗi ô vẫn có không quá một em, các em lớp Toán đứng ở M ô liền nhau, các em lớp Văn cũng đứng ở L ô liền nhau, tính theo vòng tròn.
Mỗi bước, một em đi sang ô bên cạnh theo chiều nào cũng được, trên đường đi có thể đi qua ô đang có người. Tính tổng số bước ít nhất của tất cả các em.
Vào: dòng đầu là N, M, L; dòng hai gồm M số là các ô đang có em lớp Toán; dòng ba gồm L số là các ô đang có em lớp Văn.
Ra: tổng số bước ít nhất.
Giới hạn: 2 ≤ N ≤ 500, M ≥ 1, L ≥ 1. Tổng số em của hai lớp không quá N.
''', '''
def so_buoc(dung, dai):
    """Với mỗi ô s: tổng số bước ít nhất để cả lớp tới đứng ở dai ô liền nhau bắt đầu từ ô s."""
    ra = []
    for s in range(n):
        # lech[i]: số em ở các ô từ 0 tới i trừ đi số chỗ cần đứng ở các ô đó
        lech = []
        x = 0
        for i in range(n):
            x += dung[i]
            if (i - s) % n < dai:
                x -= 1
            lech.append(x)
        lech.sort()
        giua = lech[n // 2]
        ra.append(sum(abs(x - giua) for x in lech))
    return ra


n, m, l = map(int, input().split())
toan = [0] * n
for x in map(int, input().split()):
    toan[x - 1] = 1
van = [0] * n
for x in map(int, input().split()):
    van[x - 1] = 1
buoc_toan = so_buoc(toan, m)
# Viết hai lần liền nhau để không phải lo việc đi hết vòng tròn
buoc_van = so_buoc(van, l) * 2
# Lớp Toán đứng từ ô s thì lớp Văn đứng từ một trong các ô s + m tới s + n - l
print(min(buoc_toan[s] + min(buoc_van[s + m:s + n - l + 1]) for s in range(n)))
''', '''
Hai lớp di chuyển không ảnh hưởng tới nhau, chỉ cần các ô đứng cuối cùng không trùng nhau. Vì vậy với mỗi lớp, hãy tính riêng số bước ít nhất cho từng vị trí bắt đầu của khối ô liền nhau, rồi mới ghép hai lớp.
Xét một lớp và một khối ô. Với mỗi vạch ngăn giữa ô i và ô i + 1, đếm số em phải đi qua vạch này. Trên một hàng thẳng, đó là số em ở phía trước vạch trừ đi số chỗ cần đứng ở phía trước vạch.
Trên vòng tròn, có thể có thêm c em đi vòng qua chỗ nối ô N với ô 1, khi đó số em qua mỗi vạch đều bớt đi c. Tổng số bước là tổng các giá trị |F_i - c|, nhỏ nhất khi c là số đứng giữa của dãy F đã sắp xếp.
Sau đó, với mỗi chỗ bắt đầu của lớp Toán, lấy giá trị nhỏ nhất của lớp Văn trong các chỗ bắt đầu còn hợp lệ. Các chỗ này nằm liền nhau trên vòng tròn.
''', ['8 3 2\n1 2 5\n4 7', '3 1 1\n3\n1'], _vt, _vt2,
    an=[('2 1 1\n2\n1', 'Vòng tròn chỉ có hai ô.'), ('7 4 3\n1 3 5 7\n2 4 6', 'Mọi ô đều có người và hai lớp đứng xen kẽ.'), ('6 3 1\n6 1 2\n4', 'Lớp Toán đã đứng liền nhau qua chỗ nối ô 6 với ô 1.')],
    lon=[(['500 250 250\n', A(250, 1, 2), '\n', A(250, 2, 2)], 'N lớn nhất, hai lớp đứng xen kẽ.'), (['500 150 200\n', D(3, 150, 1, 240), '\n', D(4, 200, 241, 500)], 'Mỗi lớp đứng rải rác ở một phía.')],
    ngoai=('c', 'F'))


# ---------------------------------------------------------------- Hai dãy số
def _hd(r):
    b, moi, ds = [0], 1, []
    for _ in range(r.randint(1, 7)):
        loai, i = r.choice([1, 1, 2, 3]), r.randrange(len(b))
        if loai == 3:
            x, y = sorted(r.randint(1, len(b)) for _ in range(2))
            ds.append(f'3 {x} {y}')
        elif loai == 2 and i + 1 < len(b):
            y = r.randint(1, len(b) - i - 1)
            ds.append(f'2 {b[i]} {y}')
            del b[i + 1:i + 1 + y]
        else:
            y = r.randint(1, 5)
            ds.append(f'1 {b[i]} {y}')
            b[i + 1:i + 1] = range(moi, moi + y)
            moi += y
    x, y = sorted(r.randint(1, len(b)) for _ in range(2))
    ds.append(f'3 {x} {y}')
    return '\n'.join([str(len(ds)), *ds])


def _hd2(t):
    b, moi, ra = [0], 1, []
    for k, x, y in dong(t)[1:]:
        if k == 3:
            ra.append(sum(b[x - 1:y]))
        elif k == 2:
            i = b.index(x)
            del b[i + 1:i + 1 + y]
        else:
            i = b.index(x)
            b[i + 1:i + 1] = range(moi, moi + y)
            moi += y
    return ra


bai('voi25n2-b', 4, 'Lưu dãy bằng các đoạn số liên tiếp', '''
Dãy A gồm các số 1, 2, 3, 4, ... viết theo thứ tự tăng dần, dài vô tận. Dãy B lúc đầu chỉ có một số 0.
Có Q thao tác, mỗi thao tác gồm ba số T, X, Y:
- T = 1: lấy Y số đầu tiên còn lại của dãy A, giữ nguyên thứ tự và chèn vào ngay sau số X của dãy B.
- T = 2: xóa Y số đứng ngay sau số X trong dãy B.
- T = 3: tính tổng các số từ vị trí X tới vị trí Y của dãy B, vị trí đầu tiên là 1.
Với thao tác 1 và 2, số X luôn có mặt trong dãy B. Với thao tác 2, sau số X luôn còn ít nhất Y số. Với thao tác 3, hai vị trí đều nằm trong dãy B và X không lớn hơn Y.
Vào: dòng đầu là Q; Q dòng sau, mỗi dòng gồm ba số T X Y. Luôn có ít nhất một thao tác 3.
Ra: với mỗi thao tác 3, in một dòng là tổng tính được.
Giới hạn: 1 ≤ Q ≤ 300, 1 ≤ Y ≤ 10^9.
''', '''
import sys


def ngay_sau(x):
    """Tách đoạn chứa x để có chỗ ngắt ngay sau x. Trả về vị trí của đoạn đứng sau chỗ ngắt."""
    for i, (a, b) in enumerate(doan):
        if a <= x <= b:
            doan[i:i + 1] = [(a, x), (x + 1, b)]
            return i + 1


doc = sys.stdin.readline
q = int(doc())
# Dãy B gồm nhiều đoạn, đoạn (a, b) là các số liên tiếp a, a + 1, ..., b. Đoạn rỗng có a = b + 1
doan = [(0, 0)]
moi = 1
for _ in range(q):
    t, x, y = map(int, doc().split())
    if t == 1:
        doan.insert(ngay_sau(x), (moi, moi + y - 1))
        moi += y
    elif t == 2:
        i = ngay_sau(x)
        while y > 0:
            a, b = doan[i]
            bot = min(y, b - a + 1)
            doan[i] = (a + bot, b)
            y -= bot
            i += 1
    else:
        tong = 0
        dau = 1
        for a, b in doan:
            # Đoạn này chiếm các vị trí từ dau tới dau + b - a
            tu = max(x, dau)
            den = min(y, dau + b - a)
            if tu <= den:
                tong += (2 * (a - dau) + tu + den) * (den - tu + 1) // 2
            dau += b - a + 1
        print(tong)
''', '''
Mỗi lần có thể chèn tới một tỉ số nên không thể lưu từng số của dãy B.
Nhưng mỗi lần chèn luôn là một đoạn số liên tiếp, ví dụ từ 11 tới 500. Hãy lưu dãy B bằng danh sách các đoạn, mỗi đoạn chỉ cần số đầu và số cuối.
Khi chèn hoặc xóa sau số X, tìm đoạn chứa X rồi tách nó thành hai đoạn ngay sau X. Khi đó chèn chỉ là thêm một đoạn vào danh sách, còn xóa là bỏ bớt từ đầu các đoạn tiếp theo cho tới khi đủ Y số.
Mỗi thao tác thêm nhiều nhất hai đoạn, nên danh sách luôn ngắn. Để tính tổng, đi qua các đoạn, tìm phần nằm trong các vị trí cần tính rồi dùng công thức (số đầu + số cuối) × số lượng / 2.
''', ['6\n1 0 5\n1 3 2\n3 2 6\n2 6 3\n3 1 5\n3 3 3', '2\n3 1 1\n3 1 1'], _hd, _hd2,
    an=[('1\n3 1 1', 'Dãy B chỉ có số 0.'), ('4\n1 0 6\n2 0 6\n1 0 2\n3 1 3', 'Xóa hết rồi chèn tiếp các số mới.'), ('5\n1 0 4\n1 4 3\n1 2 2\n2 1 6\n3 1 4', 'Một lần xóa đi qua nhiều đoạn.')],
    lon=[(['300\n1 0 1000000000\n', M(5, 298, [1, [900000000, 1000000000], [1, 1000000000]], [2, [0, 0], [1, 1000000]], [3, [1, 300000000], [300000001, 700000000]]), '\n3 1 700000000'], 'Q và Y lớn nhất.')],
    ngoai=('A', 'B'))


# ---------------------------------------------------------------- Mã hóa dãy số
def _mh(r):
    n, k, q = r.randint(1, 5), r.randint(1, 3), r.randint(1, 4)
    l = list(range(1, n + 1))
    r.shuffle(l)
    return '\n'.join([f'{n} {k} {q}', ' '.join(map(str, l)), *(f'{r.randint(1, n)} {r.randint(1, n)}' for _ in range(q))])


@lru_cache(None)
def _ma(n, k):
    return Counter(tuple(len(x) for x in sorted(s[i:] for i in range(n))) for s in product(range(k), repeat=n))


def _mh2(t):
    (n, k, _), l, *doi = dong(t)
    ra = [_ma(n, k)[tuple(l)]]
    for u, v in doi:
        l[u - 1], l[v - 1] = l[v - 1], l[u - 1]
        ra.append(_ma(n, k)[tuple(l)])
    return ra


bai('voi25n2-c', 5, 'Thứ tự các dãy đuôi, đếm tổ hợp', '''
Xét dãy S gồm N số nguyên, mỗi số từ 1 tới K. Từ mỗi vị trí của S, lấy tất cả các số từ đó tới cuối dãy, ta được một dãy đuôi. Như vậy có N dãy đuôi, dài từ 1 tới N.
Xếp các dãy đuôi theo thứ tự từ điển: so sánh hai dãy tại vị trí đầu tiên khác nhau, dãy nào có số nhỏ hơn thì đứng trước. Nếu một dãy là phần đầu của dãy kia thì dãy ngắn hơn đứng trước.
Ghi lại độ dài của các dãy đuôi theo thứ tự vừa xếp, ta được mã của S. Ví dụ S = (2, 1, 2) có các dãy đuôi xếp theo thứ tự là (1, 2), (2), (2, 1, 2) nên mã của S là 2 1 3.
Cho một mã gồm N số L_1, ..., L_N. Hãy đếm số dãy S có mã này, lấy số dư khi chia cho 10^9 + 7.
Sau đó có Q lần thay đổi nối tiếp nhau, mỗi lần gồm hai số U và V: đổi chỗ số thứ U và số thứ V của mã. Sau mỗi lần, hãy đếm lại.
Vào: dòng đầu là N, K, Q; dòng hai gồm N số của mã, là các số từ 1 tới N viết theo một thứ tự nào đó; Q dòng sau, mỗi dòng gồm hai số U V.
Ra: Q + 1 dòng, mỗi dòng là một kết quả.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ K ≤ 1000, 1 ≤ Q ≤ 200.
''', '''
import sys
from math import comb

MOD = 10 ** 9 + 7


def dem():
    """Số dãy S có mã là dãy hiện tại."""
    # Hai dãy đuôi đứng liền nhau có thể bắt đầu bằng cùng một số,
    # chỉ khi bỏ số đầu đi thì phần còn lại vẫn đúng thứ tự
    khac = sum(hang[x - 1] > hang[y - 1] for x, y in zip(ma, ma[1:]))
    return comb(n + k - 1 - khac, n) % MOD


doc = sys.stdin.readline
n, k, q = map(int, doc().split())
ma = list(map(int, doc().split()))
# hang[x]: dãy đuôi dài x đứng thứ mấy. Dãy rỗng đứng trước mọi dãy khác
hang = [-1] * (n + 1)
for i, x in enumerate(ma):
    hang[x] = i
print(dem())
for _ in range(q):
    u, v = map(int, doc().split())
    ma[u - 1], ma[v - 1] = ma[v - 1], ma[u - 1]
    hang[ma[u - 1]] = u - 1
    hang[ma[v - 1]] = v - 1
    print(dem())
''', '''
Mã cho biết thứ tự của mọi dãy đuôi. Lấy số đầu tiên của từng dãy đuôi theo thứ tự này thì được một dãy không giảm, và mỗi số của S xuất hiện đúng một lần.
Khi nào hai số đứng liền nhau trong dãy không giảm này được phép bằng nhau? Khi hai dãy đuôi có cùng số đầu, thứ tự của chúng do phần còn lại quyết định, mà phần còn lại cũng là hai dãy đuôi, ngắn hơn một số.
Vì vậy với mỗi cặp dãy đuôi đứng liền nhau, dài x và y, hãy xem dãy đuôi dài x - 1 có đứng trước dãy đuôi dài y - 1 không. Nếu không thì hai số đầu bắt buộc phải khác nhau.
Bài toán trở thành đếm dãy không giảm gồm N số từ 1 tới K, trong đó có d chỗ bắt buộc phải tăng. Trừ dần các chỗ bắt buộc này đi, ta được dãy không giảm với các số từ 1 tới K - d, và số dãy là số cách chọn N trong N + K - 1 - d.
Mỗi lần đổi chỗ, chỉ cần đếm lại d bằng một lượt duyệt.
''', ['3 2 2\n2 1 3\n1 3\n2 3', '2 3 1\n1 2\n1 2'], _mh, _mh2,
    an=[('1 1 1\n1\n1 1', 'Dãy S chỉ có một số.'), ('4 1 2\n1 2 3 4\n1 4\n4 1', 'Chỉ có một dãy S nên chỉ một mã có kết quả khác 0.')],
    lon=[(['1000 1000 200\n', P(3, 1000), '\n', L(4, 200, [1, 1000], [1, 1000])], 'N, K và Q lớn nhất.'), (['1000 1000 200\n', A(1000, 1, 1), '\n', L(5, 200, [1, 1000], [1, 1000])], 'Lúc đầu mã là dãy tăng dần.'), (['1000 700 200\n', A(1000, 1000, -1), '\n', L(6, 200, [1, 1000], [1, 1000])], 'Lúc đầu mã là dãy giảm dần.')],
    ngoai=('S', 'L', 'd', 'x', 'y'))
