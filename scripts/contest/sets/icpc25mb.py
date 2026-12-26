"""ICPC miền Bắc 2025. PyHero viết lại đề, lời giải và test.

Các bài giữ nguyên yêu cầu của đề gốc, chỉ giảm kích thước. Bài e và g yêu cầu làm tròn tới 3 chữ số thập phân.
"""
import random
from decimal import Decimal, getcontext
from fractions import Fraction
from itertools import combinations, combinations_with_replacement, product

from kit import bai, dong, lam_tron, so

getcontext().prec = 60


def _qua2(t):
    d = t.split('\n')
    p, q, r = so(d[0])
    hong = {(i, j, k) for j in range(q) for i in range(p) for k in range(r) if d[1 + j * p + i][k] == 'P'}
    kq = 0
    for a, b, c in product(range(1, p + 1), range(1, q + 1), range(1, r + 1)):
        if len({a, b, c}) < 3:
            for x, y, z in product(range(p - a + 1), range(q - b + 1), range(r - c + 1)):
                if all(o not in hong for o in product(range(x, x + a), range(y, y + b), range(z, z + c))):
                    canh = sorted((a, b, c))
                    kq = max(kq, 4 * canh[1] * (canh[2] if canh[0] == canh[1] else canh[0]))
                    break
    return kq


def _qua(r, p=None, q=None, k=None, hong=None):
    p, q, k = p or r.randint(1, 4), q or r.randint(1, 4), k or r.randint(1, 4)
    hong = r.choice([0.05, 0.2, 0.5]) if hong is None else hong
    return '\n'.join([f'{p} {q} {k}', *(''.join('NP'[r.random() < hong] for _ in range(k)) for _ in range(p * q))])


bai('icpc25mb-a', 5, 'Mảng ba chiều, hình vuông lớn nhất', '''
Một khối gỗ dài D, rộng R, cao C được ghép từ D x R x C khối gỗ đơn vị. Một số khối đơn vị bị hỏng.
Bình muốn cắt ra một hình hộp chữ nhật có kích thước a x a x b mà không chứa khối đơn vị hỏng nào. Hai cạnh bằng nhau có thể nằm theo hai hướng bất kỳ của khối gỗ, và b cũng có thể bằng a.
Hãy tìm giá trị lớn nhất của 4 x a x b. Nếu mọi khối đơn vị đều hỏng thì đáp số là 0.
Vào: dòng đầu là D, R và C; tiếp theo là R nhóm, mỗi nhóm gồm D dòng, mỗi dòng gồm C ký tự. Ký tự thứ z trên dòng thứ x của nhóm thứ y cho biết khối đơn vị ở vị trí x theo chiều dài, y theo chiều rộng, z theo chiều cao: N là nguyên vẹn, P là hỏng.
Ra: giá trị lớn nhất của 4 x a x b.
Giới hạn: 1 ≤ D ≤ 20, 1 ≤ R ≤ 20, 1 ≤ C ≤ 20.
''', '''
d, r, c = map(int, input().split())
khoi = [[input() for _ in range(d)] for _ in range(r)]

def tim(n, m, k, tot):
    """Hai cạnh bằng nhau nằm theo hai hướng đầu, cạnh còn lại nằm theo hướng thứ ba."""
    kq = 0
    cao = [[0] * m for _ in range(n)]
    for z in range(k):
        # cao[i][j]: số khối tốt liền nhau theo hướng thứ ba, tính tới lớp z
        cao = [[cao[i][j] + 1 if tot(i, j, z) else 0 for j in range(m)] for i in range(n)]
        # nho[i][j]: số nhỏ nhất của cao trong hình vuông cạnh a bắt đầu tại (i, j)
        nho = cao
        for a in range(1, min(n, m) + 1):
            if a > 1:
                nho = [[min(nho[i][j], nho[i + 1][j], nho[i][j + 1], nho[i + 1][j + 1])
                        for j in range(m - a + 1)] for i in range(n - a + 1)]
            kq = max(kq, a * max(map(max, nho)))
    return kq

print(4 * max(
    tim(d, r, c, lambda x, y, z: khoi[y][x][z] == 'N'),
    tim(d, c, r, lambda x, z, y: khoi[y][x][z] == 'N'),
    tim(r, c, d, lambda y, z, x: khoi[y][x][z] == 'N'),
))
''', '''
Có ba cách chọn hai hướng cho hai cạnh bằng nhau. Hãy viết một hàm giải cho một cách rồi gọi ba lần.
Giả sử hình vuông a x a nằm theo hai hướng đầu. Quét từng lớp theo hướng thứ ba, với mỗi ô giữ số khối tốt liền nhau tính tới lớp đang xét.
Khi đó b lớn nhất chính là số nhỏ nhất trong hình vuông a x a của lớp này.
Không cần duyệt lại cả hình vuông: số nhỏ nhất của hình vuông cạnh a bằng số nhỏ nhất trong bốn hình vuông cạnh a - 1 nằm ở bốn góc. Nhờ vậy mỗi hình vuông chỉ tốn vài phép tính.
''', ['3 2 4\nNNNP\nNNNN\nPNNN\nNNNN\nNPNN\nNNNN', '2 2 2\nPP\nPN\nPP\nPP'], _qua, _qua2,
    an=[('1 1 1\nN', 'Khối gỗ chỉ có một khối đơn vị.'), ('1 1 5\nNNPNN', 'Khối gỗ là một thanh dài.'), ('2 1 2\nPP\nPP', 'Mọi khối đơn vị đều hỏng.'), ('1 3 3\nNNN\nNNN\nNNP', 'Hình vuông nằm theo chiều rộng và chiều cao.')],
    lon=[(_qua(random.Random(3), 20, 20, 20, 0.02), 'Các kích thước lớn nhất.'), (_qua(random.Random(4), 20, 20, 20, 0), 'Không có khối nào hỏng.'), (_qua(random.Random(5), 3, 20, 20, 0.01), 'Khối gỗ mỏng.')], ngoai=('a', 'b', 'x', 'y', 'z'))


def _phim2(t):
    kq = []
    for n, k in dong(t)[1:]:
        du = 0
        for c in product(range(k), repeat=n):
            ghe = set()
            for x in c:
                while x in ghe:
                    x += 1
                ghe.add(x)
            du += max(ghe) < k
        x = Fraction(du, k ** n)
        kq.append([x.numerator, x.denominator])
    return kq


bai('icpc25mb-b', 5, 'Xác suất, ghế xếp thành vòng tròn', '''
Rạp chiếu phim có K ghế, đánh số từ 1 đến K. Người mua vé được xếp chỗ như sau:
- Máy chọn ngẫu nhiên một số L từ 1 đến K, mỗi số có khả năng được chọn như nhau.
- Nếu ghế L còn trống thì người đó ngồi ghế L. Nếu không thì tăng L thêm 1 rồi thử lại.
- Nếu L vượt quá K mà vẫn chưa có ghế thì người đó phải đứng.
Một lớp gồm N bạn lần lượt mua vé, lúc đầu mọi ghế đều trống. Hãy tính xác suất để cả lớp đều có ghế ngồi.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm N và K.
Ra: với mỗi câu hỏi, in xác suất dưới dạng phân số tối giản, gồm tử số và mẫu số. Nếu xác suất bằng 0 thì in 0 1.
Giới hạn: 1 ≤ T ≤ 50, 1 ≤ N ≤ 200, 1 ≤ K ≤ 200.
''', '''
from math import gcd

t = int(input())
for _ in range(t):
    n, k = map(int, input().split())
    if n > k:
        print(0, 1)
    else:
        tu = (k + 1 - n) * (k + 1) ** (n - 1)
        mau = k ** n
        u = gcd(tu, mau)
        print(tu // u, mau // u)
''', '''
Có K^N cách chọn các số L cho N bạn, chúng có khả năng xảy ra như nhau. Cần đếm số cách mà mọi bạn đều có ghế.
Hãy tưởng tượng thêm ghế thứ K + 1 rồi xếp K + 1 ghế thành vòng tròn, và cho máy chọn L từ 1 đến K + 1. Khi đó ai cũng có ghế, chỉ là sau cùng còn trống K + 1 - N ghế.
Cả lớp ngồi được trong rạp thật khi và chỉ khi ghế K + 1 còn trống sau cùng. Trong vòng tròn, mọi ghế có vai trò như nhau, nên ghế K + 1 còn trống với xác suất (K + 1 - N) / (K + 1).
Vậy số cách tốt là (K + 1)^N x (K + 1 - N) / (K + 1) = (K + 1 - N) x (K + 1)^(N - 1). Chia cho K^N rồi rút gọn. Khi N lớn hơn K thì chắc chắn có người phải đứng.
''', ['3\n1 4\n2 3\n3 2', '2\n3 4\n5 5'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f'{r.randint(1, 4)} {r.randint(1, 5)}' for _ in range(t))]), _phim2,
    an=[('2\n1 1\n2 1', 'Rạp chỉ có một ghế.'), ('3\n4 4\n4 3\n4 5', 'Số bạn gần bằng số ghế.')],
    lon=[('1\n200 200', 'N và K lớn nhất.'), ('50\n' + '\n'.join(f'{i % 9 + 1} {i % 7 + 3}' for i in range(50)), 'T lớn nhất.'), ('3\n200 199\n1 200\n150 200', 'Các số lớn.')], ngoai=('L',))


def _tay2(t):
    d = dong(t)
    x, y, z = d[0]
    ban = [(i, 20 + j, 40 + k) for i in range(x) for j in range(y) for k in range(z) if d[1 + i * y + j][k]]
    lop = [*range(x), *range(20, 20 + y), *range(40, 40 + z)]
    for so_lop in range(len(lop) + 1):
        for c in combinations(lop, so_lop):
            if all(i in c or j in c or k in c for i, j, k in ban):
                return so_lop


def _tay(r, x=None, y=None, z=None, day=None):
    x, y, z = x or r.randint(1, 3), y or r.randint(1, 4), z or r.randint(1, 4)
    day = day or r.choice([0.1, 0.3, 0.7])
    return '\n'.join([f'{x} {y} {z}', *(' '.join(str(int(r.random() < day)) for _ in range(z)) for _ in range(x * y))])


bai('icpc25mb-c', 5, 'Duyệt tập con, ghép cặp', '''
Một cái khay thí nghiệm có dạng hình hộp, chia thành X x Y x Z ô đơn vị. Ô (i, j, k) nằm ở lớp i, hàng j, cột k. Một số ô bị bẩn và cần được rửa.
Mỗi lần rửa, chọn một hình hộp gồm các ô liền nhau có kích thước a x b x c trong khay, rồi rửa tất cả các ô trong đó. Lần rửa này tốn một lượng thuốc tẩy bằng số nhỏ nhất trong ba số a, b, c. Một ô có thể được rửa nhiều lần, ô sạch cũng được phép rửa.
Hãy tính lượng thuốc tẩy ít nhất để rửa hết các ô bẩn.
Vào: dòng đầu là X, Y và Z; tiếp theo là X bảng, mỗi bảng ứng với một lớp và gồm Y dòng, mỗi dòng có Z số. Số 1 là ô bẩn, số 0 là ô sạch.
Ra: lượng thuốc tẩy ít nhất.
Giới hạn: 1 ≤ X ≤ 8, 1 ≤ Y ≤ 12, 1 ≤ Z ≤ 12.
''', '''
x, y, z = map(int, input().split())
# ban[i][j]: các cột k mà ô (i, j, k) bị bẩn
ban = [[[k for k, o in enumerate(input().split()) if o == '1'] for _ in range(y)] for _ in range(x)]

def ghep(j, ke, cua, da_xet):
    """Tìm cho hàng j một cột riêng, có thể nhờ hàng khác đổi cột."""
    for k in ke[j]:
        if k not in da_xet:
            da_xet.add(k)
            if k not in cua or ghep(cua[k], ke, cua, da_xet):
                cua[k] = j
                return True
    return False

it = x
for rua in range(2 ** x):
    # rua: các lớp được rửa hết. Các lớp còn lại phải rửa theo hàng hoặc theo cột
    con = [i for i in range(x) if not rua >> i & 1]
    ke = [set().union(*(ban[i][j] for i in con)) for j in range(y)]
    cua = {}
    cap = sum(ghep(j, ke, cua, set()) for j in range(y))
    it = min(it, rua.bit_count() + cap)
print(it)
''', '''
Rửa một hình hộp có cạnh ngắn nhất dài a thì tốn a đơn vị. Với đúng a đơn vị đó có thể rửa a lớp mỏng nằm vuông góc với cạnh ngắn nhất, mỗi lớp trải hết khay. Vậy chỉ cần xét việc rửa từng lớp mỏng trọn vẹn với giá 1.
Mỗi ô bẩn (i, j, k) cần ít nhất một trong ba: rửa lớp i, rửa hàng j, hoặc rửa cột k. Hãy chọn ít nhất các lớp, hàng, cột.
X nhỏ nên thử mọi cách chọn các lớp i được rửa. Các ô bẩn còn lại cho biết những cặp (j, k) mà phải chọn hàng j hoặc cột k.
Đây là bài toán chọn ít đỉnh nhất để phủ hết các cạnh của đồ thị hai phía. Định lý König nói rằng số đỉnh đó bằng số cặp ghép nhiều nhất, tìm bằng thuật toán ghép cặp.
''', ['2 3 3\n1 0 0\n0 0 0\n0 0 1\n0 0 0\n0 1 0\n0 0 0', '2 2 4\n1 1 1 1\n1 0 0 0\n1 0 0 0\n1 0 0 0'], _tay, _tay2,
    an=[('1 1 1\n0', 'Không có ô nào bẩn.'), ('1 1 1\n1', 'Khay chỉ có một ô, và ô đó bẩn.'), ('2 3 3\n1 1 1\n1 1 1\n1 1 1\n1 1 1\n1 1 1\n1 1 1', 'Mọi ô đều bẩn.'), ('3 4 4\n1 0 0 0\n0 1 0 0\n0 0 1 0\n0 0 0 1\n0 0 0 0\n0 0 0 0\n0 0 0 0\n1 1 1 1\n0 0 0 0\n0 0 0 0\n0 0 0 0\n1 0 0 1', 'Nên rửa hết lớp thứ nhất.')],
    lon=[(_tay(random.Random(3), 8, 12, 12, 0.03), 'Các kích thước lớn nhất.'), (_tay(random.Random(4), 8, 12, 12, 0.12), 'Có nhiều ô bẩn.')], ngoai=('a', 'b', 'c', 'i', 'j', 'k'))


def _gia2(t):
    n, k, m, p = so(t)
    return sum(all(1 <= y - x <= m for x, y in zip(c, c[1:])) for c in combinations(range(1, n + 1), k)) % p


def _gia(r):
    while True:
        n, k, m = r.randint(1, 9), r.randint(1, 5), r.randint(1, 4)
        if m * (k - 1) < n:
            return f'{n} {k} {m} {r.choice([1, 2, 3, 4, 6, 10, 97, 1000])}'


bai('icpc25mb-d', 5, 'Đếm bằng công thức, lũy thừa nhanh', '''
Giá của một cổ phiếu mỗi ngày là một số nguyên dương không vượt quá N. Bình theo dõi giá trong K ngày liên tiếp và thấy: từ ngày thứ hai trở đi, giá luôn cao hơn hôm trước, nhưng cao hơn không quá M.
Bình đã quên giá cụ thể của từng ngày. Hãy đếm xem có bao nhiêu dãy giá phù hợp cho K ngày đó.
Ví dụ N = 4, K = 3, M = 1 thì có hai dãy là 1 2 3 và 2 3 4.
Vào: một dòng gồm bốn số N, K, M, P. Dữ liệu bảo đảm M x (K - 1) nhỏ hơn N. Số P có thể không phải là số nguyên tố.
Ra: số dư khi chia số dãy giá cho P.
Giới hạn: 1 ≤ N ≤ 10^18, 1 ≤ K ≤ 10^9, 1 ≤ M ≤ 10^9, 1 ≤ P ≤ 10^9.
''', '''
n, k, m, p = map(int, input().split())
# Lấy số dư theo 2p để sau đó còn chia được cho 2
luy = pow(m, k - 1, 2 * p)
print((n * luy - (k - 1) * luy * (m + 1) // 2) % p)
''', '''
Hãy nghĩ tới các mức tăng giá: K - 1 số, mỗi số từ 1 đến M. Có M^(K - 1) cách chọn các mức tăng.
Khi đã biết các mức tăng và tổng S của chúng thì giá ngày đầu chỉ cần từ 1 đến N - S. Vì S ≤ M x (K - 1) < N nên luôn có N - S cách.
Vậy đáp số bằng N x M^(K - 1) trừ đi tổng của mọi S. Trung bình mỗi mức tăng bằng (M + 1) / 2, nên tổng của mọi S là M^(K - 1) x (K - 1) x (M + 1) / 2.
Phép chia cho 2 không làm được sau khi đã lấy số dư theo P. Cách xử lý: lấy số dư của M^(K - 1) theo 2P, nhân xong rồi chia cho 2, cuối cùng mới lấy số dư theo P.
''', ['6 3 2 1000', '10 4 3 12'], _gia, _gia2,
    an=[('1 1 1 1', 'Các số nhỏ nhất.'), ('8 1 5 100', 'Chỉ có một ngày.'), ('9 9 1 50', 'Chỉ có một dãy.')],
    lon=[('1000000000000000000 1000000000 1000000000 1000000000', 'Các số lớn nhất.'), ('999999999999999989 987654321 1000000 999999937', 'P là số nguyên tố.'), ('1000000000000000000 999999999 999999998 536870912', 'P là lũy thừa của 2.')])


def _di_dao2(t):
    (n, m), *c = dong(t)
    ke = [[] for _ in range(n + 1)]
    for u, v in c:
        ke[u].append(v)
        ke[v].append(u)
    # Số lần rời khỏi mỗi đỉnh, tính bằng phân số
    a = [[Fraction(0)] * n for _ in range(n - 1)]
    for u in range(1, n):
        a[u - 1][u - 1] = Fraction(1)
        a[u - 1][n - 1] = Fraction(int(u == 1))
        for v in ke[u]:
            if v != n:
                a[u - 1][v - 1] -= Fraction(1, len(ke[v]))
    for i in range(n - 1):
        p = next(j for j in range(i, n - 1) if a[j][i])
        a[i], a[p] = a[p], a[i]
        a[i] = [x / a[i][i] for x in a[i]]
        for j in range(n - 1):
            if j != i and a[j][i]:
                a[j] = [x - a[j][i] * y for x, y in zip(a[j], a[i])]
    lan = [0, *(a[i][n - 1] / len(ke[i + 1]) for i in range(n - 1)), 0]
    qua = sorted((lan[u] + lan[v] for u, v in c), reverse=True)
    return lam_tron(sum(i * x for i, x in enumerate(qua, 1)), 3)


def _di_dao(r, n=None, them=None):
    n = n or r.randint(2, 6)
    c = {(r.randint(max(1, i - r.choice([1, 9])), i - 1), i) for i in range(2, n + 1)}
    con = [(i, j) for i in range(1, n + 1) for j in range(i + 1, n + 1) if (i, j) not in c]
    c |= set(r.sample(con, min(len(con), r.randint(0, 5) if them is None else them)))
    p = [1, *r.sample(range(2, n), n - 2), n] if r.random() < 0.5 and n > 2 else list(range(1, n + 1))
    c = [r.sample((p[u - 1], p[v - 1]), 2) for u, v in c]
    r.shuffle(c)
    return '\n'.join([f'{n} {len(c)}', *(f'{u} {v}' for u, v in c)])


def _di_dao_chac(r):
    """Bỏ các dữ liệu có kết quả nằm đúng giữa hai cách làm tròn."""
    while True:
        t = _di_dao(r)
        try:
            _di_dao2(t)
        except ValueError:
            continue
        return t


bai('icpc25mb-e', 5, 'Giá trị trung bình, hệ phương trình', '''
Có N địa điểm và M con đường hai chiều. Từ địa điểm 1 luôn đi được tới mọi địa điểm khác, và giữa hai địa điểm có nhiều nhất một con đường.
Bình bắt đầu ở địa điểm 1. Mỗi bước, Bình chọn ngẫu nhiên một con đường nối với chỗ đang đứng, mỗi con đường có khả năng được chọn như nhau, rồi đi theo con đường đó. Đi qua con đường mang số k thì được thêm k điểm. Bình dừng lại ngay khi tới địa điểm N.
Hãy đánh số M con đường bằng các số từ 1 đến M, mỗi số dùng một lần, sao cho tổng điểm trung bình của Bình (giá trị kỳ vọng) nhỏ nhất. Hãy in giá trị nhỏ nhất đó.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng là hai đầu của một con đường.
Ra: tổng điểm trung bình nhỏ nhất, làm tròn tới 3 chữ số thập phân.
Giới hạn: 2 ≤ N ≤ 60, 1 ≤ M ≤ 500.
''', '''
n, m = map(int, input().split())
duong = [tuple(map(int, input().split())) for _ in range(m)]
ke = [[] for _ in range(n + 1)]
for u, v in duong:
    ke[u].append(v)
    ke[v].append(u)

# Ẩn x[u]: số lần trung bình rời khỏi u theo một con đường cụ thể, với u khác n
# deg(u) * x[u] trừ tổng x[v] của các địa điểm kề bằng 1 nếu u = 1, bằng 0 nếu u khác 1
a = [[0.0] * (n + 1) for _ in range(n)]
for u in range(1, n):
    a[u][u] = len(ke[u])
    a[u][n] = 1.0 if u == 1 else 0.0
    for v in ke[u]:
        if v != n:
            a[u][v] = -1.0

for i in range(1, n):
    chon = max(range(i, n), key=lambda j: abs(a[j][i]))
    a[i], a[chon] = a[chon], a[i]
    for j in range(1, n):
        if j != i:
            he = a[j][i] / a[i][i]
            a[j] = [p - he * q for p, q in zip(a[j], a[i])]
x = [0.0] + [a[u][n] / a[u][u] for u in range(1, n)] + [0.0]

# Con đường được đi qua càng nhiều thì đánh số càng nhỏ
qua = sorted((x[u] + x[v] for u, v in duong), reverse=True)
print(f'{sum(k * lan for k, lan in enumerate(qua, 1)):.3f}')
''', '''
Tổng điểm trung bình bằng tổng của (số của con đường) x (số lần trung bình đi qua con đường đó). Con đường được đi qua càng nhiều thì nên mang số càng nhỏ.
Số lần đi qua một con đường không phụ thuộc vào cách đánh số. Nó bằng số lần rời u theo con đường này cộng với số lần rời v theo con đường này.
Gọi x[u] là số lần trung bình rời khỏi u theo một con đường cụ thể. Số lần rời khỏi u là x[u] nhân với số con đường nối với u. Mỗi lần rời khỏi u ứng với một lần đi tới u từ một địa điểm kề, riêng địa điểm 1 được thêm 1 lần lúc bắt đầu.
Như vậy ta có N - 1 phương trình với N - 1 ẩn, giải bằng phép khử Gauss. Địa điểm N không bao giờ rời đi nên x[N] = 0.
''', ['4 4\n1 2\n2 3\n3 1\n3 4', '2 1\n1 2'], _di_dao_chac, _di_dao2,
    an=[('5 4\n1 2\n2 3\n3 4\n4 5', 'Các địa điểm nằm trên một đường thẳng.'), ('4 6\n1 2\n1 3\n1 4\n2 3\n2 4\n3 4', 'Giữa hai địa điểm nào cũng có đường.'), ('5 4\n1 3\n3 5\n3 2\n2 4', 'Có một nhánh cụt.')],
    lon=[(_di_dao(random.Random(3), 60, 441), 'N và M lớn nhất.'), (_di_dao(random.Random(4), 60, 20), 'N lớn nhất, ít đường.')], ngoai=('k',))


def _banh2(t):
    d = dong(t)
    p, q, r = d[0]
    k = d[1][0]
    v = [d[2 + z * p:2 + z * p + p] for z in range(r)]
    kq = 10 ** 9
    for c in product(range(r), repeat=p * q):
        f = [c[i * q:i * q + q] for i in range(p)]
        if all(abs(f[i][j] - f[i + 1][j]) <= k for i in range(p - 1) for j in range(q)) and all(abs(f[i][j] - f[i][j + 1]) <= k for i in range(p) for j in range(q - 1)):
            kq = min(kq, sum(v[f[i][j]][i][j] for i in range(p) for j in range(q)))
    return kq


def _banh(r, p=None, q=None, k=None, d=None, lon=9):
    if p is None:
        p, q = r.choice([(1, 1), (1, 3), (2, 2), (3, 1), (2, 1), (1, 4)])
    k = k or r.randint(1, 4)
    d = r.randint(0, r.choice([1, k])) if d is None else d
    return '\n'.join([f'{p} {q} {k}', str(d), *(' '.join(str(r.randint(0, lon)) for _ in range(q)) for _ in range(p * k))])


bai('icpc25mb-f', 5, 'Luồng cực đại, lát cắt nhỏ nhất', '''
Một cái bánh hình hộp dài P, rộng Q, cao R được chia thành các ô đơn vị. Ô ở hàng i, cột j, độ cao z có độ xấu là một số nguyên không âm.
An muốn cắt bánh thành phần trên và phần dưới. Với mỗi hàng i và cột j, An chọn đúng một độ cao f(i, j) từ 1 đến R để đường cắt đi qua. Để mặt cắt không gồ ghề, hai vị trí có chung cạnh phải có độ cao chênh nhau không quá D.
Độ xấu của mặt cắt là tổng độ xấu của các ô mà mặt cắt đi qua. Hãy tìm độ xấu nhỏ nhất.
Vào: dòng đầu là P, Q và R; dòng thứ hai là số D; tiếp theo là R bảng ứng với các độ cao 1, 2, ..., R, mỗi bảng gồm P dòng, mỗi dòng có Q số.
Ra: độ xấu nhỏ nhất của mặt cắt.
Giới hạn: 1 ≤ P ≤ 6, 1 ≤ Q ≤ 6, 1 ≤ R ≤ 8, 0 ≤ D ≤ R, độ xấu của mỗi ô từ 0 đến 1000.
''', '''
from collections import deque

VO_CUC = 10 ** 9
p, q, r = map(int, input().split())
d = int(input())
xau = [[list(map(int, input().split())) for _ in range(p)] for _ in range(r)]

# Mỗi vị trí (i, j) là một dãy nút từ dưới lên: 0 là nguồn, r là đích, giữa hai nút liền nhau là một ô bánh
NGUON, DICH = 0, 1
ke = [[] for _ in range(2 + p * q * (r - 1))]
toi, con = [], []

def nut(i, j, z):
    if z == 0:
        return NGUON
    if z == r:
        return DICH
    return 2 + (i * q + j) * (r - 1) + z - 1

def them(u, v, xuoi, nguoc):
    ke[u].append(len(toi))
    toi.append(v)
    con.append(xuoi)
    ke[v].append(len(toi))
    toi.append(u)
    con.append(nguoc)

for i in range(p):
    for j in range(q):
        for z in range(r):
            # Chiều ngược lại là vô cực để mỗi dãy chỉ bị cắt đúng một chỗ
            them(nut(i, j, z), nut(i, j, z + 1), xau[z][i][j], VO_CUC)
        for a, b in (i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1):
            if 0 <= a < p and 0 <= b < q:
                # Cắt ở độ cao trên z thì vị trí bên cạnh phải cắt ở độ cao trên z - d
                for z in range(d + 1, r):
                    them(nut(i, j, z), nut(a, b, z - d), VO_CUC, 0)

def day(u, duoc):
    """Đẩy thêm nhiều nhất duoc đơn vị từ u tới đích theo các tầng."""
    if u == DICH:
        return duoc
    da = 0
    while vi_tri[u] < len(ke[u]) and da < duoc:
        c = ke[u][vi_tri[u]]
        v = toi[c]
        if con[c] > 0 and tang[v] == tang[u] + 1:
            x = day(v, min(duoc - da, con[c]))
            con[c] -= x
            con[c ^ 1] += x
            da += x
        if da < duoc:
            vi_tri[u] += 1
    return da

tong = 0
while True:
    tang = [-1] * len(ke)
    tang[NGUON] = 0
    hang = deque([NGUON])
    while hang:
        u = hang.popleft()
        for c in ke[u]:
            if con[c] > 0 and tang[toi[c]] < 0:
                tang[toi[c]] = tang[u] + 1
                hang.append(toi[c])
    if tang[DICH] < 0:
        break
    vi_tri = [0] * len(ke)
    tong += day(NGUON, VO_CUC)
print(tong)
''', '''
Nếu không có điều kiện về độ gồ ghề thì chỉ cần chọn ô có độ xấu nhỏ nhất ở mỗi vị trí. Điều kiện này làm cho các vị trí phụ thuộc vào nhau.
Coi mỗi vị trí (i, j) là một dãy ống nước nối từ nguồn tới đích, mỗi ô bánh là một đoạn ống có sức chứa bằng độ xấu. Chọn độ cao f(i, j) nghĩa là cắt đoạn ống ở độ cao đó.
Độ xấu nhỏ nhất của mặt cắt chính là lát cắt nhỏ nhất, và bằng luồng cực đại từ nguồn tới đích.
Để bắt buộc hai vị trí cạnh nhau chênh không quá D: thêm ống có sức chứa vô cực từ nút z của vị trí này tới nút z - D của vị trí kia. Nếu độ cao chênh quá D thì nước vẫn chảy được qua ống này, nên đó không phải là một lát cắt.
''', ['1 3 3\n1\n5 9 1\n2 8 7\n9 1 6', '2 2 2\n0\n3 1\n4 1\n2 5\n1 7'], _banh, _banh2,
    an=[('1 1 1\n0\n7', 'Bánh chỉ có một ô.'), ('1 1 4\n4\n5\n3\n9\n3', 'Chỉ có một vị trí để cắt.'), ('1 2 2\n0\n1000 0\n0 1000', 'Độ xấu lớn nhất và nhỏ nhất.'), ('1 2 4\n0\n0 9\n9 9\n9 9\n9 0', 'Mặt cắt phải thật phẳng.'), ('1 2 4\n2\n0 9\n9 9\n9 9\n9 0', 'Chênh nhau quá 2 thì không được.')],
    lon=[(_banh(random.Random(3), 6, 6, 8, 1, 1000), 'P, Q và R lớn nhất.'), (_banh(random.Random(4), 6, 6, 8, 0, 1000), 'D nhỏ nhất.'), (_banh(random.Random(5), 6, 6, 8, 8, 1000), 'D lớn nhất.')],
    ten={'D': 'dong[1]'}, ngoai=('i', 'j', 'z', 'f'))


def _tia2(t):
    d = dong(t)
    n, q = d[0]
    h = d[1:n + 1]
    kq = []
    for x, y, z, w in d[n + 1:]:
        s2 = Decimal((w - y) ** 2) / ((z - x) ** 2 + (w - y) ** 2)
        tong, truoc, a = Decimal(0), x, 1
        for hi, ai in h:
            tong += (hi - truoc) / (1 - s2 / (a * a)).sqrt()
            truoc, a = hi, ai
        kq.append(lam_tron(Fraction(tong), 3))
    return kq


def _tia(r, n=None, q=None, h=30, a=6, y=9):
    n, q = n or r.randint(1, 5), q or r.randint(1, 3)
    hs = sorted(r.sample(range(1, h + 1), n))
    ra = [f'{n} {q}', *(f'{x} {r.randint(1, a)}' for x in hs)]
    for _ in range(q):
        x = r.randint(0, min(99, hs[0] - 1))
        ra.append(f'{x} {r.randint(-y, y)} {r.randint(x + 1, min(100, x + y))} {r.randint(-y, y)}')
    return '\n'.join(ra)


bai('icpc25mb-g', 5, 'Hình học, định luật khúc xạ', '''
Mặt phẳng tọa độ được chia thành N + 1 vùng bởi N đường thẳng đứng x = H_1, x = H_2, ..., x = H_N, với H_1 < H_2 < ... < H_N. Vùng 0 nằm bên trái đường thứ nhất và có chiết suất 1. Vùng i nằm ngay bên phải đường thứ i và có chiết suất A_i.
Khi tia sáng đi từ vùng có chiết suất n1 sang vùng có chiết suất n2 thì nó đổi hướng theo định luật khúc xạ: n1 x sin(g1) = n2 x sin(g2), trong đó g1 và g2 là góc giữa tia sáng và trục hoành trước và sau khi đổi hướng.
Có Q tia sáng. Mỗi tia xuất phát từ điểm (X, Y) trong vùng 0 và hướng về phía điểm (Z, T). Hãy tính độ dài đường đi của tia sáng từ lúc xuất phát tới lúc chạm vào vùng N.
Vào: dòng đầu là N và Q; N dòng tiếp theo, mỗi dòng gồm H_i và A_i; Q dòng cuối, mỗi dòng gồm X, Y, Z, T.
Ra: với mỗi tia sáng, in độ dài đường đi, làm tròn tới 3 chữ số thập phân.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ Q ≤ 200, 1 ≤ H_i ≤ 10000, 1 ≤ A_i ≤ 1000, 0 ≤ X < Z ≤ 100, X < H_1, -100 ≤ Y ≤ 100, -100 ≤ T ≤ 100.
''', '''
from math import sqrt

n, q = map(int, input().split())
# vung[i]: bề rộng và chiết suất của vùng thứ i, vùng 0 còn phải bớt đi x
vung = []
truoc, chiet = 0, 1
for _ in range(n):
    h, a = map(int, input().split())
    vung.append((h - truoc, chiet))
    truoc, chiet = h, a

for _ in range(q):
    x, y, z, t = map(int, input().split())
    # Bình phương sin của góc ban đầu
    sin2 = (t - y) ** 2 / ((z - x) ** 2 + (t - y) ** 2)
    dai = -x / sqrt(1 - sin2)
    for rong, chiet in vung:
        dai += rong / sqrt(1 - sin2 / chiet ** 2)
    print(f'{dai:.3f}')
''', '''
Tích của chiết suất và sin của góc không đổi trong suốt đường đi. Vùng 0 có chiết suất 1, nên ở vùng có chiết suất A thì sin của góc bằng sin ban đầu chia cho A.
Trong mỗi vùng, tia sáng đi thẳng. Nếu vùng rộng w và góc với trục hoành là g thì độ dài đoạn đường là w / cos(g).
Không cần tính góc: cos(g) bằng căn bậc hai của 1 - sin(g) x sin(g). Bình phương sin ban đầu tính ngay từ hai điểm đã cho bằng định lý Pythagore.
Tia sáng chạm vào vùng N khi tới đường thẳng x = H_N, nên chỉ cộng độ dài trong các vùng từ 0 tới N - 1. Riêng vùng 0 chỉ tính từ điểm xuất phát.
''', ['2 2\n4 2\n10 3\n0 0 3 4\n1 5 2 5', '1 1\n5 7\n2 1 3 0'], _tia, _tia2,
    an=[('1 1\n1 1\n0 0 1 0', 'Tia sáng đi ngang.'), ('3 1\n2 1\n5 1\n9 1\n0 0 5 12', 'Mọi vùng có chiết suất bằng nhau.')],
    lon=[(_tia(random.Random(261), 200, 200, 10000, 1000, 40), 'N và Q lớn nhất.'), ('2 3\n100 1000\n10000 1\n99 -100 100 100\n99 100 100 -100\n0 100 100 -100', 'Các số lớn nhất và nhỏ nhất.')],
    ten={'H_i': '[x[0] for x in dong[1:dong[0][0] + 1]]', 'A_i': '[x[1] for x in dong[1:dong[0][0] + 1]]', 'H_1': 'dong[1][0]'}, ngoai=('n1', 'n2', 'g1', 'g2', 'x', 'i'))


def _bieu_thuc2(t):
    (_, m), a = dong(t)
    tong, tich = {}, {}          # các biểu thức là tổng, là tích, viết theo một dạng chuẩn
    nho = {}

    def tach(v, it, ghep):
        """Mọi cách viết v thành tổng hoặc tích các số không giảm, ít nhất hai số."""
        if ghep == '+':
            for x in range(it, v // 2 + 1):
                yield (x, v - x)
                for y in tach(v - x, x, ghep):
                    yield (x, *y)
        else:
            for x in range(max(it, 2), int(v ** 0.5) + 1):
                if v % x == 0:
                    yield (x, v // x)
                    for y in tach(v // x, x, ghep):
                        yield (x, *y)
    for v in range(1, m + 1):
        goc = {str(v)} if v in a else set()
        for ghep, kho, khac in ('*', tich, tong), ('+', tong, tich):
            kho[v] = set()
            for c in tach(v, 1, ghep):
                nhom = [combinations_with_replacement(sorted(nho[x, ghep]), c.count(x)) for x in sorted(set(c))]
                for b in product(*nhom):
                    kho[v].add('(' + ghep.join(sorted(y for x in b for y in x)) + ')')
        nho[v, '+'] = goc | tich[v]
        nho[v, '*'] = goc | tong[v]
    return len(goc | tich[m] | tong[m]) % 998244353


bai('icpc25mb-h', 5, 'Đếm bằng quy hoạch động, tổ hợp', '''
Cho một danh sách gồm N số nguyên dương khác nhau. Người ta viết các biểu thức chỉ dùng những số trong danh sách, phép cộng, phép nhân và dấu ngoặc. Mỗi số được dùng bao nhiêu lần cũng được.
Hai biểu thức được coi là một nếu có thể biến đổi biểu thức này thành biểu thức kia bằng các việc sau:
- Đổi chỗ các số hạng trong một tổng, hoặc đổi chỗ các thừa số trong một tích.
- Thêm hoặc bỏ các dấu ngoặc không làm thay đổi thứ tự cộng và nhân, ví dụ a + (b + c) và a + b + c, hoặc a x (b x c) và a x b x c.
- Bỏ thừa số 1 trong một tích.
Ví dụ 2 + 3 x (1 + 1) và (1 + 1) x 3 + 2 là một, nhưng khác với 2 + 3 x 2.
Hãy đếm số biểu thức khác nhau có giá trị bằng M.
Vào: dòng đầu là N và M; dòng thứ hai gồm N số của danh sách theo thứ tự tăng dần.
Ra: số dư khi chia số biểu thức cho 998244353.
Giới hạn: 1 ≤ N ≤ M ≤ 400, các số trong danh sách không vượt quá M.
''', '''
MOD = 998244353
n, m = map(int, input().split())
goc = [0] * (m + 1)
for x in input().split():
    goc[int(x)] = 1

# tong_n[v]: số cách viết v thành tổng của các biểu thức không phải là tổng, tính cả tổng chỉ có một số hạng
tong_n = [1] + [0] * m
# tich_n[v]: số cách viết v thành tích của ít nhất hai biểu thức không phải là tích
tich_n = [0, 1] + [0] * m
c = [0] * (m + 1)
for v in range(1, m + 1):
    # c[v] đang là tổng của d * (số biểu thức giá trị d không phải là tổng) với d là ước thật sự của v
    la_tong = (sum(c[k] * tong_n[v - k] for k in range(1, v)) + c[v]) * pow(v, -1, MOD) % MOD
    la_tich = tich_n[v] if v > 1 else 0
    khong_tong = goc[v] + la_tich
    khong_tich = goc[v] + la_tong
    tong_n[v] = la_tong + khong_tong
    for boi in range(v, m + 1, v):
        c[boi] = (c[boi] + v * khong_tong) % MOD
    if v > 1:
        # Thêm các thừa số có giá trị v: lấy j thừa số, mỗi thừa số có khong_tich kiểu, được phép trùng nhau
        for boi in range(m // v * v, 0, -v):
            con, j, cach = boi, 0, 1
            while con % v == 0:
                con //= v
                j += 1
                cach = cach * (khong_tich + j - 1) * pow(j, -1, MOD) % MOD
                tich_n[boi] = (tich_n[boi] + cach * tich_n[con]) % MOD
print((goc[m] + la_tong + la_tich) % MOD)
''', '''
Bỏ hết các dấu ngoặc thừa thì mỗi biểu thức thuộc đúng một trong ba loại: một số của danh sách, một tổng gồm ít nhất hai số hạng không phải là tổng, hoặc một tích gồm ít nhất hai thừa số không phải là tích. Các thừa số đều lớn hơn 1.
Thứ tự không quan trọng nên tổng là một nhóm các số hạng, được phép trùng nhau. Tích cũng vậy.
Tính lần lượt với giá trị 1, 2, ..., M. Các số hạng và thừa số luôn có giá trị nhỏ hơn cả biểu thức, nên lúc cần thì đã tính xong.
Với tích: khi biết có y biểu thức giá trị v không phải là tích, cho thêm j thừa số giá trị v vào các tích đã có. Số cách chọn j thừa số từ y kiểu, được phép trùng, là y x (y + 1) x ... x (y + j - 1) / j!.
Với tổng: gọi e(v) là số nhóm có tổng bằng v, và c(k) là tổng của d x (số biểu thức giá trị d không phải là tổng) với mọi ước d của k. Khi đó v x e(v) = c(1) x e(v - 1) + c(2) x e(v - 2) + ... + c(v) x e(0). Cả bài chỉ cần khoảng M x M / 2 phép nhân.
''', ['1 4\n1', '3 6\n1 2 5'], lambda r: f"{(n := r.randint(1, r.choice([2, 4, m]) if (m := r.randint(1, 7)) >= 4 else m))} {m}\n{' '.join(map(str, sorted(r.sample(range(1, m + 1), n))))}", _bieu_thuc2,
    an=[('1 1\n1', 'M nhỏ nhất.'), ('1 7\n2', 'Không viết được biểu thức nào.'), ('1 8\n8', 'Chỉ có một số, đúng bằng M.'), ('1 8\n2', 'Có cả tổng và tích.'), ('6 6\n1 2 3 4 5 6', 'N bằng M.')],
    lon=[('8 400\n2 3 5 7 11 13 17 19', 'M lớn nhất.'), ('400 400\n' + ' '.join(map(str, range(1, 401))), 'N và M lớn nhất.'), ('1 360\n1', 'Danh sách chỉ có số 1.')])


def _nhay2(t):
    n, k, x = so(t)
    kq = 0
    for c in product(*(range(n // i + 1) for i in range(1, k + 1))):
        if sum(i * a for i, a in enumerate(c, 1)) <= n:
            y = c[0]
            for a in c:
                y &= a
            kq += y == x
    return kq % 1000000007


bai('icpc25mb-i', 5, 'Quy hoạch động theo từng bit', '''
Tèo đứng ở bậc thứ N của một cầu thang và sẽ nhảy xuống đúng K lần. Ở lần nhảy thứ i, Tèo chọn một số nguyên a_i không âm rồi nhảy xuống a_i x i bậc. Tèo không được nhảy xuống thấp hơn bậc 0, nghĩa là a_1 x 1 + a_2 x 2 + ... + a_K x K không vượt quá N.
Ngoài ra, kết quả của a_1 & a_2 & ... & a_K phải đúng bằng X, trong đó & là phép AND trên từng bit như trong Python.
Hãy đếm số dãy a_1, a_2, ..., a_K phù hợp.
Vào: một dòng gồm N, K và X.
Ra: số dư khi chia số dãy cho 1000000007.
Giới hạn: 0 ≤ N ≤ 10^18, 1 ≤ K ≤ 10, 0 ≤ X ≤ 10^18.
''', '''
MOD = 10 ** 9 + 7
n, k, x = map(int, input().split())
s = k * (k + 1) // 2

# cach[t]: số tập con của 1, 2, ..., k có tổng bằng t
cach = [1] + [0] * s
for i in range(1, k + 1):
    for t in range(s, i - 1, -1):
        cach[t] += cach[t - i]
# Bit của X bằng 0 thì không được chọn hết cả k số
bit_0 = [(t, cach[t]) for t in range(s)]
bit_1 = [(s, 1)]

# dem[r]: số cách khi còn lại r đơn vị ở bit đang xét. Từ 2s trở lên thì lúc nào cũng đủ nên gộp lại
du = 2 * s
dem = {0: 1}
for b in range(60, -1, -1):
    moi = {}
    for r, so in dem.items():
        r = min(du, 2 * r + (n >> b & 1))
        for t, c in bit_1 if x >> b & 1 else bit_0:
            if t <= r:
                con = du if r == du else r - t
                moi[con] = (moi.get(con, 0) + so * c) % MOD
    dem = moi
print(sum(dem.values()) % MOD)
''', '''
Tách mỗi a_i thành các bit. Ở bit thứ b, nếu các số a_i có bit bằng 1 ứng với tập S thì tổng tăng thêm 2^b nhân với tổng các chỉ số trong S.
Nếu bit b của X bằng 1 thì mọi a_i đều phải có bit b bằng 1. Nếu bằng 0 thì S là tập nào cũng được, trừ tập gồm cả K chỉ số.
Đếm trước xem có bao nhiêu tập con của 1, 2, ..., K có tổng bằng t. Tổng lớn nhất là s = K x (K + 1) / 2, chỉ tới 55.
Xét từ bit cao xuống bit thấp, giữ số r cho biết còn dùng được bao nhiêu đơn vị ở bit đang xét. Xuống một bit thì r thành 2r cộng với bit của N. Các bit còn lại không bao giờ cần tới 2s đơn vị, nên mọi r từ 2s trở lên gộp thành một trạng thái.
''', ['6 2 1', '9 3 0'], lambda r: f"{r.randint(0, r.choice([5, 25]))} {r.randint(1, 4)} {r.randint(0, r.choice([0, 1, 5]))}", _nhay2,
    an=[('0 1 0', 'Các số nhỏ nhất.'), ('5 3 1', 'Không đủ số bậc.'), ('6 3 1', 'Vừa đủ số bậc.'), ('9 1 7', 'Chỉ nhảy một lần.')],
    lon=[('1000000000000000000 10 0', 'N và K lớn nhất.'), ('1000000000000000000 1 1000000000000000000', 'X lớn nhất.'), ('999999999999999999 10 12345678901234567', 'Các số lớn.'), ('1000000000000000000 9 4503599627370495', 'X có nhiều bit 1.')], ngoai=('i', 'a_1', 'a_2', 'a_K', 'a_i'))


def _vu2(t):
    d = dong(t)
    b = d[1][:]
    kq = []
    for loai, l, r, k in d[2:]:
        if loai == 1:
            for _ in range(k):
                b.insert(l - 1, b.pop(r - 1))
        else:
            doan = b[l - 1:r]
            kq.append(next(x for x in doan if sum(y < x for y in doan) < k <= sum(y <= x for y in doan)))
    return kq


def _vu(r, n=None, q=None, hoi=0.5, lon=9):
    n, q = n or r.randint(1, 9), q or r.randint(1, 6)
    ra = [f'{n} {q}', ' '.join(str(r.randint(1, lon)) for _ in range(n))]
    for i in range(q):
        u, v = sorted(r.randint(1, n) for _ in range(2))
        ra.append(f'{2 if i == q - 1 or r.random() < hoi else 1} {u} {v} {r.randint(1, v - u + 1)}')
    return '\n'.join(ra)


bai('icpc25mb-j', 4, 'Cắt ghép danh sách, sắp xếp', '''
Có N vũ công đứng thành một hàng, mỗi người mang một số thẻ. Nhiều người có thể mang cùng một số. Có Q việc xảy ra lần lượt, thuộc hai loại:
1 L R K: các vũ công từ vị trí L đến vị trí R múa vòng tròn K bước. Mỗi bước, người ở vị trí R chuyển lên đứng ở vị trí L, những người còn lại trong đoạn lùi về sau một vị trí.
2 L R K: hãy cho biết số thẻ nhỏ thứ K trong các vũ công từ vị trí L đến vị trí R. Nếu các số thẻ là 3, 3, 5 thì số nhỏ thứ hai là 3.
Vào: dòng đầu là N và Q; dòng thứ hai gồm N số thẻ; Q dòng tiếp theo, mỗi dòng mô tả một việc.
Ra: với mỗi việc loại 2, in số thẻ tìm được trên một dòng.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ Q ≤ 1000, số thẻ từ 1 đến 10^9, 1 ≤ L ≤ R ≤ N, 1 ≤ K ≤ R - L + 1, có ít nhất một việc loại 2.
''', '''
n, q = map(int, input().split())
the = list(map(int, input().split()))
for _ in range(q):
    loai, l, r, k = map(int, input().split())
    if loai == 1:
        # k người cuối đoạn chuyển lên đầu đoạn
        the[l - 1:r] = the[r - k:r] + the[l - 1:r - k]
    else:
        print(sorted(the[l - 1:r])[k - 1])
''', '''
Múa K bước thì K người ở cuối đoạn được chuyển lên đầu đoạn, thứ tự của họ không đổi. Không cần làm từng bước một.
Trong Python, đoạn từ vị trí L đến vị trí R là the[L - 1:R], vì danh sách bắt đầu từ chỉ số 0.
Có thể gán cả một đoạn: đoạn mới gồm K người cuối, rồi tới những người còn lại.
Muốn tìm số nhỏ thứ K thì cắt đoạn ra, sắp xếp rồi lấy phần tử có chỉ số K - 1. Đề gốc có tới 100000 người và 100000 việc, khi đó cần cấu trúc dữ liệu phức tạp hơn nhiều.
''', ['6 4\n4 9 2 7 7 1\n2 2 5 3\n1 1 4 1\n2 1 3 1\n2 1 6 6', '3 2\n5 5 8\n1 2 3 2\n2 2 3 2'], _vu, _vu2,
    an=[('1 1\n6\n2 1 1 1', 'Chỉ có một vũ công.'), ('5 3\n1 2 3 4 5\n1 1 5 2\n2 1 2 1\n2 3 3 1', 'Cả hàng cùng múa.'), ('4 2\n1 2 3 4\n1 1 4 4\n2 1 2 2', 'Múa đủ một vòng.')],
    lon=[(_vu(random.Random(3), 1000, 1000, 0.25, 10 ** 9), 'N và Q lớn nhất.'), (['1000 2\n', '1000000000 ' * 999, '1\n1 1 1000 1000\n2 1 1000 1'], 'Số thẻ lớn nhất.')],
    ten={'số thẻ': 'dong[1]', 'L': '[x[1] for x in dong[2:]]', 'R': '[x[2] for x in dong[2:]]', 'K': '[x[3] for x in dong[2:]]'})


def _du_lich2(t):
    (n, m), *c = dong(t)
    kq = None
    for x in combinations(range(1, n), m - 1):
        moc = (0, *x, n)
        lech = max(abs(sum(1 if c[i][1] else -1 for i in range(u, v))) for u, v in zip(moc, moc[1:]))
        nghi = [c[i - 1][0] for i in moc[1:]]
        kq = min(kq, (lech, nghi)) if kq else (lech, nghi)
    return [kq[1]]


def _du_lich(r, n=None, m=None, canh=None):
    n = n or r.randint(1, 10)
    m = m or r.randint(1, r.choice([min(3, n), n]))
    canh = canh or r.choice([0.5, 0.5, 0.2, 0.9])
    x = r.sample(range(1, n + 1), n)
    b = [int(r.random() < canh) for _ in range(n)] if r.random() < 0.6 or canh != 0.5 else r.sample([i % 2 for i in range(n)], n)
    return '\n'.join([f'{n} {m}', *(f'{u} {v}' for u, v in zip(x, b))])


bai('icpc25mb-k', 5, 'Tham lam, tổng dồn, thứ tự từ điển', '''
Đất nước nọ có N thành phố, đánh số từ 1 đến N. Bạn Thanh sẽ đạp xe lần lượt qua các thành phố A_1, A_2, ..., A_N, mỗi thành phố đúng một lần. Thành phố nào có cảnh đẹp thì Thanh được 1 điểm vui, không có cảnh đẹp thì bị 1 điểm buồn.
Chuyến đi kéo dài đúng M tháng. Mỗi tháng Thanh đi qua ít nhất một thành phố mới, rồi nghỉ lại ở thành phố cuối cùng của tháng đó. Tháng cuối cùng Thanh nghỉ ở thành phố A_N.
Độ lệch của một tháng là hiệu giữa số điểm vui và số điểm buồn của tháng đó, tính theo giá trị tuyệt đối. Thanh muốn độ lệch lớn nhất trong các tháng nhỏ nhất có thể.
Nếu có nhiều kế hoạch như vậy, hãy chọn kế hoạch có thành phố nghỉ ở tháng thứ nhất mang số nhỏ nhất, nếu vẫn bằng nhau thì xét tháng thứ hai, cứ như vậy.
Vào: dòng đầu là N và M; N dòng tiếp theo, dòng thứ i gồm A_i và số B_i. B_i bằng 1 nếu thành phố A_i có cảnh đẹp, bằng 0 nếu không.
Ra: một dòng gồm M số là các thành phố nghỉ lại theo thứ tự các tháng.
Giới hạn: 1 ≤ M ≤ N ≤ 500.
''', '''
n, m = map(int, input().split())
tp = [0]
p = [0]  # p[i]: số điểm vui trừ số điểm buồn sau i thành phố đầu tiên
for _ in range(n):
    a, b = map(int, input().split())
    tp.append(a)
    p.append(p[-1] + (1 if b == 1 else -1))

if p[n] == 0 and p.count(0) - 1 >= m:
    lech = 0
else:
    lech = max(1, (abs(p[n]) + m - 1) // m)

nghi = []
cu = 0
for thang in range(1, m):
    con = m - thang  # số tháng còn lại
    # Xét từ cuối về đầu để biết phía sau còn bao nhiêu chỗ có tổng bằng 0
    so_0 = 0
    chon = 0
    for i in range(n, cu, -1):
        duoc = i <= n - con and abs(p[i] - p[cu]) <= lech and abs(p[n] - p[i]) <= lech * con
        if duoc and (lech > 0 or so_0 >= con) and (chon == 0 or tp[i] < tp[chon]):
            chon = i
        so_0 += p[i] == 0
    nghi.append(tp[chon])
    cu = chon
print(*nghi, tp[n])
''', '''
Tính tổng dồn p, với thành phố có cảnh đẹp là +1, không có là -1. Độ lệch của một tháng là hiệu của hai giá trị p, tính theo giá trị tuyệt đối.
Tìm độ lệch nhỏ nhất trước. Tổng của cả chuyến là p[N], chia cho M tháng thì có một tháng lệch ít nhất |p[N]| / M làm tròn lên. Nếu p[N] = 0 thì độ lệch bằng 0 được khi có ít nhất M chỗ có p bằng 0, ngược lại thì bằng 1.
Sau đó chọn chỗ nghỉ cho từng tháng: trong các chỗ hợp lệ, chọn thành phố có số nhỏ nhất.
Chỗ i hợp lệ nếu tháng này không lệch quá mức, còn đủ thành phố cho các tháng sau, và phần còn lại chia được cho các tháng sau: |p[N] - p[i]| không vượt quá độ lệch nhân với số tháng còn lại. Khi độ lệch bằng 0 thì phải đếm xem phía sau còn đủ chỗ có p bằng 0 hay không.
''', ['7 3\n4 1\n2 1\n6 0\n7 0\n1 1\n3 0\n5 1', '5 2\n3 1\n1 1\n5 1\n2 0\n4 1'], _du_lich, _du_lich2,
    an=[('1 1\n1 0', 'Chỉ có một thành phố.'), ('4 4\n4 1\n3 1\n2 0\n1 1', 'Mỗi tháng đúng một thành phố.'), ('6 3\n6 1\n5 0\n4 1\n3 0\n2 0\n1 1', 'Mọi tháng đều có độ lệch bằng 0.'), ('6 3\n6 1\n5 1\n4 1\n3 0\n2 0\n1 0', 'Tổng bằng 0 nhưng không tháng nào cũng bằng 0.')],
    lon=[(_du_lich(random.Random(3), 500, 40), 'N lớn nhất.'), (_du_lich(random.Random(4), 500, 500, 0.7), 'M bằng N.'), (_du_lich(random.Random(5), 500, 60, 0.8), 'Nhiều thành phố có cảnh đẹp.')])
