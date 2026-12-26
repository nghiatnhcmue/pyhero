"""HSG lớp 9 Hà Nội 2022-2023. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import A, D, L, P, R, W, bai, bo_de, dong, so

bo_de('hn2223', 'HSG lớp 9 Hà Nội 2022-2023', 'tinh', 2022, 150, [('Thời gian', 5), ('Mật mã', 5), ('Trạm phát sóng', 4), ('Triển lãm', 3), ('Dãy đẹp', 3)])


# ---------------------------------------------------------------- Thời gian
def _tg2(t):
    ra = []
    for phut in so(t)[1:]:
        gio, le = 8, 0
        for _ in range(phut):
            le += 1
            if le == 60:
                gio, le = gio + 1, 0
        ra.append(f'{gio:02}:{le:02}')
    return ra


bai('hn2223-a', 4, 'Đổi phút ra giờ và phút', '''
Cuộc thi lập trình trực tuyến bắt đầu lúc 8 giờ sáng. Có N bạn dự thi, bạn thứ i làm bài trong T_i phút.
Hãy in thời điểm nộp bài của từng bạn theo dạng giờ:phút, giờ và phút luôn viết đủ hai chữ số. Ví dụ bạn làm bài trong 65 phút nộp bài lúc 09:05.
Vào: dòng đầu là N; dòng hai gồm N số T_i.
Ra: N dòng, dòng thứ i là thời điểm nộp bài của bạn thứ i.
Giới hạn: 1 ≤ N ≤ 400, 1 ≤ T_i ≤ 900.
''', '''
def hai_chu_so(x):
    """Viết x đủ hai chữ số."""
    if x < 10:
        return '0' + str(x)
    return str(x)


n = int(input())
t = list(map(int, input().split()))
for phut in t:
    gio = 8 + phut // 60
    le = phut % 60
    print(hai_chu_so(gio) + ':' + hai_chu_so(le))
''', '''
Mỗi giờ có 60 phút. Chia T_i cho 60: phần nguyên là số giờ đã qua, số dư là số phút lẻ.
Cộng số giờ đã qua với 8 giờ để có giờ nộp bài.
Số có một chữ số phải viết thêm chữ số 0 ở trước. Hãy kiểm tra cả giờ lẫn phút, vì từ 10 giờ trở đi thì giờ đã đủ hai chữ số.
''', ['3\n65 150 5', '2\n60 119'], lambda r: f"{(n := r.randint(1, 5))}\n{' '.join(str(r.randint(1, 900)) for _ in range(n))}", _tg2,
    an=[('1\n600', 'Chỉ có một bạn dự thi.'), ('2\n1 900', 'Thời gian ngắn nhất và dài nhất.'), ('4\n59 60 61 120', 'Các mốc tròn giờ.')],
    lon=[(['400\n', R(3, 400, 1, 900)], 'Nhiều bạn dự thi nhất.')])


# ---------------------------------------------------------------- Mật mã
def _mm(r):
    return ''.join(r.choice(['0', '1', '2', '7', '00', '12', 'a', 'x', 'bc']) for _ in range(r.randint(1, 9)))


def _mm2(t):
    co, nay = set(), ''
    for c in t.strip() + 'z':
        if c in '0123456789':
            nay += c
        elif nay:
            while len(nay) > 1 and nay[0] == '0':
                nay = nay[1:]
            co.add(nay)
            nay = ''
    return len(co)


bai('hn2223-b', 4, 'Tách số trong chuỗi, bỏ số trùng', '''
Bạn Mai nhận được một mật mã là chuỗi S gồm chữ số và chữ cái thường viết liền nhau. Mỗi nhóm chữ số đứng liền nhau, dài hết mức có thể, tạo thành một số. Các chữ số 0 ở đầu số không có nghĩa, ví dụ 007 và 7 là cùng một số.
Hãy đếm xem trong S có bao nhiêu số khác nhau.
Vào: một dòng là chuỗi S.
Ra: số lượng số khác nhau.
Giới hạn: S có từ 1 tới 10000 ký tự. Mỗi số trong S có không quá 18 chữ số.
''', '''
s = input()
# Thay chữ cái bằng dấu cách rồi tách
chu = ''
for c in s:
    if c.isdigit():
        chu += c
    else:
        chu += ' '
khac = set()
for x in chu.split():
    khac.add(int(x))
print(len(khac))
''', '''
Việc đầu tiên là tách được các số. Một cách làm gọn: thay mỗi chữ cái bằng một dấu cách, sau đó dùng split().
Hai nhóm chữ số viết khác nhau vẫn có thể là cùng một số, ví dụ 007 và 7. Hãy đổi mỗi nhóm thành số nguyên rồi mới so sánh.
Cho các số vào một tập hợp (set), số trùng nhau chỉ được giữ một lần. Đáp án là số phần tử của tập hợp.
''', ['ab12c7d012x7', 'tinhoc', '0a00b5'], _mm, _mm2,
    an=[('a', 'Không có số nào.'), ('123456789012345678', 'Cả chuỗi là một số.'), ('9z09z009', 'Cùng một số viết theo ba cách.')],
    lon=[([W(3, 5000, '1a|2b|7c|0d|9x|5y|8z|3k', '')], 'Chuỗi dài nhất, số ngắn.'), ([W(4, 400, 'a12|b7|c305|x99|m4|k12|h000|t81|q2026', '')], 'Có nhiều số trùng nhau.')])


# ---------------------------------------------------------------- Trạm phát sóng
def _tp(r):
    n = r.randint(1, 6)
    a = r.sample([*range(1, 12), *range(999990, 1000001), 500000, 499999, 250000], n)
    return f"{n} {r.randint(1, 4)}\n{' '.join(map(str, a))}"


def _tp2(t):
    (n, k), a = dong(t)
    a.sort()
    a += [x + 10 ** 6 for x in a]
    # Bỏ đi k khoảng trống bất kỳ trên vòng tròn, đoạn dài nhất còn lại quyết định bán kính
    from itertools import combinations
    if k >= n:
        return 0
    tot = 10 ** 6
    for cat in combinations(range(n), k):
        cat = [*cat, cat[0] + n]
        tot = min(tot, max((a[y - 1] - a[x] + 1) // 2 for x, y in zip(cat, cat[1:])))
    return tot


bai('hn2223-c', 5, 'Tìm kiếm nhị phân theo đáp án trên vòng tròn', '''
Quanh một hồ nước tròn có 10^6 cột mốc cách đều nhau, đánh số từ 1 tới 10^6, cột mốc 10^6 đứng cạnh cột mốc 1. Hai cột mốc cạnh nhau cách nhau 1 đơn vị, khoảng cách tính theo đường vòng quanh hồ, theo chiều ngắn hơn.
Có N ngôi nhà ở N cột mốc khác nhau. Người ta dựng K trạm phát sóng tại các cột mốc tùy ý, mọi trạm có cùng bán kính R là số nguyên từ 0 trở lên. Ngôi nhà có sóng nếu cách một trạm nào đó không quá R.
Tìm R nhỏ nhất để có cách dựng trạm sao cho nhà nào cũng có sóng.
Vào: dòng đầu là N và K; dòng hai gồm N số khác nhau là cột mốc của các ngôi nhà.
Ra: bán kính R nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 250, 1 ≤ K ≤ 250, cột mốc của các ngôi nhà từ 1 tới 10^6.
''', '''
def du_tram(r):
    """Với bán kính r, k trạm có phủ được hết các nhà không."""
    for dau in range(n):
        # Trạm đầu tiên phủ từ nhà dau trở đi
        so = 1
        het = a[dau] + 2 * r
        for i in range(dau + 1, dau + n):
            if a[i] > het:
                so += 1
                het = a[i] + 2 * r
        if so <= k:
            return True
    return False


n, k = map(int, input().split())
nha = sorted(map(int, input().split()))
# Viết tiếp thêm một vòng để không phải xử lý chỗ nối
a = nha + [x + 10 ** 6 for x in nha]
thap, cao = 0, 500000
while thap < cao:
    giua = (thap + cao) // 2
    if du_tram(giua):
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Bán kính càng lớn thì càng dễ phủ hết. Vì vậy có thể tìm R bằng tìm kiếm nhị phân, chỉ cần kiểm tra được một giá trị R có đủ hay không.
Trạm có bán kính R phủ một đoạn dài 2 × R. Nếu các nhà nằm trên đường thẳng thì tham lam: đoạn đầu tiên bắt đầu đúng tại nhà đầu tiên, nhà nào chưa được phủ thì mở đoạn mới bắt đầu tại nhà đó.
Trên vòng tròn thì chưa biết nên bắt đầu từ nhà nào. Có N nhà nên thử lần lượt từng nhà làm điểm bắt đầu.
Viết danh sách nhà thêm một lần nữa, mỗi số cộng thêm 10^6. Khi đó một vòng bắt đầu từ nhà bất kỳ là N số đứng liền nhau trong danh sách dài.
''', ['4 2\n10 999995 300 320', '3 1\n1 500001 250000', '2 2\n5 9'], _tp, _tp2,
    an=[('1 1\n1000000', 'Chỉ có một nhà.'), ('2 1\n1 1000000', 'Hai nhà ở hai bên cột mốc số 1.'), ('4 2\n1 2 500001 500002', 'Hai cụm nhà đối diện nhau.')],
    lon=[(['250 20\n', D(3, 250, 1, 1000000)], 'N lớn nhất.'), (['250 250\n', D(4, 250, 1, 1000000)], 'Số trạm bằng số nhà.'), (['250 125\n', A(250, 1, 4000)], 'Các nhà cách đều nhau.')])


# ---------------------------------------------------------------- Triển lãm
def _tl(r):
    n = r.randint(1, 7)
    return '\n'.join([str(n), *(f'{r.randint(1, 30)} {r.randint(1, 9)}' for _ in range(n))])


def _tl2(t):
    _, *tranh = dong(t)
    tot = 0
    for m in range(1, 1 << len(tranh)):
        chon = [x for i, x in enumerate(tranh) if m >> i & 1]
        tot = max(tot, sum(b for _, b in chon) - max(chon)[0] + min(chon)[0])
    return tot


bai('hn2223-d', 5, 'Sắp xếp và tổng cộng dồn', '''
Phòng tranh có N bức tranh, bức thứ i có kích thước A_i và giá trị B_i.
Cần chọn một hoặc nhiều bức để triển lãm. Độ hấp dẫn của cuộc triển lãm bằng tổng giá trị các bức được chọn trừ đi độ chênh lệch giữa kích thước lớn nhất và kích thước nhỏ nhất trong các bức đó.
Tính độ hấp dẫn lớn nhất.
Vào: dòng đầu là N; N dòng tiếp theo, mỗi dòng gồm hai số A_i và B_i.
Ra: độ hấp dẫn lớn nhất.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ A_i ≤ 10^15, 1 ≤ B_i ≤ 10^9.
''', '''
import sys

doc = sys.stdin.readline
n = int(doc())
tranh = []
for _ in range(n):
    a, b = map(int, doc().split())
    tranh.append((a, b))
tranh.sort()
tot = 0
# mo: giá trị lớn nhất của A_i trừ tổng giá trị các bức đứng trước bức i
mo = -10 ** 18
tong = 0
for a, b in tranh:
    mo = max(mo, a - tong)
    tong += b
    tot = max(tot, tong - a + mo)
print(tot)
''', '''
Sắp xếp các bức tranh theo kích thước. Khi đã chọn bức nhỏ nhất i và bức lớn nhất j thì nên chọn luôn mọi bức nằm giữa, vì chúng chỉ làm tăng tổng giá trị.
Vậy cần tìm hai vị trí i ≤ j sao cho tổng giá trị từ i tới j trừ đi A_j - A_i là lớn nhất.
Gọi C_j là tổng giá trị của j bức đầu tiên. Biểu thức trên bằng (C_j - A_j) + (A_i - C_{i-1}): một phần chỉ phụ thuộc j, phần kia chỉ phụ thuộc i.
Duyệt j từ trái sang phải, luôn giữ giá trị lớn nhất của A_i - C_{i-1} với các i đã đi qua. Mỗi bức chỉ xét một lần.
''', ['4\n10 5\n13 4\n30 2\n14 6', '2\n1 3\n100 8'], _tl, _tl2,
    an=[('1\n1000000000000000 1', 'Chỉ có một bức tranh.'), ('3\n5 2\n5 2\n5 2', 'Các bức có cùng kích thước.'), ('2\n1 4\n5 4', 'Chọn một bức hay cả hai đều như nhau.')],
    lon=[(['50000\n', L(3, 50000, [1, 1000000000000000], [1, 1000000000])], 'N lớn nhất, kích thước chênh lệch nhiều.'), (['50000\n', L(4, 50000, [1, 10000000], [1, 1000])], 'Các kích thước gần nhau.'), (['50000\n', L(5, 50000, [999999000000000, 1000000000000000], [999999999, 1000000000])], 'Nên chọn tất cả các bức.')],
    ngoai=('C',))


# ---------------------------------------------------------------- Dãy đẹp
def _dp(r):
    n = r.randint(1, 8)
    a = r.sample(range(1, n + 1), n) if r.random() < .5 else [r.randint(1, n) for _ in range(n)]
    return f"{n}\n{' '.join(map(str, a))}"


def _dp2(t):
    n, *a = so(t)
    return sum(sorted(a[i:j]) == list(range(min(a[i:j]), min(a[i:j]) + j - i)) for i in range(n) for j in range(i + 1, n + 1))


bai('hn2223-e', 5, 'Duyệt đoạn con, cập nhật số lớn nhất và nhỏ nhất', '''
Cho dãy gồm N số nguyên dương A_1, A_2, ..., A_N. Một đoạn gồm các số đứng liền nhau của dãy được gọi là đẹp nếu sau khi xếp tăng dần, các số trong đoạn là những số nguyên liên tiếp. Ví dụ đoạn 4 2 3 là đoạn đẹp vì xếp lại thành 2 3 4, còn đoạn 2 5 3 và đoạn 2 2 3 thì không.
Đoạn chỉ gồm một số luôn là đoạn đẹp. Hãy đếm số đoạn đẹp của dãy.
Vào: dòng đầu là N; dòng hai gồm N số của dãy.
Ra: số lượng đoạn đẹp.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ A_i ≤ N.
''', '''
def dem_doan(dau):
    """Số đoạn đẹp bắt đầu tại vị trí dau."""
    da_co = set()
    nho = lon = a[dau]
    dem = 0
    for i in range(dau, n):
        x = a[i]
        if x in da_co:
            break
        da_co.add(x)
        if x < nho:
            nho = x
        elif x > lon:
            lon = x
        if lon - nho == i - dau:
            dem += 1
    return dem


n = int(input())
a = list(map(int, input().split()))
print(sum(dem_doan(dau) for dau in range(n)))
''', '''
Nếu cắt từng đoạn ra rồi sắp xếp thì có khoảng 500 nghìn đoạn, quá chậm. Hãy tìm dấu hiệu nhận ra đoạn đẹp mà không cần sắp xếp.
Đoạn đẹp không có hai số bằng nhau. Khi các số đôi một khác nhau, chúng là các số nguyên liên tiếp đúng khi số lớn nhất trừ số nhỏ nhất bằng độ dài đoạn trừ 1.
Cố định vị trí đầu rồi kéo dài đoạn sang phải từng số một. Mỗi lần chỉ cần cập nhật số nhỏ nhất, số lớn nhất và tập hợp các số đã gặp.
Gặp số đã có thì dừng ngay, vì mọi đoạn dài hơn đều có hai số bằng nhau.
''', ['5\n4 2 3 1 1', '3\n1 3 1'], _dp, _dp2,
    an=[('1\n1', 'Dãy chỉ có một số.'), ('4\n2 2 2 2', 'Mọi số đều bằng nhau.')],
    lon=[(['1000\n', P(3, 1000)], 'N lớn nhất, các số khác nhau.'), (['1000\n', A(1000, 1000, -1)], 'Đoạn nào cũng đẹp.'), (['1000\n', R(4, 1000, 1, 1000)], 'Dãy ngẫu nhiên, có số trùng nhau.')])
