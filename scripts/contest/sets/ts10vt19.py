"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2019. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2019. PyHero viết lại đề, lời giải và test."""
from fractions import Fraction
from itertools import combinations

from kit import A, R, W, X, bai, bo_de, dong, lam_tron

bo_de('ts10vt19', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2019', 'khu-vuc', 2019, 150, [('Hai tổng phân số', 2.5), ('Chữ số tận cùng và số dư', 2.5), ('Bốn câu hỏi về dãy số', 2.5), ('Đoạn có tổng bằng 0', 2.5)])

bai('ts10vt19-a', 4, 'Vòng lặp tính tổng', '''
Cho số nguyên N. Hãy tính hai tổng sau:
A = 1/3 + 2/4 + 3/5 + ... + (N - 1)/(N + 1).
B = 1/(4 × 6) + 1/(6 × 8) + 1/(8 × 10) + ... + 1/((2 × N) × (2 × N + 2)).
Vào: một dòng là số N.
Ra: gồm hai dòng, lần lượt là giá trị của A và B, mỗi số viết với 6 chữ số thập phân.
Giới hạn: 2 ≤ N ≤ 30.
''', '''
n = int(input())
a = sum(i / (i + 2) for i in range(1, n))
b = sum(1 / (2 * i * (2 * i + 2)) for i in range(2, n + 1))
print(f'{a:.6f}')
print(f'{b:.6f}')
''', '''
Trong tổng A, mẫu số luôn hơn tử số 2 đơn vị, tử số chạy từ 1 đến N - 1.
Trong tổng B, thừa số đầu của mẫu là 4, 6, 8, ..., 2N, tức là 2i với i chạy từ 2 đến N. Thừa số sau hơn thừa số đầu 2 đơn vị.
Hàm range không lấy số cuối cùng. Vì vậy tổng A dùng range(1, n), tổng B dùng range(2, n + 1).
Khi N = 2, mỗi tổng chỉ có đúng một số hạng. Hãy tính tay để kiểm tra chương trình.
''', ['3', '2', '10'], lambda r: str(r.randint(2, 30)),
    lambda t: [lam_tron(int(t) - 1 - sum(Fraction(2, k) for k in range(3, int(t) + 2)), 6), lam_tron(Fraction(1, 8) - Fraction(1, 4 * int(t) + 4), 6)],
    an=[('4', 'Mỗi tổng có ba số hạng.')],
    lon=[('30', 'N lớn nhất.')],
    ngoai=('A', 'B'))

bai('ts10vt19-b', 4, 'Chu kỳ của chữ số tận cùng, số dư', '''
Cho số nguyên N. Hãy tính hai kết quả sau:
1. Chữ số tận cùng của số 3^N.
2. Số dư khi chia P cho 2019, trong đó P là tích của năm số nguyên liên tiếp N - 2, N - 1, N, N + 1, N + 2, sau đó đem chia cho 5. Tích của năm số nguyên liên tiếp luôn chia hết cho 5.
Vào: một dòng là số N.
Ra: gồm hai dòng, lần lượt là hai kết quả.
Giới hạn: 2 ≤ N ≤ 10^18.
''', '''
n = int(input())
print(pow(3, n, 10))
print((n - 2) * (n - 1) * n * (n + 1) * (n + 2) // 5 % 2019)
''', '''
Viết thử các chữ số tận cùng của 3, 9, 27, 81, 243, ... ta được 3, 9, 7, 1, 3, 9, 7, 1, ... Dãy này lặp lại sau mỗi 4 số.
Vậy chỉ cần biết N chia cho 4 dư mấy. Hàm pow với ba tham số cũng tính nhanh số dư của một lũy thừa: pow(3, n, 10).
Không viết 3 ** n % 10, vì khi N rất lớn thì số 3 ** n có quá nhiều chữ số, máy không tính nổi.
Kết quả thứ hai: nhân cả năm số, chia nguyên cho 5 rồi mới lấy số dư. Số nguyên của Python lớn bao nhiêu cũng được.
''', ['3', '2', '8'], lambda r: str(r.randint(2, 200)),
    lambda t: [str(3 ** int(t))[-1], str((int(t) ** 5 - 5 * int(t) ** 3 + 4 * int(t)) // 5 - (int(t) ** 5 - 5 * int(t) ** 3 + 4 * int(t)) // 5 // 2019 * 2019)],
    an=[('4', 'N chia hết cho 4.'), ('2017', 'Trong tích có số 2019.')],
    lon=[('1000000000000000000', 'N lớn nhất.'), ('999999999999999997', 'N lẻ rất lớn.')],
    ngoai=('P',))


def _bs2(t):
    a = dong(t)[1]
    boi = next(k for k in range(len(a), 0, -1) if any(all(y % x == 0 for x, y in zip(c, c[1:])) for c in combinations(a, k)))
    return [' '.join(str(x) for x in a if str(x)[-1] in '05') or 'KHONG', str(sum((x - 1) % 4 == 0 for x in a)), ' '.join(str(x) for x in a if any(i * i == x for i in range(1, x + 1))) or 'KHONG', str(boi)]


bai('ts10vt19-c', 5, 'Duyệt dãy số, quy hoạch động', '''
Cho dãy gồm N số nguyên, số thứ i là A_i. Hãy trả lời bốn câu hỏi:
1. Những số nào có chữ số tận cùng là 0 hoặc 5? Ghi các số đó theo đúng thứ tự trong dãy.
2. Có bao nhiêu số chia cho 4 dư 1?
3. Những số nào là số chính phương? Ghi các số đó theo đúng thứ tự trong dãy.
4. Hãy bỏ đi một số số trong dãy, các số còn lại giữ nguyên thứ tự, sao cho mỗi số còn lại, trừ số đầu tiên, đều chia hết cho số đứng ngay trước nó. Có thể giữ lại nhiều nhất bao nhiêu số?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: gồm bốn dòng, mỗi dòng trả lời một câu hỏi. Dòng 1 và dòng 3 ghi KHONG nếu không có số nào.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ A_i ≤ 10^6.
''', '''
from math import isqrt

def in_day(ds):
    if ds:
        print(*ds)
    else:
        print('KHONG')

n = int(input())
a = list(map(int, input().split()))
in_day([x for x in a if x % 5 == 0])
print(sum(x % 4 == 1 for x in a))
in_day([x for x in a if isqrt(x) ** 2 == x])
# giu[i]: số lượng nhiều nhất giữ lại được khi số cuối cùng là a[i]
giu = []
for i, x in enumerate(a):
    giu.append(1 + max((giu[j] for j in range(i) if x % a[j] == 0), default=0))
print(max(giu))
''', '''
Số có chữ số tận cùng là 0 hoặc 5 chính là số chia hết cho 5. Câu 2 cũng chỉ cần phép toán %.
Câu 3: dùng isqrt lấy căn bậc hai nguyên, bình phương lại rồi so sánh với số ban đầu.
Câu 1 và câu 3 đều in một danh sách hoặc KHONG, nên viết một hàm dùng chung.
Câu 4: gọi GIU[i] là số lượng nhiều nhất giữ lại được khi số cuối cùng là A_i. Hãy thử mọi số đứng trước A_i mà A_i chia hết cho nó, lấy kết quả lớn nhất rồi cộng 1.
''', ['8\n4 5 8 25 16 3 32 50', '3\n7 3 2', '5\n6 3 9 18 36'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.choice([r.randint(1, 40), r.randint(1, 12)])) for _ in range(n))}", _bs2,
    an=[('1\n1', 'Dãy chỉ có số 1.'), ('4\n8 4 2 1', 'Không giữ lại được hai số nào.')],
    lon=[(['1000\n1000000 ', R(3, 999, 1, 1000000)], 'N lớn nhất.'), (['1000\n', W(4, 990, '2|4|8|24|48|96|3'), ' ', X(10, '960000', ' ')], 'Nhiều số chia hết cho nhau.'), (['1000\n', A(1000, 1, 1)], 'Các số từ 1 đến 1000.')])


def _tm2(t):
    a = dong(t)[1]
    return sum(sum(a[i:j]) == 0 for i in range(len(a)) for j in range(i + 1, len(a) + 1))


bai('ts10vt19-d', 5, 'Tổng cộng dồn và từ điển đếm', '''
Camera ghi lại N lượt chạy liên tiếp của một thang máy. Lượt thứ i ghi số A_i: nếu A_i lớn hơn 0 thì thang máy đi lên A_i tầng, nếu A_i nhỏ hơn 0 thì thang máy đi xuống, số tầng bằng A_i bỏ dấu trừ. Nếu A_i bằng 0 thì thang máy chỉ mở cửa rồi đóng lại, không chạy.
Một chuyến khép kín là một đoạn gồm một hoặc nhiều lượt liên tiếp mà sau khi chạy xong, thang máy trở về đúng tầng lúc bắt đầu đoạn đó.
Hãy đếm số chuyến khép kín. Hai chuyến khác nhau nếu khác lượt bắt đầu hoặc khác lượt kết thúc.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số chuyến khép kín.
Giới hạn: 1 ≤ N ≤ 100000, -10^6 ≤ A_i ≤ 10^6.
''', '''
n = int(input())
a = list(map(int, input().split()))
# lan[t]: số lần thang máy đã đứng ở tầng t, coi tầng lúc đầu là 0
lan = {0: 1}
tang = 0
dem = 0
for x in a:
    tang += x
    # Mỗi lần đứng ở tầng này trước đây cho một chuyến khép kín
    da_dung = lan.get(tang, 0)
    dem += da_dung
    lan[tang] = da_dung + 1
print(dem)
''', '''
Một đoạn là chuyến khép kín khi tổng các số A_i trong đoạn bằng 0. Thử mọi đoạn thì có tới 5 tỉ đoạn, quá chậm.
Hãy tính xem sau mỗi lượt thang máy đang ở tầng nào, coi tầng lúc đầu là 0. Đó là tổng cộng dồn.
Một đoạn khép kín khi thang máy ở cùng một tầng trước khi bắt đầu đoạn và sau khi kết thúc đoạn. Vậy cần đếm số cặp thời điểm thang máy ở cùng một tầng.
Dùng từ điển để nhớ mỗi tầng đã đứng bao nhiêu lần. Tới tầng T lần nữa thì cộng thêm số lần đã đứng ở đó. Đừng quên tính cả thời điểm ban đầu.
''', ['6\n2 -2 3 1 -4 5', '3\n0 0 0', '4\n1 2 3 4'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(-4, 4)) for _ in range(n))}", _tm2,
    an=[('1\n0', 'Thang máy không chạy.'), ('1\n5', 'Không có chuyến khép kín nào.'), ('3\n-3 1 2', 'Chỉ cả ba lượt mới khép kín.')],
    lon=[(['100000\n', X(50000, '1000000 -1000000', ' ')], 'Thang máy chỉ đi lại giữa hai tầng.'), (['100000\n', R(3, 100000, -20, 20)], 'Các lượt ngắn bất kỳ.'), (['100000\n', X(100000, '0', ' ')], 'Mọi đoạn đều khép kín.')],
    ngoai=('T',))
