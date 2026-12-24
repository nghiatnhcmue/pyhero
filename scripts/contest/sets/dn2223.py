"""HSG lớp 9 Đà Nẵng 2022-2023. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from itertools import permutations

from kit import S, X, bai, bo_de

bo_de('dn2223', 'HSG lớp 9 Đà Nẵng 2022-2023', 'tinh', 2022, 150, [('Ước thực sự', 5), ('Đếm ký tự', 5), ('Số nguyên tố đối xứng', 5), ('Tổng các hoán vị', 5)])


bai('dn2223-a', 4, 'Tìm ước nhỏ nhất để suy ra ước lớn nhất', '''
Số nguyên dương Y là ước thực sự của X nếu X chia hết cho Y và Y nhỏ hơn X. Ví dụ các ước thực sự của 10 là 1, 2 và 5.
Cho số X, hãy tìm ước thực sự lớn nhất của X.
Vào: một dòng là số X.
Ra: ước thực sự lớn nhất của X.
Giới hạn: 2 ≤ X ≤ 10^12.
''', '''
x = int(input())
# Tìm ước nhỏ nhất lớn hơn 1
i = 2
while i * i <= x and x % i != 0:
    i += 1
if i * i <= x:
    print(x // i)
else:
    print(1)
''', '''
Thử lần lượt các số từ X - 1 trở xuống thì quá chậm khi X lên tới một nghìn tỉ.
Các ước của X đi theo từng cặp: nếu X chia hết cho i thì X // i cũng là ước. Ước i càng nhỏ thì ước đi cùng càng lớn.
Vậy hãy tìm ước nhỏ nhất lớn hơn 1, rồi lấy X chia cho nó.
Nếu X có ước như vậy thì ước nhỏ nhất có bình phương không vượt quá X, nên chỉ cần thử các số i có i × i không vượt quá X. Không tìm thấy thì X là số nguyên tố, ước thực sự duy nhất là 1.
''', ['10', '49', '13'], lambda r: str(r.randint(2, 400)), lambda t: max(y for y in range(1, int(t)) if int(t) % y == 0),
    an=[('2', 'Số nhỏ nhất.'), ('4', 'Bình phương của 2.')],
    lon=[('1000000000000', 'Số lớn nhất.'), ('999999999989', 'Số nguyên tố rất lớn.'), ('999966000289', 'Bình phương của một số nguyên tố lớn.')],
    ngoai=('Y', 'i'))


bai('dn2223-b', 4, 'Đếm số lần xuất hiện của từng ký tự', '''
Cho một dòng chữ S gồm chữ cái không dấu, chữ số và dấu cách. Hãy đếm xem có bao nhiêu ký tự khác nhau xuất hiện từ 2 lần trở lên trong S.
Chữ hoa và chữ thường là hai ký tự khác nhau. Dấu cách cũng được tính là một ký tự.
Vào: một dòng là S.
Ra: số ký tự khác nhau xuất hiện từ 2 lần trở lên.
Giới hạn: S có từ 1 tới 1000 ký tự.
''', '''
s = input()
dem = 0
for c in set(s):
    if s.count(c) >= 2:
        dem += 1
print(dem)
''', '''
Với mỗi ký tự khác nhau trong S, hãy xem nó xuất hiện bao nhiêu lần. Hàm set cho biết S có những ký tự nào, mỗi ký tự chỉ lấy một lần.
Dùng s.count để đếm số lần xuất hiện của từng ký tự.
Đừng duyệt thẳng qua từng vị trí của S rồi cộng, vì một ký tự sẽ bị tính nhiều lần. Python luôn phân biệt chữ hoa với chữ thường nên không cần xử lý thêm.
''', ['Tin hoc tre TP', 'aAbB12', 'hoa hoa'], lambda r: ''.join(r.choice('abABx1 ') for _ in range(r.randint(1, 12))).strip() or 'a',
    lambda t: sum(sorted(t.strip('\n')).count(c) > 1 for c in dict.fromkeys(t.strip('\n'))),
    an=[('Z', 'Chỉ có một ký tự.'), ('a b c', 'Chỉ có dấu cách lặp lại.')],
    lon=[([S(3, 1000, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789')], 'S dài nhất.'), ([X(1000, 'k')], 'Chỉ có một loại ký tự.')])


def _nt2(t):
    x = int(t)
    return sum(str(p) == str(p)[::-1] and all(p % d for d in range(2, p)) for p in range(11, x))


bai('dn2223-c', 5, 'Sinh số đối xứng rồi kiểm tra nguyên tố', '''
Số nguyên tố đối xứng là số nguyên tố mà đọc từ trái sang phải hay từ phải sang trái đều được cùng một số. Ví dụ 131 là số nguyên tố đối xứng.
Cho số X, hãy đếm các số nguyên tố đối xứng lớn hơn 10 và nhỏ hơn X.
Vào: một dòng là số X.
Ra: số lượng số nguyên tố đối xứng tìm được.
Giới hạn: 1 ≤ X ≤ 10^7.
''', '''
def nguyen_to(p):
    i = 2
    while i * i <= p:
        if p % i == 0:
            return False
        i += 1
    return True


x = int(input())
dem = 0
if x > 11:
    # Số 11 là số nguyên tố đối xứng duy nhất có số chữ số chẵn
    dem = 1
# Viết nửa đầu rồi lật ngược lại, chữ số giữa chỉ viết một lần: 13 thành 131
for dau in range(10, 10000):
    so = int(str(dau) + str(dau)[-2::-1])
    if so >= x:
        break
    if nguyen_to(so):
        dem += 1
print(dem)
''', '''
Kiểm tra tất cả các số tới 10 triệu thì rất chậm. Số đối xứng thì ít hơn nhiều, hãy tạo ra chúng trực tiếp.
Một số đối xứng có số chữ số lẻ được xác định bởi nửa đầu của nó, kể cả chữ số giữa. Ví dụ nửa đầu là 13 thì số đối xứng là 131, nửa đầu là 104 thì được 10401.
Các số đối xứng có số chữ số chẵn đều chia hết cho 11, ví dụ 1221 = 11 × 111. Vì vậy trong nhóm này chỉ có 11 là số nguyên tố.
Cho nửa đầu chạy từ 10 trở lên thì số đối xứng tăng dần, gặp số không nhỏ hơn X thì dừng. Với mỗi số, kiểm tra nguyên tố bằng cách thử các ước có bình phương không vượt quá nó.
''', ['150', '11', '1000'], lambda r: str(r.choice([r.randint(1, 200), r.randint(100, 1500)])), _nt2,
    an=[('1', 'Số nhỏ nhất.'), ('12', 'Chỉ có số 11.'), ('131', 'Không tính chính số X.')],
    lon=[('10000000', 'Số lớn nhất.'), ('9989899', 'X là một số nguyên tố đối xứng lớn.')])


def _hv2(t):
    s = t.strip()
    return sum(int(''.join(p)) for p in permutations(s) if len(s) == 1 or p[0] != '0')


def _hv(r):
    while True:
        c = r.sample('0123456789', r.randint(1, 6))
        if c[0] != '0':
            return ''.join(c)


bai('dn2223-d', 5, 'Tính tổng theo từng hàng chữ số', '''
Cho số nguyên dương X, các chữ số của X đều khác nhau. Đổi chỗ các chữ số của X, ta được các hoán vị của X. Một hoán vị phải có đủ số chữ số như X, nên không được bắt đầu bằng chữ số 0.
Hãy tính tổng của tất cả các hoán vị của X, tính cả chính số X.
Ví dụ X = 102 thì các hoán vị là 102, 120, 201, 210, tổng bằng 633.
Vào: một dòng là số X.
Ra: tổng của tất cả các hoán vị.
Giới hạn: 1 ≤ X ≤ 9876543210.
''', '''
from math import factorial


def tong(so_chu_so):
    """Tổng khi xếp các chữ số vào các hàng, kể cả khi chữ số 0 đứng đầu."""
    return tong_chu_so * factorial(so_chu_so - 1) * int('1' * so_chu_so)


x = input()
tong_chu_so = sum(int(c) for c in x)
kq = tong(len(x))
if '0' in x:
    # Bỏ các cách có chữ số 0 đứng đầu: các chữ số còn lại xếp vào các hàng sau
    kq -= tong(len(x) - 1)
print(kq)
''', '''
Số có 10 chữ số thì có hơn 3 triệu hoán vị, tạo ra từng số để cộng thì quá chậm. Hãy xem mỗi chữ số góp bao nhiêu vào tổng.
Gọi N là số chữ số. Cố định một chữ số ở một hàng thì N - 1 chữ số còn lại xếp tùy ý. Vậy mỗi chữ số đứng ở mỗi hàng đúng (N - 1)! lần, tức là tích các số từ 1 tới N - 1.
Cộng tất cả lại, tổng bằng tổng các chữ số × (N - 1)! × 11...1 (gồm N chữ số 1).
Nếu X có chữ số 0 thì phải bỏ các cách xếp có chữ số 0 đứng đầu. Khi đó các chữ số còn lại xếp vào N - 1 hàng sau, tổng của chúng tính theo đúng công thức trên với N - 1 chữ số.
''', ['123', '102', '7'], _hv, _hv2,
    an=[('1', 'Số nhỏ nhất.'), ('10', 'Đổi chỗ thì chữ số 0 đứng đầu.')],
    lon=[('9876543210', 'Đủ cả 10 chữ số.'), ('987654321', 'Chín chữ số, không có chữ số 0.'), ('1234567809', 'Chữ số 0 đứng ở hàng chục.')],
    ngoai=('N',))
