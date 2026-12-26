"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2024. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2024. PyHero viết lại đề, lời giải và test."""
from itertools import combinations, permutations

from kit import A, R, X, bai, bo_de, dong

bo_de('ts10vt24', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2024', 'khu-vuc', 2024, 150, [('Đếm ước', 2.5), ('Bội của 30', 2.5), ('Dãy lặp', 2.5), ('Dãy con lõm', 2.5)])

bai('ts10vt24-a', 4, 'Đếm ước tới căn bậc hai', '''
Lớp 9A có N viên gạch hình vuông bằng nhau. Các bạn muốn dùng hết số gạch để xếp thành một hình chữ nhật đặc, không có lỗ hổng.
Các bạn đếm số viên gạch theo chiều ngang của hình. Hỏi số này có thể nhận bao nhiêu giá trị khác nhau? Hình vuông cũng là hình chữ nhật.
Vào: một dòng là số N.
Ra: số giá trị khác nhau.
Giới hạn: 10 ≤ N ≤ 10^12.
''', '''
def dem_uoc(n):
    dem = 0
    i = 1
    while i * i < n:
        if n % i == 0:
            # Tìm được hai ước là i và n // i
            dem += 2
        i += 1
    if i * i == n:
        dem += 1
    return dem

n = int(input())
print(dem_uoc(n))
''', '''
Nếu mỗi hàng ngang có I viên và xếp vừa hết thì N chia hết cho I. Vậy cần đếm số ước của N.
Thử mọi số từ 1 đến N thì quá chậm khi N tới 10^12.
Các ước đi thành từng cặp I và N / I. Trong mỗi cặp có một số không vượt quá căn bậc hai của N, nên chỉ cần thử tới căn bậc hai.
Tìm được một ước I thì đếm hai ước. Riêng khi I x I = N thì hai ước trong cặp là một, chỉ đếm một lần.
''', ['12', '16', '13'], lambda r: str(r.choice([r.randint(10, 200), r.randint(4, 14) ** 2])), lambda t: sum(int(t) % i == 0 for i in range(1, int(t) + 1)),
    an=[('10', 'N nhỏ nhất.'), ('60', 'N có nhiều ước.')],
    lon=[('1000000000000', 'N lớn nhất, là số chính phương.'), ('963761198400', 'N có rất nhiều ước.'), ('999999999989', 'N là số nguyên tố lớn.')],
    ngoai=('I',))


def _b30(t):
    s = t.strip()
    ds = [int(''.join(p)) for p in set(permutations(s))]
    return max((x for x in ds if x % 30 == 0), default=-1)


def _s30(r):
    n = r.randint(1, 7)
    s = ''.join(r.choice('0123456789') for _ in range(n))
    if r.random() < 0.6:
        s += '0'
    s = s.lstrip('0') or '3'
    return s[:7]


bai('ts10vt24-b', 4, 'Dấu hiệu chia hết, sắp xếp chữ số', '''
Bé Na có một bộ thẻ, mỗi thẻ ghi một chữ số. Xếp các thẻ theo thứ tự hiện tại thì được số N.
Bé muốn xếp lại tất cả các thẻ thành một hàng để được một số chia hết cho 30. Trong các số như vậy, hãy tìm số lớn nhất.
Vào: một dòng là số N.
Ra: số lớn nhất tìm được, hoặc -1 nếu không xếp được số nào chia hết cho 30.
Giới hạn: N là số nguyên dương, có từ 1 tới 1000 ký tự.
''', '''
the = input()
if '0' in the and sum(map(int, the)) % 3 == 0:
    print(''.join(sorted(the, reverse=True)))
else:
    print(-1)
''', '''
Số chia hết cho 30 thì phải chia hết cho 10 và chia hết cho 3.
Chia hết cho 10 thì chữ số cuối cùng là 0, vậy trong bộ thẻ phải có ít nhất một chữ số 0.
Chia hết cho 3 thì tổng các chữ số phải chia hết cho 3. Đổi chỗ các thẻ không làm thay đổi tổng này.
Muốn số lớn nhất thì xếp các chữ số từ lớn đến nhỏ. Khi đó chữ số 0 tự nằm ở cuối. N có tới 1000 chữ số nên hãy giữ N ở dạng chuỗi.
''', ['1032', '30', '105', '123'], _s30, _b30,
    an=[('3', 'Chỉ có một thẻ.'), ('10', 'Có chữ số 0 nhưng tổng không chia hết cho 3.'), ('9000', 'Có nhiều chữ số 0.')],
    lon=[(['1', X(499, '05'), '9', X(499, '7')], 'Bộ thẻ nhiều nhất.'), ([X(500, '10')], 'Tổng các chữ số không chia hết cho 3.'), ([X(100, '9876543210')], 'Đủ mọi chữ số.')])


def _dl2(t):
    (_, k, p), a = dong(t)
    b = a * (k + p)
    return sum(b[p - 1:p - 1 + k])


bai('ts10vt24-c', 4, 'Tổng trên dãy lặp lại', '''
Đài phun nước phun theo nhịp. Một bài nhạc có N nhịp, ở nhịp thứ i đài phun dùng A_i lít nước. Hết bài nhạc thì phát lại từ đầu, liên tục không nghỉ.
Đánh số các nhịp 1, 2, 3, ... kể từ khi mở nhạc, không quay về 1 khi bài nhạc phát lại. Hỏi trong K nhịp liên tiếp, bắt đầu từ nhịp số P, đài phun dùng hết bao nhiêu lít nước?
Vào: dòng đầu là N, K, P; dòng hai gồm N số A_i.
Ra: số lít nước đã dùng.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ K, P ≤ 10^9, 1 ≤ A_i ≤ 1000.
''', '''
n, k, p = map(int, input().split())
a = list(map(int, input().split()))
tong = k // n * sum(a)
# Phần lẻ: k % n nhịp, bắt đầu từ nhịp số p
for i in range(k % n):
    tong += a[(p - 1 + i) % n]
print(tong)
''', '''
K có thể tới một tỉ nên không cộng từng nhịp được. Hãy tách K nhịp thành các bài nhạc trọn vẹn và một phần lẻ.
Cứ N nhịp liên tiếp, bắt đầu từ đâu cũng vậy, luôn dùng hết đúng tổng của cả dãy A. Có K // N lần như thế.
Phần lẻ gồm K % N nhịp, coi như bắt đầu từ nhịp số P.
Nhịp số P ứng với vị trí (P - 1) % N trong danh sách của Python. Khi đi quá cuối danh sách thì phép chia lấy dư đưa về đầu.
''', ['4 6 3\n5 1 7 2', '3 2 9\n10 20 30', '2 5 1\n4 9'], lambda r: f"{(n := r.randint(1, 7))} {r.randint(1, 25)} {r.randint(1, 25)}\n{' '.join(str(r.randint(1, 50)) for _ in range(n))}", _dl2,
    an=[('1 1 1\n1', 'Các số nhỏ nhất.'), ('5 3 4\n1 2 3 4 5', 'Phải vòng về đầu bài nhạc.'), ('3 6 2\n7 8 9', 'Đúng hai bài nhạc.')],
    lon=[(['100000 1000000000 1000000000\n1000 ', R(3, 99999, 1, 1000)], 'Các số lớn nhất.'), (['99999 999999999 123456789\n', A(999, 2, 1), ' ', X(99000, '1000', ' ')], 'Phần lẻ dài.')])


def _lom2(t):
    a = dong(t)[1]
    n = len(a)

    def lom(c):
        i = c.index(min(c))
        return 0 < i < len(c) - 1 and all(x > y for x, y in zip(c[:i + 1], c[1:i + 1])) and all(x < y for x, y in zip(c[i:], c[i + 1:]))
    return next((k for k in range(n, 2, -1) if any(lom(c) for c in combinations(a, k))), 0)


bai('ts10vt24-d', 5, 'Dãy con giảm và dãy con tăng dài nhất', '''
Đoàn leo núi đi qua N trạm theo thứ tự từ 1 đến N, trạm thứ i ở độ cao A_i mét. Đoàn muốn chọn một số trạm để chụp ảnh, vẫn chụp theo thứ tự đi qua.
Bộ ảnh đẹp nhất khi kể được câu chuyện đi xuống thung lũng rồi lại leo lên: có một trạm thấp nhất nằm giữa, các trạm được chọn trước đó thấp dần, các trạm được chọn sau đó cao dần. Trước và sau trạm thấp nhất đều phải có ít nhất một trạm. Hai trạm được chọn liền nhau không được có cùng độ cao.
Hỏi đoàn chọn được nhiều nhất bao nhiêu trạm?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số trạm nhiều nhất, hoặc 0 nếu không có cách chọn nào.
Giới hạn: 3 ≤ N ≤ 50000, 1 ≤ A_i ≤ 10^9.
''', '''
from bisect import bisect_left

def xuong(a):
    """Với mỗi trạm: chọn được nhiều nhất bao nhiêu trạm thấp dần và kết thúc ở trạm đó."""
    # Đổi dấu để dãy thấp dần thành dãy tăng dần
    cuoi = []
    kq = []
    for x in a:
        k = bisect_left(cuoi, -x)
        if k == len(cuoi):
            cuoi.append(-x)
        else:
            cuoi[k] = -x
        kq.append(k + 1)
    return kq

n = int(input())
a = list(map(int, input().split()))
trai = xuong(a)
# Đi ngược từ cuối về đầu thì phần leo lên cũng thành thấp dần
phai = xuong(a[::-1])[::-1]
tot = 0
for t, p in zip(trai, phai):
    if t > 1 and p > 1:
        tot = max(tot, t + p - 1)
print(tot)
''', '''
Hãy thử từng trạm làm trạm thấp nhất. Cần biết trước nó chọn được nhiều nhất bao nhiêu trạm thấp dần, và sau nó chọn được bao nhiêu trạm cao dần.
Phần bên trái là bài dãy con giảm dài nhất kết thúc ở trạm đang xét. Tính cho mọi trạm bằng tìm kiếm nhị phân, giống bài dãy con tăng dài nhất.
Phần bên phải cũng vậy nếu đọc dãy theo chiều ngược lại. Vì thế chỉ cần viết một hàm rồi gọi hai lần.
Trạm thấp nhất được đếm ở cả hai phần nên phải trừ đi 1. Bỏ qua trạm nào có một phần chỉ gồm chính nó.
''', ['8\n9 4 7 2 5 5 8 3', '4\n1 2 3 4', '5\n6 3 3 3 8'], lambda r: f"{(n := r.randint(3, 10))}\n{' '.join(str(r.randint(1, 12)) for _ in range(n))}", _lom2,
    an=[('3\n5 1 5', 'Vừa đủ ba trạm.'), ('3\n1 5 1', 'Trạm giữa cao nhất.'), ('5\n4 4 4 4 4', 'Mọi trạm cao bằng nhau.')],
    lon=[(['50000\n', A(25000, 1000000000, -7), ' ', A(25000, 1, 9)], 'Chọn được mọi trạm.'), (['50000\n1000000000 ', R(3, 49999, 1, 1000000000)], 'N lớn nhất.'), (['50000\n', A(50000, 1000000000, -1)], 'Chỉ có đi xuống.')],
    ten={'A': 'dong[1]'})
