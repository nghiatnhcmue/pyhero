"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2018-2019. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2019. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from itertools import combinations

from kit import A, R, X, bai, bo_de, dong, so

bo_de('vt1819', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2018-2019', 'tinh', 2018, 150, [('Giá trị của biểu thức', 8), ('Dãy con tăng', 7), ('Xây cầu', 5)])


def _bt2(t):
    x, y, n = so(t)
    con = Fraction(x, y) - sum(Fraction(1, i * (i + 1)) for i in range(1, n + 1))
    return f'{con.numerator} {con.denominator}'


bai('vt1819-a', 4, 'Rút gọn tổng, phân số tối giản', '''
Một thùng có X/Y lít mật ong. Mỗi ngày người ta lấy ra một ít: ngày thứ nhất lấy 1/(1 × 2) lít, ngày thứ hai lấy 1/(2 × 3) lít, ngày thứ ba lấy 1/(3 × 4) lít, cứ thế tới ngày thứ N lấy 1/(N × (N + 1)) lít.
Hỏi sau N ngày trong thùng còn bao nhiêu lít? Viết kết quả thành phân số tối giản.
Vào: một dòng gồm ba số X, Y, N.
Ra: một dòng gồm tử số và mẫu số của phân số tối giản.
Giới hạn: 1 ≤ Y ≤ X ≤ 10^9, 1 ≤ N ≤ 10^9.
''', '''
from math import gcd

x, y, n = map(int, input().split())
# Tổng số mật đã lấy ra đúng bằng n / (n + 1)
tu = x * (n + 1) - y * n
mau = y * (n + 1)
u = gcd(tu, mau)
print(tu // u, mau // u)
''', '''
Nhận xét: 1/(1 x 2) = 1 - 1/2, 1/(2 x 3) = 1/2 - 1/3, 1/(3 x 4) = 1/3 - 1/4.
Khi cộng tất cả lại, hầu hết các phần triệt tiêu nhau. Sau N ngày, số mật đã lấy ra đúng bằng 1 - 1/(N + 1), tức là N/(N + 1).
Vậy số mật còn lại là X/Y - N/(N + 1). Quy đồng mẫu số rồi trừ hai tử số.
Muốn phân số tối giản thì chia cả tử và mẫu cho ước chung lớn nhất. Đừng dùng số thực vì sẽ mất chính xác.
''', ['3 2 2', '1 1 4'], lambda r: f'{(y := r.randint(1, 12)) + r.randint(0, 12)} {y} {r.randint(1, 20)}', _bt2,
    an=[('1 1 1', 'Các số nhỏ nhất.'), ('5 1 1', 'Mẫu số bằng 1.')],
    lon=[('1000000000 1000000000 1000000000', 'Mọi số đều lớn nhất.'), ('999999937 123456789 987654321', 'Các số bất kỳ.')])


def _dt2(t):
    a = dong(t)[1]
    return sum(all(x < y for x, y in zip(c, c[1:])) for k in range(2, len(a) + 1) for c in combinations(a, k)) % 1000000007


bai('vt1819-b', 5, 'Đếm dãy con bằng quy hoạch động', '''
Trong vườn có N cây trồng thành một hàng, cây thứ i cao A_i xăng-ti-mét. Người làm vườn muốn chọn ít nhất hai cây để treo đèn, sao cho khi đi từ trái sang phải, cây được chọn sau luôn cao hơn cây được chọn trước.
Hỏi có bao nhiêu cách chọn? Hai cách chọn khác nhau nếu có một cây được chọn ở cách này mà không được chọn ở cách kia.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số dư khi chia số cách chọn cho 1000000007.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
# cach[i]: số cách chọn mà cây cuối cùng là cây i, tính cả cách chỉ chọn một mình cây i
cach = []
for x in a:
    cach.append((1 + sum(c for c, y in zip(cach, a) if y < x)) % 1000000007)
print((sum(cach) - n) % 1000000007)
''', '''
Phân loại các cách chọn theo cây cuối cùng được chọn. Gọi CACH[i] là số cách chọn mà cây cuối cùng là cây thứ i.
Trước cây i có thể không chọn cây nào, hoặc cây được chọn ngay trước là một cây j đứng bên trái và thấp hơn. Vậy CACH[i] bằng 1 cộng với tổng các CACH[j] như thế.
Cộng mọi CACH[i] lại rồi trừ đi N, vì có N cách chỉ chọn đúng một cây.
Với mỗi cây phải nhìn lại các cây bên trái, tổng cộng khoảng nửa triệu bước. Lấy số dư ngay khi tính để các số không quá dài.
''', ['4\n2 5 3 7', '3\n9 4 4', '1\n6'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, 12)) for _ in range(n))}", _dt2,
    an=[('1\n1', 'Chỉ có một cây.'), ('5\n1 2 3 4 5', 'Các cây cao dần.')],
    lon=[(['1000\n1000000000 ', R(3, 999, 1, 1000000000)], 'N lớn nhất.'), (['1000\n', A(1000, 1, 1)], 'Cao dần từ trái sang phải.')])


def _xc2(t):
    _, a, b = dong(t)
    if len(a) > len(b):
        a, b = b, a

    def co(c):
        tiep = iter(b)
        return all(x in tiep for x in c)
    return next(k for k in range(len(a), -1, -1) if any(co(c) for c in combinations(a, k)))


bai('vt1819-c', 5, 'Dãy con chung dài nhất', '''
Hai bên bờ sông có các làng nằm thành hàng dọc theo dòng chảy. Bờ trái có N làng, làng thứ i trồng loại cây có mã A_i. Bờ phải có M làng, làng thứ j trồng loại cây có mã B_j.
Huyện muốn xây cầu nối các làng trồng cùng một loại cây ở hai bờ. Mỗi làng chỉ có nhiều nhất một cây cầu, và các cây cầu không được cắt nhau.
Hỏi xây được nhiều nhất bao nhiêu cây cầu?
Vào: dòng đầu là N và M; dòng hai gồm N số A_i; dòng ba gồm M số B_j.
Ra: số cây cầu nhiều nhất.
Giới hạn: 1 ≤ N, M ≤ 1000, 1 ≤ A_i, B_j ≤ 10^9.
''', '''
def nhieu_nhat(a, b):
    # cau[j]: số cầu nhiều nhất giữa các làng đã xét ở bờ trái và j làng đầu của bờ phải
    cau = [0] * (len(b) + 1)
    for x in a:
        cheo = 0
        for j, y in enumerate(b, 1):
            cu = cau[j]
            if x == y:
                cau[j] = cheo + 1
            elif cau[j - 1] > cu:
                cau[j] = cau[j - 1]
            cheo = cu
    return cau[-1]

n, m = map(int, input().split())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
print(nhieu_nhat(a, b))
''', '''
Các cây cầu không cắt nhau nghĩa là: đi từ đầu tới cuối dòng sông, thứ tự các làng được nối ở hai bờ giống nhau. Vậy cần tìm dãy mã cây dài nhất xuất hiện theo đúng thứ tự ở cả hai bờ.
Gọi F[i][j] là số cầu nhiều nhất khi chỉ xét i làng đầu của bờ trái và j làng đầu của bờ phải.
Nếu làng i và làng j trồng cùng loại cây thì nối chúng lại: F[i][j] = F[i - 1][j - 1] + 1. Nếu khác loại thì bỏ một trong hai làng: lấy số lớn hơn trong F[i - 1][j] và F[i][j - 1].
Mỗi hàng của bảng chỉ cần hàng ngay trước, nên có thể dùng một danh sách và cập nhật dần.
''', ['4 5\n1 3 2 4\n3 1 2 5 4', '2 2\n1 2\n3 4', '3 3\n7 8 9\n9 8 7'],
    lambda r: '\n'.join([f'{(n := r.randint(1, 7))} {(m := r.randint(1, 7))}', *(' '.join(str(r.randint(1, 5)) for _ in range(k)) for k in (n, m))]), _xc2,
    an=[('1 1\n1\n1', 'Mỗi bờ một làng, cùng loại cây.'), ('1 3\n2\n2 2 2', 'Một làng chỉ được một cây cầu.')],
    lon=[(['1000 1000\n', R(3, 1000, 1, 40), '\n', R(4, 1000, 1, 40)], 'Nhiều làng nhất.'), (['1000 1000\n', X(1000, '1000000000', ' '), '\n', X(1000, '1000000000', ' ')], 'Mọi làng trồng cùng một loại cây.')])
