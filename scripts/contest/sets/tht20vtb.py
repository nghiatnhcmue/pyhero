"""Tin học trẻ 2020 Bà Rịa - Vũng Tàu, bảng B. Tóm tắt đề: hackmd.io/@algitect/thtbbrvt2020. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import A, L, R, X, bai, bo_de, dong

bo_de('tht20vtb', 'Tin học trẻ 2020 Bà Rịa - Vũng Tàu, bảng B', 'tre', 2020, 90, [('Tam giác vuông', 40), ('Sân bay', 30), ('Alibaba mua hàng', 30)])

bai('tht20vtb-a', 5, 'Biến đổi công thức để bớt một vòng lặp', '''
Có một sợi dây thép dài P xăng-ti-mét. Người ta uốn cả sợi dây thành một hình tam giác vuông, độ dài mỗi cạnh là một số nguyên xăng-ti-mét.
Hỏi có thể uốn được bao nhiêu tam giác vuông khác nhau? Hai tam giác có ba cạnh giống nhau thì chỉ tính là một.
Vào: một dòng là số P.
Ra: số tam giác vuông khác nhau.
Giới hạn: 1 ≤ P ≤ 10^6.
''', '''
p = int(input())
dem = 0
# a là cạnh ngắn nhất nên không vượt quá một phần ba chu vi
for a in range(1, p // 3 + 1):
    # Từ a + b + c = p và a * a + b * b = c * c tính được b
    tu = p * (p - 2 * a)
    mau = 2 * (p - a)
    if tu % mau == 0 and tu // mau >= a:
        dem += 1
print(dem)
''', '''
Gọi hai cạnh góc vuông là a và b, cạnh dài nhất là c. Ta có a + b + c = P và a x a + b x b = c x c.
Thử mọi cặp a và b thì quá chậm vì P tới một triệu. Hãy tìm cách tính b khi đã biết a.
Thay c = P - a - b vào công thức thứ hai rồi rút gọn, ta được b = P x (P - 2a) / (2 x (P - a)). Chỉ nhận a khi phép chia này chia hết.
Để không đếm một tam giác hai lần, chỉ nhận khi b không nhỏ hơn a. Cạnh a ngắn nhất nên chỉ cần thử tới P // 3.
''', ['12', '60', '13'], lambda r: str(r.choice([r.randint(1, 60), 2 * r.randint(6, 70), 12 * r.randint(1, 14)])),
    lambda t: sum(a * a + b * b == (int(t) - a - b) ** 2 for a in range(1, int(t)) for b in range(a, int(t) - a)),
    an=[('1', 'Sợi dây ngắn nhất.'), ('120', 'Có ba tam giác khác nhau.')],
    lon=[('1000000', 'Sợi dây dài nhất.'), ('720720', 'Rất nhiều tam giác.')],
    ngoai=('a', 'b', 'c'))


def _sb2(t):
    _, *q = dong(t)
    return max(sum(l <= luc <= r for l, r in q) for luc in range(1, 45))


bai('tht20vtb-b', 5, 'Sắp xếp giờ đến và giờ đi', '''
Trong một ngày có N hành khách tới sân bay. Hành khách thứ i có mặt ở sân bay từ giây thứ L_i đến hết giây thứ R_i.
Để chuẩn bị đủ ghế ngồi, ban quản lý muốn biết lúc đông nhất có bao nhiêu hành khách cùng có mặt.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai số L_i và R_i.
Ra: số hành khách vào lúc đông nhất.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ L_i ≤ R_i ≤ 10^9.
''', '''
n = int(input())
den = []
di = []
for _ in range(n):
    l, r = map(int, input().split())
    den.append(l)
    di.append(r)
den.sort()
di.sort()
# roi: số hành khách đã rời sân bay trước lúc có người mới đến
roi = 0
dong = 0
for i, luc in enumerate(den, 1):
    while di[roi] < luc:
        roi += 1
    dong = max(dong, i - roi)
print(dong)
''', '''
Số người chỉ tăng lên khi có một hành khách mới đến. Vì vậy chỉ cần xem xét các thời điểm L_i, không cần xét từng giây.
Tại thời điểm hành khách thứ i đến (xếp theo giờ đến), đã có i người từng đến. Trừ đi số người đã rời sân bay thì biết còn bao nhiêu người.
Muốn đếm nhanh số người đã rời đi, hãy sắp xếp riêng các giờ đi. Một người đã rời đi khi giờ đi nhỏ hơn thời điểm đang xét.
Thời điểm đang xét chỉ tăng dần, nên con trỏ trên danh sách giờ đi cũng chỉ tiến về phía trước, không phải đếm lại từ đầu.
''', ['4\n1 5\n4 9\n6 7\n5 6', '3\n10 20\n1 3\n21 30', '2\n8 8\n8 8'], lambda r: '\n'.join([str(n := r.randint(1, 8)), *(f'{(l := r.randint(1, 30))} {l + r.randint(0, 14)}' for _ in range(n))]), _sb2,
    an=[('1\n1 1', 'Chỉ có một hành khách.'), ('2\n1 5\n5 9', 'Hai người gặp nhau ở giây thứ 5.')],
    lon=[(['10000\n1 1000000000\n', L(3, 9999, [1, 500000000], [500000000, 1000000000])], 'Rất nhiều người có mặt cùng lúc.'), (['10000\n', L(4, 9999, [1, 1000], [1000, 2000]), '\n1000000000 1000000000'], 'Có người đến vào giây cuối cùng.')],
    ten={'L': '[x[0] for x in dong[1:]]', 'R': '[x[1] for x in dong[1:]]'})


def _ab2(t):
    _, a, b = dong(t)
    duoc = {sum(c) for k in range(len(a) + 1) for c in combinations(a, k)}
    return sum(x in duoc for x in b)


bai('tht20vtb-c', 5, 'Cái túi: những tổng tạo được', '''
Alibaba tìm được N đồng tiền cổ, đồng thứ i trị giá A_i. Ở chợ có M món hàng, món thứ j giá B_j.
Người bán hàng rất khó tính: phải trả đúng giá, không nhận thừa và không thối lại. Mỗi món hàng có thể trả bằng một hoặc nhiều đồng tiền.
Alibaba chỉ mua một món. Hỏi trong M món hàng, có bao nhiêu món mà Alibaba trả được đúng giá bằng các đồng tiền đang có?
Vào: dòng đầu là N và M; dòng hai gồm N số A_i; dòng ba gồm M số B_j.
Ra: số món hàng trả được đúng giá.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ M ≤ 10000, 1 ≤ A_i ≤ 100, 1 ≤ B_j ≤ 10000.
''', '''
n, m = map(int, input().split())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
# Chữ số nhị phân ở vị trí t của duoc bằng 1 nếu trả được đúng số tiền t
duoc = 1
for x in a:
    duoc |= duoc << x
print(sum(duoc >> gia & 1 for gia in b))
''', '''
Tổng trị giá của mọi đồng tiền không quá 10000. Hãy tìm xem trong các số tiền từ 0 đến 10000, số nào trả được đúng.
Lúc đầu chỉ trả được số tiền 0. Thêm một đồng trị giá X thì mỗi số tiền S trả được trước đó cho thêm số tiền S + X.
Mỗi đồng chỉ dùng một lần, nên phải tính các số tiền mới từ kết quả cũ, trước khi thêm đồng này.
Có thể dùng tập hợp (set), hoặc dùng một số nguyên lớn mà mỗi bit ứng với một số tiền. Khi đó thêm đồng X chỉ là dịch trái X bit rồi gộp lại bằng phép |.
''', ['3 5\n2 5 9\n7 4 11 16 10', '2 2\n4 4\n4 8', '1 3\n6\n6 6 7'], lambda r: '\n'.join([f'{(n := r.randint(1, 6))} {(m := r.randint(1, 7))}', ' '.join(str(r.randint(1, 9)) for _ in range(n)), ' '.join(str(r.randint(1, 30)) for _ in range(m))]), _ab2,
    an=[('1 1\n1\n1', 'Một đồng tiền, một món hàng.'), ('1 1\n1\n2', 'Mỗi đồng chỉ dùng được một lần.')],
    lon=[(['100 10000\n', X(100, '100', ' '), '\n', A(10000, 1, 1)], 'Chỉ trả được các số tiền chia hết cho 100.'), (['100 10000\n', R(3, 100, 1, 100), '\n', R(4, 10000, 1, 10000)], 'Các số bất kỳ.')],
    ngoai=('X', 'S'))
