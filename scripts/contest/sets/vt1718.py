"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2017-2018. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2018. PyHero viết lại đề, lời giải và test."""
from itertools import product

from kit import R, X, bai, bo_de, dong

bo_de('vt1718', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2017-2018', 'tinh', 2017, 150, [('Sắc hoa', 8), ('Dãy ngoặc đúng', 7), ('Pháo đài', 5)])

bai('vt1718-a', 4, 'Bội chung nhỏ nhất', '''
Vườn bách thảo có N loài hoa. Loài hoa thứ i cứ A_i ngày lại nở một lần, tức là nở vào ngày thứ A_i, ngày thứ 2 × A_i, ngày thứ 3 × A_i và cứ thế tiếp tục.
Hỏi ngày đầu tiên mà mọi loài hoa cùng nở là ngày thứ mấy?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số thứ tự của ngày cần tìm.
Giới hạn: 1 ≤ N ≤ 32, 2 ≤ A_i ≤ 100.
''', '''
from math import gcd

n = int(input())
ngay = 1
for x in map(int, input().split()):
    # Bội chung nhỏ nhất của ngay và x
    ngay = ngay // gcd(ngay, x) * x
print(ngay)
''', '''
Loài hoa thứ i nở vào những ngày chia hết cho A_i. Vậy cần tìm số nguyên dương nhỏ nhất chia hết cho mọi A_i, chính là bội chung nhỏ nhất.
Với hai số X và Y, bội chung nhỏ nhất bằng X x Y chia cho ước chung lớn nhất của chúng. Python có sẵn hàm gcd trong thư viện math.
Với nhiều số thì làm lần lượt: lấy bội chung nhỏ nhất của hai số đầu, rồi lấy bội chung nhỏ nhất của kết quả với số thứ ba, và cứ thế tiếp tục.
Thử từng ngày một thì không kịp, vì kết quả có thể dài hơn 40 chữ số.
''', ['3\n4 6 10', '2\n5 5'], lambda r: f"{(n := r.randint(1, 4))}\n{' '.join(str(r.randint(2, 12)) for _ in range(n))}",
    lambda t: next(d for d in range(1, 10 ** 9) if all(d % x == 0 for x in dong(t)[1])),
    an=[('1\n2', 'Chỉ có một loài hoa.'), ('3\n2 4 8', 'Số này chia hết cho số kia.')],
    lon=[(['32\n', R(3, 32, 2, 100)], 'N lớn nhất.'), ('32\n100 99 98 97 96 95 91 89 88 87 86 85 83 82 81 79 77 76 74 73 71 69 67 64 61 59 53 47 43 41 37 31', 'Kết quả rất dài.')],
    ten={'A': 'dong[1]'})


def _ngoac(s):
    sau = 0
    for c in s:
        sau += 1 if c == '(' else -1
        if sau < 0:
            return False
    return sau == 0


bai('vt1718-b', 5, 'Đếm bằng quy hoạch động', '''
Dãy ngoặc đúng là dãy chỉ gồm dấu ngoặc mở ( và ngoặc đóng ), trong đó mỗi dấu mở được ghép với một dấu đóng nằm sau nó, không thừa dấu nào. Ví dụ (()) và ()() là dãy ngoặc đúng, còn )( và (() thì không.
Hỏi có bao nhiêu dãy ngoặc đúng gồm N dấu ngoặc? N luôn là số chẵn.
Vào: một dòng là số N.
Ra: số lượng dãy ngoặc đúng.
Giới hạn: 2 ≤ N ≤ 100.
''', '''
n = int(input())
# cach[k]: số cách viết các dấu đã xét mà còn k dấu mở chưa được đóng
cach = [1] + [0] * n
for _ in range(n):
    moi = [0] * (n + 1)
    for k in range(n):
        # Viết thêm một dấu mở vào cách đang có k dấu chưa đóng, hoặc một dấu đóng vào cách đang có k + 1 dấu
        moi[k + 1] += cach[k]
        moi[k] += cach[k + 1]
    cach = moi
print(cach[0])
''', '''
Viết các dấu ngoặc từ trái sang phải. Để biết có được viết dấu đóng hay không, chỉ cần nhớ đang có bao nhiêu dấu mở chưa được đóng.
Gọi K là số dấu mở chưa đóng. Viết thêm dấu mở thì K tăng 1. Viết thêm dấu đóng thì K giảm 1, và chỉ được viết khi K lớn hơn 0.
Với mỗi K, nhớ số cách viết dẫn tới K. Viết thêm một dấu thì tính lại bảng số cách này.
Sau N dấu, dãy đúng là dãy không còn dấu mở nào chưa đóng, nên kết quả là số cách ứng với K = 0.
''', ['4', '6'], lambda r: str(2 * r.randint(1, 7)), lambda t: sum(map(_ngoac, product('()', repeat=int(t)))),
    an=[('2', 'Chỉ có một dãy đúng.')],
    lon=[('100', 'Dãy dài nhất.')])


def _pd2(t):
    (n, k), d = dong(t)
    tot = None
    for noi in product((0, 1), repeat=n - 1):
        du = [0, *noi, 0]
        # Pháo đài i được nối nếu có đường bên trái hoặc bên phải
        if all(du[i] or du[i + 1] or i + 1 == k for i in range(n)):
            gia = sum(x for x, c in zip(d, noi) if c)
            tot = gia if tot is None else min(tot, gia)
    return tot


bai('vt1718-c', 5, 'Quy hoạch động trên dãy', '''
Dọc biên giới có N trạm gác đánh số từ 1 đến N theo thứ tự. Giữa trạm i và trạm i + 1 có thể kéo một đường dây điện thoại dài D_i mét.
Người ta muốn mỗi trạm có dây nối với ít nhất một trạm đứng cạnh nó. Riêng trạm số K là trạm chỉ huy, đã có máy vô tuyến nên không bắt buộc phải có dây.
Hỏi cần ít nhất bao nhiêu mét dây?
Vào: dòng đầu là N và K; dòng hai gồm N - 1 số D_i.
Ra: số mét dây ít nhất.
Giới hạn: 2 ≤ N ≤ 20000, 1 ≤ K ≤ N, 1 ≤ D_i ≤ 10^6.
''', '''
KHONG_DUOC = 10 ** 18
n, k = map(int, input().split())
d = list(map(int, input().split()))
# truoc, nay: số mét dây ít nhất để i - 1 trạm đầu và i trạm đầu đều đạt yêu cầu
truoc = 0
nay = 0 if k == 1 else KHONG_DUOC
for i in range(2, n + 1):
    # Kéo dây giữa trạm i - 1 và trạm i
    moi = min(truoc, nay) + d[i - 2]
    if i == k:
        # Trạm chỉ huy không cần dây
        moi = min(moi, nay)
    truoc, nay = nay, moi
print(nay)
''', '''
Xét các trạm từ trái sang phải. Gọi TOT[i] là số mét dây ít nhất để i trạm đầu tiên đều đạt yêu cầu, chỉ dùng các đường dây giữa những trạm này.
Trạm thứ i chỉ có thể nối với trạm i - 1. Khi đã kéo dây này, trạm i - 1 cũng được nối luôn, nên phần còn lại có thể là TOT[i - 1] hoặc TOT[i - 2].
Vậy TOT[i] bằng số nhỏ hơn trong TOT[i - 1] và TOT[i - 2], cộng thêm D của đoạn dây đó.
Riêng trạm K có thêm lựa chọn không kéo dây, khi đó kết quả là TOT[K - 1]. Trạm 1 đứng một mình thì chưa đạt yêu cầu, trừ khi nó là trạm K.
''', ['5 3\n4 7 2 5', '4 1\n9 1 9', '2 2\n8'], lambda r: f"{(n := r.randint(2, 9))} {r.randint(1, n)}\n{' '.join(str(r.randint(1, 20)) for _ in range(n - 1))}", _pd2,
    an=[('2 1\n1', 'Chỉ có hai trạm.'), ('3 2\n5 5', 'Trạm chỉ huy nằm giữa.')],
    lon=[(['20000 10000\n', R(3, 19999, 1, 1000000)], 'N lớn nhất.'), (['20000 20000\n', X(19999, '1000000', ' ')], 'Mọi đoạn dây đều dài nhất.')])
