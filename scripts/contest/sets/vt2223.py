"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2022-2023. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2023. PyHero viết lại đề, lời giải và test."""
from itertools import combinations
from math import gcd

from kit import A, R, bai, bo_de, dong

bo_de('vt2223', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2022-2023', 'tinh', 2022, 150, [('Tìm ước chung lớn nhất', 6), ('Đố vui tin học', 6), ('Trò chơi', 8)])

bai('vt2223-a', 5, 'Sàng ước số', '''
Trường có N lớp, lớp thứ i có A_i học sinh. Thầy tổng phụ trách chọn ra hai lớp để biểu diễn đồng diễn.
Mỗi lớp xếp riêng thành các hàng ngang, mọi hàng của cả hai lớp phải có số người bằng nhau và không bạn nào đứng thừa ra ngoài.
Hãy chọn hai lớp sao cho mỗi hàng có nhiều người nhất, và cho biết số người trong mỗi hàng khi đó.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số người nhiều nhất trong mỗi hàng.
Giới hạn: 2 ≤ N ≤ 100000, 1 ≤ A_i ≤ 100000.
''', '''
n = int(input())
a = list(map(int, input().split()))
# dem[x]: số lớp có x học sinh
dem = [0] * (max(a) + 1)
for x in a:
    dem[x] += 1
hang = max(a)
# Lấy các ô hang, 2 * hang, 3 * hang, ... để đếm số lớp có số học sinh chia hết cho hang
while sum(dem[hang::hang]) < 2:
    hang -= 1
print(hang)
''', '''
Hai lớp có X và Y học sinh thì mỗi hàng có nhiều nhất là ước chung lớn nhất của X và Y. Thử mọi cặp lớp thì mất tới 5 tỉ lần tính.
Hãy đổi cách nghĩ: thử số người trong mỗi hàng trước. Hàng có D người thì được khi có ít nhất hai lớp có số học sinh chia hết cho D.
Đếm sẵn mỗi sĩ số có bao nhiêu lớp. Khi đó số lớp chia hết cho D bằng tổng số lớp ở các sĩ số D, 2D, 3D, ...
Thử D từ lớn tới nhỏ và dừng ở D đầu tiên thỏa mãn. D càng lớn thì càng ít bội, nên tổng cộng chỉ khoảng một triệu phép cộng.
''', ['4\n12 9 20 15', '3\n7 5 3', '2\n8 8'], lambda r: f"{(n := r.randint(2, 7))}\n{' '.join(str(r.randint(1, 40)) for _ in range(n))}",
    lambda t: max(gcd(x, y) for x, y in combinations(dong(t)[1], 2)),
    an=[('2\n1 1', 'Hai lớp nhỏ nhất.'), ('2\n6 9', 'Chỉ có hai lớp.')],
    lon=[(['100000\n', R(3, 100000, 1, 100000)], 'N lớn nhất.'), ('2\n100000 99999', 'Hai lớp đông nhất nhưng hàng chỉ có một người.'), (['50001\n', A(50001, 50000, 1)], 'Các sĩ số khác nhau.')])


def _cc2(t):
    (_, k), a = dong(t)
    return max(d for d in range(1, len(a) + 1) for c in combinations(a, d) if all(y - x >= k for x, y in zip(c, c[1:])))


bai('vt2223-b', 5, 'Dãy con tăng dài nhất, tìm kiếm nhị phân', '''
Dọc con đường có N cột cờ, cột thứ i cao A_i xăng-ti-mét. Ban tổ chức muốn dỡ bớt một số cột, các cột còn lại vẫn đứng yên ở chỗ cũ.
Sau khi dỡ, đi từ đầu đường tới cuối đường thì mỗi cột phải cao hơn cột đứng ngay trước nó ít nhất K xăng-ti-mét.
Hỏi giữ lại được nhiều nhất bao nhiêu cột cờ?
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: số cột cờ nhiều nhất giữ lại được.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ K ≤ 1000, 1 ≤ A_i ≤ 10^9.
''', '''
from bisect import bisect_right

n, k = map(int, input().split())
a = list(map(int, input().split()))
# thap[i]: trong các cách giữ lại i + 1 cột, cột cuối cùng thấp nhất cao bao nhiêu
thap = []
for x in a:
    # Số cách trong danh sách mà có thể đặt cột cao x vào sau
    i = bisect_right(thap, x - k)
    if i == len(thap):
        thap.append(x)
    else:
        thap[i] = min(thap[i], x)
print(len(thap))
''', '''
Cách quen thuộc: với mỗi cột, tìm số cột nhiều nhất giữ được nếu cột đó là cột cuối. Cách này phải so sánh mọi cặp cột nên quá chậm với 50000 cột.
Để dễ đặt thêm cột mới, cột cuối cùng càng thấp càng tốt. Vì vậy với mỗi số lượng cột, chỉ cần nhớ cột cuối thấp nhất có thể có.
Các con số nhớ được luôn tăng dần. Gặp cột cao X, tìm số lượng lớn nhất mà cột cuối không cao hơn X - K. Tìm nhanh bằng bisect_right.
Đặt cột mới vào sau thì được thêm một cột: nếu X thấp hơn con số đang nhớ thì thay bằng X. Kết quả là số lượng lớn nhất từng đạt được.
''', ['7 2\n3 1 4 5 2 7 8', '4 1\n9 7 5 3', '3 10\n5 15 25'], lambda r: f"{(n := r.randint(1, 9))} {r.randint(1, 4)}\n{' '.join(str(r.randint(1, 15)) for _ in range(n))}", _cc2,
    an=[('1 1\n1', 'Chỉ có một cột cờ.'), ('2 3\n4 6', 'Chênh lệch chưa đủ K.'), ('3 1\n6 6 6', 'Các cột cao bằng nhau.')],
    lon=[(['50000 1000\n1000000000 ', R(3, 49999, 1, 1000000000)], 'N và K lớn nhất.'), (['50000 1\n', A(50000, 1, 1)], 'Giữ lại được mọi cột.')])


def _tc2(t):
    (n, k), h = dong(t)

    # Thử mọi đường đi từ trụ i tới trụ cuối
    def di(i):
        return 0 if i == n - 1 else min(abs(h[i] - h[j]) + di(j) for j in range(i + 1, min(n, i + k + 1)))
    return di(0)


bai('vt2223-c', 5, 'Quy hoạch động', '''
Con ếch muốn qua một con suối bằng N trụ đá xếp thành hàng, trụ thứ i cao H_i xăng-ti-mét. Ếch đang ở trụ 1 và muốn tới trụ N.
Mỗi lần nhảy, ếch chỉ nhảy về phía trước và đi xa nhất là K trụ, nghĩa là từ trụ i có thể nhảy tới một trong các trụ i + 1, i + 2, ..., i + K.
Nhảy từ trụ i tới trụ j thì tốn số sức bằng độ chênh lệch chiều cao giữa hai trụ. Hỏi ếch tốn ít nhất bao nhiêu sức?
Vào: dòng đầu là N và K; dòng hai gồm N số H_i.
Ra: số sức ít nhất.
Giới hạn: 2 ≤ N ≤ 10000, 1 ≤ K ≤ 50, 1 ≤ H_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
h = list(map(int, input().split()))
# suc[i]: số sức ít nhất để tới được trụ i, các trụ đánh số từ 0
suc = [0]
for i in range(1, n):
    suc.append(min(suc[j] + abs(h[i] - h[j]) for j in range(max(0, i - k), i)))
print(suc[-1])
''', '''
Nhảy lần nào cũng chọn trụ gần bằng độ cao nhất thì chưa chắc đã tốt cho các lần nhảy sau. Cần xét đủ mọi khả năng.
Gọi SUC[i] là số sức ít nhất để tới trụ i. Trụ ngay trước đó trên đường đi chỉ có thể là một trong K trụ đứng trước trụ i.
Vậy SUC[i] là số nhỏ nhất trong các tổng SUC[j] cộng với chênh lệch chiều cao giữa trụ i và trụ j.
Tính lần lượt từ trụ 1, với SUC bằng 0, cho tới trụ N. Những trụ đầu tiên có ít hơn K trụ đứng trước, nhớ đừng lùi quá trụ 1.
''', ['6 2\n3 9 4 8 5 6', '4 1\n1 5 2 7', '3 2\n4 100 4'], lambda r: f"{(n := r.randint(2, 9))} {r.randint(1, 4)}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}", _tc2,
    an=[('2 1\n1 1', 'Chỉ có hai trụ bằng nhau.'), ('3 5\n2 9 6', 'K lớn hơn số trụ.')],
    lon=[(['10000 50\n1000000000 ', R(3, 9999, 1, 1000000000)], 'N và K lớn nhất.'), (['10000 1\n', R(5, 10000, 1, 1000000000)], 'Phải đi qua mọi trụ.')])
