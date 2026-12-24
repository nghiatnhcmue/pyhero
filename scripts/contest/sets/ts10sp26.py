"""Tuyển sinh lớp 10 chuyên Tin, Đại học Sư phạm Hà Nội 2026. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from itertools import product

from kit import L, R, X, bai, bo_de, dong

bo_de('ts10sp26', 'Vào lớp 10 chuyên Tin Đại học Sư phạm Hà Nội 2026', 'khu-vuc', 2026, 150, [('Phân số tối giản', 2.5), ('Cuộc thi', 2.5), ('Mua sách', 2.5), ('Phòng thủ bầu trời', 2.5)])


def _ps2(t):
    n = int(t)
    tu = [a for a in range(1, n // 2 + 1) if all(a % d or (n - a) % d for d in range(2, a + 1))]
    return f'{tu[-1]} {n - tu[-1]}'


bai('ts10sp26-a', 4, 'Ước chung lớn nhất', '''
Phân số tối giản là phân số có tử số và mẫu số chỉ có ước chung là 1.
Cho số N. Xét các phân số tối giản có tử số và mẫu số là số nguyên dương, tử số không lớn hơn mẫu số, tổng của tử số và mẫu số bằng N.
Hãy tìm phân số lớn nhất.
Vào: một dòng là số N.
Ra: hai số là tử số và mẫu số của phân số tìm được.
Giới hạn: 2 ≤ N ≤ 10^18.
''', '''
from math import gcd

n = int(input())
tu = n // 2
while gcd(tu, n - tu) != 1:
    tu -= 1
print(tu, n - tu)
''', '''
Tổng của tử số và mẫu số không đổi, nên tử số càng lớn thì mẫu số càng nhỏ và phân số càng lớn.
Tử số không vượt quá mẫu số nên tử số lớn nhất có thể là N // 2.
Bắt đầu từ N // 2 rồi giảm dần từng đơn vị, dừng lại ở số đầu tiên tạo thành phân số tối giản. Kiểm tra bằng ước chung lớn nhất.
Vòng lặp luôn dừng rất nhanh: nếu N lẻ thì tử số và mẫu số là hai số liền nhau, luôn tối giản. Nếu N chẵn thì chỉ cần giảm một hoặc hai đơn vị.
''', ['7', '10', '12'], lambda r: str(r.randint(2, 150)), _ps2,
    an=[('2', 'Số nhỏ nhất.'), ('6', 'Phải giảm tử số hai lần.')],
    lon=[('1000000000000000000', 'Số lớn nhất.'), ('999999999999999998', 'Số chẵn không chia hết cho 4.'), ('999999999999999999', 'Số lẻ rất lớn.')])


# ---------------------------------------------------------------- Cuộc thi
def _ct(r):
    n = r.randint(1, 4)
    return f"{n} {r.randint(1, 5)} {r.randint(0, 8)}\n{' '.join(str(r.randint(1, 7)) for _ in range(n))}"


def _ct2(t):
    (n, k, m), a = dong(t)
    s = sum(a)
    tot = None
    for b in product(range(s + 1), repeat=n - 1):
        b = (*b, s - sum(b))
        if b[-1] >= 0:
            doi = sum(max(0, x - y) for x, y in zip(a, b))
            if doi <= m:
                kq = sum(-(-x // k) for x in b), doi
                tot = min(tot or kq, kq)
    return f'{tot[0]} {tot[1]}'


bai('ts10sp26-b', 5, 'Tham lam trên phần dư', '''
Một cuộc thi được tổ chức ở N địa điểm, địa điểm thứ i có A_i thí sinh. Mỗi phòng thi chứa được nhiều nhất K thí sinh, và mỗi phòng chỉ xếp thí sinh của địa điểm đó. Địa điểm nào cũng dùng ít phòng nhất có thể.
Ban tổ chức được chuyển tổng cộng nhiều nhất M thí sinh sang địa điểm khác để giảm tổng số phòng thi.
Hãy tính tổng số phòng ít nhất. Trong các cách có tổng số phòng ít nhất, hãy tính số thí sinh phải chuyển ít nhất.
Vào: dòng đầu là N, K, M; dòng hai gồm N số A_i.
Ra: hai số là tổng số phòng ít nhất và số thí sinh phải chuyển ít nhất.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ K ≤ 10^9, 0 ≤ M ≤ 10^14, 1 ≤ A_i ≤ 10^9.
''', '''
n, k, m = map(int, input().split())
a = list(map(int, input().split()))
phong = sum((x + k - 1) // k for x in a)
# Không thể ít hơn số phòng khi mọi thí sinh ngồi chung một địa điểm
it_nhat = (sum(a) + k - 1) // k
# Số thí sinh ở phòng cuối cùng của từng địa điểm
le = sorted((x - 1) % k + 1 for x in a)
chuyen = 0
for x in le:
    if phong == it_nhat or chuyen + x > m:
        break
    chuyen += x
    phong -= 1
print(phong, chuyen)
''', '''
Ở mỗi địa điểm, các phòng đều đầy, chỉ phòng cuối cùng có thể còn chỗ trống. Muốn bớt một phòng thì phải chuyển hết thí sinh của phòng cuối cùng đi nơi khác.
Số thí sinh ở phòng cuối cùng của địa điểm i bằng (A_i - 1) % K + 1. Viết như vậy để khi A_i chia hết cho K thì kết quả là K chứ không phải 0.
Phòng nào ít thí sinh thì bớt trước, nên sắp xếp các số này tăng dần rồi chọn từ nhỏ tới lớn, dừng lại khi tổng vượt quá M.
Các thí sinh được chuyển phải có chỗ ngồi. Tổng số phòng không thể ít hơn tổng số thí sinh chia cho K, làm tròn lên. Chừng nào chưa chạm mức này thì các phòng còn lại vẫn đủ chỗ trống.
''', ['4 10 7\n12 23 9 31', '3 5 0\n1 6 11', '3 4 100\n4 8 4'], _ct, _ct2,
    an=[('1 1 0\n1', 'Một địa điểm, một thí sinh.'), ('3 10 20\n1 1 1', 'Dồn tất cả về một địa điểm.')],
    lon=[(['50000 1000000000 100000000000000\n', R(3, 50000, 1, 1000000000)], 'Các số lớn nhất.'), (['50000 40 300000\n', R(4, 50000, 1, 1000000000)], 'Số thí sinh được chuyển bị hạn chế.'), ('3 1000000000 5\n1000000000 1 1', 'Một địa điểm đã đầy phòng.')])


# ---------------------------------------------------------------- Mua sách
def _ms(r):
    n, q = r.randint(1, 7), r.randint(1, 4)
    return f"{n} {q}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}\n{' '.join(str(r.randint(1, 30)) for _ in range(q))}"


def _ms2(t):
    (n, _), a, hoi = dong(t)
    return [max([j - i for i in range(n) for j in range(i + 1, n + 1) if sum(a[i:j]) - max(a[i:j]) / 2 <= s], default=0) for s in hoi]


bai('ts10sp26-c', 5, 'Hai con trỏ và hàng đợi đơn điệu', '''
Trên kệ có N cuốn sách xếp thành một hàng, cuốn thứ i có giá A_i nghìn đồng. Nhà sách khuyến mãi: khách mua một số cuốn đứng liền nhau trên kệ thì cuốn đắt nhất trong số đó chỉ phải trả một nửa giá. Nếu có nhiều cuốn đắt nhất thì chỉ một cuốn được giảm.
Có Q khách, khách thứ j có S_j nghìn đồng. Kệ sách được xếp lại như cũ trước khi phục vụ khách tiếp theo.
Hỏi mỗi khách mua được nhiều nhất bao nhiêu cuốn đứng liền nhau?
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; dòng ba gồm Q số S_j.
Ra: Q dòng, mỗi dòng là câu trả lời cho một khách. Khách không mua được cuốn nào thì in 0.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ Q ≤ 10, 1 ≤ A_i ≤ 10^9, 1 ≤ S_j ≤ 10^13.
''', '''
from collections import deque


def nhieu_nhat(tien):
    """Số cuốn liền nhau nhiều nhất mua được với số tiền này."""
    # cho: vị trí các cuốn có thể là cuốn đắt nhất, giá giảm dần
    cho = deque()
    tong = 0
    trai = 0
    nhieu = 0
    for phai, gia in enumerate(a):
        tong += gia
        while cho and a[cho[-1]] <= gia:
            cho.pop()
        cho.append(phai)
        # So sánh hai lần số tiền để không phải dùng số thực
        while cho and 2 * tong - a[cho[0]] > 2 * tien:
            tong -= a[trai]
            if cho[0] == trai:
                cho.popleft()
            trai += 1
        nhieu = max(nhieu, phai - trai + 1)
    return nhieu


n, q = map(int, input().split())
a = list(map(int, input().split()))
s = list(map(int, input().split()))
for tien in s:
    print(nhieu_nhat(tien))
''', '''
Số tiền phải trả cho một đoạn sách bằng tổng giá trừ đi một nửa giá cuốn đắt nhất. Khi thêm một cuốn vào đoạn thì số tiền luôn tăng, vì giá của cuốn mới lớn hơn phần giảm thêm.
Vì vậy dùng được hai con trỏ: đưa thêm cuốn bên phải vào, nếu vượt quá số tiền thì bỏ dần các cuốn bên trái ra.
Cần biết nhanh giá cao nhất trong đoạn. Dùng một hàng đợi giữ vị trí các cuốn có giá giảm dần: khi thêm cuốn mới, bỏ các cuốn rẻ hơn hoặc bằng nó ở cuối hàng đợi. Cuốn đứng đầu hàng đợi luôn là cuốn đắt nhất.
Nửa giá có thể là số lẻ 0.5. Để tránh dùng số thực, hãy nhân đôi cả hai vế rồi so sánh.
''', ['6 3\n4 2 6 3 1 5\n8 1 30', '2 2\n3 3\n4 5'], _ms, _ms2,
    an=[('1 1\n1\n1', 'Chỉ có một cuốn sách.'), ('3 2\n5 5 5\n12 13', 'Các cuốn cùng giá, chỉ một cuốn được giảm.')],
    lon=[(['10000 10\n', R(3, 10000, 1, 1000000000), '\n10000000000000 1 1000000000000 2500000000000 40000000000 5000000000 999999999 100000000000 7000000000 3000000000000'], 'N và Q lớn nhất.'), (['10000 10\n', X(10000, '1000000000', ' '), '\n', R(4, 10, 1, 10000000000000)], 'Mọi cuốn cùng giá cao nhất.')])


# ---------------------------------------------------------------- Phòng thủ bầu trời
def _pt(r):
    n = r.randint(1, 6)
    return '\n'.join([str(n), *(f'{x} {x + r.randint(0, 3)}' for x in (r.randint(1, 5) for _ in range(n)))])


def _pt2(t):
    _, *muc = dong(t)
    # Mọi đoạn thời gian [l, r]: số mục tiêu nằm trọn bên trong chia cho độ dài đoạn, làm tròn lên
    return max(-(-sum(l <= a and b <= r for a, b in muc) // (r - l + 1)) for l in range(1, 10) for r in range(l, 10))


bai('ts10sp26-d', 5, 'Tìm kiếm nhị phân kết hợp hàng đợi ưu tiên', '''
Có N mục tiêu bay tới. Mục tiêu thứ i chỉ bắn được trong các giây từ A_i tới B_i. Mỗi bệ phóng mỗi giây bắn hạ được nhiều nhất một mục tiêu.
Cần ít nhất bao nhiêu bệ phóng để bắn hạ hết N mục tiêu?
Vào: dòng đầu là N; N dòng tiếp theo, mỗi dòng gồm hai số A_i B_i.
Ra: số bệ phóng ít nhất.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ A_i ≤ B_i ≤ 10^9.
''', '''
import heapq
import sys


def du_be(be):
    """Với số bệ phóng này có bắn hạ hết các mục tiêu không."""
    cho = []
    i = 0
    giay = 0
    while i < n or cho:
        if not cho:
            # Không có mục tiêu nào đang chờ, nhảy tới lúc mục tiêu tiếp theo xuất hiện
            giay = muc[i][0]
        while i < n and muc[i][0] <= giay:
            heapq.heappush(cho, muc[i][1])
            i += 1
        for _ in range(min(be, len(cho))):
            if heapq.heappop(cho) < giay:
                return False
        giay += 1
    return True


doc = sys.stdin.readline
n = int(doc())
muc = []
for _ in range(n):
    a, b = map(int, doc().split())
    muc.append((a, b))
muc.sort()
thap, cao = 1, n
while thap < cao:
    giua = (thap + cao) // 2
    if du_be(giua):
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Nếu số bệ phóng đã đủ thì thêm bệ phóng vẫn đủ. Vì vậy hãy tìm số bệ phóng bằng tìm kiếm nhị phân, mỗi lần kiểm tra một số cụ thể.
Để kiểm tra, mô phỏng theo từng giây. Ở mỗi giây, trong các mục tiêu đang bắn được, nên bắn mục tiêu nào trước? Mục tiêu sắp hết hạn nhất, tức là có B nhỏ nhất.
Dùng hàng đợi ưu tiên chứa số B của các mục tiêu đang chờ. Mỗi giây đưa vào các mục tiêu vừa xuất hiện, rồi lấy ra nhiều nhất bằng số bệ phóng. Lấy phải mục tiêu đã quá hạn thì số bệ phóng không đủ.
Thời gian có thể tới 10^9 giây nhưng không cần đi qua từng giây: khi không còn mục tiêu nào chờ thì nhảy thẳng tới lúc mục tiêu tiếp theo xuất hiện.
''', ['5\n1 2\n1 1\n2 2\n1 3\n2 3', '3\n4 4\n4 4\n4 4'], _pt, _pt2,
    an=[('1\n1 1', 'Chỉ có một mục tiêu.'), ('3\n1 2\n1 2\n1 9', 'Mục tiêu còn nhiều thời gian thì để lại bắn sau.')],
    lon=[(['5000\n1 1000000000\n', L(3, 4999, [1, 500], [500, 1000])], 'Rất nhiều mục tiêu trong thời gian ngắn.'), (['5000\n', L(4, 2500, [1, 1000], [1000, 1100]), '\n', L(5, 2500, [999999000, 999999999], [999999999, 1000000000])], 'Hai đợt cách nhau rất xa.')])
