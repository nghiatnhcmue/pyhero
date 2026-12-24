"""Tin học trẻ Hà Nội 2021-2022, vòng sơ khảo, bảng B. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import R, W, X, bai, bo_de, so

bo_de('tht22hnskb', 'Tin học trẻ 2022 Hà Nội, vòng sơ khảo, bảng B', 'tre', 2022, 90, [('Hỗn số', 100), ('Tìm số', 100), ('Chia mảng', 100)])


# ---------------------------------------------------------------- Hỗn số
def _hs(r):
    while True:
        a = [r.randint(-7, 7) for _ in range(3)]
        if any(a):
            return ' '.join(map(str, a))


def _hs2(t):
    x = so(t)
    tot = None
    for i in range(3):
        for j in range(3):
            k = 3 - i - j
            if i != j and x[k]:
                tu, mau = x[i] * x[k] + x[j], x[k]
                if mau < 0:
                    tu, mau = -tu, -mau
                if tot is None or tu * tot[1] > tot[0] * mau:
                    tot = tu, mau
    tu, mau = tot
    a, b = abs(tu), mau
    while b:
        a, b = b, a % b
    return f'{tu // a} {mau // a}'


bai('tht22hnskb-a', 5, 'So sánh phân số chính xác', '''
Cho ba số nguyên. Hãy xếp cả ba số vào ba chỗ trống của biểu thức A + B : C, mỗi chỗ một số, trong đó C phải khác 0.
Tìm cách xếp để biểu thức có giá trị lớn nhất. In giá trị đó dưới dạng phân số tối giản có mẫu số lớn hơn 0. Nếu giá trị là số nguyên thì mẫu số bằng 1.
Vào: một dòng gồm ba số nguyên X, Y, Z, trong đó có ít nhất một số khác 0.
Ra: hai số là tử số và mẫu số của phân số tối giản.
Giới hạn: -10^9 ≤ X, Y, Z ≤ 10^9.
''', '''
from fractions import Fraction
from itertools import permutations

x, y, z = map(int, input().split())
cach = [a + Fraction(b, c) for a, b, c in permutations([x, y, z]) if c != 0]
tot = max(cach)
print(tot.numerator, tot.denominator)
''', '''
Chỉ có 6 cách xếp ba số vào ba chỗ, hãy thử hết. Bỏ qua các cách có C bằng 0.
Đừng so sánh bằng số thực: hai giá trị rất gần nhau có thể bị làm tròn thành bằng nhau.
A + B : C bằng phân số có tử là A × C + B và mẫu là C. Khi C nhỏ hơn 0 thì đổi dấu cả tử lẫn mẫu.
Kiểu Fraction trong thư viện fractions giữ phân số chính xác, tự rút gọn và so sánh được như số bình thường. Tử số và mẫu số nằm ở numerator và denominator.
''', ['3 2 5', '-4 0 3', '6 6 6'], _hs, _hs2,
    an=[('0 0 -1', 'Chỉ có một số khác 0.'), ('1 -1 -1', 'Mẫu số nhỏ hơn 0.')],
    lon=[('1000000000 999999999 999999998', 'Các giá trị rất gần nhau.'), ('-1000000000 -1000000000 1000000000', 'Hai số nhỏ nhất và một số lớn nhất.'), ('999999999 1000000000 -1000000000', 'Số lớn và số nhỏ xen lẫn.'), ('7 1000000000 1000000000', 'Hai số lớn nhất.')],
    ngoai=('A', 'B', 'C'))


# ---------------------------------------------------------------- Tìm số
def _ts2(t):
    x, n = so(t)
    vuong = {i * i for i in range(1, 1001)}
    return sum(x * y in vuong for y in range(1, n + 1))


bai('tht22hnskb-b', 5, 'Phân tích ra thừa số nguyên tố', '''
Số chính phương là bình phương của một số nguyên, ví dụ 36 = 6 × 6.
Cho hai số X và N. Hãy đếm xem có bao nhiêu số nguyên dương Y không vượt quá N sao cho tích X × Y là số chính phương.
Vào: một dòng gồm hai số X và N.
Ra: số lượng số Y.
Giới hạn: 1 ≤ X ≤ 10^9, 1 ≤ N ≤ 10^18.
''', '''
from math import isqrt

x, n = map(int, input().split())
# Bỏ dần các ước là bình phương để x chỉ còn các thừa số nguyên tố khác nhau
d = 2
while d * d <= x:
    while x % (d * d) == 0:
        x //= d * d
    d += 1
print(isqrt(n // x))
''', '''
Một số là số chính phương khi trong phân tích ra thừa số nguyên tố, thừa số nào cũng xuất hiện một số chẵn lần.
Nếu một thừa số xuất hiện hai lần trong X thì bỏ cả hai đi không ảnh hưởng gì. Làm hết như vậy, X còn lại F là tích của các thừa số nguyên tố khác nhau.
Muốn F × Y là số chính phương thì Y phải bù đủ từng thừa số của F, nghĩa là Y = F × K × K với K là số nguyên dương.
Điều kiện F × K × K ≤ N cho biết K × K ≤ N : F. Vậy đáp án là phần nguyên của căn bậc hai của N // F, tính bằng isqrt để không bị sai với số lớn.
''', ['12 30', '7 6', '1 10'], lambda r: f'{r.randint(1, 60)} {r.randint(1, 200)}', _ts2,
    an=[('1 1', 'Hai số nhỏ nhất.'), ('36 100', 'X đã là số chính phương.')],
    lon=[('1000000000 1000000000000000000', 'Hai số lớn nhất.'), ('999999937 1000000000000000000', 'X là số nguyên tố lớn.'), ('999950884 999999999999999999', 'X là bình phương của 31622.'), ('735134400 900000000000000000', 'X có nhiều thừa số nguyên tố.')],
    ngoai=('F', 'K', 'Y'))


# ---------------------------------------------------------------- Chia mảng
def _cm(r):
    n = r.randint(1, 9)
    return f"{n}\n{' '.join(str(r.choice([-2, -1, 0, 1, 1, 2])) for _ in range(n))}"


def _cm2(t):
    n, *a = so(t)
    return sum(any(sum(a[l:x + 1]) == 0 == sum(a[x:r + 1]) for x in range(l, r + 1)) for l in range(n) for r in range(l, n))


bai('tht22hnskb-c', 5, 'Tổng cộng dồn và tập hợp', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N. Một đoạn từ vị trí L tới vị trí R được gọi là cân bằng nếu có một vị trí M trong đoạn sao cho tổng các số từ L tới M bằng 0 và tổng các số từ M tới R cũng bằng 0. Số ở vị trí M được tính vào cả hai tổng.
Hãy đếm số đoạn cân bằng.
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: số đoạn cân bằng.
Giới hạn: 1 ≤ N ≤ 1000, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
cong = [0]
for x in a:
    cong.append(cong[-1] + x)


def dem_doan(truoc):
    """Số đoạn cân bằng bắt đầu ngay sau vị trí truoc."""
    dich = set()
    dem = 0
    for r in range(truoc + 1, n + 1):
        # Vị trí r có thể làm điểm chia
        if cong[r] == cong[truoc]:
            dich.add(cong[r - 1])
        if cong[r] in dich:
            dem += 1
    return dem


print(sum(dem_doan(truoc) for truoc in range(n)))
''', '''
Gọi C_i là tổng của i số đầu tiên. Tổng các số từ L tới M bằng 0 đúng khi C_M = C_{L-1}. Tổng các số từ M tới R bằng 0 đúng khi C_R = C_{M-1}.
Thử mọi bộ ba L, M, R thì có hơn trăm triệu trường hợp, quá chậm.
Cố định L rồi cho R chạy dần sang phải. Mỗi khi gặp vị trí M có C_M = C_{L-1}, hãy ghi nhớ giá trị C_{M-1} vào một tập hợp.
Đoạn kết thúc tại R là cân bằng nếu C_R đã có trong tập hợp. Mỗi cặp L, R chỉ cần vài phép tính.
''', ['5\n2 -2 2 0 1', '3\n1 1 1'], _cm, _cm2,
    an=[('1\n0', 'Một số 0 là đoạn cân bằng.'), ('3\n1000000000 -1000000000 1000000000', 'Các số rất lớn.')],
    lon=[(['1000\n', X(1000, '0', ' ')], 'Đoạn nào cũng cân bằng.'), (['1000\n', W(3, 1000, '1|-1')], 'Các số 1 và -1 xen kẽ ngẫu nhiên.'), (['1000\n', R(4, 1000, -9, 9)], 'Các số nhỏ ngẫu nhiên.')],
    ngoai=('C', 'L', 'M', 'R'))
