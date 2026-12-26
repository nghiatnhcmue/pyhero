"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2020-2021. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2021. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import A, R, X, bai, bo_de, dong, so

bo_de('vt2021', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2020-2021', 'tinh', 2020, 150, [('Bài toán cổ', 8), ('Hình vuông', 7), ('Đếm số dãy con', 5)])

bai('vt2021-a', 5, 'Lũy thừa lấy số dư', '''
Theo một câu chuyện cổ, nhà vua đặt thóc lên các ô của một bàn cờ rất dài. Các ô đánh số từ 0, ô số 0 có 1 hạt, mỗi ô sau có số hạt gấp đôi ô ngay trước nó. Vậy ô số i có 2^i hạt.
Người quản kho gom hết thóc từ ô số A đến ô số B, kể cả hai ô này, rồi chia đều vào 127 cái bao. Hỏi còn thừa bao nhiêu hạt không chia đều được?
Vào: một dòng gồm hai số A và B.
Ra: số hạt thóc còn thừa.
Giới hạn: 0 ≤ A ≤ B ≤ 10^18.
''', '''
a, b = map(int, input().split())
# Tổng 2^a + ... + 2^b bằng 2^(b + 1) - 2^a
print((pow(2, b + 1, 127) - pow(2, a, 127)) % 127)
''', '''
Tính vài tổng nhỏ: 1 + 2 = 3, 1 + 2 + 4 = 7, 1 + 2 + 4 + 8 = 15. Tổng từ ô 0 đến ô K luôn bằng 2^(K + 1) - 1.
Tổng từ ô A đến ô B bằng tổng từ ô 0 đến ô B trừ đi tổng từ ô 0 đến ô A - 1, rút gọn còn 2^(B + 1) - 2^A.
Không thể tính 2^B khi B lớn tới 10^18 vì số quá dài. Chỉ cần số dư, nên dùng pow(2, K, 127): Python lấy số dư ngay trong lúc nhân nên rất nhanh.
Hiệu của hai số dư có thể âm. Lấy số dư cho 127 thêm một lần nữa thì được kết quả từ 0 đến 126.
''', ['3 5', '0 0', '2 8'], lambda r: f'{(a := r.randint(0, 30))} {a + r.randint(0, 20)}', lambda t: sum(2 ** i for i in range(so(t)[0], so(t)[1] + 1)) % 127,
    an=[('0 6', 'Tổng chia hết cho 127.'), ('6 7', 'Hiệu của hai số dư bị âm.')],
    lon=[('0 1000000000000000000', 'Lấy thóc ở nhiều ô nhất.'), ('1000000000000000000 1000000000000000000', 'Chỉ lấy ô cuối cùng.'), ('123456789012345678 987654321098765432', 'Đoạn bất kỳ.')])


def _hv2(t):
    a = sorted(dong(t)[1], reverse=True)
    for x in a:
        if a.count(x) >= 4:
            return f'{x * x} {a.count(x) // 4}'
    return '0 0'


bai('vt2021-b', 4, 'Đếm số lần xuất hiện', '''
Có N thanh gỗ, thanh thứ i dài A_i xăng-ti-mét. Bạn muốn đóng các khung hình vuông, mỗi cạnh là đúng một thanh gỗ, không được cưa hay nối các thanh.
Hãy tìm diện tích của hình vuông lớn nhất đóng được, và số hình vuông lớn như vậy có thể đóng cùng lúc.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: một dòng gồm diện tích hình vuông lớn nhất và số hình vuông đó. Nếu không đóng được hình vuông nào thì in ra 0 0.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ A_i ≤ 1000.
''', '''
n = int(input())
a = list(map(int, input().split()))
# dem[x]: số thanh gỗ dài x
dem = [0] * 1001
for x in a:
    dem[x] += 1
canh = 1000
while canh > 0 and dem[canh] < 4:
    canh -= 1
print(canh * canh, dem[canh] // 4)
''', '''
Một hình vuông cần bốn thanh dài bằng nhau. Vậy cần biết mỗi độ dài có bao nhiêu thanh.
Độ dài không quá 1000 nên có thể dùng một danh sách gồm 1001 số để đếm. Duyệt qua các thanh gỗ một lần là đếm xong.
Hình vuông lớn nhất có cạnh là độ dài lớn nhất có từ bốn thanh trở lên. Hãy thử từ 1000 giảm dần.
Có K thanh cùng độ dài thì đóng được K // 4 hình vuông. Nhớ trường hợp không có độ dài nào đủ bốn thanh.
''', ['9\n3 5 3 3 5 3 5 5 7', '3\n4 4 4', '8\n2 2 2 2 2 2 2 2'], lambda r: f"{(n := r.randint(1, 16))}\n{' '.join(str(r.randint(1, 4)) for _ in range(n))}", _hv2,
    an=[('1\n1', 'Chỉ có một thanh gỗ.'), ('4\n1000 1000 1000 1000', 'Vừa đủ một hình vuông lớn nhất.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000)], 'N lớn nhất.'), (['100000\n', A(1000, 1, 1), ' ', X(99000, '7', ' ')], 'Các thanh dài đều chỉ có một.')])


def _xk2(t):
    a = dong(t)[1]
    return sum(all((x - y) % 2 for x, y in zip(c, c[1:])) for k in range(2, len(a) + 1) for c in combinations(a, k)) % 1000000007


bai('vt2021-c', 5, 'Đếm dãy con bằng quy hoạch động', '''
Trên bảng có N số nguyên A_1, A_2, ..., A_N. Bạn xóa một số số, cũng có thể không xóa số nào, và giữ nguyên thứ tự các số còn lại. Phải còn ít nhất hai số.
Dãy còn lại được gọi là dãy xen kẽ nếu cứ hai số đứng cạnh nhau thì có một số chẵn và một số lẻ.
Hỏi có bao nhiêu cách xóa để còn lại một dãy xen kẽ? Hai cách khác nhau nếu có một vị trí bị xóa ở cách này mà không bị xóa ở cách kia.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số dư khi chia số cách xóa cho 1000000007.
Giới hạn: 1 ≤ N ≤ 100000, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
# chan, le: số dãy xen kẽ có số cuối cùng là số chẵn, là số lẻ. Tính cả dãy chỉ có một số
chan = le = 0
for x in a:
    if x % 2 == 0:
        # Đứng một mình hoặc viết tiếp vào sau dãy kết thúc bằng số lẻ
        chan = (chan + le + 1) % 1000000007
    else:
        le = (le + chan + 1) % 1000000007
print((chan + le - n) % 1000000007)
''', '''
Chỉ cần quan tâm mỗi số là chẵn hay lẻ. Python tính x % 2 cho số âm vẫn ra 0 hoặc 1 nên không phải lo dấu.
Đi từ trái sang phải và nhớ hai con số: có bao nhiêu dãy xen kẽ kết thúc bằng số chẵn, bao nhiêu dãy kết thúc bằng số lẻ.
Gặp một số chẵn thì có thể viết nó vào sau mọi dãy kết thúc bằng số lẻ, hoặc bắt đầu một dãy mới chỉ có số đó. Gặp số lẻ thì ngược lại.
Cuối cùng cộng hai con số lại, trừ đi N dãy chỉ có một số. Lấy số dư ở từng bước để các số không quá dài.
''', ['4\n1 2 4 3', '2\n2 4', '3\n-3 0 5'], lambda r: f"{(n := r.randint(1, 10))}\n{' '.join(str(r.randint(-9, 9)) for _ in range(n))}", _xk2,
    an=[('1\n8', 'Chỉ có một số.'), ('2\n-1 2', 'Có số âm lẻ.')],
    lon=[(['100000\n-1000000000 1000000000 ', R(3, 99998, -1000000000, 1000000000)], 'N lớn nhất.'), (['100000\n', A(100000, 1, 1)], 'Chẵn lẻ xen kẽ sẵn.')])
