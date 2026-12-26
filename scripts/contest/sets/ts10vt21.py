"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2021. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2021. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from itertools import combinations

from kit import A, R, W, X, bai, bo_de, dong, lam_tron, so

bo_de('ts10vt21', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2021', 'khu-vuc', 2021, 150, [('Hai tổng phân số', 2.5), ('Xóa số 0 và lũy thừa', 2.5), ('Bốn câu hỏi về dãy số', 2.5), ('Hai phần nguyên tố', 2.5)])

bai('ts10vt21-a', 4, 'Vòng lặp tính tổng đan dấu', '''
Cho số nguyên N. Hãy tính hai tổng sau:
S = 2/3 + 3/4 + 4/5 + ... + (N - 1)/N.
T = 1/3 - 1/3^2 + 1/3^3 - 1/3^4 + ... Tổng T có 2 × N số hạng, các dấu cộng và trừ xen kẽ nhau, số hạng cuối cùng mang dấu trừ.
Vào: một dòng là số N.
Ra: gồm hai dòng, lần lượt là giá trị của S và T, mỗi số viết với 6 chữ số thập phân.
Giới hạn: 3 ≤ N ≤ 100.
''', '''
n = int(input())
s = sum((i - 1) / i for i in range(3, n + 1))
t = 0
dau = 1
for i in range(1, 2 * n + 1):
    t += dau / 3 ** i
    dau = -dau
print(f'{s:.6f}')
print(f'{t:.6f}')
''', '''
Trong tổng S, tử số kém mẫu số 1 đơn vị. Mẫu số chạy từ 3 đến N.
Trong tổng T, số hạng thứ i có độ lớn là 1 / 3^i. Dấu của các số hạng lần lượt là cộng, trừ, cộng, trừ.
Dùng một biến giữ dấu, lúc đầu bằng 1. Sau mỗi bước, đổi biến này thành số đối của nó.
Tổng T có 2N số hạng nên i chạy từ 1 đến 2N, viết là range(1, 2 * n + 1).
''', ['4', '3', '15'], lambda r: str(r.randint(3, 100)),
    lambda t: [lam_tron(int(t) - 2 - sum(Fraction(1, k) for k in range(3, int(t) + 1)), 6), lam_tron(Fraction(1, 4) - Fraction(1, 4 * 9 ** int(t)), 6)],
    an=[('5', 'Tổng T gần bằng 0.25.')],
    lon=[('100', 'N lớn nhất.')],
    ngoai=('S', 'T', 'i'))

bai('ts10vt21-b', 4, 'Xử lý chuỗi, số dư của lũy thừa', '''
Máy in của trường bị hỏng: khi in một số, mọi chữ số 0 đều không hiện ra trên giấy.
Hãy trả lời hai câu hỏi:
1. Khi in số N thì trên giấy hiện ra số nào?
2. Chữ số tận cùng của số A^N là chữ số nào? Câu hỏi này không liên quan đến máy in.
Vào: một dòng gồm hai số N và A.
Ra: gồm hai dòng. Dòng đầu là số hiện ra trên giấy khi in số N; dòng hai là chữ số tận cùng của số A^N.
Giới hạn: 2 ≤ N ≤ 10^18, 1 ≤ A ≤ 100.
''', '''
n, a = map(int, input().split())
print(str(n).replace('0', ''))
print(pow(a, n, 10))
''', '''
Đổi N thành chuỗi rồi xóa mọi ký tự 0 bằng hàm replace. Không cần đổi lại thành số.
Chữ số tận cùng của một số chính là số dư khi chia số đó cho 10.
Không thể tính A ** N khi N rất lớn, vì kết quả có quá nhiều chữ số.
Hàm pow(a, n, 10) tính số dư của lũy thừa rất nhanh. Em cũng có thể tìm quy luật: chữ số tận cùng của các lũy thừa lặp lại sau mỗi 4 lần nhân.
''', ['1050 7', '2 10', '30 12'], lambda r: f'{r.choice([r.randint(2, 300), r.randint(2, 30) * 10, r.randint(1, 9) * 100 + r.randint(0, 9)])} {r.randint(1, 100)}',
    lambda t: [''.join(c for c in t.split()[0] if c != '0'), str(so(t)[1] ** so(t)[0])[-1]],
    an=[('100 1', 'Lũy thừa của 1 luôn bằng 1.'), ('37 100', 'A lớn nhất.')],
    lon=[('1000000000000000000 98', 'N lớn nhất.'), ('900800700600504031 73', 'N có nhiều chữ số 0.')])


def _cau2(t):
    (n, k), a = dong(t)
    cp = [i for i, x in enumerate(a) if any(j * j == x for j in range(1, x + 1))]
    return [' '.join(str(x) for x in a if str(x)[-1] in '27') or 'KHONG', str(sum(sum(x % d == 0 for d in range(1, x + 1)) == 2 for x in a)),
            str(max(j - i - 1 for i, j in combinations(cp, 2)) if len(cp) > 1 else -1), str(max(abs(sum(a) - 2 * sum(c)) for c in combinations(a, k)))]


def _cau(r):
    n = r.randint(2, 8)
    return f"{n} {r.randint(1, n - 1)}\n{' '.join(str(r.choice([r.randint(1, 30), r.randint(1, 5) ** 2]) if r.random() < 0.5 else r.randint(1, 30)) for _ in range(n))}"


bai('ts10vt21-c', 5, 'Duyệt dãy số, sắp xếp', '''
Cho dãy gồm N số nguyên, số thứ i là A_i, và một số K. Hãy trả lời bốn câu hỏi:
1. Những số nào chia cho 5 dư 2? Ghi các số đó theo đúng thứ tự trong dãy.
2. Trong dãy có bao nhiêu số nguyên tố? Số xuất hiện nhiều lần thì đếm nhiều lần.
3. Chọn hai số chính phương ở hai vị trí khác nhau sao cho giữa chúng có nhiều số nhất. Số lượng các số nằm giữa là bao nhiêu?
4. Chia dãy thành hai nhóm, nhóm thứ nhất có đúng K số, nhóm thứ hai gồm các số còn lại, không cần giữ thứ tự. Tổng của hai nhóm chênh lệch nhau nhiều nhất là bao nhiêu?
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: gồm bốn dòng, mỗi dòng trả lời một câu hỏi. Dòng 1 ghi KHONG nếu không có số nào. Dòng 3 ghi -1 nếu dãy có ít hơn hai số chính phương.
Giới hạn: 1 ≤ K < N ≤ 10000, 1 ≤ A_i ≤ 10^6.
''', '''
from math import isqrt

def la_nguyen_to(x):
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return x > 1

n, k = map(int, input().split())
a = list(map(int, input().split()))
du2 = [x for x in a if x % 5 == 2]
if du2:
    print(*du2)
else:
    print('KHONG')
nguyen_to = {x for x in set(a) if la_nguyen_to(x)}
print(sum(x in nguyen_to for x in a))
cp = [i for i, x in enumerate(a) if isqrt(x) ** 2 == x]
if len(cp) >= 2:
    print(cp[-1] - cp[0] - 1)
else:
    print(-1)
# Nhóm có ít số hơn nhận những số nhỏ nhất
nho = sorted(a)[:min(k, n - k)]
print(sum(a) - 2 * sum(nho))
''', '''
Câu 2: viết hàm kiểm tra số nguyên tố. Một số xuất hiện nhiều lần thì chỉ cần kiểm tra một lần, rồi nhớ lại kết quả bằng set.
Câu 3: muốn có nhiều số nằm giữa thì chọn số chính phương đầu tiên và số chính phương cuối cùng trong dãy. Hiệu của hai vị trí trừ 1 là số lượng cần tìm.
Câu 4: muốn chênh lệch lớn thì một nhóm phải thật nhỏ. Hãy cho nhóm có ít số hơn nhận những số nhỏ nhất.
Hai nhóm có K và N - K số. Nếu tổng của nhóm nhỏ là X thì chênh lệch bằng tổng cả dãy trừ đi 2 lần X.
''', ['7 3\n12 4 7 5 9 2 16', '2 1\n6 10', '5 4\n1 8 3 11 20'], _cau, _cau2,
    an=[('2 1\n1 1', 'Hai số chính phương đứng cạnh nhau.'), ('3 2\n6 25 8', 'Chỉ có một số chính phương.'), ('4 2\n3 3 3 3', 'Các số bằng nhau.')],
    lon=[(['10000 9999\n1000000 ', W(3, 9998, '999983|15|8|1000|999|11'), ' 1'], 'N và K lớn nhất.'), (['10000 5000\n', A(9900, 5, 5), ' ', R(4, 100, 1, 1000000)], 'Hai nhóm bằng nhau.'), (['10000 3000\n', X(10000, '999979', ' ')], 'Tất cả đều là số nguyên tố.')],
    ngoai=('X',))


def _hp2(t):
    a = dong(t)[1]
    s = sum(a)

    def nt(x):
        return x > 1 and all(x % d for d in range(2, x))
    ds = {sum(c) for k in range(1, len(a)) for c in combinations(a, k)}
    ds = [(s - 2 * x, x) for x in ds if 2 * x <= s and nt(x) and nt(s - x)]
    return f'{min(ds)[1]} {s - min(ds)[1]}' if ds else '-1'


bai('ts10vt21-d', 5, 'Cái túi kết hợp số nguyên tố', '''
Hai chị em có N gói kẹo, gói thứ i có A_i viên. Hai chị em chia nhau các gói kẹo, không mở gói nào ra, và chia hết mọi gói.
Vì đều thích số nguyên tố nên hai chị em muốn số viên kẹo của mỗi người là một số nguyên tố. Trong các cách chia như vậy, hai chị em chọn cách có số kẹo chênh lệch nhau ít nhất. Người em nhận phần không nhiều hơn phần của chị.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: một dòng gồm số viên kẹo của em và số viên kẹo của chị, hoặc -1 nếu không có cách chia nào.
Giới hạn: 2 ≤ N ≤ 100, 1 ≤ A_i ≤ 10000.
''', '''
def sang(cao):
    la = [False, False] + [True] * (cao - 1)
    for p in range(2, int(cao ** 0.5) + 1):
        if la[p]:
            la[p * p::p] = [False] * len(range(p * p, cao + 1, p))
    return la

n = int(input())
a = list(map(int, input().split()))
tong = sum(a)
# Chữ số nhị phân ở vị trí t bằng 1 nếu có cách chọn các gói được đúng t viên
duoc = 1
for x in a:
    duoc |= duoc << x
chon = bin(duoc)[:1:-1]
nguyen_to = sang(tong)
em = tong // 2
while em > 0 and not (chon[em] == '1' and nguyen_to[em] and nguyen_to[tong - em]):
    em -= 1
if em > 0:
    print(em, tong - em)
else:
    print(-1)
''', '''
Không thể thử mọi cách chia vì có tới 2^100 cách. Nhưng tổng số kẹo không quá một triệu, nên hãy hỏi: có thể chọn ra đúng T viên hay không, với từng số T?
Thêm một gói X viên thì mỗi số T đã chọn được cho thêm số T + X. Dùng một số nguyên lớn, mỗi bit ứng với một số T, thì thêm một gói chỉ là một phép dịch trái và một phép |.
Lập bảng số nguyên tố bằng cách sàng tới tổng số kẹo.
Chênh lệch ít nhất khi phần của em gần một nửa nhất. Hãy bắt đầu từ một nửa tổng số kẹo và đi xuống, gặp số đầu tiên thỏa mãn thì dừng.
''', ['4\n3 5 4 2', '2\n4 6', '3\n2 2 9'], lambda r: f"{(n := r.randint(2, 7))}\n{' '.join(str(r.randint(1, 15)) for _ in range(n))}", _hp2,
    an=[('2\n1 1', 'Số 1 không phải số nguyên tố.'), ('2\n2 3', 'Mỗi người một gói.'), ('2\n5 5', 'Hai phần bằng nhau.')],
    lon=[(['100\n', X(99, '10000', ' '), ' 9999'], 'Tổng số kẹo gần lớn nhất.'), (['100\n10000 ', R(3, 99, 1, 10000)], 'N lớn nhất.'), (['100\n', R(5, 100, 5000, 10000)], 'Các gói kẹo đều lớn.')],
    ngoai=('T', 'X'))
