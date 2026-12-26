"""VOI 2023, ngày 2."""
from functools import lru_cache
from itertools import product

from kit import L, R, T, bai, dong


# ---------------------------------------------------------------- Nhà gỗ
def _go(r):
    m = r.randint(1, 3)
    s = [r.randint(1, 3) for _ in range(m)]
    n = min(7, sum(s) + r.randint(0, 3))
    if sum(s) > n:
        return _go(r)
    return f"{n} {m} {r.randint(1, 60)} {r.randint(1, 5)}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}\n{' '.join(map(str, s))}"


def _go2(t):
    (n, m, p, c), a, s = dong(t)
    tap = [[i for i in range(n) if x >> i & 1] for x in range(1 << n)]

    @lru_cache(maxsize=None)
    def di(con, mau):
        """Lợi nhuận lớn nhất khi còn các cột trong tập con và các mẫu trong tập mau chưa làm."""
        tot = 0 if mau == 0 else -10 ** 15
        x = con
        while x:
            nha = [a[i] for i in tap[x]]
            for j in range(m):
                if s[j] == len(nha):
                    tot = max(tot, p - c * (max(nha) - min(nha)) ** 2 + di(con ^ x, mau & ~(1 << j)))
            x = (x - 1) & con
        return tot
    return di((1 << n) - 1, (1 << m) - 1)


bai('voi23n2-a', 5, 'Sắp xếp, quy hoạch động với tập hợp ghi bằng bit', '''
Xưởng gỗ có N cây cột, cây cột thứ i cao A_i. Xưởng làm được M mẫu nhà, mỗi ngôi nhà theo mẫu thứ j dùng đúng S_j cây cột. Mỗi cây cột dùng cho nhiều nhất một ngôi nhà, không cần dùng hết cột.
Mỗi ngôi nhà làm xong được lãi P đồng, nhưng phải trừ đi C × d × d đồng, trong đó d là hiệu của cây cột cao nhất và cây cột thấp nhất trong ngôi nhà đó.
Mỗi mẫu nhà phải được làm ít nhất một ngôi. Tính tổng số tiền lãi lớn nhất. Nếu xưởng bị lỗ thì in số tiền lỗ, có dấu trừ ở trước.
Vào: dòng đầu gồm bốn số N, M, P, C; dòng hai gồm N số A_i; dòng ba gồm M số S_j.
Ra: tổng số tiền lãi lớn nhất.
Giới hạn: 1 ≤ N ≤ 400, 1 ≤ M ≤ 6, 1 ≤ P ≤ 10^9, 1 ≤ C ≤ 1000, 1 ≤ A_i ≤ 10^6. Tổng các S_j không vượt quá N.
''', '''
KHONG_THE = -10 ** 30

n, m, p, c = map(int, input().split())
a = sorted(map(int, input().split()))
s = list(map(int, input().split()))
# tot[i][tap]: tiền lãi lớn nhất khi xét i cây cột thấp nhất, tap là tập các mẫu nhà đã làm
tot = [[KHONG_THE] * (1 << m) for _ in range(n + 1)]
tot[0][0] = 0
for i in range(1, n + 1):
    # Cây cột cao thứ i không được dùng, hoặc là cây cột cao nhất của một ngôi nhà
    nay = tot[i - 1][:]
    for j, so_cot in enumerate(s):
        if so_cot <= i:
            truoc = tot[i - so_cot]
            lai = p - c * (a[i - 1] - a[i - so_cot]) ** 2
            for tap, x in enumerate(truoc):
                moi = tap | 1 << j
                if x + lai > nay[moi]:
                    nay[moi] = x + lai
    tot[i] = nay
print(tot[n][-1])
''', '''
Số tiền bị trừ chỉ phụ thuộc vào cây cột cao nhất và thấp nhất của mỗi ngôi nhà. Hãy sắp xếp các cây cột theo chiều cao.
Sau khi sắp xếp, luôn có một cách tốt nhất mà mỗi ngôi nhà dùng các cây cột đứng liền nhau trong dãy, vì đổi chỗ các cây cột giữa hai ngôi nhà bị xen kẽ không làm chênh lệch tăng lên.
Quy hoạch động theo số cây cột đã xét: cây cột cuối cùng hoặc bỏ không dùng, hoặc là cây cao nhất của một ngôi nhà gồm S_j cây cột cuối.
Điều kiện mỗi mẫu phải có ít nhất một ngôi: nhớ thêm tập các mẫu đã làm, ghi bằng một số nguyên, bit thứ j bằng 1 nghĩa là mẫu j đã làm. Có nhiều nhất 64 tập như vậy.
''', ['6 2 10 1\n5 1 4 9 2 8\n2 3', '3 1 5 2\n1 9 4\n2'], _go, _go2,
    an=[('1 1 1 1000\n1000000\n1', 'Nhà chỉ dùng một cây cột thì không bị trừ tiền.'), ('2 1 1000000000 1\n1 1000000\n2', 'Tiền bị trừ nhiều hơn tiền lãi.')],
    lon=[(['400 6 1000000000 1000\n', R(3, 400, 1, 1000000), '\n3 5 2 8 1 13'], 'N và M lớn nhất.'), (['400 6 100 1\n', R(4, 400, 1, 1000), '\n60 70 50 80 90 50'], 'Phải dùng hết mọi cây cột.')])


# ---------------------------------------------------------------- Thiết bị thông minh
def _tb(r):
    n = r.randint(1, 4)
    ds = []
    for _ in range(n):
        x, y = r.randint(0, 6), r.randint(0, 6)
        ds.append((x, y, x + r.randint(0, 4), y + r.randint(0, 4)))
    o = {(x, y) for a, b, c, d in ds for x in range(a, c + 1) for y in range(b, d + 1)}
    return '\n'.join([f'{n} {r.randint(1, len(o))}', *('{} {} {} {}'.format(*c) for c in ds)])


def _tb2(t):
    (_, k), *d = dong(t)
    return sorted(x + y for x, y in {(x, y) for a, b, c, e in d for x in range(a, c + 1) for y in range(b, e + 1)})[k - 1]


bai('voi23n2-b', 5, 'Tìm kiếm nhị phân, đếm điểm nguyên', '''
Một thiết bị được thử nghiệm với nhiều cặp thông số (x, y), trong đó x và y là các số nguyên. Đợt thử nghiệm thứ i thử tất cả các cặp có X1 ≤ x ≤ X2 và Y1 ≤ y ≤ Y2.
Một cặp thông số có thể được thử trong nhiều đợt, nhưng chỉ tính là một cặp. Năng lượng cần cho cặp (x, y) là x + y.
Xếp tất cả các cặp khác nhau đã được thử theo năng lượng từ nhỏ tới lớn. Tìm năng lượng của cặp đứng thứ K.
Vào: dòng đầu là N và K; N dòng sau, mỗi dòng gồm bốn số X1 Y1 X2 Y2 của một đợt thử nghiệm. Số cặp khác nhau đã được thử không ít hơn K.
Ra: năng lượng của cặp thứ K.
Giới hạn: 1 ≤ N ≤ 30, 1 ≤ K ≤ 10^18, 0 ≤ X1 ≤ X2 ≤ 10^9, 0 ≤ Y1 ≤ Y2 ≤ 10^9.
''', '''
def goc(d):
    """Số cặp số nguyên không âm có tổng nhỏ hơn d."""
    return d * (d + 1) // 2 if d > 0 else 0


def dem(d):
    """Số cặp đã thử có năng lượng không quá d."""
    tong = 0
    for x1, y1, x2, y2 in manh:
        tong += goc(d - x1 - y1 + 1) - goc(d - x2 - y1) - goc(d - x1 - y2) + goc(d - x2 - y2 - 1)
    return tong


n, k = map(int, input().split())
dot = [tuple(map(int, input().split())) for _ in range(n)]
# Cắt phần đã thử thành các mảnh hình chữ nhật không chồng lên nhau
moc = sorted({x for x1, _, x2, _ in dot for x in (x1, x2 + 1)})
manh = []
for a, b in zip(moc, moc[1:]):
    toi = -1
    for y1, y2 in sorted((y1, y2) for x1, y1, x2, y2 in dot if x1 <= a <= x2):
        if y2 > toi:
            manh.append((a, max(y1, toi + 1), b - 1, y2))
            toi = y2
thap = 0
cao = 2 * 10 ** 9
while thap < cao:
    giua = (thap + cao) // 2
    if dem(giua) >= k:
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Số cặp rất lớn nên không thể liệt kê. Hãy tìm kiếm nhị phân: với một mức năng lượng d, đếm xem có bao nhiêu cặp cần không quá d.
Với một hình chữ nhật, số cặp (x, y) có x + y không quá d tính được bằng công thức: lấy số cặp của cả góc vuông bắt đầu từ (X1, Y1), trừ phần vượt quá X2, trừ phần vượt quá Y2, cộng lại phần bị trừ hai lần. Mỗi phần là một tam giác có số cặp bằng 1 + 2 + 3 + ...
Các hình chữ nhật có thể chồng lên nhau. Cắt chúng theo mọi hoành độ X1 và X2 + 1: trong mỗi dải đứng, các đợt thử nghiệm chỉ còn khác nhau ở khoảng tung độ, gộp các khoảng này lại để không đếm trùng.
''', ['2 5\n0 0 2 1\n1 1 3 3', '1 1\n4 2 4 2'], _tb, _tb2,
    an=[('1 9\n0 0 2 2', 'Tìm cặp cuối cùng.'), ('3 3\n0 0 0 5\n0 0 5 0\n0 0 0 5', 'Có hai đợt thử nghiệm giống hệt nhau.')],
    lon=[(['30 400000000000000000\n', L(3, 30, [0, 500000000], [0, 500000000], [500000000, 1000000000], [500000000, 1000000000])], 'N lớn nhất.'), ('1 1000000000000000000\n0 0 1000000000 1000000000', 'K lớn nhất.')],
    ten={'X1': '[d[0] for d in dong[1:]]', 'Y1': '[d[1] for d in dong[1:]]', 'X2': '[d[2] for d in dong[1:]]', 'Y2': '[d[3] for d in dong[1:]]'})


# ---------------------------------------------------------------- Canh tác lương thực
def _ct(r):
    n = r.randint(1, 5)
    return '\n'.join([f'{n} {r.randint(1, 14)}', *(f'{r.randint(1, 3)} {r.randint(1, 4)} {r.randint(1, 9)}' for _ in range(n)), *(f'{r.randint(1, i - 1)} {i}' for i in range(2, n + 1))])


def _ct2(t):
    (n, s), *d = dong(t)
    cha = {}
    cho = [1]
    for x in cho:
        for u, v in d[n:]:
            for a, b in ((u, v), (v, u)):
                if a == x and b != cha.get(x):
                    cha[b] = x
                    cho.append(b)
    tot = -1
    for k in product(*(range(q + 1) for q, _, _ in d[:n])):
        if sum(x * w for x, (_, w, _) in zip(k, d)) >= s and all(k[y - 1] > 0 or k[x - 1] == 0 for x, y in cha.items()):
            gia = sum(x * x * c for x, (_, _, c) in zip(k, d))
            if tot < 0 or gia < tot:
                tot = gia
    return tot


bai('voi23n2-c', 5, 'Quy hoạch động theo thứ tự duyệt cây', '''
Có N vùng đất nối với nhau bằng N - 1 con đường, từ vùng nào cũng đi được tới mọi vùng khác. Trung tâm quản lý đặt ở vùng 1.
Vùng thứ i có Q thửa ruộng, mỗi thửa cho W tấn lúa. Nếu canh tác k thửa ở vùng này thì tốn k × k × C đồng.
Để tiện quản lý, nếu canh tác ở một vùng thì phải canh tác ít nhất một thửa ở mọi vùng nằm trên đường đi từ vùng đó tới vùng 1, kể cả vùng 1.
Tính số tiền ít nhất để thu được ít nhất S tấn lúa.
Vào: dòng đầu là N và S; N dòng tiếp theo, dòng thứ i gồm ba số Q W C của vùng i; N - 1 dòng cuối, mỗi dòng là hai vùng có đường nối.
Ra: số tiền ít nhất, hoặc -1 nếu không thể thu được S tấn.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ S ≤ 400, 1 ≤ Q ≤ 10, 1 ≤ W ≤ 100, 1 ≤ C ≤ 10^6.
''', '''
import sys

VO_CUNG = 10 ** 18

doc = sys.stdin.readline
n, s = map(int, doc().split())
vung = [(0, 0, 0)] + [tuple(map(int, doc().split())) for _ in range(n)]
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, doc().split())
    ke[u].append(v)
    ke[v].append(u)
# Thứ tự duyệt: mỗi vùng đứng ngay trước toàn bộ các vùng nằm phía dưới nó
cha = [0] * (n + 1)
thu_tu = []
ngan = [1]
while ngan:
    x = ngan.pop()
    thu_tu.append(x)
    for y in ke[x]:
        if y != cha[x]:
            cha[y] = x
            ngan.append(y)
so_vung = [1] * (n + 1)
for x in reversed(thu_tu):
    so_vung[cha[x]] += so_vung[x]

# tot[i][r]: số tiền ít nhất để các vùng từ vị trí i trở đi thu được ít nhất r tấn
tot = [[]] * n + [[0] + [VO_CUNG] * s]
for i in range(n - 1, -1, -1):
    x = thu_tu[i]
    q, w, c = vung[x]
    # Bỏ vùng x thì phải bỏ luôn các vùng phía dưới nó
    nay = tot[i + so_vung[x]][:]
    sau = tot[i + 1]
    for k in range(1, q + 1):
        gia = k * k * c
        for r in range(1, s + 1):
            tien = gia + sau[max(0, r - k * w)]
            if tien < nay[r]:
                nay[r] = tien
    tot[i] = nay
print(tot[0][s] if tot[0][s] < VO_CUNG else -1)
''', '''
Treo cây lên vùng 1. Điều kiện của đề nghĩa là: nếu bỏ một vùng thì phải bỏ cả những vùng nằm phía dưới nó.
Ghép các nhánh của cây như bài toán cái túi thì tốn nhiều thời gian. Có một cách gọn hơn: xếp các vùng theo thứ tự duyệt sâu, khi đó các vùng nằm phía dưới x đứng liền ngay sau x.
Xét các vùng từ cuối dãy về đầu dãy, với mỗi số tấn r còn thiếu, tính số tiền ít nhất. Nếu bỏ vùng x thì nhảy qua cả nhóm vùng phía dưới nó. Nếu canh tác k thửa ở vùng x thì chuyển sang vùng đứng ngay sau x, số tấn còn thiếu giảm đi k × W.
Số tấn thu được vượt quá S cũng không sao, coi như còn thiếu 0 tấn.
''', ['4 10\n2 3 1\n3 4 2\n1 9 5\n2 2 1\n1 2\n2 3\n1 4', '2 9\n1 3 1\n1 5 1\n1 2'], _ct, _ct2,
    an=[('1 1\n1 1 1000000', 'Chỉ có một vùng.'), ('3 7\n1 1 1\n1 1 1\n3 5 2\n1 2\n2 3', 'Vùng tốt nhất ở xa trung tâm.')],
    lon=[(['100 400\n', L(3, 100, [1, 10], [1, 12], [1, 1000000]), '\n', T(4, 100, 0)], 'N và S lớn nhất.'), (['100 400\n', L(5, 100, [10, 10], [1, 2], [1, 9]), '\n', T(6, 100, 1)], 'Các vùng nối thành một hàng.'), (['100 400\n', L(7, 100, [1, 10], [90, 100], [1, 1000000]), '\n', T(8, 100, 4)], 'Mỗi thửa cho rất nhiều lúa.')],
    ten={'Q': '[d[0] for d in dong[1:dong[0][0] + 1]]', 'W': '[d[1] for d in dong[1:dong[0][0] + 1]]', 'C': '[d[2] for d in dong[1:dong[0][0] + 1]]'})
