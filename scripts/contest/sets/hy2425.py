"""HSG lớp 9 Hưng Yên 2024-2025. Đề đăng lại: github.com/hxn-lab/hxn--H-ng-Y-n."""
from itertools import combinations

from kit import R, S, X, bai, bo_de, dong

bo_de('hy2425', 'HSG lớp 9 Hưng Yên 2024-2025', 'tinh', 2024, 150, [('Tam giác', 4), ('Tổng K', 4), ('Đếm số trong chuỗi', 4), ('Chênh lệch nhỏ nhất', 4), ('Số siêu nguyên tố', 4)])


def _tg(r):
    a, b = r.randint(1, 120), r.randint(1, 59)
    c = r.choice([180 - a - b, 180 - a - b, r.randint(1, 179)])
    if r.random() < 0.3:
        a, b, c = 90, b, 90 - b
    return ' '.join(map(str, r.sample([a, b, c], 3)))


def _tg2(t):
    a = sorted(map(int, t.split()))
    if sum(a) != 180:
        return 'KHONG'
    return 'VUONG' if a[2] == a[0] + a[1] else 'TU' if a[2] > a[0] + a[1] else 'NHON'


bai('hy2425-a', 4, 'Câu lệnh rẽ nhánh', '''
Cho ba số A, B, C. Hãy kiểm tra xem A, B, C có thể là số đo (tính bằng độ) của ba góc trong một tam giác hay không. Nếu có thì đó là tam giác gì?
Vào: một dòng gồm ba số A, B, C.
Ra: một trong bốn từ sau, viết hoa không dấu:
- KHONG nếu không phải ba góc của một tam giác;
- NHON nếu là tam giác nhọn, tức là cả ba góc đều nhỏ hơn 90 độ;
- VUONG nếu là tam giác vuông, tức là có một góc bằng 90 độ;
- TU nếu là tam giác tù, tức là có một góc lớn hơn 90 độ.
Giới hạn: 1 ≤ A, B, C ≤ 179.
''', '''
a, b, c = map(int, input().split())
lon = max(a, b, c)
if a + b + c != 180:
    print('KHONG')
elif lon < 90:
    print('NHON')
elif lon == 90:
    print('VUONG')
else:
    print('TU')
''', '''
Tổng ba góc của một tam giác luôn bằng 180 độ. Hãy kiểm tra điều này trước tiên.
Nếu tổng đúng bằng 180 thì chỉ cần nhìn góc lớn nhất: nhỏ hơn 90 là tam giác nhọn, bằng 90 là tam giác vuông, lớn hơn 90 là tam giác tù.
Dùng hàm max để lấy góc lớn nhất, không cần viết điều kiện cho từng góc.
''', ['40 60 80', '90 40 50', '30 100 50', '40 45 80'], _tg, _tg2,
    an=[('1 1 178', 'Có một góc rất lớn.'), ('179 179 179', 'Các số lớn nhất.'), ('60 60 60', 'Ba góc bằng nhau.'), ('90 90 90', 'Có góc 90 độ nhưng tổng không bằng 180.'), ('100 90 1', 'Tổng lớn hơn 180.'), ('89 89 1', 'Tổng nhỏ hơn 180 một đơn vị.')])


def _tk(r):
    n = r.randint(1, 7)
    return f"{n} {r.randint(-12, 20)}\n{' '.join(str(r.randint(-6, 9)) for _ in range(n))}"


def _tk2(t):
    (n, k), a = dong(t)
    return max((d for d in range(n + 1) for c in combinations(a, d) if sum(c) <= k), default=-1)


bai('hy2425-b', 5, 'Sắp xếp và tính tổng dồn', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N và số nguyên K. Hãy chọn ra nhiều số nhất trong dãy sao cho tổng của các số được chọn không lớn hơn K.
Được phép không chọn số nào, khi đó tổng bằng 0. Nếu không có cách chọn nào thỏa mãn thì in -1.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: số lượng số nhiều nhất chọn được, hoặc -1.
Giới hạn: 1 ≤ N ≤ 100000, -10^15 ≤ K ≤ 10^15, -10^9 ≤ A_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
a = sorted(map(int, input().split()))
nhieu = -1
tong = 0
if tong <= k:
    nhieu = 0
for i in range(n):
    tong += a[i]
    if tong <= k:
        nhieu = i + 1
print(nhieu)
''', '''
Nếu muốn chọn đúng D số thì nên chọn D số nhỏ nhất, vì tổng của chúng nhỏ nhất. Vậy hãy sắp xếp dãy tăng dần.
Cộng dồn từ số nhỏ nhất. Mỗi lần tổng không lớn hơn K thì ghi nhận số lượng đang có.
Dãy có thể có số âm nên tổng ban đầu giảm rồi mới tăng. Vì vậy đừng dừng lại khi gặp tổng lớn hơn K lần đầu, hãy đi hết dãy.
Nhớ xét cả trường hợp không chọn số nào: tổng bằng 0, chỉ thỏa mãn khi K không âm.
''', ['4 10\n2 2 5 6', '3 -4\n3 -5 1', '2 -9\n-3 -5'], _tk, _tk2,
    an=[('1 -1\n0', 'Không có cách chọn nào.'), ('3 0\n4 1 2', 'Chỉ có thể không chọn số nào.'), ('3 6\n1 2 3', 'Tổng cả dãy vừa bằng K.')],
    lon=[(['100000 1000000000000000\n', R(3, 100000, -1000000000, 1000000000)], 'N và K lớn nhất.'), (['100000 -1000000000000000\n', R(4, 100000, -1000000000, 1000000000)], 'K nhỏ nhất.'), (['100000 -20000000000000\n', R(5, 99998, -1000000000, 1000000000), ' -1000000000 1000000000'], 'K âm nhưng vẫn chọn được rất nhiều số.')],
    ngoai=('D',))


def _dc(r):
    return ''.join(r.choice(['a', 'B', 'xy', '1', '2', '12', '0', '012', '7']) for _ in range(r.randint(1, 12)))


def _dc2(t):
    so, dang = [], ''
    for c in t.strip() + 'x':
        if c in '0123456789':
            dang += c
        elif dang:
            so.append(int(dang))
            dang = ''
    return sum(x > 0 and so.count(x) == 1 for x in so)


bai('hy2425-c', 4, 'Tách số trong chuỗi và đếm bằng từ điển', '''
Cho chuỗi S gồm chữ cái không dấu và chữ số. Mỗi nhóm chữ số đứng liền nhau, không có chữ cái xen giữa, tạo thành một số nguyên. Các chữ số 0 ở đầu không làm thay đổi giá trị, nên 0012 và 12 là cùng một số.
Ví dụ chuỗi aB12C2de184a0012a45 có các số 12, 2, 184, 12, 45.
Hãy đếm xem có bao nhiêu số nguyên dương xuất hiện đúng một lần trong S.
Vào: một dòng là S.
Ra: số lượng số nguyên dương xuất hiện đúng một lần.
Giới hạn: S có từ 1 tới 10000 ký tự.
''', '''
s = input()
tach = ''.join(c if c.isdigit() else ' ' for c in s)
dem = {}
for so in tach.split():
    so = so.lstrip('0')
    dem[so] = dem.get(so, 0) + 1
# Số 0 không phải số nguyên dương, sau khi bỏ chữ số 0 thì thành chuỗi rỗng
kq = 0
for so in dem:
    if so != '' and dem[so] == 1:
        kq += 1
print(kq)
''', '''
Tách các số ra khỏi chuỗi: thay mỗi chữ cái bằng một dấu cách rồi dùng split.
Muốn 0012 và 12 được tính là một số thì phải bỏ các chữ số 0 ở đầu, dùng lstrip('0').
Dùng từ điển để đếm mỗi số xuất hiện bao nhiêu lần, sau đó đếm các số có số lần đúng bằng 1.
Số 0 không phải số nguyên dương nên phải loại. Sau khi dùng lstrip('0') thì số 0 trở thành chuỗi rỗng, rất dễ nhận ra.
''', ['aB12C2de184a0012a45', 'x5y5z05', 'a0b7'], _dc, _dc2,
    an=[('k', 'Không có số nào.'), ('123', 'Cả chuỗi là một số.'), ('0', 'Chỉ có số 0.')],
    lon=[([S(3, 10000, 'abcXYZ0123456789')], 'S dài nhất.'), ([S(4, 9000, 'ab01'), X(1000, '8')], 'Có số rất dài ở cuối chuỗi.')])


def _cl(r):
    m, n = r.randint(1, 6), r.randint(1, 6)
    return f"{m} {n}\n{' '.join(str(r.randint(1, 60)) for _ in range(m))}\n{' '.join(str(r.randint(1, 60)) for _ in range(n))}"


bai('hy2425-d', 5, 'Sắp xếp và hai con trỏ', '''
Một xưởng có M cái nắp, cái thứ i có đường kính A_i, và N cái hộp, cái thứ j có đường kính B_j. Người thợ muốn chọn một cái nắp và một cái hộp có đường kính chênh lệch nhau ít nhất.
Hãy tính độ chênh lệch nhỏ nhất đó.
Vào: dòng đầu là M và N; dòng hai gồm M số A_i; dòng ba gồm N số B_j.
Ra: độ chênh lệch nhỏ nhất.
Giới hạn: 1 ≤ M, N ≤ 50000, 1 ≤ A_i, B_j ≤ 10^9.
''', '''
m, n = map(int, input().split())
a = sorted(map(int, input().split()))
b = sorted(map(int, input().split()))
i = j = 0
nho = abs(a[0] - b[0])
while i < m and j < n:
    nho = min(nho, abs(a[i] - b[j]))
    # Bỏ qua số nhỏ hơn, vì ghép nó với các số sau chỉ xa thêm
    if a[i] < b[j]:
        i += 1
    else:
        j += 1
print(nho)
''', '''
So sánh mọi cái nắp với mọi cái hộp thì có tới hai tỉ rưỡi cặp, quá chậm.
Hãy sắp xếp cả hai danh sách tăng dần rồi đặt một con trỏ ở đầu mỗi danh sách.
Mỗi bước, tính độ chênh lệch của hai số đang trỏ tới. Số nào nhỏ hơn thì chuyển con trỏ của nó sang số tiếp theo: ghép số nhỏ này với các số lớn hơn ở danh sách kia chỉ làm chênh lệch tăng thêm.
Dừng lại khi một danh sách đã hết. Mỗi số chỉ được đi qua một lần.
''', ['3 2\n7 15 8\n12 3', '2 3\n5 9\n1 9 20'], _cl, lambda t: (lambda d: min(abs(x - y) for x in d[1] for y in d[2]))(dong(t)),
    an=[('1 1\n1\n1000000000', 'Mỗi loại một cái, chênh lệch lớn nhất.'), ('1 1\n1000000000\n1', 'Cái nắp lớn nhất và cái hộp nhỏ nhất.')],
    lon=[(['50000 50000\n', R(3, 50000, 1, 1000000000), '\n', R(4, 50000, 1, 1000000000)], 'M và N lớn nhất.'), (['50000 50000\n', R(5, 50000, 1, 400000000), '\n', R(6, 50000, 500000000, 1000000000)], 'Mọi cái nắp đều nhỏ hơn mọi cái hộp.'), (['50000 1\n', R(7, 50000, 1, 1000000000), '\n500000000'], 'Chỉ có một cái hộp.')])


def _sn2(t):
    a, b = map(int, t.split())

    def ng(p):
        return p > 1 and all(p % d for d in range(2, int(p ** 0.5) + 1))
    return sum(all(ng(int(str(x)[:i])) for i in range(1, len(str(x)) + 1)) for x in range(max(a, 10), b + 1))


bai('hy2425-e', 5, 'Đệ quy: viết thêm chữ số vào cuối', '''
Một số có từ 2 chữ số trở lên được gọi là số siêu nguyên tố nếu nó là số nguyên tố, và khi xóa dần từng chữ số ở cuối cho tới khi còn một chữ số, các số nhận được cũng đều là số nguyên tố.
Ví dụ 293 là số siêu nguyên tố vì 293, 29 và 2 đều là số nguyên tố. Số 17 thì không, vì 1 không phải số nguyên tố.
Hãy đếm các số siêu nguyên tố từ A tới B.
Vào: một dòng gồm hai số A và B.
Ra: số lượng số siêu nguyên tố.
Giới hạn: 1 ≤ A ≤ B ≤ 10^12.
''', '''
def nguyen_to(p):
    i = 2
    while i * i <= p:
        if p % i == 0:
            return False
        i += 1
    return True


def dem(x):
    """Số các số siêu nguyên tố từ a tới b tạo được khi viết thêm chữ số vào sau x."""
    kq = 0
    for c in (1, 3, 7, 9):
        y = x * 10 + c
        if y <= b and nguyen_to(y):
            kq += (y >= a) + dem(y)
    return kq


a, b = map(int, input().split())
print(dem(2) + dem(3) + dem(5) + dem(7))
''', '''
Không thể duyệt mọi số tới 10^12. Hãy nghĩ ngược lại: số siêu nguyên tố được tạo ra bằng cách viết thêm chữ số vào cuối một số siêu nguyên tố ngắn hơn.
Bắt đầu từ các số nguyên tố có một chữ số: 2, 3, 5, 7. Viết thêm một chữ số vào cuối, nếu được số nguyên tố thì đó là số siêu nguyên tố và lại viết thêm tiếp được. Hàm đệ quy làm việc này rất gọn.
Chữ số viết thêm chỉ có thể là 1, 3, 7, 9, vì thêm chữ số khác thì số chia hết cho 2 hoặc cho 5.
Các số này rất ít: chỉ có 79 số, và số lớn nhất là 73939133. Gặp số lớn hơn B thì dừng, vì viết thêm chữ số thì số chỉ lớn hơn nữa.
''', ['23 36', '100 311', '1 19'], lambda r: ' '.join(map(str, sorted((r.randint(1, 800), r.randint(1, 800))))), _sn2,
    an=[('1 1', 'Đoạn chỉ có số 1.'), ('23 23', 'Đoạn chỉ có số siêu nguyên tố nhỏ nhất.'), ('2 7', 'Các số có một chữ số không được tính.')],
    lon=[('1 1000000000000', 'Đoạn dài nhất.'), ('73939133 73939133', 'Số siêu nguyên tố lớn nhất.'), ('1000000 73939132', 'Đoạn dừng ngay trước số lớn nhất.')])
