"""ICPC miền Trung 2026. PyHero viết lại đề, lời giải và test.

Mọi bài đều có một đáp số duy nhất. Các bài f và i chỉ gồm một bộ dữ liệu cho mỗi test.
j: cho số đội và số vòng còn lại tùy ý, thay vì 20 đội và 3 vòng.
"""
import random
from functools import cache
from itertools import combinations, permutations, product
from math import comb

from kit import D, L, M, R, S, T, X, bai, dong, so
from recipe import make_input


@cache
def _so_anh(hang):
    """Số tấm ảnh ít nhất cho một hàng, thử mọi cách chia."""
    n = len(hang)
    dung = [0]
    for k in range(1, n // 2 + 1):
        for c in combinations(range(n), 2 * k):
            truoc, sau = [hang[i] for i in c[:k]], [hang[i] for i in c[k:]]
            if max(truoc) < min(sau) or max(sau) < min(truoc):
                dung.append(sum(1 << i for i in c))
    it = {0: 0}
    for tap in range(1, 1 << n):
        cac = [it[tap ^ x] + 1 for x in dung if x and x & tap == x and tap ^ x in it]
        if cac:
            it[tap] = min(cac)
    return it[(1 << n) - 1]


def _chup_anh2(t):
    (n, a, b), h = dong(t)
    hang = tuple(sorted(h).index(x) for x in h)
    return min(a * sum(p.index(x) > p.index(y) for x, y in combinations(hang, 2)) + b * _so_anh(p) for p in permutations(range(n)))


def _chup_anh(r):
    n = r.choice([2, 4, 4, 6])
    return f"{n} {r.randint(1, 6)} {r.randint(1, r.choice([6, 25]))}\n{' '.join(map(str, r.sample(range(1, 40), n)))}"


bai('icpc26mt-a', 5, 'Suy luận, đếm nghịch thế', '''
Có N học sinh xếp thành một hàng dọc để chụp ảnh, N là số chẵn. Em thứ i tính từ đầu hàng có chiều cao H_i, các em có chiều cao khác nhau. Mỗi em phải có mặt trong đúng một tấm ảnh.
Với mỗi tấm ảnh, người thợ gọi một số chẵn em bất kỳ còn trong hàng, không cần đứng liền nhau. Tính theo thứ tự trong hàng, nửa số em đứng trước tạo thành một dãy, nửa số em còn lại tạo thành dãy thứ hai. Người thợ chọn một dãy đứng phía trước, dãy kia đứng ngay phía sau. Để không ai bị che, em thấp nhất ở dãy phía sau phải cao hơn em cao nhất ở dãy phía trước.
Trước khi chụp, cô giáo có thể cho hai em đứng liền nhau trong hàng đổi chỗ, bao nhiêu lần cũng được. Mỗi lần đổi chỗ tốn A giây, mỗi tấm ảnh tốn B giây.
Hãy tính tổng thời gian ít nhất để chụp ảnh cho tất cả mọi người.
Vào: dòng đầu là N, A và B; dòng thứ hai gồm N số H_i.
Ra: tổng thời gian ít nhất, tính bằng giây.
Giới hạn: 2 ≤ N ≤ 20000, 1 ≤ A ≤ 10^6, 1 ≤ B ≤ 10^6, 1 ≤ H_i ≤ 10^9.
''', '''
n, a, b = map(int, input().split())
h = list(map(int, input().split()))
nua = n // 2
moc = sorted(h)[nua - 1]
# Tổng vị trí của các em thuộc nửa thấp, trừ tổng vị trí khi các em đó đứng hết ở đầu hàng
doi = sum(i for i in range(n) if h[i] <= moc) - nua * (nua - 1) // 2
# Hoặc đưa hết nửa thấp về đầu hàng, hoặc đưa hết về cuối hàng
doi = min(doi, nua * nua - doi)
print(b + min(b, a * doi))
''', '''
Hãy thử chụp mà không đổi chỗ ai. Chia hàng thành nửa đầu và nửa cuối, chia các em thành nửa thấp và nửa cao.
Số em thấp ở nửa đầu đúng bằng số em cao ở nửa cuối, nên gọi hai nhóm này chụp chung một tấm được. Các em còn lại (cao ở nửa đầu, thấp ở nửa cuối) chụp tấm thứ hai. Vậy không bao giờ cần quá 2 tấm ảnh.
Vì thế chỉ có hai lựa chọn: chụp 2 tấm mà không đổi chỗ, hoặc đổi chỗ để chụp đúng 1 tấm.
Chụp được 1 tấm khi các em thuộc nửa thấp đứng hết ở nửa đầu, hoặc đứng hết ở nửa cuối.
Mỗi lần đổi chỗ hai em liền nhau làm tổng vị trí của nhóm thấp thay đổi nhiều nhất 1. Vậy số lần đổi chỗ ít nhất bằng độ chênh lệch của tổng vị trí. Cách kia cần đúng (N / 2) x (N / 2) trừ đi số này.
''', ['4 2 9\n150 142 160 171', '4 7 5\n150 160 142 171'], _chup_anh, _chup_anh2,
    an=[('2 1 1\n5 3', 'Chỉ có hai em.'), ('6 1 30\n6 5 4 3 2 1', 'Nửa cao đã đứng hết ở đầu hàng.'), ('6 5 10\n1 4 2 5 3 6', 'Đổi chỗ tốn nhiều thời gian hơn chụp thêm một tấm.')],
    lon=[(['20000 1000000 1000000\n', D(3, 20000, 1, 10 ** 9)], 'N lớn nhất.'),
         ('20000 1 1000000\n' + ' '.join(map(str, [*range(1, 9995), 10003, *range(9995, 10003), *range(10004, 20001)])), 'Đổi chỗ vài lần thì chụp được một tấm.'),
         ('2 1000000 1000000\n1000000000 1', 'Chiều cao lớn nhất và nhỏ nhất.')], ngoai=('i',))


@cache
def _soi_tot(n, canh):
    ke = {v: [a + b - v for a, b in canh if v in (a, b)] for v in range(1, n + 1)}

    def tot(a):
        @cache
        def thang(v, con, da):
            """Người đến lượt thắng khi quân cờ ở v còn con viên sỏi."""
            if any(not thang(v, x, da) for x in range(con)):
                return True
            return any(a[u - 1] == con and u not in da and not thang(u, con, da | {u}) for u in ke[v])
        return not any(thang(v, a[v - 1], frozenset([v])) for v in range(1, n + 1))
    return sum(tot(a) for a in product(range(4 if n < 5 else 3), repeat=n))


def _cay(r, n):
    nhan = r.sample(range(1, n + 1), n)
    return [(nhan[r.randrange(i)], nhan[i]) for i in range(1, n)]


def _cay_nhi_thuc(k):
    """Cây 2^k đỉnh, đỉnh i nối với đỉnh có được khi bỏ bit 1 cuối cùng của i."""
    return f'{2 ** k}\n' + '\n'.join(f'{(i & (i - 1)) + 1} {i + 1}' for i in range(1, 2 ** k))


bai('icpc26mt-b', 5, 'Trò chơi, quy hoạch động trên cây', '''
Cho một cây gồm N đỉnh. Trên mỗi đỉnh i đặt A_i viên sỏi, với 0 ≤ A_i ≤ 10^9. An và Bình chơi một trò chơi với một quân cờ như sau:
- Đầu tiên An chọn một đỉnh và đặt quân cờ lên đó. Việc này không tính là một nước đi.
- Sau đó hai bạn lần lượt đi, An đi trước. Giả sử quân cờ đang ở đỉnh V. Người đến lượt chọn đúng một trong hai việc: lấy đi ít nhất một viên sỏi của đỉnh V và để nguyên quân cờ; hoặc chuyển quân cờ sang một đỉnh kề với V mà quân cờ chưa từng đứng, nếu lúc đó đỉnh ấy có số sỏi đúng bằng số sỏi của đỉnh V.
- Ai không đi được thì thua.
Một cách đặt sỏi là cách tốt nếu Bình luôn thắng dù An chọn đỉnh nào lúc đầu, khi cả hai đều chơi giỏi nhất.
Hãy đếm số cách đặt sỏi tốt.
Vào: dòng đầu là số N; N - 1 dòng tiếp theo, mỗi dòng gồm hai đỉnh được nối với nhau.
Ra: số dư khi chia số cách tốt cho 998244353.
Giới hạn: 1 ≤ N ≤ 1000.
''', '''
MOD = 998244353
n = int(input())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

# Xếp các đỉnh sao cho cha đứng trước con
con = [[] for _ in range(n + 1)]
thu_tu = [1]
for u in thu_tu:
    for v in ke[u]:
        con[u].append(v)
        ke[v].remove(u)
        thu_tu.append(v)

# du[v][c]: số cách cho cây con gốc v khi v có c viên và các con của v đã có đủ 0, 1, ..., c - 1 viên
# thieu[v][c][d]: số cách khi các con chỉ thiếu đúng loại d viên, nên cha của v phải có d viên
du = [[] for _ in range(n + 1)]
thieu = [[] for _ in range(n + 1)]
for v in reversed(thu_tu):
    co_loai = {e for u in con[v] for e in range(len(du[u])) if du[u][e] > 0}
    # Các con chỉ được thiếu một loại, nên c không vượt quá loại thứ hai bị thiếu
    chua_co = [e for e in range(12) if e not in co_loai]
    for c in range(chua_co[1] + 1):
        cach = [0] * 2 ** c  # cach[tap]: các con đã xét có những loại nào trong 0, 1, ..., c - 1 viên
        cach[0] = 1
        for u in con[v]:
            nhieu_hon = sum(du[u][e] + thieu[u][e][c] for e in range(c + 1, len(du[u])))
            moi = [x * nhieu_hon for x in cach]
            for e in range(min(c, len(du[u]))):
                for tap in range(2 ** c):
                    if cach[tap] > 0:
                        moi[tap | 1 << e] += cach[tap] * du[u][e]
            cach = [x % MOD for x in moi]
        du[v].append(cach[-1])
        thieu[v].append([cach[2 ** c - 1 - 2 ** d] for d in range(c)])
print(sum(du[1]) % MOD)
''', '''
Quân cờ ở đỉnh V có c viên là thế thua khi: không có đỉnh kề nào có c viên mà chuyển sang được một thế thua, và lấy bớt sỏi thì đối thủ luôn thắng. Muốn đối thủ thắng với mỗi số x < c, phải có đỉnh kề có x viên để chuyển sang.
Từ đó suy ra cách đặt tốt chính là: hai đỉnh kề nhau luôn có số sỏi khác nhau, và đỉnh có c viên phải có các đỉnh kề có đủ 0, 1, ..., c - 1 viên. Hãy kiểm tra lại với đường thẳng 3 đỉnh.
Đỉnh có c viên kéo theo cả một cây con lớn phía sau: ít nhất 2^(c - 1) đỉnh. Vì vậy số sỏi không bao giờ vượt quá 10.
Chọn đỉnh 1 làm gốc. Với mỗi đỉnh v và mỗi số viên c, xét xem các con đã cho đủ các loại 0, ..., c - 1 chưa. Nếu thiếu đúng một loại d thì cha của v phải có d viên.
Để đếm, đi qua từng con và nhớ tập các loại đã có bằng số nhị phân. Con có nhiều hơn c viên thì không giúp gì, nhưng vẫn được tính nếu nó đã đủ hoặc chỉ thiếu đúng loại c.
''', ['4\n1 2\n2 3\n3 4', '4\n1 2\n1 3\n1 4'], lambda r: '\n'.join([str(n := r.randint(1, 6)), *(f'{u} {v}' for u, v in _cay(r, n))]),
    lambda t: _soi_tot(dong(t)[0][0], tuple(sorted(tuple(sorted(x)) for x in dong(t)[1:]))) % 998244353,
    an=[('1', 'Chỉ có một đỉnh.'), ('2\n2 1', 'Chỉ có hai đỉnh.'), ('6\n1 2\n1 3\n1 4\n2 5\n3 6', 'Đỉnh 1 có hai con có con.')],
    lon=[(['1000\n', T(3, 1000, 0)], 'N lớn nhất.'), (['1000\n', T(4, 1000, 3)], 'Cây cao.'), (_cay_nhi_thuc(8), 'Cây có đỉnh chứa rất nhiều viên sỏi.'), ('1000\n' + '\n'.join(f'1 {i}' for i in range(2, 1001)), 'Hình sao.'), ('1000\n' + '\n'.join(f'{i // 4 + 1} {i + 1}' for i in range(1, 1000)), 'Mỗi đỉnh có nhiều con.')],
    ngoai=('A_i', 'V', 'i', 'c', 'd'))


bai('icpc26mt-c', 4, 'Duyệt danh sách, đếm và cộng', '''
Mùa mưa ở Huế kéo dài nhiều tháng. Trạm khí tượng ghi lại lượng mưa của N ngày liên tiếp, ngày thứ i mưa A_i mm.
Ban tổ chức lễ hội phải hoãn các buổi diễn vào những ngày có lượng mưa từ M mm trở lên.
Hãy đếm số ngày phải hoãn và tính tổng lượng mưa của riêng những ngày đó.
Vào: dòng đầu là N và M; dòng thứ hai gồm N số A_i.
Ra: số ngày phải hoãn và tổng lượng mưa của các ngày đó, trên một dòng.
Giới hạn: 1 ≤ N ≤ 1000, 0 ≤ M ≤ 1000, 0 ≤ A_i ≤ 1000.
''', '''
n, m = map(int, input().split())
a = list(map(int, input().split()))
hoan = [x for x in a if x >= m]
print(len(hoan), sum(hoan))
''', '''
Đi qua từng ngày, ngày nào có lượng mưa lớn hơn hoặc bằng M thì đếm thêm 1 và cộng lượng mưa vào tổng.
Chú ý ngày có lượng mưa đúng bằng M cũng phải hoãn, nên dùng dấu >= chứ không dùng dấu >.
Có thể gom các ngày này vào một danh sách mới, rồi dùng len và sum. Nếu không có ngày nào thì cả hai đều cho kết quả 0.
''', ['6 50\n20 50 0 81 49 60', '4 200\n10 150 199 3'], lambda r: f"{(n := r.randint(1, 8))} {r.randint(0, 12)}\n{' '.join(str(r.randint(0, 12)) for _ in range(n))}",
    lambda t: f'{sum(x + 1 > so(t)[1] for x in so(t)[2:])} {sum(x * (x + 1 > so(t)[1]) for x in so(t)[2:])}',
    an=[('1 0\n0', 'Ngày không mưa cũng phải hoãn khi M = 0.'), ('3 1000\n1000 999 1000', 'M lớn nhất.'), ('5 7\n7 7 7 7 7', 'Mọi ngày đều mưa đúng M mm.')],
    lon=[(['1000 500\n', R(3, 1000, 0, 1000, ' ')], 'N lớn nhất.'), (['1000 1\n', X(1000, '1000', ' ')], 'Tổng lượng mưa lớn nhất.')], ngoai=('i',))


def _loi_thoat2(t):
    *dem, k = so(t)
    ds = sorted(set(permutations([i for i, x in enumerate(dem) for _ in range(x)])))
    return ''.join('LRUD'[i] for i in ds[k - 1]) if k <= len(ds) else -1


def _loi_thoat(r):
    n = r.randint(1, 6)
    dem = [0] * 4
    for _ in range(n):
        dem[r.randrange(4)] += 1
    return ' '.join(map(str, dem)) + f' {r.randint(1, r.choice([3, 20, 100]))}'


bai('icpc26mt-d', 5, 'Thứ tự từ điển, số hoán vị lặp', '''
Bạn bị lạc trong một mê cung và nhặt được một mảnh giấy ghi năm số A, B, C, E và K.
Đường ra là một xâu gồm đúng A chữ L (sang trái), B chữ R (sang phải), C chữ U (đi lên) và E chữ D (đi xuống). Trong mọi xâu khác nhau như vậy, xếp theo thứ tự từ điển, đường ra là xâu thứ K. Thứ tự của các chữ là L, R, U, D: chữ L nhỏ nhất, chữ D lớn nhất.
Hãy tìm đường ra. Gọi N là độ dài của xâu, N = A + B + C + E.
Vào: một dòng gồm A, B, C, E và K. Bốn số đầu là các số nguyên không âm.
Ra: xâu tìm được, hoặc -1 nếu có ít hơn K xâu.
Giới hạn: 1 ≤ N ≤ 2000, 1 ≤ K ≤ 10^9.
''', '''
from math import factorial

*con, k = map(int, input().split())
n = sum(con)
# Số xâu khác nhau tạo được từ các chữ còn lại
cach = factorial(n)
for x in con:
    cach //= factorial(x)

if k > cach:
    print(-1)
else:
    kq = []
    while n > 0:
        for i in range(4):
            # Số xâu bắt đầu bằng chữ thứ i
            phan = cach * con[i] // n
            if k <= phan:
                kq.append('LRUD'[i])
                con[i] -= 1
                cach = phan
                break
            k -= phan
        n -= 1
    print(''.join(kq))
''', '''
Số xâu khác nhau tạo từ A chữ L, B chữ R, C chữ U, E chữ D là N! chia cho tích A! x B! x C! x E!.
Xác định từng chữ từ trái sang phải. Các xâu bắt đầu bằng L đứng trước, rồi tới các xâu bắt đầu bằng R, U, D.
Nếu số xâu bắt đầu bằng L ít nhất là K thì chữ đầu là L. Nếu không thì trừ số xâu đó khỏi K rồi xét tiếp chữ R, và cứ như thế.
Không cần tính lại giai thừa. Trong mọi xâu tạo được, tỉ lệ xâu bắt đầu bằng một chữ đúng bằng tỉ lệ của chữ đó trong các chữ còn lại, nên lấy số cách nhân với số chữ loại đó rồi chia cho số chữ còn lại.
Các số này rất dài nhưng Python tính chính xác được.
''', ['2 1 0 1 6', '0 1 1 0 3'], _loi_thoat, _loi_thoat2,
    an=[('0 0 0 1 1', 'Chỉ có một chữ.'), ('1 1 1 1 24', 'Xâu cuối cùng.'), ('1 1 1 1 25', 'Nhiều hơn số xâu đúng 1.'), ('0 0 5 0 1', 'Chỉ có một loại chữ.')],
    lon=[('500 500 500 500 1000000000', 'N và K lớn nhất.'), ('1000 0 1 999 999999937', 'Không có chữ R.'), ('0 2000 0 0 1', 'Mọi chữ giống nhau.'), ('3 1990 2 5 987654321', 'Một loại chữ rất nhiều.')], ten={'N': 'sum(dong[0][:4])'}, ngoai=('A', 'B', 'C', 'E', 'L', 'R', 'U', 'D'))


def _tuyet2(t):
    (n, q), a, *ds = dong(t)
    kq = []
    for v, k in ds[n - 1:]:
        for h in sorted({0, *(w for _, _, w in ds[:n - 1])}):
            toi, hang = {v}, [v]
            for x in hang:
                for u, y, w in ds[:n - 1]:
                    if w <= h and x in (u, y) and u + y - x not in toi:
                        toi.add(u + y - x)
                        hang.append(u + y - x)
            if sum(a[x - 1] for x in toi) >= k:
                kq.append(h)
                break
        else:
            kq.append(-1)
    return kq


def _tuyet(r):
    n, q = r.randint(1, 7), r.randint(1, 5)
    a = [r.choice([0, r.randint(0, 9)]) for _ in range(n)]
    return '\n'.join([f'{n} {q}', ' '.join(map(str, a)), *(f'{u} {v} {r.randint(1, 9)}' for u, v in _cay(r, n)),
                      *(f'{r.randint(1, n)} {r.randint(1, sum(a) + 3)}' for _ in range(q))])


bai('icpc26mt-e', 5, 'Gộp thành phần, hàng đợi ưu tiên', '''
Có N ngôi làng nối với nhau bằng N - 1 con đường hai chiều, giữa hai làng bất kỳ có đúng một cách đi. Làng thứ i có A_i thùng hàng cứu trợ. Một cơn bão làm các con đường bị phủ tuyết, mỗi con đường có độ dày tuyết W.
Đội cứu trợ có một chiếc xe ủi tuyết với công suất H. Xe đi qua được một con đường khi và chỉ khi độ dày tuyết của nó không quá H. Đội được đi qua mỗi con đường, mỗi làng bao nhiêu lần cũng được và lấy hết hàng ở mọi làng đã tới, kể cả làng xuất phát.
Có Q câu hỏi độc lập với nhau. Mỗi câu hỏi cho làng xuất phát V và số thùng hàng K. Hãy tìm số nguyên H không âm nhỏ nhất để đội lấy được ít nhất K thùng hàng.
Vào: dòng đầu là N và Q; dòng thứ hai gồm N số A_i; N - 1 dòng tiếp theo, mỗi dòng gồm hai làng và độ dày tuyết W của con đường nối chúng; Q dòng cuối, mỗi dòng gồm V và K.
Ra: với mỗi câu hỏi, in H trên một dòng, hoặc -1 nếu không thể.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ Q ≤ 700, 0 ≤ A_i ≤ 10^9, 1 ≤ W ≤ 10^9, 1 ≤ V ≤ N, 1 ≤ K ≤ 10^15.
''', '''
from heapq import heappop, heappush

n, q = map(int, input().split())
tong = [0] + list(map(int, input().split()))
duong = []
for _ in range(n - 1):
    u, v, w = map(int, input().split())
    duong.append((w, u, v))
# cho[u]: các câu hỏi chưa trả lời của thành phần có gốc u, câu cần ít hàng nhất ở đầu
cho = [[] for _ in range(n + 1)]
for i in range(q):
    v, k = map(int, input().split())
    heappush(cho[v], (k, i))

kq = [-1] * q

def tra_loi(u, h):
    while cho[u] and cho[u][0][0] <= tong[u]:
        kq[heappop(cho[u])[1]] = h

for u in range(1, n + 1):
    tra_loi(u, 0)

cha = list(range(n + 1))

def goc(u):
    while cha[u] != u:
        cha[u] = cha[cha[u]]
        u = cha[u]
    return u

for w, u, v in sorted(duong):
    a, b = goc(u), goc(v)
    if len(cho[a]) < len(cho[b]):
        a, b = b, a
    # Gộp thành phần có ít câu hỏi hơn vào thành phần kia
    cha[b] = a
    tong[a] += tong[b]
    for x in cho[b]:
        heappush(cho[a], x)
    tra_loi(a, w)
print(*kq, sep='\\n')
''', '''
Với công suất H, đội tới được mọi làng trong cùng một thành phần khi chỉ giữ lại các con đường có tuyết không quá H.
Cho H tăng dần: xét các con đường theo độ dày tuyết tăng dần, mỗi con đường gộp hai thành phần làm một và tổng số thùng hàng được cộng lại.
Mỗi câu hỏi được trả lời vào đúng lúc thành phần chứa làng V có ít nhất K thùng hàng. Đáp số là độ dày tuyết của con đường vừa xét, hoặc 0 nếu làng V đã đủ hàng ngay từ đầu.
Không cần xét lại mọi câu hỏi sau mỗi lần gộp. Với mỗi thành phần, giữ các câu hỏi chưa trả lời trong hàng đợi ưu tiên theo K, chỉ xem câu có K nhỏ nhất.
Khi gộp, chuyển các câu hỏi từ hàng đợi ít hơn sang hàng đợi nhiều hơn thì mỗi câu chỉ bị chuyển vài lần.
''', ['5 4\n3 0 2 4 1\n1 2 5\n2 3 2\n3 4 9\n1 5 4\n2 2\n2 6\n1 3\n5 11', '1 2\n8\n1 8\n1 9'], _tuyet, _tuyet2,
    an=[('1 1\n8\n1 9', 'Chỉ có một làng và một câu hỏi.'), ('3 3\n0 0 5\n1 2 7\n2 3 7\n1 1\n2 5\n3 5', 'Hai con đường có tuyết dày như nhau.'), ('4 2\n1 1 1 1\n1 2 1\n1 3 2\n1 4 3\n2 4\n4 2', 'Các con đường cùng đi qua làng 1.')],
    lon=[(['5000 700\n', R(3, 5000, 0, 20, ' '), '\n', T(4, 5000, 0, [1, 99]), '\n', L(5, 700, [1, 5000], [1, 52000])], 'N và Q lớn nhất.'), (['3000 200\n', X(3000, '1000000000', ' '), '\n', T(6, 3000, 2, [1, 10 ** 9]), '\n', L(7, 199, [1, 3000], [1, 3 * 10 ** 12]), '\n7 1000000000000000'], 'Các số lớn nhất.'), ('2 2\n1 1\n1 2 1000000000\n1 2\n2 1', 'Tuyết rất dày.')],
    ten={'A_i': 'dong[1]', 'W': '[x[2] for x in dong[2:n + 1]]', 'V': '[x[0] for x in dong[n + 1:]]', 'K': '[x[1] for x in dong[n + 1:]]'}, ngoai=('H', 'i'))


def _khu2(t):
    (n, m, q), *ds = dong(t)
    diem = [*ds[:n], *(x[i:i + 2] for x in ds[n:n + m] for i in (0, 2)), *([x + a, y + b] for x, y, r in ds[n + m:] for a, b in ((r, 0), (-r, 0), (0, r), (0, -r)))]
    return max(abs(p[i] - o[i]) for p in diem for o in diem for i in (0, 1)) ** 2


def _khu(r):
    n, m, q = (r.randint(1, 3) for _ in range(3))
    ra = [f'{n} {m} {q}', *(f'{r.randint(0, 15)} {r.randint(0, 15)}' for _ in range(n))]
    for _ in range(m):
        x, y = r.randint(0, 12), r.randint(0, 12)
        ra.append(f'{x} {y} {x + r.randint(1, 5)} {y + r.randint(1, 5)}')
    return '\n'.join([*ra, *(f'{r.randint(0, 15)} {r.randint(0, 15)} {r.randint(0, 5)}' for _ in range(q))])


bai('icpc26mt-f', 4, 'Hình học, nhỏ nhất và lớn nhất', '''
Trên bản đồ có N điểm quan sát, M tòa nhà và Q khu bảo vệ. Mỗi tòa nhà là một hình chữ nhật có các cạnh song song với hai trục tọa độ. Mỗi khu bảo vệ là một hình tròn.
Người ta muốn quây một hình vuông có các cạnh song song với hai trục tọa độ, chứa trọn mọi điểm, mọi hình chữ nhật và mọi hình tròn.
Hãy tìm diện tích nhỏ nhất của hình vuông.
Vào: dòng đầu là N, M và Q; N dòng tiếp theo là tọa độ của các điểm; M dòng tiếp theo, mỗi dòng là tọa độ góc dưới bên trái và góc trên bên phải của một hình chữ nhật; Q dòng cuối, mỗi dòng gồm tọa độ tâm và bán kính của một hình tròn.
Ra: diện tích nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ M ≤ 1000, 1 ≤ Q ≤ 1000, các tọa độ và bán kính là số nguyên từ 0 đến 10^8.
''', '''
n, m, q = map(int, input().split())
x, y = [], []
for _ in range(n):
    a, b = map(int, input().split())
    x.append(a)
    y.append(b)
for _ in range(m):
    a, b, c, d = map(int, input().split())
    x += [a, c]
    y += [b, d]
for _ in range(q):
    a, b, r = map(int, input().split())
    x += [a - r, a + r]
    y += [b - r, b + r]
canh = max(max(x) - min(x), max(y) - min(y))
print(canh * canh)
''', '''
Hình vuông có cạnh song song với các trục, nên chỉ cần biết hoành độ nhỏ nhất, lớn nhất và tung độ nhỏ nhất, lớn nhất của tất cả các vật.
Với hình chữ nhật, xét hai góc đã cho. Với hình tròn tâm (a, b) bán kính r, hoành độ chạy từ a - r đến a + r, tung độ chạy từ b - r đến b + r.
Cạnh hình vuông phải ít nhất bằng khoảng cách theo mỗi chiều, nên lấy số lớn hơn trong hai khoảng cách đó. Diện tích là bình phương của cạnh.
''', ['2 1 1\n1 4\n6 2\n3 3 7 5\n4 1 2', '1 1 1\n5 5\n2 1 4 9\n6 6 1'], _khu, _khu2,
    an=[('1 1 1\n0 0\n0 0 1 1\n0 0 0', 'Hình tròn có bán kính bằng 0.'), ('1 1 1\n3 3\n2 2 4 4\n3 3 20', 'Hình tròn chứa mọi vật khác, có phần nằm ở tọa độ âm.')],
    lon=[(['1000 1000 1000\n', L(3, 1000, [0, 10 ** 8], [0, 10 ** 8]), '\n', L(4, 1000, [0, 40000000], [0, 40000000], [40000001, 10 ** 8], [40000001, 10 ** 8]), '\n', L(5, 1000, [0, 10 ** 8], [0, 10 ** 8], [0, 10 ** 7])], 'N, M và Q lớn nhất.'), ('1 1 1\n100000000 0\n0 0 100000000 100000000\n100000000 100000000 100000000', 'Tọa độ và bán kính lớn nhất.')],
    ten={'các tọa độ và bán kính': '[y for x in dong[1:] for y in x]'})


bai('icpc26mt-g', 5, 'Tổ hợp, công thức tính nhanh', '''
Một tháp được xếp từ các khối lập phương. Khối loại K có cạnh dài K nên có thể tích K × K × K. Số khối ở mỗi tầng được lấy theo tam giác Pascal:
- Tầng 1 có 1 khối loại 1.
- Tầng 2 có 1 khối loại 1 và 1 khối loại 2.
- Tầng 3 có 1 khối loại 1, 2 khối loại 2 và 1 khối loại 3.
- Tầng 4 có 1 khối loại 1, 3 khối loại 2, 3 khối loại 3 và 1 khối loại 4.
- Các tầng sau cũng theo quy luật đó: số khối loại K ở tầng N là số thứ K trên hàng thứ N của tam giác Pascal.
Hãy tính tổng thể tích của các khối ở tầng N.
Vào: một số N.
Ra: số dư khi chia tổng thể tích cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 10^18.
''', '''
MOD = 10 ** 9 + 7
m = int(input()) - 1
# Viết (j + 1)^3 = j(j - 1)(j - 2) + 6j(j - 1) + 7j + 1 rồi cộng từng phần theo C(m, j)
tong = m * (m - 1) * (m - 2) + 12 * m * (m - 1) + 28 * m + 8
print(tong * pow(2, m - 3, MOD) % MOD)
''', '''
Đặt m = N - 1. Số khối loại j + 1 ở tầng N là C(m, j), nên cần tính tổng của C(m, j) x (j + 1)^3 với j từ 0 đến m.
Đã biết tổng của mọi C(m, j) là 2^m. Ngoài ra j x C(m, j) = m x C(m - 1, j - 1), nên tổng của j x C(m, j) là m x 2^(m - 1).
Tương tự, tổng của j(j - 1) x C(m, j) là m(m - 1) x 2^(m - 2), và tổng của j(j - 1)(j - 2) x C(m, j) là m(m - 1)(m - 2) x 2^(m - 3).
Vậy hãy viết (j + 1)^3 theo các biểu thức này: (j + 1)^3 = j(j - 1)(j - 2) + 6j(j - 1) + 7j + 1.
Cộng lại rồi đặt 2^(m - 3) làm thừa số chung. Khi m nhỏ hơn 3 thì số mũ âm, hàm pow của Python tự dùng nghịch đảo theo số dư.
''', ['2', '5'], lambda r: str(r.randint(1, r.choice([10, 60]))), lambda t: sum(comb(so(t)[0] - 1, k - 1) * k ** 3 for k in range(1, so(t)[0] + 1)) % (10 ** 9 + 7),
    an=[('1', 'Tầng đầu tiên.'), ('4', 'Tầng thứ tư.'), ('200', 'Kết quả vượt quá 10^9 + 7.')],
    lon=[('1000000000000000000', 'N lớn nhất.'), ('999999999999999999', 'N lẻ và rất lớn.'), ('1000000008', 'N - 1 chia hết cho 10^9 + 7.')], ngoai=('K', 'N', 'j', 'm'))


bai('icpc26mt-h', 4, 'Từ điển, giá nhỏ nhất theo tên', '''
Một quầy hàng ở chợ Đông Ba bày N món quà thành một hàng. Món thứ i có một cái tên và giá P_i đồng. Các món cùng tên vẫn có thể có giá khác nhau.
Một du khách muốn mua mỗi tên đúng một món. Với mỗi tên, du khách luôn chọn món rẻ nhất.
Hãy cho biết quầy hàng có bao nhiêu tên khác nhau và du khách phải trả tất cả bao nhiêu tiền.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm tên và giá của một món quà, cách nhau một dấu cách. Tên gồm các chữ cái thường, dài không quá 20 chữ.
Ra: số tên khác nhau và tổng số tiền, trên một dòng.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ P_i ≤ 10^18.
''', '''
n = int(input())
re_nhat = {}
for _ in range(n):
    ten, gia = input().split()
    gia = int(gia)
    if ten not in re_nhat or gia < re_nhat[ten]:
        re_nhat[ten] = gia
print(len(re_nhat), sum(re_nhat.values()))
''', '''
Dùng một từ điển: khóa là tên món quà, giá trị là giá rẻ nhất đã gặp của tên đó.
Với mỗi món, nếu tên chưa có trong từ điển hoặc giá mới rẻ hơn giá đang lưu thì cập nhật.
Cuối cùng số tên khác nhau là số khóa, số tiền phải trả là tổng các giá trị.
Nhớ đổi giá sang số nguyên trước khi so sánh, vì so sánh hai xâu "9" và "10" cho kết quả khác với so sánh hai số.
''', ['5\nquat 70\nnon 45\nquat 65\nden 30\nnon 90', '3\ntranh 12\ntranh 9\ntranh 100'],
    lambda r: '\n'.join([str(n := r.randint(1, 8)), *(f"{r.choice(['non', 'den', 'quat', 'me', 'tranh', 'n'])} {r.randint(1, 120)}" for _ in range(n))]),
    lambda t: (lambda d: f"{len(d)} {sum(min(int(g) for x, g in (y.split() for y in t.split(chr(10))[1:]) if x == ten) for ten in d)}")({x.split()[0] for x in t.split('\n')[1:]}),
    an=[('1\nmexung 1', 'Chỉ có một món quà.'), ('4\na 5\nb 5\nc 5\nd 5', 'Mọi tên đều khác nhau.'), ('2\nabcdefghijklmnopqrst 7\nabcdefghijklmnopqrs 8', 'Tên dài nhất, hai tên gần giống nhau.')],
    lon=[(['10000\n', M(3, 10000, ['non', [1, 10 ** 9]], ['tranh', [500, 10 ** 6]], ['quat', [1, 10 ** 12]], ['den', [10 ** 5, 10 ** 6]], ['aodai', [10 ** 6, 10 ** 7]], ['nem', [7, 9]])], 'N lớn nhất.'), (['3000\n', '\n'.join(f'qua{chr(97 + i % 26)}{chr(97 + i // 26 % 26)}{chr(97 + i // 676)} {10 ** 18 - i % 7}' for i in range(3000))], 'Nhiều tên khác nhau, giá rất cao.')],
    ten={'P_i': '[x[1] for x in dong[1:]]'}, ngoai=('i',))


def _cung_cap2(t):
    d = dong(t)
    n, a, canh = d[0][0], d[1], d[2:]
    if n == 1:
        return 0
    for x in range(max(a), sum(a) + max(a) + 2):
        # Bỏ dần từng lá, lá phải làm đủ nhiệm vụ với đỉnh duy nhất còn nối với nó
        can = {i + 1: x - y for i, y in enumerate(a)}
        con = [tuple(c) for c in canh]
        tong = 0
        dung = True
        while con and dung:
            la, c = next((v, c) for c in con for v in c if sum(v in o for o in con) == 1)
            kia = c[0] + c[1] - la
            can[kia] -= can[la]
            tong += can[la]
            dung = can[la] >= 0
            can[la] = 0
            con.remove(c)
        if dung and not any(can.values()):
            return tong
    return -1


def _cung_cap(r):
    n = r.randint(1, 6)
    cay = _cay(r, n)
    x = r.randint(3, 8)
    if r.random() < 0.7 and n > 1:
        # Chọn trước số nhiệm vụ trên mỗi cạnh để chắc chắn có cách làm
        a = [0] * n
        for u, v in cay:
            k = r.randint(0, 3)
            a[u - 1] += k
            a[v - 1] += k
        x = max(a)
        a = [x - y for y in a]
    else:
        a = [r.randint(0, 5) for _ in range(n)]
    return '\n'.join([str(n), ' '.join(map(str, a)), *(f'{u} {v}' for u, v in cay)])


def _cung_cap_lon(seed, n, near, nhieu, them=0):
    cay = make_input([T(seed, n, near)])
    r = random.Random(seed)
    a = [0] * n
    for u, v in dong(cay):
        k = r.randint(0, nhieu)
        a[u - 1] += k
        a[v - 1] += k
    x = max(a) + them
    return [f"{n}\n{' '.join(str(x - y) for y in a)}\n", T(seed, n, near)]


bai('icpc26mt-i', 5, 'Cây, biểu diễn theo một ẩn số', '''
Một bang hội trong trò chơi có N nhân vật, nhân vật thứ i đang ở cấp A_i. Có N - 1 cặp bạn thân, tạo thành một cây: giữa hai nhân vật bất kỳ có đúng một cách đi qua các cặp bạn thân.
Hai nhân vật là bạn thân có thể cùng làm một nhiệm vụ đôi. Mỗi lần làm xong, cả hai cùng tăng đúng 1 cấp. Mỗi cặp có thể làm nhiều lần, hoặc không làm lần nào.
Trưởng bang muốn mọi nhân vật có cùng một cấp. Hãy tìm số lần làm nhiệm vụ đôi ít nhất.
Vào: dòng đầu là số N; dòng thứ hai gồm N số A_i; N - 1 dòng tiếp theo, mỗi dòng gồm hai nhân vật là bạn thân.
Ra: số lần ít nhất, hoặc -1 nếu không thể.
Giới hạn: 1 ≤ N ≤ 3000, 0 ≤ A_i ≤ 10^8.
''', '''
n = int(input())
a = list(map(int, input().split()))
ke = [[] for _ in range(n)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u - 1].append(v - 1)
    ke[v - 1].append(u - 1)

cha = [-1] * n
thu_tu = [0]
for u in thu_tu:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            thu_tu.append(v)

# Gọi x là cấp cuối cùng. Số nhiệm vụ của v với cha là he_so[v] * x + du[v]
he_so = [1] * n
du = [-y for y in a]
for v in reversed(thu_tu[1:]):
    he_so[cha[v]] -= he_so[v]
    du[cha[v]] -= du[v]

# Nhân vật 1 không có cha nên biểu thức của nó phải bằng 0
if he_so[0] != 0:
    x = -du[0] // he_so[0]
else:
    x = max([0] + [-(du[v] // he_so[v]) for v in range(1, n) if he_so[v] > 0])
if he_so[0] * x + du[0] == 0 and all(he_so[v] * x + du[v] >= 0 for v in range(1, n)):
    print((n * x - sum(a)) // 2)
else:
    print(-1)
''', '''
Giả sử đã biết cấp cuối cùng x. Một nhân vật chỉ có một bạn thân phải làm đúng x - A_i nhiệm vụ với bạn đó. Bỏ nhân vật này đi, tính tiếp cho các nhân vật còn lại từ lá lên gốc. Vậy khi biết x thì mọi số lần đều xác định.
Chưa biết x thì viết mỗi số lần thành dạng hệ số nhân x cộng một số. Số lần của v với cha bằng x - A_v trừ đi số lần của v với các con.
Ở gốc không có cha, nên biểu thức của gốc phải bằng 0. Nếu hệ số khác 0 thì tìm được đúng một giá trị x.
Nếu hệ số ở gốc bằng 0 thì x tùy ý. Muốn ít nhiệm vụ thì chọn x nhỏ nhất sao cho các số lần có hệ số dương không bị âm.
Cuối cùng kiểm tra lại: gốc bằng 0, mọi số lần không âm. Mỗi nhiệm vụ tăng tổng số cấp thêm 2, nên số nhiệm vụ là (N x x - tổng ban đầu) / 2.
''', ['4\n2 1 3 2\n1 2\n2 3\n3 4', '3\n0 0 1\n1 2\n1 3', '2\n4 5\n1 2'], _cung_cap, _cung_cap2,
    an=[('1\n7', 'Chỉ có một nhân vật.'), ('4\n3 3 3 3\n1 2\n1 3\n1 4', 'Mọi nhân vật đã cùng cấp.'), ('4\n0 9 0 9\n1 2\n2 3\n3 4', 'Có số lần bị âm.'), ('3\n1 0 0\n1 2\n1 3', 'Tìm được x nhưng có số lần bị âm.')],
    lon=[(_cung_cap_lon(3, 3000, 0, 50), 'N lớn nhất.'), (_cung_cap_lon(4, 3000, 2, 30000000, 10), 'Cây cao, cấp rất lớn.'), (_cung_cap_lon(5, 2999, 5, 9), 'N lẻ.'), ('2\n100000000 100000000\n2 1', 'Cấp lớn nhất.')], ngoai=('i', 'x', 'v'))


def _vo_dich(r):
    n, k = r.randint(2, 6), r.randint(0, 4)
    nhi = r.randint(0, 9)
    diem = [nhi + max(1, 3 * k + r.randint(-3, 2)), nhi, *(r.randint(0, nhi) for _ in range(n - 2))]
    r.shuffle(diem)
    return '\n'.join([f'{n} {k}', *(f'Doi_{i} {x}' for i, x in enumerate(diem, 1))])


def _vo_dich2(t):
    dau, *ds = [x.split() for x in t.split('\n')]
    diem = {ten: int(x) for ten, x in ds}
    nhat = max(diem, key=diem.get)
    return [nhat, 'CO' if all(ten == nhat or diem[nhat] > x + 3 * int(dau[1]) for ten, x in diem.items()) else 'CHUA']


bai('icpc26mt-j', 4, 'Tìm số lớn nhất và lớn thứ hai', '''
Giải bóng đá có N đội, mỗi đội còn phải đá K trận nữa. Mỗi trận, đội thắng được 3 điểm, hòa được 1 điểm, thua được 0 điểm.
Đội đang có nhiều điểm nhất gọi là đội dẫn đầu, hiện có đúng một đội như vậy. Đội dẫn đầu chắc chắn vô địch nếu dù đội này thua hết các trận còn lại, còn một đội khác bất kỳ thắng hết các trận còn lại, thì đội dẫn đầu vẫn có nhiều điểm hơn đội kia. Nếu bằng điểm thì chưa tính là vô địch.
Hãy tìm đội dẫn đầu và cho biết đội này đã chắc chắn vô địch chưa.
Vào: dòng đầu là N và K; N dòng tiếp theo, mỗi dòng gồm tên đội (không có dấu cách) và số điểm D_i.
Ra: dòng đầu là tên đội dẫn đầu; dòng thứ hai là CO nếu đội này chắc chắn vô địch, là CHUA nếu chưa chắc.
Giới hạn: 2 ≤ N ≤ 100, 0 ≤ K ≤ 38, 0 ≤ D_i ≤ 114.
''', '''
n, k = map(int, input().split())
bang = []
for _ in range(n):
    ten, diem = input().split()
    bang.append((int(diem), ten))
bang.sort(reverse=True)
print(bang[0][1])
if bang[0][0] - bang[1][0] > 3 * k:
    print('CO')
else:
    print('CHUA')
''', '''
Mỗi đội khác có thể được thêm nhiều nhất 3 x K điểm, còn đội dẫn đầu có thể không được thêm điểm nào.
Chỉ cần so với đội đang đứng thứ hai: nếu đội thứ hai không đuổi kịp thì các đội khác cũng không đuổi kịp.
Đội dẫn đầu chắc chắn vô địch khi số điểm hơn đội thứ hai lớn hơn hẳn 3 x K. Nếu đúng bằng 3 x K thì đội thứ hai vẫn có thể bằng điểm.
Có thể xếp các đội theo điểm giảm dần rồi xem hai đội đầu tiên.
''', ['4 2\nDa_Nang 31\nHue 38\nCan_Tho 25\nVinh 30', '3 2\nHue 40\nVinh 34\nDa_Nang 33'],
    _vo_dich, _vo_dich2,
    an=[('2 0\nA 1\nB 0', 'Không còn trận nào.'), ('2 38\nA 114\nB 0', 'Hơn đúng 3 x K điểm thì vẫn chưa chắc.'), ('5 1\nBac 9\nNam 5\nDong 5\nTay 5\nTrung 1', 'Nhiều đội cùng đứng thứ hai.')],
    lon=[('100 3\n' + '\n'.join(f'Doi_{i} {(i * 37) % 97 + (12 if i == 31 else 0)}' for i in range(1, 101)), 'N lớn nhất.'), ('100 5\n' + '\n'.join(f'CLB_{i} {99 if i == 64 else i % 80}' for i in range(1, 101)), 'Đội dẫn đầu hơn rất xa.')],
    ten={'D_i': '[x[1] for x in dong[1:]]'}, ngoai=('i',))


def _bay2(t):
    d = dong(t)
    n, m = d[0]
    ab, canh = d[1:n + 1], d[n + 1:]
    vao, ra = {v for _, v, _, _ in canh}, {u for u, _, _, _ in canh}
    duong = []

    def di(v, qua, cac):
        if v not in ra:
            duong.append((qua, cac))
        for i, (x, y, _, _) in enumerate(canh):
            if x == v:
                di(y, [*qua, y], [*cac, i])
    for v in range(1, n + 1):
        if v not in vao:
            di(v, [v], [])
    tot = -1
    nhieu = max(b for _, b in ab)
    for so_bay in product(range(nhieu + 1), repeat=len(duong)):
        dinh, o = [0] * (n + 1), [0] * m
        for k, (qua, cac) in zip(so_bay, duong):
            for v in qua:
                dinh[v] += k
            for i in cac:
                o[i] += k
        if all(a <= x <= b for (a, b), x in zip(ab, dinh[1:])) and all(l <= x <= r for (_, _, l, r), x in zip(canh, o)):
            tot = sum(so_bay) if tot < 0 else min(tot, sum(so_bay))
    return tot


def _bay(r, n=None, m=None, lon=3, doi=None, chac=None):
    n = n or r.randint(1, 4)
    cap = [(u, v) for u, v in combinations(range(1, n + 1), 2)] if n < 10 else list({tuple(sorted(r.sample(range(1, n + 1), 2))) for _ in range(2 * (m or 1))})
    canh = r.sample(cap, min(len(cap), m if m is not None else r.randint(0, 5)))
    ke = {u: [i for i, c in enumerate(canh) if c[0] == u] for u in range(1, n + 1)}
    vao = {v for _, v in canh}
    dinh, o = [0] * (n + 1), [0] * len(canh)
    # Cho vài đội bay thử rồi đặt giới hạn quanh số đội đã bay
    for _ in range(doi or r.randint(0, 3)):
        v = r.choice([v for v in range(1, n + 1) if v not in vao])
        dinh[v] += (k := r.randint(1, max(1, lon // 3)))
        while ke[v]:
            i = r.choice(ke[v])
            o[i] += k
            v = canh[i][1]
            dinh[v] += k

    def khoang(x):
        if not chac and r.random() < 0.15:
            return sorted((r.randint(0, lon), r.randint(0, lon)))
        return max(0, x - r.choice([0, 1, lon])), min(max(x, lon), x + r.choice([0, 1, lon]))
    nhan = r.sample(range(1, n + 1), n)
    ab = {nhan[v - 1]: khoang(dinh[v]) for v in range(1, n + 1)}
    ra = [f'{n} {len(canh)}', *('{} {}'.format(*ab[v]) for v in range(1, n + 1))]
    return '\n'.join([*ra, *('{} {} {} {}'.format(nhan[u - 1], nhan[v - 1], *khoang(x)) for (u, v), x in zip(canh, o))])


bai('icpc26mt-k', 5, 'Luồng nhỏ nhất có chặn dưới', '''
Mạng bay của một thành phố gồm N trạm và M tuyến bay một chiều, không có cách nào bay theo các tuyến để quay lại trạm đã đi qua. Trung tâm điều hành cho các máy bay tuần tra xuất phát. Mỗi máy bay xuất phát ở một trạm không có tuyến nào bay tới, bay theo các tuyến và kết thúc ở một trạm không có tuyến nào bay đi. Trạm không có tuyến nào cả thì máy bay chỉ đứng ở đó.
Quy định an toàn như sau:
- Với tuyến bay thứ e, số máy bay đi qua tuyến phải từ L_e đến R_e.
- Với trạm thứ v, số máy bay đi qua trạm (kể cả xuất phát hoặc kết thúc ở đó) phải từ A_v đến B_v.
Hãy tìm số máy bay ít nhất.
Vào: dòng đầu là N và M; N dòng tiếp theo, dòng thứ v gồm A_v và B_v; M dòng cuối, mỗi dòng gồm trạm đi, trạm đến, L_e và R_e của một tuyến bay.
Ra: số máy bay ít nhất, hoặc -1 nếu không có cách nào thỏa mãn mọi quy định.
Giới hạn: 1 ≤ N ≤ 50, 0 ≤ M ≤ 150, 0 ≤ A_v ≤ B_v ≤ 10^5, 0 ≤ L_e ≤ R_e ≤ 10^5.
''', '''
n, m = map(int, input().split())
# Trạm v tách thành cửa vào 2 * v và cửa ra 2 * v + 1
DAU, CUOI, S, T = range(2 * n, 2 * n + 4)
ke = [[] for _ in range(2 * n + 4)]
toi = []  # cạnh i đi tới toi[i] và còn chở thêm được con[i], cạnh i ^ 1 là chiều ngược lại
con = []
du = [0] * (2 * n + 4)

def them(u, v, suc):
    ke[u].append(len(toi))
    toi.append(v)
    con.append(suc)
    ke[v].append(len(toi))
    toi.append(u)
    con.append(0)

def them_khoang(u, v, it, nhieu):
    # it đơn vị bắt buộc phải đi qua: v nhận dư it, u bị thiếu it
    them(u, v, nhieu - it)
    du[v] += it
    du[u] -= it

def day():
    """Đẩy thêm nhiều nhất có thể từ S tới T."""
    tong = 0
    while True:
        qua = {S: -1}
        hang = [S]
        for u in hang:
            for i in ke[u]:
                if con[i] > 0 and toi[i] not in qua:
                    qua[toi[i]] = i
                    hang.append(toi[i])
        if T not in qua:
            return tong
        duong = []
        u = T
        while u != S:
            duong.append(qua[u])
            u = toi[qua[u] ^ 1]
        them_duoc = min(con[i] for i in duong)
        for i in duong:
            con[i] -= them_duoc
            con[i ^ 1] += them_duoc
        tong += them_duoc

VO_HAN = 10 ** 9
for v in range(n):
    a, b = map(int, input().split())
    them_khoang(2 * v, 2 * v + 1, a, b)
co_vao = [False] * n
co_ra = [False] * n
for _ in range(m):
    u, v, l, r = map(int, input().split())
    them_khoang(2 * u - 1, 2 * v - 2, l, r)
    co_ra[u - 1] = True
    co_vao[v - 1] = True
for v in range(n):
    if not co_vao[v]:
        them(DAU, 2 * v, VO_HAN)
    if not co_ra[v]:
        them(2 * v + 1, CUOI, VO_HAN)

can = 0
for u in range(2 * n):
    if du[u] > 0:
        them(S, u, du[u])
        can += du[u]
    elif du[u] < 0:
        them(u, T, -du[u])
# Lần đầu chưa cho đi thẳng từ CUOI về DAU, lần sau mới cho: số máy bay chính là phần phải đi qua cạnh đó
da_day = day()
them(CUOI, DAU, VO_HAN)
may_bay = day()
print(may_bay if da_day + may_bay == can else -1)
''', '''
Đây là bài toán luồng: máy bay chảy từ các trạm xuất phát tới các trạm kết thúc. Giới hạn ở trạm được đưa về giới hạn trên cạnh bằng cách tách mỗi trạm thành cửa vào và cửa ra, nối với nhau bằng một cạnh.
Mỗi cạnh có chặn dưới. Hãy cho sẵn đúng chặn dưới đi qua mỗi cạnh. Khi đó có đỉnh bị dư, có đỉnh bị thiếu.
Thêm đỉnh S cấp cho các đỉnh bị dư và đỉnh T nhận của các đỉnh bị thiếu. Nếu đẩy được hết từ S tới T thì có cách thỏa mãn mọi quy định.
Muốn ít máy bay nhất: đẩy lần đầu khi chưa nối CUOI với DAU, để tận dụng tối đa các đường bên trong. Sau đó mới nối CUOI về DAU rồi đẩy tiếp. Phần đẩy thêm này đúng bằng số máy bay cần dùng.
Để đẩy luồng, tìm đường từ S tới T bằng cách loang theo chiều rộng, đẩy hết mức, nhớ cộng vào cạnh ngược, rồi lặp lại cho tới khi hết đường.
''', ['4 4\n0 5\n1 3\n2 2\n0 9\n1 2 0 4\n1 3 1 5\n2 4 0 4\n3 4 0 1', '3 2\n0 3\n0 3\n1 2\n2 1 0 3\n2 3 2 3'], _bay, _bay2,
    an=[('1 0\n2 5', 'Chỉ có một trạm.'), ('3 0\n1 1\n0 4\n2 3', 'Không có tuyến bay nào.'), ('2 1\n0 1\n3 3\n1 2 0 3', 'Quy định của hai trạm trái ngược nhau.'), ('5 4\n0 4\n0 4\n3 4\n0 4\n0 4\n1 3 1 2\n2 3 0 1\n3 4 1 1\n3 5 1 4', 'Các đường bay gặp nhau ở trạm 3.')],
    lon=[(_bay(random.Random(3), 50, 150, 20, 60, True), 'N và M lớn nhất.'), (_bay(random.Random(4), 50, 100, 1000, 40, True), 'Các giới hạn lớn.'), (_bay(random.Random(5), 40, 150, 50, 50), 'Giới hạn khó thỏa mãn.'), ('2 1\n0 100000\n100000 100000\n1 2 100000 100000', 'Số máy bay lớn nhất trên một tuyến.')],
    ten={'A_v': '[x[0] for x in dong[1:n + 1]]', 'B_v': '[x[1] for x in dong[1:n + 1]]', 'L_e': '[x[2] for x in dong[n + 1:]]', 'R_e': '[x[3] for x in dong[n + 1:]]'}, ngoai=('e', 'v'))


def _tu_giac2(t):
    p = [tuple(x) for x in dong(t)[1:]]

    def cheo(a, b, c, d):
        return (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])

    def cat(a, b, c, d):
        return cheo(a, b, a, c) * cheo(a, b, a, d) < 0 and cheo(c, d, c, a) * cheo(c, d, c, b) < 0
    dem = [0] * 5
    for bo in combinations(p, 4):
        if any(cheo(x, y, x, z) == 0 for x, y, z in combinations(bo, 3)):
            continue
        loai = [False] * 5
        a = bo[0]
        for b, c, d in permutations(bo[1:]):
            # Chỉ xét tứ giác không tự cắt a, b, c, d
            if cat(a, b, c, d) or cat(b, c, d, a):
                continue
            canh = [(x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2 for x, y in ((a, b), (b, c), (c, d), (d, a))]
            vuong = all((y[0] - x[0]) * (z[0] - y[0]) + (y[1] - x[1]) * (z[1] - y[1]) == 0 for x, y, z in ((a, b, c), (b, c, d), (c, d, a)))
            s1, s2 = cheo(a, b, c, d) == 0, cheo(b, c, d, a) == 0
            for i, x in enumerate((vuong and len(set(canh)) == 1, vuong, len(set(canh)) == 1, s1 or s2, s1 and s2)):
                loai[i] |= x
        dem = [x + y for x, y in zip(dem, loai)]
    return ' '.join(map(str, dem))


bai('icpc26mt-l', 5, 'Hình học, gom các đoạn thẳng theo khóa', '''
Cho N điểm trên mặt phẳng, đánh số từ 1 đến N. Hai điểm khác số có thể có tọa độ giống nhau.
Tuấn chọn bộ 4 điểm có số khác nhau, không tính thứ tự. Bộ 4 điểm hợp lệ nếu tọa độ của chúng đôi một khác nhau và không có 3 điểm nào thẳng hàng. Hai bộ khác nhau nếu có số khác nhau, kể cả khi tọa độ giống nhau.
Với mỗi bộ hợp lệ, xem 4 điểm đó có phải là 4 đỉnh của các hình sau không:
- Hình vuông: 4 cạnh bằng nhau và có góc vuông.
- Hình chữ nhật: 4 góc vuông.
- Hình thoi: 4 cạnh bằng nhau.
- Hình thang: có ít nhất một cặp cạnh đối song song.
- Hình bình hành: có hai cặp cạnh đối song song.
Một bộ có thể được tính vào nhiều loại, chẳng hạn hình vuông thuộc cả 5 loại.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm tọa độ X_i, Y_i của một điểm.
Ra: 5 số trên một dòng: số bộ tạo thành hình vuông, hình chữ nhật, hình thoi, hình thang, hình bình hành.
Giới hạn: 4 ≤ N ≤ 150, -10^9 ≤ X_i, Y_i ≤ 10^9.
''', '''
from collections import Counter
from math import gcd

n = int(input())
diem = Counter(tuple(map(int, input().split())) for _ in range(n))
diem = sorted(diem.items())

song_song = {}  # hướng: {đường thẳng: số đoạn thẳng nằm trên đó}
cheo = {}       # trung điểm: các đoạn thẳng nhận nó làm trung điểm
for i, ((x1, y1), a) in enumerate(diem):
    for (x2, y2), b in diem[:i]:
        # Các điểm đã xếp thứ tự nên mỗi hướng chỉ có một cách viết
        dx, dy = x1 - x2, y1 - y2
        g = gcd(dx, dy)
        huong = (dx // g, dy // g)
        duong = huong[0] * y1 - huong[1] * x1
        nhom = song_song.setdefault(huong, {})
        nhom[duong] = nhom.get(duong, 0) + a * b
        cheo.setdefault((x1 + x2, y1 + y2), []).append((dx, dy, huong, a * b))

vuong = chu_nhat = thoi = binh_hanh = 0
for ds in cheo.values():
    for i, (dx, dy, huong, a) in enumerate(ds):
        for ex, ey, huong_2, b in ds[:i]:
            if huong != huong_2:
                # Hai đường chéo cắt nhau tại trung điểm của mỗi đường
                binh_hanh += a * b
                bang_nhau = dx * dx + dy * dy == ex * ex + ey * ey
                vuong_goc = dx * ex + dy * ey == 0
                if bang_nhau:
                    chu_nhat += a * b
                if vuong_goc:
                    thoi += a * b
                if bang_nhau and vuong_goc:
                    vuong += a * b

cap = 0
for nhom in song_song.values():
    tong = sum(nhom.values())
    cap += (tong * tong - sum(x * x for x in nhom.values())) // 2
# Hình bình hành có hai cặp cạnh song song nên đã bị đếm hai lần
print(vuong, chu_nhat, thoi, cap - binh_hanh, binh_hanh)
''', '''
Thử mọi bộ 4 điểm thì quá chậm. Hãy đi từ các đoạn thẳng nối hai điểm: chỉ có khoảng N x N / 2 đoạn.
Bốn điểm tạo thành hình bình hành khi hai đường chéo có chung trung điểm. Vậy gom các đoạn thẳng theo trung điểm rồi xét từng cặp trong mỗi nhóm, bỏ các cặp nằm trên cùng một đường thẳng.
Hình bình hành có hai đường chéo bằng nhau là hình chữ nhật, có hai đường chéo vuông góc là hình thoi, có cả hai là hình vuông.
Hình thang: gom các đoạn thẳng theo hướng. Mỗi cặp đoạn cùng hướng nhưng không cùng đường thẳng cho một hình thang. Hình bình hành bị đếm hai lần nên phải trừ đi một lần.
Các điểm có cùng tọa độ được gộp lại và nhớ số lượng, mỗi đoạn thẳng được tính với số lần bằng tích hai số lượng.
''', ['6\n0 0\n2 0\n2 2\n0 2\n2 2\n5 0', '5\n0 0\n3 1\n1 4\n4 5\n2 2'],
    lambda r: (lambda n, k: '\n'.join([str(n), *(f'{r.randint(-k, k)} {r.randint(-k, k)}' for _ in range(n))]))(r.randint(4, 9), r.choice([1, 2, 3])), _tu_giac2,
    an=[('4\n1 1\n1 1\n1 1\n1 1', 'Mọi điểm có cùng tọa độ.'), ('5\n0 0\n1 1\n2 2\n3 3\n4 4', 'Mọi điểm thẳng hàng.'), ('4\n0 2\n1 0\n2 2\n1 4', 'Hình thoi không phải hình vuông.'), ('4\n0 0\n4 2\n3 4\n-1 2', 'Hình chữ nhật nghiêng.'), ('4\n0 0\n9 1\n1 9\n3 3', 'Một điểm nằm trong tam giác tạo bởi ba điểm kia.')],
    lon=[(['150\n', L(3, 150, [-5, 5], [-5, 5])], 'N lớn nhất, các điểm gần nhau.'), (['148\n-1000000000 -1000000000\n1000000000 1000000000\n', L(4, 146, [-10 ** 9, 10 ** 9], [-10 ** 9, 10 ** 9])], 'Tọa độ rất lớn.'), ('150\n' + '\n'.join(f'{i % 15} {i // 15}' for i in range(150)), 'Các điểm tạo thành lưới.'), (['120\n', L(5, 120, [0, 2], [0, 2])], 'Rất nhiều điểm có cùng tọa độ.')],
    ten={'X_i': '[x[0] for x in dong[1:]]', 'Y_i': '[x[1] for x in dong[1:]]'}, ngoai=('i',))


def _vong_cap2(t):
    d = dong(t)
    n, m, q = d[0]
    b = d[1]
    kq = []
    for l, r in d[m + 2:]:
        tot = 0
        for tap in range(1 << r - l + 1):
            cat = {l + i for i in range(r - l + 1) if tap >> i & 1}
            # Hai trạm còn liên lạc được khi một trong hai phía không bị cắt
            if all(not any(u <= c < v for c in cat) or all(u <= c < v for c in cat) for u, v in map(sorted, d[2:m + 2])):
                tot = max(tot, sum(b[c - 1] for c in cat))
        kq.append(tot)
    return kq


def _vong_cap(r):
    n, m, q = r.randint(3, 8), r.randint(1, 4), r.randint(1, 4)
    return '\n'.join([f'{n} {m} {q}', ' '.join(str(r.randint(1, r.choice([4, 20]))) for _ in range(n)), *(' '.join(map(str, r.sample(range(1, n + 1), 2))) for _ in range(m)),
                      *('{} {}'.format(*sorted((r.randint(1, n), r.randint(1, n)))) for _ in range(q))])


bai('icpc26mt-m', 5, 'Phân loại bằng số nhị phân', '''
Hệ thống phòng thủ có N trạm xếp thành vòng tròn, đánh số từ 1 đến N theo chiều kim đồng hồ. Dây cáp thứ i nối trạm i với trạm i + 1, riêng dây cáp thứ N nối trạm N với trạm 1. Ngắt dây cáp thứ i thì tiết kiệm được B_i đơn vị năng lượng.
Có M liên kết quan trọng, mỗi liên kết gồm hai trạm phải luôn liên lạc được với nhau qua các dây cáp chưa bị ngắt.
Có Q kế hoạch bảo trì độc lập với nhau. Kế hoạch gồm hai số L và R: chỉ được ngắt một số dây cáp trong các dây có số từ L đến R, mọi dây cáp khác giữ nguyên, và mọi liên kết quan trọng vẫn phải được đảm bảo. Hãy tìm tổng năng lượng tiết kiệm nhiều nhất.
Vào: dòng đầu là N, M và Q; dòng thứ hai gồm N số B_i; M dòng tiếp theo, mỗi dòng là hai trạm khác nhau của một liên kết; Q dòng cuối, mỗi dòng gồm L và R.
Ra: với mỗi kế hoạch, in tổng năng lượng tiết kiệm nhiều nhất trên một dòng.
Giới hạn: 3 ≤ N ≤ 1000, 1 ≤ M ≤ 1000, 1 ≤ Q ≤ 200, 1 ≤ B_i ≤ 10^9, 1 ≤ L ≤ R ≤ N.
''', '''
n, m, q = map(int, input().split())
b = list(map(int, input().split()))
doi = [0] * (n + 1)
for j in range(m):
    u, v = map(int, input().split())
    # Từ trạm u trở đi, bit thứ j đổi giá trị, tới trạm v thì đổi lại
    doi[u] ^= 1 << j
    doi[v] ^= 1 << j

# Hai dây cáp cùng loại nếu nằm cùng một phía của mọi liên kết
loai = []
so = {}
ma = 0
for i in range(1, n + 1):
    ma ^= doi[i]
    loai.append(so.setdefault(ma, len(so)))

for _ in range(q):
    l, r = map(int, input().split())
    tong = [0] * len(so)
    for i in range(l - 1, r):
        tong[loai[i]] += b[i]
    print(max(tong))
''', '''
Trên vòng tròn có hai đường đi giữa hai trạm. Hai trạm còn liên lạc được khi có ít nhất một đường không bị ngắt dây nào.
Vậy với mỗi liên kết, mọi dây cáp bị ngắt phải nằm về cùng một phía của liên kết đó.
Hai dây cáp được ngắt cùng nhau khi chúng nằm cùng phía đối với mọi liên kết. Quan hệ này chia các dây cáp thành từng loại, và chỉ được ngắt các dây cùng một loại.
Biểu diễn mỗi dây cáp bằng một số nhị phân: bit thứ j cho biết dây nằm ở phía nào của liên kết thứ j. Đi một vòng, tới trạm u hoặc v của liên kết j thì bit thứ j đổi giá trị. Hai dây cùng loại khi hai số này bằng nhau.
Với mỗi kế hoạch, cộng năng lượng theo từng loại trong đoạn từ L đến R rồi lấy số lớn nhất.
''', ['6 2 3\n5 8 2 9 4 7\n1 4\n5 3\n1 6\n2 3\n3 5', '3 1 2\n6 1 1\n2 3\n1 3\n2 2'], _vong_cap, _vong_cap2,
    an=[('4 1 1\n1 2 3 4\n4 1\n1 4', 'Hai trạm của liên kết đứng cạnh nhau.'), ('5 5 2\n1 1 1 1 1\n1 2\n2 3\n3 4\n4 5\n5 1\n1 5\n2 4', 'Mỗi dây cáp thuộc một loại riêng.'), ('5 3 1\n4 4 4 4 4\n2 4\n4 2\n2 4\n1 5', 'Một liên kết được nhắc lại nhiều lần.')],
    lon=[(['1000 1000 200\n', R(3, 1000, 1, 10 ** 9, ' '), '\n', L(4, 1000, [1, 500], [501, 1000]), '\n', L(5, 200, [1, 400], [600, 1000])], 'N, M và Q lớn nhất.'), (['1000 6 200\n', X(1000, '1000000000', ' '), '\n', L(6, 6, [1, 500], [501, 1000]), '\n', L(7, 199, [1, 500], [501, 1000]), '\n1 1000'], 'Ít liên kết, nhiều dây cáp cùng loại.'), (['900 3 50\n', R(8, 900, 1, 1000, ' '), '\n1 900\n300 600\n450 451\n', L(9, 50, [1, 450], [450, 900])], 'Các liên kết không cắt nhau.')],
    ten={'B_i': 'b', 'L': '[x[0] for x in dong[m + 2:]]', 'R': '[x[1] for x in dong[m + 2:]]'}, ngoai=('i', 'j'))


def _den_troi2(t):
    dau, s, *hoi = t.split('\n')
    kq = []
    for l, r in (map(int, x.split()) for x in hoi):
        goc = s[l - 1:r]
        da, hang = {goc}, [goc]
        for x in hang:
            for i in range(len(x) - 2):
                if x[i:i + 3] in ('100', '001'):
                    y = x[:i] + x[i:i + 3][::-1] + x[i + 3:]
                    if y not in da:
                        da.add(y)
                        hang.append(y)
        kq.append(len(da) % 998244353)
    return kq


bai('icpc26mt-n', 5, 'Bất biến, tổng dồn, tổ hợp', '''
Dọc bờ sông Hương có N ô đánh số từ 1 đến N, từ trái sang phải. Mỗi ô có một chiếc đèn hoặc để trống, được mô tả bằng xâu S: ký tự thứ i là 1 nếu ô thứ i có đèn, là 0 nếu ô trống.
Dòng nước đẩy mỗi chiếc đèn đi đúng hai ô một lần, sang trái hoặc sang phải. Đèn chỉ đi được khi ô nó tới nằm trong hàng, đang trống, và ô nằm giữa cũng đang trống. Mọi chiếc đèn trông giống hệt nhau.
Có Q câu hỏi độc lập với nhau. Mỗi câu hỏi gồm hai số L và R: chỉ xét các ô từ L đến R với các đèn đang có trong đó, coi như một hàng riêng, đèn không được ra ngoài đoạn này. Hỏi có thể tạo ra bao nhiêu cách bày đèn khác nhau, tính cả cách bày ban đầu?
Vào: dòng đầu là N và Q; dòng thứ hai là xâu S; Q dòng tiếp theo, mỗi dòng gồm L và R.
Ra: với mỗi câu hỏi, in số dư khi chia số cách bày cho 998244353.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ Q ≤ 250, 1 ≤ L ≤ R ≤ N.
''', '''
MOD = 998244353
n, q = map(int, input().split())
s = input()

gt = [1]
for i in range(1, n + 1):
    gt.append(gt[-1] * i % MOD)

# den[i]: số đèn trong i ô đầu. cap[i]: số cặp ô trống ghép được trong i ô đầu, sau mỗi chiếc đèn thì ghép lại từ đầu
den = [0]
cap = [0]
trong = 0
for x in s:
    if x == '1':
        trong = 0
    else:
        trong += 1
    den.append(den[-1] + int(x))
    cap.append(cap[-1] + (trong > 0 and trong % 2 == 0))
# sau[i]: vị trí chiếc đèn đầu tiên tính từ ô i trở đi
sau = [n + 1] * (n + 2)
for i in range(n, 0, -1):
    sau[i] = i if s[i - 1] == '1' else sau[i + 1]

for _ in range(q):
    l, r = map(int, input().split())
    d = sau[l]
    if d > r:
        print(1)
        continue
    # Phần trước chiếc đèn đầu tiên bị cắt ở ô l nên phải ghép lại
    so_cap = (d - l) // 2 + cap[r] - cap[d]
    so_den = den[r] - den[l - 1]
    print(gt[so_cap + so_den] * pow(gt[so_cap] * gt[so_den], -1, MOD) % MOD)
''', '''
Đèn đi từ trái sang phải biến 100 thành 001. Hãy nhìn theo cách khác: hai ô trống liền nhau cùng nhảy qua chiếc đèn.
Vậy ghép các ô trống liền nhau thành từng cặp. Trong mỗi dãy ô trống liên tiếp, ghép từ trái sang phải, có thể còn thừa một ô.
Các cặp ô trống đi lại tự do qua các chiếc đèn, còn thứ tự của các đèn và những ô trống bị thừa thì không đổi.
Do đó số cách bày bằng số cách xếp các cặp ô trống xen kẽ với các chiếc đèn: tổ hợp chập P của P + D, với P là số cặp và D là số đèn.
Với mỗi câu hỏi, đếm số đèn bằng tổng dồn. Số cặp cũng đếm bằng tổng dồn, nhưng phần đầu đoạn, trước chiếc đèn đầu tiên, phải tính riêng vì đoạn có thể cắt giữa một dãy ô trống.
''', ['8 4\n00100010\n1 8\n2 6\n4 6\n7 7', '5 1\n10001\n1 5'], lambda r: (lambda n, q: '\n'.join([f'{n} {q}', ''.join(r.choice(r.choice(['01', '0001'])) for _ in range(n)), *('{} {}'.format(*sorted((r.randint(1, n), r.randint(1, n)))) for _ in range(q))]))(r.randint(1, 10), r.randint(1, 4)), _den_troi2,
    an=[('1 1\n0\n1 1', 'Chỉ có một ô trống.'), ('6 2\n111111\n1 6\n2 3', 'Ô nào cũng có đèn.'), ('9 3\n000000100\n1 9\n2 9\n1 6', 'Đoạn cắt giữa một dãy ô trống.')],
    lon=[(['50000 250\n', S(3, 50000, '01'), '\n', L(4, 249, [1, 25000], [25001, 50000]), '\n1 50000'], 'N và Q lớn nhất.'), (['50000 200\n', S(5, 50000, '00001'), '\n', L(6, 200, [1, 25000], [25001, 50000])], 'Nhiều ô trống.'), (['40000 100\n', X(400, '1' + '0' * 99), '\n', L(7, 100, [1, 20000], [20001, 40000])], 'Các dãy ô trống dài.')],
    ten={'L': '[x[0] for x in dong[2:]]', 'R': '[x[1] for x in dong[2:]]'}, ngoai=('S', 'P', 'D', 'i'))
