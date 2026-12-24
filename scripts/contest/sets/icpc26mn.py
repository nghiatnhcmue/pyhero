"""ICPC miền Nam 2026. PyHero viết lại đề, lời giải và test.

Đề gốc có bài nhận nhiều đáp án, bản này chọn một đáp án duy nhất:
c: chốt luôn là số nhỏ nhất. f: mỗi người được chọn nhiều nhất một lần. i: thứ tự nhỏ nhất theo thứ tự từ điển.
"""
import random
from fractions import Fraction
from heapq import heappop, heappush
from itertools import combinations, permutations
from math import cos, hypot, pi, sin

from kit import L, R, S, T, X, bai, dong, lam_tron


def _bi_a2(t):
    (n, m, x, y, a, b), _, *hoi = dong(t)

    def di(p, v, dai, giay):
        """Đi từng đơn vị một, chạm thành thì quay lại."""
        huong = 1 if v > 0 else -1
        for _ in range(abs(v) * giay):
            if not 1 <= p + huong <= dai:
                huong = -huong
            p += huong
        return p
    return [(di(x, a, n, t), di(y, b, m, t)) for t, in hoi]


def _bi_a(r):
    n, m, q = r.randint(2, 7), r.randint(2, 7), r.randint(1, 5)
    return '\n'.join([f'{n} {m} {r.randint(1, n)} {r.randint(1, m)} {r.randint(-5, 5)} {r.randint(-5, 5)}', str(q), *(str(r.randint(0, 12)) for _ in range(q))])


bai('icpc26mn-a', 5, 'Trải phẳng chuyển động, chia lấy dư', '''
Trên một bàn bi-a hình chữ nhật, tâm của quả bóng chỉ di chuyển trong vùng có hoành độ từ 1 đến N và tung độ từ 1 đến M. Lúc đầu tâm bóng ở điểm (X, Y).
Bóng được đánh đi với vận tốc (A, B), nghĩa là trong mỗi giây, nếu không gặp thành bàn thì hoành độ thay đổi A đơn vị và tung độ thay đổi B đơn vị. Bóng không bao giờ chậm lại.
Khi hoành độ của tâm bóng tới 1 hoặc tới N, bóng đập vào thành bàn và số A đổi dấu. Khi tung độ của tâm bóng tới 1 hoặc tới M thì số B đổi dấu. Hai việc này có thể xảy ra cùng lúc, và có thể xảy ra nhiều lần trong một giây. Nếu lúc đầu bóng đã sát thành và đang hướng vào thành thì bóng bật ra ngay.
Có Q câu hỏi, mỗi câu hỏi cho số T. Hãy tìm vị trí của tâm bóng sau đúng T giây.
Vào: dòng đầu là N, M, X, Y, A và B; dòng thứ hai là số Q; Q dòng tiếp theo, mỗi dòng là một số T.
Ra: với mỗi câu hỏi, in hoành độ và tung độ của tâm bóng trên một dòng.
Giới hạn: 2 ≤ N ≤ 10^9, 2 ≤ M ≤ 10^9, 1 ≤ X ≤ N, 1 ≤ Y ≤ M, -10^9 ≤ A ≤ 10^9, -10^9 ≤ B ≤ 10^9, 1 ≤ Q ≤ 120, 0 ≤ T ≤ 10^9.
''', '''
n, m, x, y, a, b = map(int, input().split())
q = int(input())

def vi_tri(dau, quang_duong, dai):
    # Đi hết một vòng tới thành bên kia rồi quay về mất 2 * (dai - 1) đơn vị
    vong = 2 * (dai - 1)
    p = (dau - 1 + quang_duong) % vong
    return min(p, vong - p) + 1

for _ in range(q):
    t = int(input())
    print(vi_tri(x, a * t, n), vi_tri(y, b * t, m))
''', '''
Hoành độ và tung độ thay đổi độc lập với nhau, nên giải bài toán trên một đường thẳng rồi dùng hai lần.
Thay vì cho bóng bật lại, hãy tưởng tượng lật chiếc bàn sang bên kia thành bàn. Bóng cứ đi thẳng qua một dãy bàn, bàn thường và bàn bị lật xen kẽ nhau.
Cứ đi 2 x (N - 1) đơn vị thì bóng trở về đúng trạng thái cũ. Vì vậy lấy số dư của quãng đường khi chia cho 2 x (N - 1).
Nếu số dư không quá N - 1 thì bóng đang ở lượt đi, nếu lớn hơn thì bóng đang ở lượt về. Có thể viết gọn bằng hàm min.
Phép lấy số dư của Python luôn cho kết quả không âm, kể cả khi vận tốc âm.
''', ['6 4 3 1 2 -1\n4\n0\n1\n2\n5', '5 5 5 5 1 1\n2\n1\n8'], _bi_a, _bi_a2,
    an=[('2 2 1 2 1 1\n3\n0\n1\n2', 'Bàn nhỏ nhất.'), ('7 3 4 2 0 0\n2\n0\n9', 'Bóng đứng yên.'), ('9 8 9 1 -3 7\n1\n12', 'Bóng bật nhiều lần trong một giây.')],
    lon=[(['1000000000 999999999 123456789 987654321 1000000000 -1000000000\n120\n', R(3, 118, 0, 10 ** 9, '\n'), '\n0\n1000000000'], 'Q lớn nhất, bàn rất lớn.'), (['999999999 1000000000 999999999 1000000000 -1000000000 1000000000\n100\n', R(4, 100, 0, 10 ** 9, '\n')], 'Bóng bắt đầu ở góc bàn.'), (['2 1000 1 7 999999999 -31\n120\n', R(5, 120, 0, 10 ** 6, '\n')], 'Bàn rất hẹp.')],
    ten={'T': '[x[0] for x in dong[2:]]'})


def _nang_luong2(t):
    (n, m, p, q, k), *d = dong(t)
    return [sum(s + a * (x - x1) + b * (y - y1) + c * (z - z1) for x1, y1, z1, x2, y2, z2, s, a, b, c in d[:q]
                if x1 <= x <= x2 and y1 <= y <= y2 and z1 <= z <= z2) for x, y, z in d[q:]]


def _nang_luong(r):
    co = [r.randint(1, 4) for _ in range(3)]
    q, k = r.randint(1, 4), r.randint(1, 5)
    ra = [' '.join(map(str, [*co, q, k]))]
    for _ in range(q):
        goc = [sorted((r.randint(1, x), r.randint(1, x))) for x in co]
        ra.append(' '.join(map(str, [*(g[0] for g in goc), *(g[1] for g in goc), *(r.randint(-9, 9) for _ in range(4))])))
    return '\n'.join([*ra, *(' '.join(str(r.randint(1, x)) for x in co) for _ in range(k))])


bai('icpc26mn-b', 5, 'Mảng hiệu ba chiều', '''
Một khối tinh thể gồm N × M × P ô, mỗi ô có ba tọa độ x, y, z, với x từ 1 đến N, y từ 1 đến M, z từ 1 đến P. Lúc đầu mọi ô có năng lượng bằng 0.
Khối tinh thể được kích hoạt Q lần. Mỗi lần kích hoạt cho hai góc đối diện của một hình hộp, góc thứ nhất (x1, y1, z1) có cả ba tọa độ không lớn hơn góc thứ hai (x2, y2, z2), và bốn số S, A, B, C. Mỗi ô (x, y, z) nằm trong hình hộp được cộng thêm năng lượng bằng
S + A × (x - x1) + B × (y - y1) + C × (z - z1).
Các số S, A, B, C có thể âm. Sau tất cả các lần kích hoạt, người ta kiểm tra K ô. Hãy cho biết năng lượng của mỗi ô đó.
Vào: dòng đầu là N, M, P, Q và K; Q dòng tiếp theo, mỗi dòng gồm x1, y1, z1, x2, y2, z2, S, A, B, C; K dòng cuối, mỗi dòng gồm ba tọa độ của một ô cần kiểm tra.
Ra: năng lượng của từng ô, mỗi số một dòng.
Giới hạn: 1 ≤ N ≤ 16, 1 ≤ M ≤ 16, 1 ≤ P ≤ 16, 1 ≤ Q ≤ 5000, 1 ≤ K ≤ 200, -10^6 ≤ S ≤ 10^6, -10^6 ≤ A ≤ 10^6, -10^6 ≤ B ≤ 10^6, -10^6 ≤ C ≤ 10^6.
''', '''
n, m, p, q, k = map(int, input().split())
# Ô (x, y, z) được lưu ở vị trí x * RONG + y * CAO + z của danh sách
CAO = p + 2
RONG = (m + 2) * CAO
so_o = (n + 2) * RONG
# Năng lượng của một ô được viết thành so_du + he_x * x + he_y * y + he_z * z
so_du = [0] * so_o
he_x = [0] * so_o
he_y = [0] * so_o
he_z = [0] * so_o

for _ in range(q):
    x1, y1, z1, x2, y2, z2, s, a, b, c = map(int, input().split())
    s -= a * x1 + b * y1 + c * z1
    for x, dau_x in (x1 * RONG, 1), ((x2 + 1) * RONG, -1):
        for y, dau_y in (y1 * CAO, dau_x), ((y2 + 1) * CAO, -dau_x):
            for o, dau in (x + y + z1, dau_y), (x + y + z2 + 1, -dau_y):
                so_du[o] += dau * s
                he_x[o] += dau * a
                he_y[o] += dau * b
                he_z[o] += dau * c

# Cộng dồn lần lượt theo ba chiều
for mang in so_du, he_x, he_y, he_z:
    for buoc in 1, CAO, RONG:
        for o in range(buoc, so_o):
            mang[o] += mang[o - buoc]

for _ in range(k):
    x, y, z = map(int, input().split())
    o = x * RONG + y * CAO + z
    print(so_du[o] + he_x[o] * x + he_y[o] * y + he_z[o] * z)
''', '''
Cộng trực tiếp vào từng ô của hình hộp thì mỗi lần kích hoạt có thể tốn hơn 4000 phép cộng.
Viết lại phần năng lượng được cộng: (S - A x x1 - B x y1 - C x z1) + A x x + B x y + C x z. Với mỗi lần kích hoạt, bốn hệ số này giống nhau ở mọi ô trong hình hộp.
Vậy chỉ cần bài toán đơn giản hơn: cộng cùng một số vào mọi ô của một hình hộp. Dùng mảng hiệu ba chiều: chỉ sửa 8 góc với dấu cộng trừ xen kẽ.
Làm như thế cho bốn mảng hệ số. Cuối cùng cộng dồn theo từng chiều thì được hệ số thật của mỗi ô.
Năng lượng của ô (x, y, z) được tính bằng cách thay x, y, z vào công thức.
''', ['3 2 2 2 3\n1 1 1 3 2 1 5 2 -1 4\n2 1 1 2 2 2 10 7 3 1\n1 2 1\n2 2 1\n3 1 2', '1 1 4 1 2\n1 1 2 1 1 4 0 9 9 5\n1 1 4\n1 1 1'], _nang_luong, _nang_luong2,
    an=[('1 1 1 1 1\n1 1 1 1 1 1 -7 1 2 3\n1 1 1', 'Khối chỉ có một ô.'), ('2 3 2 2 2\n1 1 1 2 3 2 1 10 100 1000\n1 1 1 2 3 2 -1 -10 -100 -1000\n2 3 2\n1 2 1', 'Hai lần kích hoạt bù trừ nhau.')],
    lon=[(['16 16 16 5000 200\n', L(3, 4000, [1, 8], [1, 8], [1, 8], [9, 16], [9, 16], [9, 16], *[[-10 ** 6, 10 ** 6]] * 4), '\n', L(4, 1000, [1, 3], [5, 9], [7, 12], [4, 16], [9, 11], [12, 16], *[[-10 ** 6, 10 ** 6]] * 4), '\n', L(5, 200, [1, 16], [1, 16], [1, 16])], 'Các giới hạn lớn nhất.'),
         (['16 1 9 2000 60\n', X(1000, '1 1 1 16 1 9 1000000 1000000 1000000 1000000', '\n'), '\n', X(1000, '3 1 2 15 1 8 -1000000 -1000000 -1000000 -1000000', '\n'), '\n', L(6, 60, [1, 16], [1, 1], [1, 9])], 'Các hệ số lớn nhất và nhỏ nhất.')],
    ten={'S': '[x[6] for x in dong[1:q + 1]]', 'A': '[x[7] for x in dong[1:q + 1]]', 'B': '[x[8] for x in dong[1:q + 1]]', 'C': '[x[9] for x in dong[1:q + 1]]'}, ngoai=('x', 'y', 'z'))


def _sap_xep_cham2(t):
    (n,), ds = dong(t)

    def chay(a):
        """Chạy đúng hàm trong đề, trả về TONG và cho biết chốt có luôn nhỏ nhất không."""
        lay = iter(ds)
        tong, nho_nhat = 0, True
        ngan = [list(a)]
        while ngan:
            doan = ngan.pop()
            if doan:
                tong += len(doan)
                chot = doan[next(lay) % len(doan)]
                nho_nhat &= chot == min(doan)
                ngan += [[x for x in doan if x > chot], [x for x in doan if x < chot]]
        return tong, nho_nhat
    tot = max((*chay(a), a) for a in permutations(range(1, n + 1)))
    return [tot[0], tot[2]]


bai('icpc26mn-c', 5, 'Suy luận ngược, xóa phần tử trong danh sách', '''
Bình viết một hàm để sắp xếp một đoạn liên tiếp của dãy A gồm N số khác nhau. Hàm làm như sau:
- Nếu đoạn không có số nào thì không làm gì.
- Cộng độ dài của đoạn vào biến TONG (lúc đầu TONG bằng 0).
- Lấy số tiếp theo trong dãy C_1, C_2, ..., C_N. Gọi số đó là V và độ dài đoạn là D. Số ở vị trí thứ V mod D của đoạn, tính từ 0, được chọn làm chốt.
- Chuyển các số nhỏ hơn chốt sang bên trái chốt, các số lớn hơn chốt sang bên phải chốt. Trong mỗi bên, thứ tự trước sau của các số được giữ nguyên.
- Gọi chính hàm này để sắp xếp đoạn bên trái chốt, rồi gọi để sắp xếp đoạn bên phải chốt.
Bình gọi hàm này cho cả dãy A. Mỗi số của A được chọn làm chốt đúng một lần nên dãy C được dùng hết.
Biết trước dãy C, hãy tìm một hoán vị A của các số từ 1 đến N để TONG lớn nhất. Có nhiều hoán vị như vậy, hãy chọn hoán vị mà trong mọi lần gọi, chốt luôn là số nhỏ nhất của đoạn.
Vào: dòng đầu là số N; dòng thứ hai gồm N số C_i.
Ra: dòng đầu là giá trị lớn nhất của TONG; dòng thứ hai là hoán vị tìm được.
Giới hạn: 1 ≤ N ≤ 700, 0 ≤ C_i ≤ 10^9.
''', '''
n = int(input())
c = list(map(int, input().split()))
# Các vị trí của dãy A chưa được gán số, xếp theo thứ tự hiện tại của đoạn
con = list(range(n))
a = [0] * n
for i in range(n):
    vi_tri = con.pop(c[i] % len(con))
    a[vi_tri] = i + 1
print(n * (n + 1) // 2)
print(*a)
''', '''
Mỗi lần chọn chốt, đoạn dài D tách thành hai đoạn có tổng độ dài D - 1. Muốn TONG lớn nhất thì một bên phải trống, bên kia dài D - 1. Khi đó TONG bằng N + (N - 1) + ... + 1.
Một bên trống khi chốt là số nhỏ nhất hoặc số lớn nhất của đoạn. Đề yêu cầu luôn là số nhỏ nhất.
Dù chưa biết các số, ta vẫn biết chốt nằm ở vị trí nào, vì vị trí chỉ phụ thuộc vào dãy C và độ dài đoạn.
Vậy ở lần gọi đầu tiên, vị trí đó phải chứa số 1. Bỏ vị trí này đi, các vị trí còn lại giữ nguyên thứ tự và tạo thành đoạn tiếp theo. Lần gọi thứ hai cho biết vị trí của số 2, và cứ như thế.
Lưu danh sách các vị trí còn lại rồi dùng pop để vừa lấy ra vừa xóa.
''', ['4\n6 4 1 9', '3\n0 0 0'], lambda r: f"{(n := r.choice([1, 2, 3, 4, 4, 5]))}\n{' '.join(str(r.randint(0, 30)) for _ in range(n))}", _sap_xep_cham2,
    an=[('1\n5', 'Dãy chỉ có một số.'), ('5\n4 3 2 1 0', 'Chốt luôn ở cuối đoạn.'), ('5\n1000000000 7 0 1000000000 3', 'Các số C_i rất lớn.')],
    lon=[(['700\n', R(3, 700, 0, 10 ** 9, ' ')], 'N lớn nhất.'), (['699\n', X(699, '1', ' ')], 'Chốt luôn ở vị trí thứ hai của đoạn.')], ngoai=('i', 'V', 'D', 'C_1', 'C_2', 'C_N', 'TONG'))


def _that_bai2(t):
    s = t.split('\n')[1]
    tot = -1
    for p in set(permutations(s)):
        for i in range(len(p) // 2):
            if p[i] != p[-1 - i]:
                tot = max(tot, i + 1)
                break
    return tot


bai('icpc26mn-d', 5, 'Đếm chữ cái, xét chẵn lẻ', '''
Một chương trình kiểm tra xem một xâu có đọc xuôi và đọc ngược giống nhau không. Chương trình so sánh chữ đầu tiên với chữ cuối cùng, rồi chữ thứ hai với chữ đứng ngay trước chữ cuối cùng, cứ như thế dần vào giữa. Gặp hai chữ khác nhau thì chương trình dừng ngay và báo SAI. Nếu so sánh xong hết mà không gặp thì báo ĐÚNG.
Cho xâu S gồm N chữ cái in hoa. Bạn được xếp lại các chữ của S theo thứ tự tùy ý rồi đưa cho chương trình.
Bạn muốn chương trình báo SAI, nhưng phải so sánh nhiều lần nhất có thể. Hãy tìm số lần so sánh nhiều nhất, tính cả lần gặp hai chữ khác nhau.
Vào: dòng đầu là số N; dòng thứ hai là xâu S.
Ra: số lần so sánh nhiều nhất, hoặc -1 nếu xếp thế nào chương trình cũng báo ĐÚNG.
Giới hạn: 2 ≤ N ≤ 100000.
''', '''
from collections import Counter

n = int(input())
dem = Counter(input())
cap = sum(x // 2 for x in dem.values())
le = sum(x % 2 for x in dem.values())
if len(dem) == 1:
    print(-1)
elif le >= 2:
    print(cap + 1)
elif le == 1:
    print(cap)
else:
    print(cap - 1)
''', '''
Ghép các chữ giống nhau thành từng cặp, đặt mỗi cặp vào hai vị trí đối xứng. Mỗi cặp cho một lần so sánh thấy bằng nhau. Sau đó cần một lần gặp hai chữ khác nhau.
Nếu có ít nhất hai loại chữ xuất hiện lẻ lần: dùng hết mọi cặp, rồi còn thừa hai chữ khác nhau. Số lần so sánh là số cặp cộng 1.
Nếu có đúng một loại lẻ: dùng hết mọi cặp thì xâu sẽ đối xứng. Phải tách một cặp ra, ghép một chữ của nó với chữ bị thừa. Số lần so sánh bằng số cặp.
Nếu không có loại lẻ nào: tách một cặp thì chỉ có hai chữ giống nhau, nên phải tách hai cặp khác loại. Số lần so sánh là số cặp trừ 1.
Nếu xâu chỉ có một loại chữ thì xếp thế nào cũng đối xứng.
''', ['7\nHOCSINH', '6\nPYPYPY', '4\nZZZZ'], lambda r: f"{(n := r.randint(2, 7))}\n{''.join(r.choice('ABCD'[:r.randint(1, 4)]) for _ in range(n))}", _that_bai2,
    an=[('2\nAB', 'Hai chữ khác nhau.'), ('2\nBB', 'Hai chữ giống nhau.'), ('4\nABAB', 'Mọi chữ xuất hiện chẵn lần.'), ('7\nAAAABBB', 'Có đúng một loại chữ xuất hiện lẻ lần.')],
    lon=[(['100000\n', S(3, 100000, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')], 'N lớn nhất.'), (['100000\n', X(50000, 'QK')], 'Mọi chữ xuất hiện chẵn lần.'), (['99999\n', X(99999, 'M')], 'Chỉ có một loại chữ.')], ngoai=('S',))


def _bo_nho2(t):
    (k, q), w, *hoi = dong(t)
    n = 1 << k
    # Tìm chi phí nhỏ nhất tới mọi trạng thái của bộ nhớ
    kc = {0: 0}
    hang = [(0, 0)]
    khoi = [(w[i], (1 << (1 << i)) - 1 << j) for i in range(k + 1) for j in range(0, n, 1 << i)]
    while hang:
        d, u = heappop(hang)
        if kc[u] == d:
            for gia, o in khoi:
                for v in u | o, u & ~o:
                    if d + gia < kc.get(v, 10 ** 9):
                        kc[v] = d + gia
                        heappush(hang, (d + gia, v))
    mau = 0
    kq = []
    for a, b in hoi:
        mau ^= (1 << b + 1) - (1 << a)
        kq.append(kc[mau])
    return kq


def _bo_nho(r):
    k, q = r.choice([1, 2, 2, 2, 3]), r.randint(1, 5)
    n = 2 ** k
    return '\n'.join([f'{k} {q}', ' '.join(str(r.randint(1, r.choice([3, 9]))) for _ in range(k + 1)), *('{} {}'.format(*sorted((r.randrange(n), r.randrange(n)))) for _ in range(q))])


bai('icpc26mn-e', 5, 'Cây phân đoạn tạo dần, đảo đoạn', '''
Bộ nhớ có 2^K ô đánh số từ 0, mỗi ô chứa một bit là 0 hoặc 1. Bộ nhớ chỉ có một loại lệnh ghi. Lệnh cỡ i chọn một khối gồm 2^i ô liên tiếp, bắt đầu từ một ô có số chia hết cho 2^i, rồi ghi cùng một bit (0 hoặc 1 tùy chọn) vào mọi ô của khối. Lệnh cỡ i có chi phí W_i, với i từ 0 đến K. Các lệnh được làm lần lượt, lệnh sau có thể ghi đè lên kết quả của lệnh trước.
Có một mẫu gồm 2^K bit, lúc đầu mọi bit của mẫu đều là 0. Mẫu được sửa Q lần. Mỗi lần sửa cho hai số L và R, mọi bit của mẫu từ vị trí L đến vị trí R bị đảo: 0 thành 1, 1 thành 0. Lần sửa sau làm trên kết quả của lần sửa trước.
Sau mỗi lần sửa, hãy tính tổng chi phí nhỏ nhất để biến một bộ nhớ toàn bit 0 thành đúng như mẫu hiện tại.
Vào: dòng đầu là K và Q; dòng thứ hai gồm K + 1 số W_0, W_1, ..., W_K; Q dòng tiếp theo, mỗi dòng gồm hai vị trí L và R, trong đó L không lớn hơn R.
Ra: Q dòng, dòng thứ t là chi phí nhỏ nhất sau lần sửa thứ t.
Giới hạn: 1 ≤ K ≤ 30, 1 ≤ Q ≤ 200, 1 ≤ W_i ≤ 10^6.
''', '''
k, q = map(int, input().split())
w = list(map(int, input().split()))
# doi[i]: chi phí nhỏ nhất để đổi một khối cỡ i toàn bit giống nhau sang toàn bit kia
doi = [w[0]]
for i in range(1, k + 1):
    doi.append(min(w[i], 2 * doi[i - 1]))

# Mỗi nút: [chi phí nếu khối đang toàn 0, chi phí nếu khối đang toàn 1, con trái, con phải, còn nợ lệnh đảo]
def nut_moi(i):
    return [0, doi[i], None, None, False]

def dao(nut):
    nut[0], nut[1] = nut[1], nut[0]
    nut[4] = not nut[4]

def sua(nut, i, dau, l, r):
    """Đảo các bit từ l đến r trong khối cỡ i bắt đầu ở ô dau."""
    if l <= dau and dau + 2 ** i - 1 <= r:
        dao(nut)
        return
    if nut[2] is None:
        nut[2], nut[3] = nut_moi(i - 1), nut_moi(i - 1)
    trai, phai = nut[2], nut[3]
    if nut[4]:
        dao(trai)
        dao(phai)
        nut[4] = False
    giua = dau + 2 ** (i - 1)
    if l < giua:
        sua(trai, i - 1, dau, l, r)
    if r >= giua:
        sua(phai, i - 1, giua, l, r)
    toan_0 = trai[0] + phai[0]
    toan_1 = trai[1] + phai[1]
    # Hoặc giữ nguyên khối, hoặc ghi cả khối sang bit kia trước
    nut[0] = min(toan_0, w[i] + toan_1)
    nut[1] = min(toan_1, w[i] + toan_0)

goc = nut_moi(k)
for _ in range(q):
    l, r = map(int, input().split())
    sua(goc, k, 0, l, r)
    print(goc[0])
''', '''
Các khối của lệnh ghi lồng nhau như một cây nhị phân: mỗi khối cỡ i gồm hai khối cỡ i - 1. Vì lệnh sau ghi đè lệnh trước nên có thể coi như luôn ghi khối to trước, khối nhỏ sau.
Với mỗi khối, cần hai số: chi phí để khối trở nên đúng mẫu nếu lúc này khối đang toàn bit 0, và nếu lúc này khối đang toàn bit 1.
Muốn làm khối to đúng mẫu: hoặc không ghi cả khối, khi đó cộng chi phí của hai nửa với cùng bit nền; hoặc ghi cả khối sang bit kia với chi phí W_i rồi cộng chi phí của hai nửa với bit nền mới.
Khi đảo toàn bộ mẫu trong một khối thì hai số này chỉ đổi chỗ cho nhau. Vậy có thể đảo một đoạn bằng cây phân đoạn, với lệnh đảo được để dành cho các khối con khi cần.
Có tới 2^30 ô nên chỉ tạo các nút khi cần tới. Mỗi lần sửa chỉ chạm tới khoảng 4 x K nút.
''', ['2 3\n3 4 6\n0 2\n1 1\n0 3', '3 2\n1 5 5 5\n1 6\n3 3'], _bo_nho, _bo_nho2,
    an=[('1 1\n1 1\n0 1', 'Bộ nhớ nhỏ nhất.'), ('3 4\n9 1 1 9\n2 2\n2 2\n0 7\n5 5', 'Ghi khối to rẻ hơn ghi một ô.')],
    lon=[(['30 200\n', R(3, 31, 1, 10 ** 6, ' '), '\n', L(4, 200, [0, 2 ** 29 - 1], [2 ** 29, 2 ** 30 - 1])], 'K và Q lớn nhất.'), (['30 200\n', X(31, '1000000', ' '), '\n', L(5, 200, [0, 2 ** 29], [2 ** 29 + 1, 2 ** 30 - 1])], 'Mọi lệnh có cùng chi phí lớn nhất.'), (['10 200\n500 ', R(6, 10, 300, 3000, ' '), '\n', L(7, 200, [0, 600], [601, 1023])], 'Bộ nhớ nhỏ, sửa nhiều lần.')],
    ten={'W_i': 'w'}, ngoai=('i', 't', 'L', 'R', 'W_0', 'W_1', 'W_K'))


def _tu_khoa2(t):
    (n,), a = dong(t)
    muc = sum(x << i for i, x in enumerate(a))
    lat = [sum(1 << j - 1 for j in range(i, n + 1, i)) for i in range(1, n + 1)]
    for tap in range(1 << n):
        x = 0
        for i in range(n):
            if tap >> i & 1:
                x ^= lat[i]
        if x == muc:
            ds = [i + 1 for i in range(n) if tap >> i & 1]
            return [len(ds), ds] if ds else 0


bai('icpc26mn-f', 4, 'Tham lam từ trái sang phải, bội số', '''
Trong một căn phòng có N tủ khóa đánh số từ 1 đến N, mỗi tủ đang mở hoặc đang đóng. Có N người thừa kế, cũng đánh số từ 1 đến N. Khi được chọn, người thứ i đổi trạng thái của mọi tủ có số chia hết cho i: tủ đang mở thì đóng lại, tủ đang đóng thì mở ra.
Hãy chọn một số người, mỗi người nhiều nhất một lần, để cuối cùng mọi tủ đều đóng. Người ta chứng minh được rằng luôn có đúng một cách chọn như vậy.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i, A_i = 1 nếu tủ thứ i đang mở, A_i = 0 nếu tủ đang đóng.
Ra: dòng đầu là số người được chọn; nếu số này khác 0 thì dòng thứ hai gồm số thứ tự của những người đó, theo thứ tự tăng dần.
Giới hạn: 1 ≤ N ≤ 1000, 0 ≤ A_i ≤ 1.
''', '''
n = int(input())
a = [0] + list(map(int, input().split()))
chon = []
for i in range(1, n + 1):
    if a[i] == 1:
        chon.append(i)
        for j in range(i, n + 1, i):
            a[j] = 1 - a[j]
print(len(chon))
if chon:
    print(*chon)
''', '''
Tủ số 1 chỉ bị người số 1 tác động. Vậy nếu tủ số 1 đang mở thì bắt buộc phải chọn người số 1, nếu đang đóng thì không được chọn.
Sau khi quyết định xong người số 1, tủ số 2 chỉ còn phụ thuộc vào người số 2. Tương tự với các tủ tiếp theo: những người có số lớn hơn i không chạm được tới tủ thứ i.
Vì vậy đi từ 1 đến N, gặp tủ đang mở thì chọn người có cùng số rồi đổi trạng thái mọi tủ là bội của số đó.
Thứ tự chọn không ảnh hưởng tới kết quả, và chọn một người hai lần cũng như không chọn.
''', ['5\n1 0 1 1 0', '4\n0 0 0 0'], lambda r: f"{(n := r.randint(1, 8))}\n{' '.join(str(r.randint(0, 1)) for _ in range(n))}", _tu_khoa2,
    an=[('1\n1', 'Chỉ có một tủ đang mở.'), ('1\n0', 'Chỉ có một tủ đang đóng.'), ('8\n1 1 1 1 1 1 1 1', 'Mọi tủ đang mở.')],
    lon=[(['1000\n', R(3, 1000, 0, 1, ' ')], 'N lớn nhất.'), (['1000\n', X(1000, '1', ' ')], 'Mọi tủ đang mở.'), (['999\n', X(998, '0', ' '), ' 1'], 'Chỉ có tủ cuối cùng đang mở.')], ten={'A_i': 'dong[1]'}, ngoai=('i',))


def _khoi_dong2(t):
    d = dong(t)
    n, r = d[0][0], d[1]
    kc = [[0 if i == j else 10 ** 15 for j in range(n)] for i in range(n)]
    for u, v, w in d[2:]:
        kc[u - 1][v - 1] = kc[v - 1][u - 1] = w
    for k in range(n):
        for i in range(n):
            for j in range(n):
                kc[i][j] = min(kc[i][j], kc[i][k] + kc[k][j])

    def lan(c):
        co, hang = set(c), list(c)
        for u in hang:
            for v in range(n):
                if v not in co and kc[u][v] <= r[u]:
                    co.add(v)
                    hang.append(v)
        return len(co)
    return next(k for k in range(1, n + 1) if any(lan(c) == n for c in combinations(range(n), k)))


def _khoi_dong(r):
    n = r.randint(1, 7)
    nhan = r.sample(range(1, n + 1), n)
    lon = r.choice([3, 8, 15])
    return '\n'.join([str(n), ' '.join(str(r.choice([0, r.randint(0, lon)])) for _ in range(n)), *(f'{nhan[r.randrange(i)]} {nhan[i]} {r.randint(1, 6)}' for i in range(1, n))])


bai('icpc26mn-g', 5, 'Đồ thị có hướng, thứ tự duyệt xong', '''
Một cơn bão làm mất điện toàn vùng. Lưới điện gồm N trạm nối với nhau bằng N - 1 đường dây, từ trạm này luôn đi được tới trạm kia theo các đường dây. Mỗi đường dây có độ dài D. Khoảng cách giữa hai trạm là tổng độ dài các đường dây trên đường đi duy nhất nối chúng.
Trạm thứ i có bộ truyền tầm xa R_i. Ngay khi trạm thứ i có điện, mọi trạm cách nó không quá R_i cũng có điện. Các trạm vừa có điện lại truyền tiếp theo tầm xa của chúng, cho tới khi không có thêm trạm nào có điện.
Hãy tìm số trạm ít nhất phải bật máy phát ngay từ đầu để cuối cùng mọi trạm đều có điện.
Vào: dòng đầu là số N; dòng thứ hai gồm N số R_i; N - 1 dòng tiếp theo, mỗi dòng gồm hai trạm và độ dài D của đường dây nối chúng.
Ra: số trạm ít nhất.
Giới hạn: 1 ≤ N ≤ 400, 0 ≤ R_i ≤ 10^9, 1 ≤ D ≤ 10^9.
''', '''
n = int(input())
tam = list(map(int, input().split()))
ke = [[] for _ in range(n)]
for _ in range(n - 1):
    u, v, d = map(int, input().split())
    ke[u - 1].append((v - 1, d))
    ke[v - 1].append((u - 1, d))

# truyen[u]: các trạm có điện ngay khi trạm u có điện
truyen = []
for u in range(n):
    hang = [(u, -1, 0)]
    for v, truoc, xa in hang:
        for x, d in ke[v]:
            if x != truoc and xa + d <= tam[u]:
                hang.append((x, v, xa + d))
    truyen.append([v for v, _, _ in hang])

# Duyệt theo chiều sâu, ghi lại thứ tự các trạm được duyệt xong
da_toi = [False] * n
xong = []
for goc in range(n):
    if da_toi[goc]:
        continue
    da_toi[goc] = True
    ngan = [(goc, iter(truyen[goc]))]
    while ngan:
        u, con_lai = ngan[-1]
        for v in con_lai:
            if not da_toi[v]:
                da_toi[v] = True
                ngan.append((v, iter(truyen[v])))
                break
        else:
            xong.append(u)
            ngan.pop()

# Trạm xong sau cùng chắc chắn cần máy phát của nhóm mình
co_dien = [False] * n
may_phat = 0
for goc in reversed(xong):
    if not co_dien[goc]:
        may_phat += 1
        co_dien[goc] = True
        hang = [goc]
        for u in hang:
            for v in truyen[u]:
                if not co_dien[v]:
                    co_dien[v] = True
                    hang.append(v)
print(may_phat)
''', '''
Vẽ mũi tên từ trạm U tới trạm V nếu V cách U không quá tầm xa của U. Khi U có điện thì mọi trạm đi tới được từ U theo các mũi tên đều có điện.
Tìm các mũi tên: từ mỗi trạm, loang theo các đường dây và dừng khi khoảng cách vượt quá tầm xa.
Gom các trạm truyền được điện cho nhau theo cả hai chiều thành một nhóm. Nhóm nào không có mũi tên từ nhóm khác đi vào thì phải tự bật ít nhất một máy phát, và mỗi nhóm như vậy chỉ cần đúng một máy.
Có cách đếm số nhóm này mà không cần tìm từng nhóm: duyệt theo chiều sâu và ghi lại thứ tự duyệt xong. Trạm xong sau cùng luôn nằm trong một nhóm không có mũi tên đi vào.
Vì vậy đi ngược thứ tự duyệt xong, gặp trạm chưa có điện thì bật máy phát ở đó rồi cho điện lan ra.
''', ['5\n2 0 9 1 3\n1 2 3\n2 3 4\n3 4 8\n4 5 2', '3\n4 5 0\n1 2 5\n2 3 1'], _khoi_dong, _khoi_dong2,
    an=[('1\n0', 'Chỉ có một trạm.'), ('4\n0 0 0 0\n1 2 1\n2 3 1\n3 4 1', 'Không trạm nào truyền điện được.'), ('4\n3 3 3 3\n1 2 3\n1 3 3\n1 4 3', 'Tầm xa vừa đúng bằng độ dài đường dây.'), ('5\n1 1 2 1 1\n1 2 1\n2 3 2\n3 4 2\n4 5 1', 'Hai nhóm nhỏ không truyền được cho trạm giữa.')],
    lon=[(['400\n', R(3, 400, 0, 1500, ' '), '\n', T(4, 400, 0, [1, 1000])], 'N lớn nhất.'), (['400\n', R(5, 400, 0, 30, ' '), '\n', T(6, 400, 2, [1, 40])], 'Cây cao, tầm xa ngắn.'), (['400\n', X(400, '1000000000', ' '), '\n', T(7, 400, 4, [1, 100000])], 'Mọi trạm truyền được cho nhau.'), ('2\n999999999 1000000000\n2 1 1000000000', 'Đường dây dài nhất.')],
    ten={'R_i': 'tam', 'D': '[x[2] for x in dong[2:]]'}, ngoai=('i',))


def _adn2(t):
    (dau, *doan) = t.split('\n')
    n, k, r = map(int, dau.split())
    # Loang trên trạng thái: các đoạn đã gặp và đoạn cuối cùng
    kc = {(1 << i, i): k for i in range(n)}
    hang = list(kc)
    for tap, i in hang:
        if tap == (1 << n) - 1:
            return kc[tap, i] if kc[tap, i] <= n + k - 1 + r else -1
        for j in range(n):
            moi = tap | 1 << j, j
            if doan[i][1:] == doan[j][:-1] and moi not in kc:
                kc[moi] = kc[tap, i] + 1
                hang.append(moi)
    return -1


def _adn(r):
    k = r.choice([2, 2, 3])
    abc = 'ACGT'[:r.randint(2, 4)]
    s = ''.join(r.choice(abc) for _ in range(r.randint(k, 11)))
    doan = {s[i:i + k] for i in range(len(s) - k + 1)}
    if r.random() < 0.2:
        doan.add(''.join(r.choice('ACGT') for _ in range(k)))
    doan = r.sample(sorted(doan), min(len(doan), 8))
    return '\n'.join([f'{len(doan)} {k} {r.choice([0, 1, 2, 15])}', *doan])


def _adn_lon(seed, k, dai, r, bo=0):
    """Các đoạn của một xâu dài, bỏ bớt vài đoạn mà vẫn đi hết được."""
    x = random.Random(seed)
    s = ''.join(x.choice('ACGT') for _ in range(dai))
    doan = list(dict.fromkeys(s[i:i + k] for i in range(len(s) - k + 1)))[bo:]
    x.shuffle(doan)
    return '\n'.join([f'{len(doan)} {k} {r}', *doan])


def _adn_nhanh(seed, k, vong, so_vong, r):
    """Nhiều vòng tròn cùng đi qua một đỉnh, mỗi vòng thiếu một chiều quay về nên phải đi lặp lại."""
    x = random.Random(seed)
    doan = {}
    giua = ''.join(x.choice('ACGT') for _ in range(k - 1))
    for _ in range(so_vong):
        s = giua + ''.join(x.choice('ACGT') for _ in range(vong)) + giua
        # Thêm một đoạn đường tắt dùng chung với vòng này
        for i in range(len(s) - k + 1):
            doan[s[i:i + k]] = 1
    # Hai đường khác nhau cùng dẫn tới một chỗ, sau đó chỉ có một đường đi tiếp
    for _ in range(4):
        a, b = (giua + ''.join(x.choice('ACGT') for _ in range(k)) for _ in range(2))
        chung = ''.join(x.choice('ACGT') for _ in range(k - 1))
        for s in (a + chung, b + chung, chung + 'A' + giua):
            for i in range(len(s) - k + 1):
                doan[s[i:i + k]] = 1
    doan = list(doan)
    x.shuffle(doan)
    return '\n'.join([f'{len(doan)} {k} {r}', *doan])


bai('icpc26mn-h', 5, 'Đường đi qua mọi cạnh, luồng chi phí nhỏ nhất', '''
Một chuỗi ADN là một xâu chỉ gồm các chữ A, C, G, T. Sau một thí nghiệm, các nhà khoa học có N đoạn ADN khác nhau, mỗi đoạn dài đúng K chữ.
Một chuỗi ADN được gọi là hợp lệ nếu:
- Mỗi đoạn trong N đoạn xuất hiện ít nhất một lần trong chuỗi, dưới dạng K chữ liên tiếp.
- Ngược lại, mọi K chữ liên tiếp của chuỗi đều là một trong N đoạn đã cho.
Như vậy một đoạn có thể xuất hiện nhiều lần. Ngoài ra, do bộ nhớ có hạn, chuỗi không được dài quá N + K - 1 + R chữ, với R là số cho trước.
Hãy tìm độ dài nhỏ nhất của một chuỗi hợp lệ.
Vào: dòng đầu là N, K và R; N dòng tiếp theo, mỗi dòng là một đoạn ADN.
Ra: độ dài nhỏ nhất, hoặc -1 nếu không có chuỗi nào đủ ngắn.
Giới hạn: 1 ≤ N ≤ 1000, 2 ≤ K ≤ 12, 0 ≤ R ≤ 15.
''', '''
from collections import deque

n, k, r = map(int, input().split())
# Mỗi đoạn là một mũi tên từ K - 1 chữ đầu tới K - 1 chữ cuối
so = {}
mui_ten = []
for _ in range(n):
    s = input()
    u = so.setdefault(s[:-1], len(so))
    v = so.setdefault(s[1:], len(so))
    mui_ten.append((u, v))
dinh = len(so)
lech = [0] * dinh  # số mũi tên đi vào trừ số mũi tên đi ra
ke = [[] for _ in range(dinh)]
for i, (u, v) in enumerate(mui_ten):
    lech[v] += 1
    lech[u] -= 1
    ke[u].append((v, i, 1))
    ke[v].append((u, i, -1))

def noi_lien():
    """Bỏ qua chiều mũi tên thì mọi đỉnh có nối với nhau không?"""
    toi = {0}
    hang = [0]
    for u in hang:
        for v, _, _ in ke[u]:
            if v not in toi:
                toi.add(v)
                hang.append(v)
    return len(toi) == dinh

def them_mot_duong():
    """Đi lặp lại thêm một đường từ đỉnh thừa mũi tên vào tới đỉnh thừa mũi tên ra, trả về số mũi tên thêm."""
    xa = [0 if x > 0 else VO_HAN for x in lech]
    truoc = [None] * dinh
    hang = deque(u for u in range(dinh) if lech[u] > 0)
    while hang:
        u = hang.popleft()
        for v, i, chieu in ke[u]:
            # Đi ngược mũi tên nghĩa là bỏ bớt một lần đi lặp lại đã thêm
            if (chieu == 1 or them[i] > 0) and xa[u] + chieu < xa[v]:
                xa[v] = xa[u] + chieu
                truoc[v] = (u, i, chieu)
                hang.append(v)
    dich = min((v for v in range(dinh) if lech[v] < 0), key=lambda v: xa[v])
    if xa[dich] < VO_HAN:
        lech[dich] += 1
        v = dich
        while truoc[v]:
            v, i, chieu = truoc[v]
            them[i] += chieu
        lech[v] -= 1
    return xa[dich]

VO_HAN = 10 ** 9
them = [0] * n
tong = 0
# Điểm đầu và điểm cuối của chuỗi được phép lệch, nên chỉ cần bù thua - 1 đơn vị
thua = sum(x for x in lech if x > 0)
if thua - 1 > r or not noi_lien():
    print(-1)
else:
    for _ in range(thua - 1):
        tong += them_mot_duong()
    print(n + k - 1 + tong if tong <= r else -1)
''', '''
Coi mỗi dãy K - 1 chữ là một đỉnh, mỗi đoạn ADN là một mũi tên từ K - 1 chữ đầu tới K - 1 chữ cuối của nó. Một chuỗi hợp lệ chính là một đường đi dùng mọi mũi tên, mỗi mũi tên ít nhất một lần.
Nếu đi được mỗi mũi tên đúng một lần thì chuỗi dài N + K - 1. Mỗi lần đi lặp lại một mũi tên làm chuỗi dài thêm một chữ.
Có đường đi qua mỗi mũi tên đúng một lần khi các mũi tên nối liền nhau, và ở mọi đỉnh số mũi tên vào bằng số mũi tên ra, trừ điểm đầu và điểm cuối được lệch 1.
Vì vậy phải đi lặp lại một số đường: mỗi đường đi từ một đỉnh thừa mũi tên vào tới một đỉnh thừa mũi tên ra. Nếu tổng số thừa là D thì cần thêm D - 1 đường, còn một đỉnh thừa dành cho điểm cuối.
Mỗi lần chọn đường ngắn nhất, cho phép đi ngược một mũi tên đã lặp lại để sửa lựa chọn cũ. Mỗi đường dài ít nhất 1 nên nếu D - 1 lớn hơn R thì biết ngay là không được.
''', ['4 2 3\nAC\nCA\nAG\nCT', '3 3 0\nGAT\nATT\nTTA', '2 2 15\nAC\nGT'], _adn, _adn2,
    an=[('1 2 0\nAA', 'Chỉ có một đoạn.'), ('5 2 15\nAC\nGC\nCT\nTA\nTG', 'Đi lặp lại đoạn CT.'), ('4 2 15\nCA\nGA\nTA\nAA', 'Không có đường quay lại.'), ('7 2 0\nAC\nCA\nAG\nGA\nAT\nTA\nAA', 'Đi được mỗi đoạn đúng một lần.'),
        ('12 3 15\nAAG\nACG\nAGA\nAGC\nCAG\nCCG\nCGA\nGAA\nGAC\nGAG\nGCA\nGCG', 'Đường ngắn nhất chọn trước phải sửa lại sau.')],
    lon=[(_adn_lon(3, 12, 1011, 0), 'N và K lớn nhất.'), (_adn_lon(4, 5, 1500, 15), 'Nhiều đỉnh có nhiều mũi tên.'), (_adn_nhanh(5, 6, 60, 12, 15), 'Phải đi lặp lại nhiều đoạn.'), (_adn_nhanh(7, 7, 70, 9, 9), 'Giới hạn độ dài chặt.')],
    ngoai=('D',))


def _lop2(t):
    d = dong(t)
    n = d[0][0]
    doan = d[1:n + 1]
    for p in permutations(range(1, n + 1)):
        if all([i for i in p if doan[i - 1][0] <= x <= doan[i - 1][1]][:k] == s for x, k, *s in d[n + 2:]):
            return ' '.join(map(str, p))


def _lop(r, n=None, m=None, lon=9, day=None, nhieu=None):
    n = n or r.randint(1, 5)
    m = m or r.randint(1, 4)
    doan = []
    for _ in range(n):
        a = r.randint(0, lon - 1)
        doan.append((a, min(lon, a + r.randint(1, day or lon))))
    thu_tu = r.sample(range(1, n + 1), n)
    ra = [str(n), *(f'{a} {b}' for a, b in doan), str(m)]
    for _ in range(m):
        x = r.randint(0, lon)
        co = [i for i in thu_tu if doan[i - 1][0] <= x <= doan[i - 1][1]]
        k = r.randint(0, min(len(co), nhieu or n))
        ra.append(' '.join(map(str, [x, k, *co[:k]])))
    return '\n'.join(ra)


bai('icpc26mn-i', 5, 'Thứ tự trước sau, hàng đợi ưu tiên', '''
Linh đang khôi phục một dự án phim bị hỏng. Dự án có N đoạn phim, đánh số từ 1 đến N. Mỗi đoạn nằm trên một lớp riêng, các lớp xếp chồng lên nhau, lớp ở trên che lớp ở dưới. Đoạn phim thứ i hiện trên màn hình từ khung hình L_i đến khung hình R_i.
Thứ tự của các lớp đã bị mất, chỉ còn M dòng nhật ký. Mỗi dòng gồm khung hình X, số K, rồi K số hiệu đoạn phim. Dòng này có nghĩa: trong các đoạn phim đang hiện ở khung hình X, tính từ lớp trên cùng xuống, K đoạn đầu tiên chính là K đoạn được ghi, theo đúng thứ tự đó. Các đoạn khác đang hiện ở khung hình X nằm dưới tất cả K đoạn này. Dòng có K = 0 không cho biết gì.
Hãy tìm thứ tự các lớp từ trên xuống dưới phù hợp với mọi dòng nhật ký. Dữ liệu đảm bảo có ít nhất một thứ tự như vậy. Nếu có nhiều thứ tự thì chọn thứ tự nhỏ nhất theo thứ tự từ điển: đoạn phim ở lớp trên cùng có số nhỏ nhất, rồi tới lớp thứ hai, và cứ như thế.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm L_i và R_i, L_i nhỏ hơn R_i; dòng tiếp theo là số M; M dòng cuối là các dòng nhật ký.
Ra: N số hiệu đoạn phim theo thứ tự từ lớp trên cùng xuống lớp dưới cùng.
Giới hạn: 1 ≤ N ≤ 300, 1 ≤ M ≤ 300, các khung hình là số nguyên từ 0 đến 10^9.
''', '''
from heapq import heapify, heappop, heappush

n = int(input())
doan = [None] + [tuple(map(int, input().split())) for _ in range(n)]
duoi = [[] for _ in range(n + 1)]  # duoi[i]: các đoạn chắc chắn nằm dưới đoạn i
so_tren = [0] * (n + 1)            # số lần có một đoạn phải nằm trên đoạn i

def tren(a, b):
    duoi[a].append(b)
    so_tren[b] += 1

m = int(input())
for _ in range(m):
    x, k, *ds = map(int, input().split())
    for a, b in zip(ds, ds[1:]):
        tren(a, b)
    if k > 0:
        co = set(ds)
        for i in range(1, n + 1):
            if doan[i][0] <= x <= doan[i][1] and i not in co:
                tren(ds[-1], i)

# Luôn lấy đoạn có số nhỏ nhất trong các đoạn không còn bị đoạn nào đè lên
san_sang = [i for i in range(1, n + 1) if so_tren[i] == 0]
heapify(san_sang)
kq = []
while san_sang:
    a = heappop(san_sang)
    kq.append(a)
    for b in duoi[a]:
        so_tren[b] -= 1
        if so_tren[b] == 0:
            heappush(san_sang, b)
print(*kq)
''', '''
Mỗi dòng nhật ký cho biết một số quan hệ "đoạn này nằm trên đoạn kia": đoạn đầu trên đoạn thứ hai, đoạn thứ hai trên đoạn thứ ba, và cứ như thế.
Các đoạn khác đang hiện ở cùng khung hình phải nằm dưới đoạn cuối cùng được ghi. Chỉ cần nối chúng với đoạn cuối cùng, các quan hệ còn lại tự suy ra.
Bây giờ cần xếp các đoạn phim sao cho mọi quan hệ đều đúng. Đoạn ở lớp trên cùng phải là đoạn không bị đoạn nào nằm trên.
Muốn có thứ tự nhỏ nhất, mỗi bước chọn đoạn có số nhỏ nhất trong các đoạn không còn đoạn nào phải nằm trên nó. Chọn xong thì bỏ các quan hệ của nó, có thể có thêm đoạn mới đủ điều kiện.
Dùng hàng đợi ưu tiên để lấy nhanh số nhỏ nhất.
''', ['4\n0 6\n2 9\n5 8\n7 12\n3\n5 2 3 1\n8 1 4\n1 0', '3\n1 2\n1 2\n1 2\n1\n2 1 3'], _lop, _lop2,
    an=[('1\n0 1\n1\n0 1 1', 'Chỉ có một đoạn phim.'), ('4\n0 1\n1 2\n2 3\n3 4\n4\n1 2 2 1\n2 2 3 2\n3 2 4 3\n0 0', 'Các quan hệ nối tiếp nhau.'), ('3\n0 5\n0 5\n0 5\n2\n5 0\n0 0', 'Nhật ký không cho biết gì.')],
    lon=[(_lop(random.Random(3), 300, 300, 10 ** 9, 10 ** 8, 12), 'N và M lớn nhất.'), (_lop(random.Random(4), 300, 40, 1000, 900, 90), 'Nhiều đoạn phim hiện cùng lúc.'), (_lop(random.Random(5), 299, 300, 10 ** 9, 3 * 10 ** 6, 5), 'Các đoạn phim ngắn.'), ('2\n0 1000000000\n0 1000000000\n1\n1000000000 1 2', 'Khung hình cuối cùng.')],
    ten={'các khung hình': '[y for x in dong[1:n + 1] for y in x] + [x[0] for x in dong[n + 2:]]'}, ngoai=('i', 'X', 'K', 'L_i', 'R_i'))


def _dinh_da_giac(x, y, r, k):
    return [(x + r * sin(2 * pi * j / k), y + r * cos(2 * pi * j / k)) for j in range(k)]


def _cach_nhau(p, q):
    """Khoảng cách giữa hai đa giác lồi, bằng 0 nếu có điểm chung."""
    def trong(a, h):
        dau = [(u[0] - v[0]) * (a[1] - v[1]) - (u[1] - v[1]) * (a[0] - v[0]) for v, u in zip(h, h[1:] + h[:1])]
        return all(x <= 0 for x in dau) or all(x >= 0 for x in dau)

    def cat(a, b, c, d):
        def cheo(a, b, c):
            return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        return cheo(a, b, c) * cheo(a, b, d) < 0 and cheo(c, d, a) * cheo(c, d, b) < 0

    def xa(a, c, d):
        dx, dy = d[0] - c[0], d[1] - c[1]
        s = min(1, max(0, ((a[0] - c[0]) * dx + (a[1] - c[1]) * dy) / (dx * dx + dy * dy)))
        return hypot(a[0] - c[0] - s * dx, a[1] - c[1] - s * dy)
    if trong(p[0], q) or trong(q[0], p):
        return 0
    canh_p, canh_q = list(zip(p, p[1:] + p[:1])), list(zip(q, q[1:] + q[:1]))
    if any(cat(*a, *b) for a in canh_p for b in canh_q):
        return 0
    return min(xa(a, *c) for h, cc in ((p, canh_q), (q, canh_p)) for a in h for c in cc)


def _da_giac2(t):
    (n, q), *d = dong(t)
    hinh = [_dinh_da_giac(*x) for x in d[:n]]
    kq = []
    for u, in d[n:]:
        tot = None
        for i, h in enumerate(hinh):
            if _cach_nhau(hinh[u - 1], h) < 1e-6:
                x, y, r, k = d[i]
                s = k * r * r * sin(2 * pi / k)
                if tot is None or s > tot[0] * (1 + 1e-12):
                    tot = s, i + 1
        kq.append(tot[1])
    return kq


def _on(hinh):
    """Hai đa giác hoặc có điểm chung hoặc cách nhau ít nhất 0,001 như đề đảm bảo."""
    dinh = [_dinh_da_giac(*x) for x in hinh]
    return not any(hypot(a[0] - b[0], a[1] - b[1]) <= a[2] + b[2] + 1 and 1e-9 < _cach_nhau(p, q) < 1e-3 for (a, p), (b, q) in combinations(zip(hinh, dinh), 2))


def _da_giac(r, n=None, q=None, lon=7, bk=4):
    n = n or r.randint(1, 6)
    while True:
        hinh = [(r.randint(-lon, lon), r.randint(-lon, lon), r.randint(1, r.randint(1, bk)), r.randint(3, 7)) for _ in range(n)]
        if _on(hinh):
            break
    q = q or r.randint(1, 4)
    return '\n'.join([f'{n} {q}', *(' '.join(map(str, x)) for x in hinh), *(str(r.randint(1, n)) for _ in range(q))])


bai('icpc26mn-j', 5, 'Hình học, đường thẳng tách hai đa giác lồi', '''
Trên mặt phẳng có N đa giác đều, đánh số từ 1 đến N. Đa giác thứ i có tâm (X_i, Y_i), khoảng cách từ tâm tới mỗi đỉnh là R_i, có K_i cạnh, và có một đỉnh nằm ở đúng điểm (X_i, Y_i + R_i).
Hai đa giác chạm nhau nếu chúng có ít nhất một điểm chung, tính cả điểm trên cạnh và điểm nằm bên trong. Một đa giác luôn chạm chính nó. Hai đa giác không chạm nhau thì cách nhau ít nhất 0,001 đơn vị.
Có Q câu hỏi, mỗi câu hỏi cho một số U. Trong các đa giác chạm đa giác thứ U, hãy tìm đa giác có diện tích lớn nhất. Nếu có nhiều đa giác cùng diện tích lớn nhất thì chọn đa giác có số nhỏ nhất.
Diện tích của đa giác đều K cạnh, khoảng cách từ tâm tới đỉnh là R, bằng 0,5 × K × R × R × sin(2π / K).
Vào: dòng đầu là N và Q; N dòng tiếp theo, mỗi dòng gồm X_i, Y_i, R_i, K_i; Q dòng cuối, mỗi dòng là một số U.
Ra: với mỗi câu hỏi, in số của đa giác tìm được trên một dòng.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ Q ≤ 200, -10000 ≤ X_i ≤ 10000, -10000 ≤ Y_i ≤ 10000, 1 ≤ R_i ≤ 10000, 3 ≤ K_i ≤ 7, 1 ≤ U ≤ N.
''', '''
from math import cos, hypot, pi, sin

n, q = map(int, input().split())
hinh = []
dien_tich = []
for _ in range(n):
    x, y, r, k = map(int, input().split())
    goc = 2 * pi / k
    hinh.append((x, y, r, [(x + r * sin(goc * j), y + r * cos(goc * j)) for j in range(k)]))
    dien_tich.append(k * r * r * sin(goc))

def nam_ngoai(a, b):
    """Có một cạnh của đa giác a mà cả đa giác b nằm hẳn về phía ngoài cạnh đó."""
    for i in range(len(a)):
        x1, y1 = a[i - 1]
        x2, y2 = a[i]
        dx, dy = x2 - x1, y2 - y1
        # Các đỉnh đi theo chiều kim đồng hồ nên phía ngoài nằm bên trái cạnh
        le = 0.0001 * hypot(dx, dy)
        if all(dx * (y - y1) - dy * (x - x1) > le for x, y in b):
            return True
    return False

def cham(a, b):
    if hypot(a[0] - b[0], a[1] - b[1]) > a[2] + b[2] + 0.0001:
        return False
    return not nam_ngoai(a[3], b[3]) and not nam_ngoai(b[3], a[3])

# Xét các đa giác từ to đến nhỏ, đa giác đầu tiên chạm được là đáp số
thu_tu = sorted(range(n), key=lambda i: dien_tich[i], reverse=True)
for _ in range(q):
    u = int(input()) - 1
    for i in thu_tu:
        if cham(hinh[u], hinh[i]):
            print(i + 1)
            break
''', '''
Tính tọa độ các đỉnh bằng sin và cos: đỉnh đầu tiên ở ngay phía trên tâm, các đỉnh sau quay đều quanh tâm.
Hai đa giác lồi không chạm nhau khi có một đường thẳng tách hẳn chúng ra. Khi đó luôn chọn được đường thẳng đi qua một cạnh của một trong hai đa giác.
Vậy với mỗi cạnh của mỗi đa giác, xem đa giác kia có nằm hẳn ở phía ngoài cạnh đó không. Dùng dấu của tích chéo để biết một điểm nằm ở phía nào của cạnh.
Tính bằng số thực nên có sai số nhỏ. Hai đa giác chạm nhau đúng tại một điểm có thể bị tính là cách nhau một chút, vì vậy chỉ coi là nằm ngoài khi khoảng cách lớn hơn 0,0001.
Xếp các đa giác theo diện tích giảm dần. Hàm sorted giữ nguyên thứ tự của các phần tử bằng nhau, nên đa giác có số nhỏ được xét trước. Đa giác đầu tiên chạm được chính là đáp số.
''', ['4 3\n0 0 3 4\n5 0 2 4\n9 0 3 5\n0 4 1 3\n1\n3\n4', '2 1\n0 0 2 3\n0 9 2 6\n2'], _da_giac, _da_giac2,
    an=[('1 1\n3 -3 1 7\n1', 'Chỉ có một đa giác.'), ('3 3\n0 0 4 4\n8 0 4 4\n17 0 4 4\n1\n2\n3', 'Hai hình vuông chạm nhau tại một đỉnh.'), ('3 2\n0 0 5 4\n4 4 1 3\n1 0 1 6\n2\n3', 'Hai đường tròn cắt nhau nhưng đa giác thì không.'), ('4 1\n0 0 2 5\n1 1 2 5\n2 2 2 5\n1 0 2 5\n3', 'Các đa giác có cùng diện tích.')],
    lon=[(_da_giac(random.Random(3), 200, 200, 10000, 900), 'N và Q lớn nhất.'), (_da_giac(random.Random(4), 200, 200, 3000, 400), 'Các đa giác nằm dày hơn.'), (_da_giac(random.Random(5), 150, 200, 600, 20), 'Nhiều đa giác nhỏ rời nhau.'), ('2 2\n-10000 -10000 10000 7\n10000 10000 10000 3\n1\n2', 'Tọa độ và bán kính lớn nhất.')],
    ten={'X_i': '[x[0] for x in dong[1:n + 1]]', 'Y_i': '[x[1] for x in dong[1:n + 1]]', 'R_i': '[x[2] for x in dong[1:n + 1]]', 'K_i': '[x[3] for x in dong[1:n + 1]]', 'U': '[x[0] for x in dong[n + 1:]]'}, ngoai=('i', 'K', 'R'))


def _tu_khoa_ngau2(t):
    (n, s), a, p = dong(t)
    lat = [sum(1 << j - 1 for j in range(i, n + 1, i)) for i in range(1, n + 1)]
    dau = sum(x << i for i, x in enumerate(a))
    # Giải hệ phương trình: E[0] = 0, E[x] = 1 + tổng xác suất nhân E của trạng thái tiếp theo
    m = 1 << n
    he = [[Fraction(0)] * (m + 1) for _ in range(m)]
    for x in range(m):
        he[x][x] += 1
        if x:
            he[x][m] = Fraction(1)
            for v, q in zip(lat, p):
                he[x][x ^ v] -= Fraction(q, s)
    for c in range(m):
        h = next(i for i in range(c, m) if he[i][c])
        he[c], he[h] = he[h], he[c]
        he[c] = [x / he[c][c] for x in he[c]]
        for i in range(m):
            if i != c and he[i][c]:
                k = he[i][c]
                he[i] = [x - k * y for x, y in zip(he[i], he[c])]
    x = he[dau][m]
    return x.numerator * pow(x.denominator, -1, 998244353) % 998244353


def _tu_khoa_ngau(r):
    n = r.choice([1, 2, 3, 3, 4])
    p = [r.randint(1, r.choice([1, 4])) for _ in range(n)]
    return f"{n} {sum(p)}\n{' '.join(str(r.randint(0, 1)) for _ in range(n))}\n{' '.join(map(str, p))}"


def _trong_so(seed, n, s):
    r = random.Random(seed)
    moc = [0, *sorted(r.sample(range(1, s), n - 1)), s]
    return ' '.join(str(y - x) for x, y in zip(moc, moc[1:]))


bai('icpc26mn-k', 5, 'Kỳ vọng, đếm tập con theo tổng', '''
Trong một căn phòng có N tủ khóa đánh số từ 1 đến N, mỗi tủ đang mở hoặc đang đóng. Có N người thừa kế, cũng đánh số từ 1 đến N. Khi được chọn, người thứ i đổi trạng thái của mọi tủ có số chia hết cho i.
Ở mỗi bước, đúng một người được chọn ngẫu nhiên. Người thứ i được chọn với xác suất P_i / S, trong đó S là tổng của mọi số P_i. Các bước không ảnh hưởng tới nhau, một người có thể được chọn nhiều lần. Quá trình dừng ngay khi mọi tủ đều đóng. Nếu lúc đầu mọi tủ đã đóng thì không cần bước nào.
Hãy tính số bước trung bình (kỳ vọng) cho tới khi dừng.
Giá trị này viết được thành phân số tối giản A / B. Hãy in ra số X không âm, nhỏ hơn 998244353 sao cho X × B và A có cùng số dư khi chia cho 998244353.
Vào: dòng đầu là N và S; dòng thứ hai gồm N số A_i, A_i = 1 nếu tủ thứ i đang mở, A_i = 0 nếu tủ đang đóng; dòng thứ ba gồm N số P_i.
Ra: số X.
Giới hạn: 1 ≤ N ≤ 100, N ≤ S ≤ 1000, 0 ≤ A_i ≤ 1, 1 ≤ P_i ≤ S.
''', '''
MOD = 998244353
n, s = map(int, input().split())
tu = [0] + list(map(int, input().split()))
p = [0] + list(map(int, input().split()))

# chan[t], le[t]: số nhóm người có tổng P bằng t và có một số chẵn, một số lẻ người cần được chọn lẻ lần
chan = [1] + [0] * s
le = [0] * (s + 1)
for i in range(1, n + 1):
    chan_cu, le_cu = chan[:], le[:]
    if tu[i] == 1:
        # Muốn đóng hết các tủ thì người thứ i phải được chọn một số lẻ lần
        for j in range(i, n + 1, i):
            tu[j] = 1 - tu[j]
        chan_cu, le_cu = le_cu, chan_cu
    for t in range(p[i], s + 1):
        chan[t] = (chan[t] + chan_cu[t - p[i]]) % MOD
        le[t] = (le[t] + le_cu[t - p[i]]) % MOD
print(s * sum(le[t] * pow(t, -1, MOD) for t in range(1, s + 1)) % MOD)
''', '''
Giống như bài Locker Riddle I, có đúng một tập người cần được chọn một số lẻ lần, gọi là tập Z, còn mọi người khác cần được chọn một số chẵn lần. Mỗi bước, một người vào Z nếu đang ở ngoài, ra khỏi Z nếu đang ở trong. Quá trình dừng khi Z không còn ai.
Với mỗi nhóm người Y, gọi P(Y) là tổng các số P_i của nhóm. Gọi F(Z) là tổng của S / P(Y) trên mọi nhóm Y có một số lẻ người thuộc Z.
Xét một nhóm Y. Sau một bước, xác suất để số người chung của Y và Z đổi từ lẻ sang chẵn hay ngược lại là P(Y) / S. Vậy trung bình phần của Y trong F giảm 1 nếu đang lẻ, tăng 1 nếu đang chẵn.
Khi Z còn người, số nhóm lẻ nhiều hơn số nhóm chẵn (không tính nhóm không có ai) đúng 1. Vậy mỗi bước F giảm trung bình đúng 1, và F bằng 0 khi dừng. Do đó số bước trung bình bằng F(Z) lúc đầu.
Còn lại là đếm số nhóm Y theo tổng P(Y) và theo tính chẵn lẻ, giống như bài toán xếp ba lô.
''', ['3 6\n1 0 1\n1 2 3', '2 5\n0 0\n4 1'], _tu_khoa_ngau, _tu_khoa_ngau2,
    an=[('1 1\n1\n1', 'Chỉ có một tủ đang mở.'), ('4 4\n1 1 1 1\n1 1 1 1', 'Mọi tủ đang mở, mọi người có khả năng như nhau.')],
    lon=[(['100 1000\n', R(3, 100, 0, 1, ' '), '\n', _trong_so(3, 100, 1000)], 'N và S lớn nhất.'), (['100 100\n', X(99, '0', ' '), ' 1\n', X(100, '1', ' ')], 'Chỉ có tủ cuối cùng đang mở.'), (['37 999\n', X(37, '1', ' '), '\n', _trong_so(4, 37, 999)], 'S lẻ.'), ('1 1000\n1\n1000', 'P_i lớn nhất.')],
    ten={'A_i': 'dong[1]'}, ngoai=('A', 'B', 'X', 'Y', 'Z', 'i', 'F'))


def _pha_che2(t):
    (n, m, a, b), *d = dong(t)
    v, dich = d[:n], d[n:]
    can = [Fraction(0), Fraction(0)]
    for i in 0, 1:
        # Các hướng vuông góc với từng hỗn hợp, và hướng của trục
        for h in [(1, 0), *((x[1 - i], x[i]) for x in v if x[1 - i])]:
            xa = sum(max(0, h[0] * x[i] - h[1] * x[1 - i]) for x in v)
            can[i] = max([can[i], *(Fraction(h[0] * x[i] - h[1] * x[1 - i] - xa, h[0]) for x in dich)])
    return lam_tron(a * can[0] + b * can[1], 3)


def _pha_che(r):
    while True:
        n, m, lon = r.randint(1, 4), r.randint(1, 4), r.choice([4, 12])
        t = '\n'.join([f'{n} {m} {r.randint(1, 5)} {r.randint(1, 5)}', *(f'{r.randint(0, lon)} {r.randint(0, lon)}' for _ in range(n)), *(f'{r.randint(0, 2 * lon)} {r.randint(0, 2 * lon)}' for _ in range(m))])
        try:
            _pha_che2(t)
            return t
        except ValueError:
            pass


bai('icpc26mn-l', 5, 'Tham lam theo tỉ lệ, tìm kiếm nhị phân', '''
An pha chế từ hai chất, gọi là chất thứ nhất và chất thứ hai. Một hỗn hợp (X, Y) có chứa X gam chất thứ nhất và Y gam chất thứ hai.
An đang có N hỗn hợp và có thể mua thêm bao nhiêu hỗn hợp mới cũng được. Mua một hỗn hợp chứa X gam chất thứ nhất và Y gam chất thứ hai tốn A × X + B × Y đồng, X và Y là các số thực không âm tùy ý.
Để pha chế, An lấy một phần của mỗi hỗn hợp mình có, từ không lấy gì cho tới lấy hết, rồi trộn tất cả lại. Phần lấy ra có tỉ lệ hai chất giống như hỗn hợp ban đầu.
Có M hỗn hợp đích. An sẽ phải pha đúng một trong các hỗn hợp đích, nhưng chưa biết là hỗn hợp nào, và khi biết thì không thể mua thêm được nữa. Hỗn hợp pha ra phải có đúng số gam của từng chất như hỗn hợp đích.
Hãy tính số tiền ít nhất phải bỏ ra ngay bây giờ để chắc chắn pha được bất kỳ hỗn hợp đích nào.
Vào: dòng đầu là N, M, A và B; N dòng tiếp theo, mỗi dòng gồm số gam hai chất của một hỗn hợp đang có; M dòng cuối, mỗi dòng gồm số gam hai chất của một hỗn hợp đích.
Ra: số tiền ít nhất, làm tròn đến 3 chữ số thập phân.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ M ≤ 5000, 1 ≤ A ≤ 400, 1 ≤ B ≤ 400, số gam mỗi chất là số nguyên từ 0 đến 400000.
''', '''
from bisect import bisect_right

n, m, a, b = map(int, input().split())
co = [tuple(map(int, input().split())) for _ in range(n)]
dich = [tuple(map(int, input().split())) for _ in range(m)]

def con_thieu(co, dich):
    """Số gam chất thứ hai còn thiếu nhiều nhất, khi không được lấy quá số gam chất thứ nhất của đích."""
    # Hỗn hợp nào có nhiều chất thứ hai so với chất thứ nhất thì lấy trước
    xep = sorted(co, key=lambda v: v[1] / v[0] if v[0] > 0 else 10 ** 9, reverse=True)
    tong_1 = [0]
    tong_2 = [0]
    for x, y in xep:
        tong_1.append(tong_1[-1] + x)
        tong_2.append(tong_2[-1] + y)
    thieu = 0
    for x, y in dich:
        # Lấy hết i hỗn hợp đầu, sau đó lấy một phần của hỗn hợp tiếp theo
        i = bisect_right(tong_1, x) - 1
        lay = tong_2[i]
        if i < n:
            lay += (x - tong_1[i]) * xep[i][1] / xep[i][0]
        thieu = max(thieu, y - lay)
    return thieu

def dao(ds):
    return [(y, x) for x, y in ds]

print(f'{a * con_thieu(dao(co), dao(dich)) + b * con_thieu(co, dich):.3f}')
''', '''
Thay vì mua hỗn hợp có cả hai chất, mua riêng từng chất nguyên chất cũng tốn đúng số tiền đó mà pha chế dễ hơn. Vậy chỉ cần quyết định mua bao nhiêu gam chất thứ nhất và bao nhiêu gam chất thứ hai.
Xét một hỗn hợp đích có X gam chất thứ nhất và Y gam chất thứ hai. Dùng các hỗn hợp đang có, không lấy quá X gam chất thứ nhất, thì lấy được nhiều nhất bao nhiêu gam chất thứ hai? Nếu chưa đủ Y gam thì phần thiếu bắt buộc phải mua.
Đây là bài toán quen thuộc: hỗn hợp nào có tỉ lệ chất thứ hai trên chất thứ nhất cao nhất thì lấy trước, hỗn hợp cuối cùng lấy một phần.
Làm tương tự khi đổi vai trò của hai chất. Hai phần phải mua không ảnh hưởng tới nhau: thiếu chất thứ nhất thì mua thêm chất thứ hai cũng không giúp được gì.
Lấy phần thiếu lớn nhất của từng chất trong mọi hỗn hợp đích. Để trả lời nhanh cho nhiều hỗn hợp đích, sắp xếp một lần, tính tổng dồn rồi tìm vị trí bằng tìm kiếm nhị phân.
''', ['2 2 2 3\n3 5\n4 1\n5 5\n2 6', '3 1 1 1\n1 0\n0 1\n2 2\n3 3'], _pha_che, _pha_che2,
    an=[('1 1 1 1\n0 0\n0 0', 'Không có gì và cũng không cần gì.'), ('1 1 7 9\n0 0\n3 4', 'Phải mua tất cả.'), ('3 2 1 1\n5 0\n0 5\n4 4\n9 0\n0 9', 'Đích chỉ có một chất.'), ('2 1 400 400\n10 7\n7 10\n6 6', 'Hai hỗn hợp có tỉ lệ khác nhau.'), ('1 2 3 2\n400000 400000\n400000 0\n0 400000', 'Số gam lớn nhất.')],
    lon=[(['5000 5000 399 397\n', L(3, 5000, [0, 160], [0, 160]), '\n', L(4, 5000, [0, 400000], [0, 400000])], 'N và M lớn nhất.'), (['5000 4000 400 400\n', L(5, 5000, [0, 400000], [0, 400000]), '\n', L(6, 4000, [0, 400000], [0, 400000])], 'Có rất nhiều hỗn hợp.'), (['300 5000 1 400\n', L(7, 300, [500, 1500], [0, 700]), '\n', L(8, 5000, [0, 200000], [0, 100000])], 'Các hỗn hợp có nhiều chất thứ nhất.')],
    ten={'số gam mỗi chất': '[y for x in dong[1:] for y in x]'}, ngoai=('X', 'Y'))
