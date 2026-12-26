"""ICPC khu vực châu Á tại Cần Thơ, 2020. Đề công bố ở open.kattis.com, giấy phép CC BY-SA. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from itertools import combinations, permutations, product
from math import dist

from kit import E, G, R, T, X, bai, dong, so


def _gk2(t):
    m = int(t)
    tot = []
    for mat_na in range(1 << m):
        tap = [i + 1 for i in range(m) if mat_na >> i & 1]
        tron = 0
        for i in tap:
            tron ^= i
        if tron == m and len(tap) > len(tot):
            tot = tap
    return [len(tot), tot]


bai('icpc20re-a', 4, 'Phép xor', '''
Phòng thí nghiệm có M lọ bột màu đánh số từ 1 đến M, mỗi số đúng một lọ. Trộn bột số i với bột số j thì được bột số i xor j. Phép xor so từng bit của hai số viết trong hệ nhị phân: hai bit khác nhau cho 1, giống nhau cho 0. Trong Python phép này viết là i ^ j, ví dụ 5 ^ 3 = 6.
Trộn nhiều lọ thì kết quả không phụ thuộc vào thứ tự trộn. Nếu chỉ lấy một lọ thì kết quả là số của chính lọ đó.
Hãy lấy nhiều lọ nhất có thể sao cho khi trộn tất cả lại thì được bột số M.
Vào: một dòng là số M.
Ra: dòng đầu là số lọ được lấy; dòng hai là số của các lọ đó, viết theo thứ tự tăng dần.
Giới hạn: 1 ≤ M ≤ 500.
''', '''
m = int(input())
# thua: kết quả khi trộn các lọ từ 1 đến m - 1
thua = 0
for i in range(1, m):
    thua ^= i
# Bỏ lọ số thua thì phần còn lại trộn được đúng bột số m
lay = [i for i in range(1, m + 1) if i != thua]
print(len(lay))
print(*lay)
''', '''
Thử trộn tất cả M lọ rồi xem kết quả khác M ở chỗ nào.
Phép xor có tính chất đặc biệt: x ^ x = 0. Vì vậy bỏ lọ số d ra khỏi hỗn hợp cũng giống như trộn thêm bột số d vào.
Gọi d là kết quả khi trộn các lọ từ 1 đến M - 1. Nếu trộn cả M lọ thì được d ^ M. Muốn còn lại đúng M thì phải bỏ đi phần d.
Nếu d bằng 0 thì lấy hết. Nếu không thì chỉ cần bỏ đúng lọ số d. Tính thử vài giá trị sẽ thấy d chỉ có thể là 0, 1, M - 1 hoặc M, nên lọ số d luôn có trong phòng.
''', ['5', '4', '7'], lambda r: str(r.randint(1, 13)), _gk2,
    an=[('1', 'Chỉ có một lọ.'), ('2', 'Phải bỏ lọ số 1.')],
    lon=[('500', 'M lớn nhất.'), ('499', 'M chia 4 dư 3.'), ('498', 'M chia 4 dư 2.'), ('497', 'M chia 4 dư 1.')],
    ngoai=('d', 'x', 'i', 'j'))


def _bc2(t):
    _, *hoi = dong(t)

    def di(n, x, y, qua):
        if len(qua) == n * n:
            return True
        return any(di(n, u, v, qua | {(u, v)}) for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if 1 <= u <= n and 1 <= v <= n and (u, v) not in qua)
    return ['YES' if di(n, r, c, {(r, c)}) else 'NO' for n, r, c in hoi]


bai('icpc20re-b', 4, 'Tô màu bàn cờ, tính chẵn lẻ', '''
Một chiếc máy hút bụi đứng trong căn phòng hình vuông chia thành N hàng, N cột ô vuông. Mỗi bước, máy đi sang một ô có chung cạnh với ô đang đứng.
Máy bắt đầu ở ô hàng R, cột C và muốn đi qua mọi ô của căn phòng, mỗi ô đúng một lần, tính cả ô bắt đầu. Hỏi có cách đi như vậy không?
Vào: dòng đầu là số T, số câu hỏi; T dòng tiếp theo, mỗi dòng gồm ba số N, R, C.
Ra: gồm T dòng, mỗi dòng là YES nếu có cách đi, NO nếu không có.
Giới hạn: 1 ≤ T ≤ 500, 1 ≤ R, C ≤ N ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    n, r, c = map(int, input().split())
    # n chẵn: đi được một vòng kín qua mọi ô. n lẻ: phải bắt đầu ở màu có nhiều ô hơn
    if n % 2 == 0 or (r + c) % 2 == 0:
        print('YES')
    else:
        print('NO')
''', '''
Hãy vẽ thử với N = 2, 3, 4 và tìm quy luật.
Tô các ô đen trắng xen kẽ như bàn cờ. Mỗi bước máy luôn đi từ ô màu này sang ô màu kia.
Nếu N lẻ thì hai màu hơn kém nhau đúng một ô. Đi hết các ô thì phải bắt đầu và kết thúc ở màu có nhiều ô hơn, đó là màu của ô góc, tức là R + C chẵn. Bắt đầu ở màu này thì luôn đi được bằng cách đi ngoằn ngoèo.
Nếu N chẵn thì có một vòng kín đi qua mọi ô, nên bắt đầu ở đâu cũng được. Vì vậy chỉ cần xét tính chẵn lẻ, không cần tìm đường đi.
''', ['3\n4 1 1\n5 1 2\n3 2 2', '2\n1 1 1\n2 2 1'],
    lambda r: '\n'.join([str(q := r.randint(1, 4)), *(f'{n} {r.randint(1, n)} {r.randint(1, n)}' for n in (r.randint(1, 4) for _ in range(q)))]), _bc2,
    an=[('4\n3 1 2\n3 2 1\n3 1 3\n3 3 3', 'N lẻ, thử các ô khác nhau.'), ('1\n3 2 1', 'Chỉ có một câu hỏi.')],
    lon=[('3\n1000000000 1000000000 999999999\n999999999 999999999 999999998\n999999999 1 999999999', 'N lớn nhất và N lẻ lớn nhất.'), (['500\n', X(250, '7 3 4\n8 3 4', '\n')], 'T lớn nhất.')])


def _bao_loi(diem):
    diem = sorted(set(diem))

    def nua(ds):
        kq = []
        for p in ds:
            while len(kq) > 1 and (kq[-1][0] - kq[-2][0]) * (p[1] - kq[-2][1]) - (kq[-1][1] - kq[-2][1]) * (p[0] - kq[-2][0]) <= 0:
                kq.pop()
            kq.append(p)
        return kq[:-1]
    return nua(diem) + nua(diem[::-1])


def _ct(r):
    q = r.randint(1, 3)
    kq = [str(q)]
    for _ in range(q):
        while True:
            bao = _bao_loi([(r.randint(-4, 4), r.randint(-4, 4)) for _ in range(r.randint(3, 7))])
            if 3 <= len(bao) <= 6:
                break
        while True:
            a, b, c, d = (r.randint(-3, 3) for _ in range(4))
            if (a or b) and c != d:
                break
        kq += [f'{a} {b} {c * r.choice([1, 3])} {d * 3 + (1 if c == d * 3 else 0)}', f"{len(bao)} {' '.join(f'{x} {y}' for x, y in bao)}"]
    for i in range(1, len(kq), 2):
        a, b, c, d = map(int, kq[i].split())
        if c == d:
            kq[i] = f'{a} {b} {c} {d + 1}'
    return '\n'.join(kq)


def _ct2(t):
    (_,), *hang = dong(t)
    kq = []
    for (a, b, c, d), (_, *toa_do) in zip(hang[::2], hang[1::2]):
        da_giac = [(Fraction(x), Fraction(y)) for x, y in zip(toa_do[::2], toa_do[1::2])]
        # Cắt đa giác bằng từng đường thẳng rồi tính diện tích phần còn lại
        for dau, moc in ((1, min(c, d)), (-1, max(c, d))):
            moi = []
            for (x, y), (u, v) in zip(da_giac, da_giac[1:] + da_giac[:1]):
                p, q = dau * (a * x + b * y - moc), dau * (a * u + b * v - moc)
                if p >= 0:
                    moi.append((x, y))
                if p * q < 0:
                    ti = p / (p - q)
                    moi.append((x + (u - x) * ti, y + (v - y) * ti))
            da_giac = moi
        dien_tich = sum(x * v - u * y for (x, y), (u, v) in zip(da_giac, da_giac[1:] + da_giac[:1])) if da_giac else 0
        kq.append('YES' if dien_tich else 'NO')
    return kq


bai('icpc20re-c', 4, 'Hình học: giá trị của một biểu thức trên đa giác', '''
Người ta sắp làm một con đường thẳng rất dài. Trên bản đồ, mặt đường là phần nằm giữa hai đường thẳng song song có phương trình Ax + By = C và Ax + By = D.
Khu chợ cổ trên bản đồ là một đa giác lồi có K đỉnh. Hỏi con đường có lấn vào khu chợ không, tức là phần chung của mặt đường và khu chợ có diện tích lớn hơn 0? Nếu chỉ chạm nhau ở một điểm hoặc một cạnh thì coi như không lấn.
Vào: dòng đầu là số T, số tình huống; mỗi tình huống gồm hai dòng: dòng thứ nhất là bốn số A, B, C, D; dòng thứ hai là số K, sau đó là tọa độ x, y của lần lượt K đỉnh đi vòng quanh đa giác.
Ra: gồm T dòng, mỗi dòng là YES nếu con đường lấn vào khu chợ, NO nếu không.
Giới hạn: 1 ≤ T ≤ 200, -100 ≤ A, B, C, D ≤ 100, A và B không đồng thời bằng 0, C khác D, 3 ≤ K ≤ 6, tọa độ là số nguyên từ -10000 đến 10000.
''', '''
t = int(input())
for _ in range(t):
    a, b, c, d = map(int, input().split())
    k, *toa_do = map(int, input().split())
    # Giá trị của a * x + b * y tại các đỉnh cho biết đỉnh nằm ở đâu so với hai đường thẳng
    gia_tri = [a * toa_do[2 * i] + b * toa_do[2 * i + 1] for i in range(k)]
    trai = max(min(gia_tri), min(c, d))
    phai = min(max(gia_tri), max(c, d))
    if trai < phai:
        print('YES')
    else:
        print('NO')
''', '''
Với mỗi điểm (x, y), hãy tính giá trị Ax + By. Điểm nằm trong mặt đường khi giá trị này nằm giữa C và D.
Khi điểm chạy khắp đa giác thì giá trị Ax + By chạy từ giá trị nhỏ nhất đến giá trị lớn nhất tại các đỉnh.
Vậy bài toán trở thành: hai đoạn trên trục số có phần chung dài hơn 0 không? Một đoạn là từ giá trị nhỏ nhất đến giá trị lớn nhất tại các đỉnh, đoạn kia là từ số nhỏ hơn đến số lớn hơn trong hai số C và D.
Lấy số lớn hơn trong hai đầu trái và số nhỏ hơn trong hai đầu phải rồi so sánh. Nếu bằng nhau thì chỉ chạm nhau nên không tính.
''', ['2\n0 1 0 1\n6 2 2 1 3 1 4 2 5 3 4 3 3\n0 1 0 1\n6 2 -1 1 0 1 1 2 2 3 1 3 0', '1\n1 1 5 2\n4 0 0 2 0 2 2 0 2'], _ct, _ct2,
    an=[('1\n1 0 2 3\n3 0 0 2 0 0 5', 'Chỉ chạm nhau ở một đỉnh.'), ('1\n1 0 100 -100\n4 -10000 -10000 10000 -10000 10000 10000 -10000 10000', 'Khu chợ rộng nhất.')],
    lon=[(['200\n', X(100, '100 -100 99 100\n4 0 0 10000 0 10000 10000 0 10000\n-100 100 -100 -99\n3 0 0 -10000 1 -10000 2', '\n')], 'T lớn nhất.')],
    ten={'A': 'dong[1::2]', 'B': 'dong[1::2]', 'C': 'dong[1::2]', 'D': 'dong[1::2]'}, ngoai=('x', 'y'))


def _dm(r):
    x = [1]
    while len(x) < r.randint(1, 8):
        x.append(r.choice([x[-1] * 2, x[-1] * 2, x[-1] * 3, x[-1] // 2 if x[-1] % 2 == 0 else x[-1] * 2]))
    if r.random() < 0.45:
        x[r.randrange(len(x))] = r.choice([1, 2, 3, 4, 5, 6, 8, 12])
    r.shuffle(x)
    return f"{len(x)}\n{' '.join(map(str, x))}"


def _dm2(t):
    _, x = dong(t)

    def di(cuoi, con):
        if not con:
            return True
        return any(y in con and di(y, con[:con.index(y)] + con[con.index(y) + 1:]) for y in {cuoi * 2, cuoi * 3, *([cuoi // 2] if cuoi % 2 == 0 else [])})
    return 'YES' if 1 in x and di(1, x[:x.index(1)] + x[x.index(1) + 1:]) else 'NO'


bai('icpc20re-d', 5, 'Số mũ của 2 và 3, đường đi qua mọi số', '''
Bạn Hà viết một dãy gồm N số nguyên. Số đầu tiên là 1. Mỗi số tiếp theo được tạo ra từ số đứng ngay trước nó bằng một trong ba cách: nhân 2, nhân 3, hoặc chia 2 nếu số đứng trước là số chẵn.
Hà ghi mỗi số lên một tấm thẻ, rồi các tấm thẻ bị xáo trộn. Hỏi có thể xếp lại N tấm thẻ thành một dãy viết đúng quy tắc trên không?
Vào: dòng đầu là số N; dòng hai gồm N số X_i ghi trên các tấm thẻ.
Ra: YES nếu xếp được, NO nếu không.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ X_i ≤ 10^18.
''', '''
def dem_so_mu(day):
    """tang[j][i] là số tấm thẻ ghi số 2^i x 3^j. Trả về None nếu có số khác dạng."""
    mu = {}
    for j in range(38):
        for i in range(60):
            mu[2 ** i * 3 ** j] = (i, j)
    tang = [[0] * 60 for _ in range(38)]
    for x in day:
        if x not in mu:
            return None
        i, j = mu[x]
        tang[j][i] += 1
    while sum(tang[-1]) == 0:
        tang.pop()
    return tang

def di_duoc(dem, dau, cuoi):
    """Có thể đi từ số mũ dau đến số mũ cuoi, mỗi bước tăng hoặc giảm 1, qua số mũ i đúng dem[i] lần không?"""
    con = sum(dem)
    len_ = 0
    for i in range(60):
        # xuong: số bước đi từ i + 1 xuống i
        xuong = dem[i] - len_ - (1 if i == dau else 0)
        con -= dem[i]
        len_ = xuong
        if dau <= i < cuoi:
            len_ += 1
        if cuoi <= i < dau:
            len_ -= 1
        if xuong < 0 or len_ < 0:
            return False
        if con == 0:
            return len_ == 0 and xuong == 0
        # Đã đi qua một số thẻ mà không có bước nào nối sang các thẻ còn lại
        if len_ + xuong == 0 and con < sum(dem):
            return False

def xep(day):
    tang = dem_so_mu(day)
    if tang is None:
        return False
    vao = {0}
    for dem in tang:
        vao = {cuoi for dau in vao for cuoi in range(60) if dem[cuoi] > 0 and di_duoc(dem, dau, cuoi)}
    return len(vao) > 0

n = int(input())
print('YES' if xep(list(map(int, input().split()))) else 'NO')
''', '''
Mọi số trong dãy đều có dạng 2^i x 3^j. Coi mỗi tấm thẻ là điểm (i, j). Nhân 2 thì i tăng 1, chia 2 thì i giảm 1, nhân 3 thì j tăng 1. Vì j không bao giờ giảm nên dãy đi hết các thẻ có cùng j rồi mới sang j + 1.
Xét các thẻ có cùng j. Biết số mũ i lúc bắt đầu và lúc kết thúc, cần kiểm tra xem có cách đi tăng giảm từng đơn vị qua mỗi số mũ đúng số lần cho trước không.
Đi từ số mũ nhỏ nhất trở lên. Số lần ghé số mũ i bằng số bước đi lên từ i - 1 cộng số bước đi xuống từ i + 1, cộng thêm 1 nếu bắt đầu ở đó. Từ đó tính được số bước đi xuống, rồi suy ra số bước đi lên từ i, vì hai số này bằng nhau hoặc hơn kém nhau 1 tùy vị trí bắt đầu và kết thúc.
Nếu có số nào âm hoặc các thẻ bị tách rời thì không đi được. Với mỗi j, thử mọi điểm kết thúc và ghi lại tập điểm có thể kết thúc, đó là các điểm bắt đầu của j + 1.
''', ['5\n1 2 4 4 8', '5\n1 2 4 8 8', '4\n6 1 3 2'], _dm, _dm2,
    an=[('1\n1', 'Chỉ có một số.'), ('1\n1000000000000000000', 'Không có số 1.'), ('3\n1 1 2', 'Phải quay lại số 1.'), ('4\n1 3 5 9', 'Có số không tạo ra được.'), ('3\n1 9 2', 'Thiếu số ở giữa.'), ('7\n1 2 4 12 6 3 3', 'Phải ghé số 3 hai lần nhưng số 6 chỉ có một.')],
    lon=[(['20000\n1 ', X(9999, '2 1', ' '), ' 2'], 'N lớn nhất, đi qua lại giữa 1 và 2.'), (['20000\n', X(10000, '4 2', ' ')], 'Không có số 1.'), (['19999\n1 ', X(9999, '3 6', ' ')], 'Có cách xếp với số mũ của 3.'), ('60\n' + ' '.join(str(2 ** i) for i in range(60)), 'Nhân 2 liên tục.'), ('38\n' + ' '.join(str(3 ** i) for i in range(38)), 'Nhân 3 liên tục.')],
    ten={'X': 'dong[1]'}, ngoai=('i', 'j'))


def _xc(r):
    n = r.randint(1, 5)
    cap = [(u, v) for u in range(1, n + 1) for v in range(u + 1, n + 1)]
    r.shuffle(cap)
    cap = cap[:r.randint(0, min(7, len(cap)))]
    return '\n'.join([f'{n} {len(cap)}', *(f'{u} {v} {r.randint(0, 3)}' for u, v in cap)])


def _xc2(t):
    (n, _), *canh = dong(t)

    def cay_re_nhat(ds):
        tong = []
        for chon in combinations(ds, n - 1):
            nhom = list(range(n + 1))
            for u, v, _ in chon:
                a, b = nhom[u], nhom[v]
                nhom = [b if x == a else x for x in nhom]
            if len(set(nhom[1:])) == 1:
                tong.append(sum(w for _, _, w in chon))
        return tong.count(min(tong)) if tong else 0
    if not cay_re_nhat(canh):
        return -1
    return next(bo for bo in range(len(canh) + 1) if any(cay_re_nhat(ds) == 1 for ds in combinations(canh, len(canh) - bo)))


bai('icpc20re-e', 5, 'Cây khung nhỏ nhất, xét theo từng nhóm trọng số', '''
Một huyện có N xã và M con đường hai chiều. Đường thứ i nối xã U_i với xã V_i, giữ nó thông suốt trong mùa mưa tốn W_i triệu đồng.
Mùa mưa tới, huyện chọn giữ một số đường sao cho từ một xã vẫn tới được mọi xã khác, với tổng chi phí nhỏ nhất. Rắc rối ở chỗ có thể có nhiều cách chọn cùng rẻ nhất.
Để khỏi tranh cãi, huyện muốn xóa hẳn một số con đường khỏi bản đồ trước khi chọn, sao cho trên bản đồ còn lại có đúng một cách chọn rẻ nhất. Hãy tính số đường ít nhất phải xóa.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm ba số U_i, V_i, W_i. Mỗi con đường nối hai xã khác nhau, và hai xã có nhiều nhất một con đường nối trực tiếp.
Ra: số đường ít nhất phải xóa. In ra -1 nếu ngay từ đầu đã có hai xã không tới được nhau.
Giới hạn: 1 ≤ N ≤ 20000, 0 ≤ M ≤ 30000, 1 ≤ U_i, V_i ≤ N, 0 ≤ W_i ≤ 10^9.
''', '''
from itertools import groupby

n, m = map(int, input().split())
canh = []
for _ in range(m):
    u, v, w = map(int, input().split())
    canh.append((w, u, v))
canh.sort()
cha = list(range(n + 1))

def goc(x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x

xoa = 0
noi = 0
for _, nhom in groupby(canh, key=lambda c: c[0]):
    # Chỉ giữ các đường nối hai cụm khác nhau khi mới dùng các đường rẻ hơn
    can = [(goc(u), goc(v)) for _, u, v in nhom]
    can = [(u, v) for u, v in can if u != v]
    xoa += len(can)
    for u, v in can:
        u, v = goc(u), goc(v)
        if u != v:
            cha[u] = v
            noi += 1
            xoa -= 1
print(xoa if noi == n - 1 else -1)
''', '''
Nhớ lại thuật toán Kruskal: xét các đường từ rẻ đến đắt, đường nào nối hai cụm xã chưa thông nhau thì giữ lại.
Có nhiều cách chọn rẻ nhất chỉ khi có các đường cùng giá tranh nhau một chỗ. Vì vậy hãy xử lý cùng lúc mọi đường có cùng giá.
Trước khi thêm nhóm đường giá W, xem đường nào nối hai cụm khác nhau. Mỗi đường như vậy đều có mặt trong ít nhất một cách chọn rẻ nhất. Đường nối hai xã cùng cụm thì không bao giờ được chọn, không cần xóa.
Trong các đường có thể được chọn, chỉ một số được dùng để nối các cụm lại, số còn lại phải xóa. Cộng số đường phải xóa của mọi nhóm. Nếu cuối cùng chưa nối được N - 1 lần thì các xã không thông nhau.
''', ['7 12\n2 7 1\n2 3 2\n5 6 3\n4 5 4\n6 7 5\n3 4 5\n1 7 6\n1 2 9\n1 3 9\n1 4 9\n1 5 9\n1 6 9', '4 4\n1 2 3\n2 3 3\n3 1 3\n3 4 0', '3 1\n1 2 5'], _xc, _xc2,
    an=[('1 0', 'Chỉ có một xã.'), ('2 0', 'Không có đường nào.'), ('3 3\n1 2 1\n2 3 2\n1 3 3', 'Giá khác nhau nên không cần xóa.')],
    lon=[(['20000 30000\n', E(3, 20000, 30000, [0, 1000000000])], 'N và M lớn nhất.'), (['8000 30000\n', E(4, 8000, 30000, [1, 5])], 'Rất nhiều đường cùng giá.'), (['20000 19999\n', T(5, 20000, 3, [1000000000, 1000000000])], 'Vừa đủ đường để các xã thông nhau.')])


bai('icpc20re-f', 4, 'So sánh hai phần tử liền nhau', '''
Bài thi trắc nghiệm có N câu, mỗi câu có bốn phương án A, B, C, D và chỉ một phương án đúng. Bạn Hạnh biết đáp án đúng của mọi câu.
Nhưng khi tô phiếu, Hạnh tô lệch dòng: đáp án của câu 2 tô vào dòng 1, đáp án của câu 3 tô vào dòng 2, cứ thế cho tới hết. Dòng cuối cùng bỏ trống, còn đáp án của câu 1 thì không được tô.
Máy chấm so dòng thứ i của phiếu với đáp án đúng của câu i, mỗi dòng đúng được 1 điểm. Hỏi Hạnh được bao nhiêu điểm?
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm một chữ cái là đáp án đúng của một câu, lần lượt từ câu 1.
Ra: số điểm của Hạnh.
Giới hạn: 1 ≤ N ≤ 20000.
''', '''
n = int(input())
dap_an = [input() for _ in range(n)]
diem = 0
for i in range(n - 1):
    # Dòng i đang chứa đáp án của câu ngay sau
    if dap_an[i] == dap_an[i + 1]:
        diem += 1
print(diem)
''', '''
Viết ra giấy một ví dụ ngắn: dòng 1 của phiếu chứa đáp án của câu nào? Dòng 2 chứa đáp án của câu nào?
Dòng thứ i chứa đáp án của câu i + 1. Dòng này được điểm khi đáp án câu i giống đáp án câu i + 1.
Vậy chỉ cần đếm số cặp câu liền nhau có đáp án giống nhau. Dòng cuối cùng bỏ trống nên không xét, vòng lặp dừng ở câu áp chót.
''', ['4\nA\nA\nA\nA', '6\nA\nD\nB\nB\nC\nA'], lambda r: '\n'.join([str(n := r.randint(1, 9)), *(r.choice('ABCD'[:r.randint(1, 4)]) for _ in range(n))]),
    lambda t: sum(a == b for a, b in zip(['', *t.split('\n')[1:-1]], ['-', *t.split('\n')[2:]])),
    an=[('1\nC', 'Chỉ có một câu, dòng duy nhất bị bỏ trống.'), ('2\nB\nB', 'Hai câu giống nhau.'), ('5\nA\nB\nA\nB\nA', 'Không có hai câu liền nhau nào giống nhau.')],
    lon=[(['20000\n', G(3, 20000, 1, 'ABCD')], 'N lớn nhất.'), (['20000\n', X(20000, 'D', '\n')], 'Mọi câu cùng một đáp án.')],
    ngoai=('A', 'B', 'C', 'D'))


def _hv(r):
    n = r.randint(1, 6)
    a = r.sample(range(1, n + 1), n)
    return f"{n}\n{' '.join(str(x if r.random() < 0.6 else 0) for x in a)}"


def _hv2(t):
    (n,), a = dong(t)
    dep = [[*range(i, n + 1), *range(1, i)] for i in range(1, n + 1)]
    tot = n * n
    for h in permutations(range(1, n + 1)):
        if all(x in (0, y) for x, y in zip(a, h)):
            for d in dep:
                vi_tri = [d.index(x) for x in h]
                tot = min(tot, sum(x > y for x, y in combinations(vi_tri, 2)))
    return tot


bai('icpc20re-g', 5, 'Đếm nghịch thế, tham lam khi điền số', '''
Có N học sinh mang số áo từ 1 đến N. Một hàng được gọi là hàng đẹp nếu số áo đọc từ đầu hàng là i, i + 1, ..., N, 1, 2, ..., i - 1 với một số i nào đó. Hàng 1, 2, ..., N cũng là hàng đẹp.
Các bạn đang đứng thành một hàng, nhưng một số bạn quên mặc áo nên chưa biết số, trong dữ liệu ghi là 0. Bạn được phát áo cho những bạn này, mỗi số từ 1 đến N dùng đúng một lần. Sau đó, mỗi bước cho hai bạn đứng cạnh nhau đổi chỗ, cho tới khi thành hàng đẹp.
Hãy phát áo và chọn hàng đẹp sao cho số bước ít nhất.
Vào: dòng đầu là số N; dòng hai gồm N số A_i, là số áo từ đầu hàng đến cuối hàng, số 0 nghĩa là chưa có áo. Các số khác 0 đôi một khác nhau.
Ra: số bước ít nhất.
Giới hạn: 1 ≤ N ≤ 300, 0 ≤ A_i ≤ N.
''', '''
from bisect import bisect_left

def nghich_the(day):
    """Số cặp đứng trước lớn hơn đứng sau, chính là số bước đổi chỗ để thành dãy tăng dần."""
    da_qua = []
    dem = 0
    for x in day:
        i = bisect_left(da_qua, x)
        dem += len(da_qua) - i
        da_qua.insert(i, x)
    return dem

n = int(input())
a = list(map(int, input().split()))
co = set(a)
thieu = [x for x in range(1, n + 1) if x not in co]
tot = n * n
for dau in range(1, n + 1):
    # Hàng đẹp bắt đầu bằng số dau: đổi số x thành thứ tự của nó trong hàng đẹp
    con = iter(sorted((x - dau) % n for x in thieu))
    thu_tu = [(x - dau) % n if x > 0 else next(con) for x in a]
    tot = min(tot, nghich_the(thu_tu))
print(tot)
''', '''
Trước hết giả sử mọi bạn đều đã có áo và hàng đẹp cần tới là 1, 2, ..., N. Số bước đổi chỗ ít nhất bằng số cặp mà người đứng trước có số lớn hơn người đứng sau.
Với hàng đẹp bắt đầu bằng số i, hãy đổi số áo x thành thứ tự của nó trong hàng đẹp đó, tức là (x - i) chia lấy dư cho N. Bài toán trở lại như trên. Chỉ có N hàng đẹp nên thử hết.
Phát áo thế nào cho tốt nhất? Nếu hai bạn chưa có áo mà bạn đứng trước nhận số lớn hơn thì đổi áo cho nhau sẽ không làm số bước tăng lên. Vậy cứ phát các số còn thiếu theo thứ tự tăng dần từ đầu hàng tới cuối hàng.
Đếm số cặp ngược bằng cách giữ một danh sách đã sắp xếp và tìm vị trí bằng chia đôi. Mỗi hàng đẹp mất khoảng N x log N phép tính.
''', ['4\n3 2 1 4', '4\n2 3 0 0', '5\n0 5 0 1 3'], _hv, _hv2,
    an=[('1\n0', 'Chỉ có một bạn, chưa có áo.'), ('3\n0 0 0', 'Không ai có áo.'), ('5\n5 4 3 2 1', 'Hàng ngược hoàn toàn.')],
    lon=[(['300\n', R(3, 300, 0, 0)], 'N lớn nhất, chưa ai có áo.'), ('300\n' + ' '.join(str((i * 7 + 5) % 300 + 1) for i in range(300)), 'N lớn nhất, ai cũng có áo.'), ('300\n' + ' '.join(str((i * 11 + 5) % 300 + 1 if i % 3 else 0) for i in range(300)), 'N lớn nhất, một phần ba chưa có áo.')],
    ngoai=('i', 'x'))


def _hang(n):
    return [n - i % 2 for i in range(n)]


def _ke(n):
    o = [(i, j) for i, dai in enumerate(_hang(n)) for j in range(dai)]
    # Dịch hàng ngắn sang phải nửa ô rồi nhân đôi hoành độ
    x = {(i, j): 2 * j + i % 2 for i, j in o}
    return o, {p: [q for q in o if (abs(p[0] - q[0]), abs(x[p] - x[q])) in ((0, 2), (1, 1))] for p in o}


def _lg(r):
    n = r.choice([1, 3, 3, 3])
    o, ke = _ke(n)
    mau = {p: r.randint(0, 1) for p in o}
    a = {p: sum(mau[q] != mau[p] for q in ke[p]) + (6 - len(ke[p])) * mau[p] for p in o}
    giau = r.choice([0.2, 0.5, 0.8])
    a = {p: -1 if r.random() < giau else r.randint(0, 6) if r.random() < 0.04 else a[p] for p in o}
    return '\n'.join([str(n), *(' '.join(str(a[i, j]) for j in range(dai)) for i, dai in enumerate(_hang(n)))])


def _lg2(t):
    (n,), *a = dong(t)
    o, ke = _ke(n)
    dem = 0
    for ds in product((0, 1), repeat=len(o)):
        mau = dict(zip(o, ds))
        dem += all(a[p[0]][p[1]] in (-1, sum(mau[q] != mau[p] for q in ke[p]) + (6 - len(ke[p])) * mau[p]) for p in o)
    return dem


bai('icpc20re-h', 5, 'Quy hoạch động theo từng ô', '''
Một tấm lưới tổ ong có N hàng, N là số lẻ. Các hàng thứ 1, 3, 5, ... có N ô, các hàng thứ 2, 4, ... có N - 1 ô nằm xen vào giữa. Ô thứ j của một hàng ngắn chạm cạnh với hai ô cạnh nó trong hàng, và với ô thứ j, ô thứ j + 1 của hàng ngay trên và hàng ngay dưới.
Bạn tô đen một số ô, có thể không tô ô nào. Các ô còn lại màu trắng, mọi thứ bên ngoài tấm lưới cũng màu trắng. Mỗi ô có 6 cạnh. Một cạnh được gọi là đường viền nếu hai bên cạnh đó khác màu.
Trên mỗi ô có ghi một số. Nếu số đó khác -1 thì ô phải có đúng ngần ấy cạnh là đường viền. Nếu là -1 thì ô không có yêu cầu gì.
Hỏi có bao nhiêu cách tô thỏa mãn?
Vào: dòng đầu là số N; N dòng tiếp theo, dòng thứ i gồm các số ghi trên các ô của hàng i.
Ra: số cách tô.
Giới hạn: N là số lẻ, 1 ≤ N ≤ 5, các số ghi trên ô từ -1 đến 6.
''', '''
def doc_luoi(n):
    so = []
    hang = []
    for i in range(n):
        day = list(map(int, input().split()))
        so += day
        hang += [(i, j, len(day)) for j in range(len(day))]
    return so, hang

def viec_kiem(n, so, hang):
    """Sau khi tô ô k, những ô nào đã biết đủ màu xung quanh? Ghi lại (khoảng cách, mặt nạ các ô kề, số phải đạt)."""
    viec = [[] for _ in so]
    for c, (i, j, dai) in enumerate(hang):
        ke = []
        if j > 0:
            ke.append(c - 1)
        if j < dai - 1:
            ke.append(c + 1)
        for tren, duoi, co in ((c - n, c + n - 1, dai < n or j > 0), (c - n + 1, c + n, dai < n or j < dai - 1)):
            if co and i > 0:
                ke.append(tren)
            if co and i < n - 1:
                ke.append(duoi)
        cuoi = max(ke + [c])
        if so[c] >= 0:
            viec[cuoi].append((cuoi - c, sum(1 << (cuoi - b) for b in ke), so[c]))
    return viec

def dem(n):
    so, hang = doc_luoi(n)
    viec = viec_kiem(n, so, hang)
    giu = (1 << (2 * n + 1)) - 1
    # Khóa là màu của 2n + 1 ô tô gần nhất, bit 0 là ô vừa tô
    cach = {0: 1}
    for kiem in viec:
        moi = {}
        for mau, so_cach in cach.items():
            for den in (0, 1):
                m = (mau << 1 | den) & giu
                for xa, ke, can in kiem:
                    vien = (m & ke).bit_count()
                    if m >> xa & 1:
                        vien = 6 - vien
                    if vien != can:
                        break
                else:
                    moi[m] = moi.get(m, 0) + so_cach
        cach = moi
    return sum(cach.values())

print(dem(int(input())))
''', '''
Đánh số các ô từ 0, đi hết hàng này tới hàng khác. Với N = 5 có 23 ô, thử hết 2^23 cách tô thì quá lâu.
Ô trắng có số cạnh viền bằng số ô đen chạm vào nó. Ô đen có số cạnh viền bằng 6 trừ đi số ô đen chạm vào nó, vì bên ngoài lưới là màu trắng.
Tô lần lượt từng ô. Một ô chỉ chạm với ô ngay trước, ngay sau, và các ô cách nó N - 1 hoặc N vị trí. Vì vậy khi vừa tô xong ô k thì đã biết đủ màu quanh ô k - N, có thể kiểm tra ngay.
Phần sau chỉ phụ thuộc vào màu của 2N + 1 ô tô gần nhất. Dùng từ điển ghi số cách ứng với mỗi bộ màu đó, nhiều nhất là 2^11 bộ. Mỗi bước thử tô ô mới đen hoặc trắng rồi bỏ những bộ sai yêu cầu.
''', ['3\n-1 2 -1\n2 2\n1 -1 1', '3\n-1 2 -1\n2 2\n-1 -1 -1', '1\n-1'], _lg, _lg2,
    an=[('1\n6', 'Phải tô đen ô duy nhất.'), ('1\n0', 'Không được tô.'), ('1\n3', 'Không có cách nào.')],
    lon=[('5\n-1 -1 -1 -1 -1\n-1 -1 -1 -1\n-1 -1 -1 -1 -1\n-1 -1 -1 -1\n-1 -1 -1 -1 -1', 'N lớn nhất, không có yêu cầu nào.'), ('5\n-1 -1 3 -1 -1\n-1 -1 -1 -1\n-1 2 -1 -1 -1\n-1 -1 -1 -1\n-1 -1 -1 -1 1', 'Chỉ có vài yêu cầu.'), ('5\n0 0 0 0 0\n0 0 0 0\n0 0 0 0 0\n0 0 0 0\n0 0 0 0 0', 'Không ô nào có đường viền.')],
    ngoai=('j', 'k', 'i'))


def _tb(r):
    n = r.randint(2, 5)
    while True:
        canh = [(r.randint(1, i - 1), i, r.randint(1, 3)) for i in range(2, n + 1)]
        for _ in range(r.randint(0, 3)):
            u, v = r.sample(range(1, n + 1), 2)
            canh.append((u, v, r.randint(1, 4)))
        ha, ta = r.sample(range(1, n + 1), 2)
        hb, tb = r.sample(range(1, n + 1), 2)
        r.shuffle(canh)
        return '\n'.join([f'{n} {len(canh)}', f'{ha} {ta} {hb} {tb}', *(' '.join(map(str, c)) for c in canh)])


def _tb2(t):
    (n, _), (ha, ta, hb, tb), *canh = dong(t)

    def moi_duong(dau, cuoi):
        ds = []

        def di(u, luc, qua, duong):
            if u == cuoi:
                ds.append((luc, duong))
                return
            for ma, (a, b, d) in enumerate(canh):
                for x, y in ((a, b), (b, a)):
                    if x == u and y not in qua:
                        di(y, luc + d, qua | {y}, duong + [(ma, x, y, luc)])
        di(dau, 0, {dau}, [])
        ngan = min(d for d, _ in ds)
        return ngan, [d for luc, d in ds if luc == ngan]
    da, cac_a = moi_duong(ha, ta)
    db, cac_b = moi_duong(hb, tb)
    gap = set()
    for a in cac_a:
        for b in cac_b:
            luc_a = {x: luc for _, x, _, luc in a} | {ta: da}
            luc_b = {x: luc for _, x, _, luc in b} | {tb: db}
            for v in luc_a.keys() & luc_b.keys():
                if luc_a[v] == luc_b[v] or (v == ta and luc_b[v] >= da) or (v == tb and luc_a[v] >= db):
                    gap.add(v)
            for m1, x1, y1, l1 in a:
                for m2, x2, y2, l2 in b:
                    if m1 == m2:
                        d = canh[m1][2]
                        if x1 == x2 and l1 == l2:
                            return -1
                        if x1 == y2 and abs(l1 - l2) < d:
                            gap.add((m1, Fraction(l2 - l1 + d, 2) if x1 == canh[m1][0] else d - Fraction(l2 - l1 + d, 2)))
    return len(gap)


bai('icpc20re-i', 5, 'Đường đi ngắn nhất từ nhiều đầu', '''
Thị trấn có N ngã tư và M con đường hai chiều. An và Bình sống trong thị trấn và đi nhanh như nhau. Đúng 8 giờ, An đi từ nhà ở ngã tư P đến trường ở ngã tư Q, còn Bình đi từ nhà ở ngã tư S đến trường ở ngã tư T. Tới trường rồi thì mỗi bạn ở lại đó luôn. Nhà và trường của mỗi bạn ở hai ngã tư khác nhau.
Hai bạn luôn đi theo đường ngắn nhất. Nếu có nhiều đường ngắn nhất thì muốn đi đường nào cũng được. Hai bạn có thể gặp nhau nếu cùng một lúc ở cùng một chỗ, tại ngã tư hoặc ở giữa một con đường.
Hãy đếm xem có bao nhiêu chỗ khác nhau mà hai bạn có thể gặp nhau.
Vào: dòng đầu là N và M; dòng hai gồm bốn số P, Q, S, T; M dòng tiếp theo, mỗi dòng gồm ba số U_i, V_i, D_i cho biết có con đường nối hai ngã tư khác nhau U_i và V_i, đi hết D_i phút. Hai ngã tư có thể có nhiều con đường nối nhau. Từ mỗi ngã tư luôn tới được mọi ngã tư khác.
Ra: số chỗ có thể gặp nhau. In ra -1 nếu có vô số chỗ, vì hai bạn có thể cùng đi với nhau trên một con đường.
Giới hạn: 2 ≤ N ≤ 5000, 1 ≤ M ≤ 8000, 1 ≤ P, Q, S, T ≤ N, 1 ≤ U_i, V_i ≤ N, 1 ≤ D_i ≤ 10^9.
''', '''
from heapq import heappop, heappush

n, m = map(int, input().split())
p, q, s, t = map(int, input().split())
canh = []
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v, d = map(int, input().split())
    canh.append((u, v, d))
    ke[u].append((v, d))
    ke[v].append((u, d))

def xa(goc):
    kc = [None] * (n + 1)
    hang = [(0, goc)]
    while hang:
        d, u = heappop(hang)
        if kc[u] is None:
            kc[u] = d
            for v, dai in ke[u]:
                if kc[v] is None:
                    heappush(hang, (d + dai, v))
    return kc

def dem():
    tu_p, tu_q, tu_s, tu_t = xa(p), xa(q), xa(s), xa(t)
    an, binh = tu_p[q], tu_s[t]
    gap = 0
    for v in range(1, n + 1):
        if tu_p[v] + tu_q[v] == an and tu_s[v] + tu_t[v] == binh:
            if tu_p[v] == tu_s[v] or (v == q and tu_s[v] > an) or (v == t and tu_p[v] > binh):
                gap += 1
    for a, b, d in canh:
        for u, v in ((a, b), (b, a)):
            # An đi con đường này theo chiều từ u sang v
            if tu_p[u] + d + tu_q[v] == an:
                if tu_s[u] + d + tu_t[v] == binh and tu_p[u] == tu_s[u]:
                    return -1
                if tu_s[v] + d + tu_t[u] == binh and abs(tu_p[u] - tu_s[v]) < d:
                    gap += 1
    return gap

print(dem())
''', '''
Tính thời gian ngắn nhất từ bốn ngã tư P, Q, S, T tới mọi nơi bằng thuật toán Dijkstra. Ngã tư v nằm trên một đường ngắn nhất của An khi thời gian từ P tới v cộng thời gian từ v tới Q đúng bằng thời gian từ P tới Q. Với Bình cũng vậy.
Hai bạn gặp nhau tại ngã tư v nếu v nằm trên đường ngắn nhất của cả hai và hai bạn tới v cùng lúc. Riêng ở trường của An, Bình chỉ cần tới muộn hơn hoặc bằng An, vì An ở lại đó. Trường của Bình cũng thế.
Trên một con đường, nếu hai bạn đi ngược chiều thì gặp nhau ở giữa khi giờ xuất phát ở hai đầu chênh nhau ít hơn thời gian đi hết con đường. Mỗi con đường có nhiều nhất một chỗ như vậy.
Nếu hai bạn cùng vào một con đường, cùng chiều, cùng lúc thì mọi điểm trên đó đều là chỗ gặp, kết quả là -1. Đi cùng chiều mà vào khác lúc thì không bao giờ gặp vì hai bạn đi nhanh như nhau.
''', ['5 6\n1 3 4 5\n1 2 10\n2 3 20\n1 3 30\n4 2 10\n2 5 30\n4 5 40', '3 2\n1 3 2 3\n1 3 10\n2 3 20', '2 1\n1 2 2 1\n1 2 5', '3 2\n1 3 1 3\n1 2 4\n2 3 4'], _tb, _tb2,
    an=[('2 1\n1 2 1 2\n1 2 1000000000', 'Cùng nhà, cùng trường.'), ('4 3\n1 2 3 4\n1 2 1\n2 3 5\n3 4 1', 'Không thể gặp nhau.'), ('3 2\n1 2 3 1\n1 2 2\n2 3 9', 'Bình đi ngang qua trường của An.')],
    lon=[(['5000 4999\n1 5000 5000 1\n', T(3, 5000, 1, [1, 1000000000])], 'Hai bạn đi ngược chiều trên một đường dài.'), (['5000 8000\n1 5000 4000 2\n', T(4, 5000, 4, [1, 9]), '\n', E(5, 5000, 3001, [30, 60])], 'N và M lớn nhất.'), (['4000 7999\n1 4000 3999 2\n', T(6, 4000, 2, [5, 5]), '\n', E(7, 4000, 4000, [5000, 9000])], 'Nhiều đường ngắn nhất.')],
    ngoai=('v',))


def _th2(t):
    n, m = so(t)
    a = [1]
    for i in range(1, n):
        a.append(a[-1] + i if a[-1] <= i else a[-1] - i)
    return sorted(a)[m - 1]


bai('icpc20re-j', 5, 'Tìm quy luật của dãy số, chia đôi kết quả', '''
Dãy số nhảy cóc được viết theo quy tắc: số thứ nhất là 1. Với mỗi i từ 1 trở đi, nếu số thứ i không lớn hơn i thì số tiếp theo bằng số thứ i cộng i, ngược lại số tiếp theo bằng số thứ i trừ i. Các số đầu tiên của dãy là 1, 2, 4, 1, 5, 10, 4, 11, 3, ...
Lấy N số đầu tiên của dãy rồi sắp xếp từ nhỏ đến lớn. Hỏi số đứng thứ M là số nào?
Vào: một dòng gồm hai số N và M.
Ra: số đứng thứ M sau khi sắp xếp.
Giới hạn: 1 ≤ M ≤ N ≤ 10^18.
''', '''
n, m = map(int, input().split())
# Mỗi cặp (dau, cuoi) là các số liên tiếp từ dau đến cuoi, mỗi số xuất hiện một lần
doan = [(1, 1)]
i = 1
while i < n:
    # Số thứ i bằng 1. Từ số thứ i + 1 trở đi, dãy giảm i + 1, i, ... xen kẽ dãy tăng 2i + 2, 2i + 3, ...
    con = n - i
    giam = min(i + 1, (con + 1) // 2)
    tang = min(i, con // 2)
    doan.append((i + 2 - giam, i + 1))
    doan.append((2 * i + 2, 2 * i + 1 + tang))
    i = 3 * i + 1

def khong_qua(x):
    return sum(min(cuoi, x) - dau + 1 for dau, cuoi in doan if dau <= x)

trai, phai = 1, 3 * n
while trai < phai:
    giua = (trai + phai) // 2
    if khong_qua(giua) >= m:
        phai = giua
    else:
        trai = giua + 1
print(trai)
''', '''
Hãy viết ra khoảng 15 số đầu tiên và để ý những vị trí có số 1. Đó là các vị trí 1, 4, 13, 40, ...
Nếu số thứ i là 1 thì các số tiếp theo là i + 1, 2i + 2, i, 2i + 3, i - 1, ... Đây là một dãy giảm dần xen kẽ với một dãy tăng dần. Dãy giảm về tới 1 ở vị trí 3i + 1.
Vì vị trí của số 1 tăng gấp ba sau mỗi lần nên chỉ có khoảng 40 khúc như vậy. Mỗi khúc gồm hai đoạn số liên tiếp, khúc cuối cùng có thể bị cắt ngang ở số thứ N.
Đếm được có bao nhiêu số không vượt quá x bằng cách cộng từng đoạn. Dùng chia đôi để tìm x nhỏ nhất sao cho có ít nhất M số không vượt quá x.
''', ['6 1', '6 2', '6 6', '9 5'], lambda r: f"{(n := r.randint(1, 130))} {r.randint(1, n)}", _th2,
    an=[('1 1', 'Dãy chỉ có một số.'), ('13 13', 'Vừa hết một khúc.'), ('14 13', 'Vừa sang khúc mới.')],
    lon=[('1000000000000000000 1000000000000000000', 'Số lớn nhất của dãy dài nhất.'), ('1000000000000000000 1', 'Số nhỏ nhất của dãy dài nhất.'), ('1000000000000000000 523456789012345678', 'Một số ở giữa.'), ('123456789012345678 98765432109876543', 'N và M bất kỳ.')],
    ngoai=('i', 'x'))


def _lcg(r):
    while True:
        diem = [(r.randint(-9, 9), r.randint(-9, 9)) for _ in range(14)]
        bao = _bao_loi(diem)
        if 6 <= len(bao) <= 9:
            return '\n'.join([str(len(bao)), *(f'{x} {y}' for x, y in bao)])


def _lcg2(t):
    (n,), *diem = dong(t)
    tot = [0] * n
    for c in combinations(range(n), 6):
        chu_vi = sum(dist(diem[a], diem[b]) for a, b in zip(c, c[1:] + c[:1]))
        for i in c:
            tot[i] = max(tot[i], chu_vi)
    return [f'{x:.3f}' for x in tot]


bai('icpc20re-k', 5, 'Quy hoạch động trên đa giác lồi', '''
Khu vườn có N cột mốc, là N đỉnh của một đa giác lồi. Người ta chọn 6 cột mốc rồi giăng dây nối chúng lại theo thứ tự đi vòng quanh, thành một hình lục giác.
Với mỗi cột mốc, hãy tính độ dài dây lớn nhất trong các cách chọn có cột mốc đó.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai số X_i và Y_i là tọa độ của một cột mốc. Các cột mốc được ghi theo thứ tự đi vòng quanh đa giác. Không có ba cột mốc nào thẳng hàng.
Ra: gồm N dòng, dòng thứ i là độ dài dây lớn nhất khi chọn cột mốc thứ i, viết với 3 chữ số thập phân.
Giới hạn: 6 ≤ N ≤ 80, -10^6 ≤ X_i, Y_i ≤ 10^6.
''', '''
from math import dist

n = int(input())
diem = [tuple(map(int, input().split())) for _ in range(n)]

def noi(truoc, mot, it_nhat):
    """Đường dài nhất có thêm một đoạn dây: kq[i][d] đi từ cột i tới cột cách nó d vị trí."""
    kq = []
    for i in range(n):
        hang = [0.0] * n
        for d in range(it_nhat + 1, n):
            hang[d] = max([truoc[i][k] + mot[(i + k) % n][d - k] for k in range(it_nhat, d)])
        kq.append(hang)
    return kq

mot = [[dist(diem[i], diem[(i + d) % n]) for d in range(n)] for i in range(n)]
ba = noi(noi(mot, mot, 1), mot, 2)
for i in range(n):
    # Lục giác gồm ba đoạn dây đi từ i tới j và ba đoạn đi tiếp từ j về i
    print(f'{max(ba[i][d] + ba[(i + d) % n][n - d] for d in range(3, n - 2)):.3f}')
''', '''
Thử mọi cách chọn 6 cột mốc thì có quá nhiều cách khi N = 80. Hãy ghép từ những đường ngắn hơn.
Gọi F1(i, j) là độ dài đoạn dây từ cột i thẳng tới cột j. Gọi F2(i, j) là đường dài nhất gồm 2 đoạn dây đi từ i tới j theo chiều đi vòng, F3(i, j) là đường gồm 3 đoạn dây.
Muốn tính F2(i, j) thì thử cột k nằm giữa i và j, lấy F1(i, k) + F1(k, j) lớn nhất. Tương tự F3(i, j) lấy từ F2(i, k) + F1(k, j).
Lục giác chứa cột i gồm ba đoạn từ i tới một cột j, rồi ba đoạn từ j vòng về i. Vậy kết quả của cột i là giá trị lớn nhất của F3(i, j) + F3(j, i). Tổng cộng khoảng N x N x N phép tính.
''', ['6\n1 2\n1 3\n2 4\n3 3\n3 2\n2 1', '8\n3 1\n6 1\n8 3\n8 6\n6 8\n3 8\n1 6\n1 3'], _lcg, _lcg2,
    an=[('6\n-1000000 0\n-900000 -900000\n0 -1000000\n1000000 0\n900000 900000\n0 1000000', 'Khu vườn rộng nhất.')],
    lon=[('80\n' + '\n'.join(f'{i} {i * i}' for i in range(80)), 'N lớn nhất.'), ('79\n' + '\n'.join(f'{i * 100 - 4000} {i * i * 150 - 7000}' for i in range(79)), 'N lẻ, tọa độ có cả số âm.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'}, ngoai=('F1', 'F2', 'F3', 'i', 'j', 'k'))


def _bt(r):
    n = r.randint(3, 70)
    return f'{n} {r.choice([1, 2, 3, 4, 5, 7, 12, 20])} {r.choice([1, 2, 3, 5, 8, 11])} {r.choice([1, 2, 4, 6, 10, 21])}'


def _bt2(t):
    n, x, y, z = so(t)
    hop = [(max(a, b, n - a - b) - min(a, b, n - a - b)) for a in range(1, n) if str(x) in str(a)
           for b in range(1, n - a) if str(y) in str(b) and str(z) in str(n - a - b)]
    return min(hop, default=-1)


bai('icpc20re-l', 4, 'Thử có chọn lọc', '''
Cô giáo cho Lan bốn số nguyên dương N, X, Y, Z. Lan phải tìm ba số nguyên dương A, B, C có tổng bằng N, sao cho khi viết ra thì trong A có X, trong B có Y và trong C có Z. Trong A có X nghĩa là các chữ số của X xuất hiện liền nhau, đúng thứ tự trong A. Ví dụ trong 1334 có 33, nhưng trong 3134 không có 33.
Có thể có nhiều cách chọn. Lan muốn hiệu giữa số lớn nhất và số nhỏ nhất trong ba số A, B, C là nhỏ nhất. Hãy tìm hiệu đó.
Vào: một dòng gồm bốn số N, X, Y, Z.
Ra: hiệu nhỏ nhất. In ra -1 nếu không có cách chọn nào.
Giới hạn: 1 ≤ N, X, Y, Z ≤ 2000.
''', '''
n, x, y, z = map(int, input().split())

def chua(k):
    """Các số nhỏ hơn n có chứa số k."""
    return [i for i in range(1, n) if str(k) in str(i)]

def tim():
    hang_a, hang_b, hang_c = chua(x), chua(y), set(chua(z))
    tot = -1
    for a in hang_a:
        for b in hang_b:
            c = n - a - b
            if c <= 0:
                break
            if c in hang_c:
                hieu = max(a, b, c) - min(a, b, c)
                if tot == -1 or hieu < tot:
                    tot = hieu
    return tot

print(tim())
''', '''
Nếu thử mọi bộ ba A, B, C thì quá nhiều. Nhưng khi đã biết A và B thì C chỉ có một giá trị, là N - A - B.
Trước hết lọc ra danh sách các số có chứa X và danh sách các số có chứa Y. Các số không thỏa mãn thì không cần xét.
Với mỗi cặp A, B, tính C rồi kiểm tra C có chứa Z không. Để kiểm tra nhanh, lập sẵn một tập hợp gồm các số có chứa Z.
Danh sách tăng dần nên khi A + B không còn nhỏ hơn N thì dừng luôn vòng lặp của B. Trong Python, viết str(X) in str(A) để biết trong A có X hay không.
''', ['517 33 34 35', '100 7 8 9', '50 30 30 1'], _bt, _bt2,
    an=[('1 1 1 1', 'Số nhỏ nhất.'), ('3 1 1 1', 'Ba số đều bằng 1.'), ('600 200 200 200', 'Hiệu bằng 0.')],
    lon=[('2000 1 1 1', 'Rất nhiều số chứa chữ số 1.'), ('2000 2000 2000 2000', 'Bốn số lớn nhất.'), ('1999 9 8 7', 'Các chữ số khác nhau.'), ('2000 12 5 660', 'Số chữ số khác nhau.')],
    ngoai=('A', 'B', 'C'))


def _tt2(t):
    n, k, x = so(t)
    coc = [0.0] * len(range(0, n, k))
    # Giữ mọi cốc bằng nhau thật lâu, các bạn luôn uống cốc đầy nhất
    for _ in range(600):
        muc = (sum(coc) + x) / len(coc)
        coc = [0.0] + [muc] * (len(coc) - 1)
    coc = coc[1:]
    while len(coc) > 1:
        coc = [c + x / len(coc) for c in coc][1:]
    return f'{(coc[0] if coc else 0) + x:.3f}'


bai('icpc20re-m', 5, 'Trò chơi: tìm chiến thuật tốt nhất', '''
Trên bàn có N cốc rỗng rất to xếp thành một hàng. Cô giáo và các bạn chơi nhiều lượt. Mỗi lượt, cô rót tổng cộng X lít trà vào các cốc, chia cho các cốc thế nào cũng được, kể cả số lít lẻ. Sau đó các bạn chọn K cốc liền nhau và uống hết trà trong các cốc đó.
Cô có thể dừng trò chơi ngay sau khi rót ở một lượt bất kỳ. Lúc đó các bạn không uống nữa. Cô muốn khi dừng có một cốc chứa thật nhiều trà. Các bạn thì luôn uống sao cho cô được ít nhất.
Cô chơi bao nhiêu lượt cũng được. Hỏi cô có thể tiến sát tới lượng trà nhiều nhất là bao nhiêu lít trong một cốc?
Vào: một dòng gồm ba số N, K, X.
Ra: lượng trà nhiều nhất, viết với 3 chữ số thập phân.
Giới hạn: 1 ≤ K ≤ N ≤ 1000, 1 ≤ X ≤ 1000.
''', '''
n, k, x = map(int, input().split())
# Chỉ dùng các cốc cách nhau k vị trí, mỗi lượt các bạn chỉ uống được một cốc trong số đó
coc = (n + k - 1) // k
muc = x
for con in range(1, coc):
    muc += x / con
print(f'{muc:.3f}')
''', '''
Nếu hai cốc có trà nằm gần nhau thì các bạn uống được cả hai. Hãy chỉ rót vào các cốc 1, K + 1, 2K + 1, ... Mỗi lượt các bạn chỉ uống được một cốc trong số này. Gọi C là số cốc như vậy.
Ngược lại, các bạn có thể chia N cốc thành C nhóm, mỗi nhóm không quá K cốc liền nhau, và mỗi lượt uống hết một nhóm. Vì vậy cô không thể làm tốt hơn trò chơi chỉ có C cốc, mỗi lượt bị uống một cốc.
Trong trò chơi với C cốc, cứ rót cho mọi cốc bằng nhau. Sau rất nhiều lượt, các cốc còn trà sẽ có gần X lít, vì C - 1 cốc có X lít cộng thêm X lít mới rót thì chia đều được X lít mỗi cốc.
Lúc này cô thôi rót vào cốc vừa bị uống. Rót đều cho C - 1 cốc, rồi C - 2 cốc, cho tới khi còn 1 cốc. Mỗi lần mức trà tăng thêm X / (C - 1), X / (C - 2), ..., X / 1. Cộng với X lít ban đầu là ra kết quả.
''', ['2 2 1', '3 1 2', '10 4 6'], lambda r: f"{(n := r.randint(1, 12))} {r.randint(1, n)} {r.randint(1, 20)}", _tt2,
    an=[('1 1 1', 'Chỉ có một cốc.'), ('5 4 1000', 'X lớn nhất.'), ('6 3 5', 'N chia hết cho K.')],
    lon=[('1000 1 1000', 'Nhiều cốc nhất.'), ('1000 1000 1000', 'Các bạn uống được mọi cốc.'), ('1000 7 999', 'N không chia hết cho K.')],
    ngoai=('C',))
