"""Tin học trẻ 2021, vòng sơ khảo, bảng C. Cách giải công bố: hackmd.io/@Editorial-Slayers/tht21_skc_brick, tht21_skc_seq, tht21_skc_xor."""

from kit import L, R, X, bai, dong, so


def _la_nt(x):
    return x > 1 and all(x % d for d in range(2, int(x ** 0.5) + 1))


def _xg2(t):
    _, *cac = so(t)
    nt = [x for x in range(2, 60) if _la_nt(x)]
    return [min(n - p * q for p, q in zip(nt, nt[1:]) if p * q <= n) for n in cac]


bai('tht21skc-a', 5, 'Sàng số nguyên tố và tìm bằng chia đôi', '''
Bác thợ xếp gạch vuông thành hình chữ nhật đặc. Số hàng và số cột phải là hai số nguyên tố liên tiếp, ví dụ 5 hàng 7 cột, vì giữa 5 và 7 không còn số nguyên tố nào khác.
Có Q kho gạch, một kho có N viên. Mỗi kho chỉ xếp một hình chữ nhật. Với mỗi kho, hãy xếp sao cho số viên gạch thừa là ít nhất.
Vào: dòng đầu là số Q; Q dòng tiếp theo, mỗi dòng một số N.
Ra: gồm Q dòng, mỗi dòng là số viên gạch thừa ít nhất của một kho.
Giới hạn: 1 ≤ Q ≤ 200, 6 ≤ N ≤ 10^10.
''', '''
from bisect import bisect_right

def nguyen_to(gh):
    la = bytearray([1]) * (gh + 1)
    for i in range(2, 317):
        if la[i]:
            la[i * i::i] = bytes((gh - i * i) // i + 1)
    return [i for i in range(2, gh + 1) if la[i]]

# 100003 là số nguyên tố đầu tiên lớn hơn 10^5
nt = nguyen_to(100003)
tich = [p * q for p, q in zip(nt, nt[1:])]
q = int(input())
for _ in range(q):
    n = int(input())
    print(n - tich[bisect_right(tich, n) - 1])
''', '''
Số gạch dùng được là tích của hai số nguyên tố liên tiếp. Để thừa ít nhất thì tích này phải lớn nhất mà không vượt quá N.
N không quá 10^10 nên số nguyên tố nhỏ hơn trong hai số không quá 10^5. Dùng sàng để tìm trước mọi số nguyên tố tới 10^5 và thêm một số ngay sau đó.
Lập danh sách tích của từng cặp số nguyên tố liên tiếp: 6, 15, 35, 77, ... Danh sách này tăng dần.
Với mỗi kho, tìm bằng cách chia đôi phần tử lớn nhất không vượt quá N rồi lấy N trừ đi. Lập danh sách một lần, dùng cho mọi kho.
''', ['3\n20\n35\n36', '2\n6\n14'], lambda r: '\n'.join([str(q := r.randint(1, 5)), *(str(r.randint(6, 2000)) for _ in range(q))]), _xg2,
    an=[('1\n6', 'Chỉ vừa đủ 2 hàng 3 cột.')],
    lon=[('4\n10000000000\n9999999999\n9999399973\n9999399972', 'N lớn nhất và quanh tích lớn nhất.'), (['200\n', L(3, 200, [6, 10000000000])], 'Q lớn nhất.'), (['200\n', L(4, 200, [6, 3000])], 'Q lớn nhất, các số nhỏ.')])


def _dt2(t):
    k, p = so(t)
    s = ''.join(map(str, range(1, k + p + 12)))
    # Lần lượt chọn chữ số lớn nhất, đứng sớm nhất trong phạm vi còn xóa được
    kq, i = '', 0
    while len(kq) < p:
        doan = s[i:i + k + 1]
        j = doan.index(max(doan))
        k -= j
        i += j + 1
        kq += doan[j]
    return kq[-1]


bai('tht21skc-b', 5, 'Ngăn xếp giảm dần', '''
Viết liền nhau các số tự nhiên 1, 2, 3, ... ta được một dãy chữ số dài vô tận: 1234567891011121314...
Hãy xóa đúng K chữ số của dãy sao cho dãy còn lại lớn nhất. So sánh hai dãy bằng cách so chữ số đầu tiên, nếu bằng nhau thì so chữ số thứ hai, cứ thế tiếp tục.
Hỏi chữ số thứ P của dãy còn lại là chữ số nào?
Vào: một dòng gồm hai số K và P.
Ra: chữ số thứ P của dãy còn lại.
Giới hạn: 0 ≤ K ≤ 100000, 1 ≤ P ≤ 100000.
''', '''
def chu_so(can):
    # Các chữ số đầu tiên của dãy, ít nhất là can chữ số
    khuc = []
    dai = 0
    x = 1
    while dai < can:
        khuc.append(str(x))
        dai += len(khuc[-1])
        x += 1
    return ''.join(khuc)[:can]

k, p = map(int, input().split())
giu = []
for c in chu_so(k + p):
    # Chữ số nhỏ đứng ngay trước chữ số lớn hơn thì nên xóa
    while k > 0 and giu and giu[-1] < c:
        giu.pop()
        k -= 1
    giu.append(c)
print(giu[p - 1])
''', '''
Muốn dãy còn lại lớn nhất thì chữ số đầu tiên phải lớn nhất có thể, sau đó mới tới chữ số thứ hai.
Đi từ trái sang phải và giữ lại các chữ số trong một ngăn xếp. Khi gặp chữ số c mà chữ số cuối cùng đang giữ nhỏ hơn c, và vẫn còn lượt xóa, thì xóa chữ số cuối đó đi.
Lặp lại việc xóa cho tới khi hết lượt hoặc chữ số cuối không nhỏ hơn c, rồi mới thêm c vào.
Dãy dài vô tận nhưng chỉ cần xét K + P chữ số đầu tiên. Sau khi xét xong thì dù còn bao nhiêu lượt xóa, P chữ số đầu của ngăn xếp cũng không thể thay đổi nữa.
''', ['9 3', '0 11', '5 2'], lambda r: f'{r.randint(0, 40)} {r.randint(1, 40)}', _dt2,
    an=[('0 1', 'Không xóa chữ số nào.'), ('8 1', 'Vừa đủ để chữ số 9 lên đầu.'), ('7 1', 'Chưa đủ để chữ số 9 lên đầu.')],
    lon=[('100000 100000', 'K và P lớn nhất.'), ('100000 1', 'P nhỏ nhất.'), ('0 100000', 'Không xóa, P lớn nhất.'), ('90000 9543', 'Chữ số nằm sau các chữ số 9.'), ('60000 6200', 'Chữ số nằm gần cuối các chữ số 9.')],
    ngoai=('c',))


def _tx(r):
    n = r.randint(1, 5)
    while True:
        l, h, k = r.randint(0, 40), r.randint(0, 70), r.choice([1, 1, 2, 3, 5, 7])
        if l <= h and h // k * k >= l:
            return f"{n} {l} {h} {k}\n{' '.join(str(r.randint(0, 63)) for _ in range(n))}"


def _tx2(t):
    (_, l, h, k), a = dong(t)
    tong = [sum(x ^ v for v in a) for x in range(l, h + 1) if x % k == 0]
    return f'{max(tong)} {tong.count(max(tong))}'


bai('tht21skc-c', 5, 'Quy hoạch động trên từng bit', '''
Cho dãy gồm N số nguyên không âm A_1, A_2, ..., A_N. Với một số X, gọi F(X) là tổng của các số A_1 xor X, A_2 xor X, ..., A_N xor X.
Phép xor so từng bit của hai số viết trong hệ nhị phân: hai bit khác nhau cho 1, giống nhau cho 0. Trong Python phép này viết là a ^ b.
Trong các số X chia hết cho K và thỏa mãn L ≤ X ≤ R, hãy tìm giá trị lớn nhất của F(X), và đếm có bao nhiêu số X đạt giá trị đó. Dữ liệu luôn có ít nhất một số X như vậy.
Vào: dòng đầu là N, L, R và K; dòng hai gồm N số A_i.
Ra: giá trị lớn nhất của F(X) và số các số X đạt giá trị đó.
Giới hạn: 1 ≤ N ≤ 20000, 0 ≤ L ≤ R ≤ 10^9, 1 ≤ K ≤ 100, 0 ≤ A_i ≤ 10^9.
''', '''
n, l, r, k = map(int, input().split())
a = list(map(int, input().split()))
# duoc[b][v]: phần đóng góp của bit b vào tổng khi bit b của X bằng v
duoc = []
for b in range(30):
    co = sum(x >> b & 1 for x in a)
    duoc.append((co << b, (n - co) << b))
nho = {}

def tim(b, du, sat_l, sat_r):
    # du: số dư khi chia phần đã chọn cho k. sat_l, sat_r: phần đã chọn còn trùng với L, với R
    if b < 0:
        return (0, 1) if du == 0 else (0, 0)
    khoa = (b, du, sat_l, sat_r)
    if khoa in nho:
        return nho[khoa]
    bl = l >> b & 1
    br = r >> b & 1
    lon, dem = 0, 0
    for v in range(bl if sat_l else 0, br + 1 if sat_r else 2):
        tong, cach = tim(b - 1, (du * 2 + v) % k, sat_l and v == bl, sat_r and v == br)
        if cach == 0:
            continue
        tong += duoc[b][v]
        if dem == 0 or tong > lon:
            lon, dem = tong, cach
        elif tong == lon:
            dem += cach
    nho[khoa] = (lon, dem)
    return nho[khoa]

print(*tim(29, 0, True, True))
''', '''
Các bit không ảnh hưởng nhau. Ở bit b, nếu có C số A_i mang bit 1 thì khi X có bit 0, tổng được thêm C x 2^b, còn khi X có bit 1, tổng được thêm (N - C) x 2^b.
Nếu X được chọn tùy ý thì mỗi bit chỉ việc chọn bên lớn hơn. Ở đây X phải nằm trong đoạn từ L đến R và chia hết cho K, nên phải chọn lần lượt từ bit cao xuống bit thấp.
Khi đã chọn xong các bit cao, phần còn lại chỉ phụ thuộc vào: đang ở bit nào, số dư của phần đã chọn khi chia cho K, phần đã chọn còn trùng với L không, còn trùng với R không.
Với mỗi trạng thái, ghi lại tổng lớn nhất và số cách đạt được. Nếu hai lựa chọn cho tổng bằng nhau thì cộng số cách. Có khoảng 30 x K x 4 trạng thái nên rất nhanh.
''', ['3 0 7 1\n1 2 6', '2 5 20 5\n3 9', '1 4 4 2\n4'], _tx, _tx2,
    an=[('1 0 0 100\n0', 'Chỉ có X bằng 0.'), ('2 0 15 1\n5 10', 'Mọi số X đều cho cùng một tổng.'), ('4 8 14 7\n1 1 1 1', 'X chỉ có thể là một số.')],
    lon=[(['20000 0 1000000000 100\n', R(3, 20000, 0, 1000000000)], 'Mọi số đều lớn nhất.'), (['20000 123456789 987654321 97\n', R(4, 20000, 0, 1000000000)], 'L và R bất kỳ.'), ('1 1000000000 1000000000 1\n1000000000', 'L bằng R và bằng 10^9.'), (['20000 1 1000000000 1\n', X(10000, '0 1000000000', ' ')], 'Nhiều số X đạt giá trị lớn nhất.')],
    ngoai=('F', 'X', 'C', 'b', 'a'))
