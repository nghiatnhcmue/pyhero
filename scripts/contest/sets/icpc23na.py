"""ICPC vòng Quốc gia 2023. PyHero viết lại đề, lời giải và test.

Bài đổi câu hỏi để chỉ có một đáp số:
c: đề gốc nhận mọi bảng đúng, bản này lấy bảng nhỏ nhất và cho điền sẵn bao nhiêu ô cũng được.
g: đề gốc hỏi cách thêm xe để có đúng P cặp, bản này hỏi số cặp ít nhất và nhiều nhất.
h: đề gốc mã hóa câu hỏi, bản này ghi thẳng.
m: đề gốc là bài tương tác, bản này cho sẵn các lần hỏi và đếm số dãy phù hợp.
"""
from collections import Counter
from fractions import Fraction
from itertools import combinations, permutations, product
from math import comb

from kit import G, L, M, P, R, S, X, bai, dong, lam_tron, so

bai('icpc23na-a', 4, 'Rẽ nhánh theo dấu của một số', '''
Những chú heo xanh theo dõi đường bay của các chú chim và thấy rằng nó luôn có dạng h = a + b x X + c x X x X. Ở đây X là vị trí theo chiều ngang, tăng dần khi chim bay, còn h là độ cao của chim tại vị trí đó.
Đường bay thuộc một trong ba loại:
CURVE DOWN: chim bay lên tới điểm cao nhất rồi hạ xuống.
CURVE UP: chim hạ xuống tới điểm thấp nhất rồi bay lên.
NO CURVE: đường bay không có điểm cao nhất và cũng không có điểm thấp nhất, hoặc chim bay ngang.
Cho T đường bay, hãy cho biết loại của từng đường.
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng gồm ba số nguyên a, b, c.
Ra: gồm T dòng, mỗi dòng là loại của một đường bay.
Giới hạn: 1 ≤ T ≤ 200, -10^9 ≤ a, b, c ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    a, b, c = map(int, input().split())
    if c > 0:
        print('CURVE UP')
    elif c < 0:
        print('CURVE DOWN')
    else:
        print('NO CURVE')
''', '''
Hãy vẽ thử vài đường với a = 0, b = 0 và c khác nhau: c = 1, c = -1, c = 0.
Số a chỉ nâng hay hạ cả đường bay. Khi c khác 0, số b chỉ làm đường bay dịch chỗ.
Khi X rất lớn hoặc rất nhỏ thì phần c x X x X lớn hơn hẳn hai phần kia. Nếu c dương thì hai đầu đường bay đều hướng lên, tức là có điểm thấp nhất. Nếu c âm thì ngược lại.
Khi c = 0, đường bay là một đường thẳng nên không cong. Vậy chỉ cần xét dấu của c.
''', ['3\n0 5 -1\n7 -7 2\n4 9 0', '1\n-1 -1 1'], lambda r: f"{(t := r.randint(1, 5))}\n" + '\n'.join(f'{r.randint(-5, 5)} {r.randint(-5, 5)} {r.randint(-2, 2)}' for _ in range(t)),
    lambda t: [('NO CURVE', 'CURVE UP', 'CURVE DOWN')[(d := a + a + 2 * b + 4 * c - 2 * (a + b + c)) and (1 if d > 0 else 2)] for a, b, c in dong(t)[1:]],
    an=[('2\n0 0 0\n5 0 0', 'Chim bay ngang.'), ('2\n1000000000 1000000000 1000000000\n-1000000000 -1000000000 -1000000000', 'Các số lớn nhất và nhỏ nhất.')],
    lon=[(['200\n', L(3, 200, [-1000000000, 1000000000], [-1000000000, 1000000000], [-1, 1])], 'T lớn nhất.')],
    ten={'a': '[x[0] for x in dong[1:]]', 'b': '[x[1] for x in dong[1:]]', 'c': '[x[2] for x in dong[1:]]'}, ngoai=('X', 'h'))


def _giua2(t):
    dau, d, s, w = t.split('\n')
    _, _, p = so(dau)
    x = y = 'icpcvn'
    kq = 0

    def nho(u, l):
        gt = 0
        for c in (u + 'a' * l)[:l]:
            gt = gt * 26 + ord(c) - 97
        return gt + (len(u) > l)
    for i, (c, k) in enumerate(zip(s, w), 1):
        if k == 'X':
            x += c
        else:
            y += c
        kq ^= (sum(nho(y, l) - nho(x, l) - (len(x) == l) for l in so(d)) if x < y else 0) % p * i
    return kq


bai('icpc23na-b', 5, 'Đếm xâu theo thứ tự từ điển, tổng lũy thừa', '''
Hạnh có hai xâu X và Y, lúc đầu cả hai đều là icpcvn. Hạnh làm Q bước. Ở bước thứ i, nếu ký tự thứ i của xâu W là X thì Hạnh viết thêm ký tự thứ i của xâu S vào cuối xâu X, còn nếu là Y thì viết thêm vào cuối xâu Y.
Sau mỗi bước, Hạnh xét từng số D_j trong dãy D và đếm số xâu gồm đúng D_j chữ cái thường, đứng sau X và đứng trước Y theo thứ tự từ điển (khác cả X lẫn Y). Cộng các số đếm được rồi lấy số dư khi chia cho P thì được số Z_i của bước đó. Nếu X không đứng trước Y thì Z_i = 0.
Kết quả cuối cùng là phép XOR (dấu ^ trong Python) của Q số: Z_1 x 1, Z_2 x 2, ..., Z_Q x Q.
Vào: dòng đầu là Q, N và P; dòng hai gồm N số D_j; dòng ba là xâu S gồm Q chữ cái thường; dòng bốn là xâu W gồm Q ký tự, mỗi ký tự là X hoặc Y.
Ra: kết quả cuối cùng.
Giới hạn: 1 ≤ Q ≤ 5000, 1 ≤ N ≤ 500, 1 ≤ P, D_j ≤ 10^9.
''', '''
q, n, p = map(int, input().split())
d = list(map(int, input().split()))
s = input()
w = input()

dai = q + 6  # hai xâu không bao giờ dài hơn thế
dem = [0] * (dai + 1)  # dem[k]: số lần độ dài k có trong dãy D
them = [0] * (dai + 1)
for k in d:
    if k > dai:
        them[dai] += pow(26, k - dai - 1, p)
    else:
        dem[k] += 1
# them[i]: tổng của 26 mũ (k - i - 1) với mọi độ dài k > i trong dãy D
for i in range(dai - 1, -1, -1):
    them[i] = (them[i + 1] * 26 + dem[i + 1]) % p

xau = {'X': [], 'Y': []}
truoc = {'X': 0, 'Y': 0}  # số xâu đứng trước xâu đang có

def viet(ten, c):
    i = len(xau[ten])
    # Xâu dài i giống hệt xâu cũ giờ đã đứng trước xâu mới
    truoc[ten] += (ord(c) - 97) * them[i] + dem[i]
    xau[ten].append(c)

for c in 'icpcvn':
    viet('X', c)
    viet('Y', c)

chung = 6  # số ký tự đầu giống nhau của hai xâu
x, y = xau['X'], xau['Y']
kq = 0
for i in range(q):
    viet(w[i], s[i])
    while x[chung:chung + 1] == y[chung:chung + 1] != []:
        chung += 1
    if x[chung:chung + 1] < y[chung:chung + 1]:
        z = truoc['Y'] - truoc['X'] - dem[len(x)]
        kq ^= z % p * (i + 1)
print(kq)
''', '''
Gọi F(X) là số xâu đứng trước X, tính với mọi độ dài trong dãy D. Số xâu nằm giữa X và Y bằng F(Y) trừ F(X), rồi trừ thêm chính xâu X nếu độ dài của nó có trong dãy D.
Khi viết thêm ký tự c vào cuối X đang dài i, có thêm những xâu nào đứng trước X? Đó là các xâu giống X ở i ký tự đầu, ký tự tiếp theo nhỏ hơn c, còn lại tùy ý. Với độ dài k có 26 mũ (k - i - 1) cách chọn phần còn lại.
Cộng 26 mũ (k - i - 1) với mọi k > i trong dãy D cho từng i. Tính lùi từ i lớn về i nhỏ: tổng của i bằng 26 lần tổng của i + 1, cộng số lần độ dài i + 1 xuất hiện.
Để biết X có đứng trước Y không, giữ số ký tự đầu giống nhau của hai xâu. Số này chỉ tăng nên cả quá trình chỉ tốn khoảng Q bước.
''', ['3 2 100\n7 8\nbdc\nYXX', '2 3 1000\n6 7 9\nab\nXY'], lambda r: '\n'.join([f"{(q := r.randint(1, 6))} {(n := r.randint(1, 3))} {r.choice([1, 7, 1000, 10 ** 9])}", ' '.join(str(r.randint(1, 13)) for _ in range(n)), ''.join(r.choice('abz') for _ in range(q)), ''.join(r.choice('XY') for _ in range(q))]), _giua2,
    an=[('1 1 1\n7\nc\nY', 'Mọi số đều chia hết cho 1.'), ('4 2 1000000000\n8 8\nabab\nYXXY', 'Dãy D có hai số bằng nhau.'), ('4 3 997\n1 6 7\nzzzz\nXYXY', 'Có những lúc hai xâu giống hệt nhau.'), ('5 1 100000\n9\nbacde\nYXXXX', 'Xâu X dài hơn xâu Y.')],
    lon=[(['5000 500 1000000000\n', R(3, 499, 1, 1000000000), ' 1000000000\n', S(4, 5000, 'abcdefghijklmnopqrstuvwxyz'), '\nY', S(5, 4999, 'XY')], 'Q, N, P và D_j lớn nhất.'), (['5000 500 999999937\n', R(6, 500, 1, 5100), '\n', X(5000, 'ab'), '\n', X(1250, 'XXYY')], 'Hai xâu có nhiều ký tự đầu giống nhau.')],
    ten={'D': '[int(x) for x in dong[1]]', 'P': 'int(dong[0][2])', 'Q': 'int(dong[0][0])', 'N': 'int(dong[0][1])'}, ngoai=('X', 'Y', 'Z', 'W', 'S'))

_BANG = '123456789978123456645978123312645978897312645564897312231564897789231564456789231'


def _co(r):
    doi = dict(zip('123456789', r.sample('123456789', 9)))
    b = [doi[c] for c in _BANG]
    if r.random() < 0.5:
        b = [b[i * 9 + 8 - j] for i in range(9) for j in range(9)]
    if r.random() < 0.5:
        b = [b[(8 - i) * 9 + j] for i in range(9) for j in range(9)]
    giu = r.sample(range(81), r.choice([0, 1, 2, 2, 5, 12, 30]))
    b = [c if i in giu else '0' for i, c in enumerate(b)]
    if giu and r.random() < 0.4:
        b[r.choice(giu)] = r.choice('123456789')
    return '\n'.join(''.join(b[i:i + 9]) for i in range(0, 81, 9))


_NHOM = []


def _chia():
    """Mọi cách chia bảng thành 9 nhóm ô cùng chữ số, tìm bằng quay lui."""
    theo = [[] for _ in range(9)]

    def dat(cot):
        r = len(cot)
        if r == 9:
            theo[cot[0]].append(sum(1 << i * 9 + c for i, c in enumerate(cot)))
            return
        for c in range(9):
            if c not in cot and all(cot[i] // 3 != c // 3 for i in range(r // 3 * 3, r)) and (r < 1 or abs(cot[-1] - c) > 2) and (r < 2 or abs(cot[-2] - c) > 1):
                dat(cot + [c])

    def ghep(chon, da):
        if len(chon) == 9:
            _NHOM.append([next(g for g, x in enumerate(chon) if x >> i & 1) for i in range(81)])
            return
        for x in theo[len(chon)]:
            if not x & da:
                ghep(chon + [x], da | x)
    dat([])
    ghep([], 0)


def _co2(t):
    if not _NHOM:
        _chia()
    o = t.replace('\n', '')
    tot = 'NO SOLUTION'
    for nhom in _NHOM:
        cap = {(g, x) for g, x in zip(nhom, o) if x != '0'}
        la = dict(cap)
        if len(cap) > len(la) or len(set(la.values())) < len(la):
            continue
        for g in nhom:
            la.setdefault(g, min({*'123456789'} - {*la.values()}, default=''))
        tot = min(tot, ''.join(la[g] for g in nhom))
    return tot if tot[0] == 'N' else [tot[i:i + 9] for i in range(0, 81, 9)]


bai('icpc23na-c', 5, 'Tìm quy luật, thử mọi cách chia nhóm', '''
Chikapu nghĩ ra trò Sudoku cờ vua. Bảng có 9 hàng, 9 cột và được chia thành 9 vùng 3 x 3. Phải điền vào mỗi ô một chữ số khác 0 sao cho:
Mỗi hàng, mỗi cột và mỗi vùng có đủ chín chữ số khác 0.
Hai ô chung cạnh hoặc chung góc có chữ số khác nhau (quân vua đi một nước từ ô này sang ô kia).
Hai ô lệch nhau 2 hàng và 1 cột, hoặc 1 hàng và 2 cột, có chữ số khác nhau (quân mã đi một nước từ ô này sang ô kia).
Một số ô đã được điền sẵn và không được sửa. Hãy điền các ô còn lại. Trong đề gốc, cách điền nào đúng cũng được. Bản này cần cách điền mà khi đọc 81 chữ số từ trên xuống dưới, từ trái sang phải thì được số nhỏ nhất.
Vào: gồm 9 dòng, mỗi dòng 9 chữ số viết liền nhau, số 0 là ô trống.
Ra: nếu điền được, in 9 dòng, mỗi dòng 9 chữ số viết liền nhau. Nếu không, in NO SOLUTION.
Giới hạn: bảng luôn có 9 hàng và 9 cột.
''', '''
bang = ''.join(input() for _ in range(9))
tot = 'NO SOLUTION'
for dau in (1, -1):
    for doi in (False, True):
        # Bốn cách chia 81 ô thành 9 nhóm, các ô cùng nhóm có cùng chữ số
        nhom = []
        for i in range(81):
            r, c = i // 9, i % 9
            if doi:
                r, c = c, r
            nhom.append((c + dau * (3 * r + r // 3)) % 9)

        so = [''] * 9  # chữ số của từng nhóm theo các ô điền sẵn
        dung = True
        for g, x in zip(nhom, bang):
            if x != '0':
                if so[g] != '' and so[g] != x:
                    dung = False
                so[g] = x
        # Hai nhóm khác nhau không được có cùng chữ số
        da_co = [x for x in so if x]
        if dung and len(set(da_co)) == len(da_co):
            con = [x for x in '123456789' if x not in so]
            kq = ''
            for g in nhom:
                if so[g] == '':
                    so[g] = con.pop(0)
                kq += so[g]
            tot = min(tot, kq)

if tot[0] == 'N':
    print(tot)
else:
    for i in range(0, 81, 9):
        print(tot[i:i + 9])
''', '''
Trước hết hãy tìm hiểu các bảng đúng trên máy của mình. Mỗi chữ số xuất hiện đúng một lần trên mỗi hàng, tổng cộng 9 ô. Dùng quay lui theo hàng để liệt kê mọi cách đặt 9 ô này, sẽ thấy chỉ có 130 cách.
Ghép 9 cách đặt không chung ô nào thì được một cách chia bảng thành 9 nhóm, mỗi nhóm một chữ số. Chạy thử sẽ thấy chỉ có 4 cách chia.
In bốn cách chia ra để tìm quy luật. Đánh số hàng r và cột c từ 0, ô ở hàng r, cột c thuộc nhóm (c + 3 x r + r // 3) % 9. Ba cách còn lại có được bằng cách đổi dấu cộng thành dấu trừ, hoặc đổi vai trò của hàng và cột.
Với mỗi cách chia, các ô điền sẵn cho biết chữ số của một số nhóm. Các nhóm còn lại nhận những chữ số chưa dùng theo thứ tự tăng dần, nhóm nào gặp trước khi đọc bảng thì nhận trước, như vậy là được số nhỏ nhất.
''', ['000000000\n000000009\n000000000\n000000000\n000000000\n000000000\n000000000\n020000000\n000000000', '500000000\n000000000\n050000000\n000000000\n000000000\n000000000\n000000000\n000000000\n000000000'], _co, _co2,
    an=[('\n'.join(['0' * 9] * 9), 'Chưa điền ô nào.'), ('\n'.join(['987654321', *['0' * 9] * 8]), 'Hàng đầu đã điền đủ.'), ('\n'.join(_BANG[i:i + 9] for i in range(0, 81, 9)), 'Bảng đã điền đủ.'), ('\n'.join(['120000000', '000000000', '300000000', *['0' * 9] * 5, '000000001']), 'Có vài ô điền sẵn ở các góc.')])

bai('icpc23na-d', 4, 'Hai con trỏ, đoạn không có phần tử trùng', '''
Trên tay Lokk có N lá bài xếp thành một hàng, lá thứ i có sức mạnh A_i. Lokk được đánh ra một nhóm gồm các lá liền nhau (có thể chỉ một lá). Nhóm được gọi là rực rỡ nếu không có hai lá nào cùng sức mạnh.
Hỏi có bao nhiêu cách chọn nhóm rực rỡ? Hai cách khác nhau nếu có một lá được đánh ở cách này mà không được đánh ở cách kia.
Vào: dòng đầu là số ván bài T. Mỗi ván gồm hai dòng: dòng đầu là số N, dòng sau gồm N số A_i.
Ra: với mỗi ván, in số cách chọn trên một dòng.
Giới hạn: 1 ≤ T ≤ 100, 1 ≤ A_i ≤ N ≤ 20000, tổng các số N không quá 20000.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    a = list(map(int, input().split()))
    gan = [-1] * (n + 1)  # vị trí gần nhất của mỗi sức mạnh
    dau = 0  # nhóm rực rỡ dài nhất kết thúc ở lá i bắt đầu từ đây
    tong = 0
    for i, x in enumerate(a):
        dau = max(dau, gan[x] + 1)
        gan[x] = i
        tong += i - dau + 1
    print(tong)
''', '''
Đếm riêng các nhóm kết thúc ở từng lá i, rồi cộng lại.
Với lá cuối là i, nhóm càng kéo dài sang trái càng dễ bị trùng. Vậy có một chỗ bắt đầu xa nhất, và mọi chỗ bắt đầu từ đó tới i đều được.
Khi thêm lá i, chỗ bắt đầu xa nhất phải nằm sau lần xuất hiện gần nhất của sức mạnh này. Nó cũng không bao giờ lùi lại so với lá trước.
Lưu vị trí gần nhất của mỗi sức mạnh. Mỗi lá chỉ tốn vài phép tính nên cả ván chạy trong khoảng N bước.
''', ['2\n5\n3 1 3 2 2\n4\n1 2 3 4', '1\n1\n1'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f"{(n := r.randint(1, 8))}\n{' '.join(str(r.randint(1, n)) for _ in range(n))}" for _ in range(t))]),
    lambda t: [sum(len(set(a[i:j])) == j - i for i in range(len(a)) for j in range(i + 1, len(a) + 1)) for a in dong(t)[2::2]],
    an=[('1\n6\n2 2 2 2 2 2', 'Mọi lá đều giống nhau.'), ('2\n5\n1 2 3 1 2\n5\n1 2 2 1 3', 'Sức mạnh lặp lại sau vài lá.')],
    lon=[(['2\n19990\n', R(3, 19990, 1, 19990), '\n10\n1 2 3 4 5 5 4 3 2 1'], 'Nhiều lá bài, sức mạnh bất kỳ.'), (['1\n20000\n', ' '.join(map(str, range(1, 20001)))], 'N lớn nhất, mọi lá đều khác nhau.'), (['100\n', X(50, '4\n1 2 1 2\n3\n3 3 1', '\n')], 'T lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1::2]]', 'A': '[y for x in dong[2::2] for y in x]'})


def _bong2(t):
    kq = []
    for n, a, b in dong(t)[1:]:
        a, b = max(a, b), min(a, b)
        if a == n and b <= n - 2:
            kq.append(comb(n - 1 + b, b))
        elif a > n and b == a - 2:
            kq.append(comb(2 * n - 2, n - 1) * 2 ** (a - n - 1))
        else:
            kq.append(0)
    return kq


bai('icpc23na-e', 4, 'Đếm đường đi trên bảng tỉ số', '''
An và Bình chơi bóng bàn. Mỗi lượt có đúng một người được 1 điểm. Trận đấu kết thúc ngay khi có người được ít nhất N điểm và hơn người kia ít nhất 2 điểm.
Sau trận, An được P điểm và Bình được Q điểm. Hai bạn muốn biết có bao nhiêu diễn biến dẫn tới tỉ số đó. Một diễn biến là danh sách người ghi điểm ở từng lượt, từ lượt đầu tới lượt cuối. Nếu trận đấu không thể kết thúc với tỉ số đó thì đáp số là 0.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm ba số N, P và Q.
Ra: với mỗi câu hỏi, in số diễn biến trên một dòng.
Giới hạn: 1 ≤ T ≤ 100, 2 ≤ N ≤ 30, 0 ≤ P, Q ≤ 30.
''', '''
def xong(n, a, b):
    return max(a, b) >= n and abs(a - b) >= 2

t = int(input())
for _ in range(t):
    n, p, q = map(int, input().split())
    # cach[a][b]: số diễn biến đưa tỉ số tới a - b mà trước đó trận đấu chưa kết thúc
    cach = [[0] * (q + 1) for _ in range(p + 1)]
    cach[0][0] = 1
    for a in range(p + 1):
        for b in range(q + 1):
            if a > 0 and not xong(n, a - 1, b):
                cach[a][b] += cach[a - 1][b]
            if b > 0 and not xong(n, a, b - 1):
                cach[a][b] += cach[a][b - 1]
    print(cach[p][q] if xong(n, p, q) else 0)
''', '''
Coi mỗi tỉ số a - b là một ô trên bảng. Mỗi lượt đi từ ô này sang ô có a tăng 1 hoặc b tăng 1. Ta cần đếm số đường đi từ ô 0 - 0 tới ô P - Q.
Trận đấu dừng ngay khi có người thắng, nên không được đi tiếp từ một ô mà trận đấu đã kết thúc.
Số đường đi tới một ô bằng tổng số đường đi tới ô bên trái và ô phía trên, bỏ qua ô nào đã kết thúc.
Cuối cùng kiểm tra P - Q có phải là tỉ số kết thúc không. Nếu không phải thì trận đấu còn chơi tiếp, đáp số là 0.
''', ['3\n3 3 1\n3 2 3\n2 4 2', '2\n5 0 5\n5 6 0'], lambda r: f"{(t := r.randint(1, 5))}\n" + '\n'.join(f"{(n := r.randint(2, 6))} {(a := r.randint(0, 9))} {r.choice([max(0, a - 2), a + 2, r.randint(0, 9)])}" for _ in range(t)), _bong2,
    an=[('1\n2 0 0', 'Trận đấu chưa bắt đầu.'), ('3\n2 0 2\n2 2 0\n2 0 3', 'Trận đấu ngắn nhất.'), ('3\n4 4 3\n4 5 3\n4 6 4', 'Tỉ số cách nhau 1 điểm thì chưa kết thúc.')],
    lon=[(['100\n2 30 28\n30 30 28\n30 30 0\n30 0 30\n2 28 30\n', L(3, 95, [2, 30], [0, 30], [0, 30])], 'T và N lớn nhất.'), (['25\n', '\n'.join(f'{n} 30 28' for n in range(2, 27))], 'Tỉ số rất cao.')],
    ten={'N': '[x[0] for x in dong[1:]]', 'P': '[x[1] for x in dong[1:]]', 'Q': '[x[2] for x in dong[1:]]'})


def _keo2(t):
    kq = []
    for s in t.split('\n')[1:]:
        kq.append(max((sum(max(s[i:i + k].count(c) for c in 'RPS') for i in range(0, len(s), k)), k) for k in range(2, len(s) + 1))[1])
    return kq


bai('icpc23na-f', 5, 'Mảng cộng dồn, thử mọi độ dài nhóm', '''
Lộc viết trò chơi oẳn tù tì và đang chơi thử với máy. Búa thắng kéo, kéo thắng bao, bao thắng búa, hai bên ra giống nhau thì hòa. Lộc đã biết trước máy sẽ ra gì ở mọi ván: R là búa, P là bao, S là kéo.
Lộc lười suy nghĩ nên chọn một số K, rồi cứ mỗi K ván liền nhau thì chỉ ra một hình: K ván đầu ra cùng một hình, K ván tiếp theo ra cùng một hình, cứ như vậy. Nhóm cuối cùng có thể có ít hơn K ván. Hình của mỗi nhóm do Lộc tự chọn.
Hãy chọn K, với K từ 2 tới số ván, để Lộc thắng được nhiều ván nhất. Nếu có nhiều số K như vậy thì chọn số lớn nhất.
Vào: dòng đầu là số lần chơi thử T; T dòng tiếp theo, mỗi dòng là một xâu cho biết máy ra gì ở các ván của một lần chơi thử.
Ra: với mỗi lần chơi thử, in số K cần chọn trên một dòng.
Giới hạn: 1 ≤ T ≤ 100, mỗi xâu gồm các chữ R, P, S và có từ 2 ký tự trở lên, tổng độ dài các xâu không quá 10000.
''', '''
from itertools import accumulate

t = int(input())
for _ in range(t):
    s = input()
    n = len(s)
    # Số lần máy ra búa, bao, kéo trong các ván đầu
    bua, bao, keo = ([0, *accumulate(c == hinh for c in s)] for hinh in 'RPS')
    tot = chon = 0
    for k in range(2, n + 1):
        thang = 0
        for i in range(0, n, k):
            j = min(i + k, n)
            thang += max(bua[j] - bua[i], bao[j] - bao[i], keo[j] - keo[i])
        if thang >= tot:
            tot = thang
            chon = k
    print(chon)
''', '''
Trong một nhóm, Lộc ra một hình thì thắng mọi ván mà máy ra hình thua nó. Vậy số ván thắng nhiều nhất của nhóm là số lần xuất hiện nhiều nhất của một trong ba chữ R, P, S.
Để biết nhanh mỗi chữ xuất hiện bao nhiêu lần trong một đoạn, dùng ba mảng cộng dồn.
Thử mọi số K từ 2 tới N. Với mỗi K có khoảng N / K nhóm, mỗi nhóm chỉ cần ba phép trừ.
Tổng N / 2 + N / 3 + N / 4 + ... chỉ khoảng 9 x N khi N = 10000, nên thử hết vẫn nhanh. Duyệt K tăng dần và cập nhật cả khi bằng nhau thì được K lớn nhất.
''', ['2\nSSRRRS\nPPSPPSPS', '1\nRP'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(''.join(r.choice(r.choice(['RPS', 'RRP'])) for _ in range(r.randint(2, 10))) for _ in range(t))]), _keo2,
    an=[('1\nRRRRRRRR', 'Máy luôn ra một hình.'), ('2\nRRPPSSRRPP\nPSSSRRRPP', 'Nhóm cuối có ít ván hơn.'), ('1\nSSS', 'Chỉ có ba ván.')],
    lon=[(['1\n', S(3, 10000, 'RPS')], 'Nhiều ván nhất.'), (['100\n', X(100, 'RRRPPPSSSRRRPPPSSSRR', '\n')], 'T lớn nhất.'), (['1\n', X(1000, 'RRRRRPPPPP')], 'Hình lặp lại đều đặn.')])


def _xe2(t):
    dau, *b = t.split('\n')
    n, k = so(dau)
    xe = {(i, j) for i in range(n) for j in range(n) if b[i][j] == 'R'}
    trong = [(i, j) for i in range(n) for j in range(n) if b[i][j] != 'R']
    kq = []
    for them in combinations(trong, k):
        o = xe | set(them)
        kq.append(sum(any((i + di * s, j + dj * s) in o for s in range(1, n)) for i, j in o for di, dj in ((0, 1), (1, 0))))
    return f'{min(kq)} {max(kq)}'


def _xe(r):
    n = r.choice([1, 2, 2, 3, 3, 3, 4])
    while True:
        b = [[r.choice('R..') for _ in range(n)] for _ in range(n)]
        trong = sum(d.count('.') for d in b)
        if trong:
            return f'{n} {r.randint(1, trong if n < 4 else min(trong, 3))}\n' + '\n'.join(map(''.join, b))


bai('icpc23na-g', 5, 'Đếm hàng và cột có quân, suy luận', '''
Trên bàn cờ N x N đang có một số quân xe. Hai quân xe bảo vệ nhau nếu chúng ở cùng một hàng hoặc cùng một cột và giữa chúng không có quân xe nào khác.
Cần đặt thêm đúng K quân xe vào các ô trống, mỗi ô nhiều nhất một quân. Đề gốc hỏi có đặt được để có đúng P cặp xe bảo vệ nhau không. Bản này hỏi: sau khi đặt thêm, số cặp quân xe bảo vệ nhau ít nhất là bao nhiêu và nhiều nhất là bao nhiêu?
Vào: dòng đầu là N và K; N dòng tiếp theo, mỗi dòng gồm N ký tự viết liền nhau, R là ô có quân xe, dấu chấm là ô trống.
Ra: hai số trên một dòng: số cặp ít nhất và số cặp nhiều nhất.
Giới hạn: 1 ≤ N ≤ 100, K ≥ 1, K không vượt quá số ô trống.
''', '''
n, k = map(int, input().split())
ban = [input() for _ in range(n)]
hang = sum('R' in x for x in ban)
cot = sum('R' in x for x in zip(*ban))
xe = sum(x.count('R') for x in ban) + k

# Số cặp bằng 2 lần số xe, trừ số hàng có xe, trừ số cột có xe
it = 2 * xe - min(n, hang + k) - min(n, cot + k)
nhieu = 0
for h in range(max(1, hang), n + 1):
    # Dùng h hàng thì cần ít nhất c cột mới đủ chỗ cho mọi quân xe
    c = max(cot, (xe + h - 1) // h)
    if c <= n:
        nhieu = max(nhieu, 2 * xe - h - c)
print(it, nhieu)
''', '''
Trên một hàng có m quân xe (m từ 1 trở lên) thì có m - 1 cặp bảo vệ nhau. Cột cũng vậy.
Cộng tất cả các hàng rồi tất cả các cột: số cặp bằng 2 lần số quân xe, trừ số hàng có xe, trừ số cột có xe. Số quân xe đã biết, nên chỉ cần quan tâm tới số hàng và số cột có xe.
Muốn ít cặp nhất thì phải có nhiều hàng và nhiều cột có xe nhất. Mỗi quân xe mới mở được nhiều nhất một hàng mới và một cột mới.
Muốn nhiều cặp nhất thì tổng số hàng và số cột có xe phải nhỏ nhất, nhưng phải đủ chỗ: số hàng nhân số cột không nhỏ hơn số quân xe. Thử từng số hàng rồi tính số cột ít nhất cần dùng.
''', ['4 2\nR...\n....\n..R.\n....', '3 5\nR.R\n...\n.RR'], _xe, _xe2,
    an=[('1 1\n.', 'Bàn cờ chỉ có một ô.'), ('3 1\n...\n...\n...', 'Bàn cờ chưa có quân nào.'), ('3 6\n...\nRRR\n...', 'Phải đặt kín bàn cờ.'), ('4 3\n....\n.R..\n....\n....', 'Mỗi quân mới có thể mở hàng mới và cột mới.')],
    lon=[(['100 2500\n', G(3, 100, 100, '....R')], 'N lớn nhất.'), (['100 60\n', X(50, '.' * 100, '\n'), '\n', G(4, 1, 100, '...R'), '\n', X(49, '.' * 100, '\n')], 'Chỉ một hàng có quân xe.'), (['100 10000\n', X(100, '.' * 100, '\n')], 'Bàn cờ trống và phải đặt kín.')],
    ten={'N': 'int(dong[0][0])', 'K': 'int(dong[0][1])'}, ngoai=('P',))


def _hv(r):
    n, q = r.randint(2, 7), r.randint(1, 7)
    ra = [f'{n} {q}', ' '.join(str(r.randint(1, r.choice([2, 3, n]))) for _ in range(n)).replace('3', str(min(3, n)))]
    for i in range(q):
        l, p = sorted((r.randint(1, n), r.randint(1, n)))
        ra.append(f'1 {r.randint(1, n - 1)}' if i < q - 1 and r.random() < 0.4 else f'{r.randint(2, 3)} {l} {p} {r.randint(1, min(3, n))}')
    return '\n'.join(ra)


def _hv2(t):
    (n, _), a, *hoi = dong(t)
    kq = []
    for k, *v in hoi:
        if k == 1:
            a[v[0] - 1], a[v[0]] = a[v[0]], a[v[0] - 1]
        elif k == 2:
            kq.append(sum(i * i for i in range(v[0], v[1] + 1) if a[i - 1] == v[2]))
        else:
            b = [i for i in range(1, n + 1) if a[i - 1] == v[2]]
            kq.append(sum(x * x for i, x in enumerate(b, 1) if v[0] <= i <= v[1]))
    return kq


bai('icpc23na-h', 5, 'Danh sách vị trí, tìm kiếm nhị phân', '''
Cho dãy A gồm N số. Hãy xử lý Q yêu cầu, mỗi yêu cầu thuộc một trong ba loại:
1 P: đổi chỗ hai số A_P và A_(P+1).
2 L R X: trong các vị trí từ L đến R, lấy những vị trí có số bằng X rồi tính tổng bình phương của các vị trí đó.
3 L R X: liệt kê mọi vị trí của cả dãy có số bằng X theo thứ tự tăng dần, rồi tính tổng bình phương của các vị trí từ thứ L đến thứ R trong danh sách này. Nếu danh sách có ít hơn R vị trí thì chỉ tính tới vị trí cuối cùng của danh sách.
Đề gốc mã hóa các yêu cầu để buộc phải trả lời lần lượt, bản này ghi thẳng.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; Q dòng tiếp theo, mỗi dòng là một yêu cầu. Có ít nhất một yêu cầu loại 2 hoặc loại 3.
Ra: với mỗi yêu cầu loại 2 hoặc loại 3, in kết quả trên một dòng. Không có vị trí nào thì kết quả là 0.
Giới hạn: 2 ≤ N ≤ 10000, 1 ≤ Q ≤ 200, 1 ≤ A_i, X ≤ N, 1 ≤ P < N, 1 ≤ L ≤ R ≤ N.
''', '''
from bisect import bisect_left, bisect_right

n, q = map(int, input().split())
a = [0, *map(int, input().split())]
vi_tri = [[] for _ in range(n + 1)]  # vi_tri[x]: các vị trí có số x, tăng dần
for i in range(1, n + 1):
    vi_tri[a[i]].append(i)

for _ in range(q):
    loai, *so = map(int, input().split())
    if loai == 1:
        p = so[0]
        u, v = a[p], a[p + 1]
        # u sang phải một ô, v sang trái một ô, thứ tự trong hai danh sách không đổi
        vi_tri[u][bisect_left(vi_tri[u], p)] += 1
        vi_tri[v][bisect_left(vi_tri[v], p + 1)] -= 1
        a[p], a[p + 1] = v, u
    else:
        l, r, x = so
        ds = vi_tri[x]
        if loai == 2:
            chon = ds[bisect_left(ds, l):bisect_right(ds, r)]
        else:
            chon = ds[l - 1:r]
        print(sum(i * i for i in chon))
''', '''
Với mỗi giá trị x, lưu danh sách các vị trí có số x theo thứ tự tăng dần.
Yêu cầu loại 3 chỉ là lấy một khúc của danh sách. Yêu cầu loại 2 cũng vậy, dùng tìm kiếm nhị phân để biết khúc đó bắt đầu và kết thúc ở đâu.
Khi đổi chỗ hai số đứng cạnh nhau, một vị trí tăng 1 và một vị trí giảm 1. Các vị trí khác của hai giá trị này không nằm xen giữa, nên thứ tự trong danh sách không thay đổi.
Vì vậy yêu cầu loại 1 chỉ cần tìm đúng phần tử bằng tìm kiếm nhị phân rồi sửa tại chỗ. Đề gốc có dữ liệu lớn hơn nên cần thêm cây Fenwick để tính tổng của một khúc.
''', ['5 5\n2 1 2 2 3\n2 1 3 2\n3 2 3 2\n1 1\n2 1 1 2\n3 1 5 1', '2 1\n1 1\n3 2 2 1'], _hv, _hv2,
    an=[('3 4\n1 1 2\n1 1\n2 1 2 1\n1 2\n2 2 3 1', 'Đổi chỗ hai số bằng nhau.'), ('4 3\n4 4 4 4\n2 1 4 4\n3 2 3 4\n2 1 4 1', 'Mọi số bằng nhau, có giá trị không xuất hiện.')],
    lon=[(['10000 200\n', R(3, 9999, 1, 50), ' 10000\n', M(4, 199, [1, [1, 9999]], [2, [1, 5000], [5001, 10000], [1, 50]], [3, [1, 100], [101, 10000], [1, 50]], [1, [1, 9999]]), '\n2 1 10000 10000'], 'N và Q lớn nhất.'), (['10000 200\n', X(10000, '7', ' '), '\n', X(66, '1 9999\n2 1 10000 7\n3 1 10000 7', '\n'), '\n3 10000 10000 7\n2 9999 10000 7'], 'Mọi số đều bằng nhau.')],
    ten={'A': 'dong[1]', 'P': '[x[1] for x in dong[2:] if x[0] == 1]', 'L': '[x[1] for x in dong[2:] if x[0] > 1]', 'R': '[x[2] for x in dong[2:] if x[0] > 1]', 'X': '[x[3] for x in dong[2:] if x[0] > 1]'})


def _ps2(t):
    kq = []
    for n, k in dong(t)[1:]:
        khoang = k // (n * (n + 1) // 2) + 1
        ds = sorted((Fraction(p, q), p, q) for q in range(1, n + 1) for p in range(1, q * khoang + 1))
        kq.append(ds[k - 1][1:])
    return kq


bai('icpc23na-i', 5, 'Tìm kiếm nhị phân trên phân số', '''
Cho số N. Xét mọi phân số P/Q với P là số nguyên dương bất kỳ và Q là số nguyên từ 1 đến N. Xếp các phân số này theo giá trị tăng dần, hai phân số có giá trị bằng nhau thì phân số có tử số nhỏ hơn đứng trước. Các phân số chưa tối giản cũng có mặt trong dãy, ví dụ khi N = 4 thì 1/2 đứng ngay trước 2/4.
Hãy tìm phân số thứ K của dãy.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm N và K.
Ra: với mỗi câu hỏi, in tử số và mẫu số của phân số tìm được trên một dòng.
Giới hạn: 1 ≤ T ≤ 10, 1 ≤ N ≤ 2000, 1 ≤ K ≤ 10^18.
''', '''
from fractions import Fraction

t = int(input())
for _ in range(t):
    n, k = map(int, input().split())
    # Từ mỗi số nguyên (không kể) tới số nguyên tiếp theo có đúng 1 + 2 + ... + n phân số
    nguyen, k = divmod(k - 1, n * (n + 1) // 2)

    # Chia đoạn từ 0 tới 1 thành m phần, mỗi phần chứa nhiều nhất một giá trị
    m = 2 * n * n
    thap, cao = 0, m
    dem = 0  # số phân số có giá trị không quá thap / m
    while cao - thap > 1:
        giua = (thap + cao) // 2
        d = sum(q * giua // m for q in range(1, n + 1))
        if d <= k:
            thap, dem = giua, d
        else:
            cao = giua
    x = Fraction(cao, m).limit_denominator(n)
    # Các phân số bằng x lần lượt là x nhân cả tử và mẫu với 1, 2, 3, ...
    lan = k - dem + 1
    p, q = x.numerator * lan, x.denominator * lan
    print(p + nguyen * q, q)
''', '''
Trong các phân số lớn hơn 0 và không quá 1, mẫu số q có đúng q phân số. Vậy có 1 + 2 + ... + N phân số, và các khoảng dài 1 tiếp theo cũng có từng ấy. Nhờ đó chỉ cần tìm trong khoảng từ 0 tới 1, rồi cộng thêm phần nguyên.
Với một số thực v, đếm số phân số không vượt quá v rất dễ: mẫu số q có phần nguyên của q x v phân số. Dùng cách đếm này để tìm kiếm nhị phân theo v.
Hai giá trị khác nhau có mẫu số không quá N thì cách nhau hơn 1 / (2 x N x N). Chia đoạn thành 2 x N x N phần thì mỗi phần có nhiều nhất một giá trị.
Tìm được phần chứa phân số thứ K thì dùng limit_denominator để lấy phân số tối giản có mẫu số không quá N gần nhất. Trong các phân số có cùng giá trị này, xem cần lấy phân số thứ mấy.
''', ['3\n4 3\n4 4\n2 8', '1\n1 5'], lambda r: f"{(t := r.randint(1, 4))}\n" + '\n'.join(f'{r.randint(1, 7)} {r.randint(1, r.choice([10, 60]))}' for _ in range(t)), _ps2,
    an=[('3\n1 1\n2 1\n3 6', 'Các câu hỏi nhỏ nhất.'), ('6\n6 19\n6 20\n6 21\n6 22\n5 15\n5 16', 'Phân số có giá trị bằng 1 và ngay sau đó.')],
    lon=[(['10\n2000 1000000000000000000\n2000 1\n2000 2001000\n2000 2001001\n1999 1000500\n1000 250250\n1 1000000000000000000\n', L(3, 3, [1500, 2000], [1, 1000000000000000000])], 'T, N và K lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]', 'K': '[x[1] for x in dong[1:]]'}, ngoai=('P', 'Q'))


def _dfs2(t):
    (n,), p = dong(t)
    cap = list(combinations(p, 2))
    kq = 0
    for co in product((0, 1), repeat=len(cap)):
        ke = {c for c, x in zip(cap, co) if x} | {c[::-1] for c, x in zip(cap, co) if x}
        ngan, chua, dung = [p[0]], set(p[1:]), True
        for v in p[1:]:
            while ngan and not any((ngan[-1], w) in ke for w in chua):
                ngan.pop()
            if not ngan or (ngan[-1], v) not in ke:
                dung = False
                break
            ngan.append(v)
            chua.remove(v)
        kq += dung
    return kq


bai('icpc23na-j', 5, 'Đếm bằng quy hoạch động trên cây DFS', '''
Duyệt theo chiều sâu (DFS) một đồ thị vô hướng liên thông: bắt đầu từ một đỉnh bất kỳ. Mỗi khi đến một đỉnh u thì ghi u vào sổ, rồi lần lượt xét các đỉnh kề với u theo một thứ tự bất kỳ, gặp đỉnh chưa đến thì đi ngay sang đỉnh đó. Xét hết các đỉnh kề của u thì quay lại đỉnh trước.
Thứ tự các đỉnh trong sổ gọi là một thứ tự DFS. Một đồ thị có thể có nhiều thứ tự DFS.
Cho một hoán vị của các số từ 1 đến N. Hỏi có bao nhiêu đồ thị vô hướng liên thông gồm N đỉnh nhận hoán vị này là một thứ tự DFS? Hai đồ thị khác nhau nếu có một cặp đỉnh được nối ở đồ thị này mà không được nối ở đồ thị kia.
Vào: dòng đầu là số N; dòng hai gồm N số của hoán vị.
Ra: số dư khi chia số đồ thị cho 998244353.
Giới hạn: 1 ≤ N ≤ 500.
''', '''
MOD = 998244353
n = int(input())
input()  # số đồ thị không phụ thuộc vào hoán vị

# f[s]: số cách nối s đỉnh tiếp theo vào phía dưới một đỉnh gốc
f = [1]
for s in range(1, n):
    tong = 0
    mu = 1  # 2 mũ i
    for i in range(s):
        # Nhánh đầu tiên gồm một đỉnh con và i đỉnh ở dưới nó
        tong += mu * f[i] % MOD * f[s - 1 - i]
        mu = mu * 2 % MOD
    f.append(tong % MOD)
print(f[-1])
''', '''
Đánh số lại các đỉnh theo hoán vị thì bài toán không đổi. Vậy đáp số chỉ phụ thuộc vào N, coi như thứ tự DFS là 1, 2, 3, ..., N.
Đường đi của DFS tạo thành một cây có gốc là đỉnh 1. Trong đồ thị vô hướng, mỗi cạnh ngoài cây chỉ có thể nối một đỉnh với một đỉnh nằm phía trên nó trong cây, không thể nối hai nhánh khác nhau.
Gọi f[s] là số cách nối s đỉnh tiếp theo vào phía dưới một đỉnh gốc. Đỉnh đầu tiên trong s đỉnh phải là con của gốc, giả sử dưới nó có i đỉnh.
Có f[i] cách nối bên trong nhánh này. Mỗi đỉnh trong i đỉnh có thể nối thêm với gốc hoặc không, nên có 2 mũ i cách. Còn lại s - 1 - i đỉnh thuộc các nhánh sau, có f[s - 1 - i] cách. Nhân ba số rồi cộng theo i.
''', ['4\n2 4 1 3', '3\n1 2 3'], lambda r: f"{(n := r.choice([1, 2, 3, 4, 4, 5]))}\n{' '.join(map(str, r.sample(range(1, n + 1), n)))}", _dfs2,
    an=[('1\n1', 'Đồ thị chỉ có một đỉnh.'), ('2\n2 1', 'Hai đỉnh phải được nối với nhau.'), ('5\n5 4 3 2 1', 'Hoán vị giảm dần.')],
    lon=[(['500\n', P(3, 500)], 'N lớn nhất.'), (['60\n', P(4, 60)], 'N vừa phải, đáp số đã rất lớn.')])


def _cup2(t):
    _, *d = t.split('\n')
    a, b = zip(*(x.split() for x in d))
    n = len(d)
    het = [p for p in permutations(range(n)) if all(j != i and a[i] != b[j] for i, j in enumerate(p))]
    return '\n'.join(' '.join(lam_tron(Fraction(sum(p[i] == j for p in het), len(het)), 6) for j in range(n)) for i in range(n))


def _cup(r):
    while True:
        n = r.randint(2, 6)
        nuoc = r.sample(['VN', 'JP', 'KOR', 'BRA', 'F', 'QT', 'ABC', 'ZZ'], r.randint(3, 8))
        t = f'{n}\n' + '\n'.join(f'{r.choice(nuoc)} {r.choice(nuoc)}' for _ in range(n))
        try:
            _cup2(t)
            return t
        except (ValueError, ZeroDivisionError):
            pass


bai('icpc23na-k', 5, 'Quy hoạch động trạng thái, đếm hai chiều', '''
Giải bóng đá có N bảng đấu đánh số từ 1 đến N. Đội nhất và đội nhì mỗi bảng vào vòng trong. Ở vòng này, ban tổ chức bốc thăm chia N đội nhất và N đội nhì thành N trận, mỗi trận gồm một đội nhất gặp một đội nhì, sao cho:
Hai đội cùng bảng không gặp nhau.
Hai đội cùng quốc gia không gặp nhau.
Mọi cách chia trận thỏa mãn hai điều kiện trên có khả năng xảy ra như nhau. Với mỗi cặp gồm một đội nhất và một đội nhì, hãy tính xác suất hai đội đó gặp nhau.
Vào: dòng đầu là số N; N dòng tiếp theo, dòng thứ i gồm tên viết tắt quốc gia của đội nhất và của đội nhì bảng i. Mỗi tên gồm từ 1 đến 3 chữ cái in hoa. Luôn có ít nhất một cách chia trận.
Ra: gồm N dòng, mỗi dòng N số. Số thứ j trên dòng i là xác suất đội nhất bảng i gặp đội nhì bảng j, viết với đúng 6 chữ số sau dấu chấm.
Giới hạn: 2 ≤ N ≤ 11.
''', '''
n = int(input())
doi = [input().split() for _ in range(n)]
gap = [[j for j in range(n) if j != i and doi[i][0] != doi[j][1]] for i in range(n)]

day = 2 ** n - 1
# xuoi[t]: số cách ghép các đội nhất đầu tiên với đúng tập đội nhì t
xuoi = [0] * (day + 1)
xuoi[0] = 1
for t in range(day):
    for j in gap[t.bit_count()]:
        if not t >> j & 1:
            xuoi[t | 1 << j] += xuoi[t]

# nguoc[t]: số cách ghép các đội nhất còn lại với những đội nhì chưa có trong t
nguoc = [0] * (day + 1)
nguoc[day] = 1
dem = [[0] * n for _ in range(n)]
for t in range(day - 1, -1, -1):
    i = t.bit_count()
    for j in gap[i]:
        if not t >> j & 1:
            sau = nguoc[t | 1 << j]
            nguoc[t] += sau
            dem[i][j] += xuoi[t] * sau

for hang in dem:
    print(*(f'{d / xuoi[day]:.6f}' for d in hang))
''', '''
Xác suất hai đội gặp nhau bằng số cách chia trận có cặp đó chia cho tổng số cách. Vậy cần đếm số cách ghép.
Ghép lần lượt đội nhất bảng 1, bảng 2, .... Sau khi ghép xong i đội đầu, chỉ cần nhớ tập các đội nhì đã dùng. Lưu tập này bằng một số nhị phân N bit, số cách ứng với mỗi tập được tính bằng quy hoạch động.
Muốn đội nhất bảng i gặp đội nhì bảng j thì cần: số cách ghép các đội trước i với một tập t, nhân với số cách ghép các đội sau i với những đội nhì còn lại.
Vì thế tính thêm một bảng ngược: từ tập t đi tiếp tới cuối có bao nhiêu cách. Cộng tích hai bảng theo mọi tập t có đúng i đội và chưa có j.
''', ['3\nVN JP\nKOR BRA\nJP CAN', '4\nA A\nB C\nC D\nD B'], _cup, _cup2,
    an=[('2\nA B\nC D', 'Chỉ có hai bảng.'), ('5\nX X\nX X\nY Z\nZ Y\nT T', 'Có quốc gia có nhiều đội.')],
    lon=[('11\nGER ITA\nENG ESP\nESP ENG\nFRA GER\nITA POR\nENG NED\nGER ESP\nPOR FRA\nESP ITA\nNED ENG\nFRA AUT', 'N lớn nhất.'), ('11\n' + '\n'.join(f'{c}A {c}B' for c in 'QWERTYUIOPL'), 'Mỗi đội một quốc gia.')])


def _hang2(t):
    (n, m, k), a = dong(t)
    te = [1] * (n + 1)
    for i in range(m):
        for j in range(i + 1, min(m, i + k) + 1):
            d = Counter(a[i:j])
            for x in range(1, n + 1):
                te[x] = max(te[x], 1 + sum(v > d[x] for v in d.values()))
    return ' '.join(map(str, te[1:]))


bai('icpc23na-l', 5, 'Đếm khi kéo dài đoạn', '''
Có N đội dự một cuộc thi sửa ống nước. Ban tổ chức đã soạn M bài và biết chắc đội A_i sẽ là đội giải được bài thứ i đầu tiên. Mỗi bài chỉ cho 1 điểm cho đội giải được đầu tiên.
Vì thời gian có hạn, ban tổ chức chỉ dùng một số bài liền nhau, ít nhất 1 bài và nhiều nhất K bài. Sau cuộc thi, hạng của một đội bằng 1 cộng với số đội có nhiều điểm hơn đội đó.
Với mỗi đội, hãy cho biết hạng thấp nhất (con số lớn nhất) mà đội đó có thể nhận, xét mọi cách chọn các bài.
Vào: dòng đầu là N, M và K; dòng hai gồm M số A_i.
Ra: một dòng gồm N số, số thứ j là hạng thấp nhất của đội j.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ K ≤ M ≤ 300, 1 ≤ A_i ≤ N.
''', '''
n, m, k = map(int, input().split())
a = list(map(int, input().split()))
hang = [1] * (n + 1)
for dau in range(m):
    diem = [0] * (n + 1)
    dat = [0] * (k + 2)  # dat[d]: số đội có ít nhất d điểm
    for x in a[dau:dau + k]:
        # Ngay trước khi được thêm điểm là lúc hạng của đội x thấp nhất
        hang[x] = max(hang[x], dat[diem[x] + 1] + 1)
        diem[x] += 1
        dat[diem[x]] += 1
    for x in range(1, n + 1):
        hang[x] = max(hang[x], dat[diem[x] + 1] + 1)
print(*hang[1:])
''', '''
Thử mọi bài đầu tiên. Với mỗi bài đầu tiên, thêm dần từng bài vào cuối và cập nhật điểm của các đội.
Lưu số đội có ít nhất d điểm với từng d. Khi một đội từ d - 1 điểm lên d điểm thì chỉ một số thay đổi. Nhờ đó biết ngay hạng của một đội: 1 cộng số đội có nhiều điểm hơn.
Tính lại hạng của mọi đội sau mỗi lần thêm thì tốn tới N x M x K bước. Hãy để ý khi nào hạng của một đội xấu đi, khi nào tốt lên.
Trong lúc đội đó chưa được thêm điểm, hạng chỉ có thể xấu dần. Vậy chỉ cần xét hạng ngay trước khi đội được thêm điểm, và khi đã thêm hết các bài.
''', ['3 5 3\n2 2 1 3 1', '4 3 1\n4 1 4'], lambda r: f"{(n := r.randint(1, 5))} {(m := r.randint(1, 8))} {r.randint(1, m)}\n{' '.join(str(r.randint(1, n)) for _ in range(m))}", _hang2,
    an=[('1 1 1\n1', 'Chỉ có một đội.'), ('5 4 4\n1 1 1 1', 'Chỉ một đội có điểm.'), ('4 6 6\n1 2 3 1 2 3', 'Có một đội không giải được bài nào.')],
    lon=[(['300 300 300\n', R(3, 300, 1, 300)], 'N, M và K lớn nhất.'), (['300 300 150\n', R(4, 299, 1, 12), ' 300'], 'Chỉ vài đội giải được nhiều bài.')], ten={'A': 'dong[1]'})


def _xu2(t):
    dau, *d = t.split('\n')
    n = int(dau.split()[0])
    hoi = [x.split() for x in d]
    return sum(all((sum(a == b for a, b in zip(s, x)) < sum(a != b for a, b in zip(s, x))) == (c == '1') for x, c in hoi) for s in product('01', repeat=n))


def _xu(r):
    n, q = r.choice([1, 3, 5, 7]), r.randint(1, 6)
    s = [r.randint(0, 1) for _ in range(n)]
    ra = [f'{n} {q}']
    for _ in range(q):
        x = [r.randint(0, 1) for _ in range(n)]
        ra.append(''.join(map(str, x)) + ' ' + str(int(sum(a != b for a, b in zip(s, x)) * 2 > n) if r.random() < 0.95 else r.randint(0, 1)))
    return '\n'.join(ra)


bai('icpc23na-m', 4, 'Duyệt mọi dãy nhị phân, phép toán bit', '''
Trong máy trò chơi của Mạnh có một dãy bí mật gồm N đồng xu, N là số lẻ. Mỗi đồng xu sấp ghi là 0, ngửa ghi là 1.
Người chơi hỏi máy bằng cách gửi vào một dãy N đồng xu. Máy so từng vị trí của hai dãy. Nếu số vị trí giống nhau ít hơn số vị trí khác nhau thì máy trả lời 1, ngược lại máy trả lời 0.
Trong đề gốc, chương trình phải tự hỏi máy để tìm ra dãy bí mật. Bản này cho sẵn Q lần hỏi cùng câu trả lời của máy. Hỏi có bao nhiêu dãy bí mật phù hợp với tất cả các câu trả lời?
Vào: dòng đầu là N và Q; Q dòng tiếp theo, mỗi dòng gồm dãy đồng xu được gửi vào (N chữ số viết liền nhau) và câu trả lời của máy, cách nhau một dấu cách.
Ra: số dãy bí mật phù hợp, là 0 nếu các câu trả lời mâu thuẫn với nhau.
Giới hạn: 1 ≤ N ≤ 13, 1 ≤ Q ≤ 20.
''', '''
n, q = map(int, input().split())
hoi = []
for _ in range(q):
    x, c = input().split()
    hoi.append((int(x, 2), c == '1'))

dem = 0
for s in range(2 ** n):
    # Các bit 1 của s ^ x là những vị trí khác nhau
    if all(((s ^ x).bit_count() * 2 > n) == c for x, c in hoi):
        dem += 1
print(dem)
''', '''
Dãy bí mật gồm N số 0 hoặc 1, nên có 2 mũ N dãy. Với N = 13 chỉ có 8192 dãy, thử hết được.
Với mỗi dãy, kiểm tra xem máy có trả lời đúng như đã ghi ở cả Q lần hỏi không.
Coi mỗi dãy là một số viết ở hệ nhị phân. Khi đó s ^ x có bit 1 ở đúng những vị trí mà hai dãy khác nhau, và bit_count đếm số bit 1.
Vì N lẻ nên số vị trí giống nhau và khác nhau không bao giờ bằng nhau. Số vị trí khác nhau nhiều hơn khi hai lần số đó lớn hơn N.
''', ['3 2\n000 1\n011 0', '5 3\n10101 0\n01010 0\n11111 1'], _xu, _xu2,
    an=[('1 1\n0 1', 'Chỉ có một đồng xu.'), ('3 4\n000 1\n001 0\n010 1\n100 1', 'Chỉ một dãy phù hợp.'), ('5 1\n11011 0', 'Chỉ hỏi một lần.')],
    lon=[(['13 20\n', '\n'.join(f'{i * 2654435761 % 8192:013b} {(i * 2654435761 % 8192 ^ 5003).bit_count() // 7}' for i in range(1, 21))], 'N và Q lớn nhất.'), (['13 20\n', X(20, '1010101010101 0', '\n')], 'Mọi lần hỏi đều giống nhau.')], ten={'N': 'int(dong[0][0])', 'Q': 'int(dong[0][1])'})
