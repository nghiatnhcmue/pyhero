"""Đề ôn thi cấp Thành phố số 9."""
from itertools import combinations
from math import dist

from kit import A, D, I, M, R, S, X, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Tổng hai số nguyên tố
def _tong(r):
    return str(2 * r.randint(2, r.choice([10, 60, 400])))


def _tong2(t):
    n = int(t)

    def nt(x):
        return x > 1 and all(x % d for d in range(2, x))
    cap = [(q - p, p, q) for p in range(1, n) for q in (n - p,) if p <= q and nt(p) and nt(q)]
    return [len(cap), '%d %d' % min(cap)[1:]]


bai('tp09-a', 4, 'Sàng số nguyên tố', '''
Mọi số chẵn từ 4 tới 10^6 đều viết được thành tổng của hai số nguyên tố, ví dụ 10 = 3 + 7 = 5 + 5. Hai cách viết chỉ khác nhau thứ tự hai số hạng được coi là một cách.
Cho số chẵn N, hãy đếm số cách viết N thành tổng hai số nguyên tố và tìm cách viết mà hai số hạng chênh lệch nhau ít nhất.
Vào: một số chẵn N.
Ra: dòng đầu là số cách viết; dòng hai là hai số nguyên tố trong cách viết có chênh lệch ít nhất, số nhỏ đứng trước.
Giới hạn: 4 ≤ N ≤ 10^6.
''', '''
def sang(n):
    """Mảng cho biết mỗi số từ 0 tới n có phải số nguyên tố không."""
    nguyen_to = [True] * (n + 1)
    nguyen_to[0] = nguyen_to[1] = False
    i = 2
    while i * i <= n:
        if nguyen_to[i]:
            for j in range(i * i, n + 1, i):
                nguyen_to[j] = False
        i += 1
    return nguyen_to


n = int(input())
nguyen_to = sang(n)
cach = 0
gan_nhat = 0
# p là số hạng nhỏ nên chỉ cần xét tới một nửa của n
for p in range(2, n // 2 + 1):
    if nguyen_to[p] and nguyen_to[n - p]:
        cach += 1
        gan_nhat = p
print(cach)
print(gan_nhat, n - gan_nhat)
''', '''
Chọn số hạng nhỏ là p thì số hạng lớn là N - p. Để không đếm trùng, chỉ xét p không vượt quá một nửa của N.
Kiểm tra từng số có nguyên tố hay không bằng cách thử chia thì chậm vì có tới 500 nghìn giá trị p.
Dùng sàng nguyên tố để đánh dấu trước mọi số nguyên tố tới N, sau đó mỗi p chỉ cần nhìn hai ô của mảng đánh dấu. Khi p tăng dần, hai số hạng càng gần nhau, nên cách cuối cùng tìm được là cách có chênh lệch ít nhất.
''', ['10', '28'], _tong, _tong2,
    an=[('4', 'Số nhỏ nhất.'), ('6', 'Hai số hạng bằng nhau.'), ('8', 'Chỉ có một cách viết.')],
    lon=[('1000', 'N = 1000.'), ('1000000', 'Thử chia để kiểm tra từng số sẽ quá giờ.'), ('999998', 'N lớn.')],
    phan=(60, 'N ≤ 1000', lambda t: int(t) <= 1000))


# ---------------------------------------------------------------- Bài 2. Gắn loa phát thanh
def _loa(r):
    n = r.randint(2, 8)
    return f"{n} {r.randint(2, n)}\n{' '.join(map(str, r.sample(range(0, r.choice([12, 60])), n)))}"


def _loa2(t):
    _, k, *x = so(t)
    return max(min(b - a for a, b in zip(bo, bo[1:])) for bo in combinations(sorted(x), k))


bai('tp09-b', 4, 'Tìm kiếm nhị phân theo đáp án', '''
Dọc một con đường thẳng có N cột điện ở N vị trí khác nhau, cột thứ i cách đầu đường X_i mét. Phường muốn gắn K chiếc loa lên K cột khác nhau. Để tiếng loa ít chồng lên nhau, hai chiếc loa gần nhau nhất phải cách nhau càng xa càng tốt.
Hãy tính khoảng cách giữa hai chiếc loa gần nhau nhất trong cách gắn tốt nhất.
Vào: dòng đầu là N và K; dòng hai là N số của dãy X, không theo thứ tự nào.
Ra: khoảng cách tìm được, tính bằng mét.
Giới hạn: 2 ≤ K ≤ N ≤ 50000, 0 ≤ X_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
x = sorted(map(int, input().split()))


def so_loa(cach):
    """Số loa nhiều nhất gắn được khi hai loa bất kỳ cách nhau ít nhất cach mét."""
    dem = 1
    truoc = x[0]
    for p in x:
        if p - truoc >= cach:
            dem += 1
            truoc = p
    return dem


thap = 1
cao = x[-1] - x[0]
while thap < cao:
    giua = (thap + cao + 1) // 2
    if so_loa(giua) >= k:
        thap = giua
    else:
        cao = giua - 1
print(thap)
''', '''
Đổi câu hỏi: nếu hai loa bất kỳ phải cách nhau ít nhất d mét thì gắn được nhiều nhất mấy chiếc?
Câu hỏi này làm tham lam: sắp các cột theo thứ tự, gắn loa ở cột đầu tiên, rồi cứ gặp cột cách loa trước đó từ d mét trở lên thì gắn tiếp.
Khoảng cách d càng lớn thì gắn được càng ít loa. Vì vậy dùng tìm kiếm nhị phân để tìm d lớn nhất mà vẫn gắn được ít nhất K chiếc. Khi thu hẹp khoảng tìm, nhớ lấy giua = (thap + cao + 1) // 2 để vòng lặp không bị kẹt.
''', ['5 3\n1 8 4 2 9', '3 2\n100 7 50'], _loa, _loa2,
    an=[('2 2\n1000000000 0', 'Hai cột ở hai đầu đường.'), ('4 4\n6 1 3 10', 'Cột nào cũng có loa.')],
    lon=[(['1000 40\n', D(3, 1000, 0, 1000)], 'N = 1000, đường dài 1000 mét.'), (['50000 700\n', D(4, 50000, 0, 1000000000)], 'Thử tăng khoảng cách từng mét một sẽ quá giờ.'),
         (['50000 50000\n', A(50000, 1000000000, -20000)], 'Cột nào cũng có loa.')],
    phan=(50, 'N ≤ 1000 và X_i ≤ 1000', lambda t: so(t)[0] <= 1000 and max(so(t)[2:]) <= 1000))


# ---------------------------------------------------------------- Bài 3. Chuỗi đối xứng
def _doi(r):
    return ''.join(r.choice(r.choice(['ab', 'abcd'])) for _ in range(r.randint(1, 10)))


def _doi2(t):
    s = t.strip()
    # Giữ lại một dãy con đối xứng dài nhất, mỗi chữ còn lại cần chèn thêm một chữ giống nó
    for giu in range(len(s), 0, -1):
        if any(bo == bo[::-1] for bo in combinations(s, giu)):
            return len(s) - giu


bai('tp09-c', 5, 'Quy hoạch động trên đoạn', '''
Một chuỗi gọi là đối xứng nếu đọc từ trái sang phải hay từ phải sang trái đều giống nhau, ví dụ level và noon. Cho chuỗi S. Mỗi bước, bạn được chèn một chữ cái bất kỳ vào một chỗ bất kỳ của chuỗi, kể cả ở hai đầu.
Cần ít nhất bao nhiêu bước để chuỗi trở thành đối xứng?
Vào: một dòng là chuỗi S.
Ra: số bước ít nhất.
Giới hạn: S có từ 1 tới 1000 ký tự, chỉ gồm chữ cái tiếng Anh in thường.
''', '''
s = input()
n = len(s)
# f[i][j]: số chữ ít nhất cần chèn để đoạn từ vị trí i tới vị trí j thành đối xứng
f = [[0] * n for _ in range(n)]
for i in range(n - 2, -1, -1):
    nay = f[i]
    duoi = f[i + 1]
    for j in range(i + 1, n):
        if s[i] == s[j]:
            nay[j] = duoi[j - 1]
        else:
            nay[j] = min(duoi[j], nay[j - 1]) + 1
print(f[0][n - 1])
''', '''
So sánh chữ đầu và chữ cuối của chuỗi. Nếu giống nhau thì hai chữ này đã khớp, chỉ còn phải lo phần ở giữa.
Nếu khác nhau thì phải chèn thêm một chữ: hoặc chèn vào cuối một chữ giống chữ đầu, hoặc chèn vào đầu một chữ giống chữ cuối.
Gọi f[i][j] là số bước ít nhất cho đoạn từ i tới j. Hai đầu giống nhau thì f[i][j] = f[i + 1][j - 1]. Hai đầu khác nhau thì f[i][j] = min(f[i + 1][j], f[i][j - 1]) + 1. Tính các đoạn ngắn trước, tức là cho i giảm dần.
''', ['abcda', 'noon'], _doi, _doi2,
    an=[('z', 'Một chữ cái đã là chuỗi đối xứng.'), ('abcdef', 'Các chữ cái đều khác nhau.'), ('aabab', 'Có nhiều cách chèn.')],
    lon=[(['abacabadabacabz'], 'Chuỗi dài 15 ký tự.'), ([S(3, 1000, 'abc')], 'Thử mọi cách chèn sẽ không bao giờ xong.'),
         ([S(4, 1000, 'abcdefghijklmnopqrstuvwxyz')], 'Chuỗi dài, nhiều chữ cái khác nhau.'), ([X(500, 'xy')], 'Chuỗi lặp lại hai chữ cái.')],
    phan=(50, 'S dài không quá 15 ký tự', lambda t: len(t.strip()) <= 15))


# ---------------------------------------------------------------- Bài 4. Hàng rào quanh vườn
def _vuon(r):
    while True:
        k = r.randint(1, 5)
        o = [(x, y) for x in range(-k, k + 1) for y in range(-k, k + 1)]
        p = r.sample(o, r.randint(3, min(12, len(o))))
        if any((b[0] - a[0]) * (c[1] - a[1]) != (b[1] - a[1]) * (c[0] - a[0]) for a, b, c in combinations(p, 3)):
            return f'{len(p)}\n' + '\n'.join(f'{x} {y}' for x, y in p)


def _vuon2(t):
    p = [tuple(d) for d in dong(t)[1:]]
    dai = 0
    for a, b in combinations(p, 2):
        # a và b là hai cọc liền nhau khi mọi cây ở cùng một phía của đường thẳng ab, cây nằm trên đường thẳng thì ở giữa a và b
        phia = [(b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) for c in p]
        giua = all(min(a, b) <= c <= max(a, b) for c, v in zip(p, phia) if v == 0)
        if giua and (min(phia) >= 0 or max(phia) <= 0):
            dai += dist(a, b)
    return f'{dai:.2f}'


bai('tp09-d', 5, 'Hình học tọa độ, bao lồi', '''
Khu vườn có N cây ăn quả ở N vị trí khác nhau, mỗi cây được coi là một điểm có tọa độ nguyên tính bằng mét. Bác Hai muốn dựng một hàng rào khép kín sao cho cây nào cũng nằm bên trong hoặc nằm ngay trên hàng rào.
Tính độ dài ngắn nhất của hàng rào.
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm hai số nguyên x y là tọa độ một cây.
Ra: độ dài hàng rào tính bằng mét, làm tròn đến 2 chữ số thập phân.
Giới hạn: 3 ≤ N ≤ 10000, |x|, |y| ≤ 10^6. Các cây không cùng nằm trên một đường thẳng.
''', '''
from math import hypot

n = int(input())
cay = sorted(tuple(map(int, input().split())) for _ in range(n))


def nua_rao(diem):
    """Một nửa hàng rào: đi qua các điểm theo thứ tự cho trước và luôn rẽ trái."""
    rao = []
    for x, y in diem:
        while len(rao) >= 2:
            x1, y1 = rao[-2]
            x2, y2 = rao[-1]
            if (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) > 0:
                break
            # Đi thẳng hoặc rẽ phải nghĩa là cọc cuối cùng không cần thiết
            rao.pop()
        rao.append((x, y))
    return rao


# Nửa dưới đi từ trái sang phải, nửa trên đi ngược lại
coc = nua_rao(cay)[:-1] + nua_rao(cay[::-1])[:-1]
dai = 0
for i in range(len(coc)):
    x1, y1 = coc[i - 1]
    x2, y2 = coc[i]
    dai += hypot(x2 - x1, y2 - y1)
print(f'{dai:.2f}')
''', '''
Hãy tưởng tượng căng một sợi dây thun quanh tất cả các cây rồi thả ra: hình tạo thành chính là hàng rào ngắn nhất, gọi là bao lồi.
Đi dọc theo bao lồi ngược chiều kim đồng hồ thì ở mỗi cọc luôn rẽ trái. Dấu của (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1) cho biết rẽ trái (dương), rẽ phải (âm) hay đi thẳng (bằng 0).
Sắp các cây theo x rồi theo y. Duyệt từ trái sang phải, thêm từng cây vào danh sách cọc, chừng nào ba cọc cuối chưa rẽ trái thì bỏ cọc ở giữa: được nửa dưới của hàng rào. Duyệt ngược lại thì được nửa trên. Cộng độ dài các đoạn là xong.
''', ['5\n0 0\n4 0\n4 3\n0 3\n2 1', '3\n0 0\n3 0\n0 4'], _vuon, _vuon2,
    an=[('3\n-1000000 -1000000\n1000000 1000000\n1000000 -1000000', 'Khu vườn lớn nhất.'), ('6\n0 0\n1 1\n2 2\n3 3\n0 3\n3 0', 'Có nhiều cây nằm trên cùng một cạnh.')],
    lon=[(['100\n', I(3, 100, -50, 1, [-40, 40])], 'N = 100.'), (['10000\n', I(4, 10000, -1000000, 200, [-1000000, 1000000])], 'Thử từng cặp cây làm một cạnh sẽ quá giờ.'),
         (['10000\n0 9\n', I(5, 9999, -4999, 1, [0, 0])], 'Hầu hết các cây nằm trên một đường thẳng.')],
    phan=(50, 'N ≤ 100', lambda t: so(t)[0] <= 100),
    ten={'x': '[d[0] for d in dong[1:]]', 'y': '[d[1] for d in dong[1:]]'})


# ---------------------------------------------------------------- Bài 5. Kệ hàng
def _ke(r):
    n, q = r.randint(1, 8), r.randint(1, 12)
    viec = []
    for _ in range(q):
        if r.random() < 0.5:
            viec.append(f'1 {r.randint(1, n)} {r.randint(0, 20)}')
        else:
            a, b = sorted(r.randint(1, n) for _ in range(2))
            viec.append(f'2 {a} {b}')
    return f"{n} {q}\n{' '.join(str(r.randint(0, 20)) for _ in range(n))}\n" + '\n'.join(viec)


def _ke2(t):
    _, a, *viec = dong(t)
    tong = 0
    for loai, u, v in viec:
        if loai == 1:
            a[u - 1] = v
        else:
            tong += max(a[u - 1:v])
    return tong


bai('tp09-e', 5, 'Cây phân đoạn (Segment Tree)', '''
Cửa hàng có N kệ xếp thành hàng, lúc đầu kệ thứ i có A_i gói hàng. Trong ngày có Q việc xảy ra lần lượt, mỗi việc thuộc một trong hai loại:
1 i x: kiểm lại kệ i, từ lúc này kệ i có x gói hàng.
2 l r: tìm số gói hàng của kệ có nhiều hàng nhất trong các kệ từ l tới r.
Hãy tính tổng các số tìm được trong những việc loại 2.
Vào: dòng đầu là N và Q; dòng hai là N số của dãy A; Q dòng sau, mỗi dòng là một việc.
Ra: tổng tìm được, bằng 0 nếu không có việc loại 2 nào.
Giới hạn: 1 ≤ N, Q ≤ 30000, 0 ≤ A_i, x ≤ 10^6, 1 ≤ l ≤ r ≤ N.
''', '''
import sys

doc = sys.stdin.readline
n, q = map(int, doc().split())
a = list(map(int, doc().split()))
# Kệ thứ i nằm ở vị trí n + i - 1. Mỗi vị trí v < n giữ số lớn hơn trong hai vị trí 2v và 2v + 1.
cay = [0] * n + a
for v in range(n - 1, 0, -1):
    cay[v] = max(cay[2 * v], cay[2 * v + 1])


def doi(i, x):
    v = n + i - 1
    cay[v] = x
    while v > 1:
        v //= 2
        cay[v] = max(cay[2 * v], cay[2 * v + 1])


def nhieu_nhat(l, r):
    trai = n + l - 1
    phai = n + r
    ket_qua = 0
    while trai < phai:
        if trai % 2 == 1:
            ket_qua = max(ket_qua, cay[trai])
            trai += 1
        if phai % 2 == 1:
            phai -= 1
            ket_qua = max(ket_qua, cay[phai])
        trai //= 2
        phai //= 2
    return ket_qua


tong = 0
for _ in range(q):
    loai, b, c = map(int, doc().split())
    if loai == 1:
        doi(b, c)
    else:
        tong += nhieu_nhat(b, c)
print(tong)
''', '''
Dùng max(a[l - 1:r]) cho từng việc loại 2 thì đúng nhưng chậm khi đoạn dài và có nhiều việc.
Bảng thưa trả lời rất nhanh nhưng phải dựng lại từ đầu mỗi khi một kệ thay đổi. Cần một cấu trúc mà cả hai loại việc đều nhanh.
Cây phân đoạn: mỗi nút giữ số lớn nhất của một đoạn kệ, nút cha lấy số lớn hơn trong hai nút con. Đổi một kệ thì chỉ sửa các nút trên đường đi lên gốc. Hỏi một đoạn thì ghép vài nút phủ vừa khít đoạn đó. Mỗi việc chỉ mất khoảng log N bước.
''', ['5 4\n3 8 2 6 1\n2 1 3\n1 2 4\n2 1 3\n2 3 5', '3 2\n5 5 5\n1 2 0\n1 1 9'], _ke, _ke2,
    an=[('1 1\n0\n2 1 1', 'Chỉ có một kệ và kệ đang trống.'), ('4 4\n1000000 1 2 3\n1 1 0\n2 1 4\n1 3 1000000\n2 2 4', 'Kệ nhiều hàng nhất vừa bán hết.')],
    lon=[(['1000 1000\n', R(3, 1000, 0, 1000000), '\n', M(4, 1000, ['1', [1, 1000], [0, 1000000]], ['2', 1000])], 'N = 1000, Q = 1000.'),
         (['30000 30000\n', R(5, 30000, 0, 1000000), '\n', M(6, 30000, ['1', [1, 30000], [0, 1000000]], ['2', 30000], ['2', 30000])], 'Duyệt cả đoạn trong mỗi việc loại 2 sẽ quá giờ.'),
         (['30000 30000\n', A(30000, 30000, -1), '\n', M(7, 30000, ['1', [1, 200], [0, 50]], ['2', 30000])], 'Các kệ đầu nhiều hàng nhất bị thay đổi liên tục.')],
    phan=(40, 'N, Q ≤ 1000', lambda t: max(so(t)[:2]) <= 1000),
    ten={'x': '[d[2] for d in dong[2:] if d[0] == 1]', 'l': '[d[1] for d in dong[2:] if d[0] == 2]', 'r': '[d[2] for d in dong[2:] if d[0] == 2]'})
