"""ICPC miền Bắc 2026. PyHero viết lại đề, lời giải và test.

Đề gốc có bài nhận nhiều đáp án hoặc chạy hai lần, bản này đổi câu hỏi để chỉ có một đáp số:
j: cho N và P tùy ý thay vì một dữ liệu duy nhất. k: các trạm nằm trên một đường thẳng và chỉ in chi phí.
l, m: nói rõ cách mã hóa, mỗi test là một lượt gửi hoặc một lượt nhận.
"""
import random
from fractions import Fraction
from functools import cache
from itertools import combinations, permutations
from math import factorial

from kit import P, R, S, X, bai, dong, so


def _rang_cua2(t):
    a = dong(t)[1]
    dem = 0
    for l in range(len(a)):
        for r in range(l + 2, len(a) + 1):
            g = [x for x, y in zip(a[l:r], [None, *a[l:r]]) if x != y]
            dem += all((x < y) != (y < z) for x, y, z in zip(g, g[1:], g[2:]))
    return dem


bai('icpc26mb-a', 5, 'Hai con trỏ, gộp các số bằng nhau', '''
Cho dãy A gồm N số nguyên dương ghi lại mức năng lượng của một tín hiệu.
Với một đoạn gồm ít nhất hai số liên tiếp của A, hãy gộp mỗi nhóm số bằng nhau đứng liền nhau thành một số. Ví dụ đoạn 5 5 2 2 2 7 được gộp thành 5 2 7.
Đoạn được gọi là đoạn răng cưa nếu sau khi gộp, số nào cũng lớn hơn mọi số đứng cạnh nó hoặc nhỏ hơn mọi số đứng cạnh nó. Số ở đầu và số ở cuối chỉ có một số đứng cạnh. Nếu sau khi gộp chỉ còn một số thì đoạn cũng là đoạn răng cưa.
Hãy đếm số đoạn răng cưa. Hai đoạn khác nhau nếu chúng bắt đầu hoặc kết thúc ở hai vị trí khác nhau.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i.
Ra: số đoạn răng cưa.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
dem = 0
trai = 0   # đoạn răng cưa dài nhất kết thúc ở i bắt đầu từ vị trí này
nhom = 0   # vị trí bắt đầu của nhóm số bằng nhau chứa a[i]
truoc = 0  # 1 nếu nhóm hiện tại lớn hơn nhóm ngay trước, -1 nếu nhỏ hơn
for i in range(1, n):
    if a[i] != a[i - 1]:
        huong = 1 if a[i] > a[i - 1] else -1
        if huong == truoc:
            # Ba nhóm liên tiếp cùng tăng hoặc cùng giảm thì phải bỏ hẳn nhóm đầu
            trai = nhom
        truoc = huong
        nhom = i
    dem += i - trai
print(dem)
''', '''
Sau khi gộp, đoạn không phải răng cưa khi và chỉ khi có ba nhóm liên tiếp cùng tăng hoặc cùng giảm.
Nếu một đoạn là răng cưa thì mọi đoạn con của nó cũng vậy. Vì thế với mỗi vị trí cuối i, chỉ cần biết đầu trái xa nhất, gọi là trai. Khi đó có i - trai đoạn kết thúc ở i.
Khi i tăng, trai chỉ có thể đứng yên hoặc tăng.
Lúc sang một nhóm mới, so sánh hướng tăng giảm với hướng của lần trước. Nếu giống nhau thì nhóm đầu tiên trong ba nhóm phải bị bỏ, nghĩa là trai chuyển tới chỗ bắt đầu của nhóm ở giữa.
Vì vậy cần nhớ vị trí bắt đầu của nhóm hiện tại trước khi chuyển sang nhóm mới.
''', ['7\n3 3 5 8 2 2 6', '4\n4 4 4 4'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, r.choice([2, 4, 9]))) for _ in range(n))}", _rang_cua2,
    an=[('1\n5', 'Dãy chỉ có một số.'), ('6\n1 2 3 4 5 6', 'Dãy tăng.'), ('6\n9 1 8 2 7 3', 'Cả dãy là đoạn răng cưa.'), ('7\n6 6 4 4 2 2 1', 'Dãy giảm, có các số bằng nhau.')],
    lon=[(['20000\n', R(3, 20000, 1, 4, ' ')], 'N lớn nhất.'), (['20000\n', X(20000, '1 1000000000', ' ')], 'Đáp số lớn nhất.')])


def _quet2(t):
    d = dong(t)
    n, m, q = d[0]
    a = d[1:n + 1]
    kq = []
    for loai, k, i, *x in d[n + 1:]:
        v = [sum(sum(h[j - k:j]) for h in a[i - k:i]) * a[i - 1][j - 1] for j in range(k, m + 1)]
        doan = [(sum(v[u:w]), w - u) for u in range(len(v)) for w in range(u + 1, len(v) + 1)]
        kq.append(max([w for s, w in doan if s <= x[0]], default=0) if loai == 1 else sum(x[0] <= s <= x[1] for s, _ in doan))
    return kq


def _quet(r, n=None, m=None, q=None, lon=5, moc=300):
    n, m, q = n or r.randint(1, 5), m or r.randint(1, 6), q or r.randint(1, 5)
    ra = [f'{n} {m} {q}', *(' '.join(str(r.randint(1, lon)) for _ in range(m)) for _ in range(n))]
    for _ in range(q):
        i = r.randint(1, n)
        k = r.randint(1, min(i, m))
        x, y = sorted(int(moc ** r.uniform(0.3, 1)) for _ in range(2))
        ra.append(f'1 {k} {i} {y}' if r.random() < 0.5 else f'2 {k} {i} {x} {y}')
    return '\n'.join(ra)


bai('icpc26mb-b', 5, 'Tổng dồn trên bảng, hai con trỏ', '''
Một phiến đá cổ có dạng bảng gồm N hàng và M cột, mỗi ô ghi một số nguyên dương.
Với độ dài L và ô ở hàng i, cột j, gọi năng lượng của ô là tổng các số trong hình vuông L × L có góc dưới bên phải là ô đó, nhân với số ghi ở chính ô đó. Trên hàng i, chỉ xét các ô có đủ hình vuông, tức là các ô ở cột L, L + 1, ..., M.
Có Q câu hỏi thuộc hai loại:
- 1 L i X: xét các đoạn ô liên tiếp trên hàng i có tổng năng lượng không quá X. Đoạn dài nhất có bao nhiêu ô? Nếu không có đoạn nào thì trả lời 0.
- 2 L i X Y: có bao nhiêu đoạn ô liên tiếp trên hàng i có tổng năng lượng từ X đến Y?
Vào: dòng đầu là N, M và Q; N dòng tiếp theo, mỗi dòng gồm M số A_ij; Q dòng cuối là các câu hỏi, luôn có L ≤ i.
Ra: với mỗi câu hỏi, in đáp số trên một dòng.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ M ≤ 100, 1 ≤ Q ≤ 100, 1 ≤ A_ij ≤ 400, 1 ≤ L ≤ M, 1 ≤ X ≤ Y ≤ 10^12.
''', '''
n, m, q = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
# tong[i][j]: tổng các số ở i hàng đầu tiên và j cột đầu tiên
tong = [[0] * (m + 1)]
for h in a:
    dong = [0]
    for j, x in enumerate(h):
        dong.append(dong[j] + tong[-1][j + 1] - tong[-1][j] + x)
    tong.append(dong)

def cac_doan(v, x):
    """Độ dài đoạn dài nhất và số đoạn có tổng không quá x."""
    dai = dem = s = dau = 0
    for cuoi, y in enumerate(v):
        s += y
        while s > x:
            s -= v[dau]
            dau += 1
        dai = max(dai, cuoi - dau + 1)
        dem += cuoi - dau + 1
    return dai, dem

for _ in range(q):
    loai, l, i, x, *them = map(int, input().split())
    duoi, tren = tong[i], tong[i - l]
    v = [(duoi[j] - duoi[j - l] - tren[j] + tren[j - l]) * a[i - 1][j - 1] for j in range(l, m + 1)]
    if loai == 1:
        print(cac_doan(v, x)[0])
    else:
        print(cac_doan(v, them[0])[1] - cac_doan(v, x - 1)[1])
''', '''
Trước hết cần tính nhanh tổng của một hình vuông. Dùng bảng tổng dồn hai chiều: tổng của một hình chữ nhật bất kỳ chỉ cần bốn số trong bảng.
Với mỗi câu hỏi, tính năng lượng của mọi ô trên hàng i, được một dãy số dương.
Vì các số đều dương nên đoạn càng dài thì tổng càng lớn. Dùng hai con trỏ: đẩy đầu phải từng bước, nếu tổng vượt quá X thì đẩy đầu trái.
Với mỗi đầu phải, số đoạn có tổng không quá X đúng bằng số ô từ đầu trái tới đầu phải.
Câu hỏi loại 2: số đoạn có tổng từ X đến Y bằng số đoạn có tổng không quá Y trừ số đoạn có tổng không quá X - 1.
''', ['3 5 3\n1 2 1 3 1\n2 1 1 2 1\n1 1 4 1 2\n1 2 2 12\n2 2 2 5 14\n1 1 3 2', '1 3 2\n2 1 3\n2 1 1 1 9\n1 1 1 100'], _quet, _quet2,
    an=[('1 1 1\n1\n2 1 1 1 1', 'Bảng chỉ có một ô.'), ('2 2 2\n9 9\n9 9\n1 2 2 100\n2 2 2 300 400', 'Không có đoạn nào phù hợp với câu hỏi loại 1.')],
    lon=[(_quet(random.Random(3), 100, 100, 99, 400, 10 ** 11) + '\n2 100 100 1 1000000000000', 'N, M và Q lớn nhất.'), (_quet(random.Random(4), 60, 90, 100, 30, 10 ** 8), 'Nhiều hình vuông nhỏ.')],
    ten={'A_ij': '[y for x in dong[1:n + 1] for y in x]', 'L': '[x[1] for x in dong[n + 1:]]', 'X': '[x[3] for x in dong[n + 1:]]', 'Y': '[x[4] for x in dong[n + 1:] if x[0] == 2]'}, ngoai=('i', 'j'))


def _pin2(t):
    a = dong(t)[1]
    lon = 2 * max(a) + 3
    tong = [0] * lon
    for x in a:
        kc = {x: 0}
        hang = [x]
        for u in hang:
            for v in u // 2, 2 * u + 1:
                if v < lon and v not in kc:
                    kc[v] = kc[u] + 1
                    hang.append(v)
        for v in range(lon):
            tong[v] += kc.get(v, 10 ** 6)
    return min(tong)


bai('icpc26mb-c', 5, 'Cây nhị phân, thử mọi đích đến', '''
Tàu vũ trụ có N viên pin, viên thứ i có mức năng lượng A_i. Muốn khởi động tàu thì mọi viên pin phải có cùng một mức năng lượng.
Mỗi thao tác chọn một viên pin và làm một trong hai việc:
- Nạp: mức x trở thành 2 × x + 1.
- Xả: mức x trở thành thương nguyên của x chia cho 2.
Hãy tính tổng số thao tác ít nhất.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i.
Ra: tổng số thao tác ít nhất.
Giới hạn: 2 ≤ N ≤ 500, 0 ≤ A_i ≤ 200000.
''', '''
n = int(input())
a = list(map(int, input().split()))
lon = max(a)
so_pin = [0] * (lon + 1)  # số viên pin đưa được về mỗi mức
phi = [0] * (lon + 1)     # tổng số thao tác của các viên pin đó
for x in a:
    it = {}
    xa = 0
    while True:
        # Đã xả xa lần, giờ nạp liên tiếp
        y, buoc = x, xa
        while y <= lon:
            it[y] = min(buoc, it.get(y, buoc))
            y = 2 * y + 1
            buoc += 1
        if x == 0:
            break
        x //= 2
        xa += 1
    for y, buoc in it.items():
        so_pin[y] += 1
        phi[y] += buoc
print(min(f for s, f in zip(so_pin, phi) if s == n))
''', '''
Viết mức năng lượng dưới dạng nhị phân: xả là xóa chữ số cuối cùng, nạp là viết thêm chữ số 1 vào cuối.
Từ một mức, cách nhanh nhất để tới mức khác là xả một số lần rồi nạp liên tiếp. Nạp xong lại xả ngay thì quay về mức cũ nên vô ích.
Mức cuối cùng không cần lớn hơn mức lớn nhất ban đầu. Nếu viên pin nào cũng phải nạp ở bước cuối thì bỏ bước đó đi, mọi viên pin vẫn bằng nhau mà ít thao tác hơn.
Mỗi mức có không quá 18 chữ số nhị phân, nên mỗi viên pin chỉ tới được khoảng 170 mức không vượt quá mức lớn nhất. Liệt kê hết rồi cộng số thao tác vào từng mức.
Chỉ xét những mức mà cả N viên pin đều tới được. Mức 0 luôn là một mức như vậy.
''', ['3\n5 6 11', '2\n0 7'], lambda r: f"{(n := r.randint(2, 6))}\n{' '.join(str(r.randint(0, r.choice([7, 40]))) for _ in range(n))}", _pin2,
    an=[('2\n0 0', 'Mọi viên pin đều hết năng lượng.'), ('4\n9 9 9 9', 'Mọi viên pin đã bằng nhau.'), ('2\n8 16', 'Chỉ cần xả.'), ('5\n3 15 7 31 1', 'Các mức chỉ gồm chữ số 1.')],
    lon=[(['500\n', R(3, 500, 0, 200000, ' ')], 'N lớn nhất.'), ('500\n' + ' '.join(['200000'] * 300 + ['131071'] * 200), 'Mức năng lượng lớn nhất.'), ('500\n' + ' '.join(str(100000 + i) for i in range(500)), 'Các mức gần nhau.')], ngoai=('x',))


def _xeng2(t):
    d = dong(t)
    z = d[2]
    phi = [0]
    for s in range(1, sum(z) + 1):
        phi.append(min(phi[max(0, s - 2 ** k)] + k + 1 for k in range(12)))

    def tong(x):
        cat = 0
        for phan in z[:x], z[x:][::-1]:
            dang = 0
            for y in phan[::-1]:
                dang += y
                cat += phi[dang]
        return cat
    return tong(d[3][0]) if d[0][0] == 1 else min(range(1, len(z)), key=tong)


def _xeng(r):
    c, n = r.randint(1, 2), r.randint(2, 6)
    ra = f"{c}\n{n}\n{' '.join(str(r.randint(1, r.choice([4, 20]))) for _ in range(n))}"
    return ra + f'\n{r.randint(1, n - 1)}' if c == 1 else ra


bai('icpc26mb-d', 5, 'Lũy thừa của 2, thử mọi điểm chia', '''
Một con hào gồm N ô xếp thành hàng, ô thứ i có Z_i gam cát. Bên trái ô 1 là bãi thải 0, bên phải ô N là bãi thải N + 1.
Có 40 cái xẻng đánh số 0, 1, 2, ..., 39. Mỗi lần dùng xẻng số k, bạn chuyển được nhiều nhất 2^k gam cát từ một ô sang ô ngay bên cạnh (hoặc ra bãi thải ngay bên cạnh) và tốn k + 1 calo. Mỗi xẻng dùng được bao nhiêu lần cũng được.
Chọn một điểm chia X (1 ≤ X < N): mọi cát ở các ô từ 1 đến X phải được chuyển dần sang trái ra bãi thải 0, mọi cát ở các ô còn lại phải được chuyển dần sang phải ra bãi thải N + 1.
Có hai loại câu hỏi:
- Loại 1: cho X, tính số calo ít nhất.
- Loại 2: tìm X để số calo ít nhất, nếu có nhiều X như vậy thì chọn X nhỏ nhất.
Vào: dòng đầu là loại câu hỏi, 1 hoặc 2; dòng thứ hai là số N; dòng thứ ba gồm N số Z_i; nếu là câu hỏi loại 1 thì có thêm dòng thứ tư là số X.
Ra: đáp số của câu hỏi.
Giới hạn: 2 ≤ N ≤ 500, 1 ≤ Z_i ≤ 10^6.
''', '''
def calo(phan):
    """Chuyển cát của các ô trong phan ra ngoài, ô cuối danh sách nằm sát bãi thải."""
    tong = 0
    cat = 0
    for z in phan:
        cat += z
        # Dùng một cái xẻng nhỏ nhất đủ chứa hết cat gam
        tong += (cat - 1).bit_length() + 1
    return tong

def tinh(x):
    return calo(z[:x][::-1]) + calo(z[x:])

loai = int(input())
n = int(input())
z = list(map(int, input().split()))
if loai == 1:
    print(tinh(int(input())))
else:
    print(min(range(1, n), key=tinh))
''', '''
Cát ở ô xa phải đi qua mọi ô nằm giữa nó và bãi thải. Vì vậy nên dồn lại: chuyển hết cát từ ô xa nhất sang ô bên cạnh, rồi chuyển cả hai phần gộp lại, cứ như thế.
Cần biết số calo ít nhất để chuyển S gam sang ô bên cạnh. Một xẻng lớn luôn tốt hơn nhiều xẻng nhỏ: hai xẻng số a và b chở được 2^a + 2^b gam và tốn a + b + 2 calo, trong khi xẻng số a + b + 1 cũng tốn từng đó calo mà chở được 2^(a+b+1) gam, không ít hơn.
Vậy chỉ cần dùng xẻng nhỏ nhất có sức chứa từ S trở lên. Số của nó là số chữ số nhị phân của S - 1, trong Python là (S - 1).bit_length().
Loại 1 chỉ cần tính một lần. Loại 2 thử mọi X, mỗi X mất N bước. Hàm min trả về phần tử đầu tiên trong các phần tử tốt nhất nên cho đúng X nhỏ nhất.
''', ['1\n5\n2 5 1 4 3\n2', '2\n5\n9 1 1 1 1'], _xeng, _xeng2,
    an=[('1\n2\n1 1\n1', 'Ít ô nhất, mỗi ô 1 gam cát.'), ('2\n2\n8 9', 'Chỉ có một điểm chia.'), ('1\n3\n4 4 1\n2', 'Lượng cát đúng bằng sức chứa của xẻng.'), ('2\n6\n3 3 3 3 3 3', 'Các ô có lượng cát bằng nhau.')],
    lon=[(['2\n500\n', R(3, 500, 1, 10 ** 6, ' ')], 'N lớn nhất.'), (['1\n500\n', X(500, '1000000', ' '), '\n499'], 'Các ô có lượng cát lớn nhất.'), ('2\n500\n' + ' '.join(['1'] * 250 + ['1000000'] * 250), 'Cát dồn về một phía.')], ngoai=('X', 'k'))


@cache
def _den_bao(n):
    """Thứ tự đặt trạm khi làm đúng từng bước của đề."""
    c = 2 ** n
    gan = {(i, j): min(i, j, c - i, c - j) for i in range(1, c) for j in range(1, c)}
    ra = []
    while gan:
        o = min(gan, key=lambda x: (-gan[x], x))
        ra.append(o)
        del gan[o]
        for x in gan:
            gan[x] = min(gan[x], max(abs(x[0] - o[0]), abs(x[1] - o[1])))
    return ra


def _vom(r):
    q = r.randint(1, 5)
    ra = [str(q)]
    for _ in range(q):
        n = r.randint(2, 4)
        ra.append(f'{n} {r.randint(1, r.choice([9, (2 ** n - 1) ** 2]))}')
    return '\n'.join(ra)


def _vom_lon(r):
    ra = ['200']
    for i in range(200):
        n = r.randint(2, 30) if i % 4 else 30
        ra.append(f'{n} {min(r.randint(1, 10 ** r.randint(1, 9)), (2 ** n - 1) ** 2)}')
    return '\n'.join(ra)


bai('icpc26mb-e', 5, 'Tìm quy luật, chia lấy dư', '''
Một mái vòm phòng thủ là bảng ô vuông có các hàng và các cột đánh số từ 0 tới 2^N. Mọi ô ở hàng 0, hàng 2^N, cột 0 và cột 2^N đều đã có lính gác.
Khoảng cách giữa hai ô là số lớn hơn trong hai số: độ chênh lệch số hàng và độ chênh lệch số cột.
Người ta lần lượt đặt các trạm vào những ô còn trống. Mỗi lần:
- Với mỗi ô trống, tính khoảng cách tới ô gần nhất đã có lính gác hoặc trạm.
- Đặt trạm mới vào ô có khoảng cách này lớn nhất. Nếu có nhiều ô như vậy thì chọn ô có số hàng nhỏ nhất, nếu vẫn còn nhiều ô thì chọn ô có số cột nhỏ nhất.
Có Q câu hỏi, mỗi câu hỏi cho N và K. Hãy cho biết trạm thứ K được đặt ở ô nào.
Vào: dòng đầu là số Q; Q dòng tiếp theo, mỗi dòng gồm N và K. Trong mái vòm có ít nhất K ô trống.
Ra: với mỗi câu hỏi, in số hàng và số cột của trạm thứ K trên một dòng.
Giới hạn: 1 ≤ Q ≤ 200, 2 ≤ N ≤ 30, 1 ≤ K ≤ 10^9.
''', '''
q = int(input())
for _ in range(q):
    n, k = map(int, input().split())
    # Sau đợt thứ m, các trạm nằm ở mọi ô có hàng và cột chia hết cho 2 ** (n - m)
    m = 1
    while (2 ** m - 1) ** 2 < k:
        m += 1
    buoc = 2 ** (n - m)
    k -= (2 ** (m - 1) - 1) ** 2 + 1  # số trạm của đợt này đặt trước trạm cần tìm
    day_du = 2 ** m - 1               # số trạm ở hàng lẻ, hàng chẵn chỉ có 2 ** (m - 1) trạm
    cap, k = divmod(k, day_du + 2 ** (m - 1))
    if k < day_du:
        hang, cot = 2 * cap + 1, k + 1
    else:
        hang, cot = 2 * cap + 2, 2 * (k - day_du) + 1
    print(hang * buoc, cot * buoc)
''', '''
Hãy vẽ bảng với N = 3 rồi đặt trạm theo đúng quy tắc. Trạm đầu tiên nằm ở chính giữa. Tám trạm tiếp theo nằm ở các ô có số hàng và số cột chia hết cho 2, lấy từ trên xuống dưới, từ trái sang phải.
Tổng quát: các trạm được đặt theo từng đợt. Sau đợt thứ m, mọi ô ở trong có hàng và cột chia hết cho 2^(N-m) đều có trạm, tổng cộng (2^m - 1)^2 trạm.
Tìm đợt chứa trạm thứ K, rồi trừ đi số trạm của các đợt trước.
Trong đợt thứ m, tính theo đơn vị 2^(N-m): hàng lẻ có 2^m - 1 trạm ở mọi cột, còn hàng chẵn chỉ có trạm ở các cột lẻ vì các cột chẵn đã có trạm từ trước.
Gộp một hàng lẻ và một hàng chẵn thành một cặp hàng. Dùng phép chia lấy dư để tìm cặp hàng và vị trí trong cặp hàng.
''', ['4\n2 1\n2 4\n3 8\n4 30', '2\n5 9\n5 10'], _vom, lambda t: [_den_bao(n)[k - 1] for n, k in dong(t)[1:]],
    an=[('1\n2 9', 'Trạm cuối cùng.'), ('5\n4 1\n4 9\n4 10\n4 49\n4 50', 'Trạm đầu tiên và cuối cùng của mỗi đợt.')],
    lon=[(_vom_lon(random.Random(3)), 'Q lớn nhất.'), ('3\n30 1000000000\n15 1000000000\n30 1', 'N và K lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]', 'K': '[x[1] for x in dong[1:]]'})


def _cam_bien2(t):
    p = dong(t)[1]
    n = len(p)
    dem = 0
    for l in range(n):
        for r in range(l, n):
            da, hang = {l}, [l]
            for u in hang:
                for v in range(l, r + 1):
                    if v not in da and (p[u] - p[v]) * (v - u) > 0:
                        da.add(v)
                        hang.append(v)
            dem += len(da) == r - l + 1
    return dem


bai('icpc26mb-f', 5, 'Ngăn xếp, gộp thành phần liên thông', '''
Có N cảm biến xếp thành hàng, cảm biến thứ i có mức P_i. Các mức là một hoán vị của các số từ 1 đến N.
Xét một đoạn cảm biến liên tiếp. Hai cảm biến i và j của đoạn, i đứng trước j, được nối với nhau khi P_i > P_j. Đoạn được gọi là liên thông nếu từ một cảm biến bất kỳ của đoạn có thể đi tới mọi cảm biến khác của đoạn qua các đường nối. Đoạn chỉ có một cảm biến luôn liên thông.
Hãy đếm số đoạn liên thông.
Vào: dòng đầu là số N; dòng thứ hai gồm N số P_i.
Ra: số đoạn liên thông.
Giới hạn: 1 ≤ N ≤ 500.
''', '''
n = int(input())
p = list(map(int, input().split()))
dem = 0
for dau in range(n):
    # Mức lớn nhất của từng thành phần liên thông, từ trái sang phải và tăng dần
    nhom = []
    for i in range(dau, n):
        lon = p[i]
        # Cảm biến i nối với mọi nhóm có mức lớn nhất cao hơn nó
        while nhom and nhom[-1] > p[i]:
            lon = max(lon, nhom.pop())
        nhom.append(lon)
        if len(nhom) == 1:
            dem += 1
print(dem)
''', '''
Cố định cảm biến đầu tiên của đoạn rồi thêm dần các cảm biến ở bên phải, theo dõi các thành phần liên thông.
Khi thêm cảm biến i, nó được nối với mọi cảm biến đứng trước có mức cao hơn. Vậy nó gộp mọi thành phần có mức lớn nhất cao hơn P_i thành một.
Chỉ cần nhớ mức lớn nhất của mỗi thành phần. Các thành phần xếp từ trái sang phải có mức lớn nhất tăng dần, vì nếu thành phần bên trái cao hơn thì hai thành phần đã được nối với nhau.
Do đó các thành phần bị gộp luôn nằm ở cuối, có thể dùng ngăn xếp. Mỗi cảm biến vào và ra ngăn xếp nhiều nhất một lần cho mỗi điểm đầu.
Đoạn liên thông khi trong ngăn xếp chỉ còn một thành phần.
''', ['4\n2 1 4 3', '5\n3 5 1 2 4'], lambda r: f"{(n := r.randint(1, 7))}\n{' '.join(map(str, r.sample(range(1, n + 1), n)))}", _cam_bien2,
    an=[('1\n1', 'Chỉ có một cảm biến.'), ('5\n1 2 3 4 5', 'Không có đường nối nào.'), ('5\n5 4 3 2 1', 'Mọi cặp cảm biến đều được nối.'), ('6\n6 1 2 3 4 5', 'Cảm biến đầu tiên nối với mọi cảm biến khác.')],
    lon=[(['500\n', P(3, 500)], 'N lớn nhất.'), ('500\n' + ' '.join(map(str, range(1, 501))), 'N lớn nhất, mức tăng dần.'), ('500\n' + ' '.join(str(x) for i in range(0, 500, 10) for x in range(i + 10, i, -1)), 'Nhiều thành phần tách rời nhau.')], ngoai=('i', 'j', 'P_i', 'P_j'))


def _ben_do2(t):
    (m, r, k), a, b = dong(t)

    def di(vt, w):
        if len(w) == k:
            return 9 ** sum(h for h in range(1, k) if w[h - 1] > w[h]) if vt == b else 0
        tong = 0
        for i in range(r):
            o = (vt[i] + 1) % m
            if o not in vt:
                tong += di(vt[:i] + [o] + vt[i + 1:], w + [i])
        return tong
    return di(a, []) % 998244353


def _ben_do(r):
    m = r.randint(2, 6)
    n = r.randint(1, min(3, m - 1))
    k = r.randint(0, 8)
    a = sorted(r.sample(range(m), n), reverse=True)
    b = a[:]
    # Đẩy ngẫu nhiên k lần, nếu các thùng còn đúng thứ tự thì lấy làm đích
    for _ in range(k):
        i = r.choice([i for i in range(n) if (b[i] + 1) % m not in b])
        b[i] = (b[i] + 1) % m
    if b != sorted(b, reverse=True) or r.random() < 0.1:
        b = sorted(r.sample(range(m), n), reverse=True)
    return f"{m} {n} {k}\n{' '.join(map(str, a))}\n{' '.join(map(str, b))}"


bai('icpc26mb-g', 5, 'Quy hoạch động theo số bước, trạng thái là các vị trí', '''
Trong lõi năng lượng có M bến đỗ xếp thành vòng tròn, đánh số từ 0 đến M - 1 theo chiều kim đồng hồ, sau bến M - 1 là bến 0. Có R thùng nhiên liệu đánh số từ 1 đến R. Thùng i đang ở bến A_i và cuối cùng phải nằm ở bến B_i.
Mỗi thao tác đẩy một thùng sang bến kế tiếp theo chiều kim đồng hồ. Bến đó phải đang trống. Không thể đẩy ngược lại.
Một nhật ký đúng là dãy gồm đúng K thao tác, sau đó mọi thùng nằm đúng bến của mình. Hai nhật ký khác nhau nếu dãy số của các thùng được đẩy khác nhau.
Độ căng của nhật ký được tính như sau: với mỗi h từ 1 đến K - 1, nếu thùng được đẩy ở thao tác thứ h có số lớn hơn thùng được đẩy ở thao tác thứ h + 1 thì cộng thêm h. Trọng số của nhật ký là 9 lũy thừa độ căng.
Hãy tính tổng trọng số của mọi nhật ký đúng. Nếu K = 0 thì chỉ có một nhật ký rỗng, trọng số bằng 1, và nó chỉ đúng khi mọi thùng đã nằm đúng bến.
Vào: dòng đầu là M, R và K; dòng thứ hai gồm R số A_i giảm dần; dòng thứ ba gồm R số B_i giảm dần.
Ra: số dư khi chia tổng trọng số cho 998244353.
Giới hạn: 2 ≤ M ≤ 8, 1 ≤ R ≤ 3, R < M, 0 ≤ K ≤ 60.
''', '''
MOD = 998244353
m, r, k = map(int, input().split())
a = tuple(map(int, input().split()))
b = tuple(map(int, input().split()))

# Trạng thái: vị trí các thùng và thùng vừa được đẩy. Giá trị là tổng trọng số
tong = {(a, -1): 1}
for h in range(k):
    them = pow(9, h, MOD)
    moi = {}
    for (vi_tri, vua), x in tong.items():
        for i in range(r):
            ben = (vi_tri[i] + 1) % m
            if ben not in vi_tri:
                khoa = (vi_tri[:i] + (ben,) + vi_tri[i + 1:], i)
                # Đã làm h thao tác, nếu thùng vừa đẩy có số lớn hơn thì độ căng tăng thêm h
                y = x * them if vua > i else x
                moi[khoa] = (moi.get(khoa, 0) + y) % MOD
    tong = moi
print(sum(x for (vi_tri, _), x in tong.items() if vi_tri == b) % MOD)
''', '''
Liệt kê mọi nhật ký thì quá nhiều. Nhưng những gì xảy ra sau thao tác thứ h chỉ phụ thuộc vào vị trí hiện tại của các thùng, thùng vừa được đẩy và số thao tác đã làm.
Với mỗi bước h, giữ một từ điển: trạng thái gồm vị trí các thùng và số của thùng vừa đẩy, giá trị là tổng trọng số của mọi cách tới trạng thái đó.
Khi đẩy tiếp thùng i, nếu thùng vừa đẩy có số lớn hơn i thì độ căng tăng thêm h, nghĩa là trọng số được nhân với 9^h.
Các thùng không vượt qua nhau nên số trạng thái rất ít: với M = 8 và R = 3 chỉ có 168 cách đặt thùng.
Đề gốc có M tới một tỉ và K tới 200000 nên phải dùng công thức định thức, khó hơn nhiều.
''', ['4 2 4\n2 0\n3 1', '5 1 7\n1\n3'], _ben_do, _ben_do2,
    an=[('2 1 0\n1\n1', 'Không có thao tác nào và các thùng đã đúng bến.'), ('3 1 0\n2\n0', 'Không có thao tác nào nhưng thùng chưa đúng bến.'), ('4 3 8\n2 1 0\n2 1 0', 'Chỉ có một bến trống.'), ('6 2 3\n5 2\n5 2', 'Không có nhật ký nào.')],
    lon=[('8 3 60\n7 4 1\n6 5 2', 'M, R và K lớn nhất.'), ('8 3 48\n7 4 1\n7 4 1', 'Mỗi thùng đi đủ một số vòng.'), ('7 2 59\n3 2\n5 3', 'K lẻ.')], ngoai=('i', 'h', 'A_i', 'B_i'))


def _tia2(t):
    d = dong(t)
    n, m = d[0]
    x, y, r = d[1]

    def cat(p, q):
        # Giải phương trình bậc hai theo s: khoảng cách từ tâm tới p + s(q - p) không quá r
        a = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2
        b = (p[0] - x) * (q[0] - p[0]) + (p[1] - y) * (q[1] - p[1])
        s = min(max(Fraction(-b, a), Fraction(0)), Fraction(1))
        return (p[0] + s * (q[0] - p[0]) - x) ** 2 + (p[1] + s * (q[1] - p[1]) - y) ** 2 <= r * r
    return sum(not cat(p, q) for p in d[2:n + 2] for q in d[n + 2:])


def _tia(r, n=None, m=None, lon=6, bk=None):
    n, m = n or r.randint(1, 5), m or r.randint(1, 5)
    x, y, k = r.randint(-1, 1), r.randint(-1, 1), bk or r.randint(1, 4)
    da = set()
    while len(da) < n + m:
        p = r.randint(-lon, lon), r.randint(-lon, lon)
        if (p[0] - x) ** 2 + (p[1] - y) ** 2 > k * k:
            da.add(p)
    da = sorted(da)
    r.shuffle(da)
    return '\n'.join([f'{n} {m}', f'{x} {y} {k}', *(f'{u} {v}' for u, v in da)])


bai('icpc26mb-h', 5, 'Hình học, khoảng cách từ điểm tới đoạn thẳng', '''
Trong đài quan sát có N trạm phát và M trạm thu tia laze, mỗi trạm là một điểm trên mặt phẳng. Giữa đài có một cây cột tròn tâm (X, Y), bán kính R. Mọi trạm đều nằm hẳn bên ngoài cột.
Một trạm phát và một trạm thu liên lạc được với nhau nếu đoạn thẳng nối chúng không cắt và cũng không chạm vào cây cột. Các trạm khác không cản tia laze.
Hãy đếm số cặp gồm một trạm phát và một trạm thu liên lạc được với nhau.
Vào: dòng đầu là N và M; dòng thứ hai là X, Y và R; N dòng tiếp theo, mỗi dòng là tọa độ của một trạm phát; M dòng cuối, mỗi dòng là tọa độ của một trạm thu. Các trạm nằm ở những điểm khác nhau.
Ra: số cặp liên lạc được.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ M ≤ 200, 1 ≤ R ≤ 10000, các tọa độ đều là số nguyên từ -10000 đến 10000.
''', '''
n, m = map(int, input().split())
x, y, r = map(int, input().split())
# Dời gốc tọa độ về tâm cột
tram = []
for _ in range(n + m):
    a, b = map(int, input().split())
    tram.append((a - x, b - y))

dem = 0
for a, b in tram[:n]:
    for c, d in tram[n:]:
        u, v = c - a, d - b
        # Vị trí của điểm gần tâm nhất trên đường thẳng: chiếu tâm xuống đường thẳng
        chieu = -(a * u + b * v)
        dai = u * u + v * v
        # Nếu hình chiếu nằm ngoài đoạn thẳng thì điểm gần tâm nhất là một trạm, trạm luôn ở ngoài cột
        if chieu <= 0 or chieu >= dai or (a * d - b * c) ** 2 > r * r * dai:
            dem += 1
print(dem)
''', '''
Đoạn thẳng không cắt và không chạm cột tròn khi khoảng cách từ tâm cột tới đoạn thẳng lớn hơn R.
Khoảng cách từ một điểm tới đoạn thẳng có hai trường hợp. Nếu hình chiếu của điểm nằm trong đoạn thì đó là khoảng cách tới đường thẳng, nếu không thì là khoảng cách tới đầu gần hơn.
Các đầu của đoạn là các trạm, mà trạm luôn nằm ngoài cột. Vậy nếu hình chiếu nằm ngoài đoạn thì chắc chắn liên lạc được.
Khoảng cách tới đường thẳng bằng giá trị tuyệt đối của tích chéo chia cho độ dài đoạn. Để tránh căn bậc hai và số thực, hãy so sánh bình phương: tích chéo bình phương với R bình phương nhân độ dài bình phương.
Đề gốc có 100000 trạm mỗi loại nên phải xét góc nhìn của từng trạm tới cột rồi đếm bằng cách quét vòng tròn.
''', ['2 3\n1 1 2\n-3 1\n1 5\n4 1\n5 6\n-2 -4', '1 1\n0 0 1\n2 0\n0 2'], _tia, _tia2,
    an=[('1 1\n0 0 1\n-3 1\n3 1', 'Tia laze chạm vào cột.'), ('1 2\n0 0 3\n5 0\n9 0\n-5 0', 'Trạm thu nằm cùng phía và khác phía với trạm phát.'), ('2 2\n0 0 5\n-3 6\n4 6\n3 6\n-8 -1', 'Đường thẳng cắt cột nhưng đoạn thẳng thì không.')],
    lon=[(_tia(random.Random(3), 200, 200, 10000, 4000), 'N và M lớn nhất.'), ('2 2\n10000 -10000 10000\n-10000 -10000\n10000 1\n-1 0\n-10000 10000', 'Bán kính và tọa độ lớn nhất.')],
    ten={'các tọa độ': 'dong[1][:2] + [y for x in dong[2:] for y in x]'})


def _sap_la2(t):
    kq = []
    for n in so(t)[1:]:
        tong = 0
        for p in permutations(range(n)):
            a = list(p)
            for i in range(n):
                for j in range(n):
                    if a[i] < a[j]:
                        a[i], a[j] = a[j], a[i]
                        tong += 1
        x = Fraction(tong, factorial(n))
        kq.append(x.numerator * pow(x.denominator, -1, 998244353) % 998244353)
    return kq


bai('icpc26mb-i', 5, 'Kỳ vọng, đếm nghịch thế', '''
Một cỗ máy cổ sắp xếp dãy a gồm N số bằng cách làm rất lạ:
với i = 1, 2, ..., N thì lần lượt với j = 1, 2, ..., N: nếu a[i] < a[j] thì đổi chỗ a[i] và a[j].
Cách làm này luôn sắp xếp dãy thành thứ tự không giảm.
Cho dãy ban đầu là một hoán vị của các số từ 1 đến N được chọn ngẫu nhiên, mọi hoán vị có khả năng như nhau. Hãy tính số lần đổi chỗ trung bình (kỳ vọng) của cỗ máy.
Giá trị này viết được thành phân số tối giản P / Q. Hãy in ra số X không âm, nhỏ hơn 998244353 sao cho X × Q và P có cùng số dư khi chia cho 998244353.
Vào: dòng đầu là số T, số câu hỏi; T dòng tiếp theo, mỗi dòng là một số N.
Ra: với mỗi câu hỏi, in số X trên một dòng.
Giới hạn: 1 ≤ T ≤ 100, 1 ≤ N ≤ 50000.
''', '''
MOD = 998244353
t = int(input())
hoi = [int(input()) for _ in range(t)]
lon = max(hoi)
# nghich[i]: nghịch đảo của i, h[i] = 1/2 + 1/3 + ... + 1/i
nghich = [0, 1]
h = [0, 0]
for i in range(2, lon + 1):
    nghich.append((MOD - MOD // i) * nghich[MOD % i] % MOD)
    h.append((h[-1] + nghich[i]) % MOD)
phan_tu = pow(4, -1, MOD)
for n in hoi:
    print((2 * h[n] + n * (n - 1) * phan_tu) % MOD)
''', '''
Hãy chạy thử với vài hoán vị nhỏ, tách riêng lượt i = 1 và các lượt sau.
Ở lượt i = 1, mỗi khi gặp một số lớn hơn mọi số trước nó thì có một lần đổi chỗ. Sau lượt này a[1] là số lớn nhất.
Từ lượt i = 2, phần đầu của dãy luôn đã được sắp xếp và có số lớn nhất, nên cỗ máy làm giống như sắp xếp chèn: số lần đổi chỗ bằng số cặp nghịch thế (cặp mà số đứng trước lớn hơn số đứng sau) của dãy sau lượt đầu.
Mỗi lần đổi chỗ trong lượt đầu làm số cặp nghịch thế tăng đúng 1. Vậy tổng số lần đổi chỗ bằng số cặp nghịch thế của dãy ban đầu cộng 2 lần số lần đổi chỗ ở lượt đầu.
Trung bình một hoán vị có N(N - 1) / 4 cặp nghịch thế. Số ở vị trí k lớn hơn mọi số trước nó với xác suất 1 / k. Vậy đáp số là N(N - 1) / 4 + 2 x (1/2 + 1/3 + ... + 1/N).
''', ['3\n1\n2\n4', '1\n5'], lambda r: '\n'.join([str(t := r.randint(1, 4)), *(str(r.randint(1, 6)) for _ in range(t))]), _sap_la2,
    an=[('6\n1\n2\n3\n4\n5\n6', 'Các giá trị nhỏ của N.')],
    lon=[(['100\n', R(3, 100, 1, 50000, '\n')], 'T lớn nhất.'), ('2\n50000\n49999', 'N lớn nhất.')], ten={'N': '[x[0] for x in dong[1:]]'}, ngoai=('i', 'j', 'P', 'Q', 'X', 'a', 'k'))


def _golomb2(t):
    n, p = so(t)
    a = [0, 1]
    while len(a) <= n:
        # Số tiếp theo lớn hơn 1 đơn vị so với số đứng cách nó đủ xa
        k = len(a) - 1
        a.append(1 + a[k + 1 - a[a[k]]])
    return sum(a[:n + 1]) % p


bai('icpc26mb-j', 5, 'Dãy tự mô tả, gộp thành từng khối', '''
Xét dãy vô hạn A gồm các số nguyên dương thỏa mãn:
- A_1 = 1 và dãy không giảm.
- Với mọi i, số i xuất hiện trong dãy đúng A_i lần.
Chỉ có duy nhất một dãy như vậy. Dãy bắt đầu bằng 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, ... Chẳng hạn A_4 = 3 nên số 4 xuất hiện 3 lần.
Hãy tính số dư khi chia tổng của N số đầu tiên cho P.
Đề gốc chỉ hỏi một giá trị N rất lớn. Bản này cho N và P tùy ý.
Vào: một dòng gồm N và P.
Ra: số dư tìm được.
Giới hạn: 1 ≤ N ≤ 10^12, 1 ≤ P ≤ 10^18.
''', '''
n, p = map(int, input().split())
a = [0, 1, 2, 2]  # phần đầu của dãy, bỏ qua a[0]
viet = 3          # số tiếp theo sẽ được viết vào a
con = n
tong = 0
so = 1            # số nhỏ nhất chưa xét
lan = 1           # các số đang xét đều xuất hiện lan lần
while con > 0:
    while len(a) <= lan:
        a += [viet] * a[viet]
        viet += 1
    # Có a[lan] số liên tiếp, bắt đầu từ so, mỗi số xuất hiện đúng lan lần
    k = min(a[lan], con // lan)
    tong += lan * k * (2 * so + k - 1) // 2
    con -= lan * k
    so += k
    if k < a[lan]:
        # Số tiếp theo chỉ lấy được một phần
        tong += con * so
        con = 0
    lan += 1
print(tong % p)
''', '''
Không thể viết ra N số vì N quá lớn. Hãy gộp các số giống nhau: số i xuất hiện A_i lần nên góp i x A_i vào tổng.
Vẫn còn quá nhiều số i. Gộp thêm một lần nữa: những số i có cùng A_i = k đứng liền nhau, và có đúng A_k số như vậy.
Vậy đi theo k = 1, 2, 3, ...: khối thứ k gồm A_k số liên tiếp, mỗi số xuất hiện k lần. Tổng của khối là k nhân với tổng một dãy số liên tiếp, tính được bằng công thức.
Với N tới 10^12 chỉ cần khoảng 40000 khối. Phần đầu của dãy A cần dùng cũng được tạo dần: viết số k đúng A_k lần.
Khối cuối cùng có thể chỉ lấy một phần: lấy các số đủ k lần trước, phần lẻ còn lại thuộc về số tiếp theo.
''', ['8 100', '30 7'], lambda r: f'{r.randint(1, r.choice([12, 300]))} {r.randint(1, r.choice([9, 10 ** 4]))}', _golomb2,
    an=[('1 1', 'Chỉ lấy một số.'), ('2 50', 'Lấy một phần của số 2.'), ('11 1000', 'Vừa hết số 5.'), ('1999 1000000000000000000', 'P rất lớn.')],
    lon=[('1000000000000 1000000000000000000', 'N và P lớn nhất.'), ('999999999989 12345678987654321', 'N rất lớn.'), ('123456789012 97', 'P nhỏ.')], ngoai=('A_1', 'A_i', 'i', 'k'))


def _ang_ten2(t):
    (n, m), *d = dong(t)
    return min(sum(w * min(abs(x - y) for y in c) for x, w in d) for c in combinations([x for x, _ in d], m))


def _ang_ten(r, n=None, m=None, lon=12, nang=5):
    n = n or r.randint(1, 7)
    m = m or r.randint(1, n)
    return '\n'.join([f'{n} {m}', *(f'{r.randint(-lon, lon)} {r.randint(1, nang)}' for _ in range(n))])


bai('icpc26mb-k', 5, 'Quy hoạch động chia đoạn, trung vị', '''
Có N trạm mặt đất nằm trên một đường thẳng, trạm thứ i ở tọa độ X_i và có độ quan trọng W_i. Người ta đặt M ăng-ten ở các vị trí tùy ý trên đường thẳng đó. Mỗi trạm liên lạc với ăng-ten gần nó nhất.
Chi phí của một trạm bằng độ quan trọng nhân với khoảng cách tới ăng-ten gần nhất. Hãy đặt các ăng-ten sao cho tổng chi phí nhỏ nhất.
Trong đề gốc các trạm nằm trên mặt phẳng và kết quả chỉ cần gần đúng. Bản này đặt mọi trạm trên một đường thẳng để có đáp số chính xác.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm X_i và W_i.
Ra: tổng chi phí nhỏ nhất, luôn là số nguyên.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ M ≤ 10, M ≤ N, -10^6 ≤ X_i ≤ 10^6, 1 ≤ W_i ≤ 1000.
''', '''
n, m = map(int, input().split())
tram = sorted(tuple(map(int, input().split())) for _ in range(n))
# Tổng dồn của độ quan trọng, và của tọa độ nhân độ quan trọng
nang = [0]
tich = [0]
for x, w in tram:
    nang.append(nang[-1] + w)
    tich.append(tich[-1] + x * w)

# phi[l][r]: chi phí nhỏ nhất khi một ăng-ten phục vụ các trạm l, l + 1, ..., r - 1
phi = [[0] * (n + 1) for _ in range(n + 1)]
for l in range(n):
    giua = l
    for r in range(l + 1, n + 1):
        # giua: trạm đầu tiên mà tổng độ quan trọng tính tới nó đạt ít nhất một nửa
        while 2 * (nang[giua + 1] - nang[l]) < nang[r] - nang[l]:
            giua += 1
        x = tram[giua][0]
        trai = x * (nang[giua] - nang[l]) - (tich[giua] - tich[l])
        phai = tich[r] - tich[giua] - x * (nang[r] - nang[giua])
        phi[l][r] = trai + phai

# it[r]: chi phí nhỏ nhất cho r trạm đầu tiên với số ăng-ten đang xét
it = phi[0]
for _ in range(m - 1):
    it = [min(it[l] + phi[l][r] for l in range(r + 1)) for r in range(n + 1)]
print(it[n])
''', '''
Xếp các trạm theo tọa độ. Các trạm dùng chung một ăng-ten luôn là một đoạn trạm liên tiếp, vì mỗi trạm chọn ăng-ten gần nhất.
Với một đoạn trạm và một ăng-ten, nên đặt ăng-ten ở đâu? Nếu tổng độ quan trọng bên phải lớn hơn bên trái thì dời sang phải sẽ có lợi. Vị trí tốt nhất là trạm đầu tiên mà tổng độ quan trọng tính tới nó đạt ít nhất một nửa.
Dùng tổng dồn để tính chi phí của đoạn trong một bước. Khi đầu phải của đoạn tăng, vị trí tốt nhất chỉ dời sang phải.
Gọi it[r] là chi phí nhỏ nhất cho r trạm đầu tiên với một số ăng-ten nào đó. Thêm một ăng-ten thì chọn điểm l để ăng-ten mới phục vụ các trạm từ l tới r - 1.
Có M lần thêm, mỗi lần xét khoảng N x N / 2 cặp (l, r).
''', ['4 2\n1 3\n9 1\n2 1\n6 2', '3 1\n0 1\n10 1\n4 1'], _ang_ten, _ang_ten2,
    an=[('1 1\n5 7', 'Chỉ có một trạm.'), ('3 3\n4 2\n-4 9\n0 1', 'Mỗi trạm có một ăng-ten riêng.'), ('4 1\n1 1\n2 1\n3 1\n100 9', 'Một trạm rất quan trọng nằm ở xa.'), ('4 2\n5 1\n5 2\n5 3\n8 1', 'Nhiều trạm cùng một chỗ.')],
    lon=[(_ang_ten(random.Random(3), 200, 10, 10 ** 6, 1000), 'N và M lớn nhất.'), ('2 1\n1000000 1000\n-1000000 1000', 'Tọa độ lớn nhất và nhỏ nhất.')],
    ten={'X_i': '[x[0] for x in dong[1:]]', 'W_i': '[x[1] for x in dong[1:]]'}, ngoai=('i',))


def _the_bai2(t):
    d = t.split('\n')
    n, s, r = map(int, d[1].split())
    the = [tuple(map(int, x.split(':'))) for x in d[2].split()]
    f = factorial(n - 2)
    if d[0] == 'NHAN':
        dau, *con = the
        k = list(permutations(sorted(con))).index(tuple(con)) + 1
        h = dau[1]
        for _ in range(k):
            h = h % r + 1
        return f'{dau[0]}:{h}'
    nhom = min(x for x, _ in the if sum(y == x for y, _ in the) > 1)
    x, y = sorted(b for a, b in the if a == nhom)[:2]
    for dau, giau in (x, y), (y, x):
        k, h = 0, dau
        while h != giau:
            h = h % r + 1
            k += 1
        if k <= f:
            break
    con = sorted(set(the) - {(nhom, x), (nhom, y)})
    ra = [(nhom, dau), *list(permutations(con))[k - 1]]
    return [f'{nhom}:{giau}', ' '.join(f'{a}:{b}' for a, b in ra)]


def _the_bai(r, n=None, loai=None, s=None, hang=None):
    n = n or r.randint(4, 6)
    f = factorial(n - 2)
    s = s or r.randint(1, n - 1)
    hang = hang or r.randint(n, max(n, 2 * f + 1))
    the = set()
    while len(the) < n:
        the.add((r.randint(1, s), r.randint(1, hang)))
    the = sorted(the)
    r.shuffle(the)
    dau = f'{n} {s} {hang}'
    gui = f"GUI\n{dau}\n{' '.join(f'{a}:{b}' for a, b in the)}"
    if (loai or r.choice(['GUI', 'NHAN'])) == 'GUI':
        return gui
    # Dữ liệu cho người nhận: thẻ đầu tiên và một thứ tự bất kỳ của các thẻ còn lại
    dau_tien = r.choice(the)
    con = [x for x in the if x != dau_tien][:n - 2]
    return f"NHAN\n{dau}\n{' '.join(f'{a}:{b}' for a, b in [dau_tien, *con])}"


bai('icpc26mb-l', 5, 'Thứ tự từ điển của hoán vị', '''
An và Bình chơi trò đoán thẻ. Mỗi thẻ có dạng s:r, trong đó s là số nhóm từ 1 đến S, r là hạng từ 1 đến R. An nhận N thẻ khác nhau, giấu một thẻ rồi đưa N - 1 thẻ còn lại cho Bình lần lượt theo một thứ tự. Chỉ nhìn thứ tự đó, Bình phải đoán được thẻ bị giấu.
Hai bạn thống nhất cách làm như sau. Thẻ có số nhóm nhỏ hơn đứng trước, cùng nhóm thì thẻ có hạng nhỏ hơn đứng trước. Các hạng được xếp thành vòng tròn: sau hạng R là hạng 1.
- An tìm nhóm nhỏ nhất có ít nhất hai thẻ, rồi lấy hai thẻ đứng trước nhất của nhóm đó.
- Trong hai thẻ này, một thẻ là thẻ đầu, thẻ kia là thẻ bị giấu. Gọi D là số bước đi từ hạng của thẻ đầu tới hạng của thẻ bị giấu theo chiều tăng trên vòng tròn. Phải chọn sao cho D không quá (N - 2)!, là số hoán vị của N - 2 thẻ còn lại. Nếu chọn cách nào cũng được thì thẻ đầu là thẻ có hạng nhỏ hơn.
- An đưa thẻ đầu trước. Sau đó An đưa N - 2 thẻ còn lại theo hoán vị thứ D, khi mọi hoán vị của chúng được liệt kê theo thứ tự từ điển.
Vì R không quá 2 lần (N - 2)! cộng 1 và số nhóm ít hơn số thẻ nên An luôn làm được.
Đề gốc cho hai bạn tự chọn cách làm. Bản này nói rõ cách làm để chỉ có một đáp số.
Vào: dòng đầu là chữ GUI hoặc NHAN; dòng thứ hai là N, S và R. Nếu là GUI thì dòng thứ ba gồm N thẻ mà An nhận được. Nếu là NHAN thì dòng thứ ba gồm N - 1 thẻ theo thứ tự An đưa cho Bình.
Ra: nếu là GUI thì in thẻ bị giấu, dòng tiếp theo in N - 1 thẻ theo thứ tự An đưa. Nếu là NHAN thì in thẻ bị giấu.
Giới hạn: 4 ≤ N ≤ 13, 1 ≤ S ≤ N - 1.
''', '''
from math import factorial

loai = input()
n, s, r = map(int, input().split())
the = [tuple(map(int, x.split(':'))) for x in input().split()]

def viet(ds):
    print(*[f'{nhom}:{hang}' for nhom, hang in ds])

if loai == 'GUI':
    the.sort()
    dau, giau = next((x, y) for x, y in zip(the, the[1:]) if x[0] == y[0])
    d = giau[1] - dau[1]
    if d > factorial(n - 2):
        dau, giau = giau, dau
        d = r - d
    con = [x for x in the if x not in (dau, giau)]
    ra = [dau]
    d -= 1  # số hoán vị đứng trước hoán vị cần tìm
    while con:
        vi_tri, d = divmod(d, factorial(len(con) - 1))
        ra.append(con.pop(vi_tri))
    viet([giau])
    viet(ra)
else:
    dau, *con = the
    d = 1
    while con:
        x = con.pop(0)
        d += sum(y < x for y in con) * factorial(len(con))
    viet([(dau[0], (dau[1] + d - 1) % r + 1)])
''', '''
Trò chơi này dựa vào hai ý. Có ít nhóm hơn số thẻ nên chắc chắn có hai thẻ cùng nhóm. Thẻ đầu cho biết nhóm, còn thứ tự của N - 2 thẻ sau cho biết một số D từ 1 đến (N - 2)!.
Phía An: tính D theo hai cách chọn thẻ đầu, tổng hai khoảng cách bằng R nên có một cách không quá (N - 2)!.
Tìm hoán vị thứ D mà không liệt kê: trong các hoán vị theo thứ tự từ điển, cứ (k - 1)! hoán vị liên tiếp thì có cùng phần tử đầu, với k là số phần tử. Chia D - 1 cho (k - 1)! được vị trí của phần tử đầu, phần dư dùng tiếp cho các phần tử sau.
Phía Bình làm ngược lại: với mỗi thẻ, đếm số thẻ đứng sau nó mà nhỏ hơn nó, nhân với giai thừa của số thẻ đứng sau, rồi cộng lại.
Khi đi quanh vòng tròn các hạng, hãy đổi hạng về từ 0 đến R - 1 trước khi lấy số dư rồi cộng lại 1.
''', ['GUI\n5 3 9\n2:7 1:4 3:2 2:3 3:8', 'NHAN\n5 3 9\n3:8 2:3 1:4 2:7', 'GUI\n4 2 5\n1:5 2:2 2:4 1:1'], _the_bai, _the_bai2,
    an=[('NHAN\n4 1 5\n1:4 1:3 1:1', 'Phải đi vòng qua hạng 1.'), ('GUI\n4 3 4\n1:1 2:1 3:1 3:4', 'Hai thẻ cùng nhóm nằm xa nhau.'), ('GUI\n4 1 4\n1:4 1:3 1:2 1:1', 'Mọi thẻ cùng nhóm.'), ('GUI\n5 4 13\n4:7 4:1 3:13 2:5 1:2', 'Khoảng cách lớn nhất có thể dùng.')],
    lon=[(_the_bai(random.Random(3), 13, 'GUI', 12, 79833601), 'N lớn nhất, lượt của An.'), (_the_bai(random.Random(4), 13, 'NHAN', 12, 79833601), 'N lớn nhất, lượt của Bình.'), (_the_bai(random.Random(8), 12, 'GUI', 1, 7257601), 'Mọi thẻ cùng nhóm.'),
         ('NHAN\n13 12 79833601\n5:79833600 12:1 11:7 10:2 9:9 8:5 7:3 6:1 5:4 4:4 3:8 2:6', 'Hoán vị đứng cuối cùng.')],
    ngoai=('R', 'D', 's', 'r', 'k'))


def _ma_hoa(s):
    """Mã hóa xâu theo đúng mô tả của đề."""
    vt = [None]
    i = 0
    while i < len(s):
        if len(vt) & (len(vt) - 1):
            vt.append(int(s[i]))
            i += 1
        else:
            vt.append(0)
    p = 1
    while p < len(vt):
        vt[p] = sum(vt[j] for j in range(1, len(vt)) if j // p % 2) % 2
        p *= 2
    return vt[1:] + [sum(vt[1:]) % 2]


def _kenh2(t):
    loai, n, x = t.split('\n')
    if loai == 'GUI':
        return ''.join(map(str, _ma_hoa(x)))
    n, x = int(n), list(map(int, x))

    def giai(y):
        s = ''.join(str(b) for i, b in enumerate(y[:-1], 1) if i & (i - 1))
        return s if _ma_hoa(s) == y else None
    if giai(x):
        return [0, giai(x)]
    for i in range(len(x)):
        y = x[:]
        y[i] ^= 1
        if giai(y):
            return [1, giai(y)]
    return 2


def _kenh(r, n=None, loi=None):
    n = n or r.randint(1, 12)
    s = ''.join(r.choice('01') for _ in range(n))
    if loi is None and r.random() < 0.3:
        return f'GUI\n{n}\n{s}'
    x = _ma_hoa(s)
    for i in r.sample(range(len(x)), r.choice([0, 1, 1, 2]) if loi is None else loi):
        x[i] ^= 1
    return f"NHAN\n{n}\n{''.join(map(str, x))}"


bai('icpc26mb-m', 5, 'Mã sửa lỗi, phép XOR trên vị trí', '''
An gửi cho Bình một xâu S gồm N bit qua kênh truyền bị nhiễu. Kênh truyền có thể làm đổi nhiều nhất 2 bit (0 thành 1 hoặc 1 thành 0). Để chống nhiễu, An mã hóa xâu S thành xâu T dài hơn như sau:
- Các vị trí của T được đánh số 1, 2, 3, ... Các vị trí 1, 2, 4, 8, ... (lũy thừa của 2) dành cho bit kiểm tra. Các vị trí khác lần lượt chứa các bit của S. Dừng lại ở vị trí chứa bit cuối cùng của S.
- Bit kiểm tra ở vị trí P được chọn sao cho trong các vị trí mà biểu diễn nhị phân có chữ số ứng với P bằng 1 (tức là vị trí & P khác 0), số bit bằng 1 là số chẵn.
- Cuối cùng viết thêm một bit vào cuối T sao cho tổng số bit bằng 1 của cả xâu T là số chẵn.
Nhận được xâu đã bị nhiễu, Bình cho biết có bao nhiêu bit bị đổi, và nếu có không quá một bit bị đổi thì khôi phục lại xâu S.
Đề gốc cho hai bạn tự chọn cách mã hóa. Bản này nói rõ cách mã hóa để chỉ có một đáp số.
Vào: dòng đầu là chữ GUI hoặc NHAN; dòng thứ hai là số N. Nếu là GUI thì dòng thứ ba là xâu S. Nếu là NHAN thì dòng thứ ba là xâu mà Bình nhận được.
Ra: nếu là GUI thì in xâu T. Nếu là NHAN thì in số bit bị đổi, và nếu số này bằng 0 hoặc 1 thì in thêm xâu S ở dòng tiếp theo.
Giới hạn: 1 ≤ N ≤ 1000.
''', '''
loai = input()
n = int(input())
s = input()

if loai == 'GUI':
    t = [0]  # t[0] bỏ trống để vị trí bắt đầu từ 1
    for bit in s:
        while len(t) & (len(t) - 1) == 0:
            t.append(0)
        t.append(int(bit))
    # XOR vị trí của các bit 1, mỗi chữ số 1 của kết quả ứng với một bit kiểm tra phải bật
    x = 0
    for i, bit in enumerate(t):
        if bit == 1:
            x ^= i
    p = 1
    while p < len(t):
        if x & p:
            t[p] = 1
        p *= 2
    t.append(sum(t) % 2)
    print(*t[1:], sep='')
else:
    t = [0] + [int(bit) for bit in s]
    cuoi = len(t) - 1
    x = 0
    for i in range(1, cuoi):
        if t[i] == 1:
            x ^= i
    if sum(t) % 2 == 0 and x != 0:
        print(2)
    else:
        print(sum(t) % 2)
        if sum(t) % 2 == 1 and x != 0:
            t[x] ^= 1  # x chính là vị trí của bit bị đổi
        print(*[t[i] for i in range(1, cuoi) if i & (i - 1)], sep='')
''', '''
Hãy lấy XOR của các vị trí có bit 1 (không tính bit cuối cùng). Cách chọn bit kiểm tra làm cho kết quả này bằng 0, vì mỗi chữ số nhị phân xuất hiện một số chẵn lần.
Khi mã hóa, đặt các bit của S vào đúng chỗ rồi tính XOR các vị trí. Chữ số nào của kết quả bằng 1 thì bật bit kiểm tra ở vị trí tương ứng.
Khi giải mã, nếu có đúng một bit trong phần này bị đổi thì XOR các vị trí cho ra đúng vị trí của bit đó. Đổi lại bit này là khôi phục được.
Bit cuối cùng giúp phân biệt một lỗi với hai lỗi. Tổng số bit 1 là số lẻ khi có một bit bị đổi, là số chẵn khi có 0 hoặc 2 bit bị đổi.
Tổng chẵn mà XOR khác 0 thì có hai lỗi. Tổng lẻ mà XOR bằng 0 thì chính bit cuối cùng bị đổi, xâu S vẫn nguyên vẹn.
Muốn kiểm tra một số có phải lũy thừa của 2 không: i & (i - 1) bằng 0.
''', ['GUI\n5\n10011', 'NHAN\n4\n01100110', 'NHAN\n3\n1011010'], _kenh, _kenh2,
    an=[('GUI\n1\n1', 'Xâu chỉ có một bit.'), ('NHAN\n1\n0000', 'Không có bit nào bị đổi.'), ('NHAN\n1\n0001', 'Bit cuối cùng bị đổi.'), ('NHAN\n4\n00000011', 'Hai bit bị đổi, trong đó có bit cuối cùng.'), ('GUI\n11\n00000000000', 'Xâu chỉ có bit 0.')],
    lon=[(['GUI\n1000\n', S(3, 1000, '01')], 'N lớn nhất, lượt của An.'), (_kenh(random.Random(4), 1000, 1), 'N lớn nhất, một bit bị đổi.'), (_kenh(random.Random(5), 1000, 2), 'N lớn nhất, hai bit bị đổi.'), (_kenh(random.Random(6), 999, 0), 'Không có bit nào bị đổi.')],
    ngoai=('T', 'P', 'i'))


bai('icpc26mb-n', 4, 'Khai triển đa thức, số nguyên lớn', '''
Cho ba số nguyên A, B, C. Khai triển tích (t + A)(t + B)(t + C) thành một đa thức theo t:
t^3 + X × t^2 + Y × t + Z.
Hãy tìm X, là hệ số của t^2.
Vào: một dòng gồm ba số A, B, C.
Ra: số X.
Giới hạn: mỗi số A, B, C từ -10^100 đến 10^100.
''', '''
a, b, c = map(int, input().split())
print(a + b + c)
''', '''
Muốn được t^2 thì khi nhân ba dấu ngoặc phải lấy t từ hai dấu ngoặc và lấy số từ dấu ngoặc còn lại.
Có ba cách chọn dấu ngoặc để lấy số, nên hệ số của t^2 là A + B + C. Đa thức nhìn phức tạp nhưng đáp số rất đơn giản.
Các số có thể dài hơn 100 chữ số. Python tính được với số nguyên dài bao nhiêu cũng được, nhiều ngôn ngữ khác thì phải tự viết phép cộng.
''', ['2 3 4', '-5 1 -7'], lambda r: ' '.join(str(r.randint(-9, 9) * 10 ** r.choice([0, 0, 5])) for _ in range(3)),
    lambda t: (lambda f: (f(1) + f(-1)) // 2 - f(0))(lambda x: (x + so(t)[0]) * (x + so(t)[1]) * (x + so(t)[2])),
    an=[('0 0 0', 'Mọi số bằng 0.'), ('100 -40 -60', 'Tổng bằng 0.')],
    lon=[(f'{10 ** 100} {10 ** 100} {10 ** 100}', 'Các số lớn nhất.'), (f'{-10 ** 100} {-10 ** 100} {-10 ** 100}', 'Các số nhỏ nhất.'), (f"{'7' * 100} {-10 ** 100} {'3' * 99}", 'Các số có rất nhiều chữ số.')],
    ten={'mỗi số A': 'int(dong[0][0])', 'A': 'int(dong[0][0])', 'B': 'int(dong[0][1])', 'C': 'int(dong[0][2])'}, ngoai=('X', 'Y', 'Z', 't'))
