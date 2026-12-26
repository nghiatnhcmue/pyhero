"""Olympic Tin học Miền Trung - Tây Nguyên 2023, vòng sơ loại, bảng chuyên Tin. Lời giải công bố: hackmd.io/@lqdoj/rJA1ESQk3.

Bài đầu tiên của đề (TEAMBUILDING) không được công bố đủ nội dung nên không có trong danh sách.
"""
from kit import A, R, T, X, bai, bo_de, dong

bo_de('olpmttn23', 'Olympic Miền Trung - Tây Nguyên 2023, sơ loại chuyên Tin (3 bài)', 'khu-vuc', 2023, 120, [('Chợ trái cây', 100), ('Khoảng cách', 100), ('Trò chơi lá bài', 100)])


def _cho(r):
    n = r.randint(1, 6)
    return f"{n} {r.randint(1, 90)}\n{' '.join(str(r.randint(1, 12)) for _ in range(n))}"


def _cho2(t):
    (n, m), a = dong(t)
    i = dem = 0
    while m >= min(a):
        if m >= a[i]:
            m -= a[i]
            dem += 1
        i = (i + 1) % n
    return dem


bai('olpmttn23-a', 5, 'Gộp nhiều vòng giống nhau bằng phép chia', '''
Khu chợ có N quầy trái cây xếp thành vòng tròn, quầy thứ i bán mỗi quả giá A_i đồng. Bạn Hoa mang theo M đồng, bắt đầu từ quầy 1 rồi đi lần lượt qua quầy 2, quầy 3... Sau quầy N lại tới quầy 1.
Mỗi khi tới một quầy, nếu đủ tiền thì Hoa mua đúng một quả, không đủ thì bỏ qua. Hoa dừng lại khi không còn đủ tiền mua quả rẻ nhất trong chợ.
Hỏi Hoa mua được tất cả bao nhiêu quả?
Vào: dòng đầu là N và M; dòng hai gồm N số A_i.
Ra: số quả mua được.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ M ≤ 10^18, 1 ≤ A_i ≤ 10^9.
''', '''
def so_qua(a, m):
    dem = 0
    re_nhat = min(a)
    while m >= re_nhat:
        # Đi thử một vòng: mua được bao nhiêu quả, hết bao nhiêu tiền
        qua = 0
        tien = 0
        for gia in a:
            if tien + gia <= m:
                tien += gia
                qua += 1
        # Lặp lại đúng vòng này cho tới khi không đủ tiền
        dem += qua * (m // tien)
        m %= tien
    return dem


n, m = map(int, input().split())
a = list(map(int, input().split()))
print(so_qua(a, m))
''', '''
Đi từng quầy một thì quá chậm, vì với 10^18 đồng Hoa có thể mua tới 10^18 quả.
Hãy đi thử một vòng quanh chợ, đếm số quả mua được và số tiền đã tiêu trong vòng đó. Nếu số tiền còn lại vẫn đủ cho một vòng như vậy thì vòng sau diễn ra y hệt.
Vì vậy gộp các vòng giống nhau lại: số vòng bằng số tiền đang có chia cho số tiền của một vòng, lấy phần nguyên. Số tiền còn lại là phần dư.
Sau đó đi thử một vòng mới với số tiền còn lại. Mỗi lần như vậy số tiền giảm đi hơn một nửa, nên chỉ phải đi thử nhiều nhất khoảng 60 vòng.
''', ['3 25\n5 2 7', '2 10\n20 30', '4 100\n9 40 1 25'], _cho, _cho2,
    an=[('1 1\n1', 'Một quầy, vừa đủ tiền mua một quả.'), ('2 5\n4 3', 'Mua xong quả đầu tiên thì hết tiền.')],
    lon=[(['10000 1000000000000000000\n', R(3, 10000, 1, 1000000000)], 'N và M lớn nhất.'), (['10000 999999999999999999\n', X(9999, '1000000000', ' '), ' 1'], 'Chỉ có một quầy bán rẻ.'), (['10000 1000000000000000000\n', X(10000, '1', ' ')], 'Mua được nhiều quả nhất.')])


def _kc(r):
    n = r.randint(2, 7)
    k = r.randint(2, n)
    q = r.randint(1, 3)
    return '\n'.join([f'{n} {k} {q}', ' '.join(map(str, r.sample(range(1, n + 1), k))), ' '.join(str(r.randint(1, n)) for _ in range(q)), *(f'{i} {r.randint(1, i - 1)} {r.randint(1, 9)}' for i in range(2, n + 1))])


def _kc2(t):
    (n, _, _), quan, hoi, *duong = dong(t)
    xa = [[0 if i == j else 10 ** 15 for j in range(n + 1)] for i in range(n + 1)]
    for u, v, w in duong:
        xa[u][v] = xa[v][u] = w
    for g in range(1, n + 1):
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                xa[i][j] = min(xa[i][j], xa[i][g] + xa[g][j])
    return [min(xa[u][v] for v in quan if v != u) for u in hoi]


bai('olpmttn23-b', 5, 'Tìm đường đi ngắn nhất từ nhiều điểm cùng lúc', '''
Thành phố có N ngã tư, đánh số từ 1 tới N, nối với nhau bằng N - 1 con đường hai chiều. Từ ngã tư nào cũng đi được tới mọi ngã tư khác. Có K ngã tư khác nhau, mỗi nơi có một quán nước.
Có Q bạn, bạn thứ j đang ở ngã tư U_j và muốn tới quán nước gần nhất nằm ở một ngã tư khác với chỗ đang đứng. Hãy tính độ dài đường đi ngắn nhất của từng bạn.
Vào: dòng đầu là N, K, Q; dòng hai gồm K số là các ngã tư có quán nước; dòng ba gồm Q số U_j; N - 1 dòng cuối, mỗi dòng gồm ba số A B W, nghĩa là có con đường dài W mét nối ngã tư A với ngã tư B.
Ra: Q dòng, mỗi dòng là câu trả lời cho một bạn.
Giới hạn: 2 ≤ K ≤ N ≤ 10000, 1 ≤ Q ≤ 200, 1 ≤ W ≤ 10^9, 1 ≤ U_j ≤ N.
''', '''
import heapq
import sys


def hai_quan_gan_nhat():
    """Với mỗi ngã tư: khoảng cách tới hai quán nước khác nhau gần nhất, dạng (khoảng cách, quán)."""
    gan = [[] for _ in range(n + 1)]
    cho = [(0, x, x) for x in quan]
    while cho:
        xa, u, nguon = heapq.heappop(cho)
        if len(gan[u]) == 2 or gan[u] and gan[u][0][1] == nguon:
            continue
        gan[u].append((xa, nguon))
        for v, w in ke[u]:
            heapq.heappush(cho, (xa + w, v, nguon))
    return gan


doc = sys.stdin.readline
n, k, q = map(int, doc().split())
quan = list(map(int, doc().split()))
hoi = list(map(int, doc().split()))
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    a, b, w = map(int, doc().split())
    ke[a].append((b, w))
    ke[b].append((a, w))
gan = hai_quan_gan_nhat()
for u in hoi:
    # Quán gần nhất có thể ở ngay chỗ đang đứng, khi đó lấy quán thứ hai
    print(next(xa for xa, nguon in gan[u] if nguon != u))
''', '''
Nếu tìm đường riêng cho từng bạn thì phải đi qua cả bản đồ rất nhiều lần. Hãy làm ngược lại: xuất phát từ tất cả các quán nước cùng một lúc.
Dùng thuật toán Dijkstra với hàng đợi ưu tiên: ban đầu đưa mọi quán nước vào hàng đợi với khoảng cách 0. Mỗi lần lấy ra vị trí có khoảng cách nhỏ nhất rồi lan sang các ngã tư bên cạnh.
Nếu bạn đang đứng ngay ở ngã tư có quán nước thì quán gần nhất chính là chỗ đang đứng, không được tính. Vì vậy với mỗi ngã tư cần nhớ hai quán nước khác nhau gần nhất.
Khi lấy ra một vị trí, ghi kèm quán nước đã xuất phát. Ngã tư đã có đủ hai quán, hoặc đã có đúng quán này rồi, thì bỏ qua. Mỗi ngã tư chỉ được xử lý nhiều nhất hai lần.
''', ['5 2 3\n1 4\n1 3 5\n2 1 4\n3 2 1\n4 3 6\n5 3 2', '2 2 2\n1 2\n2 1\n1 2 10'], _kc, _kc2,
    an=[('3 3 3\n3 1 2\n1 2 3\n1 2 5\n3 2 4', 'Ngã tư nào cũng có quán nước.')],
    lon=[(['10000 2 200\n1 10000\n1 10000 ', R(3, 198, 1, 10000), '\n', T(4, 10000, 3, [1, 1000000000])], 'Bản đồ dài, chỉ có hai quán nước.'), (['10000 5000 200\n', A(5000, 2, 2), '\n', R(6, 200, 1, 10000), '\n', T(7, 10000, 10000, [1000000000, 1000000000])], 'Rất nhiều quán nước, đường nào cũng dài nhất.')],
    ten={'K': 'dong[0][1]', 'W': '[x[2] for x in dong[3:]]', 'U': 'dong[2]', 'Q': 'dong[0][2]'}, ngoai=('A', 'B'))


def _lb(r):
    n = r.randint(1, 9)
    return f"{n}\n{' '.join(str(r.randint(-6, 6)) for _ in range(n))}"


def _lb2(t):
    (n,), a = dong(t)
    return max(sum(a[i:j]) - max(a[i:j]) for i in range(n) for j in range(i + 1, n + 1))


bai('olpmttn23-c', 5, 'Cố định số lớn nhất rồi tìm đoạn có tổng lớn nhất', '''
Có N lá bài xếp thành một hàng, lá thứ i ghi số A_i. Hai bạn An và Bình chơi một ván như sau: An chọn một đoạn gồm ít nhất một lá bài đứng liền nhau, sau đó Bình bỏ đi lá bài ghi số lớn nhất trong đoạn đó. Điểm của An bằng tổng các số còn lại trong đoạn. Nếu không còn lá nào thì An được 0 điểm.
Hãy tính số điểm lớn nhất mà An có thể đạt được.
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: số điểm lớn nhất của An.
Giới hạn: 1 ≤ N ≤ 20000, -30 ≤ A_i ≤ 30.
''', '''
def tong_lon_nhat(a, m):
    """Tổng lớn nhất của một đoạn không có số nào lớn hơn m, được phép là đoạn rỗng."""
    lon = 0
    tong = 0
    for x in a:
        if x > m:
            tong = 0
        else:
            tong = max(0, tong + x)
            lon = max(lon, tong)
    return lon


n = int(input())
a = list(map(int, input().split()))
diem = 0
# Số lớn nhất không dương thì các số còn lại cũng không dương, An không được thêm điểm
for m in range(1, 31):
    diem = max(diem, tong_lon_nhat(a, m) - m)
print(diem)
''', '''
Nếu biết trước số lớn nhất trong đoạn là M thì chỉ cần tìm đoạn có tổng lớn nhất, rồi trừ đi M.
Các số chỉ từ -30 tới 30, nên hãy thử từng giá trị của M. Nếu M không dương thì các số còn lại trong đoạn cũng không dương, nên chỉ cần thử M từ 1 tới 30.
Với mỗi M, tìm đoạn có tổng lớn nhất mà không chứa số nào lớn hơn M. Đi từ trái sang phải và giữ tổng của đoạn đang xét: gặp số lớn hơn M hoặc tổng bị âm thì bắt đầu lại từ đầu.
Nếu đoạn tìm được có số lớn nhất nhỏ hơn M thì ta đã trừ nhiều hơn mức cần trừ, kết quả chỉ nhỏ hơn thực tế. Đáp án đúng vẫn xuất hiện khi thử đúng giá trị M.
Điểm của An không bao giờ âm, vì An luôn có thể chọn một lá bài duy nhất để được 0 điểm.
''', ['5\n5 -2 10 -1 4', '3\n-3 -1 -2', '4\n7 7 -30 8'], _lb, _lb2,
    an=[('1\n30', 'Chỉ có một lá bài.'), ('2\n-30 -30', 'Các số nhỏ nhất.')],
    lon=[(['20000\n', R(3, 20000, -30, 30)], 'N lớn nhất.'), (['20000\n', X(20000, '30', ' ')], 'Mọi lá bài đều ghi số lớn nhất.'), (['20000\n', R(4, 20000, -20, 30)], 'Nhiều số dương hơn số âm.')],
    ngoai=('M',))
