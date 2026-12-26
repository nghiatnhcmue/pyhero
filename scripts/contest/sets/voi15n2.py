"""VOI 2015, ngày 2."""
from itertools import islice, permutations

from kit import A, B, D, L, P, R, bai, dong, so


# ---------------------------------------------------------------- Cắt hình
def _cat(r):
    m, n = r.randint(1, 4), r.randint(2, 4)
    if r.random() < 0.3:
        m, n = n, m
    yc = []
    while len(yc) < 3:
        x, u = sorted(r.randint(1, m) for _ in range(2))
        y, v = sorted(r.randint(1, n) for _ in range(2))
        if (x, y) != (u, v):
            yc.append(f'{x} {y} {u} {v}')
    return '\n'.join([f'{m} {n} 3', *(' '.join(str(r.randint(0, 9)) for _ in range(n)) for _ in range(m)), *yc])


def _cat2(t):
    (m, _, _), *d = dong(t)
    ra = []
    for x, y, u, v in d[m:]:
        manh = [h[y - 1:v] for h in d[x - 1:u]]
        ca = sum(map(sum, manh))
        ngang = [sum(map(sum, manh[:i])) for i in range(1, len(manh))]
        doc = [sum(sum(h[:j]) for h in manh) for j in range(1, len(manh[0]))]
        ra.append(min(abs(ca - 2 * s) for s in ngang + doc))
    return ra


bai('voi15n2-a', 4, 'Tổng tiền tố hai chiều', '''
Một tấm bìa được kẻ thành M hàng và N cột, ô ở hàng i, cột j ghi số A_ij.
Có K yêu cầu, mỗi yêu cầu xét một mảnh hình chữ nhật có ô góc trên bên trái ở hàng x, cột y và ô góc dưới bên phải ở hàng u, cột v. Cần cắt mảnh này thành hai phần bằng một đường thẳng nằm giữa hai hàng liền nhau hoặc giữa hai cột liền nhau.
Với mỗi yêu cầu, tìm độ chênh lệch nhỏ nhất giữa tổng các số của hai phần. Các yêu cầu độc lập với nhau, tấm bìa không bị cắt thật.
Vào: dòng đầu là M, N, K; M dòng tiếp theo, mỗi dòng gồm N số của một hàng; K dòng cuối, mỗi dòng gồm bốn số x y u v. Mảnh nào cũng có ít nhất hai ô.
Ra: K dòng, mỗi dòng là độ chênh lệch nhỏ nhất.
Giới hạn: 1 ≤ M, N ≤ 300, 1 ≤ K ≤ 200, 0 ≤ A_ij ≤ 10^9.
''', '''
import sys


def tong(x, y, u, v):
    """Tổng các số của mảnh có hai góc là (x, y) và (u, v)."""
    return p[u][v] - p[x - 1][v] - p[u][y - 1] + p[x - 1][y - 1]


doc = sys.stdin.readline
m, n, k = map(int, doc().split())
# p[i][j]: tổng các số nằm trong i hàng đầu và j cột đầu
p = [[0] * (n + 1)]
for _ in range(m):
    a = list(map(int, doc().split()))
    hang = [0]
    cong = 0
    for x, tren in zip(a, p[-1][1:]):
        cong += x
        hang.append(cong + tren)
    p.append(hang)
for _ in range(k):
    x, y, u, v = map(int, doc().split())
    ca = tong(x, y, u, v)
    tot = ca
    for i in range(x, u):
        tot = min(tot, abs(ca - 2 * tong(x, y, i, v)))
    for j in range(y, v):
        tot = min(tot, abs(ca - 2 * tong(x, y, u, j)))
    print(tot)
''', '''
Mỗi yêu cầu có nhiều nhất khoảng 600 đường cắt, thử hết cũng được. Vấn đề là phải tính nhanh tổng của một phần.
Dùng bảng tổng tiền tố hai chiều p[i][j] là tổng các số nằm trong i hàng đầu và j cột đầu. Tổng của một hình chữ nhật tính được bằng 4 số trong bảng.
Nếu tổng cả mảnh là S và tổng phần thứ nhất là T thì độ chênh lệch là giá trị tuyệt đối của S - 2T. Khi có rất nhiều yêu cầu thì tìm nhanh hơn được nữa: T chỉ tăng khi dời đường cắt, nên tìm kiếm nhị phân chỗ T bằng một nửa S.
''', ['3 4 3\n1 2 3 4\n5 6 7 8\n9 1 2 3\n1 1 3 4\n2 2 3 3\n1 1 1 4', '1 2 1\n5 9\n1 1 1 2'], _cat, _cat2,
    an=[('2 1 1\n1000000000\n0\n1 1 2 1', 'Chỉ cắt ngang được.'), ('2 3 2\n0 0 0\n0 0 0\n1 1 2 3\n1 2 2 2', 'Mọi số đều bằng 0.')],
    lon=[(['300 300 200\n', B(3, 300, 300, 0, 1000000000), *(x for i in range(5) for x in ('\n', L(4 + i, 40, [1, 25 * i + 10], [1, 20 * i + 40], [25 * i + 11, 300], [20 * i + 41, 300])))], 'M, N, K lớn nhất: cộng lại từng mảnh sẽ quá chậm.'),
         (['300 299 200\n', B(11, 300, 299, 0, 1), '\n', L(12, 200, [1, 2], [1, 299], [298, 300], [299, 299])], 'Mảnh rất dài, có mảnh chỉ rộng một cột.')])


# ---------------------------------------------------------------- Chia phần
def _chia(r):
    n = 2 * r.randint(1, 4)
    return f"{n}\n{' '.join(map(str, r.sample(range(1, 40), n)))}\n{' '.join(str(r.randint(0, 9)) for _ in range(n))}"


def _chia2(t):
    (n,), a, b = dong(t)
    nho = {0: 0}

    def di(con):
        if con not in nho:
            i = con.bit_length() - 1
            nho[con] = max((b[i] if a[i] < a[j] else b[j]) + di(con ^ 1 << i ^ 1 << j) for j in range(i) if con >> j & 1)
        return nho[con]
    return di(2 ** n - 1)


bai('voi15n2-b', 5, 'Tham lam với hàng đợi ưu tiên', '''
Hai anh em được chia N đồng tiền cổ, N là số chẵn. Đồng thứ i nặng A_i và có giá trị B_i, khối lượng các đồng đôi một khác nhau.
Người em xếp N đồng thành N / 2 cặp theo ý mình. Trong mỗi cặp, người anh luôn lấy đồng nặng hơn, người em nhận đồng nhẹ hơn.
Hãy tính tổng giá trị lớn nhất mà người em có thể nhận được.
Vào: dòng đầu là N; dòng hai là N số của dãy A; dòng ba là N số của dãy B.
Ra: tổng giá trị lớn nhất.
Giới hạn: 2 ≤ N ≤ 50000, 1 ≤ A_i ≤ 10^9, 0 ≤ B_i ≤ 10^9.
''', '''
import heapq

n = int(input())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
# phan_em: giá trị các đồng đang định để cho người em
phan_em = []
da_xet = 0
for _, gia_tri in sorted(zip(a, b), reverse=True):
    da_xet += 1
    heapq.heappush(phan_em, gia_tri)
    # Trong các đồng nặng nhất đã xét, người em lấy được nhiều nhất một nửa
    if len(phan_em) > da_xet // 2:
        heapq.heappop(phan_em)
print(sum(phan_em))
''', '''
Người em muốn lấy một đồng thì phải ghép nó với một đồng nặng hơn dành cho người anh.
Xếp các đồng từ nặng tới nhẹ. Trong i đồng nặng nhất, số đồng của người em không thể nhiều hơn số đồng của người anh, tức là không quá i / 2. Ngược lại, nếu điều này đúng với mọi i thì luôn ghép cặp được.
Xét các đồng từ nặng tới nhẹ, đồng nào cũng tạm để cho người em. Khi số đồng của người em vượt quá một nửa thì trả lại đồng có giá trị nhỏ nhất. Dùng hàng đợi ưu tiên để lấy ra đồng này thật nhanh.
''', ['4\n5 2 8 3\n10 4 7 6', '2\n1 9\n0 100'], _chia, _chia2,
    an=[('2\n1000000000 1\n1000000000 1000000000', 'Chỉ có một cặp.'), ('6\n1 2 3 4 5 6\n1 1 1 9 9 9', 'Các đồng nặng có giá trị lớn nhưng không lấy hết được.')],
    lon=[(['50000\n', D(3, 50000, 1, 1000000000), '\n', R(4, 50000, 0, 1000000000)], 'N lớn nhất.'), (['50000\n', P(5, 50000), '\n', A(50000, 1, 3)], 'Giá trị tăng dần.')])


# ---------------------------------------------------------------- Cây hoán vị
def _xep_duoc(p):
    ngan, can = [], 1
    for x in p:
        ngan.append(x)
        while ngan and ngan[-1] == can:
            ngan.pop()
            can += 1
    return not ngan


def _hv(r):
    n = r.randint(1, 6)
    moi = list(permutations(range(1, n + 1)))
    i = r.randrange(len(moi)) if r.random() < 0.6 else r.randrange(min(len(moi), 9))
    return f"{n} {r.randint(1, min(len(moi) - i, r.choice([5, 200])))}\n{' '.join(map(str, moi[i]))}"


def _hv2(t):
    n, k, *p = so(t)
    moi = permutations(range(1, n + 1))
    tu = next(i for i, x in enumerate(permutations(range(1, n + 1))) if list(x) == p)
    return sum(map(_xep_duoc, islice(moi, tu, tu + k)))


bai('voi15n2-c', 5, 'Đếm hoán vị theo thứ tự từ điển, số Catalan', '''
Một hoán vị của các số từ 1 tới N được gọi là dễ xếp nếu có thể sắp xếp nó tăng dần chỉ bằng một ngăn xếp. Cụ thể: lấy lần lượt từng số của hoán vị từ trái sang phải đặt lên đỉnh ngăn xếp. Bất cứ lúc nào cũng được lấy số trên đỉnh ngăn xếp ra để viết tiếp vào dãy kết quả. Cuối cùng dãy kết quả phải là 1, 2, ..., N.
Ví dụ hoán vị 3 1 2 dễ xếp, còn hoán vị 2 3 1 thì không.
Các hoán vị được xếp theo thứ tự từ điển: ở vị trí khác nhau đầu tiên, hoán vị nào có số nhỏ hơn thì đứng trước.
Cho hoán vị P. Xét K hoán vị liên tiếp theo thứ tự từ điển, bắt đầu từ chính P. Hỏi trong đó có bao nhiêu hoán vị dễ xếp?
Vào: dòng đầu là N và K; dòng hai là N số của hoán vị P. Tính từ P trở đi có ít nhất K hoán vị.
Ra: số hoán vị dễ xếp.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ K ≤ 10^9.
''', '''
from math import comb, factorial


def di_tiep(p, buoc):
    """Hoán vị đứng sau p đúng buoc bước theo thứ tự từ điển."""
    n = len(p)
    # Chỉ dai số cuối thay đổi. hang: số thứ tự của phần cuối trong các cách xếp các số đó
    dai = 1
    hang = 0
    while hang + buoc >= factorial(dai):
        dai += 1
        dau = p[n - dai]
        hang += sum(x < dau for x in p[n - dai:]) * factorial(dai - 1)
    hang += buoc
    con = sorted(p[n - dai:])
    moi = p[:n - dai]
    for i in range(dai - 1, -1, -1):
        moi.append(con.pop(hang // factorial(i)))
        hang %= factorial(i)
    return moi


def dem_truoc(p):
    """Số hoán vị dễ xếp đứng trước p, và cho biết p có dễ xếp không."""
    # Mỗi phần tử của ngăn xếp: (số, tích số cách xếp các số còn thiếu nằm ở phía dưới số đó)
    ngan = [(len(p) + 1, 1)]
    can = 1
    tong = 0
    for x in p:
        while ngan[-1][0] == can:
            ngan.pop()
            can += 1
        dinh, tich = ngan[-1]
        # Số tiếp theo phải nhỏ hơn đỉnh ngăn xếp. Có trong số còn thiếu nhỏ hơn đỉnh
        trong = dinh - can
        for a in range(min(trong, x - can)):
            tong += tich * catalan[a] * catalan[trong - 1 - a]
        if x > dinh:
            return tong, False
        ngan.append((x, tich * catalan[dinh - x - 1]))
    return tong, True


n, k = map(int, input().split())
p = list(map(int, input().split()))
catalan = [comb(2 * i, i) // (i + 1) for i in range(n + 1)]
cuoi, cuoi_dep = dem_truoc(di_tiep(p, k - 1))
print(cuoi + cuoi_dep - dem_truoc(p)[0])
''', '''
Đếm trong một đoạn: lấy số hoán vị dễ xếp đứng trước hoặc trùng với hoán vị cuối, trừ đi số hoán vị dễ xếp đứng trước P. Vậy cần hai việc: tìm hoán vị cách P đúng K - 1 bước, và đếm số hoán vị dễ xếp đứng trước một hoán vị cho trước.
Hoán vị cách K - 1 bước: chỉ khoảng 13 số cuối thay đổi vì 13! đã lớn hơn 10^9. Tính số thứ tự của phần cuối rồi cộng thêm K - 1.
Để đếm, đi từ trái sang phải và mô phỏng ngăn xếp. Số đặt tiếp theo luôn phải nhỏ hơn số ở đỉnh. Có m số đứng chờ thì số cách xếp chúng cho dễ xếp là số Catalan thứ m: 1, 1, 2, 5, 14, ... Chọn số đứng thứ a + 1 trong các số nhỏ hơn đỉnh sẽ chia chúng thành hai nhóm độc lập gồm a số và phần còn lại, nên số cách là tích của các số Catalan.
''', ['3 6\n1 2 3', '4 5\n2 1 3 4'], _hv, _hv2,
    an=[('1 1\n1', 'Chỉ có một hoán vị.'), ('5 1\n5 4 3 2 1', 'Hoán vị sau cùng.')],
    lon=[(['200 1000000000\n', A(200, 1, 1)], 'N và K lớn nhất: xét từng hoán vị sẽ quá chậm.'), (['200 987654321\n', A(100, 100, -1), ' ', A(100, 101, 1)], 'Nửa đầu giảm dần.'), (['200 1000000000\n', P(3, 200)], 'Hoán vị ngẫu nhiên.')])
