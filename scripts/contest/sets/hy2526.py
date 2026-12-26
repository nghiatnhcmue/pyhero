"""HSG lớp 9 Hưng Yên 2025-2026. Đề đăng lại: github.com/hxn-lab/hxn--H-ng-Y-n."""
from kit import R, S, X, bai, bo_de, dong

bo_de('hy2526', 'HSG lớp 9 Hưng Yên 2025-2026', 'tinh', 2025, 150, [('Vườn nhãn', 5), ('Đếm số chính phương', 5), ('Bia đá Xích Đằng', 4), ('Khu rừng phi lao', 3), ('Mã số Phố Hiến', 3)])


bai('hy2526-a', 4, 'Tìm số nhỏ hơn và xét trường hợp riêng', '''
Một khu vườn hình chữ nhật có hai cạnh dài A mét và B mét. Chủ vườn muốn rào riêng một mảnh hình vuông lớn nhất có thể ở góc vườn để trồng nhãn.
Hãy tính diện tích của mảnh vườn hình vuông đó. Riêng khi khu vườn đã là hình vuông thì không cần rào thêm, chỉ in số 1.
Vào: một dòng gồm hai số A và B.
Ra: diện tích mảnh vườn hình vuông, hoặc số 1 nếu khu vườn đã là hình vuông.
Giới hạn: 1 ≤ A, B ≤ 10^9.
''', '''
a, b = map(int, input().split())
if a == b:
    print(1)
else:
    canh = min(a, b)
    print(canh * canh)
''', '''
Mảnh hình vuông phải nằm gọn trong khu vườn, nên cạnh của nó không thể dài hơn cạnh ngắn của khu vườn.
Vậy cạnh hình vuông lớn nhất bằng số nhỏ hơn trong hai số A và B, diện tích bằng cạnh nhân cạnh.
Đừng quên trường hợp riêng mà đề nêu: khi A bằng B thì in 1. Hãy kiểm tra trường hợp này trước.
''', ['7 3', '5 5', '4 10'], lambda r: f'{r.randint(1, 9)} {r.randint(1, 9)}', lambda t: (lambda c: 1 if c[0] == c[1] else c[0] ** 2)(sorted(map(int, t.split()))),
    an=[('1 1', 'Khu vườn nhỏ nhất, đã là hình vuông.'), ('1 2', 'Mảnh vuông có cạnh 1 mét.')],
    lon=[('1000000000 999999999', 'Khu vườn rất lớn.'), ('1000000000 1000000000', 'Khu vườn lớn nhất là hình vuông.')])


bai('hy2526-b', 4, 'Phần nguyên của căn bậc hai', '''
Số chính phương là bình phương của một số nguyên dương, ví dụ 1, 4, 9, 16.
Cho hai số L và R, hãy đếm các số chính phương từ L tới R, tính cả L và R.
Vào: một dòng gồm hai số L và R.
Ra: số lượng số chính phương.
Giới hạn: 1 ≤ L ≤ R ≤ 10^18.
''', '''
from math import isqrt

l, r = map(int, input().split())
print(isqrt(r) - isqrt(l - 1))
''', '''
Đoạn từ L tới R có thể gồm một tỉ tỉ số nên không thể duyệt từng số.
Hãy đếm xem từ 1 tới X có bao nhiêu số chính phương. Đó là bình phương của 1, 2, 3... cho tới số lớn nhất có bình phương không vượt quá X. Vậy có đúng bằng phần nguyên của căn bậc hai của X.
Số lượng cần tìm bằng số lượng từ 1 tới R trừ đi số lượng từ 1 tới L - 1.
Dùng isqrt trong thư viện math để lấy phần nguyên của căn bậc hai. Tính bằng số thực, ví dụ r ** 0.5, sẽ sai khi số quá lớn.
''', ['1 10', '20 80', '26 30'], lambda r: ' '.join(map(str, sorted((r.randint(1, 150), r.randint(1, 150))))), lambda t: (lambda l, r: sum(l <= i * i <= r for i in range(1, r + 1)))(*map(int, t.split())),
    an=[('1 1', 'Đoạn chỉ có số 1.'), ('49 49', 'Đoạn chỉ có một số chính phương.')],
    lon=[('1 1000000000000000000', 'Đoạn dài nhất.'), ('999999998000000002 999999999999999999', 'Hai đầu nằm sát hai số chính phương.'), ('999999998000000001 1000000000000000000', 'Hai đầu đều là số chính phương.')],
    ngoai=('X',))


def _bd2(t):
    so, dang = [], ''
    for c in t.strip() + 'x':
        if '0' <= c <= '9':
            dang += c
        elif dang:
            so.append(int(dang))
            dang = ''
    return max((x for x in so if x and str(x) == str(x)[::-1]), default=-1)


def _bd(r):
    return ''.join(r.choice(['a', 'Xz', '1', '22', '121', '0', '00', '7', '45', '010', 'b']) for _ in range(r.randint(1, 10)))


bai('hy2526-c', 5, 'Tách số trong chuỗi, so sánh số rất lớn', '''
Trên một tấm bia đá có khắc dòng ký tự S gồm các chữ cái không dấu và chữ số. Mỗi nhóm chữ số đứng liền nhau, không có chữ cái xen giữa, tạo thành một số. Các chữ số 0 ở đầu mỗi số được bỏ đi, ví dụ 0121 là số 121.
Số đối xứng là số viết ngược lại vẫn được chính nó, ví dụ 7, 44 và 121.
Hãy tìm số đối xứng lớn nhất trong các số trên bia, không tính số 0. Nếu không có số nào thì in -1.
Vào: một dòng là S.
Ra: số đối xứng lớn nhất, hoặc -1. Kết quả không dài quá 2500 chữ số.
Giới hạn: S có từ 1 tới 100000 ký tự.
''', '''
s = input()
# Thay mỗi chữ cái bằng một dấu cách để tách các số ra
tach = ''.join(c if c.isdigit() else ' ' for c in s)
lon = ''
for so in tach.split():
    so = so.lstrip('0')
    # Số nào dài hơn thì lớn hơn, dài bằng nhau thì so sánh từng chữ số
    if so == so[::-1] and (len(so), so) > (len(lon), lon):
        lon = so
if lon:
    print(lon)
else:
    print(-1)
''', '''
Trước hết cần tách được các số. Một cách gọn là thay mọi chữ cái bằng dấu cách rồi dùng split.
Với mỗi số, bỏ các chữ số 0 ở đầu bằng lstrip('0'), sau đó so sánh với chính nó viết ngược lại. Phải bỏ số 0 trước rồi mới kiểm tra, vì 0110 không đối xứng theo cách viết nhưng 110 mới là số thật.
Một số có thể dài hàng nghìn chữ số, đổi sang kiểu int sẽ chậm hoặc bị báo lỗi. Hãy giữ nguyên dạng chuỗi.
Hai số đã bỏ chữ số 0 ở đầu thì số nào nhiều chữ số hơn là số lớn hơn. Nếu bằng nhau về số chữ số thì so sánh hai chuỗi cho kết quả đúng như so sánh hai số.
''', ['ab0121cd99x45', 'bia7da5', 'xichdang10'], _bd, _bd2,
    an=[('a', 'Không có chữ số nào.'), ('000', 'Chỉ có số 0 nên không tính.'), ('9a11', 'Số dài hơn thì lớn hơn.'), ('x0110', 'Bỏ chữ số 0 ở đầu rồi mới xét đối xứng.')],
    lon=[([S(3, 100000, 'abcXYZ0123456789')], 'S dài nhất.'), ([S(4, 50000, 'ab12'), X(1250, '9'), '8', X(1249, '9'), 'k', X(1250, '7'), X(1250, '7'), S(5, 47499, 'xyz')], 'Có số dài hàng nghìn chữ số.')])


def _pl(r):
    n = r.randint(1, 5)
    return f"{n} {r.randint(1, 20)} {r.randint(1, n)} {r.randint(1, 12)}\n{' '.join(str(r.randint(1, 15)) for _ in range(n))}"


def _pl2(t):
    (_, m, k, c), a = dong(t)
    ngay = 0
    while sum(sorted((max(0, x + ngay - c) for x in a), reverse=True)[:k]) < m:
        ngay += 1
    return ngay


bai('hy2526-d', 5, 'Chọn cây cao nhất và tính ngược số ngày', '''
Một khu rừng có N cây phi lao, hôm nay cây thứ i cao A_i cm. Sau mỗi ngày, mọi cây đều cao thêm 1 cm.
Khi cắt một cây, người ta phải để lại phần gốc cao C cm và lấy phần gỗ còn lại phía trên. Chỉ được cắt cây cao hơn C cm, và chỉ được cắt nhiều nhất K cây, tất cả trong cùng một ngày.
Cần lấy được tổng cộng ít nhất M cm gỗ. Hỏi phải chờ ít nhất bao nhiêu ngày? Nếu cắt ngay hôm nay đã đủ thì in 0.
Vào: dòng đầu là N, M, K, C; dòng hai gồm N số A_i.
Ra: số ngày ít nhất.
Giới hạn: 1 ≤ K ≤ N ≤ 100000, 1 ≤ M, C ≤ 10^18, 1 ≤ A_i ≤ 10^12.
''', '''
n, m, k, c = map(int, input().split())
a = sorted(map(int, input().split()), reverse=True)
# Chờ m + c ngày thì cắt một cây cũng đủ gỗ
it_nhat = m + c
tong = 0
for j in range(1, k + 1):
    # Cắt đúng j cây cao nhất: tong + j * ngay - j * c phải từ m trở lên
    tong += a[j - 1]
    con_thieu = m + j * c - tong
    ngay = max(0, (con_thieu + j - 1) // j)
    it_nhat = min(it_nhat, ngay)
print(it_nhat)
''', '''
Mọi cây cao thêm như nhau nên cây nào cao hơn thì luôn cao hơn. Vì vậy nên cắt các cây cao nhất: sắp xếp chiều cao giảm dần.
Giả sử cắt đúng J cây cao nhất sau D ngày. Lượng gỗ bằng tổng chiều cao ban đầu của J cây, cộng thêm J × D, trừ đi J × C. Lượng gỗ này phải từ M trở lên.
Từ đó tính ngược được D nhỏ nhất: lấy M + J × C trừ tổng chiều cao, chia cho J rồi làm tròn lên. Nếu kết quả âm thì D bằng 0.
Thử mọi J từ 1 tới K rồi lấy D nhỏ nhất. Nếu trong J cây có cây chưa cao hơn C thì công thức tính thiếu gỗ, nhưng khi đó cách cắt ít cây hơn cho kết quả đúng và tốt hơn, nên đáp án nhỏ nhất vẫn đúng.
''', ['4 12 2 5\n6 9 2 8', '3 5 2 4\n10 4 1', '2 9 2 3\n3 3'], _pl, _pl2,
    an=[('1 1 1 1\n1', 'Chỉ có một cây.'), ('4 6 3 10\n12 1 1 1', 'Chỉ nên cắt cây cao nhất.')],
    lon=[(['100000 1000000000000000000 100000 1000000000000000000\n', R(3, 100000, 1, 1000000000000)], 'Mọi số đều lớn nhất.'), (['100000 5000000000000000 30000 500000000000\n', R(4, 99999, 1, 1000000000000), ' 1000000000000'], 'Chỉ một phần số cây cao hơn C.'), (['100000 1000000000000 1 1000000000000\n', X(100000, '1000000000000', ' ')], 'Chỉ được cắt một cây.')],
    ngoai=('J', 'D'))


def _ms(r):
    l = r.randint(1, 200)
    return f'{l} {l + r.randint(0, 40)}'


def _ms2(t):
    l, r = map(int, t.split())
    ra = []
    for x in range(l, r + 1):
        u = [p for p in range(2, x + 1) if x % p == 0 and all(p % d for d in range(2, p))]
        if len(u) == 3 and u[0] * u[1] * u[2] == x:
            ra.append(x)
    return f'{len(ra)} {ra[0]}' if ra else 0


bai('hy2526-e', 5, 'Sàng nguyên tố trên một đoạn', '''
Kho hàng đánh mã số cho các kiện hàng từ L tới R. Mã số được gọi là mã số đẹp nếu nó là tích của đúng ba số nguyên tố khác nhau. Ví dụ 30 = 2 × 3 × 5 là mã số đẹp, còn 50 = 2 × 5 × 5 và 24 = 2 × 2 × 2 × 3 thì không.
Hãy đếm các mã số đẹp từ L tới R và tìm mã số đẹp nhỏ nhất trong đoạn này.
Vào: một dòng gồm hai số L và R.
Ra: số lượng mã số đẹp và mã số đẹp nhỏ nhất. Nếu không có mã số đẹp nào thì chỉ in số 0.
Giới hạn: 1 ≤ L ≤ R ≤ 10^12, R - L ≤ 40000.
''', '''
from math import isqrt


def so_nguyen_to(m):
    """Danh sách các số nguyên tố không vượt quá m."""
    la = bytearray([1]) * (m + 1)
    la[:2] = bytes(min(2, m + 1))
    for p in range(2, isqrt(m) + 1):
        # Gạch bỏ mọi bội của p, từ p nhân p trở đi
        la[p * p::p] = bytes((m - p * p) // p + 1)
    return [p for p in range(m + 1) if la[p]]


def tim(l, r):
    con = list(range(l, r + 1))
    dem = [0] * len(con)
    for p in so_nguyen_to(isqrt(r)):
        for i in range(-l % p, len(con), p):
            con[i] //= p
            dem[i] += 1
            if con[i] % p == 0:
                # Số nguyên tố p xuất hiện hai lần nên không thể là mã số đẹp
                dem[i] = 10
    # Phần còn lại lớn hơn 1 là một số nguyên tố
    return [l + i for i in range(len(con)) if dem[i] + (con[i] > 1) == 3]


l, r = map(int, input().split())
dep = tim(l, r)
if dep:
    print(len(dep), dep[0])
else:
    print(0)
''', '''
Đoạn từ L tới R có nhiều nhất khoảng 40 nghìn số, nhưng mỗi số có thể tới 10^12. Phân tích riêng từng số thì phải thử tới một triệu ước cho mỗi số, quá chậm.
Hãy làm ngược lại: với mỗi số nguyên tố P, tìm ngay các bội của nó trong đoạn. Bội đầu tiên không nhỏ hơn L nằm cách L đúng (-L) % P đơn vị, các bội sau cách nhau P đơn vị.
Một số không vượt quá 10^12 có nhiều nhất một thừa số nguyên tố lớn hơn 10^6. Vì vậy chỉ cần các số nguyên tố P có bình phương không vượt quá R, tìm bằng sàng.
Với mỗi bội, chia nó cho P và tăng số đếm. Nếu chia xong vẫn còn chia hết cho P thì P xuất hiện hai lần, loại số này. Sau cùng, phần còn lại lớn hơn 1 là thêm một số nguyên tố.
''', ['20 52', '1 20', '100 110'], _ms, _ms2,
    an=[('1 1', 'Đoạn chỉ có số 1.'), ('30 30', 'Đoạn chỉ có một số và là mã số đẹp.'), ('60 60', '60 = 2 × 2 × 3 × 5 không phải mã số đẹp.')],
    lon=[('999999960000 1000000000000', 'Các số lớn nhất.'), ('1 40001', 'Đoạn bắt đầu từ 1.'), ('988939464550 988939464560', 'Có tích của ba số nguyên tố gần 10 nghìn.')],
    ngoai=('P',))
