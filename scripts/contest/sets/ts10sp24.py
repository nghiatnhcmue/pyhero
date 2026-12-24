"""Tuyển sinh lớp 10 chuyên Tin, Đại học Sư phạm Hà Nội 2024. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from math import gcd

from kit import L, R, X, bai, bo_de, dong, so

bo_de('ts10sp24', 'Vào lớp 10 chuyên Tin Đại học Sư phạm Hà Nội 2024', 'khu-vuc', 2024, 150, [('Tổng lớn nhất', 3), ('Máy quét số', 2.5), ('Trò chơi', 2.5), ('Tìm số', 2)])


bai('ts10sp24-a', 5, 'Ước chung lớn nhất và ước nguyên tố nhỏ nhất', '''
Cho số nguyên N. Với mỗi số nguyên M từ 1 tới N - 2, tính tổng của M và ước chung lớn nhất của hai số M, N.
Hãy tìm số M để tổng này lớn nhất. Nếu có nhiều số M cùng cho tổng lớn nhất thì in số M lớn nhất.
Vào: một dòng là số N.
Ra: số M tìm được.
Giới hạn: 3 ≤ N ≤ 10^12.
''', '''
n = int(input())
# Tìm ước nhỏ nhất lớn hơn 1 của n
p = 2
while p * p <= n and n % p != 0:
    p += 1
if p * p <= n:
    print(n - p)
else:
    # n là số nguyên tố
    print(n - 2)
''', '''
Gọi D là ước chung lớn nhất của M và N. Cả M và N đều chia hết cho D nên hiệu N - M cũng chia hết cho D.
Vì N - M lớn hơn 0 nên D không vượt quá N - M, tức là tổng M + D không bao giờ vượt quá N.
Tổng đạt đúng N khi N - M là ước của N. Muốn M lớn nhất thì ước này phải nhỏ nhất, nhưng không thể bằng 1 vì M chỉ tới N - 2. Vậy M = N - P với P là ước nhỏ nhất lớn hơn 1 của N.
Nếu N là số nguyên tố thì ước chung lớn nhất luôn bằng 1, nên cứ lấy M lớn nhất là N - 2. Tìm P bằng cách thử các số có bình phương không vượt quá N.
''', ['12', '7', '9'], lambda r: str(r.randint(3, 200)), lambda t: max(range(1, int(t) - 1), key=lambda m: (m + gcd(m, int(t)), m)),
    an=[('3', 'Số nhỏ nhất.'), ('4', 'Bình phương của 2.')],
    lon=[('1000000000000', 'Số lớn nhất.'), ('999999999989', 'Số nguyên tố rất lớn.'), ('999966000289', 'Bình phương của một số nguyên tố lớn.')],
    ngoai=('M', 'D', 'P'))


# ---------------------------------------------------------------- Máy quét số
def _mq(r):
    k = r.randint(1, 9)
    return f"{r.choice([r.randint(1, 9), r.randint(1, 120), r.randint(1, 3000)])} {k}\n{' '.join(map(str, r.sample(range(10), k)))}"


def _mq2(t):
    (n, _), hong = dong(t)
    return sum(not any(str(c) in str(x) for c in hong) for x in range(1, n + 1))


bai('ts10sp24-b', 5, 'Đếm số theo từng chữ số', '''
Một máy quét số bị hỏng nên không đọc được K chữ số khác nhau. Máy chỉ đọc đúng một số nếu số đó không chứa chữ số bị hỏng nào.
Hỏi trong các số nguyên từ 1 tới N, máy đọc đúng được bao nhiêu số?
Vào: dòng đầu là N và K; dòng hai gồm K chữ số bị hỏng.
Ra: số lượng số máy đọc đúng.
Giới hạn: 1 ≤ N ≤ 10^18, 1 ≤ K ≤ 9.
''', '''
n, k = input().split()
hong = input().split()
tot = [c for c in '0123456789' if c not in hong]
khac_0 = [c for c in tot if c != '0']
dai = len(n)
dem = 0
# Các số có ít chữ số hơn n
for so_chu_so in range(1, dai):
    dem += len(khac_0) * len(tot) ** (so_chu_so - 1)
# Các số có cùng số chữ số với n: giống n ở các chữ số đầu rồi nhỏ hơn tại chữ số thứ i
giong = True
for i in range(dai):
    chon = khac_0 if i == 0 else tot
    nho_hon = [c for c in chon if c < n[i]]
    dem += len(nho_hon) * len(tot) ** (dai - 1 - i)
    if n[i] in hong:
        giong = False
        break
# Bản thân số n
print(dem + giong)
''', '''
Duyệt mọi số từ 1 tới N thì không kịp vì N có thể tới một tỉ tỉ. Hãy đếm theo số chữ số.
Gọi C là số chữ số còn đọc được. Một số có D chữ số thì chữ số đầu phải khác 0, mỗi chữ số sau có C lựa chọn. Nhân các số lựa chọn lại thì được số lượng số.
Với các số có cùng số chữ số với N, hãy so sánh từ trái sang phải. Số nhỏ hơn N phải giống N ở một vài chữ số đầu, rồi có một chữ số nhỏ hơn chữ số tương ứng của N, các chữ số sau đó tùy ý.
Đi lần lượt từng vị trí i: đếm số cách chọn chữ số nhỏ hơn tại vị trí i, nhân với C lũy thừa số vị trí còn lại. Nếu chữ số của N tại vị trí này bị hỏng thì không thể giống N thêm nữa, dừng lại. Đi hết mà không dừng thì cộng thêm chính số N.
''', ['25 2\n1 5', '100 1\n0', '7 9\n0 1 2 3 4 5 6 8 9'], _mq, _mq2,
    an=[('1 1\n1', 'Không đọc được số nào.'), ('3000 9\n1 2 3 4 5 6 7 8 9', 'Chỉ còn đọc được chữ số 0.')],
    lon=[('1000000000000000000 1\n7', 'N lớn nhất.'), ('999999999999999999 3\n0 4 9', 'Chữ số 9 bị hỏng.'), ('888888888888888888 5\n1 3 5 7 9', 'Chỉ còn các chữ số chẵn.')],
    ngoai=('C', 'D'))


# ---------------------------------------------------------------- Trò chơi
def _tr(r):
    n = r.randint(1, 8)
    return f"{n} {r.randint(1, 30)}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}"


def _tr2(t):
    (n, m), a = dong(t)
    for k in range(1, n + 1):
        if all(sum(a[i:i + k]) >= m for i in range(n - k + 1)):
            return k
    return -1


bai('ts10sp24-c', 5, 'Cửa sổ trượt trên dãy số dương', '''
Bạn Tuấn có dãy gồm N số nguyên dương A_1, A_2, ..., A_N. Bạn Minh chọn một số K rồi bịt mắt, chỉ vào K số bất kỳ đứng liền nhau trong dãy. Minh thắng nếu tổng của K số đó từ M trở lên.
Tìm K nhỏ nhất để Minh chắc chắn thắng, dù chỉ vào đoạn nào. Nếu không có số K nào từ 1 tới N như vậy thì in -1.
Vào: dòng đầu là N và M; dòng hai gồm N số A_i.
Ra: số K nhỏ nhất, hoặc -1.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ M ≤ 10^14, 1 ≤ A_i ≤ 10^9.
''', '''
n, m = map(int, input().split())
a = list(map(int, input().split()))
# dai: độ dài lớn nhất của một đoạn có tổng nhỏ hơn m
dai = 0
tong = 0
trai = 0
for phai in range(n):
    tong += a[phai]
    while tong >= m:
        tong -= a[trai]
        trai += 1
    dai = max(dai, phai - trai + 1)
if dai < n:
    print(dai + 1)
else:
    print(-1)
''', '''
Minh có thể thua với số K nếu có một đoạn dài K mà tổng nhỏ hơn M. Hãy tìm đoạn dài nhất có tổng nhỏ hơn M, gọi độ dài của nó là L.
Với K = L thì Minh có thể thua. Với K nhỏ hơn L thì Minh cũng có thể thua, vì lấy một phần của đoạn dài L thì tổng còn nhỏ hơn nữa.
Với K = L + 1 thì mọi đoạn đều có tổng từ M trở lên. Vậy đáp án là L + 1, hoặc -1 nếu cả dãy có tổng nhỏ hơn M.
Tìm L bằng cửa sổ trượt: đưa thêm số bên phải vào, khi tổng đạt từ M trở lên thì bỏ dần các số bên trái ra. Mỗi số vào và ra nhiều nhất một lần.
''', ['5 7\n3 1 4 6 2', '3 10\n2 3 4', '4 2\n5 2 9 3'], _tr, _tr2,
    an=[('1 1\n1', 'Dãy chỉ có một số.'), ('4 10\n1 2 3 4', 'Tổng cả dãy vừa bằng M.')],
    lon=[(['100000 100000000000000\n', X(100000, '1000000000', ' ')], 'Phải lấy cả dãy.'), (['100000 5000000000\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất, số ngẫu nhiên.'), (['100000 100000\n', X(99999, '1', ' '), ' 1000000000'], 'Hầu hết các số đều bằng 1.')],
    ngoai=('K', 'L'))


# ---------------------------------------------------------------- Tìm số
def _ts2(t):
    ra = []
    for x in so(t)[1:]:
        while any(a >= b for a, b in zip(str(x), str(x)[1:])):
            x -= 1
        ra.append(x)
    return ra


bai('ts10sp24-d', 5, 'Sinh trước mọi số thỏa mãn', '''
Một số được gọi là số tăng nếu các chữ số của nó tăng dần từ trái sang phải, chữ số sau luôn lớn hơn chữ số trước. Ví dụ 159 là số tăng, còn 155 và 132 thì không. Số có một chữ số luôn là số tăng.
Có T câu hỏi. Mỗi câu hỏi cho số A, hãy tìm số tăng lớn nhất không vượt quá A.
Vào: dòng đầu là T; T dòng tiếp theo, mỗi dòng là một số A.
Ra: T dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ T ≤ 280, 1 ≤ A ≤ 10^18.
''', '''
from bisect import bisect_right

# Mỗi số tăng ứng với một cách chọn một số chữ số từ 1 tới 9
so_tang = [0]
for c in range(1, 10):
    so_tang += [x * 10 + c for x in so_tang]
so_tang.sort()
t = int(input())
for _ in range(t):
    a = int(input())
    print(so_tang[bisect_right(so_tang, a) - 1])
''', '''
Giảm A dần từng đơn vị tới khi gặp số tăng thì có thể mất rất nhiều bước, vì các số tăng nằm rất thưa.
Có bao nhiêu số tăng? Chữ số 0 không thể xuất hiện, và mỗi chữ số từ 1 tới 9 chỉ dùng nhiều nhất một lần. Chọn xong các chữ số thì chỉ có một cách xếp tăng dần. Vậy có tất cả 511 số tăng.
Hãy sinh hết 511 số này: xét lần lượt các chữ số từ 1 tới 9, với mỗi số đã có thì hoặc giữ nguyên, hoặc viết thêm chữ số đang xét vào cuối.
Sắp xếp danh sách rồi dùng tìm kiếm nhị phân để trả lời từng câu hỏi.
''', ['4\n160\n9\n121\n1000', '2\n10\n355'], lambda r: '\n'.join([str(n := r.randint(1, 5)), *(str(r.choice([r.randint(1, 99), r.randint(1, 9999)])) for _ in range(n))]), _ts2,
    an=[('1\n1', 'Số nhỏ nhất.'), ('2\n123\n122', 'Một câu hỏi là số tăng, một câu hỏi ngay trước số tăng.')],
    lon=[(['280\n1000000000000000000\n123456789\n123456788\n', L(3, 277, [1, 1000000000])], 'Nhiều câu hỏi nhất.')],
    ten={'A': '[x[0] for x in dong[1:]]'})
