"""ICPC miền Nam 2023. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from functools import cache
from itertools import combinations, permutations, product
from math import prod

from kit import B, R, X, bai, dong, lam_tron, so


@cache
def _bo_thang(o):
    """Người tới lượt có thắng không, thử mọi nước đi."""
    xa = max(o)
    con = o - {xa}
    return any(not _bo_thang(con | {x}) for x in range(1, xa) if x not in o)


def _bo(r):
    ra = [str(t := r.randint(1, 4))]
    for _ in range(t):
        n = r.randint(1, 4)
        ra += [str(n), ' '.join(map(str, r.sample(range(1, 11), n)))]
    return '\n'.join(ra)


bai('icpc23mn-a', 5, 'Trò chơi, xét thế thua', '''
Chuồng bò có 10^9 ngăn xếp thành một hàng, đánh số từ 1. Mỗi ngăn chứa nhiều nhất một con bò. Có N con bò, con thứ i đang ở ngăn A_i.
Hiếu và RR chơi một trò chơi, thay phiên nhau đi, Hiếu đi trước. Mỗi lượt phải lấy con bò ở ngăn có số lớn nhất và chuyển nó tới một ngăn trống có số nhỏ hơn. Ai không đi được nữa thì thua (lúc đó đàn bò đã ở kín các ngăn từ 1 đến N).
Cả hai đều chơi hay nhất có thể. Ai thắng?
Vào: dòng đầu là số ván T. Mỗi ván gồm hai dòng: dòng đầu là số N, dòng sau gồm N số A_i khác nhau.
Ra: với mỗi ván, in Hieu hoặc RR, là tên người thắng.
Giới hạn: 1 ≤ T ≤ 100, 1 ≤ N ≤ 10000, tổng các số N không quá 20000, 1 ≤ A_i ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    a = sorted(map(int, input().split()))
    ke = a[-2] if n > 1 else 0  # con bò xa thứ nhì, coi như ở ngăn 0 nếu chỉ có một con
    trong = a[-1] - n  # số ngăn trống bên trái con bò xa nhất
    if a[-1] - ke == 1 and trong % 2 == 0:
        print('RR')
    else:
        print('Hieu')
''', '''
Hãy viết chương trình thử mọi nước đi với N nhỏ và vị trí nhỏ, rồi xem những thế nào là thế thua. Thế thua là thế mà mọi nước đi đều dẫn tới thế thắng của đối thủ.
Đặt E là số ngăn trống bên trái con bò xa nhất. Khi E = 0 thì không đi được, người tới lượt thua.
Nếu con bò xa nhất không đứng sát con xa thứ nhì thì có thêm lựa chọn: chuyển nó tới ngay sát con xa thứ nhì, hoặc chui vào một chỗ trống ở phía trong. Nhờ đó luôn chọn được tính chẵn lẻ có lợi cho mình.
Kết quả: thế thua là khi hai con bò xa nhất đứng sát nhau và E là số chẵn (kể cả E = 0). Nếu chỉ có một con bò thì coi như có con thứ hai ở ngăn số 0.
''', ['3\n2\n2 5\n3\n4 1 5\n2\n1 2', '1\n1\n7'], _bo, lambda t: ['Hieu' if _bo_thang(frozenset(a)) else 'RR' for a in dong(t)[2::2]],
    an=[('2\n1\n1\n1\n2', 'Chỉ có một con bò.'), ('3\n2\n3 4\n2\n4 5\n3\n1 4 5', 'Hai con bò xa nhất đứng sát nhau.')],
    lon=[(['1\n10000\n', ' '.join(str(i * 7919 % 99991 + 1) for i in range(9999)), ' 1000000000'], 'N và A_i lớn nhất.'), (['100\n', '\n'.join(f"200\n{' '.join(map(str, range(i, i + 200)))}" for i in range(1, 101))], 'T lớn nhất, tổng các số N đúng bằng 20000.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})

bai('icpc23mn-b', 4, 'Tham lam, phân tích thành chữ số', """
Cửa hàng có 10 loại hoa đánh số từ 0 đến 9, loại nào cũng có rất nhiều. Phước muốn mua một bó gồm đúng K bông hoa xếp thành hàng, sao cho tích các số trên những bông hoa đúng bằng N.
Giá của bó hoa là số tạo thành khi viết liền các số trên những bông hoa từ trái sang phải. Ví dụ hoa số 8 rồi tới hoa số 3 thì giá là 83, còn hoa số 3 rồi tới hoa số 8 thì giá là 38.
Tìm giá rẻ nhất.
Vào: một dòng gồm hai số N và K.
Ra: giá rẻ nhất, hoặc -1 nếu không có bó hoa nào như vậy.
Giới hạn: 1 ≤ N ≤ 10^9, 1 ≤ K ≤ 2000.
""", """
n, k = map(int, input().split())
hoa = []
for c in range(9, 1, -1):
    while n % c == 0:
        n //= c
        hoa.append(c)
if n > 1 or len(hoa) > k:
    print(-1)
else:
    # Chỗ còn thiếu dùng hoa số 1, đặt lên đầu
    hoa += [1] * (k - len(hoa))
    print(*reversed(hoa), sep='')
""", """
N lớn hơn 0 nên không dùng được hoa số 0. Hoa số 1 không làm đổi tích, dùng để thêm cho đủ K bông.
Hai giá có cùng số chữ số thì so sánh từ chữ số đầu tiên. Vậy cần nhiều số 1 ở đầu nhất có thể, nghĩa là các hoa khác 1 phải ít nhất.
Muốn ít hoa thì dùng các số lớn: thử chia N cho 9 tới khi không chia hết nữa, rồi tới 8, 7, ..., 2. Cách này cũng làm cho chữ số nhỏ nhất trong các hoa khác 1 càng nhỏ càng tốt.
Sau khi chia mà N còn lớn hơn 1 thì N có ước nguyên tố lớn hơn 7, không có cách nào. Cuối cùng xếp các chữ số tăng dần.
""", ['24 3', '55 4'], lambda r: f"{r.choice([r.randint(1, 40), 2 ** r.randint(0, 6) * 3 ** r.randint(0, 3) * r.choice([1, 1, 5, 7])])} {r.randint(1, 4)}",
    lambda t: (lambda n, k: next((''.join(map(str, c)) for c in product(range(1, 10), repeat=k) if prod(c) == n), -1))(*so(t)),
    an=[('1 1', 'N bằng 1.'), ('7 1', 'Chỉ có một bông hoa.'), ('72 1', 'Một bông hoa là không đủ.'), ('36 2', 'Có hai cách viết bằng hai chữ số.')],
    lon=[('1000000000 2000', 'N và K lớn nhất.'), ('536870912 10', 'N là lũy thừa của 2, vừa đủ số bông.'), ('536870912 9', 'N là lũy thừa của 2, thiếu một bông.'), ('999999937 2000', 'N là số nguyên tố.')])


def _khoi2(t):
    (n, _), *d = dong(t)
    o = set()
    for x, y, z in d:
        o |= {(i if x == 0 else x, i if y == 0 else y, i if z == 0 else z) for i in range(n)}
    return len(o)


def _khoi(r):
    n = r.randint(2, 5)
    moi = [c for c in product(range(n), repeat=3) if c.count(0) == 1]
    k = r.randint(1, min(len(moi), r.choice([4, 14])))
    return '\n'.join([f'{n} {k}', *(' '.join(map(str, c)) for c in r.sample(moi, k))])


def _khoi3(ds):
    return '\n'.join(' '.join(map(str, c)) for c in ds)


bai('icpc23mn-c', 5, 'Nguyên lý bù trừ, đếm bằng tập hợp', """
Một khối lập phương lớn được ghép từ N x N x N khối nhỏ. Mỗi khối nhỏ có tọa độ (x, y, z), mỗi tọa độ từ 0 đến N - 1.
Người ta khoan K mũi. Mỗi mũi khoan bắt đầu ở một khối nhỏ có đúng một tọa độ bằng 0, khoan thẳng theo hướng của tọa độ bằng 0 đó và xuyên qua cả khối lớn. Ví dụ mũi khoan ở (2, 1, 0) đi qua các khối (2, 1, 0), (2, 1, 1), (2, 1, 2), ..., (2, 1, N - 1).
Hỏi có bao nhiêu khối nhỏ bị ít nhất một mũi khoan đi qua?
Vào: dòng đầu là N và K; K dòng tiếp theo, mỗi dòng gồm ba số x, y, z là chỗ bắt đầu của một mũi khoan. Các chỗ này đều khác nhau.
Ra: số khối nhỏ bị khoan qua.
Giới hạn: 2 ≤ N ≤ 10^9, 1 ≤ K ≤ 3000.
""", """
from collections import defaultdict

n, k = map(int, input().split())
# Ví dụ x_y[x] là tập các y mà có mũi khoan ở (x, y, 0)
x_y, y_x = defaultdict(set), defaultdict(set)
x_z, z_x = defaultdict(set), defaultdict(set)
y_z, z_y = defaultdict(set), defaultdict(set)
for _ in range(k):
    x, y, z = map(int, input().split())
    if z == 0:
        x_y[x].add(y)
        y_x[y].add(x)
    elif y == 0:
        x_z[x].add(z)
        z_x[z].add(x)
    else:
        y_z[y].add(z)
        z_y[z].add(y)

tong = k * n
# Trừ các khối có hai mũi khoan khác hướng cùng đi qua
for a, b in ((x_y, x_z), (y_x, y_z), (z_x, z_y)):
    for c in a:
        tong -= len(a[c]) * len(b[c])
# Khối có đủ ba hướng: vừa được đếm ba lần, vừa bị trừ ba lần
for x in x_y:
    for y in x_y[x]:
        tong += len(x_z[x] & y_z[y])
print(tong)
""", """
Mỗi mũi khoan đi qua đúng N khối nhỏ. Hai mũi khoan cùng hướng không bao giờ gặp nhau, chỉ các mũi khác hướng mới có khối chung.
Dùng nguyên lý bù trừ: lấy K x N, trừ số khối có hai hướng khoan qua, rồi cộng lại số khối có đủ ba hướng khoan qua.
Mũi khoan ở (x, y, 0) và mũi khoan ở (x, 0, z) gặp nhau tại khối (x, y, z). Vậy với mỗi x, số chỗ gặp nhau bằng số mũi loại thứ nhất có tọa độ x nhân với số mũi loại thứ hai có tọa độ x. Hai cặp hướng còn lại cũng vậy.
Khối (x, y, z) có đủ ba hướng khi có cả ba mũi (x, y, 0), (x, 0, z) và (0, y, z). Với mỗi mũi (x, y, 0), đếm số z chung của hai tập hợp, Python tính phần chung này rất nhanh.
""", ['4 4\n3 1 0\n3 0 2\n0 1 2\n0 2 2', '2 2\n1 1 0\n0 1 1'], _khoi, _khoi2,
    an=[('5 1\n4 0 3', 'Chỉ có một mũi khoan.'), ('2 3\n1 1 0\n1 0 1\n0 1 1', 'Ba mũi khoan gặp nhau tại một khối.'), ('9 3\n1 2 0\n3 0 4\n0 5 6', 'Không có mũi khoan nào gặp nhau.')],
    lon=[(['1000000000 3000\n', _khoi3([(x, y, 0) for x in range(1, 41) for y in range(1, 26)] + [(x, 0, z) for x in range(1, 51) for z in range(1, 21)] + [(0, y, z) for y in range(1, 41) for z in range(1, 26)])], 'N và K lớn nhất, rất nhiều mũi khoan gặp nhau.'), (['1000000000 3000\n', _khoi3([(7, y * 331, 0) for y in range(1, 1501)] + [(7, 0, z * 17) for z in range(1, 1500)] + [(0, 331, 17)])], 'Nhiều mũi khoan có cùng tọa độ x.')],
    ngoai=('x', 'y', 'z'))


def _robot2(t):
    d = dong(t)
    loai, n = d[0][0], d[1][0]
    b = d[2:]
    tot = [None]

    def di(i, j, qua, nho, yeu):
        qua = qua | {(i, j)}
        nho = min(nho, b[i][j])
        yeu += loai == 1 and b[i][j] < d[1][1]
        if (i, j) == (n - 1, n - 1):
            kq = yeu if loai == 1 else -nho
            tot[0] = kq if tot[0] is None else min(tot[0], kq)
            return
        for x, y in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= x < n and 0 <= y < n and (x, y) not in qua:
                di(x, y, qua, nho, yeu)
    di(0, 0, frozenset(), 10 ** 9, 0)
    return abs(tot[0])


def _robot(r):
    loai, n = r.randint(1, 2), r.randint(1, 4)
    hi = r.choice([4, 9])
    return '\n'.join([str(loai), f'{n} {r.randint(1, hi + 1)}' if loai == 1 else str(n), *(' '.join(str(r.randint(1, hi)) for _ in range(n)) for _ in range(n))])


bai('icpc23mn-d', 5, 'Tìm đường 0-1, tìm kiếm nhị phân', """
Một vùng đất là bảng N x N ô. Ô ở hàng i, cột j chịu được sức nặng A_ij. Robot đi từ ô góc trên bên trái tới ô góc dưới bên phải, mỗi bước sang một ô chung cạnh. Với robot nặng G, ô chịu được ít hơn G là ô nguy hiểm.
Hãy giải một trong hai bài toán:
Bài toán 1: cho biết G, tìm đường đi qua ít ô nguy hiểm nhất và in số ô nguy hiểm trên đường đó, tính cả ô đầu và ô cuối.
Bài toán 2: tìm G lớn nhất để robot có đường đi không qua ô nguy hiểm nào.
Vào: dòng đầu là số 1 hoặc 2, cho biết cần giải bài toán nào. Với bài toán 1, dòng hai gồm N và G; với bài toán 2, dòng hai chỉ có số N. N dòng tiếp theo, mỗi dòng gồm N số của bảng A.
Ra: một số là kết quả của bài toán.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ G ≤ 10000, 1 ≤ A_ij ≤ 10000.
""", """
from collections import deque

loai = int(input())
n, *con = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]

def it_nhat(g):
    \"\"\"Số ô nguy hiểm ít nhất phải đi qua khi robot nặng g.\"\"\"
    tot = [[n * n] * n for _ in range(n)]
    tot[0][0] = int(a[0][0] < g)
    hang = deque([(0, 0)])
    while hang:
        i, j = hang.popleft()
        for x, y in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= x < n and 0 <= y < n:
                moi = tot[i][j] + (a[x][y] < g)
                if moi < tot[x][y]:
                    tot[x][y] = moi
                    # Ô an toàn được xét trước, ô nguy hiểm để sau
                    if a[x][y] < g:
                        hang.append((x, y))
                    else:
                        hang.appendleft((x, y))
    return tot[-1][-1]

if loai == 1:
    print(it_nhat(con[0]))
else:
    thap, cao = 1, 10000
    while thap < cao:
        giua = (thap + cao + 1) // 2
        if it_nhat(giua) == 0:
            thap = giua
        else:
            cao = giua - 1
    print(thap)
""", """
Bài toán 1 là tìm đường đi ngắn nhất, trong đó bước vào ô nguy hiểm tốn 1, bước vào ô an toàn tốn 0.
Khi chi phí mỗi bước chỉ là 0 hoặc 1, dùng hàng đợi hai đầu: bước tốn 0 thì thêm ô mới vào đầu hàng, bước tốn 1 thì thêm vào cuối hàng. Nhờ vậy các ô luôn được xét theo chi phí tăng dần.
Bài toán 2 dùng lại bài toán 1: robot nặng G đi được an toàn khi số ô nguy hiểm ít nhất bằng 0.
Robot càng nặng thì càng khó đi, nên tìm G lớn nhất bằng tìm kiếm nhị phân. Với G = 1 thì không có ô nào nguy hiểm.
""", ['1\n3 5\n5 9 2\n1 3 8\n7 7 6', '2\n3\n5 9 2\n1 3 8\n7 7 6'], _robot, _robot2,
    an=[('1\n1 10000\n9999', 'Bảng chỉ có một ô nguy hiểm.'), ('1\n2 1\n1 1\n1 1', 'Robot nhẹ nhất không gặp ô nguy hiểm nào.'), ('2\n1\n8', 'Bảng chỉ có một ô.'), ('1\n3 5\n9 1 9\n9 1 9\n9 9 9', 'Có đường đi hoàn toàn an toàn.'), ('2\n4\n9 9 9 9\n1 1 1 9\n9 9 9 9\n9 1 1 7', 'Đường đi phải vòng ngược lại.')],
    lon=[(['1\n50 6000\n', B(3, 50, 50, 1, 9999)], 'N lớn nhất với bài toán 1.'), (['2\n50\n', B(4, 50, 50, 5000, 10000)], 'N lớn nhất với bài toán 2.'), (['2\n50\n', X(50, ' '.join(['10000'] * 50), '\n')], 'Mọi ô đều chịu được 10000.')],
    ten={'G': '[x[1] for x in dong[1:2] if dong[0][0] == 1]', 'A': '[y for x in dong[2:] for y in x]', 'N': 'dong[1][0]'}, ngoai=('i', 'j'))


@cache
def _bang_hv(n):
    ra = []
    for tren in combinations(range(1, 2 * n + 1), n):
        duoi = [x for x in range(1, 2 * n + 1) if x not in tren]
        if all(a < b for a, b in zip(tren, duoi)):
            ra.append([*tren, *duoi])
    return sorted(ra)


def _hv(r):
    ra = [str(t := r.randint(1, 4))]
    for _ in range(t):
        n = r.randint(1, 5)
        k = r.randint(1, len(_bang_hv(n)))
        ra.append(f'1 {n} {k}' if r.random() < 0.5 else ' '.join(map(str, [2, n, *_bang_hv(n)[k - 1]])))
    return '\n'.join(ra)


bai('icpc23mn-e', 5, 'Đếm để tìm phần tử thứ K, dãy ngoặc', """
Xét các hoán vị của 2 x N số từ 1 đến 2 x N: A_1, A_2, ..., A_2N, thỏa mãn cả ba điều kiện:
N số đầu xếp tăng dần.
N số sau xếp tăng dần.
Với mọi i từ 1 đến N, A_i < A_(N + i).
Xếp tất cả các hoán vị này theo thứ tự từ điển (so sánh số đầu tiên trước, nếu bằng nhau thì so sánh số tiếp theo) rồi đánh số từ 1. Hãy trả lời T câu hỏi thuộc hai loại:
1 N K: tìm hoán vị thứ K. Luôn có hoán vị này.
2 N rồi tới 2 x N số của một hoán vị: hoán vị này đứng thứ mấy?
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng là một câu hỏi.
Ra: với mỗi câu hỏi, in kết quả trên một dòng.
Giới hạn: 1 ≤ T ≤ 10, 1 ≤ N ≤ 50, 1 ≤ K ≤ 10^18.
""", """
from math import comb

def cach(tren, duoi):
    \"\"\"Số cách xếp nốt khi nửa đầu còn thiếu tren số, nửa sau còn thiếu duoi số.\"\"\"
    if tren < 0:
        return 0
    return comb(tren + duoi, tren) * (duoi - tren + 1) // (duoi + 1)

t = int(input())
for _ in range(t):
    loai, n, *so = map(int, input().split())
    tren = duoi = n
    if loai == 1:
        k = so[0]
        dau, sau = [], []
        for x in range(1, 2 * n + 1):
            # Thử xếp x vào nửa đầu trước vì như vậy có thứ tự nhỏ hơn
            c = cach(tren - 1, duoi)
            if k <= c:
                dau.append(x)
                tren -= 1
            else:
                k -= c
                sau.append(x)
                duoi -= 1
        print(*dau, *sau)
    else:
        dau = set(so[:n])
        thu = 1
        for x in range(1, 2 * n + 1):
            if x in dau:
                tren -= 1
            else:
                thu += cach(tren - 1, duoi)
                duoi -= 1
        print(thu)
""", """
Chỉ cần biết những số nào thuộc nửa đầu là biết cả hoán vị. Xét lần lượt các số 1, 2, 3, ..., mỗi số được xếp vào nửa đầu hoặc nửa sau.
Điều kiện A_i < A_(N + i) nghĩa là lúc nào số lượng ở nửa sau cũng không vượt quá số lượng ở nửa đầu. Giống như một dãy ngoặc đúng: nửa đầu là ngoặc mở, nửa sau là ngoặc đóng.
Nếu hai hoán vị khác nhau lần đầu ở số x thì hoán vị nào xếp x vào nửa đầu sẽ đứng trước.
Số cách xếp nốt khi còn thiếu a số ở nửa đầu và b số ở nửa sau (a không quá b) là C(a + b, a) x (b - a + 1) / (b + 1). Nhờ đó, ở mỗi số x biết ngay có bao nhiêu hoán vị đứng trước để chọn hoặc để cộng dồn.
""", ['3\n1 2 2\n2 3 1 2 4 3 5 6\n1 4 9', '1\n2 1 1 2'], _hv, lambda t: [' '.join(map(str, _bang_hv(d[1])[d[2] - 1])) if d[0] == 1 else _bang_hv(d[1]).index(d[2:]) + 1 for d in dong(t)[1:]],
    an=[('2\n1 1 1\n1 5 42', 'Hoán vị cuối cùng.'), ('2\n2 4 1 3 5 7 2 4 6 8\n2 4 1 2 3 4 5 6 7 8', 'Hoán vị cuối cùng và hoán vị đầu tiên.')],
    lon=[('10\n1 50 1000000000000000000\n1 50 1\n1 49 123456789012345678\n1 34 812944042149730764\n1 50 987654321987654321\n' + '\n'.join(' '.join(map(str, [2, 50, *[i + 1 if i < b else 2 * i - b + 1 for i in range(50)], *sorted(set(range(1, 101)) - {i + 1 if i < b else 2 * i - b + 1 for i in range(50)})])) for b in (1, 7, 20, 49, 50)), 'T, N và K lớn nhất.')],
    ten={'N': '[x[1] for x in dong[1:]]', 'K': '[x[2] for x in dong[1:] if x[0] == 1]'}, ngoai=('A', 'i'))


def _luy2(t):
    n, k = so(t)
    a, b, tong = 0, 1, 0
    for _ in range(n):
        tong += b ** k
        a, b = b, a + b
    return tong % 998244353


bai('icpc23mn-f', 5, 'Dãy Fibonacci, công thức tổng quát', """
Dãy Fibonacci được định nghĩa: F(1) = 1, F(2) = 1, và F(i) = F(i - 1) + F(i - 2) với mọi i từ 3 trở đi.
Cho hai số N và K. Hãy tính tổng F(1)^K + F(2)^K + ... + F(N)^K, trong đó F(i)^K là F(i) mũ K.
Vào: một dòng gồm hai số N và K.
Ra: số dư khi chia tổng cho 998244353.
Giới hạn: 1 ≤ N ≤ 10^18, 1 ≤ K ≤ 3000.
""", """
MOD = 998244353

def nhan(u, v):
    \"\"\"Tích hai số dạng a + b * căn 5, mỗi số viết thành cặp (a, b).\"\"\"
    return (u[0] * v[0] + 5 * u[1] * v[1]) % MOD, (u[0] * v[1] + u[1] * v[0]) % MOD

def mu(u, e):
    kq = (1, 0)
    while e:
        if e & 1:
            kq = nhan(kq, u)
        u = nhan(u, u)
        e >>= 1
    return kq

def nghich_dao(u):
    a, b = u
    c = pow(a * a - 5 * b * b, -1, MOD)
    return a * c % MOD, -b * c % MOD

n, k = map(int, input().split())
nua = pow(2, -1, MOD)
p = (nua, nua)             # (1 + căn 5) / 2
q = (nua, MOD - nua)       # (1 - căn 5) / 2
ti = nhan(q, nghich_dao(p))
ti_n = mu(ti, n)

r = mu(p, k)
r_n = mu(r, n)
to_hop = 1
tong = 0, 0
for j in range(k + 1):
    # Số hạng thứ j: tổng của r + r^2 + ... + r^n, với r = p^(k - j) * q^j
    if r == (1, 0):
        x = n, 0
    else:
        tu = nhan(r, (r_n[0] - 1, r_n[1]))
        x = nhan(tu, nghich_dao((r[0] - 1, r[1])))
    he_so = to_hop * (-1) ** j
    tong = (tong[0] + he_so * x[0]) % MOD, (tong[1] + he_so * x[1]) % MOD
    r = nhan(r, ti)
    r_n = nhan(r_n, ti_n)
    to_hop = to_hop * (k - j) // (j + 1)
print(nhan(tong, nghich_dao(mu((0, 1), k)))[0])
""", """
Số Fibonacci có công thức F(i) = (p^i - q^i) / căn 5, với p = (1 + căn 5) / 2 và q = (1 - căn 5) / 2.
Lũy thừa bậc K của hiệu này khai triển được theo nhị thức Newton thành K + 1 số hạng, mỗi số hạng có dạng hệ số nhân r^i, với r = p^(K - j) x q^j.
Cộng theo i từ 1 đến N thì mỗi số hạng thành tổng của một cấp số nhân: r x (r^N - 1) / (r - 1). Nếu r = 1 thì tổng bằng N.
Căn 5 không phải là số nguyên, nhưng không cần tính ra số thập phân: viết mọi số dưới dạng a + b x căn 5 và chỉ lưu cặp (a, b) theo số dư. Nhân hai số như vậy vẫn được số cùng dạng, chia thì nhân cả tử và mẫu với a - b x căn 5.
""", ['4 3', '10 1'], lambda r: f'{r.randint(1, 30)} {r.randint(1, 12)}', _luy2,
    an=[('1 1', 'Hai số nhỏ nhất.'), ('6 4', 'K chia hết cho 4.'), ('100 2', 'Tổng các bình phương.')],
    lon=[('1000000000000000000 3000', 'N và K lớn nhất.'), ('998244353998244353 2999', 'K lẻ.'), ('1000000000000000000 1', 'K nhỏ nhất.')])


def _bong2(t):
    n = int(t)
    tong = 0
    ds = list(combinations(range(2 * n), n))
    for quang in ds:
        trong = [x for x in range(2 * n) if x not in quang]
        # quang tăng dần: quả mạnh nhất ở khung thành N
        tong += min(sum(i + 1 for i in range(n) if quang[i] > b[i]) for b in permutations(trong))
    return lam_tron(Fraction(tong, len(ds)), 6)


bai('icpc23mn-g', 5, 'Kỳ vọng, đếm đường đi trên lưới', """
Quang và Trọng thi sút bóng. Mỗi bạn được phát ngẫu nhiên N quả bóng, trọng lượng của mỗi quả là một số thực ngẫu nhiên, nên coi như không có hai quả nào nặng bằng nhau. Sân có N khung thành đánh số từ 1 đến N.
Quang sút trước, mỗi khung thành một quả, theo thứ tự tùy chọn. Trọng nhìn thấy bóng của Quang ở từng khung thành, sau đó cũng sút mỗi khung thành một quả.
Ở khung thành thứ i, bạn nào có quả bóng nặng hơn thì được i điểm.
Trọng luôn chọn cách sút để mình được nhiều điểm nhất. Quang không biết bóng của Trọng, chỉ biết mọi quả bóng đều ngẫu nhiên, và chọn cách sút để số điểm trung bình của mình lớn nhất. Cách tốt nhất của Quang là sút quả càng nặng vào khung thành có số càng lớn.
Tính số điểm trung bình (giá trị kỳ vọng) của Quang.
Vào: một dòng là số N.
Ra: số điểm trung bình, viết với đúng 6 chữ số sau dấu chấm.
Giới hạn: 1 ≤ N ≤ 100.
""", """
from math import comb

n = int(input())
# duong[j][b]: số cách xếp j quả của Quang và b quả của Trọng thành hàng
# sao cho đếm từ đầu hàng tới chỗ nào, bóng của Quang cũng nhiều hơn
duong = [[0] * (n + 1) for _ in range(n + 1)]
duong[1][0] = 1
for j in range(1, n + 1):
    for b in range(j):
        if j + b > 1:
            duong[j][b] = duong[j - 1][b] + duong[j][b - 1] * (b > 0)

tong = 0
for j in range(1, n + 1):
    for b in range(j):
        # Quả nặng thứ j của Quang thắng, có b quả của Trọng nặng hơn nó
        tong += (n - j + 1) * duong[j][b] * comb(2 * n - j - b, n - j)
print(f'{tong / comb(2 * n, n):.6f}')
""", """
Xếp 2 x N quả bóng từ nặng tới nhẹ, chỉ quan tâm quả nào của ai. Mọi cách xếp đều có khả năng như nhau, có C(2N, N) cách.
Trọng nên chơi thế nào? Xét các quả của Quang từ nặng tới nhẹ, tức là từ khung thành nhiều điểm nhất. Nếu Trọng còn một quả nặng hơn chưa dùng thì dùng nó để thắng. Vậy Quang chỉ thắng ở những quả mà mọi quả nặng hơn nó của Trọng đều đã dùng hết.
Quả nặng thứ j của Quang thắng khi đi ngược từ nó lên đầu hàng, tới chỗ nào thì số quả của Quang (tính cả nó) cũng nhiều hơn số quả của Trọng.
Gọi duong[j][b] là số cách xếp j quả của Quang và b quả của Trọng như vậy, tính bằng cách bỏ đi quả cuối cùng. Phần nhẹ hơn xếp tùy ý, có C(2N - j - b, N - j) cách. Nhân với số điểm N - j + 1, cộng lại rồi chia cho C(2N, N).
""", ['3', '4'], lambda r: str(r.randint(1, 5)), _bong2,
    an=[('1', 'Mỗi bạn chỉ có một quả bóng.'), ('2', 'Mỗi bạn có hai quả bóng.'), ('5', 'Mỗi bạn có năm quả bóng.')], lon=[('100', 'N lớn nhất.'), ('57', 'N khá lớn.')], ngoai=('i',))

bai('icpc23mn-h', 4, 'Duyệt các ước', """
Hải nghĩ ra một số nguyên dương N rồi cho Harry biết bốn số:
A là một ước của N.
B không phải là ước của N.
C là một bội của N.
D không phải là bội của N.
Hãy giúp Harry tìm số N nhỏ nhất phù hợp với cả bốn điều trên.
Vào: một dòng gồm bốn số A, B, C và D.
Ra: số N nhỏ nhất, hoặc -1 nếu không có số nào phù hợp.
Giới hạn: 1 ≤ A, B, C, D ≤ 10^9.
""", """
a, b, c, d = map(int, input().split())
uoc = set()
i = 1
while i * i <= c:
    if c % i == 0:
        uoc |= {i, c // i}
    i += 1
hop = [n for n in uoc if n % a == 0 and n % b != 0 and d % n != 0]
print(min(hop, default=-1))
""", """
C là bội của N nghĩa là N là một ước của C. Một số không quá 10^9 có nhiều nhất 1344 ước nên thử hết được.
Để tìm các ước của C, chỉ cần thử i tới căn bậc hai của C: nếu C chia hết cho i thì i và C // i đều là ước. Chỉ khoảng 31623 bước.
Với mỗi ước n của C, kiểm tra ba điều còn lại: n chia hết cho A, n không chia hết cho B, và D không chia hết cho n.
Lấy số nhỏ nhất. Không có số nào thì in -1.
""", ['3 9 36 24', '5 2 40 15'], lambda r: f"{r.choice([1, 2, 3, r.randint(1, 12)])} {r.randint(1, 15)} {r.choice([12, 24, 36, 60, 72, 120, r.randint(1, 90)])} {r.randint(1, 60)}",
    lambda t: (lambda a, b, c, d: next((n for n in range(1, c + 1) if n % a == 0 and n % b and c % n == 0 and d % n), -1))(*so(t)),
    an=[('1 1 10 7', 'Số 1 là ước của mọi số.'), ('1 2 1 5', 'C bằng 1.'), ('7 14 49 7', 'N là bình phương của 7.'), ('2 5 12 1', 'Mọi số lớn hơn 1 đều không là ước của D.')],
    lon=[('1 1000000000 1000000000 1000000000', 'Các số lớn nhất.'), ('5 25 1000000000 390625', 'C lớn nhất.'), ('1000000000 7 1000000000 9', 'N bằng C.'), ('1 3 999999937 999999936', 'C là số nguyên tố.')])

bai('icpc23mn-i', 5, 'Đếm tập con theo tổng', """
Một bó gồm N que, que thứ i dài L_i. Chọn ra từ ba que trở lên. Các que được chọn ghép được thành một đa giác khi que dài nhất ngắn hơn tổng độ dài của những que còn lại.
Hỏi có bao nhiêu cách chọn que để ghép được đa giác? Hai cách khác nhau nếu có một que được dùng ở cách này mà không được dùng ở cách kia, kể cả khi có que dài bằng nhau.
Vào: dòng đầu là số N; dòng hai gồm N số L_i.
Ra: số dư khi chia số cách chọn cho 1000000007.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ L_i ≤ 1000.
""", """
MOD = 10 ** 9 + 7
LON = 1000
n = int(input())
l = sorted(map(int, input().split()))
# dem[s]: số cách chọn trong các que đã xét để tổng đúng bằng s
dem = [1] + [0] * LON
tat_ca = 1
kq = 0
for x in l:
    # Que x là que dài nhất: bỏ những cách mà các que còn lại có tổng không quá x
    kq += tat_ca - sum(dem[:x + 1])
    dem = dem[:x] + [(p + q) % MOD for p, q in zip(dem[x:], dem)]
    tat_ca = tat_ca * 2 % MOD
print(kq % MOD)
""", """
Sắp xếp các que tăng dần. Mỗi cách chọn được xếp vào nhóm theo que đứng cuối cùng (que dài nhất) của nó.
Nếu que dài nhất là que thứ i thì các que còn lại chọn trong những que đứng trước, có 2 mũ (i - 1) cách. Cách chọn hợp lệ khi tổng các que còn lại lớn hơn L_i.
Đếm phần không hợp lệ dễ hơn: tổng không quá L_i, tức là không quá 1000. Gọi dem[s] là số cách chọn trong các que đã xét để có tổng bằng s.
Khi thêm que dài x, cập nhật dem[s] bằng dem[s] + dem[s - x]. Không cần kiểm tra điều kiện ít nhất ba que: que còn lại nào cũng không dài hơn que dài nhất, nên muốn có tổng lớn hơn thì phải có ít nhất hai que.
""", ['4\n3 3 5 9', '3\n1 2 3'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, r.choice([4, 15]))) for _ in range(n))}",
    lambda t: (lambda a: sum(2 * max(c) < sum(c) for k in range(3, len(a) + 1) for c in combinations(a, k)) % 1000000007)(so(t)[1:]),
    an=[('1\n5', 'Chỉ có một que.'), ('2\n4 4', 'Hai que không ghép được.'), ('5\n7 7 7 7 7', 'Mọi que dài bằng nhau.'), ('6\n1 2 4 8 16 32', 'Que nào cũng dài hơn tổng các que ngắn hơn.')],
    lon=[(['500\n', R(3, 499, 1, 1000), ' 1000'], 'N lớn nhất.'), (['500\n', X(500, '1', ' ')], 'Mọi que đều ngắn nhất.')], ten={'L': 'dong[1]'})


def _day(r):
    return '\n'.join([str(t := r.randint(1, 3)), *(f'{r.randint(1, 5)} {r.randint(1, 12)} {r.randint(2, 9)}' for _ in range(t))])


bai('icpc23mn-j', 5, 'Biến đổi tổng, công thức truy hồi', """
Cho ba số K, N và R. Dãy số A có công thức A_i = i^K x R^i (i mũ K nhân với R mũ i).
Hãy tính tổng A_1 + A_2 + ... + A_N.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm K, N và R.
Ra: với mỗi câu hỏi, in số dư khi chia tổng cho 1000000007.
Giới hạn: 1 ≤ T ≤ 10, 1 ≤ K ≤ 200, 1 ≤ N ≤ 10^15, 2 ≤ R ≤ 10^9.
""", """
MOD = 10 ** 9 + 7
t = int(input())
for _ in range(t):
    k, n, r = map(int, input().split())
    chia = pow(r - 1, -1, MOD)
    cuoi = pow(r, n + 1, MOD)
    # s[j]: tổng của i^j * r^i với i từ 1 đến n
    s = [(cuoi - r) * chia % MOD]
    he_so = [1]  # các hệ số khi khai triển (x - 1) mũ j
    n_mu = 1
    for j in range(1, k + 1):
        n_mu = n_mu * n % MOD
        he_so = [(a - b) % MOD for a, b in zip([0, *he_so], [*he_so, 0])]
        # (r - 1) * s[j] = n^j * r^(n + 1) + các tổng có số mũ nhỏ hơn
        s.append((n_mu * cuoi + sum(a * b for a, b in zip(he_so, s))) * chia % MOD)
    print(s[k])
""", """
Gọi S_j là tổng của i^j x R^i với i từ 1 đến N. S_0 là tổng cấp số nhân, tính được ngay.
Nhân S_j với R thì số mũ của R tăng thêm 1. Viết lại theo số mũ mới: R x S_j là tổng của (i - 1)^j x R^i với i từ 1 đến N, cộng thêm N^j x R^(N + 1).
Khai triển (i - 1)^j thành i^j cộng với các lũy thừa nhỏ hơn của i, có hệ số là các số tổ hợp với dấu xen kẽ. Số hạng i^j cho lại đúng S_j.
Chuyển vế: (R - 1) x S_j bằng N^j x R^(N + 1) cộng với tổng của hệ số nhân S_0, S_1, ..., S_(j - 1). Tính lần lượt từ S_1 tới S_K, mỗi bước chia cho R - 1 bằng nghịch đảo theo số chia.
""", ['3\n2 3 2\n1 5 3\n4 1 7', '1\n1 1 2'], _day, lambda t: [sum(i ** k * r ** i for i in range(1, n + 1)) % 1000000007 for k, n, r in dong(t)[1:]],
    an=[('2\n3 40 1000000000\n5 30 10', 'R lớn nhất.'), ('1\n6 100 2', 'R nhỏ nhất.')],
    lon=[('10\n200 1000000000000000 1000000000\n' + '\n'.join(f'{200 - i} {10 ** 15 - i * 7919} {2 + i * 111111111}' for i in range(9)), 'K, N và T lớn nhất.')],
    ten={'K': '[x[0] for x in dong[1:]]', 'N': '[x[1] for x in dong[1:]]', 'R': '[x[2] for x in dong[1:]]'}, ngoai=('A', 'i'))

bai('icpc23mn-k', 4, 'Quy hoạch động hai phía', """
Leo có N cột đá đứng sát nhau thành một hàng, cột thứ i cao A_i. Leo gọt bớt đá từ trên xuống ở từng cột (không gọt cũng được, gọt hết cũng được) để các cột còn lại tạo thành một hình tam giác cân.
Tam giác cân có chiều cao H gồm 2 x H - 1 cột liền nhau, có chiều cao lần lượt là 1, 2, 3, ..., H - 1, H, H - 1, ..., 3, 2, 1. Các cột khác bị gọt hết.
Tìm chiều cao lớn nhất của tam giác.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số H lớn nhất.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ A_i ≤ N.
""", """
n = int(input())
a = list(map(int, input().split()))

def bac_thang(cot):
    \"\"\"Với mỗi cột, chiều cao lớn nhất của bậc thang 1, 2, 3, ... kết thúc ở cột đó.\"\"\"
    kq = []
    cao = 0
    for x in cot:
        cao = min(cao + 1, x)
        kq.append(cao)
    return kq

trai = bac_thang(a)
phai = bac_thang(a[::-1])[::-1]
print(max(map(min, trai, phai)))
""", """
Chọn một cột làm đỉnh của tam giác. Bên trái đỉnh cần một bậc thang đi lên 1, 2, 3, ..., bên phải cần một bậc thang đi xuống.
Gọi trai[i] là chiều cao lớn nhất của bậc thang đi lên kết thúc ở cột i. Bậc thang này bị giới hạn bởi hai điều: không cao quá A_i, và không cao hơn bậc thang ở cột trước quá 1.
Vậy trai[i] = min(trai[i - 1] + 1, A_i). Tính phai[i] tương tự khi đi từ phải sang trái.
Tam giác có đỉnh ở cột i cao nhất là số nhỏ hơn trong trai[i] và phai[i]. Lấy số lớn nhất trong tất cả các cột.
""", ['7\n2 2 4 3 7 1 1', '1\n1'], lambda r: f"{(n := r.randint(1, 10))}\n{' '.join(str(r.randint(1, r.choice([n, (n + 1) // 2]))) for _ in range(n))}",
    lambda t: (lambda n, a: max(h for h in range(1, n + 1) for i in range(h - 1, n - h + 1) if all(a[i + d] >= h - abs(d) for d in range(1 - h, h))))(so(t)[0], so(t)[1:]),
    an=[('2\n2 2', 'Hai cột không đủ chỗ cho tam giác cao 2.'), ('9\n9 9 9 9 9 9 9 9 9', 'Tam giác dùng hết mọi cột.'), ('6\n1 2 3 4 5 6', 'Các cột cao dần.')],
    lon=[(['20000\n', R(3, 19999, 5000, 20000), ' 20000'], 'N lớn nhất.'), (['20000\n', ' '.join(str(min(i + 1, 20000 - i, 9000 + i % 7)) for i in range(20000))], 'Các cột cao dần rồi thấp dần.')], ten={'A': 'dong[1]'})

bai('icpc23mn-l', 5, 'Đếm ô theo khoảng cách, tìm kiếm nhị phân', """
Bản đồ biển là bảng M hàng, N cột, các hàng và các cột đánh số từ 1. Luffy ở trên hòn đảo tại hàng X, cột Y.
Khoảng cách giữa hai ô là số hàng chênh lệch cộng với số cột chênh lệch.
Luffy đi thám hiểm mọi ô khác hòn đảo, mỗi lần một ô, theo thứ tự từ ô xa đảo nhất tới ô gần đảo nhất. Kho báu nằm ở ô được thám hiểm lần thứ K. Hỏi ô đó cách đảo bao xa?
Vào: một dòng gồm năm số M, N, X, Y và K.
Ra: khoảng cách từ đảo tới kho báu.
Giới hạn: 2 ≤ M, N ≤ 10^9, 1 ≤ X ≤ M, 1 ≤ Y ≤ N, 1 ≤ K ≤ M x N - 1.
""", """
m, n, x, y, k = map(int, input().split())

def so_o(d):
    \"\"\"Số ô cách đảo không quá d.\"\"\"
    kq = 2 * d * (d + 1) + 1
    for hang in (x - 1, m - x):
        # Bớt phần nằm ngoài bản đồ ở phía trên hoặc phía dưới
        kq -= max(0, d - hang) ** 2
        for cot in (y - 1, n - y):
            # Góc nằm ngoài cả hai cạnh bị bớt hai lần
            du = max(0, d - hang - cot - 1)
            kq += du * (du + 1) // 2
    for cot in (y - 1, n - y):
        kq -= max(0, d - cot) ** 2
    return kq

# Tìm d lớn nhất mà có ít nhất k ô cách đảo từ d trở lên
thap, cao = 1, m + n
while thap < cao:
    giua = (thap + cao + 1) // 2
    if m * n - so_o(giua - 1) >= k:
        thap = giua
    else:
        cao = giua - 1
print(thap)
""", """
Bảng có tới 10^18 ô nên không thể sắp xếp các ô. Hãy đếm: có bao nhiêu ô cách đảo từ d trở lên? Nếu có ít nhất K ô như vậy thì ô thứ K cách đảo ít nhất d.
d càng lớn thì số ô càng ít, nên tìm d lớn nhất thỏa mãn bằng tìm kiếm nhị phân.
Số ô cách đảo từ d trở lên bằng tổng số ô trừ đi số ô cách đảo không quá d - 1. Trên bảng vô hạn, các ô cách đảo không quá d tạo thành hình thoi có 2 x d x (d + 1) + 1 ô.
Bản đồ có cạnh nên phải bớt phần nhô ra ngoài. Nếu từ đảo tới cạnh trên có h hàng thì phần nhô ra phía trên có (d - h)^2 ô. Phần ở góc bị bớt hai lần nên phải cộng lại, đó là một tam giác.
""", ['4 5 2 2 3', '2 2 1 1 3'], lambda r: f"{(m := r.randint(2, 7))} {(n := r.randint(2, 7))} {r.randint(1, m)} {r.randint(1, n)} {r.choice([r.randint(1, m * n - 1), r.randint(1, 5) % (m * n - 1) + 1])}",
    lambda t: (lambda m, n, x, y, k: sorted((abs(i - x) + abs(j - y) for i in range(1, m + 1) for j in range(1, n + 1)), reverse=True)[k - 1])(*so(t)),
    an=[('2 9 1 9 17', 'Ô gần đảo nhất.'), ('9 9 5 5 1', 'Ô xa đảo nhất.'), ('7 2 7 1 6', 'Đảo ở góc bản đồ.')],
    lon=[('1000000000 1000000000 1 1000000000 1', 'Bản đồ lớn nhất, đảo ở góc.'), ('1000000000 1000000000 400000000 500000000 999999999999999999', 'K lớn nhất.'), ('1000000000 1000000000 123456789 987654321 500000000000000000', 'Kho báu ở khoảng giữa.'), ('2 1000000000 2 3 1234567890', 'Bản đồ rất hẹp.')])


def _hang2(t):
    d, i, kq = dong(t), 1, []
    while i < len(d):
        n, m = d[i]
        a, b = d[i + 1], d[i + 2]
        i += 3
        tot = 10 ** 9
        for cho in combinations(range(n + m), m):
            for c in permutations(b):
                x, y = iter(a), iter(c)
                h = [next(y) if j in cho else next(x) for j in range(n + m)]
                tot = min(tot, sum(p > q for p, q in combinations(h, 2)))
        kq.append(tot)
    return kq


def _hang(r):
    ra = [str(t := r.randint(1, 2))]
    for _ in range(t):
        n, m = r.randint(1, 4), r.randint(1, 3)
        hi = r.choice([3, 9])
        ra += [f'{n} {m}', *(' '.join(str(r.randint(1, hi)) for _ in range(k)) for k in (n, m))]
    return '\n'.join(ra)


bai('icpc23mn-m', 5, 'Chia để trị, đếm nghịch thế', """
Có N bạn đội A đang đứng thành một hàng dọc, chiều cao lần lượt là A_1, A_2, ..., A_N tính từ đầu hàng. M bạn đội B có chiều cao B_1, B_2, ..., B_M muốn vào chung hàng.
Các bạn đội A giữ nguyên thứ tự. Mỗi bạn đội B được đứng ở bất cứ đâu: đầu hàng, cuối hàng hoặc xen giữa, theo thứ tự tùy ý.
Mỗi cặp hai bạn mà bạn cao hơn đứng trước bạn thấp hơn được tính là một lỗi. Tìm cách xếp có ít lỗi nhất.
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm ba dòng: dòng đầu là N và M, dòng hai gồm N số A_i, dòng ba gồm M số B_i.
Ra: với mỗi bộ dữ liệu, in số lỗi ít nhất.
Giới hạn: 1 ≤ T ≤ 100, N ≥ 1, M ≥ 1, tổng các số N không quá 5000, tổng các số M không quá 5000, 1 ≤ A_i, B_i ≤ 10^9.
""", """
from bisect import bisect_right, insort

def chon_cho(dau, cuoi, trai, phai):
    \"\"\"Tìm chỗ cho các bạn b[dau:cuoi], chỉ xét các chỗ từ trai tới phai.\"\"\"
    if dau == cuoi:
        return
    giua = (dau + cuoi) // 2
    x = b[giua]
    # Đứng ở chỗ p là đứng ngay trước a[p]. Thử dời dần từ trái sang phải
    lech = it_nhat = 0
    cho[giua] = trai
    for p in range(trai, phai):
        lech += (a[p] > x) - (a[p] < x)
        if lech < it_nhat:
            it_nhat = lech
            cho[giua] = p + 1
    chon_cho(dau, giua, trai, cho[giua])
    chon_cho(giua + 1, cuoi, cho[giua], phai)

t = int(input())
for _ in range(t):
    n, m = map(int, input().split())
    a = list(map(int, input().split()))
    b = sorted(map(int, input().split()))
    cho = [0] * m
    chon_cho(0, m, 0, n)

    # Ghép thành một hàng rồi đếm lỗi
    hang = []
    da = 0
    for x, p in zip(b, cho):
        hang += [*a[da:p], x]
        da = p
    hang += a[da:]
    truoc = []
    loi = 0
    for x in hang:
        loi += len(truoc) - bisect_right(truoc, x)
        insort(truoc, x)
    print(loi)
""", """
Các bạn đội B nên đứng theo thứ tự thấp trước, cao sau: khi đó hai bạn đội B không bao giờ tạo thành lỗi, và mỗi bạn vẫn chọn được chỗ tốt nhất cho riêng mình.
Với một bạn cao x, dời từ ngay trước A_p sang ngay sau A_p thì số lỗi tăng 1 nếu A_p > x, giảm 1 nếu A_p < x. Đi một lượt qua hàng là tìm được chỗ tốt nhất.
Làm vậy cho từng bạn thì tốn N x M bước. Nhận xét: bạn cao hơn có chỗ tốt nhất không đứng trước chỗ của bạn thấp hơn.
Vậy dùng chia để trị: tìm chỗ cho bạn ở giữa (sau khi sắp xếp đội B), các bạn thấp hơn chỉ cần xét phần bên trái, các bạn cao hơn chỉ cần xét phần bên phải. Cuối cùng ghép thành một hàng và đếm số lỗi.
""", ['2\n3 2\n4 1 5\n3 2\n2 3\n6 6\n1 6 9', '1\n1 1\n5\n5'], _hang, _hang2,
    an=[('1\n4 2\n4 3 2 1\n5 1', 'Đội A xếp giảm dần.'), ('1\n3 3\n1 2 3\n3 1 2', 'Xếp được mà không có lỗi nào.')],
    lon=[(['1\n5000 5000\n', R(3, 4999, 1, 1000000000), ' 1000000000\n', R(4, 4999, 1, 1000000000), ' 1000000000'], 'N và M lớn nhất.'), (['100\n', '\n'.join(f"50 50\n{' '.join(str((j * j * i) % 53 + 1) for j in range(50))}\n{' '.join(str((j * 7 + i) % 60 + 1) for j in range(50))}" for i in range(1, 101))], 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::3]]', 'M': '[x[1] for x in dong[1::3]]', 'A': '[y for x in dong[2::3] for y in x]', 'B': '[y for x in dong[3::3] for y in x]'}, ngoai=('i',))
