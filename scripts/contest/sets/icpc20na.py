"""ICPC Việt Nam 2020, vòng Quốc gia. Đề công bố ở open.kattis.com. PyHero viết lại đề, lời giải và test."""
from functools import lru_cache
from itertools import combinations, product
from math import gcd

from kit import A, G, I, L, R, S, T, W, X, bai, dong, so

_NGAY = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
_CUNG = [(1, 21, 'Aquarius'), (2, 20, 'Pisces'), (3, 21, 'Aries'), (4, 21, 'Taurus'), (5, 21, 'Gemini'), (6, 22, 'Cancer'), (7, 23, 'Leo'),
         (8, 23, 'Virgo'), (9, 22, 'Libra'), (10, 23, 'Scorpio'), (11, 23, 'Sagittarius'), (12, 22, 'Capricorn')]


def _hd2(t):
    _, *ngay = dong(t)
    return [([ten for thang, tu, ten in _CUNG if (thang, tu) <= (m, d)] or ['Capricorn'])[-1] for d, m in ngay]


bai('icpc20na-a', 4, 'Bảng tra theo mốc', '''
Người xưa chia một năm thành 12 cung hoàng đạo theo ngày sinh:
Aquarius từ 21/1 đến 19/2, Pisces từ 20/2 đến 20/3, Aries từ 21/3 đến 20/4, Taurus từ 21/4 đến 20/5, Gemini từ 21/5 đến 21/6, Cancer từ 22/6 đến 22/7, Leo từ 23/7 đến 22/8, Virgo từ 23/8 đến 21/9, Libra từ 22/9 đến 22/10, Scorpio từ 23/10 đến 22/11, Sagittarius từ 23/11 đến 21/12, Capricorn từ 22/12 đến 20/1 năm sau.
Lớp có T bạn. Biết ngày và tháng sinh của từng bạn, hãy cho biết cung hoàng đạo của mỗi bạn.
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng gồm ngày sinh D và tháng sinh M. Các ngày đều có thật, có thể là 29/2.
Ra: gồm T dòng, mỗi dòng là tên cung hoàng đạo của một bạn, viết đúng như trong bảng.
Giới hạn: 1 ≤ T ≤ 200, 1 ≤ D ≤ 31, 1 ≤ M ≤ 12.
''', '''
ten = ['Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini',
       'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius']
# het[i]: ngày cuối cùng của cung đầu tiên trong tháng i + 1
het = [20, 19, 20, 20, 20, 21, 22, 22, 21, 22, 22, 21]
t = int(input())
for _ in range(t):
    d, m = map(int, input().split())
    if d <= het[m - 1]:
        print(ten[m - 1])
    else:
        print(ten[m % 12])
''', '''
Mỗi tháng có đúng hai cung: một cung ở đầu tháng và một cung ở cuối tháng.
Lập danh sách tên 12 cung theo thứ tự, bắt đầu từ cung có ngày 1 tháng 1. Lập thêm danh sách ngày cuối cùng của cung đầu tiên trong mỗi tháng.
Nếu ngày sinh không quá ngày trong danh sách thì bạn đó thuộc cung đầu tháng, ngược lại thuộc cung tiếp theo.
Cuối tháng 12 quay lại cung Capricorn ở đầu danh sách, nên dùng phép chia lấy dư cho 12. Dùng danh sách thì không phải viết 12 lệnh if.
''', ['2\n5 5\n30 7', '3\n1 1\n31 12\n29 2'], lambda r: '\n'.join([str(q := r.randint(1, 6)), *(f'{r.randint(1, _NGAY[m - 1])} {m}' for m in (r.randint(1, 12) for _ in range(q)))]), _hd2,
    an=[('1\n1 12', 'Chỉ có một bạn.'), ('12\n20 1\n19 2\n20 3\n20 4\n20 5\n21 6\n22 7\n22 8\n21 9\n22 10\n22 11\n21 12', 'Ngày cuối của mỗi cung.'), ('12\n21 1\n20 2\n21 3\n21 4\n21 5\n22 6\n23 7\n23 8\n22 9\n23 10\n23 11\n22 12', 'Ngày đầu của mỗi cung.')],
    lon=[(['200\n', L(3, 200, [1, 28], [1, 12])], 'T lớn nhất.')])


def _ql(r):
    h, c = r.randint(1, 4), r.randint(1, 4)
    luoi = [''.join(r.choice('....#@@') for _ in range(c)) for _ in range(h)]
    if r.random() < 0.7:
        luoi[0] = '@' + luoi[0][1:]
        luoi[-1] = luoi[-1][:-1] + '@'
    return '\n'.join([f'{h} {c}', *luoi])


def _ql2(t):
    _, *luoi = t.split('\n')
    h, c = len(luoi), len(luoi[0])
    thuong = [(i, j) for i in range(h) for j in range(c) if luoi[i][j] == '.']
    tuong = {(i, j) for i in range(h) for j in range(c) if luoi[i][j] == '#'}

    def toi_duoc(chan):
        if (0, 0) in chan or (h - 1, c - 1) in chan:
            return False
        qua, hang = {(0, 0)}, [(0, 0)]
        for x, y in hang:
            for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= u < h and 0 <= v < c and (u, v) not in qua and (u, v) not in chan:
                    qua.add((u, v))
                    hang.append((u, v))
        return (h - 1, c - 1) in qua
    return next((k for k in range(len(thuong) + 1) for chon in combinations(thuong, k) if not toi_duoc(tuong | set(chon))), -1)


bai('icpc20na-b', 5, 'Đường đi ngắn nhất với cạnh 0 và 1', '''
Lâu đài là một lưới ô vuông có H hàng và C cột. Quân địch vào từ ô góc trên bên trái và muốn tới ô góc dưới bên phải. Mỗi bước chúng đi sang một ô có chung cạnh. Mỗi ô thuộc một trong ba loại:
Ô # là tường, quân địch không vào được.
Ô . là ô thường, quân địch vào được. Bạn có thể yểm bùa để chặn ô này.
Ô @ là ô thiêng, quân địch vào được nhưng không thể yểm bùa.
Nếu một trong hai ô góc là tường hoặc bị chặn thì coi như quân địch không đi được. Hãy tính số ô ít nhất phải yểm bùa để quân địch không tới được ô góc dưới bên phải.
Vào: dòng đầu là H và C; H dòng tiếp theo, mỗi dòng gồm C ký tự.
Ra: số ô ít nhất phải yểm bùa. In ra -1 nếu không có cách nào.
Giới hạn: 1 ≤ H, C ≤ 120.
''', '''
from collections import deque

def it_nhat(h, c, luoi):
    gia = {'#': 0, '.': 1}
    tot = [[None] * c for _ in range(h)]
    hang = deque()
    # Hàng rào bắt đầu ở cạnh trên hoặc cạnh phải
    for i in range(h):
        for j in range(c):
            if (i == 0 or j == c - 1) and luoi[i][j] != '@':
                if luoi[i][j] == '#':
                    hang.appendleft((0, i, j))
                else:
                    hang.append((1, i, j))
    while hang:
        d, i, j = hang.popleft()
        if tot[i][j] is not None:
            continue
        tot[i][j] = d
        # Hàng rào kết thúc ở cạnh dưới hoặc cạnh trái
        if i == h - 1 or j == 0:
            return d
        for u in (i - 1, i, i + 1):
            for v in (j - 1, j, j + 1):
                if u >= 0 and v < c and tot[u][v] is None:
                    o = luoi[u][v]
                    if o == '#':
                        hang.appendleft((d, u, v))
                    elif o == '.':
                        hang.append((d + 1, u, v))
    return -1

h, c = map(int, input().split())
print(it_nhat(h, c, [input() for _ in range(h)]))
''', '''
Đừng nghĩ về đường đi của quân địch, hãy nghĩ về hàng rào chặn chúng. Hàng rào gồm các ô tường và các ô bị yểm bùa.
Quân địch không đi chéo được, nên hàng rào chỉ cần các ô chạm nhau ở cạnh hoặc ở góc. Một hàng rào kín sẽ nối cạnh trên hoặc cạnh phải của lâu đài với cạnh dưới hoặc cạnh trái.
Ô tường có sẵn nên tốn 0, ô thường tốn 1, ô thiêng không dùng được. Bài toán trở thành tìm hàng rào tốn ít nhất, tức là đường đi ngắn nhất theo 8 hướng.
Vì chi phí chỉ là 0 hoặc 1 nên dùng hàng đợi hai đầu: ô tốn 0 đưa vào đầu hàng, ô tốn 1 đưa vào cuối hàng. Lần đầu lấy ra một ô thì đó là chi phí nhỏ nhất của ô ấy.
''', ['4 4\n@..#\n....\n....\n#..@', '4 4\n@..#\n..#.\n.#..\n#..@', '1 3\n@@@'], _ql, _ql2,
    an=[('1 1\n.', 'Chỉ có một ô thường.'), ('1 1\n@', 'Chỉ có một ô thiêng.'), ('1 1\n#', 'Chỉ có một ô tường.'), ('3 3\n@.@\n@.@\n@.@', 'Chặn cả một cột.')],
    lon=[(['120 120\n', G(3, 120, 120, '......#@')], 'H và C lớn nhất.'), (['120 120\n', G(4, 120, 120, '@@@.')], 'Nhiều ô thiêng.'), (['120 120\n', X(119, '@' + '.' * 119, '\n'), '\n', '.' * 119 + '@'], 'Hầu hết là ô thường.'), (['1 120\n@', X(118, '@'), '.'], 'Chỉ có một hàng.')])


def _ctr2(t):
    n = int(t)
    cap = list(combinations(range(n), 2))

    def cac_kieu(k):
        kq = set()
        for dau in combinations(range(n), k):
            for cuoi in combinations(range(n), k):
                if all(a < b for a, b in zip(dau, cuoi)):
                    nhom = list(range(n))
                    for a, b in zip(dau, cuoi):
                        nhom[b] = nhom[a]
                    kq.add(sum(1 << i for i, (a, b) in enumerate(cap) if nhom[a] == nhom[b]))
        return kq
    for k in range(n - 1, 0, -1):
        kieu = cac_kieu(k)
        if any(a & b == 0 for a in kieu for b in kieu):
            return k
    return 0


bai('icpc20na-c', 5, 'Lập luận và nguyên lý Đi-rích-lê', '''
Trên núi có N ga đánh số từ 1 đến N từ thấp lên cao. Hai công ty Xanh và Đỏ cùng làm các tuyến cáp treo. Mỗi tuyến nối một ga thấp với một ga cao hơn. Mỗi công ty làm đúng K tuyến và phải theo các quy định sau:
Trong cùng một công ty, không có hai tuyến nào cùng ga thấp, không có hai tuyến nào cùng ga cao. Nếu tuyến thứ nhất có ga thấp nằm thấp hơn ga thấp của tuyến thứ hai thì ga cao của nó cũng phải thấp hơn ga cao của tuyến thứ hai.
Không có hai ga nào vừa đi lại được với nhau chỉ bằng cáp của công ty Xanh, vừa đi lại được với nhau chỉ bằng cáp của công ty Đỏ.
Hỏi K lớn nhất là bao nhiêu?
Vào: một dòng là số N.
Ra: số K lớn nhất. In ra 0 nếu mỗi công ty không thể làm tuyến nào.
Giới hạn: 1 ≤ N ≤ 10^18.
''', '''
from math import isqrt

n = int(input())
# cum: số cụm ga ít nhất của mỗi công ty, là số nhỏ nhất có cum * cum >= n
cum = isqrt(n)
if cum * cum < n:
    cum += 1
print(n - cum)
''', '''
Xét một công ty. Mỗi ga có nhiều nhất một tuyến đi lên và một tuyến đi xuống, nên các tuyến tạo thành những chuỗi ga rời nhau. Có K tuyến thì N ga chia thành đúng N - K cụm.
Mỗi ga thuộc một cụm của công ty Xanh và một cụm của công ty Đỏ. Hai ga khác nhau không được cùng thuộc một cặp cụm. Vì vậy N không được vượt quá (N - K) x (N - K).
Điều kiện đó cũng đủ. Gọi C = N - K. Công ty Xanh nối ga i với ga i + C. Công ty Đỏ chia các ga thành từng khối C ga liền nhau rồi nối ga i với ga i + 1 trong cùng khối, bỏ bớt tuyến cho đủ số.
Vậy cần C nhỏ nhất sao cho C x C không nhỏ hơn N, rồi lấy N - C. Số N rất lớn nên hãy dùng hàm isqrt để tính căn bậc hai chính xác.
''', ['3', '9', '10'], lambda r: str(r.randint(1, 7)), _ctr2,
    an=[('1', 'Chỉ có một ga.'), ('2', 'Hai ga chỉ đủ cho một công ty.'), ('4', 'N là số chính phương.')],
    lon=[('1000000000000000000', 'N lớn nhất, là số chính phương.'), ('999999999999999999', 'N gần lớn nhất.'), ('999999998000000002', 'Lớn hơn một số chính phương đúng 1 đơn vị.'), ('123456789012345678', 'N bất kỳ.')],
    ngoai=('K', 'C', 'i'))


def _cv(r):
    n = r.randint(2, 9)
    return '\n'.join([str(n), *(f'{r.randint(max(1, i - r.choice([1, 9])), i)} {r.randint(1, 6)}' for i in range(1, n))])


def _cv2(t):
    (n,), *canh = dong(t)
    canh = [(p - 1, i, w) for i, (p, w) in enumerate(canh, 1)]

    def duong_kinh(ds):
        kc = [[0 if i == j else 10 ** 9 for j in range(n)] for i in range(n)]
        for a, b, w in ds:
            kc[a][b] = kc[b][a] = w
        for k, i, j in product(range(n), repeat=3):
            kc[i][j] = min(kc[i][j], kc[i][k] + kc[k][j])
        nhom = {}
        for i in range(n):
            goc = next(j for j in range(n) if kc[i][j] < 10 ** 9)
            nhom[goc] = max(nhom.get(goc, 0), max(d for d in kc[i] if d < 10 ** 9))
        return list(nhom.values())
    return min(abs(a - b) for bo in canh for a, b in [duong_kinh([c for c in canh if c != bo])])


bai('icpc20na-d', 5, 'Quy hoạch động trên cây, đổi gốc', '''
Vương quốc có N thành phố đánh số từ 1 đến N và N - 1 con đường. Từ mỗi thành phố đều đi được tới mọi thành phố khác.
Nhà vua muốn chia vương quốc cho hai hoàng tử bằng cách phá đúng một con đường, khi đó vương quốc tách thành hai phần. Độ rộng của một phần là độ dài đường đi dài nhất giữa hai thành phố trong phần đó, không đi qua thành phố nào hai lần. Phần chỉ có một thành phố thì độ rộng bằng 0.
Hãy chọn con đường để phá sao cho độ rộng của hai phần chênh lệch nhau ít nhất.
Vào: dòng đầu là số N; N - 1 dòng tiếp theo, dòng thứ i gồm hai số P_i và D_i, cho biết có con đường dài D_i nối thành phố P_i với thành phố i + 1.
Ra: độ chênh lệch nhỏ nhất.
Giới hạn: 2 ≤ N ≤ 20000, 1 ≤ P_i ≤ i, 1 ≤ D_i ≤ 10^9.
''', '''
n = int(input())
cha = [0, 0]
dai = [0, 0]
for _ in range(n - 1):
    p, d = map(int, input().split())
    cha.append(p)
    dai.append(d)
# nhanh[v]: ba nhánh dài nhất đi ra từ v. rong[v]: hai độ rộng lớn nhất của các phần kề v
nhanh = [[0, 0, 0] for _ in range(n + 1)]
rong = [[0, 0] for _ in range(n + 1)]

def them(ds, x):
    ds.append(x)
    ds.sort(reverse=True)
    ds.pop()

trong = [0] * (n + 1)
for v in range(n, 1, -1):
    trong[v] = max(rong[v][0], nhanh[v][0] + nhanh[v][1])
    them(nhanh[cha[v]], nhanh[v][0] + dai[v])
    them(rong[cha[v]], trong[v])

def tim():
    tot = None
    for v in range(2, n + 1):
        p = cha[v]
        # Bỏ phần của v ra khỏi thành phố p
        con_lai = nhanh[p][:]
        toi_v = xuong[v] + dai[v]
        if toi_v in con_lai:
            con_lai.remove(toi_v)
        khac = rong[p][1] if rong[p][0] == trong[v] else rong[p][0]
        ngoai = max(khac, con_lai[0] + con_lai[1])
        lech = abs(trong[v] - ngoai)
        if tot is None or lech < tot:
            tot = lech
        # Từ v đi ngược lên p rồi đi tiếp
        them(nhanh[v], con_lai[0] + dai[v])
        them(rong[v], ngoai)
    return tot

xuong = [ds[0] for ds in nhanh]
print(tim())
''', '''
Coi thành phố 1 là gốc của cây. Phá con đường nối v với cha của nó thì một phần là cây con gốc v, phần kia là tất cả các thành phố còn lại.
Độ rộng của cây con gốc v: hoặc nằm trọn trong một cây con nhỏ hơn, hoặc là hai nhánh dài nhất đi xuống từ v ghép lại. Tính từ các thành phố có số lớn về số nhỏ, vì cha luôn có số nhỏ hơn.
Phần còn lại khó hơn: đứng ở cha p, phải bỏ nhánh đi xuống v, nhưng thêm nhánh đi ngược lên phía trên p. Vì vậy ở mỗi thành phố hãy giữ ba nhánh dài nhất và hai độ rộng lớn nhất, để khi bỏ đi một cái thì vẫn còn đủ.
Đi từ thành phố 2 đến N, tính phần còn lại của v, so sánh hai độ rộng, rồi thêm nhánh đi lên và độ rộng phía trên vào danh sách của v để dùng cho các con của v.
''', ['4\n1 20\n2 10\n3 10', '4\n1 10\n2 10\n3 10', '12\n1 3\n1 3\n3 2\n1 3\n1 5\n2 1\n7 2\n8 2\n9 3\n8 2\n11 3'], _cv, _cv2,
    an=[('2\n1 1000000000', 'Hai phần đều chỉ có một thành phố.'), ('5\n1 4\n1 4\n1 4\n1 4', 'Các nhánh bằng nhau.')],
    lon=[(['20000\n', I(3, 19999, 1, 1, [1, 1000000000])], 'Các thành phố nằm trên một đường thẳng.'), (['20000\n', X(19999, '1 1000000000', '\n')], 'Mọi thành phố đều nối với thành phố 1.'), (['20000\n', X(100, '1 5', '\n'), '\n', L(4, 9900, [1, 100], [1, 1000000]), '\n', L(5, 9999, [100, 10000], [1, 1000000000])], 'Cây có nhiều nhánh.')],
    ngoai=('v', 'p', 'i'))


def _bieu_thuc(r, n):
    s = ''
    while len(s) < n:
        s += r.choice('0123456789') if s and s[-1] in '+-' or r.random() < 0.7 else r.choice('+-')
    return s


def _bt(r):
    while True:
        s = list(_bieu_thuc(r, r.randint(1, 9)))
        if any(c.isdigit() for c in s):
            break
    dau, q, lenh = ''.join(s), r.randint(1, 5), []
    while len(lenh) < q:
        if r.random() < 0.5:
            i, c = r.randrange(len(s)), r.choice('0123456789+-')
            moi = s[:i] + [c] + s[i + 1:]
            if any(a in '+-' and b in '+-' for a, b in zip(moi, moi[1:])) or not any(x.isdigit() for x in moi):
                continue
            s = moi
            lenh.append(f'! {i + 1} {c}')
        else:
            phai = r.choice([i for i, x in enumerate(s) if x.isdigit()])
            lenh.append(f'? {r.randint(0, phai) + 1} {phai + 1}')
    phai = max(i for i, x in enumerate(s) if x.isdigit())
    return '\n'.join([dau, str(q + 1), *lenh, f'? 1 {phai + 1}'])


def _bt2(t):
    s, _, *lenh = t.split('\n')
    kq = []
    for cau in lenh:
        kieu, a, b = cau.split()
        if kieu == '!':
            s = s[:int(a) - 1] + b + s[int(a):]
        else:
            kq.append(sum(int(x) for x in s[int(a) - 1:int(b)].replace('-', '+-').split('+') if x) % 998244353)
    return kq


bai('icpc20na-e', 5, 'Cây phân đoạn', '''
Trên màn hình có một biểu thức S rất dài chỉ gồm các chữ số, dấu + và dấu -. Không có hai dấu nào đứng cạnh nhau. Các ký tự được đánh số từ 1 từ trái sang phải.
Có Q lệnh thuộc hai loại:
Lệnh ? L R: tính giá trị phần biểu thức từ ký tự L đến ký tự R. Ký tự R luôn là chữ số. Nếu ký tự L là dấu thì đó là dấu của số đầu tiên.
Lệnh ! I C: thay ký tự thứ I bằng ký tự C, là chữ số hoặc dấu. Sau khi thay vẫn không có hai dấu đứng cạnh nhau.
Các số trong biểu thức có thể bắt đầu bằng chữ số 0, ví dụ 007 chính là 7.
Vào: dòng đầu là biểu thức S; dòng hai là số Q; Q dòng tiếp theo, mỗi dòng là một lệnh.
Ra: với mỗi lệnh loại ?, in ra một dòng là số dư khi chia giá trị tính được cho 998244353. Nếu giá trị là số âm thì cộng thêm 998244353 nhiều lần cho tới khi không âm.
Giới hạn: S có từ 1 tới 20000 ký tự, 1 ≤ Q ≤ 300.
''', '''
CHIA = 998244353

def la(c):
    """Một ký tự: (có dấu không, số ở đầu, 10 mũ độ dài số ở đầu, tổng các số ở giữa, số ở cuối, dấu của số ở cuối)"""
    if c == '+':
        return (True, 0, 1, 0, 0, 1)
    if c == '-':
        return (True, 0, 1, 0, 0, -1)
    return (False, int(c), 10, 0, 0, 1)

def ghep(a, b):
    co_a, dau_a, mu_a, giua_a, cuoi_a, d_a = a
    co_b, dau_b, mu_b, giua_b, cuoi_b, d_b = b
    if not co_a:
        # a chỉ gồm chữ số nên nối thẳng vào số ở đầu của b
        return (co_b, (dau_a * mu_b + dau_b) % CHIA, mu_a * mu_b % CHIA, giua_b, cuoi_b, d_b)
    noi = (cuoi_a * mu_b + d_a * dau_b) % CHIA
    if not co_b:
        return (True, dau_a, mu_a, giua_a, noi, d_a)
    return (True, dau_a, mu_a, (giua_a + noi + giua_b) % CHIA, cuoi_b, d_b)

s = input()
n = len(s)
cay = [None] * n + [la(c) for c in s]
for i in range(n - 1, 0, -1):
    cay[i] = ghep(cay[2 * i], cay[2 * i + 1])

def sua(i, c):
    i += n
    cay[i] = la(c)
    while i > 1:
        i //= 2
        cay[i] = ghep(cay[2 * i], cay[2 * i + 1])

def tinh(l, r):
    # Khúc rỗng: nối vào đâu cũng không làm thay đổi gì
    trai = phai = (False, 0, 1, 0, 0, 1)
    l += n
    r += n + 1
    while l < r:
        if l % 2 == 1:
            trai = ghep(trai, cay[l])
            l += 1
        if r % 2 == 1:
            r -= 1
            phai = ghep(cay[r], phai)
        l //= 2
        r //= 2
    _, dau, _, giua, cuoi, _ = ghep(trai, phai)
    return (dau + giua + cuoi) % CHIA

q = int(input())
for _ in range(q):
    kieu, x, y = input().split()
    if kieu == '!':
        sua(int(x) - 1, y)
    else:
        print(tinh(int(x) - 1, int(y) - 1))
''', '''
Biểu thức thay đổi liên tục nên không thể tính sẵn. Hãy chia biểu thức thành các khúc, tính sẵn thông tin của từng khúc rồi ghép lại, đó là cây phân đoạn.
Một khúc gồm: số ở đầu, có thể bị cắt mất phần bên trái; các số trọn vẹn ở giữa; và số ở cuối, có thể còn được nối thêm chữ số.
Khi ghép khúc a với khúc b, số ở cuối của a và số ở đầu của b nhập thành một số. Muốn nối hai số thì nhân số bên trái với 10 mũ số chữ số của số bên phải rồi cộng, nên phải nhớ cả lũy thừa này.
Nhớ dấu của số ở cuối để khi nối thêm chữ số thì cộng hay trừ cho đúng. Khúc chỉ có chữ số thì xử lý riêng. Mỗi lệnh chỉ đụng tới khoảng 2 x log N khúc.
''', ['123-456+789\n10\n? 2 5\n? 7 9\n? 4 6\n! 1 +\n! 4 0\n? 1 7\n! 1 -\n? 1 3\n? 4 7\n? 4 5', '7\n2\n? 1 1\n! 1 0'], _bt, _bt2,
    an=[('9\n1\n? 1 1', 'Chỉ có một ký tự và một lệnh.'), ('-5\n2\n? 1 2\n? 2 2', 'Giá trị âm.'), ('0-998244353\n1\n? 1 11', 'Giá trị chia hết cho 998244353.')],
    lon=[([W(3, 4000, '1234+|56-78|9012-|34567', ''), '\n300\n? 1 ', A(100, 10001, 5, '\n? 1 '), '\n! ', A(50, 3, 5, ' -\n! '), ' -\n! ', A(50, 5002, 5, ' 0\n! '), ' 0\n? 2 ', A(100, 19996, -5, '\n? 2 ')], 'Biểu thức dài nhất, nhiều lệnh nhất.'),
         ([X(20000, '9'), '\n2\n? 1 20000\n? 7 19999'], 'Một số có 20000 chữ số.'), ([X(10000, '1-'), '\n3\n? 1 19999\n! 1 5\n? 2 19999'], 'Rất nhiều dấu trừ.')],
    ngoai=('L', 'R', 'I', 'C', 'a', 'b', 'N'))


def _mc(r):
    while True:
        a, b, c, d = (r.randint(-9, 9) for _ in range(4))
        if (a, b) != (c, d):
            return f"{a} {b}\n{c} {d}\n{''.join(r.choice('LRUD') for _ in range(r.randint(1, 6)))}"


def _mc2(t):
    meo, chuot, s = t.split('\n')
    meo, chuot = tuple(so(meo)), tuple(so(chuot))
    toi, luot = {meo}, 0
    while True:
        # toi: những chỗ mèo có thể đang đứng
        for _ in range(2):
            toi |= {(x + a, y + b) for x, y in toi for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))}
        c = s[luot % len(s)]
        luot += 1
        if chuot in toi:
            return luot
        chuot = (chuot[0] + (c == 'R') - (c == 'L'), chuot[1] + (c == 'U') - (c == 'D'))
        if chuot in toi:
            return luot


bai('icpc20na-f', 5, 'Chia đôi kết quả', '''
Mèo đuổi chuột trên một mặt phẳng rất rộng. Mèo bắt đầu ở điểm (A, B), chuột bắt đầu ở điểm (C, D), hai điểm này khác nhau. Cuộc đuổi bắt gồm nhiều lượt. Trong mỗi lượt:
Mèo đi trước, đi 0, 1 hoặc 2 bước. Mỗi bước đi sang trái, phải, lên hoặc xuống đúng một đơn vị. Đi xong mà ở cùng chỗ với chuột thì bắt được ngay.
Nếu chưa bắt được thì chuột đi đúng một bước. Nếu chuột tự chạy vào chỗ mèo đang đứng thì cũng bị bắt.
Chuột là đồ chơi chạy theo chương trình S gồm các chữ cái L là sang trái, R là sang phải, U là đi lên, D là đi xuống. Chạy hết chương trình thì chuột chạy lại từ đầu. Đi sang phải thì hoành độ tăng 1, đi lên thì tung độ tăng 1.
Mèo biết trước chương trình của chuột. Hỏi cần ít nhất bao nhiêu lượt để bắt được chuột?
Vào: dòng đầu là A và B; dòng hai là C và D; dòng ba là chương trình S.
Ra: số lượt ít nhất.
Giới hạn: -10^9 ≤ A, B, C, D ≤ 10^9, S có từ 1 tới 1000 ký tự.
''', '''
a, b = map(int, input().split())
c, d = map(int, input().split())
s = input()
# di[i]: chuột đã đi được bao xa sau i bước đầu của chương trình
di = [(0, 0)]
for k in s:
    x, y = di[-1]
    if k == 'L':
        x -= 1
    elif k == 'R':
        x += 1
    elif k == 'U':
        y += 1
    else:
        y -= 1
    di.append((x, y))

def cach_xa(t):
    """Từ chỗ mèo xuất phát tới chỗ của chuột sau t bước."""
    vong, le = divmod(t, len(s))
    x = c + vong * di[-1][0] + di[le][0]
    y = d + vong * di[-1][1] + di[le][1]
    return abs(x - a) + abs(y - b)

trai, phai = 1, 4 * 10 ** 9
while trai < phai:
    t = (trai + phai) // 2
    # Lượt thứ t: mèo đi được tới 2t bước, chuột ở chỗ sau t - 1 bước rồi sau t bước
    if cach_xa(t - 1) <= 2 * t or cach_xa(t) <= 2 * t:
        phai = t
    else:
        trai = t + 1
print(trai)
''', '''
Sau t lượt, mèo có thể tới bất kỳ điểm nào cách chỗ xuất phát không quá 2t bước, tính theo tổng chênh lệch hoành độ và tung độ.
Chuột chạy theo chương trình lặp lại, nên vị trí của chuột sau t bước tính được ngay: số vòng chạy trọn nhân với quãng dịch chuyển của một vòng, cộng thêm phần lẻ.
Mèo bắt được chuột trong lượt t nếu với tới được chỗ của chuột sau t - 1 bước, hoặc chỗ của chuột sau t bước.
Nếu bắt được trong t lượt thì t + 1 lượt cũng bắt được, vì mỗi lượt mèo với thêm được 2 bước mà chuột chỉ chạy thêm 1 bước. Do đó dùng chia đôi để tìm t nhỏ nhất. Kết quả có thể tới 4 tỉ nên không thể thử từng lượt.
''', ['0 0\n1 0\nR', '0 0\n7 2\nRRUL', '3 3\n0 -5\nD'], _mc, _mc2,
    an=[('0 0\n3 0\nL', 'Chuột tự chạy vào chỗ của mèo.'), ('-1 -1\n1 1\nU', 'Ở cách nhau 4 bước.')],
    lon=[('-1000000000 -1000000000\n1000000000 1000000000\nR', 'Xa nhất và chuột chạy trốn liên tục.'), (['1000000000 1000000000\n-1000000000 -1000000000\n', S(3, 1000, 'LRUD')], 'Chương trình dài nhất.'), (['5 -8\n1000000000 7\n', X(500, 'RU')], 'Chuột chạy chéo.')],
    ngoai=('t',))


def _cd(r):
    n = r.randint(2, 7)
    return '\n'.join([str(n), ' '.join(str(r.choice([1, 2, 3, 4, 5, 6, 8, 9, 10, 12])) for _ in range(n)),
                      *(f'{r.randint(1, i - 1)} {i} {r.randint(1, 9)}' for i in range(2, n + 1))])


def _cd2(t):
    (n,), nhan, *canh = dong(t)
    kc = [[0 if i == j else 10 ** 9 for j in range(n)] for i in range(n)]
    for u, v, w in canh:
        kc[u - 1][v - 1] = kc[v - 1][u - 1] = w
    for k, i, j in product(range(n), repeat=3):
        kc[i][j] = min(kc[i][j], kc[i][k] + kc[k][j])
    return max(kc[i][j] * gcd(nhan[i], nhan[j]) for i, j in combinations(range(n), 2))


bai('icpc20na-g', 5, 'Đường kính của một nhóm đỉnh trên cây', '''
Một khu rừng có N trạm quan sát nối với nhau bằng N - 1 lối mòn, từ mỗi trạm đều đi được tới mọi trạm khác. Trạm thứ i phát sóng ở mức A_i.
Hai trạm khác nhau u và v có độ bền kết nối bằng quãng đường giữa hai trạm nhân với ước chung lớn nhất của A_u và A_v. Hãy tìm độ bền kết nối lớn nhất.
Vào: dòng đầu là số N; dòng hai gồm N số A_i; N - 1 dòng tiếp theo, mỗi dòng gồm ba số U, V, D cho biết có lối mòn dài D nối trạm U với trạm V.
Ra: độ bền kết nối lớn nhất.
Giới hạn: 2 ≤ N ≤ 4000, 1 ≤ A_i ≤ 4000, 1 ≤ U, V ≤ N, 1 ≤ D ≤ 10^6.
''', '''
n = int(input())
a = [0] + list(map(int, input().split()))
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v, d = map(int, input().split())
    ke[u].append((v, d))
    ke[v].append((u, d))
# Đi khắp cây từ trạm 1, ghi thứ tự thăm và khoảng cách tới trạm 1
xa = [0] * (n + 1)
thu_tu = [0] * (n + 1)
cha = [0] * (n + 1)
tham = []
ngan = [1]
while ngan:
    u = ngan.pop()
    thu_tu[u] = len(tham)
    tham.append(u)
    for v, d in ke[u]:
        if v != cha[u]:
            cha[v] = u
            xa[v] = xa[u] + d
            ngan.append(v)
# bang[k][i]: trong 2^k trạm thăm từ thứ tự i, khoảng cách nhỏ nhất từ cha tới trạm 1
bang = [[xa[cha[u]] for u in tham]]
while 2 ** len(bang) <= n:
    truoc = bang[-1]
    nua = 2 ** (len(bang) - 1)
    bang.append([min(x, y) for x, y in zip(truoc, truoc[nua:])])

def cach(u, v):
    i, j = thu_tu[u], thu_tu[v]
    if i > j:
        i, j = j, i
    k = (j - i).bit_length() - 1
    return xa[u] + xa[v] - 2 * min(bang[k][i + 1], bang[k][j + 1 - 2 ** k])

def tim():
    nhom = [[] for _ in range(max(a) + 1)]
    for u in range(1, n + 1):
        nhom[a[u]].append(u)
    tot = 0
    for g in range(1, len(nhom)):
        p = q = dai = None
        for boi in range(g, len(nhom), g):
            for u in nhom[boi]:
                # Hai trạm xa nhau nhất của nhóm, thêm trạm u thì một đầu có thể đổi thành u
                if p is None:
                    p = q = u
                    dai = 0
                    continue
                x, y = cach(p, u), cach(q, u)
                if x > dai and x >= y:
                    q, dai = u, x
                elif y > dai:
                    p, dai = u, y
        if p is not None:
            tot = max(tot, dai * g)
    return tot

print(tim())
''', '''
Thử mọi cặp trạm thì mất N x N / 2 phép tính, mỗi phép còn phải tìm quãng đường. Hãy thử theo ước chung thay vì thử theo cặp.
Với mỗi số g, xét nhóm các trạm có A_i chia hết cho g. Tìm hai trạm xa nhau nhất trong nhóm rồi nhân quãng đường với g. Ước chung thật có thể là bội của g, nhưng khi đó sẽ được tính đúng ở số g lớn hơn, nên lấy giá trị lớn nhất là đủ.
Hai trạm xa nhau nhất của một nhóm trên cây: thêm từng trạm vào nhóm, cặp xa nhất mới chỉ có thể là cặp cũ, hoặc trạm mới cùng với một trong hai trạm của cặp cũ. Mỗi trạm chỉ cần tính hai quãng đường.
Quãng đường giữa u và v bằng khoảng cách từ mỗi trạm tới gốc cộng lại, trừ hai lần khoảng cách từ trạm tổ tiên chung gần nhất tới gốc. Lập bảng thưa trên thứ tự thăm để tìm nhanh trạm này.
''', ['2\n10 10\n1 2 10', '4\n6 5 9 4\n1 2 3\n2 3 4\n2 4 10'], _cd, _cd2,
    an=[('2\n1 1\n2 1 1', 'Nhỏ nhất có thể.'), ('3\n7 5 3\n1 2 1000000\n2 3 1000000', 'Các mức sóng nguyên tố cùng nhau.')],
    lon=[(['4000\n', R(3, 4000, 1, 4000), '\n', T(4, 4000, 0, [1, 1000000])], 'N lớn nhất, cây bất kỳ.'), (['4000\n', R(5, 4000, 1, 4000), '\n', T(6, 4000, 1, [1, 1000000])], 'Các trạm nằm trên một đường dài.'), (['4000\n', X(4000, '2520', ' '), '\n', T(7, 4000, 5, [1, 1000000])], 'Mọi mức sóng bằng nhau.')],
    ten={'A': 'dong[1]', 'U': '[x[0] for x in dong[2:]]', 'V': '[x[1] for x in dong[2:]]', 'D': '[x[2] for x in dong[2:]]'}, ngoai=('u', 'v', 'g'))


def _oc(r):
    n = r.randint(1, 4)
    abc = 'abc'
    tu = {''.join(r.choice(abc) for _ in range(r.choice([n, n, 1, 2, 3]))) for _ in range(r.randint(1, 9))}
    tu = sorted(tu, key=lambda _: r.random())
    return '\n'.join([str(n), ' '.join(str(len(r.choice(tu))) if r.random() < 0.9 else '4' for _ in range(n)), str(len(tu)), *tu])


def _oc2(t):
    _, dai, _, *tu = t.split('\n')
    dai = so(dai)

    def dien(i, dung, khoa):
        if i == len(khoa):
            return 1
        return sum(dien(i + 1, dung | {w}, khoa) for w in tu if w not in dung and w[0] == khoa[i] and len(w) == dai[i])
    return sum(dien(0, {khoa}, khoa) for khoa in tu if len(khoa) == len(dai)) % 1000000007


bai('icpc20na-h', 5, 'Quy tắc nhân, đếm theo nhóm', '''
Bạn được giao thiết kế một ô chữ gồm N từ hàng ngang. Từ hàng ngang thứ i phải có đúng W_i chữ cái. Ghép chữ cái đầu tiên của N từ hàng ngang, đọc từ trên xuống, thì được từ khóa.
Cho một từ điển có D từ khác nhau. Mọi từ hàng ngang và từ khóa đều phải có trong từ điển. N từ hàng ngang và từ khóa phải đôi một khác nhau.
Hỏi có bao nhiêu ô chữ khác nhau? Hai ô chữ khác nhau nếu có ít nhất một hàng ngang khác nhau.
Vào: dòng đầu là số N; dòng hai gồm N số W_i; dòng ba là số D; D dòng tiếp theo, mỗi dòng là một từ gồm các chữ cái thường từ a đến z.
Ra: số dư khi chia số ô chữ cho 1000000007.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ W_i ≤ 50, 1 ≤ D ≤ 5000, mỗi từ có từ 1 đến 50 chữ cái.
''', '''
from collections import Counter

n = int(input())
w = list(map(int, input().split()))
d = int(input())
tu_dien = [input() for _ in range(d)]
# co[c, k]: số từ bắt đầu bằng chữ c và có k chữ cái
co = Counter((tu[0], len(tu)) for tu in tu_dien)
tong = 0
for khoa in tu_dien:
    if len(khoa) != n:
        continue
    # Từ khóa không được dùng làm từ hàng ngang
    con = {(khoa[0], n): co[khoa[0], n] - 1}
    cach = 1
    for c, k in zip(khoa, w):
        so_tu = con.get((c, k), co[c, k])
        if so_tu <= 0:
            cach = 0
            break
        cach = cach * so_tu % 1000000007
        con[c, k] = so_tu - 1
    tong += cach
print(tong % 1000000007)
''', '''
Thử từng từ trong điển làm từ khóa. Từ khóa phải có đúng N chữ cái.
Khi đã biết từ khóa, hàng ngang thứ i phải bắt đầu bằng chữ cái thứ i của từ khóa và có W_i chữ cái. Đếm trước xem mỗi loại chữ đầu và độ dài có bao nhiêu từ.
Các hàng ngang khác loại thì chắc chắn dùng từ khác nhau. Các hàng cùng loại thì hàng đầu có K cách chọn, hàng sau còn K - 1 cách, cứ thế giảm dần. Nhân tất cả lại.
Đừng quên từ khóa cũng nằm trong từ điển, nên loại chứa từ khóa bị bớt đi một từ. Cuối cùng cộng kết quả của mọi từ khóa.
''', ['4\n6 3 5 3\n5\ninvite\nicpc\nparty\ncat\ncow', '4\n6 3 5 3\n4\ninvite\nparty\ncat\ncow', '2\n2 2\n4\naa\nab\nac\nba'], _oc, _oc2,
    an=[('1\n1\n1\na', 'Từ khóa trùng với từ hàng ngang duy nhất.'), ('1\n2\n2\na\nab', 'Chỉ có một hàng ngang.')],
    lon=[(['50\n', X(50, '50', ' '), '\n5000\n', G(3, 5000, 50, 'abcdefgh')], 'N và D lớn nhất.'), (['3\n5 4 3\n4500\n', G(4, 1500, 9, 'abcdefghijklmnopqrstuvwxyz'), '\n', G(5, 1500, 8, 'abcdefghijklmnopqrstuvwxyz'), '\n', G(6, 1500, 7, 'abcdefghijklmnopqrstuvwxyz')], 'Không có từ nào vừa hàng ngang.'), (['2\n9 9\n3003\nab\nba\naa\n', G(7, 3000, 9, 'abcde')], 'Nhiều từ cùng loại.')],
    ngoai=('K', 'i'))


@lru_cache(None)
def _f(x, y):
    if x and y:
        return _f(x - 1, y) + _f(x, y - 1)
    k = x + y
    return k if k < 2 else _f(0, k - 1) + _f(0, k - 2)


bai('icpc20na-i', 5, 'Tổ hợp và dãy Fibonacci', '''
Một bảng số vô hạn có các hàng 0, 1, 2, ... và các cột 0, 1, 2, ... Số ở hàng i, cột j gọi là F(i, j), được tính như sau:
F(0, 0) = 0, F(0, 1) = F(1, 0) = 1.
Trên hàng 0, từ cột 2 trở đi, mỗi số bằng tổng hai số đứng ngay bên trái nó. Trên cột 0, từ hàng 2 trở đi, mỗi số bằng tổng hai số đứng ngay phía trên nó.
Ở các hàng và cột còn lại, mỗi số bằng số ngay phía trên cộng số ngay bên trái: F(i, j) = F(i - 1, j) + F(i, j - 1).
Cho X và Y, hãy tính F(X, Y).
Vào: một dòng gồm hai số X và Y.
Ra: số dư khi chia F(X, Y) cho 1000000007.
Giới hạn: 1 ≤ X, Y ≤ 40000.
''', '''
CHIA = 1000000007
x, y = map(int, input().split())
n = x + y
gt = [1] * (n + 1)
for i in range(1, n + 1):
    gt[i] = gt[i - 1] * i % CHIA
nghich = [1] * (n + 1)
nghich[n] = pow(gt[n], CHIA - 2, CHIA)
for i in range(n, 0, -1):
    nghich[i - 1] = nghich[i] * i % CHIA

def tu_canh(x, y):
    """Phần do các số ở cột 0 đóng góp vào ô (x, y)."""
    tong = 0
    a, b = 0, 1
    for i in range(1, x + 1):
        a, b = b, (a + b) % CHIA
        # Số đường đi từ ô (i, 1) tới ô (x, y)
        k = x - i
        tong += a * gt[k + y - 1] % CHIA * nghich[k]
    return tong % CHIA * nghich[y - 1] % CHIA

print((tu_canh(x, y) + tu_canh(y, x)) % CHIA)
''', '''
Tính lần lượt từng ô thì mất X x Y phép tính, quá nhiều. Hãy xem mỗi số ở cạnh bảng đóng góp vào F(X, Y) bao nhiêu lần.
Mỗi số ở ô phía trong được cộng dồn sang phải và xuống dưới. Số ở hàng i, cột 0 đi vào ô (i, 1), sau đó đi sang phải hoặc xuống dưới cho tới ô (X, Y).
Số lần đóng góp bằng số đường đi từ ô (i, 1) tới ô (X, Y), là tổ hợp C(X - i + Y - 1, Y - 1). Tương tự với các số ở hàng 0.
Các số ở cạnh bảng chính là dãy Fibonacci. Vậy kết quả là tổng của X + Y tích. Tính trước giai thừa và nghịch đảo của giai thừa theo số dư để lấy tổ hợp cho nhanh.
''', ['2 2', '1 5', '4 3'], lambda r: f'{r.randint(1, 30)} {r.randint(1, 30)}', lambda t: _f(*so(t)) % 1000000007,
    an=[('1 1', 'Ô đầu tiên phía trong.'), ('30 1', 'Cột 1.')],
    lon=[('40000 40000', 'X và Y lớn nhất.'), ('40000 1', 'Chỉ X lớn nhất.'), ('1 40000', 'Chỉ Y lớn nhất.'), ('39999 23456', 'X và Y bất kỳ.')],
    ngoai=('F', 'C', 'i', 'j'))


def _hn2(t):
    (_, k), h = dong(t)

    def nuoc(h):
        # Đổ nước từng lớp: ở mỗi độ cao, đếm ô trống nằm giữa hai cột
        tong = 0
        for cao in range(min(h) + 1, max(h) + 1):
            cot = [i for i, x in enumerate(h) if x >= cao]
            tong += cot[-1] - cot[0] + 1 - len(cot)
        return tong
    tot, lop = 0, {tuple(h)}
    for _ in range(k + 1):
        tot = max(tot, *map(nuoc, lop))
        lop = {x[:i] + (x[i] + 1,) + x[i + 1:] for x in lop for i in range(len(x))}
    return tot


bai('icpc20na-j', 5, 'Tổ hợp lặp, thử mọi cách chia', '''
Một hồ chứa dài, hẹp gồm N đoạn liền nhau, đoạn thứ i có đáy cao H_i mét. Bên trái đoạn đầu tiên và bên phải đoạn cuối cùng không có gì chắn, nước chảy hết ra ngoài.
Sau cơn mưa lớn, nước đọng lại ở mỗi đoạn cho tới khi tràn được ra ngoài ở bên trái hoặc bên phải. Mỗi đoạn rộng 1 mét nên lượng nước ở một đoạn bằng mực nước trừ đi độ cao của đáy.
Bạn có K bao đất. Mỗi bao đất nâng đáy của một đoạn lên thêm 1 mét, một đoạn có thể dùng nhiều bao. Hãy đắp đất sao cho hồ giữ được nhiều nước nhất.
Vào: dòng đầu là N và K; dòng hai gồm N số H_i.
Ra: lượng nước nhiều nhất hồ giữ được.
Giới hạn: 1 ≤ N, K ≤ 8, 1 ≤ H_i ≤ 10^9.
''', '''
from itertools import combinations_with_replacement

def nuoc(h):
    # phai[i]: đáy cao nhất từ đoạn i về bên phải
    phai = h[:]
    for i in range(len(h) - 2, -1, -1):
        phai[i] = max(phai[i], phai[i + 1])
    tong = trai = 0
    for i in range(len(h)):
        trai = max(trai, h[i])
        tong += min(trai, phai[i]) - h[i]
    return tong

n, k = map(int, input().split())
h = list(map(int, input().split()))
tot = 0
for chon in combinations_with_replacement(range(n), k):
    # chon: các đoạn được đắp, đoạn nào dùng nhiều bao thì có mặt nhiều lần
    moi = h[:]
    for i in chon:
        moi[i] += 1
    tot = max(tot, nuoc(moi))
print(tot)
''', '''
Trước hết tính lượng nước khi đã biết độ cao mọi đoạn. Mực nước ở đoạn i là số nhỏ hơn trong hai số: đáy cao nhất từ đầu hồ tới đoạn i, và đáy cao nhất từ đoạn i tới cuối hồ.
Tính sẵn độ cao lớn nhất về bên phải, rồi đi một lượt từ trái sang phải là ra tổng lượng nước.
N và K rất nhỏ nên thử được mọi cách chia K bao đất. Mỗi bao chọn một đoạn, thứ tự chọn không quan trọng, một đoạn được chọn nhiều lần. Hàm combinations_with_replacement liệt kê đúng các cách như vậy.
Cứ dùng hết K bao, vì đắp cao đoạn cuối cùng không bao giờ làm mất nước. Với N = K = 8 chỉ có 6435 cách chia.
''', ['8 2\n1 4 1 2 2 4 1 2', '3 1\n5 1 4', '1 3\n7'], lambda r: f"{(n := r.randint(1, 5))} {r.randint(1, 4)}\n{' '.join(str(r.randint(1, 6)) for _ in range(n))}", _hn2,
    an=[('1 1\n1', 'Chỉ có một đoạn.'), ('3 2\n1 1 1', 'Đáy phẳng, phải đắp cả hai bên.')],
    lon=[('3 1\n1000000000 1 1000000000', 'Hồ rất sâu.'), ('8 8\n3 1 4 1 5 9 2 6', 'N và K lớn nhất.'), ('8 8\n1 1 1 1 1 1 1 1', 'Đáy phẳng.'), ('8 8\n999999997 999999990 999999995 1000000000 999999991 999999993 999999999 999999996', 'Các đáy rất cao.')],
    ngoai=('i',))


def _tg2(t):
    (n,), *diem = dong(t)

    def cheo(a, b, c):
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

    def cat(a, b, c, d):
        return cheo(a, b, c) * cheo(a, b, d) < 0 and cheo(c, d, a) * cheo(c, d, b) < 0
    # Tứ giác lồi có đúng một cách ghép hai đường chéo cắt nhau
    return sum(cat(a, b, c, d) or cat(a, c, b, d) or cat(a, d, b, c) for a, b, c, d in combinations(diem, 4))


bai('icpc20na-k', 5, 'Hình học: dấu của tích có hướng', '''
Trên cánh đồng có N bụi hoa, mỗi bụi là một điểm. Người ta muốn chọn 4 bụi hoa làm 4 đỉnh của một hàng rào hình tứ giác lồi.
Trong tứ giác lồi, mọi góc đều nhỏ hơn 180 độ. Vì vậy không được có ba đỉnh thẳng hàng, và không đỉnh nào nằm trong tam giác tạo bởi ba đỉnh kia.
Hỏi có bao nhiêu tứ giác lồi khác nhau?
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai số X_i và Y_i là tọa độ của một bụi hoa. Không có hai bụi hoa nào trùng nhau.
Ra: số tứ giác lồi.
Giới hạn: 1 ≤ N ≤ 36, -10^9 ≤ X_i, Y_i ≤ 10^9.
''', '''
from itertools import combinations

n = int(input())
diem = [tuple(map(int, input().split())) for _ in range(n)]

def dau(a, b, c):
    """1 nếu đi từ a qua b tới c thì rẽ trái, -1 nếu rẽ phải, 0 nếu thẳng hàng."""
    s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    return (s > 0) - (s < 0)

re = {}
for i, j, k in combinations(range(n), 3):
    re[i, j, k] = dau(diem[i], diem[j], diem[k])
dem = 0
for i, j, k, l in combinations(range(n), 4):
    # Tích bốn dấu là 1 khi tứ giác lồi, -1 khi có điểm nằm trong tam giác, 0 khi có ba điểm thẳng hàng
    if re[i, j, k] * re[i, j, l] * re[i, k, l] * re[j, k, l] == 1:
        dem += 1
print(dem)
''', '''
Bốn điểm tạo được nhiều nhất một tứ giác lồi. Vậy chỉ cần xét từng bộ bốn điểm xem có tạo được tứ giác lồi hay không.
Với ba điểm A, B, C, dấu của tích có hướng cho biết khi đi từ A qua B tới C thì rẽ trái, rẽ phải hay đi thẳng.
Tính dấu cho cả bốn bộ ba điểm, luôn viết các điểm theo cùng một thứ tự. Nếu có dấu bằng 0 thì có ba điểm thẳng hàng, bỏ qua.
Vẽ thử sẽ thấy: bốn điểm là đỉnh của tứ giác lồi đúng khi số dấu trừ là số chẵn, tức là tích bốn dấu bằng 1. Có khoảng 59 nghìn bộ bốn điểm, tính trước dấu của mọi bộ ba để khỏi tính lại.
''', ['7\n4 1\n3 1\n2 1\n1 1\n1 2\n1 3\n1 4', '4\n0 0\n0 2\n2 0\n2 2', '4\n0 0\n9 0\n0 9\n2 2'],
    lambda r: '\n'.join([str(n := r.randint(1, 8)), *(f'{x // 6 - 2} {x % 6 - 2}' for x in r.sample(range(36), n))]), _tg2,
    an=[('1\n0 0', 'Chỉ có một điểm.'), ('4\n-1000000000 -1000000000\n1000000000 1000000000\n-1000000000 1000000000\n1000000000 -1000000000', 'Tứ giác rộng nhất.')],
    lon=[(['36\n', L(3, 36, [-1000000000, 1000000000], [-1000000000, 1000000000])], 'N lớn nhất.'), ('36\n' + '\n'.join(f'{i} {i * i}' for i in range(36)), 'Mọi bộ bốn điểm đều được.'), ('36\n' + '\n'.join(f'{i // 6} {i % 6}' for i in range(36)), 'Các điểm nằm trên lưới, nhiều điểm thẳng hàng.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'}, ngoai=('A', 'B', 'C'))


def _vd(r):
    k = r.random()
    if k < 0.35:
        # Đường gấp khúc kín dạng bậc thang
        m = r.randint(1, 4)
        x, y = r.sample(range(1, 9), m + 1), r.sample(range(1, 9), m + 1)
        x.sort()
        y.sort()
        diem = {(x[0], y[0]), (x[-1], y[0])} | {p for i in range(m) for p in ((x[i], y[i + 1]), (x[i + 1], y[i + 1]))}
        diem ^= {(x[-1], y[0]), (x[0], y[0])} & diem if m > 1 and r.random() < 0.2 else set()
    elif k < 0.7:
        # Vài hình chữ nhật, có thể cắt nhau hoặc rời nhau
        diem = set()
        for _ in range(r.randint(1, 2)):
            (a, b), (c, d) = sorted(r.sample(range(1, 7), 2)), sorted(r.sample(range(1, 7), 2))
            diem ^= {(a, c), (a, d), (b, c), (b, d)}
        diem = diem or {(1, 1)}
    else:
        o = [(x, y) for x in range(1, 5) for y in range(1, 5)]
        diem = set(r.sample(o, r.choice([1, 2, 3, 4, 6, 8, 8])))
    diem = sorted(diem, key=lambda _: r.random())
    return '\n'.join([str(len(diem)), *(f'{x} {y}' for x, y in diem)])


def _vd2(t):
    (n,), *diem = dong(t)
    diem = [tuple(p) for p in diem]

    def di(p, ngang, qua, doan):
        # Đi tới điểm kế tiếp trên cùng hàng hoặc cùng cột, đổi hướng ở mỗi điểm
        for h in (1, -1):
            truoc = [q for q in diem if q[ngang] == p[ngang] and (q[1 - ngang] - p[1 - ngang]) * h > 0]
            if not truoc:
                continue
            q = min(truoc, key=lambda q: abs(q[1 - ngang] - p[1 - ngang]))
            moi = doan + [(p, q)]
            if q == diem[0] and len(moi) == n and not any(cat(a, b) for a, b in combinations(moi, 2)):
                return True
            if q not in qua and di(q, 1 - ngang, qua | {q}, moi):
                return True
        return False

    def cat(a, b):
        (x1, y1), (x2, y2) = sorted(a)
        (x3, y3), (x4, y4) = sorted(b)
        if (y1 == y2) == (y3 == y4):
            return False
        if y1 != y2:
            x1, y1, x2, y2, x3, y3, x4, y4 = x3, y3, x4, y4, x1, y1, x2, y2
        return x1 < x3 < x2 and min(y3, y4) < y1 < max(y3, y4)
    return 'YES' if n % 2 == 0 and di(diem[0], 1, {diem[0]}, []) else 'NO'


bai('icpc20na-l', 5, 'Ghép cặp bắt buộc và quét từ trái sang phải', '''
Trên giấy kẻ ô có N điểm. Hãy vẽ một đường gấp khúc khép kín đi qua tất cả N điểm, theo các quy tắc sau:
Đường gấp khúc gồm đúng N đoạn thẳng nằm ngang hoặc thẳng đứng. Hai đầu của mỗi đoạn là hai điểm đã cho, và đoạn không đi qua điểm nào khác.
Tại mỗi điểm, đường gấp khúc phải rẽ, tức là một đoạn nằm ngang và một đoạn thẳng đứng gặp nhau.
Ngoài các đầu nối đó, không có hai đoạn nào cắt nhau. Cả hình chỉ là một vòng kín duy nhất.
Hỏi có vẽ được không?
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai số X_i và Y_i là tọa độ của một điểm. Không có hai điểm nào trùng nhau.
Ra: YES nếu vẽ được, NO nếu không.
Giới hạn: 1 ≤ N ≤ 10000, -10^9 ≤ X_i, Y_i ≤ 10^9.
''', '''
from bisect import bisect_right, insort
from itertools import groupby

n = int(input())
diem = [tuple(map(int, input().split())) for _ in range(n)]

def ghep(ds):
    """Trên mỗi hàng, điểm thứ 1 nối điểm thứ 2, điểm thứ 3 nối điểm thứ 4, ... Trả về None nếu có hàng lẻ điểm."""
    ds.sort()
    cap = []
    for i in range(0, n - 1, 2):
        if ds[i][0] != ds[i + 1][0]:
            return None
        cap.append((ds[i][0], ds[i][1], ds[i + 1][1]))
    return cap

def mot_vong(ngang, doc):
    noi_ngang = {}
    for y, a, b in ngang:
        noi_ngang[a, y] = (b, y)
        noi_ngang[b, y] = (a, y)
    noi_doc = {}
    for x, a, b in doc:
        noi_doc[x, a] = (x, b)
        noi_doc[x, b] = (x, a)
    p = diem[0]
    dem = 0
    while True:
        p = noi_doc[noi_ngang[p]]
        dem += 2
        if p == diem[0]:
            return dem == n

def cat_nhau(ngang, doc):
    # Tại mỗi hoành độ: bỏ đoạn ngang kết thúc (0), xét đoạn đứng (1), thêm đoạn ngang bắt đầu (2)
    viec = [(b, 0, y, y) for y, a, b in ngang] + [(a, 2, y, y) for y, a, b in ngang] + [(x, 1, a, b) for x, a, b in doc]
    viec.sort()
    dang_mo = []
    for _, loai, a, b in viec:
        i = bisect_right(dang_mo, a)
        if loai == 0:
            dang_mo.pop(i - 1)
        elif loai == 2:
            insort(dang_mo, a)
        elif i < len(dang_mo) and dang_mo[i] < b:
            return True
    return False

def ve_duoc():
    if n % 2 == 1:
        return False
    ngang = ghep([(y, x) for x, y in diem])
    doc = ghep(diem[:])
    if ngang is None or doc is None:
        return False
    return mot_vong(ngang, doc) and not cat_nhau(ngang, doc)

print('YES' if ve_duoc() else 'NO')
''', '''
Mỗi điểm phải có đúng một đoạn ngang. Xét các điểm trên cùng một hàng ngang, từ trái sang phải: điểm đầu tiên chỉ có thể nối với điểm thứ hai, điểm thứ ba nối với điểm thứ tư, cứ thế tiếp tục. Trên mỗi cột cũng vậy.
Vậy chỉ có đúng một cách nối. Nếu có hàng hoặc cột chứa số lẻ điểm thì không vẽ được.
Nối xong thì kiểm tra hai điều. Thứ nhất, đi dọc theo đường gấp khúc từ một điểm, khi quay về chỗ cũ phải đi qua đủ N điểm.
Thứ hai, không có đoạn ngang nào cắt đoạn đứng. Quét từ trái sang phải, giữ danh sách tung độ của các đoạn ngang đang mở theo thứ tự. Tới một đoạn đứng thì dùng chia đôi xem có tung độ nào nằm giữa hai đầu của nó không.
''', ['6\n1 1\n1 3\n2 2\n2 3\n3 1\n3 2', '3\n1 1\n1 2\n2 1', '4\n0 0\n5 0\n5 7\n0 7'], _vd, _vd2,
    an=[('1\n0 0', 'Chỉ có một điểm.'), ('8\n1 2\n4 2\n1 3\n4 3\n2 1\n3 1\n2 4\n3 4', 'Các đoạn cắt nhau và có hai vòng.'), ('8\n1 1\n2 1\n1 2\n2 2\n5 5\n6 5\n5 6\n6 6', 'Hai vòng rời nhau.'),
        ('12\n2 0\n2 5\n4 5\n4 2\n0 2\n0 4\n6 4\n6 1\n1 1\n1 3\n5 3\n5 0', 'Có thể có đoạn cắt nhau.'), ('4\n-1000000000 -1000000000\n1000000000 -1000000000\n1000000000 1000000000\n-1000000000 1000000000', 'Hình vuông rộng nhất.')],
    lon=[(['10000\n1 0\n5000 0\n', A(5000, 1, 1, ' 2\n'), ' 2\n', A(4998, 2, 1, ' 1\n'), ' 1'], 'Đường gấp khúc hình răng lược.'), (['10000\n', A(5000, 1, 1, ' 2\n'), ' 2\n', A(5000, 1, 1, ' 1\n'), ' 1'], 'Rất nhiều vòng rời nhau.'), (['9999\n', A(9999, 1, 1, ' 1\n'), ' 1'], 'N lẻ.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'})


def _rb2(t):
    _, *hoi = dong(t)
    kq = []
    for a, b, c, d in hoi:
        lop, buoc = {(a, b, None)}, 0
        while not any((x, y) == (c, d) for x, y, _ in lop):
            lop = {(x + u, y + v, (u, v)) for x, y, h in lop for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (u, v) != h}
            buoc += 1
        kq.append(buoc)
    return kq


bai('icpc20na-m', 4, 'Tìm công thức', '''
Rô-bốt đứng ở điểm (A, B) trên một mặt phẳng trống và cần tới điểm (C, D). Mỗi bước, rô-bốt đi lên, đi xuống, sang trái hoặc sang phải đúng một đơn vị.
Do bị hỏng, rô-bốt không thể đi hai bước liên tiếp theo cùng một hướng. Ví dụ vừa sang phải xong thì bước sau không được sang phải nữa.
Hỏi rô-bốt cần ít nhất bao nhiêu bước?
Vào: dòng đầu là số T, số câu hỏi; T dòng tiếp theo, mỗi dòng gồm bốn số A, B, C, D.
Ra: gồm T dòng, mỗi dòng là số bước ít nhất.
Giới hạn: 1 ≤ T ≤ 200, -10^9 ≤ A, B, C, D ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    a, b, c, d = map(int, input().split())
    ngang = abs(a - c)
    doc = abs(b - d)
    dai = max(ngang, doc)
    # Giữa hai bước theo hướng dài phải có một bước theo hướng khác
    if (ngang - doc) % 2 == 0:
        print(2 * dai)
    else:
        print(2 * dai - 1)
''', '''
Gọi P là khoảng cách theo chiều ngang, Q là khoảng cách theo chiều dọc. Giả sử P lớn hơn hoặc bằng Q.
Rô-bốt phải đi ít nhất P bước theo chiều ngang. Giữa hai bước như vậy phải có ít nhất một bước theo hướng khác, nên cần ít nhất 2P - 1 bước.
Mỗi bước làm tổng hai khoảng cách thay đổi đúng 1 đơn vị, nên số bước phải cùng tính chẵn lẻ với P + Q.
Vậy nếu P và Q khác tính chẵn lẻ thì cần 2P - 1 bước, nếu cùng tính chẵn lẻ thì cần 2P bước. Các bước xen kẽ dùng để đi Q bước theo chiều dọc, thừa thì đi lên rồi đi xuống.
''', ['2\n1 1 3 3\n0 1 1 1', '3\n0 0 0 0\n5 5 5 2\n-1 0 1 1'], lambda r: '\n'.join([str(q := r.randint(1, 3)), *(' '.join(str(r.randint(-3, 3)) for _ in range(4)) for _ in range(q))]), _rb2,
    an=[('1\n0 0 2 0', 'Hai điểm trên cùng một đường ngang.')],
    lon=[('2\n0 1000000000 0 -1000000000\n1 -1000000000 2 1000000000', 'Hai điểm rất xa theo chiều dọc.'), ('3\n-1000000000 -1000000000 1000000000 1000000000\n1000000000 1000000000 -1000000000 0\n-1000000000 7 1000000000 8', 'Xa nhất.'), (['200\n', L(3, 200, *[[-1000000000, 1000000000]] * 4)], 'T lớn nhất.')],
    ngoai=('P', 'Q'))
