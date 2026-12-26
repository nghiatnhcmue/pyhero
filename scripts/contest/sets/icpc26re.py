"""ICPC vòng Regional 2026. PyHero viết lại đề, lời giải và test.

Đề gốc có bài nhận nhiều đáp án hoặc hỏi đáp với máy chấm, bản này đổi câu hỏi để chỉ có một đáp số:
a: chọn cách viết nhỏ nhất theo thứ tự từ điển. c: cho sẵn bảng, hỏi số lượt xóa. d, e: chỉ hỏi giá trị.
g: đánh số nhóm theo thứ tự xuất hiện, nêu thẳng điều kiện thay cho chuyến đi ngẫu nhiên. l: đếm số hoán vị phù hợp.
"""
import random
from collections import Counter
from fractions import Fraction
from functools import cache
from itertools import combinations, permutations, product
from math import dist, hypot

from kit import D, E, P, R, X, bai, dong, so


def _don_vi2(t):
    n, k = so(t)

    def tim(x, k, truoc):
        """Dãy nhỏ nhất gồm k mẫu số lớn hơn truoc có tổng nghịch đảo bằng x."""
        if k == 1:
            return [x.denominator] if x.numerator == 1 and x.denominator > truoc else None
        a = max(truoc, x.denominator // x.numerator) + 1
        while Fraction(k, a) > x:
            if kq := tim(x - Fraction(1, a), k - 1, a):
                return [a, *kq]
            a += 1
    return ' '.join(map(str, tim(Fraction(1, n), k, 0)))


bai('icpc26re-a', 4, 'Tách phân số, số nguyên lớn', '''
Hãy viết phân số 1/N thành tổng của K phân số có tử số bằng 1:
1/N = 1/A_1 + 1/A_2 + ... + 1/A_K, trong đó A_1 < A_2 < ... < A_K là các số nguyên dương.
Trong mọi cách viết, chọn cách có A_1 nhỏ nhất. Nếu còn nhiều cách thì chọn cách có A_2 nhỏ nhất, rồi tới A_3, và cứ như thế.
Đề gốc nhận mọi cách viết có các mẫu số không quá lớn. Bản này chỉ có một đáp số và các mẫu số có thể rất dài.
Vào: một dòng gồm N và K.
Ra: K số A_1, A_2, ..., A_K trên một dòng.
Giới hạn: 2 ≤ N ≤ 100, 1 ≤ K ≤ 10.
''', '''
n, k = map(int, input().split())
for _ in range(k - 1):
    # 1/n = 1/(n + 1) + 1/(n * (n + 1))
    print(n + 1, end=' ')
    n = n * (n + 1)
print(n)
''', '''
Khi K lớn hơn 1, mỗi phân số trong tổng phải nhỏ hơn 1/N, nên A_1 ít nhất là N + 1.
Thử lấy A_1 = N + 1. Phần còn lại là 1/N - 1/(N + 1) = 1/(N x (N + 1)), lại là một phân số có tử số bằng 1.
Vậy bài toán trở về chính nó: viết 1/(N x (N + 1)) thành tổng của K - 1 phân số.
Lặp lại K - 1 lần, lần nào cũng chọn được mẫu số nhỏ nhất có thể. Các mẫu số tăng rất nhanh, có khi dài hơn 1000 chữ số, nhưng Python vẫn tính đúng.
''', ['4 2', '3 4'], lambda r: f'{r.randint(2, 9)} {r.randint(1, 4)}', _don_vi2,
    an=[('2 1', 'Chỉ có một phân số.'), ('2 10', 'N nhỏ nhất, K lớn nhất.'), ('100 3', 'N lớn nhất.')],
    lon=[('100 10', 'N và K lớn nhất.'), ('97 9', 'Các mẫu số rất dài.')], ngoai=('A_1', 'A_2', 'A_3', 'A_K'))


def _cau2(t):
    (n, h, w), p = dong(t)

    def cho_tot(khoi):
        # Mọi khớp trong khối ở cùng một chỗ: chia đôi theo dấu của độ dốc
        them = w * ((n - 2 in khoi) - (0 in khoi))
        lo, hi = 0.0, float(p[-1])
        for _ in range(60):
            x = (lo + hi) / 2
            if sum((x - y) / hypot(x - y, h) for i in khoi for y in p[i:i + 2]) + them < 0:
                lo = x
            else:
                hi = x
        return hi
    khoi = []
    for i in range(n - 1):
        khoi.append([i])
        while len(khoi) > 1 and cho_tot(khoi[-2]) >= cho_tot(khoi[-1]):
            cuoi = khoi.pop()
            khoi[-1] += cuoi
    q = [x for k in khoi for x in [cho_tot(k)] * len(k)]
    kq = sum(dist((q[i], h), (y, 0)) for i in range(n - 1) for y in p[i:i + 2]) + w * (q[-1] - q[0])
    if abs(kq * 1000 % 1 - 0.5) < 1e-5:
        raise ValueError('làm tròn không chắc chắn')
    return f'{kq:.3f}'


def _cau(r):
    n = r.randint(2, 6)
    p = [0, *sorted(r.sample(range(1, r.choice([12, 60])), n - 1))]
    return f"{n} {r.randint(1, 9)} {r.randint(1, r.choice([3, 8]))}\n{' '.join(map(str, p))}"


def _cau_lon(seed, n, h, w):
    r = random.Random(seed)
    return f"{n} {h} {w}\n{' '.join(map(str, [0, *sorted(r.sample(range(1, 10 ** 6), n - 2)), 10 ** 6]))}"


bai('icpc26re-b', 5, 'Hàm lồi, tìm kiếm nhị phân', '''
Một con đường thẳng nằm trên trục hoành, có N điểm neo ở các hoành độ P_1 = 0 < P_2 < ... < P_N. Người ta treo con đường này bằng N - 1 khớp nối nằm trên đường thẳng y = H. Hoành độ của các khớp là các số thực, xếp theo thứ tự không giảm, nhiều khớp có thể nằm cùng một chỗ.
- Khớp thứ i được nối với điểm neo i và điểm neo i + 1 bằng hai sợi cáp, giá 1 đồng mỗi mét.
- Hai khớp liên tiếp được nối với nhau bằng một sợi cáp to, giá W đồng mỗi mét.
Hãy đặt các khớp sao cho tổng số tiền nhỏ nhất.
Vào: dòng đầu là N, H và W; dòng thứ hai gồm N số P_i.
Ra: số tiền nhỏ nhất, làm tròn đến 3 chữ số thập phân.
Giới hạn: 2 ≤ N ≤ 400, 1 ≤ H ≤ 10000, 1 ≤ W ≤ 10000, 0 ≤ P_i ≤ 10^6.
''', '''
from math import hypot

n, h, w = map(int, input().split())
p = list(map(int, input().split()))

def do_doc(x):
    """Nếu mọi khớp cùng ở hoành độ x: đẩy từng khớp sang phải thì tiền cáp của khớp tăng nhanh thế nào."""
    d = [(x - y) / hypot(x - y, h) for y in p]
    return [u + v for u, v in zip(d, d[1:])]

def tim(f):
    """Hoành độ nhỏ nhất làm cho hàm tăng f không âm."""
    trai, phai = 0, p[-1]
    for _ in range(50):
        giua = (trai + phai) / 2
        if f(giua) < 0:
            trai = giua
        else:
            phai = giua
    return phai

# Cáp to kéo các khớp bên trái tới a và kéo các khớp bên phải tới b
a = tim(lambda x: sum(d for d in do_doc(x) if d > 0) - w)
b = tim(lambda x: sum(d for d in do_doc(x) if d < 0) + w)
if a > b:
    # Cáp to quá đắt, mọi khớp nằm cùng một chỗ
    a = b = tim(lambda x: sum(do_doc(x)))

q = [min(max((u + v) / 2, a), b) for u, v in zip(p, p[1:])]
tien = w * (q[-1] - q[0])
for x, u, v in zip(q, p, p[1:]):
    tien += hypot(x - u, h) + hypot(x - v, h)
print(f'{tien:.3f}')
''', '''
Các khớp xếp theo thứ tự nên tổng độ dài cáp to đúng bằng khoảng cách giữa khớp đầu và khớp cuối. Vậy cáp to chỉ kéo khớp đầu sang phải và kéo khớp cuối sang trái, mỗi bên với lực W.
Nếu không có cáp to, mỗi khớp nằm chính giữa hai điểm neo của nó là tốt nhất. Kéo khớp ra khỏi chỗ đó thì tiền cáp tăng, càng xa càng tăng nhanh: đó là một hàm lồi.
Khớp đầu bị kéo sang phải sẽ đẩy theo các khớp nó gặp. Nó dừng ở hoành độ a, nơi tổng độ dốc của các khớp bị đẩy vừa bằng W. Độ dốc tăng theo hoành độ nên tìm a bằng cách chia đôi. Tương tự với b ở bên phải.
Nếu a không quá b thì khớp nào nằm trong đoạn từ a đến b được giữ nguyên, các khớp còn lại nằm ở a hoặc b.
Nếu a lớn hơn b thì mọi khớp dồn về cùng một chỗ. Chỗ đó có tổng độ dốc bằng 0, cũng tìm bằng cách chia đôi.
''', ['4 6 1\n0 4 20 50', '2 12 5\n0 10'], _cau, _cau2,
    an=[('2 1 1\n0 1', 'Các số nhỏ nhất.'), ('5 3 9\n0 10 20 30 40', 'Cáp to rất đắt nên mọi khớp nằm cùng một chỗ.'), ('5 2 1\n0 1 2 3 100', 'Các điểm neo dồn về một phía.')],
    lon=[(_cau_lon(11, 400, 10000, 20), 'N lớn nhất.'), (_cau_lon(4, 400, 1, 10000), 'W lớn nhất.'), (_cau_lon(36, 300, 700, 1), 'Cáp to rẻ.'), (_cau_lon(21, 399, 9999, 390), 'Cáp to khá đắt.')], ngoai=('i', 'P_1', 'P_2', 'P_N'))


def _xep_bi2(t):
    b = [list(x) for x in t.split('\n')[1:]]
    h, w = len(b), len(b[0])
    luot = 0
    while True:
        # Lan truyền nhãn nhỏ nhất trong từng nhóm
        nhan = {(i, j): i * w + j for i in range(h) for j in range(w) if b[i][j] != '.'}
        doi = True
        while doi:
            doi = False
            for i, j in nhan:
                for o in (i + 1, j), (i, j + 1), (i - 1, j), (i, j - 1):
                    if o in nhan and b[o[0]][o[1]] == b[i][j] and nhan[o] < nhan[i, j]:
                        nhan[i, j] = nhan[o]
                        doi = True
        dem = Counter(nhan.values())
        xoa = [o for o, x in nhan.items() if dem[x] >= 4]
        if not xoa:
            return f"{luot} {sum(x != '.' for d in b for x in d)}"
        luot += 1
        for i, j in xoa:
            b[i][j] = '.'
        for _ in range(h):
            for i in range(h - 1, 0, -1):
                for j in range(w):
                    if b[i][j] == '.':
                        b[i][j], b[i - 1][j] = b[i - 1][j], '.'


def _xep_bi(r, h=None, w=None, so_mau=None, day=False):
    h, w = h or r.randint(1, 7), w or r.randint(1, 5)
    mau = 'RGBYP'[:so_mau or r.randint(2, 4)]
    cot = [[r.choice(mau) for _ in range(h if day else r.randint(0, h))] for _ in range(w)]
    return _ve(cot, h)


def _ve(cot, h):
    return f'{h} {len(cot)}\n' + '\n'.join(''.join(c[i] if i < len(c) else '.' for c in cot) for i in range(h - 1, -1, -1))


def _bac_thang(w, lop):
    """Mỗi cột có 3 viên cùng màu với viên trên cùng của cột bên trái, nên lượt này kéo theo lượt kia."""
    cot = [[] for _ in range(w)]
    for k in range(lop):
        mau = ['RGBYP'[(j + 3 * k) % 5] for j in range(w)]
        for j in range(w):
            cot[j] += [mau[j - 1]] * 3 if j else []
            cot[j] += [mau[j]] if j < w - 1 else []
    return cot


bai('icpc26re-c', 4, 'Mô phỏng, loang trên bảng', '''
Bảng trò chơi gồm H hàng và W cột. Mỗi ô trống hoặc chứa một viên bi có một trong năm màu, ký hiệu là R, G, B, Y, P. Ban đầu ngay dưới mỗi viên bi là một viên bi khác hoặc là đáy bảng.
Hai viên bi kề nhau nếu hai ô chứa chúng có chung cạnh. Các viên bi cùng màu nối với nhau qua những viên bi kề nhau tạo thành một nhóm, mỗi nhóm được tính lớn hết mức có thể.
Trò chơi diễn ra theo từng lượt:
- Tìm mọi nhóm có từ 4 viên bi trở lên. Nếu không có nhóm nào như vậy thì trò chơi kết thúc.
- Xóa tất cả các nhóm đó cùng một lúc.
- Các viên bi còn lại rơi thẳng xuống cho tới khi không còn viên nào lơ lửng.
Hãy cho biết có bao nhiêu lượt xóa và cuối cùng còn lại bao nhiêu viên bi.
Đề gốc yêu cầu tự xếp một bảng có số lượt xóa cho trước. Bản này cho sẵn bảng.
Vào: dòng đầu là H và W; H dòng tiếp theo, mỗi dòng gồm W ký tự, dấu . là ô trống.
Ra: số lượt xóa và số viên bi còn lại, trên một dòng.
Giới hạn: 1 ≤ H ≤ 30, 1 ≤ W ≤ 30.
''', '''
h, w = map(int, input().split())
bang = [input() for _ in range(h)]
# cot[j]: các viên bi ở cột j, kể từ đáy lên
cot = [[d[j] for d in reversed(bang) if d[j] != '.'] for j in range(w)]

luot = 0
while True:
    xoa = set()
    da_xem = set()
    for j in range(w):
        for i in range(len(cot[j])):
            if (i, j) in da_xem:
                continue
            da_xem.add((i, j))
            nhom = [(i, j)]
            for x, y in nhom:
                for u, v in (x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1):
                    if 0 <= v < w and 0 <= u < len(cot[v]) and cot[v][u] == cot[y][x] and (u, v) not in da_xem:
                        da_xem.add((u, v))
                        nhom.append((u, v))
            if len(nhom) >= 4:
                xoa.update(nhom)
    if not xoa:
        break
    luot += 1
    # Bỏ các viên bi bị xóa, các viên phía trên tự tụt xuống trong danh sách
    cot = [[m for i, m in enumerate(c) if (i, j) not in xoa] for j, c in enumerate(cot)]
print(luot, sum(len(c) for c in cot))
''', '''
Bài này làm đúng từng bước như đề mô tả. Khó nhất là phần rơi xuống, nên hãy chọn cách lưu bảng cho tiện.
Lưu mỗi cột thành một danh sách tính từ đáy lên, không lưu ô trống. Khi xóa một phần tử khỏi danh sách, các phần tử phía sau tự lùi lại, giống hệt các viên bi rơi xuống.
Để tìm nhóm, bắt đầu từ một viên chưa xem, loang sang bốn phía tới các viên cùng màu.
Phải tìm hết mọi nhóm rồi mới xóa một lượt. Nếu vừa tìm vừa xóa thì các viên bi rơi xuống giữa chừng, kết quả sẽ sai.
Mỗi lượt xóa ít nhất 4 viên nên có không quá H x W / 4 lượt.
''', ['5 4\nB...\nRB..\nGRB.\nGGRB\nGRRY', '2 3\nRR.\nRRG'], _xep_bi, _xep_bi2,
    an=[('1 1\n.', 'Bảng trống chỉ có một ô.'), ('3 3\nRGR\nGRG\nRGR', 'Không có nhóm nào đủ 4 viên.'), ('4 2\nGG\nRR\nRR\nGG', 'Xóa xong thì hai phần trên và dưới gặp nhau.'), ('1 4\nYYYY', 'Cả bảng là một nhóm.'), ('3 5\nPPPPP\nBBBBB\nPPPPP', 'Ba nhóm bị xóa cùng một lượt.')],
    lon=[(_ve(_bac_thang(30, 7), 30), 'Rất nhiều lượt xóa.'), (_xep_bi(random.Random(3), 30, 30, 3, True), 'Bảng lớn nhất, đầy bi.'), (_xep_bi(random.Random(4), 30, 30, 5, True), 'Bảng lớn nhất, nhiều màu.'), (['30 30\n', X(30, 'G' * 30, '\n')], 'Cả bảng chỉ có một màu.')])


@cache
def _hieu_nho_nhat(n):
    """Thử mọi thao tác, tìm tổng nhỏ nhất rồi tới số thao tác ít nhất."""
    lop = {tuple(range(1, n + 1))}
    tot = []
    for buoc in range(n):
        tot += [(sum(x), buoc) for x in lop]
        lop = {tuple(sorted(x[:i] + x[i + 1:j] + x[j + 1:] + (x[j] - x[i],)))
               for x in lop for i, j in combinations(range(len(x)), 2)}
    return min(tot)


bai('icpc26re-d', 5, 'Tính chẵn lẻ, chia thành nhóm nhỏ', '''
Trên bảng có viết các số 1, 2, ..., N. Mỗi thao tác chọn hai số bất kỳ trên bảng, xóa chúng rồi viết lên bảng hiệu của số lớn trừ số nhỏ (nếu hai số bằng nhau thì viết số 0).
Có thể làm bao nhiêu thao tác cũng được, kể cả không làm thao tác nào. Mục đích là làm cho tổng các số trên bảng nhỏ nhất. Trong các cách đạt tổng nhỏ nhất, hãy tìm cách dùng ít thao tác nhất.
Đề gốc yêu cầu in ra từng thao tác. Bản này chỉ hỏi tổng nhỏ nhất và số thao tác ít nhất, nhưng N lớn hơn rất nhiều.
Vào: dòng đầu là số T, số câu hỏi; T dòng tiếp theo, mỗi dòng là một số N.
Ra: với mỗi câu hỏi, in tổng nhỏ nhất và số thao tác ít nhất trên một dòng.
Giới hạn: 1 ≤ T ≤ 100, 1 ≤ N ≤ 10^18.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    if n * (n + 1) // 2 % 2 == 0:
        # Chia mọi số thành các nhóm có hiệu cuối cùng bằng 0, nhóm nhỏ nhất gồm 3 số
        print(0, n - n // 3)
    else:
        # Giữ lại số 1, chia các số còn lại thành các nhóm như trên
        print(1, n - 1 - (n - 1) // 3)
''', '''
Thay hai số bằng hiệu của chúng thì tính chẵn lẻ của tổng không đổi. Vậy tổng nhỏ nhất là 0 nếu 1 + 2 + ... + N chẵn, là 1 nếu tổng này lẻ. Hãy thử bằng tay với N nhỏ để thấy luôn làm được.
Mỗi thao tác làm bảng bớt đi đúng một số. Muốn ít thao tác thì cuối cùng phải còn lại nhiều số nhất.
Mỗi số còn lại sinh ra từ một nhóm các số ban đầu. Nhóm cho ra số 0 cần ít nhất 3 số, vì các số ban đầu đôi một khác nhau. Ba số a, b, a + b tạo thành một nhóm như vậy.
Nếu tổng chẵn, có nhiều nhất N // 3 nhóm, nên cần ít nhất N - N // 3 thao tác.
Nếu tổng lẻ, giữ nguyên số 1 làm một nhóm riêng, N - 1 số còn lại chia thành nhiều nhất (N - 1) // 3 nhóm. Người ta chứng minh được rằng luôn chia được thành đúng từng đó nhóm.
''', ['3\n2\n4\n7', '1\n6'], lambda r: '\n'.join([str(t := r.randint(1, 4)), *(str(r.randint(1, 7)) for _ in range(t))]), lambda t: [_hieu_nho_nhat(n) for n in so(t)[1:]],
    an=[('8\n1\n2\n3\n4\n5\n6\n7\n8', 'Các giá trị nhỏ của N.')],
    lon=[(['100\n', R(3, 100, 1, 10 ** 15, '\n')], 'T lớn nhất.'), ('4\n1000000000000000000\n999999999999999999\n999999999999999998\n999999999999999997', 'N lớn nhất.')], ten={'N': '[x[0] for x in dong[1:]]'})


def _van_nghe2(t):
    (n, k, a, b), s = dong(t)
    tot = -1
    for c in combinations(range(n), k):
        viet = sum(i < b for i in c)
        if 2 * viet > k and 2 * sum(i < a for i in c) > viet:
            tot = max(tot, sum(s[i] for i in c))
    return tot


def _van_nghe(r):
    n = r.randint(1, 9)
    a, b = sorted((r.randint(0, n), r.randint(0, n)))
    return f"{n} {r.randint(1, n)} {a} {b}\n{' '.join(str(r.randint(1, r.choice([5, 50]))) for _ in range(n))}"


bai('icpc26re-e', 5, 'Tham lam, chặn kết quả trong một khoảng', '''
Có N tình nguyện viên, người thứ i có điểm nghệ thuật là S_i. Những người từ số 1 đến số A là người Đà Nẵng. Những người từ số 1 đến số B là người Việt Nam. Những người còn lại là người nước ngoài. Người Đà Nẵng nào cũng là người Việt Nam nên A ≤ B.
Ban tổ chức chọn đúng K người để biểu diễn văn nghệ sao cho:
- Trong những người được chọn, số người Việt Nam nhiều hơn một nửa.
- Trong những người Việt Nam được chọn, số người Đà Nẵng nhiều hơn một nửa.
Hãy tìm tổng điểm lớn nhất của những người được chọn.
Vào: dòng đầu là N, K, A và B; dòng thứ hai gồm N số S_i.
Ra: tổng điểm lớn nhất, hoặc -1 nếu không thể chọn được.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ K ≤ N, 0 ≤ A ≤ B ≤ N, 1 ≤ S_i ≤ 10^9.
''', '''
from itertools import accumulate

n, k, a, b = map(int, input().split())
s = list(map(int, input().split()))

def tong_dau(ds):
    """Phần tử thứ i là tổng của i điểm cao nhất."""
    return [0, *accumulate(sorted(ds, reverse=True))]

da_nang = tong_dau(s[:a])
noi_khac = tong_dau(s[a:b])
nuoc_ngoai = tong_dau(s[b:])

# tot[i]: trong i người điểm cao nhất không phải người Đà Nẵng, có bao nhiêu người Việt Nam
con_lai = sorted(range(a, n), key=lambda i: s[i], reverse=True)
tot = [0, *accumulate(int(i < b) for i in con_lai)]

kq = -1
for x in range(1, min(a, k) + 1):
    # x người Đà Nẵng, y người Việt Nam ở nơi khác, z người nước ngoài
    it = max(0, k // 2 + 1 - x, k - x - (n - b))
    nhieu = min(x - 1, b - a, k - x)
    if it <= nhieu:
        y = min(max(tot[k - x], it), nhieu)
        z = k - x - y
        kq = max(kq, da_nang[x] + noi_khac[y] + nuoc_ngoai[z])
print(kq)
''', '''
Trong mỗi loại (Đà Nẵng, nơi khác của Việt Nam, nước ngoài), nếu đã biết phải chọn bao nhiêu người thì luôn chọn những người điểm cao nhất. Vì vậy cần các tổng dồn sau khi xếp giảm dần.
Thử mọi số người Đà Nẵng x. Còn phải chia k - x chỗ cho y người Việt Nam ở nơi khác và z người nước ngoài.
Các điều kiện trở thành một khoảng của y: y < x, x + y nhiều hơn một nửa k, và y, z không vượt quá số người đang có.
Nếu bỏ qua các điều kiện, cách tốt nhất là lấy k - x người điểm cao nhất trong hai loại gộp lại, trong đó có tot[k - x] người Việt Nam.
Càng đi xa khỏi giá trị này thì tổng càng giảm. Vậy nếu nó nằm ngoài khoảng cho phép thì lấy đầu của khoảng ở phía gần nó nhất.
''', ['7 4 3 5\n5 1 4 9 8 7 6', '5 3 1 4\n3 9 9 2 8'], _van_nghe, _van_nghe2,
    an=[('1 1 1 1\n7', 'Chỉ có một người Đà Nẵng.'), ('1 1 0 0\n7', 'Chỉ có một người nước ngoài.'), ('6 6 4 6\n1 2 3 4 5 6', 'Phải chọn mọi người.'), ('8 5 4 4\n1 1 1 1 9 9 9 9', 'Không có người Việt Nam ở nơi khác.'), ('8 6 2 8\n5 5 5 5 5 5 5 5', 'Quá ít người Đà Nẵng.')],
    lon=[(['20000 9999 6000 12000\n', R(3, 20000, 1, 10 ** 9, ' ')], 'N lớn nhất.'), (['20000 20000 20000 20000\n', X(20000, '1000000000', ' ')], 'Tổng điểm lớn nhất.'), (['20000 15000 5000 9000\n', R(4, 5000, 1, 100, ' '), ' ', R(5, 15000, 100, 10 ** 6, ' ')], 'Người Đà Nẵng có điểm thấp.')], ngoai=('i',))


bai('icpc26re-f', 4, 'Danh sách, kiểm tra hai chiều', '''
Trang trại của bác Phạm có N con gà trống và M con gà mái. Con nào cũng đang yêu một con khác giới: gà trống số i yêu gà mái số A_i, gà mái số j yêu gà trống số B_j.
Một con gà trống và một con gà mái tạo thành cặp đôi hạnh phúc nếu chúng yêu nhau.
Hãy đếm số cặp đôi hạnh phúc.
Vào: dòng đầu là N và M; dòng thứ hai gồm N số A_i; dòng thứ ba gồm M số B_j.
Ra: số cặp đôi hạnh phúc.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ M ≤ 20000, 1 ≤ A_i ≤ M, 1 ≤ B_j ≤ N.
''', '''
n, m = map(int, input().split())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
dem = 0
for i in range(1, n + 1):
    mai = a[i - 1]
    if b[mai - 1] == i:
        dem += 1
print(dem)
''', '''
Mỗi con gà trống chỉ yêu một con gà mái, nên không cần thử mọi cặp.
Với gà trống i, xem con gà mái mà nó yêu đang yêu ai. Nếu là chính gà trống i thì đó là một cặp đôi hạnh phúc.
Chỉ cần duyệt N con gà trống. Nếu thử mọi cặp thì có tới 400 triệu cặp, quá chậm.
Chú ý các con gà được đánh số từ 1 còn danh sách trong Python đánh số từ 0.
''', ['3 4\n3 1 3\n2 1 3 2', '2 2\n2 1\n1 2'], lambda r: f"{(n := r.randint(1, 5))} {(m := r.randint(1, 5))}\n{' '.join(str(r.randint(1, m)) for _ in range(n))}\n{' '.join(str(r.randint(1, n)) for _ in range(m))}",
    lambda t: (lambda d: sum(d[1][i] == j + 1 and d[2][j] == i + 1 for i in range(d[0][0]) for j in range(d[0][1])))(dong(t)),
    an=[('1 1\n1\n1', 'Chỉ có một cặp.'), ('4 1\n1 1 1 1\n3', 'Mọi con gà trống yêu cùng một con gà mái.'), ('3 3\n2 3 1\n3 1 2', 'Con nào cũng có đôi.')],
    lon=[(['20000 20000\n', P(3, 20000), '\n', P(4, 20000)], 'N và M lớn nhất.'), (['20000 20000\n', X(20000, '20000', ' '), '\n', X(20000, '20000', ' ')], 'Mọi con gà cùng yêu một con.'), (['20000 5\n', R(5, 20000, 1, 5, ' '), '\n', R(6, 5, 1, 20000, ' ')], 'Rất ít gà mái.')], ngoai=('i', 'j'))


def _chia_nhom2(t):
    (n, _), *canh = dong(t)
    w = [[0] * n for _ in range(n)]
    for u, v, c in canh:
        w[u - 1][v - 1] = w[v - 1][u - 1] = c
    tot = []

    def di(nhom):
        if len(nhom) == n:
            tong = [[sum(w[u][v] for v in range(n) if nhom[v] == g) for g in range(1, max(nhom) + 1)] for u in range(n)]
            if all(tong[u] == tong[v] for u, v in combinations(range(n), 2) if nhom[u] == nhom[v]):
                tot.append((max(nhom), nhom))
            return
        for g in range(1, max(nhom, default=0) + 2):
            di([*nhom, g])
    di([])
    return list(min(tot))


def _do_thi(r):
    n = r.randint(1, 6)
    cap = r.sample(list(combinations(range(1, n + 1), 2)), r.randint(0, n * (n - 1) // 2))
    lon = r.choice([1, 1, 2, 3])
    return '\n'.join([f'{n} {len(cap)}', *(' '.join(map(str, r.sample(c, 2))) + f' {r.randint(1, lon)}' for c in cap)])


bai('icpc26re-g', 5, 'Tách nhóm dần cho tới khi ổn định', '''
Cho đồ thị vô hướng gồm N đỉnh và M cạnh, mỗi cạnh có một trọng số. Hãy chia các đỉnh thành các nhóm sao cho hai đỉnh cùng nhóm không thể phân biệt được. Nghĩa là nếu U và V cùng nhóm thì với mỗi nhóm G, tổng trọng số của các cạnh nối U với các đỉnh thuộc G bằng tổng trọng số của các cạnh nối V với các đỉnh thuộc G.
Trong mọi cách chia, chọn cách có ít nhóm nhất. Người ta chứng minh được rằng chỉ có duy nhất một cách như vậy.
Các nhóm được đánh số như sau: xét lần lượt các đỉnh 1, 2, ..., N, mỗi khi gặp một đỉnh có nhóm chưa được đánh số thì nhóm đó nhận số tiếp theo, bắt đầu từ 1.
Đề gốc mô tả một chuyến đi ngẫu nhiên trên đồ thị và nhận mọi cách đánh số. Bản này nêu thẳng điều kiện để hai đỉnh cùng nhóm.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm hai đỉnh khác nhau và trọng số W của cạnh nối chúng. Giữa hai đỉnh có nhiều nhất một cạnh.
Ra: dòng đầu là số nhóm; dòng thứ hai gồm N số, số thứ i là số của nhóm chứa đỉnh i.
Giới hạn: 1 ≤ N ≤ 300, 0 ≤ M ≤ 600, 1 ≤ W ≤ 10^9.
''', '''
n, m = map(int, input().split())
ke = [[] for _ in range(n)]
for _ in range(m):
    u, v, w = map(int, input().split())
    ke[u - 1].append((v - 1, w))
    ke[v - 1].append((u - 1, w))

nhom = [1] * n
so_nhom = 1
while True:
    so = {}
    moi = []
    for u in range(n):
        tong = {}
        for v, w in ke[u]:
            tong[nhom[v]] = tong.get(nhom[v], 0) + w
        # Hai đỉnh còn ở cùng nhóm nếu nhóm cũ và mọi tổng đều giống nhau
        khoa = (nhom[u], tuple(sorted(tong.items())))
        if khoa not in so:
            so[khoa] = len(so) + 1
        moi.append(so[khoa])
    if len(so) == so_nhom:
        break
    nhom = moi
    so_nhom = len(so)
print(so_nhom)
print(*nhom)
''', '''
Muốn ít nhóm nhất thì chỉ tách hai đỉnh ra khi bắt buộc. Ban đầu cho mọi đỉnh vào cùng một nhóm.
Với cách chia hiện tại, tính cho mỗi đỉnh tổng trọng số các cạnh nối nó tới từng nhóm. Hai đỉnh có các tổng khác nhau thì chắc chắn phải tách ra.
Tách nhóm xong thì các tổng lại thay đổi, nên phải tính lại. Cứ lặp cho tới khi không có nhóm nào bị tách thêm.
Dùng từ điển với khóa là nhóm cũ cùng danh sách các tổng, giá trị là số của nhóm mới. Duyệt các đỉnh theo thứ tự nên các nhóm tự được đánh số đúng như đề yêu cầu.
Số nhóm tăng sau mỗi lần lặp nên có không quá N lần lặp.
''', ['5 4\n1 2 3\n2 3 3\n3 4 3\n5 4 3', '4 2\n1 4 5\n2 3 6'], _do_thi, _chia_nhom2,
    an=[('1 0', 'Chỉ có một đỉnh.'), ('4 0', 'Không có cạnh nào.'), ('4 4\n1 2 7\n2 3 7\n3 4 7\n4 1 7', 'Mọi đỉnh giống hệt nhau.'), ('5 4\n1 2 1\n1 3 2\n1 4 1\n1 5 2', 'Hình sao có hai loại cạnh.'), ('5 3\n1 2 4\n3 4 2\n4 5 2', 'Tổng trọng số bằng nhau nhưng các đỉnh kề khác nhau.')],
    lon=[(['300 600\n', E(3, 300, 600, [1, 2])], 'N và M lớn nhất.'), ('300 299\n' + '\n'.join(f'{i} {i + 1} 1000000000' for i in range(1, 300)), 'Đường thẳng dài nên phải tách nhóm nhiều lần.'), ('300 300\n' + '\n'.join(f'{i} {i % 300 + 1} {1 + i % 3}' for i in range(1, 301)), 'Một vòng tròn lớn.'), (['200 90\n', E(5, 200, 90, [1, 1])], 'Nhiều mảnh nhỏ rời nhau.')],
    ten={'W': '[x[2] for x in dong[1:]]'}, ngoai=('U', 'V', 'G', 'i'))


def _ngoi_sao2(t):
    n, *y = so(t)
    cho = [range(n + 1) if v < 0 else (v,) for v in y]
    dem = 0
    for x1, x3, x4, x2, x6, x8 in product(cho[0], cho[2], cho[3], cho[1], cho[5], cho[7]):
        x9, x5, x10 = n - x1 - x3 - x6, n - x2 - x3 - x4, n - x2 - x6 - x8
        x7 = n - x1 - x4 - x10
        dem += x5 + x7 + x8 + x9 == n and x9 in cho[8] and x5 in cho[4] and x10 in cho[9] and x7 in cho[6]
    return dem


def _ngoi_sao(r):
    n = r.choice([1, 2, 2, 3, 4, 4])
    y = [-1] * 10
    for i in r.sample(range(10), r.choice([1, 2, 3, 5])):
        y[i] = r.randint(0, r.choice([1, n]))
    return f"{n}\n{' '.join(map(str, y))}"


bai('icpc26re-h', 5, 'Rút gọn bằng phương trình, đếm nhanh', '''
Một ngôi sao năm cánh được vẽ bằng 5 đường thẳng. Trên ngôi sao có 10 ô: 5 ô ở các đỉnh và 5 ô ở chỗ các đường thẳng cắt nhau. Gọi số ghi ở các ô là X1, X2, ..., X10. Mỗi đường thẳng đi qua đúng 4 ô:
- Đường thứ nhất: X2, X3, X4, X5.
- Đường thứ hai: X1, X3, X6, X9.
- Đường thứ ba: X1, X4, X7, X10.
- Đường thứ tư: X2, X6, X8, X10.
- Đường thứ năm: X5, X7, X8, X9.
Cần ghi vào mỗi ô một số nguyên không âm sao cho trên mỗi đường thẳng, tổng của 4 số bằng đúng N. Một số ô đã được ghi sẵn. Hãy đếm số cách ghi các ô còn lại.
Vào: dòng đầu là số N; dòng thứ hai gồm 10 số Y_i. Nếu Y_i = -1 thì ô thứ i còn trống, nếu không thì ô đó đã ghi sẵn số Y_i.
Ra: số cách ghi.
Giới hạn: 1 ≤ N ≤ 30, -1 ≤ Y_i ≤ N.
''', '''
n = int(input())
y = [0] + list(map(int, input().split()))

def cac_so(i):
    return range(n + 1) if y[i] < 0 else [y[i]]

def khoang(i, j, tong):
    """Ô i và ô j có tổng cho trước, tìm giá trị nhỏ nhất và lớn nhất của ô i."""
    it, nhieu = 0, tong
    if y[i] >= 0:
        it, nhieu = max(it, y[i]), min(nhieu, y[i])
    if y[j] >= 0:
        it, nhieu = max(it, tong - y[j]), min(nhieu, tong - y[j])
    return it, nhieu

dem = 0
for x1 in cac_so(1):
    for x3 in cac_so(3):
        for x4 in cac_so(4):
            # Cộng hai đường cuối rồi trừ ba đường đầu thì biết ngay x8
            hai_x8 = 2 * (x1 + x3 + x4) - n
            x8 = hai_x8 // 2
            if hai_x8 < 0 or hai_x8 % 2 == 1 or y[8] not in (-1, x8):
                continue
            it2, nhieu2 = khoang(2, 5, n - x3 - x4)
            it6, nhieu6 = khoang(6, 9, n - x1 - x3)
            it10, nhieu10 = khoang(10, 7, n - x1 - x4)
            for x2 in range(it2, nhieu2 + 1):
                # Đếm số giá trị của x6 để x6 + x10 bằng đúng phần còn lại
                con = n - x8 - x2
                cach = min(nhieu6, con - it10) - max(it6, con - nhieu10) + 1
                if cach > 0:
                    dem += cach
print(dem)
''', '''
Thử mọi giá trị của 10 ô thì quá nhiều. Có 5 phương trình nên chỉ cần thử một vài ô, các ô khác tự suy ra.
Thử X1, X3, X4. Khi đó biết các tổng X2 + X5, X6 + X9 và X7 + X10.
Cộng hai phương trình của đường thứ tư và đường thứ năm: 2 x X8 cộng với ba tổng vừa biết bằng 2 x N. Vậy X8 = X1 + X3 + X4 - N / 2. Nếu N lẻ thì không có cách nào.
Còn lại một phương trình: X2 + X6 + X10 = N - X8, mỗi ô nằm trong một khoảng đã biết. Khoảng này có tính cả các ô ghi sẵn: ô có sẵn số thì khoảng chỉ gồm một giá trị.
Thử tiếp X2 rồi đếm số giá trị của X6 bằng cách tìm giao của hai khoảng, không cần thêm vòng lặp.
''', ['4\n1 0 2 -1 -1 -1 -1 -1 -1 -1', '2\n-1 -1 -1 -1 -1 -1 -1 -1 -1 -1'], _ngoi_sao, _ngoi_sao2,
    an=[('1\n-1 -1 -1 -1 -1 -1 -1 -1 -1 -1', 'N lẻ thì không có cách nào.'), ('4\n1 1 1 1 1 1 1 1 1 1', 'Mọi ô đã được ghi sẵn.'), ('4\n4 4 4 4 4 4 4 4 4 4', 'Các ô ghi sẵn có tổng quá lớn.'), ('3\n-1 -1 -1 -1 3 -1 -1 -1 -1 -1', 'Chỉ có một ô ghi sẵn.')],
    lon=[(['30\n', X(10, '-1', ' ')], 'N lớn nhất, mọi ô còn trống.'), ('30\n-1 -1 -1 -1 -1 -1 7 -1 -1 -1', 'Một ô đã được ghi sẵn.'), ('28\n-1 -1 9 -1 -1 -1 -1 11 -1 3', 'Ba ô đã được ghi sẵn.'), ('30\n-1 30 -1 -1 -1 -1 -1 -1 -1 -1', 'Ô ghi sẵn số lớn nhất.')], ngoai=tuple(f'X{i}' for i in range(1, 11)) + ('i',))


def _mua_xe2(t):
    (n, k), do, xanh, gia = dong(t)
    tot = []
    for cach in product((do, xanh), repeat=k):
        da = set()
        for diem in cach:
            da.add(max((i for i in range(n) if i not in da), key=lambda i: diem[i]))
        tot.append(sum(gia[i] for i in da))
    return min(tot)


def _mua_xe(r):
    n = r.randint(1, 7)
    return '\n'.join([f'{n} {r.randint(1, n)}', *(' '.join(map(str, r.sample(range(1, 30), n))) for _ in range(2)), ' '.join(str(r.randint(1, r.choice([3, 20]))) for _ in range(n))])


bai('icpc26re-i', 5, 'Hai thứ tự, dời dần hai đầu', '''
Có N mẫu xe hơi. Mẫu thứ i có hai màu, giá G_i đồng như nhau. Cửa hàng số 1 chỉ bán xe màu đỏ, cửa hàng số 2 chỉ bán xe màu xanh. Minh chấm điểm cho từng mẫu xe: D_i điểm nếu là màu đỏ, X_i điểm nếu là màu xanh. Trong mỗi cửa hàng, các mẫu xe có điểm khác nhau.
Minh sẽ đi mua xe đúng K lần, mỗi lần vào một trong hai cửa hàng. Vừa bước vào cửa hàng, Minh mua ngay mẫu xe có điểm cao nhất ở đó trong các mẫu mà Minh chưa mua. Mẫu nào đã mua thì dù là màu nào Minh cũng không mua lại nữa.
Hãy chọn cửa hàng cho mỗi lần đi sao cho tổng số tiền nhỏ nhất.
Vào: dòng đầu là N và K; dòng thứ hai gồm N số D_i; dòng thứ ba gồm N số X_i; dòng thứ tư gồm N số G_i.
Ra: tổng số tiền nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ K ≤ N, 1 ≤ D_i ≤ 10^9, 1 ≤ X_i ≤ 10^9, 1 ≤ G_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
do = list(map(int, input().split()))
xanh = list(map(int, input().split()))
gia = list(map(int, input().split()))
thu_tu_do = sorted(range(n), key=lambda i: do[i], reverse=True)
thu_tu_xanh = sorted(range(n), key=lambda i: xanh[i], reverse=True)

# Các mẫu đã mua luôn gồm vài mẫu đầu của thứ tự đỏ và j mẫu đầu của thứ tự xanh
mua_do = [False] * n
mua_xanh = [False] * n
tong = 0
for i in thu_tu_xanh[:k]:
    mua_xanh[i] = True
    tong += gia[i]
it_nhat = tong
j = k
for i in thu_tu_do[:k]:
    mua_do[i] = True
    if not mua_xanh[i]:
        # Thêm một mẫu mới thì phải bỏ bớt một mẫu chỉ có trong phần xanh
        tong += gia[i]
        while True:
            j -= 1
            bo = thu_tu_xanh[j]
            mua_xanh[bo] = False
            if not mua_do[bo]:
                break
        tong -= gia[bo]
        it_nhat = min(it_nhat, tong)
print(it_nhat)
''', '''
Xếp các mẫu xe theo điểm đỏ giảm dần, và theo điểm xanh giảm dần. Mỗi lần vào cửa hàng, Minh mua mẫu đầu tiên chưa mua trong thứ tự của cửa hàng đó.
Vì vậy lúc nào các mẫu đã mua cũng gồm một đoạn đầu của thứ tự đỏ và một đoạn đầu của thứ tự xanh, gộp lại. Ngược lại, muốn được một tập như vậy thì cứ vào cửa hàng 1 trước, rồi mới vào cửa hàng 2.
Nếu cố định đoạn đầu của thứ tự đỏ thì đoạn của thứ tự xanh cũng cố định, vì tập phải có đúng K mẫu. Vậy chỉ có K + 1 tập cần xét.
Đi từ tập này sang tập kế tiếp: thêm một mẫu đỏ. Nếu mẫu đó đã nằm trong phần xanh thì tập không đổi. Nếu chưa thì phải bỏ bớt ở cuối phần xanh cho tới khi tập thật sự bớt đi một mẫu.
Cả hai đầu chỉ dời về một phía nên chỉ tốn thời gian sắp xếp.
''', ['4 2\n9 7 1 3\n2 5 8 6\n10 40 30 5', '3 3\n1 2 3\n3 1 2\n5 6 7'], _mua_xe, _mua_xe2,
    an=[('1 1\n4\n4\n9', 'Chỉ có một mẫu xe.'), ('5 2\n5 4 3 2 1\n5 4 3 2 1\n9 8 1 1 1', 'Hai thứ tự giống nhau.'), ('5 3\n5 4 3 2 1\n1 2 3 4 5\n9 1 1 1 9', 'Hai thứ tự ngược nhau.')],
    lon=[(['20000 9000\n', P(3, 20000), '\n', P(4, 20000), '\n', R(5, 20000, 1, 10 ** 9, ' ')], 'N lớn nhất.'), (['20000 20000\n', D(6, 20000, 1, 10 ** 9), '\n', P(7, 20000), '\n', X(20000, '1000000000', ' ')], 'Mua hết mọi mẫu xe.'), (['5000 10\n1000000000 ', D(8, 4999, 1, 10 ** 8), '\n', D(9, 4999, 1, 10 ** 8), ' 1000000000\n', R(10, 5000, 1, 1000, ' ')], 'K nhỏ.')], ten={'D_i': 'do', 'X_i': 'xanh', 'G_i': 'gia'}, ngoai=('i',))


@cache
def _bang_dung(n):
    """Mọi bảng thỏa hai điều kiện, thử từng hàng một."""
    hang = list(permutations(range(1, n + 1)))
    ds = [[]]
    for _ in range(n):
        ds = [[*b, h] for b in ds for h in hang if all(x != y for c in b for x, y in zip(c, h))]
    return [b for b in ds if all(b[j][b[i][j] - 1] == i + 1 for i in range(n) for j in range(n))]


def _dien_bang2(t):
    d = dong(t)
    n, q = d[0]
    bang = {(i, j): d[i + 1][j] for i in range(n) for j in range(n) if d[i + 1][j]}
    kq = []
    for lenh in [None, *d[n + 1:]]:
        if lenh:
            loai, i, j, *v = lenh
            if loai == 1:
                bang[i - 1, j - 1] = v[0]
            else:
                del bang[i - 1, j - 1]
        kq.append(sum(all(b[i][j] == v for (i, j), v in bang.items()) for b in _bang_dung(n)))
    return kq


def _dien_bang(r, n=None, q=None, sai=0.1, day=0.3):
    n, q = n or r.randint(1, 4), q or r.randint(1, 6)
    # Điền theo một bảng đúng để số cách không bằng 0 quá sớm
    mau = {}

    def gieo():
        k = r.randrange(n)
        mau.update({(i, j): (-i - j + k) % n + 1 for i in range(n) for j in range(n)})
    gieo()
    bang = {}
    for o in mau:
        if r.random() < day:
            bang[o] = r.randint(1, n) if r.random() < sai else mau[o]
    ra = [f'{n} {q}', *(' '.join(str(bang.get((i, j), 0)) for j in range(n)) for i in range(n))]
    for _ in range(q):
        trong = [o for o in mau if o not in bang]
        if trong and (not bang or r.random() < 0.5):
            o = r.choice(trong)
            bang[o] = r.randint(1, n) if r.random() < sai else mau[o]
            ra.append(f'1 {o[0] + 1} {o[1] + 1} {bang[o]}')
        else:
            o = r.choice(sorted(bang))
            del bang[o]
            ra.append(f'2 {o[0] + 1} {o[1] + 1}')
            if not bang:
                gieo()
    return '\n'.join(ra)


bai('icpc26re-j', 5, 'Quay lui, dùng bit để lọc', '''
Cho bảng gồm N hàng và N cột, đánh số từ 1. Cần ghi vào mỗi ô một số từ 1 đến N sao cho:
- Trong mỗi hàng và trong mỗi cột, không có số nào xuất hiện hai lần.
- Với mọi hàng I và cột J: nếu ô ở hàng I, cột J ghi số V thì ô ở hàng J, cột V phải ghi số I.
Một số ô đã được ghi sẵn. Có Q lệnh, mỗi lệnh thuộc một trong hai loại:
- 1 I J V: ghi số V vào ô ở hàng I, cột J. Trước đó ô này đang trống.
- 2 I J: xóa số ở hàng I, cột J. Trước đó ô này đang có số.
Hãy đếm số cách ghi các ô còn trống lúc ban đầu và sau mỗi lệnh. Các số đã ghi có thể vi phạm điều kiện, khi đó số cách bằng 0.
Vào: dòng đầu là N và Q; N dòng tiếp theo là bảng ban đầu, số 0 là ô trống; Q dòng cuối là các lệnh.
Ra: Q + 1 dòng, dòng đầu là số cách lúc ban đầu, mỗi dòng sau là số cách sau một lệnh.
Giới hạn: 1 ≤ N ≤ 6, 1 ≤ Q ≤ 500.
''', '''
n, q = map(int, input().split())
bang = {}
for i in range(n):
    for j, v in enumerate(map(int, input().split())):
        if v > 0:
            bang[i, j] = v - 1

# Quay lui để tìm mọi bảng đúng. co[i, j, v]: bit thứ t bằng 1 nếu bảng đúng thứ t có số v ở ô (i, j)
co = {(i, j, v): 0 for i in range(n) for j in range(n) for v in range(n)}
a = {}
so_bang = 0

def dien(o):
    global so_bang
    while o < n * n and divmod(o, n) in a:
        o += 1
    if o == n * n:
        for (i, j), v in a.items():
            co[i, j, v] |= 1 << so_bang
        so_bang += 1
        return
    i, j = divmod(o, n)
    for v in range(n):
        # Ghi v vào ô (i, j) thì phải ghi luôn i vào ô (j, v) và j vào ô (v, i)
        bo_ba = {(i, j): v, (j, v): i, (v, i): j}
        if not any(x in a for x in bo_ba):
            a.update(bo_ba)
            dien(o + 1)
            for x in bo_ba:
                del a[x]

dien(0)

def dem():
    con = (1 << so_bang) - 1
    for (i, j), v in bang.items():
        con &= co[i, j, v]
    return con.bit_count()

print(dem())
for _ in range(q):
    loai, i, j, *v = map(int, input().split())
    if loai == 1:
        bang[i - 1, j - 1] = v[0] - 1
    else:
        del bang[i - 1, j - 1]
    print(dem())
''', '''
Áp dụng điều kiện thứ hai ba lần: ghi V vào ô (I, J) thì phải ghi I vào ô (J, V) và ghi J vào ô (V, I). Vậy các ô luôn đi theo bộ ba.
Nếu mọi ô đều thỏa điều kiện này thì các hàng và các cột tự động không có số trùng. Vì thế chỉ cần quay lui: tìm ô trống đầu tiên, thử từng số V, ghi cả bộ ba nếu các ô đó còn trống.
Với N = 6 chỉ có 2880 bảng đúng, nên tìm hết một lần ngay từ đầu.
Sau mỗi lệnh phải đếm số bảng đúng khớp với mọi ô đã ghi. Duyệt cả 2880 bảng cho mỗi lệnh thì chậm. Hãy dùng số nhị phân: với mỗi ô và mỗi số, lưu một số nguyên mà bit thứ t cho biết bảng thứ t có khớp không.
Lấy phép & của các số ứng với mọi ô đã ghi, rồi đếm số bit 1.
''', ['3 3\n0 0 0\n0 2 0\n0 0 0\n1 1 3 2\n2 2 2\n1 1 1 3', '2 1\n0 0\n0 0\n1 2 2 2'], _dien_bang, _dien_bang2,
    an=[('1 1\n0\n1 1 1 1', 'Bảng chỉ có một ô.'), ('3 2\n1 1 0\n0 0 0\n0 0 0\n2 1 1\n2 1 2', 'Bảng ban đầu vi phạm điều kiện.')],
    lon=[(_dien_bang(random.Random(3), 6, 500, 0.02, 0.1), 'N và Q lớn nhất.'), (_dien_bang(random.Random(4), 6, 400, 0, 0), 'Bảng ban đầu trống.'), (_dien_bang(random.Random(5), 5, 300, 0.05, 0.3), 'Bảng 5 hàng 5 cột.')],
    ngoai=('I', 'J', 'V', 't'))


def _den_long2(t):
    (q, k, p), *ngay = dong(t)
    mon = set()
    kq = []
    for l, r in ngay:
        mon |= set(range(l, r + 1))
        x = sum(Fraction(c, min(p, c // k)) for c in mon) / len(mon)
        kq.append(x.numerator * pow(x.denominator, -1, 998244353) % 998244353)
    return kq


def _den_long(r):
    q, k = r.randint(1, 4), r.randint(1, 5)
    ra = [f'{q} {k} {r.randint(1, 6)}']
    for _ in range(q):
        a, b = sorted((r.randint(k, 30), r.randint(k, 30)))
        ra.append(f'{a} {min(b, a + r.randint(0, 12))}')
    return '\n'.join(ra)


def _den_long_lon(seed, q, k, p, lon, rong):
    r = random.Random(seed)
    ra = [f'{q} {k} {p}']
    for _ in range(q):
        a = r.randint(k, lon)
        ra.append(f'{a} {min(lon, a + r.randint(0, rong))}')
    return '\n'.join(ra)


bai('icpc26re-k', 5, 'Gộp đoạn, tổng theo từng khối', '''
Một quán mì Quảng tặng đèn hoa đăng cho khách: hóa đơn C đồng được tặng số đèn bằng thương nguyên của C chia cho K, nhưng nhiều nhất là P đèn. Như vậy trung bình khách trả C chia cho số đèn đồng để được một chiếc đèn.
Lúc đầu thực đơn chưa có món nào. Trong Q ngày, ở ngày thứ i chủ quán thêm các món có giá L_i, L_i + 1, ..., R_i đồng. Giá nào đã có món rồi thì không thêm nữa, nên các món luôn có giá khác nhau.
Mỗi ngày, sau khi thêm món, có một vị khách vào quán và chọn ngẫu nhiên đúng một món, mọi món có khả năng như nhau. Hãy tính trung bình (kỳ vọng) số tiền vị khách phải trả cho mỗi chiếc đèn.
Giá trị này viết được thành phân số tối giản A / B. Hãy in ra số X không âm, nhỏ hơn 998244353 sao cho X × B và A có cùng số dư khi chia cho 998244353.
Vào: dòng đầu là Q, K và P; Q dòng tiếp theo, mỗi dòng gồm L_i và R_i.
Ra: với mỗi ngày, in số X trên một dòng.
Giới hạn: 1 ≤ Q ≤ 300, 1 ≤ K ≤ 10^6, 1 ≤ P ≤ 50000, K ≤ L_i ≤ R_i ≤ 9 × 10^8.
''', '''
MOD = 998244353
q, k, p = map(int, input().split())
# nghich[i]: nghịch đảo của i, h[i] = 1 + 1/2 + ... + 1/i
nghich = [0, 1]
h = [0, 1]
for i in range(2, p + 1):
    nghich.append((MOD - MOD // i) * nghich[MOD % i] % MOD)
    h.append((h[-1] + nghich[i]) % MOD)

def tong_tu_k(c):
    """Tổng số tiền cho mỗi chiếc đèn của các giá K, K + 1, ..., c."""
    if c < k:
        return 0
    den = min(c // k, p)
    # Các khối đầy đủ: khối x gồm các giá từ x * k đến x * k + k - 1, được tặng x đèn
    day_du = (den - 1) * k * k + k * (k - 1) // 2 * h[den - 1]
    # Khối cuối cùng: các giá từ den * k đến c, được tặng den đèn
    cuoi = (den * k + c) * (c - den * k + 1) // 2 * nghich[den]
    return (day_du + cuoi) % MOD

doan = []  # các đoạn giá đang có trong thực đơn, không đoạn nào giao nhau
tong = 0
so_mon = 0
for _ in range(q):
    l, r = map(int, input().split())
    giu = []
    for x, y in doan:
        if y < l or r < x:
            giu.append((x, y))
        else:
            # Hai đoạn có giá chung nên gộp lại thành một
            tong -= tong_tu_k(y) - tong_tu_k(x - 1)
            so_mon -= y - x + 1
            l = min(l, x)
            r = max(r, y)
    doan = giu + [(l, r)]
    tong += tong_tu_k(r) - tong_tu_k(l - 1)
    so_mon += r - l + 1
    print(tong * pow(so_mon, -1, MOD) % MOD)
''', '''
Thực đơn là hợp của nhiều đoạn giá. Lưu các đoạn không giao nhau: khi thêm một đoạn mới, gộp nó với mọi đoạn có giá chung với nó.
Khi gộp, trừ phần đóng góp của các đoạn cũ rồi cộng phần đóng góp của đoạn mới. Vậy cần tính nhanh tổng của C chia cho số đèn với C chạy trong một đoạn.
Dùng tổng dồn: tổng trong một đoạn bằng tổng từ K tới đầu phải trừ tổng từ K tới ngay trước đầu trái.
Các giá từ x × K đến x × K + K - 1 cùng được tặng x đèn, gọi là khối x. Tổng của cả khối là K × K + K × (K - 1) / 2 / x. Cộng các khối 1, 2, 3, ... thì chỉ cần tổng 1 + 1/2 + 1/3 + ... đã tính sẵn.
Phép chia cho x trở thành phép nhân với nghịch đảo của x theo số dư.
''', ['2 4 2\n6 9\n8 13', '3 1 3\n1 1\n5 6\n3 3'], _den_long, _den_long2,
    an=[('1 1 1\n1 1', 'Các số nhỏ nhất.'), ('4 2 3\n10 12\n2 4\n6 6\n3 11', 'Đoạn cuối gộp ba đoạn trước.'), ('3 5 4\n7 20\n9 12\n7 20', 'Thêm đoạn mới mà thực đơn không đổi.')],
    lon=[(_den_long_lon(3, 300, 700, 50000, 9 * 10 ** 8, 10 ** 6), 'Q và P lớn nhất.'), (_den_long_lon(4, 200, 10 ** 6, 800, 9 * 10 ** 8, 10 ** 7), 'K lớn nhất.'), (_den_long_lon(5, 300, 3, 100, 10 ** 5, 20), 'Nhiều đoạn nhỏ rời nhau.'), ('2 1 7\n1 900000000\n5 8', 'Đoạn giá dài nhất.')],
    ten={'L_i': '[x[0] for x in dong[1:]]', 'R_i': '[x[1] for x in dong[1:]]'}, ngoai=('A', 'B', 'C', 'X', 'x', 'i'))


def _doan_so2(t):
    d = [x.split() for x in t.split('\n')]
    n, m = map(int, d[0])

    def hop(p, l, r, v, loai):
        return {'LON': max, 'NHO': min}[loai](p[int(l) - 1:int(r)]) == int(v)
    ds = [p for p in permutations(range(1, n + 1)) if all(hop(p, *x) for x in d[1:m + 1])]
    return ' '.join(str(sum(hop(p, *d[m + 1], loai) for p in ds)) for loai in ('LON', 'NHO'))


def _doan_so(r, n=None, m=None):
    n = n or r.randint(2, 6)
    doan = list(combinations(range(1, n + 1), 2))
    m = min(m if m is not None else r.randint(0, 4), len(doan) - 1)
    p = r.sample(range(1, n + 1), n)
    ra = [f'{n} {m}']
    for i, (a, b) in enumerate(r.sample(doan, m + 1)):
        loai, f = r.choice([('LON', max), ('NHO', min)])
        ra.append(f'{a} {b} {f(p[a - 1:b])}' + (f' {loai}' if i < m else ''))
    return '\n'.join(ra)


bai('icpc26re-l', 5, 'Quy hoạch động trên tập con', '''
An có một dãy A là một hoán vị của các số từ 1 đến N. Bình biết N nhưng không biết dãy A. Hai bạn chơi một trò chơi gồm nhiều lượt. Trong mỗi lượt:
- Bình chọn hai vị trí L < R.
- An nói một số V, là số lớn nhất hoặc số nhỏ nhất trong các số A_L, ..., A_R, nhưng không cho biết là loại nào.
- Bình đoán xem V là số lớn nhất hay số nhỏ nhất, rồi An cho biết sự thật.
Hai bạn đã chơi M lượt và đang ở lượt tiếp theo: Bình đã chọn L, R và An vừa nói V. Để đoán cho tốt, Bình muốn biết trong các hoán vị phù hợp với M lượt trước, có bao nhiêu hoán vị mà V là số lớn nhất của đoạn đang xét, và bao nhiêu hoán vị mà V là số nhỏ nhất của đoạn đó.
Đề gốc là bài hỏi đáp trực tiếp với máy chấm. Bản này chỉ hỏi về một lượt.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm L, R, V và chữ LON (V là số lớn nhất) hoặc NHO (V là số nhỏ nhất); dòng cuối gồm L, R, V của lượt đang chơi. An luôn nói thật.
Ra: hai số đếm được, trên một dòng.
Giới hạn: 2 ≤ N ≤ 12, 0 ≤ M ≤ 60.
''', '''
n, m = map(int, input().split())
truoc = [input().split() for _ in range(m)]
cuoi = input().split()

def dem(cac_luot):
    """Số hoán vị phù hợp với mọi lượt."""
    # duoc[i][x]: vị trí i có thể chứa số x, cả hai đánh số từ 0
    duoc = [[True] * n for _ in range(n)]
    for l, r, v, loai in cac_luot:
        l, r, v = int(l) - 1, int(r) - 1, int(v) - 1
        for i in range(n):
            if l <= i <= r:
                # Các số trong đoạn không được vượt qua v
                for x in range(n):
                    if loai == 'LON' and x > v or loai == 'NHO' and x < v:
                        duoc[i][x] = False
            else:
                duoc[i][v] = False
    # cach[tap]: số cách dùng đúng các số trong tap cho các vị trí đầu tiên
    cach = [0] * 2 ** n
    cach[0] = 1
    for tap in range(2 ** n - 1):
        if cach[tap] > 0:
            i = tap.bit_count()
            for x in range(n):
                if duoc[i][x] and tap >> x & 1 == 0:
                    cach[tap | 1 << x] += cach[tap]
    return cach[-1]

print(dem(truoc + [cuoi + ['LON']]), dem(truoc + [cuoi + ['NHO']]))
''', '''
Thử cả hai trường hợp: coi V là số lớn nhất, rồi coi V là số nhỏ nhất, mỗi lần đếm số hoán vị phù hợp với tất cả các lượt.
Một lượt "V là số lớn nhất của đoạn từ L đến R" có nghĩa là: số V nằm ở một vị trí trong đoạn, và mọi vị trí trong đoạn chỉ chứa các số không quá V.
Như vậy mỗi lượt chỉ cấm một số cặp (vị trí, số). Gom hết các điều cấm vào một bảng đúng sai.
Còn lại bài toán: đếm số cách xếp các số vào các vị trí sao cho không phạm điều cấm nào. Có 12! hoán vị nên không thể thử hết.
Xếp lần lượt từng vị trí. Muốn xếp tiếp chỉ cần biết những số nào đã dùng, không cần biết thứ tự của chúng. Dùng số nhị phân để biểu diễn tập các số đã dùng, có 2^N tập.
''', ['4 2\n1 3 4 LON\n2 4 1 NHO\n1 2 3', '3 0\n1 3 3'], _doan_so, _doan_so2,
    an=[('2 0\n1 2 1', 'Chỉ có hai số.'), ('5 3\n1 2 3 LON\n2 3 3 LON\n4 5 1 NHO\n1 5 5', 'Biết chắc vị trí của số 3.'), ('6 2\n1 6 1 NHO\n1 3 4 LON\n4 6 1', 'Lượt đang chơi hỏi về một số đã nhắc tới.')],
    lon=[('12 0\n1 12 6', 'N lớn nhất, chưa có lượt nào.'), ('12 1\n3 9 11 LON\n5 6 4', 'N lớn nhất, mới có một lượt.'), (_doan_so(random.Random(3), 12, 60), 'M lớn nhất.'), (_doan_so(random.Random(4), 12, 5), 'Một vài lượt.'), (_doan_so(random.Random(5), 11, 3), 'N lẻ.')],
    ngoai=('L', 'R', 'V', 'A_L', 'A_R'))


def _xa_gan2(t):
    (n, m, p), x, *canh = dong(t)
    d = [[10 ** 9] * (n + 1) for _ in range(n + 1)]
    for u, v, c in canh:
        d[u][v] = d[v][u] = min(d[u][v], c)
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                d[i][j] = min(d[i][j], max(d[i][k], d[k][j]))
    xa, gan = [], []
    for i in range(p):
        gia = {j: d[x[i]][x[j]] for j in range(p) if j != i}
        xa.append(min(j for j in gia if gia[j] == max(gia.values())) + 1)
        gan.append(max(j for j in gia if gia[j] == min(gia.values())) + 1)
    return [xa, gan]


def _xa_gan(r, n=None, m=None, p=None, gan=0):
    n = n or r.randint(2, 7)
    canh = [(max(1, i - r.randint(1, gan)) if gan else r.randint(1, i - 1), i) for i in range(2, n + 1)]
    while len(canh) < (m or n + r.randint(0, 4)):
        canh.append(tuple(r.sample(range(1, n + 1), 2)))
    r.shuffle(canh)
    gia = r.sample(range(1, len(canh) + 1), len(canh))
    p = p or r.randint(2, n)
    return '\n'.join([f'{n} {len(canh)} {p}', ' '.join(map(str, r.sample(range(1, n + 1), p))), *(f'{u} {v} {c}' for (u, v), c in zip(canh, gia))])


bai('icpc26re-m', 5, 'Cây khung nhỏ nhất, gộp các thành phần', '''
Cho đồ thị vô hướng liên thông gồm N đỉnh và M cạnh, các cạnh có giá khác nhau. Có P đỉnh đặc biệt là X_1, X_2, ..., X_P.
Giá của một đường đi là giá của cạnh đắt nhất trên đường đó. Gọi D(u, v) là giá nhỏ nhất của các đường đi từ đỉnh u đến đỉnh v.
Với mỗi i từ 1 đến P, xét các giá trị D(X_i, X_j) với mọi j khác i:
- XA(i) là chỉ số j nhỏ nhất sao cho D(X_i, X_j) lớn nhất.
- GAN(i) là chỉ số j lớn nhất sao cho D(X_i, X_j) nhỏ nhất.
Hãy tính XA(i) và GAN(i) với mọi i.
Vào: dòng đầu là N, M và P; dòng thứ hai gồm P số X_i khác nhau; M dòng cuối, mỗi dòng gồm hai đầu của một cạnh và giá C của cạnh đó. Giữa hai đỉnh có thể có nhiều cạnh.
Ra: dòng đầu gồm các số XA(1), XA(2), ..., XA(P); dòng thứ hai gồm các số GAN(1), GAN(2), ..., GAN(P).
Giới hạn: 2 ≤ N ≤ 400, 1 ≤ M ≤ 1500, 2 ≤ P ≤ N, 1 ≤ C ≤ M.
''', '''
n, m, p = map(int, input().split())
x = list(map(int, input().split()))
canh = []
for _ in range(m):
    u, v, c = map(int, input().split())
    canh.append((c, u, v))

cha = list(range(n + 1))
ds = [[] for _ in range(n + 1)]  # chỉ số của các đỉnh đặc biệt trong mỗi thành phần
for i in range(p):
    ds[x[i]].append(i + 1)
xa = [0] * (p + 1)
gan = [0] * (p + 1)

def goc(u):
    while cha[u] != u:
        cha[u] = cha[cha[u]]
        u = cha[u]
    return u

for _, u, v in sorted(canh):
    a, b = goc(u), goc(v)
    if a == b:
        continue
    if ds[a] and ds[b]:
        # Với i ở phần này và j ở phần kia, D(X_i, X_j) đúng bằng giá của cạnh đang xét
        for nay, kia in (ds[a], ds[b]), (ds[b], ds[a]):
            if len(nay) == 1:
                gan[nay[0]] = max(kia)
            if len(ds[a]) + len(ds[b]) == p:
                nho = min(kia)
                for i in nay:
                    xa[i] = nho
    cha[b] = a
    ds[a] += ds[b]
print(*xa[1:])
print(*gan[1:])
''', '''
Xét các cạnh theo giá tăng dần và gộp các thành phần liên thông, giống như khi tìm cây khung nhỏ nhất. Hai đỉnh được nối với nhau lần đầu tiên khi xét tới cạnh có giá c thì D của chúng bằng đúng c.
Khi một cạnh gộp hai phần, mọi cặp gồm một đỉnh ở phần này và một đỉnh ở phần kia có cùng một giá trị D. Các cặp được gộp sau có D lớn hơn.
GAN(i): lần đầu tiên phần chứa X_i được gộp với một phần khác cũng có đỉnh đặc biệt. Lúc đó phần chứa X_i chỉ có một đỉnh đặc biệt là chính nó. Đáp số là chỉ số lớn nhất ở phần kia.
XA(i): lần gộp cuối cùng, khi hai phần có tổng cộng đủ P đỉnh đặc biệt. Đáp số là chỉ số nhỏ nhất ở phần kia.
Với mỗi phần chỉ cần lưu danh sách chỉ số của các đỉnh đặc biệt.
''', ['5 5 3\n2 5 4\n1 2 3\n2 3 1\n3 4 5\n4 5 2\n1 5 4', '2 1 2\n2 1\n1 2 1'], _xa_gan, _xa_gan2,
    an=[('3 4 3\n1 2 3\n1 2 4\n2 1 1\n2 3 3\n3 1 2', 'Có hai cạnh nối cùng một cặp đỉnh.'), ('6 5 2\n6 1\n1 2 1\n2 3 2\n3 4 5\n4 5 3\n5 6 4', 'Chỉ có hai đỉnh đặc biệt.'), ('5 4 5\n5 4 3 2 1\n1 2 1\n1 3 2\n1 4 3\n1 5 4', 'Mọi đỉnh đều đặc biệt.')],
    lon=[(_xa_gan(random.Random(3), 400, 1500, 400), 'N, M và P lớn nhất.'), (_xa_gan(random.Random(4), 400, 450, 300, 2), 'Đồ thị dài và hẹp.'), (_xa_gan(random.Random(5), 390, 1400, 20), 'Ít đỉnh đặc biệt.')],
    ten={'C': '[x[2] for x in dong[2:]]'}, ngoai=('X_1', 'X_2', 'X_P', 'X_i', 'X_j', 'D', 'XA', 'GAN', 'i', 'j', 'u', 'v', 'c'))
