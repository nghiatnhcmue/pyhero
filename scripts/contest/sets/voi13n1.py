"""VOI 2013, ngày 1."""
from itertools import combinations, permutations

from kit import E, G, L, T, bai, dong


# ---------------------------------------------------------------- Phần thưởng
def _thuong(r):
    n = r.randint(3, 4)
    o = r.sample([(i, j) for i in range(1, n + 1) for j in range(1, n + 1)], r.randint(1, 6))
    return '\n'.join([f'{n} {len(o)}', *(f'{i} {j} {r.randint(1, 9)}' for i, j in o)])


def _thuong2(t):
    (n, _), *thuong = dong(t)
    qua = {(i, j): v for i, j, v in thuong}
    trong = [(i, j) for i in range(1, n + 1) for j in range(1, n + 1) if (i, j) not in qua]

    def an(loai, o, p):
        x, y = abs(o[0] - p[0]), abs(o[1] - p[1])
        return {'xe': x * y == 0, 'tuong': x == y, 'ma': x * y == 2}[loai]
    return max(sum(v for p, v in qua.items() if an('xe', a, p) or an('tuong', b, p) or an('ma', c, p)) for a, b, c in permutations(trong, 3))


bai('voi13n1-a', 5, 'Vét cạn có chuẩn bị trước, tập ô bằng bit', '''
Bàn cờ vuông có N hàng và N cột. Trên K ô của bàn cờ có đặt phần thưởng, ô thứ i ở hàng X_i, cột Y_i và có giá trị V_i.
Người chơi đặt ba quân cờ gồm một quân xe, một quân tượng và một quân mã vào ba ô khác nhau, đều không có phần thưởng. Người chơi nhận mọi phần thưởng nằm ở ô bị ít nhất một quân khống chế:
- Xe khống chế các ô cùng hàng hoặc cùng cột với nó.
- Tượng khống chế các ô cùng đường chéo với nó.
- Mã khống chế các ô cách nó 2 hàng và 1 cột, hoặc 1 hàng và 2 cột.
Các quân cờ và phần thưởng không cản đường nhau. Tìm tổng giá trị lớn nhất nhận được.
Vào: dòng đầu là N và K; K dòng sau, mỗi dòng gồm ba số X_i, Y_i, V_i. Các ô này đôi một khác nhau.
Ra: tổng giá trị lớn nhất.
Giới hạn: 3 ≤ N ≤ 8, 1 ≤ K ≤ 12, 1 ≤ X_i, Y_i ≤ N, 1 ≤ V_i ≤ 1000.
''', '''
n, k = map(int, input().split())
x, y, v = [], [], []
for _ in range(k):
    a, b, c = map(int, input().split())
    x.append(a)
    y.append(b)
    v.append(c)

# tong[tap]: tổng giá trị của một tập phần thưởng, bit i ứng với phần thưởng i
tong = [0] * 2 ** k
for tap in range(1, 2 ** k):
    cao = tap.bit_length() - 1
    tong[tap] = tong[tap - 2 ** cao] + v[cao]

# Với mỗi ô trống, tập phần thưởng nhận được khi đặt từng quân ở đó
o_da_co = set(zip(x, y))
xe, tuong, ma = [], [], []
for h in range(1, n + 1):
    for c in range(1, n + 1):
        if (h, c) in o_da_co:
            continue
        a = b = m = 0
        for i in range(k):
            dh = abs(h - x[i])
            dc = abs(c - y[i])
            if dh == 0 or dc == 0:
                a += 2 ** i
            elif dh == dc:
                b += 2 ** i
            elif dh + dc == 3:
                m += 2 ** i
        xe.append(a)
        tuong.append(b)
        ma.append(m)

nhieu_nhat = 0
so_o = len(xe)
for p in range(so_o):
    for q in range(so_o):
        if p == q:
            continue
        hai_quan = xe[p] | tuong[q]
        for r in range(so_o):
            if r != p and r != q and tong[hai_quan | ma[r]] > nhieu_nhat:
                nhieu_nhat = tong[hai_quan | ma[r]]
print(nhieu_nhat)
''', '''
Bàn cờ nhỏ nên có thể thử mọi cách đặt ba quân vào ba ô trống, tối đa khoảng 64 × 63 × 62 = 250 nghìn cách.
Để mỗi cách chỉ mất vài phép tính, hãy tính trước với từng ô và từng loại quân: đặt quân ở ô đó thì nhận được những phần thưởng nào.
Một phần thưởng bị hai quân cùng khống chế chỉ được tính một lần. Hãy lưu tập phần thưởng bằng một số nguyên, bit i ứng với phần thưởng i, khi đó gộp hai tập là phép hoặc. Tính trước tổng giá trị của mọi tập, nhiều nhất 2^12 = 4096 tập, thì tra ra ngay tổng của ba quân.
''', ['3 2\n1 1 5\n3 3 4', '4 5\n1 1 10\n1 4 20\n4 1 30\n4 4 40\n2 3 50'], _thuong, _thuong2,
    an=[('3 6\n1 1 1000\n1 2 1\n1 3 1\n2 1 1\n2 2 1\n2 3 1', 'Chỉ còn ba ô trống, phải chọn đúng quân cho từng ô.'), ('8 1\n8 8 7', 'Chỉ có một phần thưởng.')],
    lon=[('8 12\n1 1 900\n1 8 800\n8 1 700\n8 8 600\n3 4 500\n4 6 450\n5 2 400\n6 7 350\n2 5 300\n7 3 250\n4 4 200\n5 7 150', 'N và K lớn nhất.'),
         ('8 12\n1 2 1000\n2 4 1000\n3 6 1000\n4 8 1000\n5 1 1000\n6 3 1000\n7 5 1000\n8 7 1000\n1 5 1000\n2 8 1000\n3 1 1000\n4 3 1000', 'Phần thưởng nằm rải rác, giá trị bằng nhau.')],
    ten={'X': '[d[0] for d in dong[1:]]', 'Y': '[d[1] for d in dong[1:]]', 'V': '[d[2] for d in dong[1:]]'})


# ---------------------------------------------------------------- Trao đổi thông tin
def _tin(r):
    m, n, abc = r.randint(1, 4), r.randint(1, 4), r.choice(['AB', 'ABC'])
    return '\n'.join([f'{m} {n}', *(''.join(r.choice(abc) for _ in range(n)) for _ in range(2 * m))])


def _tin2(t):
    kt, *hang = t.split('\n')
    m, n = map(int, kt.split())
    a, b = hang[:m], hang[m:]

    def manh(x, h, w):
        return {tuple(d[j:j + w] for d in x[i:i + h]) for i in range(m - h + 1) for j in range(n - w + 1)}
    return max([h * w for h in range(1, m + 1) for w in range(1, n + 1) if manh(a, h, w) & manh(b, h, w)], default=0)


bai('voi13n1-b', 5, 'Hình chữ nhật chung lớn nhất của hai bảng', '''
Hai bức điện A và B đều là bảng gồm M hàng và N cột chữ cái in hoa.
Lấy trong A một hình chữ nhật gồm các hàng liên tiếp và các cột liên tiếp, rồi lấy trong B một hình chữ nhật cùng số hàng, cùng số cột. Hai hình chữ nhật giống nhau nếu mọi ô tương ứng đều có chữ cái như nhau. Vị trí của chúng trong hai bảng có thể khác nhau.
Tìm số ô nhiều nhất của hai hình chữ nhật giống nhau.
Vào: dòng đầu là M và N; M dòng tiếp theo là bảng A; M dòng cuối là bảng B. Các chữ cái viết liền nhau.
Ra: số ô nhiều nhất, bằng 0 nếu không có ô nào giống nhau.
Giới hạn: 1 ≤ M, N ≤ 25.
''', '''
def lon_nhat(m, n, a, b, dh, dc):
    """Đặt bảng b lệch đi dh hàng và dc cột so với bảng a rồi tìm hình chữ nhật gồm toàn ô trùng nhau."""
    dau = max(0, -dc)
    cuoi = min(n, n - dc)
    # cao[j]: số ô trùng nhau liên tiếp trên cột j, tính từ hàng đang xét trở lên
    cao = [0] * (cuoi + 1)
    tot = 0
    for i in range(max(0, -dh), min(m, m - dh)):
        hang_a = a[i]
        hang_b = b[i + dh]
        # ngan: các cột có chiều cao tăng dần, kèm vị trí bắt đầu
        ngan = []
        for j in range(dau, cuoi + 1):
            if j < cuoi and hang_a[j] == hang_b[j + dc]:
                cao[j] += 1
            else:
                cao[j] = 0
            tu = j
            while ngan and ngan[-1][0] >= cao[j]:
                c, tu = ngan.pop()
                if c * (j - tu) > tot:
                    tot = c * (j - tu)
            if cao[j] > 0:
                ngan.append((cao[j], tu))
    return tot


m, n = map(int, input().split())
a = [input().strip() for _ in range(m)]
b = [input().strip() for _ in range(m)]
# Xét độ lệch có phần chung lớn trước, phần chung không lớn hơn đáp án đang có thì dừng
lech = [(-(m - abs(dh)) * (n - abs(dc)), dh, dc) for dh in range(1 - m, m) for dc in range(1 - n, n)]
dap_an = 0
for am, dh, dc in sorted(lech):
    if -am <= dap_an:
        break
    dap_an = max(dap_an, lon_nhat(m, n, a, b, dh, dc))
print(dap_an)
''', '''
Hình chữ nhật trong A và hình chữ nhật trong B lệch nhau một số hàng và một số cột cố định. Có khoảng 2M × 2N cách lệch.
Với mỗi cách lệch, đặt bảng B chồng lên bảng A rồi đánh dấu các ô trùng chữ cái. Bài toán trở thành: tìm hình chữ nhật lớn nhất gồm toàn ô được đánh dấu.
Bài toán đó giải được trong một lần duyệt: với mỗi hàng, tính chiều cao của các cột ô được đánh dấu rồi tìm hình chữ nhật lớn nhất dưới các cột bằng ngăn xếp. Để nhanh hơn, xét các cách lệch có phần chồng nhau lớn trước và dừng khi phần chồng nhau không lớn hơn đáp án đang có.
''', ['3 4\nABCD\nEFGH\nIKLM\nXFGY\nZKLT\nAAAA', '1 3\nABC\nDEF'], _tin, _tin2,
    an=[('1 1\nA\nA', 'Mỗi bảng chỉ có một ô.'), ('2 2\nAB\nCD\nDC\nBA', 'Chỉ có từng ô riêng lẻ giống nhau.')],
    lon=[(['25 25\n', G(3, 25, 25, 'AB'), '\n', G(4, 25, 25, 'AB')], 'M, N lớn nhất, chỉ có hai chữ cái.'), (['25 25\n', G(5, 25, 25, 'AAAAAAAAAAAAAAB'), '\n', G(6, 25, 25, 'AAAAAAAAAAAAAAB')], 'Hầu hết là chữ A.'),
         (['25 24\n', G(7, 25, 24, 'ABCDEFGHIKLMNOPQRSTUVXYZ'), '\n', G(8, 25, 24, 'ABCDEFGHIKLMNOPQRSTUVXYZ')], 'Có nhiều chữ cái khác nhau.')])


# ---------------------------------------------------------------- Mạng truyền thông
def _truyen(r):
    n = r.randint(2, 5)
    canh = [(r.randint(1, i - 1), i) for i in range(2, n + 1)] + [tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, 4))]
    ra = [f'{n} {len(canh)} 3', *(f'{u} {v} {r.randint(1, 6)}' for u, v in canh)]
    return '\n'.join(ra + [f'{r.randint(1, len(canh))} {r.randint(1, 6)}' for _ in range(3)])


def _truyen2(t):
    (n, m, _), *d = dong(t)
    ra = []
    for k, c in d[m:]:
        canh = [list(x) for x in d[:m]]
        canh[k - 1][2] = c
        cay = []
        for chon in combinations(range(m), n - 1):
            nhom = [{x} for x in range(1, n + 1)]
            for i in chon:
                a, b = (next(g for g in nhom if x in g) for x in canh[i][:2])
                if a is not b:
                    nhom.remove(b)
                    a |= b
            if len(nhom) == 1:
                cay.append((sum(canh[i][2] for i in chon), chon))
        it = min(cay)[0]
        ra.append('YES' if any(k - 1 in chon for gia, chon in cay if gia == it) else 'NO')
    return ra


bai('voi13n1-c', 5, 'Cây khung nhỏ nhất, kiểm tra một cạnh', '''
Có N trạm và M đường cáp có thể xây dựng, đường thứ i nối trạm u với trạm v và tốn chi phí W. Phương án xây dựng tốt nhất là chọn một số đường cáp sao cho mọi trạm liên lạc được với nhau và tổng chi phí nhỏ nhất. Có thể có nhiều phương án cùng tốt nhất.
Có Q giả định độc lập với nhau. Mỗi giả định cho hai số K và C: nếu chi phí của đường cáp thứ K đổi thành C, các đường khác giữ nguyên, thì có phương án tốt nhất nào dùng đường cáp thứ K không?
Vào: dòng đầu là N, M, Q; M dòng tiếp theo, mỗi dòng gồm u v W của một đường cáp, theo thứ tự từ 1 tới M; Q dòng cuối, mỗi dòng gồm K và C. Luôn có cách nối để mọi trạm liên lạc được với nhau.
Ra: Q dòng, mỗi dòng là YES nếu có, NO nếu không.
Giới hạn: 2 ≤ N ≤ 1000, 1 ≤ M ≤ 5000, 1 ≤ Q ≤ 30, 1 ≤ W, C ≤ 10^6. Các trạm đánh số từ 1 tới N.
''', '''
import sys


def goc(cha, x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x


def dung_duoc(n, cap, k, c):
    """Đường cáp k có chi phí c nằm trong một phương án tốt nhất nào đó không."""
    cha = list(range(n + 1))
    dau, cuoi, _ = cap[k]
    for i, (u, v, w) in enumerate(cap):
        if w < c and i != k:
            cha[goc(cha, u)] = goc(cha, v)
    return goc(cha, dau) != goc(cha, cuoi)


doc = sys.stdin.readline
n, m, q = map(int, doc().split())
cap = [tuple(map(int, doc().split())) for _ in range(m)]
for _ in range(q):
    k, c = map(int, doc().split())
    print('YES' if dung_duoc(n, cap, k - 1, c) else 'NO')
''', '''
Nhớ lại thuật toán Kruskal: xét các đường cáp theo chi phí tăng dần, chọn đường nào nối hai nhóm trạm chưa liên lạc được với nhau.
Đường cáp thứ K được chọn khi nó đứng đầu trong các đường cùng chi phí. Khi đó chỉ các đường rẻ hơn hẳn đã được xét trước nó.
Vậy với mỗi giả định: gộp các trạm bằng mọi đường cáp khác có chi phí nhỏ hơn C. Nếu hai đầu của đường thứ K vẫn chưa liên lạc được với nhau thì đáp án là YES, ngược lại là NO. Không cần sắp xếp hay dựng cả phương án.
''', ['4 5 3\n1 2 1\n2 3 2\n3 4 3\n4 1 4\n1 3 5\n4 3\n4 4\n5 2', '2 2 2\n1 2 5\n1 2 5\n1 6\n2 5'], _truyen, _truyen2,
    an=[('2 1 1\n2 1 7\n1 3', 'Mạng chỉ có một đường cáp.'), ('3 2 2\n1 2 1000000\n2 3 1\n1 1000000\n2 1000000', 'Đường cáp nào cũng bắt buộc phải xây.'), ('3 3 3\n1 2 4\n2 3 4\n1 3 4\n1 4\n2 5\n3 3', 'Chi phí ban đầu đều bằng nhau.')],
    lon=[(['1000 5000 30\n', T(3, 1000, 0, [1, 1000000]), '\n', E(4, 1000, 4001, [1, 1000000]), '\n', L(5, 30, [1, 5000], [1, 400000])], 'N, M, Q lớn nhất.'),
         (['1000 4999 30\n', T(6, 1000, 1, [1, 10]), '\n', L(7, 4000, [1, 1000], [1, 1000], [5, 20]), '\n', L(8, 30, [1, 4999], [1, 20])], 'Nhiều đường cáp có chi phí bằng nhau.')],
    ten={'W': '[d[2] for d in dong[1:dong[0][1] + 1]]'})
