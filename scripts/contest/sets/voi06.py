"""VOI 2006. Bài 1 (Chọn ô) nằm trong src/data/contest/realGraded.ts."""
from kit import B, E, R, T, bai, dong, so


# ---------------------------------------------------------------- Quân tượng
def _tuong(r):
    n = r.randint(1, 7)
    o = [(i, j) for i in range(1, n + 1) for j in range(1, n + 1)]
    quan = r.sample(o, r.randint(0, min(n * n - 1, 2 * n)))
    trong = [x for x in o if x not in quan]
    a, b = r.choice(trong), r.choice(trong)
    return '\n'.join([f'{n} {len(quan)}', f'{a[0]} {a[1]} {b[0]} {b[1]}', *(f'{i} {j}' for i, j in quan)])


def _tuong2(t):
    (n, m), (p, q, s, e), *quan = dong(t)
    chan, d, doi = {tuple(x) for x in quan}, {(p, q): 0}, True
    while doi:
        doi = False
        for (i, j), k in list(d.items()):
            for a, b in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
                x, y = i + a, j + b
                while 1 <= x <= n and 1 <= y <= n and (x, y) not in chan:
                    if d.get((x, y), 99) > k + 1:
                        d[x, y], doi = k + 1, True
                    x, y = x + a, y + b
    return d.get((s, e), -1)


bai('voi06-b', 4, 'BFS trên bàn cờ', '''
Bàn cờ N × N, hàng và cột đánh số từ 1. Trên bàn có M quân cờ đứng yên. Một quân tượng đứng ở ô (P, Q), ô này không có quân nào. Mỗi nước, tượng đi theo một trong bốn hướng chéo, đi bao nhiêu ô cũng được nhưng không đi vào và không nhảy qua ô có quân đứng yên.
Tượng cần ít nhất bao nhiêu nước để tới ô (S, T)? Ô (S, T) cũng không có quân nào.
Vào: dòng đầu là N và M; dòng hai là P, Q, S, T; M dòng sau, mỗi dòng là hàng và cột của một quân đứng yên.
Ra: số nước ít nhất, hoặc -1 nếu không tới được.
Giới hạn: 1 ≤ N ≤ 150, 0 ≤ M ≤ 300, 1 ≤ P, Q, S, T ≤ N.
''', '''
import sys
from collections import deque

data = list(map(int, sys.stdin.read().split()))
n, m, p, q, s, t = data[:6]
rong = n + 2
# Bàn cờ trải thành một dãy, có viền chặn xung quanh
xa = [-1] * (rong * rong)
for i in range(rong):
    xa[i] = xa[(n + 1) * rong + i] = xa[i * rong] = xa[i * rong + n + 1] = -2
for i in range(6, 6 + 2 * m, 2):
    xa[data[i] * rong + data[i + 1]] = -2
dau, cuoi = p * rong + q, s * rong + t
xa[dau] = 0
hang_doi = deque([dau])
while hang_doi and xa[cuoi] == -1:
    o = hang_doi.popleft()
    buoc = xa[o] + 1
    for huong in (rong + 1, rong - 1, 1 - rong, -rong - 1):
        x = o + huong
        # Gặp ô đã tới sớm hơn thì dừng: từ ô đó tượng đã đi tiếp hướng này rồi
        while xa[x] == -1 or xa[x] == buoc:
            if xa[x] == -1:
                xa[x] = buoc
                hang_doi.append(x)
            x += huong
print(xa[cuoi])
''', '''
Từ một ô, tượng trượt được tới mọi ô trên đường chéo cho tới khi gặp quân chặn hoặc mép bàn. Các ô đó đều cách ô đang xét một nước.
BFS theo số nước. Khi trượt mà gặp ô đã tới được với số nước ít hơn thì dừng hướng đó, vì các ô phía sau đã được xét từ ô ấy.
BFS trên N × N ô, mỗi ô trượt theo bốn hướng và dừng sớm nên đủ nhanh. Hai ô khác màu thì không bao giờ tới được nhau.
''', ['5 3\n1 1 5 3\n2 2\n3 4\n5 5', '4 0\n1 1 1 2'], _tuong, _tuong2,
    an=[('1 0\n1 1 1 1', 'Đứng sẵn ở ô cần tới: 0 nước.'), ('3 2\n1 1 3 3\n2 2\n1 3', 'Ô duy nhất đi ra được đã bị chặn.')],
    lon=[(['150 0\n1 1 1 149'], 'Bàn cờ 150 × 150 không có quân nào.'),
         (['150 300\n150 2 1 149\n', *(f'{i} {j}\n' for i in range(3, 150, 3) for j in (i // 3, 150 - i // 3, 75 + i % 7)), *(f'{i} {i + 1}\n' for i in range(2, 146)), *(f'{i} {150 - i}\n' for i in range(1, 10))], 'Bàn cờ 150 × 150 với 300 quân đứng yên.')])


# ---------------------------------------------------------------- Kênh xung yếu
def _kenh(r):
    n = r.randint(2, 7)
    vong = r.sample(range(1, n + 1), r.randint(2, n))
    canh = {(vong[i - 1], vong[i]) for i in range(len(vong))} if r.random() < 0.85 else set()
    for _ in range(r.randint(1, 5)):
        canh.add(tuple(r.sample(range(1, n + 1), 2)))
    canh = r.sample(sorted(canh), len(canh))
    return f'{n} {len(canh)}\n' + '\n'.join(f'{u} {v}' for u, v in canh)


def _co_vong(n, canh):
    toi = [[(i, j) in canh for j in range(n + 1)] for i in range(n + 1)]
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            if toi[i][k]:
                toi[i] = [a or b for a, b in zip(toi[i], toi[k])]
    return any(toi[i][i] for i in range(1, n + 1))


def _kenh2(t):
    (n, _), *canh = dong(t)
    canh = {tuple(c) for c in canh}
    kq = sorted(c for c in canh if not _co_vong(n, canh - {c})) if _co_vong(n, canh) else []
    return [len(kq), *kq] if kq else -1


bai('voi06-c', 5, 'Chu trình trong đồ thị có hướng', '''
Mạng có N máy và M kênh truyền một chiều, kênh (u, v) truyền tin từ máy u tới máy v. Không có hai kênh nào trùng nhau. Một mạch vòng là dãy kênh nối tiếp nhau, xuất phát từ một máy rồi quay về chính máy đó.
Một kênh là xung yếu khi mạng đang có mạch vòng, nhưng bỏ kênh đó đi thì không còn mạch vòng nào. Hãy tìm mọi kênh xung yếu.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng là u và v của một kênh.
Ra: nếu không có kênh xung yếu nào thì in -1. Nếu có, dòng đầu là số kênh; mỗi dòng sau là u, v của một kênh, kênh có u nhỏ hơn in trước, u bằng nhau thì v nhỏ hơn in trước.
Giới hạn: 2 ≤ N ≤ 150, 1 ≤ M ≤ 1000. Các máy đánh số từ 1 tới N, u khác v.
''', '''
import sys

data = list(map(int, sys.stdin.read().split()))
n, m = data[:2]
u, v = data[2::2], data[3::2]
ke = [[] for _ in range(n + 1)]
vao = [0] * (n + 1)
for x, y in zip(u, v):
    ke[x].append(y)
    vao[y] += 1


def con_lai(bo_dau, bo_cuoi):
    """Bỏ một kênh rồi gỡ dần các máy không có kênh vào. Trả về số kênh vào còn lại của từng máy."""
    bac = vao[:]
    bac[bo_cuoi] -= 1
    ngan = [x for x in range(1, n + 1) if bac[x] == 0]
    dem = 0
    while ngan:
        x = ngan.pop()
        dem += 1
        for y in ke[x]:
            if x == bo_dau and y == bo_cuoi:
                continue
            bac[y] -= 1
            if bac[y] == 0:
                ngan.append(y)
    return bac, dem == n


ke[0].append(0)
bac, het_vong = con_lai(0, 0)
ket_qua = []
if not het_vong:
    # Máy còn lại nào cũng có kênh vào từ một máy còn lại: đi ngược mãi thì gặp mạch vòng
    truoc = {}
    for x, y in zip(u, v):
        if bac[x] > 0:
            truoc[y] = x
    x = next(iter(truoc))
    da_qua = set()
    while x not in da_qua:
        da_qua.add(x)
        x = truoc[x]
    dau = x
    while True:
        if con_lai(truoc[x], x)[1]:
            ket_qua.append((truoc[x], x))
        x = truoc[x]
        if x == dau:
            break
if ket_qua:
    print(len(ket_qua))
    for canh in sorted(ket_qua):
        print(*canh)
else:
    print(-1)
''', '''
Kênh xung yếu phải nằm trên mọi mạch vòng. Vậy chỉ cần tìm một mạch vòng bất kỳ rồi xét các kênh của nó, nhiều nhất N kênh.
Kiểm tra mạng có mạch vòng: gỡ dần các máy không có kênh nào đi vào. Gỡ được hết máy thì mạng không có mạch vòng.
Tìm một mạch vòng bằng cách đi ngược theo các kênh trong phần không gỡ được. Với từng kênh của mạch vòng, bỏ kênh đó rồi gỡ lại từ đầu, gỡ hết được thì kênh đó xung yếu.
''', ['4 5\n1 2\n2 3\n3 1\n3 4\n2 1', '3 2\n1 2\n2 3'], _kenh, _kenh2,
    an=[('4 4\n1 2\n2 1\n3 4\n4 3', 'Có hai mạch vòng rời nhau nên không kênh nào nằm trên cả hai.'), ('2 1\n1 2', 'Mạng chỉ có một kênh.')],
    lon=[('150 1000\n' + '\n'.join([f'{i} {i % 150 + 1}' for i in range(1, 151)] + [f'{i} {i + k}' for k in range(2, 9) for i in range(20, 143)][:850]), 'Mạng lớn, mạch vòng đi qua mọi máy.')])


# ---------------------------------------------------------------- Biến đổi bảng
def _bang(r):
    m, n = r.randint(1, 4), r.randint(1, 4)
    o = r.sample(range(m * n), m * n)
    g = ['.'] * (m * n)
    for ch in 'ABCDEFG'[:r.randint(1, 5)]:
        for _ in range(r.choice([1, 2, 2, 3, 4, 4])):
            if o:
                g[o.pop()] = ch
    return f'{m} {n}\n' + '\n'.join(''.join(g[i * n:i * n + n]) for i in range(m))


def _bang2(t):
    dau, *g = t.split('\n')
    m, n = map(int, dau.split())
    o = {(i + 1, j + 1): g[i][j] for i in range(m) for j in range(n) if g[i][j] != '.'}

    def toi(con, a):
        # Loang theo số lần rẽ: mỗi lượt đi thẳng hết mức từ mọi ô đã tới
        lop, thay = {a}, set()
        for _ in range(3):
            moi = set()
            for x, y in lop:
                for dx, dy in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                    i, j = x + dx, y + dy
                    while 0 <= i <= m + 1 and 0 <= j <= n + 1:
                        if (i, j) in con:
                            thay.add((i, j))
                            break
                        moi.add((i, j))
                        i, j = i + dx, j + dy
            lop |= moi
        return thay
    nho = {}

    def di(con):
        if con not in nho:
            nho[con] = max((2 + di(con - {a, b}) for a in con for b in toi(con, a) if a < b and o[a] == o[b]), default=0)
        return nho[con]
    return di(frozenset(o))


bai('voi06-d', 5, 'Tìm kiếm có nhớ trạng thái', '''
Bảng M hàng, N cột, mỗi ô trống (dấu chấm) hoặc có một chữ cái in hoa. Mỗi chữ cái xuất hiện không quá 4 lần. Hai ô có cùng chữ cái được xóa cùng lúc nếu nối được chúng bằng một đường gấp khúc gồm nhiều nhất 3 đoạn thẳng ngang hoặc dọc. Đường nối chỉ đi qua ô trống, và được phép đi vòng ra ngoài mép bảng. Xóa xong thì hai ô đó thành ô trống.
Hãy chọn thứ tự xóa để xóa được nhiều ô nhất.
Vào: dòng đầu là M và N; M dòng sau, mỗi dòng N ký tự.
Ra: số ô nhiều nhất xóa được.
Giới hạn: 1 ≤ M, N ≤ 6.
''', '''
m, n = map(int, input().split())
vi_tri = {}
day = set()
for i in range(1, m + 1):
    for j, ch in enumerate(input(), 1):
        if ch != '.':
            vi_tri.setdefault(ch, []).append((i, j))
            day.add((i, j))


def trai(day, o, dx, dy):
    """Các hàng (hoặc cột) đi tới được khi đi thẳng từ ô o theo hai chiều."""
    kq = {o[0] if dx else o[1]}
    for d in (1, -1):
        x, y = o[0] + dx * d, o[1] + dy * d
        while 0 <= x <= m + 1 and 0 <= y <= n + 1 and (x, y) not in day:
            kq.add(x if dx else y)
            x += dx * d
            y += dy * d
    return kq


def noi(day, a, b):
    giua = range(min(a[1], b[1]) + 1, max(a[1], b[1]))
    if any(all((x, y) not in day for y in giua) for x in trai(day, a, 1, 0) & trai(day, b, 1, 0)):
        return True
    giua = range(min(a[0], b[0]) + 1, max(a[0], b[0]))
    return any(all((x, y) not in day for x in giua) for y in trai(day, a, 0, 1) & trai(day, b, 0, 1))


tong = len(day)
nhieu_nhat = sum(len(o) // 2 * 2 for o in vi_tri.values())
tot = 0
da_xet = set()


def xoa(day):
    global tot
    # Chữ còn đúng hai ô mà nối được thì xóa ngay, vì thêm ô trống chỉ có lợi
    doi = True
    while doi:
        doi = False
        for o in vi_tri.values():
            con = [x for x in o if x in day]
            if len(con) == 2 and noi(day, *con):
                day = day - set(con)
                doi = True
    tot = max(tot, tong - len(day))
    if day in da_xet or tot == nhieu_nhat:
        return
    da_xet.add(day)
    for o in vi_tri.values():
        con = [x for x in o if x in day]
        if len(con) > 2:
            for i, a in enumerate(con):
                for b in con[i + 1:]:
                    if noi(day, a, b):
                        xoa(day - {a, b})


xoa(frozenset(day))
print(tot)
''', '''
Xóa một cặp ô chỉ làm bảng có thêm ô trống, nên cặp nào nối được rồi thì về sau vẫn nối được.
Chữ còn đúng hai ô mà nối được thì cứ xóa ngay. Chỉ chữ còn 3 hoặc 4 ô mới phải chọn xem ghép cặp nào.
Tìm kiếm trên tập các ô còn lại, nhớ những tập đã xét để không làm lại, dừng khi đã xóa được nhiều nhất có thể. Để kiểm tra nối được: tìm một hàng (hoặc một cột) mà cả hai ô đều đi thẳng tới được và đoạn giữa hai ô trên hàng đó trống.
''', ['2 3\nABA\nB.C', '3 3\nABA\nBAB\nABC'], _bang, _bang2,
    an=[('1 1\n.', 'Bảng không có chữ nào.'), ('3 3\nXAX\nBXB\nXAX', 'Chọn cặp X nào xóa trước ảnh hưởng tới các chữ khác.'),
        ('1 6\nABCABC', 'Đường nối đi vòng ra ngoài mép bảng.')],
    lon=[('6 6\nABCDEF\nGHIABC\nDEFGHI\nIHGFED\nCBAIHG\nFEDCBA', 'Bảng 6 × 6 kín chữ, chữ nào cũng có 4 ô.')])


# ---------------------------------------------------------------- Mạng máy tính
def _thong(n, canh):
    toi = [[i == j or (i, j) in canh for j in range(n + 1)] for i in range(n + 1)]
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            if toi[i][k]:
                toi[i] = [a or b for a, b in zip(toi[i], toi[k])]
    return toi


def _mang(r):
    while True:
        n = r.randint(2, 7)
        p = r.sample(range(1, n + 1), n)
        canh = {(p[i], p[i + 1]) for i in range(n - 1)}
        for _ in range(r.randint(0, 5)):
            canh.add(tuple(r.sample(p, 2)))
        if r.random() < 0.4:
            canh.discard((p[0], p[1]))
        toi, may = _thong(n, canh), range(1, n + 1)
        if canh and all(toi[i][j] or toi[j][i] for i in may for j in may) and not all(all(toi[i][1:]) for i in may):
            canh = r.sample(sorted(canh), len(canh))
            return f'{n} {len(canh)}\n' + '\n'.join(f'{u} {v}' for u, v in canh)


def _mang2(t):
    (n, _), *canh = dong(t)
    canh, may = {tuple(c) for c in canh}, range(1, n + 1)
    return ' '.join(map(str, next((u, v) for u in may for v in may if all(all(x[1:]) for x in _thong(n, canh | {(u, v)})[1:]))))


bai('voi06-e', 5, 'Thành phần liên thông mạnh', '''
Mạng có N máy và M kênh truyền một chiều. Mạng này gần như thông suốt: với hai máy bất kỳ, luôn có ít nhất một máy gửi được tin tới máy kia, có thể qua các máy trung gian. Nhưng mạng chưa thông suốt: có hai máy mà chỉ gửi được theo một chiều.
Hãy thêm đúng một kênh từ máy U tới máy V để máy nào cũng gửi được tin tới mọi máy. Người ta chứng minh được là luôn làm được. Có nhiều cách thì chọn cách có U nhỏ nhất, vẫn còn nhiều cách thì chọn V nhỏ nhất.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng u v là một kênh từ máy u tới máy v.
Ra: hai số U và V.
Giới hạn: 2 ≤ N ≤ 5000, 1 ≤ M ≤ 15000. Các máy đánh số từ 1 tới N, u khác v.
''', '''
import sys


def gui_toi(ke, dau, da_toi):
    ngan = [dau]
    da_toi[dau] = True
    while ngan:
        for y in ke[ngan.pop()]:
            if not da_toi[y]:
                da_toi[y] = True
                ngan.append(y)


def nhom_dau(ke, nguoc):
    """Máy nhỏ nhất trong các máy gửi được tin tới mọi máy."""
    da_toi = [False] * (n + 1)
    for x in range(1, n + 1):
        if not da_toi[x]:
            goc = x
            gui_toi(ke, x, da_toi)
    # Máy nào gửi được tới goc thì cũng gửi được tới mọi máy
    da_toi = [False] * (n + 1)
    gui_toi(nguoc, goc, da_toi)
    return da_toi.index(True)


data = list(map(int, sys.stdin.read().split()))
n, m = data[:2]
ke = [[] for _ in range(n + 1)]
nguoc = [[] for _ in range(n + 1)]
for u, v in zip(data[2::2], data[3::2]):
    ke[u].append(v)
    nguoc[v].append(u)
print(nhom_dau(nguoc, ke), nhom_dau(ke, nguoc))
''', '''
Kênh mới phải nối từ một máy mà mọi máy đều gửi tới được, sang một máy gửi được tới mọi máy.
Tìm một máy gửi được tới mọi máy: loang lần lượt từ các máy chưa được tới, máy bắt đầu loang cuối cùng chính là một máy như vậy.
Từ máy đó loang ngược các kênh thì được mọi máy gửi được tới tất cả, V là máy nhỏ nhất trong đó. Làm y như vậy trên mạng đã đảo chiều các kênh thì được U.
''', ['4 4\n1 2\n2 3\n3 2\n3 4', '3 2\n3 1\n1 2'], _mang, _mang2,
    an=[('2 1\n2 1', 'Mạng nhỏ nhất.')],
    lon=[(['5000 5059\n', T(3, 5000, 1), '\n', E(8, 5000, 60)], '5000 máy nối thành chuỗi dài: loang bằng đệ quy sẽ quá sâu.'),
         (['5000 15000\n', T(5, 5000, 3), '\n', T(6, 5000, 40), '\n', T(4, 5000, 1), '\n4900 4800\n150 50\n3 1'], 'Mạng có 15000 kênh.')])


# ---------------------------------------------------------------- Đường đi trên lưới
def _luoi(r):
    m, n = r.randint(1, 4), r.randint(1, 4)
    return f'{m} {n}\n' + '\n'.join(' '.join(str(r.choice([1, 2, 3, 4, 5, 6, 9, 10, 15, 7])) for _ in range(n)) for _ in range(m))


def _luoi2(t):
    (m, n), *a = dong(t)

    def di(i, j):
        if j == n - 1:
            return 1
        return sum(di(p, q) for p in range(i, m) for q in range(j, n) if (p, q) != (i, j) and
                   any(a[i][j] % k == 0 == a[p][q] % k for k in range(2, a[i][j] + 1)))
    return sum(di(i, 0) for i in range(m)) % 10 ** 9


bai('voi06-f', 4, 'Quy hoạch động trên lưới', '''
Lưới M hàng, N cột, mỗi ô ghi một số nguyên dương. Từ ô (i, j) được nhảy tới ô (p, q) khi p ≥ i, q ≥ j, hai ô khác nhau và hai số trên hai ô có ước chung lớn hơn 1. Một hành trình bắt đầu từ một ô bất kỳ ở cột 1 và dừng ngay khi tới một ô ở cột N.
Hãy đếm số hành trình khác nhau. Hai hành trình khác nhau khi dãy ô đi qua khác nhau. Nếu N = 1 thì mỗi ô là một hành trình.
Vào: dòng đầu là M và N; M dòng sau, mỗi dòng N số.
Ra: phần dư của số hành trình khi chia cho 10^9.
Giới hạn: 1 ≤ M, N ≤ 30, các số trên lưới từ 1 đến 30000.
''', '''
from math import gcd

m, n = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(m)]
# cach[i][j]: số cách đi tới ô (i, j)
cach = [[0] * n for _ in range(m)]
for i in range(m):
    for j in range(n):
        x = a[i][j]
        tong = 1 if j == 0 else 0
        for p in range(i + 1):
            hang, so = cach[p], a[p]
            # Hành trình đã tới cột cuối thì dừng nên không nhảy tiếp từ đó
            for q in range(min(j + 1, n - 1)):
                if hang[q] and gcd(so[q], x) > 1:
                    tong += hang[q]
        cach[i][j] = tong % 10 ** 9
print(sum(hang[-1] for hang in cach) % 10 ** 9)
''', '''
Đếm từng ô: có bao nhiêu cách để một hành trình đang đứng ở ô (i, j)?
Số cách của một ô bằng tổng số cách của các ô nhảy được tới nó, cộng thêm 1 nếu ô đó ở cột 1 vì hành trình có thể bắt đầu tại đây.
Duyệt từng hàng từ trên xuống, trong hàng từ trái sang phải thì các ô cần dùng đều đã tính. Không nhảy tiếp từ cột N. Đáp án là tổng số cách của các ô ở cột N, lấy dư cho 10^9.
''', ['2 2\n2 4\n6 3', '2 3\n6 5 2\n3 9 6'], _luoi, _luoi2,
    an=[('3 1\n1\n5\n7', 'Chỉ có một cột: mỗi ô là một hành trình.'), ('1 3\n2 3 5', 'Không có cách nào tới cột cuối.')],
    lon=[(['30 30\n30000 ', R(5, 29, 1, 30000), '\n', B(6, 29, 30, 1, 30000)], 'Lưới 30 × 30.'), (['30 30\n', B(7, 30, 30, 6, 6)], 'Mọi ô đều nhảy được sang nhau: số cách rất lớn, cần lấy dư.')])


# ---------------------------------------------------------------- Dãy con dài nhất
def _doan(r):
    n = r.randint(1, 10)
    return f"{n} {r.randint(-20, 25)}\n{' '.join(str(r.randint(-10, 10)) for _ in range(n))}"


def _doan2(t):
    n, p, *a = so(t)
    return max((j - i for i in range(n) for j in range(i + 1, n + 1) if sum(a[i:j]) >= p), default=-1)


bai('voi06-g', 4, 'Tổng tiền tố và hai con trỏ', '''
Cho dãy N số nguyên và số nguyên P. Hãy tìm đoạn gồm các số liên tiếp dài nhất có tổng không nhỏ hơn P.
Vào: dòng đầu là N và P; dòng hai là N số của dãy A.
Ra: độ dài đoạn dài nhất, hoặc -1 nếu không có đoạn nào.
Giới hạn: 1 ≤ N ≤ 50000, |P| ≤ 10^9, |A_i| ≤ 20000.
''', '''
n, p = map(int, input().split())
a = list(map(int, input().split()))
s = [0]
for x in a:
    s.append(s[-1] + x)
# sau[j]: tổng tiền tố lớn nhất trong các vị trí từ j trở đi
sau = s[:]
for j in range(n - 1, -1, -1):
    sau[j] = max(sau[j], sau[j + 1])
dai = -1
j = 0
nho = s[0]
for i in range(n + 1):
    nho = min(nho, s[i])
    while j <= n and sau[j] - nho >= p:
        dai = max(dai, j - i)
        j += 1
print(dai if dai > 0 else -1)
''', '''
Gọi S là tổng tiền tố. Đoạn từ i + 1 tới j dùng được khi S[j] - S[i] ≥ P.
Đầu trái chỉ đáng xét khi S[i] nhỏ hơn mọi tổng trước nó. Với đầu phải, thay S[j] bằng tổng lớn nhất từ vị trí j trở đi.
Hai dãy đó đều không tăng theo vị trí nên dùng hai con trỏ: còn thỏa điều kiện thì đẩy j sang phải, không thỏa thì đẩy i sang phải. Mỗi con trỏ chỉ đi một chiều nên tổng cộng O(N).
''', ['6 5\n1 -2 4 3 -9 2', '3 10\n1 2 3'], _doan, _doan2,
    an=[('1 0\n-5', 'P bằng 0, đoạn rỗng không được tính.'), ('4 -100\n-1 -2 -3 -4', 'P âm.'), ('3 6\n1 2 3', 'Tổng đúng bằng P.')],
    lon=[(['50000 1000000000\n', R(2, 50000, -20000, 20000)], 'P rất lớn, không đoạn nào đạt.'), (['50000 1500000\n20000 -20000 ', R(9, 49998, -20000, 20000)], '50000 số: thử mọi đoạn sẽ quá giờ.'),
         (['50000 -1000000000\n', R(4, 50000, -20000, 20000)], 'P rất nhỏ, lấy cả dãy.')])
