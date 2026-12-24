"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2016-2017. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2017. PyHero viết lại đề, lời giải và test."""
from itertools import combinations, product

from kit import R, X, bai, bo_de, dong

bo_de('vt1617', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2016-2017', 'tinh', 2016, 150, [('Tìm số dư', 8), ('Trò chơi bắn súng', 7), ('Phát thưởng', 5)])

bai('vt1617-a', 4, 'Công thức tổng lập phương', '''
Một xưởng gỗ làm N khối lập phương lớn. Khối thứ i có cạnh dài i xăng-ti-mét, được ghép từ các khối nhỏ có cạnh 1 xăng-ti-mét, tức là cần i × i × i khối nhỏ.
Xưởng nhập khối nhỏ theo thùng, mỗi thùng 2017 khối. Mọi thùng đã mở đều dùng hết, trừ thùng cuối cùng có thể dùng dở.
Hãy tính số dư khi chia tổng số khối nhỏ cần dùng cho 2017.
Vào: một dòng là số N.
Ra: số dư tìm được.
Giới hạn: 1 ≤ N ≤ 10^9.
''', '''
n = int(input())
# Tổng các lập phương từ 1 đến n bằng bình phương của tổng 1 + 2 + ... + n
tong = n * (n + 1) // 2
print(tong * tong % 2017)
''', '''
Cộng từng khối một thì phải lặp tới một tỉ lần, quá chậm. Hãy thử tính vài giá trị đầu để tìm quy luật.
N = 1 cần 1 khối nhỏ, N = 2 cần 9, N = 3 cần 36, N = 4 cần 100. Đó là bình phương của 1, 3, 6, 10.
Các số 1, 3, 6, 10 chính là 1, 1 + 2, 1 + 2 + 3, 1 + 2 + 3 + 4, tính bằng N x (N + 1) / 2.
Vậy tổng số khối nhỏ bằng bình phương của N x (N + 1) / 2. Python tính được số lớn nên lấy số dư sau cùng cũng được.
''', ['3', '20'], lambda r: str(r.randint(1, 200)), lambda t: sum(i ** 3 for i in range(1, int(t) + 1)) % 2017,
    an=[('1', 'N nhỏ nhất.'), ('2016', 'Tổng chia hết cho 2017.')],
    lon=[('1000000000', 'N lớn nhất.'), ('987654321', 'N bất kỳ.')])

bai('vt1617-b', 5, 'Đếm bằng quy hoạch động', '''
Trong trò chơi bắn súng, mỗi loạt bắn có N viên đạn, mỗi viên trúng đích hoặc trượt.
Loạt bắn được phần thưởng nếu thỏa cả hai điều kiện: không lúc nào có hai viên liền nhau đều trượt, và có ít nhất một lần hai viên liền nhau đều trúng.
Hỏi có bao nhiêu loạt bắn khác nhau được phần thưởng? Hai loạt bắn khác nhau nếu có một viên trúng ở loạt này mà trượt ở loạt kia.
Vào: một dòng là số N.
Ra: số loạt bắn được phần thưởng.
Giới hạn: 1 ≤ N ≤ 80.
''', '''
n = int(input())
# trung, truot: số loạt bắn không có hai viên trượt liền nhau, viên cuối trúng hoặc trượt
trung = truot = 1
for _ in range(n - 1):
    trung, truot = trung + truot, trung
# Bỏ hai loạt bắn trúng trượt xen kẽ, vì chúng không có hai viên trúng liền nhau
print(trung + truot - 2)
''', '''
Trước hết đếm các loạt bắn thỏa điều kiện thứ nhất. Chỉ cần nhớ viên vừa bắn trúng hay trượt: sau viên trúng thì bắn thế nào cũng được, sau viên trượt thì viên tiếp theo phải trúng.
Trong các loạt đó, loạt nào chưa có hai viên trúng liền nhau thì phải bỏ đi.
Không có hai viên trượt liền nhau và cũng không có hai viên trúng liền nhau nghĩa là trúng và trượt xen kẽ. Chỉ có đúng hai loạt như vậy: bắt đầu bằng trúng hoặc bắt đầu bằng trượt.
Lấy số loạt thỏa điều kiện thứ nhất trừ đi 2 là ra kết quả.
''', ['3', '1', '5'], lambda r: str(r.randint(1, 11)),
    lambda t: sum('00' not in s and '11' in s for s in map(''.join, product('01', repeat=int(t)))),
    an=[('2', 'Chỉ có loạt bắn trúng cả hai viên.')],
    lon=[('80', 'Loạt bắn dài nhất.')])


def _pt2(t):
    a = dong(t)[1]
    return max(sum(a[i] for i in chon) for k in range(len(a) + 1) for chon in combinations(range(len(a)), k) if all(y - x > 1 for x, y in zip(chon, chon[1:])))


bai('vt1617-c', 5, 'Quy hoạch động trên dãy', '''
Trong hội chợ có N hộp quà đặt thành một hàng, hộp thứ i trị giá A_i đồng. Người chơi được mở nhiều hộp và nhận hết quà trong các hộp đã mở.
Luật chơi là: khi mở một hộp thì hai hộp ở sát bên trái và bên phải của nó bị khóa lại, không mở được nữa.
Hãy tính tổng giá trị quà lớn nhất mà người chơi có thể nhận.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: tổng giá trị lớn nhất.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ A_i ≤ 10^6.
''', '''
n = int(input())
a = list(map(int, input().split()))
# tot[i]: tổng giá trị lớn nhất khi chỉ xét i hộp đầu tiên
tot = [0, a[0]]
for x in a[1:]:
    # Không mở hộp này, hoặc mở hộp này và bỏ hộp ngay trước
    tot.append(max(tot[-1], tot[-2] + x))
print(tot[n])
''', '''
Luật chơi nói rằng không thể mở hai hộp đứng cạnh nhau.
Gọi TOT[i] là tổng giá trị lớn nhất khi chỉ có i hộp đầu tiên. Hãy tìm cách tính TOT[i] từ các kết quả đã có.
Nếu không mở hộp thứ i thì kết quả là TOT[i - 1]. Nếu mở hộp thứ i thì không được mở hộp i - 1, kết quả là TOT[i - 2] + A_i. Lấy số lớn hơn.
Tính lần lượt từ hộp đầu tới hộp cuối. Mỗi hộp chỉ mất một phép so sánh nên 100000 hộp vẫn nhanh.
''', ['6\n4 9 2 1 8 3', '3\n5 9 5', '1\n6'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}", _pt2,
    an=[('1\n1', 'Chỉ có một hộp quà.'), ('2\n3 7', 'Hai hộp đứng cạnh nhau.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000000)], 'N lớn nhất.'), (['100000\n', X(100000, '1000000', ' ')], 'Mọi hộp quà đều giá trị nhất.')])
