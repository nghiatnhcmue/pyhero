"""VOI 2014, ngày 1. Bài 1 (Con đường Tùng Trúc) nằm trong src/data/contest/realGraded.ts."""
from itertools import combinations

from kit import L, R, T, W, bai, dong


# ---------------------------------------------------------------- Dãy con chung bội hai dài nhất
def _boi(r):
    m, n = r.randint(1, 8), r.randint(1, 8)
    so_ = [1, 2, 3, 4, 5, 6, 8, 12, 16]
    return f"{m} {n}\n{' '.join(str(r.choice(so_)) for _ in range(m))}\n{' '.join(str(r.choice(so_)) for _ in range(n))}"


def _boi2(t):
    _, a, b = dong(t)

    def con(d):
        return {c for k in range(len(d) + 1) for c in combinations(d, k) if all(2 * x <= y for x, y in zip(c, c[1:]))}
    return max(map(len, con(a) & con(b)))


bai('voi14n1-b', 5, 'Dãy con chung có điều kiện', '''
Cho dãy A gồm M số nguyên dương và dãy B gồm N số nguyên dương. Dãy C gọi là dãy con chung nếu có thể xóa bớt một số phần tử của A để được C, và cũng có thể xóa bớt một số phần tử của B để được C.
Dãy C gọi là dãy bội hai nếu mỗi số, kể từ số thứ hai, không nhỏ hơn hai lần số đứng ngay trước nó. Dãy chỉ có một số cũng là dãy bội hai.
Tìm độ dài lớn nhất của một dãy vừa là dãy con chung, vừa là dãy bội hai.
Vào: dòng đầu là M và N; dòng hai là M số của dãy A; dòng ba là N số của dãy B.
Ra: độ dài lớn nhất, bằng 0 nếu hai dãy không có số nào chung.
Giới hạn: 1 ≤ M, N ≤ 1000, 1 ≤ A_i, B_i ≤ 10^9.
''', '''
def dai_nhat(a, b):
    # dai[j]: độ dài lớn nhất của dãy kết thúc bằng số b[j], tính theo các số của a đã xét
    dai = [0] * len(b)
    for x in a:
        # tot: độ dài lớn nhất của dãy có thể đặt số x vào sau, xét các số b đứng trước vị trí j
        tot = 0
        for j, y in enumerate(b):
            if y == x:
                dai[j] = max(dai[j], tot + 1)
            elif dai[j] > tot and 2 * y <= x:
                tot = dai[j]
    return max(dai)


m, n = map(int, input().split())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
print(dai_nhat(a, b))
''', '''
Gọi dai[j] là độ dài lớn nhất của dãy cần tìm mà số cuối cùng là b[j].
Xét lần lượt từng số x của dãy A. Nếu b[j] = x thì có thể ghép hai số này làm số cuối. Số đứng trước nó trong dãy C phải nằm trước vị trí j trong B và không lớn hơn x chia đôi.
Với mỗi x, duyệt B từ trái sang phải và giữ độ dài lớn nhất trong các vị trí đã qua có 2 × b[j] ≤ x. Gặp b[j] = x thì cập nhật ngay, nên mỗi số của A chỉ cần duyệt B một lần.
''', ['5 6\n5 1 3 6 12\n1 5 2 3 6 20', '2 2\n4 9\n1 2'], _boi, _boi2,
    an=[('1 1\n1000000000\n1000000000', 'Mỗi dãy chỉ có một số.'), ('3 3\n1 2 4\n4 2 1', 'Hai dãy ngược thứ tự nhau.')],
    lon=[(['1000 1000\n', W(3, 1000, '1|2|3|5|8|16|40|100|300|1000|5000|20000'), '\n', W(4, 1000, '1|2|3|6|8|16|40|100|300|1000|5000|20000')], 'M = N = 1000.'), (['1000 999\n', R(5, 1000, 1, 60), '\n', R(6, 999, 1, 60)], 'Có rất nhiều số bằng nhau.')])


# ---------------------------------------------------------------- Mạng truyền thông
def _thue(r):
    n = r.randint(2, 6)
    canh = [(r.randint(1, i - 1), i) for i in range(2, n + 1)] + [tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, 5))]
    gia = [' '.join(str(r.randint(1, 9)) for _ in range(n - 1)) for _ in range(2)]
    return '\n'.join([f'{n} {len(canh)}', *gia, *(f'{u} {v} {r.randint(1, 2)}' for u, v in canh)])


def _thue2(t):
    (n, m), a, b, *canh = dong(t)
    tot = []
    for chon in combinations(canh, n - 1):
        toi = {1}
        for _ in range(n):
            toi |= {y for u, v, _ in chon for x, y in ((u, v), (v, u)) if x in toi}
        if len(toi) == n:
            k = sum(h == 1 for _, _, h in chon)
            tot.append((a[k - 1] if k else 0) + (b[n - 2 - k] if k < n - 1 else 0))
    return min(tot)


bai('voi14n1-c', 5, 'Cây khung có số cạnh mỗi loại thay đổi', '''
Cần nối N máy tính thành một mạng. Có M kênh truyền có thể thuê, kênh nào cũng nối hai máy khác nhau và thuộc hãng 1 hoặc hãng 2.
Giá thuê tính theo số lượng: thuê đúng i kênh của hãng 1 hết A_i đồng, thuê đúng i kênh của hãng 2 hết B_i đồng, không thuê kênh nào của một hãng thì không mất tiền cho hãng đó. Giá không theo quy luật nào, có khi thuê nhiều lại rẻ hơn thuê ít.
Hãy thuê đúng N - 1 kênh để hai máy bất kỳ đều truyền tin được cho nhau, trực tiếp hoặc qua các máy khác, với tổng số tiền nhỏ nhất.
Vào: dòng đầu là N và M; dòng hai là N - 1 số A_1, A_2, ..., A_(N-1); dòng ba là N - 1 số B_1, B_2, ..., B_(N-1); M dòng sau, mỗi dòng gồm u, v và hãng của một kênh. Luôn thuê được N - 1 kênh như yêu cầu.
Ra: số tiền nhỏ nhất.
Giới hạn: 2 ≤ N ≤ 5000, 1 ≤ M ≤ 20000, 1 ≤ A_i, B_i ≤ 10^9. Các máy đánh số từ 1 tới N.
''', '''
import sys


def goc(cha, x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x


def noi_them(cha, kenh):
    """Thuê lần lượt các kênh nối hai nhóm máy khác nhau, trả về số kênh đã thuê."""
    dem = 0
    for u, v in kenh:
        x = goc(cha, u)
        y = goc(cha, v)
        if x != y:
            cha[x] = y
            dem += 1
    return dem


doc = sys.stdin.readline
n, m = map(int, doc().split())
a = list(map(int, doc().split()))
b = list(map(int, doc().split()))
hang = [[], [], []]
for _ in range(m):
    u, v, h = map(int, doc().split())
    hang[h].append((u, v))

# Thuê nhiều kênh hãng 1 nhất có thể, rồi thuê nhiều kênh hãng 2 nhất có thể
nhieu = noi_them(list(range(n + 1)), hang[1])
it = n - 1 - noi_them(list(range(n + 1)), hang[2])
# Thuê 0 kênh thì mất 0 đồng
gia_1 = [0] + a
gia_2 = [0] + b
print(min(gia_1[k] + gia_2[n - 1 - k] for k in range(it, nhieu + 1)))
''', '''
Tổng số tiền chỉ phụ thuộc số kênh k thuê của hãng 1, vì số kênh của hãng 2 là N - 1 - k. Vậy cần biết k có thể là những số nào.
Số k lớn nhất: nối các máy chỉ bằng kênh của hãng 1, được bao nhiêu kênh hay bấy nhiêu, kênh nào nối hai máy đã liên lạc được với nhau thì bỏ. Số k nhỏ nhất: làm tương tự với hãng 2, các kênh còn thiếu phải thuê của hãng 1.
Mọi số k nằm giữa hai số này đều làm được, vì từ một mạng có thể đổi dần từng kênh của hãng này lấy một kênh của hãng kia. Thử hết các số k rồi lấy tổng nhỏ nhất.
''', ['4 5\n3 4 10\n2 9 9\n1 2 1\n2 3 1\n3 4 1\n1 3 2\n2 4 2', '3 2\n5 1\n4 6\n1 2 1\n2 3 2'], _thue, _thue2,
    an=[('2 1\n1000000000\n1000000000\n2 1 2', 'Mạng chỉ có hai máy.'), ('3 4\n7 7\n7 7\n1 2 1\n1 2 1\n2 3 2\n2 3 2', 'Các kênh cùng hãng nối cùng hai máy.')],
    lon=[(['5000 20000\n', R(3, 4999, 1, 1000000000), '\n', R(4, 4999, 1, 1000000000), '\n', T(5, 5000, 0, [1, 2]), '\n', L(6, 15001, [1, 2500], [2501, 5000], [1, 2])], 'N và M lớn nhất.'),
         (['5000 9999\n', R(7, 4999, 1, 1000000000), '\n', R(8, 4999, 1, 1000000000), '\n', T(9, 5000, 1, [1, 1]), '\n', L(10, 5000, [1, 1000], [1001, 5000], [2, 2])], 'Riêng hãng 1 đã đủ nối cả mạng.')])
