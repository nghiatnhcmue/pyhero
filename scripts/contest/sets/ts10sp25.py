"""Tuyển sinh lớp 10 chuyên Tin, Đại học Sư phạm Hà Nội 2025. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from itertools import combinations

from kit import R, X, bai, bo_de, dong, so

bo_de('ts10sp25', 'Vào lớp 10 chuyên Tin Đại học Sư phạm Hà Nội 2025', 'khu-vuc', 2025, 150, [('Ước nguyên tố', 2.5), ('Chạy tiếp sức', 2.5), ('Những gói kẹo', 2.5), ('Lời chào', 2.5)])


# ---------------------------------------------------------------- Ước nguyên tố
def _un2(t):
    (n, _), hoi = dong(t)

    def lon_nhat(x):
        d = 2
        while x > d:
            if x % d == 0:
                x //= d
            else:
                d += 1
        return x
    return [sum(lon_nhat(x) <= k for x in range(2, n + 1)) for k in hoi]


def _un(r):
    q = r.randint(1, 4)
    return f"{r.randint(2, 60)} {q}\n{' '.join(str(r.randint(1, 20)) for _ in range(q))}"


bai('ts10sp25-a', 5, 'Sàng nguyên tố và cộng dồn', '''
Với mỗi số nguyên X từ 2 trở lên, gọi F(X) là ước nguyên tố lớn nhất của X. Ví dụ F(12) = 3, F(7) = 7.
Cho số N và Q câu hỏi. Mỗi câu hỏi cho số K, hãy đếm số X từ 2 tới N có F(X) không vượt quá K.
Vào: dòng đầu là N và Q; dòng hai gồm Q số K.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 2 ≤ N ≤ 200000, 1 ≤ Q ≤ 400, 1 ≤ K ≤ 200000.
''', '''
n, q = map(int, input().split())
k = list(map(int, input().split()))
# lon[x]: ước nguyên tố lớn nhất của x
lon = [0] * (n + 1)
for p in range(2, n + 1):
    if lon[p] == 0:
        # p là số nguyên tố, ghi đè lên mọi bội của p
        lon[p::p] = [p] * (n // p)
# dem[v]: số các số x có ước nguyên tố lớn nhất không vượt quá v
dem = [0] * (n + 1)
for x in range(2, n + 1):
    dem[lon[x]] += 1
for v in range(1, n + 1):
    dem[v] += dem[v - 1]
for x in k:
    print(dem[min(x, n)])
''', '''
Trước hết cần biết ước nguyên tố lớn nhất của mọi số từ 2 tới N. Phân tích từng số thì chậm, hãy dùng cách sàng.
Đi qua các số nguyên tố P từ nhỏ tới lớn. Với mỗi P, ghi P vào mọi bội của nó, ghi đè lên giá trị cũ. Số được ghi sau cùng chính là ước nguyên tố lớn nhất.
Khi đi tới số P mà chưa có gì được ghi thì P không có ước nguyên tố nào nhỏ hơn, nên P là số nguyên tố.
Đếm xem mỗi giá trị F xuất hiện bao nhiêu lần, rồi cộng dồn. Khi đó mỗi câu hỏi chỉ cần tra bảng một lần. Nếu K lớn hơn N thì lấy K bằng N.
''', ['12 3\n2 3 5', '10 2\n1 100'], _un, _un2,
    an=[('2 1\n1', 'Không có số nào.'), ('2 1\n2', 'Chỉ có số 2.')],
    lon=[(['200000 400\n1 200000 ', R(3, 398, 1, 200000)], 'N và Q lớn nhất.'), (['200000 400\n', R(4, 400, 1, 100)], 'Các số K nhỏ.')],
    ngoai=('X', 'F', 'P'))


# ---------------------------------------------------------------- Chạy tiếp sức
def _ct(r):
    n = r.randint(1, 8)
    return f"{n}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}"


def _ct2(t):
    n, *a = so(t)
    return max(sum(a[:i]) for i in range(n + 1) for j in range(i, n + 1) if sum(a[:i]) <= sum(a[i:j]) <= sum(a[j:]))


bai('ts10sp25-b', 5, 'Tổng cộng dồn và hai con trỏ', '''
Đường chạy tiếp sức được chia thành N chặng, chặng thứ i dài A_i mét. Ba bạn An, Bình, Cường chạy nối tiếp nhau: An chạy một số chặng đầu tiên, Bình chạy một số chặng tiếp theo, Cường chạy các chặng còn lại. Có thể có bạn không phải chạy chặng nào.
Bình chạy không ngắn hơn An, và Cường chạy không ngắn hơn Bình.
Trong các cách chia thỏa mãn, quãng đường An chạy dài nhất là bao nhiêu mét?
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: quãng đường dài nhất An có thể chạy.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
cong = [0]
for x in a:
    cong.append(cong[-1] + x)
tong = cong[n]
dai = 0
j = 0
for an in cong:
    if 3 * an > tong:
        break
    # Bình dừng sớm nhất có thể: An và Bình chạy tổng cộng ít nhất hai lần đường của An
    while cong[j] < 2 * an:
        j += 1
    binh = cong[j] - an
    cuong = tong - cong[j]
    if cuong >= binh:
        dai = an
print(dai)
''', '''
Gọi C_i là tổng độ dài của i chặng đầu tiên. Nếu An chạy i chặng, An và Bình cùng nhau chạy j chặng thì ba quãng đường là C_i, C_j - C_i và C_N - C_j.
Khi đã biết i, nên cho Bình dừng ở đâu? Bình phải chạy ít nhất bằng An, và Bình chạy càng ít thì Cường càng dễ chạy không ngắn hơn Bình. Vậy chọn j nhỏ nhất có C_j từ 2 × C_i trở lên.
Sau đó chỉ cần kiểm tra Cường có chạy không ngắn hơn Bình hay không.
Khi i tăng thì j chỉ tăng chứ không giảm, nên dùng hai con trỏ, tổng cộng chỉ đi qua dãy hai lần. Quãng đường của An tăng dần theo i nên lần thỏa mãn cuối cùng cho đáp án.
''', ['6\n3 2 4 1 5 6', '3\n9 1 1', '4\n1 1 1 1'], _ct, _ct2,
    an=[('1\n5', 'Chỉ có một chặng, Cường phải chạy.'), ('3\n7 7 7', 'Chia đều cho ba bạn.')],
    lon=[(['100000\n', X(100000, '1000000000', ' ')], 'N lớn nhất, các chặng dài bằng nhau.'), (['100000\n', R(3, 100000, 1, 1000000000)], 'Các chặng dài ngắn ngẫu nhiên.')],
    ngoai=('C', 'i', 'j'))


# ---------------------------------------------------------------- Những gói kẹo
def _gk(r):
    n = r.randint(2, 7)
    return f"{n} {r.randint(1, n - 1)}\n{' '.join(str(r.randint(0, 12)) for _ in range(n))}"


def _gk2(t):
    (n, m), a = dong(t)
    tot = 10 ** 9
    for x in range(sum(a) // m + 1):
        for nhom in combinations(a, m):
            tot = min(tot, max(sum(max(0, x - v) for v in nhom), sum(max(0, v - x) for v in nhom)))
    return tot


bai('ts10sp25-c', 5, 'Sắp xếp, cộng dồn và tìm kiếm nhị phân', '''
Có N gói kẹo, gói thứ i có A_i viên. Mỗi giây, bạn Linh lấy một viên kẹo từ một gói bỏ sang một gói khác.
Linh muốn có ít nhất M gói có số viên bằng nhau. Hỏi cần ít nhất bao nhiêu giây?
Vào: dòng đầu là N và M; dòng hai gồm N số A_i.
Ra: số giây ít nhất.
Giới hạn: 2 ≤ N ≤ 30000, 1 ≤ M < N, 0 ≤ A_i ≤ 10^9.
''', '''
from bisect import bisect_left


def chi_phi(l, x):
    """Số giây để m gói bắt đầu từ gói thứ l đều có x viên."""
    r = l + m
    giua = bisect_left(a, x, l, r)
    thieu = x * (giua - l) - (cong[giua] - cong[l])
    thua = cong[r] - cong[giua] - x * (r - giua)
    return max(thieu, thua)


n, m = map(int, input().split())
a = sorted(map(int, input().split()))
cong = [0]
for x in a:
    cong.append(cong[-1] + x)
tot = cong[n]
for l in range(n - m + 1):
    # Số viên chung nên gần với trung bình cộng của m gói
    x = (cong[l + m] - cong[l]) // m
    tot = min(tot, chi_phi(l, x))
    if (x + 1) * m <= cong[n]:
        tot = min(tot, chi_phi(l, x + 1))
print(tot)
''', '''
Giả sử đã chọn M gói và muốn mỗi gói có X viên. Có gói thiếu, có gói thừa. Mỗi giây có thể vừa bớt một viên thừa vừa bù một viên thiếu, nên số giây bằng số lớn hơn trong hai số: tổng số viên thiếu và tổng số viên thừa. Phần chênh lệch thì lấy từ các gói ngoài hoặc bỏ sang các gói ngoài.
Nên chọn M gói nào? Sắp xếp các gói theo số viên, M gói đứng liền nhau luôn là lựa chọn tốt nhất vì chúng gần bằng nhau nhất.
Nên chọn X bằng bao nhiêu? X tăng thì số viên thiếu tăng, số viên thừa giảm. Hai số này gần bằng nhau khi X gần với trung bình cộng của M gói. Chỉ cần thử trung bình cộng làm tròn xuống và làm tròn lên. Tổng số viên cần có là M × X, không được vượt quá tất cả số kẹo đang có.
Dùng tổng cộng dồn và tìm kiếm nhị phân để tính nhanh số viên thiếu và số viên thừa.
''', ['5 3\n1 9 4 6 5', '4 2\n0 0 7 3', '3 2\n0 0 1'], _gk, _gk2,
    an=[('2 1\n0 0', 'Một gói thì luôn đạt yêu cầu.'), ('4 3\n0 0 0 1', 'Không đủ kẹo để tăng số viên chung lên.'), ('5 4\n2 2 2 2 9', 'Đã có sẵn bốn gói bằng nhau.')],
    lon=[(['30000 15000\n', R(3, 30000, 0, 1000000000)], 'N lớn nhất.'), (['30000 29999\n', R(4, 30000, 0, 1000000000)], 'Gần như mọi gói phải bằng nhau.'), (['30000 1000\n', R(5, 30000, 0, 2000)], 'Nhiều gói có số viên giống nhau.'), ('3 2\n0 1000000000 1000000000', 'Hai gói nhiều kẹo nhất đã bằng nhau.')],
    ngoai=('X',))


# ---------------------------------------------------------------- Lời chào
def _lc(r):
    n = r.randint(2, 9)
    k = r.randint(2, min(n, 5))
    return '\n'.join([f'{n} {k} {r.randint(1, 12)}', *(f'{x} {r.choice([1, -1])}' for x in r.sample(range(1, n + 1), k))])


def _lc2(t):
    (n, _, giay), *kien = dong(t)
    # Chia mỗi đoạn làm đôi để thấy được cả những lần gặp ở giữa hai cột mốc
    cho = [2 * x for x, _ in kien]
    chao = [0] * len(kien)
    for _ in range(2 * giay):
        cho = [(p + d) % (2 * n) for p, (_, d) in zip(cho, kien)]
        for i, p in enumerate(cho):
            chao[i] += sum(p == q and kien[i][1] != kien[j][1] for j, q in enumerate(cho))
    return chao


bai('ts10sp25-d', 5, 'Đếm số lần gặp nhau bằng phép chia', '''
Quanh một hồ nước tròn có N cột mốc cách đều nhau, đánh số từ 1 tới N theo chiều kim đồng hồ. Có K con kiến đứng ở K cột mốc khác nhau. Mỗi con đi theo một chiều cố định, mỗi giây đi được đúng một đoạn giữa hai cột mốc cạnh nhau. Con thứ i bắt đầu ở cột mốc P_i và đi theo chiều C_i: 1 là theo chiều kim đồng hồ, -1 là ngược chiều kim đồng hồ.
Mỗi khi hai con kiến đi ngược chiều gặp nhau, chúng chạm râu chào nhau một lần rồi đi tiếp. Hai con có thể gặp nhau ở cột mốc hoặc ở giữa hai cột mốc.
Hỏi sau T giây, mỗi con kiến đã chào bao nhiêu lần? Lần gặp đúng vào giây thứ T cũng được tính.
Vào: dòng đầu là N, K, T; K dòng tiếp theo, mỗi dòng gồm hai số P_i C_i.
Ra: K dòng, dòng thứ i là số lần chào của con kiến thứ i.
Giới hạn: 2 ≤ N ≤ 10^9, 2 ≤ K ≤ 200, 1 ≤ T ≤ 10^9, 1 ≤ P_i ≤ N, số kiến không nhiều hơn số cột mốc.
''', '''
n, k, t = map(int, input().split())
kien = [tuple(map(int, input().split())) for _ in range(k)]
chao = [0] * k
for i in range(k):
    for j in range(k):
        if kien[i][1] == 1 and kien[j][1] == -1:
            # Đi theo chiều kim đồng hồ từ con i tới con j thì cách bao nhiêu đoạn
            xa = (kien[j][0] - kien[i][0]) % n
            if 2 * t >= xa:
                lan = (2 * t - xa) // n + 1
                chao[i] += lan
                chao[j] += lan
for x in chao:
    print(x)
''', '''
Chỉ những cặp kiến đi ngược chiều mới gặp nhau. Hãy tính số lần gặp của từng cặp rồi cộng lại.
Xét con i đi theo chiều kim đồng hồ và con j đi ngược lại. Gọi D là số đoạn khi đi từ con i tới con j theo chiều kim đồng hồ. Mỗi giây hai con tiến lại gần nhau 2 đoạn.
Lần gặp đầu tiên xảy ra khi hai con đã đi tổng cộng D đoạn. Sau đó, cứ đi tổng cộng thêm N đoạn, tức là đủ một vòng hồ, thì lại gặp nhau.
Sau T giây hai con đi được tổng cộng 2 × T đoạn. Nếu 2 × T nhỏ hơn D thì chưa gặp lần nào, ngược lại số lần gặp bằng (2 × T - D) // N + 1.
''', ['8 3 5\n1 1\n4 -1\n7 1', '5 2 1\n1 1\n4 -1'], _lc, _lc2,
    an=[('2 2 1\n1 1\n2 -1', 'Hồ nhỏ nhất.'), ('6 3 9\n1 1\n2 1\n5 1', 'Mọi con đi cùng chiều nên không gặp nhau.')],
    lon=[(['1000000000 200 1000000000\n1 1\n1000000000 -1\n', '\n'.join(f'{5000000 * i} {1 if i * i % 7 < 3 else -1}' for i in range(1, 199))], 'Hồ lớn nhất, nhiều kiến nhất.'), (['200 200 999999999\n', '\n'.join(f'{i} {-1 if i % 3 else 1}' for i in range(1, 201))], 'Cột mốc nào cũng có kiến.')],
    ten={'P': '[x[0] for x in dong[1:]]'}, ngoai=('D', 'C', 'i', 'j'))
