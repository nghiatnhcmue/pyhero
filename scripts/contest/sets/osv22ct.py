"""Olympic Tin học Sinh viên 2022, khối Chuyên tin. PyHero viết lại đề, lời giải và test."""
from itertools import permutations, product

from kit import E, L, S, X, bai, dong, so


def _ch(r):
    s = ''.join(r.choice('aab') for _ in range(r.randint(1, 9)))
    ra = [s, str(t := r.randint(1, 3))]
    for _ in range(t):
        k = r.randint(1, 3)
        ra.append(' '.join(map(str, [k, *(r.randint(1, 4) for _ in range(k))])))
    return '\n'.join(ra)


def _ch2(t):
    s, _, *hoi = t.split('\n')

    def cat(i, ds):
        return not ds or any(s[j:j + ds[0]] == s[j:j + ds[0]][::-1] and cat(j + ds[0], ds[1:]) for j in range(i, len(s) - ds[0] + 1))
    return ['YES' if any(cat(0, p) for p in permutations(so(h)[1:])) else 'NO' for h in hoi]


bai('osv22ct-a', 5, 'Quy hoạch động trên tập con, xâu đối xứng', '''
Ngân có một chuỗi hạt, mỗi hạt ghi một chữ cái thường, viết thành xâu S. Ngân muốn cắt từ chuỗi hạt ra K đoạn, mỗi đoạn gồm các hạt liền nhau, hai đoạn không có chung hạt nào. Độ dài các đoạn phải lần lượt là L_1, L_2, ..., L_K nhưng đoạn nào nằm trước, đoạn nào nằm sau trên chuỗi thì tùy ý.
Mỗi đoạn cắt ra phải là xâu đối xứng, tức là đọc từ trái sang phải hay từ phải sang trái đều giống nhau. Các hạt còn thừa thì bỏ đi.
Có T câu hỏi. Với mỗi câu hỏi, hãy cho biết có cắt được hay không.
Vào: dòng đầu là xâu S; dòng hai là số T; T dòng tiếp theo, mỗi dòng gồm số K rồi tới K số L_i.
Ra: gồm T dòng, mỗi dòng ghi YES hoặc NO.
Giới hạn: S có từ 1 tới 1000 chữ cái, 1 ≤ T ≤ 20, 1 ≤ K ≤ 10, 1 ≤ L_i ≤ 1000.
''', '''
s = input()
n = len(s)
HET = n + 1
bang = {}

def lap_bang(l):
    """ds[i]: chỗ kết thúc sớm nhất của một đoạn đối xứng dài l bắt đầu từ vị trí i trở đi."""
    ds = [HET] * (n + 2)
    for i in range(n - l, -1, -1):
        doan = s[i:i + l]
        ds[i] = i + l if doan == doan[::-1] else ds[i + 1]
    return ds

t = int(input())
for _ in range(t):
    k, *dai = map(int, input().split())
    for l in dai:
        if l not in bang:
            bang[l] = lap_bang(l)
    # som[tap]: chỗ kết thúc sớm nhất khi đã cắt xong các đoạn trong tap
    som = [0] + [HET] * (2 ** k - 1)
    for tap in range(1, 2 ** k):
        som[tap] = min(bang[dai[i]][som[tap ^ 1 << i]] for i in range(k) if tap >> i & 1)
    print('YES' if som[-1] <= n else 'NO')
''', '''
Giả sử đã biết đoạn nào nằm trước, đoạn nào nằm sau. Khi đó cứ cắt mỗi đoạn ở chỗ sớm nhất có thể là tốt nhất, vì để lại nhiều hạt hơn cho các đoạn sau.
Với mỗi độ dài l, lập sẵn một bảng cho biết: bắt đầu từ vị trí i trở đi thì đoạn đối xứng dài l đầu tiên kết thúc ở đâu. Đi từ cuối xâu về đầu xâu thì bảng này tính rất nhanh.
Không cần thử hết các thứ tự. Đặt som[tap] là chỗ kết thúc sớm nhất khi đã cắt xong mọi đoạn trong tập tap.
Đoạn cuối cùng của tap là một đoạn bất kỳ trong đó, nên thử từng đoạn làm đoạn cuối rồi lấy kết quả sớm nhất. Có 2 mũ K tập, ít hơn nhiều so với số thứ tự. Mỗi tập được viết thành một số nguyên, bit thứ i cho biết đoạn thứ i đã cắt chưa.
''', ['xabbazzq\n3\n2 2 4\n3 2 2 2\n1 3', 'aaaa\n2\n2 1 3\n2 3 3'], _ch, _ch2,
    an=[('k\n2\n1 1\n1 2', 'Chuỗi chỉ có một hạt.'), ('abacc\n1\n2 2 3', 'Đoạn dài phải nằm trước đoạn ngắn.'), ('abcde\n2\n5 1 1 1 1 1\n6 1 1 1 1 1 1', 'Mỗi hạt là một đoạn.')],
    lon=[([S(3, 1000, 'aab'), '\n20\n', '\n'.join(' '.join(map(str, [10, *((i * 7 + j * 3) % 9 + 1 + i // 4 for j in range(10))])) for i in range(20))], 'S dài nhất, T và K lớn nhất.'), ([X(1000, 'a'), '\n20\n', X(18, '10 ' + ' '.join(['100'] * 10), '\n'), '\n10 101 ', X(9, '100', ' '), '\n1 1000'], 'Mọi hạt giống nhau.'), ([X(500, 'ab'), '\n20\n', '\n'.join(' '.join(map(str, [10, *(2 * ((i * 5 + j * j) % 60) + 1 for j in range(10))])) for i in range(20))], 'Đoạn dài lẻ thì đối xứng, dài chẵn thì không.')],
    ten={'K': '[x[0] for x in dong[2:]]', 'L': '[y for x in dong[2:] for y in x[1:]]'})


def _cs2(t):
    s = t.strip()
    kq = []
    for u in range(1, len(s) - 1):
        for v in range(u + 1, len(s)):
            ba = s[:u], s[u:v], s[v:]
            if all(x == '0' or x[0] != '0' for x in ba):
                kq.append(sum(map(int, ba)))
    return min(kq)


bai('osv22ct-b', 5, 'Tham lam, số nguyên lớn', '''
Cho số nguyên dương N gồm M chữ số. Hãy cắt dãy chữ số của N ở hai chỗ để được ba số, mỗi số có ít nhất một chữ số. Thứ tự các chữ số giữ nguyên.
Ba số nhận được không được có chữ số 0 thừa ở đầu. Riêng số 0 viết bằng đúng một chữ số 0 thì được phép.
Hãy tìm tổng nhỏ nhất của ba số. Dữ liệu luôn có ít nhất một cách cắt.
Vào: một dòng là số N.
Ra: tổng nhỏ nhất.
Giới hạn: 3 ≤ M ≤ 1000, chữ số đầu của N khác 0.
''', '''
s = input()
m = len(s)
# Cắt trước vị trí v thì số cuối cùng là s[v:], không được có số 0 thừa ở đầu
duoc = [c != '0' for c in s]
duoc[-1] = True
# trai[i], phai[i]: chỗ cắt được gần i nhất về bên trái, về bên phải (tính cả i)
trai = [0] * m
for i in range(1, m):
    trai[i] = i if duoc[i] else trai[i - 1]
phai = [m - 1] * m
for i in range(m - 2, -1, -1):
    phai[i] = i if duoc[i] else phai[i + 1]

tot = None
for u in range(1, m - 1):
    # Số thứ hai bắt đầu ở u. Nếu nó bắt đầu bằng 0 thì phải là số 0
    if s[u] == '0':
        cho_cat = [u + 1] if duoc[u + 1] else []
    else:
        cho_cat = [trai[(u + m) // 2], phai[(u + m + 1) // 2]]
    for v in cho_cat:
        if v > u:
            tong = int(s[:u]) + int(s[u:v]) + int(s[v:])
            if tot is None or tong < tot:
                tot = tong
print(tot)
''', '''
Thử hết mọi cặp chỗ cắt thì có gần 500 nghìn cặp, mỗi cặp phải cộng số dài hàng trăm chữ số nên rất chậm. Hãy giữ lại chỗ cắt thứ nhất và tìm nhanh chỗ cắt thứ hai.
Khi cắt một dãy chữ số thành hai số, tổng nhỏ khi hai số dài gần bằng nhau. Số dài hơn một chữ số thì lớn hơn khoảng 10 lần.
Vì vậy chỗ cắt thứ hai chỉ cần chọn trong hai chỗ: chỗ cắt được gần điểm giữa nhất về bên trái và chỗ gần nhất về bên phải. Không phải chỗ nào cũng cắt được, vì số đứng sau không được bắt đầu bằng 0.
Lập sẵn hai bảng cho biết chỗ cắt được gần nhất về mỗi phía, nên mỗi chỗ cắt thứ nhất chỉ phải thử hai trường hợp. Python cộng được số nguyên dài tùy ý.
''', ['24681', '3000', '907'], lambda r: (lambda s: s if len(s) == 3 or s[-2] != '0' or s[1] == '0' or any(c != '0' for c in s[2:-1]) or s[-1] != '' else '1' + s[1:])(str(r.randint(1, 9)) + ''.join(r.choice('0001234569') for _ in range(r.randint(2, 7)))), _cs2,
    an=[('111', 'Mỗi số có một chữ số.'), ('100', 'Hai số cuối đều là 0.'), ('100000', 'Nhiều chữ số 0 nên phải cắt ở cuối.'), ('1000001', 'Chỉ cắt được ở vài chỗ.'), ('990099', 'Chỗ giữa là chữ số 0.')],
    lon=[(['7', S(3, 999, '0123456789')], 'M lớn nhất.'), (['1', X(998, '0'), '5'], 'Chỉ có hai chữ số khác 0.'), (['9', X(499, '0'), X(500, '9')], 'Nửa đầu toàn chữ số 0.'), ([X(1000, '1')], 'Các chữ số giống nhau.')],
    ten={'M': 'len(str(dong[0]).strip()) if isinstance(dong[0], str) else len(str(dong[0][0]))'}, ngoai=('N',))


def _kp2(t):
    m, k = so(t)
    dem = 0
    for cot in product(range(7), repeat=m):
        chon = sum(bin(c).count('1') for c in cot)
        dem += chon > 0 and chon % k == 0
    return dem % 1000000007


bai('osv22ct-c', 5, 'Lũy thừa nhanh của đa thức', '''
Có ba dãy số A, B, C dài bằng nhau, mỗi dãy gồm M vị trí. Cần đánh dấu một số vị trí trên ba dãy sao cho:
Có ít nhất một vị trí được đánh dấu.
Tổng số vị trí được đánh dấu trên cả ba dãy chia hết cho K.
Với mọi i, không được đánh dấu cùng lúc vị trí i của cả ba dãy.
Hãy đếm số cách đánh dấu.
Vào: một dòng gồm hai số M và K.
Ra: số dư khi chia số cách cho 1000000007.
Giới hạn: 1 ≤ M ≤ 5 × 10^8, 1 ≤ K ≤ 100.
''', '''
MOD = 1000000007
m, k = map(int, input().split())

def nhan(a, b):
    """Nhân hai bảng đếm. Phần tử thứ r của mỗi bảng: số cách mà số vị trí được đánh dấu chia K dư r."""
    kq = [0] * k
    for i, x in enumerate(a):
        for j, y in enumerate(b, i):
            kq[j - k] += x * y
    return [x % MOD for x in kq]

# Ở một cột có 1 cách không đánh dấu, 3 cách đánh dấu một dãy, 3 cách đánh dấu hai dãy
cot = [0] * k
for so_dau, so_cach in enumerate((1, 3, 3)):
    cot[so_dau % k] += so_cach

kq = [1] + [0] * (k - 1)
while m:
    if m & 1:
        kq = nhan(kq, cot)
    cot = nhan(cot, cot)
    m //= 2
# Bỏ trường hợp không đánh dấu vị trí nào
print((kq[0] - 1) % MOD)
''', '''
Xét từng cột gồm vị trí i của cả ba dãy. Một cột có 1 cách không đánh dấu gì, 3 cách đánh dấu một dãy và 3 cách đánh dấu hai dãy.
Ta chỉ quan tâm số vị trí đã đánh dấu chia K dư bao nhiêu. Lập bảng gồm K số: phần tử thứ r là số cách có số dư r.
Ghép hai nhóm cột lại: lấy số dư r của nhóm này với số dư s của nhóm kia thì được số dư r + s, số cách nhân với nhau. Đó là phép nhân hai bảng.
M tới 500 triệu nên không ghép từng cột được. Dùng lũy thừa nhanh: tính bảng của 1, 2, 4, 8, ... cột rồi ghép những bảng cần thiết. Cuối cùng trừ đi 1 cách không đánh dấu vị trí nào.
''', ['3 4', '1 3', '4 5'], lambda r: f'{r.randint(1, 6)} {r.randint(1, 7)}', _kp2,
    an=[('1 1', 'M và K nhỏ nhất.'), ('1 2', 'Chỉ có một cột, phải đánh dấu hai dãy.'), ('6 1', 'K bằng 1 nên tổng nào cũng chia hết.')],
    lon=[('500000000 100', 'M và K lớn nhất.'), ('499999999 97', 'M lớn, không tròn.'), ('268435456 64', 'M và K là lũy thừa của 2.')])


def _nd(r):
    n, q = r.randint(2, 5), r.randint(1, 4)
    canh = r.sample([(u, v) for u in range(1, n + 1) for v in range(1, n + 1) if u != v], r.randint(1, min(8, n * (n - 1))))
    return '\n'.join([f'{n} {len(canh)} {q}', *(f'{u} {v} {r.randint(1, 9)}' for u, v in canh), *(f'{r.randint(1, n)} {r.randint(1, 9)}' for _ in range(q))])


def _nd2(t):
    (n, m, _), *d = dong(t)
    canh, hoi = d[:m], d[m:]

    def di(ds):
        xa = [0] + [10 ** 9] * (n - 1)
        for _ in range(n):
            for u, v, w in ds:
                xa[v - 1] = min(xa[v - 1], xa[u - 1] + w)
        return xa
    kq = []
    for s, t0 in hoi:
        tot = min(di(ds)[s - 1] for ds in [canh, *([*canh[:i], [canh[i][0], canh[i][1], t0], *canh[i + 1:]] for i in range(m))])
        kq.append(tot if tot < 10 ** 9 else -1)
    return kq


bai('osv22ct-d', 5, 'Đường đi ngắn nhất trên đồ thị hai tầng', '''
Thành phố có N nút giao thông và M con đường một chiều. Con đường thứ i đi từ nút U_i tới một nút khác là V_i, mất T_i phút. Từ một nút tới một nút khác có nhiều nhất một con đường.
Người ta được chọn nhiều nhất một con đường để nâng cấp. Đi hết con đường được nâng cấp mất đúng P phút, thay cho thời gian cũ.
Có Q câu hỏi. Mỗi câu hỏi gồm nút S và số P, hãy tính thời gian ngắn nhất đi từ nút 1 tới nút S nếu được chọn con đường nâng cấp tốt nhất. Các câu hỏi độc lập với nhau.
Vào: dòng đầu là N, M và Q; M dòng tiếp theo, mỗi dòng gồm U_i, V_i và T_i; Q dòng cuối, mỗi dòng gồm S và P.
Ra: gồm Q dòng, mỗi dòng là thời gian ngắn nhất, hoặc -1 nếu không đi từ nút 1 tới nút S được.
Giới hạn: 2 ≤ N ≤ 500, 1 ≤ M ≤ 3000, 1 ≤ Q ≤ 300, 1 ≤ U_i, V_i ≤ N, 1 ≤ T_i ≤ 2000, 1 ≤ S ≤ N, 1 ≤ P ≤ 2000.
''', '''
from heapq import heappop, heappush

VO_CUNG = 10 ** 9
n, m, q = map(int, input().split())
ke = [[] for _ in range(n)]
for _ in range(m):
    u, v, t = map(int, input().split())
    ke[u - 1].append((v - 1, t))

# xa[tang][v]: đường ngắn nhất tới v. Tầng 1 là khi đã chọn một con đường để nâng cấp, tạm tính con đường đó mất 0 phút
xa = [[VO_CUNG] * n, [VO_CUNG] * n]
xa[0][0] = 0
hang = [(0, 0, 0)]
while hang:
    d, tang, u = heappop(hang)
    if d > xa[tang][u]:
        continue
    for v, t in ke[u]:
        # Đi bình thường thì vẫn ở tầng cũ, dùng lượt nâng cấp thì từ tầng 0 lên tầng 1
        for tang_moi, tong in ((tang, d + t), (1, d + tang * VO_CUNG)):
            if tong < xa[tang_moi][v]:
                xa[tang_moi][v] = tong
                heappush(hang, (tong, tang_moi, v))

for _ in range(q):
    s, p = map(int, input().split())
    tot = min(xa[0][s - 1], xa[1][s - 1] + p)
    print(tot if tot < VO_CUNG else -1)
''', '''
Nếu mỗi câu hỏi lại thử nâng cấp từng con đường thì quá chậm. Hãy tìm cách tính trước để trả lời ngay.
Số P chỉ được cộng đúng một lần vào kết quả. Vì vậy tạm coi con đường được nâng cấp mất 0 phút, tìm đường đi ngắn nhất kiểu đó tới mọi nút, sau này cộng thêm P.
Để ép mỗi đường đi chỉ nâng cấp một lần, vẽ thành phố thành hai tầng giống nhau. Tầng 0 là chưa nâng cấp, tầng 1 là đã nâng cấp. Dùng lượt nâng cấp trên con đường từ u tới v thì đi từ u ở tầng 0 lên v ở tầng 1 với chi phí 0.
Chạy thuật toán Dijkstra một lần trên cả hai tầng. Mỗi câu hỏi chỉ cần so sánh hai số: không nâng cấp, hoặc nâng cấp rồi cộng thêm P.
''', ['5 5 4\n1 2 7\n2 3 4\n1 3 15\n3 4 9\n5 1 2\n4 3\n3 10\n5 1\n1 8', '3 2 2\n1 2 5\n2 3 6\n3 9\n3 1'], _nd, _nd2,
    an=[('2 1 1\n1 2 9\n2 9', 'Chỉ có một con đường.'), ('2 1 2\n2 1 4\n2 1\n1 1', 'Con đường ngược chiều nên không tới được nút 2.'), ('4 4 2\n1 2 3\n2 3 3\n3 4 3\n1 4 20\n4 1\n4 8', 'Nên nâng cấp con đường đi thẳng.')],
    lon=[(['500 3000 300\n', E(3, 500, 3000, [1, 2000]), '\n', L(4, 300, [1, 500], [1, 2000])], 'N, M và Q lớn nhất.'), (['500 499 300\n', '\n'.join(f'{i} {i + 1} 2000' for i in range(1, 500)), '\n', L(5, 298, [400, 500], [1, 2000]), '\n1 1\n500 2000'], 'Các nút nằm thành một hàng dài.')],
    ten={'U': '[x[0] for x in dong[1:dong[0][1]+1]]', 'V': '[x[1] for x in dong[1:dong[0][1]+1]]', 'T': '[x[2] for x in dong[1:dong[0][1]+1]]', 'S': '[x[0] for x in dong[dong[0][1]+1:]]', 'P': '[x[1] for x in dong[dong[0][1]+1:]]'})
