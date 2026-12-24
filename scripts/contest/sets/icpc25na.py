"""ICPC vòng Quốc gia 2025. PyHero viết lại đề, lời giải và test.

Đề gốc có bài nhận nhiều đáp án hoặc chấm bằng hỏi đáp, bản này đổi câu hỏi để chỉ có một đáp số:
a: dùng năm câu khác với lời thề của kỳ thi.
e: yêu cầu in đúng nghiệm xây dựng theo công thức cho sẵn.
h: hỏi hai số L0 và S1 thay vì hỏi xâu.
j: hỏi số kết nối ít nhất phải xóa thay vì hỏi một cách xóa.
k: cho sẵn kết quả các lần cân thay vì hỏi đáp với máy chấm.
"""
import random
from fractions import Fraction
from itertools import combinations, groupby, permutations, product
from math import prod

from kit import R, X, bai, dong

bai('icpc25na-a', 4, 'Danh sách các xâu', '''
Trước giờ thi, các thí sinh cùng đọc năm lời hứa của đội tuyển:
1. TU MINH LAM BAI
2. KHONG NHO NGUOI NGOAI
3. TON TRONG BAN TO CHUC
4. VUI VE VOI MOI NGUOI
5. KHONG BO CUOC
Cho số P, hãy in lời hứa thứ P. Chỉ in phần chữ, không in số thứ tự.
Vào: số P.
Ra: lời hứa thứ P, viết hoa và không dấu như trên.
Giới hạn: 1 ≤ P ≤ 5.
''', '''
LOI_HUA = [
    'TU MINH LAM BAI',
    'KHONG NHO NGUOI NGOAI',
    'TON TRONG BAN TO CHUC',
    'VUI VE VOI MOI NGUOI',
    'KHONG BO CUOC',
]
p = int(input())
print(LOI_HUA[p - 1])
''', '''
Cất năm lời hứa vào một danh sách theo đúng thứ tự.
Phần tử đầu tiên của danh sách có chỉ số 0, nên lời hứa thứ P nằm ở chỉ số P - 1.
Nên chép và dán các câu từ đề bài để không gõ sai chữ nào.
In phần tử có chỉ số P - 1. Cách này gọn hơn viết năm câu lệnh if, và dễ sửa khi danh sách thay đổi.
''', ['2', '5'], lambda r: str(r.randint(1, 5)),
    lambda t: 'TU MINH LAM BAI|KHONG NHO NGUOI NGOAI|TON TRONG BAN TO CHUC|VUI VE VOI MOI NGUOI|KHONG BO CUOC'.split('|')[int(t) - 1],
    an=[('1', 'Lời hứa đầu tiên.'), ('3', 'Lời hứa ở giữa.'), ('4', 'Lời hứa thứ tư.')])


def _bong2(t):
    b = dong(t)[1:]
    kq = 0
    for c in product(range(-1, len(b)), repeat=max(x[0] for x in b)):
        if all(i < 0 or giay < b[i][0] for giay, i in enumerate(c)):
            kq = max(kq, sum((v + c.count(i)) ** 2 for i, (_, v) in enumerate(b)))
    return kq


bai('icpc25na-b', 5, 'Quy hoạch động, dồn sức vào ít chỗ', '''
Ở kỳ thi, mỗi lần có đội giải được một bài thì một quả bóng được mang tới bàn của đội đó. Có N quả bóng, quả thứ i đang chứa V_i lít khí và sẽ bị mang đi sau T_i giây kể từ lúc bắt đầu thi.
Bạn Phong bắt đầu bơm từ lúc bắt đầu thi. Mỗi giây, Phong bơm đúng 1 lít vào một quả bóng chưa bị mang đi, hoặc nghỉ. Như vậy, quả thứ i chỉ được bơm trong T_i giây đầu tiên.
Độ đẹp của một quả bóng là bình phương của số lít khí trong quả bóng lúc bị mang đi. Hãy tính tổng độ đẹp lớn nhất của N quả bóng.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm T_i và V_i.
Ra: tổng độ đẹp lớn nhất.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ T_i ≤ 10^9, 0 ≤ V_i ≤ 10^6.
''', '''
n = int(input())
bong = sorted(tuple(map(int, input().split())) for _ in range(n))

# them[i]: độ đẹp tăng thêm nhiều nhất khi đã dùng hết thời gian tới moc[i]
moc = [0]
them = [0]
for t, v in bong:
    # Bơm quả này suốt từ một mốc trước đó tới lúc nó bị mang đi, được d lít thì tăng thêm d * (d + 2 * v)
    them.append(max(x + (t - m) * (t - m + 2 * v) for x, m in zip(them, moc)))
    moc.append(t)
print(max(them) + sum(v * v for t, v in bong))
''', '''
Bình phương tăng càng lúc càng nhanh. Nếu đang chia sức cho hai quả bóng thì dồn hết sang một quả sẽ không kém hơn. Vậy nên bơm liền một mạch cho từng quả.
Xếp các quả bóng theo thời điểm bị mang đi. Cách tốt nhất có dạng: chọn một số quả, mỗi quả được bơm suốt từ lúc quả được chọn trước đó bị mang đi cho tới lúc chính nó bị mang đi.
Bơm d lít vào quả đang có v lít thì độ đẹp tăng thêm (v + d) x (v + d) - v x v = d x (d + 2v).
Quy hoạch động: với mỗi quả, thử mọi quả được chọn ngay trước nó và giữ kết quả lớn nhất. Cuối cùng cộng thêm tổng các V_i x V_i ban đầu.
''', ['3\n2 5\n4 1\n3 3', '2\n6 0\n1 2'], lambda r: '\n'.join([str(n := r.randint(1, 4)), *(f'{r.randint(1, 5)} {r.randint(0, 6)}' for _ in range(n))]), _bong2,
    an=[('1\n1 0', 'Chỉ có một quả bóng.'), ('3\n4 1\n4 5\n4 2', 'Các quả bóng bị mang đi cùng lúc.'), ('4\n1 5\n2 5\n3 5\n4 5', 'Nên bơm đều hay bơm dồn.')],
    lon=[(['1000\n', '\n'.join(f'{(i * 7919 + 13) % 1000 * 1000 + 1000} {(i * 104729) % 5000}' for i in range(1000))], 'N lớn nhất.'),
         ('2\n1000000000 1000000\n1 1000000', 'T_i và V_i lớn nhất.'), (['1000\n', '\n'.join(f'{i + 1} {(1000 - i) * 1000}' for i in range(1000))], 'Quả mang đi càng sớm thì có càng nhiều khí.')],
    ten={'T_i': '[x[0] for x in dong[1:]]', 'V_i': '[x[1] for x in dong[1:]]'})


def _bo2(t):
    d = t.split('\n')
    n, m = map(int, d[0].split())
    b = d[1:]
    kq = 0
    for c in product((0, 1), repeat=(n - 1) * (m - 1)):
        def nuoc(i, j):
            return c[i * (m - 1) + j] if 0 <= i < n - 1 and 0 <= j < m - 1 else 0
        for i, j in product(range(n), range(m)):
            tl, tr, dl, dr = nuoc(i - 1, j - 1), nuoc(i - 1, j), nuoc(i, j - 1), nuoc(i, j)
            canh = (tl != tr) + (dl != dr) + (tl != dl) + (tr != dr)
            if canh > 2 or b[i][j] != '.' and (canh or tl != (b[i][j] == 'X')):
                break
        else:
            kq += 1
    return kq


def _bo(r, n=None, m=None, day=None):
    n, m = n or r.randint(1, 4), m or r.randint(1, 4)
    day = r.choice([0, 0.1, 0.25]) if day is None else day
    return '\n'.join([f'{n} {m}', *(''.join(r.choice('XD') if r.random() < day else '.' for _ in range(m)) for _ in range(n))])


bai('icpc25na-c', 5, 'Quy hoạch động theo cột, trạng thái là số nhị phân', '''
Cho một bảng gồm R hàng và C cột. Mỗi ô là ô trắng, ô đỏ hoặc ô xanh. Bình vẽ lên bảng một số đường khép kín làm bờ ngăn giữa đất và nước, cũng có thể không vẽ đường nào.
Mỗi đường gồm nhiều đoạn thẳng, mỗi đoạn nối tâm của hai ô trắng có chung cạnh. Một đường không được cắt hay chạm vào chính nó. Hai đường khác nhau không có điểm chung, nhưng một đường có thể nằm hẳn bên trong đường khác.
Mỗi khi đi qua một đường thì chuyển từ đất sang nước hoặc từ nước sang đất. Phần sát mép bảng luôn là đất.
Ô đỏ phải nằm hoàn toàn trên đất, ô xanh phải nằm hoàn toàn trong nước. Hãy đếm số hình vẽ khác nhau.
Ví dụ bảng gồm 3 hàng và 3 cột có ô chính giữa màu xanh thì chỉ có một hình vẽ: đường khép kín đi qua tâm của 8 ô còn lại.
Vào: dòng đầu là R và C; R dòng tiếp theo, mỗi dòng gồm C ký tự, trong đó . là ô trắng, D là ô đỏ, X là ô xanh.
Ra: số dư khi chia số hình vẽ cho 1000000007.
Giới hạn: 1 ≤ R ≤ 8, 1 ≤ C ≤ 50.
''', '''
MOD = 10 ** 9 + 7
r, c = map(int, input().split())
bang = [input() for _ in range(r)]

# Tâm các ô chia bảng thành các ô vuông nhỏ, mỗi ô vuông là đất (0) hoặc nước (1)
# Một cột ô vuông là số nhị phân r - 1 bit. Xét hai cột cạnh nhau p và q
cap = []
for p in range(2 ** (r - 1)):
    for q in range(2 ** (r - 1)):
        # Bit i của tren_p, p, tren_q, q là bốn ô vuông quanh tâm của ô ở hàng i
        tren_p, tren_q = p << 1, q << 1
        # Hai ô chéo nhau là đất, hai ô chéo kia là nước thì các đường chạm nhau
        if (tren_p ^ tren_q) & (p ^ q) & (tren_p ^ p) == 0:
            cap.append((p, q, tren_p | p | tren_q | q, tren_p & p & tren_q & q))

dem = [1] + [0] * (2 ** (r - 1) - 1)
for j in range(c):
    do = sum(1 << i for i in range(r) if bang[i][j] == 'D')
    xanh = sum(1 << i for i in range(r) if bang[i][j] == 'X')
    moi = [0] * len(dem)
    for p, q, co_nuoc, toan_nuoc in cap:
        if co_nuoc & do == 0 and toan_nuoc & xanh == xanh:
            moi[q] += dem[p]
    dem = [x % MOD for x in moi]
# Bên phải cột cuối cùng phải là đất
print(dem[0])
''', '''
Nối tâm của các ô cạnh nhau thì được một lưới các ô vuông nhỏ. Các đường bờ đi theo cạnh của lưới, nên mỗi ô vuông nhỏ là đất hoặc là nước. Chỉ cần đếm số cách điền đất và nước.
Xét bốn ô vuông nhỏ quanh tâm của một ô trong bảng. Ô đỏ cần cả bốn là đất, ô xanh cần cả bốn là nước. Ô trắng chỉ cấm một kiểu: hai ô chéo nhau là đất, hai ô chéo kia là nước, vì khi đó các đường chạm nhau.
Mỗi cột ô vuông nhỏ là một số nhị phân có R - 1 bit. Điều kiện trên chỉ liên quan tới hai cột cạnh nhau.
Quy hoạch động từ trái sang phải: dem[q] là số cách điền sao cho cột cuối là q. Phần ngoài lưới luôn là đất, nên bắt đầu với cột 0 và kết thúc cũng với cột 0.
''', ['3 4\n....\n.X..\n....', '4 4\n....\n.D..\n....\n....'], _bo, _bo2,
    an=[('1 1\n.', 'Bảng chỉ có một ô.'), ('1 3\n.X.', 'Ô xanh ở sát mép bảng.'), ('3 3\n...\n...\n...', 'Mọi ô đều trắng.'), ('4 5\n.....\n.X.X.\n..D..\n.....', 'Có cả ô đỏ và ô xanh.')],
    lon=[(_bo(random.Random(3), 8, 50, 0), 'R và C lớn nhất, mọi ô đều trắng.'), ('8 50\n' + '\n'.join(''.join('X' if i in (2, 5) and j % 9 == 4 else 'D' if i == 4 and j % 7 == 1 else '.' for j in range(50)) for i in range(8)), 'Có ô đỏ và ô xanh.')])


def _doi2(t):
    a = dong(t)[1]

    def thu(ds):
        if not ds:
            return {0: 1}
        d, sau = ds[0], ds[1:]
        kq = dict(thu(sau))
        for i, x in enumerate(sau):
            if abs(x - d) <= 1:
                for k, v in thu(sau[:i] + sau[i + 1:]).items():
                    kq[k + 1] = kq.get(k + 1, 0) + v
        return kq
    kq = thu(a)
    return kq[max(kq)] % 998244353


bai('icpc25na-d', 4, 'Sắp xếp, quy tắc nhân', '''
Một câu lạc bộ âm nhạc có N bạn, bạn thứ i có trình độ A_i. Không có hai bạn nào cùng trình độ.
Đội trưởng muốn chọn một số bạn rồi ghép thành từng đôi để tập. Hai bạn trong một đôi phải có trình độ chênh nhau không quá 1. Mỗi bạn ở nhiều nhất một đôi.
Đội trưởng muốn ghép được nhiều đôi nhất. Hãy đếm số cách ghép có nhiều đôi nhất. Hai cách là khác nhau nếu có một đôi chỉ xuất hiện ở một trong hai cách.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i khác nhau.
Ra: số dư khi chia số cách ghép cho 998244353.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ A_i ≤ 10^9.
''', '''
MOD = 998244353
n = int(input())
a = sorted(map(int, input().split()))
cach = 1
dai = 0
for i in range(n):
    dai += 1
    # Hết một nhóm các trình độ liên tiếp
    if i == n - 1 or a[i + 1] != a[i] + 1:
        if dai % 2 == 1:
            cach = cach * ((dai + 1) // 2) % MOD
        dai = 0
print(cach)
''', '''
Các trình độ đều khác nhau, nên hai bạn trong một đôi phải chênh nhau đúng 1.
Sắp xếp rồi chia thành các nhóm gồm những số nguyên liên tiếp. Các nhóm không ảnh hưởng tới nhau, nên số cách ghép của cả câu lạc bộ là tích số cách của từng nhóm.
Nhóm có số bạn chẵn thì ghép được hết, và chỉ có một cách: hai bạn thấp nhất một đôi, hai bạn tiếp theo một đôi, cứ như vậy.
Nhóm có số bạn lẻ thì phải bỏ ra đúng một bạn. Hai bên của bạn đó đều phải còn số bạn chẵn, nên chỉ bỏ được bạn thứ 1, 3, 5, ... Có (số bạn + 1) / 2 cách.
''', ['8\n3 10 4 7 12 5 11 20', '4\n9 6 8 7'], lambda r: f"{(n := r.randint(1, 7))}\n{' '.join(map(str, r.sample(range(1, n + r.randint(1, 6)), n)))}", _doi2,
    an=[('1\n5', 'Chỉ có một bạn.'), ('3\n1 100 1000000000', 'Không ghép được đôi nào.'), ('7\n7 6 5 4 3 2 1', 'Một nhóm có số bạn lẻ.')],
    lon=[('5000\n' + ' '.join(str(i * 5 % 5003 + i * 5 % 5003 // 7 * 3 + 1) for i in range(1, 5001)), 'N lớn nhất, có nhiều nhóm.'), ('4999\n' + ' '.join(str(10 ** 9 - i) for i in range(4999)), 'Một nhóm rất dài.')])

_NT = [2, 3, 5, 7, 11, 13]


def _fermat2(t):
    (n, p), a = dong(t)
    b = a.pop()
    m = prod(a)
    k = 1
    while (k * m + 1) % b:
        k += 1
    x = [n ** (k * m // y) % p for y in a]
    y = n ** ((k * m + 1) // b) % p
    assert (sum(u ** v for u, v in zip(x, a)) - y ** b) % p == 0 and 0 not in x and y
    return [[*x, y]]


def _fermat(r):
    n = r.randint(1, 3)
    return f"{n} {r.choice([p for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 101) if p > n])}\n{' '.join(map(str, r.sample(_NT, n + 1)))}"


def _nguyen_to(bat_dau, sl, buoc):
    ra = []
    x = bat_dau
    while len(ra) < sl:
        if x > 1 and all(x % i for i in range(2, int(x ** 0.5) + 1)):
            ra.append(x)
        x += buoc
    return ra


bai('icpc25na-e', 5, 'Số dư, nghịch đảo, lũy thừa nhanh', '''
Định lý lớn Fermat nói rằng khi n lớn hơn 2 thì không có ba số nguyên dương nào thỏa mãn x^n + y^n = z^n. Nhưng nếu chỉ cần hai vế có cùng số dư, và các số mũ là những số nguyên tố khác nhau, thì luôn tìm được nghiệm.
Cho N + 1 số nguyên tố khác nhau A_1, A_2, ..., A_N, B và số nguyên tố P lớn hơn N. Cần tìm các số nguyên dương X_1, X_2, ..., X_N, Y nhỏ hơn P sao cho X_1^A_1 + X_2^A_2 + ... + X_N^A_N và Y^B có cùng số dư khi chia cho P.
Đề gốc nhận mọi nghiệm. Bản này yêu cầu in đúng nghiệm được xây dựng như sau. Gọi M là tích A_1 x A_2 x ... x A_N, gọi K là số nguyên dương nhỏ nhất sao cho K x M + 1 chia hết cho B. Khi đó:
X_i là số dư khi chia N^(K x M / A_i) cho P, còn Y là số dư khi chia N^((K x M + 1) / B) cho P.
Vào: dòng đầu là N và P; dòng thứ hai gồm N + 1 số A_1, A_2, ..., A_N, B.
Ra: một dòng gồm N + 1 số X_1, X_2, ..., X_N, Y.
Giới hạn: 1 ≤ N ≤ 50, N < P ≤ 999999999999999989, 2 ≤ A_i ≤ 999999937, 2 ≤ B ≤ 999999937.
''', '''
from math import prod

n, p = map(int, input().split())
*a, b = map(int, input().split())
m = prod(a)
# k * m chia b phải dư b - 1, tức là k bằng nghịch đảo của -m theo số dư b
k = pow(-m, -1, b)
x = [pow(n, k * m // y, p) for y in a]
print(*x, pow(n, (k * m + 1) // b, p))
''', '''
Vì sao nghiệm này đúng? X_i^A_i có cùng số dư với N^(K x M). Cộng N số như vậy thì được N x N^(K x M) = N^(K x M + 1), cũng chính là Y^B.
M không chia hết cho B vì các số nguyên tố đều khác nhau, nên luôn có K. Nhưng B có thể gần 10^9, thử từng K thì quá lâu.
Cần K x M chia B dư B - 1. Python tính được ngay bằng pow(-M, -1, B), gọi là nghịch đảo của -M theo số dư B.
Các số mũ có thể dài hàng trăm chữ số. Đừng tính lũy thừa rồi mới chia lấy dư, hãy dùng pow(N, số mũ, P) để lấy số dư ngay trong lúc nhân.
''', ['2 7\n3 2 5', '3 101\n2 3 7 5'], _fermat, _fermat2,
    an=[('1 2\n2 3', 'P nhỏ nhất.'), ('1 13\n5 2', 'N bằng 1 nên mọi số đều bằng 1.'), ('2 3\n7 11 2', 'P chỉ hơn N đúng 1.')],
    lon=[('50 999999999999999989\n' + ' '.join(map(str, _nguyen_to(999999937, 51, -1))), 'Các số lớn nhất.'), ('49 1000000007\n' + ' '.join(map(str, _nguyen_to(2, 49, 1))) + ' 999999937', 'B lớn nhất.')])


def _gia_vi2(t):
    a = dong(t)[1]
    n = len(a)
    kq = 0
    for i, j in combinations(range(n + 1), 2):
        b = a[:i] + a[i:j][::-1] + a[j:]
        kq = max(kq, *(sum(b[:k]) for k in range(n + 1)))
    return kq


bai('icpc25na-f', 4, 'Tổng dồn, quét một lượt', '''
Có N lọ gia vị xếp thành hàng trên băng chuyền đi tới nồi súp. Lọ thứ i làm độ ngon của nồi súp thay đổi A_i đơn vị, A_i âm nghĩa là làm súp dở đi.
Đầu bếp chỉ kịp làm hai việc. Việc thứ nhất: chọn một đoạn gồm các lọ liên tiếp rồi đảo ngược thứ tự của các lọ trong đoạn đó. Việc thứ hai: dừng băng chuyền sau một số lọ, các lọ còn lại bị bỏ đi.
Độ ngon của nồi súp là tổng của những lọ đã dùng. Có thể dừng ngay từ đầu, khi đó độ ngon bằng 0.
Hãy tìm độ ngon lớn nhất.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i.
Ra: độ ngon lớn nhất.
Giới hạn: 1 ≤ N ≤ 10000, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
dau = 0      # tổng các lọ đã xét
dau_max = 0  # tổng lớn nhất của một đoạn đầu
tot = 0      # tốt nhất: một đoạn đầu cộng với một đoạn khác kết thúc ở lọ đang xét
kq = 0
for x in a:
    tot = max(tot, dau_max) + x
    dau += x
    dau_max = max(dau_max, dau)
    kq = max(kq, tot, dau_max)
print(kq)
''', '''
Giả sử đảo đoạn từ lọ L tới lọ R rồi dừng băng chuyền ở giữa đoạn đã đảo. Những lọ đã dùng là L - 1 lọ đầu tiên và một số lọ ở cuối đoạn, tức là một đoạn kết thúc ở lọ R.
Vậy bài toán trở thành: chọn một đoạn đầu và một đoạn liên tiếp nằm sau nó sao cho tổng lớn nhất. Cả hai đoạn đều được phép không có lọ nào.
Quét từ trái sang phải, giữ tổng lớn nhất của một đoạn đầu.
Giữ thêm tot là kết quả tốt nhất khi đoạn thứ hai kết thúc ở lọ đang xét: hoặc nối tiếp đoạn thứ hai, hoặc mở đoạn thứ hai ngay sau đoạn đầu tốt nhất.
''', ['6\n2 4 -9 -1 5 3', '3\n-2 -5 -1'], lambda r: f"{(n := r.randint(1, 7))}\n{' '.join(str(r.randint(-9, 9)) for _ in range(n))}", _gia_vi2,
    an=[('1\n7', 'Chỉ có một lọ.'), ('1\n-7', 'Chỉ có một lọ làm súp dở đi.'), ('5\n-3 -4 8 -1 6', 'Đoạn đầu không dùng lọ nào.'), ('5\n4 -1 5 -2 3', 'Nên dùng hết hay bỏ bớt.')],
    lon=[(['10000\n', R(3, 10000, -10 ** 9, 10 ** 9)], 'N lớn nhất.'), (['10000\n', X(10000, '1000000000', ' ')], 'Các số lớn nhất.'), (['10000\n', X(10000, '-1000000000', ' ')], 'Các số nhỏ nhất.')])


def _gan2(t):
    d = t.split('\n')
    s = ['A'] * int(d[0].split()[0])
    kq = []
    for x in d[1:]:
        x = x.split()
        if x[0] == '1':
            l, r = int(x[1]), int(x[2])
            s[l:r + 1] = x[3] * (r - l + 1)
        else:
            kq.append(sum(max(0, len(list(g)) - int(x[1])) for _, g in groupby(s)))
    return kq


def _gan(r, n=None, q=None, hoi=0.4, abc='ABC'):
    n, q = n or r.randint(1, 10), q or r.randint(1, 8)
    ra = []
    for i in range(q):
        if i == q - 1 or r.random() < hoi:
            ra.append(f'2 {r.randint(1, max(1, r.choice([n, n // 3, n // 9, n // 100])))}')
        else:
            u = r.randint(0, n - 1)
            v = min(n - 1, u + r.randint(0, r.choice([n, n // 9, n // 100])))
            ra.append(f'1 {u} {v} {r.choice(abc)}')
    return '\n'.join([f'{n} {q}', *ra])


bai('icpc25na-g', 5, 'Lưu xâu dài thành các đoạn', '''
Có một xâu gồm N ký tự, các vị trí đánh số từ 0 đến N - 1. Lúc đầu mọi ký tự đều là A. Có Q lệnh thuộc hai loại:
1 L R C: đổi mọi ký tự từ vị trí L đến vị trí R thành C, là một chữ cái in hoa.
2 K: hỏi phải xóa ít nhất bao nhiêu ký tự để không còn chỗ nào có hơn K ký tự giống nhau đứng liền nhau. Lệnh này chỉ hỏi, xâu không thay đổi.
Vào: dòng đầu là N và Q; Q dòng tiếp theo, mỗi dòng là một lệnh.
Ra: với mỗi lệnh loại 2, in đáp số trên một dòng.
Giới hạn: 1 ≤ N ≤ 10^9, 1 ≤ Q ≤ 1000, 0 ≤ L ≤ R ≤ N - 1, 1 ≤ K ≤ N, có ít nhất một lệnh loại 2.
''', '''
from bisect import bisect_left, bisect_right

n, q = map(int, input().split())
# Các đoạn ký tự giống nhau: vị trí bắt đầu và chữ cái. Phần tử cuối đánh dấu chỗ hết xâu
dau = [0, n]
chu = ['A', '']
for _ in range(q):
    lenh = input().split()
    if lenh[0] == '1':
        l, r, c = int(lenh[1]), int(lenh[2]), lenh[3]
        i = bisect_left(dau, l)
        j = bisect_right(dau, r + 1)
        # Các đoạn bắt đầu trong khoảng từ l tới r + 1 bị thay bằng nhiều nhất hai đoạn mới
        sau = chu[j - 1]
        moi = []
        if i == 0 or chu[i - 1] != c:
            moi.append((l, c))
        if sau != c:
            moi.append((r + 1, sau))
        dau[i:j] = [x for x, _ in moi]
        chu[i:j] = [y for _, y in moi]
    else:
        k = int(lenh[1])
        print(sum(v - u - k for u, v in zip(dau, dau[1:]) if v - u > k))
''', '''
Xét một đoạn dài nhất gồm các ký tự giống nhau, có độ dài d. Nếu d lớn hơn K thì phải xóa ít nhất d - K ký tự của đoạn đó. Làm như vậy với mọi đoạn là đủ.
Xâu có thể dài tới một tỉ ký tự nên không lưu từng ký tự. Hãy lưu danh sách các đoạn: vị trí bắt đầu và chữ cái.
Lệnh loại 1 xóa mọi đoạn bắt đầu từ L tới R + 1, rồi thêm đoạn bắt đầu tại L có chữ C và đoạn bắt đầu tại R + 1 có chữ cái cũ ở vị trí đó. Nhớ gộp khi hai đoạn cạnh nhau có cùng chữ cái.
Mỗi lệnh chỉ làm tăng nhiều nhất 2 đoạn, nên danh sách có không quá khoảng 2 x Q đoạn. Các vị trí luôn tăng dần nên tìm được bằng bisect.
''', ['10 6\n1 2 7 T\n1 5 5 P\n2 1\n2 2\n1 0 9 A\n2 4', '5 3\n1 0 1 B\n1 2 4 B\n2 3'], _gan, _gan2,
    an=[('1 1\n2 1', 'Xâu chỉ có một ký tự.'), ('6 4\n1 0 5 Z\n2 6\n1 3 3 Z\n2 1', 'Đổi thành chữ cái đang có sẵn.'), ('7 5\n1 3 6 B\n1 0 2 B\n2 2\n1 2 4 A\n2 1', 'Hai đoạn nhập thành một.')],
    lon=[(_gan(random.Random(3), 10 ** 9, 1000, 0.2, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'N và Q lớn nhất.'), ('1000000000 3\n1 999999999 999999999 B\n2 1000000000\n2 1', 'K lớn nhất và nhỏ nhất.'),
         ('3000 1000\n' + '\n'.join(f'1 {3 * i} {3 * i} B' for i in range(900)) + '\n' + '\n'.join(f'2 {i % 3 + 1}' for i in range(100)), 'Rất nhiều đoạn ngắn.')],
    ten={'l': '[int(x[1]) for x in dong[1:] if len(x) == 4]', 'r': '[int(x[2]) for x in dong[1:] if len(x) == 4]', 'k': '[int(x[1]) for x in dong[1:] if len(x) == 2]'}, ngoai=('C',))


def _hai_hoa2(t):
    kq = []
    for n, k in dong(t)[1:]:
        tot = None
        for c in combinations(range(n), k):
            s = ''.join('01'[i in c] for i in range(n))
            l0 = max(map(len, s.split('1')))
            s1 = min(map(len, filter(None, s.split('0'))), default=0)
            v = l0 * (n + 1) - s1
            if tot is None or v < tot[0]:
                tot = v, l0, s1
        kq.append(tot[1:])
    return kq


bai('icpc25na-h', 5, 'Suy luận, chia đều', '''
Xâu nhị phân là xâu chỉ gồm các ký tự 0 và 1. Trong một xâu nhị phân, gọi L0 là số ký tự của đoạn dài nhất gồm toàn số 0 đứng liền nhau. Gọi S1 là số ký tự của đoạn ngắn nhất trong các đoạn số 1, mỗi đoạn số 1 gồm các số 1 liền nhau và không thể kéo dài thêm về hai phía.
Nếu xâu không có số 0 thì L0 = 0. Nếu xâu không có số 1 thì S1 = 0. Ví dụ xâu 1110011011000 có L0 = 3 và S1 = 2.
Xét mọi xâu nhị phân gồm N ký tự, trong đó có đúng K số 1. Hãy tìm xâu có giá trị L0 x (N + 1) - S1 nhỏ nhất.
Có thể có nhiều xâu như vậy, nhưng chúng có cùng L0 và cùng S1. Đề gốc yêu cầu in ra xâu, bản này chỉ yêu cầu in hai số L0 và S1.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm N và K.
Ra: với mỗi câu hỏi, in L0 và S1 của xâu tìm được.
Giới hạn: 1 ≤ T ≤ 100, 1 ≤ N ≤ 10^9, 0 ≤ K ≤ N.
''', '''
t = int(input())
for _ in range(t):
    n, k = map(int, input().split())
    khong = n - k
    if k == 0:
        print(n, 0)
    elif khong == 0:
        print(0, n)
    else:
        # k số 1 tạo ra nhiều nhất k + 1 khoảng để đặt các số 0
        l0 = (khong + k) // (k + 1)
        # Cần ít nhất bao nhiêu khoảng, mỗi khoảng chứa không quá l0 số 0
        khoang = (khong + l0 - 1) // l0
        # Có x đoạn số 1 thì có x + 1 khoảng, tính cả hai đầu
        doan = max(1, khoang - 1)
        print(l0, k // doan)
''', '''
S1 không bao giờ vượt quá N, nên giảm L0 đi 1 luôn có lợi hơn mọi thay đổi của S1. Vì vậy trước hết làm cho L0 nhỏ nhất, sau đó mới làm cho S1 lớn nhất.
Có K số 1 thì có nhiều nhất K + 1 khoảng để đặt số 0: trước, giữa và sau các số 1. Chia đều N - K số 0 vào các khoảng, L0 nhỏ nhất bằng (N - K) / (K + 1) làm tròn lên.
Muốn đoạn số 1 ngắn nhất dài nhất có thể thì cần ít đoạn số 1 nhất. Có x đoạn số 1 thì có x + 1 khoảng, chứa được tối đa (x + 1) x L0 số 0. Tìm x nhỏ nhất đủ chỗ, và x ít nhất là 1.
Chia đều K số 1 cho x đoạn, đoạn ngắn nhất có K // x số. Trường hợp không có số 1 hoặc không có số 0 thì xét riêng.
''', ['3\n5 3\n9 2\n4 0', '2\n6 5\n10 5'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f'{(n := r.randint(1, 9))} {r.randint(0, n)}' for _ in range(t))]), _hai_hoa2,
    an=[('2\n1 0\n1 1', 'Xâu chỉ có một ký tự.'), ('1\n7 7', 'Không có số 0.'), ('9\n8 0\n8 1\n8 2\n8 3\n8 4\n8 5\n8 6\n8 7\n8 8', 'Mọi giá trị của K.')],
    lon=[('100\n1000000000 0\n1000000000 1000000000\n1000000000 1\n' + '\n'.join(f'{10 ** 9 - i * i} {(i * 7654321) % (10 ** 9 - i * i)}' for i in range(97)), 'T và N lớn nhất.'), ('100\n' + '\n'.join(f'{1000 + i} {600 + i * 3}' for i in range(100)), 'Số 1 nhiều hơn số 0.')], ngoai=('L0', 'S1'))

_M = 998244353


def _hat2(t):
    d = [x.split() for x in t.split('\n')]
    n = int(d[0][0])
    g = d[1:n + 1]
    kq = []
    for x in d[n + 1:]:
        if x[0] == '1':
            g[int(x[1]) - 1] = x[2:]
            continue
        x, y, l, r = map(int, x[1:])
        u, v = Fraction(x), Fraction(y)
        for m, *abc in g[l - 1:r]:
            a, b, c = map(int, abc)
            # Đi theo hướng (a, b) một đoạn s lần thì tới đường thẳng
            s = -(a * u + b * v + c) / (a * a + b * b) * (1 if m == 'G' else 2)
            u, v = u + s * a, v + s * b
        kq.append([z.numerator * pow(z.denominator, -1, _M) % _M for z in (u, v)])
    return kq


def _hat(r, n=None, q=None, lon=5, hoi=0.6):
    n, q = n or r.randint(1, 5), q or r.randint(1, 5)

    def guong():
        while True:
            a, b = r.randint(-lon, lon), r.randint(-lon, lon)
            if a or b:
                return f"{r.choice('GD')} {a} {b} {r.randint(-lon, lon)}"
    ra = [f'{n} {q}', *(guong() for _ in range(n))]
    for i in range(q):
        if i == q - 1 or r.random() < hoi:
            u, v = sorted(r.randint(1, n) for _ in range(2))
            ra.append(f'2 {r.randint(-lon, lon)} {r.randint(-lon, lon)} {u} {v}')
        else:
            ra.append(f'1 {r.randint(1, n)} {guong()}')
    return '\n'.join(ra)


bai('icpc25na-i', 5, 'Hình học, cây phân đoạn', '''
Trên mặt phẳng tọa độ có N tấm gương, đánh số từ 1 đến N. Mỗi tấm gương là một đường thẳng a x X + b x Y + c = 0, làm bằng vàng hoặc bằng kim cương.
Khi bắn một hạt vào gương vàng, hạt dừng lại ở điểm gần nó nhất trên gương. Khi bắn một hạt vào gương kim cương, hạt dừng lại ở điểm đối xứng với nó qua gương.
Có Q lệnh thuộc hai loại:
1 j m a b c: thay tấm gương thứ j bằng tấm gương mới có chất liệu m và các hệ số a, b, c.
2 x y l r: đặt một hạt tại điểm (x, y), rồi lần lượt bắn hạt vào các gương l, l + 1, ..., r. Hỏi cuối cùng hạt dừng ở đâu.
Tọa độ cuối cùng luôn viết được thành phân số U / V. Hãy in số dư khi chia U x W cho 998244353, trong đó W là nghịch đảo của V, tức là V x W chia cho 998244353 dư 1.
Vào: dòng đầu là N và Q; N dòng tiếp theo, mỗi dòng gồm m, a, b, c của một tấm gương, m là G nếu gương bằng vàng, là D nếu gương bằng kim cương; Q dòng cuối, mỗi dòng là một lệnh.
Ra: với mỗi lệnh loại 2, in hai tọa độ trên một dòng.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ Q ≤ 1000, -10000 ≤ a ≤ 10000, -10000 ≤ b ≤ 10000, -10000 ≤ c ≤ 10000, -10000 ≤ x ≤ 10000, -10000 ≤ y ≤ 10000, 1 ≤ j ≤ N, 1 ≤ l ≤ r ≤ N, a và b không cùng bằng 0, có ít nhất một lệnh loại 2.
''', '''
MOD = 998244353

def guong(m, a, b, c):
    """Bắn vào gương thì (x, y) thành (p x + q y + r, s x + t y + u). Trả về p, q, r, s, t, u."""
    a, b, c = int(a), int(b), int(c)
    k = (1 if m == 'G' else 2) * pow(a * a + b * b, -1, MOD) % MOD
    return ((1 - k * a * a) % MOD, -k * a * b % MOD, -k * a * c % MOD,
            -k * a * b % MOD, (1 - k * b * b) % MOD, -k * b * c % MOD)

def ghep(f, g):
    """Bắn vào f trước rồi bắn vào g."""
    p, q, r, s, t, u = f
    a, b, c, d, e, h = g
    return ((a * p + b * s) % MOD, (a * q + b * t) % MOD, (a * r + b * u + c) % MOD,
            (d * p + e * s) % MOD, (d * q + e * t) % MOD, (d * r + e * u + h) % MOD)

n, q = map(int, input().split())
# Cây phân đoạn: nút i gộp hai nút 2i và 2i + 1, các gương nằm ở nút n tới nút 2n - 1
cay = [None] * n + [guong(*input().split()) for _ in range(n)]
for i in range(n - 1, 0, -1):
    cay[i] = ghep(cay[2 * i], cay[2 * i + 1])

for _ in range(q):
    loai, *lenh = input().split()
    if loai == '1':
        i = int(lenh[0]) + n - 1
        cay[i] = guong(*lenh[1:])
        while i > 1:
            i //= 2
            cay[i] = ghep(cay[2 * i], cay[2 * i + 1])
    else:
        x, y, l, r = map(int, lenh)
        # Các nút phủ vừa đủ những gương từ l tới r
        trai, phai = [], []
        l += n - 1
        r += n
        while l < r:
            if l % 2 == 1:
                trai.append(cay[l])
                l += 1
            if r % 2 == 1:
                r -= 1
                phai.append(cay[r])
            l //= 2
            r //= 2
        for a, b, c, d, e, h in trai + phai[::-1]:
            x, y = (a * x + b * y + c) % MOD, (d * x + e * y + h) % MOD
        print(x, y)
''', '''
Từ điểm (x, y), đi theo hướng (a, b) một đoạn bằng s lần độ dài của (a, b). Muốn tới gương thì s = -(a x + b y + c) / (a x a + b x b). Muốn tới điểm đối xứng thì đi gấp đôi.
Vậy mỗi lần bắn biến (x, y) thành (p x + q y + r, s x + t y + u) với sáu số chỉ phụ thuộc vào tấm gương. Mọi phép chia được thay bằng phép nhân với nghịch đảo theo số dư 998244353.
Hai lần bắn liên tiếp cũng gộp được thành một phép biến đổi cùng dạng với sáu số khác.
Mỗi câu hỏi cần gộp nhiều gương liên tiếp, và gương có thể bị thay. Dùng cây phân đoạn: mỗi nút giữ phép gộp của một đoạn gương. Thay một gương hay hỏi một đoạn đều chỉ đụng tới khoảng log N nút. Chú ý gộp đúng thứ tự từ trái sang phải.
''', ['2 4\nG 1 0 -2\nD 0 1 1\n2 5 3 1 1\n2 5 3 1 2\n1 1 D 1 -1 0\n2 5 3 1 2', '1 1\nG 1 2 0\n2 1 1 1 1'], _hat, _hat2,
    an=[('1 1\nD 0 1 0\n2 3 0 1 1', 'Hạt nằm ngay trên gương.'), ('3 2\nD 1 0 0\nG 1 1 0\nD 0 1 0\n2 1 2 2 3\n2 1 2 1 3', 'Thứ tự bắn rất quan trọng.'), ('5 3\nD 1 1 1\nD 2 1 1\nG 1 3 1\nD 1 4 1\nD 5 1 1\n1 5 G 3 4 5\n2 7 -7 5 5\n2 0 0 1 5', 'Thay gương rồi mới hỏi.')],
    lon=[(_hat(random.Random(3), 1000, 1000, 10000, 0.13), 'N và Q lớn nhất.'),
         ('2 5\nG 10000 -10000 10000\nD -10000 10000 -10000\n2 10000 -10000 1 2\n2 -10000 10000 1 1\n1 2 D 10000 10000 10000\n1 1 G -10000 -10000 -10000\n2 -10000 -10000 1 2', 'Các hệ số lớn nhất và nhỏ nhất.')],
    ten={**{ten: f'[int(x[{i}]) for x in dong[1:] if len(x) != 5]' for ten, i in (('a', -3), ('b', -2), ('c', -1))},
         **{ten: f'[int(x[{i}]) for x in dong[1:] if len(x) == 5]' for ten, i in (('x', 1), ('y', 2), ('l', 3), ('r', 4))},
         'j': '[int(x[1]) for x in dong[1:] if len(x) == 6]'}, ngoai=('X', 'Y', 'm', 'U', 'V', 'W'))


def _nha_tu2(t):
    n, *a = dong(t)
    n = n[0]
    canh = [(i, j) for i in range(n) for j in range(n) if a[i][j]]
    ghep = [{(i, x[i]) for i in range(n)} for x in permutations(range(n)) if all(a[i][x[i]] for i in range(n))]
    for k in range(len(canh) + 1):
        for xoa in combinations(canh, k):
            if all(not g.isdisjoint(xoa) for g in ghep):
                return k


def _nha_tu(r, n=None, day=None):
    n, day = n or r.randint(1, 4), day or r.choice([0.2, 0.5, 0.8])
    x = r.sample(range(n), n)
    return '\n'.join([str(n), *(' '.join(str(int(j == x[i] or r.random() < day)) for j in range(n)) for i in range(n))])


bai('icpc25na-j', 5, 'Duyệt mọi nhóm, định lý Hall', '''
Một tòa nhà có N phòng trực và N máy quay. Mỗi phòng trực được nối với một số máy quay.
Tòa nhà được gọi là an toàn nếu có thể giao cho mỗi phòng trực theo dõi đúng một máy quay mà phòng đó được nối tới, sao cho mọi máy quay đều có người theo dõi. Lúc đầu tòa nhà an toàn.
Đề gốc yêu cầu chỉ ra một cách xóa bớt kết nối để tòa nhà không còn an toàn. Bản này hỏi: cần xóa ít nhất bao nhiêu kết nối?
Vào: dòng đầu là số N; N dòng tiếp theo, dòng thứ i gồm N số, số thứ j bằng 1 nếu phòng i được nối với máy quay j, bằng 0 nếu không.
Ra: số kết nối ít nhất cần xóa.
Giới hạn: 1 ≤ N ≤ 12.
''', '''
n = int(input())
# noi[j]: các phòng nối với máy quay j, viết thành số nhị phân
noi = [0] * n
for i in range(n):
    for j, x in enumerate(input().split()):
        noi[j] += int(x) << i

it = n * n
for nhom in range(1, 2 ** n):
    k = nhom.bit_count()
    # Mỗi máy quay có bao nhiêu kết nối tới nhóm gồm k phòng này
    dem = sorted((nhom & x).bit_count() for x in noi)
    # Chỉ chừa lại k - 1 máy quay có nhiều kết nối nhất, xóa mọi kết nối tới các máy khác
    it = min(it, sum(dem[:n - k + 1]))
print(it)
''', '''
Xóa hết kết nối của một phòng thì chắc chắn phòng đó không có việc, nên tòa nhà không còn an toàn. Nhưng có thể có cách xóa ít hơn.
Nếu có một nhóm gồm k phòng mà cả nhóm chỉ nối tới nhiều nhất k - 1 máy quay thì không thể giao việc. Định lý Hall nói rằng điều ngược lại cũng đúng: không giao được việc thì phải có một nhóm như vậy.
N chỉ tới 12 nên duyệt được mọi nhóm phòng, có 2 mũ N nhóm.
Với mỗi nhóm k phòng, đếm số kết nối từ nhóm tới từng máy quay. Nên chừa lại k - 1 máy quay có nhiều kết nối nhất và xóa mọi kết nối từ nhóm tới các máy còn lại. Đáp số là số nhỏ nhất trong mọi nhóm.
''', ['3\n1 1 0\n1 1 1\n0 1 1', '4\n1 1 1 0\n1 1 1 0\n1 1 1 0\n1 1 1 1'], _nha_tu, _nha_tu2,
    an=[('1\n1', 'Chỉ có một phòng.'), ('3\n1 1 1\n1 1 1\n1 1 1', 'Mọi phòng nối với mọi máy quay.'), ('4\n1 1 1 1\n0 1 1 1\n0 1 1 1\n0 1 1 1', 'Một máy quay chỉ có một kết nối.')],
    lon=[(_nha_tu(random.Random(3), 12, 0.6), 'N lớn nhất.'), ('12\n' + '\n'.join([' '.join(['1'] * 12)] * 12), 'N lớn nhất, đủ mọi kết nối.'),
         ('12\n' + '\n'.join(' '.join('1' if j < 6 or i >= 6 and (i + j) % 2 or i == j or i == 7 and j > 5 else '0' for j in range(12)) for i in range(12)), 'Nên chọn một nhóm nhiều phòng.')], ngoai=('i', 'j', 'k'))


def _can2(t):
    d = t.split('\n')
    n = int(d[0].split()[0])
    kq = set()
    for chu in product('AB', repeat=n):
        for nang in 'AB':
            if len(set(chu)) == 2 and chu.count('A') <= chu.count('B'):
                w = [2 if c == nang else 1 for c in chu]
                dung = True
                for x in d[1:]:
                    dau = next(c for c in x if c in '<=>')
                    u, v = (sum(w[int(i) - 1] for i in y.split()) for y in x.split(dau))
                    dung &= {'<': u < v, '=': u == v, '>': u > v}[dau]
                if dung:
                    kq.add(chu.count('A'))
    return [sorted(kq)]


def _can(r, n=None, m=None):
    n, m = n or r.randint(2, 7), m or r.randint(1, 4)
    nang = set(r.sample(range(1, n + 1), r.randint(1, n - 1)))
    ra = [f'{n} {m}']
    for _ in range(m):
        k = r.randint(1, max(1, min(n // 2, r.choice([1, 2, 6]))))
        c = r.sample(range(1, n + 1), 2 * k)
        u, v = (sum(x in nang for x in y) for y in (c[:k], c[k:]))
        ra.append(f"{' '.join(map(str, c[:k]))} {'<' if u < v else '=' if u == v else '>'} {' '.join(map(str, c[k:]))}")
    return '\n'.join(ra)


bai('icpc25na-k', 5, 'Duyệt mọi trường hợp, số nhị phân', '''
An và Bình để lẫn các quả cân của hai bạn, tất cả có N quả, đánh số từ 1 đến N. Các quả cân trông giống hệt nhau. Hai bạn chỉ nhớ:
- Mỗi bạn có ít nhất một quả. Số quả của An không nhiều hơn số quả của Bình.
- Các quả của An nặng bằng nhau, các quả của Bình nặng bằng nhau, nhưng quả của An và quả của Bình có cân nặng khác nhau. Không rõ quả của ai nặng hơn.
Đề gốc cho chương trình tự chọn cách cân. Bản này cho sẵn kết quả của M lần cân trên một cái cân thăng bằng. Mỗi lần cân, hai bên có số quả bằng nhau.
Hãy tìm mọi giá trị có thể có của số quả cân của An.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng là một lần cân: số thứ tự của các quả ở bên trái, dấu <, = hoặc >, rồi số thứ tự của các quả ở bên phải. Dấu < nghĩa là bên phải nặng hơn. Dữ liệu bảo đảm có ít nhất một trường hợp phù hợp với mọi lần cân.
Ra: các giá trị có thể có, theo thứ tự tăng dần, trên một dòng.
Giới hạn: 2 ≤ N ≤ 12, 1 ≤ M ≤ 20.
''', '''
def ma(cac_qua):
    return sum(1 << (int(x) - 1) for x in cac_qua.split())

n, m = map(int, input().split())
can = []
for _ in range(m):
    dong = input()
    for dau in '<=>':
        if dau in dong:
            trai, phai = dong.split(dau)
            can.append((ma(trai), dau, ma(phai)))

co_the = set()
# nang: tập các quả thuộc loại nặng hơn, viết thành số nhị phân
for nang in range(1, 2 ** n - 1):
    hop = True
    for trai, dau, phai in can:
        hieu = (nang & trai).bit_count() - (nang & phai).bit_count()
        if dau != ('<' if hieu < 0 else '>' if hieu > 0 else '='):
            hop = False
            break
    if hop:
        so_nang = nang.bit_count()
        co_the.add(min(so_nang, n - so_nang))
print(*sorted(co_the))
''', '''
Chỉ có hai loại quả cân: nặng và nhẹ. Hai bên có số quả bằng nhau, nên bên nào có nhiều quả nặng hơn thì bên đó nặng hơn.
N nhỏ nên duyệt được mọi trường hợp: mỗi quả là loại nặng hoặc loại nhẹ. Có 2 mũ N trường hợp, bỏ đi hai trường hợp mọi quả cùng một loại.
Với mỗi trường hợp, kiểm tra xem có khớp với tất cả các lần cân không. Viết tập các quả nặng thành số nhị phân thì đếm số quả nặng ở mỗi bên rất nhanh bằng phép & và bit_count.
Không biết quả của An là loại nặng hay loại nhẹ, nhưng An có không nhiều quả hơn Bình. Vậy số quả của An là số nhỏ hơn trong hai số: số quả nặng và số quả nhẹ.
''', ['4 2\n1 2 = 3 4\n1 < 2', '5 1\n1 = 2'], _can, _can2,
    an=[('2 1\n2 > 1', 'Chỉ có hai quả cân.'), ('6 2\n1 2 3 < 4 5 6\n1 = 4', 'Có nhiều giá trị phù hợp.'), ('7 3\n1 = 2\n2 = 3\n4 5 > 6 7', 'Có một số quả chưa rõ loại.')],
    lon=[(_can(random.Random(8), 12, 20), 'N và M lớn nhất.'), ('12 11\n' + '\n'.join(f'{i} = {i + 1}' for i in range(1, 11)) + '\n11 < 12', 'Chỉ có một quả khác loại.')])


def _lan2(t):
    kq = []
    for n, x0, y0, a, b in dong(t)[1:]:
        tt = [(x, y, l) for x in range(1, n + 1) for y in range(x + 1, n + 1) for l in (0, 1)]
        ke = {(x, y, l): [(x + k, y, 1) for k in range(-a, a + 1) if k and 1 <= x + k < y] if l == 0 else [(x, y + k, 0) for k in range(-b, b + 1) if k and x < y + k <= n] for x, y, l in tt}
        thang = {}
        doi = True
        while doi:
            doi = False
            for s in tt:
                if s not in thang:
                    if any(thang.get(k) is False for k in ke[s]):
                        thang[s] = doi = True
                    elif all(thang.get(k) is True for k in ke[s]):
                        thang[s] = False
                        doi = True
        kq.append({True: 'An', False: 'Binh'}[thang[x0, y0, 0]])
    return kq


def _lan(r):
    t = r.randint(1, 4)
    ra = [str(t)]
    for _ in range(t):
        n = r.randint(2, 6)
        x, y = sorted(r.sample(range(1, n + 1), 2))
        ra.append(f'{n} {x} {y} {r.randint(1, n - 1)} {r.randint(1, n - 1)}')
    return '\n'.join(ra)


def _lan_lon(r, t):
    ra = [str(t)]
    for i in range(t):
        n = 10 ** 9 - r.randint(0, 5)
        a, b = r.randint(1, 9 ** r.randint(1, 9)), r.randint(1, 9 ** r.randint(1, 9))
        if i % 3 == 0:
            b = a
        g = r.choice([0, 0, a, a + 1, (a + 1) * r.randint(1, 9), r.randint(1, 1000), r.randint(1, 10 ** 8)])
        g = min(g, n - 2)
        x = r.choice([min(b + 1, n - g - 1), min(b + 2, n - g - 1), max(1, n - g - 1 - a), max(1, n - g - 2 - a), 1])
        ra.append(f'{n} {x} {x + g + 1} {a} {b}')
    return '\n'.join(ra)


bai('icpc25na-l', 5, 'Trò chơi, tìm quy luật', '''
Một dải ô được đánh số từ 1 đến N. An đứng ở ô X, Bình đứng ở ô Y nằm bên phải ô X. Hai bạn thay nhau đi, An đi trước.
Tới lượt mình, An phải đi sang trái hoặc sang phải ít nhất 1 ô và nhiều nhất A ô. Bình cũng vậy, nhưng nhiều nhất B ô. Không ai được đi ra ngoài dải ô, và không được đứng yên.
Bạn nào đi tới đúng ô của bạn kia, hoặc đi vượt qua bạn kia, thì thua ngay. Bạn nào không còn cách đi nào khác cũng đành phải đi như vậy và thua.
Người ta chứng minh được luôn có một bạn thắng chắc nếu cả hai đều chơi tốt nhất. Hãy cho biết đó là bạn nào.
Vào: dòng đầu là số ván chơi T; T dòng tiếp theo, mỗi dòng gồm N, X, Y, A, B.
Ra: với mỗi ván, in An hoặc Binh.
Giới hạn: 1 ≤ T ≤ 200, 2 ≤ N ≤ 10^9, 1 ≤ X < Y ≤ N, 1 ≤ A ≤ N - 1, 1 ≤ B ≤ N - 1.
''', '''
t = int(input())
for _ in range(t):
    n, x, y, a, b = map(int, input().split())
    trong = y - x - 1  # số ô trống ở giữa hai bạn
    if a == b:
        an = trong % (a + 1) != 0
    elif a > b:
        # An chỉ thua khi đang bị ép sát và không thể lùi xa hơn b ô
        an = trong > 0 or x > b + 1
    else:
        # An phải ép sát được ngay, và Bình không thể lùi xa hơn a ô
        an = 1 <= trong <= a and n - y <= a
    print('An' if an else 'Binh')
''', '''
Bạn bị ép sát, tức là không còn ô trống ở giữa, thì bắt buộc phải lùi. Nếu bạn kia luôn đuổi kịp để ép sát tiếp, bạn bị ép sẽ lùi tới cuối dải rồi thua.
Trường hợp A = B: giống trò bốc sỏi. Nếu số ô trống chia hết cho A + 1 thì bạn sắp đi thua, vì bạn kia tiến k ô thì mình tiến A + 1 - k ô, bạn kia lùi thì mình tiến theo.
Trường hợp A > B: An đi nhanh hơn nên hầu như luôn thắng. An chỉ thua khi đang bị ép sát và phía sau có không quá B ô, vì An lùi bao nhiêu thì Bình cũng đuổi kịp.
Trường hợp A < B: An chỉ thắng khi ép sát được ngay trong lượt đầu và phía sau Bình có không quá A ô. Hãy viết chương trình thử mọi ván nhỏ để kiểm tra lại quy luật.
''', ['3\n6 2 5 2 2\n6 3 5 1 3\n7 2 3 2 1', '2\n5 4 5 2 1\n8 1 4 2 2'], _lan, _lan2,
    an=[('1\n2 1 2 1 1', 'An không có cách đi nào.'), ('4\n6 4 6 1 2\n6 3 5 1 2\n6 2 4 1 2\n6 2 5 1 2', 'An đi chậm hơn Bình.'), ('4\n6 3 4 3 2\n6 4 5 3 2\n6 1 3 3 2\n6 1 2 3 2', 'An đi nhanh hơn Bình.')],
    lon=[(_lan_lon(random.Random(3), 200), 'T lớn nhất.'), ('4\n1000000000 1 1000000000 999999999 999999999\n1000000000 1 1000000000 999999999 1\n1000000000 1 1000000000 1 999999999\n1000000000 999999999 1000000000 1 1', 'N, A và B lớn nhất.')])
