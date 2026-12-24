"""HSG lớp 9 Hà Nội 2019-2020. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from itertools import product

from kit import L, R, S, X, bai, bo_de, dong, so

bo_de('hn1920', 'HSG lớp 9 Hà Nội 2019-2020', 'tinh', 2019, 150, [('Chữ số đầu của giai thừa', 5), ('Chủ đề', 5), ('Số nguyên tố lớn nhất', 5), ('Mua hàng khuyến mãi', 5)])


# ---------------------------------------------------------------- Chữ số đầu của giai thừa
def _gt2(t):
    n, k = so(t)
    cs = [1]
    for x in range(2, n + 1):
        nho = 0
        for i in range(len(cs)):
            nho += cs[i] * x
            cs[i] = nho % 10
            nho //= 10
        while nho:
            cs.append(nho % 10)
            nho //= 10
    return ''.join(map(str, cs[::-1]))[:k]


bai('hn1920-a', 4, 'Số nguyên lớn và chuỗi', '''
Giai thừa của N, viết là N!, là tích của mọi số nguyên từ 1 tới N. Ví dụ 5! = 1 × 2 × 3 × 4 × 5 = 120.
Hãy in K chữ số đầu tiên của N!. Nếu N! có ít hơn K chữ số thì in cả số.
Vào: một dòng gồm hai số N và K.
Ra: các chữ số tìm được, viết liền nhau.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ K ≤ 18.
''', '''
n, k = map(int, input().split())
tich = 1
for i in range(2, n + 1):
    tich *= i
print(str(tich)[:k])
''', '''
Số nguyên của Python không giới hạn số chữ số, nên có thể nhân lần lượt từ 1 tới N.
Muốn lấy các chữ số đầu tiên, hãy đổi tích thành chuỗi rồi cắt K ký tự đầu.
Khi chuỗi ngắn hơn K ký tự, phép cắt trả về cả chuỗi, không báo lỗi. Đừng dùng số thực, vì số thực chỉ giữ đúng khoảng 16 chữ số.
''', ['5 2', '10 4', '4 9'], lambda r: f'{r.randint(1, 40)} {r.randint(1, 18)}', _gt2,
    an=[('1 1', 'Giai thừa của 1 bằng 1.'), ('1000 18', 'Số lớn nhất, có hơn 2500 chữ số.'), ('19 18', 'Giai thừa có đúng 18 chữ số.')])


# ---------------------------------------------------------------- Chủ đề
bai('hn1920-b', 4, 'Bỏ các giá trị trùng nhau', '''
Thư viện có N cuốn sách, cuốn thứ i thuộc chủ đề có mã số A_i. Hai cuốn sách cùng mã số thì cùng chủ đề.
Hỏi thư viện có sách thuộc bao nhiêu chủ đề khác nhau?
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: số chủ đề khác nhau.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
print(len(set(a)))
''', '''
Cách làm từng bước: duyệt các mã số, mã nào chưa gặp thì đếm thêm một chủ đề.
Nếu tìm mã trong danh sách các mã đã gặp thì mỗi lần tìm phải dò cả danh sách, với 100 nghìn cuốn sách sẽ rất chậm.
Tập hợp (set) tự bỏ các giá trị trùng nhau. Đưa cả dãy vào một tập hợp rồi in số phần tử.
''', ['6\n3 1 3 2 1 3', '4\n9 9 9 9'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, 6)) for _ in range(n))}",
    lambda t: (a := sorted(dong(t)[1])) and 1 + sum(x != y for x, y in zip(a, a[1:])),
    an=[('1\n1000000000', 'Chỉ có một cuốn sách.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất, gần như mỗi cuốn một chủ đề.'), (['100000\n', R(4, 100000, 1, 50000)], 'Nhiều cuốn sách cùng chủ đề.')])


# ---------------------------------------------------------------- Số nguyên tố lớn nhất
def _nt2(t):
    t = t.strip()
    tot = -1
    for i in range(len(t)):
        for j in range(i + 1, len(t) + 1):
            x = int(t[i:j])
            if tot < x < 100000 and x > 1 and all(x % d for d in range(2, int(x ** .5) + 1)):
                tot = x
    return tot


bai('hn1920-c', 5, 'Sàng nguyên tố và cắt chuỗi', '''
Cho chuỗi T chỉ gồm các chữ số. Lấy một đoạn gồm các chữ số đứng liền nhau trong T thì được một số nguyên.
Hãy tìm số nguyên tố lớn nhất nhỏ hơn 100000 có thể lấy được theo cách trên. Nếu không có số nguyên tố nào thì in -1.
Vào: một dòng là chuỗi T.
Ra: số nguyên tố lớn nhất tìm được, hoặc -1.
Giới hạn: T có từ 1 tới 20000 ký tự.
''', '''
MAX = 100000


def sang():
    """Danh sách cho biết từng số nhỏ hơn MAX có phải số nguyên tố không."""
    la = [True] * MAX
    la[0] = la[1] = False
    for i in range(2, 317):
        if la[i]:
            la[i * i::i] = [False] * len(la[i * i::i])
    return la


t = input()
nguyen_to = sang()
lon = -1
for i in range(len(t)):
    x = 0
    # Đoạn có nhiều hơn 5 chữ số thì chỉ thêm các số từ 100000 trở lên
    for c in t[i:i + 5]:
        x = x * 10 + int(c)
        if nguyen_to[x] and x > lon:
            lon = x
print(lon)
''', '''
Số nhỏ hơn 100000 có nhiều nhất 5 chữ số. Vì vậy, với mỗi vị trí bắt đầu, chỉ cần xét các đoạn dài từ 1 tới 5 chữ số.
Đoạn dài hơn mà bắt đầu bằng chữ số 0 thì bỏ các số 0 đi sẽ thành một đoạn ngắn hơn, đã được xét ở vị trí bắt đầu khác.
Có tới 100 nghìn đoạn cần kiểm tra, nếu mỗi lần lại chia thử thì chậm. Hãy lập trước bảng số nguyên tố bằng sàng Eratosthenes.
Khi kéo dài đoạn thêm một chữ số, giá trị mới bằng giá trị cũ nhân 10 cộng với chữ số mới.
''', ['11973', '468', '20230901'], lambda r: ''.join(r.choice(r.choice(['0123456789', '024689', '13579'])) for _ in range(r.randint(1, 9))), _nt2,
    an=[('2', 'Chuỗi chỉ có một chữ số.'), ('0', 'Không có số nguyên tố.'), ('99991', 'Số nguyên tố lớn nhất nhỏ hơn 100000.'), ('100003', 'Số nguyên tố 100003 quá lớn, không được tính.')],
    lon=[([S(3, 20000, '0123456789')], 'Chuỗi dài nhất.'), ([S(4, 20000, '024568')], 'Nhiều chữ số chẵn, ít số nguyên tố.')])


# ---------------------------------------------------------------- Mua hàng khuyến mãi
def _km(r):
    n = r.randint(1, 4)
    return '\n'.join([f'{n} {r.randint(1, 20)}', *(f'{r.randint(1, 7)} {r.randint(1, 5)} {r.randint(1, 3)}' for _ in range(n))])


def _km2(t):
    (n, m), *loai = dong(t)
    cach = [q for q in product(*(range(z + 1) for _, _, z in loai)) if sum(a * x for a, (x, _, _) in zip(q, loai)) <= m]
    tot = max(cach, key=lambda q: (sum(a * y for a, (_, y, _) in zip(q, loai)), q))
    return [sum(a * y for a, (_, y, _) in zip(tot, loai)), tot]


bai('hn1920-d', 5, 'Bài toán cái túi có số lượng giới hạn', '''
Siêu thị có N loại hàng khuyến mãi. Loại thứ i có giá X_i nghìn đồng một món, mỗi món có giá trị sử dụng Y_i, và mỗi khách chỉ được mua nhiều nhất Z_i món.
Bạn Lan có M nghìn đồng. Hãy chọn số món của từng loại để tổng giá trị sử dụng lớn nhất.
Nếu có nhiều cách mua cùng đạt tổng giá trị lớn nhất, hãy chọn cách mua được nhiều món loại 1 nhất. Nếu vẫn còn nhiều cách thì chọn cách mua được nhiều món loại 2 nhất, và cứ thế.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm ba số X_i Y_i Z_i.
Ra: dòng đầu là tổng giá trị sử dụng lớn nhất; dòng hai gồm N số là số món mua của từng loại, theo thứ tự từ loại 1 tới loại N.
Giới hạn: 1 ≤ N ≤ 30, 1 ≤ M ≤ 2000, 1 ≤ X_i ≤ 2000, 1 ≤ Y_i ≤ 10^6, 1 ≤ Z_i ≤ 100.
''', '''
def them_loai(f, x, y, z):
    """f[c]: giá trị lớn nhất khi có c nghìn đồng. Cho phép mua thêm tối đa z món giá x, giá trị y."""
    goi = 1
    while z > 0:
        so = min(goi, z)
        gia = so * x
        f = f[:gia] + [max(cu, truoc + so * y) for cu, truoc in zip(f[gia:], f)]
        z -= so
        goi *= 2
    return f


n, m = map(int, input().split())
hang = [tuple(map(int, input().split())) for _ in range(n)]
# tot[i][c]: giá trị lớn nhất khi chỉ mua các loại từ i trở đi với c nghìn đồng
tot = [[0] * (m + 1)]
for x, y, z in reversed(hang):
    tot.append(them_loai(tot[-1], x, y, z))
tot.reverse()
print(tot[0][m])
mua = []
con = m
for i in range(n):
    x, y, z = hang[i]
    so = min(z, con // x)
    while tot[i + 1][con - so * x] + so * y < tot[i][con]:
        so -= 1
    mua.append(so)
    con -= so * x
print(*mua)
''', '''
Gọi F(i, c) là tổng giá trị lớn nhất khi chỉ mua các loại từ i tới N với c nghìn đồng. Đây là bài toán cái túi.
Thử mọi số món từ 0 tới Z_i cho từng số tiền thì chậm. Hãy gộp các món cùng loại thành các gói 1, 2, 4, 8... món. Mọi số lượng từ 0 tới Z_i đều ghép được từ các gói này, mà mỗi gói chỉ có hai lựa chọn: mua hoặc không mua.
Tính F từ loại N ngược về loại 1. Đáp án thứ nhất là F(1, M).
Để tìm số món, đi từ loại 1. Với số tiền còn lại c, thử số món từ nhiều nhất trở xuống, chọn số đầu tiên thỏa: giá trị của các món đó cộng với F(i + 1, tiền còn lại) đúng bằng F(i, c). Nhờ thử từ nhiều xuống ít mà cách mua luôn ưu tiên các loại đứng trước.
''', ['3 10\n3 4 2\n2 3 3\n5 9 1', '2 6\n2 1 5\n3 2 4'], _km, _km2,
    an=[('1 1\n1 1 1', 'Chỉ mua được một món.'), ('2 1\n5 9 1\n2 1 1', 'Không đủ tiền mua món nào.'), ('3 4\n1 2 2\n1 2 2\n1 2 2', 'Nhiều cách mua cùng giá trị, ưu tiên loại đứng trước.')],
    lon=[(['30 2000\n', L(3, 30, [1, 100], [1, 1000000], [50, 100])], 'Nhiều loại, nhiều món.'), (['30 2000\n2000 1000000 100\n', L(4, 29, [1, 2000], [1, 1000000], [1, 5])], 'Có món giá bằng cả số tiền.'), (['30 2000\n', X(30, '7 7 100', '\n')], 'Mọi loại hàng giống hệt nhau.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]', 'Z': '[x[2] for x in dong[1:]]'}, ngoai=('F', 'c'))
