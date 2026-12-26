"""ICPC miền Bắc 2024. PyHero viết lại đề, lời giải và test.

Đề gốc chỉ có dạng ảnh. Bài đổi câu hỏi để chỉ có một đáp số:
d: đề gốc yêu cầu in cả thứ tự làm việc, bản này chỉ hỏi số ngày.
Các bài còn lại giữ nguyên yêu cầu, chỉ giảm kích thước hoặc nói rõ thêm.
"""
from itertools import combinations, permutations, product

from kit import B, L, R, X, bai, dong


def _coc2(t):
    (n, d, h), a = dong(t)
    kq = -1
    for k in range(n):
        for c in combinations(range(1, n - 1), k):
            v = [0, *c, n - 1] if n > 1 else [0]
            if all(y - x <= d and abs(a[x] - a[y]) <= h for x, y in zip(v, v[1:])):
                tong = sum(a[x] for x in v)
                kq = tong if kq < 0 else min(kq, tong)
    return kq


bai('icpc24mb-a', 4, 'Quy hoạch động', '''
Có N cái cọc trên một đường thẳng, cọc thứ i đứng ở tọa độ i và cao A_i. Người ta muốn căng dây từ cọc 1 tới cọc N, mắc qua một số cọc ở giữa theo thứ tự từ trái sang phải.
Hai cọc liên tiếp có mắc dây phải cách nhau không quá D, và độ cao của chúng chênh nhau không quá H.
Hãy chọn các cọc mắc dây sao cho tổng độ cao của chúng nhỏ nhất, tính cả cọc 1 và cọc N.
Vào: dòng đầu là N, D và H; dòng thứ hai gồm N số A_i.
Ra: tổng độ cao nhỏ nhất, hoặc -1 nếu không căng được dây.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ D ≤ N, 1 ≤ H ≤ 10000, 1 ≤ A_i ≤ 10000.
''', '''
VO_CUC = 10 ** 9
n, d, h = map(int, input().split())
a = list(map(int, input().split()))
# tot[i]: tổng nhỏ nhất khi dây đã căng tới cọc thứ i
tot = [a[0]]
for i in range(1, n):
    truoc = [tot[j] for j in range(max(0, i - d), i) if abs(a[i] - a[j]) <= h]
    tot.append(min(truoc, default=VO_CUC) + a[i])
print(tot[-1] if tot[-1] < VO_CUC else -1)
''', '''
Gọi tot[i] là tổng độ cao nhỏ nhất khi dây đã căng từ cọc 1 tới cọc i.
Cọc mắc dây ngay trước cọc i phải là cọc j với i - D ≤ j < i và độ cao chênh không quá H.
Vậy tot[i] bằng A_i cộng với số nhỏ nhất trong các tot[j] thỏa mãn.
Nếu không có cọc j nào phù hợp thì đặt tot[i] là một số rất lớn. Đáp số là tot của cọc N, in -1 nếu nó vẫn rất lớn.
''', ['7 3 2\n3 5 2 4 6 1 2', '4 2 1\n1 5 5 1'], lambda r: f"{(n := r.randint(1, 9))} {r.randint(1, r.choice([min(3, n), n]))} {r.randint(1, 4)}\n{' '.join(str(r.randint(1, 8)) for _ in range(n))}", _coc2,
    an=[('1 1 1\n7', 'Chỉ có một cọc.'), ('2 1 3\n4 7', 'Chênh nhau đúng bằng H.'), ('2 2 3\n4 8', 'Chênh nhau quá H.'), ('6 5 9\n1 9 9 9 9 1', 'Căng thẳng từ cọc đầu tới cọc cuối.')],
    lon=[(['500 500 10000\n', R(3, 499, 1, 10000), ' 10000'], 'Các số lớn nhất.'), (['500 1 10000\n', X(500, '10000', ' ')], 'Phải mắc qua mọi cọc.'), (['500 40 700\n', R(5, 500, 1, 3000)], 'Nhiều cách chọn.')])


def _cho2(t):
    ds = dong(t)[1:]
    kq = 0
    for k in range(1, len(ds) + 1):
        for c in combinations(ds, k):
            if all((a[0] < b[0]) == (a[1] < b[1]) and (a[0] > b[0]) == (a[1] > b[1]) for a, b in combinations(c, 2)):
                kq = max(kq, sum(x[2] for x in c))
    return kq


bai('icpc24mb-b', 4, 'Quy hoạch động, dãy con tăng', '''
Một bác nông dân có N con chó săn. Con thứ i nặng W_i, có điểm thông minh S_i và bán được G_i đồng.
Người mua chỉ nhận một nhóm chó mà hai con bất kỳ trong nhóm đều thỏa mãn: con nặng hơn thì phải thông minh hơn, còn hai con nặng bằng nhau thì phải thông minh bằng nhau.
Hãy chọn những con chó để bán sao cho tổng số tiền lớn nhất.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm W_i, S_i và G_i.
Ra: tổng số tiền lớn nhất.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ W_i, S_i, G_i ≤ 10000.
''', '''
from collections import Counter

n = int(input())
gop = Counter()  # những con giống hệt nhau về cân nặng và điểm thông minh luôn đi cùng nhau
for _ in range(n):
    w, s, g = map(int, input().split())
    gop[w, s] += g

cho = sorted(gop.items())
tot = []  # tot[i]: số tiền lớn nhất khi nhóm nặng nhất là cho[i]
for (w, s), g in cho:
    truoc = 0
    for j in range(len(tot)):
        w2, s2 = cho[j][0]
        if w2 < w and s2 < s:
            truoc = max(truoc, tot[j])
    tot.append(truoc + g)
print(max(tot))
''', '''
Hai con có cùng cân nặng và cùng điểm thông minh thì luôn bán được cùng nhau, nên gộp chúng lại và cộng tiền.
Sau khi gộp, trong nhóm được chọn không còn hai con nào bằng nhau ở cân nặng hay điểm thông minh. Xếp theo cân nặng tăng dần thì điểm thông minh cũng phải tăng dần.
Đây là bài toán dãy con tăng có tổng lớn nhất. Gọi tot[i] là số tiền lớn nhất khi con nặng nhất là con thứ i.
Con đứng ngay trước phải nhẹ hơn hẳn và kém thông minh hơn hẳn. Lấy tot lớn nhất trong các con đó rồi cộng thêm tiền của con thứ i.
''', ['6\n30 5 100\n25 7 80\n40 6 70\n30 5 20\n50 9 40\n40 8 90', '3\n10 4 5\n12 4 6\n10 7 7'], lambda r: '\n'.join([str(n := r.randint(1, 8)), *(f'{r.randint(1, 5)} {r.randint(1, 5)} {r.randint(1, 9)}' for _ in range(n))]), _cho2,
    an=[('1\n1 1 1', 'Chỉ có một con chó.'), ('4\n7 7 3\n7 7 3\n7 7 3\n7 7 3', 'Bốn con giống hệt nhau.'), ('4\n1 4 5\n2 3 6\n3 2 7\n4 1 8', 'Càng nặng càng kém thông minh.')],
    lon=[(['500\n10000 10000 10000\n', L(3, 499, [1, 10000], [1, 10000], [1, 10000])], 'N lớn nhất.'), (['500\n', X(100, '10 20 30\n20 30 10000\n30 40 5\n30 41 6\n5 50 10000', '\n')], 'Nhiều con giống nhau.')],
    ten={'W': '[x[0] for x in dong[1:]]', 'S': '[x[1] for x in dong[1:]]', 'G': '[x[2] for x in dong[1:]]'})


def _bang2(t):
    (n, m, k), *a = dong(t)
    return max([0] + [s for i, j in product(range(n), range(m)) for x, y in product(range(i, n), range(j, m)) for s in [sum(sum(h[j:y + 1]) for h in a[i:x + 1])] if s % k == 0])


bai('icpc24mb-c', 5, 'Tổng tiền tố, số dư', '''
Cho bảng số gồm N hàng và M cột. Hãy chọn một hình chữ nhật gồm các ô liền nhau trong bảng sao cho tổng các số trong đó chia hết cho K và lớn nhất.
Vào: dòng đầu là N, M và K; N dòng tiếp theo, mỗi dòng gồm M số A_ij.
Ra: tổng lớn nhất tìm được, hoặc 0 nếu không có hình chữ nhật nào có tổng chia hết cho K.
Giới hạn: 1 ≤ N, M ≤ 40, 1 ≤ K ≤ 1000000, 0 ≤ A_ij < K.
''', '''
n, m, k = map(int, input().split())
bang = [list(map(int, input().split())) for _ in range(n)]
tot = 0
for tren in range(n):
    cot = [0] * m  # tổng của từng cột, tính từ hàng tren tới hàng duoi
    for duoi in range(tren, n):
        cot = [x + y for x, y in zip(cot, bang[duoi])]
        dau = {0: 0}  # số dư -> tổng đầu tiên có số dư đó khi đi từ trái sang phải
        tong = 0
        for x in cot:
            tong += x
            truoc = dau.setdefault(tong % k, tong)
            tot = max(tot, tong - truoc)
print(tot)
''', '''
Chọn trước hàng trên và hàng dưới của hình chữ nhật. Cộng các số trong từng cột giữa hai hàng này thì bài toán chỉ còn một chiều: tìm một đoạn cột liền nhau có tổng chia hết cho K và lớn nhất.
Tính tổng tiền tố từ trái sang phải. Đoạn giữa hai tiền tố có tổng chia hết cho K khi hai tiền tố có cùng số dư khi chia cho K.
Các số không âm nên tiền tố càng ngắn thì tổng càng nhỏ. Vì vậy với mỗi số dư, chỉ cần nhớ tiền tố đầu tiên có số dư đó.
Có khoảng N x N / 2 cặp hàng, mỗi cặp đi qua M cột.
''', ['3 4 7\n5 1 6 2\n0 3 4 4\n2 2 1 6', '2 2 9\n1 1\n1 2'], lambda r: f"{(n := r.randint(1, 4))} {(m := r.randint(1, 4))} {(k := r.randint(1, r.choice([4, 12, 40])))}\n" + '\n'.join(' '.join(str(r.randint(0, k - 1)) for _ in range(m)) for _ in range(n)), _bang2,
    an=[('1 1 1\n0', 'Bảng chỉ có một ô.'), ('1 5 10\n5 3 2 4 6', 'Bảng chỉ có một hàng.'), ('4 1 6\n5\n1\n3\n3', 'Bảng chỉ có một cột.'), ('2 3 100\n1 2 3\n4 5 6', 'Không có hình chữ nhật nào.')],
    lon=[(['40 40 1000000\n', B(3, 39, 40, 0, 999999), '\n', R(4, 39, 0, 999999), ' 999999'], 'Các số lớn nhất.'), (['40 40 97\n', B(5, 40, 40, 0, 96)], 'K nhỏ, nhiều tổng chia hết.')],
    ten={'A': '[y for x in dong[1:] for y in x]'})


def _viec2(t):
    (n,), a = dong(t)
    return min(1 + sum(y <= a[x - 1] for x, y in zip(p, p[1:])) for p in permutations(range(1, n + 1)))


bai('icpc24mb-d', 5, 'Quy hoạch động trên tập con', '''
Tuệ có N việc phải làm, đánh số từ 1 đến N. Mỗi ngày Tuệ làm một số việc còn lại, lần lượt từng việc một:
Việc đầu tiên trong ngày thì chọn tùy ý.
Vừa làm xong việc i thì việc tiếp theo trong ngày phải có số thứ tự lớn hơn A_i. Nếu không còn việc nào như vậy, hoặc không muốn làm tiếp, thì nghỉ tới ngày hôm sau.
Hãy tính số ngày ít nhất để làm xong tất cả các việc. Đề gốc có N rất lớn và yêu cầu in thêm thứ tự làm việc.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i.
Ra: số ngày ít nhất.
Giới hạn: 1 ≤ N ≤ 12, 0 ≤ A_i ≤ N.
''', '''
VO_CUC = 10 ** 9
n = int(input())
a = list(map(int, input().split()))

# tot[tap][i]: số ngày ít nhất để làm xong các việc trong tap, trong đó việc i làm sau cùng
tot = [[VO_CUC] * n for _ in range(2 ** n)]
for i in range(n):
    tot[1 << i][i] = 1
for tap in range(1, 2 ** n):
    for i in range(n):
        if tap >> i & 1:
            for j in range(n):
                if not tap >> j & 1:
                    ngay = tot[tap][i]
                    if j + 1 <= a[i]:
                        ngay += 1  # không được làm tiếp ngay sau việc i, phải sang ngày mới
                    moi = tap | 1 << j
                    tot[moi][j] = min(tot[moi][j], ngay)
print(min(tot[-1]))
''', '''
Nếu viết tất cả các việc theo thứ tự làm thành một dãy, thì cứ mỗi chỗ việc sau không được phép làm ngay sau việc trước là phải sang ngày mới. Cần tìm thứ tự có ít chỗ như vậy nhất.
Thử mọi thứ tự thì có tới 12! cách, quá nhiều. Nhưng để biết việc tiếp theo có phải sang ngày mới không, chỉ cần nhớ hai điều: đã làm xong những việc nào và việc vừa làm là việc gì.
Ghi tập các việc đã làm bằng một số nhị phân. Gọi tot[tap][i] là số ngày ít nhất khi đã làm xong các việc trong tap, việc làm sau cùng là i.
Từ đó thử mọi việc j chưa làm. Nếu số thứ tự của j lớn hơn A_i thì vẫn trong ngày cũ, nếu không thì cộng thêm một ngày.
''', ['5\n3 5 2 5 1', '3\n3 2 1'], lambda r: f"{(n := r.randint(1, 6))}\n{' '.join(str(r.choice([r.randint(0, n), min(n, max(0, i + r.randint(-1, 2)))])) for i in range(n))}", _viec2,
    an=[('1\n0', 'Chỉ có một việc.'), ('6\n6 6 6 6 6 6', 'Mỗi ngày chỉ làm được một việc.'), ('4\n0 0 0 0', 'Làm hết trong một ngày.'), ('4\n2 3 4 1', 'Hai việc 2 và 4 chỉ nối được với nhau.')],
    lon=[('12\n12 7 9 3 0 11 6 12 10 5 8 2', 'N lớn nhất.'), ('12\n12 11 10 9 8 7 6 5 4 3 2 1', 'Các việc khó nối tiếp nhau.'), ('12\n3 4 5 6 7 8 9 10 11 12 12 1', 'Mỗi việc chỉ nối được với việc có số lớn hơn nhiều.')])


def _chia2(t):
    p, s, _, *h = t.split('\n')
    kq = []
    for x in h:
        l, r = map(int, x.split())
        kq.append(sum(int(s[i:j]) % int(p) == 0 for i in range(l - 1, r) for j in range(i + 1, r + 1)))
    return kq


def _chia(r):
    n, q = r.randint(1, 9), r.randint(1, 4)
    s = ''.join(r.choice(r.choice(['0123456789', '05', '36'])) for _ in range(n))
    return '\n'.join([str(r.choice([2, 3, 5, 7, 11, 13, 101])), s, str(q), *('{} {}'.format(*sorted(r.choices(range(1, n + 1), k=2))) for _ in range(q))])


bai('icpc24mb-e', 5, 'Số học, đếm bằng số dư', '''
Cho xâu S gồm các chữ số và một số nguyên tố P. Mỗi đoạn liên tiếp của xâu tạo thành một số, đoạn có chữ số 0 ở đầu thì bỏ qua các số 0 đó, ví dụ 0050 là số 50.
Có Q câu hỏi. Mỗi câu hỏi gồm hai vị trí l và r: chỉ xét phần của xâu từ vị trí l đến vị trí r, có bao nhiêu đoạn liên tiếp (không rỗng) tạo thành số chia hết cho P? Hai đoạn ở hai chỗ khác nhau được tính là khác nhau.
Vào: dòng đầu là số P; dòng thứ hai là xâu S; dòng thứ ba là số Q; Q dòng tiếp theo, mỗi dòng gồm l và r.
Ra: với mỗi câu hỏi, in số đoạn đếm được trên một dòng.
Giới hạn: P là số nguyên tố, 2 ≤ P ≤ 1000000007, xâu S có từ 1 đến 1000 ký tự, 1 ≤ Q ≤ 100.
''', '''
from collections import Counter

p = int(input())
s = input()
q = int(input())
n = len(s)
# du[i]: số dư khi chia cho p của số tạo bởi các chữ số từ vị trí i tới cuối xâu
du = [0] * (n + 1)
mu = 1
for i in range(n - 1, -1, -1):
    du[i] = (int(s[i]) * mu + du[i + 1]) % p
    mu = mu * 10 % p

for _ in range(q):
    l, r = map(int, input().split())
    dem = 0
    if 10 % p == 0:
        # p bằng 2 hoặc 5: chỉ cần xét chữ số cuối của đoạn
        for j in range(l, r + 1):
            if int(s[j - 1]) % p == 0:
                dem += j - l + 1
    else:
        gap = Counter()
        for i in range(l - 1, r + 1):
            dem += gap[du[i]]
            gap[du[i]] += 1
    print(dem)
''', '''
Tính trước du[i]: số dư của số tạo bởi các chữ số từ vị trí i tới cuối xâu.
Số tạo bởi đoạn từ i tới j - 1, nhân với một lũy thừa của 10, bằng hiệu của số bắt đầu ở i và số bắt đầu ở j. Nếu P không phải là 2 hoặc 5 thì lũy thừa của 10 không chia hết cho P, nên đoạn đó chia hết cho P khi và chỉ khi du[i] = du[j].
Vậy chỉ cần đếm số cặp vị trí có cùng số dư. Đi từ trái sang phải, dùng từ điển để nhớ mỗi số dư đã gặp bao nhiêu lần.
Với P = 2 hoặc P = 5 thì cách trên sai. Nhưng khi đó chỉ cần xét chữ số cuối: nếu chữ số ở vị trí j chia hết cho P thì mọi đoạn kết thúc ở j đều được tính.
''', ['7\n352107\n3\n1 6\n2 4\n5 5', '5\n4050\n2\n1 4\n1 1'], _chia, _chia2,
    an=[('3\n0\n1\n1 1', 'Xâu chỉ có một chữ số 0.'), ('2\n1234567890\n2\n1 10\n3 7', 'P bằng 2.'), ('11\n0000\n1\n1 4', 'Mọi đoạn đều bằng 0.'), ('13\n1001\n2\n1 4\n2 3', 'Chỉ cả xâu hoặc các số 0 ở giữa chia hết.')],
    lon=[('1000000007\n' + ''.join(str(i * i % 7 * (i % 11) % 10) for i in range(1000)) + '\n100\n' + '\n'.join(f'{i} {1000 - 3 * i}' for i in range(1, 101)), 'P và Q lớn nhất, xâu dài nhất.'), ('3\n' + '1203456789' * 100 + '\n100\n1 1000\n' + '\n'.join(f'{i * 5} {i * 5 + 480}' for i in range(1, 100)), 'Có rất nhiều đoạn chia hết.')], ngoai=('l', 'r'))


def _thang2(t):
    d, i, kq = dong(t), 1, []
    while i < len(d):
        n = d[i][0]
        p = d[i + 1:i + 1 + n]
        m = d[i + 1 + n][0]
        ds = d[i + 2 + n:i + 2 + n + m]
        i += 2 + n + m
        kq.append(sum(all((a * u + b * v + c) * (a * x + b * y + c) > 0 for (u, v), (x, y) in combinations(p, 2)) for a, b, c in ds))
    return kq


def _thang(r):
    ra = [str(t := r.randint(1, 3))]
    for _ in range(t):
        n, m = r.randint(2, 5), r.randint(1, 5)
        ra += [str(n), *(f'{r.randint(-4, 4)} {r.randint(-4, 4)}' for _ in range(n)), str(m)]
        for _ in range(m):
            while (x := (r.randint(-2, 2), r.randint(-2, 2))) == (0, 0):
                pass
            ra.append(f'{x[0]} {x[1]} {r.randint(-9, 9)}')
    return '\n'.join(ra)


bai('icpc24mb-f', 4, 'Hình học, vị trí của điểm so với đường thẳng', '''
Trên mặt phẳng có N điểm. Nối hai điểm bất kỳ bằng một đoạn thẳng, ta được N x (N - 1) / 2 đoạn thẳng.
Một đường thẳng được gọi là độc lập nếu nó không có điểm chung với đoạn nào trong số đó.
Cho M đường thẳng, đường thứ i gồm các điểm (x, y) thỏa mãn A_i nhân x + B_i nhân y + C_i = 0. Có bao nhiêu đường thẳng độc lập?
Vào: dòng đầu là số bộ dữ liệu T. Mỗi bộ gồm: một dòng ghi số N; N dòng, mỗi dòng là tọa độ x_i, y_i của một điểm; một dòng ghi số M; M dòng, mỗi dòng gồm A_i, B_i, C_i.
Ra: với mỗi bộ dữ liệu, in số đường thẳng độc lập.
Giới hạn: 1 ≤ T ≤ 5, 2 ≤ N ≤ 200, 1 ≤ M ≤ 200, các số x_i, y_i, A_i, B_i, C_i là số nguyên từ -100000000 đến 100000000, A_i và B_i không cùng bằng 0.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    diem = [tuple(map(int, input().split())) for _ in range(n)]
    m = int(input())
    dem = 0
    for _ in range(m):
        a, b, c = map(int, input().split())
        gia_tri = [a * x + b * y + c for x, y in diem]
        if min(gia_tri) > 0 or max(gia_tri) < 0:
            dem += 1
    print(dem)
''', '''
Thay tọa độ của một điểm vào vế trái A x + B y + C. Kết quả dương nếu điểm nằm một bên đường thẳng, âm nếu nằm bên kia, bằng 0 nếu nằm trên đường thẳng.
Đoạn thẳng nối hai điểm không chạm đường thẳng khi hai đầu của nó nằm hẳn về cùng một bên.
Vậy đường thẳng độc lập khi tất cả N điểm nằm hẳn về cùng một bên: mọi kết quả đều dương, hoặc mọi kết quả đều âm.
Chỉ cần xem kết quả nhỏ nhất có dương không, hoặc kết quả lớn nhất có âm không. Khi N rất lớn như trong đề gốc thì phải tìm bao lồi trước.
''', ['1\n4\n0 0\n3 1\n1 4\n2 2\n3\n1 1 1\n1 -1 0\n2 1 -9', '2\n2\n1 1\n5 1\n2\n0 1 0\n1 0 -3\n2\n0 0\n0 2\n1\n1 0 0'], _thang, _thang2,
    an=[('1\n2\n3 3\n3 3\n2\n1 1 -6\n1 1 -7', 'Hai điểm trùng nhau.'), ('1\n3\n-1 -1\n-2 -3\n-4 -1\n2\n1 0 0\n0 1 1', 'Mọi điểm nằm bên âm.')],
    lon=[(['5\n', X(4, '3\n0 0\n5 5\n-5 9\n2\n1 1 1\n1 0 6', '\n'), '\n200\n100000000 100000000\n-100000000 -100000000\n', L(3, 198, [-100000, 100000], [90000000, 100000000]), '\n200\n100000000 100000000 100000000\n-100000000 -100000000 -100000000\n', L(4, 198, [-3, 3], [1, 100], [-100000000, 100000000])], 'T, N và M lớn nhất.'), (['1\n200\n', L(5, 200, [-1000, 1000], [-1000, 1000]), '\n200\n', L(6, 200, [-100, 100], [1, 100], [-300000, 300000])], 'Các đường thẳng nằm gần các điểm.')],
    ten={'N': '[int(dong[1][0])]', 'M': '[x[0] for x in dong[1:] if len(x) == 1]'}, ngoai=('x', 'y', 'A', 'B', 'C', 'i'))


def _dep2(t):
    n, s = t.split('\n')
    kq = 0
    for chon in product((0, 1), repeat=int(n)):
        x = ''.join(c for c, k in zip(s, chon) if k)
        if '1' in x and len(set(x.split('1'))) == 1:
            kq = max(kq, len(x))
    return kq


bai('icpc24mb-g', 5, 'Tham lam, đếm số bước nhảy', '''
Một xâu chỉ gồm các ký tự 0 và 1 được gọi là xâu đẹp nếu nó có ít nhất một ký tự 1, và với mỗi ký tự 1, số ký tự 0 liền ngay bên trái nó bằng số ký tự 0 liền ngay bên phải nó.
Ví dụ 00100 và 01010 là xâu đẹp. Xâu 0010 không đẹp vì ký tự 1 có hai số 0 bên trái nhưng chỉ có một số 0 bên phải.
Cho xâu S, bạn được xóa một số ký tự (có thể không xóa ký tự nào), các ký tự còn lại giữ nguyên thứ tự. Hãy tìm độ dài lớn nhất của xâu đẹp nhận được.
Vào: dòng đầu là độ dài N của xâu, dòng thứ hai là xâu S. Xâu S có ít nhất một ký tự 1.
Ra: độ dài lớn nhất của xâu đẹp.
Giới hạn: 1 ≤ N ≤ 10000.
''', '''
n = int(input())
s = input()
khong = [i for i in range(n) if s[i] == '0']
tong = len(khong)
# truoc[i]: số ký tự 0 đứng trước vị trí i
# sau[i]: vị trí của ký tự 1 đầu tiên kể từ vị trí i
truoc = [0]
for c in s:
    truoc.append(truoc[-1] + (c == '0'))
sau = [n] * (n + 1)
for i in range(n - 1, -1, -1):
    sau[i] = i if s[i] == '1' else sau[i + 1]

dai = n - tong  # giữ lại toàn bộ ký tự 1
for k in range(1, tong // 2 + 1):
    # Mỗi khoảng có đúng k ký tự 0
    so_1 = 0
    da_qua = 0  # số ký tự 0 đã đi qua
    while True:
        p = sau[khong[da_qua + k - 1]]
        if truoc[p] + k > tong:
            break
        so_1 += 1
        da_qua = truoc[p]
    if so_1 > 0:
        dai = max(dai, so_1 + (so_1 + 1) * k)
print(dai)
''', '''
Trong xâu đẹp, số ký tự 0 bên trái và bên phải mỗi ký tự 1 bằng nhau, nên mọi khoảng đều có cùng số ký tự 0, gọi là k. Xâu có c ký tự 1 thì dài c + (c + 1) x k.
Thử từng giá trị của k. Với k = 0, giữ lại toàn bộ ký tự 1.
Với k lớn hơn 0, tham lam từ trái sang phải: lấy đủ k ký tự 0 sớm nhất có thể, rồi lấy ký tự 1 gần nhất sau đó, và lặp lại. Chỉ được lấy ký tự 1 nếu sau nó còn đủ k ký tự 0.
Mỗi lần nhảy bỏ qua ít nhất k ký tự 0, nên với mỗi k chỉ cần khoảng N / k lần nhảy. Cộng lại với mọi k chỉ khoảng N x (1 + 1/2 + 1/3 + ...) bước, rất nhanh. Cần tính trước vị trí các ký tự 0 và ký tự 1 tiếp theo của mỗi vị trí.
''', ['9\n001001101', '5\n11011'], lambda r: f"{(n := r.randint(1, 10))}\n{(x := ''.join(r.choice(r.choice(['01', '0'])) for _ in range(n - 1)))[:(k := r.randint(0, n - 1))]}1{x[k:]}", _dep2,
    an=[('1\n1', 'Xâu chỉ có một ký tự.'), ('6\n000010', 'Nếu bỏ hết ký tự 1 thì xâu dài hơn, nhưng không được phép.'), ('7\n0001000', 'Xâu đã đẹp sẵn.'), ('11\n01010101010', 'Mỗi khoảng có đúng một ký tự 0.')],
    lon=[(['10000\n', X(2500, '0010')], 'N lớn nhất.'), ('10000\n' + '1' * 10000, 'Chỉ có ký tự 1.'), ('10000\n' + ''.join('1' if i * i % 37 < 5 else '0' for i in range(10000)), 'Các khoảng dài ngắn khác nhau.')])


def _in2(t):
    (n, m), *to = dong(t)
    kq = n
    for chon in product(range(4), repeat=m):
        co = set()
        for (a, b), c in zip(to, chon):
            if c == 1:
                co.add(a)
            elif c == 2:
                co.add(b)
            elif c == 3 and abs(a - b) == 1:
                co |= {a, b}
        them, i = 0, 1
        while i <= n:
            if i in co:
                i += 1
            else:
                them += 1
                i += 2
        kq = min(kq, them)
    return kq


def _in(r, n=None, m=None, gan=0.3):
    n = n or r.randint(1, 8)
    m = r.randint(0, 5) if m is None else m
    ra = [f'{n} {m}']
    for _ in range(m):
        a = r.randint(1, n)
        b = min(n, a + 1) if r.random() < gan else r.randint(1, n)
        ra.append(f'{a} {b}' if r.random() < 0.5 else f'{b} {a}')
    return '\n'.join(ra)


bai('icpc24mb-h', 5, 'Tập hợp rời nhau, ghép cặp', '''
Tiến sĩ Lâm cần một tập tài liệu gồm N trang, đánh số từ 1 đến N. Máy in đã in xong M tờ giấy, tờ thứ i có trang A_i ở mặt này và trang B_i ở mặt kia.
Ông chọn một số tờ, xếp chúng theo thứ tự tùy ý và lật tùy ý, rồi lần lượt đọc hai mặt của từng tờ. Tập tài liệu dùng được nếu có thể bỏ qua vài mặt giấy để các mặt còn lại đúng là trang 1, 2, 3, ..., N theo thứ tự.
Nếu chưa dùng được thì ông in thêm một số tờ mới, mỗi tờ in hai trang tùy ý ở hai mặt.
Hỏi cần in thêm ít nhất bao nhiêu tờ?
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm A_i và B_i.
Ra: số tờ ít nhất cần in thêm.
Giới hạn: 1 ≤ N ≤ 20, 0 ≤ M ≤ 100, 1 ≤ A_i, B_i ≤ N.
''', '''
from functools import cache

n, m = map(int, input().split())
cha = list(range(n + 1))
du = [False] * (n + 1)  # du[g]: nhóm có gốc g tự lo đủ mọi trang của nhóm

def goc(x):
    while cha[x] != x:
        x = cha[x]
    return x

for _ in range(m):
    a, b = map(int, input().split())
    ga, gb = goc(a), goc(b)
    # Nhóm có đủ tờ nếu có vòng kín, hoặc có một tờ dùng được cả hai mặt
    co_du = du[ga] or du[gb] or ga == gb or abs(a - b) == 1
    cha[ga] = gb
    du[gb] = co_du

nhom = [goc(x) for x in range(1, n + 1)]
thieu = frozenset(g for g in nhom if not du[g])
canh = set()  # hai nhóm có hai trang liên tiếp
for x, y in zip(nhom, nhom[1:]):
    canh |= {(x, y), (y, x)}

@cache
def in_them(con):
    """Số tờ ít nhất phải in cho các nhóm trong con, mỗi nhóm đang thiếu một trang."""
    if not con:
        return 0
    x = min(con)
    con -= {x}
    tot = in_them(con)
    for y in con:
        if (x, y) in canh:
            tot = min(tot, in_them(con - {y}))
    return tot + 1

print(in_them(thieu))
''', '''
Trong tập tài liệu cuối cùng, một tờ giấy cho được nhiều nhất hai trang, và muốn cho hai trang thì chúng phải liên tiếp. Tờ có hai trang không liên tiếp chỉ dùng được một mặt, ta chọn mặt nào cũng được.
Coi mỗi trang là một đỉnh, mỗi tờ là một cạnh nối hai trang của nó. Mỗi cạnh chọn một đầu để phục vụ, riêng cạnh nối hai trang liên tiếp phục vụ được cả hai đầu.
Xét một nhóm các đỉnh nối với nhau. Nếu nhóm có vòng kín, hoặc có cạnh nối hai trang liên tiếp, thì mọi trang đều được phục vụ. Nếu không, số cạnh ít hơn số đỉnh đúng một, nên thiếu đúng một trang, và ta được chọn trang nào bị thiếu.
Một tờ in thêm bù được một trang, hoặc hai trang liên tiếp thuộc hai nhóm khác nhau. Vậy cần ghép được nhiều cặp nhóm nhất. Vì N nhỏ nên thử mọi cách ghép và nhớ lại kết quả của từng tập nhóm.
''', ['5 2\n1 3\n4 4', '6 3\n6 1\n2 5\n4 3'], _in, _in2,
    an=[('1 0', 'Chưa có tờ nào.'), ('1 1\n1 1', 'Đã có đủ.'), ('6 3\n1 4\n4 6\n6 1', 'Ba tờ tạo thành vòng kín.'), ('7 2\n2 4\n4 6', 'Nên chọn trang bị thiếu cho khéo.')],
    lon=[('20 0', 'N lớn nhất, chưa có tờ nào.'), ('20 100\n' + '\n'.join('1 20' for _ in range(99)) + '\n20 20', 'M lớn nhất, các tờ giống nhau.'), ('20 9\n1 5\n2 9\n3 12\n4 15\n6 18\n7 20\n8 11\n10 14\n13 17', 'Nhiều nhóm hai trang.')])


def _doi2(t):
    d = dong(t)
    z, n, m = d[0]
    cam = [''.join(map(str, x[1:])) for x in d[n + 1:]]
    giu = max(map(len, cam), default=1) - 1
    dau = {''}
    hang = ['']
    tiep = {}
    for p in hang:
        for c in '01':
            x = p + c
            if not any(x.endswith(k) for k in cam):
                tiep[p, c] = y = x[len(x) - giu:] if len(x) > giu else x
                if y not in dau:
                    dau.add(y)
                    hang.append(y)
    # co[x][dai]: các cặp (đuôi trước, đuôi sau) khi x sinh ra đoạn dài đúng dai ký tự
    L = 40
    co = {x: [set() for _ in range(L + 1)] for x in range(z)}
    for (p, c), q in tiep.items():
        co[int(c)][1].add((p, q))
    luat = [(x[0], x[2:]) for x in d[1:n + 1]]

    def ghep(a, b):
        theo = {}
        for g, q in b:
            theo.setdefault(g, []).append(q)
        return {(p, q) for p, g in a for q in theo.get(g, ())}
    for dai in range(1, L + 1):
        while True:
            truoc = sum(len(co[x][dai]) for x in co)
            for x, y in luat:
                phan = {0: {(p, p) for p in dau}}
                for i, v in enumerate(y):
                    con = len(y) - i - 1
                    moi = {}
                    for da, cap in phan.items():
                        for k in range(1, dai - da - con + 1):
                            if co[v][k]:
                                moi.setdefault(da + k, set()).update(ghep(cap, co[v][k]))
                    phan = moi
                co[x][dai] |= phan.get(dai, set())
            if sum(len(co[x][dai]) for x in co) == truoc:
                break
        if all(any(p == '' for k in range(1, dai + 1) for p, _ in co[x][k]) for x in range(2, z)):
            break
    return [next((k for k in range(1, L + 1) if any(p == '' for p, _ in co[x][k])), 0) for x in range(2, z)]


def _doi(r):
    z = r.randint(3, 4)
    x = list(range(2, z)) + [r.randint(2, z - 1) for _ in range(r.randint(0, 2))]
    r.shuffle(x)
    luat = [(a, [r.choice([0, 1, 0, 1, r.randint(0, z - 1)]) for _ in range(r.randint(1, 3))]) for a in x]
    cam = [[r.randint(0, 1) for _ in range(r.randint(1, 3))] for _ in range(r.randint(0, 2))]
    return '\n'.join([f'{z} {len(luat)} {len(cam)}', *(' '.join(map(str, [a, len(y), *y])) for a, y in luat), *(' '.join(map(str, [len(c), *c])) for c in cam)])


bai('icpc24mb-i', 5, 'Trạng thái là phần đuôi của xâu, cập nhật tới khi không đổi', '''
An có một bộ gồm N quy tắc viết lại. Mỗi quy tắc có dạng: thay số X (với 2 ≤ X < Z) bằng dãy số Y_1, Y_2, ..., Y_K, các số Y đều từ 0 đến Z - 1. Một quy tắc được dùng bao nhiêu lần cũng được, một số có thể có nhiều quy tắc.
Bắt đầu từ một số a, mỗi bước An chọn một số lớn hơn 1 trong dãy đang có rồi thay nó theo một quy tắc. Khi dãy chỉ còn số 0 và số 1 thì dừng.
Bình có M dãy cấm, mỗi dãy gồm các số 0 và 1. Dãy cuối cùng của An không được chứa dãy cấm nào dưới dạng một đoạn liên tiếp.
Với mỗi a = 2, 3, ..., Z - 1, hãy tìm độ dài nhỏ nhất của dãy cuối cùng.
Vào: dòng đầu là Z, N và M; N dòng tiếp theo, mỗi dòng gồm X, K rồi tới K số Y; M dòng cuối, mỗi dòng gồm độ dài của một dãy cấm rồi tới các số của dãy đó.
Ra: gồm Z - 2 dòng, lần lượt là đáp số với a = 2, 3, ..., Z - 1. In 0 nếu không tạo được dãy nào thỏa mãn.
Giới hạn: 3 ≤ Z ≤ 8, 1 ≤ N ≤ 12, 0 ≤ M ≤ 5, dãy nào cũng có ít nhất một số, tổng các số K không quá 24, tổng độ dài các dãy cấm không quá 8.
''', '''
VO_CUC = 10 ** 18
z, n, m = map(int, input().split())
luat = []
for _ in range(n):
    x, k, *y = map(int, input().split())
    luat.append((x, y))
cam = [''.join(input().split()[1:]) for _ in range(m)]

# Trạng thái là phần đuôi dài nhất của dãy đang viết mà cũng là phần đầu của một dãy cấm
dau = {''}
for c in cam:
    for i in range(len(c)):
        dau.add(c[:i])
so = {d: i for i, d in enumerate(sorted(dau))}
s = len(so)

# ngan[x][p][q]: số ký tự ít nhất mà số x tạo ra, đi từ trạng thái p tới trạng thái q
ngan = [[[VO_CUC] * s for _ in range(s)] for _ in range(z)]
for d, p in so.items():
    for c in (0, 1):
        moi = d + str(c)
        if not any(moi.endswith(x) for x in cam):
            while moi not in so:
                moi = moi[1:]
            ngan[c][p][so[moi]] = 1

def noi(a, b):
    """Viết một đoạn theo bảng a rồi viết tiếp một đoạn theo bảng b."""
    return [[min(a[p][g] + b[g][q] for g in range(s)) for q in range(s)] for p in range(s)]

doi = True
while doi:
    doi = False
    for x, y in luat:
        bang = ngan[y[0]]
        for v in y[1:]:
            bang = noi(bang, ngan[v])
        for p in range(s):
            for q in range(s):
                if bang[p][q] < ngan[x][p][q]:
                    ngan[x][p][q] = bang[p][q]
                    doi = True

for a in range(2, z):
    kq = min(ngan[a][0])
    print(kq if kq < VO_CUC else 0)
''', '''
Để biết viết thêm một ký tự có tạo ra dãy cấm hay không, chỉ cần nhớ phần đuôi của dãy đang viết, cụ thể là phần đuôi dài nhất mà cũng là phần đầu của một dãy cấm. Tổng độ dài các dãy cấm nhỏ nên chỉ có ít trạng thái.
Gọi ngan[x][p][q] là số ký tự ít nhất mà số x có thể tạo ra, nếu trước đó đang ở trạng thái p và sau đó ở trạng thái q. Với số 0 và số 1 thì tính được ngay: 1 ký tự, hoặc không được nếu tạo ra dãy cấm.
Một quy tắc thay x bằng dãy Y: ghép lần lượt các bảng của từng số trong Y, thử mọi trạng thái ở giữa.
Các quy tắc phụ thuộc lẫn nhau, nên lặp lại việc cập nhật tới khi không còn bảng nào nhỏ đi. Đáp số của a là số nhỏ nhất trong hàng ứng với trạng thái rỗng, vì dãy của An chỉ bắt đầu từ a.
''', ['5 5 2\n2 2 1 3\n3 1 0\n3 2 4 1\n4 3 1 0 1\n2 1 4\n2 1 0\n3 1 1 1', '3 1 1\n2 2 0 2\n1 1'], _doi, _doi2,
    an=[('3 1 0\n2 1 1', 'Không có dãy cấm nào.'), ('3 2 1\n2 3 0 0 0\n2 1 1\n1 1', 'Quy tắc ngắn hơn tạo ra dãy cấm.'), ('4 3 2\n2 2 3 3\n3 2 0 1\n3 2 1 0\n2 0 0\n2 1 1', 'Phải chọn quy tắc cho khớp nhau.'), ('4 2 0\n2 1 3\n3 1 2', 'Không bao giờ hết số lớn hơn 1.')],
    lon=[('8 12 3\n2 3 3 0 4\n2 1 7\n3 3 4 4 5\n3 2 6 1\n4 2 5 5\n4 1 6\n5 2 6 7\n5 1 1\n6 2 7 0\n6 3 1 1 0\n7 2 0 1\n7 2 1 0\n3 0 1 0\n3 1 1 1\n2 0 0', 'Các số lớn nhất.'), ('8 6 5\n2 4 3 3 3 3\n3 4 4 4 4 4\n4 4 5 5 5 5\n5 4 6 6 6 6\n6 4 7 7 7 7\n7 4 0 1 0 1\n1 0\n3 1 1 1\n2 1 1\n1 1\n1 0', 'Có nhiều dãy cấm.'), ('8 6 1\n2 4 3 3 3 3\n3 4 4 4 4 4\n4 4 5 5 5 5\n5 4 6 6 6 6\n6 4 7 7 7 7\n7 4 0 1 0 1\n8 0 1 0 1 0 1 0 0', 'Dãy cuối cùng rất dài.')],
    ten={'X': '[x[0] for x in dong[1:dong[0][1] + 1]]', 'K': 'sum(x[1] for x in dong[1:dong[0][1] + 1])', 'Y': '[y for x in dong[1:dong[0][1] + 1] for y in x[2:]]'}, ngoai=('a',))


def _cam_bien2(t):
    (l, w, n), *p = dong(t)
    for k in range(n + 1):
        for bo in combinations(range(n), k):
            con = [x for i, x in enumerate(p) if i not in bo]
            den = [x for x in con if x[1] <= 100]
            for x in den:
                den += [y for y in con if y not in den and (x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2 <= 40000]
            if all(w - y > 100 for _, y in den):
                return k


bai('icpc24mb-j', 5, 'Luồng cực đại', '''
Một thung lũng là hình chữ nhật dài L mét, rộng W mét, góc dưới bên trái có tọa độ (0, 0), góc trên bên phải có tọa độ (L, W). Có N cảm biến đặt trong thung lũng. Cảm biến phát hiện mọi vật cách nó không quá 100 mét.
Một người muốn băng qua thung lũng từ cạnh trái sang cạnh phải, xuất phát và kết thúc ở điểm tùy ý trên hai cạnh đó, luôn ở trong thung lũng và không bao giờ bị phát hiện.
Hỏi phải tắt ít nhất bao nhiêu cảm biến?
Vào: dòng đầu là L, W và N; N dòng tiếp theo, mỗi dòng gồm tọa độ X_i, Y_i của một cảm biến. Không có hai cảm biến nào trùng nhau.
Ra: số cảm biến ít nhất phải tắt, in 0 nếu không cần tắt cảm biến nào.
Giới hạn: 1 ≤ L, W ≤ 50000, 1 ≤ N ≤ 100, 0 ≤ X_i ≤ L, 0 ≤ Y_i ≤ W.
''', '''
l, w, n = map(int, input().split())
diem = [tuple(map(int, input().split())) for _ in range(n)]

# Mỗi cảm biến i tách thành hai đỉnh 2i và 2i + 1 để chỉ được dùng một lần
# dau là bờ dưới, cuoi là bờ trên của thung lũng
dau, cuoi = 2 * n, 2 * n + 1
ke = [set() for _ in range(2 * n + 2)]
for i, (x, y) in enumerate(diem):
    ke[2 * i].add(2 * i + 1)
    if y <= 100:
        ke[dau].add(2 * i)
    if w - y <= 100:
        ke[2 * i + 1].add(cuoi)
    for j, (x2, y2) in enumerate(diem):
        if i != j and (x - x2) ** 2 + (y - y2) ** 2 <= 200 ** 2:
            ke[2 * i + 1].add(2 * j)

def tim_day():
    """Tìm thêm một dãy cảm biến chắn từ bờ dưới tới bờ trên."""
    truoc = {dau: dau}
    hang = [dau]
    for u in hang:
        for v in ke[u]:
            if v not in truoc:
                truoc[v] = u
                hang.append(v)
    if cuoi not in truoc:
        return False
    v = cuoi
    while v != dau:
        u = truoc[v]
        ke[u].remove(v)
        ke[v].add(u)
        v = u
    return True

dem = 0
while tim_day():
    dem += 1
print(dem)
''', '''
Khi nào không thể băng qua? Khi có một dãy cảm biến nối liền từ bờ dưới tới bờ trên: cảm biến đầu cách bờ dưới không quá 100 mét, hai cảm biến liên tiếp cách nhau không quá 200 mét, cảm biến cuối cách bờ trên không quá 100 mét.
Phải tắt các cảm biến sao cho không còn dãy nào như vậy. Theo định lý Menger, số cảm biến ít nhất phải tắt bằng số dãy nhiều nhất mà không có cảm biến nào dùng chung.
Đếm số dãy bằng luồng cực đại. Mỗi cảm biến tách thành đỉnh vào và đỉnh ra, nối với nhau bằng một cạnh, để mỗi cảm biến chỉ thuộc một dãy.
Mỗi lần tìm được một đường từ bờ dưới tới bờ trên thì đảo chiều các cạnh trên đường đó, để lần sau có thể đổi ý. Dừng khi không tìm được đường nào nữa.
''', ['500 400 6\n100 90\n150 250\n140 330\n420 60\n400 220\n410 310', '300 500 3\n100 50\n150 200\n200 380'],
    lambda r: '\n'.join([f'{(l := r.choice([200, 400]))} {(w := r.randint(150, 520))} {(n := r.randint(1, 8))}', *(f'{x} {y}' for x, y in r.sample(sorted({(a * 20, b * 20) for a in range(l // 20 + 1) for b in range(w // 20 + 1)}), n))]), _cam_bien2,
    an=[('1 1 1\n1 0', 'Thung lũng rất hẹp.'), ('600 200 2\n0 100\n600 100', 'Mỗi cảm biến chắn cả chiều rộng.'), ('300 400 2\n100 100\n100 300', 'Hai vùng phát hiện vừa chạm nhau.'), ('300 401 2\n100 100\n100 300', 'Còn hở một khe rất nhỏ.')],
    lon=[('2000 1500 100\n' + '\n'.join(f'{(i % 10) * 199 + i // 10 * 7} {(i // 10) * 160 + 20}' for i in range(100)), 'N lớn nhất.'), ('50000 50000 100\n' + '\n'.join(f'{50000 - i * 500} {50000 - i * i}' for i in range(100)), 'L và W lớn nhất.'), ('1200 1000 100\n' + '\n'.join(f'{(i * 367) % 1201} {(i * 211) % 1001}' for i in range(100)), 'Các cảm biến nằm rải rác.')],
    ten={'L': 'dong[0][0]', 'W': 'dong[0][1]', 'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'})


def _xung2(t):
    def viet(n):
        if n == 0:
            yield ()
        for x in range(1, n + 1):
            for y in viet(n - x):
                yield (x,) + y
    return [sum(k in x and x == x[::-1] for x in viet(n)) % 998244353 for n, k in dong(t)[1:]]


bai('icpc24mb-k', 5, 'Đếm bằng quy hoạch động, đếm phần bù', '''
Một dãy số nguyên dương được gọi là dãy đối xứng nếu đọc từ trái sang phải hay từ phải sang trái đều như nhau. Ví dụ các dãy 1 2 1 và 4 4 là dãy đối xứng, dãy 1 2 thì không.
Cho N và K, hãy đếm số dãy đối xứng có tổng các số bằng N và có ít nhất một số bằng K. Hai dãy khác nhau nếu khác độ dài hoặc khác nhau ở ít nhất một vị trí.
Vào: dòng đầu là số câu hỏi T; T dòng tiếp theo, mỗi dòng gồm N và K.
Ra: với mỗi câu hỏi, in số dư khi chia số dãy đếm được cho 998244353.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ N, K ≤ 100000.
''', '''
MOD = 998244353
t = int(input())
for _ in range(t):
    n, k = map(int, input().split())
    nua = n // 2
    # c[s]: số dãy có tổng s mà không có số nào bằng k, tong là tổng của các c đã tính
    c = [1]
    tong = 1
    for s in range(1, nua + 1):
        moi = tong
        if s >= k:
            moi -= c[s - k]
        c.append(moi % MOD)
        tong = (tong + moi) % MOD
    # Dãy đối xứng không có k: nửa trái có tổng s, số ở giữa là n - 2s phải khác k
    khong_co = tong
    if n >= k and (n - k) % 2 == 0:
        khong_co -= c[(n - k) // 2]
    print((pow(2, nua, MOD) - khong_co) % MOD)
''', '''
Một dãy đối xứng được quyết định bởi nửa trái và số ở giữa. Nếu nửa trái có tổng s thì số ở giữa bằng N - 2 x s. Khi N = 2 x s thì không có số ở giữa.
Đếm dãy có chứa K khó hơn đếm dãy không chứa K, nên hãy lấy số tất cả dãy đối xứng trừ đi số dãy không chứa K. Có tất cả 2 mũ (N // 2) dãy đối xứng.
Gọi c[s] là số dãy có tổng s mà không có số K. Số cuối cùng của dãy là bất kỳ số nào khác K, nên c[s] bằng tổng của c[0], c[1], ..., c[s - 1] trừ đi c[s - K]. Giữ sẵn tổng dồn thì mỗi c[s] tính trong một bước.
Số dãy đối xứng không chứa K bằng tổng của mọi c[s] với s từ 0 đến N // 2, trừ đi trường hợp số ở giữa bằng đúng K.
''', ['4\n4 2\n7 3\n9 1\n5 5', '1\n8 20'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(f'{(n := r.randint(1, 13))} {r.randint(1, r.choice([4, n + 1]))}' for _ in range(t))]), _xung2,
    an=[('3\n1 1\n2 1\n2 2', 'Tổng rất nhỏ.'), ('3\n10 4\n10 5\n11 4', 'K cùng tính chẵn lẻ hoặc khác tính chẵn lẻ với N.')], lon=[('5\n100000 1\n100000 100000\n99999 2\n99998 777\n1 100000', 'T, N và K lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]', 'K': '[x[1] for x in dong[1:]]'}, ngoai=('s',))

bai('icpc24mb-l', 4, 'Đếm bằng từ điển', '''
Cho dãy gồm N số A_1, A_2, ..., A_N. Hãy đếm số cặp vị trí (i, j) với i < j mà A_i = A_j.
Vào: dòng đầu là số N, dòng thứ hai gồm N số A_i.
Ra: số cặp đếm được.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ A_i ≤ 1000000.
''', '''
from collections import Counter

n = int(input())
a = input().split()
print(sum(c * (c - 1) // 2 for c in Counter(a).values()))
''', '''
Thử mọi cặp thì cần tới N x N / 2 phép so sánh, quá chậm khi N lớn.
Các số khác nhau không ảnh hưởng tới nhau. Hãy đếm xem mỗi số xuất hiện bao nhiêu lần.
Nếu một số xuất hiện c lần thì có c x (c - 1) / 2 cách chọn hai vị trí của nó. Cộng lại với mọi số khác nhau.
''', ['7\n5 3 5 5 8 3 1', '3\n4 2 9'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, r.choice([3, 8]))) for _ in range(n))}", lambda t: sum(x == y for x, y in combinations(dong(t)[1], 2)),
    an=[('1\n1', 'Chỉ có một số.'), ('5\n7 7 7 7 7', 'Mọi số đều bằng nhau.')], lon=[(['10000\n', R(3, 9999, 1, 1000000), ' 1000000'], 'N và A_i lớn nhất.'), (['10000\n', X(5000, '12 7', ' ')], 'Chỉ có hai số khác nhau.')], ten={'A': 'dong[1]'}, ngoai=('i', 'j'))
