"""HSG lớp 9 Hà Nội 2020-2021. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import G, L, X, bai, bo_de, dong, so

bo_de('hn2021', 'HSG lớp 9 Hà Nội 2020-2021', 'tinh', 2020, 150, [('Tích lớn nhất', 5), ('Bỏ phiếu', 5), ('Xóa dòng', 5), ('Tăng bảng', 5)])


# ---------------------------------------------------------------- Tích lớn nhất
def _tm2(t):
    *b, m = so(t)
    b.sort()
    return (b[1] * b[2] if b[1] > 0 else b[0] * b[1]) % m


bai('hn2021-a', 4, 'So sánh các tích và lấy số dư', '''
Cho ba số nguyên A, B, C và số nguyên dương M. Chọn hai trong ba số A, B, C sao cho tích của chúng lớn nhất.
Hãy in phần dư khi chia tích lớn nhất đó cho M.
Vào: một dòng gồm bốn số A, B, C, M.
Ra: phần dư của tích lớn nhất khi chia cho M.
Giới hạn: -10^18 ≤ A, B, C ≤ 10^18, 1 ≤ M ≤ 10^18.
''', '''
a, b, c, m = map(int, input().split())
tich = max(a * b, b * c, a * c)
print(tich % m)
''', '''
Chỉ có ba cách chọn hai số trong ba số. Hãy tính cả ba tích.
Hai số nhỏ hơn 0 nhân với nhau lại được số dương, nên không thể chỉ chọn hai số lớn nhất.
So sánh các tích trước, rồi mới lấy số dư. Nếu lấy số dư trước khi so sánh thì sẽ chọn nhầm tích.
''', ['3 5 2 7', '-4 1 -6 100', '0 -3 8 5'], lambda r: ' '.join(str(r.randint(-9, 9)) for _ in range(3)) + f' {r.randint(1, 12)}', _tm2,
    an=[('1 1 1 1', 'Số nào chia cho 1 cũng dư 0.'), ('-1000000000000000000 -1000000000000000000 1000000000000000000 999999999999999989', 'Hai số rất nhỏ cho tích rất lớn.'), ('1000000000000000000 999999999999999999 5 1000000000000000000', 'M lớn nhất.'), ('-7 -2 -5 11', 'Cả ba số đều nhỏ hơn 0.'), ('5 -1000000000000000000 -1000000000000000000 1000000007', 'Hai số nhỏ nhất đứng sau.'), ('-3 1000000000000000000 1000000000000000000 97', 'Hai số lớn nhất đứng sau.')])


# ---------------------------------------------------------------- Bỏ phiếu
def _bp(r):
    n = r.randint(1, 5)
    return '\n'.join([str(n), *(''.join(r.choice('X0') for _ in range(n)) for _ in range(n))])


def _bp2(t):
    n, *phieu = t.split()
    diem = [''.join(cot).count('X') for cot in zip(*phieu)]
    cao = sorted(diem)[-1]
    nhat = [i + 1 for i, d in enumerate(diem) if d == cao]
    return [f'{cao} {len(nhat)}', nhat]


bai('hn2021-b', 4, 'Đếm theo cột của bảng', '''
Lớp có N bạn, đánh số từ 1 tới N, cùng bỏ phiếu bầu lớp trưởng. Mỗi bạn nộp một phiếu là chuỗi gồm N ký tự. Ký tự thứ j là X nếu người bỏ phiếu chọn bạn số j, là số 0 nếu không chọn. Một phiếu được chọn nhiều bạn hoặc không chọn bạn nào.
Hãy tìm số phiếu nhiều nhất mà một bạn nhận được và những bạn nhận được số phiếu đó.
Vào: dòng đầu là N; N dòng tiếp theo, mỗi dòng là một phiếu.
Ra: dòng đầu gồm hai số: số phiếu nhiều nhất và số bạn đạt số phiếu đó; dòng hai là số thứ tự của các bạn đó theo thứ tự tăng dần.
Giới hạn: 1 ≤ N ≤ 300.
''', '''
import sys

doc = sys.stdin.readline
n = int(doc())
phieu = [0] * n
for _ in range(n):
    dong = doc()
    for j in range(n):
        if dong[j] == 'X':
            phieu[j] += 1
cao = max(phieu)
nhat = [j + 1 for j in range(n) if phieu[j] == cao]
print(cao, len(nhat))
print(*nhat)
''', '''
Mỗi bạn cần một ô đếm riêng, nên dùng danh sách gồm N số 0.
Đọc từng phiếu. Với mỗi vị trí j có ký tự X thì tăng ô đếm của bạn số j thêm 1.
Sau khi đếm xong mới tìm số lớn nhất, rồi duyệt lại để lấy mọi bạn có số phiếu bằng số lớn nhất. Vị trí trong danh sách bắt đầu từ 0, còn số thứ tự bắt đầu từ 1.
''', ['3\nX0X\n00X\nX00', '2\n00\n0X'], _bp, _bp2,
    an=[('1\n0', 'Một bạn và không có phiếu nào.'), ('1\nX', 'Một bạn tự bầu cho mình.'), ('4\n0000\n0000\n0000\n0000', 'Không ai được chọn.')],
    lon=[(['300\n', G(3, 300, 300, 'X0')], 'Lớp đông nhất.'), (['300\n', X(300, 'X' * 300, '\n')], 'Bạn nào cũng được mọi người chọn.')])


# ---------------------------------------------------------------- Xóa dòng
def _xr(r):
    while True:
        n, m = r.randint(1, 5), r.randint(2, 5)
        hang = [''.join(r.choice(r.choice(['ab', 'aaab', 'abc'])) for _ in range(m)) for _ in range(n)]
        if len(set(zip(*hang))) == m:
            return '\n'.join([f'{n} {m}', *hang])


def _xr2(t):
    (n, m), *hang = [x.split() for x in t.strip().split('\n')]
    xoa = 0
    while len(set(zip(*(x[0] for x in hang[xoa + 1:])))) == int(m):
        xoa += 1
    return xoa


bai('hn2021-c', 5, 'Chia các cột thành nhóm giống nhau', '''
Bảng gồm N dòng và M cột, mỗi ô ghi một chữ cái thường. Đọc một cột từ trên xuống dưới được một từ. Lúc đầu, M từ của M cột đôi một khác nhau.
Cần xóa một số dòng đầu tiên của bảng, dòng 1, rồi dòng 2, và cứ thế, sao cho các từ của M cột trong phần còn lại vẫn đôi một khác nhau.
Hỏi xóa được nhiều nhất bao nhiêu dòng?
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm M chữ cái viết liền nhau.
Ra: số dòng xóa được nhiều nhất.
Giới hạn: 1 ≤ N ≤ 300, 2 ≤ M ≤ 300.
''', '''
import sys

doc = sys.stdin.readline
n, m = map(int, doc().split())
bang = [doc() for _ in range(n)]
# nhom[j]: số của nhóm chứa cột j. Hai cột cùng nhóm nếu đang giống hệt nhau
nhom = [0] * m
con = n
so_nhom = 1
while so_nhom < m:
    con -= 1
    ma = {}
    for j in range(m):
        nhom[j] = ma.setdefault((nhom[j], bang[con][j]), len(ma))
    so_nhom = len(ma)
print(con)
''', '''
Hãy nghĩ ngược lại: giữ lại ít dòng cuối nhất sao cho các cột đã khác nhau. Bắt đầu từ dòng cuối cùng rồi lấy thêm dần lên trên.
Khi chưa lấy dòng nào, mọi cột giống nhau, tạo thành một nhóm. Lấy thêm một dòng thì mỗi nhóm có thể tách thành nhiều nhóm nhỏ hơn.
Hai cột vẫn cùng nhóm khi trước đó chúng cùng nhóm và chữ cái ở dòng mới cũng giống nhau. Vì vậy, mỗi cặp (nhóm cũ, chữ cái mới) ứng với một nhóm mới. Dùng từ điển để đánh số các cặp này.
Khi có đủ M nhóm thì mọi cột đã khác nhau, dừng lại. Các dòng chưa lấy chính là các dòng xóa được. Mỗi dòng chỉ cần M bước.
''', ['4 3\nabc\nxyx\naab\nccc', '2 2\nab\ncc'], _xr, _xr2,
    an=[('1 2\nab', 'Bảng chỉ có một dòng.'), ('3 2\naa\nbb\nxy', 'Chỉ cần giữ dòng cuối.')],
    lon=[(['300 300\n', G(3, 300, 300, 'abcdefghijklmnopqrstuvwxyz')], 'Bảng lớn nhất.'), (['300 300\n', G(4, 40, 300, 'ab'), '\n', X(260, 'a' * 300, '\n')], 'Phải giữ lại rất nhiều dòng.'), (['300 2\nab\n', X(299, 'zz', '\n')], 'Hai cột chỉ khác nhau ở dòng đầu tiên.')])


# ---------------------------------------------------------------- Tăng bảng
def _tn(r):
    n = r.randint(1, 5)
    t, q = r.randint(1, 5), r.randint(1, 4)
    lenh = [(r.randint(1, 2), r.randint(1, n), *sorted(r.choices(range(1, n + 1), k=2))) for _ in range(t)]
    return '\n'.join([f'{n} {t} {q}', *(' '.join(map(str, x)) for x in lenh), *(f'{r.randint(1, n)} {r.randint(1, n)}' for _ in range(q))])


def _tn2(t):
    (n, k, _), *d = dong(t)
    bang = {}
    for loai, i, l, r in d[:k]:
        dai = r - l + 1
        nua = list(range(1, (dai + 1) // 2 + 1))
        them = nua + nua[::-1][dai % 2:]
        for p, x in zip(range(l, r + 1), them):
            o = (i, p) if loai == 1 else (p, i)
            bang[o] = bang.get(o, 0) + x
    return [bang.get((u, v), 0) for u, v in d[k:]]


bai('hn2021-d', 5, 'Tính trực tiếp từng ô được hỏi', '''
Bảng vuông gồm N hàng và N cột, lúc đầu mọi ô ghi số 0. Có T thao tác, mỗi thao tác chọn một đoạn ô liền nhau trên một hàng hoặc trên một cột, rồi cộng thêm vào các ô của đoạn đó theo hình bậc thang: hai ô ở hai đầu được cộng 1, hai ô kế tiếp phía trong được cộng 2, và tăng dần tới giữa đoạn. Ví dụ đoạn 5 ô được cộng 1 2 3 2 1, đoạn 4 ô được cộng 1 2 2 1.
Mỗi thao tác được cho bởi bốn số C I L R. Nếu C bằng 1 thì đoạn gồm các ô từ cột L tới cột R của hàng I. Nếu C bằng 2 thì đoạn gồm các ô từ hàng L tới hàng R của cột I.
Sau khi làm hết các thao tác, có Q câu hỏi, mỗi câu hỏi gồm hai số U V: ô ở hàng U, cột V đang ghi số nào?
Vào: dòng đầu là N, T, Q; T dòng tiếp theo, mỗi dòng gồm bốn số C I L R; Q dòng cuối, mỗi dòng gồm hai số U V.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 10^9, 1 ≤ T ≤ 1000, 1 ≤ Q ≤ 200, 1 ≤ I, U, V ≤ N, 1 ≤ L ≤ R ≤ N.
''', '''
import sys


def tong(doan, p):
    """Tổng số được cộng vào vị trí p bởi các đoạn trong danh sách."""
    ra = 0
    for l, r in doan:
        if l <= p <= r:
            ra += min(p - l, r - p) + 1
    return ra


doc = sys.stdin.readline
n, t, q = map(int, doc().split())
hang, cot = {}, {}
for _ in range(t):
    c, i, l, r = map(int, doc().split())
    if c == 1:
        hang.setdefault(i, []).append((l, r))
    else:
        cot.setdefault(i, []).append((l, r))
for _ in range(q):
    u, v = map(int, doc().split())
    print(tong(hang.get(u, []), v) + tong(cot.get(v, []), u))
''', '''
Bảng quá lớn nên không thể lưu cả bảng. Chỉ cần tính số ở những ô được hỏi.
Một thao tác trên đoạn từ L tới R cộng vào vị trí P bao nhiêu? Ô càng xa hai đầu thì được cộng càng nhiều, nên số được cộng bằng khoảng cách từ P tới đầu gần hơn, cộng thêm 1.
Ô (U, V) chỉ bị ảnh hưởng bởi các thao tác trên hàng U và các thao tác trên cột V.
Lưu các thao tác theo từng hàng và từng cột bằng từ điển. Với mỗi câu hỏi, chỉ duyệt các đoạn của hàng U tại vị trí V và các đoạn của cột V tại vị trí U rồi cộng lại.
''', ['5 3 3\n1 2 1 5\n2 3 1 4\n1 2 3 3\n2 3\n1 3\n5 5', '3 1 2\n2 1 2 3\n2 1\n1 1'], _tn, _tn2,
    an=[('1 1 1\n1 1 1 1\n1 1', 'Bảng chỉ có một ô.')],
    lon=[(['1000000000 1000 200\n1 1 1 1000000000\n2 1000000000 1 1000000000\n', L(3, 998, [1, 2], [7, 9], [1, 400000000], [600000000, 1000000000]), '\n1 1000000000\n1000000000 1\n1000000000 1000000000\n', L(4, 197, [7, 9], [7, 1000000000])], 'Nhiều đoạn dài nằm chồng lên nhau trên vài hàng.'), (['300 1000 200\n', L(5, 1000, [1, 2], [1, 300], [1, 150], [150, 300]), '\n', L(6, 200, [1, 300], [1, 300])], 'Các đoạn nằm rải rác trên cả bảng.')],
    ten={'T': 'dong[0][1]', 'I': '[x[1] for x in dong[1:dong[0][1] + 1]]', 'L': '[x[2] for x in dong[1:dong[0][1] + 1]]', 'R': '[x[3] for x in dong[1:dong[0][1] + 1]]'}, ngoai=('P', 'C'))
