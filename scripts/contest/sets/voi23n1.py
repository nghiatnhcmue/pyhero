"""VOI 2023, ngày 1."""
from itertools import product

from kit import A, L, R, S, X, bai, dong


# ---------------------------------------------------------------- Chuỗi ADN
def _adn(r):
    abc = r.choice(['AT', 'ATGX', 'ATG'])
    n = r.randint(1, 8)
    hoi = r.sample(range(n), r.randint(0, min(n, 5)))
    return ''.join('?' if i in hoi else r.choice(abc) for i in range(n))


def _adn2(t):
    s = t.strip()
    n = len(s)
    # Nhiều dấu hỏi: chỉ thử điền bằng chữ cái đang có mặt trong chuỗi
    abc = 'ATGX' if s.count('?') < 4 else sorted(set(s) - {'?'}) or ['A']
    tot = n * n
    for dien in product(abc, repeat=s.count('?')):
        d = iter(dien)
        x = [next(d) if c == '?' else c for c in s]
        tot = min(tot, sum(len(set(x[i:j])) > 1 for i in range(n) for j in range(i + 1, n + 1)))
    return tot


bai('voi23n1-a', 5, 'Quy hoạch động hai trạng thái trên các khối', '''
Một chuỗi ADN được viết bằng bốn chữ cái A, T, G, X. Một số vị trí chưa đọc được, ghi bằng dấu hỏi.
Một đoạn gồm các ký tự liền nhau của chuỗi gọi là phức tạp nếu trong đoạn có ít nhất hai chữ cái khác nhau. Hai đoạn ở hai vị trí khác nhau được tính là khác nhau, dù có nội dung giống nhau.
Hãy thay mỗi dấu hỏi bằng một trong bốn chữ cái sao cho số đoạn phức tạp ít nhất. In ra số đoạn đó.
Vào: một dòng là chuỗi ADN S.
Ra: số đoạn phức tạp ít nhất.
Giới hạn: S có từ 1 tới 50000 ký tự.
''', '''
def so_doan(d):
    """Số đoạn liền nhau lấy được từ d ký tự."""
    return d * (d + 1) // 2


s = input().strip()
n = len(s)
# khoi: độ dài các khối chỉ gồm một chữ cái, giua: số dấu hỏi nằm giữa hai khối khác chữ cái
khoi = []
giua = []
chu = '?'
dai = 0
hoi = 0
for c in s:
    if c == '?':
        hoi += 1
    elif chu in ('?', c):
        # Các dấu hỏi vừa qua nằm ở đầu chuỗi, hoặc giữa hai chữ cái giống nhau
        dai += hoi + 1
        hoi = 0
        chu = c
    else:
        khoi.append(dai)
        giua.append(hoi)
        dai = 1
        hoi = 0
        chu = c
khoi.append(dai + hoi)
giua.append(0)

# lay, nhuong: số đoạn không phức tạp nhiều nhất khi các dấu hỏi đứng sau khối vừa xét
# được gộp vào khối đó, hoặc nhường cho khối tiếp theo
lay = 0
nhuong = 0
truoc = 0
for d, sau in zip(khoi, giua):
    lay, nhuong = (max(lay + so_doan(d + sau), nhuong + so_doan(truoc + d + sau)),
                   max(lay + so_doan(d), nhuong + so_doan(truoc + d)))
    truoc = sau
print(so_doan(n) - lay)
''', '''
Đếm các đoạn không phức tạp dễ hơn: đó là các đoạn chỉ gồm một chữ cái. Một khối gồm d chữ cái giống nhau liền nhau có d × (d + 1) / 2 đoạn như vậy. Cần làm cho tổng này lớn nhất.
Dấu hỏi nằm giữa hai chữ cái giống nhau thì điền chính chữ cái đó để hai khối nhập làm một. Dấu hỏi ở đầu hoặc cuối chuỗi thì nhập vào khối bên cạnh.
Với dãy dấu hỏi nằm giữa hai chữ cái khác nhau, nhập hết vào một bên luôn không kém gì chia cho hai bên, vì khối càng dài thì mỗi ký tự thêm vào càng tạo ra nhiều đoạn.
Vậy mỗi dãy dấu hỏi chỉ có hai lựa chọn: cho khối bên trái hay khối bên phải. Xét các khối từ trái sang phải, nhớ kết quả tốt nhất cho từng lựa chọn của dãy dấu hỏi vừa qua.
''', ['A??TT?A', 'G?G'], _adn, _adn2,
    an=[('?', 'Chuỗi chỉ có một dấu hỏi.'), ('A?T?A?T', 'Mỗi dấu hỏi đều có hai lựa chọn.'), ('??AT??', 'Dấu hỏi ở hai đầu chuỗi.')],
    lon=[([S(3, 50000, 'ATGX????')], 'Chuỗi dài nhất.'), ([X(50000, '?')], 'Toàn dấu hỏi.'), ([X(10000, 'A??TT')], 'Dãy dấu hỏi nào cũng có hai lựa chọn.')])


# ---------------------------------------------------------------- Thu nhập ổn định
def _tn(r):
    n = r.randint(1, 8)
    d = [r.choice([1, 2, 5]) for _ in range(n)]
    return '\n'.join([str(n), ' '.join(str(r.randint(0, 9)) for _ in range(n)),
                      *(f'{a} {min(n, a + r.randint(0, d[i]))}' for i, a in enumerate(r.randint(1, n) for _ in range(n)))])


def _tn2(t):
    (n,), a, *d = dong(t)
    nam = 1
    while True:
        b = [max(x, *a[l - 1:r]) for x, (l, r) in zip(a, d)]
        if a == b:
            return nam
        a, nam = b, nam + 1


bai('voi23n1-b', 5, 'BFS ngược từ các giá trị lớn', '''
Một làng nghề có N hộ, năm thứ nhất hộ thứ i có thu nhập A_i. Mỗi hộ i học hỏi kinh nghiệm của các hộ từ L_i tới R_i.
Thu nhập năm sau của hộ i bằng số lớn nhất trong các số: thu nhập năm nay của chính hộ i, và thu nhập năm nay của mọi hộ từ L_i tới R_i.
Tìm năm đầu tiên mà kể từ năm đó, thu nhập của mọi hộ không thay đổi nữa.
Vào: dòng đầu là N; dòng hai gồm N số A_i; N dòng sau, dòng thứ i gồm hai số L_i và R_i.
Ra: số thứ tự của năm cần tìm.
Giới hạn: 1 ≤ N ≤ 1000, 0 ≤ A_i ≤ 10^9, 1 ≤ L_i ≤ R_i ≤ N.
''', '''
import sys

doc = sys.stdin.readline
n = int(doc())
a = list(map(int, doc().split()))
hoc = [tuple(map(int, doc().split())) for _ in range(n)]
# con: các hộ chưa biết thu nhập cuối cùng, xếp theo thu nhập ban đầu từ cao xuống thấp
con = sorted(range(n), key=lambda i: -a[i])
nam = 1
while con:
    # Các hộ có thu nhập cao nhất trong số còn lại sẽ không bao giờ tăng thêm nữa
    cao = a[con[0]]
    hang_doi = [(i, 1) for i in con if a[i] == cao]
    con = [i for i in con if a[i] < cao]
    for x, gio in hang_doi:
        # Hộ x đạt mức cao này từ năm thứ gio, những hộ học hộ x sẽ đạt sau đó một năm
        nam = max(nam, gio)
        hang_doi += [(i, gio + 1) for i in con if hoc[i][0] <= x + 1 <= hoc[i][1]]
        con = [i for i in con if not hoc[i][0] <= x + 1 <= hoc[i][1]]
print(nam)
''', '''
Tính lại thu nhập từng năm thì có thể phải làm tới 1000 năm, mỗi năm lại xét rất nhiều hộ, quá chậm.
Coi mỗi hộ i có mũi tên tới các hộ từ L_i tới R_i. Thu nhập cuối cùng của hộ i là thu nhập lớn nhất trong các hộ mà i đi theo mũi tên tới được. Số năm cần để có mức đó bằng số mũi tên ít nhất phải đi.
Lấy các hộ có thu nhập cao nhất rồi đi ngược mũi tên: những hộ học trực tiếp từ họ đạt mức này sau 1 năm, những hộ học từ các hộ đó đạt sau 2 năm, cứ thế tiếp tục.
Khi không đi ngược được nữa, những hộ đã xét không liên quan gì tới các hộ còn lại. Bỏ chúng ra, lấy mức thu nhập cao nhất trong các hộ còn lại và làm tương tự. Mỗi hộ chỉ được xét một lần.
''', ['5\n9 1 4 2 7\n1 1\n1 1\n4 5\n2 2\n5 5', '3\n5 5 5\n1 3\n1 1\n2 3'], _tn, _tn2,
    an=[('1\n7\n1 1', 'Chỉ có một hộ.'), ('2\n1000000000 0\n1 1\n1 1', 'Hai hộ có thu nhập chênh lệch rất lớn.'), ('4\n0 1 2 3\n2 2\n3 3\n4 4\n4 4', 'Thu nhập cao truyền dần qua từng hộ.')],
    lon=[(['1000\n', A(1000, 1, 1), '\n', '\n'.join(f'{min(i + 1, 1000)} {min(i + 1, 1000)}' for i in range(1, 1001))], 'N lớn nhất, phải chờ 1000 năm.'),
         (['1000\n', R(3, 1000, 0, 1000000000), '\n', L(4, 1000, [1, 500], [500, 1000])], 'Mỗi hộ học rất nhiều hộ khác.'),
         (['1000\n', R(5, 1000, 0, 1000000000), '\n', '\n'.join(f'{max(1, i - i % 3)} {min(1000, i + i % 4)}' for i in range(1, 1001))], 'Mỗi hộ chỉ học các hộ ở gần.')],
    ten={'L': '[d[0] for d in dong[2:]]', 'R': '[d[1] for d in dong[2:]]'})


# ---------------------------------------------------------------- Năng lượng tối thiểu
def _nl(r):
    w, l = r.randint(1, 3), r.randint(1, 9)
    o = [(i, j) for i in range(1, w + 1) for j in range(1, l + 1)]
    tram = set(r.sample(o, r.randint(1, min(3, len(o)))))
    dau, doi = sorted(tram), []
    for _ in range(r.randint(1, 5)):
        p = r.choice(o)
        if tram ^ {p}:
            tram ^= {p}
            doi.append(p)
    if not doi:
        return _nl(r)
    return '\n'.join([f'{w} {l} {len(dau)} {len(doi)}', *(f'{i} {j}' for i, j in dau + doi)])


def _nl2(t):
    (w, l, n, _), *d = dong(t)
    tram = {tuple(x) for x in d[:n]}

    def xa():
        return max(min(abs(i - x) + abs(j - y) for x, y in tram) for i in range(1, w + 1) for j in range(1, l + 1))
    ra = [xa()]
    for x in d[n:]:
        tram ^= {tuple(x)}
        ra.append(xa())
    return ra


bai('voi23n1-c', 5, 'Tính khoảng cách từ hai phía, công thức giữa hai cột', '''
Robot hoạt động trên một sân gồm W hàng và L cột ô vuông. Mỗi bước robot sang một ô chung cạnh và tốn 1 đơn vị năng lượng. Ở một số ô có trạm sạc.
Mức năng lượng tối thiểu của sân là số đơn vị năng lượng nhỏ nhất sao cho dù đứng ở ô nào, robot cũng đi được tới ít nhất một trạm sạc.
Có Q lần thay đổi nối tiếp nhau, mỗi lần chọn một ô: nếu ô đó đang có trạm sạc thì dỡ trạm, nếu chưa có thì đặt thêm một trạm.
Tính mức năng lượng tối thiểu lúc đầu và sau mỗi lần thay đổi.
Vào: dòng đầu gồm bốn số W, L, N, Q; N dòng tiếp theo, mỗi dòng gồm số thứ tự hàng và cột của một ô có trạm lúc đầu; Q dòng cuối, mỗi dòng gồm hàng và cột của ô được chọn thay đổi. Trên sân lúc nào cũng còn ít nhất một trạm.
Ra: Q + 1 dòng, mỗi dòng là một mức năng lượng tối thiểu.
Giới hạn: 1 ≤ W ≤ 5, 1 ≤ L ≤ 10^9, 1 ≤ N ≤ 100, 1 ≤ Q ≤ 100.
''', '''
import sys


def quet(cot, rieng):
    """Khoảng cách từ mỗi ô của các cột tới trạm gần nhất nằm trong các cột đã đi qua."""
    kq = [rieng[0]]
    for i in range(1, len(cot)):
        cach = abs(cot[i] - cot[i - 1])
        kq.append([min(x, y + cach) for x, y in zip(rieng[i], kq[-1])])
    return kq


def nang_luong():
    cot = sorted(tram)
    rieng = [[min(abs(h - x) for x in tram[c]) for h in range(1, w + 1)] for c in cot]
    trai = quet(cot, rieng)
    phai = quet(cot[::-1], rieng[::-1])[::-1]
    # Phần sân ở ngoài cùng bên trái và ngoài cùng bên phải
    tot = max(max(phai[0]) + cot[0] - 1, max(trai[-1]) + l - cot[-1])
    for i in range(1, len(cot)):
        d = cot[i] - cot[i - 1]
        for x, y in zip(trai[i - 1], phai[i]):
            # Đi về bên trái tốn x + t, đi về bên phải tốn y + d - t, ô khó nhất ở chỗ hai số gần bằng nhau
            tot = max(tot, min((x + y + d) // 2, x + d, y + d))
    return tot


def doi_tram(h, c):
    """Đặt thêm trạm, hoặc dỡ trạm nếu đã có."""
    hang = tram.setdefault(c, set())
    hang ^= {h}
    if not hang:
        del tram[c]


doc = sys.stdin.readline
w, l, n, q = map(int, doc().split())
# tram[c]: tập các hàng có trạm ở cột c
tram = {}
for _ in range(n):
    doi_tram(*map(int, doc().split()))
print(nang_luong())
for _ in range(q):
    doi_tram(*map(int, doc().split()))
    print(nang_luong())
''', '''
Sân có thể dài tới 1 tỉ cột nên không thể xét từng ô. Nhưng chỉ có nhiều nhất 200 cột từng có trạm, hãy chỉ tính ở các cột đó.
Với mỗi cột có trạm và mỗi hàng, tính khoảng cách tới trạm gần nhất nằm ở cột đó hoặc các cột bên trái: lấy số nhỏ hơn giữa khoảng cách tới trạm trong cùng cột và kết quả của cột có trạm liền trước cộng với khoảng cách hai cột. Làm tương tự từ bên phải.
Xét các ô trên cùng một hàng nằm giữa hai cột có trạm liền nhau, cách nhau d cột. Ô cách cột trái t bước tốn x + t nếu đi về bên trái, tốn y + d - t nếu đi về bên phải. Số nhỏ hơn trong hai số này lớn nhất khi chúng gần bằng nhau, lúc đó bằng (x + y + d) // 2, nhưng không vượt quá x + d và y + d.
Đừng quên hai phần sân nằm bên ngoài cột có trạm đầu tiên và cuối cùng.
''', ['2 7 2 2\n1 2\n2 6\n2 6\n1 7', '1 5 1 1\n1 3\n1 5'], _nl, _nl2,
    an=[('3 4 2 3\n1 1\n3 1\n2 4\n1 1\n3 1', 'Có lần đặt thêm, có lần dỡ bớt.'), ('5 1 1 1\n1 1\n5 1', 'Sân chỉ có một cột.')],
    lon=[(['5 1000000000 100 100\n', L(3, 200, [1, 5], [1, 1000000000])], 'L, N và Q lớn nhất.'), (['5 60 100 100\n', '\n'.join(f'{i % 5 + 1} {i // 5 + 1}' for i in range(100)), '\n', '\n'.join(f'{(i * 3) % 5 + 1} {i * 7 % 60 + 1}' for i in range(100))], 'Các trạm nằm sát nhau.')])
