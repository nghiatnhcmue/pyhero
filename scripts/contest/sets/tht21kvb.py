"""Tin học trẻ 2021, vòng khu vực, bảng B. Cách giải công bố: hackmd.io/@Editorial-Slayers/tht21_kvb_fset, tht21_kvb_seq, tht21_kvb_treasure."""
from itertools import product

from kit import A, R, X, bai, dong, so


def _ts2(t):
    n, m = so(t)
    vuong = {i * i for i in range(1, n + 1)}
    dem = 0
    for mat_na in range(1 << n):
        tap = [i + 1 for i in range(n) if mat_na >> i & 1]
        dem += not any(x * y in vuong for i, x in enumerate(tap) for y in tap[:i])
    return dem % m


bai('tht21kvb-a', 5, 'Phân tích ra thừa số nguyên tố, quy tắc nhân', '''
Có N tấm thẻ ghi các số từ 1 đến N, mỗi số đúng một tấm. Bạn chọn ra một số tấm thẻ, có thể không chọn tấm nào hoặc chọn hết.
Một cách chọn là hợp lệ nếu không có hai tấm thẻ nào được chọn mà tích hai số ghi trên đó là số chính phương. Nhắc lại, số chính phương là bình phương của một số nguyên, ví dụ 36 = 6 x 6.
Hãy đếm số cách chọn hợp lệ. Kết quả có thể rất lớn nên chỉ in ra số dư khi chia cho M.
Vào: một dòng gồm hai số N và M.
Ra: số dư khi chia số cách chọn hợp lệ cho M.
Giới hạn: 1 ≤ N ≤ 200000, 2 ≤ M ≤ 10^9.
''', '''
n, m = map(int, input().split())
# loi[x]: phần còn lại của x sau khi bỏ hết các ước là số chính phương
loi = list(range(n + 1))
i = 2
while i * i <= n:
    # Đi từ bình phương nhỏ đến lớn, bình phương lớn nhất chia hết x sẽ ghi sau cùng
    vuong = i * i
    for k in range(1, n // vuong + 1):
        loi[k * vuong] = k
    i += 1
dem = [0] * (n + 1)
for x in range(1, n + 1):
    dem[loi[x]] += 1
tich = 1
for d in dem:
    tich = tich * (d + 1) % m
print(tich)
''', '''
Khi nào tích của hai số là số chính phương? Hãy phân tích hai số ra thừa số nguyên tố, ví dụ 2 và 8, hoặc 3 và 12.
Tích là số chính phương khi mọi thừa số nguyên tố đều có số mũ chẵn. Vì vậy với mỗi số, chỉ cần quan tâm số mũ của từng thừa số là chẵn hay lẻ.
Bỏ khỏi mỗi số ước lớn nhất là số chính phương, ví dụ 12 = 4 x 3 còn lại 3. Hai số có tích là số chính phương đúng khi phần còn lại giống nhau.
Vậy chia các số thành nhóm theo phần còn lại. Trong mỗi nhóm có D số thì chỉ được chọn nhiều nhất một số, tức là có D + 1 cách. Các nhóm không ảnh hưởng nhau nên nhân các kết quả lại.
''', ['4 1000', '9 1000', '8 7'], lambda r: f'{r.randint(1, 12)} {r.choice([2, 3, 10, 97, 1000, 1000000000])}', _ts2,
    an=[('1 2', 'Một tấm thẻ, có hai cách.'), ('1 1000000000', 'M lớn nhất.')],
    lon=[('200000 1000000000', 'N lớn nhất.'), ('200000 999999937', 'N lớn nhất, M là số nguyên tố.'), ('199999 998244353', 'N gần lớn nhất.')],
    ngoai=('D',))


def _ds(r):
    n = r.randint(2, 9)
    a = [r.randint(-4, 4) for _ in range(n)]
    if len(set(a)) == n:
        a[-1] = a[0]
    return f"{n}\n{' '.join(map(str, a))}"


def _ds2(t):
    _, a = dong(t)
    return max(sum(a[i:j + 1]) for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] == a[j])


bai('tht21kvb-b', 5, 'Tổng cộng dồn và từ điển', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N. Hãy chọn một đoạn gồm từ hai số liên tiếp trở lên sao cho số đầu đoạn bằng số cuối đoạn, và tổng các số trong đoạn là lớn nhất.
Dữ liệu luôn có ít nhất hai số bằng nhau.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: tổng lớn nhất.
Giới hạn: 2 ≤ N ≤ 100000, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
# truoc[x]: tổng nhỏ nhất của các số đứng trước một vị trí có giá trị x
truoc = {}
tong = 0
tot = None
for x in a:
    if x in truoc:
        doan = tong + x - truoc[x]
        if tot is None or doan > tot:
            tot = doan
        truoc[x] = min(truoc[x], tong)
    else:
        truoc[x] = tong
    tong += x
print(tot)
''', '''
Gọi S(i) là tổng của i số đầu tiên. Tổng của đoạn từ vị trí j đến vị trí i là S(i) - S(j - 1).
Cố định cuối đoạn ở vị trí i. Để tổng lớn nhất thì S(j - 1) phải nhỏ nhất, với điều kiện A_j = A_i và j đứng trước i.
Dùng một từ điển, với mỗi giá trị x ghi lại S(j - 1) nhỏ nhất trong các vị trí j đã qua có A_j = x.
Đi từ trái sang phải, mỗi vị trí chỉ cần tra từ điển một lần rồi cập nhật. Tổng có thể là số âm, đừng đặt kết quả ban đầu bằng 0.
''', ['7\n2 5 -1 2 -9 5 1', '4\n-3 -8 -3 -8', '3\n4 4 4'], _ds, _ds2,
    an=[('2\n-1000000000 -1000000000', 'Tổng nhỏ nhất.'), ('2\n0 0', 'Tổng bằng 0.'), ('5\n1 -7 1 9 1', 'Chọn hai số ở giữa và cuối.')],
    lon=[(['100000\n', R(3, 100000, -1000000000, 1000000000), ], 'N lớn nhất.'), (['100000\n', R(5, 100000, -20, 20)], 'Nhiều số bằng nhau.'), (['100000\n', X(100000, '1000000000', ' ')], 'Tổng lớn nhất.')],
    ngoai=('S', 'i', 'j'))


def _kb(r):
    n = r.randint(1, 7)
    return f"{n}\n{' '.join(str(r.randint(1, 12)) for _ in range(n))}"


def _kb2(t):
    _, a = dong(t)
    return min(sum(x for x, c in zip(a, chon) if c == 0) for chon in product((-1, 0, 1), repeat=len(a)) if sum(x * c for x, c in zip(a, chon)) == 0)


bai('tht21kvb-c', 5, 'Quy hoạch động theo độ chênh lệch', '''
An và Bình đào được N món đồ cổ, món thứ i trị giá A_i đồng. Hai bạn muốn chia đồ sao cho tổng giá trị phần của hai người bằng nhau. Mỗi món giao trọn cho một người, hoặc để lại tặng bảo tàng.
Hãy chia sao cho tổng giá trị các món tặng bảo tàng là nhỏ nhất. Có thể tặng hết, khi đó hai bạn không ai giữ món nào.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: tổng giá trị nhỏ nhất của các món tặng bảo tàng.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ A_i ≤ 5000, tổng các số A_i không quá 5000.
''', '''
n = int(input())
a = list(map(int, input().split()))
# chia[lech]: tổng giá trị lớn nhất đã chia khi hai phần hơn kém nhau lech đồng
chia = {0: 0}
for x in a:
    moi = dict(chia)
    for lech, tong in chia.items():
        # Đưa cho người đang nhiều hơn, rồi thử đưa cho người đang ít hơn
        for d in (lech + x, abs(lech - x)):
            if moi.get(d, -1) < tong + x:
                moi[d] = tong + x
    chia = moi
print(sum(a) - chia[0])
''', '''
Mỗi món có ba cách: cho An, cho Bình, hoặc tặng bảo tàng. Thử hết thì mất 3^N cách, quá nhiều.
Hai cách chia khác nhau nhưng có cùng độ chênh lệch giữa hai phần thì về sau xử lý giống hệt nhau. Vậy chỉ cần giữ cách nào đã chia được nhiều tiền hơn.
Gọi F(d) là tổng giá trị lớn nhất đã chia cho hai người khi hai phần hơn kém nhau d đồng. Khi xét thêm một món trị giá x, độ chênh lệch d có thể thành d + x hoặc |d - x|.
Kết quả là tổng giá trị tất cả các món trừ đi F(0). Số độ chênh lệch không quá tổng giá trị nên chương trình chạy nhanh. Nhớ tạo bảng mới cho mỗi món để không dùng một món hai lần.
''', ['5\n6 3 3 8 5', '3\n1 2 4', '4\n7 7 2 2'], _kb, _kb2,
    an=[('1\n1', 'Chỉ có một món nên phải tặng.'), ('1\n5000', 'Một món trị giá lớn nhất.'), ('2\n2500 2500', 'Chia đều được hai món.')],
    lon=[(['100\n', X(100, '50', ' ')], 'N lớn nhất, mọi món như nhau.'), (['100\n', A(100, 1, 1)[:1] + [99, 1, 1], ' 50'], 'Các món trị giá từ 1 đến 99, tổng lớn nhất.'), (['100\n', R(3, 100, 1, 98)], 'N lớn nhất, giá trị bất kỳ.'), (['30\n', R(8, 30, 60, 240)], 'Ít món nhưng giá trị lớn.')],
    ngoai=('F', 'd', 'x'))
