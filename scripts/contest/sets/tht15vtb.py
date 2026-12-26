"""Tin học trẻ 2015 Bà Rịa - Vũng Tàu, bảng B. Tóm tắt đề: hackmd.io/@algitect/thtbbrvt2015. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import R, X, bai, bo_de, dong

bo_de('tht15vtb', 'Tin học trẻ 2015 Bà Rịa - Vũng Tàu, bảng B (2 bài)', 'tre', 2015, 60, [('Hệ trục tọa độ', 20), ('Phát thưởng', 40)])

bai('tht15vtb-a', 4, 'Tìm số lớn nhất và số nhỏ nhất', '''
Trên một thanh gỗ rất dài có vẽ trục số. Bác thợ đóng N cái đinh vào thanh gỗ, cái đinh thứ i nằm ở vạch A_i. Có thể có nhiều đinh ở cùng một vạch.
Bác muốn dán một dải băng dính thẳng, che hết mọi cái đinh. Hỏi dải băng dính ngắn nhất dài bao nhiêu? Coi đinh rất nhỏ, chỉ là một điểm.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: độ dài ngắn nhất của dải băng dính.
Giới hạn: 1 ≤ N ≤ 100000, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
print(max(a) - min(a))
''', '''
Dải băng dính phải che được cái đinh nằm xa nhất về bên trái và cái đinh nằm xa nhất về bên phải.
Khi đã che hai cái đinh đó thì mọi cái đinh ở giữa cũng được che.
Vậy độ dài cần tìm bằng số lớn nhất trừ số nhỏ nhất. Không cần sắp xếp cả dãy.
''', ['4\n3 -2 7 5', '3\n4 4 4'], lambda r: f"{(n := r.randint(1, 8))}\n{' '.join(str(r.randint(-15, 15)) for _ in range(n))}",
    lambda t: max(abs(x - y) for x in dong(t)[1] for y in dong(t)[1]),
    an=[('1\n-5', 'Chỉ có một cái đinh.'), ('2\n-8 -3', 'Mọi vạch đều âm.')],
    lon=[(['100000\n', R(3, 99998, -1000000000, 1000000000), ' 1000000000 -1000000000'], 'Hai cái đinh xa nhất đứng ở cuối dãy.')])

bai('tht15vtb-b', 4, 'Tham lam: chọn phần nhỏ trước', '''
Câu lạc bộ có K đồng để thưởng cho các thành viên. Có N bạn đạt thành tích, bạn thứ i sẽ được thưởng A_i đồng nếu có tên trong danh sách nhận thưởng.
Quỹ không đủ để thưởng cho tất cả, vì vậy ban chủ nhiệm muốn chọn danh sách có nhiều bạn nhất mà tổng tiền thưởng không vượt quá K.
Hỏi danh sách có nhiều nhất bao nhiêu bạn?
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: số bạn nhiều nhất.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ K ≤ 10^18, 1 ≤ A_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))
so_ban = 0
for x in sorted(a):
    k -= x
    if k < 0:
        break
    so_ban += 1
print(so_ban)
''', '''
Muốn có nhiều bạn được thưởng thì nên chọn những bạn có mức thưởng thấp trước.
Hãy sắp xếp các mức thưởng từ nhỏ đến lớn, rồi trừ dần vào quỹ.
Dừng lại khi quỹ không còn đủ cho bạn tiếp theo. Các bạn sau đó có mức thưởng cao hơn nên cũng không đủ.
Cách này đúng vì nếu thay một bạn trong danh sách bằng bạn có mức thưởng cao hơn thì chỉ tốn thêm tiền mà số bạn không tăng.
''', ['5 20\n9 4 12 3 6', '3 5\n6 7 8', '2 10\n5 5'], lambda r: f"{(n := r.randint(1, 8))} {r.randint(1, 40)}\n{' '.join(str(r.randint(1, 15)) for _ in range(n))}",
    lambda t: max(k for k in range(dong(t)[0][0] + 1) for c in combinations(dong(t)[1], k) if sum(c) <= dong(t)[0][1]),
    an=[('1 1\n1', 'Vừa đủ thưởng một bạn.'), ('3 100\n1 2 3', 'Đủ tiền thưởng cho tất cả.')],
    lon=[(['100000 1000000000000000000\n', X(100000, '1000000000', ' ')], 'Quỹ lớn nhất.'), (['100000 20000000000000\n', R(3, 100000, 1, 1000000000)], 'Chỉ thưởng được một phần.')])
