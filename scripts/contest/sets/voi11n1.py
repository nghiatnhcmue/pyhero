"""VOI 2011, ngày 1. Bài 1 (Phần thưởng) nằm trong src/data/contest/realGraded.ts."""
from itertools import combinations, permutations

from kit import A, I, U, bai, dong, so


# ---------------------------------------------------------------- Hình chữ nhật bốn màu
def _mau(r):
    canh = r.randint(2, 5)
    o = [(x, y) for x in range(-1, canh - 1) for y in range(canh)]
    chon = r.sample(o, r.randint(4, len(o)))
    return '\n'.join([str(len(chon)), *(f'{x} {y} {r.randint(1, 4)}' for x, y in chon)])


def _mau2(t):
    diem = {(x, y): c for x, y, c in dong(t)[1:]}
    tot = 0
    for (x, y), (z, w) in combinations(diem, 2):
        # Hai đỉnh đối diện trên cùng một đường chéo đi lên
        if (x < z) == (y < w) and x != z and y != w:
            tot += len({diem.get(p, 0) for p in ((x, y), (z, w), (x, w), (z, y))} - {0}) == 4
    return tot


bai('voi11n1-b', 5, 'Đếm hình chữ nhật theo từng cặp cột', '''
Trên mặt phẳng có N điểm tọa độ nguyên, không có hai điểm nào trùng nhau. Mỗi điểm được tô một trong bốn màu, đánh số 1, 2, 3, 4.
Hãy đếm số hình chữ nhật có các cạnh song song với hai trục tọa độ và có bốn đỉnh là bốn điểm mang đủ bốn màu khác nhau.
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm ba số X_i, Y_i, C_i là tọa độ và màu của một điểm.
Ra: số hình chữ nhật đếm được.
Giới hạn: 4 ≤ N ≤ 10000, -50 ≤ X_i, Y_i ≤ 50, 1 ≤ C_i ≤ 4.
''', '''
import sys


def dem_cap(p, q):
    """Đếm hình chữ nhật có hai cạnh dọc nằm trên hai cột p và q."""
    # hang[a][b]: số hàng có điểm màu a trên cột p và điểm màu b trên cột q
    hang = [[0] * 5 for _ in range(5)]
    for a, b in zip(p, q):
        hang[a][b] += 1
    tong = 0
    for a, b, c, d in ((1, 2, 3, 4), (1, 3, 2, 4), (1, 4, 2, 3)):
        tong += (hang[a][b] + hang[b][a]) * (hang[c][d] + hang[d][c])
    return tong


doc = sys.stdin.readline
n = int(doc())
# cot[x][y + 50]: màu của điểm (x, y), bằng 0 nếu không có điểm
cot = {}
for _ in range(n):
    x, y, c = map(int, doc().split())
    if x not in cot:
        cot[x] = [0] * 101
    cot[x][y + 50] = c
cot = list(cot.values())
tong = 0
for i in range(len(cot)):
    for j in range(i):
        tong += dem_cap(cot[i], cot[j])
print(tong)
''', '''
Tọa độ nhỏ nên mỗi cột chỉ có 101 vị trí. Ghi màu của các điểm theo từng cột, vị trí không có điểm ghi số 0.
Hình chữ nhật được xác định bởi hai cột và hai hàng. Cố định hai cột rồi xét từng hàng: mỗi hàng cho một cặp màu ở hai đầu.
Hai hàng tạo thành hình chữ nhật cần tìm khi bốn màu ở bốn đầu đều khác nhau. Ví dụ hàng này mang màu 1 và 2 thì hàng kia phải mang màu 3 và 4. Vậy chỉ cần đếm số hàng theo từng cặp màu rồi nhân: có ba cách chia bốn màu thành hai cặp.
''', ['5\n0 0 1\n3 0 2\n0 2 3\n3 2 4\n3 5 4', '6\n0 0 1\n1 0 2\n0 1 3\n1 1 4\n0 2 4\n1 2 3'], _mau, _mau2,
    an=[('4\n-50 -50 1\n50 -50 2\n-50 50 3\n50 50 4', 'Hình chữ nhật lớn nhất có thể.'), ('4\n0 0 1\n1 0 2\n0 1 3\n1 1 1', 'Bốn đỉnh chỉ có ba màu.')],
    lon=[(['10000\n', *(x for y in range(-49, 51) for x in (I(y + 60, 100, -50, 1, [y, y], [1, 4]), '\n'))], 'N = 10000: thử mọi bộ bốn điểm không thể xong.'),
         (['1010\n', *(x for y in range(-50, 51, 11) for x in (I(y + 90, 101, -50, 1, [y, y], [1, 3]), '\n'))], 'Chỉ có ba màu.')])


# ---------------------------------------------------------------- Hàng cây
def _dep(a):
    return not any(x > y > z for x, y, z in combinations(a, 3))


def _cay(r):
    n = r.randint(1, 6)
    while True:
        a = r.sample(range(1, 30), n)
        if _dep(a):
            return f"{n}\n{' '.join(map(str, a))}"


def _cay2(t):
    n, *a = so(t)
    return [sum(_dep([*a[:i], 99, *a[i:]]) for i in range(n + 1)), sum(map(_dep, permutations(range(n + 1))))]


bai('voi11n1-c', 5, 'Hoán vị không có ba số giảm dần, số Catalan', '''
Một hàng cây được gọi là đẹp nếu không có ba cây nào mà tính từ trái sang phải thì chiều cao giảm dần. Ba cây này không cần đứng cạnh nhau.
Có một hàng cây đẹp gồm N cây với chiều cao đôi một khác nhau. Người ta mua thêm một cây mới cao hơn mọi cây trong hàng.
Câu 1: giữ nguyên hàng cây cũ thì có bao nhiêu vị trí trồng cây mới để hàng N + 1 cây vẫn đẹp?
Câu 2: nếu được trồng lại cả N + 1 cây theo thứ tự tùy ý thì có bao nhiêu cách trồng để được hàng cây đẹp?
Vào: dòng đầu là N; dòng hai là chiều cao A_1, A_2, ..., A_N của các cây từ trái sang phải.
Ra: dòng đầu là đáp án câu 1; dòng hai là phần dư của đáp án câu 2 khi chia cho 10^9.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ A_i ≤ 10^6.
''', '''
from math import comb

n = int(input())
a = list(map(int, input().split()))
# Độ dài đoạn tăng dần ở cuối hàng
tang = 1
while tang < n and a[n - tang - 1] < a[n - tang]:
    tang += 1
print(tang + 1)
m = n + 1
print(comb(2 * m, m) // (m + 1) % 10 ** 9)
''', '''
Câu 1: cây mới cao nhất, nên nó tạo ra ba cây giảm dần khi phía sau nó có hai cây mà cây đứng trước cao hơn cây đứng sau.
Vậy các cây phía sau cây mới phải tăng dần. Số vị trí bằng độ dài đoạn tăng dần ở cuối hàng cộng thêm 1.
Câu 2: hãy viết chương trình đếm thử với 1, 2, 3, 4, 5 cây. Kết quả là 1, 2, 5, 14, 42, đó là các số Catalan. Số Catalan thứ m bằng tổ hợp chập m của 2m chia cho m + 1. Python tính được số nguyên rất lớn nên cứ tính chính xác rồi mới lấy phần dư.
''', ['4\n2 5 1 4', '1\n7'], _cay, _cay2,
    an=[('3\n1 2 1000000', 'Cả hàng tăng dần thì trồng ở đâu cũng được.'), ('2\n9 4', 'Hai cây cuối giảm dần.')],
    lon=[(['20000\n', U(3, 9000, 500000, 1, 50), ' ', U(4, 11000, 1, 1, 40)], 'N lớn nhất: chỉ tính phần dư thì không chia được cho m + 1.'), (['20000\n', A(20000, 1, 3)], 'Cả hàng tăng dần.')])
