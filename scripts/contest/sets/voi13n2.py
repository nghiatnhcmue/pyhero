"""VOI 2013, ngày 2."""
from itertools import combinations, permutations

from kit import B, L, R, T, bai, dong


# ---------------------------------------------------------------- Trộn xâu
def _tron(r):
    m, n = r.randint(1, 5), r.randint(1, 5)
    return '\n'.join([f'{m} {n}', *(' '.join(str(r.randint(0, 9)) for _ in range(n)) for _ in range(m))])


def _tron2(t):
    (m, n), *c = dong(t)
    tot = []
    for vt in combinations(range(m + n), m):
        i = j = gia = 0
        truoc = None
        for k in range(m + n):
            tu_x = k in vt
            if truoc is not None and truoc != tu_x:
                gia += c[i][j - 1] if tu_x else c[i - 1][j]
            i, j, truoc = i + tu_x, j + (not tu_x), tu_x
        tot.append(gia)
    return min(tot)


bai('voi13n2-a', 5, 'Quy hoạch động trên hai xâu, có trạng thái cuối', '''
Xâu X gồm M ký tự x_1, x_2, ..., x_M và xâu Y gồm N ký tự y_1, y_2, ..., y_N. Trộn hai xâu nghĩa là xếp mọi ký tự của cả hai xâu thành một xâu gồm M + N ký tự, sao cho các ký tự của cùng một xâu vẫn giữ đúng thứ tự ban đầu.
Trong xâu sau khi trộn, mỗi khi một ký tự x_i và một ký tự y_j đứng cạnh nhau (theo thứ tự nào cũng được) thì mất chi phí A_ij. Hai ký tự của cùng một xâu đứng cạnh nhau không mất chi phí.
Tìm tổng chi phí nhỏ nhất để trộn hai xâu.
Vào: dòng đầu là M và N; M dòng sau, dòng thứ i gồm N số A_i1, A_i2, ..., A_iN.
Ra: tổng chi phí nhỏ nhất.
Giới hạn: 1 ≤ M, N ≤ 300, 0 ≤ A_ij ≤ 10^9.
''', '''
import sys

VO_CUNG = 10 ** 18


def tron(m, n, a):
    # x[j]: chi phí ít nhất khi đã dùng i ký tự đầu của X, j ký tự đầu của Y và ký tự cuối lấy từ X
    # y[j]: giống như trên nhưng ký tự cuối lấy từ Y
    x = [VO_CUNG] * (n + 1)
    y = [0] * (n + 1)
    for i in range(m):
        gia = a[i]
        x_moi = [0] * (n + 1)
        y_moi = [VO_CUNG] * (n + 1)
        for j in range(1, n + 1):
            c = gia[j - 1]
            # Đặt x_i ngay sau x_(i-1), hoặc ngay sau y_j
            x_moi[j] = min(x[j], y[j] + c)
            # Đặt y_j ngay sau y_(j-1), hoặc ngay sau x_i
            y_moi[j] = min(y_moi[j - 1], x_moi[j - 1] + c)
        x = x_moi
        y = y_moi
    return min(x[n], y[n])


doc = sys.stdin.readline
m, n = map(int, doc().split())
a = [list(map(int, doc().split())) for _ in range(m)]
print(tron(m, n, a))
''', '''
Giả sử đã dùng i ký tự đầu của X và j ký tự đầu của Y. Muốn biết chi phí khi đặt tiếp một ký tự thì cần nhớ thêm ký tự cuối lấy từ xâu nào.
Gọi x[i][j] là chi phí ít nhất khi ký tự cuối là x_i, và y[i][j] là chi phí ít nhất khi ký tự cuối là y_j.
Ký tự x_i đứng ngay sau x_(i-1) thì không mất chi phí, đứng ngay sau y_j thì mất A_ij, nên x[i][j] = min(x[i-1][j], y[i-1][j] + A_ij). Tương tự y[i][j] = min(y[i][j-1], x[i][j-1] + A_ij). Đáp án là số nhỏ hơn trong x[M][N] và y[M][N].
''', ['2 3\n3 2 30\n15 5 4', '1 1\n7'], _tron, _tron2,
    an=[('1 3\n5 9 1', 'Chỉ cần đặt cả xâu X ở đầu hoặc ở cuối.'), ('3 1\n1000000000\n0\n1000000000', 'Có chi phí bằng 0.')],
    lon=[(['300 300\n', B(3, 300, 300, 0, 1000000000)], 'M = N = 300: thử mọi cách trộn không thể xong.'), (['300 299\n', B(4, 300, 299, 1, 3)], 'Chi phí gần bằng nhau.')],
    ten={'A': 'dong[1:]'}, ngoai=('X', 'Y', 'x', 'y'))


# ---------------------------------------------------------------- Hành trình du lịch
def _dl(r):
    n = r.randint(2, 6)
    cap = r.sample([(i, j) for i in range(1, n + 1) for j in range(1, n + 1) if i != j], r.randint(1, min(n * (n - 1), 2 * n)))
    return '\n'.join([f'{n} {len(cap)}', *(f'{u} {v} {r.randint(1, 9)}' for u, v in cap)])


def _dl2(t):
    (n, _), *canh = dong(t)
    xa = 10 ** 15
    d = [[xa] * (n + 1) for _ in range(n + 1)]
    for u, v, c in canh:
        d[u][v] = min(d[u][v], c)
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    return [d[i][i] if d[i][i] < xa else -1 for i in range(1, n + 1)]


bai('voi13n2-b', 5, 'Dijkstra, chu trình ngắn nhất qua một đỉnh', '''
Vùng du lịch có N địa điểm và M chuyến xe một chiều, chuyến thứ i đi từ địa điểm u tới địa điểm v với giá vé C.
Khách ở địa điểm nào cũng muốn đi một vòng: rời nơi mình ở, đi ít nhất một chuyến xe rồi quay về đúng nơi đó, với tổng giá vé nhỏ nhất.
Với mỗi địa điểm, hãy tính tổng giá vé nhỏ nhất của một vòng như vậy.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng gồm ba số u v C.
Ra: N dòng, dòng thứ i là tổng giá vé nhỏ nhất với khách ở địa điểm i, hoặc -1 nếu không thể đi rồi quay về.
Giới hạn: 2 ≤ N ≤ 100, 1 ≤ M ≤ 1000, 1 ≤ C ≤ 10^6. Các địa điểm đánh số từ 1 tới N, u khác v.
''', '''
import heapq


def vong(goc, ke):
    """Tổng giá vé nhỏ nhất để rời goc rồi quay về goc."""
    d = {}
    hang_doi = [(c, v) for v, c in ke[goc]]
    heapq.heapify(hang_doi)
    while hang_doi:
        gia, u = heapq.heappop(hang_doi)
        if u in d:
            continue
        d[u] = gia
        if u == goc:
            return gia
        for v, c in ke[u]:
            if v not in d:
                heapq.heappush(hang_doi, (gia + c, v))
    return -1


n, m = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v, c = map(int, input().split())
    ke[u].append((v, c))
for i in range(1, n + 1):
    print(vong(i, ke))
''', '''
Với một địa điểm, bài toán gần giống tìm đường rẻ nhất, chỉ khác là điểm đầu và điểm cuối trùng nhau.
Dijkstra thông thường đặt giá tới điểm xuất phát bằng 0 nên không tìm được vòng. Hãy bắt đầu từ các địa điểm tới được bằng một chuyến xe, còn điểm xuất phát thì coi như chưa tới.
Khi lấy ra điểm xuất phát từ hàng đợi ưu tiên thì giá lúc đó chính là đáp án, dừng lại ngay. Nếu hàng đợi rỗng mà chưa gặp thì in -1. Làm như vậy với từng địa điểm.
''', ['4 5\n1 2 3\n2 3 4\n3 1 5\n3 2 1\n1 4 2', '2 1\n1 2 1000000'], _dl, _dl2,
    an=[('3 4\n1 2 1\n2 1 9\n2 3 1\n3 1 1', 'Vòng nhiều chuyến xe lại rẻ hơn vòng ít chuyến.'), ('4 3\n1 2 1\n2 3 1\n3 4 1', 'Không ai quay về được.')],
    lon=[(['100 1000\n', L(3, 1000, [1, 50], [51, 75], [1, 1000000])], 'M lớn nhất nhưng không có vòng nào.'), (['100 1000\n', L(4, 500, [1, 50], [51, 100], [1, 1000000]), '\n', L(5, 500, [51, 100], [1, 50], [1, 1000000])], 'N và M lớn nhất.'),
         (['100 100\n', T(6, 100, 1, [1, 1000000]), '\n100 1 999999'], 'Các chuyến xe tạo thành đúng một vòng lớn.')],
    ten={'C': '[d[2] for d in dong[1:]]'})


# ---------------------------------------------------------------- Sản xuất đồ chơi
def _dan(r):
    n = r.randint(1, 7)
    lo = r.randint(1, 8)
    return f"{n} {r.randint(1, min(n, 3))} {r.randint(0, 3)}\n{lo} {lo + r.randint(0, 25)}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}"


def _dan2(t):
    (n, s, w), (lo, hi), h = dong(t)

    def loai(k):
        return sum(sum(x > y for x, y in zip(p, p[1:])) <= w for p in permutations(range(k)))
    ds = {k: loai(k) for k in range(1, n + 1)}
    tot = 0
    for cat in combinations(range(1, n), s - 1):
        moc = [0, *cat, n]
        if all(lo <= sum(h[a:b]) <= hi for a, b in zip(moc, moc[1:])):
            tot = max(tot, sum(ds[b - a] for a, b in zip(moc, moc[1:])))
    return tot


bai('voi13n2-c', 5, 'Đếm hoán vị theo số lần giảm, chia đoạn tối ưu', '''
Xưởng đồ chơi có N ống gỗ xếp thành hàng, ống thứ i nặng H_i gam. Người ta chia hàng ống thành đúng S lô, mỗi lô gồm các ống đứng liền nhau và có ít nhất một ống. Tổng khối lượng của mỗi lô phải từ P tới Q gam.
Các ống trong một lô có độ dài đôi một khác nhau. Từ một lô gồm k ống, xưởng làm ra các loại đàn: mỗi loại dùng đủ k ống xếp theo một thứ tự nào đó, sao cho có không quá W chỗ mà ống đứng trước dài hơn ống đứng ngay sau. Hai loại đàn khác nhau nếu thứ tự các ống khác nhau.
Hãy chia lô để tổng số loại đàn làm ra từ S lô là lớn nhất.
Vào: dòng đầu là N, S, W; dòng hai là P và Q; dòng ba là N số của dãy H.
Ra: tổng số loại đàn lớn nhất, hoặc 0 nếu không chia được.
Giới hạn: 1 ≤ S ≤ N ≤ 60, 0 ≤ W ≤ 60, 1 ≤ P ≤ Q ≤ 10^6, 1 ≤ H_i ≤ 10^4.
''', '''
n, s, w = map(int, input().split())
p, q = map(int, input().split())
h = list(map(int, input().split()))

# giam[d]: số cách xếp k ống có đúng d chỗ giảm
giam = [1] + [0] * n
# loai[k]: số loại đàn làm ra từ lô k ống
loai = [0, 1]
for k in range(2, n + 1):
    moi = [1] + [0] * n
    for d in range(1, k):
        moi[d] = (d + 1) * giam[d] + (k - d) * giam[d - 1]
    giam = moi
    loai.append(sum(giam[:w + 1]))

tong = [0]
for x in h:
    tong.append(tong[-1] + x)
# tot[i]: tổng lớn nhất khi chia i ống đầu thành số lô đang xét, -1 là không chia được
tot = [0] + [-1] * n
for _ in range(s):
    moi = [-1] * (n + 1)
    for i in range(1, n + 1):
        for j in range(i):
            if tot[j] >= 0 and p <= tong[i] - tong[j] <= q:
                moi[i] = max(moi[i], tot[j] + loai[i - j])
    tot = moi
print(max(0, tot[n]))
''', '''
Số loại đàn của một lô chỉ phụ thuộc số ống k trong lô. Vậy cần đếm số cách xếp k ống có không quá W chỗ giảm.
Gọi giam[k][d] là số cách xếp k ống có đúng d chỗ giảm. Chèn ống dài nhất vào một cách xếp k - 1 ống: chèn vào đúng một chỗ giảm hoặc vào cuối hàng thì số chỗ giảm giữ nguyên, chèn vào chỗ khác thì tăng thêm 1. Do đó giam[k][d] = (d + 1) × giam[k-1][d] + (k - d) × giam[k-1][d-1].
Phần chia lô là quy hoạch động: tổng lớn nhất khi chia i ống đầu thành t lô được tính bằng cách thử mọi chỗ bắt đầu của lô cuối cùng, miễn là khối lượng của lô nằm trong khoảng cho phép. Kết quả có thể rất lớn, Python tính được chính xác.
''', ['4 2 1\n3 10\n2 3 4 1', '3 3 0\n1 5\n5 6 1'], _dan, _dan2,
    an=[('1 1 0\n1 1000000\n10000', 'Chỉ có một ống.'), ('3 2 1\n7 7\n4 3 7', 'Mỗi lô phải nặng đúng một mức.'), ('5 1 60\n1 100\n1 2 3 4 5', 'Một lô, xếp thế nào cũng được.')],
    lon=[(['60 3 60\n1000 1000000\n', R(3, 60, 1, 10000)], 'N lớn nhất: đáp án có hơn 80 chữ số.'), (['60 60 5\n1 10000\n', R(4, 60, 1, 10000)], 'Mỗi lô đúng một ống.'), (['60 7 2\n30000 60000\n', R(5, 60, 4000, 6000)], 'Khoảng khối lượng cho phép hẹp.')],
    ngoai=('k',))
