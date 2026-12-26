"""VOI 2026, ngày 2."""
from kit import A, B, D, L, R, T, bai, dong


# ---------------------------------------------------------------- Tất niên
def _tn(r):
    n = r.randint(1, 6)
    q = r.randint(1, n)
    k = r.choice([1, 2, 3, 6])
    return f"{n} {q}\n{' '.join(str(r.randint(1, k)) for _ in range(n))}\n{' '.join(map(str, r.sample(range(1, n + 1), q)))}"


def _tn2(t):
    (n, _), a, p = dong(t)
    ra, con = [], set(range(1, n + 1))
    for x in p:
        con.remove(x)
        cao = 0
        for l in con:
            r = l
            while l - 1 not in con and r in con:
                r += 1
            b = a[l - 1:r - 1]
            if b:
                cao = max(cao, len({tuple(b[:i] + b[i:j][::-1] + b[j:]) for i in range(len(b)) for j in range(i + 1, len(b) + 1)}))
        ra.append(cao)
    return ra


bai('voi26n2-a', 5, 'Đi ngược thời gian, gộp nhóm nhỏ vào nhóm lớn', '''
Trên bàn tiệc có N đĩa thức ăn xếp thành một hàng, đĩa thứ i đựng món số A_i.
Với một dãy đĩa liền nhau, người ta được chọn nhiều nhất một đoạn trong dãy rồi đảo ngược thứ tự các đĩa trong đoạn đó. Độ đa dạng của dãy là số cách bày khác nhau có thể nhận được, hai cách bày khác nhau nếu có một vị trí đặt hai món khác nhau.
Lần lượt có Q đĩa được lấy đi. Chỗ của đĩa bị lấy để trống, các đĩa còn lại không dịch chuyển, nên các đĩa còn lại tạo thành nhiều dãy liền nhau, càng nối dài hết mức càng tốt.
Sau mỗi lần lấy đĩa, hãy in độ đa dạng lớn nhất trong các dãy đang có trên bàn. Nếu không còn đĩa nào thì in 0.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; dòng ba gồm Q số khác nhau là vị trí các đĩa bị lấy đi, theo thứ tự.
Ra: Q dòng, mỗi dòng là độ đa dạng lớn nhất sau một lần lấy đĩa.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ Q ≤ 300, 1 ≤ A_i ≤ 10^9. Số đĩa bị lấy đi không nhiều hơn số đĩa trên bàn.
''', '''
def gop(x, y):
    """Gộp hai dãy liền nhau. Mỗi dãy gồm: vị trí đầu, vị trí cuối, số đĩa của từng món, số cặp đĩa khác món."""
    if len(x[2]) < len(y[2]):
        x, y = y, x
    dau, cuoi, dem, cap = x
    cap += y[3] + (cuoi - dau + 1) * (y[1] - y[0] + 1)
    for mon, so in y[2].items():
        cu = dem.get(mon, 0)
        cap -= cu * so
        dem[mon] = cu + so
    return min(dau, y[0]), max(cuoi, y[1]), dem, cap


def dat(i):
    """Đặt đĩa i vào chỗ trống rồi nối với các dãy ở hai bên. Trả về độ đa dạng của dãy vừa tạo ra."""
    nay = (i, i, {a[i]: 1}, 0)
    if day[i - 1]:
        nay = gop(day[i - 1], nay)
    if day[i + 1]:
        nay = gop(nay, day[i + 1])
    day[nay[0]] = nay
    day[nay[1]] = nay
    return nay[3] + 1


n, q = map(int, input().split())
a = [0] + list(map(int, input().split()))
p = list(map(int, input().split()))
# day[i]: dãy có đĩa i ở đầu hoặc ở cuối, None nếu chỗ i đang trống
day = [None] * (n + 2)
lay_di = set(p)
cao = 0
for i in range(1, n + 1):
    if i not in lay_di:
        cao = max(cao, dat(i))
# Đi ngược: đặt lại từng đĩa, bắt đầu từ đĩa bị lấy đi sau cùng
tra_loi = []
for i in reversed(p):
    tra_loi.append(cao)
    cao = max(cao, dat(i))
print(*reversed(tra_loi), sep='\\n')
''', '''
Trước hết hãy tính độ đa dạng của một dãy. Đảo một đoạn có hai đầu là cùng một món thì giống như đảo đoạn ngắn hơn, bỏ hai đầu đi. Vì vậy chỉ cần xét các đoạn có hai đầu khác món.
Hai đoạn khác nhau như vậy luôn cho hai cách bày khác nhau. Vậy độ đa dạng bằng 1 cộng với số cặp đĩa khác món trong dãy.
Lấy một đĩa đi làm dãy tách đôi, rất khó cập nhật. Hãy đi ngược thời gian: bắt đầu từ lúc đã lấy đủ Q đĩa, rồi lần lượt đặt lại từng đĩa. Khi đó các dãy chỉ gộp với nhau.
Khi gộp hai dãy, số cặp khác món tăng thêm bằng tích hai độ dài trừ đi số cặp cùng món nằm ở hai dãy. Chỉ cần duyệt các món của dãy có ít món hơn rồi cộng vào dãy kia.
Dãy sau khi gộp luôn có độ đa dạng không nhỏ hơn từng dãy cũ, nên giá trị lớn nhất chỉ tăng dần khi đi ngược.
''', ['6 3\n1 2 1 3 3 2\n4 1 3', '2 2\n7 8\n2 1'], _tn, _tn2,
    an=[('1 1\n1000000000\n1', 'Lấy đi đĩa duy nhất.'), ('5 2\n4 4 4 4 4\n3 1', 'Mọi đĩa đều cùng một món.'), ('6 1\n1 2 3 4 5 6\n1', 'Lấy đĩa ở đầu hàng.')],
    lon=[(['10000 300\n', R(3, 10000, 1, 1000000000), '\n', D(4, 300, 1, 10000)], 'N và Q lớn nhất.'), (['10000 300\n', R(5, 10000, 1, 5), '\n', D(6, 300, 1, 10000)], 'Chỉ có 5 món khác nhau.'), (['10000 300\n', A(10000, 1, 1), '\n', A(300, 5000, 1)], 'Các đĩa bị lấy nằm liền nhau ở giữa.')],
    ten={'A': 'dong[1]'})


# ---------------------------------------------------------------- Cây thông
def _ct(r):
    n, q = r.randint(1, 7), r.randint(1, 6)
    return '\n'.join([f'{n} {q}', ' '.join(str(r.randint(1, 40)) for _ in range(n)), *(f'{r.randint(1, i - 1)} {i}' for i in range(2, n + 1)), *(f'{r.randint(1, n)} {r.randint(1, n)} {r.randint(1, 30)}' for _ in range(q))])


def _ct2(t):
    (n, _), a, *d = dong(t)

    def duong(x, y, truoc=0):
        if x == y:
            return [x]
        for u, v in d[:n - 1]:
            for u, v in ((u, v), (v, u)):
                if u == x and v != truoc:
                    z = duong(v, y, x)
                    if z:
                        return [x] + z
        return []
    ra = []
    for t, (x, y, w) in enumerate(d[n - 1:], 1):
        for z in duong(x, y):
            a[z - 1] -= a[z - 1] // w * w
        ra.append(sum(z % t for z in a))
    return ra


bai('voi26n2-b', 3, 'Đường đi giữa hai đỉnh trên cây', '''
Cây thông được trang trí bằng N quả cầu, nối với nhau bằng N - 1 sợi dây. Giữa hai quả cầu bất kỳ có đúng một đường đi theo các sợi dây. Quả cầu thứ i có độ sáng A_i.
Có Q lượt chỉnh nối tiếp nhau, mỗi lượt gồm ba số X, Y, W. Với mỗi quả cầu trên đường đi từ X tới Y, kể cả hai đầu, độ sáng được thay bằng số dư khi chia độ sáng đó cho W.
Sau lượt chỉnh thứ t, độ đẹp của cây được tính như sau: lấy độ sáng của từng quả cầu chia cho t, rồi cộng tất cả các số dư lại. Các quả cầu không đổi độ sáng khi tính độ đẹp.
Hãy tính độ đẹp sau mỗi lượt chỉnh.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; N - 1 dòng tiếp theo, mỗi dòng là hai quả cầu có dây nối; Q dòng cuối, mỗi dòng gồm ba số X Y W.
Ra: Q dòng, dòng thứ t là độ đẹp sau lượt chỉnh thứ t.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ Q ≤ 400, 1 ≤ A_i ≤ 10^9, 1 ≤ W ≤ 10^9.
''', '''
import sys

doc = sys.stdin.readline
n, q = map(int, doc().split())
a = [0] + list(map(int, doc().split()))
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    x, y = map(int, doc().split())
    ke[x].append(y)
    ke[y].append(x)
# Treo cây lên quả cầu 1. cha: quả cầu ngay phía trên, sau: số sợi dây tính từ quả cầu 1
cha = [0] * (n + 1)
sau = [0] * (n + 1)
thu_tu = [1]
for x in thu_tu:
    for y in ke[x]:
        if y != cha[x]:
            cha[y] = x
            sau[y] = sau[x] + 1
            thu_tu.append(y)
for t in range(1, q + 1):
    x, y, w = map(int, doc().split())
    while x != y:
        # Quả cầu nào ở thấp hơn thì đi lên một bước
        if sau[x] < sau[y]:
            x, y = y, x
        a[x] %= w
        x = cha[x]
    a[x] %= w
    print(sum(v % t for v in a))
''', '''
Trước hết hãy tìm đường đi giữa hai quả cầu. Treo cả cây lên quả cầu 1, rồi duyệt để biết quả cầu nào nằm ngay phía trên mỗi quả cầu và cách quả cầu 1 bao nhiêu sợi dây.
Muốn đi từ X tới Y, cho quả cầu đang ở thấp hơn đi lên một bước, lặp lại cho tới khi hai bên gặp nhau. Mọi quả cầu trên đường đi đều được đi qua đúng một lần.
Trong lúc đi, thay độ sáng của mỗi quả cầu bằng số dư khi chia cho W. Đừng quên quả cầu ở chỗ gặp nhau.
Sau mỗi lượt, cộng số dư của mọi độ sáng khi chia cho t. Mỗi lượt có khoảng N bước cho đường đi và N bước cho phép cộng.
''', ['5 4\n10 7 25 8 13\n1 2\n1 3\n3 4\n3 5\n4 5 9\n2 2 4\n2 4 6\n5 1 100', '1 3\n5\n1 1 7\n1 1 4\n1 1 1'], _ct, _ct2,
    an=[('1 1\n1000000000\n1 1 1000000000', 'Chỉ có một quả cầu.'), ('4 3\n9 1 9 9\n4 3\n3 2\n2 1\n1 1 10\n1 4 5\n4 2 3', 'Các quả cầu nối thành một hàng.')],
    lon=[(['500 400\n', R(3, 500, 1, 1000000000), '\n', T(4, 500, 1), '\n', L(5, 400, [1, 100], [400, 500], [1, 1000000000])], 'N và Q lớn nhất, các quả cầu nối thành một hàng.'), (['500 400\n', R(6, 500, 1, 1000000000), '\n', T(7, 500, 0), '\n', L(8, 400, [1, 500], [1, 500], [900000000, 1000000000])], 'Cây có nhiều nhánh.')],
    ten={'A': 'dong[1]'}, ngoai=('t',))


# ---------------------------------------------------------------- Cắm trại
def _tr(r):
    h, c = r.choice([(1, 1), (1, 4), (2, 3), (3, 3), (3, 2), (2, 4), (3, 3)])
    k = r.randint(1, min(4, h * c))
    leu = r.sample(range(h * c), k)
    return '\n'.join([f'{h} {c} {k}', *(' '.join(str(r.randint(1, 9)) for _ in range(c)) for _ in range(h)), *(f'{o // c + 1} {o % c + 1}' for o in leu)])


def _tr2(t):
    (h, c, k), *d = dong(t)
    cong = [x for hang in d[:h] for x in hang]
    leu = {(x - 1) * c + y - 1 for x, y in d[h:]}
    ke = [{p for p in range(h * c) if abs(p // c - o // c) + abs(p % c - o % c) == 1} for o in range(h * c)]
    tot = sum(cong)
    for m in range(1 << h * c):
        don = {o for o in range(h * c) if m >> o & 1}
        gia = sum(cong[o] for o in don)
        if gia < tot and leu <= don:
            toi = {next(iter(leu))}
            them = toi
            while them:
                them = {p for o in them for p in ke[o]} & don - toi
                toi = toi | them
            if leu <= toi:
                tot = gia
    return tot


bai('voi26n2-c', 5, 'Quy hoạch động trên tập con kết hợp Dijkstra', '''
Khu cắm trại là một bảng gồm R hàng và C cột. Mỗi ô có nhiều cây bụi, muốn đi qua thì phải dọn, mỗi ô cần một số công nhất định.
Có K lều đặt ở K ô khác nhau. Cần chọn một số ô để dọn sao cho từ mỗi lều đi được tới mọi lều khác, mỗi bước sang một ô chung cạnh và chỉ đi qua các ô đã dọn. Các ô có lều cũng phải dọn.
Tính tổng số công ít nhất.
Vào: dòng đầu là R, C, K; R dòng tiếp theo, mỗi dòng gồm C số là số công để dọn từng ô; K dòng cuối, mỗi dòng gồm hai số là hàng và cột của một lều.
Ra: tổng số công ít nhất.
Giới hạn: 1 ≤ R, C ≤ 12, 1 ≤ K ≤ 6. Mỗi ô cần từ 1 tới 10^6 công.
''', '''
import heapq
import sys

VO_CUNG = 10 ** 12


def lan_ra(tot):
    """Dọn thêm từng ô bên cạnh, luôn bắt đầu từ ô đang có tổng số công nhỏ nhất."""
    hang_doi = [(gia, o) for o, gia in enumerate(tot)]
    heapq.heapify(hang_doi)
    while hang_doi:
        gia, o = heapq.heappop(hang_doi)
        if gia == tot[o]:
            for p in ke[o]:
                if gia + cong[p] < tot[p]:
                    tot[p] = gia + cong[p]
                    heapq.heappush(hang_doi, (tot[p], p))


doc = sys.stdin.readline
r, c, k = map(int, doc().split())
cong = []
for _ in range(r):
    cong += map(int, doc().split())
ke = [[] for _ in cong]
for o in range(r * c):
    if o % c > 0:
        ke[o].append(o - 1)
        ke[o - 1].append(o)
    if o >= c:
        ke[o].append(o - c)
        ke[o - c].append(o)
# tot[nhom][o]: số công ít nhất để dọn một vùng liền nhau có ô o và mọi lều trong nhóm
tot = [[VO_CUNG] * (r * c) for _ in range(1 << k)]
for i in range(k):
    x, y = map(int, doc().split())
    o = (x - 1) * c + y - 1
    tot[1 << i][o] = cong[o]
for nhom in range(1, 1 << k):
    nay = tot[nhom]
    # Ghép hai vùng cùng chứa ô o, công dọn ô này chỉ tính một lần
    con = (nhom - 1) & nhom
    while con > 0:
        for o, (a, b) in enumerate(zip(tot[con], tot[nhom ^ con])):
            if a + b - cong[o] < nay[o]:
                nay[o] = a + b - cong[o]
        con = (con - 1) & nhom
    lan_ra(nay)
print(min(tot[-1]))
''', '''
Nối từng cặp lều bằng đường đi rẻ nhất chưa chắc đã tốt, vì các đường đi có thể dùng chung nhiều ô.
Số lều rất ít, nên có thể xét mọi nhóm lều. Gọi F(nhóm, ô) là số công ít nhất để dọn một vùng liền nhau chứa ô đó và chứa mọi lều trong nhóm.
Có hai cách tạo ra một vùng như vậy. Cách thứ nhất: mở rộng thêm một ô bên cạnh, giống như tìm đường đi ngắn nhất, dùng Dijkstra. Cách thứ hai: ghép hai vùng nhỏ hơn cùng chứa ô đó, mỗi vùng lo một phần của nhóm lều, và công dọn ô chung chỉ tính một lần.
Xét các nhóm theo số nhị phân tăng dần thì mọi nhóm con đều được tính trước. Với mỗi nhóm, thử mọi cách tách làm hai rồi chạy Dijkstra một lần.
''', ['3 4 3\n1 9 1 1\n1 2 2 9\n1 9 9 1\n1 1\n3 1\n1 4', '2 2 2\n3 1\n1 5\n1 1\n2 2'], _tr, _tr2,
    an=[('1 1 1\n1000000\n1 1', 'Bảng chỉ có một ô.'), ('1 4 2\n2 7 7 3\n1 4\n1 1', 'Bảng chỉ có một hàng.')],
    lon=[(['12 12 6\n', B(3, 12, 12, 1, 1000000), '\n1 1\n1 12\n12 1\n12 12\n6 6\n3 9'], 'Bảng lớn nhất, nhiều lều nhất.'), (['12 12 6\n', B(4, 12, 12, 1, 9), '\n6 1\n6 12\n1 6\n12 6\n2 2\n11 11'], 'Có nhiều cách dọn gần tốt như nhau.')],
    ten={'công': '[x for hang in dong[1:dong[0][0] + 1] for x in hang]'}, ngoai=('F',))
