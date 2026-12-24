"""VOI 2016, ngày 2."""
from itertools import product

from kit import A, G, R, W, X, bai, so


# ---------------------------------------------------------------- Trại bò tót
def _trai(r):
    m, n = r.randint(1, 7), r.randint(1, 7)
    abc = r.choice(['..*', '....*', '.*'])
    return '\n'.join([f'{m} {n}', *(''.join(r.choice(abc) for _ in range(n)) for _ in range(m))])


def _trai2(t):
    kt, *g = t.split('\n')
    m, n = map(int, kt.split())
    coc = [(i, j) for i in range(m) for j in range(n) if g[i][j] == '*']
    tot = 0
    for x in range(m):
        for y in range(n):
            for b in range(min(x, y, m - 1 - x, n - 1 - y) + 1):
                trong = {(i, j) for i, j in coc if abs(i - x) + abs(j - y) <= b}
                if not any((i + 1, j) in trong or (i, j + 1) in trong for i, j in trong):
                    tot = max(tot, len(trong))
    return tot


bai('voi16n2-a', 5, 'BFS nhiều nguồn và tổng tiền tố trên lưới xoay', '''
Trang trại là một bảng gồm M hàng và N cột ô vuông. Mỗi ô hoặc trống, ghi bằng dấu chấm, hoặc có một con bò tót, ghi bằng dấu sao.
Người chủ muốn rào một khu hình thoi. Khu có tâm là một ô và có bán kính R gồm mọi ô đi được từ tâm trong không quá R bước, mỗi bước sang một ô chung cạnh. R là số nguyên không âm, và cả khu phải nằm gọn trong trang trại.
Hai con bò tót ở hai ô chung cạnh sẽ húc nhau, nên trong khu không được có hai con như vậy.
Hỏi khu được rào có thể có nhiều nhất bao nhiêu con bò tót?
Vào: dòng đầu là M và N; M dòng sau, mỗi dòng gồm N ký tự.
Ra: số bò tót nhiều nhất.
Giới hạn: 1 ≤ M, N ≤ 150.
''', '''
def xa_nhat(m, n, bang):
    """Với mỗi ô, bán kính lớn nhất để khu không có hai con bò tót nào ở hai ô chung cạnh."""
    xa = [[m + n] * n for _ in range(m)]
    hang_doi = []
    for i in range(m):
        for j in range(n):
            if bang[i][j] == '*':
                for x, y in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
                    if 0 <= x < m and 0 <= y < n and bang[x][y] == '*':
                        xa[i][j] = 0
                if xa[i][j] == 0:
                    hang_doi.append((i, j))
    for i, j in hang_doi:
        for x, y in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
            if 0 <= x < m and 0 <= y < n and xa[x][y] > xa[i][j] + 1:
                xa[x][y] = xa[i][j] + 1
                hang_doi.append((x, y))
    return xa


def dem_nhieu_nhat(m, n, bang, xa):
    # Ô (i, j) chuyển thành ô (i + j, i - j + n) của một bảng mới, khu hình thoi trở thành hình vuông
    c = m + n + 1
    p = [[0] * c for _ in range(c)]
    for i in range(m):
        for j in range(n):
            if bang[i][j] == '*':
                p[i + j + 1][i - j + n] = 1
    for i in range(1, c):
        tong = 0
        tren = p[i - 1]
        hang = p[i]
        for j in range(c):
            tong += hang[j]
            hang[j] = tong + tren[j]
    tot = 0
    for i in range(m):
        for j in range(n):
            r = min(xa[i][j], i, j, m - 1 - i, n - 1 - j)
            u = i + j + 1
            v = i - j + n
            so_bo = p[u + r][v + r] - p[u - r - 1][v + r] - p[u + r][v - r - 1] + p[u - r - 1][v - r - 1]
            if so_bo > tot:
                tot = so_bo
    return tot


m, n = map(int, input().split())
bang = [input().strip() for _ in range(m)]
print(dem_nhieu_nhat(m, n, bang, xa_nhat(m, n, bang)))
''', '''
Với một tâm cố định, bán kính càng lớn thì khu càng chứa nhiều bò tót. Vậy với mỗi tâm chỉ cần xét bán kính lớn nhất còn dùng được.
Bán kính bị giới hạn bởi bốn cạnh của trang trại và bởi các cặp bò tót chung cạnh. Khu chứa cả hai con của một cặp khi bán kính lớn hơn khoảng cách từ tâm tới con gần hơn. Do đó bán kính lớn nhất đúng bằng số bước từ tâm tới con bò tót gần nhất có con khác ở ô chung cạnh: tính cho mọi ô cùng lúc bằng BFS bắt đầu từ tất cả các con đó.
Đếm bò tót trong khu hình thoi: đổi ô (i, j) thành ô (i + j, i - j), khu hình thoi trở thành hình vuông nên dùng được bảng tổng tiền tố hai chiều.
''', ['5 6\n..*...\n.*.*..\n..*.*.\n.*.*..\n..**..', '1 3\n.**'], _trai, _trai2,
    an=[('1 1\n.', 'Trang trại chỉ có một ô trống.'), ('3 3\n.*.\n***\n.*.', 'Chỉ rào được từng con một.')],
    lon=[(['150 150\n', G(3, 150, 150, '...................*')], 'M, N lớn nhất, bò tót thưa.'), (['150 149\n', X(75, '*.' * 74 + '*\n' + '.*' * 74 + '.', '\n')], 'Bò tót xếp so le như bàn cờ.'),
         (['150 150\n', G(4, 150, 150, '.*')], 'Có rất nhiều bò tót đứng cạnh nhau.')],
    ngoai=('R',))


# ---------------------------------------------------------------- Tạo đề thi
def _bt(r, top=4):
    ra = str(r.randint(1, top))
    for _ in range(r.randint(1, 3)):
        ra += r.choice('+-*') + str(r.randint(1, top))
    return ra


def _de(r):
    n = r.randint(1, 6)
    kho = [_bt(r, r.choice([2, 4])) for _ in range(r.randint(1, 4))]
    return '\n'.join([str(n), *(r.choice(kho) for _ in range(n))])


def _gia_tri(bt):
    """Mọi giá trị khi đặt ngoặc đủ: tính thử bằng cách thay dần một phép tính thành kết quả."""
    import re
    phan = re.findall(r'\d+|[-+*]', bt)
    cho, ra = [[int(x) if x.isdigit() else x for x in phan]], set()
    while cho:
        d = cho.pop()
        if len(d) == 1:
            ra.add(d[0])
        for i in range(1, len(d), 2):
            a, b = d[i - 1], d[i + 1]
            cho.append(d[:i - 1] + [a + b if d[i] == '+' else a - b if d[i] == '-' else a * b] + d[i + 2:])
    return ra


def _de2(t):
    _, *bt = t.split()
    gt = [[None, *_gia_tri(x)] for x in bt]
    tot = 0
    for chon in product(*gt):
        co = [x for x in chon if x is not None]
        if len(set(co)) == len(co):
            tot = max(tot, len(co))
    return tot


bai('voi16n2-b', 5, 'Đặt ngoặc biểu thức, ghép cặp cực đại', '''
Thầy giáo soạn đề kiểm tra tính nhẩm. Thầy có N biểu thức, mỗi biểu thức gồm 2, 3 hoặc 4 số nguyên dương viết xen kẽ với các phép tính +, -, *.
Thầy sẽ thêm ngoặc vào mỗi biểu thức để thứ tự tính toán hoàn toàn do các dấu ngoặc quy định. Ví dụ với 1-2*3 có hai cách: (1-2)*3 được -3 và 1-(2*3) được -5. Biểu thức chỉ có một phép tính thì có đúng một giá trị.
Để học sinh không đoán được đáp án, các câu trong đề phải có giá trị đôi một khác nhau. Hỏi thầy chọn được nhiều nhất bao nhiêu biểu thức, nếu được tự đặt ngoặc cho từng biểu thức đã chọn?
Vào: dòng đầu là N; N dòng sau, mỗi dòng là một biểu thức, viết liền không có dấu cách.
Ra: số biểu thức nhiều nhất chọn được.
Giới hạn: 1 ≤ N ≤ 500, mỗi số trong biểu thức không quá một triệu.
''', '''
import sys


def tach(bieu_thuc):
    """Tách biểu thức thành danh sách các số và danh sách các phép tính."""
    so = [0]
    phep = []
    for c in bieu_thuc:
        if c.isdigit():
            so[-1] = so[-1] * 10 + int(c)
        else:
            phep.append(c)
            so.append(0)
    return so, phep


def gia_tri(so, phep):
    """Tập mọi giá trị của biểu thức khi đặt ngoặc đủ kiểu."""
    if not phep:
        return {so[0]}
    ra = set()
    # Phép tính làm sau cùng chia biểu thức thành hai phần
    for i, p in enumerate(phep):
        for x in gia_tri(so[:i + 1], phep[:i]):
            for y in gia_tri(so[i + 1:], phep[i + 1:]):
                if p == '+':
                    ra.add(x + y)
                elif p == '-':
                    ra.add(x - y)
                else:
                    ra.add(x * y)
    return ra


def tim_cho(i, da_thu):
    """Tìm cho biểu thức i một giá trị, có thể phải đổi giá trị của các biểu thức khác."""
    for x in co_the[i]:
        if x not in da_thu:
            da_thu.add(x)
            if x not in cua or tim_cho(cua[x], da_thu):
                cua[x] = i
                return True
    return False


sys.setrecursionlimit(5000)
n = int(input())
co_the = [sorted(gia_tri(*tach(input().strip()))) for _ in range(n)]
# cua[x]: biểu thức đang giữ giá trị x
cua = {}
dem = 0
for i in range(n):
    if tim_cho(i, set()):
        dem += 1
print(dem)
''', '''
Trước hết, liệt kê mọi giá trị của một biểu thức: chọn phép tính làm sau cùng, nó chia biểu thức thành hai phần, rồi ghép mọi giá trị của hai phần. Có 4 số thì chỉ có tối đa 5 cách đặt ngoặc.
Bài toán còn lại: gán cho mỗi biểu thức một trong các giá trị của nó sao cho không có hai biểu thức cùng giá trị, và gán được nhiều biểu thức nhất. Đây là bài toán ghép cặp giữa biểu thức và giá trị.
Dùng thuật toán tìm đường tăng: muốn gán cho biểu thức i, thử từng giá trị của nó. Giá trị chưa ai giữ thì lấy luôn. Giá trị đang có biểu thức khác giữ thì thử tìm giá trị khác cho biểu thức đó, đổi được thì nhường lại.
''', ['3\n1-2*3\n2-5\n1*3-6', '4\n1+1\n2*1\n3-1\n1*1+1'], _de, _de2,
    an=[('1\n1000000*1000000*1000000*1000000', 'Giá trị rất lớn.'), ('3\n1-1-1\n1-1-1\n1-1-1', 'Ba biểu thức giống nhau nhưng chỉ có hai giá trị.')],
    lon=[(['500\n', W(3, 500, '1-2*3|4-5-6*7|9*8-7|3+4*5-6|2*3*4-5|7-6+5-4|12-34*5-6|8*8-8|1*2-3*4|6-7*8+9|10-20*3+4|5*6-7*8|3-3-3-3|99-1*2-3|11*2+3-4', '\n')], 'N lớn nhất, nhiều biểu thức giống nhau.'),
         ('500\n' + '\n'.join(f'{i // 5 + 1}-{i % 7 + 2}*{i % 11 + 3}-{i % 13 + 1}' for i in range(500)), 'Có hàng trăm giá trị khác nhau.')])


# ---------------------------------------------------------------- Đốn cây
def _don(r):
    n = r.randint(1, 7)
    return f"{n}\n{' '.join(str(r.randint(1, r.choice([3, 5]))) for _ in range(n))}"


def _don2(t):
    n, *h = so(t)

    def do(tap, i, huong):
        cho = [i]
        tap |= 1 << i
        for x in cho:
            for k in range(1, min(h[x], n)):
                y = x + huong * k
                if 0 <= y < n and not tap >> y & 1:
                    tap |= 1 << y
                    cho.append(y)
        return tap
    da, lop, dem = {0}, {0}, 0
    while 2 ** n - 1 not in da:
        lop = {do(tap, i, h) for tap in lop for i in range(n) if not tap >> i & 1 for h in (-1, 1)} - da
        da |= lop
        dem += 1
    return dem


bai('voi16n2-c', 5, 'Quy hoạch động trên dãy, ngăn xếp', '''
Một hàng cây thẳng tắp gồm N cây, hai cây liền nhau cách nhau 1 mét, cây thứ i cao H_i mét.
Người thợ cưa từng cây một. Cây được cưa sẽ đổ sang trái hoặc sang phải tùy ý người thợ. Khi đổ, nó làm đổ theo mọi cây còn đứng ở phía đó và cách gốc nó một khoảng nhỏ hơn chiều cao của nó. Những cây bị đổ theo cũng đổ về cùng phía và lại làm đổ tiếp các cây khác theo đúng quy tắc trên.
Hỏi phải cưa ít nhất bao nhiêu cây để tất cả các cây đều đổ?
Vào: dòng đầu là N; dòng hai là N số của dãy H.
Ra: số cây ít nhất phải cưa.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ H_i ≤ 10^5.
''', '''
def it_nhat(n, h):
    # Đánh số cây từ 0. phai[i]: cây xa nhất bị đổ khi cây i đổ sang phải
    phai = list(range(n))
    for i in range(n - 1, -1, -1):
        j = i + 1
        while j < n and j < i + h[i]:
            phai[i] = phai[j]
            j = phai[j] + 1
    # dem[i]: số cây ít nhất phải cưa để i cây đầu đổ hết
    dem = [0] * (n + 1)
    # trai[i]: cây xa nhất bị đổ khi cây i đổ sang trái
    trai = list(range(n))
    # sang_trai[i]: số nhỏ nhất trong dem[trai[i]] tới dem[i]
    sang_trai = [0] * n
    # Ngăn xếp các cây j mà khi đổ sang phải còn làm đổ cây đang xét: (phai[j], dem nhỏ nhất tới lúc đó)
    ngan = []
    for i in range(n):
        tot = dem[i]
        j = i - 1
        while j >= 0 and j > i - h[i]:
            trai[i] = trai[j]
            tot = min(tot, sang_trai[j])
            j = trai[j] - 1
        sang_trai[i] = tot
        while ngan and ngan[-1][0] < i:
            ngan.pop()
        it = dem[i]
        if ngan:
            it = min(it, ngan[-1][1])
        ngan.append((phai[i], it))
        dem[i + 1] = min(tot, it) + 1
    return dem[n]


n = int(input())
h = list(map(int, input().split()))
print(it_nhat(n, h))
''', '''
Tính trước cho mỗi cây i: đổ sang trái thì cây xa nhất bị đổ là cây nào, đổ sang phải thì cây xa nhất bị đổ là cây nào. Khi tính cho cây i, gặp cây j trong tầm của nó thì nhảy luôn tới chỗ xa nhất mà cây j làm đổ được, không cần đi từng cây.
Gọi dem[i] là số cây ít nhất phải cưa để i cây đầu tiên đổ hết. Cây thứ i đổ vì một trong hai lý do: chính nó được cưa cho đổ sang trái, hoặc một cây j đứng trước (hoặc chính nó) được cưa cho đổ sang phải và làm đổ tới cây i.
Trường hợp đầu: dem[i] = 1 + số nhỏ nhất trong các dem[k] với mọi k mà các cây từ k + 1 tới i đều bị cây i làm đổ. Trường hợp sau: dem[i] = 1 + dem[j - 1] nhỏ nhất. Các đoạn cây bị đổ hoặc lồng nhau hoặc rời nhau, nên giữ được các số nhỏ nhất này bằng ngăn xếp và mỗi cây chỉ được xét vài lần.
''', ['5\n1 2 3 1 1', '4\n1 1 1 1'], _don, _don2,
    an=[('1\n100000', 'Chỉ có một cây.'), ('6\n1 3 1 1 3 1', 'Hai cây cao ở hai bên.')],
    lon=[(['50000\n', R(3, 50000, 1, 4)], 'N lớn nhất.'), (['50000\n', X(49999, '1', ' '), ' 100000'], 'Cây cuối cùng rất cao.'), (['50000\n', A(50000, 50000, -1)], 'Chiều cao giảm dần.')],
    ten={'H': 'dong[1]'})
