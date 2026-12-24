"""Tuyển sinh lớp 10 chuyên Tin, Đại học Khoa học Tự nhiên Hà Nội 2025. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import D, L, P, R, X, bai, bo_de, dong

bo_de('ts10khtn25', 'Vào lớp 10 chuyên Tin Đại học Khoa học Tự nhiên Hà Nội 2025', 'khu-vuc', 2025, 150, [('Điểm', 2.5), ('Số dư', 2.5), ('Khoảng cách ngắn nhất', 2.5), ('Hình chữ nhật', 2.5)])


bai('ts10khtn25-a', 4, 'Tìm số lớn nhất và nhỏ nhất', '''
Có N đội tham gia một cuộc thi gồm hai vòng. Đội thứ i được M_i điểm ở vòng một và V_i điểm ở vòng hai. Điểm của đội là tổng điểm hai vòng.
Hãy tính độ chênh lệch giữa điểm của đội cao nhất và điểm của đội thấp nhất.
Vào: dòng đầu là N; N dòng tiếp theo, mỗi dòng gồm hai số M_i V_i.
Ra: độ chênh lệch.
Giới hạn: 1 ≤ N ≤ 50000, 0 ≤ M_i, V_i ≤ 10^9.
''', '''
import sys

doc = sys.stdin.readline
n = int(doc())
diem = []
for _ in range(n):
    m, v = map(int, doc().split())
    diem.append(m + v)
print(max(diem) - min(diem))
''', '''
Tính điểm của từng đội trước, sau đó mới tìm đội cao nhất và đội thấp nhất.
Lưu điểm của các đội vào một danh sách rồi dùng hàm max và min.
Đừng tìm riêng số lớn nhất của từng vòng, vì đội cao nhất ở vòng một chưa chắc cao nhất ở vòng hai.
''', ['3\n5 7\n9 1\n6 8', '1\n4 4'], lambda r: '\n'.join([str(n := r.randint(1, 6)), *(f'{r.randint(0, 9)} {r.randint(0, 9)}' for _ in range(n))]),
    lambda t: (a := sorted(x + y for x, y in dong(t)[1:])) and a[-1] - a[0],
    an=[('2\n0 0\n1000000000 1000000000', 'Chênh lệch lớn nhất.'), ('2\n3 8\n8 3', 'Hai đội bằng điểm.')],
    lon=[(['50000\n', L(3, 50000, [0, 1000000000], [0, 1000000000])], 'N lớn nhất.')])


bai('ts10khtn25-b', 5, 'Tìm quy luật lặp lại của số dư', '''
Cho số nguyên dương N. Gọi A là 3 lũy thừa N, tức là tích của N số 3. Gọi B là 2 lũy thừa A, tức là tích của A số 2.
Tính phần dư khi chia B cho 5.
Ví dụ N = 1 thì A = 3, B = 8, đáp án là 3.
Vào: một dòng là số N.
Ra: phần dư khi chia B cho 5.
Giới hạn: 1 ≤ N ≤ 10^9.
''', '''
n = int(input())
if n % 2 == 0:
    print(2)
else:
    print(3)
''', '''
Số A đã rất lớn, còn B thì không thể tính trực tiếp. Hãy tìm quy luật trên các số nhỏ.
Phần dư khi chia 2, 4, 8, 16, 32... cho 5 lần lượt là 2, 4, 3, 1, 2... và lặp lại sau mỗi 4 số. Vậy chỉ cần biết A chia 4 dư mấy.
Phần dư khi chia 3, 9, 27, 81... cho 4 lần lượt là 3, 1, 3, 1... Nếu N chẵn thì A chia 4 dư 1, nếu N lẻ thì A chia 4 dư 3.
Dư 1 ứng với số đầu tiên của quy luật là 2, dư 3 ứng với số thứ ba là 3. Vậy N chẵn thì in 2, N lẻ thì in 3.
''', ['1', '2'], lambda r: str(r.randint(1, 9)), lambda t: 2 ** 3 ** int(t) % 5,
    lon=[('1000000000', 'Số lớn nhất.'), ('999999999', 'Số lẻ rất lớn.')], ngoai=('A', 'B'))


# ---------------------------------------------------------------- Khoảng cách ngắn nhất
def _kc2(t):
    (n,), a = dong(t)
    return min((j - i for i in range(n) for j in range(i + 1, n) if a[i] == a[j]), default=-1)


bai('ts10khtn25-c', 4, 'Nhớ vị trí gần nhất bằng từ điển', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N. Khoảng cách giữa hai vị trí i và j của dãy là hiệu của số lớn hơn và số nhỏ hơn trong hai số i, j.
Hãy tìm khoảng cách ngắn nhất giữa hai vị trí khác nhau có hai số bằng nhau. Nếu mọi số trong dãy đều khác nhau thì in -1.
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: khoảng cách ngắn nhất, hoặc -1.
Giới hạn: 1 ≤ N ≤ 10^5, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
gan = {}
ngan = n
for i in range(n):
    x = a[i]
    if x in gan:
        ngan = min(ngan, i - gan[x])
    gan[x] = i
if ngan < n:
    print(ngan)
else:
    print(-1)
''', '''
So sánh mọi cặp vị trí thì quá chậm khi dãy có 100 nghìn số.
Khi đang đứng ở vị trí i, chỉ cần quan tâm lần xuất hiện gần nhất của số A_i ở phía trước. Các lần xuất hiện xa hơn đều cho khoảng cách dài hơn.
Dùng từ điển: khóa là giá trị của số, giá trị lưu lại là vị trí xuất hiện gần nhất. Ở mỗi vị trí, tra từ điển, cập nhật đáp án rồi ghi lại vị trí mới.
''', ['7\n4 1 7 4 2 1 4', '3\n1 2 3'], lambda r: f"{(n := r.randint(1, 8))}\n{' '.join(str(r.randint(-5, 5)) for _ in range(n))}", _kc2,
    an=[('1\n5', 'Dãy chỉ có một số.'), ('2\n-1000000000 -1000000000', 'Hai số bằng nhau đứng cạnh nhau.'), ('5\n1000000000 1 2 3 1000000000', 'Hai số bằng nhau ở hai đầu dãy.')],
    lon=[(['100000\n', R(3, 100000, -1000000000, 1000000000)], 'N lớn nhất, ít số trùng nhau.'), (['100000\n', P(4, 99999), ' 1'], 'Chỉ có một cặp số bằng nhau.'), (['100000\n', D(5, 100000, -500000, 500000)], 'Mọi số đều khác nhau.')])


# ---------------------------------------------------------------- Hình chữ nhật
def _hc2(t):
    _, *h = dong(t)
    f = []
    for i, (a, b) in enumerate(h):
        f.append(1 + max((f[j] for j in range(i) if (h[j][0] * h[j][1], max(h[j])) > (a * b, max(a, b))), default=0))
    return max(f)


bai('ts10khtn25-d', 5, 'Dãy con giảm dài nhất', '''
Có N hình chữ nhật xếp thành một hàng, hình thứ i có hai cạnh dài A_i và B_i.
Hình P được coi là lớn hơn hình Q nếu diện tích của P lớn hơn, hoặc hai hình có diện tích bằng nhau nhưng cạnh dài của P dài hơn cạnh dài của Q.
Bạn được bỏ đi một số hình, các hình còn lại giữ nguyên thứ tự. Hãy giữ lại nhiều hình nhất sao cho từ trái sang phải, hình đứng trước luôn lớn hơn hình đứng ngay sau nó.
Vào: dòng đầu là N; N dòng tiếp theo, mỗi dòng gồm hai số A_i B_i.
Ra: số hình giữ lại được nhiều nhất.
Giới hạn: 1 ≤ N ≤ 30000, 1 ≤ A_i, B_i ≤ 10^9.
''', '''
import sys
from bisect import bisect_left

doc = sys.stdin.readline
n = int(doc())
# cuoi[d]: hình cuối cùng tốt nhất của dãy gồm d + 1 hình, đổi dấu để dãy giảm thành dãy tăng
cuoi = []
for _ in range(n):
    a, b = map(int, doc().split())
    hinh = (-a * b, -max(a, b))
    d = bisect_left(cuoi, hinh)
    if d == len(cuoi):
        cuoi.append(hinh)
    else:
        cuoi[d] = hinh
print(len(cuoi))
''', '''
Trước hết đổi mỗi hình thành một cặp số: diện tích và cạnh dài. So sánh hai hình chính là so sánh hai cặp số này, số thứ nhất trước, số thứ hai sau. Python so sánh hai bộ (tuple) đúng theo cách đó.
Bài toán trở thành tìm dãy con giảm dài nhất. Với 30 nghìn hình, so sánh mọi cặp hình thì quá chậm.
Với mỗi độ dài d, chỉ cần nhớ hình cuối cùng lớn nhất của một dãy giảm gồm d hình, vì hình cuối càng lớn thì càng dễ nối thêm.
Các hình được nhớ này giảm dần theo d, nên tìm chỗ của hình mới bằng tìm kiếm nhị phân. Đổi dấu các số thì dãy giảm trở thành dãy tăng và dùng được bisect_left.
''', ['5\n4 5\n2 10\n3 6\n1 19\n2 2', '3\n2 3\n3 2\n1 6'], lambda r: '\n'.join([str(n := r.randint(1, 8)), *(f'{r.randint(1, 6)} {r.randint(1, 6)}' for _ in range(n))]), _hc2,
    an=[('1\n1 1', 'Chỉ có một hình.'), ('2\n1000000000 1000000000\n1000000000 999999999', 'Hai hình rất lớn, chênh lệch rất ít.')],
    lon=[(['30000\n', L(3, 30000, [1, 1000000000], [1, 1000000000])], 'N lớn nhất.'), (['30000\n', L(4, 30000, [1, 12], [1, 12])], 'Nhiều hình giống nhau.'), (['30000\n', X(30000, '7 9', '\n')], 'Mọi hình đều giống nhau.')],
    ngoai=('P', 'Q'))
