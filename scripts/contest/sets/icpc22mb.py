"""ICPC miền Bắc 2022. PyHero viết lại đề, lời giải và test."""
from collections import deque
from itertools import product
from math import factorial

from kit import L, M, R, S, X, bai, dong

# Các điểm của trò chơi ở bài A: hàng thứ h có h điểm
_DIEM = {(h, k): h * (h - 1) // 2 + k + 1 for h in range(1, 5) for k in range(h)}
_CANH = sorted([(_DIEM[h, k], _DIEM[h, k + 1]) for h in range(1, 5) for k in range(h - 1)]
               + [(_DIEM[h, k], _DIEM[h + 1, k + e]) for h in range(1, 4) for k in range(h) for e in (0, 1)])


def _tw(r):
    ra = [str(t := r.randint(1, 2))]
    for _ in range(t):
        m = r.randint(12, 18)
        ra += [str(m), *(f'{a} {b}' for a, b in r.sample(_CANH, m))]
    return '\n'.join(ra)


def _tw2(t):
    d, kq, i = dong(t), [], 1
    tam_giac = [b for b in product(range(1, 11), repeat=3) if b[0] < b[1] < b[2] and {(b[0], b[1]), (b[0], b[2]), (b[1], b[2])} <= set(_CANH)]

    def xong(co, e):
        return sum(set(e) <= set(b) and all(x in co for x in ((b[0], b[1]), (b[0], b[2]), (b[1], b[2]))) for b in tam_giac)

    def choi(co, nguoi, diem):
        """Người 0 thắng thì trả về 0, người 1 thắng thì trả về 1."""
        if len(co) == 18:
            return int(diem[1] > diem[0])
        for e in _CANH:
            if e not in co:
                an = xong(co | {e}, e)
                moi = (diem[0] + an, diem[1]) if nguoi == 0 else (diem[0], diem[1] + an)
                if choi(co | {e}, nguoi if an else 1 - nguoi, moi) == nguoi:
                    return nguoi
        return 1 - nguoi
    for van in range(1, d[0][0] + 1):
        co, nguoi, diem = frozenset(), 0, (0, 0)
        for e in d[i + 1:i + 1 + d[i][0]]:
            co |= {tuple(e)}
            an = xong(co, e)
            diem = (diem[0] + an, diem[1]) if nguoi == 0 else (diem[0], diem[1] + an)
            nguoi = nguoi if an else 1 - nguoi
        i += d[i][0] + 1
        kq.append(f"Game {van}: {'AB'[choi(co, nguoi, diem)]} wins.")
    return kq


bai('icpc22mb-a', 5, 'Trò chơi hai người, ghi nhớ trạng thái', '''
Hai bạn A và B chơi trên 10 điểm xếp thành hình tam giác: hàng thứ nhất có điểm 1; hàng thứ hai có điểm 2, 3; hàng thứ ba có điểm 4, 5, 6; hàng thứ tư có điểm 7, 8, 9, 10.
Hai điểm kề nhau thì có thể nối bằng một đoạn. Hai điểm kề nhau là hai điểm đứng liền nhau trong một hàng, hoặc điểm thứ k của một hàng với điểm thứ k và thứ k + 1 của hàng ngay bên dưới. Có tất cả 18 đoạn, tạo thành 9 tam giác nhỏ có cạnh là một đoạn.
Hai bạn lần lượt nối, A đi trước. Mỗi đoạn chỉ được nối một lần. Bạn nào nối xong mà làm hoàn thành một hoặc nhiều tam giác nhỏ thì được những tam giác đó và phải đi tiếp một lượt nữa. Khi đã nối hết các đoạn, ai có nhiều tam giác hơn thì thắng.
Cho biết M lượt đầu tiên của một ván. Từ đó trở đi cả hai đều chơi hay nhất có thể. Hỏi ai thắng?
Vào: dòng đầu là số ván T; mỗi ván gồm một dòng ghi M, sau đó là M dòng, mỗi dòng gồm hai điểm I và J (I < J) được nối ở lượt đó.
Ra: gồm T dòng, dòng thứ k ghi Game k: A wins. hoặc Game k: B wins.
Giới hạn: 1 ≤ T ≤ 5, 9 ≤ M ≤ 18, mọi lượt đi đều đúng luật.
''', '''
from functools import cache

# Đánh số các điểm và liệt kê các tam giác nhỏ
diem = {}
for hang in range(4):
    for k in range(hang + 1):
        diem[hang, k] = len(diem) + 1
tam_giac = []
for hang, k in diem:
    if hang < 3:
        tam_giac.append((diem[hang, k], diem[hang + 1, k], diem[hang + 1, k + 1]))
    if k < hang < 3:
        tam_giac.append((diem[hang, k], diem[hang, k + 1], diem[hang + 1, k + 1]))

so_hieu = {}  # số hiệu của mỗi đoạn, dùng làm số thứ tự bit
bo_ba = []    # mỗi tam giác nhỏ là một số có ba bit bằng 1
for a, b, c in tam_giac:
    bo_ba.append(sum(1 << so_hieu.setdefault(doan, len(so_hieu)) for doan in ((a, b), (a, c), (b, c))))
DU = 2 ** 18 - 1

def an_duoc(da_noi, doan):
    """Số tam giác vừa hoàn thành khi nối thêm đoạn này."""
    return sum(t >> doan & 1 and t & ~da_noi == 1 << doan for t in bo_ba)

@cache
def hon(da_noi):
    """Người sắp đi sẽ hơn đối thủ nhiều nhất bao nhiêu tam giác, tính từ lúc này."""
    if da_noi == DU:
        return 0
    tot = -9
    for doan in range(18):
        if not da_noi >> doan & 1:
            an = an_duoc(da_noi, doan)
            sau = hon(da_noi | 1 << doan)
            tot = max(tot, an + sau if an else -sau)
    return tot

t = int(input())
for van in range(1, t + 1):
    m = int(input())
    da_noi = 0
    a_hon = 0   # A đang hơn B mấy tam giác
    luot = 1    # 1 là tới lượt A, -1 là tới lượt B
    for _ in range(m):
        doan = so_hieu[tuple(map(int, input().split()))]
        an = an_duoc(da_noi, doan)
        a_hon += luot * an
        if an == 0:
            luot = -luot
        da_noi |= 1 << doan
    a_hon += luot * hon(da_noi)
    print(f"Game {van}: {'A' if a_hon > 0 else 'B'} wins.")
''', '''
Trước hết liệt kê 18 đoạn và 9 tam giác nhỏ. Mỗi tam giác nhỏ gồm hai điểm liền nhau trên một hàng và một điểm ở hàng trên hoặc hàng dưới.
Tình hình còn lại của ván chơi chỉ phụ thuộc vào những đoạn nào đã được nối, không phụ thuộc vào thứ tự nối. Lưu tập các đoạn đã nối bằng một số nhị phân 18 bit.
Gọi H là số tam giác mà người sắp đi sẽ hơn được đối thủ từ lúc này tới hết ván, nếu cả hai chơi hay nhất. Thử từng đoạn chưa nối: nếu ăn được tam giác thì người đó đi tiếp nên cộng H của tình hình mới, nếu không thì tới lượt đối thủ nên lấy số đối của H.
Ghi nhớ kết quả của từng tập để không tính lại. Còn nhiều nhất 9 đoạn chưa nối nên có không quá 512 tập cho mỗi ván. Có 9 tam giác là số lẻ nên không bao giờ hòa.
''', ['2\n10\n1 2\n1 3\n2 3\n4 5\n5 6\n7 8\n8 9\n9 10\n2 4\n3 6\n12\n1 2\n2 4\n4 7\n7 8\n8 9\n9 10\n6 10\n3 6\n1 3\n2 5\n3 5\n4 5'], _tw, _tw2,
    an=[('1\n18\n' + '\n'.join(f'{a} {b}' for a, b in _CANH), 'Mọi đoạn đều đã được nối.'), ('1\n17\n' + '\n'.join(f'{a} {b}' for a, b in _CANH[1:]), 'Chỉ còn một đoạn.')],
    lon=[('5\n' + '\n'.join('9\n' + '\n'.join(f'{a} {b}' for a, b in [_CANH[(i * k + j) % 18] for i in range(9)]) for j, k in enumerate((1, 5, 7, 11, 13))), 'T lớn nhất, mỗi ván còn nhiều đoạn nhất.')],
    ten={'T': 'dong[0][0]', 'M': 'dong[1][0]'}, ngoai=('I', 'J', 'k'))


def _mv2(t):
    (m, _, s), *p = dong(t)
    xa = {s: 0}
    while True:
        them = {(x * a + b) % m: d + 1 for x, d in xa.items() for a, b in p}
        moi = {x: d for x, d in them.items() if x not in xa or d < xa[x]}
        if not moi:
            return xa.get(0, -1)
        xa |= moi


bai('icpc22mb-b', 4, 'Loang trên các số dư', '''
Cho số M, số ban đầu S và N cặp số A_i, B_i. Ở mỗi bước, bạn chọn một cặp A_i, B_i tùy ý, nhân số đang có với A_i, cộng thêm B_i rồi lấy số dư khi chia cho M.
Hỏi cần ít nhất bao nhiêu bước để số đang có bằng 0?
Vào: dòng đầu là M, N và S; N dòng tiếp theo, mỗi dòng gồm A_i và B_i.
Ra: số bước ít nhất, hoặc -1 nếu không bao giờ được số 0.
Giới hạn: 2 ≤ M ≤ 20000, 1 ≤ N ≤ 10, 1 ≤ S < M, 0 ≤ A_i, B_i ≤ 10^9.
''', '''
m, n, s = map(int, input().split())
cap = [tuple(map(int, input().split())) for _ in range(n)]
# buoc[x]: số bước ít nhất để có số x, -1 là chưa có được
buoc = [-1] * m
buoc[s] = 0
hang = [s]
for x in hang:
    for a, b in cap:
        y = (x * a + b) % m
        if buoc[y] == -1:
            buoc[y] = buoc[x] + 1
            hang.append(y)
print(buoc[0])
''', '''
Số đang có luôn là một số dư từ 0 đến M - 1, nên chỉ có M trường hợp khác nhau.
Xem mỗi số dư là một điểm, mỗi cách biến đổi là một mũi tên đi từ điểm này sang điểm khác. Cần tìm đường ngắn nhất từ S tới 0.
Loang theo từng lớp: các số có được sau 1 bước, rồi 2 bước, rồi 3 bước. Số nào đã gặp thì không xét lại, vì lần gặp đầu tiên luôn là sớm nhất.
Mỗi số được xét một lần với N cách biến đổi, tổng cộng nhiều nhất 200 nghìn bước.
''', ['7 2 3\n2 0\n1 2', '6 1 1\n5 0'], lambda r: f"{(m := r.randint(2, 30))} {(n := r.randint(1, 3))} {r.randint(1, m - 1)}\n" + '\n'.join(f'{r.randint(0, 40)} {r.randint(0, 40)}' for _ in range(n)), _mv2,
    an=[('2 1 1\n0 0', 'Nhân với 0 thì được số 0 ngay.'), ('10 2 9\n1 1\n3 3', 'Chỉ cần một bước.'), ('8 1 1\n3 1', 'Phải đi qua nhiều số khác nhau.')],
    lon=[('20000 1 1\n1 1', 'Phải đi qua gần hết các số.'), (['20000 10 19999\n', L(3, 9, [1, 1000000000], [1, 1000000000]), '\n1000000000 1000000000'], 'M và N lớn nhất.'), (['19683 10 19682\n', '\n'.join(f'{3 * i + 1} {(3 * i * 1000 + 9)}' for i in range(10))], 'Không bao giờ được số 0.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]'})


def _may(r):
    o = {(r.randint(0, 5), r.randint(0, 5))}
    for _ in range(r.randint(0, 11)):
        x, y = r.choice(sorted(o))
        a, b = r.choice([(1, 0), (0, 1), (-1, 0), (0, -1)])
        if x + a >= 0 and y + b >= 0:
            o.add((x + a, y + b))
    o = r.sample(sorted(o), len(o))
    return '\n'.join([str(len(o)), *(f'{x} {y}' for x, y in o)])


def _may2(t):
    _, *o = dong(t)
    ke = [sum(1 << j for j, (u, v) in enumerate(o) if abs(x - u) + abs(y - v) == 1) for x, y in o]

    def chon(con):
        """Số ô nhiều nhất chọn được trong tập con sao cho không có hai ô kề nhau."""
        if not con:
            return 0
        i = con.bit_length() - 1
        con ^= 1 << i
        return max(1 + chon(con & ~ke[i]), chon(con) if con & ke[i] else 0)
    return chon((1 << len(o)) - 1)


bai('icpc22mb-c', 5, 'Cặp ghép trên bảng ô', '''
Trường muốn đặt thật nhiều máy bán nước tự động. Có N vị trí được phép đặt máy, mỗi vị trí có tọa độ là hai số nguyên, tính bằng mét. Các vị trí khác nhau và nối liền với nhau: từ một vị trí có thể đi tới mọi vị trí khác qua các bước, mỗi bước thay đổi một tọa độ đúng 1 mét và chỉ đứng ở các vị trí đã cho.
Để an toàn, hai máy bất kỳ phải cách nhau ít nhất 1,3 mét theo đường thẳng. Hỏi đặt được nhiều nhất bao nhiêu máy?
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm tọa độ X_i, Y_i của một vị trí.
Ra: số máy nhiều nhất.
Giới hạn: 1 ≤ N ≤ 1000, 0 ≤ X_i, Y_i ≤ 10^9.
''', '''
n = int(input())
o = [tuple(map(int, input().split())) for _ in range(n)]
co = set(o)
ban = {}  # ban[p]: vị trí đang được ghép cặp với p

def ghep(goc):
    """Tìm đường để ghép thêm được vị trí goc, đi lần lượt theo từng lớp."""
    tu = {}
    hang = [goc]
    for x, y in hang:
        for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if p in co and p not in tu:
                tu[p] = x, y
                if p not in ban:
                    # Đổi cặp ngược về tới goc
                    while p is not None:
                        q = tu[p]
                        cu = ban.get(q)
                        ban[p], ban[q] = q, p
                        p = cu
                    return 1
                hang.append(ban[p])
    return 0

# Chỉ cần tìm cặp cho các vị trí có tổng tọa độ chẵn
so_cap = 0
for p in o:
    if sum(p) % 2 == 0:
        so_cap += ghep(p)
print(n - so_cap)
''', '''
Hai vị trí cách nhau đúng 1 mét thì không được đặt cả hai máy. Hai vị trí chéo nhau cách khoảng 1,41 mét nên vẫn được. Vậy chỉ cần tránh hai vị trí kề nhau theo hàng hoặc cột.
Hai vị trí kề nhau luôn có một vị trí có tổng tọa độ chẵn, một vị trí có tổng tọa độ lẻ. Các vị trí chia thành hai nhóm như bàn cờ.
Ghép các vị trí kề nhau thành từng cặp, mỗi vị trí thuộc nhiều nhất một cặp. Mỗi cặp phải bỏ trống ít nhất một vị trí. Với hai nhóm như trên, số vị trí phải bỏ đúng bằng số cặp nhiều nhất ghép được.
Để ghép được nhiều nhất, lần lượt tìm cặp cho từng vị trí ở nhóm chẵn. Nếu các vị trí bên cạnh đều đã có cặp thì thử đổi cặp của chúng sang vị trí khác.
''', ['5\n0 0\n1 0\n2 0\n1 1\n1 2', '6\n3 3\n3 4\n4 3\n4 4\n5 3\n5 4'], _may, _may2,
    an=[('1\n0 0', 'Chỉ có một vị trí.'), ('2\n1000000000 1000000000\n999999999 1000000000', 'Tọa độ lớn nhất.'), ('5\n1 1\n0 1\n2 1\n1 0\n1 2', 'Bỏ vị trí ở giữa thì đặt được bốn máy.')],
    lon=[(['1000\n', '\n'.join(f'{x} {y}' for x in range(40) for y in range(25))], 'N lớn nhất, các vị trí tạo thành hình chữ nhật.'), (['1000\n', '\n'.join(f'{x} {y}' for x, y in [(x, 0) for x in range(200)] + [(x, y) for x in range(0, 200, 2) for y in range(1, 9)])], 'Hình giống chiếc lược.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'})


def _md2(t):
    y = int(t)
    if y == 1:
        return 0
    # can[v]: số chữ số ít nhất để tổng giai thừa bằng v
    can = [0]
    for v in range(1, y + 1):
        can.append(1 + min(can[v - factorial(c)] for c in range(10) if factorial(c) <= v))
    kq = ''
    while y:
        c = next(c for c in range(0 if kq else 1, 10) if factorial(c) <= y and can[y - factorial(c)] == can[y] - 1)
        kq += str(c)
        y -= factorial(c)
    return kq


bai('icpc22mb-d', 5, 'Tham lam với giai thừa', '''
Giai thừa của một chữ số là tích các số từ 1 đến chữ số đó, riêng giai thừa của 0 bằng 1. Ví dụ giai thừa của 4 là 1 x 2 x 3 x 4 = 24.
Với số tự nhiên x, gọi f(x) là tổng giai thừa của các chữ số của x. Ví dụ f(105) = 1 + 1 + 120 = 122.
Cho số Y. Hãy tìm số tự nhiên x nhỏ nhất sao cho f(x) = Y. Số 0 cũng là số tự nhiên.
Vào: một dòng là số Y.
Ra: số x tìm được. Kết quả có thể có hàng nghìn chữ số.
Giới hạn: 1 ≤ Y ≤ 10^9.
''', '''
y = int(input())
if y == 1:
    print(0)
else:
    gt = 362880  # giai thừa của 9
    kq = ''
    for c in range(9, 0, -1):
        # Dùng chữ số c nhiều nhất có thể rồi đặt vào phía trước
        kq = str(c) * (y // gt) + kq
        y %= gt
        gt //= c
    print(kq)
''', '''
Số nhỏ hơn là số có ít chữ số hơn. Vậy trước hết phải dùng ít chữ số nhất, sau đó mới xếp các chữ số cho nhỏ nhất.
Giai thừa của mỗi chữ số đều chia hết cho giai thừa của chữ số nhỏ hơn: dùng c + 1 chữ số c thì thay được bằng một chữ số c + 1. Vì vậy cứ dùng chữ số 9 nhiều nhất có thể, phần dư dùng chữ số 8, rồi 7, và cứ thế.
Đã có các chữ số thì xếp chúng tăng dần từ trái sang phải để được số nhỏ nhất.
Trường hợp riêng: Y = 1 thì x = 0 nhỏ hơn x = 1, vì giai thừa của 0 cũng bằng 1. Trong các trường hợp khác không nên dùng chữ số 0, vì chữ số 1 đứng đầu cho số nhỏ hơn.
''', ['8', '126'], lambda r: str(r.randint(1, r.choice([30, 160]))), _md2,
    an=[('1', 'Số 0 cũng có f bằng 1.'), ('2', 'Dùng chữ số 2 thì chỉ cần một chữ số.'), ('5040', 'Đúng bằng giai thừa của 7.'), ('719', 'Phải dùng nhiều chữ số khác nhau.')],
    lon=[('1000000000', 'Y lớn nhất.'), ('999999999', 'Kết quả có hàng nghìn chữ số.'), ('362879', 'Dùng mọi chữ số từ 1 đến 8, mỗi chữ số nhiều lần nhất.')], ngoai=('x', 'f'))


def _fn2(t):
    f, vi_tri = [1], {}
    kq = []
    hoi = dong(t)[1:]
    can = {(p * k, q * k) for p, q in hoi for k in [1]}
    from fractions import Fraction
    can = {Fraction(p, q) for p, q in hoi}
    n = 1
    while len(vi_tri) < len(can):
        f.append(f[n // 2] if n % 2 else f[n // 2] + f[n // 2 - 1])
        x = Fraction(f[n - 1], f[n])
        if x in can and x not in vi_tri:
            vi_tri[x] = n - 1
        n += 1
    for p, q in hoi:
        kq.append(vi_tri[Fraction(p, q)])
    return kq


bai('icpc22mb-e', 5, 'Lần ngược công thức, thuật toán Euclid', '''
Dãy số f được tính như sau: f(0) = 1. Với số chẵn 2 x k (k ≥ 1) thì f(2 x k) = f(k) + f(k - 1). Với số lẻ 2 x k + 1 thì f(2 x k + 1) = f(k). Các số đầu tiên của dãy là 1, 1, 2, 1, 3, 2, 3, 1, 4.
Cho hai số P và Q. Hãy tìm số tự nhiên n nhỏ nhất sao cho phân số P / Q bằng f(n) / f(n + 1). Người ta chứng minh được rằng luôn có số n như vậy.
Có T câu hỏi, trả lời từng câu.
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng gồm P và Q.
Ra: gồm T dòng, mỗi dòng là số n tìm được. Kết quả có thể rất lớn.
Giới hạn: 1 ≤ T ≤ 10, 1 ≤ P, Q ≤ 800.
''', '''
from math import gcd

t = int(input())
for _ in range(t):
    p, q = map(int, input().split())
    u = gcd(p, q)
    p //= u
    q //= u
    # Đi ngược về phân số 1 / 1 ứng với n = 0, ghi lại từng bước
    buoc = []
    while p != q:
        if p < q:
            q -= p
            buoc.append(1)
        else:
            p -= q
            buoc.append(2)
    n = 0
    for x in reversed(buoc):
        n = 2 * n + x
    print(n)
''', '''
Hai số liền nhau của dãy không có ước chung nào lớn hơn 1, nên trước hết hãy rút gọn phân số P / Q.
Xét n lẻ, n = 2 x k + 1: khi đó f(n) = f(k), còn f(n + 1) = f(k + 1) + f(k). Phân số này nhỏ hơn 1. Lấy mẫu trừ tử thì được đúng phân số ứng với k.
Xét n chẵn khác 0, n = 2 x k + 2: khi đó f(n) = f(k + 1) + f(k), còn f(n + 1) = f(k + 1). Phân số này lớn hơn 1. Lấy tử trừ mẫu thì được đúng phân số ứng với k.
Cứ trừ như vậy cho tới khi được 1 / 1, ứng với n = 0. Sau đó đi ngược lại: mỗi bước, n mới bằng 2 x n + 1 hoặc 2 x n + 2. Mỗi phân số chỉ có đúng một đường đi nên cũng chỉ có đúng một số n.
''', ['3\n3 2\n1 3\n4 4', '2\n5 3\n6 4'], lambda r: '\n'.join([str(t := r.randint(1, 4)), *(f'{r.randint(1, 9)} {r.randint(1, 9)}' for _ in range(t))]), _fn2,
    an=[('1\n1 1', 'Phân số bằng 1 ứng với n = 0.'), ('2\n10 1\n1 10', 'Tử hoặc mẫu bằng 1.'), ('1\n12 8', 'Phân số chưa rút gọn.')],
    lon=[('10\n800 1\n1 800\n799 800\n800 799\n800 800\n377 610\n610 377\n640 800\n123 457\n701 13', 'T, P và Q lớn nhất.')],
    ten={'P': '[x[0] for x in dong[1:]]', 'Q': '[x[1] for x in dong[1:]]'}, ngoai=('n', 'f', 'k'))


def _qua(r):
    n = r.randint(1, 6)
    m = r.randint(1, 10)
    canh = [(r.randint(1, n), r.randint(1, n)) for _ in range(m)]
    con, viec, tra = list(range(1, m + 1)), [], 0
    for _ in range(r.randint(1, 8)):
        if con and r.random() < 0.5:
            x = con.pop(r.randrange(len(con)))
            viec.append(f'1 {x - tra - 1}')
        else:
            v = r.randint(1, n)
            viec.append(f'2 {v}')
            tra = _xa(n, [c for i, c in enumerate(canh, 1) if i in con], v)
    if viec[-1][0] == '1':
        viec.append(f'2 {n}')
    return '\n'.join([f'{n} {m}', *(f'{u} {v}' for u, v in canh), str(len(viec)), *viec])


def _xa(n, canh, dich):
    xa = [0 if v == 1 else 10 ** 6 for v in range(n + 1)]
    for _ in range(n):
        for u, v in canh:
            xa[v] = min(xa[v], xa[u] + 1)
    return xa[dich] if xa[dich] < 10 ** 6 else -1


def _qua2(t):
    (n, m), *d = dong(t)
    canh, kq, tra = dict(enumerate(d[:m], 1)), [], 0
    for k, x in d[m + 1:]:
        if k == 1:
            canh.pop(x + tra + 1)
        else:
            tra = _xa(n, canh.values(), x)
            kq.append(tra)
    return kq


bai('icpc22mb-f', 4, 'Loang nhiều lần, xóa cạnh', '''
Bố tặng con một đồ thị có hướng gồm N đỉnh đánh số từ 1 đến N và M cạnh đánh số từ 1 đến M, cạnh thứ i đi từ đỉnh U_i tới đỉnh V_i. Hai bố con chơi Q lượt, mỗi lượt thuộc một trong hai loại:
Loại 1: dòng 1 x, xóa cạnh có số thứ tự x + s + 1, trong đó s là câu trả lời của lượt loại 2 gần nhất. Nếu chưa có lượt loại 2 nào thì s = 0. Vì s có thể khác 0 nên x có thể bằng 0 hoặc là số âm.
Loại 2: dòng 2 v, hỏi đường đi ngắn nhất từ đỉnh 1 tới đỉnh v gồm bao nhiêu cạnh. Nếu không có đường đi thì câu trả lời là -1.
Hãy trả lời các lượt loại 2.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm U_i và V_i; dòng tiếp theo là số Q; Q dòng cuối, mỗi dòng là một lượt chơi. Mỗi cạnh bị xóa nhiều nhất một lần.
Ra: với mỗi lượt loại 2, in câu trả lời trên một dòng. Có ít nhất một lượt loại 2.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ M ≤ 2000, 1 ≤ Q ≤ 200, 1 ≤ U_i, V_i ≤ N.
''', '''
n, m = map(int, input().split())
ke = [[] for _ in range(n + 1)]  # ke[u]: các cặp (đỉnh đến, số thứ tự của cạnh)
for i in range(1, m + 1):
    u, v = map(int, input().split())
    ke[u].append((v, i))

da_xoa = set()

def duong_ngan_nhat(dich):
    xa = [-1] * (n + 1)
    xa[1] = 0
    hang = [1]
    for u in hang:
        if u == dich:
            break
        for v, i in ke[u]:
            if xa[v] == -1 and i not in da_xoa:
                xa[v] = xa[u] + 1
                hang.append(v)
    return xa[dich]

s = 0
q = int(input())
for _ in range(q):
    loai, x = map(int, input().split())
    if loai == 1:
        da_xoa.add(x + s + 1)
    else:
        s = duong_ngan_nhat(x)
        print(s)
''', '''
Mọi cạnh đều dài như nhau nên đường đi ngắn nhất tìm được bằng cách loang từ đỉnh 1 theo từng lớp.
Muốn xóa cạnh, không cần sửa danh sách kề. Chỉ cần ghi số thứ tự của cạnh vào một tập các cạnh đã xóa, khi loang gặp cạnh trong tập này thì bỏ qua.
Vì vậy trong danh sách kề, bên cạnh đỉnh đến phải lưu thêm số thứ tự của cạnh.
Phải làm lần lượt từng lượt vì số thứ tự cạnh cần xóa phụ thuộc vào câu trả lời trước đó. Mỗi câu hỏi loang lại một lần, nhiều nhất 200 lần qua 2000 cạnh.
''', ['3 4\n1 2\n2 3\n1 3\n3 2\n6\n2 3\n1 1\n2 3\n1 -2\n2 2\n2 1', '2 1\n2 1\n1\n2 2'], _qua, _qua2,
    an=[('1 1\n1 1\n2\n2 1\n1 0', 'Chỉ có một đỉnh.'), ('3 3\n1 2\n1 2\n2 3\n4\n1 0\n2 3\n1 -1\n2 3', 'Hai cạnh nối cùng hai đỉnh.')],
    lon=[(['500 2000\n', '\n'.join(f'{i} {i + 1}' for i in range(1, 500)), '\n', L(3, 1501, [250, 500], [1, 249]), '\n200\n', X(200, '2 500', '\n')], 'N, M và Q lớn nhất, đường đi rất dài.'), (['500 2000\n', '\n'.join(f'{(i * 7) % 60 + 1 + i % 5 * 60} {(i * 11) % 60 + 1 + (i % 5 + i % 3) * 60}' for i in range(2000)), '\n199\n', '\n'.join(f'1 {i * 13}' for i in range(150)), '\n', L(5, 49, [2, 2], [1, 480])], 'Xóa nhiều cạnh.')],
    ten={'M': 'dong[0][1]', 'U': '[x[0] for x in dong[1:dong[0][1]+1]]', 'V': '[x[1] for x in dong[1:dong[0][1]+1]]', 'Q': 'dong[dong[0][1]+1][0]'}, ngoai=('x', 's', 'v'))


def _bh2(t):
    kq = []
    for s in t.split('\n')[1:]:
        dem = {}
        for i in range(len(s)):
            for j in range(i + 1, len(s) + 1):
                dem[s[i:j]] = dem.get(s[i:j], 0) + 1
        kq.append(sum(len(x) * c * sum(ord(y) - 96 for y in x) for x, c in dem.items()) % 1000000007)
    return kq


bai('icpc22mb-g', 5, 'Tính phần đóng góp của từng chữ cái', '''
Một lời bài hát được viết thành xâu S gồm các chữ cái thường. Mỗi chữ cái có giá trị bằng thứ tự của nó trong bảng chữ cái: a là 1, b là 2, ..., z là 26.
Với mỗi đoạn con T khác nhau của S (đoạn con gồm các ký tự liền nhau), lấy tích của ba số: độ dài của T, số lần T xuất hiện trong S, tổng giá trị các chữ cái của T. Vẻ đẹp của S là tổng các tích này.
Cho G lời bài hát, hãy tính vẻ đẹp của từng lời.
Vào: dòng đầu là số G; G dòng tiếp theo, mỗi dòng là một xâu.
Ra: gồm G dòng, mỗi dòng là vẻ đẹp chia cho 1000000007 lấy số dư.
Giới hạn: 1 ≤ G ≤ 10, mỗi xâu có ít nhất một chữ cái, tổng độ dài các xâu không quá 100000.
''', '''
MOD = 1000000007
g = int(input())
for _ in range(g):
    s = input()
    n = len(s)
    tong = 0
    for i, c in enumerate(s, 1):
        # Có i cách chọn đầu trái, n - i + 1 cách chọn đầu phải, độ dài trung bình là (n + 1) / 2
        tong += (ord(c) - 96) * i * (n - i + 1)
    print(tong * (n + 1) // 2 % MOD)
''', '''
Mỗi đoạn con khác nhau được nhân với số lần nó xuất hiện. Vậy cũng như xét mọi đoạn con ở mọi vị trí, mỗi đoạn tính độ dài nhân với tổng giá trị, không cần quan tâm chúng có trùng nhau không.
Đổi cách nhìn: thay vì xét từng đoạn, hãy xét từng chữ cái đóng góp bao nhiêu. Chữ cái ở vị trí i đóng góp giá trị của nó nhân với tổng độ dài của mọi đoạn chứa vị trí i.
Đầu trái có i cách chọn, đầu phải có n - i + 1 cách chọn. Với mỗi đoạn chứa i, ghép nó với đoạn đối xứng thì tổng hai độ dài luôn bằng n + 1.
Vậy tổng độ dài các đoạn chứa vị trí i là i x (n - i + 1) x (n + 1) / 2. Chỉ cần đi qua xâu một lần.
''', ['2\nba\nabc', '1\nzz'], lambda r: '\n'.join([str(g := r.randint(1, 3)), *(''.join(r.choice('abcz') for _ in range(r.randint(1, 8))) for _ in range(g))]), _bh2,
    an=[('1\na', 'Xâu chỉ có một chữ cái.'), ('2\naaaa\nabab', 'Có đoạn con xuất hiện nhiều lần.'), ('1\nzyxwvutsrqponm', 'Các chữ cái có giá trị lớn.')],
    lon=[(['10\n', X(9, 'qwertyuiop' * 100, '\n'), '\n', S(3, 91000, 'abcdefghijklmnopqrstuvwxyz')], 'G lớn nhất, tổng độ dài lớn nhất.'), (['1\n', X(100000, 'z')], 'Mọi chữ cái đều có giá trị lớn nhất.')],
    ten={'G': 'int(dong[0][0])'}, ngoai=('T', 'S'))


def _tv(r):
    ra, co = [], []
    for _ in range(r.randint(2, 12)):
        k = r.random()
        if co and k < 0.4:
            ra.append('MEDIAN')
        elif len(co) > 1 and k < 0.6:
            ra.append(f'OUT {co.pop(r.randrange(len(co)))}')
        else:
            co.append(r.randint(1, 9))
            ra.append(f'IN {co[-1]}')
    return '\n'.join([str(len(ra) + 1), *ra, 'MEDIAN'])


def _tv2(t):
    co, kq = [], []
    for x in t.split('\n')[1:]:
        k, *v = x.split()
        if k == 'IN':
            co.append(int(v[0]))
        elif k == 'OUT':
            co.remove(int(v[0]))
        else:
            a = sorted(co)
            y = a[len(a) // 2] + a[(len(a) - 1) // 2]
            kq.append(f"{y // 2}{'.5' if y % 2 else ''}")
    return kq


bai('icpc22mb-h', 4, 'Danh sách luôn có thứ tự', '''
Thầy Phương muốn biết trung vị năng lực của lớp để chọn bài phù hợp. Xếp năng lực của mọi học sinh trong lớp theo thứ tự tăng dần: nếu số học sinh là số lẻ thì trung vị là số đứng chính giữa, nếu là số chẵn thì trung vị là trung bình cộng của hai số đứng giữa.
Lúc đầu lớp chưa có ai. Có Q sự kiện, mỗi sự kiện thuộc một trong ba loại:
IN x: một học sinh có năng lực x vào lớp.
OUT x: một học sinh có năng lực x rời lớp. Lúc đó trong lớp chắc chắn có học sinh như vậy.
MEDIAN: thầy hỏi trung vị. Lúc đó lớp có ít nhất một học sinh.
Vào: dòng đầu là số Q; Q dòng tiếp theo, mỗi dòng là một sự kiện. Có ít nhất một sự kiện MEDIAN.
Ra: với mỗi sự kiện MEDIAN, in trung vị trên một dòng. Trung vị là số nguyên thì in số nguyên, không thì in một chữ số sau dấu chấm, ví dụ 2.5.
Giới hạn: 2 ≤ Q ≤ 5000, 1 ≤ x ≤ 10^9.
''', '''
from bisect import bisect_left, insort

lop = []  # năng lực của các học sinh, luôn xếp tăng dần
q = int(input())
for _ in range(q):
    loai, *x = input().split()
    if loai == 'IN':
        insort(lop, int(x[0]))
    elif loai == 'OUT':
        lop.pop(bisect_left(lop, int(x[0])))
    else:
        k = len(lop)
        # Cộng hai số đứng giữa, khi k lẻ thì đó là cùng một số
        tong = lop[k // 2] + lop[(k - 1) // 2]
        print(tong // 2 if tong % 2 == 0 else tong / 2)
''', '''
Sắp xếp lại cả lớp mỗi khi thầy hỏi thì chậm. Hãy giữ danh sách năng lực luôn có thứ tự tăng dần sau mỗi sự kiện.
Khi có học sinh vào, tìm chỗ đúng bằng tìm kiếm nhị phân rồi chèn vào. Hàm insort của thư viện bisect làm sẵn việc này.
Khi có học sinh rời lớp, cũng dùng tìm kiếm nhị phân để biết vị trí rồi xóa.
Trung vị của k số là trung bình của hai số ở vị trí k // 2 và (k - 1) // 2. Khi k lẻ, hai vị trí này trùng nhau. Chú ý cách in: chỉ in phần thập phân khi tổng hai số là số lẻ.
''', ['7\nIN 5\nMEDIAN\nIN 8\nMEDIAN\nIN 6\nOUT 5\nMEDIAN', '4\nIN 3\nIN 3\nMEDIAN\nOUT 3'], _tv, _tv2,
    an=[('2\nIN 1000000000\nMEDIAN', 'Lớp chỉ có một học sinh.'), ('6\nIN 1000000000\nIN 1\nMEDIAN\nIN 999999999\nOUT 1\nMEDIAN', 'Năng lực ở hai đầu giới hạn.'), ('8\nIN 4\nIN 4\nIN 7\nOUT 4\nMEDIAN\nOUT 7\nIN 1\nMEDIAN', 'Có hai học sinh cùng năng lực.')],
    lon=[(['5000\n', M(3, 4000, ['IN', [1, 1000000000]]), '\n', X(249, 'IN 7\nMEDIAN\nOUT 7\nIN 1000000000', '\n'), '\nMEDIAN\nIN 5\nMEDIAN\nIN 6'], 'Q lớn nhất.'), (['3801\n', M(4, 3000, ['IN', [1, 9]]), '\n', X(200, 'IN 4\nMEDIAN\nIN 5\nOUT 4', '\n'), '\nMEDIAN'], 'Rất nhiều học sinh cùng năng lực.')],
    ten={'Q': 'int(dong[0][0])', 'x': '[int(x[1]) for x in dong[1:] if len(x) > 1]'})


def _li2(t):
    _, a, *hoi = dong(t)
    kq = []
    for m, k in hoi:
        tot = 0
        for s in range(1 << m):
            y = [a[i] for i in range(m) if s >> i & 1]
            if len(y) > tot:
                # Dãy tăng dài nhất của y
                dai = []
                for i, x in enumerate(y):
                    dai.append(1 + max((dai[j] for j in range(i) if y[j] < x), default=0))
                if max(dai) <= k:
                    tot = len(y)
        kq.append(tot)
    return kq


bai('icpc22mb-i', 5, 'Dãy con tăng, chèn vào bảng Young', '''
Dãy con của một dãy là phần còn lại sau khi xóa một số phần tử (có thể không xóa) mà giữ nguyên thứ tự. Dãy con tăng dài nhất là dãy con dài nhất có các số tăng hẳn từ trái sang phải.
Cho dãy A gồm N số và Q câu hỏi. Mỗi câu hỏi cho hai số M và K: xét M số đầu tiên của dãy A, hãy chọn một dãy con Y dài nhất sao cho dãy con tăng dài nhất của Y có không quá K phần tử. Hỏi Y dài bao nhiêu?
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; Q dòng tiếp theo, mỗi dòng gồm M và K.
Ra: gồm Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ Q ≤ 200, 1 ≤ A_i ≤ 50000, 1 ≤ K ≤ M ≤ N.
''', '''
from bisect import bisect_left

n, q = map(int, input().split())
a = list(map(int, input().split()))

bang = []    # các hàng của bảng, mỗi hàng tăng hẳn
do_dai = []  # do_dai[i]: độ dài các hàng sau khi chèn i + 1 số đầu
for x in a:
    for hang in bang:
        i = bisect_left(hang, x)
        if i == len(hang):
            hang.append(x)
            break
        # x chiếm chỗ, số bị đẩy ra được chèn xuống hàng dưới
        hang[i], x = x, hang[i]
    else:
        bang.append([x])
    do_dai.append([len(hang) for hang in bang])

for _ in range(q):
    m, k = map(int, input().split())
    print(sum(min(dai, k) for dai in do_dai[m - 1]))
''', '''
Với K = 1, Y phải là dãy không tăng. Với K tổng quát, Y có dãy con tăng dài nhất không quá K khi và chỉ khi Y tách được thành K dãy con không tăng. Vậy cần chọn K dãy con không tăng, không dùng chung phần tử, có tổng độ dài lớn nhất.
Có một công cụ rất mạnh cho loại bài này là bảng Young. Chèn lần lượt từng số vào bảng: ở mỗi hàng, tìm số đầu tiên không nhỏ hơn x, thay nó bằng x, rồi mang số bị đẩy ra chèn xuống hàng dưới. Nếu không có số nào như vậy thì đặt x vào cuối hàng.
Định lý Greene cho biết: tổng độ dài lớn nhất của K dãy con không tăng bằng tổng số ô ở K cột đầu tiên của bảng.
Một hàng dài d đóng góp min(d, K) ô vào K cột đầu. Chèn từng số và ghi lại độ dài các hàng sau mỗi lần, mỗi câu hỏi chỉ cần cộng các giá trị này.
''', ['6 3\n3 1 4 1 5 2\n6 1\n6 2\n3 1', '4 2\n1 2 3 4\n4 1\n4 3'], lambda r: f"{(n := r.randint(1, 8))} {(q := r.randint(1, 3))}\n{' '.join(str(r.randint(1, 6)) for _ in range(n))}\n" + '\n'.join(f'{(m := r.randint(1, n))} {r.randint(1, min(m, 3))}' for _ in range(q)), _li2,
    an=[('1 1\n50000\n1 1', 'Dãy chỉ có một số.'), ('5 2\n7 7 7 7 7\n5 1\n5 5', 'Mọi số bằng nhau.'), ('7 2\n5 6 7 1 2 3 4\n7 1\n7 3', 'Dãy gồm hai đoạn tăng.')],
    lon=[(['500 200\n', R(3, 500, 1, 50000), '\n', '\n'.join(f'{500 - i} {i % 40 + 1}' for i in range(199)), '\n500 500'], 'N và Q lớn nhất.'), (['500 200\n', ' '.join(map(str, range(50000, 45000, -10))), '\n', X(200, '500 1', '\n')], 'Dãy giảm dần.')],
    ten={'M': '[x[0] for x in dong[2:]]', 'K': '[x[1] for x in dong[2:]]'}, ngoai=('Y',))


def _dt(r):
    n = r.randint(1, 5)
    canh = [(i, r.randrange(i)) for i in range(1, n)]
    canh = [c if r.random() < 0.5 else c[::-1] for c in canh]
    bac = [sum(i in c for c in canh) for i in range(n)]
    e = [max(1, b) + r.randint(0, 1 if n > 3 else 2) for b in bac]
    return '\n'.join([str(n), ' '.join(map(str, e)), *(f'{u} {v}' for u, v in canh)])


def _dt2(t):
    (n,), e, *canh = dong(t)
    ke = [[a + b - i for a, b in canh if i in (a, b)] for i in range(n)]
    tot = [0] * n
    thay = set()
    cho = [(0, tuple(e), 0)]
    while cho:
        u, con, dai = cho.pop()
        tot[u] = max(tot[u], dai)
        if con[u]:
            sau = con[:u] + (con[u] - 1,) + con[u + 1:]
            for v in ke[u]:
                if (v, sau) not in thay:
                    thay.add((v, sau))
                    cho.append((v, sau, dai + 1))
    return tot


bai('icpc22mb-j', 5, 'Tham lam trên cây, tách riêng phần bắt buộc', '''
Mi vẽ N chấm đánh số từ 0 đến N - 1 và nối chúng bằng N - 1 đoạn sao cho đi được từ chấm này tới mọi chấm khác theo các đoạn.
Mi muốn vẽ một nét liền bắt đầu từ chấm 0, đi dọc theo các đoạn rồi kết thúc ở chấm i. Một đoạn được đi qua nhiều lần, theo cả hai chiều. Tuy nhiên nét vẽ chỉ được rời khỏi chấm j nhiều nhất E_j lần. Độ dài của nét vẽ là số lần đi qua các đoạn.
Với mỗi i từ 0 đến N - 1, nét vẽ dài nhất từ chấm 0 tới chấm i dài bao nhiêu?
Vào: dòng đầu là số N; dòng hai gồm N số E_0, E_1, ..., E_N-1; N - 1 dòng cuối, mỗi dòng gồm hai chấm U_i và V_i có đoạn nối với nhau. Số E_j luôn không nhỏ hơn số đoạn nối với chấm j.
Ra: gồm N dòng, dòng đầu ứng với chấm 0, dòng cuối ứng với chấm N - 1.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ E_j ≤ 40000, 0 ≤ U_i, V_i ≤ N - 1.
''', '''
n = int(input())
e = list(map(int, input().split()))
ke = [[] for _ in range(n)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

cha = [-1] * n
xa = [0] * n
thu_tu = [0]
for u in thu_tu:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            xa[v] = xa[u] + 1
            thu_tu.append(v)

for dich in range(n):
    # Đi mỗi đoạn một vòng khứ hồi, sau đó mỗi chấm còn rời đi được bấy nhiêu lần
    con = [e[u] - len(ke[u]) for u in range(n)]
    # Kết thúc ở chấm đích thì bỏ lượt quay về, mỗi chấm trên đường (trừ chấm 0) được thêm một lần
    u = dich
    while u != 0:
        con[u] += 1
        u = cha[u]
    # Thêm thật nhiều vòng khứ hồi, xét các đoạn từ ngoài vào trong
    them = 0
    for u in reversed(thu_tu[1:]):
        vong = min(con[u], con[cha[u]])
        con[cha[u]] -= vong
        them += vong
    print(2 * (n - 1) - xa[dich] + 2 * them)
''', '''
Trước hết xét nét vẽ kết thúc ở chấm 0. Khi đó mỗi đoạn được đi qua hai chiều bằng nhau, tức là gồm nhiều vòng khứ hồi. Mỗi vòng khứ hồi trên một đoạn làm hai chấm ở hai đầu bị rời đi thêm một lần.
Đi mỗi đoạn một vòng khứ hồi thì chấm j bị rời đi đúng bằng số đoạn nối với nó, luôn được phép. Nhờ vậy mọi chỗ đều đã được đi tới, sau đó có thể thêm vòng khứ hồi ở bất kỳ đoạn nào mà hai đầu còn lượt.
Thêm sao cho nhiều nhất? Xét từ các chấm ngoài cùng vào trong: đoạn nối chấm ngoài cùng với cha của nó nên được dùng tối đa, vì lượt còn lại của chấm ngoài cùng không dùng được vào việc gì khác.
Nếu kết thúc ở chấm i thì bỏ lượt quay về trên đường từ i về 0. Mỗi chấm trên đường đó, trừ chấm 0, được thêm một lần rời đi. Tính lại phần tham lam cho từng chấm i, tổng cộng khoảng 40 nghìn bước.
''', ['4\n2 4 1 2\n0 1\n1 2\n3 1', '1\n5'], _dt, _dt2,
    an=[('2\n1 1\n0 1', 'Mỗi chấm chỉ được rời đi một lần.'), ('4\n3 1 1 1\n0 1\n0 2\n0 3', 'Mọi đoạn đều nối với chấm 0.'), ('4\n1 2 2 4\n0 1\n1 2\n2 3', 'Các chấm nối thành một hàng.')],
    lon=[(['200\n', ' '.join(str(40000 if i % 3 == 0 else 20000 + i * 50) for i in range(200)), '\n', '\n'.join(f'{i} {(i - 1) // 2}' for i in range(1, 200))], 'N lớn nhất.'), (['200\n', ' '.join(str(2 + i * i % 7) for i in range(199)), ' 1\n', '\n'.join(f'{i} {i + 1}' for i in range(199))], 'Các chấm nối thành một hàng dài.')],
    ten={'U': '[x[0] for x in dong[2:]] or [0]', 'V': '[x[1] for x in dong[2:]] or [0]', 'E': 'dong[1]'}, ngoai=('i', 'j'))


def _ts(r):
    n, ds = r.randint(1, 9), []
    while sum(ds) < n:
        ds.append(r.randint(1, min(4, n - sum(ds))))
    a = [d for d in ds for _ in range(d)]
    return f"{n}\n{' '.join(str(x if r.random() < 0.4 else 0) for x in a)}"


def _ts2(t):
    (n,), a = dong(t)
    dem = 0
    for cat in range(1 << n - 1):
        ds, dai = [], 1
        for i in range(n - 1):
            if cat >> i & 1:
                ds.append(dai)
                dai = 0
            dai += 1
        ds.append(dai)
        b = [d for d in ds for _ in range(d)]
        dem += all(x in (0, y) for x, y in zip(a, b))
    return 'YES' if dem == 1 else 'NO'


bai('icpc22mb-k', 5, 'Đếm số cách chia đoạn', '''
Có N học sinh đứng thành một hàng, đánh số từ 1 đến N. Mỗi bạn thích đúng một hiệu trà sữa. Các bạn thích cùng một hiệu luôn đứng liền nhau.
Thầy hỏi một số bạn: trong phòng có bao nhiêu người, kể cả em, thích cùng hiệu với em? Bạn nào được hỏi cũng trả lời đúng.
Từ các câu trả lời đã có, thầy có biết chắc chắn câu trả lời của tất cả các bạn còn lại không?
Vào: dòng đầu là số N; dòng hai gồm N số A_i, A_i = 0 nếu bạn thứ i không được hỏi, nếu không thì A_i là câu trả lời của bạn đó. Luôn có ít nhất một cách chia nhóm phù hợp với các câu trả lời.
Ra: YES nếu thầy biết chắc chắn, NO nếu không.
Giới hạn: 1 ≤ N ≤ 100, 0 ≤ A_i ≤ N.
''', '''
n = int(input())
a = list(map(int, input().split()))
# cach[i]: số cách chia i bạn đầu tiên thành các nhóm phù hợp
cach = [1] + [0] * n
for i in range(1, n + 1):
    for dai in range(1, i + 1):
        nhom = a[i - dai:i]
        # Nhóm cuối có dai bạn, ai được hỏi cũng phải trả lời là dai
        if all(x in (0, dai) for x in nhom):
            cach[i] += cach[i - dai]
print('YES' if cach[n] == 1 else 'NO')
''', '''
Các bạn thích cùng hiệu đứng liền nhau, nên cả hàng được chia thành các đoạn liền nhau. Biết cách chia đoạn thì biết câu trả lời của mọi bạn, và ngược lại.
Thầy biết chắc chắn khi chỉ có đúng một cách chia đoạn phù hợp với các câu trả lời đã có. Vậy hãy đếm số cách chia.
Gọi cach[i] là số cách chia i bạn đầu tiên. Thử mọi độ dài của đoạn cuối cùng: đoạn dài d phù hợp khi mỗi bạn trong đoạn hoặc không được hỏi, hoặc đã trả lời đúng d.
Khi đó cộng thêm cach[i - d]. Số cách có thể rất lớn nhưng Python tính được với số lớn, cuối cùng chỉ cần xem có bằng 1 không.
''', ['5\n0 2 0 0 3', '3\n0 0 3', '4\n1 0 0 0'], _ts, _ts2,
    an=[('1\n0', 'Chỉ có một bạn nên câu trả lời chắc chắn là 1.'), ('2\n0 0', 'Hai bạn chưa ai được hỏi.'), ('5\n1 0 2 0 1', 'Bạn thứ ba có thể cùng nhóm với bạn đứng trước hoặc đứng sau.')],
    lon=[(['100\n', X(100, '0', ' ')], 'Không bạn nào được hỏi.'), (['100\n', X(99, '0', ' '), ' 100'], 'Chỉ cần hỏi một bạn là biết hết.'), (['100\n', X(33, '3 0 0', ' '), ' 0'], 'Các nhóm ba bạn đứng liền nhau.')])


def _sx(r):
    m, n, s = r.randint(1, 5), r.randint(1, 4), r.randint(1, 5)
    return '\n'.join([f'{m} {n} {s}', *(' '.join(str(r.randint(-2, 2)) for _ in range(n)) for _ in range(m)), ' '.join(str(r.randint(1, n)) for _ in range(s))])


def _sx2(t):
    (m, n, _), *d = dong(t)
    a, b = tuple(map(tuple, d[:m])), d[:m]
    for k in d[m]:
        b = sorted(b, key=lambda h: h[k - 1])
    b = tuple(map(tuple, b))
    cho, thay = deque([(a, ())]), {a}
    while cho:
        c, day = cho.popleft()
        if c == b:
            return f"{len(day)}\n{' '.join(map(str, day))}"
        for k in range(n):
            e = tuple(sorted(c, key=lambda h: h[k]))
            if e not in thay:
                thay.add(e)
                cho.append((e, (*day, k + 1)))


bai('icpc22mb-l', 5, 'Sắp xếp ổn định, quy hoạch động trên tập cột', '''
Cho bảng A gồm M hàng và N cột. Thao tác sort(k) sắp xếp các hàng của bảng theo thứ tự tăng dần của số ở cột k. Các hàng có số ở cột k bằng nhau thì giữ nguyên thứ tự trước sau.
Áp dụng lần lượt S thao tác sort(K_1), sort(K_2), ..., sort(K_S) lên bảng A thì được bảng B.
Hãy tìm dãy thao tác ngắn nhất cũng biến bảng A thành bảng B. Nếu có nhiều dãy ngắn nhất thì chọn dãy đứng đầu theo thứ tự từ điển, tức là so sánh số đầu tiên, bằng nhau thì so sánh số tiếp theo.
Vào: dòng đầu là M, N và S; M dòng tiếp theo, mỗi dòng gồm N số của một hàng trong bảng A; dòng cuối gồm S số K_i.
Ra: dòng đầu là số thao tác của dãy tìm được; dòng hai là các số của dãy đó. Nếu không cần thao tác nào thì chỉ in số 0.
Giới hạn: 1 ≤ M ≤ 20, 1 ≤ N ≤ 7, 1 ≤ S ≤ 100, 1 ≤ K_i ≤ N, các số trong bảng có giá trị tuyệt đối không quá 100.
''', '''
m, n, s = map(int, input().split())
a = [tuple(map(int, input().split())) for _ in range(m)]
k = list(map(int, input().split()))

# Số thứ tự trong bảng A của từng hàng ở bảng B
b = list(range(m))
for cot in k:
    b.sort(key=lambda i: a[i][cot - 1])
ke = list(zip(b, b[1:]))

# tot[tap]: dãy thao tác cuối nhỏ nhất dùng đúng các cột trong tap, xét ngược từ thao tác cuối cùng
tot = {frozenset(): ()}
kq = None
while kq is None:
    dat = []
    moi = {}
    for tap, day in tot.items():
        # Các cặp hàng liền nhau của bảng B mà mọi cột trong tap đều chưa phân biệt được
        con = [(i, j) for i, j in ke if all(a[i][c] == a[j][c] for c in tap)]
        if all(i < j for i, j in con):
            dat.append(day)
        for c in range(n):
            if c not in tap and all(a[i][c] <= a[j][c] for i, j in con):
                them = tap | {c}
                moi[them] = min(moi.get(them, (n + 1,)), (c + 1, *day))
    if dat:
        kq = min(dat)
    tot = moi
print(len(kq))
print(*kq)
''', '''
Thao tác cuối cùng quan trọng nhất: bảng B phải tăng dần theo cột của thao tác cuối. Chỉ những hàng bằng nhau ở cột này mới chịu ảnh hưởng của các thao tác trước đó. Vì vậy hãy đi ngược từ thao tác cuối.
Mỗi cột chỉ cần dùng một lần, vì các lần sort sớm hơn trên cùng một cột không còn tác dụng. Vậy một dãy thao tác là một cách chọn vài cột có thứ tự.
Xét các cặp hàng liền nhau của B. Khi đã chọn một số cột ở cuối dãy, chỉ còn quan tâm các cặp chưa bị cột nào phân biệt. Chọn thêm cột c được khi mọi cặp còn lại đều không giảm ở cột c.
Có thể dừng khi các cặp chưa phân biệt được vốn đã đứng đúng thứ tự trong bảng A. Tình hình chỉ phụ thuộc vào tập cột đã chọn nên có không quá 128 tập. Tăng dần số cột, với mỗi tập giữ dãy nhỏ nhất theo thứ tự từ điển.
''', ['3 2 3\n1 5\n0 5\n1 2\n2 1 2', '2 2 1\n1 1\n2 0\n1', '3 3 4\n1 0 2\n0 1 1\n0 0 2\n3 1 2 1'], _sx, _sx2,
    an=[('1 1 1\n7\n1', 'Bảng chỉ có một ô.'), ('3 2 2\n1 1\n1 1\n0 1\n2 1', 'Có hai hàng giống hệt nhau.'), ('2 2 2\n-100 100\n100 -100\n1 2', 'Các số ở hai đầu giới hạn.')],
    lon=[(['20 7 100\n', '\n'.join(' '.join(str((i * (j + 3) * 7 + i // 3 * j) % 3 * (1 if j else 50)) for j in range(7)) for i in range(20)), '\n', R(3, 100, 1, 7)], 'M, N và S lớn nhất.'), (['20 7 100\n', '\n'.join(' '.join(str((i >> j) % 2) for j in range(7)) for i in range(20)), '\n', X(25, '1 2 3 4', ' ')], 'Mỗi cột chỉ có hai giá trị.')],
    ten={'K': 'dong[-1]'}, ngoai=('k',))
