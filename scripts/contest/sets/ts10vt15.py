"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2015. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2015. PyHero viết lại đề, lời giải và test."""
from decimal import Decimal, localcontext
from fractions import Fraction
from itertools import groupby
from math import factorial, gcd, prod

from kit import A, L, W, X, bai, bo_de, dong, lam_tron, so

bo_de('ts10vt15', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2015', 'khu-vuc', 2015, 150, [('Ba biểu thức', 2.5), ('Đèn nháy và công tắc', 2.5), ('Năm câu hỏi về dãy số', 2.5), ('Công ty', 2.5)])


def _bt2(t):
    n = int(t)
    with localcontext() as c:
        c.prec = 60
        can = [Fraction(Decimal(i).sqrt()) for i in range(n + 1)]
    return [lam_tron(x, 4) for x in (
        sum(Fraction(1, i) for i in range(3, n + 1)),
        prod(Fraction(i - 2, i - 1) - can[i] for i in range(3, n + 1)),
        sum(Fraction((-2) ** i, factorial(i)) for i in range(1, 2 * n + 2)))]


bai('ts10vt15-a', 4, 'Vòng lặp tính tổng và tích', '''
Cho số nguyên N. Hãy tính giá trị của ba biểu thức sau:
A = 1/3 + 1/4 + 1/5 + ... + 1/N.
B là tích của các thừa số, với i chạy từ 3 đến N, thừa số thứ i bằng (i - 2) / (i - 1) trừ đi căn bậc hai của i. Ví dụ khi N = 4 thì B = (1/2 - √3) × (2/3 - √4).
C là tổng của 2 × N + 1 số hạng, số hạng thứ i bằng (-2)^i chia cho tích 1 × 2 × ... × i. Các số hạng đầu tiên là -2, 2, -8/6, 16/24.
Vào: một dòng là số N.
Ra: gồm ba dòng, lần lượt là giá trị của A, B, C, mỗi số viết với 4 chữ số thập phân.
Giới hạn: 3 ≤ N ≤ 20.
''', '''
from math import factorial, sqrt

n = int(input())
a = 0
b = 1
for i in range(3, n + 1):
    a += 1 / i
    b *= (i - 2) / (i - 1) - sqrt(i)
c = 0
for i in range(1, 2 * n + 2):
    c += (-2) ** i / factorial(i)
print(f'{a:.4f}')
print(f'{b:.4f}')
print(f'{c:.4f}')
''', '''
A là một tổng nên biến kết quả bắt đầu từ 0. B là một tích nên biến kết quả phải bắt đầu từ 1.
Hai biểu thức A và B đều có i chạy từ 3 đến N, nên tính chung trong một vòng lặp. Căn bậc hai lấy bằng sqrt trong thư viện math.
Với C, dấu của các số hạng đổi liên tục. Viết (-2) ** i thì dấu tự đúng, nhớ đặt -2 trong ngoặc. Tích 1 x 2 x ... x i là hàm factorial.
Biến i của C chạy tới 2N + 1 nên viết range(1, 2 * n + 2). In 4 chữ số thập phân bằng f-string với định dạng .4f.
''', ['4', '3'], lambda r: str(r.randint(3, 20)), _bt2,
    an=[('5', 'Tích của ba thừa số là số âm.')],
    lon=[('20', 'N lớn nhất.')],
    ngoai=('A', 'B', 'C', 'i'))

bai('ts10vt15-b', 4, 'Bội chung nhỏ nhất, số chính phương', '''
Khách sạn có hai việc cần tính trước.
Việc thứ nhất: ngoài cổng có hai dây đèn. Dây thứ nhất cứ A giây lại nháy một lần, dây thứ hai cứ B giây lại nháy một lần. Lúc bật điện, hai dây cùng nháy. Hỏi sau ít nhất bao nhiêu giây thì hai dây lại cùng nháy?
Việc thứ hai: các phòng đánh số 1, 2, 3, ... và lúc đầu đều tắt đèn. Người trực đi rất nhiều lượt. Ở lượt thứ i, người đó bấm công tắc của mọi phòng có số chia hết cho i, mỗi lần bấm thì đèn đang tắt sẽ sáng, đang sáng sẽ tắt. Sau khi đi xong lượt thứ N, đèn phòng số N sáng hay tắt?
Vào: một dòng gồm ba số N, A, B.
Ra: dòng đầu là số giây của việc thứ nhất; dòng hai ghi SANG nếu đèn phòng số N sáng, ghi TAT nếu đèn tắt.
Giới hạn: 1 ≤ N, A, B ≤ 10^18.
''', '''
from math import isqrt, lcm

n, a, b = map(int, input().split())
print(lcm(a, b))
# Đèn sáng khi số ước của n là số lẻ, tức là khi n là số chính phương
if isqrt(n) ** 2 == n:
    print('SANG')
else:
    print('TAT')
''', '''
Hai dây cùng nháy khi số giây chia hết cho cả A và B. Số nhỏ nhất như vậy là bội chung nhỏ nhất, có sẵn hàm lcm trong thư viện math.
Công tắc phòng số N được bấm ở lượt i khi N chia hết cho i. Vậy số lần bấm bằng số ước của N. Đèn sáng khi số lần bấm là số lẻ.
Các ước của N đi thành từng cặp i và N / i, nên số ước thường là số chẵn. Chỉ khi có một ước i mà i x i = N thì cặp đó chỉ có một số.
Vậy đèn sáng đúng khi N là số chính phương. Hãy dùng isqrt để tính căn bậc hai nguyên. Dùng sqrt sẽ sai với các số lớn.
''', ['36 4 6', '12 5 5', '2 9 3'], lambda r: f'{r.choice([r.randint(1, 60), r.randint(1, 8) ** 2])} {r.randint(1, 30)} {r.randint(1, 30)}',
    lambda t: [str(so(t)[1] * so(t)[2] // gcd(*so(t)[1:])), 'SANG' if sum(so(t)[0] % i == 0 for i in range(1, so(t)[0] + 1)) % 2 else 'TAT'],
    an=[('1 1 1', 'Các số nhỏ nhất.'), ('49 10 4', 'N là số chính phương.')],
    lon=[('1000000000000000000 1000000000000000000 1000000000000000000', 'Các số đều lớn nhất.'), ('999999999999999999 999999999999999999 999999999999999998', 'N kém số chính phương đúng 1 đơn vị.')],
    ngoai=('i',))


def _nam2(t):
    a = dong(t)[1]
    chan = [str(x) for x in a if x in range(2, 10 ** 6 + 1, 2)]
    nguyen_to = all(sum(x % d == 0 for d in range(1, x + 1)) == 2 for x in a)
    return [' '.join(chan) or 'KHONG', str(sorted(a)[0]), 'CO' if nguyen_to else 'KHONG',
            str(max([len(list(g)) for am, g in groupby(a, lambda x: x < 0) if am], default=0)),
            str(min(set(range(1, len(a) + 2)) - set(a)))]


def _nam(r):
    n = r.randint(1, 9)
    kieu = r.choice([(-9, 9), (-3, 6), (1, 8), (2, 3), (-20, 20)])
    a = [r.choice([2, 3, 5, 7, 11, 13]) if kieu == (2, 3) else r.randint(*kieu) for _ in range(n)]
    return f"{n}\n{' '.join(map(str, a))}"


bai('ts10vt15-c', 4, 'Duyệt dãy số với nhiều yêu cầu', '''
Cô giáo viết lên bảng N số nguyên, số thứ i là A_i, rồi đặt năm câu hỏi:
1. Những số nào trên bảng là số chẵn lớn hơn 0? Hãy ghi các số đó theo đúng thứ tự trên bảng.
2. Số nhỏ nhất trên bảng là số nào?
3. Có phải tất cả các số trên bảng đều là số nguyên tố không?
4. Đoạn dài nhất gồm các số âm đứng liền nhau có bao nhiêu số?
5. Số nguyên dương nhỏ nhất không có trên bảng là số nào?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: gồm năm dòng, mỗi dòng trả lời một câu hỏi. Dòng 1 ghi KHONG nếu không có số nào. Dòng 3 ghi CO hoặc KHONG. Dòng 4 ghi 0 nếu trên bảng không có số âm.
Giới hạn: 1 ≤ N ≤ 10000, -10^6 ≤ A_i ≤ 10^6.
''', '''
def la_nguyen_to(x):
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return x > 1

n = int(input())
a = list(map(int, input().split()))
chan = [x for x in a if x > 0 and x % 2 == 0]
if chan:
    print(*chan)
else:
    print('KHONG')
print(min(a))
if all(la_nguyen_to(x) for x in set(a)):
    print('CO')
else:
    print('KHONG')
dang = dai = 0
for x in a:
    if x < 0:
        dang += 1
        dai = max(dai, dang)
    else:
        dang = 0
print(dai)
co = set(a)
thieu = 1
while thieu in co:
    thieu += 1
print(thieu)
''', '''
Hãy làm riêng từng câu hỏi, xong câu này mới sang câu khác. Đọc cả dãy vào một danh sách trước để dùng nhiều lần.
Câu 3: viết một hàm kiểm tra số nguyên tố, thử chia tới căn bậc hai. Số âm, số 0 và số 1 không phải số nguyên tố. Số nào xuất hiện nhiều lần thì chỉ cần kiểm tra một lần.
Câu 4: dùng một biến đếm số lượng số âm liền nhau đang gặp. Gặp số không âm thì đếm lại từ 0. Nhớ giữ lại giá trị lớn nhất.
Câu 5: thử lần lượt 1, 2, 3, ... cho tới khi gặp số không có trong dãy. Đổi dãy thành set để kiểm tra nhanh.
''', ['8\n4 -2 -5 1 6 -3 2 0', '3\n5 2 7', '4\n-1 -9 3 1'], _nam, _nam2,
    an=[('1\n0', 'Số 0 không lớn hơn 0.'), ('1\n1', 'Số 1 không phải số nguyên tố.'), ('3\n-4 -6 -2', 'Mọi số đều âm.'), ('2\n9 25', 'Bình phương của số nguyên tố.')],
    lon=[(['10000\n1000000 -1000000 ', A(9998, -9995, 2)], 'N lớn nhất, các số âm đứng liền nhau.'), (['10000\n', X(9999, '999983', ' '), ' 2'], 'Tất cả đều là số nguyên tố.'), (['9999\n', A(4999, 1, 2), ' ', W(3, 5000, '-7|-3|5|11|15')], 'Các số lẻ bất kỳ.')],
    ngoai=('i',))


def _ct2(t):
    _, *q = dong(t)
    return max(sum(a <= phut <= b for a, b in q) for phut in range(1, 45))


bai('ts10vt15-d', 5, 'Hàng đợi ưu tiên', '''
Công ty có N cuộc họp trong một ngày. Cuộc họp thứ i bắt đầu từ đầu phút A_i và kéo dài đến hết phút B_i.
Trong cùng một phút, mỗi phòng họp chỉ dùng được cho một cuộc họp. Hết phút B_i thì phòng trống, từ phút sau có thể dùng cho cuộc họp khác.
Hỏi công ty cần ít nhất bao nhiêu phòng họp để tổ chức được tất cả các cuộc họp?
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai số A_i và B_i.
Ra: số phòng họp ít nhất.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ A_i ≤ B_i ≤ 10^6.
''', '''
from heapq import heappush, heapreplace

n = int(input())
hop = sorted(tuple(map(int, input().split())) for _ in range(n))
# phong: phút kết thúc của cuộc họp gần nhất ở mỗi phòng
phong = []
for dau, cuoi in hop:
    if phong and phong[0] < dau:
        # Dùng lại phòng trống sớm nhất
        heapreplace(phong, cuoi)
    else:
        heappush(phong, cuoi)
print(len(phong))
''', '''
Xét các cuộc họp theo thứ tự bắt đầu. Với mỗi cuộc họp, xem có phòng nào đã trống chưa. Có thì dùng lại, không có thì phải thêm phòng mới.
Chỉ cần xem phòng trống sớm nhất. Nếu phòng đó vẫn đang họp thì mọi phòng khác cũng đang họp.
Tìm phòng trống sớm nhất bằng cách duyệt tất cả các phòng thì chậm khi có nhiều phòng. Hàng đợi ưu tiên heapq luôn giữ số nhỏ nhất ở đầu danh sách.
Phòng trống khi phút kết thúc nhỏ hơn hẳn phút bắt đầu của cuộc họp mới. Số phòng đã dùng chính là kết quả.
''', ['4\n1 5\n4 8\n6 9\n5 5', '3\n10 20\n21 30\n31 31', '2\n7 9\n9 12'], lambda r: '\n'.join([str(n := r.randint(1, 8)), *(f'{(a := r.randint(1, 30))} {a + r.randint(0, 14)}' for _ in range(n))]), _ct2,
    an=[('1\n1 1', 'Chỉ có một cuộc họp.'), ('3\n2 3\n2 3\n2 3', 'Ba cuộc họp cùng lúc.')],
    lon=[(['50000\n1 1000000\n', L(3, 49999, [1, 500000], [500000, 1000000])], 'Rất nhiều cuộc họp cùng lúc.'), (['50000\n', X(49999, '1000000 1000000', '\n'), '\n1 999999'], 'Các cuộc họp dồn vào phút cuối cùng.'), ('1500\n' + '\n'.join(f'{i * 600 + 1} {i * 600 + 1 + i * 37 % 5000}' for i in range(1500)), 'Nhiều phòng được dùng lại.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]'})
