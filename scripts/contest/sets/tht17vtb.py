"""Tin học trẻ 2017 Bà Rịa - Vũng Tàu, bảng B. Tóm tắt đề: hackmd.io/@algitect/thtbbrvt2017. PyHero viết lại đề, lời giải và test."""
from kit import R, X, bai, bo_de, dong

bo_de('tht17vtb', 'Tin học trẻ 2017 Bà Rịa - Vũng Tàu, bảng B (2 bài)', 'tre', 2017, 60, [('Tìm số dư', 8), ('Tính tổng', 7)])

bai('tht17vtb-a', 5, 'Tổng triệt tiêu dần', '''
Công trình gồm N khối hộp chữ nhật xây bằng gạch. Khối thứ i dài i + 2 viên, rộng i + 1 viên và cao i viên, tức là cần i × (i + 1) × (i + 2) viên gạch.
Gạch được đóng thành từng kiện, mỗi kiện 2017 viên. Người ta xếp tổng số gạch cần dùng vào các kiện cho đầy, phần còn lại không đủ một kiện để riêng.
Hãy tính số viên gạch để riêng.
Vào: một dòng là số N.
Ra: số viên gạch để riêng.
Giới hạn: 1 ≤ N ≤ 10^9.
''', '''
n = int(input())
# 1 × 2 × 3 + 2 × 3 × 4 + ... + n × (n + 1) × (n + 2) rút gọn thành công thức dưới đây
print(n * (n + 1) * (n + 2) * (n + 3) // 4 % 2017)
''', '''
Cộng lần lượt N số hạng thì mất tới một tỉ bước. Hãy tìm công thức cho tổng.
Nhân mỗi số hạng với 4 và viết 4 = (i + 3) - (i - 1). Khi đó 4 x i x (i + 1) x (i + 2) là hiệu của hai tích gồm bốn số liên tiếp.
Cộng tất cả lại thì các tích triệt tiêu nhau, chỉ còn tích cuối cùng: 4 lần tổng bằng N x (N + 1) x (N + 2) x (N + 3).
Chia cho 4 trước rồi mới lấy số dư cho 2017. Lấy số dư trước rồi mới chia cho 4 thì sẽ sai.
''', ['2', '10'], lambda r: str(r.randint(1, 200)), lambda t: sum(i * (i + 1) * (i + 2) for i in range(1, int(t) + 1)) % 2017,
    an=[('1', 'N nhỏ nhất.'), ('2014', 'Không còn viên gạch nào để riêng.')],
    lon=[('1000000000', 'N lớn nhất.'), ('987654321', 'N bất kỳ.')])


def _ck2(t):
    (n, m, k), a = dong(t)
    return sum(a[(i - 1) % n] for i in range(k, k + m)) % 2017


bai('tht17vtb-b', 4, 'Tổng trên dãy lặp lại', '''
Tiệm bánh làm bánh theo lịch lặp lại sau mỗi N ngày: ngày thứ i của lịch làm A_i cái bánh. Hết N ngày thì quay lại từ đầu lịch. Ngày thứ 1 tiệm khai trương cũng là ngày đầu tiên của lịch.
Hãy tính tổng số bánh làm được trong M ngày liên tiếp, bắt đầu từ ngày thứ K tính từ khi khai trương.
Vào: dòng đầu là N, M, K; dòng hai gồm N số A_i.
Ra: số dư khi chia tổng số bánh cho 2017.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ M, K ≤ 10^9, 1 ≤ A_i ≤ 32767.
''', '''
n, m, k = map(int, input().split())
a = list(map(int, input().split()))
dau = (k - 1) % n
# Lịch viết lại, bắt đầu từ ngày thứ k
lich = a[dau:] + a[:dau]
print((m // n * sum(a) + sum(lich[:m % n])) % 2017)
''', '''
M có thể tới một tỉ nên không thể cộng từng ngày. Hãy tách M ngày thành các vòng lịch đầy đủ và một phần lẻ.
Một vòng lịch đầy đủ gồm N ngày, dù bắt đầu từ ngày nào cũng có tổng bằng tổng của cả dãy A. Có M // N vòng như vậy.
Phần lẻ gồm M % N ngày. Vì mỗi vòng quay về đúng chỗ cũ nên có thể coi phần lẻ bắt đầu từ ngày thứ K.
Ngày thứ K ứng với vị trí (K - 1) % N trong danh sách. Cắt và ghép lại danh sách để vị trí này đứng đầu, rồi cộng M % N số đầu tiên.
''', ['4 6 3\n5 1 7 2', '3 2 5\n10 20 30', '2 4 1\n1000 1500'], lambda r: f"{(n := r.randint(1, 6))} {r.randint(1, 25)} {r.randint(1, 25)}\n{' '.join(str(r.randint(1, 500)) for _ in range(n))}", _ck2,
    an=[('1 1 1\n1', 'Các số nhỏ nhất.'), ('3 3 2\n4 5 6', 'Đúng một vòng lịch.')],
    lon=[(['10000 1000000000 1000000000\n32767 ', R(3, 9999, 1, 32767)], 'Mọi giới hạn đều lớn nhất.'), (['7 999999999 123456789\n', X(7, '32767', ' ')], 'Lịch ngắn, rất nhiều ngày.')])
