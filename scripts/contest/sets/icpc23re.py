"""ICPC vòng Regional 2023 (Huế). PyHero viết lại đề, lời giải và test.

Bài đổi câu hỏi để chỉ có một đáp số:
c: đề gốc hỏi cách bắn để được hình cho trước, bản này cho sẵn các phát bắn và đếm số ô sai.
g: đề gốc hỏi cách ghép cặp, bản này hỏi độ lệch lớn nhất nhỏ tới đâu.
h: đề gốc nén bảng và hỏi một vị trí bất kỳ, bản này ghi thẳng bảng và đếm số vị trí.
j: đề gốc hỏi thứ tự đi qua các bẫy, bản này hỏi khối lượng lớn nhất.
"""
from collections import Counter, deque
from functools import cache
from itertools import permutations
from math import acos, atan2, cos, hypot, sin, tau

from kit import G, L, P, R, X, bai, dong, so


def _bao(diem):
    """Đa giác lồi nhỏ nhất chứa các điểm, ngược chiều kim đồng hồ, bỏ các đỉnh thẳng hàng."""
    ds = sorted(set(diem))
    kq = []
    for luot in (ds, ds[::-1]):
        nua = []
        for p in luot:
            while len(nua) > 1 and (nua[-1][0] - nua[-2][0]) * (p[1] - nua[-2][1]) - (nua[-1][1] - nua[-2][1]) * (p[0] - nua[-2][0]) <= 0:
                nua.pop()
            nua.append(p)
        kq += nua[:-1]
    return kq


def _da_giac(r, k, lo, hi):
    while True:
        ds = _bao([(r.randint(lo, hi), r.randint(lo, hi)) for _ in range(k)])
        if len(ds) > 2:
            return ds


def _dt(r):
    ds = _da_giac(r, r.randint(4, 10), -9, 9)[::-1]
    n = len(ds)
    co, ra = set(), []
    for _ in range(r.randint(1, 9)):
        moi = [(i, j) for i in range(n) for j in range(i + 2, n) if (i, j) != (0, n - 1) and (i, j) not in co and not any(i < u < j < v or u < i < v < j for u, v in co)]
        k = r.random()
        if k < 0.5 and moi:
            c = r.choice(moi)
            co.add(c)
            ra.append('T {} {}'.format(*(x + 1 for x in (c if r.random() < 0.5 else c[::-1]))))
        elif k < 0.6 and co:
            c = r.choice(sorted(co))
            co.remove(c)
            ra.append(f'X {c[0] + 1} {c[1] + 1}')
        else:
            ra.append(f'H {r.randint(1, n)} {r.randint(1, n)}')
    ra.append(f'H {r.randint(1, n)} {r.randint(1, n)}')
    return '\n'.join([str(n), *(f'{x} {y}' for x, y in ds), str(len(ra)), *ra])


def _dt2(t):
    d = t.split('\n')
    n = int(d[0])
    dinh = [tuple(so(x)) for x in d[1:n + 1]]
    co, kq = [], []

    def tach(ds):
        for u, v in co:
            if u in ds and v in ds:
                i, j = sorted((ds.index(u), ds.index(v)))
                if j - i > 1 and j - i < len(ds) - 1:
                    return tach(ds[i:j + 1]) + tach(ds[j:] + ds[:i + 1])
        return [ds]

    def dt(ds):
        return abs(sum(dinh[a][0] * dinh[b][1] - dinh[b][0] * dinh[a][1] for a, b in zip(ds, ds[1:] + ds[:1])))
    for x in d[n + 2:]:
        k, i, j = x.split()
        i, j = int(i) - 1, int(j) - 1
        if k == 'T':
            co.append((i, j))
        elif k == 'X':
            co = [c for c in co if set(c) != {i, j}]
        else:
            manh = tach(list(range(n)))
            canh = [{frozenset(c) for c in zip(m, m[1:] + m[:1])} for m in manh]
            dau = next(a for a, c in enumerate(canh) if frozenset((i, (i + 1) % n)) in c)
            truoc, hang = {dau: None}, deque([dau])
            while hang:
                a = hang.popleft()
                for b in range(len(manh)):
                    if b not in truoc and canh[a] & canh[b]:
                        truoc[b] = a
                        hang.append(b)
            a = next(a for a, c in enumerate(canh) if frozenset((j, (j + 1) % n)) in c)
            giu = set()
            while a is not None:
                giu.add(a)
                a = truoc[a]
            s = sum(dt(m) for a, m in enumerate(manh) if a not in giu)
            kq.append(f'{s // 2}.{s % 2 * 5}')
    return kq


bai('icpc23re-a', 5, 'Đường chéo đa giác, diện tích', '''
Cho đa giác lồi có N đỉnh đánh số từ 1 đến N theo chiều kim đồng hồ. Cạnh thứ i nối đỉnh i với đỉnh i + 1, cạnh thứ N nối đỉnh N với đỉnh 1. Lúc đầu đa giác chưa có đường chéo nào. Có Q yêu cầu thuộc ba loại:
T i j: vẽ thêm đường chéo nối đỉnh i với đỉnh j. Đường này chưa có và không cắt các đường đang có, chỉ có thể chung đầu mút với chúng.
X i j: xóa đường chéo đang nối đỉnh i với đỉnh j.
H i j: các đường chéo đang chia đa giác thành nhiều mảnh, hai mảnh chung một đường chéo thì dính nhau. Hỏi có thể bỏ đi các mảnh có tổng diện tích lớn nhất là bao nhiêu, sao cho mảnh chứa cạnh thứ i và mảnh chứa cạnh thứ j đều được giữ lại, và từ mảnh này vẫn đi được sang mảnh kia qua các mảnh dính nhau còn giữ lại? Câu hỏi này không làm thay đổi đa giác.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm tọa độ x và y của một đỉnh; dòng tiếp theo là số Q; Q dòng cuối, mỗi dòng là một yêu cầu. Có ít nhất một yêu cầu loại H.
Ra: với mỗi yêu cầu loại H, in diện tích lớn nhất trên một dòng, viết với đúng 1 chữ số sau dấu chấm.
Giới hạn: 3 ≤ N ≤ 50, 1 ≤ Q ≤ 200, các tọa độ là số nguyên từ -10^6 đến 10^6, không có ba đỉnh nào thẳng hàng.
''', '''
def hai_lan_dien_tich(ds):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(ds, ds[1:] + ds[:1])))

n = int(input())
dinh = [tuple(map(int, input().split())) for _ in range(n)]
ca = hai_lan_dien_tich(dinh)
cheo = set()

for _ in range(int(input())):
    loai, i, j = input().split()
    i, j = sorted((int(i) - 1, int(j) - 1))
    if loai == 'T':
        cheo.add((i, j))
    elif loai == 'X':
        cheo.remove((i, j))
    else:
        giu = set(range(n))
        for u, v in cheo:
            # Cạnh i nằm về phía các đỉnh từ u đến v hay về phía kia
            if (u <= i < v) == (u <= j < v):
                # Hai cạnh ở cùng một phía thì cắt bỏ hẳn phía còn lại
                giua = set(range(u, v + 1))
                giu &= giua if u <= i < v else set(range(n)) - giua | {u, v}
        con = hai_lan_dien_tich([dinh[k] for k in sorted(giu)])
        print(f'{(ca - con) / 2:.1f}')
''', '''
Mỗi đường chéo chia đa giác thành hai phía. Hai cạnh thứ i và thứ j có thể ở cùng một phía hoặc ở hai phía khác nhau.
Nếu ở hai phía khác nhau thì mọi cách đi từ cạnh này sang cạnh kia đều phải qua đường chéo đó. Các mảnh nằm dọc đường đi đều phải giữ lại.
Nếu ở cùng một phía thì phía còn lại là thừa, cắt bỏ hết. Làm như vậy với mọi đường chéo thì phần còn lại đúng là các mảnh bắt buộc phải giữ.
Phần còn lại cũng là một đa giác lồi, các đỉnh của nó là những đỉnh không bị cắt lần nào. Tính diện tích bằng công thức tọa độ rồi lấy diện tích cả đa giác trừ đi. Hai lần diện tích là số nguyên nên kết quả luôn chính xác.
''', ['4\n0 0\n0 4\n5 4\n5 0\n4\nH 1 2\nT 1 3\nH 1 2\nH 4 1', '6\n-2 1\n0 3\n3 3\n4 0\n2 -3\n-1 -2\n6\nT 2 4\nT 6 4\nT 6 2\nH 2 5\nX 2 6\nH 1 1'], _dt, _dt2,
    an=[('3\n0 0\n1 2\n3 0\n1\nH 3 2', 'Tam giác không có đường chéo.'), ('5\n0 0\n0 2\n2 3\n4 2\n3 0\n5\nT 1 3\nT 5 3\nH 2 3\nH 3 5\nH 5 5', 'Hai cạnh ở hai mảnh khác nhau.'), ('4\n-1000000 -1000000\n-1000000 1000000\n1000000 1000000\n1000000 -1000000\n2\nT 2 4\nH 1 1', 'Đa giác lớn nhất.')],
    lon=[(['50\n', '\n'.join(f'{49 - i} {(49 - i) ** 2}' for i in range(50)), '\n200\n', '\n'.join(f'T {i} {51 - i}' for i in range(1, 25)), '\n', '\n'.join(f'H {i * 7 % 50 + 1} {i * 23 % 50 + 1}' for i in range(120)), '\n', '\n'.join(f'X {i} {51 - i}' for i in range(2, 25, 2)), '\n', '\n'.join(f'H {i * 11 % 50 + 1} {i * 13 % 50 + 1}' for i in range(44))], 'N và Q lớn nhất.')],
    ten={'N': 'int(dong[0][0])', 'Q': 'int(dong[int(dong[0][0]) + 1][0])'}, ngoai=('i', 'j'), bo=())


def _dep2(t):
    d, kq, i = t.split('\n'), [], 1
    while i < len(d):
        n, m = so(d[i])
        b = d[i + 1:i + 1 + n]
        doi = [x.count('1') for x in b]
        kq.append('YES' if min(doi) > 0 and max(doi) < m and all(any(x[j] == '1' for x in b) for j in range(m)) else 'NO')
        i += n + 1
    return kq


def _dep(r):
    ra = []
    for _ in range(r.randint(1, 4)):
        n, m = r.randint(1, 5), r.randint(1, 4)
        ra += [f'{n} {m}', *(''.join(r.choice(r.choice(['01', '011'])) for _ in range(m)) for _ in range(n))]
    return '\n'.join([str(sum(' ' in x for x in ra)), *ra])


bai('icpc23re-b', 4, 'Kiểm tra hàng và cột', '''
Bảng kết quả cuối cùng của một cuộc thi lập trình được gọi là đẹp nếu có đủ ba điều sau:
Mỗi bài có ít nhất một đội giải được.
Không đội nào giải được tất cả các bài.
Mỗi đội giải được ít nhất một bài.
Cho T bảng kết quả, hãy cho biết từng bảng có đẹp không.
Vào: dòng đầu là số T. Mỗi bảng có dòng đầu gồm số đội N và số bài M; N dòng tiếp theo, mỗi dòng gồm M ký tự viết liền nhau cho biết kết quả của một đội, 1 là giải được bài đó, 0 là không.
Ra: với mỗi bảng, in YES nếu bảng đẹp, NO nếu không.
Giới hạn: 1 ≤ T ≤ 20, 1 ≤ N ≤ 100, 1 ≤ M ≤ 20.
''', '''
t = int(input())
for _ in range(t):
    n, m = map(int, input().split())
    bang = [input() for _ in range(n)]
    dep = True
    for doi in bang:
        if '1' not in doi or '0' not in doi:
            dep = False
    for bai in zip(*bang):
        if '1' not in bai:
            dep = False
    print('YES' if dep else 'NO')
''', '''
Hai điều sau là điều kiện của từng đội, tức là của từng hàng: hàng nào cũng phải có cả ký tự 1 lẫn ký tự 0.
Điều đầu tiên là điều kiện của từng bài, tức là của từng cột: cột nào cũng phải có ký tự 1.
Trong Python, zip(*bang) trả về lần lượt các cột của bảng.
Đặt sẵn câu trả lời là đẹp, gặp một hàng hay một cột vi phạm thì đổi thành không đẹp.
''', ['2\n3 3\n110\n100\n001\n2 2\n11\n01', '1\n2 3\n100\n010'], _dep, _dep2,
    an=[('2\n1 1\n0\n1 1\n1', 'Bảng nhỏ nhất.'), ('3\n2 2\n10\n01\n2 2\n10\n10\n2 2\n00\n11', 'Chỉ sai một điều kiện.')],
    lon=[(['20\n', X(18, '2 2\n10\n01', '\n'), '\n100 20\n', G(3, 100, 20, '0001'), '\n100 20\n', X(100, '10' * 10, '\n')], 'T, N và M lớn nhất.')],
    ten={'T': 'int(dong[0][0])', 'N': '[int(x[0]) for x in dong[1:] if len(x) > 1]', 'M': '[int(x[1]) for x in dong[1:] if len(x) > 1]'})


def _sao2(t):
    (n, k), *d = dong(t)
    dem = Counter()
    for x, y, r in d[n:]:
        dem[x, y] += 1
        for i in range(1, r):
            for o in ((x + i, y), (x - i, y), (x, y + i), (x, y - i), (x + i, y + i), (x - i, y - i)):
                dem[o] += 1
    return len({o for o, v in dem.items() if v % 2} ^ {tuple(o) for o in d[:n]})


def _sao(r):
    k = r.randint(1, 4)
    ban = [(r.randint(-3, 3), r.randint(-3, 3), r.randint(2, 4)) for _ in range(k)]
    mau = set()
    for x, y, c in ban:
        for dx, dy in ((1, 0), (0, 1), (1, 1)):
            mau ^= {(x + dx * i, y + dy * i) for i in range(1 - c, c) if i}
        mau ^= {(x, y)}
    mau = sorted(mau)
    for _ in range(r.choice([0, 0, 1, 3])):
        o = (r.randint(-4, 4), r.randint(-4, 4))
        mau = [x for x in mau if x != o] if o in mau else mau + [o]
    mau = mau[:r.choice([0, 100])]
    return '\n'.join([f'{len(mau)} {k}', *(f'{x} {y}' for x, y in mau), *(f'{x} {y} {c}' for x, y, c in ban)])


bai('icpc23re-c', 5, 'Lưới lục giác, hiệu đối xứng của tập hợp', '''
Keke là người ngoài hành tinh thích vẽ lên cánh đồng. Cánh đồng là một lưới gồm các ô hình lục giác, mỗi ô có tọa độ (x, y). Ô (x, y) kề với sáu ô: (x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 1, y + 1) và (x - 1, y - 1).
Súng của Keke bắn ra hình ngôi sao. Phát bắn cỡ r vào ô (x, y) tác động lên ô đó và, theo mỗi hướng trong sáu hướng tới ô kề, r - 1 ô liên tiếp. Ví dụ phát bắn cỡ 2 tác động lên một ô cùng sáu ô kề của nó. Ô bị tác động sẽ đổi trạng thái: chưa sơn thành đã sơn, đã sơn thành chưa sơn. Lúc đầu mọi ô đều chưa sơn.
Đề gốc yêu cầu tìm các phát bắn để vẽ được hình cho trước. Bản này đã có sẵn danh sách phát bắn, hãy kiểm tra xem hình vẽ được có đúng ý Keke không.
Vào: dòng đầu là N và K; N dòng tiếp theo, mỗi dòng gồm tọa độ x và y của một ô mà Keke muốn được sơn, các ô này khác nhau; K dòng cuối, mỗi dòng gồm x, y và r của một phát bắn.
Ra: số ô sai, gồm các ô Keke muốn sơn mà cuối cùng không được sơn và các ô được sơn mà Keke không muốn.
Giới hạn: 0 ≤ N ≤ 100, 1 ≤ K ≤ 20, 2 ≤ r ≤ 666, các tọa độ có giá trị tuyệt đối không quá 666.
''', '''
n, k = map(int, input().split())
muon = {tuple(map(int, input().split())) for _ in range(n)}
son = set()
for _ in range(k):
    x, y, r = map(int, input().split())
    # Sáu hướng ghép thành ba đường thẳng đi qua ô (x, y)
    sao = set()
    for i in range(1 - r, r):
        sao |= {(x + i, y), (x, y + i), (x + i, y + i)}
    # Ô nằm trong đúng một trong hai tập thì sau phát bắn là ô đã sơn
    son ^= sao
print(len(son ^ muon))
''', '''
Mỗi ô chỉ cần nhớ đã sơn hay chưa. Lưới rất rộng nên lưu tập các ô đã sơn thay vì lưu cả bảng.
Một phát bắn đổi trạng thái của các ô trong ngôi sao: ô đang có trong tập thì bị lấy ra, ô chưa có thì được thêm vào. Đó là phép hiệu đối xứng, viết là ^ với hai tập hợp trong Python.
Sáu hướng gồm ba cặp hướng ngược nhau, nên ngôi sao là ba đoạn thẳng cùng đi qua ô ở giữa. Cho i chạy từ 1 - r tới r - 1 là đủ, ô ở giữa chỉ được tính một lần vì tập hợp không chứa phần tử trùng.
Số ô sai cũng là số phần tử của hiệu đối xứng giữa tập ô đã sơn và tập ô mong muốn.
''', ['3 1\n0 0\n1 0\n5 5\n0 0 2', '1 2\n4 -1\n4 -1 3\n4 -1 2'], _sao, _sao2,
    an=[('0 2\n7 7 5\n7 7 5', 'Hai phát giống nhau thì xóa hết.'), ('0 1\n0 0 2', 'Keke không muốn sơn ô nào.')],
    lon=[(['100 20\n', '\n'.join(f'{i * 7 - 300} {i * 3 - 200}' for i in range(100)), '\n', L(3, 18, [-666, 666], [-666, 666], [2, 666]), '\n666 -666 666\n-666 666 666'], 'N, K và r lớn nhất.'), (['1 20\n666 666\n', X(20, '666 666 666', '\n')], 'Bắn nhiều lần vào cùng một ô.')],
    ten={'r': '[x[2] for x in dong[dong[0][0]+1:]]', 'N': 'dong[0][0]', 'K': 'dong[0][1]'}, ngoai=('x', 'y'))


def _da2(t):
    kq = []
    d = dong(t)[1:]
    for (n, k), a in zip(d[::2], d[1::2]):
        g = [0]
        for c in range(1, max(a) + 1):
            g.append(min({0, 1, 2} - {g[c - 1], g[c // k]}))
        x = 0
        for c in a:
            x ^= g[c]
        kq.append('Bash' if x else 'Chikapu')
    return kq


bai('icpc23re-d', 5, 'Giá trị Grundy, đệ quy có nhớ', '''
Bash và Chikapu chơi trò bốc sỏi. Có N đống sỏi, đống thứ i có A_i viên, và một số K chọn trước. Hai người thay phiên nhau đi, Bash đi trước.
Đến lượt mình, mỗi người chọn một đống còn sỏi. Giả sử đống đó đang có c viên, người chơi phải bỏ bớt sỏi để đống này còn lại đúng c - 1 viên hoặc đúng c // K viên (thương của phép chia lấy phần nguyên). Ai đến lượt mà mọi đống đều hết sỏi thì thua.
Cả hai đều chơi hay nhất có thể. Hãy cho biết ai thắng.
Vào: dòng đầu là số ván T. Mỗi ván gồm hai dòng: dòng đầu là N và K, dòng sau gồm N số A_i.
Ra: với mỗi ván, in Bash hoặc Chikapu, là tên người thắng.
Giới hạn: 1 ≤ T ≤ 50, 1 ≤ N ≤ 100, tổng các số N không quá 100, 2 ≤ K ≤ 20, 1 ≤ A_i ≤ 10^18.
''', '''
from functools import cache

def nguoi_thang(k, a):
    @cache
    def g(c):
        """Giá trị Grundy của đống có c viên, luôn là 0, 1 hoặc 2."""
        if c < k:
            return 0 if c == 0 else 2 - c % 2
        q, du = divmod(c, k)
        # Trong khúc từ k * q đến k * q + k - 1, hai giá trị khác g(q) xen kẽ nhau
        return dau(q) if du % 2 == 0 else 3 - g(q) - dau(q)

    @cache
    def dau(q):
        """Giá trị Grundy của số đầu khúc, tức là k * q."""
        v = g(q)
        nho = 1 if v == 0 else 0
        # Khúc trước không bao giờ nhận giá trị g(q - 1), nhờ vậy ít khi phải xem số cuối khúc trước
        if g(q - 1) == nho or g(k * q - 1) != nho:
            return nho
        return 3 - v - nho

    xor = 0
    for c in a:
        xor ^= g(c)
    return 'Bash' if xor else 'Chikapu'

t = int(input())
for _ in range(t):
    n, k = map(int, input().split())
    print(nguoi_thang(k, map(int, input().split())))
''', '''
Trò chơi gồm nhiều đống độc lập nên dùng giá trị Grundy: g(c) là số không âm nhỏ nhất khác g(c - 1) và khác g(c // K). Bash thắng khi XOR các giá trị của mọi đống khác 0.
Mỗi số c chỉ có hai nước đi nên g(c) chỉ có thể là 0, 1 hoặc 2. Nhưng c tới 10^18 thì không thể tính lần lượt.
Chia các số thành từng khúc K số có cùng thương q = c // K. Trong một khúc, mọi giá trị đều khác g(q) và hai số liền nhau thì khác nhau, nên hai giá trị còn lại xen kẽ nhau. Biết giá trị đầu khúc là biết cả khúc.
Giá trị đầu khúc phụ thuộc vào g(q) và số cuối khúc trước. Số cuối khúc trước chắc chắn khác g(q - 1), nên thường biết ngay kết quả mà không cần tính nó. Dùng đệ quy có nhớ, mỗi đống chỉ cần vài trăm trạng thái.
''', ['3\n2 2\n3 5\n2 3\n4 9\n1 5\n6', '1\n3 2\n1 2 3'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(1, 4))} {r.randint(2, 7)}\n{' '.join(str(r.randint(1, r.choice([10, 200]))) for _ in range(n))}" for _ in range(t))]), _da2,
    an=[('1\n1 2\n1', 'Một đống có một viên.'), ('2\n4 20\n19 20 21 400\n2 2\n64 64', 'Các số ở đầu và cuối một khúc.'), ('1\n6 3\n26 27 80 81 242 243', 'Các số gần lũy thừa của 3.')],
    lon=[(['3\n60 2\n', R(3, 59, 900000000000000000, 1000000000000000000), ' 1000000000000000000\n39 20\n', R(4, 39, 1, 1000000000000000000), '\n1 7\n999999999999999999'], 'Số viên sỏi lớn nhất.'), (['1\n100 13\n', R(5, 100, 1, 1000000000000000000)], 'N lớn nhất.'), (['50\n', X(25, '1 2\n8\n2 3\n5 6', '\n')], 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'K': '[x[1] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})


def _nt_doc(t):
    d, i, kq = dong(t), 1, []
    while i < len(d):
        n = d[i][0]
        a = d[i + 1:i + 1 + n]
        i += n + 1
        m = d[i][0]
        kq.append((a, d[i + 1:i + 1 + m]))
        i += m + 1
    return kq


def _nt2(t):
    kq = []
    for a, b in _nt_doc(t):
        nua = []
        for (x1, y1), (x2, y2) in zip(a, a[1:] + a[:1]):
            dai = hypot(x2 - x1, y2 - y1)
            nua.append(((y2 - y1) / dai, (x1 - x2) / dai, ((y2 - y1) * x1 + (x1 - x2) * y1) / dai))
        moc = [0.0]
        for p, q, d in nua:
            for x, y in b:
                if abs(d) <= hypot(x, y):
                    g = acos(d / hypot(x, y))
                    moc += [(atan2(q, p) - atan2(y, x) + g) % tau, (atan2(q, p) - atan2(y, x) - g) % tau]
        moc = sorted(moc)

        def du(goc):
            c, s = cos(goc), sin(goc)
            return max(p * (x * c - y * s) + q * (x * s + y * c) - d for p, q, d in nua for x, y in b)
        co = [v - u for u, v in zip(moc, moc[1:] + [tau]) if v - u > 1e-9 and du((u + v) / 2) < 0]
        # Dữ liệu phải theo đúng lời hứa trong đề
        if co and max(co) < 1e-5 or not co and min(map(du, moc)) < 1e-6:
            raise ValueError('góc quay quá sát')
        kq.append('YES' if co else 'NO')
    return kq


def _nt(r):
    while True:
        ra = [str(k := r.randint(1, 3))]
        for _ in range(k):
            a = _da_giac(r, r.randint(3, 7), -9, 9)
            b = _da_giac(r, r.randint(3, 5), *r.choice([(-3, 3), (1, 5), (-6, 0), (-7, 7)]))
            if (0, 0) in b:
                b = [(1, 0), (2, 0), (1, 1)]
            ra += [str(len(a)), *(f'{x} {y}' for x, y in a), str(len(b)), *(f'{x} {y}' for x, y in b)]
        try:
            _nt2('\n'.join(ra))
            return '\n'.join(ra)
        except ValueError:
            pass


def _tron(n, bk, lech=0.0, x=0, y=0):
    return '\n'.join([str(n), *(f'{x + round(bk * cos(tau * i / n + lech))} {y + round(bk * sin(tau * i / n + lech))}' for i in range(n))])


bai('icpc23re-e', 5, 'Hình học, hợp các cung góc', '''
Thầy giáo viết một chương trình minh họa nhật thực trên mặt phẳng tọa độ. Mặt trời và mặt trăng là hai đa giác lồi. Khi chạy, chương trình quay đa giác mặt trăng quanh gốc tọa độ, mặt trời thì đứng yên. Nhật thực xảy ra khi mặt trăng nằm hoàn toàn trong mặt trời, được phép chạm vào cạnh.
Cho T cặp đa giác. Với mỗi cặp, hãy cho biết có góc quay nào làm nhật thực xảy ra không.
Vào: dòng đầu là số T. Mỗi cặp gồm: số đỉnh N của mặt trời; N dòng, mỗi dòng là tọa độ x và y của một đỉnh; số đỉnh M của mặt trăng; M dòng, mỗi dòng là tọa độ x và y của một đỉnh. Các đỉnh được liệt kê ngược chiều kim đồng hồ.
Ra: với mỗi cặp, in YES nếu có góc quay làm nhật thực xảy ra, NO nếu không.
Giới hạn: 1 ≤ T ≤ 5, 3 ≤ N, M ≤ 30, các tọa độ là số nguyên từ -10^6 đến 10^6. Không có ba đỉnh nào của cùng một đa giác thẳng hàng. Gốc tọa độ không phải là đỉnh của mặt trăng. Nếu nhật thực xảy ra được thì có cả một khoảng góc quay dài ít nhất 10^-5 radian làm nhật thực xảy ra.
''', '''
from math import acos, atan2, hypot, tau

t = int(input())
for _ in range(t):
    n = int(input())
    troi = [tuple(map(int, input().split())) for _ in range(n)]
    m = int(input())
    trang = [tuple(map(int, input().split())) for _ in range(m)]

    cam = []  # các khoảng góc quay làm một đỉnh mặt trăng ra ngoài một cạnh mặt trời
    for i in range(n):
        x1, y1 = troi[i - 1]
        x2, y2 = troi[i]
        # Điểm (x, y) nằm ở phía trong của cạnh khi p * x + q * y <= d
        p, q = y2 - y1, x1 - x2
        d = p * x1 + q * y1
        for x, y in trang:
            r = hypot(p, q) * hypot(x, y)
            if d < r:
                nua = acos(max(-1, d / r))
                dau = (atan2(q, p) - atan2(y, x) - nua) % tau
                cam.append((dau, dau + 2 * nua))
                # Phần vượt quá một vòng thì quay lại từ đầu
                cam.append((dau - tau, dau - tau + 2 * nua))

    # Tìm một khoảng góc không bị cấm trong một vòng quay
    cam.sort()
    cam.append((tau, tau))
    toi = 0
    duoc = False
    for dau, cuoi in cam:
        if dau - toi > 1e-7:
            duoc = True
        toi = max(toi, cuoi)
    print('YES' if duoc else 'NO')
''', '''
Đa giác lồi là phần chung của các nửa mặt phẳng, mỗi cạnh cho một nửa mặt phẳng. Mặt trăng nằm trong mặt trời khi mọi đỉnh của mặt trăng đều nằm trong mọi nửa mặt phẳng đó.
Xét riêng một đỉnh và một cạnh. Khi quay, đỉnh chạy trên một đường tròn quanh gốc tọa độ. Phần đường tròn nằm ngoài nửa mặt phẳng là một cung, tính được bằng acos và atan2.
Mỗi cặp đỉnh, cạnh cho một khoảng góc quay bị cấm, hoặc không cấm góc nào. Có nhiều nhất 30 x 30 khoảng.
Sắp xếp các khoảng theo điểm đầu rồi quét từ góc 0 tới hết một vòng. Nếu có chỗ hở giữa các khoảng thì đó là góc quay cần tìm. Vì tính bằng số thực nên chỉ nhận chỗ hở dài hơn 10^-7.
''', ['2\n4\n-5 -1\n5 -1\n5 4\n-5 4\n3\n0 1\n0 -4\n2 1\n3\n-1 -1\n2 -1\n0 3\n3\n3 0\n4 0\n4 1', '1\n3\n0 5\n6 1\n6 9\n4\n-3 -9\n-2 -9\n-2 -8\n-3 -8'], _nt, _nt2,
    an=[('1\n4\n-10 -10\n10 -10\n10 10\n-10 10\n3\n1 0\n2 0\n1 1', 'Mặt trăng luôn nằm trong mặt trời.'), ('1\n3\n5 5\n9 5\n5 9\n3\n1 0\n2 0\n1 1', 'Mặt trăng luôn ở quá gần gốc tọa độ.'), ('1\n4\n0 -8\n20 -8\n20 8\n0 8\n4\n-15 -3\n-10 -3\n-10 3\n-15 3', 'Phải quay nửa vòng.')],
    lon=[(['5\n', _tron(30, 1000000), '\n', _tron(30, 300000, 0.1, 500000, 300000), '\n', _tron(30, 700000, 0, 300000, 0), '\n', _tron(30, 690000, 0.05, -200000, 200000), '\n', _tron(30, 700000, 0, 300000, 0), '\n', _tron(30, 698000, 0.02, 0, -300000), '\n', _tron(30, 400000, 0, -600000, 0), '\n', _tron(3, 500000, 0.3, 90000, 550000), '\n4\n-1000000 -1000000\n1000000 -1000000\n1000000 1000000\n-1000000 1000000\n', _tron(30, 900000, 0.05, 50000, 60000)], 'T, N và M lớn nhất.')],
    ten={'T': 'int(dong[0][0])', 'N': '[int(x[0]) for x in dong[1:] if len(x) == 1][::2]', 'M': '[int(x[0]) for x in dong[1:] if len(x) == 1][1::2]'})


def _lat2(t):
    d, kq = t.split('\n')[1:], []
    for a, b in zip(d[::2], d[1::2]):
        da, hang = {a}, [a]
        for x in hang:
            for i in range(len(x)):
                for j in range(i + 3, len(x) + 1, 2):
                    y = x[:i] + x[i:j][::-1] + x[j:]
                    if y not in da:
                        da.add(y)
                        hang.append(y)
        kq.append('YES' if b in da else 'NO')
    return kq


def _lat(r):
    ra = []
    for _ in range(r.randint(1, 3)):
        a = [r.choice('abc') for _ in range(r.randint(1, 6))]
        b = a[:]
        if r.random() < 0.6:
            c, l = b[::2], b[1::2]
            r.shuffle(c)
            r.shuffle(l)
            b[::2], b[1::2] = c, l
        else:
            r.shuffle(b)
        ra += [''.join(a), ''.join(b)[:r.choice([6, 6, 6, 2])]]
    return '\n'.join([str(len(ra) // 2), *ra])


bai('icpc23re-f', 4, 'Tìm tính chất không đổi', '''
Cho hai xâu A và B gồm các chữ cái thường. Mỗi bước được chọn một đoạn liên tiếp có độ dài lẻ trong xâu A rồi viết ngược đoạn đó lại. Được làm bao nhiêu bước tùy ý, cũng có thể không làm bước nào.
Hỏi có thể biến A thành B không?
Vào: dòng đầu là số câu hỏi T. Mỗi câu hỏi gồm hai dòng, dòng đầu là xâu A, dòng sau là xâu B.
Ra: với mỗi câu hỏi, in YES nếu biến được, NO nếu không.
Giới hạn: 1 ≤ T ≤ 50, mỗi xâu có từ 1 đến 5000 ký tự, tổng độ dài các xâu A không quá 10000.
''', '''
t = int(input())
for _ in range(t):
    a = input()
    b = input()
    # Ký tự ở vị trí chẵn luôn ở vị trí chẵn, ký tự ở vị trí lẻ luôn ở vị trí lẻ
    chan = sorted(a[::2]) == sorted(b[::2])
    le = sorted(a[1::2]) == sorted(b[1::2])
    print('YES' if chan and le else 'NO')
''', '''
Thử với đoạn dài 3: viết ngược abc thành cba. Ký tự ở giữa đứng yên, hai ký tự ở đầu đổi chỗ cho nhau.
Với đoạn dài lẻ bất kỳ, hai ký tự đổi chỗ cho nhau luôn cách nhau một số chẵn vị trí. Vậy ký tự đang ở vị trí chẵn thì mãi mãi ở vị trí chẵn, vị trí lẻ cũng vậy.
Ngược lại, chỉ với các đoạn dài 3 ta đã đổi chỗ được hai ký tự cách nhau 2 vị trí. Vì thế có thể sắp xếp tùy ý các ký tự ở vị trí chẵn, và tùy ý các ký tự ở vị trí lẻ.
Vậy A biến được thành B khi các ký tự ở vị trí chẵn của hai xâu giống nhau (không kể thứ tự), và các ký tự ở vị trí lẻ cũng thế. Sắp xếp rồi so sánh.
''', ['3\nabcd\ncdab\nabc\nbac\nsaigon\nsaigon', '2\nxy\nyx\nabab\naba'], _lat, _lat2,
    an=[('1\na\nb', 'Xâu chỉ có một ký tự.'), ('2\naabb\nabab\nabcde\nedcba', 'Ký tự phải đổi giữa vị trí chẵn và lẻ.')],
    lon=[(['2\n', X(1000, 'abcab'), '\n', X(500, 'cbabaabcab'), '\n', X(2500, 'xy'), '\n', X(2499, 'xy'), 'yx'], 'Xâu dài nhất.'), (['50\n', X(25, 'thi\niht\ntin\nnit', '\n')], 'T lớn nhất.')])


@cache
def _ghep_cap(n):
    """Mọi cách chia các số từ 0 đến n - 1 thành từng cặp."""
    def di(con):
        if not con:
            return [()]
        a, *con = con
        return [((a, b), *x) for b in con for x in di([c for c in con if c != b])]
    return [frozenset(x) for x in di(list(range(n)))]


def _doi2(t):
    kq = []
    for s in dong(t)[2::2]:
        ds = _ghep_cap(len(s))
        gia = sorted((max(abs(s[a] - s[b]) for a, b in g), i) for i, g in enumerate(ds))
        tot = 10 ** 18
        for i, (x, p) in enumerate(gia):
            for y, q in gia[:i]:
                if x < tot and not ds[p] & ds[q]:
                    tot = x
        kq.append(tot)
    return kq


bai('icpc23re-g', 5, 'Sắp xếp, quy hoạch động chia nhóm', '''
Cuộc thi thời trang có 2 x N thí sinh, thí sinh thứ i có chỉ số sức mạnh S_i. Vòng loại gồm hai lượt đấu. Ở mỗi lượt, các thí sinh được chia thành N cặp để đấu tay đôi. Hai người đã gặp nhau ở lượt đầu thì không gặp lại ở lượt sau.
Ban tổ chức muốn các trận đấu cân sức: độ lệch sức mạnh lớn nhất trong tất cả các trận của hai lượt phải càng nhỏ càng tốt. Đề gốc yêu cầu in ra cách ghép cặp, bản này chỉ hỏi độ lệch lớn nhất đó nhỏ tới đâu.
Vào: dòng đầu là số cuộc thi T. Mỗi cuộc thi gồm hai dòng: dòng đầu là số N, dòng sau gồm 2 x N số S_i.
Ra: với mỗi cuộc thi, in độ lệch lớn nhất nhỏ tới đâu.
Giới hạn: 1 ≤ T ≤ 20, 2 ≤ N ≤ 1000, tổng các số N không quá 1000, 1 ≤ S_i ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    s = sorted(map(int, input().split()))
    # tot[i]: độ lệch nhỏ nhất khi chỉ có i thí sinh yếu nhất
    tot = [0] + [10 ** 10] * (2 * n)
    for i in range(4, 2 * n + 1, 2):
        # Nhóm cuối cùng gồm 4 hoặc 6 thí sinh liền nhau
        for nhom in (4, 6):
            if nhom <= i:
                lech = max(s[j + 2] - s[j] for j in range(i - nhom, i - 2))
                tot[i] = min(tot[i], max(tot[i - nhom], lech))
    print(tot[2 * n])
''', '''
Nối hai người gặp nhau bằng một đường. Mỗi người có đúng hai đường, một của lượt đầu và một của lượt sau, nên các đường tạo thành những vòng kín. Mỗi vòng có số người chẵn và ít nhất 4 người.
Sắp xếp thí sinh theo sức mạnh rồi thử với một vòng gồm 4 người liền nhau: nối người 1 với 2, 2 với 4, 4 với 3, 3 với 1. Độ lệch lớn nhất là giữa hai người cách nhau 2 bậc.
Với vòng dài hơn cũng vậy: độ lệch lớn nhất là số lớn nhất trong các hiệu S[j + 2] - S[j] của vòng. Vòng có 8 người trở lên thì tách thành các vòng 4 và 6 người chỉ tốt hơn.
Vậy cần chia dãy đã sắp xếp thành các nhóm 4 hoặc 6 người liền nhau. Gọi tot[i] là kết quả tốt nhất cho i người đầu, thử hai khả năng của nhóm cuối cùng.
''', ['2\n2\n5 1 9 3\n3\n10 20 30 30 20 10', '1\n4\n1 1 1 1 50 51 52 58'], lambda r: '\n'.join([str(t := r.randint(1, 2)), *(f"{(n := r.choice([2, 2, 3, 3, 3, 4]))}\n{' '.join(str(r.randint(1, r.choice([9, 60]))) for _ in range(2 * n))}" for _ in range(t))]), _doi2,
    an=[('1\n2\n7 7 7 7', 'Mọi thí sinh mạnh như nhau.'), ('1\n2\n1 1000000000 1 1000000000', 'Hai thí sinh rất yếu và hai thí sinh rất mạnh.'), ('1\n4\n1 2 3 4 100 101 102 103', 'Nên chia thành hai nhóm.')],
    lon=[(['1\n1000\n', R(3, 2000, 1, 1000000000)], 'N lớn nhất.'), (['20\n', X(10, '2\n4 8 15 16\n3\n23 42 4 8 15 16', '\n')], 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'S': '[y for x in dong[2::2] for y in x]'})


def _goc2(t):
    n, *b = t.split('\n')
    n = int(n)
    return sum((b[i][k] + b[i][m] + b[j][k] + b[j][m]).count('0') == 3 for i in range(n) for j in range(i + 1, n) for k in range(n) for m in range(k + 1, n))


bai('icpc23re-h', 5, 'Đếm hình chữ nhật, phép toán bit', '''
Kinh thành là một bảng N x N ô. Ô ghi 0 có năng lượng hài hòa, ô ghi 1 có năng lượng bình thường. Nhà vua muốn xây cung điện hình chữ nhật có các cạnh song song với cạnh của bảng, gồm ít nhất 2 hàng và ít nhất 2 cột. Để hợp phong thủy, trong 4 ô ở bốn góc của cung điện phải có đúng 3 ô hài hòa.
Đề gốc nén bảng lại và chỉ hỏi một chỗ xây bất kỳ. Bản này ghi thẳng bảng và hỏi có bao nhiêu chỗ xây cung điện.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm N ký tự 0 hoặc 1 viết liền nhau.
Ra: số chỗ xây cung điện.
Giới hạn: 2 ≤ N ≤ 300.
''', '''
n = int(input())
hang = [int(input(), 2) for _ in range(n)]
tong = 0
for i in range(n):
    x = hang[i]
    for j in range(i):
        y = hang[j]
        # Số cột có hai ô cùng hài hòa, và số cột có đúng một ô hài hòa
        ca_hai = n - (x | y).bit_count()
        mot = (x ^ y).bit_count()
        tong += ca_hai * mot
print(tong)
''', '''
Thử mọi cặp hàng và mọi cặp cột thì có khoảng 2 tỉ khả năng với N = 300, quá nhiều.
Cố định hai hàng. Mỗi cột cho hai ô, một ô ở hàng trên và một ô ở hàng dưới. Bốn góc có đúng 3 ô hài hòa khi một cột có cả hai ô hài hòa, còn cột kia có đúng một ô hài hòa.
Vậy với mỗi cặp hàng, chỉ cần đếm số cột loại thứ nhất và số cột loại thứ hai rồi nhân với nhau.
Coi mỗi hàng là một số nhị phân. Cột có hai ô khác nhau ứng với bit 1 của x ^ y, cột có hai ô cùng là 0 ứng với bit 0 của x | y. Hàm bit_count đếm bit 1 rất nhanh.
''', ['3\n011\n000\n101', '2\n00\n11'], lambda r: f"{(n := r.randint(2, 6))}\n" + '\n'.join(''.join(r.choice(r.choice(['01', '001'])) for _ in range(n)) for _ in range(n)), _goc2,
    an=[('2\n00\n00', 'Mọi ô đều hài hòa.'), ('2\n00\n01', 'Có đúng một chỗ.'), ('4\n1111\n1111\n1111\n1111', 'Không có ô hài hòa nào.')],
    lon=[(['300\n', G(3, 300, 300, '01')], 'N lớn nhất.'), (['300\n', X(150, '0' * 300 + '\n' + '01' * 150, '\n')], 'Bảng có quy luật.')])


def _xao2(t):
    (n, k), a = dong(t)
    a = tuple(x - 1 for x in a)
    kq = 0
    for p in permutations(range(n)):
        # Lũy thừa bậc k của hoán vị bằng cách bình phương liên tiếp
        m, x, e = tuple(range(n)), p, k
        while e:
            if e % 2:
                m = tuple(x[i] for i in m)
            x = tuple(x[i] for i in x)
            e //= 2
        kq += m == a
    return kq


def _xao(r):
    n, k = r.randint(1, 6), r.randint(1, r.choice([4, 12, 10 ** 12]))
    a = list(range(n))
    if r.random() < 0.8:
        p = r.sample(range(n), n)
        for _ in range(k % 60):
            a = [p[i] for i in a]
    else:
        r.shuffle(a)
    return f"{n} {k}\n{' '.join(str(x + 1) for x in a)}"


bai('icpc23re-i', 5, 'Chu trình hoán vị, đếm số cách gộp', '''
Máy xào bài hoạt động theo một hoán vị P: sau mỗi lần xào, lá bài đang ở vị trí i sẽ chuyển tới vị trí P_i. Bộ bài có N lá và luôn được xào đúng K lần bằng cùng một máy.
Kha muốn lá bài lúc đầu ở vị trí i phải nằm ở vị trí A_i sau K lần xào, với mọi i. Kha có thể lén đổi hoán vị P của máy. Hỏi có bao nhiêu hoán vị P đạt yêu cầu?
Vào: dòng đầu là N và K; dòng hai gồm N số A_i, là một hoán vị của các số từ 1 đến N.
Ra: số dư khi chia số hoán vị P cho 998244353.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ K ≤ 10^99.
''', '''
from collections import Counter
from math import gcd

MOD = 998244353
n, k = map(int, input().split())
a = [0, *map(int, input().split())]

dem = Counter()  # dem[d]: số chu trình dài d của hoán vị A
da_qua = [False] * (n + 1)
for i in range(1, n + 1):
    dai = 0
    while not da_qua[i]:
        da_qua[i] = True
        i = a[i]
        dai += 1
    dem[dai] += 1
del dem[0]

kq = 1
for d, so in dem.items():
    # Chu trình dài m * d của P tách thành đúng m chu trình dài d của A khi gcd(m * d, K) = m
    gop = [m for m in range(1, so + 1) if gcd(m * d, k) == m]
    cach = [1]  # cach[i]: số cách gộp i chu trình dài d
    for i in range(1, so + 1):
        tong = 0
        chon = 1  # số cách xếp m - 1 chu trình khác vào cùng nhóm với chu trình đầu tiên
        truoc = 1
        for m in gop:
            if m > i:
                break
            for j in range(truoc, m):
                chon = chon * (i - j) * d % MOD
            truoc = m
            tong += chon * cach[i - m]
        cach.append(tong % MOD)
    kq = kq * cach[so] % MOD
print(kq)
''', '''
Xào K lần nghĩa là áp dụng hoán vị P liên tiếp K lần. Hãy xem các chu trình của P biến đổi thế nào.
Một chu trình dài L của P, sau K lần áp dụng, tách thành gcd(L, K) chu trình có độ dài bằng nhau. Ngược lại, m chu trình cùng dài d của A gộp thành một chu trình dài m x d của P được khi gcd(m x d, K) = m.
Có bao nhiêu cách gộp m chu trình cho trước? Có (m - 1)! cách xếp thứ tự xen kẽ, và m - 1 chu trình sau được xoay tùy ý, mỗi chu trình d cách.
Các độ dài khác nhau không ảnh hưởng tới nhau nên nhân kết quả lại. Với mỗi độ dài d, dùng quy hoạch động: chu trình đầu tiên trong i chu trình được gộp với m - 1 chu trình khác nào, sau đó còn lại i - m chu trình.
''', ['4 2\n1 2 3 4', '4 3\n2 1 4 3'], _xao, _xao2,
    an=[('1 1\n1', 'Chỉ có một lá bài.'), ('5 4\n2 3 1 4 5', 'Có chu trình dài lẻ.'), ('6 2\n2 1 4 3 5 6', 'Chu trình dài chẵn phải gộp với nhau.'), ('4 2\n2 1 3 4', 'Không có hoán vị nào.')],
    lon=[(['1000 1' + '0' * 99 + '\n', ' '.join(map(str, range(1, 1001)))], 'N và K lớn nhất.'), (['999 720720\n', ' '.join(f'{i + 1} {i + 2} {i}' for i in range(1, 999, 3))], 'Mọi chu trình đều dài 3.'), (['1000 1000000007\n', P(3, 1000)], 'Hoán vị bất kỳ.'), (['1000 7560\n', ' '.join(map(str, [*range(1, 401), *(x for i in range(401, 1000, 2) for x in (i + 1, i))]))], 'Có chu trình dài 1 và dài 2.')],
    ten={'N': 'int(dong[0][0])', 'K': 'int(dong[0][1])', 'A': '[int(x) for x in dong[1]]'}, ngoai=('P',))


def _bay2(t):
    _, *d = dong(t)
    tot = 0
    for b in permutations(d):
        tui = []
        for x in [y for c in b for y in c]:
            if x:
                tui.append(x)
            elif len(tui) > 1:
                tui.append(tui.pop() + tui.pop())
        if tui:
            tot = max(tot, tui[-1])
    return tot


bai('icpc23re-j', 5, 'Xét trường hợp, tham lam', '''
Chuột Terry muốn lấy pho mát trong kho. Kho có N cái bẫy hình ống, mỗi ống phải chui từ đầu vào tới đầu ra. Ở mỗi đầu ống có một trong hai thứ: một miếng pho mát hoặc một lọ keo.
Terry chui qua tất cả các ống, mỗi ống đúng một lần, theo thứ tự tùy chọn. Khi chui qua một ống, Terry nhặt thứ ở đầu vào trước rồi nhặt thứ ở đầu ra.
Nhặt được pho mát thì Terry bỏ vào túi. Nhặt được keo thì Terry lấy hai miếng được bỏ vào túi gần đây nhất, dán lại thành một miếng có khối lượng bằng tổng hai miếng rồi bỏ lại vào túi. Nếu trong túi có ít hơn hai miếng thì Terry vứt lọ keo đi.
Khi gặp mèo Jom, Terry chỉ kịp mang theo miếng pho mát được bỏ vào túi sau cùng. Đề gốc yêu cầu in thứ tự chui qua các ống, bản này chỉ hỏi miếng sau cùng đó nặng nhất là bao nhiêu.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai số A_i và B_i cho biết thứ ở đầu vào và ở đầu ra của một ống. Số dương là khối lượng miếng pho mát, số 0 là lọ keo.
Ra: khối lượng lớn nhất, là 0 nếu cuối cùng trong túi không có gì.
Giới hạn: 1 ≤ N ≤ 1000, 0 ≤ A_i, B_i ≤ 10^9.
''', '''
n = int(input())
hai_mieng = []  # ống có pho mát ở cả hai đầu
dau_ra = []  # khối lượng ở đầu ra của các ống có keo ở đầu vào
cong_them = 0  # tổng khối lượng của các ống có keo ở đầu ra
hai_keo = 0
for _ in range(n):
    a, b = map(int, input().split())
    if a > 0 and b > 0:
        hai_mieng.append((a + b, a, b))
    elif b > 0:
        dau_ra.append(b)
    elif a > 0:
        cong_them += a
    else:
        hai_keo += 1

if hai_keo == 0:
    # Không dán được hai ống khác nhau, chỉ giữ được miếng ở đầu ra của ống sau cùng
    tot = max([b for _, _, b in hai_mieng] + dau_ra, default=0)
else:
    hai_mieng.sort(reverse=True)
    tot = sum(dau_ra) + sum(ca for ca, _, _ in hai_mieng[:hai_keo])
    if len(hai_mieng) > hai_keo:
        # Dán thêm được đầu ra của một ống nữa
        them = max(b for _, _, b in hai_mieng[hai_keo:])
        # Hoặc lấy thêm trọn một ống, rồi bỏ đầu vào nhẹ nhất trong số đã lấy
        doi = hai_mieng[hai_keo][0] - min(a for _, a, _ in hai_mieng[:hai_keo + 1])
        tot += max(them, doi)
print(tot + cong_them)
''', '''
Chia các ống thành bốn loại theo thứ ở hai đầu. Hãy xem mỗi loại làm số miếng trong túi thay đổi thế nào: hai miếng pho mát thì tăng 2, hai lọ keo thì giảm 2, một miếng một keo thì không đổi.
Ống có pho mát rồi tới keo: miếng vừa nhặt được dán ngay vào miếng trước nó. Để các ống này sau cùng thì mọi miếng của chúng đều được cộng vào kết quả.
Nếu không có ống nào có hai lọ keo thì trước các ống đó, miếng sau cùng chỉ là một miếng ở đầu ra. Chọn miếng nặng nhất.
Nếu có W ống hai keo thì 2 x W lọ keo dán được 2 x W + 1 miếng sau cùng. Các ống có keo rồi tới pho mát luôn được cộng hết. Trong các ống có hai miếng, lấy được trọn W ống và thêm miếng ở đầu ra của một ống nữa.
Chọn W ống có tổng lớn nhất rồi thêm một đầu ra, hoặc lấy W + 1 ống có tổng lớn nhất rồi bỏ đi đầu vào nhẹ nhất.
''', ['4\n5 1\n0 3\n2 6\n0 0', '3\n2 7\n4 0\n9 1'], lambda r: f"{(n := r.randint(1, 6))}\n" + '\n'.join(f'{r.choice([0, r.randint(1, 9)])} {r.choice([0, r.randint(1, 9)])}' for _ in range(n)), _bay2,
    an=[('1\n0 0', 'Trong kho không có pho mát.'), ('3\n0 0\n5 0\n0 0', 'Nhiều keo hơn pho mát.'), ('4\n9 1\n1 8\n5 5\n0 0', 'Phải bỏ một đầu vào nhẹ.'), ('2\n0 4\n0 7', 'Mọi ống đều có keo ở đầu vào.')],
    lon=[(['1000\n1000000000 1000000000\n', L(3, 599, [1, 1000000000], [1, 1000000000]), '\n', X(100, '0 0', '\n'), '\n', L(4, 150, [0, 0], [1, 1000000000]), '\n', L(5, 150, [1, 1000000000], [0, 0])], 'N và khối lượng lớn nhất.'), (['1000\n', L(6, 400, [1, 1000000000], [1, 1000000000]), '\n', L(7, 300, [0, 0], [1, 1000000000]), '\n', L(8, 300, [1, 1000000000], [0, 0])], 'Không có ống nào có hai lọ keo.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]'})


def _vq2(t):
    (n, _, c), *d = dong(t)
    toi, ve = {1}, {n}
    for _ in range(n):
        toi |= {v for u, v, _, _ in d if u in toi}
        ve |= {u for u, v, _, _ in d if v in ve}
    duong = []
    for u, v, a, b in d:
        if u in toi and v in ve:
            if a > b:
                return -1
            duong.append((u, v, a, b))
        elif a > 0:
            return -1
    # Mỗi cách chia các thành phố thành hai phần cho một phương án xây
    tot = 0
    for s in range(2 ** n):
        lai = sum(a * (s >> u - 1 & 1 and not s >> v - 1 & 1) - b * (s >> v - 1 & 1 and not s >> u - 1 & 1) for u, v, a, b in duong)
        if s & 1 and not s >> n - 1 & 1:
            tot = max(tot, lai)
        elif lai > 0:
            return -1
    return tot * c


def _vq(r):
    while True:
        n, m = r.randint(2, 6), r.randint(1, 8)
        cap = [r.sample(range(1, n + 1), 2) for _ in range(m)]
        toi = {1}
        for _ in range(n):
            toi |= {v for u, v in cap if u in toi}
        if n in toi:
            hi = r.choice([2, 9])
            return '\n'.join([f'{n} {m} {r.randint(1, 5)}', *(f'{u} {v} {(a := r.choice([0, r.randint(0, hi)]))} {max(0, a + r.choice([-1, 0, 0, 1, 2, 3, 5]))}' for u, v in cap)])


bai('icpc23re-k', 5, 'Đối ngẫu, luồng có cận dưới', '''
Vương quốc có N thành phố và M con đường một chiều. Con đường thứ i đi từ thành phố U_i tới thành phố V_i. Thủ đô là thành phố 1, thành phố trung tâm là thành phố N. Luôn đi được từ thủ đô tới thành phố trung tâm.
Trên con đường thứ i, nhà vua xây được bao nhiêu trạm thu phí tùy ý, mỗi trạm lãi A_i đồng. Nhà vua cũng xây được bao nhiêu công viên tùy ý, mỗi công viên tốn B_i đồng.
Để dân không phản đối, trên mọi đường đi từ thủ đô tới thành phố trung tâm, tổng số trạm thu phí không được nhiều hơn tổng số công viên quá C. Đường đi được phép qua một thành phố hay một con đường nhiều lần, qua lần nào thì trạm và công viên ở đó được tính lần ấy.
Nhà vua lãi được nhiều nhất bao nhiêu?
Vào: dòng đầu là N, M và C; M dòng tiếp theo, mỗi dòng gồm U_i, V_i, A_i và B_i.
Ra: số tiền lãi lớn nhất, hoặc -1 nếu có thể lãi bao nhiêu cũng được.
Giới hạn: 2 ≤ N ≤ 40, 1 ≤ M ≤ 100, 1 ≤ C ≤ 10^6, 1 ≤ U_i, V_i ≤ N, 0 ≤ A_i, B_i ≤ 10^6. Không có con đường nào nối một thành phố với chính nó.
''', '''
def loang(dau, ke):
    da_toi = {dau}
    hang = [dau]
    for u in hang:
        for v in ke[u]:
            if v not in da_toi:
                da_toi.add(v)
                hang.append(v)
    return da_toi

def bom(con, s, t):
    """Bơm thêm nhiều luồng nhất từ s tới t, trả về lượng bơm được."""
    tong = 0
    while True:
        truoc = {s: s}
        hang = [s]
        for u in hang:
            for v, c in enumerate(con[u]):
                if c > 0 and v not in truoc:
                    truoc[v] = u
                    hang.append(v)
        if t not in truoc:
            return tong
        duong = []
        v = t
        while v != s:
            duong.append((truoc[v], v))
            v = truoc[v]
        it = min(con[u][v] for u, v in duong)
        for u, v in duong:
            con[u][v] -= it
            con[v][u] += it
        tong += it

def tinh():
    n, m, c = map(int, input().split())
    canh = [tuple(map(int, input().split())) for _ in range(m)]
    ke = [[] for _ in range(n + 1)]
    nguoc = [[] for _ in range(n + 1)]
    for u, v, _, _ in canh:
        ke[u].append(v)
        nguoc[v].append(u)
    toi = loang(1, ke)
    ve = loang(n, nguoc)

    # Mỗi con đường phải có luồng từ a tới b, tìm luồng nhỏ nhất từ 1 tới n
    s, t = 0, n + 1
    con = [[0] * (n + 2) for _ in range(n + 2)]
    can = 0
    for u, v, a, b in canh:
        if u not in toi or v not in ve:
            b = 0  # không nằm trên đường đi nào
        if a > b:
            return -1
        con[u][v] += b - a
        con[s][v] += a
        con[u][t] += a
        can += a
    can -= bom(con, s, t)
    # Phần còn thiếu phải đi từ n vòng về 1
    con[n][1] += 10 ** 18
    return can * c if bom(con, s, t) == can else -1

print(tinh())
''', '''
Trước hết là các trường hợp lãi vô hạn: con đường không nằm trên đường đi nào từ thủ đô tới trung tâm mà có A_i dương, hoặc con đường có A_i lớn hơn B_i (xây một trạm kèm một công viên thì vẫn lãi).
Gọi X_i là số trạm trừ số công viên trên đường i. Đây là bài toán tối ưu với điều kiện: tổng X_i trên mỗi đường đi không quá C. Viết bài toán đối ngẫu thì mỗi con đường có một lượng luồng nằm giữa A_i và B_i, luồng vào và ra ở mỗi thành phố khác 1 và N phải bằng nhau.
Số tiền lãi lớn nhất bằng C nhân với luồng nhỏ nhất đi từ 1 tới N. Nếu không có luồng nào thỏa mãn thì lãi bao nhiêu cũng được.
Luồng có cận dưới: cho sẵn A_i đơn vị đi qua mỗi con đường, tức là thành phố V_i thừa A_i và U_i thiếu A_i. Bơm từ đỉnh thêm S vào các chỗ thừa và rút ở các chỗ thiếu về đỉnh thêm T. Bơm nhiều nhất có thể, sau đó mới cho phép đi từ N về 1, lượng đi qua cạnh này chính là luồng nhỏ nhất.
''', ['3 3 4\n1 2 5 6\n2 3 3 7\n1 3 1 1', '3 3 2\n1 2 4 5\n2 3 1 3\n3 2 1 1'], _vq, _vq2,
    an=[('2 1 1\n1 2 0 0', 'Không có con đường nào có lãi.'), ('3 2 1\n1 3 1 1\n2 3 1 9', 'Có con đường không nằm trên đường đi nào.'), ('2 2 3\n1 2 1 2\n1 2 5 4', 'Trạm thu phí lãi hơn tiền xây công viên.'), ('3 4 2\n1 2 2 2\n2 1 2 2\n2 3 1 5\n3 2 1 1', 'Đường đi có thể vòng lại nhiều lần.')],
    lon=[(['40 100 1000000\n', '\n'.join(f'{u} {v} {(u * 7919 + v * 104729) % 1000 * (v > u) * 900} 1000000' for u, v in [(i, i + 1) for i in range(1, 40)] + [(i, i + 3) for i in range(1, 38)] + [(i + 5, i) for i in range(1, 25)])], 'N, M và C lớn nhất.'), (['40 78 999\n', '\n'.join(f'1 {i} 1000000 1000000\n{i} 40 {i * 1000} 1000000' for i in range(2, 40)), '\n1 40 5 7\n1 40 0 0'], 'Nhiều đường đi qua đúng một thành phố.')],
    ten={'M': 'dong[0][1]', 'C': 'dong[0][2]', 'U': '[x[0] for x in dong[1:]]', 'V': '[x[1] for x in dong[1:]]', 'A': '[x[2] for x in dong[1:]]', 'B': '[x[3] for x in dong[1:]]'}, ngoai=('X',))


def _bit2(t):
    kq = []
    d = t.split('\n')[1:]
    for m, s in zip(d[::2], d[1::2]):
        m, n = int(m), int(s, 2)
        nhom = [{i} for i in range(m)]
        for x in range(1, n + 1):
            chung = [g for g in nhom if any(x >> i & 1 for i in g)]
            if len(chung) > 1:
                nhom = [g for g in nhom if g not in chung] + [set().union(*chung)]
        kq.append('YES' if len(nhom) == 1 else 'NO')
    return kq


bai('icpc23re-l', 4, 'Suy luận trên hệ nhị phân', '''
Minh có một đồ thị gồm M đỉnh đánh số từ 0 đến M - 1, lúc đầu chưa có cạnh nào. Với mỗi số X từ 1 đến N, Minh viết X ở hệ nhị phân, rồi với mọi cặp đỉnh i và j mà bit thứ i và bit thứ j của X cùng bằng 1, Minh nối đỉnh i với đỉnh j. Bit thứ 0 là chữ số cuối cùng bên phải. Các bit từ thứ M trở đi thì bỏ qua.
Hỏi cuối cùng đồ thị có liên thông không, tức là có đi được giữa mọi cặp đỉnh không? Đồ thị chỉ có một đỉnh được xem là liên thông.
Vào: dòng đầu là số câu hỏi T. Mỗi câu hỏi gồm hai dòng: dòng đầu là số M, dòng sau là số N viết ở hệ nhị phân, không có số 0 thừa ở đầu.
Ra: với mỗi câu hỏi, in YES nếu đồ thị liên thông, NO nếu không.
Giới hạn: 1 ≤ T ≤ 30, 1 ≤ M ≤ 1000, 0 ≤ N < 2^1000.
''', '''
t = int(input())
for _ in range(t):
    m = int(input())
    n = int(input(), 2)
    # Đỉnh m - 1 được nối lần đầu tiên bởi số 2 mũ (m - 1) cộng 1
    if m == 1 or n > 2 ** (m - 1):
        print('YES')
    else:
        print('NO')
''', '''
N có thể rất lớn nên không thể duyệt từng số. Hãy xem đỉnh nào khó được nối nhất.
Đỉnh M - 1 chỉ được nối khi có một số có bit thứ M - 1 bằng 1 và thêm một bit khác cũng bằng 1. Số nhỏ nhất như vậy là 2 mũ (M - 1) cộng 1.
Nếu N đủ lớn để có số đó thì các đỉnh khác cũng đã được nối với đỉnh 0, nhờ các số nhỏ hơn như 3, 5, 9, 17, ....
Vậy đồ thị liên thông khi N lớn hơn 2 mũ (M - 1). Trường hợp M = 1 thì luôn liên thông.
''', ['4\n2\n10\n2\n11\n4\n1001\n1\n0', '1\n3\n101'], lambda r: '\n'.join([str(t := r.randint(1, 4)), *(f"{(m := r.randint(1, 6))}\n{max(0, r.choice([2 ** (m - 1) + r.randint(-1, 2), r.randint(0, 40)])):b}" for _ in range(t))]), _bit2,
    an=[('3\n1\n0\n2\n0\n2\n1', 'N rất nhỏ.'), ('2\n5\n10000\n5\n10001', 'N ở hai bên mốc.')],
    lon=[(['30\n', X(13, '1000\n1\n999\n10', '\n'), '\n1000\n', '1' * 1000, '\n1000\n1', '0' * 999, '\n1000\n1', '0' * 998, '1\n999\n1', '0' * 997, '1'], 'M và N lớn nhất.')],
    ten={'T': 'int(dong[0][0])', 'M': '[int(x[0]) for x in dong[1::2]]', 'N': "[int(str(x[0]), 2) for x in dong[2::2]]"}, bo=('N < 2 ** 1000', 'N < 2^1000'), ngoai=('X',))


def _cty2(t):
    d, kq = dong(t)[1:], []
    for (n, x, y), a in zip(d[::2], d[1::2]):
        @cache
        def thang(l, r, x, y):
            return l < r and (a[l] <= x and not thang(l + 1, r, y, x - a[l]) or a[r - 1] <= x and not thang(l, r - 1, y, x - a[r - 1]))
        kq.append('Haros' if thang(0, n, x, y) else 'Iwys')
    return kq


bai('icpc23re-m', 5, 'Quy hoạch động trên đoạn, trò chơi', '''
Trên bàn cờ tỉ phú rút gọn có N khu đất xếp thành một hàng, khu thứ i có giá A_i đồng. Haros có X đồng, Iwys có Y đồng. Hai người thay phiên nhau đi, Haros đi trước.
Đến lượt mình, mỗi người chọn đi từ đầu hàng hoặc từ cuối hàng, tới khu đất đầu tiên chưa có chủ theo hướng đó thì phải mua nó bằng tiền của mình. Ai đến lượt mà không mua được, vì không đủ tiền hoặc vì đã hết đất, thì thua.
Cả hai đều biết số tiền của nhau và chơi hay nhất có thể. Ai sẽ thắng?
Vào: dòng đầu là số ván T. Mỗi ván gồm hai dòng: dòng đầu là N, X và Y; dòng sau gồm N số A_i.
Ra: với mỗi ván, in Haros hoặc Iwys, là tên người thắng.
Giới hạn: 1 ≤ T ≤ 20, 1 ≤ N ≤ 200, tổng các số N không quá 400, 1 ≤ X, Y, A_i ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    n, x, y = map(int, input().split())
    a = list(map(int, input().split()))
    con = [x + y - sum(a)] * (n + 1)  # con[l]: tổng tiền của hai người khi còn các khu từ l
    # can[l]: số tiền ít nhất để người tới lượt thắng khi còn các khu từ l, chưa còn khu nào thì chắc chắn thua
    can = [10 ** 12] * (n + 1)
    for dai in range(1, n + 1):
        for l in range(n - dai + 1):
            r = l + dai - 1
            con[l] += a[r]
            # Mua khu l rồi thì đối thủ phải có ít hơn can[l + 1] đồng
            trai = max(a[l], con[l] - can[l + 1] + 1)
            phai = max(a[r], con[l] - can[l] + 1)
            can[l] = min(trai, phai)
    print('Haros' if x >= can[0] else 'Iwys')
''', '''
Khi còn lại các khu từ l tới r thì đã biết tổng tiền hai người còn: lấy X + Y trừ giá các khu đã mua. Chỉ chưa biết tổng đó chia cho hai người thế nào.
Người tới lượt càng nhiều tiền (và đối thủ càng ít tiền) thì càng dễ thắng. Vậy với mỗi đoạn còn lại, chỉ cần nhớ số tiền ít nhất để người tới lượt thắng.
Nếu mua khu l thì phải có ít nhất A[l] đồng, và sau đó đối thủ phải có ít tiền hơn mức cần để thắng trên đoạn từ l + 1 tới r. Tổng tiền đã biết nên suy ra được mình phải có ít nhất bao nhiêu. Mua khu r cũng tính như vậy, rồi lấy cách cần ít tiền hơn.
Tính các đoạn từ ngắn tới dài. Khi không còn khu nào thì người tới lượt chắc chắn thua, nên mức cần để thắng là vô cùng lớn.
''', ['2\n3 6 5\n2 4 3\n2 1 9\n3 2', '1\n5 8 8\n3 1 4 1 5'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(1, 7))} {r.randint(1, 20)} {r.randint(1, 20)}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}" for _ in range(t))]), _cty2,
    an=[('2\n1 5 1\n5\n1 4 9\n5', 'Chỉ có một khu đất.'), ('2\n4 1000000000 1000000000\n1 1 1 1\n5 1000000000 1000000000\n1 1 1 1 1', 'Hai người đều rất nhiều tiền.')],
    lon=[(['2\n200 1000000000 1000000000\n', R(3, 199, 5000000, 15000000), ' 1000000000\n200 990000000 1000000000\n', R(4, 200, 1, 20000000)], 'N, X và Y lớn nhất.'), (['20\n', X(10, '3 9 9\n4 5 6\n4 7 8\n2 3 4 5', '\n')], 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'X': '[x[1] for x in dong[1::2]]', 'Y': '[x[2] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})
