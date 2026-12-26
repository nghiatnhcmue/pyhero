"""ICPC Việt Nam 2019, vòng Quốc gia. Đề công bố ở open.kattis.com. PyHero viết lại đề, lời giải và test."""
import re
from fractions import Fraction
from functools import lru_cache
from itertools import combinations, permutations, product

from kit import A, G, I, L, R, S, X, bai, dong, so


def _vx(r):
    c, a = r.randint(1, 4), r.randint(3, 7)
    luoi = [''.join('M' if r.random() < 0.4 else '.' for _ in range(a)) for _ in range(c)]
    return '\n'.join([f'{c} {a}', 'G' + luoi[0][1:], *luoi[1:]])


def _vx2(t):
    _, *lan = t.split('\n')
    c, a = len(lan), len(lan[0])
    xe = {(i, j) for i in range(c) for j in range(a) if lan[i][j] == 'M'}
    toi = {(0, 0)}
    for giay in range(1, c * a * a + 2):
        if any(i == c - 1 for i, _ in toi):
            return giay
        sau = {(i, (j + 1) % a) for i, j in xe}
        toi = {(u, v) for i, j in toi for u, v in ((i, j), (i, (j + 1) % a), (i, (j - 1) % a), (i + 1, j), (i - 1, j))
               if u >= 0 and (u, v) not in sau and ((u, v) == (i, j) or (u, v) not in xe)}
        xe = sau
    return -1


bai('icpc19na-a', 5, 'Duyệt theo chiều rộng, đổi cách nhìn', '''
Một vòng xoay có C làn đường tròn, đánh số từ 1 ở ngoài cùng đến C ở trong cùng. Mỗi làn chia thành A ô, đánh số từ 1 đến A theo chiều kim đồng hồ, sau ô A lại là ô 1. Trên một số ô có xe máy. Mỗi giây, mọi xe máy cùng đi sang ô kế tiếp trong làn của mình theo chiều kim đồng hồ.
Bạn đang đứng ở ô 1 của làn 1 và muốn vào công viên nằm giữa vòng xoay. Mỗi giây bạn làm một trong các việc sau:
Đứng yên. Khi đó không được có xe đi vào ô bạn đang đứng trong giây này.
Sang ô bên cạnh trong cùng làn, hoặc sang ô cùng số của làn kề bên. Ô mới phải không có xe vào đầu giây, và cũng không có xe đi vào trong giây này.
Nếu đang ở làn C thì bước vào công viên, việc này luôn an toàn.
Hỏi cần ít nhất bao nhiêu giây để vào công viên?
Vào: dòng đầu là C và A; C dòng tiếp theo, mỗi dòng gồm A ký tự mô tả một làn: G là chỗ bạn đứng, M là ô có xe máy, dấu chấm là ô trống. Ký tự G luôn ở đầu dòng của làn 1.
Ra: số giây ít nhất, hoặc -1 nếu không vào được công viên.
Giới hạn: 1 ≤ C ≤ 100, 3 ≤ A ≤ 200.
''', '''
from collections import deque

def it_nhat(c, a, lan):
    # Coi như xe đứng yên. Khi đó người đứng yên lại bị lùi một ô mỗi giây
    xa = [[None] * a for _ in range(c)]
    xa[0][0] = 0
    hang = deque([(0, 0)])
    while hang:
        i, j = hang.popleft()
        if i == c - 1:
            return xa[i][j] + 1
        # u: làn mới. dau, cuoi: vị trí của ô mới so với xe, vào đầu giây và cuối giây
        for u, dau, cuoi in ((i, j, j - 1), (i, j - 1, j - 2), (i + 1, j, j - 1), (i - 1, j, j - 1)):
            if u < 0 or lan[u][dau] == 'M' or lan[u][cuoi] == 'M':
                continue
            cuoi %= a
            if xa[u][cuoi] is None:
                xa[u][cuoi] = xa[i][j] + 1
                hang.append((u, cuoi))
    return -1

c, a = map(int, input().split())
print(it_nhat(c, a, [input() for _ in range(c)]))
''', '''
Các xe luôn di chuyển nên phải nhớ cả làn, ô và thời gian, quá nhiều trạng thái. Hãy tìm cách nhìn để mọi xe đều đứng yên.
Tưởng tượng bạn quay vòng xoay ngược lại, mỗi giây một ô. Khi đó xe đứng yên, còn người đứng yên lại lùi một ô.
Với cách nhìn này: đứng yên hay đổi làn thì lùi 1 ô, đi ngược chiều kim đồng hồ thì lùi 2 ô. Đi cùng chiều với xe thì vẫn ở chỗ cũ nên không cần xét.
Bây giờ chỉ còn C x A trạng thái. Duyệt theo chiều rộng từ chỗ đứng, lần đầu tới làn C thì cộng thêm 1 giây để vào công viên. Trước mỗi bước phải kiểm tra ô mới ở cả đầu giây và cuối giây.
''', ['3 8\nG.M.....\n.....M..\nM.......', '2 4\nGM.M\nM.M.', '1 5\nG.M.M'], _vx, _vx2,
    an=[('1 3\nG..', 'Chỉ có một làn.'), ('2 3\nG.M\n...', 'Đứng yên thì bị xe đụng.'), ('3 6\nG.....\nMMMMMM\n......', 'Làn giữa kín xe.')],
    lon=[(['100 200\nG', S(3, 199, '......M'), '\n', G(4, 99, 200, '......M')], 'C và A lớn nhất.'), (['100 200\nG', S(5, 199, '..M'), '\n', G(6, 99, 200, '..M')], 'Đường rất đông xe.'), (['100 200\nG', X(199, '.'), '\n', X(98, '.' * 100 + 'M' * 100, '\n'), '\n', 'M' * 199 + '.'], 'Phải đi vòng rất xa.')])


def _cb2(t):
    (a, b, c, _), *hat = dong(t)

    def day(ds, x, dai):
        truoc = max((y for y in ds if y < x), default=0)
        return (dai if x == max(ds) else x) - truoc
    tt = [day([h[0] for h in hat], x, a) * day([h[1] for h in hat if h[0] == x], y, b) * day([h[2] for h in hat if h[:2] == [x, y]], z, c) for x, y, z in hat]
    return f'{max(tt)} {min(tt)}'


bai('icpc19na-b', 5, 'Sắp xếp rồi chia nhóm nhiều tầng', '''
Một chiếc bánh hình hộp dài A, rộng B, cao C gồm các khối lập phương cạnh 1. Mỗi khối có tọa độ (x, y, z) với x từ 1 đến A, y từ 1 đến B, z từ 1 đến C. Có M khối chứa hạt dẻ, mỗi khối nhiều nhất một hạt.
Người thợ cắt bánh thành M miếng hình hộp, mỗi miếng có đúng một hạt dẻ, qua ba lượt:
Lượt 1: lấy các giá trị x khác nhau của các hạt. Với mỗi giá trị, trừ giá trị lớn nhất, cắt bánh ngay sau lớp x đó. Bánh thành các khúc.
Lượt 2: với từng khúc, làm giống như vậy theo giá trị y của các hạt trong khúc. Mỗi khúc thành các thanh.
Lượt 3: với từng thanh, làm giống như vậy theo giá trị z của các hạt trong thanh. Mỗi thanh thành các miếng.
Hãy tính thể tích của miếng lớn nhất và của miếng nhỏ nhất.
Vào: dòng đầu là A, B, C và M; M dòng tiếp theo, mỗi dòng gồm ba số X, Y, Z là tọa độ của một khối có hạt dẻ.
Ra: hai số là thể tích của miếng lớn nhất và của miếng nhỏ nhất.
Giới hạn: 1 ≤ A, B, C ≤ 10^6, 1 ≤ M ≤ 10000, 1 ≤ X ≤ A, 1 ≤ Y ≤ B, 1 ≤ Z ≤ C.
''', '''
from itertools import groupby

def do_day(moc, dai):
    """Độ dày từng phần khi cắt sau mỗi mốc, trừ mốc cuối cùng."""
    moc = [0] + moc[:-1] + [dai]
    return [sau - truoc for truoc, sau in zip(moc, moc[1:])]

def chia_nhom(hat, truc):
    return [list(nhom) for _, nhom in groupby(hat, key=lambda h: h[truc])]

a, b, c, m = map(int, input().split())
hat = sorted(list(map(int, input().split())) for _ in range(m))
the_tich = []
cac_khuc = chia_nhom(hat, 0)
for day_x, khuc in zip(do_day([k[0][0] for k in cac_khuc], a), cac_khuc):
    cac_thanh = chia_nhom(khuc, 1)
    for day_y, thanh in zip(do_day([t[0][1] for t in cac_thanh], b), cac_thanh):
        for day_z in do_day([h[2] for h in thanh], c):
            the_tich.append(day_x * day_y * day_z)
print(max(the_tich), min(the_tich))
''', '''
Sắp xếp các hạt theo x, nếu bằng nhau thì theo y, rồi theo z. Python so sánh hai danh sách đúng theo thứ tự này.
Sau khi sắp xếp, các hạt cùng khúc nằm liền nhau, trong mỗi khúc các hạt cùng thanh cũng nằm liền nhau. Dùng groupby để tách nhóm.
Viết một hàm tính độ dày: có các mốc tăng dần và độ dài tổng cộng, phần thứ nhất dày bằng mốc đầu, các phần giữa bằng hiệu hai mốc liền nhau, phần cuối kéo dài tới hết bánh.
Dùng lại hàm đó cho cả ba lượt cắt. Thể tích của mỗi miếng là tích ba độ dày. Cách cắt này cho thấy lúc nào cũng chia được bánh để mỗi miếng có đúng một hạt.
''', ['5 5 5 3\n2 1 1\n2 4 4\n5 5 5', '4 3 2 1\n2 2 2', '3 3 6 4\n1 1 2\n1 1 5\n3 2 1\n1 3 3'],
    lambda r: '\n'.join([f'{(a := r.randint(1, 5))} {(b := r.randint(1, 4))} {(c := r.randint(1, 4))} {(m := r.randint(1, min(a * b * c, 7)))}',
                         *(f'{x} {y} {z}' for x, y, z in r.sample(list(product(range(1, a + 1), range(1, b + 1), range(1, c + 1))), m))]), _cb2,
    an=[('1 1 1 1\n1 1 1', 'Bánh nhỏ nhất.'), ('1000000 1000000 1000000 2\n1 1 1\n1000000 1000000 1000000', 'Bánh lớn nhất.')],
    lon=[(['1000000 1000000 1000000 10000\n', I(3, 10000, 7, 99, [1, 1000000], [1, 1000000])], 'M lớn nhất, mỗi khúc một hạt.'), (['30000 900000 1000000 10000\n5 ', A(4000, 1, 220, ' 7\n5 '), ' 7\n6 9 ', A(4000, 3, 240, '\n6 9 '), '\n', I(4, 2000, 7, 11, [1, 900000], [1, 1000000])], 'Có khúc rất nhiều hạt.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]', 'Z': '[x[2] for x in dong[1:]]'})


def _kt(r):
    kt = [r.randint(1, 4) for _ in range(3)]
    mieng = [[1, 1, 1, *kt]]
    for _ in range(r.randint(0, 4)):
        m = r.choice(mieng)
        truc = r.randrange(3)
        if m[truc] < m[truc + 3]:
            cho = r.randint(m[truc], m[truc + 3] - 1)
            mieng.remove(m)
            mieng += [m[:truc + 3] + [cho] + m[truc + 4:], m[:truc] + [cho + 1] + m[truc + 1:]]
    hat = [[r.randint(m[i], m[i + 3]) for i in range(3)] for m in mieng]
    kieu = r.random()
    if kieu < 0.35:
        m = r.choice(mieng)
        m[r.randrange(6)] = r.randint(1, 5)
    elif kieu < 0.45:
        i, j = r.randrange(len(hat)), r.randrange(len(hat))
        hat[i], hat[j] = hat[j], hat[i]
    elif kieu < 0.6 and len(mieng) > 1:
        # Thay một miếng bằng miếng khác cùng thể tích để tổng vẫn đúng
        i, j = r.sample(range(len(mieng)), 2)
        mieng[i] = mieng[j][:]
        hat[i] = [r.randint(mieng[i][k], mieng[i][k + 3]) for k in range(3)]
    return '\n'.join([f"{' '.join(map(str, kt))} {len(mieng)}", *(' '.join(map(str, h + m)) for h, m in zip(hat, mieng))])


def _kt2(t):
    (a, b, c, _), *ds = dong(t)
    dem = dict.fromkeys(product(range(1, a + 1), range(1, b + 1), range(1, c + 1)), 0)
    for x, y, z, x1, y1, z1, x2, y2, z2 in ds:
        khoi = set(product(range(x1, x2 + 1), range(y1, y2 + 1), range(z1, z2 + 1)))
        if (x, y, z) not in khoi or not khoi <= dem.keys():
            return 'NO'
        for o in khoi:
            dem[o] += 1
    return 'YES' if set(dem.values()) == {1} else 'NO'


def _lat(n, k):
    # Bánh 10^6 x 10^6 x 10^6 cắt thành n x k cột đều nhau
    x, y = 10 ** 6 // n, 10 ** 6 // k
    return [[i * x + 3, j * y + 4, 5, i * x + 1, j * y + 1, 1, (i + 1) * x, (j + 1) * y, 10 ** 6] for i in range(n) for j in range(k)]


def _bang(ds):
    return f'1000000 1000000 1000000 {len(ds)}\n' + '\n'.join(' '.join(map(str, x)) for x in ds)


bai('icpc19na-c', 5, 'Hình hộp cắt nhau, kiểm tra đủ điều kiện', '''
Một chiếc bánh hình hộp dài A, rộng B, cao C gồm các khối lập phương cạnh 1. Mỗi khối có tọa độ (x, y, z) với x từ 1 đến A, y từ 1 đến B, z từ 1 đến C. Có M khối chứa hạt dẻ.
Một người thợ nộp cách chia bánh thành M miếng hình hộp. Mỗi miếng được cho bằng khối có tọa độ nhỏ nhất và khối có tọa độ lớn nhất của miếng. Cách chia đúng phải thỏa mãn tất cả các điều kiện sau:
Miếng thứ i chứa hạt dẻ thứ i.
Mọi miếng đều nằm trọn trong chiếc bánh.
Hai miếng khác nhau không có khối nào chung.
Mọi khối của chiếc bánh đều thuộc một miếng nào đó.
Hãy kiểm tra xem cách chia có đúng không.
Vào: dòng đầu là A, B, C và M; M dòng tiếp theo, dòng thứ i gồm 9 số: ba số đầu là tọa độ của hạt dẻ thứ i, ba số tiếp theo là tọa độ nhỏ nhất của miếng thứ i, ba số cuối là tọa độ lớn nhất của miếng thứ i. Người thợ có thể ghi nhầm nên ba số cuối có thể nhỏ hơn ba số ở giữa. Mọi tọa độ đều từ 1 đến 10^6.
Ra: YES nếu cách chia đúng, NO nếu sai.
Giới hạn: 1 ≤ A, B, C ≤ 10^6, 1 ≤ M ≤ 300.
''', '''
def dung(kich_thuoc, m):
    can = kich_thuoc[0] * kich_thuoc[1] * kich_thuoc[2]
    mieng = []
    for _ in range(m):
        ds = list(map(int, input().split()))
        the_tich = 1
        for hat, dau, cuoi, dai in zip(ds, ds[3:], ds[6:], kich_thuoc):
            if not dau <= hat <= cuoi <= dai:
                return False
            the_tich *= cuoi - dau + 1
        can -= the_tich
        mieng.append(ds[3:])
    if can != 0:
        return False
    for i in range(m):
        x1, y1, z1, x2, y2, z2 = mieng[i]
        for a1, b1, c1, a2, b2, c2 in mieng[:i]:
            # Hai miếng chung khối khi chung nhau ở cả ba chiều
            if x1 <= a2 and a1 <= x2 and y1 <= b2 and b1 <= y2 and z1 <= c2 and c1 <= z2:
                return False
    return True

*kich_thuoc, m = map(int, input().split())
print('YES' if dung(kich_thuoc, m) else 'NO')
''', '''
Điều kiện 1 và 2 kiểm tra riêng từng miếng: ở mỗi chiều, tọa độ của hạt phải nằm giữa hai đầu của miếng, và đầu lớn không vượt quá kích thước bánh.
Điều kiện 4 không cần xét từng khối. Nếu các miếng không chung nhau thì chúng phủ kín bánh đúng khi tổng thể tích bằng thể tích chiếc bánh.
Hai miếng có khối chung khi ở cả ba chiều, hai đoạn tọa độ đều có phần chung. Hai đoạn có phần chung khi đầu nhỏ của đoạn này không vượt quá đầu lớn của đoạn kia, và ngược lại.
Với M không quá 300 thì chỉ có khoảng 45 nghìn cặp miếng, xét hết được.
''', ['5 5 5 2\n1 1 1 1 1 1 2 5 5\n4 4 4 3 1 1 5 5 5', '5 5 5 1\n3 3 3 1 1 1 5 5 6', '2 2 1 2\n1 1 1 1 1 1 2 1 1\n2 1 1 2 1 1 2 2 1'], _kt, _kt2,
    an=[('1 1 1 1\n1 1 1 1 1 1 1 1 1', 'Bánh chỉ có một khối.'), ('3 1 1 2\n1 1 1 1 1 1 1 1 1\n3 1 1 3 1 1 3 1 1', 'Còn thừa một khối.'), ('2 1 1 1\n1 1 1 2 1 1 1 1 1', 'Ghi ngược hai đầu của miếng.')],
    lon=[(_bang(_lat(20, 15)), 'M lớn nhất, cách chia đúng.'), (_bang(_lat(20, 15)[:-1] + [_lat(20, 15)[0]]), 'Hai miếng trùng nhau, tổng thể tích vẫn đúng.'), (_bang(_lat(1, 1)), 'Một miếng là cả chiếc bánh.')],
    ten={'A': 'dong[0][0]', 'B': 'dong[0][1]', 'C': 'dong[0][2]'})


def _tb(r):
    h, c = r.randint(1, 3), r.randint(1, 5)
    return '\n'.join([f'{h} {c} {r.randint(1, 5)}', *(''.join(r.choice('...LR??X') for _ in range(c)) for _ in range(h)), ' '.join(str(r.randint(1, 9)) for _ in range(c))])


def _tb2(t):
    dau, *khoi, diem = t.split('\n')
    (h, c, k), diem = so(dau), so(diem)

    @lru_cache(None)
    def roi(con, i, j, qua):
        if con == 0:
            return 0
        if i == h:
            return diem[j] + roi(con - 1, 0, j, ())
        if not 0 <= j < c or j in qua or khoi[i][j] == 'X':
            return 0
        if khoi[i][j] == '.':
            return roi(con, i + 1, j, ())
        return max(roi(con, i, j + b, qua + (j,)) for b in {'L': (-1,), 'R': (1,), '?': (-1, 1)}[khoi[i][j]])
    return max(roi(k, 0, j, ()) for j in range(c))


bai('icpc19na-d', 5, 'Nhân ma trận kiểu lớn nhất và cộng', '''
Một máy trò chơi là lưới ô vuông đặt thẳng đứng, gồm K khối giống hệt nhau xếp chồng lên nhau. Mỗi khối có H hàng và C cột, bên dưới là một hàng gồm C ô ghi điểm. Các ô trong H hàng thuộc các loại sau:
Dấu chấm là ô trống, bóng rơi thẳng xuống ô bên dưới.
Chữ X là vật cản, bóng chạm vào là hết lượt chơi.
Chữ L là băng chuyền đẩy bóng sang ô bên trái, chữ R là băng chuyền đẩy bóng sang ô bên phải.
Dấu ? là băng chuyền chưa chọn hướng. Trước khi chơi, bạn chọn cho mỗi băng chuyền này đẩy sang trái hoặc sang phải. Hai băng chuyền ở cùng một chỗ của hai khối vẫn có thể chọn khác nhau.
Lượt chơi cũng kết thúc nếu bóng bị đẩy ra ngoài lưới, hoặc bị đẩy qua đẩy lại mãi trong một hàng. Mỗi khi bóng rơi qua một ô điểm, bạn được cộng số điểm của ô đó, rồi bóng rơi tiếp vào khối bên dưới ở cùng cột.
Bạn thả bóng vào một cột tùy ý ở trên cùng. Hỏi được nhiều nhất bao nhiêu điểm?
Vào: dòng đầu là H, C và K; H dòng tiếp theo, mỗi dòng gồm C ký tự; dòng cuối gồm C số A_i là điểm của các ô điểm.
Ra: số điểm nhiều nhất.
Giới hạn: 1 ≤ H ≤ 50, 1 ≤ C ≤ 20, 1 ≤ K ≤ 10^9, 1 ≤ A_i ≤ 10^9.
''', '''
h, c, k = map(int, input().split())
khoi = [input() for _ in range(h)]
a = list(map(int, input().split()))
KHONG = -10 ** 30

def qua_hang(hang, cot):
    """Các cột mà bóng có thể rơi xuống hàng dưới, nếu vào hàng này ở cột cot."""
    toi = set()
    for chu, buoc in (('L', -1), ('R', 1)):
        j = cot
        while 0 <= j < c and hang[j] in (chu, '?'):
            j += buoc
        if 0 <= j < c and hang[j] == '.':
            toi.add(j)
    return toi

# bang[i][j]: điểm nhiều nhất khi đi từ cột i tới cột j. Cột c nghĩa là đã hết lượt chơi
bang = []
for i in range(c):
    toi = {i}
    for hang in khoi:
        toi = {j for cot in toi for j in qua_hang(hang, cot)}
    bang.append([a[j] if j in toi else KHONG for j in range(c)] + [0])
bang.append([KHONG] * c + [0])

def nhan(x, y):
    cot = list(zip(*y))
    return [[max(p + q for p, q in zip(hang, d)) for d in cot] for hang in x]

diem = [[0] for _ in range(c + 1)]
while k > 0:
    if k % 2 == 1:
        diem = nhan(bang, diem)
    bang = nhan(bang, bang)
    k //= 2
print(max(diem)[0])
''', '''
Trước hết chỉ xét một khối. Với mỗi cột thả bóng, tìm mọi cột mà bóng có thể rơi ra ở dưới cùng, bằng cách đi lần lượt từng hàng.
Trong một hàng, bóng gặp dấu ? thì chọn trái hoặc phải. Đã sang trái thì cứ sang trái tiếp cho tới khi gặp ô trống. Gặp băng chuyền đẩy ngược lại thì bóng kẹt mãi, coi như hết lượt.
Có K khối giống nhau, K rất lớn. Lập bảng: đi từ cột i tới cột j qua một khối được nhiều nhất bao nhiêu điểm. Ghép hai bảng để được bảng cho 2 khối: thử mọi cột ở giữa, cộng điểm và lấy số lớn nhất.
Cứ ghép đôi như vậy được bảng cho 1, 2, 4, 8, ... khối, nên chỉ cần khoảng 30 lần. Bóng có thể kết thúc sớm, vì vậy thêm một cột nghĩa là hết lượt, từ đó không được cộng điểm nữa.
''', ['2 5 2\nL..?.\n.X...\n50 60 7 90 8', '2 3 100\nX..\n.?.\n20 500 1', '1 3 5\nXRL\n4 5 6'], _tb, _tb2,
    an=[('1 1 1\n.\n1', 'Lưới nhỏ nhất.'), ('1 1 3\nX\n5', 'Bóng chạm vật cản ngay.'), ('1 4 2\n?LR?\n1 2 3 4', 'Bóng luôn ra ngoài hoặc bị kẹt.')],
    lon=[(['50 20 1000000000\n', G(3, 50, 20, '........LR?'), '\n', R(4, 20, 1, 1000000000)], 'Mọi số đều lớn nhất.'), (['50 20 999999999\n', X(50, '.' * 20, '\n'), '\n', X(20, '1000000000', ' ')], 'Lưới không có vật cản.'), (['50 20 123456789\n', G(5, 50, 20, '..........?LRX'), '\n', R(6, 20, 1, 100)], 'Có nhiều vật cản.')],
    ten={'A': 'dong[-1]'})


def _xs2(t):
    g, k, p = t.split('\n')
    p = Fraction(int(p), 10)
    dai = max(len(g), len(k)) - 1
    # x[s] = hang[s][None] + tổng các hang[s][s2] * x[s2], với s là các lần tung gần nhất
    hang, cho = {}, ['']
    while cho:
        s = cho.pop()
        if s in hang:
            continue
        hang[s] = {None: Fraction(0)}
        for mat, xs in (('H', p), ('T', 1 - p)):
            moi = s + mat
            if moi.endswith(g) or moi.endswith(k):
                hang[s][None] += xs * (moi.endswith(g) and not moi.endswith(k))
                continue
            moi = moi[max(0, len(moi) - dai):]
            hang[s][moi] = hang[s].get(moi, 0) + xs
            cho.append(moi)
    for s in sorted(hang, reverse=True):
        rieng = 1 - hang[s].pop(s, 0)
        hang[s] = {x: v / rieng for x, v in hang[s].items()}
        for h in hang.values():
            if h is not hang[s] and s in h:
                he_so = h.pop(s)
                for x, v in hang[s].items():
                    h[x] = h.get(x, 0) + he_so * v
    return f"{hang[''][None].numerator} {hang[''][None].denominator}"


bai('icpc19na-e', 5, 'Xác suất, giải hệ phương trình', '''
Hai bạn An và Bình chơi tung đồng xu. An chọn chuỗi G, Bình chọn chuỗi K. Hai chuỗi chỉ gồm chữ H là mặt ngửa và chữ T là mặt sấp.
Một đồng xu được tung liên tục. Mỗi lần tung, xác suất ra mặt ngửa là P/10. Các kết quả được viết nối tiếp nhau thành một hàng. Trò chơi dừng ngay khi có ít nhất một trong hai chuỗi xuất hiện trong hàng đó, dưới dạng các chữ liền nhau.
Nếu chỉ có chuỗi G xuất hiện thì An thắng. Nếu chỉ có chuỗi K xuất hiện thì Bình thắng. Nếu cả hai xuất hiện cùng lúc thì hòa.
Hãy tính xác suất An thắng.
Vào: dòng đầu là chuỗi G; dòng hai là chuỗi K; dòng ba là số nguyên P.
Ra: hai số nguyên X và Y, trong đó X/Y là phân số tối giản bằng xác suất An thắng. Nếu xác suất bằng 0 thì in ra 0 1.
Giới hạn: mỗi chuỗi có từ 1 tới 10 ký tự, 1 ≤ P ≤ 9.
''', '''
from fractions import Fraction

g = input()
k = input()
ngua = Fraction(int(input()), 10)
# Trạng thái: phần cuối dài nhất của hàng mà trùng với phần đầu của G hoặc của K
phan_dau = {chuoi[:i] for chuoi in (g, k) for i in range(len(chuoi) + 1)}
dang_choi = sorted(s for s in phan_dau if not s.endswith(g) and not s.endswith(k))

def tiep(s, mat):
    s += mat
    while s not in phan_dau:
        s = s[1:]
    return s

def lap_he():
    """Mỗi trạng thái một phương trình: các hệ số, cuối cùng là vế phải."""
    he = []
    for s in dang_choi:
        dong = [Fraction(0)] * len(dang_choi) + [Fraction(0)]
        dong[dang_choi.index(s)] += 1
        for mat, xac_suat in (('H', ngua), ('T', 1 - ngua)):
            moi = tiep(s, mat)
            if moi in dang_choi:
                dong[dang_choi.index(moi)] -= xac_suat
            elif not moi.endswith(k):
                dong[-1] += xac_suat
        he.append(dong)
    return he

he = lap_he()
for i in range(len(he)):
    chia = he[i][i]
    he[i] = [x / chia for x in he[i]]
    for j in range(len(he)):
        if j != i:
            lan = he[j][i]
            he[j] = [x - lan * y for x, y in zip(he[j], he[i])]
# Lúc bắt đầu, hàng còn rỗng nên là trạng thái đầu tiên
print(he[0][-1].numerator, he[0][-1].denominator)
''', '''
Không cần nhớ cả hàng kết quả. Chỉ cần nhớ phần cuối dài nhất của hàng đang trùng với phần đầu của G hoặc của K, vì chỉ phần đó mới giúp chuỗi xuất hiện.
Có nhiều nhất khoảng 20 trạng thái. Từ mỗi trạng thái, tung ra H hoặc T thì sang trạng thái nào? Thêm chữ mới vào cuối, rồi bỏ dần chữ đầu cho tới khi trùng với một phần đầu.
Gọi x(s) là xác suất An thắng khi đang ở trạng thái s. Khi đó x(s) = P/10 nhân x(trạng thái sau khi ra H) cộng với (1 - P/10) nhân x(trạng thái sau khi ra T). An đã thắng thì x bằng 1, Bình thắng hoặc hòa thì x bằng 0.
Đó là một hệ phương trình bậc nhất. Khử lần lượt từng ẩn. Dùng kiểu Fraction để kết quả chính xác tuyệt đối, Python cũng tự rút gọn phân số.
''', ['H\nT\n3', 'HH\nTH\n5', 'HT\nHTT\n5', 'TH\nH\n5'], lambda r: '\n'.join([*(''.join(r.choice('HT') for _ in range(r.choice([1, 2, 2, 3, 3, 4]))) for _ in range(2)), str(r.randint(1, 9))]), _xs2,
    an=[('H\nH\n1', 'Hai chuỗi giống nhau thì luôn hòa.'), ('HTH\nTHT\n9', 'Xác suất ra mặt ngửa rất lớn.'), ('T\nHHT\n4', 'Chuỗi của An nằm trong chuỗi của Bình.')],
    lon=[('HTHTHTHTHT\nTTHTHHTHTH\n7', 'Hai chuỗi dài nhất.'), ('HHHHHHHHHH\nTTTTTTTTTT\n5', 'Mỗi chuỗi chỉ có một mặt.'), ('HHTHHTHHTH\nHTHHTHHTHH\n3', 'Hai chuỗi rất giống nhau.')],
    ten={'P': 'dong[2]'})


def _tn(r):
    n = [r.randint(1, 5) for _ in range(3)]
    so_dep = [3, 4, 5, 6, 8, 9, 10, 12, 13, 15]
    return '\n'.join([' '.join(map(str, n)), *(' '.join(str(r.choice(so_dep)) for _ in range(k)) for k in n)])


def _tn2(t):
    _, a, b, c = dong(t)
    return sum(x * x + y * y == z * z for x, y, z in product(a, b, c))


bai('icpc19na-f', 5, 'Sinh các bộ ba Pitago', '''
Có ba hộp que tính: hộp đỏ có N que, hộp xanh có M que, hộp vàng có K que. Biết độ dài từng que.
Lấy ở mỗi hộp một que sao cho ba que xếp được thành tam giác vuông, trong đó que vàng là cạnh dài nhất. Hỏi có bao nhiêu cách lấy? Hai que khác nhau thì được coi là khác nhau, kể cả khi dài bằng nhau.
Vào: dòng đầu là N, M và K; dòng hai gồm N số A_i là độ dài các que đỏ; dòng ba gồm M số B_i là độ dài các que xanh; dòng bốn gồm K số C_i là độ dài các que vàng.
Ra: số cách lấy.
Giới hạn: 1 ≤ N, M, K ≤ 20000, 1 ≤ A_i, B_i, C_i ≤ 100000.
''', '''
from math import gcd

DAI = 100000

def dem_que():
    dem = [0] * (DAI + 1)
    for x in map(int, input().split()):
        dem[x] += 1
    return dem

def dem_cach(do, xanh, vang):
    tong = 0
    for p in range(2, 317):
        # p và q khác tính chẵn lẻ, không có ước chung: cho mỗi bộ ba Pitago gốc đúng một lần
        for q in range(1 + p % 2, p, 2):
            c = p * p + q * q
            if c > DAI:
                break
            if gcd(p, q) > 1:
                continue
            a = p * p - q * q
            b = 2 * p * q
            for k in range(1, DAI // c + 1):
                if vang[k * c]:
                    tong += vang[k * c] * (do[k * a] * xanh[k * b] + do[k * b] * xanh[k * a])
    return tong

n, m, k = map(int, input().split())
do = dem_que()
xanh = dem_que()
vang = dem_que()
print(dem_cach(do, xanh, vang))
''', '''
Thử mọi bộ ba que thì có tới 20000^3 cách. Hãy đếm trước số que của từng độ dài, rồi chỉ xét các bộ ba độ dài tạo thành tam giác vuông.
Theo định lý Pitago, cần A^2 + B^2 = C^2. Các bộ ba số nguyên như vậy có công thức để sinh ra hết.
Lấy hai số p > q > 0 không có ước chung, một số chẵn một số lẻ. Khi đó p^2 - q^2, 2pq, p^2 + q^2 là một bộ ba gốc. Nhân cả ba số với 1, 2, 3, ... thì được mọi bộ ba khác, mỗi bộ đúng một lần.
Với cạnh dài nhất không quá 100000 thì chỉ có khoảng 160000 bộ ba. Mỗi bộ cộng thêm tích số que của ba độ dài, nhớ xét cả trường hợp đổi chỗ que đỏ và que xanh.
''', ['3 2 3\n3 4 5\n4 3\n5 5 3', '2 2 1\n6 8\n8 15\n10'], _tn, _tn2,
    an=[('1 1 1\n1\n1\n1', 'Không tạo được tam giác vuông.'), ('1 1 1\n60000\n80000\n100000', 'Cạnh dài nhất có thể.'), ('1 1 1\n100000\n100000\n100000', 'Ba que dài nhất.')],
    lon=[(['20000 20000 20000\n', R(3, 20000, 1, 100000), '\n', R(4, 20000, 1, 100000), '\n', R(5, 20000, 1, 100000)], 'N, M, K lớn nhất.'), (['20000 20000 20000\n', X(20000, '3', ' '), '\n', X(20000, '4', ' '), '\n', X(20000, '5', ' ')], 'Nhiều cách nhất.'), (['20000 20000 20000\n', R(6, 20000, 1, 60), '\n', R(7, 20000, 1, 60), '\n', R(8, 20000, 1, 60)], 'Nhiều que dài bằng nhau.')],
    ten={'A': 'dong[1]', 'B': 'dong[2]', 'C': 'dong[3]'}, ngoai=('p', 'q'))


def _ct(r):
    return f"{(n := r.randint(1, 7))}\n{' '.join(str(r.randint(-8, 8)) for _ in range(n))}"


def _ct2(t):
    _, x = dong(t)
    xa = max(1, max(map(abs, x)))
    return min(sum(min(abs(a), abs(a - p) + abs(q), abs(a - q) + abs(p)) for a in x) for p, q in combinations(range(-xa, xa + 1), 2))


bai('icpc19na-g', 5, 'Trung vị và tổng cộng dồn', '''
Trên một con đường thẳng dài vô tận, trường học ở điểm 0. Có N bạn, bạn thứ i đang ở điểm X_i. Mọi bạn đều muốn tới trường, mỗi giây đi được 1 đơn vị độ dài.
Người ta đặt hai cổng dịch chuyển ở hai điểm nguyên tùy chọn trên đường. Bước vào cổng này thì ra ngay ở cổng kia, không mất thời gian. Mỗi bạn có thể dùng hoặc không dùng cổng, sao cho tới trường sớm nhất.
Hãy chọn chỗ đặt hai cổng để tổng thời gian đi của N bạn nhỏ nhất.
Vào: dòng đầu là số N; dòng hai gồm N số X_i.
Ra: tổng thời gian nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 20000, -10^9 ≤ X_i ≤ 10^9.
''', '''
from itertools import accumulate

def bot_duoc(xa):
    """xa: khoảng cách tới trường của các bạn ở một phía. Trả về số giây bớt được nhiều nhất."""
    xa.sort()
    n = len(xa)
    cong = [0, *accumulate(xa)]
    tot = 0
    for i in range(n):
        # Các bạn từ thứ i trở đi dùng cổng, cổng đặt ở chỗ bạn đứng giữa nhóm
        giua = (i + n) // 2
        ben_xa = cong[n] - cong[giua] - xa[giua] * (n - giua)
        ben_gan = xa[giua] * (giua - i) - (cong[giua] - cong[i])
        tot = max(tot, cong[n] - cong[i] - ben_xa - ben_gan)
    return tot

n = int(input())
x = list(map(int, input().split()))
phai = [a for a in x if a > 0]
trai = [-a for a in x if a < 0]
print(sum(phai) + sum(trai) - max(bot_duoc(phai), bot_duoc(trai)))
''', '''
Nên đặt một cổng ngay tại trường. Nếu cổng đó ở chỗ khác thì ra khỏi cổng vẫn phải đi tiếp, không thể tốt hơn.
Cổng còn lại đặt ở bên trái hoặc bên phải của trường. Đặt ở bên phải thì chỉ giúp được các bạn ở bên phải, nên xét riêng hai phía.
Xét một phía, sắp xếp theo khoảng cách. Các bạn ở gần trường thì đi thẳng, các bạn ở xa thì dùng cổng. Thử mọi cách chia: từ bạn thứ i trở đi dùng cổng.
Với nhóm dùng cổng, tổng quãng đường tới cổng nhỏ nhất khi cổng đặt ở bạn đứng giữa nhóm. Dùng tổng cộng dồn để tính tổng quãng đường của mỗi cách chia mà không phải cộng lại từ đầu.
''', ['4\n7 8 9 12', '5\n-3 10 -11 11 1', '3\n0 2 -2'], _ct, _ct2,
    an=[('1\n0', 'Đã ở trường.'), ('1\n-7', 'Chỉ có một bạn, ở bên trái.'), ('6\n1 1 1 -5 -5 8', 'Hai phía đều có người.')],
    lon=[(['20000\n', R(3, 20000, -1000000000, 1000000000)], 'N lớn nhất.'), (['20000\n', X(9999, '1000000000', ' '), ' ', X(10001, '-1000000000', ' ')], 'Hai nhóm ở rất xa.'), (['20000\n', A(20000, 1, 7)], 'Mọi người đều ở bên phải.')])


def _hc2(t):
    n = int(t)
    if n == 1:
        return 10
    dem = {d: 1 for d in range(1, 10)}
    for i in range(1, n):
        moi = {}
        for s, k in dem.items():
            for d in range(10):
                x = s - d if i % 2 else s + d
                moi[x] = moi.get(x, 0) + k
        dem = moi
    return sum(k * k for k in dem.values()) % 998244353


bai('icpc19na-h', 5, 'Đại lượng không đổi, bao hàm và loại trừ', '''
Xét các số có đúng N chữ số và không bắt đầu bằng chữ số 0. Riêng khi N = 1 thì số 0 cũng được tính.
Mỗi lần biến đổi, bạn chọn hai chữ số đứng cạnh nhau, rồi cùng cộng 1 vào cả hai hoặc cùng trừ 1 ở cả hai. Không được cộng vào chữ số 9, không được trừ ở chữ số 0, và không được làm cho chữ số đầu tiên thành 0.
Hai số X và Y gọi là bạn thân nếu biến đổi X nhiều lần thì được Y. Mỗi số cũng là bạn thân của chính nó. Ví dụ 666 và 875 là bạn thân, vì 666 thành 776, thành 886, rồi thành 875.
Hãy đếm số cặp (X, Y) là bạn thân. Cặp (X, Y) và cặp (Y, X) được coi là khác nhau nếu X khác Y.
Vào: một dòng là số N.
Ra: số dư khi chia số cặp cho 998244353.
Giới hạn: 1 ≤ N ≤ 10000.
''', '''
CHIA = 998244353
n = int(input())
lon = 11 * n
gt = [1] * (lon + 1)
for i in range(1, lon + 1):
    gt[i] = gt[i - 1] * i % CHIA
nghich = [1] * (lon + 1)
nghich[lon] = pow(gt[lon], CHIA - 2, CHIA)
for i in range(lon, 0, -1):
    nghich[i - 1] = nghich[i] * i % CHIA

def to_hop(a, b):
    return gt[a] * nghich[b] % CHIA * nghich[a - b] % CHIA

def dem(n):
    # Số cách chọn 2n - 2 số từ 0 đến 9 và 2 số từ 0 đến 8 có tổng bằng 9n - 1
    tong = 0
    for lan, he_so in ((0, 1), (1, -2), (2, 1)):
        con = 9 * n - 1 - 9 * lan
        for j in range(min(2 * n - 2, con // 10) + 1):
            cach = to_hop(2 * n - 2, j) * to_hop(con - 10 * j + 2 * n - 1, 2 * n - 1)
            tong += he_so * cach * (-1) ** j
    return tong % CHIA

print(10 if n == 1 else dem(n))
''', '''
Tìm một đại lượng không đổi khi biến đổi. Lấy chữ số thứ nhất trừ chữ số thứ hai, cộng chữ số thứ ba, trừ chữ số thứ tư, ... thì kết quả luôn giữ nguyên. Với N từ 2 trở lên, hai số có cùng kết quả thì luôn biến đổi được về nhau.
Vậy cần đếm số cặp (X, Y) có cùng tổng đan dấu. Chuyển hết về một vế thì được 2N chữ số, trong đó N chữ số mang dấu trừ.
Thay mỗi chữ số d mang dấu trừ bằng 9 - d. Khi đó đề bài thành: có bao nhiêu cách chọn 2N chữ số có tổng bằng 9N. Chữ số đầu tiên của X và Y không được bằng 0 nên hai chữ số này chỉ có 9 giá trị, bớt 1 đơn vị thì tổng còn 9N - 1.
Nếu các số được lớn tùy ý thì đếm bằng tổ hợp. Dùng bao hàm và loại trừ để bỏ các trường hợp có chữ số vượt quá 9: thử số lượng chữ số bị vượt, dấu cộng và dấu trừ xen kẽ nhau.
''', ['1', '2', '5'], lambda r: str(r.randint(1, 30)), _hc2,
    an=[('3', 'Số có ba chữ số.'), ('10', 'Số có mười chữ số.')],
    lon=[('10000', 'N lớn nhất.'), ('9999', 'N lẻ.')])


def _cx2(t):
    cho, tong = [i for i, c in enumerate(t) if c == '?'], Fraction(0)
    for chon in product('HT', repeat=len(cho)):
        s = list(t)
        for i, c in zip(cho, chon):
            s[i] = c
        while 'H' in s:
            k = s.count('H') - 1
            s[k] = 'T' if s[k] == 'H' else 'H'
            tong += 1
    return f'{float(tong / 2 ** len(cho)):.1f}'


bai('icpc19na-i', 5, 'Tìm công thức, tính trung bình', '''
Có một hàng đồng xu, mỗi đồng đang ngửa hoặc đang sấp. Người ta lặp lại thao tác sau: đếm số đồng ngửa, gọi là K. Nếu K = 0 thì dừng. Nếu không thì lật đồng thứ K tính từ trái sang.
Ví dụ hàng sấp, ngửa, sấp: có 1 đồng ngửa nên lật đồng thứ nhất; có 2 đồng ngửa nên lật đồng thứ hai; có 1 đồng ngửa nên lật đồng thứ nhất; hết đồng ngửa nên dừng. Tất cả có 3 thao tác.
Cho chuỗi S mô tả hàng đồng xu: H là đồng ngửa, T là đồng sấp, dấu ? là đồng chưa biết. Thay mỗi dấu ? bằng H hoặc T theo mọi cách, mỗi cách cho một hàng đồng xu. Hãy tính trung bình cộng số thao tác của tất cả các hàng đó.
Vào: một dòng là chuỗi S.
Ra: trung bình cộng, viết với đúng một chữ số sau dấu chấm. Người ta chứng minh được rằng kết quả luôn có dạng này.
Giới hạn: S có từ 1 tới 50000 ký tự.
''', '''
s = input()
ngua = s.count('H')
chua_biet = s.count('?')
tong = 0
for i, c in enumerate(s, 1):
    if c == 'H':
        tong += 4 * i
    elif c == '?':
        tong += 2 * i
# Một hàng có K đồng ngửa cần: 2 lần tổng vị trí các đồng ngửa, trừ K x K. Ở đây tính gấp đôi để toàn số nguyên
tong -= 2 * ngua * ngua + 2 * ngua * chua_biet + chua_biet * (chua_biet + 1) // 2
print(tong / 2)
''', '''
Trước hết tìm công thức khi đã biết hết các đồng xu. Thử vài hàng ngắn, ghi lại vị trí các đồng ngửa và số thao tác.
Quy luật: nếu có K đồng ngửa thì số thao tác bằng 2 lần tổng vị trí các đồng ngửa, trừ đi K x K. Ví dụ đồng ngửa ở vị trí 2 thì cần 4 - 1 = 3 thao tác.
Lấy trung bình phần thứ nhất: mỗi dấu ? ngửa trong một nửa số cách, nên ở vị trí i nó góp trung bình i thay vì 2i.
Lấy trung bình của K x K: gọi h là số chữ H, q là số dấu ?. Khi khai triển được h x h + h x q + q(q + 1)/4. Tính gấp đôi mọi thứ để chỉ dùng số nguyên, cuối cùng mới chia 2.
''', ['THT', 'H??', '?T?H'], lambda r: ''.join(r.choice('HT??') for _ in range(r.randint(1, 7))), _cx2,
    an=[('T', 'Không có đồng nào ngửa.'), ('?', 'Chỉ có một đồng chưa biết.'), ('HHHHHH', 'Mọi đồng đều ngửa.')],
    lon=[([S(3, 50000, 'HT?')], 'Hàng dài nhất.'), ([X(50000, '?')], 'Mọi đồng đều chưa biết.'), ([X(25000, 'TH')], 'Đồng sấp và đồng ngửa xen kẽ.')],
    ngoai=('K', 'h', 'q', 'i'))


def _cau(r):
    n = r.randint(1, 5)
    ds = list(enumerate(r.sample(range(1, n + 1), n), 1)) + [(r.randint(1, n), r.randint(1, n)) for _ in range(r.randint(0, n + 1))]
    r.shuffle(ds)
    return '\n'.join([f'{n} {len(ds)}', *(f'{u} {v}' for u, v in ds)])


def _cau2(t):
    (n, _), *cau = dong(t)

    def du(ds):
        co = {(u - 1, v - 1) for u, v in ds}
        return any(all((u, v) in co for u, v in enumerate(p)) for p in permutations(range(n)))
    return sum(du(cau[:i] + cau[i + 1:]) for i in range(len(cau)))


bai('icpc19na-j', 5, 'Ghép cặp, đường đi đổi cặp', '''
Có N tổ kiến ở bờ bên này của con suối và N bãi cỏ ở bờ bên kia. Có M cây cầu, mỗi cầu nối một tổ với một bãi. Có thể có nhiều cầu nối cùng một tổ với cùng một bãi.
Mỗi sáng, đàn kiến chọn N cây cầu để từ N tổ đi tới N bãi khác nhau, mỗi tổ dùng một cầu. Với M cây cầu hiện có thì chắc chắn chọn được.
Đàn kiến muốn bỏ đi đúng một cây cầu mà vẫn chọn được như trên. Hỏi có bao nhiêu cây cầu có thể bỏ?
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm hai số U và V, cho biết có một cây cầu nối tổ U với bãi V.
Ra: số cây cầu có thể bỏ.
Giới hạn: 1 ≤ N ≤ 200, N ≤ M ≤ 2000, 1 ≤ U, V ≤ N.
''', '''
n, m = map(int, input().split())
cau = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, input().split())
    cau[u].append(v)
# to[v]: tổ đang dùng bãi v, bằng 0 nếu bãi còn trống
to = [0] * (n + 1)

def xep(u, da_xet):
    """Tìm bãi cho tổ u, có thể phải chuyển các tổ khác sang bãi khác."""
    for v in cau[u]:
        if v not in da_xet:
            da_xet.add(v)
            if to[v] == 0 or xep(to[v], da_xet):
                to[v] = u
                return True
    return False

for u in range(1, n + 1):
    xep(u, set())

def doi_duoc(u, bai):
    """Tổ u mất cầu sang bãi này thì có đổi được để bãi này vẫn có tổ dùng không."""
    da_toi = set()
    cho = [u]
    while cho:
        for v in cau[cho.pop()]:
            if v == bai:
                return True
            if v not in da_toi:
                da_toi.add(v)
                cho.append(to[v])
    return False

dem = m - n
for v in range(1, n + 1):
    u = to[v]
    cau[u].remove(v)
    if doi_duoc(u, v):
        dem += 1
    cau[u].append(v)
print(dem)
''', '''
Trước hết hãy tìm một cách chọn N cây cầu. Đó là bài toán ghép cặp: lần lượt xếp bãi cho từng tổ, nếu bãi đã có tổ khác dùng thì thử chuyển tổ đó sang bãi khác.
Những cây cầu không được chọn thì bỏ cây nào cũng được, có M - N cây như vậy.
Còn N cây cầu đang được chọn. Giả sử bỏ cầu từ tổ u sang bãi v. Tổ u phải sang một bãi khác, tổ đang ở bãi đó lại phải chuyển đi, cứ thế cho tới khi có một tổ chuyển vào bãi v.
Vậy với mỗi cầu đang chọn, đi từ tổ u theo các cầu còn lại, tới một bãi thì sang tổ đang dùng bãi đó rồi đi tiếp. Nếu tới được bãi v thì cây cầu này bỏ được.
''', ['2 3\n1 2\n1 1\n2 2', '3 6\n1 1\n1 2\n2 2\n2 3\n3 3\n3 1', '2 3\n1 1\n1 1\n2 2'], _cau, _cau2,
    an=[('1 1\n1 1', 'Chỉ có một cây cầu.'), ('1 3\n1 1\n1 1\n1 1', 'Ba cây cầu nối cùng một chỗ.')],
    lon=[(['200 2000\n', '\n'.join(f'{i} {i * 7 % 200 + 1}' for i in range(1, 201)), '\n', L(3, 1800, [1, 200], [1, 200])], 'N và M lớn nhất.'), ('200 399\n' + '\n'.join(f'{i} {j}' for i in range(1, 201) for j in (i + 1, i) if j <= 200), 'Chỉ có đúng một cách chọn.'), ('200 400\n' + '\n'.join(f'{i} {j}' for i in range(1, 201) for j in (i % 200 + 1, i)), 'Các cây cầu tạo thành một vòng.'), ('200 200\n' + '\n'.join(f'{i} {201 - i}' for i in range(1, 201)), 'Không thừa cây cầu nào.')])


def _vk(r):
    return '\n'.join([str(n := r.randint(1, 6)), *(' '.join(str(r.randint(-4, 4)) for _ in range(4)) for _ in range(n))])


def _vk2(t):
    _, *ds = dong(t)
    dem = {}
    for x, y, u, v in ds:
        for o in product(range(min(x, u), max(x, u)), range(min(y, v), max(y, v))):
            dem[o] = dem.get(o, 0) + 1
    return sum(k % 2 == 0 for k in dem.values())


bai('icpc19na-k', 5, 'Nén tọa độ và mảng hiệu hai chiều', '''
Có N tổ kiến, mỗi tổ canh giữ một vùng đất hình chữ nhật có các cạnh song song với hai trục tọa độ. Một mảnh đất có thể do nhiều tổ cùng canh giữ.
Khi cần quyết định việc gì trên một mảnh đất, các tổ canh giữ mảnh đó sẽ bỏ phiếu. Nếu số tổ canh giữ là số chẵn và lớn hơn 0 thì có thể xảy ra hòa phiếu.
Hãy tính tổng diện tích phần đất có thể xảy ra hòa phiếu.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm bốn số X, Y, U, V, cho biết (X, Y) và (U, V) là hai đỉnh đối diện của một vùng đất. Vùng đất có thể có diện tích bằng 0.
Ra: tổng diện tích cần tìm.
Giới hạn: 1 ≤ N ≤ 200, -10^9 ≤ X, Y, U, V ≤ 10^9.
''', '''
from itertools import accumulate

def khoang(moc):
    return [sau - truoc for truoc, sau in zip(moc, moc[1:])]

n = int(input())
vung = [list(map(int, input().split())) for _ in range(n)]
ngang = sorted({x for x, _, u, _ in vung for x in (x, u)})
doc = sorted({y for _, y, _, v in vung for y in (y, v)})
cot = {x: i for i, x in enumerate(ngang)}
hang = {y: j for j, y in enumerate(doc)}
# Mảng hiệu: cộng 1, trừ 1 ở bốn góc của mỗi vùng
hieu = [[0] * len(doc) for _ in ngang]
for x, y, u, v in vung:
    dau = 1 if (x < u) == (y < v) else -1
    hieu[cot[x]][hang[y]] += dau
    hieu[cot[u]][hang[v]] += dau
    hieu[cot[x]][hang[v]] -= dau
    hieu[cot[u]][hang[y]] -= dau
tong = 0
so_to = [0] * len(doc)
for rong, dong in zip(khoang(ngang), hieu):
    so_to = [a + b for a, b in zip(so_to, accumulate(dong))]
    tong += rong * sum(cao for cao, k in zip(khoang(doc), so_to) if k > 0 and k % 2 == 0)
print(tong)
''', '''
Tọa độ rất lớn nhưng chỉ có nhiều nhất 2N hoành độ và 2N tung độ khác nhau. Kẻ các đường thẳng qua những tọa độ đó, mặt đất chia thành nhiều nhất 400 x 400 ô chữ nhật. Trong mỗi ô, số tổ canh giữ là như nhau.
Cần đếm số tổ canh giữ từng ô. Nếu với mỗi vùng lại đi cộng 1 vào mọi ô bên trong thì quá chậm.
Dùng mảng hiệu: mỗi vùng chỉ ghi vào bốn góc, hai góc cộng 1 và hai góc trừ 1. Sau đó cộng dồn theo hàng rồi cộng dồn theo cột thì ra số tổ của từng ô.
Ô nào có số tổ chẵn và lớn hơn 0 thì cộng diện tích, bằng chiều rộng nhân chiều cao thật của ô.
''', ['2\n1 1 5 4\n8 6 3 2', '3\n0 0 4 4\n4 0 0 4\n1 1 2 2'], _vk, _vk2,
    an=[('1\n0 0 5 5', 'Chỉ có một tổ.'), ('2\n1 1 1 9\n1 1 1 9', 'Các vùng có diện tích bằng 0.'), ('2\n-3 2 3 -2\n3 2 -3 -2', 'Hai vùng trùng nhau, cho bằng các đỉnh khác nhau.')],
    lon=[(['200\n', L(3, 200, *[[-1000000000, 1000000000]] * 4)], 'N lớn nhất.'), (['200\n', X(200, '-1000000000 -1000000000 1000000000 1000000000', '\n')], 'Mọi vùng đều lớn nhất.'), ('3\n1000000000 1000000000 -1000000000 -1000000000\n1000000000 -1000000000 -1000000000 1000000000\n0 0 1 1', 'Đỉnh cho theo thứ tự bất kỳ.'), (['199\n', L(4, 199, [-1000000000, -999999000], [0, 9], [1000, 1000000000], [-9, 0])], 'Các vùng dẹt.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]', 'U': '[x[2] for x in dong[1:]]', 'V': '[x[3] for x in dong[1:]]'})


def _mam(r):
    bien, ra = [], []

    def chu():
        return ''.join(r.choice('abXY019 +-=(') for _ in range(r.randint(0, 4)))

    def bt(sau):
        kieu = r.random()
        if bien and kieu < 0.35:
            return r.choice(bien)
        if kieu < 0.55 or sau == 0:
            return f'"{chu()}"'
        return '`' + chu() + ''.join('{' + bt(sau - 1) + '}' + chu() for _ in range(r.randint(0, 2))) + '`'
    for _ in range(r.randint(0, 5)):
        if r.random() < 0.6:
            ten = r.choice(['a', 'b_', 'ten', '_', 'xy_z', 'var', 'print'])
            if ten not in bien:
                ra.append(f'var {ten} = {bt(2)};')
                bien.append(ten)
        else:
            ra.append(f'print {bt(3)};')
    return '\n'.join([*ra, f'print `={bt(2)[0:0]}{{{bt(2)}}}`;', 'end'])


def _mam2(t):
    bien, ra = {}, []
    for lenh in t.split('\n')[:-1]:
        ten, bt = lenh[4:].split(' = ', 1) if lenh.startswith('var ') else (None, lenh[6:])
        bt = '{' + bt[:-1] + '}'
        while '{' in bt:
            bt = re.sub(r'\{(?:([a-z_]+)|"([^"]*)"|`([^`{}]*)`)\}', lambda m: bien[m[1]] if m[1] else m[2] or m[3] or '', bt)
        if ten is None:
            ra.append(bt)
        else:
            bien[ten] = bt
    return ra


bai('icpc19na-l', 5, 'Đọc biểu thức lồng nhau bằng đệ quy', '''
Ngôn ngữ lập trình Mầm chỉ có biến kiểu chuỗi. Mỗi lệnh viết trên một dòng và thuộc một trong hai loại:
var ten = bieu_thuc; tạo một biến mới và gán giá trị của biểu thức cho nó.
print bieu_thuc; in giá trị của biểu thức ra một dòng.
Tên biến chỉ gồm các chữ cái thường và dấu gạch dưới. Biểu thức thuộc một trong ba loại:
Tên của một biến đã được tạo ở các dòng trước.
Một chuỗi đặt giữa hai dấu nháy kép ". Giá trị là nội dung nằm giữa hai dấu nháy.
Một mẫu đặt giữa hai dấu huyền `. Trong mẫu có thể có những cặp ngoặc nhọn, giữa mỗi cặp là một biểu thức. Giá trị của mẫu là nội dung nằm giữa hai dấu huyền, sau khi thay mỗi cặp ngoặc nhọn bằng giá trị của biểu thức bên trong. Biểu thức bên trong cũng có thể là một mẫu khác.
Ngoài những dấu kể trên, chuỗi và mẫu chỉ gồm chữ cái, chữ số, dấu cách và các dấu !@#%^&*()-_=+
Cho một chương trình viết đúng quy tắc, hãy in ra kết quả khi chạy chương trình đó.
Vào: gồm nhiều dòng, mỗi dòng là một lệnh; dòng cuối cùng là chữ end.
Ra: kết quả của các lệnh print, mỗi kết quả trên một dòng.
Giới hạn: mỗi dòng có từ 3 tới 100 ký tự.
''', '''
bien = {}

def doc(s, i):
    """Đọc biểu thức bắt đầu từ vị trí i. Trả về giá trị và vị trí ngay sau biểu thức."""
    if s[i] == '"':
        j = s.index('"', i + 1)
        return s[i + 1:j], j + 1
    if s[i] == '`':
        i += 1
        kq = ''
        while s[i] != '`':
            if s[i] == '{':
                gia_tri, i = doc(s, i + 1)
                kq += gia_tri
            else:
                kq += s[i]
            i += 1
        return kq, i + 1
    j = i
    while s[j] == '_' or s[j].isalpha():
        j += 1
    return bien[s[i:j]], j

lenh = input()
while lenh != 'end':
    if lenh.startswith('var '):
        bang = lenh.index('=')
        bien[lenh[4:bang - 1]] = doc(lenh, bang + 2)[0]
    else:
        print(doc(lenh, 6)[0])
    lenh = input()
''', '''
Lưu giá trị các biến trong một từ điển. Phần khó là đọc biểu thức, vì mẫu có thể lồng trong mẫu.
Viết một hàm đọc biểu thức bắt đầu từ vị trí i. Hàm trả về hai thứ: giá trị của biểu thức, và vị trí ngay sau nó để biết phải đọc tiếp từ đâu.
Nhìn ký tự đầu tiên là biết loại: dấu nháy kép thì đọc tới dấu nháy kép tiếp theo, dấu huyền thì đọc mẫu, còn lại là tên biến.
Khi đọc mẫu, chép từng ký tự. Gặp dấu { thì gọi lại chính hàm này để đọc biểu thức bên trong, sau đó bỏ qua dấu }. Nhờ đệ quy, mẫu lồng bao nhiêu tầng cũng đọc được.
''', ['var ban = "Mai";\nvar chao = `Xin chao {ban}`;\nprint chao;\nprint `{chao}! {ban} oi`;\nend', 'var a = "1";\nvar b = "2";\nprint `{a} + {b}`;\nprint `<{`{b}-{"0"}`}`;\nend'.replace('<', '('), 'print "";\nprint "xong";\nend'], _mam, _mam2,
    an=[('var x_ = `a{`b{`c{"d"}`}`}e`;\nprint x_;\nend', 'Mẫu lồng ba tầng.'), ('var var = "print";\nvar print = var;\nprint `{print} = {var}`;\nend', 'Tên biến trùng với tên lệnh.'), ('var end = "=";\nprint `{end}{end}{end}`;\nend', 'Giá trị là dấu bằng.')],
    lon=[(['var a = "xy";\nvar b = `{a}{a}`;\n', X(300, 'print `{b}{a}`;', '\n'), '\nend'], 'Rất nhiều lệnh.'), ('print `' + '{`' * 22 + 'x' + '`}' * 22 + 'end--`;\nend', 'Mẫu lồng rất nhiều tầng.'), ('print "' + 'a' * 91 + '";\nend', 'Dòng dài nhất.')])
