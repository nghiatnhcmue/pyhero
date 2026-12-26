"""VOI 2026, ngày 1."""
from functools import lru_cache
from itertools import combinations

from kit import A, L, R, X, bai, dong


# ---------------------------------------------------------------- Dãy đèn
def _dd(r):
    n, q = r.randint(1, 6), r.randint(1, 4)
    a = [r.choice([0, 1, 2]) for _ in range(n)]
    doan = [sorted(r.randint(1, n) for _ in range(2)) for _ in range(q)]
    return '\n'.join([f'{n} {q} {r.randint(1, 3)} {r.randint(1, 3)}', ' '.join(map(str, a)), *(f'{u} {v}' for u, v in doan)])


@lru_cache(None)
def _dd_tat(dai, x, y):
    het = (0,) * dai
    buoc, hang_doi = {het: 0}, [het]
    for v in hang_doi:
        for tien in combinations(range(dai), x):
            for lui in combinations([i for i in range(dai) if i not in tien], y):
                # Đi ngược: đèn đã chuyển tiến thì lùi lại, đèn đã chuyển lùi thì tiến lên
                w = tuple((z - (i in tien) + (i in lui)) % 3 for i, z in enumerate(v))
                if w not in buoc:
                    buoc[w] = buoc[v] + 1
                    hang_doi.append(w)
    return buoc


def _dd2(t):
    (_, _, x, y), a, *hoi = dong(t)
    return [_dd_tat(v - u + 1, x, y).get(tuple(a[u - 1:v]), -1) for u, v in hoi]


bai('voi26n1-a', 5, 'Gộp trạng thái giống nhau, loang theo từng bước', '''
Có N chiếc đèn xếp thành một hàng, đèn thứ i có trạng thái A_i: 0 là tắt, 1 là vàng, 2 là đỏ.
Chuyển tiến một đèn nghĩa là đổi từ tắt sang vàng, từ vàng sang đỏ, từ đỏ sang tắt. Chuyển lùi thì ngược lại: từ tắt sang đỏ, từ đỏ sang vàng, từ vàng sang tắt.
Có Q câu hỏi, mỗi câu gồm hai số L và R. Chỉ xét các đèn từ L tới R. Mỗi lần điều khiển phải chọn trong đoạn này đúng X đèn để chuyển tiến và đúng Y đèn khác để chuyển lùi. Cần ít nhất bao nhiêu lần điều khiển để tắt hết các đèn trong đoạn?
Các câu hỏi không liên quan tới nhau, câu nào cũng tính từ trạng thái ban đầu của các đèn.
Vào: dòng đầu là N, Q, X, Y; dòng hai gồm N số A_i; Q dòng sau, mỗi dòng gồm hai số L R.
Ra: Q dòng, mỗi dòng là số lần điều khiển ít nhất, hoặc -1 nếu không thể tắt hết.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ Q ≤ 500, 1 ≤ X, Y ≤ 3, 1 ≤ L ≤ R ≤ N, mỗi đoạn có không quá 20 đèn.
''', '''
import sys


def tat_het(dai):
    """Với đoạn có dai đèn, buoc[vang, do] là số lần ít nhất để tắt hết khi có vang đèn vàng và do đèn đỏ."""
    buoc = {(0, 0): 0}
    hang_doi = [(0, 0)]
    for vang, do in hang_doi:
        tat = dai - vang - do
        for c0, c1, c2, them_vang, them_do in cach:
            if c0 <= tat and c1 <= vang and c2 <= do:
                moi = vang + them_vang, do + them_do
                if moi not in buoc:
                    buoc[moi] = buoc[vang, do] + 1
                    hang_doi.append(moi)
    return buoc


doc = sys.stdin.readline
n, q, x, y = map(int, doc().split())
a = list(map(int, doc().split()))
# Đi ngược từ lúc tắt hết: x đèn chuyển lùi và y đèn chuyển tiến.
# Mỗi cách gồm số đèn được chọn trong nhóm tắt, vàng, đỏ và số đèn vàng, đỏ tăng thêm
cach = set()
for l0 in range(x + 1):
    for l1 in range(x + 1 - l0):
        l2 = x - l0 - l1
        for t0 in range(y + 1):
            for t1 in range(y + 1 - t0):
                t2 = y - t0 - t1
                cach.add((l0 + t0, l1 + t1, l2 + t2, l2 + t0 - l1 - t1, l0 + t1 - l2 - t2))
bang = {}
for _ in range(q):
    l, r = map(int, doc().split())
    doan = a[l - 1:r]
    if len(doan) not in bang:
        bang[len(doan)] = tat_het(len(doan))
    print(bang[len(doan)].get((doan.count(1), doan.count(2)), -1))
''', '''
Nếu nhớ trạng thái của từng đèn thì một đoạn 20 đèn có hơn 3 tỉ trạng thái, quá nhiều.
Các đèn có cùng trạng thái thì như nhau, thứ tự của chúng không quan trọng. Chỉ cần nhớ số đèn vàng và số đèn đỏ, còn lại là đèn tắt. Với 20 đèn chỉ có 231 trường hợp.
Mỗi lần điều khiển được mô tả bằng số đèn chọn trong mỗi nhóm để chuyển tiến và để chuyển lùi. Liệt kê trước mọi cách chọn, mỗi cách cho biết cần bao nhiêu đèn của từng nhóm và số đèn vàng, đỏ thay đổi thế nào.
Thay vì tìm từ trạng thái của từng câu hỏi, hãy đi ngược từ lúc tắt hết và loang theo từng bước. Một lần loang cho biết kết quả của mọi trạng thái có cùng số đèn, nên các câu hỏi có đoạn dài bằng nhau dùng chung được.
''', ['6 4 1 1\n1 2 0 1 1 2\n1 2\n3 5\n3 3\n1 6', '3 2 2 1\n1 0 1\n1 3\n2 3'], _dd, _dd2,
    an=[('1 1 1 1\n0\n1 1', 'Chỉ có một đèn và đèn đang tắt.'), ('5 3 3 3\n1 1 1 2 2\n1 5\n4 4\n1 3', 'Đoạn ngắn hơn số đèn phải chọn.'), ('6 2 3 3\n0 0 0 0 0 0\n1 6\n2 3', 'Các đèn đều đã tắt.')],
    lon=[(['1000 500 3 3\n', R(3, 1000, 0, 2, ' '), '\n', L(4, 250, [1, 10], [11, 20]), '\n', L(5, 249, [981, 990], [991, 1000]), '\n981 1000'], 'N, Q, X, Y và độ dài đoạn lớn nhất.'), (['1000 500 3 1\n', X(1000, '1', ' '), '\n', L(6, 500, [401, 410], [411, 420])], 'Mọi đèn đều vàng.')],
    ten={'L': '[d[0] for d in dong[2:]]', 'R': '[d[1] for d in dong[2:]]'})


# ---------------------------------------------------------------- Quà Noel
def _qn(r):
    n, q = r.randint(1, 4), r.randint(1, 4)
    return '\n'.join([f'{n} {q}', ' '.join(str(r.randint(1, 9)) for _ in range(n)), ' '.join(str(r.randint(1, 4)) for _ in range(n)), *(f'{r.randint(1, 60)} {r.randint(1, n)}' for _ in range(q))])


def _qn2(t):
    _, w, s, *hoi = dong(t)
    ra = []
    for m, k in hoi:
        @lru_cache(None)
        def nhieu(con):
            # Số tiền còn lại suy ra được từ số quà còn lại
            tien = m - sum(g * (dau - x) for g, dau, x in zip(w, s, con))
            tot = 0
            for tui in combinations(range(len(w)), k):
                if all(con[i] for i in tui) and sum(w[i] for i in tui) <= tien:
                    tot = max(tot, 1 + nhieu(tuple(x - (i in tui) for i, x in enumerate(con))))
            return tot
        ra.append(nhieu(tuple(s)))
    return ra


bai('voi26n1-b', 4, 'Tìm kiếm nhị phân, chọn món rẻ nhất trước', '''
Cửa hàng có N loại quà, loại thứ i giá W_i đồng một món và còn S_i món. Khách muốn mua quà để chia vào các túi giống yêu cầu sau: mỗi túi có đúng K món, các món trong cùng một túi phải khác loại nhau. Hai túi có thể có những món giống nhau.
Có Q khách tới hỏi giá, khách nào cũng được trả lời theo số quà ban đầu của cửa hàng. Mỗi khách cho biết số tiền M và số K. Hãy cho biết khách đó làm được nhiều nhất bao nhiêu túi quà.
Vào: dòng đầu là N và Q; dòng hai gồm N số W_i; dòng ba gồm N số S_i; Q dòng sau, mỗi dòng gồm hai số M K.
Ra: Q dòng, mỗi dòng là số túi nhiều nhất.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ Q ≤ 50, 1 ≤ W_i ≤ 10^6, 1 ≤ S_i ≤ 10^9, 1 ≤ M ≤ 10^18, 1 ≤ K ≤ N.
''', '''
import sys

VO_CUNG = 10 ** 19


def gia(tui):
    """Số tiền ít nhất để làm được đúng số túi này."""
    can = tui * k
    tong = 0
    for w_i, s_i in loai:
        # Mỗi túi có nhiều nhất một món loại này
        lay = min(s_i, tui, can)
        tong += lay * w_i
        can -= lay
    return tong if can == 0 else VO_CUNG


doc = sys.stdin.readline
n, q = map(int, doc().split())
w = list(map(int, doc().split()))
s = list(map(int, doc().split()))
# Loại rẻ đứng trước
loai = sorted(zip(w, s))
for _ in range(q):
    m, k = map(int, doc().split())
    # Làm được thap túi, không thể làm được nhiều hơn cao túi
    thap = 0
    cao = sum(s) // k
    while thap < cao:
        giua = (thap + cao + 1) // 2
        if gia(giua) <= m:
            thap = giua
        else:
            cao = giua - 1
    print(thap)
''', '''
Giả sử đã biết số túi là T, hãy tìm số tiền ít nhất. Cần tất cả T × K món, và mỗi loại chỉ dùng được nhiều nhất T món vì mỗi túi có nhiều nhất một món của loại đó.
Chỉ cần thỏa mãn điều này là chia được: xếp các món cùng loại đứng liền nhau rồi lần lượt bỏ vào túi 1, 2, ..., T, 1, 2, ... thì không túi nào có hai món cùng loại.
Vì vậy số tiền ít nhất có được bằng cách lấy từ loại rẻ nhất, mỗi loại lấy nhiều nhất có thể nhưng không quá T món, tới khi đủ T × K món.
Nếu làm được T túi thì bỏ bớt một túi là được T - 1 túi với ít tiền hơn. Vậy có thể tìm kiếm nhị phân số túi nhiều nhất cho từng khách.
''', ['3 3\n5 2 4\n2 3 1\n20 2\n6 2\n5 2', '2 2\n3 3\n4 1\n100 1\n100 2'], _qn, _qn2,
    an=[('1 1\n1\n1\n1 1', 'Chỉ có một món quà.'), ('3 2\n1 1 9\n5 1 1\n100 2\n10 3', 'Tiền còn nhiều nhưng không đủ quà khác loại.')],
    lon=[(['300 50\n', R(3, 300, 1, 1000000), '\n', R(4, 300, 1, 1000000000), '\n', L(5, 49, [1000000000000, 1000000000000000000], [1, 300]), '\n1000000000000000000 300'], 'N, Q và M lớn nhất.'), (['300 50\n', A(300, 1000000, -1), '\n', X(300, '1000000000', ' '), '\n', L(6, 50, [1000000000, 1000000000000000000], [1, 30])], 'Loại nào cũng có một tỉ món.')],
    ten={'M': '[d[0] for d in dong[3:]]'}, ngoai=('T',))


# ---------------------------------------------------------------- Bài đăng
def _bd(r):
    n, q = r.randint(1, 9), r.randint(1, 4)
    k = r.choice([2, 4, 8])
    return '\n'.join([f'{n} {q}', ' '.join(str(r.randint(1, k)) for _ in range(n)), *('{} {}'.format(*sorted(r.randint(1, n) for _ in range(2))) for _ in range(q))])


def _bd2(t):
    (n, _), a, *hoi = dong(t)
    return [sum(not set(a[i:j]) & set(a[:i] + a[j:]) for i in range(u - 1, v) for j in range(i + 1, v + 1)) for u, v in hoi]


bai('voi26n1-c', 4, 'Đếm đoạn, gom câu hỏi theo đầu trái', '''
Một trang tin có N bài đăng xếp theo thứ tự thời gian, bài thứ i do tác giả số A_i viết.
Một đoạn gồm các bài đăng liền nhau gọi là trọn vẹn nếu với mỗi tác giả có bài trong đoạn, tất cả các bài của tác giả đó đều nằm trong đoạn.
Có Q câu hỏi, mỗi câu gồm hai số U và V: có bao nhiêu đoạn trọn vẹn nằm trong phần từ bài thứ U tới bài thứ V?
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; Q dòng sau, mỗi dòng gồm hai số U V.
Ra: Q dòng, mỗi dòng là câu trả lời của một câu hỏi.
Giới hạn: 1 ≤ N ≤ 800, 1 ≤ Q ≤ 300, 1 ≤ A_i ≤ 10^9, 1 ≤ U ≤ V ≤ N.
''', '''
import sys

doc = sys.stdin.readline
n, q = map(int, doc().split())
a = list(map(int, doc().split()))
bai_dau = {}
bai_cuoi = {}
for i, x in enumerate(a):
    bai_dau.setdefault(x, i)
    bai_cuoi[x] = i
dau = [bai_dau[x] for x in a]
cuoi = [bai_cuoi[x] for x in a]

cau_hoi = [[] for _ in range(n)]
for i in range(q):
    u, v = map(int, doc().split())
    cau_hoi[u - 1].append((v - 1, i))
tra_loi = [0] * q
# so[r]: số đoạn trọn vẹn nằm trong phần từ l tới r
so = [0] * n
for l in range(n - 1, -1, -1):
    dem = 0
    # Đoạn bắt đầu từ l phải kéo dài tới vị trí xa mới có thể trọn vẹn
    xa = l
    for r in range(l, n):
        # Tác giả đã có bài trước l thì không đoạn nào từ đây trở đi trọn vẹn được nữa
        xa = max(xa, cuoi[r] if dau[r] >= l else n)
        if r == xa:
            dem += 1
        so[r] += dem
    for v, i in cau_hoi[l]:
        tra_loi[i] = so[v]
print(*tra_loi, sep='\\n')
''', '''
Với mỗi tác giả, tìm trước vị trí bài đầu tiên và bài cuối cùng. Đoạn từ L tới R trọn vẹn khi mọi bài trong đoạn đều có bài đầu của tác giả không đứng trước L và bài cuối không đứng sau R.
Cố định L và cho R tăng dần, chỉ cần nhớ vị trí xa nhất trong các bài cuối đã gặp. Đoạn trọn vẹn khi R đúng bằng vị trí xa nhất đó. Nếu gặp tác giả đã có bài trước L thì các đoạn dài hơn cũng không trọn vẹn được.
Làm như vậy thì xét hết mọi đoạn trong khoảng N × N / 2 bước. Nhưng đếm lại từ đầu cho từng câu hỏi thì quá chậm.
Hãy xét L từ phải sang trái và giữ một mảng: với mỗi R, có bao nhiêu đoạn trọn vẹn nằm trong phần từ L tới R. Khi thêm một giá trị L mới, số này tăng thêm đúng bằng số đoạn trọn vẹn bắt đầu từ L và kết thúc không quá R. Câu hỏi có U bằng L thì trả lời ngay lúc đó.
''', ['7 3\n1 2 2 3 1 4 4\n1 7\n2 4\n5 6', '3 2\n5 5 5\n1 3\n1 2'], _bd, _bd2,
    an=[('1 1\n1000000000\n1 1', 'Chỉ có một bài đăng.'), ('5 2\n1 2 3 4 5\n1 5\n2 4', 'Mỗi tác giả viết một bài nên đoạn nào cũng trọn vẹn.')],
    lon=[(['800 300\n', A(800, 1, 1), '\n', L(3, 299, [1, 400], [401, 800]), '\n1 800'], 'N và Q lớn nhất, mỗi tác giả viết một bài.'), (['800 300\n', R(4, 800, 1, 1000000), '\n', L(5, 300, [1, 300], [500, 800])], 'Hầu hết tác giả chỉ có một bài.'), (['800 300\n', X(200, '1 1 2 2', ' '), '\n', L(6, 300, [1, 10], [790, 800])], 'Chỉ có hai tác giả.')],
    ten={'A': 'dong[1]'}, ngoai=('L', 'R'))
