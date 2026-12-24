"""VOI 2017, ngày 1."""
from itertools import combinations

from kit import E, L, S, T, X, bai, dong, so


# ---------------------------------------------------------------- Virus
def _vi(r):
    m = r.randint(1, 12)
    q = r.randint(1, 3)
    return f"{m} {q}\n{''.join(r.choice(r.choice(['ab', 'abc'])) for _ in range(m))}\n{' '.join(str(r.randint(0, 5)) for _ in range(q))}"


def _vi2(t):
    _, _, x, *hoi = t.split()
    m = len(x)
    return [max([d for d in range(1, m // 2 + 1) for i in range(m - 2 * d + 1)
                 if sum(a != b for a, b in zip(x[i:i + d], x[i + d:i + 2 * d])) <= int(k)], default=0) for k in hoi]


bai('voi17n1-a', 5, 'So khớp hai đoạn liền nhau, cửa sổ trượt', '''
Mã của một loài virus là xâu gồm M chữ cái thường. Khi sinh sản, virus chép một đoạn mã thành một bản sao đặt ngay sau đoạn đó, nhưng khi chép có thể bị sai ở một số vị trí.
Với một số K, ta nói đoạn gồm L ký tự liên tiếp đã được chép nếu ngay sau nó còn đủ L ký tự nữa, và hai đoạn L ký tự này khác nhau ở không quá K vị trí tương ứng.
Có Q câu hỏi, mỗi câu cho một số K. Hãy tìm L lớn nhất sao cho có đoạn gồm L ký tự đã được chép.
Vào: dòng đầu là M và Q; dòng hai là xâu mã của virus; dòng ba gồm Q số K.
Ra: Q dòng, mỗi dòng là L lớn nhất, bằng 0 nếu không có đoạn nào.
Giới hạn: 1 ≤ M ≤ 1000, 1 ≤ Q ≤ 20, 0 ≤ K ≤ 1000.
''', '''
from itertools import accumulate


def it_sai_nhat(ma, dai):
    """Số vị trí khác nhau ít nhất giữa một đoạn dài dai ký tự và đoạn ngay sau nó."""
    khac = [x != y for x, y in zip(ma, ma[dai:])]
    # tong[i]: số vị trí khác nhau trong i vị trí đầu
    tong = [0] + list(accumulate(khac))
    return min(y - x for x, y in zip(tong, tong[dai:]))


m, q = map(int, input().split())
ma = input().strip()
hoi = list(map(int, input().split()))
sai = [it_sai_nhat(ma, dai) for dai in range(1, m // 2 + 1)]
for k in hoi:
    dap_an = 0
    for i, x in enumerate(sai):
        if x <= k:
            dap_an = i + 1
    print(dap_an)
''', '''
Với mỗi độ dài L, hãy tính một lần duy nhất: số vị trí khác nhau ít nhất giữa một đoạn L ký tự và đoạn ngay sau nó. Có kết quả này thì câu hỏi nào cũng trả lời được ngay.
Hai đoạn bắt đầu ở i và i + L khác nhau tại những vị trí j mà ký tự thứ j khác ký tự thứ j + L, với j chạy từ i tới i + L - 1.
Vậy với mỗi L, lập dãy 0 và 1 cho biết ký tự thứ j có khác ký tự thứ j + L không, rồi tìm L số liên tiếp có tổng nhỏ nhất bằng tổng tiền tố. Tất cả chỉ khoảng M × M / 2 phép tính.
''', ['9 2\nabcabdabd\n0 1', '5 1\nabcde\n0'], _vi, _vi2,
    an=[('1 1\nz\n1000', 'Xâu chỉ có một ký tự nên không có chỗ cho bản sao.'), ('4 3\nabba\n0 1 2', 'Cho phép sai nhiều hơn thì tìm được đoạn dài hơn.')],
    lon=[(['1000 20\n', S(3, 1000, 'acgt'), '\n0 1 2 3 5 8 13 20 30 45 60 80 100 130 160 200 300 400 500 1000'], 'M và Q lớn nhất.'), (['1000 5\n', X(125, 'abcaabcd'), '\n0 1 2 3 4'], 'Mã lặp lại đều đặn.')],
    ten={'K': 'hoi'})


# ---------------------------------------------------------------- Dãy Fibonacci
def _fib(r):
    return f'{r.randint(1, 40)} {r.randint(1, 30)}'


def _fib2(t):
    i, k = so(t)
    f = [0, 1]
    while len(f) < i + k:
        f.append(f[-1] + f[-2])
    for cuoi in range(i, i + k):
        for dau in range(cuoi, i - 1, -1):
            if sum(f[dau:cuoi + 1]) % k == 0:
                return f'{dau} {cuoi}'


bai('voi17n1-b', 5, 'Tổng tiền tố theo số dư, tính nhanh số Fibonacci', '''
Dãy Fibonacci bắt đầu bằng F_1 = 1, F_2 = 1, mỗi số tiếp theo bằng tổng hai số đứng ngay trước.
Cho hai số I và K. Xét K số liên tiếp của dãy, bắt đầu từ F_I. Trong đó luôn có một đoạn gồm một hoặc nhiều số liền nhau có tổng chia hết cho K.
Hãy tìm đoạn như vậy kết thúc sớm nhất. Đoạn đó gồm các số từ F_a tới F_b, trong đó b nhỏ nhất có thể.
Vào: một dòng gồm hai số I và K.
Ra: hai số a và b trên một dòng. Với b nhỏ nhất thì chỉ có đúng một giá trị a.
Giới hạn: 1 ≤ I ≤ 10^15, 1 ≤ K ≤ 10^5.
''', '''
def fibonacci(n, k):
    """Số dư của F_n và F_(n+1) khi chia cho k, tính bằng cách chia đôi n."""
    if n == 0:
        return 0, 1 % k
    a, b = fibonacci(n // 2, k)
    # a = F_m, b = F_(m+1) với m = n // 2
    chan = a * (2 * b - a) % k
    le = (a * a + b * b) % k
    if n % 2 == 0:
        return chan, le
    return le, (chan + le) % k


i, k = map(int, input().split())
x, y = fibonacci(i, k)
# cho[r]: số các số đầu tiên cần cộng lại để tổng có số dư r
cho = {0: 0}
tong = 0
dem = 0
while True:
    tong = (tong + x) % k
    x, y = y, (x + y) % k
    dem += 1
    if tong in cho:
        print(i + cho[tong], i + dem - 1)
        break
    cho[tong] = dem
''', '''
Gọi P_0 = 0 và P_j là tổng của j số đầu tiên tính từ F_I. Tổng của một đoạn bằng hiệu của hai số P, nên tổng chia hết cho K khi hai số P đó có cùng số dư khi chia cho K.
Có K + 1 số P từ P_0 tới P_K mà chỉ có K số dư, nên chắc chắn có hai số trùng số dư. Đi từ trái sang phải, lưu các số dư đã gặp trong từ điển, gặp lại một số dư thì có ngay đoạn kết thúc sớm nhất.
Với I tới 10^15 thì không thể tính lần lượt tới F_I. Dùng công thức chia đôi: F_(2m) = F_m × (2F_(m+1) - F_m) và F_(2m+1) = F_m² + F_(m+1)², mỗi bước đều lấy số dư theo K.
''', ['3 5', '1 1'], _fib, _fib2,
    an=[('6 8', 'Chỉ một số đã chia hết cho K.'), ('1 30', 'Bắt đầu ngay từ đầu dãy.')],
    lon=[('1000000000000000 100000', 'I và K lớn nhất.'), ('999999999999999 99991', 'K là số nguyên tố.'), ('1 100000', 'I nhỏ nhất, K lớn nhất.')],
    ngoai=('a', 'b', 'F', 'P'))


# ---------------------------------------------------------------- Trò chơi
def _choi(r):
    n = r.randint(2, 6)
    canh = [tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(1, 9))]
    return '\n'.join([f'{n} {len(canh)}', *(f'{u} {v} {r.randint(1, 20)}' for u, v in canh)])


def _choi2(t):
    (n, m), *canh = dong(t)
    tot = 0
    for k in range(2, m + 1):
        for chon in combinations(canh, k):
            dinh = [x for u, v, _ in chon for x in (u, v)]
            if all(dinh.count(x) % 2 == 0 for x in set(dinh)):
                toi = {dinh[0]}
                for _ in range(n):
                    toi |= {y for u, v, _ in chon for x, y in ((u, v), (v, u)) if x in toi}
                if toi == set(dinh):
                    diem = [w for _, _, w in chon]
                    tot = max(tot, min(diem) + max(diem))
    return tot


bai('voi17n1-c', 5, 'Cây khung lớn nhất, gộp dần các cạnh đã nằm trên chu trình', '''
Bản đồ trò chơi có N đảo và M cây cầu, cây cầu thứ i nối đảo u với đảo v và ghi điểm W. Có thể có nhiều cây cầu nối cùng hai đảo.
Người chơi xuất phát từ một đảo tùy ý, đi qua một số cây cầu rồi quay về đúng đảo xuất phát. Mỗi cây cầu chỉ được đi qua nhiều nhất một lần, còn đảo thì được đi qua nhiều lần.
Điểm của chuyến đi bằng tổng của số điểm nhỏ nhất và số điểm lớn nhất trong các cây cầu đã đi qua. Tìm số điểm lớn nhất.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng gồm ba số u v W.
Ra: số điểm lớn nhất, hoặc 0 nếu không có chuyến đi nào.
Giới hạn: 2 ≤ N ≤ 10000, 1 ≤ M ≤ 30000, 1 ≤ W ≤ 10^6. Các đảo đánh số từ 1 tới N, u khác v.
''', '''
import sys


def goc(cha, x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x


doc = sys.stdin.readline
n, m = map(int, doc().split())
cau = [tuple(map(int, doc().split())) for _ in range(m)]
cau.sort(key=lambda c: -c[2])

# Dựng rừng khung lớn nhất. thua: các cây cầu còn lại, điểm giảm dần
nhom = list(range(n + 1))
ke = [[] for _ in range(n + 1)]
thua = []
for u, v, w in cau:
    a = goc(nhom, u)
    b = goc(nhom, v)
    if a == b:
        thua.append((u, v, w))
    else:
        nhom[a] = b
        ke[u].append((v, w))
        ke[v].append((u, w))

# Treo mỗi cây lên một gốc. len_tren[x]: đảo ngay phía trên, diem[x]: điểm của cây cầu nối lên
len_tren = [0] * (n + 1)
diem = [0] * (n + 1)
sau = [0] * (n + 1)
for r in range(1, n + 1):
    if sau[r] == 0:
        sau[r] = 1
        ngan = [r]
        while ngan:
            x = ngan.pop()
            for y, w in ke[x]:
                if sau[y] == 0:
                    sau[y] = sau[x] + 1
                    len_tren[y] = x
                    diem[y] = w
                    ngan.append(y)

# gop: gộp các đảo mà cây cầu nối lên trên đã nằm trong một chuyến đi
gop = list(range(n + 1))
tot = 0
for u, v, w in thua:
    u = goc(gop, u)
    v = goc(gop, v)
    while u != v:
        if sau[u] < sau[v]:
            u, v = v, u
        tot = max(tot, diem[u] + w)
        gop[u] = len_tren[u]
        u = goc(gop, u)
print(tot)
''', '''
Giả sử đã biết điểm nhỏ nhất của chuyến đi là x. Khi đó chỉ được dùng các cây cầu từ x điểm trở lên, và mọi cây cầu nằm trên một vòng khép kín của phần đó đều có thể là cây cầu lớn nhất.
Xét các cây cầu theo điểm giảm dần. Cây cầu nối hai đảo chưa đi lại được với nhau thì đưa vào cây khung. Cây cầu nối hai đảo đã đi lại được tạo ra một vòng khép kín gồm nó và đường đi trên cây khung, nó chính là cây cầu nhỏ nhất của vòng.
Với mỗi cây cầu trên cây khung, vòng đầu tiên chứa nó là vòng có điểm nhỏ nhất cao nhất. Vì vậy mỗi cây cầu chỉ cần xét một lần: xét xong thì gộp hai đảo ở hai đầu lại để lần sau nhảy qua luôn. Đáp án là tổng lớn nhất của điểm cây cầu trên cây khung và điểm cây cầu vừa tạo ra vòng.
''', ['5 6\n1 2 9\n2 3 4\n3 1 6\n3 4 8\n4 5 7\n5 3 2', '3 2\n1 2 5\n2 3 7'], _choi, _choi2,
    an=[('2 2\n1 2 1000000\n2 1 1', 'Đi rồi về bằng hai cây cầu khác nhau.'), ('2 1\n1 2 3', 'Không quay về được.'), ('4 4\n1 2 5\n2 3 5\n3 4 5\n4 1 5', 'Mọi cây cầu cùng số điểm.')],
    lon=[(['10000 30000\n', E(3, 10000, 30000, [1, 1000000])], 'N và M lớn nhất.'), (['10000 19999\n', T(4, 10000, 1, [500000, 1000000]), '\n', L(5, 10000, [1, 5000], [5001, 10000], [1, 400000])], 'Cây khung là một đường rất dài.'),
         (['10000 9999\n', T(6, 10000, 0, [1, 1000])], 'Không có vòng khép kín nào.')],
    ten={'W': '[d[2] for d in dong[1:]]'})
