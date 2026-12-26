"""ICPC miền Nam 2024. PyHero viết lại đề, lời giải và test.

Đề này chưa có trong danh mục nên khai báo thêm bằng bo_de. Bài có thay đổi so với đề gốc:
f: đề gốc hỏi một trong hai câu tùy theo số C, bản này hỏi cả hai.
h: bản này nói rõ được chọn đoạn ô tùy ý, miễn là các ô liền nhau và chưa tô.
Các bài còn lại giữ nguyên yêu cầu, chỉ giảm kích thước.
"""
import random
from fractions import Fraction
from heapq import heappop, heappush
from itertools import combinations, product
from math import factorial

from kit import P, R, S, X, bai, bo_de, dong, so

bo_de('icpc24mn', 'ICPC 2024 miền Nam', 'icpc', 2024, 300, [(x, 1) for x in (
    'Power Tower', 'Connectopolis', 'Marble Sorting', 'Robot', 'Biology Test', 'Riband Game', 'Fibonacci Strings',
    'Matrix Coloring', 'Building Hospitals', 'Beautiful Substring', 'Pacman Game', 'Lights', 'Suffixes')])


def _thap2(t):
    d, i, kq = t.split('\n'), 1, []
    while i < len(d):
        n, m = so(d[i])
        o = {}
        for x in d[i + 1:i + 1 + m]:
            ten, *v = x.split()
            v = list(map(int, v))
            if ten == 'UPDATE':
                o[tuple(v[:3])] = v[3]
            else:
                kq.append(sum(o.get(k, 0) for k in product(*(range(a, b + 1) for a, b in zip(v[:3], v[3:])))))
        i += 1 + m
    return kq


def _thap(r, t=None, n=None, m=None, hoi=0.5):
    ra = [str(t := t or r.randint(1, 3))]
    for _ in range(t):
        nn, mm = n or r.randint(1, 4), m or r.randint(1, 8)
        ra.append(f'{nn} {mm}')
        for i in range(mm):
            if i == mm - 1 or r.random() < hoi:
                k = [sorted(r.choices(range(1, nn + 1), k=2)) for _ in range(3)]
                ra.append('QUERY ' + ' '.join(str(x[i]) for i in (0, 1) for x in k))
            else:
                ra.append('UPDATE ' + ' '.join(str(r.randint(1, nn)) for _ in range(3)) + f' {r.randint(-9, 9) if nn < 9 else r.randint(-10 ** 9, 10 ** 9)}')
    return '\n'.join(ra)


bai('icpc24mn-a', 4, 'Từ điển với khóa là tọa độ', '''
Một tòa tháp hình lập phương gồm N x N x N khối, khối ở góc đầu tiên có tọa độ (1, 1, 1), khối ở góc cuối cùng có tọa độ (N, N, N). Lúc đầu mọi khối đều có mức năng lượng 0.
Có M lệnh, làm lần lượt từ trên xuống, mỗi lệnh thuộc một trong hai loại:
UPDATE x y z W: đặt mức năng lượng của khối (x, y, z) thành W.
QUERY x1 y1 z1 x2 y2 z2: tính tổng mức năng lượng của các khối (x, y, z) có x từ x1 đến x2, y từ y1 đến y2 và z từ z1 đến z2.
Vào: dòng đầu là số tòa tháp T. Với mỗi tòa tháp: một dòng gồm N và M, sau đó là M dòng, mỗi dòng một lệnh. Mỗi tòa tháp có ít nhất một lệnh QUERY.
Ra: với mỗi lệnh QUERY, in kết quả trên một dòng.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ N ≤ 100, 1 ≤ M ≤ 300, -1000000000 ≤ W ≤ 1000000000, trong lệnh QUERY luôn có x1 ≤ x2, y1 ≤ y2 và z1 ≤ z2.
''', '''
t = int(input())
for _ in range(t):
    n, m = map(int, input().split())
    muc = {}  # tọa độ -> mức năng lượng, chỉ nhớ những khối đã được đặt
    for _ in range(m):
        lenh, *so = input().split()
        so = list(map(int, so))
        if lenh == 'UPDATE':
            x, y, z, w = so
            muc[x, y, z] = w
        else:
            x1, y1, z1, x2, y2, z2 = so
            tong = 0
            for (x, y, z), w in muc.items():
                if x1 <= x <= x2 and y1 <= y <= y2 and z1 <= z <= z2:
                    tong += w
            print(tong)
''', '''
Tháp có tới một triệu khối, nên cộng từng khối trong mỗi câu hỏi thì quá chậm.
Nhưng chỉ có nhiều nhất M khối được đặt mức năng lượng, các khối khác đều bằng 0. Vậy chỉ cần nhớ những khối đã đặt.
Dùng từ điển với khóa là bộ ba tọa độ (x, y, z). Lệnh UPDATE ghi đè giá trị cũ.
Với lệnh QUERY, đi qua các khối trong từ điển và cộng những khối nằm trong vùng cần tính. Đề gốc có tới 100000 lệnh nên phải dùng cây chỉ số nhị phân ba chiều.
''', ['2\n3 4\nUPDATE 1 2 3 7\nQUERY 1 1 1 2 2 3\nUPDATE 1 2 3 -2\nQUERY 1 2 3 3 3 3\n5 3\nUPDATE 4 4 4 10\nUPDATE 5 1 2 6\nQUERY 1 1 1 5 4 3', '1\n2 1\nQUERY 1 1 1 2 2 2'], _thap, _thap2,
    an=[('1\n1 3\nUPDATE 1 1 1 5\nUPDATE 1 1 1 8\nQUERY 1 1 1 1 1 1', 'Tháp chỉ có một khối.'), ('1\n3 7\nUPDATE 2 2 2 1\nQUERY 1 1 1 1 3 3\nQUERY 3 1 1 3 3 3\nQUERY 1 1 1 3 1 3\nQUERY 1 3 1 3 3 3\nQUERY 1 1 1 3 3 1\nQUERY 1 1 3 3 3 3', 'Khối nằm ngoài vùng cần tính về mỗi phía.')],
    lon=[('5\n' + '\n'.join(_thap(random.Random(i), 1, 100, 300, 0.12).split('\n', 1)[1] for i in range(5)), 'T, N và M lớn nhất.'), ('1\n100 3\nUPDATE 100 100 100 1000000000\nUPDATE 1 1 1 -1000000000\nQUERY 1 1 2 100 100 100', 'Mức năng lượng lớn nhất và nhỏ nhất.')],
    ten={'N': '[int(x[0]) for x in dong[1:] if len(x) == 2]', 'M': '[int(x[1]) for x in dong[1:] if len(x) == 2]', 'W': '[int(x[4]) for x in dong if x[0] == "UPDATE"]'},
    ngoai=('x', 'y', 'z', 'x1', 'y1', 'z1', 'x2', 'y2', 'z2'))


def _duong(ke, u, v, cha=0):
    if u == v:
        return [u]
    for x in ke[u]:
        if x != cha:
            kq = _duong(ke, x, v, u)
            if kq:
                return [u] + kq
    return []


def _thanh_pho2(t):
    (n, q), c, *d = dong(t)
    ke = {i: [] for i in range(1, n + 1)}
    for u, v in d[:n - 1]:
        ke[u].append(v)
        ke[v].append(u)
    return [sum(i != j and c[i - 1] == c[j - 1] for i in _duong(ke, w, x) for j in _duong(ke, y, z)) for w, x, y, z in d[n - 1:]]


def _cay(r, n, gan):
    ten = r.sample(range(1, n + 1), n)
    return [r.sample([ten[i], ten[r.randint(max(0, i - gan), i - 1)]], 2) for i in range(1, n)]


def _thanh_pho(r, n=None, q=None, mau=None, gan=None):
    n, q = n or r.randint(1, 7), q or r.randint(1, 4)
    mau = mau or r.choice([1, 2, 4])
    return '\n'.join([f'{n} {q}', ' '.join(str(r.randint(1, mau)) for _ in range(n)), *(f'{u} {v}' for u, v in _cay(r, n, gan or r.choice([1, 2, 9]))), *(' '.join(str(r.randint(1, n)) for _ in range(4)) for _ in range(q))])


bai('icpc24mn-b', 5, 'Cây, đếm bằng từ điển', '''
Một thành phố có N địa điểm nối với nhau bằng N - 1 con đường, giữa hai địa điểm bất kỳ có đúng một đường đi không lặp lại. Địa điểm i được gán một số C_i.
Có Q câu hỏi, mỗi câu hỏi gồm bốn địa điểm w, x, y, z. Hãy đếm số cặp (i, j) thỏa mãn cả ba điều kiện:
i khác j;
i nằm trên đường đi từ w tới x, còn j nằm trên đường đi từ y tới z (tính cả hai đầu đường đi);
C_i = C_j.
Hai cặp (i, j) và (j, i) là khác nhau.
Vào: dòng đầu là N và Q; dòng thứ hai gồm N số C_i; N - 1 dòng tiếp theo, mỗi dòng là hai đầu của một con đường; Q dòng cuối, mỗi dòng gồm w, x, y, z.
Ra: với mỗi câu hỏi, in số cặp đếm được trên một dòng.
Giới hạn: 1 ≤ N, Q ≤ 300, 1 ≤ C_i ≤ 1000000000.
''', '''
from collections import Counter

n, q = map(int, input().split())
c = [0] + list(map(int, input().split()))
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

# Lấy địa điểm 1 làm gốc, tìm cha và độ sâu của mỗi địa điểm
cha = [0] * (n + 1)
sau = [0] * (n + 1)
thu_tu = [1]
for u in thu_tu:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            sau[v] = sau[u] + 1
            thu_tu.append(v)

def duong_di(u, v):
    """Các địa điểm trên đường đi từ u tới v."""
    ds = []
    while u != v:
        if sau[u] < sau[v]:
            u, v = v, u
        ds.append(u)
        u = cha[u]
    return ds + [u]

for _ in range(q):
    w, x, y, z = map(int, input().split())
    a = duong_di(w, x)
    b = duong_di(y, z)
    dem = Counter(c[i] for i in a)
    cap = sum(dem[c[j]] for j in b)
    # Bỏ những cặp có i = j
    print(cap - len(set(a) & set(b)))
''', '''
Với mỗi câu hỏi, trước hết cần biết các địa điểm trên hai đường đi. Chọn địa điểm 1 làm gốc, rồi cho hai đầu đường đi cùng leo lên: đầu nào sâu hơn thì leo trước, tới khi gặp nhau.
Đếm xem trên đường thứ nhất, mỗi số C xuất hiện bao nhiêu lần, bằng một từ điển.
Đi qua từng địa điểm j trên đường thứ hai, cộng thêm số lần C_j xuất hiện trên đường thứ nhất.
Cách này tính cả những cặp có i = j, tức là các địa điểm nằm trên cả hai đường. Hãy trừ chúng đi.
''', ['6 3\n5 7 5 7 5 7\n1 2\n2 3\n3 4\n2 5\n5 6\n1 4 6 2\n1 3 1 3\n4 4 6 6', '2 1\n3 3\n2 1\n1 2 2 1'], _thanh_pho, _thanh_pho2,
    an=[('1 1\n1\n1 1 1 1', 'Chỉ có một địa điểm.'), ('5 2\n4 4 4 4 4\n1 2\n1 3\n1 4\n1 5\n2 3 4 5\n2 2 3 3', 'Mọi số C đều bằng nhau.')],
    lon=[(_thanh_pho(random.Random(4), 300, 300, 3, 2), 'N và Q lớn nhất, đường đi dài.'), ('4 1\n1000000000 1 1000000000 1\n1 2\n2 3\n3 4\n1 2 3 4', 'C_i lớn nhất.')],
    ten={'C': 'dong[1]'}, ngoai=('i', 'j', 'w', 'x', 'y', 'z'))


def _bi2(t):
    _, w, a, b = dong(t)
    a, b = tuple(a), tuple(b)
    kc, hang = {a: 0}, [(0, a)]
    while hang:
        d, x = heappop(hang)
        if x == b:
            return d
        if d == kc[x]:
            for i, j in combinations(range(len(x)), 2):
                y = list(x)
                y[i], y[j] = y[j], y[i]
                y = tuple(y)
                m = d + w[x[i] - 1] + w[x[j] - 1]
                if m < kc.get(y, 10 ** 9):
                    kc[y] = m
                    heappush(hang, (m, y))


bai('icpc24mn-c', 5, 'Chu trình của hoán vị, tham lam', '''
Có N viên bi xếp thành một hàng, mỗi viên một màu, các màu đánh số từ 1 đến N. Viên bi màu i có chi phí di chuyển W_i.
Mỗi bước được chọn hai viên bi bất kỳ rồi đổi chỗ chúng cho nhau. Đổi chỗ viên màu i và viên màu j tốn chi phí W_i + W_j.
Cho thứ tự hiện tại A và thứ tự mong muốn B, hãy tính tổng chi phí nhỏ nhất để xếp lại các viên bi.
Vào: dòng đầu là số N; dòng thứ hai gồm N số W_i; dòng thứ ba gồm N số A_i là màu của các viên bi hiện tại từ trái sang phải; dòng thứ tư gồm N số B_i là màu theo thứ tự mong muốn.
Ra: tổng chi phí nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ W_i ≤ 10000.
''', '''
n = int(input())
w = [0] + list(map(int, input().split()))
a = list(map(int, input().split()))
b = list(map(int, input().split()))

# Chỗ đang có viên màu x cần được thay bằng viên màu can[x]
can = [0] * (n + 1)
for x, y in zip(a, b):
    can[x] = y

nhe_nhat = min(w[1:])
da_xet = [False] * (n + 1)
tong = 0
for x in range(1, n + 1):
    vong = []  # chi phí của các viên bi đang đứng nhầm chỗ của nhau
    while not da_xet[x]:
        da_xet[x] = True
        vong.append(w[x])
        x = can[x]
    if vong:
        d = len(vong)
        nhe = min(vong)
        # Dùng viên nhẹ nhất của vòng, hoặc mượn viên nhẹ nhất trong tất cả
        tong += sum(vong) + min(nhe * (d - 2), nhe + nhe_nhat * (d + 1))
print(tong)
''', '''
Xem chỗ của viên màu x đang cần viên màu nào, rồi chỗ của viên đó lại cần viên nào, và cứ thế. Các viên bi chia thành những vòng khép kín độc lập với nhau.
Một vòng gồm d viên cần ít nhất d - 1 lần đổi chỗ, mỗi viên phải tham gia ít nhất một lần. Rẻ nhất là lấy viên nhẹ nhất trong vòng lần lượt đổi chỗ với các viên khác: viên này tham gia d - 1 lần, các viên khác một lần.
Còn một cách nữa: mượn viên nhẹ nhất trong tất cả các viên bi. Đổi viên nhẹ nhất của vòng với viên mượn, dùng viên mượn để sắp xếp vòng, rồi đổi lại. Cách này thêm hai lần đổi chỗ nhưng có thể rẻ hơn nếu vòng dài và toàn viên nặng.
Với mỗi vòng, chọn cách rẻ hơn rồi cộng lại. Vòng chỉ có một viên thì không tốn gì, công thức vẫn cho kết quả 0.
''', ['5\n4 9 2 7 5\n3 1 2 5 4\n1 2 3 4 5', '4\n1 50 60 70\n1 2 3 4\n1 3 4 2'], lambda r: f"{(n := r.randint(1, 6))}\n{' '.join(str(r.choice([1, 2, r.randint(1, 30)])) for _ in range(n))}\n{' '.join(map(str, r.sample(range(1, n + 1), n)))}\n{' '.join(map(str, r.sample(range(1, n + 1), n)))}", _bi2,
    an=[('1\n1\n1\n1', 'Chỉ có một viên bi.'), ('4\n3 3 3 3\n2 4 1 3\n2 4 1 3', 'Đã đúng thứ tự.'), ('6\n1 20 20 20 20 20\n1 2 3 4 5 6\n1 3 4 5 6 2', 'Nên mượn viên bi rất nhẹ nằm ngoài vòng.')],
    lon=[(['5000\n', R(3, 4999, 5000, 10000), ' 1\n', P(4, 5000), '\n', P(5, 5000)], 'N lớn nhất.'), ('5000\n' + ' '.join(['10000'] * 5000) + '\n' + ' '.join(map(str, range(1, 5001))) + '\n' + ' '.join(map(str, range(5000, 0, -1))), 'Mọi viên bi đều nặng nhất, các vòng ngắn.')],
    ten={'W': 'dong[1]'}, ngoai=('i', 'j', 'A', 'B'))


def _robot2(t):
    (n, m, k, q), *d = dong(t)
    can = {tuple(x) for x in d[:k]}
    (xs, ys), hoi = d[k], d[k + 1:]
    HUONG = (0, 1), (1, 0), (0, -1), (-1, 0)
    kc = {(xs, ys, h): 0 for h in range(4)}
    hang = [(0, *x) for x in kc]
    while hang:
        c, x, y, h = heappop(hang)
        if c == kc[x, y, h]:
            i, j = x + HUONG[h][0], y + HUONG[h][1]
            ds = [(c + 1, x, y, g) for g in range(4) if g != h]
            if 1 <= i <= n and 1 <= j <= m and (i, j) not in can:
                ds.append((c, i, j, h))
            for c2, *o in ds:
                if c2 < kc.get(tuple(o), 10 ** 9):
                    kc[tuple(o)] = c2
                    heappush(hang, (c2, *o))
    return [min((kc[x, y, h] for h in range(4) if (x, y, h) in kc), default=-1) for x, y in hoi]


def _robot(r, n=None, m=None, k=None, q=None):
    n, m = n or r.randint(1, 5), m or r.randint(1, 5)
    o = [(i, j) for i in range(1, n + 1) for j in range(1, m + 1)]
    can = r.sample(o, r.randint(0, len(o) // 2) if k is None else k)
    trong = [x for x in o if x not in set(can)]
    q = q or r.randint(1, 5)
    return '\n'.join([f'{n} {m} {len(can)} {q}', *(f'{x} {y}' for x, y in can), '{} {}'.format(*r.choice(trong)), *('{} {}'.format(*r.choice(trong)) for _ in range(q))])


bai('icpc24mn-d', 5, 'Tìm kiếm theo chiều rộng theo đường thẳng', '''
Một bảng gồm N hàng và M cột, có K ô bị chặn. Một robot đang đứng ở ô S. Mỗi lần nó làm một trong các việc sau:
đi thẳng một ô theo hướng đang quay mặt, nếu ô đó nằm trong bảng và không bị chặn;
đổi hướng: quay 90 độ sang trái hoặc sang phải, hoặc quay 180 độ. Mỗi lần quay như vậy tính là một lần đổi hướng.
Lúc đầu robot được chọn hướng tùy ý mà không tính là đổi hướng.
Có Q câu hỏi, mỗi câu hỏi là một ô đích. Robot cần đổi hướng ít nhất bao nhiêu lần để đi từ S tới ô đó? Các câu hỏi độc lập với nhau.
Vào: dòng đầu là N, M, K và Q; K dòng tiếp theo, mỗi dòng gồm số hàng và số cột của một ô bị chặn, các ô này khác nhau; dòng tiếp theo là số hàng và số cột của ô S; Q dòng cuối, mỗi dòng là một ô đích. Ô S và các ô đích không bị chặn.
Ra: với mỗi câu hỏi, in số lần đổi hướng ít nhất, hoặc -1 nếu không tới được.
Giới hạn: 1 ≤ N, M ≤ 30, 0 ≤ K ≤ 500, 1 ≤ Q ≤ 200.
''', '''
from collections import deque

n, m, k, q = map(int, input().split())
chan = {tuple(map(int, input().split())) for _ in range(k)}
xs, ys = map(int, input().split())

# lan[o]: số lần đổi hướng ít nhất để tới ô o, tính ô xuất phát là -1
lan = {(xs, ys): -1}
hang = deque([(xs, ys)])
while hang:
    x, y = hang.popleft()
    for dx, dy in (0, 1), (0, -1), (1, 0), (-1, 0):
        # Đi thẳng theo hướng này tới khi không đi được nữa
        i, j = x + dx, y + dy
        while 1 <= i <= n and 1 <= j <= m and (i, j) not in chan:
            if (i, j) not in lan:
                lan[i, j] = lan[x, y] + 1
                hang.append((i, j))
            i += dx
            j += dy
lan[xs, ys] = 0

for _ in range(q):
    x, y = map(int, input().split())
    print(lan.get((x, y), -1))
''', '''
Số lần đổi hướng bằng số đoạn thẳng trên đường đi trừ đi 1. Vậy cần tìm đường đi gồm ít đoạn thẳng nhất.
Loang theo chiều rộng, nhưng mỗi bước không phải là một ô mà là cả một đoạn thẳng: từ một ô, đi hết cỡ theo cả bốn hướng.
Những ô tới được bằng một đoạn thẳng cần 0 lần đổi hướng, những ô tới được bằng hai đoạn cần 1 lần, và cứ thế.
Đặt ô xuất phát là -1 để đoạn đầu tiên không bị tính. Loang xong thì sửa lại thành 0, vì nếu ô đích chính là ô xuất phát thì không phải làm gì. Ô không loang tới thì in -1.
''', ['4 5 4 5\n1 3\n2 3\n3 3\n3 5\n1 1\n1 5\n4 1\n2 2\n1 1\n4 5', '2 2 2 1\n1 2\n2 1\n1 1\n2 2'], _robot, _robot2,
    an=[('1 1 0 1\n1 1\n1 1', 'Bảng chỉ có một ô.'), ('1 6 1 3\n1 5\n1 3\n1 1\n1 4\n1 6', 'Robot đứng ở giữa một hàng.'), ('5 5 8 2\n2 1\n2 2\n2 3\n2 4\n4 2\n4 3\n4 4\n4 5\n1 1\n5 5\n3 3', 'Đường đi hình chữ S.')],
    lon=[(_robot(random.Random(3), 30, 30, 500, 200), 'Các số lớn nhất.'), (_robot(random.Random(5), 30, 30, 200, 200), 'Nhiều đường đi ngoằn ngoèo.'), ('30 30 ' + str(14 * 29) + ' 3\n' + '\n'.join(f'{i} {j + (i % 4 == 0)}' for i in range(2, 30, 2) for j in range(1, 30)) + '\n1 1\n30 30\n29 15\n1 30', 'Phải đi qua đi lại nhiều lần.')],
    ngoai=('S',))


def _to_tien2(t):
    d = dong(t)
    n = d[0][0]
    ke = {i: [] for i in range(1, n + 1)}
    for a, b in d[1:n]:
        ke[a].append(b)

    def duoi(x):
        return {x}.union(*map(duoi, ke[x]))
    return ['Yes' if y in duoi(x) else 'No' for x, y in d[n + 1:]]


def _to_tien(r, n=None, t=None, gan=None):
    n, t, gan = n or r.randint(2, 8), t or r.randint(1, 5), gan or r.choice([1, 2, 9])
    ten = r.sample(range(1, n + 1), n)
    canh = [(ten[r.randint(max(0, i - gan), i - 1)], ten[i]) for i in range(1, n)]
    r.shuffle(canh)
    return '\n'.join([str(n), *(f'{a} {b}' for a, b in canh), str(t), *('{} {}'.format(*r.sample(ten, 2)) for _ in range(t))])


bai('icpc24mn-e', 4, 'Đi ngược về tổ tiên', '''
Các nhà sinh vật nghiên cứu N loài, đánh số từ 1 đến N. Mỗi loài, trừ một loài cổ nhất, có đúng một tổ tiên trực tiếp.
Loài u là tổ tiên của loài v nếu đi từ v tới tổ tiên trực tiếp của nó, rồi tới tổ tiên trực tiếp của loài đó, và cứ thế, thì gặp u.
Cho N - 1 thông tin về tổ tiên trực tiếp và T cặp loài khác nhau. Với mỗi cặp (x, y), hãy cho biết x có phải là tổ tiên của y không.
Vào: dòng đầu là số N; N - 1 dòng tiếp theo, mỗi dòng gồm hai số a và b cho biết a là tổ tiên trực tiếp của b; dòng tiếp theo là số T; T dòng cuối, mỗi dòng gồm x và y.
Ra: với mỗi cặp, in Yes nếu x là tổ tiên của y, in No nếu không phải.
Giới hạn: 2 ≤ N ≤ 5000, 1 ≤ T ≤ 10.
''', '''
n = int(input())
cha = [0] * (n + 1)  # tổ tiên trực tiếp, bằng 0 nếu là loài cổ nhất
for _ in range(n - 1):
    a, b = map(int, input().split())
    cha[b] = a
t = int(input())
for _ in range(t):
    x, y = map(int, input().split())
    # Đi ngược từ y tới khi gặp x hoặc hết tổ tiên
    while y != 0 and y != x:
        y = cha[y]
    print('Yes' if y == x else 'No')
''', '''
Mỗi loài có nhiều nhất một tổ tiên trực tiếp, nên ghi vào danh sách cha: cha[b] = a.
Muốn biết x có phải là tổ tiên của y không, hãy bắt đầu từ y và đi ngược lên: y, cha[y], cha[cha[y]], ...
Nếu gặp x thì câu trả lời là Yes. Nếu đi tới loài cổ nhất mà vẫn chưa gặp thì là No.
Mỗi cặp đi nhiều nhất N bước, chỉ có 10 cặp nên rất nhanh. Tìm theo chiều ngược lại, từ x xuống các loài sau nó, thì phải xét nhiều nhánh hơn.
''', ['6\n3 5\n5 1\n3 2\n2 6\n5 4\n4\n3 4\n5 6\n2 6\n1 3', '2\n2 1\n1\n1 2'], _to_tien, _to_tien2,
    an=[('4\n1 2\n1 3\n1 4\n2\n2 3\n1 4', 'Các loài có cùng tổ tiên trực tiếp.')], lon=[(_to_tien(random.Random(3), 5000, 10, 1), 'N và T lớn nhất, mỗi loài một thế hệ.'), (_to_tien(random.Random(4), 5000, 10, 5000), 'Nhiều loài cùng thế hệ.')],
    ten={'T': 'int(dong[int(dong[0][0])][0])'}, ngoai=('x', 'y', 'a', 'b', 'u', 'v'))


def _bang2(t):
    (n, m, l), *x = dong(t)
    o, sai = [''] * (n + 2), [0, 0]
    for i, (p,) in enumerate(x):
        if any(c == 'xd'[i % 2] for c in o[p:p + l + 2]):
            sai[i % 2] += 1
        else:
            o[p + 1:p + l + 1] = ['dx'[i % 2]] * l
    s = ''.join(c or ' ' for c in o)
    return [' '.join(map(str, sai)), ' '.join(str(max(k for k in range(n + 1) if c * k in s)) for c in 'dx')]


def _bang(r, n, m, l, k=None):
    k = k or n - l
    return f'{n} {m} {l}\n' + '\n'.join(str(min(n - l, r.randint(0, k) + (n - l - k) * (i % 2))) for i in range(2 * m))


bai('icpc24mn-f', 5, 'Tìm kiếm nhị phân, gộp các đoạn', '''
Thuận và An chơi trên một băng gồm N ô vuông, đánh số từ 0 đến N - 1 từ trái sang phải. Mỗi bạn có M dải ruy băng, dải nào cũng dài đúng L ô. Ruy băng của Thuận màu đỏ, của An màu xanh.
Hai bạn thay phiên nhau, Thuận đi trước, tới khi dùng hết 2 x M dải. Mỗi lượt chọn một số x rồi đặt ruy băng che các ô x, x + 1, ..., x + L - 1. Được phép đặt chồng lên ruy băng cùng màu.
Lượt chọn là không hợp lệ nếu sau khi đặt sẽ có một ô chứa cả hai màu, hoặc có hai ô cạnh nhau khác màu. Khi đó dải ruy băng bị bỏ đi, không đặt lên băng.
Hãy tính số lượt không hợp lệ của mỗi bạn, và khi trò chơi kết thúc, với mỗi màu, tìm số ô liên tiếp nhiều nhất được che bằng màu đó.
Vào: dòng đầu là N, M và L; 2 x M dòng tiếp theo là các số x được chọn, theo thứ tự từng lượt.
Ra: dòng thứ nhất gồm số lượt không hợp lệ của Thuận và của An; dòng thứ hai gồm số ô đỏ liên tiếp nhiều nhất và số ô xanh liên tiếp nhiều nhất.
Giới hạn: 1 ≤ N ≤ 10^9, 1 ≤ M ≤ 1000, 1 ≤ L ≤ N, 0 ≤ x ≤ N - L.
''', '''
from bisect import bisect_left, insort

n, m, l = map(int, input().split())
dat = [[], []]  # vị trí các dải đã đặt của mỗi bạn, luôn xếp tăng dần
sai = [0, 0]
for i in range(2 * m):
    x = int(input())
    ai = i % 2
    khac = dat[1 - ai]
    # Dải khác màu đầu tiên không nằm hẳn về bên trái
    p = bisect_left(khac, x - l)
    if p < len(khac) and khac[p] <= x + l:
        sai[ai] += 1
    else:
        insort(dat[ai], x)
print(*sai)

def dai_nhat(ds):
    """Số ô liên tiếp nhiều nhất được che bởi các dải trong ds."""
    dau = cuoi = 0  # đoạn hiện tại gồm các ô từ dau đến cuoi - 1
    tot = 0
    for x in ds:
        if x > cuoi:
            dau = x
        cuoi = x + l
        tot = max(tot, cuoi - dau)
    return tot

print(dai_nhat(dat[0]), dai_nhat(dat[1]))
''', '''
Băng có tới 10^9 ô nên không thể tô từng ô. Chỉ cần nhớ vị trí bắt đầu của các dải đã đặt.
Mọi dải đều dài L. Hai dải bắt đầu ở x và y sẽ chồng lên nhau hoặc nằm sát nhau khi khoảng cách giữa x và y không quá L. Vậy lượt chọn x không hợp lệ khi có dải khác màu bắt đầu trong khoảng từ x - L đến x + L.
Giữ danh sách vị trí của mỗi màu luôn tăng dần, rồi dùng tìm kiếm nhị phân để lấy vị trí nhỏ nhất không dưới x - L và kiểm tra.
Cuối cùng, đi qua các dải cùng màu từ trái sang phải. Dải tiếp theo bắt đầu không quá chỗ kết thúc của đoạn hiện tại thì nối vào, nếu không thì mở đoạn mới.
''', ['15 3 3\n4\n10\n6\n0\n8\n12', '4 1 2\n0\n2'], lambda r: _bang(r, n := r.randint(1, 24), r.randint(1, 6), r.randint(1, max(1, n // 4))), _bang2,
    an=[('1 1 1\n0\n0', 'Băng chỉ có một ô.'), ('9 1 3\n2\n6', 'Hai dải khác màu cách nhau đúng một ô.'), ('10 2 2\n0\n6\n2\n8', 'Các dải cùng màu nằm sát nhau.'), ('9 2 9\n0\n0\n0\n0', 'Mỗi dải che kín cả băng.')],
    lon=[(_bang(random.Random(4), 10 ** 9, 1000, 20000, 9 * 10 ** 6), 'N và M lớn nhất.'), (_bang(random.Random(5), 10 ** 6, 1000, 100), 'Các dải nằm rải rác.'), ('1000000000 1 1000000000\n0\n0', 'L bằng N.')],
    ten={'x': '[x[0] for x in dong[1:]]'})


def _fibo2(t):
    f, kq = ['0', '1'], []
    for (n,) in dong(t)[1:]:
        while len(f) <= n:
            f.append(f[-2] + f[-1])
        x = f[n]
        kq.append(sum(sum(chon) * sum(k for k, c in zip(chon, x) if c == '1') for chon in product((0, 1), repeat=len(x))) % 1000000007)
    return kq


bai('icpc24mn-g', 5, 'Tổ hợp, số Fibonacci với chỉ số lớn', '''
Trọng số của một xâu gồm các ký tự 0 và 1 là độ dài của xâu nhân với số ký tự 1 trong xâu.
Từ một xâu, chọn một số ký tự rồi giữ nguyên thứ tự của chúng thì được một xâu con. Các ký tự được chọn không cần đứng liền nhau, và có thể không chọn ký tự nào. Vẻ đẹp của một xâu là tổng trọng số của tất cả xâu con. Hai cách chọn khác vị trí được tính riêng, dù cho xâu con giống nhau.
Ví dụ xâu 01 có 4 xâu con: xâu rỗng, 0, 1, 01 với trọng số 0, 0, 1, 2 nên vẻ đẹp là 3.
Các xâu Fibonacci được định nghĩa như sau: F_0 = 0, F_1 = 1, và F_n nhận được bằng cách viết F_(n - 2) rồi viết tiếp F_(n - 1). Vậy các xâu đầu tiên là 0, 1, 01, 101, 01101, 10101101.
Hãy tính vẻ đẹp của xâu F_N.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng là một số N.
Ra: với mỗi câu hỏi, in số dư khi chia vẻ đẹp của F_N cho 1000000007.
Giới hạn: 1 ≤ T ≤ 200, 0 ≤ N ≤ 10^9.
''', '''
MOD = 10 ** 9 + 7

def fibo(n, mod):
    """Hai số Fibonacci liên tiếp, thứ n và thứ n + 1, theo số dư."""
    if n == 0:
        return 0, 1
    a, b = fibo(n // 2, mod)
    c = a * (2 * b - a) % mod
    d = (a * a + b * b) % mod
    if n % 2 == 0:
        return c, d
    return d, (c + d) % mod

t = int(input())
for _ in range(t):
    n = int(input())
    so_1, dai = fibo(n, MOD)
    # Số mũ phải lấy số dư theo MOD - 1 (định lý Fermat nhỏ)
    mu = (fibo(n, MOD - 1)[1] - 2) % (MOD - 1)
    print(so_1 * (dai + 1) * pow(2, mu, MOD) % MOD)
''', '''
Xét một xâu dài d có m ký tự 1. Trọng số của một xâu con bằng số cặp gồm một ký tự được chọn và một ký tự 1 được chọn (hai ký tự này có thể trùng nhau). Hãy đếm xem mỗi cặp vị trí có mặt trong bao nhiêu xâu con.
Cặp trùng nhau: có m cặp, mỗi cặp nằm trong 2 mũ (d - 1) xâu con. Cặp khác nhau: có m x (d - 1) cặp, mỗi cặp nằm trong 2 mũ (d - 2) xâu con. Cộng lại được m x (d + 1) x 2 mũ (d - 2).
Độ dài của các xâu F_n là 1, 1, 2, 3, 5, 8, ... và số ký tự 1 là 0, 1, 1, 2, 3, 5, ... Cả hai đều là dãy Fibonacci.
N rất lớn nên phải tính số Fibonacci bằng công thức nhân đôi: từ số thứ k và k + 1 tính được số thứ 2k và 2k + 1. Số mũ d - 2 cũng rất lớn, nhưng theo định lý Fermat nhỏ thì chỉ cần số dư của nó khi chia cho 1000000006.
''', ['3\n2\n5\n0', '1\n4'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(str(r.randint(0, 6)) for _ in range(t))]), _fibo2,
    an=[('2\n0\n1', 'Hai xâu đầu tiên.'), ('1\n3', 'Xâu 101.')], lon=[('200\n1000000000\n' + '\n'.join(str(i ** 4 + i) for i in range(1, 178)) + '\n' + '\n'.join(str(10 ** 9 - i * i) for i in range(1, 23)), 'T và N lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]'}, ngoai=('F', 'n'))


def _to2(t):
    d = t.split('\n')
    n, m = so(d[0])
    b = d[1:]
    o = [(i, j) for i in range(n) for j in range(m) if b[i][j] == '#']
    kq = len(o)
    for k in product('nd', repeat=len(o)):
        x = dict(zip(o, k))
        kq = min(kq, sum(x.get((i, j - 1)) != 'n' if c == 'n' else x.get((i - 1, j)) != 'd' for (i, j), c in x.items()))
    return kq


def _to(r):
    while True:
        n, m = r.randint(1, 4), r.randint(1, 4)
        b = [''.join('.#'[r.random() < 0.7] for _ in range(m)) for _ in range(n)]
        if sum(x.count('#') for x in b) <= 10:
            return '\n'.join([f'{n} {m}', *b])


bai('icpc24mn-h', 5, 'Quy hoạch động theo từng ô, trạng thái là số nhị phân', '''
Cho một bảng gồm N hàng và M cột, mỗi ô là ký tự . hoặc #. Mỗi lần tô, bạn chọn một số ô # liền nhau trên cùng một hàng hoặc cùng một cột, chưa ô nào được tô, rồi tô tất cả những ô đó.
Mỗi ô # phải được tô đúng một lần, ô . thì không được tô.
Hỏi cần ít nhất bao nhiêu lần tô?
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng là một hàng của bảng.
Ra: số lần tô ít nhất.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ M ≤ 7.
''', '''
VO_CUC = 10 ** 9
n, m = map(int, input().split())
bang = [input() for _ in range(n)]

# tot[mat]: số lần tô ít nhất. Bit j của mat bằng 1 nếu ô vừa xét ở cột j được tô dọc
tot = [0] + [VO_CUC] * (2 ** m - 1)
for i in range(n):
    for j in range(m):
        moi = [VO_CUC] * 2 ** m
        co_trai = j > 0 and bang[i][j - 1] == '#'
        for mat, lan in enumerate(tot):
            tat = mat & ~(1 << j)
            bat = mat | 1 << j
            if bang[i][j] == '.':
                moi[tat] = min(moi[tat], lan)
            else:
                # Tô ngang: nối tiếp được nếu ô bên trái cũng được tô ngang
                noi = co_trai and not mat >> (j - 1) & 1
                moi[tat] = min(moi[tat], lan if noi else lan + 1)
                # Tô dọc: nối tiếp được nếu ô bên trên cũng được tô dọc
                moi[bat] = min(moi[bat], lan if mat == bat else lan + 1)
        tot = moi
print(min(tot))
''', '''
Mỗi ô # được tô trong một lần tô ngang hoặc một lần tô dọc. Khi đã biết hướng tô của mọi ô thì đếm được số lần tô: ô tô ngang mở đầu một lần tô mới nếu ô bên trái không được tô ngang, ô tô dọc mở đầu một lần tô mới nếu ô bên trên không được tô dọc.
Có quá nhiều cách chọn hướng cho mọi ô. Nhưng khi xét các ô từ trái sang phải, từ trên xuống dưới, chỉ cần nhớ hướng của M ô vừa xét, mỗi cột một ô.
Ghi lại bằng một số nhị phân có M bit: bit j bằng 1 nếu ô vừa xét ở cột j được tô dọc. Có 2 mũ M trạng thái.
Với mỗi ô # và mỗi trạng thái, thử cả hai hướng tô, cộng thêm 1 nếu phải mở đầu một lần tô mới, rồi cập nhật bit j.
''', ['3 4\n##.#\n####\n.#.#', '2 3\n...\n#.#'], _to, _to2,
    an=[('1 1\n#', 'Bảng chỉ có một ô.'), ('1 7\n###.###', 'Bảng chỉ có một hàng.'), ('5 1\n#\n#\n.\n#\n#', 'Bảng chỉ có một cột.'), ('3 3\n.#.\n###\n.#.', 'Hình dấu cộng.'), ('2 2\n..\n..', 'Không có ô nào phải tô.')],
    lon=[('50 7\n' + '\n'.join(''.join('.#'[(i * j + i // 3 + j) % 5 > 0] for j in range(7)) for i in range(50)), 'N và M lớn nhất.'), ('50 7\n' + '\n'.join(['#######'] * 50), 'Mọi ô đều phải tô.')])


def _vien2(t):
    (n, m, k), *c = dong(t)
    kc = [[0 if i == j else 99 for j in range(n)] for i in range(n)]
    for u, v in c:
        kc[u - 1][v - 1] = kc[v - 1][u - 1] = 1
    for g in range(n):
        for i in range(n):
            for j in range(n):
                kc[i][j] = min(kc[i][j], kc[i][g] + kc[g][j])
    gan = [sum(1 << j for j in range(n) if kc[i][j] <= k) for i in range(n)]
    duoc = [s for s in range(1, 2 ** n) if s.bit_count() <= m and any(s & g == s for g in gan)]
    tot = [0] + [99] * (2 ** n - 1)
    for s in range(1, 2 ** n):
        thap = s & -s
        tot[s] = min(tot[s ^ x] + 1 for x in duoc if x & thap and x & s == x)
    return tot[-1]


def _vien(r, n=None, m=None, k=None, gan=None):
    n = n or r.randint(1, 7)
    m = m or r.randint(1, r.choice([min(3, n), n]))
    return '\n'.join([f'{n} {m} {k or r.randint(1, r.choice([1, 2, 4]))}', *(f'{u} {v}' for u, v in _cay(r, n, gan or r.choice([1, 2, 9])))])


bai('icpc24mn-i', 5, 'Cây, tham lam từ lá lên gốc', '''
Một đất nước có N thành phố nối với nhau bằng N - 1 con đường, giữa hai thành phố bất kỳ luôn có đường đi.
Chính phủ muốn xây các bệnh viện đặt tại các thành phố, một thành phố có thể có nhiều bệnh viện. Mỗi thành phố được giao cho đúng một bệnh viện chăm sóc. Mỗi bệnh viện chăm sóc nhiều nhất M thành phố, và các thành phố đó phải cách nơi đặt bệnh viện không quá K con đường.
Hãy tính số bệnh viện ít nhất cần xây.
Vào: dòng đầu là N, M và K; N - 1 dòng tiếp theo, mỗi dòng là hai đầu của một con đường.
Ra: số bệnh viện ít nhất.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ M ≤ N, 1 ≤ K ≤ 20.
''', '''
n, m, k = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

cha = [0] * (n + 1)
thu_tu = [1]
for u in thu_tu:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            thu_tu.append(v)

# Xét các thành phố nằm dưới u và cách u đúng i con đường
# can[u][i]: số thành phố chưa có bệnh viện, du[u][i]: số chỗ còn trống của các bệnh viện
can = [[0] * (k + 1) for _ in range(n + 1)]
du = [[0] * (k + 1) for _ in range(n + 1)]
dem = 0
for u in reversed(thu_tu):
    a, b = can[u], du[u]
    a[0] += 1
    # Thành phố cách u đúng k con đường phải dùng bệnh viện đặt tại u
    xay = (a[k] + m - 1) // m
    dem += xay
    b[0] += xay * m
    # Chỗ trống nào không dùng ngay thì lên trên sẽ quá xa
    for tong in k, k - 1:
        for i in range(tong + 1):
            x = min(a[i], b[tong - i])
            a[i] -= x
            b[tong - i] -= x
    for i in range(k):
        can[cha[u]][i + 1] += a[i]
        du[cha[u]][i + 1] += b[i]

# Tại gốc: dùng nốt các chỗ trống còn lại, rồi xây thêm nếu vẫn thiếu
a, b = can[1], du[1]
for i in range(k + 1):
    for j in range(k - i + 1):
        x = min(a[i], b[j])
        a[i] -= x
        b[j] -= x
print(dem + (sum(a) + m - 1) // m)
''', '''
Chọn thành phố 1 làm gốc và xét từ dưới lên. Càng đặt bệnh viện lên cao thì càng phục vụ được nhiều nơi, nên hãy trì hoãn: chỉ xây khi không thể đợi thêm.
Tại thành phố u, những thành phố ở bên dưới cách u đúng K con đường mà chưa có bệnh viện thì bắt buộc phải dùng bệnh viện đặt tại u. Xây vừa đủ, có thể còn dư chỗ.
Chỗ còn dư cũng nên trì hoãn: chỗ trống ở bệnh viện cách u j con đường và thành phố cách u i con đường chỉ cần ghép ngay khi i + j bằng K hoặc K - 1, vì đi lên thêm một bậc thì khoảng cách tăng thêm 2 và sẽ quá xa. Các cặp gần hơn để dành cho lần sau.
Sau đó đẩy các số đếm lên cha, mỗi khoảng cách tăng thêm 1. Tới gốc thì ghép tất cả các cặp có i + j ≤ K, những thành phố còn lại dùng bệnh viện xây tại gốc.
''', ['7 3 1\n1 2\n1 3\n3 4\n3 5\n3 6\n6 7', '4 4 2\n1 2\n2 3\n3 4'], _vien, _vien2,
    an=[('1 1 1', 'Chỉ có một thành phố.'), ('5 1 3\n1 2\n1 3\n1 4\n1 5', 'Mỗi bệnh viện chỉ chăm sóc một thành phố.'), ('7 2 1\n1 2\n2 3\n3 4\n4 5\n5 6\n6 7', 'Các thành phố nằm trên một đường thẳng.'), ('6 6 1\n1 2\n1 3\n1 4\n1 5\n1 6', 'Một bệnh viện ở giữa là đủ.')],
    lon=[(_vien(random.Random(4), 1000, 7, 20, 3), 'N và K lớn nhất.'), (_vien(random.Random(5), 1000, 1000, 5, 5), 'M bằng N.'), (_vien(random.Random(6), 1000, 4, 1, 1000), 'K nhỏ nhất.')])


bai('icpc24mn-j', 5, 'Tổng dồn, đếm bằng từ điển', '''
Cho xâu S gồm N chữ cái, chữ hoa và chữ thường được coi là khác nhau. Một đoạn liên tiếp của S được gọi là đẹp nếu mọi chữ cái có mặt trong xâu S đều xuất hiện trong đoạn đó với số lần bằng nhau.
Ví dụ xâu S = xyyx có hai chữ cái là x và y. Các đoạn đẹp là xy, yx và xyyx.
Hãy đếm số đoạn đẹp. Hai đoạn giống nhau nhưng ở hai chỗ khác nhau được tính riêng.
Vào: dòng đầu là số N, dòng thứ hai là xâu S.
Ra: số đoạn đẹp.
Giới hạn: 1 ≤ N ≤ 5000.
''', '''
from collections import Counter

n = int(input())
s = input()
so = {c: i for i, c in enumerate(sorted(set(s)))}

# dem[i]: số lần chữ cái thứ i xuất hiện từ đầu xâu, đã trừ đi phần chung của mọi chữ cái
dem = [0] * len(so)
gap = Counter({tuple(dem): 1})
dep = 0
for c in s:
    dem[so[c]] += 1
    if min(dem) == 1:
        dem = [x - 1 for x in dem]
    khoa = tuple(dem)
    dep += gap[khoa]
    gap[khoa] += 1
print(dep)
''', '''
Đếm số lần xuất hiện của từng chữ cái từ đầu xâu tới mỗi vị trí. Số lần xuất hiện trong một đoạn bằng hiệu của hai bộ đếm.
Đoạn đẹp khi mọi chữ cái có cùng một hiệu. Nghĩa là bộ đếm ở cuối đoạn bằng bộ đếm ở đầu đoạn cộng thêm cùng một số cho mọi chữ cái.
Vậy hãy chuẩn hóa: trừ mọi số trong bộ đếm cho số nhỏ nhất. Hai vị trí có bộ đã chuẩn hóa giống nhau thì đoạn ở giữa là đoạn đẹp.
Dùng từ điển đếm xem mỗi bộ đã gặp bao nhiêu lần, khóa là một tuple. Có nhiều nhất 52 chữ cái nên mỗi vị trí chỉ mất khoảng 52 bước.
''', ['7\nabcacbb', '4\nxxXx'], lambda r: f"{(n := r.randint(1, 10))}\n{''.join(r.choice(r.choice(['ab', 'abC', 'aA'])) for _ in range(n))}",
    lambda t: [sum(len({s[i:j].count(c) for c in set(s)}) == 1 for i in range(len(s)) for j in range(i + 1, len(s) + 1)) for s in [t.split('\n')[1]]],
    an=[('1\nQ', 'Xâu chỉ có một chữ cái.'), ('5\nzzzzz', 'Mọi đoạn đều đẹp.'), ('6\nabcdef', 'Chỉ cả xâu là đẹp.')],
    lon=[(['5000\n', X(100, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWX')], 'N lớn nhất, 50 chữ cái.'), (['5000\n', S(4, 5000, 'pQ')], 'Chỉ có hai chữ cái.')], ngoai=('S',))


def _pac2(t):
    d = t.split('\n')
    n, p, _ = so(d[0])
    kq = []
    for x in d[1:p + 1]:
        u, v, h = so(x)
        for l in d[p + 1:]:
            c, k = l.split()
            k = int(k)
            if c == 'R':
                h = (h - 1 + k) % 4 + 1
            elif c == 'Z':
                u, v = divmod(k, n)
            else:
                for _ in range(k):
                    u, v = (u + (h == 3) - (h == 1)) % n, (v + (h == 2) - (h == 4)) % n
        kq.append(f'{u} {v}')
    return kq


def _pac(r, n=None, p=None, m=None, z=0.15):
    n, p, m = n or r.randint(1, 6), p or r.randint(1, 4), m or r.randint(1, 6)
    ra = [f'{n} {p} {m}', *(f'{r.randint(0, n - 1)} {r.randint(0, n - 1)} {r.randint(1, 4)}' for _ in range(p))]
    for _ in range(m):
        c = 'Z' if r.random() < z else r.choice('AAR')
        ra.append(f'{c} {r.randint(1, 2 * n) if c == "A" else r.randint(1, 4) if c == "R" else r.randint(0, n * n - 1)}')
    return '\n'.join(ra)


bai('icpc24mn-k', 5, 'Mô phỏng, gộp các lệnh', '''
Màn hình trò chơi Pacman là bảng gồm N hàng và N cột, các hàng và các cột đều đánh số từ 0 đến N - 1. Mỗi Pacman quay mặt về một trong bốn hướng: 1 là lên trên, 2 là sang phải, 3 là xuống dưới, 4 là sang trái.
Có ba loại lệnh:
A x: đi x ô theo hướng đang quay mặt. Nếu đi ra khỏi bảng thì xuất hiện lại ở phía đối diện.
R y: quay 90 độ theo chiều kim đồng hồ, y lần.
Z z: nhảy tới hàng z // N, cột z % N và giữ nguyên hướng.
Có P Pacman trên màn hình và một dãy gồm M lệnh. Mỗi lệnh tác động tới tất cả các Pacman. Hãy tìm vị trí cuối cùng của từng Pacman.
Vào: dòng đầu là N, P và M; P dòng tiếp theo, mỗi dòng gồm số hàng u, số cột v và hướng d của một Pacman; M dòng cuối, mỗi dòng là một lệnh.
Ra: gồm P dòng, mỗi dòng là số hàng và số cột cuối cùng của một Pacman.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ P ≤ 300, 1 ≤ M ≤ 5000, 0 ≤ u, v ≤ N - 1, 1 ≤ d ≤ 4, 1 ≤ x ≤ 2000, 1 ≤ y ≤ 4, số z không âm và nhỏ hơn N x N.
''', '''
n, p, m = map(int, input().split())
pac = [tuple(map(int, input().split())) for _ in range(p)]
BUOC = [(-1, 0), (0, 1), (1, 0), (0, -1)]

# Với mỗi hướng ban đầu: tổng độ dời, hoặc vị trí thật nếu đã có lệnh Z
doi = [(0, 0)] * 4
da_nhay = False
quay = 0
for _ in range(m):
    lenh, k = input().split()
    k = int(k)
    if lenh == 'R':
        quay += k
    elif lenh == 'Z':
        da_nhay = True
        doi = [(k // n, k % n)] * 4
    else:
        for h in range(4):
            x, y = doi[h]
            dx, dy = BUOC[(h + quay) % 4]
            doi[h] = (x + dx * k, y + dy * k)

for u, v, d in pac:
    x, y = doi[d - 1]
    if not da_nhay:
        x += u
        y += v
    print(x % n, y % n)
''', '''
Làm theo từng lệnh cho từng Pacman thì cần P x M bước, đề gốc có tới một tỉ bước.
Các Pacman có cùng hướng ban đầu thì lúc nào cũng cùng hướng với nhau, vì lệnh quay tác động tới tất cả. Vì vậy chúng luôn dời đi giống hệt nhau.
Chỉ cần theo dõi bốn trường hợp, ứng với bốn hướng ban đầu: tổng số hàng và tổng số cột đã dời. Đi ra khỏi bảng thì xử lý sau cùng bằng phép lấy số dư cho N.
Lệnh Z đưa mọi Pacman về cùng một chỗ, nên từ đó không cần nhớ vị trí ban đầu nữa. Đặt lại độ dời bằng vị trí mới và ghi nhớ là đã nhảy.
''', ['4 3 5\n0 1 1\n2 2 3\n3 0 2\nA 1\nR 1\nA 6\nR 2\nA 1', '3 2 3\n1 1 4\n2 0 1\nA 2\nZ 5\nA 1'], _pac, _pac2,
    an=[('1 1 1\n0 0 1\nA 2', 'Bảng chỉ có một ô.'), ('5 4 1\n2 2 1\n2 2 2\n2 2 3\n2 2 4\nA 3', 'Bốn hướng khác nhau.'), ('5 2 3\n4 4 2\n0 0 3\nR 4\nZ 24\nZ 0', 'Quay đủ một vòng, nhảy hai lần.')],
    lon=[(_pac(random.Random(3), 1000, 300, 5000, 0), 'N, P và M lớn nhất.'), (_pac(random.Random(4), 1000, 300, 5000, 0.001), 'Có vài lệnh nhảy.'), ('1000 1 3\n999 999 4\nA 2000\nZ 999999\nA 1999', 'Các số lớn nhất trong từng loại lệnh.')],
    ten={'u': '[int(x[0]) for x in dong[1:int(dong[0][1]) + 1]]', 'v': '[int(x[1]) for x in dong[1:int(dong[0][1]) + 1]]', 'd': '[int(x[2]) for x in dong[1:int(dong[0][1]) + 1]]', 'x': '[int(x[1]) for x in dong if x[0] == "A"]', 'y': '[int(x[1]) for x in dong if x[0] == "R"]'}, ngoai=('z',))


def _den2(t):
    (n, k), den = dong(t)
    bat = [sum(1 << (j - 1) for j in range(1, i + 1) if i % j == 0) for i in range(1, n + 1)]
    it, hang = {0: 0}, [0]
    for x in hang:
        for b in bat:
            if x ^ b not in it:
                it[x ^ b] = it[x] + 1
                hang.append(x ^ b)
    N = 2 ** n
    # n * E[x] - tổng E[x ^ b] = n, hoặc E[x] = it[x] nếu it[x] <= k
    a = []
    for x in range(N):
        h = [Fraction(0)] * (N + 1)
        if it[x] <= k:
            h[x], h[N] = Fraction(1), Fraction(it[x])
        else:
            h[x], h[N] = Fraction(n), Fraction(n)
            for b in bat:
                h[x ^ b] -= 1
        a.append(h)
    for c in range(N):
        p = next(i for i in range(c, N) if a[i][c])
        a[c], a[p] = a[p], a[c]
        a[c] = [v / a[c][c] for v in a[c]]
        for i in range(N):
            if i != c and a[i][c]:
                a[i] = [u - a[i][c] * v for u, v in zip(a[i], a[c])]
    kq = a[sum(x << i for i, x in enumerate(den))][N] * factorial(n)
    return int(kq) % 100003


bai('icpc24mn-l', 5, 'Giá trị trung bình, công thức truy hồi', '''
Có N bóng đèn và N công tắc, đều đánh số từ 1 đến N. Mỗi bóng đèn đang bật (1) hoặc đang tắt (0). Bấm công tắc i thì mọi bóng đèn có số là ước của i, kể cả 1 và i, đều đổi trạng thái. Bình muốn tắt hết các bóng đèn.
Bình chơi như sau: nếu có thể tắt hết đèn bằng không quá K lần bấm thì Bình làm theo cách ít lần bấm nhất. Nếu không thì Bình chọn ngẫu nhiên một công tắc, mỗi công tắc có khả năng được chọn như nhau, bấm nó, rồi lại xem xét như trên.
Gọi E là số lần bấm trung bình cho tới khi tắt hết đèn (giá trị kỳ vọng). Người ta chứng minh được E nhân với N! là một số nguyên, trong đó N! = 1 x 2 x ... x N.
Vào: dòng đầu là N và K; dòng thứ hai gồm N số 0 hoặc 1 là trạng thái ban đầu của các bóng đèn.
Ra: số dư khi chia E x N! cho 100003.
Giới hạn: 1 ≤ N ≤ 1000, 0 ≤ K ≤ N.
''', '''
MOD = 100003
n, k = map(int, input().split())
den = [0] + list(map(int, input().split()))

# Đếm số công tắc cần bấm: đèn sáng có số lớn nhất chỉ tắt được bằng công tắc của chính nó
can = 0
for i in range(n, 0, -1):
    if den[i] == 1:
        can += 1
        for j in range(1, i + 1):
            if i % j == 0:
                den[j] ^= 1

# buoc: số lần bấm trung bình để số công tắc cần bấm giảm từ i xuống i - 1
buoc = 0
tong = min(can, k)
for i in range(n, k, -1):
    buoc = (n + (n - i) * buoc) * pow(i, -1, MOD) % MOD
    if i <= can:
        tong += buoc

for i in range(1, n + 1):
    tong = tong * i % MOD
print(tong)
''', '''
Bấm một công tắc hai lần thì như không bấm, và thứ tự bấm không quan trọng. Vậy mỗi trạng thái ứng với đúng một tập các công tắc cần bấm.
Tìm tập này từ số lớn xuống: đèn sáng có số lớn nhất chỉ còn tắt được bằng công tắc cùng số, nên bắt buộc phải bấm. Gọi c là số công tắc cần bấm.
Khi bấm ngẫu nhiên lúc đang cần i công tắc: có i phần N khả năng bấm trúng, còn cần i - 1; ngược lại thì cần i + 1. Gọi f[i] là số lần bấm trung bình để giảm từ i xuống i - 1. Khi đó f[i] = 1 + (N - i) / N x (f[i + 1] + f[i]), suy ra f[i] = (N + (N - i) x f[i + 1]) / i, và f[N] = 1.
Nếu c không quá K thì đáp số là c. Nếu không thì cộng f[c], f[c - 1], ..., f[K + 1] rồi cộng thêm K. Phép chia theo số dư là nhân với nghịch đảo.
''', ['4 1\n1 0 1 1', '3 3\n0 1 1'], lambda r: f"{(n := r.randint(1, 4))} {r.randint(0, r.choice([1, n]))}\n{' '.join(str(r.randint(0, 1)) for _ in range(n))}", _den2,
    an=[('1 0\n1', 'Chỉ có một bóng đèn.'), ('4 0\n0 0 0 0', 'Các đèn đã tắt sẵn.'), ('5 0\n1 1 1 1 1', 'Lúc nào cũng bấm ngẫu nhiên.'), ('5 2\n1 0 0 1 1', 'Bấm ngẫu nhiên rồi mới bấm theo cách tốt nhất.')],
    lon=[(['1000 0\n', R(3, 1000, 0, 1)], 'N lớn nhất, K nhỏ nhất.'), (['1000 1000\n', R(4, 1000, 0, 1)], 'K bằng N.'), (['1000 480\n', R(5, 1000, 0, 1)], 'K nằm giữa.')], ngoai=('E', 'c', 'i'))


def _hau_to2(t):
    d = t.split('\n')
    s = d[1]

    def chung(i, j):
        k = 0
        while j + k <= len(s) and s[i + k - 1] == s[j + k - 1]:
            k += 1
        return k
    kq = []
    for x in d[2:]:
        l, r = so(x)
        kq.append(sum(max(chung(a, b) for a, b in combinations(range(i, r + 1), 2)) for i in range(l, r)))
    return kq


def _hau_to(r, n=None, q=None, s=None):
    n, q = n or r.randint(2, 9), q or r.randint(1, 4)
    s = s or ''.join(r.choice(r.choice(['01', '01', '0'])) for _ in range(n))
    return '\n'.join([f'{n} {q}', s, *('{} {}'.format(*sorted(r.sample(range(1, n + 1), 2))) for _ in range(q))])


bai('icpc24mn-m', 5, 'Quy hoạch động trên đoạn', '''
Cho xâu S gồm N ký tự 0 và 1. Hậu tố thứ i của S là phần của xâu từ vị trí i tới hết.
Với hai số u < v, xét mọi hậu tố bắt đầu ở một vị trí từ u đến v. Trong số đó, chọn hai hậu tố khác nhau có phần đầu giống nhau dài nhất. Gọi độ dài của phần giống nhau đó là G(u, v).
Có Q câu hỏi, mỗi câu hỏi gồm L và R. Hãy tính tổng G(L, R) + G(L + 1, R) + ... + G(R - 1, R).
Vào: dòng đầu là N và Q; dòng thứ hai là xâu S; Q dòng tiếp theo, mỗi dòng gồm L và R.
Ra: với mỗi câu hỏi, in tổng tính được trên một dòng.
Giới hạn: 2 ≤ N ≤ 300, 1 ≤ Q ≤ 300, 1 ≤ L < R ≤ N.
''', '''
n, q = map(int, input().split())
s = ' ' + input()

# chung[i][j]: độ dài phần đầu giống nhau của hậu tố i và hậu tố j
chung = [[0] * (n + 2) for _ in range(n + 2)]
g = [[0] * (n + 2) for _ in range(n + 2)]
tong = [[0] * (n + 2) for _ in range(n + 2)]
for i in range(n, 0, -1):
    for j in range(n, i, -1):
        if s[i] == s[j]:
            chung[i][j] = chung[i + 1][j + 1] + 1
    for j in range(i + 1, n + 1):
        # Hai hậu tố tốt nhất là chính i và j, hoặc không dùng i, hoặc không dùng j
        g[i][j] = max(chung[i][j], g[i + 1][j], g[i][j - 1])
        tong[i][j] = tong[i + 1][j] + g[i][j]

for _ in range(q):
    l, r = map(int, input().split())
    print(tong[l][r])
''', '''
Trước hết tính độ dài phần đầu giống nhau của mọi cặp hậu tố. Nếu hai ký tự đầu khác nhau thì bằng 0. Nếu giống nhau thì bằng 1 cộng với kết quả của hai hậu tố tiếp theo.
Muốn tính G(u, v), xét hai hậu tố được chọn. Hoặc chúng chính là hậu tố u và hậu tố v, hoặc không dùng u, hoặc không dùng v. Vậy G(u, v) là số lớn nhất trong ba số: phần giống nhau của u và v, G(u + 1, v), G(u, v - 1).
Cuối cùng, tổng cần tìm cũng tính dồn được: tổng của (L, R) bằng tổng của (L + 1, R) cộng thêm G(L, R).
Mỗi bảng có khoảng N x N / 2 ô, điền theo i từ N về 1. Đề gốc có N tới 100000 nên cần cấu trúc dữ liệu phức tạp hơn nhiều.
''', ['7 3\n0110110\n1 7\n2 4\n5 6', '4 2\n1111\n1 4\n3 4'], _hau_to, _hau_to2,
    an=[('2 1\n01\n1 2', 'Xâu chỉ có hai ký tự.'), ('5 2\n00001\n1 5\n4 5', 'Các ký tự đầu giống nhau.')],
    lon=[(_hau_to(random.Random(3), 300, 300), 'N và Q lớn nhất.'), (_hau_to(random.Random(4), 300, 200, '1' * 300), 'Mọi ký tự đều giống nhau.'), ('300 1\n' + '0110' * 75 + '\n1 300', 'Xâu lặp lại nhiều lần.')], ngoai=('u', 'v', 'G'))
