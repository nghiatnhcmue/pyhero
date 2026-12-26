"""Tin học trẻ 2023 Bà Rịa - Vũng Tàu, bảng B. Tóm tắt đề: hackmd.io/@algitect/thtbbrvt2023. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from math import factorial, gcd

from kit import L, X, bai, bo_de, dong, lam_tron, so

bo_de('tht23vtb', 'Tin học trẻ 2023 Bà Rịa - Vũng Tàu, bảng B', 'tre', 2023, 90, [('Giá trị lớn nhất', 40), ('Cặp số', 30), ('Đoàn kiến', 30)])


def _gt2(t):
    n, m = so(t)
    bi, luot = factorial(n), 0
    while bi % m == 0:
        bi, luot = bi // m, luot + 1
    return luot


bai('tht23vtb-a', 5, 'Số mũ của thừa số nguyên tố trong giai thừa', '''
Trong một trò chơi, lúc đầu bạn có số viên bi bằng tích của tất cả các số từ 1 đến N.
Ở mỗi lượt, nếu số bi đang có chia đều được vào M cái hộp thì bạn chia ra, giữ lại số bi trong một hộp và bỏ đi các hộp còn lại. Nếu không chia đều được thì trò chơi kết thúc.
Hỏi bạn chơi được bao nhiêu lượt?
Vào: một dòng gồm hai số N và M.
Ra: số lượt chơi được.
Giới hạn: 1 ≤ N ≤ 10^18, 2 ≤ M ≤ 10^6.
''', '''
def so_mu(n, p):
    """Số nguyên tố p xuất hiện bao nhiêu lần trong tích 1 × 2 × ... × n."""
    tong = 0
    while n > 0:
        n //= p
        tong += n
    return tong

n, m = map(int, input().split())
luot = []
p = 2
while m > 1:
    can = 0
    while m % p == 0:
        m //= p
        can += 1
    if can > 0:
        # Mỗi lượt dùng hết can thừa số p
        luot.append(so_mu(n, p) // can)
    p += 1
print(min(luot))
''', '''
Tích từ 1 đến N quá lớn, không thể tính ra. Hãy phân tích M thành thừa số nguyên tố, ví dụ 12 = 2 x 2 x 3.
Mỗi lượt chơi với M = 12 dùng hết hai thừa số 2 và một thừa số 3. Vậy cần biết trong tích từ 1 đến N có bao nhiêu thừa số 2 và bao nhiêu thừa số 3.
Số lần số nguyên tố P xuất hiện: có N // P số chia hết cho P, trong đó N // P^2 số cho thêm một thừa số nữa, N // P^3 số lại cho thêm một thừa số nữa. Cộng tất cả lại.
Với mỗi thừa số nguyên tố, lấy số lần xuất hiện chia cho số lần cần dùng ở mỗi lượt. Thừa số nào hết trước thì trò chơi dừng, nên kết quả là số nhỏ nhất.
''', ['10 12', '3 5', '16 8'], lambda r: f'{r.randint(1, 25)} {r.randint(2, 40)}', _gt2,
    an=[('1 2', 'Chỉ có một viên bi.'), ('6 9', 'Số 3 phải xuất hiện hai lần mỗi lượt.')],
    lon=[('1000000000000000000 1000000', 'N và M lớn nhất.'), ('1000000000000000000 999983', 'M là số nguyên tố lớn.'), ('987654321987654321 720720', 'M có nhiều thừa số.')],
    ngoai=('P',))


def _cs2(t):
    n = int(t)
    lon, a = max((gcd(a, n - a), -a) for a in range(1, n // 2 + 1))
    return f'{-a} {n + a}'


bai('tht23vtb-b', 5, 'Ước lớn nhất nhỏ hơn chính nó', '''
Lớp có N học sinh, được chia thành hai đội để chơi kéo co và xếp hình. Đội thứ nhất có A bạn, đội thứ hai có B bạn, mỗi đội có ít nhất một bạn và đội thứ nhất không đông hơn đội thứ hai.
Khi xếp hình, hai đội cùng xếp thành các hàng có số người bằng nhau, không thừa bạn nào. Cô giáo muốn chia đội sao cho mỗi hàng có thể xếp được nhiều người nhất.
Nếu có nhiều cách chia như vậy, hãy chọn cách mà đội thứ nhất có ít bạn nhất.
Vào: một dòng là số N.
Ra: một dòng gồm hai số A và B.
Giới hạn: 2 ≤ N ≤ 10^12.
''', '''
n = int(input())
# p: ước nhỏ nhất lớn hơn 1 của n
p = 2
while n % p != 0:
    p += 1
    if p * p > n:
        p = n
print(n // p, n - n // p)
''', '''
Số người nhiều nhất trong mỗi hàng là ước chung lớn nhất của A và B, gọi là D. Vì D là ước của A và của B nên D cũng là ước của A + B = N.
Mỗi đội có ít nhất D bạn, nên D không vượt quá N / 2. Vậy D là ước lớn nhất của N mà nhỏ hơn chính N.
Ước lớn nhất đó bằng N chia cho ước nhỏ nhất lớn hơn 1. Tìm ước nhỏ nhất bằng cách thử 2, 3, 4, ... tới căn bậc hai của N. Không tìm thấy thì N là số nguyên tố.
Đội thứ nhất ít bạn nhất khi có đúng D bạn. Đội thứ hai có N - D bạn, vẫn chia hết cho D.
''', ['15', '7', '12'], lambda r: str(r.randint(2, 200)), _cs2,
    an=[('2', 'Lớp chỉ có hai bạn.'), ('49', 'N là bình phương của một số nguyên tố.')],
    lon=[('1000000000000', 'N lớn nhất.'), ('999999999989', 'N là số nguyên tố lớn.'), ('999966000289', 'N là bình phương của số nguyên tố 999983.')],
    ngoai=('A', 'B', 'D'))


def _kien(r):
    # Các vận tốc này không làm kết quả nằm đúng giữa hai cách làm tròn
    n, m = r.randint(1, 7), r.randint(5, 15)
    return '\n'.join([f'{n} {m} {r.randint(1, 40)}', *(f'{r.randint(1, m)} {r.choice([1, 2, 3, 4, 5, 6, 7, 9, 10])}' for _ in range(n))])


def _kien2(t):
    (n, m, l), *kien = dong(t)
    ds = []
    for cat in range(2 ** (n - 1)):
        nhom = [[kien[0]]]
        for i in range(1, n):
            if cat >> (i - 1) & 1:
                nhom.append([])
            nhom[-1].append(kien[i])
        if all(sum(k for k, _ in x) <= m for x in nhom):
            ds.append(sum(Fraction(l, min(v for _, v in x)) for x in nhom))
    return lam_tron(min(ds), 2)


bai('tht23vtb-c', 5, 'Quy hoạch động: chia dãy thành các nhóm', '''
Đoàn kiến gồm N con đi thành một hàng, tới một cành cây bắc ngang rãnh nước. Cành cây dài L xăng-ti-mét và chịu được khối lượng nhiều nhất là M mi-li-gam. Con kiến thứ i nặng K_i mi-li-gam, đi được V_i xăng-ti-mét mỗi giây.
Đoàn kiến chia thành các nhóm, mỗi nhóm gồm những con đứng liền nhau trong hàng, thứ tự các con không được thay đổi. Tổng khối lượng của mỗi nhóm không vượt quá M. Cả nhóm đi cùng nhau với tốc độ của con chậm nhất.
Nhóm trước đi hết cành cây thì nhóm sau mới bắt đầu bước lên. Bỏ qua chiều dài của nhóm kiến. Hỏi cả đoàn qua hết cành cây trong ít nhất bao nhiêu giây?
Vào: dòng đầu là N, M, L; N dòng tiếp theo, mỗi dòng gồm hai số K_i và V_i.
Ra: thời gian ít nhất, viết với 2 chữ số thập phân.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ K_i ≤ M ≤ 100, 1 ≤ L, V_i ≤ 100.
''', '''
n, m, l = map(int, input().split())
kien = [tuple(map(int, input().split())) for _ in range(n)]
# giay[i]: thời gian ít nhất để i con đầu tiên qua hết cành cây
giay = [0]
for i in range(1, n + 1):
    nang = 0
    cham = 100
    tot = 10 ** 9
    # Nhóm đi cuối cùng gồm các con từ j đến i
    for j in range(i, 0, -1):
        k, v = kien[j - 1]
        nang += k
        if nang > m:
            break
        cham = min(cham, v)
        tot = min(tot, giay[j - 1] + l / cham)
    giay.append(tot)
print(f'{giay[n]:.2f}')
''', '''
Gọi GIAY[i] là thời gian ít nhất để i con kiến đầu tiên qua hết cành cây. Hãy nghĩ xem nhóm đi cuối cùng gồm những con nào.
Nhóm cuối cùng gồm các con từ j đến i với một số j nào đó. Trước nhóm này là j - 1 con đã qua hết, mất ít nhất GIAY[j - 1] giây.
Cho j lùi dần từ i về trước, cộng thêm khối lượng và cập nhật tốc độ chậm nhất của nhóm. Khi khối lượng vượt quá M thì dừng.
Thời gian của nhóm bằng L chia cho tốc độ chậm nhất. Lấy cách có tổng thời gian nhỏ nhất, rồi in ra với 2 chữ số thập phân bằng f-string.
''', ['4 10 12\n4 3\n5 4\n6 2\n3 6', '1 5 10\n5 3', '3 9 20\n3 1\n3 5\n3 5'], _kien, _kien2,
    an=[('1 1 1\n1 1', 'Các số nhỏ nhất.'), ('3 10 6\n6 2\n4 2\n1 3', 'Nhóm đầu nặng đúng bằng M.')],
    lon=[(['1000 100 100\n100 100\n', L(3, 999, [1, 100], [1, 100])], 'Đoàn kiến đông nhất.'), (['1000 100 99\n', X(1000, '1 7', '\n')], 'Mỗi nhóm có đúng 100 con.')],
    ten={'K': '[x[0] for x in dong[1:]]', 'V': '[x[1] for x in dong[1:]]'})
