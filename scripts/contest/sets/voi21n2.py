"""VOI 2021, ngày 2."""
from itertools import product

from kit import B, I, L, W, X, bai, dong


# ---------------------------------------------------------------- Phần thưởng
def _nhay(r):
    n, m = r.randint(1, 8), r.randint(0, 4)
    top = r.choice([4, 9])
    return '\n'.join([f'{n} {m}', *(f"{''.join(r.choice('ab') for _ in range(r.randint(1, 4)))} {r.randint(1, top)}" for _ in range(n)),
                      *('{} {}'.format(*r.sample(range(1, top + 1), 2)) for _ in range(m))])


def _nhay2(t):
    dau, *d = [x.split() for x in t.split('\n')]
    n = int(dau[0])
    the = [(s, int(p)) for s, p in d[:n]]
    cap = {frozenset(map(int, c)) for c in d[n:]}

    def di(i):
        s, p = the[i]
        return p + max((di(j) for j in range(i + 1, n) if (s != the[j][0] and s.startswith(the[j][0])) or {p, the[j][1]} in cap), default=0)
    return max(map(di, range(n)))


bai('voi21n2-a', 5, 'Quy hoạch động, tra cứu bằng từ điển', '''
Có N tấm thẻ xếp thành một hàng từ trái sang phải. Tấm thẻ thứ i ghi một từ và một số P. Ngoài ra có M cặp số may mắn.
Người chơi đứng vào một tấm thẻ tùy ý rồi nhảy một số lần. Từ tấm thẻ i chỉ được nhảy tới tấm thẻ j ở bên phải nó khi có ít nhất một trong hai điều sau:
- Từ trên thẻ j ngắn hơn từ trên thẻ i và chính là phần đầu của từ trên thẻ i. Ví dụ từ thẻ ghi "abca" nhảy được tới thẻ ghi "ab".
- Hai số ghi trên thẻ i và thẻ j tạo thành một cặp may mắn, không kể thứ tự.
Tiền thưởng bằng tổng các số P trên mọi tấm thẻ đã đứng. Tìm tiền thưởng lớn nhất.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm từ và số P của một tấm thẻ; M dòng cuối, mỗi dòng là một cặp số may mắn gồm hai số khác nhau.
Ra: tiền thưởng lớn nhất.
Giới hạn: 1 ≤ N ≤ 5000, 0 ≤ M ≤ 100, 1 ≤ P ≤ 10^9. Mỗi từ gồm từ 1 tới 20 chữ cái thường.
''', '''
import sys

doc = sys.stdin.readline
n, m = map(int, doc().split())
the = []
for _ in range(n):
    tu, p = doc().split()
    the.append((tu, int(p)))
# ban[x]: các số tạo với x thành cặp may mắn
ban = {}
for _ in range(m):
    x, y = map(int, doc().split())
    ban.setdefault(x, set()).add(y)
    ban.setdefault(y, set()).add(x)
# Trong các tấm thẻ đã xét ở bên phải: tiền lớn nhất khi bắt đầu từ thẻ có từ đó, từ thẻ có số đó
theo_tu = {}
theo_so = {}
tot = 0
for tu, p in reversed(the):
    tiep = 0
    for dai in range(1, len(tu)):
        tiep = max(tiep, theo_tu.get(tu[:dai], 0))
    for x in ban.get(p, ()):
        tiep = max(tiep, theo_so.get(x, 0))
    tien = p + tiep
    theo_tu[tu] = max(theo_tu.get(tu, 0), tien)
    theo_so[p] = max(theo_so.get(p, 0), tien)
    tot = max(tot, tien)
print(tot)
''', '''
Chỉ được nhảy sang phải, nên xét các tấm thẻ từ phải sang trái. Với mỗi tấm thẻ, tính tiền thưởng lớn nhất nếu bắt đầu từ nó: bằng P cộng tiền lớn nhất trong các thẻ nhảy tới được.
So từng cặp thẻ thì mất khoảng N × N phép so sánh, quá chậm.
Thay vào đó dùng hai từ điển: một từ điển cho biết tiền lớn nhất của các thẻ bên phải có một từ nào đó, một từ điển cho biết tiền lớn nhất của các thẻ bên phải có một số nào đó.
Từ thẻ đang xét, thử từng phần đầu của từ (có nhiều nhất 19 phần) và từng số tạo với P thành cặp may mắn, tra trong hai từ điển là xong.
''', ['5 1\nabca 3\nb 9\nab 4\nabc 2\na 5\n9 2', '3 2\nx 1\nx 2\nx 3\n1 2\n3 1'], _nhay, _nhay2,
    an=[('1 0\nz 1000000000', 'Chỉ có một tấm thẻ.'), ('3 0\nabc 1\nabc 1\nab 1', 'Hai từ giống hệt nhau thì không nhảy được.')],
    lon=[(['5000 100\n', W(3, 5000, 'abcabcabcabcabcabcab 7|abcabc 12|abcabcabc 5|ab 3|a 1|bcd 40|bc 41|b 42|zz 43|z 100|abcab 44|abcabcabcabca 8', '\n'), '\n', I(4, 100, 1, 1, [101, 150])], 'N và M lớn nhất.'),
         (['5000 100\n', W(5, 5000, 'q 1|w 2|e 3|r 4|t 5|y 6|u 7|i 8|o 9|p 10', '\n'), '\n', L(6, 100, [1, 5], [6, 10])], 'Mỗi số có rất nhiều cặp may mắn.')],
    ten={'P': '[d[1] for d in dong[1:dong[0][0] + 1]]', 'Mỗi': '[len(d[0]) for d in dong[1:dong[0][0] + 1]]'})


# ---------------------------------------------------------------- Rút gọn ma trận
def _rut(r):
    m, n = r.randint(1, 4), r.randint(1, 4)
    gt = r.choice([[1], [0, 1], [1, 2], [-1, 0, 1], [1, 1, 2, 4], [-2, -1, -1]])
    return '\n'.join([f'{m} {n}', *(' '.join(str(r.choice(gt)) for _ in range(n)) for _ in range(m))])


def _rut2(t):
    (m, n), *a = dong(t)
    cho = [tuple(map(tuple, a))]
    da = set(cho)
    tot = m * n
    for x in cho:
        tot = min(tot, len(x) * len(x[0]))
        for lat in (False, True):
            y = tuple(zip(*x)) if lat else x
            for i in range(len(y) - 1):
                if sum(y[i]) == sum(y[i + 1]):
                    z = (*y[:i], tuple(p + q for p, q in zip(y[i], y[i + 1])), *y[i + 2:])
                    z = tuple(zip(*z)) if lat else z
                    if z not in da:
                        da.add(z)
                        cho.append(z)
    return tot


bai('voi21n2-b', 5, 'Tách thành hai bài toán trên dãy số, quy hoạch động', '''
Cho một bảng số nguyên gồm M hàng và N cột. Mỗi bước được làm một trong hai việc:
- Chọn hai hàng liền nhau có tổng các số bằng nhau, gộp chúng thành một hàng. Mỗi số của hàng mới bằng tổng hai số cùng cột của hai hàng cũ.
- Chọn hai cột liền nhau có tổng các số bằng nhau, gộp chúng thành một cột theo cách tương tự.
Sau một số bước tùy ý, bảng có thể còn ít nhất bao nhiêu ô?
Vào: dòng đầu là M và N; M dòng sau, mỗi dòng gồm N số của bảng.
Ra: số ô ít nhất.
Giới hạn: 1 ≤ M, N ≤ 200, các số trong bảng có giá trị tuyệt đối không quá 10^9.
''', '''
def con_it_nhat(a):
    """Số phần tử còn lại ít nhất của dãy a khi được gộp hai số liền nhau bằng nhau thành tổng của chúng."""
    n = len(a)
    # gop[i][x]: gộp các số từ vị trí i được đúng một số x thì dừng ngay trước vị trí nào
    gop = [{} for _ in range(n + 1)]
    con = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        x = a[i]
        j = i + 1
        con[i] = 1 + con[j]
        gop[i][x] = j
        while x in gop[j]:
            j = gop[j][x]
            x *= 2
            gop[i][x] = j
            con[i] = min(con[i], 1 + con[j])
    return con[0]


m, n = map(int, input().split())
bang = [list(map(int, input().split())) for _ in range(m)]
hang = [sum(h) for h in bang]
cot = [sum(c) for c in zip(*bang)]
print(con_it_nhat(hang) * con_it_nhat(cot))
''', '''
Gộp hai hàng không làm thay đổi tổng của từng cột, và gộp hai cột không làm thay đổi tổng của từng hàng. Vì vậy hàng và cột làm riêng được, đáp số là tích của số hàng ít nhất và số cột ít nhất.
Còn lại bài toán trên một dãy số: gộp hai số liền nhau bằng nhau thành tổng của chúng, hỏi dãy còn ít nhất mấy số.
Một đoạn bắt đầu từ số x mà gộp được thành một số thì số đó chỉ có thể là x, 2x, 4x, 8x, ... Với mỗi vị trí bắt đầu và mỗi giá trị, lưu lại đoạn đó kết thúc ở đâu. Muốn được 2x thì ghép đoạn cho x với đoạn cho x ngay sau nó.
Duyệt vị trí bắt đầu từ phải sang trái: số phần tử ít nhất từ vị trí i bằng 1 cộng số phần tử ít nhất của phần còn lại, thử mọi đoạn bắt đầu từ i gộp được thành một số.
''', ['3 3\n1 1 2\n2 1 1\n0 0 8', '1 4\n0 0 5 5'], _rut, _rut2,
    an=[('1 1\n-1000000000', 'Bảng chỉ có một ô.'), ('2 5\n1 1 2 -4 4\n1 1 2 4 -4', 'Có tổng bằng 0 và số âm.')],
    lon=[(['200 200\n', X(200, ' '.join(['1'] * 200), '\n')], 'M và N lớn nhất, mọi số bằng nhau.'), (['200 200\n', B(3, 200, 200, -1000000000, 1000000000)], 'Các số ngẫu nhiên.'), (['200 200\n', X(200, ' '.join(['0'] * 200), '\n')], 'Mọi số bằng 0.')],
    ten={'đối': 'max(abs(x) for d in dong[1:] for x in d)'})


# ---------------------------------------------------------------- Chia nhóm
def _nhom(r):
    n, m = r.randint(2, 6), r.randint(1, 4)
    top = r.choice([3, 9])
    return '\n'.join([str(n), *(f'{r.choice([x for x in range(1, n + 1) if x != i])} {r.randint(1, top)}' for i in range(1, n + 1)), str(m),
                      *('{} {} {}'.format(*r.sample(range(1, n + 1), 2), r.randint(1, top)) for _ in range(m))])


def _nhom2(t):
    (n,), *d = dong(t)
    canh = [(i, p - 1, w) for i, (p, w) in enumerate(d[:n])]

    def tien(them):
        return min(sum(w for u, v, w in canh + them if ben[u] == ben[v]) for ben in product((0, 1), repeat=n))
    return [tien([])] + [tien([(u - 1, v - 1, c)]) for u, v, c in d[n + 1:]]


bai('voi21n2-c', 5, 'Đồ thị mỗi đỉnh một cạnh ra, chu trình lẻ', '''
Công ty có N nhân viên đánh số từ 1 tới N, cần chia thành hai nhóm (một nhóm có thể không có ai). Nhân viên thứ i không muốn ở cùng nhóm với nhân viên P_i. Nếu vẫn xếp hai người đó cùng nhóm thì công ty phải trả cho nhân viên i số tiền W_i.
Có M giả định, mỗi giả định gồm ba số u, v, T: ngoài những điều trên, hai nhân viên u và v cũng không muốn cùng nhóm, nếu xếp cùng nhóm thì phải trả thêm T. Các giả định không liên quan tới nhau.
Tính số tiền ít nhất phải trả khi không có giả định nào, và khi có riêng từng giả định.
Vào: dòng đầu là N; N dòng tiếp theo, dòng thứ i gồm hai số P_i và W_i; dòng tiếp theo là M; M dòng cuối, mỗi dòng gồm ba số u v T.
Ra: M + 1 dòng. Dòng đầu là số tiền khi không có giả định, các dòng sau lần lượt là số tiền ứng với từng giả định.
Giới hạn: 2 ≤ N ≤ 500, 1 ≤ M ≤ 300, 1 ≤ W_i ≤ 1000, 1 ≤ T ≤ 1000, P_i khác i, u khác v.
''', '''
import sys

VO_CUNG = 10 ** 9


def it_nhat(cac_canh):
    return min((w[x] for x in cac_canh), default=VO_CUNG)


def tien(r, u, v, t):
    """Số tiền ít nhất của cụm có gốc r khi thêm một cạnh nối u với v giá t."""
    them = set()
    le = sau[u] % 2 == sau[v] % 2
    while u != v:
        if sau[u] < sau[v]:
            u, v = v, u
        them.add(u)
        u = p[u]
    a = it_nhat(vong[r] - them)
    b = it_nhat(them - vong[r])
    c = it_nhat(them & vong[r])
    # Khi vi phạm một số cạnh của cây: (đổi tính chẵn lẻ của vòng cũ, đổi của vòng mới) tốn bao nhiêu
    gia = {(0, 0): 0, (1, 0): min(a, b + c), (0, 1): min(b, a + c), (1, 1): min(c, a + b)}
    le_cu = sau[p[r]] % 2 == 0
    return min(x + w[r] * (le_cu != i) + t * (le != j) for (i, j), x in gia.items())


doc = sys.stdin.readline
n = int(doc())
p = [0]
w = [0]
for _ in range(n):
    x, y = map(int, doc().split())
    p.append(x)
    w.append(y)

# Mỗi cụm có đúng một vòng. Chọn một người trên vòng làm gốc, cắt cạnh đi ra từ gốc thì cụm thành cây
goc = [0] * (n + 1)
sau = [0] * (n + 1)
vong = {}
for i in range(1, n + 1):
    duong = []
    x = i
    while goc[x] == 0:
        goc[x] = -1
        duong.append(x)
        x = p[x]
    if goc[x] < 0:
        # Vừa đi hết một vòng và quay lại x
        goc[x] = x
        vong[x] = set(duong[duong.index(x) + 1:])
    for y in reversed(duong):
        if goc[y] < 0:
            goc[y] = goc[p[y]]
            sau[y] = sau[p[y]] + 1

co_san = {r: tien(r, r, r, 0) for r in vong}
tong = sum(co_san.values())
print(tong)
m = int(doc())
for _ in range(m):
    u, v, t = map(int, doc().split())
    r = goc[u]
    if goc[v] == r:
        print(tong - co_san[r] + tien(r, u, v, t))
    else:
        print(tong)
''', '''
Coi mỗi nhân viên là một đỉnh, mỗi cặp không muốn cùng nhóm là một cạnh. Chia nhóm mà không mất tiền chính là tô hai màu cho đồ thị sao cho hai đầu mỗi cạnh khác màu. Việc này chỉ vướng khi có vòng gồm một số lẻ cạnh.
Mỗi người có đúng một cạnh đi ra, nên mỗi cụm người liên quan tới nhau có đúng một vòng. Nếu vòng lẻ thì phải chịu mất tiền ở một cạnh của vòng, chọn cạnh rẻ nhất.
Khi thêm một cạnh nối hai người ở hai cụm khác nhau thì không tạo ra vòng mới, số tiền giữ nguyên.
Khi thêm cạnh trong cùng một cụm: bỏ một cạnh của vòng cũ để cụm thành cây, khi đó cạnh vừa bỏ và cạnh mới mỗi cạnh tạo ra một vòng. Chia các cạnh của cây thành ba loại: chỉ nằm trên vòng cũ, chỉ nằm trên vòng mới, nằm trên cả hai. Chịu mất tiền ở một cạnh sẽ đổi tính chẵn lẻ của các vòng chứa nó, nên chỉ cần cạnh rẻ nhất của từng loại rồi thử 4 trường hợp.
''', ['5\n2 4\n3 2\n1 7\n1 1\n4 3\n2\n5 2 6\n4 3 1', '4\n2 5\n1 3\n4 1\n3 1\n2\n1 3 9\n1 2 9'], _nhom, _nhom2,
    an=[('2\n2 1000\n1 1\n1\n1 2 1000', 'Chỉ có hai người.'), ('3\n2 3\n3 5\n1 4\n3\n1 2 1\n2 3 9\n1 3 2', 'Vòng gồm ba người.')],
    lon=[('\n'.join(['500', *(f'{i % 500 + 1} {(i * 37) % 1000 + 1}' for i in range(1, 501)), '300', *(f'{i} {500 - i * i % 197} {i % 50 + 1}' for i in range(1, 301))]), 'N và M lớn nhất, mọi người nằm trên một vòng.'),
         ('\n'.join(['500', '3 9', '1 8', '2 7', *(f'{max(1, i - 1 - i * i % 5)} {(i * 91) % 1000 + 1}' for i in range(4, 501)), '300', *(f'{i + 100} {i * 7 % 99 + 1} {i * 13 % 1000 + 1}' for i in range(1, 301))]), 'Vòng rất nhỏ, các nhánh rất dài.')],
    ten={'W': '[d[1] for d in dong[1:dong[0][0] + 1]]', 'M': 'dong[dong[0][0] + 1][0]', 'T': '[d[2] for d in dong[dong[0][0] + 2:]]'})
