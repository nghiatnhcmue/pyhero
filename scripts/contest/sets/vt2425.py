"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2024-2025. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2025. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import R, X, bai, bo_de, dong, so

bo_de('vt2425', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2024-2025', 'tinh', 2024, 150, [('Số đẹp', 5), ('Phát quà', 5), ('Tổng liên tiếp', 5), ('Cắt hoa', 5)])

bai('vt2425-a', 4, 'Số chính phương, tổng chữ số', '''
Dãy Fibonacci bắt đầu bằng 1, 1, từ số thứ ba trở đi mỗi số bằng tổng hai số ngay trước: 1, 1, 2, 3, 5, 8, 13, ...
Một số nguyên dương được gọi là số đẹp nếu nó là số chính phương và tổng các chữ số của nó là một số thuộc dãy Fibonacci. Ví dụ 49 là số đẹp vì 49 = 7 × 7 và 4 + 9 = 13.
Hãy đếm các số đẹp từ 1 đến N.
Vào: một dòng là số N.
Ra: số lượng số đẹp.
Giới hạn: 1 ≤ N ≤ 10^9.
''', '''
n = int(input())
fibo = [1, 2]
while fibo[-1] < 100:
    fibo.append(fibo[-1] + fibo[-2])
dem = 0
i = 1
while i * i <= n:
    if sum(map(int, str(i * i))) in fibo:
        dem += 1
    i += 1
print(dem)
''', '''
Xét mọi số từ 1 tới N thì có tới một tỉ số. Trong đó chỉ có rất ít số chính phương.
Hãy đi qua các số chính phương thôi: 1 x 1, 2 x 2, 3 x 3, ... cho tới khi vượt quá N. Với N bằng một tỉ, chỉ có hơn 31000 số như vậy.
Với mỗi số chính phương, đổi thành chuỗi để cộng các chữ số.
Số có không quá 10 chữ số nên tổng chữ số nhỏ hơn 100. Tính sẵn các số Fibonacci tới 100 rồi kiểm tra tổng có trong danh sách không.
''', ['50', '10'], lambda r: str(r.randint(1, 3000)),
    lambda t: sum(sum(map(int, str(x))) in (1, 2, 3, 5, 8, 13, 21, 34, 55, 89) for x in range(1, int(t) + 1) if any(i * i == x for i in range(1, 60))),
    an=[('1', 'N nhỏ nhất.'), ('100', 'N là số chính phương.')],
    lon=[('1000000000', 'N lớn nhất.'), ('999950884', 'N là một số chính phương lớn.')])

bai('vt2425-b', 4, 'Đếm ước của ước chung lớn nhất', '''
Thầy Minh có X chiếc bút và Y quyển vở để làm quà cho một nhóm học sinh. Thầy muốn phát hết số bút và số vở, mỗi học sinh nhận số bút như nhau và số vở như nhau.
Thầy chưa quyết định nhóm có bao nhiêu học sinh. Hỏi có bao nhiêu số lượng học sinh khác nhau có thể chọn?
Vào: một dòng gồm hai số X và Y.
Ra: số lượng tìm được.
Giới hạn: 1 ≤ X, Y ≤ 10^12.
''', '''
from math import gcd

def dem_uoc(n):
    dem = 0
    i = 1
    while i * i < n:
        if n % i == 0:
            # Hai ước i và n // i khác nhau
            dem += 2
        i += 1
    if i * i == n:
        dem += 1
    return dem

x, y = map(int, input().split())
print(dem_uoc(gcd(x, y)))
''', '''
Số học sinh phải là ước của X và cũng là ước của Y, tức là ước chung của hai số.
Mọi ước chung của X và Y đều là ước của ước chung lớn nhất. Vậy chỉ cần đếm số ước của ước chung lớn nhất, tính bằng hàm gcd.
Các ước đi thành từng cặp: nếu I là ước của G thì G // I cũng là ước. Vì vậy chỉ cần thử I tới căn bậc hai của G.
Khi I x I đúng bằng G thì hai ước trong cặp là một, chỉ đếm một lần.
''', ['12 18', '7 5', '16 16'], lambda r: f'{r.randint(1, 60)} {r.randint(1, 60)}', lambda t: sum(so(t)[0] % d == 0 and so(t)[1] % d == 0 for d in range(1, 61)),
    an=[('1 1', 'Các số nhỏ nhất.'), ('9 27', 'Ước chung lớn nhất là số chính phương.')],
    lon=[('1000000000000 1000000000000', 'X và Y lớn nhất.'), ('963761198400 481880599200', 'Rất nhiều ước.'), ('999999999989 999999999989', 'Số nguyên tố lớn.')])

bai('vt2425-c', 4, 'Đoạn con có tổng lớn nhất', '''
Quán nước ghi lại số tiền lãi của N ngày liên tiếp, ngày thứ i lãi A_i nghìn đồng. Ngày bị lỗ thì A_i là số âm.
Chủ quán muốn chọn một đoạn gồm ít nhất một ngày, các ngày phải liên tiếp nhau, sao cho tổng tiền lãi trong đoạn đó là lớn nhất.
Hãy tính tổng lớn nhất này.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: tổng lớn nhất.
Giới hạn: 1 ≤ N ≤ 100000, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
# dang: tổng lớn nhất của một đoạn kết thúc đúng ở ngày đang xét
dang = tot = a[0]
for x in a[1:]:
    # Nối vào đoạn trước, hoặc bắt đầu đoạn mới từ ngày này
    dang = max(dang + x, x)
    tot = max(tot, dang)
print(tot)
''', '''
Thử mọi ngày đầu và ngày cuối thì có tới 5 tỉ đoạn, không kịp.
Hãy trả lời câu hỏi nhỏ hơn: trong các đoạn kết thúc đúng ở ngày thứ i, tổng lớn nhất là bao nhiêu?
Đoạn đó hoặc nối thêm vào đoạn tốt nhất kết thúc ở ngày i - 1, hoặc bắt đầu lại từ chính ngày i. Nên bắt đầu lại khi tổng của đoạn trước là số âm.
Kết quả là số lớn nhất trong các câu trả lời nhỏ. Lưu ý khi mọi ngày đều lỗ thì vẫn phải chọn một ngày, đừng in ra 0.
''', ['7\n3 -5 4 2 -1 6 -8', '3\n-4 -2 -7', '4\n1 2 3 4'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(-10, 10)) for _ in range(n))}",
    lambda t: max(sum(dong(t)[1][i:j]) for i in range(len(dong(t)[1])) for j in range(i + 1, len(dong(t)[1]) + 1)),
    an=[('1\n-3', 'Chỉ có một ngày và bị lỗ.'), ('2\n0 0', 'Ngày nào cũng hòa vốn.')],
    lon=[(['100000\n-1000000000 1000000000 ', R(3, 99998, -1000000000, 1000000000)], 'N lớn nhất.'), (['100000\n', X(100000, '-1000000000', ' ')], 'Ngày nào cũng lỗ nặng nhất.')])


def _ch2(t):
    (n, k), a = dong(t)
    return max(sum(a[i] for i in c) for d in range(n + 1) for c in combinations(range(n), d) if not any(all(j in c for j in range(i, i + k)) for i in range(n - k + 1)))


bai('vt2425-d', 5, 'Quy hoạch động với hàng đợi hai đầu', '''
Vườn nhà Minh có N khóm hoa trồng thành một hàng, khóm thứ i có A_i bông. Minh cắt hoa đem bán, khóm nào đã cắt thì cắt hết.
Để vườn không bị trống một khoảng lớn, Minh không được cắt K khóm đứng liền nhau. Hỏi Minh cắt được nhiều nhất bao nhiêu bông hoa?
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: số bông hoa nhiều nhất.
Giới hạn: 2 ≤ K ≤ N ≤ 100000, 1 ≤ A_i ≤ 10^9.
''', '''
from collections import deque

n, k = map(int, input().split())
a = list(map(int, input().split()))
# Mỗi phần tử (vị trí, tổng): để lại khóm ở vị trí đó thì số bông phải để lại từ đầu vườn ít nhất là tổng
cho = deque([(-1, 0)])
# Thêm một khóm không có hoa ở cuối, coi như luôn để lại khóm này
for i, x in enumerate(a + [0]):
    if cho[0][0] < i - k:
        cho.popleft()
    de_lai = cho[0][1] + x
    while cho and cho[-1][1] >= de_lai:
        cho.pop()
    cho.append((i, de_lai))
print(sum(a) - de_lai)
''', '''
Cắt được nhiều nhất cũng có nghĩa là để lại ít nhất. Điều kiện trở thành: trong K khóm liền nhau bất kỳ, phải có ít nhất một khóm được để lại.
Gọi F[i] là số bông để lại ít nhất khi khóm i được để lại. Khóm được để lại ngay trước nó phải cách không quá K khóm, nên F[i] bằng A_i cộng số nhỏ nhất trong F[i - K], ..., F[i - 1].
Tìm số nhỏ nhất trong K số bằng vòng lặp thì quá chậm. Hãy dùng hàng đợi hai đầu (deque): trước khi thêm một số vào cuối, bỏ các số lớn hơn hoặc bằng nó, vì chúng không bao giờ được chọn nữa.
Đầu hàng đợi luôn là số nhỏ nhất. Chỉ cần bỏ nó đi khi nó đã cách xa quá K khóm.
''', ['6 3\n4 7 2 9 5 3', '4 2\n5 6 5 1', '3 3\n8 2 9'], lambda r: f"{(n := r.randint(2, 9))} {r.randint(2, n)}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}", _ch2,
    an=[('2 2\n1 1', 'Chỉ có hai khóm.'), ('5 5\n3 3 3 3 3', 'Chỉ cần để lại một khóm.')],
    lon=[(['100000 300\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất.'), (['100000 100000\n', X(100000, '1000000000', ' ')], 'K lớn nhất.'), (['100000 2\n', R(5, 100000, 1, 1000000000)], 'Không được cắt hai khóm liền nhau.')])
