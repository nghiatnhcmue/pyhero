"""VOI 2012, ngày 2."""
import heapq

from kit import L, R, W, X, bai, dong


# ---------------------------------------------------------------- Bản vanxơ Fibonacci
def _van(r):
    ra = []
    for _ in range(r.randint(1, 3)):
        u = r.randint(1, 60)
        ra.append(f'{u} {u + r.randint(0, r.choice([5, 20, 45]))}')
    return '\n'.join([str(len(ra)), *ra])


def _van2(t):
    ra = []
    f = [1, 2]
    while len(f) < 200:
        f.append(f[-1] + f[-2])
    for u, v in dong(t)[1:]:
        s = [x % 7 for x in f[u - 1:v]]
        ra.append(max((e - i for i in range(len(s)) for e in range(i + 2, len(s) + 1) for p in range(1, (e - i) // 2 + 1)
                       if (e - i) % p == 0 and s[i:e] == s[i:i + p] * ((e - i) // p)), default=-1))
    return ra


bai('voi12n2-a', 5, 'Dãy số dư tuần hoàn, đoạn lặp', '''
Dãy F bắt đầu bằng F_1 = 1, F_2 = 2, mỗi số tiếp theo bằng tổng hai số đứng ngay trước. Bản nhạc được viết theo dãy này: nốt thứ i chính là số dư khi chia F_i cho 7.
Một đoạn nốt liên tiếp gọi là có điệp khúc nếu nó được tạo thành bằng cách viết một đoạn ngắn hơn lặp lại liền nhau từ hai lần trở lên. Ví dụ các đoạn 3 3 và 2 5 2 5 2 5 đều có điệp khúc.
Có K câu hỏi. Mỗi câu hỏi cho hai số U và V: xét các nốt từ thứ U tới thứ V, đoạn có điệp khúc dài nhất gồm bao nhiêu nốt?
Vào: dòng đầu là K; K dòng sau, mỗi dòng là U và V.
Ra: K dòng, mỗi dòng là độ dài tìm được, hoặc -1 nếu không có đoạn nào có điệp khúc.
Giới hạn: 1 ≤ K ≤ 20, 1 ≤ U ≤ V ≤ 10^9.
''', '''
# Số dư của dãy F lặp lại sau mỗi 16 số
du = [1, 2]
while len(du) < 200:
    du.append((du[-1] + du[-2]) % 7)


def dai_nhat(u, v):
    dai = v - u + 1
    if dai >= 100:
        # Đoạn dài: chỉ còn cách lặp lại cả chu kỳ 16 nốt
        return dai // 16 * 16
    not_nhac = du[(u - 1) % 16:(u - 1) % 16 + dai]
    tot = -1
    for p in range(1, dai // 2 + 1):
        # lien: số vị trí liên tiếp có nốt giống nốt đứng sau nó p vị trí
        lien = 0
        for i in range(dai - p):
            if not_nhac[i] == not_nhac[i + p]:
                lien += 1
            else:
                lien = 0
            if lien >= p:
                tot = max(tot, (lien + p) // p * p)
    return tot


k = int(input())
for _ in range(k):
    u, v = map(int, input().split())
    print(dai_nhat(u, v))
''', '''
Hãy in thử vài chục số dư đầu tiên. Mỗi số dư chỉ phụ thuộc hai số dư đứng trước nên dãy sẽ lặp lại, ở đây cứ 16 nốt lại lặp.
Với đoạn ngắn: thử từng độ dài p của đoạn được lặp. Nếu có một dãy liên tiếp gồm x vị trí mà nốt ở đó giống nốt đứng sau p vị trí thì ta có x + p nốt lặp theo p, làm tròn xuống bội của p.
Với đoạn dài: trong một chu kỳ các nốt không có quy luật nào ngắn hơn 16, nên đoạn có điệp khúc dài nhất gồm một số nguyên lần chu kỳ. Đáp án là bội lớn nhất của 16 không vượt quá độ dài đoạn. Có thể dùng cách làm của đoạn ngắn để kiểm tra lại công thức này.
''', ['3\n1 4\n5 10\n3 60', '1\n7 7'], _van, _van2,
    an=[('4\n1 16\n1 32\n2 33\n1 31', 'Độ dài gần một và hai chu kỳ.'), ('2\n3 110\n5 104', 'Đoạn dài bằng vài chu kỳ.')],
    lon=[('2\n1 1000000000\n1000000000 1000000000', 'Đoạn dài nhất và đoạn ngắn nhất có thể.'), ('20\n' + '\n'.join(f'{999999000 - 37 * i} {999999000 + 11 * i}' for i in range(20)), 'K lớn nhất, đoạn nằm rất xa.')])


# ---------------------------------------------------------------- Robocon
def _robo(r):
    n = r.randint(2, 7)
    o = [(i, j) for i in range(1, n + 1) for j in range(1, n + 1) if (i, j) not in ((1, 1), (1, n))]
    chan = r.sample(o, r.randint(0, min(len(o), 2 * n)))
    return '\n'.join([f'{n} {len(chan)}', *(f'{i} {j}' for i, j in chan)])


def _robo2(t):
    (n, _), *chan = dong(t)
    chan = {tuple(x) for x in chan}
    a, b, gio = {(1, 1)}, {(1, n)}, 0

    def di(tap, ngang):
        moi = {(i + x, j + y) for i, j in tap for x, y in ((0, ngang), (1, 0), (1, ngang))}
        return {(i, j) for i, j in moi - chan if i <= n and 1 <= j <= n}
    while a and b:
        if a & b:
            return gio
        a, b, gio = di(a, 1), di(b, -1), gio + 1
    return -1


bai('voi12n2-b', 5, 'Loang theo thời gian, lưu tập ô bằng bit', '''
Sân thi đấu là một bảng vuông gồm N hàng và N cột, hàng 1 ở trên cùng, cột 1 ở bên trái. Có K ô bị đặt vật cản, robot không được đi vào các ô này.
Robot đỏ xuất phát từ ô góc trên bên trái. Mỗi giây nó phải đi sang ô liền kề ở bên phải, ở bên dưới, hoặc ở chéo xuống bên phải.
Robot xanh xuất phát cùng lúc từ ô góc trên bên phải. Mỗi giây nó phải đi sang ô liền kề ở bên trái, ở bên dưới, hoặc ở chéo xuống bên trái.
Robot không được đứng yên và không được ra khỏi sân. Sau ít nhất bao nhiêu giây thì hai robot có thể cùng đứng ở một ô?
Vào: dòng đầu là N và K; K dòng sau, mỗi dòng là hàng và cột của một ô có vật cản, một ô có thể được ghi nhiều lần. Hai ô xuất phát không có vật cản.
Ra: số giây ít nhất, hoặc -1 nếu hai robot không thể gặp nhau.
Giới hạn: 2 ≤ N ≤ 200, 0 ≤ K ≤ 10000.
''', '''
import sys

doc = sys.stdin.readline
n, k = map(int, doc().split())
# Mỗi hàng của sân là một số nguyên, bit c bằng 1 nghĩa là ô ở cột c đi vào được
trong = [2 ** (n + 1) - 2 for _ in range(n + 1)]
for _ in range(k):
    h, c = map(int, doc().split())
    trong[h] &= ~(1 << c)
# do[h], xanh[h]: các ô ở hàng h mà mỗi robot có thể đang đứng
do = [0] * (n + 1)
xanh = [0] * (n + 1)
do[1] = 1 << 1
xanh[1] = 1 << n
gio = 0
while any(do) and not any(x & y for x, y in zip(do, xanh)):
    gio += 1
    # Tính từ hàng dưới lên để hàng phía trên vẫn là của giây trước
    for h in range(n, 0, -1):
        do[h] = (do[h] << 1 | do[h - 1] | do[h - 1] << 1) & trong[h]
        xanh[h] = (xanh[h] >> 1 | xanh[h - 1] | xanh[h - 1] >> 1) & trong[h]
print(gio if any(do) else -1)
''', '''
Hai robot luôn phải di chuyển, nên điều cần biết là sau đúng t giây mỗi robot có thể đang đứng ở những ô nào.
Từ tập ô của giây trước suy ra tập ô của giây sau. Hai robot gặp nhau được ở giây đầu tiên mà hai tập có ô chung. Nếu một tập trở thành rỗng thì hai robot không bao giờ gặp nhau.
Làm từng ô một thì hơi chậm. Hãy lưu các ô của một hàng trong một số nguyên, bit thứ c ứng với cột c. Khi đó cả hàng cùng đi sang phải chỉ là một phép dịch bit, đi xuống là lấy số của hàng trên, bỏ vật cản là một phép và. Python tính được số nguyên có hàng trăm bit nên mỗi hàng chỉ mất vài phép tính.
''', ['3 0', '4 2\n1 2\n2 3'], _robo, _robo2,
    an=[('2 0', 'Sân nhỏ nhất.'), ('3 3\n1 2\n2 1\n2 2', 'Robot đỏ không đi đâu được.')],
    lon=[(['200 10000\n', L(3, 10000, [2, 200], [1, 200])], 'Có rất nhiều vật cản.'), (['200 199\n', '\n'.join(f'{i} 100' for i in range(1, 200))], 'Vách ngăn giữa sân chỉ hở ở hàng cuối.'),
         (['200 200\n', '\n'.join(f'{i} 100' for i in range(1, 201))], 'Vách ngăn chia đôi sân.')])


# ---------------------------------------------------------------- Qua cầu
def _cau(r):
    n, m = r.randint(1, 5), r.randint(1, 10)
    van = ''.join(r.choice('001') for _ in range(m))
    xa = max(map(len, van.split('0'))) + 1
    return f"{n} {m}\n{' '.join(str(r.randint(xa, xa + 3)) for _ in range(n))}\n{van}"


def _cau2(t):
    n, m, *buoc, van = t.split()
    n, van = int(n), '0' + van + '0'

    def gio(b):
        d = [0] + [99] * (len(van) - 1)
        for i in range(1, len(van)):
            if van[i] == '0':
                d[i] = 1 + min(d[max(0, i - b):i])
        return d[-1]
    g = [gio(int(b)) for b in buoc]
    cho = [(0, tuple(range(n)), 0)]
    xong = set()
    while cho:
        t, con, ben = heapq.heappop(cho)
        if not con:
            return t
        if (con, ben) in xong:
            continue
        xong.add((con, ben))
        dau = con if ben == 0 else [i for i in range(n) if i not in con]
        for i in dau:
            for j in dau if ben == 0 else [i]:
                nhom = {i, j}
                moi = tuple(sorted(set(con) - nhom if ben == 0 else set(con) | nhom))
                heapq.heappush(cho, (t + max(g[x] for x in nhom), moi, 1 - ben))


bai('voi12n2-c', 5, 'Tham lam, bài toán qua cầu với một chiếc đèn', '''
Trong đêm tối, N người cần qua một cây cầu cũ mà cả nhóm chỉ có một chiếc đèn. Cầu gồm M tấm ván xếp thành hàng, đánh số từ 1 tới M, trong đó có tấm đã hỏng. Coi bờ bên này là vị trí 0 và bờ bên kia là vị trí M + 1.
Mỗi giây, người thứ i bước được từ chỗ đang đứng tới một chỗ cách đó không quá R_i vị trí, nhưng không được đứng lên tấm ván hỏng. Ai cũng đủ sức tự đi qua cầu, và luôn đi theo cách nhanh nhất.
Mỗi lượt có nhiều nhất hai người cùng qua cầu và phải cầm đèn theo. Hai người đi cùng nhau thì mất thời gian bằng người đi chậm hơn. Sau đó phải có người cầm đèn quay lại để đón những người khác.
Tính thời gian ít nhất để cả N người sang tới bờ bên kia.
Vào: dòng đầu là N và M; dòng hai là N số của dãy R; dòng ba là xâu gồm M ký tự, ký tự 1 là tấm ván hỏng, ký tự 0 là tấm ván tốt.
Ra: số giây ít nhất.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ M ≤ 10000, 1 ≤ R_i ≤ 100.
''', '''
n, m = map(int, input().split())
r = list(map(int, input().split()))
van = '0' + input().strip() + '0'
# gan[i]: chỗ đứng được gần vị trí i nhất về phía bờ xuất phát, tính cả i
gan = list(range(m + 2))
for i in range(m + 2):
    if van[i] == '1':
        gan[i] = gan[i - 1]


def mot_minh(xa):
    """Thời gian một người có sức bước xa qua cầu: lần nào cũng bước xa nhất có thể."""
    cho = 0
    gio = 0
    while cho < m + 1:
        cho = gan[min(m + 1, cho + xa)]
        gio += 1
    return gio


bang = {xa: mot_minh(xa) for xa in set(r)}
gio = sorted(bang[xa] for xa in r)
tong = 0
while len(gio) > 3:
    # Đưa hai người chậm nhất qua cầu bằng một trong hai cách
    cham = gio.pop()
    cham_nhi = gio.pop()
    tong += min(gio[0] + 2 * gio[1] + cham, 2 * gio[0] + cham_nhi + cham)
if len(gio) == 3:
    tong += sum(gio)
else:
    tong += gio[-1]
print(tong)
''', '''
Trước hết tính thời gian qua cầu của từng người. Bước xa nhất có thể ở mỗi giây luôn là cách nhanh nhất. Có nhiều nhất 100 giá trị R khác nhau nên chỉ cần tính 100 lần.
Còn lại là bài toán qua cầu với một chiếc đèn. Sắp xếp thời gian tăng dần, gọi hai người nhanh nhất là a, b và hai người chậm nhất là y, z.
Khi còn từ 4 người trở lên, đưa y và z sang bằng cách tốt hơn trong hai cách. Cách một: a dẫn từng người, mất 2a + y + z. Cách hai: a và b sang trước, a quay lại, y và z cùng sang, b quay lại, mất a + 2b + z. Còn 3 người thì mất a + b + z, còn 1 hoặc 2 người thì mất bằng người chậm nhất.
''', ['4 6\n1 2 3 7\n000000', '3 5\n2 4 3\n01010'], _cau, _cau2,
    an=[('1 1\n2\n1', 'Một người, cầu chỉ có một tấm ván đã hỏng.'), ('2 3\n1 100\n000', 'Hai người có sức bước rất khác nhau.'), ('4 11\n12 6 2 1\n00000000000', 'Hai người chậm nên đi cùng nhau.')],
    lon=[(['1000 10000\n', R(3, 1000, 1, 100), '\n', X(10000, '0')], 'N, M lớn nhất, không có ván hỏng.'), (['1000 10000\n', R(4, 1000, 3, 100), '\n', W(5, 5000, '00|01|10', '')], 'Có rất nhiều ván hỏng.')])
