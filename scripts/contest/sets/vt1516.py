"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2015-2016. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2016. PyHero viết lại đề, lời giải và test."""
from itertools import permutations, product

from kit import R, X, bai, bo_de, dong

bo_de('vt1516', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2015-2016', 'tinh', 2015, 150, [('Đếm số phong phú', 7), ('Ghép số', 7), ('Nối xích', 6)])

bai('vt1516-a', 4, 'Sàng ước số', '''
Các ước thật sự của một số nguyên dương là những ước nhỏ hơn chính số đó. Một số gọi là phong phú nếu tổng các ước thật sự của nó lớn hơn chính nó.
Ví dụ 12 là số phong phú vì 1 + 2 + 3 + 4 + 6 = 16. Số 6 không phải vì 1 + 2 + 3 = 6.
Hãy đếm các số phong phú từ 1 đến N.
Vào: một dòng là số N.
Ra: số lượng số phong phú.
Giới hạn: 1 ≤ N ≤ 100000.
''', '''
def dem(n):
    # tong[x]: tổng các ước thật sự của x
    tong = [0] * (n + 1)
    for uoc in range(1, n // 2 + 1):
        for x in range(2 * uoc, n + 1, uoc):
            tong[x] += uoc
    return sum(t > x for x, t in enumerate(tong))

n = int(input())
print(dem(n))
''', '''
Tìm ước của từng số một thì phải thử rất nhiều phép chia. Hãy làm ngược lại: với mỗi số D, xem D là ước của những số nào.
D là ước thật sự của 2D, 3D, 4D, ... Vậy hãy cộng D vào tổng của từng số đó.
Dùng một danh sách để giữ tổng ước của mọi số từ 1 tới N. Vòng lặp trong nhảy từng bước D bằng range(2 * D, N + 1, D).
D càng lớn thì càng ít bội, nên tất cả chỉ khoảng một triệu phép cộng. Cuối cùng đếm những số có tổng lớn hơn chính nó.
''', ['20', '11'], lambda r: str(r.randint(1, 300)), lambda t: sum(sum(d for d in range(1, x) if x % d == 0) > x for x in range(1, int(t) + 1)),
    an=[('1', 'N nhỏ nhất.'), ('12', 'Số phong phú đầu tiên.')],
    lon=[('100000', 'N lớn nhất.')])

bai('vt1516-b', 5, 'Đếm bằng quy hoạch động', '''
Mã mở két là một số có đúng N chữ số, thỏa mãn cả bốn điều kiện sau:
Chỉ dùng các chữ số 0, 1, 2. Chữ số đầu tiên khác 0. Hai chữ số đứng cạnh nhau phải khác nhau. Mã là số chia hết cho 5.
Hỏi có tất cả bao nhiêu mã như vậy?
Vào: một dòng là số N.
Ra: số lượng mã.
Giới hạn: 1 ≤ N ≤ 60.
''', '''
n = int(input())
# khong, khac: số cách viết các chữ số đầu của mã mà chữ số cuối là 0, và khác 0
khong = 0
khac = 2
for _ in range(n - 1):
    # Trước chữ số 0 phải là số khác 0. Trước chữ số 1 có thể là 0 hoặc 2, trước chữ số 2 cũng vậy
    khong, khac = khac, 2 * khong + khac
print(khong)
''', '''
Chỉ dùng các chữ số 0, 1, 2 thì muốn chia hết cho 5, chữ số cuối cùng phải là 0.
Viết mã từ trái sang phải. Để biết chữ số tiếp theo có hợp lệ không, chỉ cần nhớ chữ số vừa viết. Vai trò của 1 và 2 như nhau, nên chỉ cần phân biệt chữ số vừa viết là 0 hay khác 0.
Sau chữ số 0 có thể viết 1 hoặc 2. Sau chữ số khác 0 có thể viết 0, hoặc viết chữ số khác 0 còn lại.
Lặp N - 1 lần để có số cách viết đủ N chữ số, rồi lấy số cách có chữ số cuối là 0. Thử mọi mã thì không kịp vì có tới 3^60 mã.
''', ['4', '1', '2'], lambda r: str(r.randint(1, 9)),
    lambda t: sum(p[0] != '0' and int(''.join(p)) % 5 == 0 and all(x != y for x, y in zip(p, p[1:])) for p in product('012', repeat=int(t))),
    an=[('3', 'Chữ số ở giữa có hai cách chọn.')],
    lon=[('60', 'Mã dài nhất.')])


def _nx2(t):
    a = dong(t)[1]
    return max(sum(a) + sum(max(0, y - x) for x, y in zip(p, p[1:])) for p in permutations(a))


bai('vt1516-c', 5, 'Tham lam: ghép số nhỏ với số lớn', '''
Người thợ có N mắt xích, mắt xích thứ i có độ bền A_i. Anh nối tất cả thành một sợi dây xích, thứ tự tùy anh chọn.
Khi nối mắt xích có độ bền Y vào ngay sau mắt xích có độ bền X thì mối nối có độ bền Y - X nếu Y lớn hơn X, ngược lại mối nối có độ bền 0.
Độ bền của cả sợi dây bằng tổng độ bền của mọi mắt xích và mọi mối nối. Hãy tìm độ bền lớn nhất có thể có.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: độ bền lớn nhất của sợi dây.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = sorted(map(int, input().split()))
# Có thể tạo nhiều nhất k mối nối có độ bền khác 0
k = n // 2
print(sum(a) + sum(a[n - k:]) - sum(a[:k]))
''', '''
Tổng độ bền của các mắt xích không phụ thuộc cách xếp. Chỉ cần làm cho tổng độ bền của các mối nối lớn nhất.
Nếu xếp tăng dần thì mọi mối nối cộng lại chỉ bằng số lớn nhất trừ số nhỏ nhất. Xếp nhỏ, lớn, nhỏ, lớn xen kẽ thì được nhiều hơn.
Khi xếp xen kẽ, cứ hai mắt xích cho một mối nối có ích, nên có N // 2 mối nối. Mỗi mối nối bằng số lớn trừ số nhỏ.
Vậy các số lớn nên là N // 2 số lớn nhất, các số nhỏ nên là N // 2 số nhỏ nhất. Sắp xếp rồi lấy tổng hai nhóm trừ nhau.
''', ['4\n3 8 5 1', '3\n2 2 9', '1\n5'], lambda r: f"{(n := r.randint(1, 6))}\n{' '.join(str(r.randint(1, 15)) for _ in range(n))}", _nx2,
    an=[('1\n1', 'Chỉ có một mắt xích.'), ('2\n9 4', 'Hai mắt xích phải đổi chỗ.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất.'), (['99999\n', X(99999, '1000000000', ' ')], 'Mọi mắt xích như nhau.')],
    ngoai=('X', 'Y'))
