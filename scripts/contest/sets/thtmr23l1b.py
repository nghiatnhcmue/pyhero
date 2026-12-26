"""Giao lưu Tin học trẻ mở rộng 2023, lần 1, bảng B. Lời giải công bố: hackmd.io/Gs7YpCgTSB2fsYGpfZ_ezw.

Bài đầu tiên của đề (Em trang trí) không được công bố nội dung nên không có trong danh sách.
"""
from itertools import combinations

from kit import R, X, bai, bo_de, dong

bo_de('thtmr23l1b', 'Tin học trẻ mở rộng 2023 lần 1, bảng B (4 bài)', 'tre', 2023, 120, [('Đong dầu', 25), ('Biến đổi', 25), ('Avatar', 25), ('Chọn dãy', 25)])


def _dd2(t):
    n = int(t)
    xa = {0}
    buoc = 0
    while n not in xa:
        xa |= {x + d for x in xa for d in (-3, -2, 2, 3)}
        buoc += 1
    return buoc


bai('thtmr23l1b-a', 4, 'Chia lấy dư và trường hợp đặc biệt', '''
Một bể dầu rất lớn và một thùng rỗng cũng rất lớn. Mỗi lần, bạn được làm một trong bốn việc: đổ thêm vào thùng 2 lít, đổ thêm vào thùng 3 lít, lấy bớt khỏi thùng 2 lít, hoặc lấy bớt khỏi thùng 3 lít. Không được lấy bớt nhiều hơn số dầu đang có trong thùng.
Hỏi cần ít nhất bao nhiêu lần để thùng có đúng N lít dầu?
Vào: một dòng là số N.
Ra: số lần ít nhất.
Giới hạn: 1 ≤ N ≤ 10^18.
''', '''
n = int(input())
if n == 1:
    print(2)
else:
    print((n + 2) // 3)
''', '''
Mỗi lần đổ thêm được nhiều nhất 3 lít, nên cần ít nhất N chia 3 làm tròn lên lần. Liệu có làm được đúng bằng số lần đó không?
Nếu N chia hết cho 3 thì chỉ dùng loại 3 lít. Nếu N chia 3 dư 2 thì thêm một lần 2 lít.
Nếu N chia 3 dư 1 thì bớt một lần 3 lít, thay bằng hai lần 2 lít, vì 3 + 1 = 2 + 2. Tổng số lần vẫn bằng N chia 3 làm tròn lên.
Riêng N = 1 thì không có lần 3 lít nào để bớt. Khi đó đổ vào 3 lít rồi lấy ra 2 lít, mất 2 lần.
''', ['7', '6', '1'], lambda r: str(r.randint(1, 24)), _dd2,
    an=[('2', 'Một lần 2 lít.'), ('4', 'Hai lần 2 lít.')],
    lon=[('1000000000000000000', 'Số lớn nhất.'), ('999999999999999998', 'Chia cho 3 dư 2.'), ('999999999999999999', 'Chia hết cho 3.')])


def _bd2(t):
    a, b = map(int, t.split())
    dem = 0
    while a and b:
        a, b = max(a, b) - min(a, b), min(a, b)
        dem += 1
    return dem


bai('thtmr23l1b-b', 5, 'Thuật toán Euclid, gộp nhiều phép trừ', '''
Trên bảng có hai số A và B. Mỗi bước, lấy số lớn hơn trừ đi số nhỏ hơn rồi ghi kết quả thay cho số lớn hơn. Nếu hai số bằng nhau thì thay một trong hai số bằng 0. Dừng lại khi có một số bằng 0.
Hỏi có bao nhiêu bước?
Vào: một dòng gồm hai số A và B.
Ra: số bước.
Giới hạn: 1 ≤ A, B ≤ 10^18.
''', '''
a, b = map(int, input().split())
dem = 0
while b > 0:
    # Trừ b nhiều lần liên tiếp chính là một phép chia
    dem += a // b
    a, b = b, a % b
print(dem)
''', '''
Làm đúng từng bước thì có thể mất tới 10^18 bước, ví dụ khi B = 1. Hãy gộp nhiều bước giống nhau lại.
Khi A lớn hơn B rất nhiều, ta cứ trừ B liên tục cho tới khi A nhỏ hơn B. Số lần trừ đúng bằng phần nguyên của A chia B, và số còn lại chính là phần dư.
Sau đó hai số đổi vai trò cho nhau. Đây chính là thuật toán Euclid để tìm ước chung lớn nhất.
Số phép chia rất ít, chỉ khoảng vài chục, vì phần dư giảm rất nhanh. Nếu lúc đầu A nhỏ hơn B thì phép chia đầu tiên cho 0 rồi hai số tự đổi chỗ.
''', ['10 4', '3 7', '5 5'], lambda r: f'{r.randint(1, 40)} {r.randint(1, 40)}', _bd2,
    an=[('1 1', 'Hai số nhỏ nhất.'), ('1 30', 'Phải trừ số 1 nhiều lần.')],
    lon=[('1000000000000000000 1', 'Nhiều bước nhất.'), ('1 1000000000000000000', 'Số nhỏ đứng trước.'), ('679891637638612258 420196140727489673', 'Hai số Fibonacci liền nhau nên có nhiều phép chia nhất.')])


def _av(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    return f"{n} {m}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}\n{' '.join(str(r.randint(1, 9)) for _ in range(m))}"


def _av2(t):
    _, a, b = dong(t)

    def thu(i, con):
        if i == len(a):
            return 0
        return max([thu(i + 1, con), *(1 + thu(i + 1, con[:j] + con[j + 1:]) for j in range(len(con)) if con[j] >= a[i])])
    return thu(0, b)


bai('thtmr23l1b-c', 5, 'Sắp xếp và hai con trỏ', '''
Có N con robot, con thứ i có sức mạnh A_i. Có M chiến binh, người thứ j có sức mạnh B_j.
Mỗi chiến binh được đấu với nhiều nhất một con robot, và thắng nếu sức mạnh của mình không nhỏ hơn sức mạnh của robot. Mỗi con robot cũng chỉ đấu một lần.
Hãy ghép cặp để thắng được nhiều robot nhất.
Vào: dòng đầu là N và M; dòng hai gồm N số A_i; dòng ba gồm M số B_j.
Ra: số robot nhiều nhất có thể thắng.
Giới hạn: 1 ≤ N, M ≤ 50000, 1 ≤ A_i, B_j ≤ 10^9.
''', '''
n, m = map(int, input().split())
a = sorted(map(int, input().split()))
b = sorted(map(int, input().split()))
# i: số robot yếu nhất đã bị thắng
i = 0
for suc in b:
    if i < n and suc >= a[i]:
        i += 1
print(i)
''', '''
Sắp xếp robot và chiến binh theo sức mạnh tăng dần.
Xét lần lượt từng chiến binh, bắt đầu từ người yếu nhất. Người này nên đấu với con robot yếu nhất chưa bị thắng.
Nếu thắng thì chuyển sang con robot tiếp theo. Nếu không thắng nổi con yếu nhất thì người này không thắng được con nào, cho nghỉ và chuyển sang người tiếp theo.
Cách này không lãng phí người mạnh để đấu với robot yếu. Sau khi sắp xếp, chỉ cần đi qua mỗi danh sách một lần.
''', ['4 3\n5 2 9 4\n3 8 4', '2 2\n7 8\n6 5'], _av, _av2,
    an=[('1 1\n1000000000\n1000000000', 'Hai bên mạnh bằng nhau.'), ('1 3\n1\n1 1 1', 'Chiến binh nhiều hơn robot.')],
    lon=[(['50000 50000\n', R(3, 50000, 1, 1000000000), '\n', R(4, 50000, 1, 1000000000)], 'N và M lớn nhất.'), (['50000 50000\n', R(5, 50000, 400000000, 1000000000), '\n', R(6, 50000, 1, 700000000)], 'Robot mạnh hơn chiến binh.'), (['50000 50000\n', X(50000, '7', ' '), '\n', X(50000, '7', ' ')], 'Mọi sức mạnh đều bằng nhau.')])


def _cd(r):
    n = r.randint(1, 9)
    return f"{n} {r.randint(1, n)}\n{' '.join(str(r.randint(-5, 9)) for _ in range(n))}"


def _cd2(t):
    (n, k), a = dong(t)
    return max(sum(a[i] for i in c) for so in range(1, n + 1) for c in combinations(range(n), so) if all(y - x >= k for x, y in zip(c, c[1:])))


bai('thtmr23l1b-d', 5, 'Quy hoạch động: chọn hoặc không chọn', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N và số K. Hãy chọn ít nhất một số trong dãy sao cho hai số được chọn bất kỳ nằm ở hai vị trí cách nhau từ K trở lên, và tổng các số được chọn là lớn nhất.
Ví dụ K = 2 thì không được chọn hai số đứng cạnh nhau.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: tổng lớn nhất.
Giới hạn: 1 ≤ K ≤ N ≤ 100000, -10^9 ≤ A_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))
# tot[i]: tổng lớn nhất khi chọn ít nhất một số trong i + 1 số đầu tiên
tot = []
for i in range(n):
    chon = a[i]
    if i >= k:
        # Các số chọn trước phải nằm ở vị trí i - k trở về trước, chỉ thêm vào khi có lợi
        chon += max(0, tot[i - k])
    if i == 0:
        tot.append(chon)
    else:
        tot.append(max(chon, tot[i - 1]))
print(tot[n - 1])
''', '''
Đi từ trái sang phải, ở mỗi vị trí i chỉ có hai khả năng: chọn số thứ i hoặc không chọn.
Gọi F(i) là tổng lớn nhất khi chỉ xét i số đầu tiên. Nếu không chọn số thứ i thì kết quả là F(i - 1).
Nếu chọn số thứ i thì các số chọn trước đó phải nằm ở vị trí từ i - K trở về trước, được A_i + F(i - K). Nếu F(i - K) là số âm hoặc không có thì chỉ lấy một mình A_i.
Lấy giá trị lớn hơn trong hai khả năng. Dãy có thể toàn số âm, khi đó phải chọn đúng một số lớn nhất, đừng để kết quả là 0.
''', ['6 2\n4 9 7 3 1 8', '4 3\n-5 -2 -9 -4', '5 1\n1 2 -3 4 5'], _cd, _cd2,
    an=[('1 1\n-1000000000', 'Chỉ có một số.'), ('4 4\n3 1 2 7', 'Chỉ chọn được một số.'), ('4 3\n5 1 1 5', 'Hai số cách nhau vừa đúng K.')],
    lon=[(['100000 2\n', R(3, 100000, -1000000000, 1000000000)], 'N lớn nhất.'), (['100000 100000\n', R(4, 100000, -1000000000, 1000000000)], 'K lớn nhất.'), (['100000 1\n', X(100000, '1000000000', ' ')], 'Được chọn mọi số.')],
    ngoai=('F', 'i'))
