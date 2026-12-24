"""Duyên Hải 2020, khối 10. PyHero viết lại đề, lời giải và test."""
from functools import lru_cache
from itertools import combinations, permutations
from math import isqrt

from kit import R, S, X, bai, dong

_DEN = ['abcefg', 'cf', 'acdeg', 'acdfg', 'bcdf', 'abdfg', 'abdefg', 'acf', 'abcdefg', 'abcdfg']


def _led2(t):
    n = t.split('\n')[0]
    vach = sum(len(_DEN[int(c)]) for c in n)
    dem = sum(all(set(_DEN[int(a)]) <= set(_DEN[int(b)]) for a, b in zip(n, str(x))) for x in range(int(n) + 1, 10 ** len(n)))
    return [vach, dem % 1000000007]


bai('dh20k10-a', 5, 'Quy hoạch động theo từng chữ số', '''
Bảng đèn điện tử hiện mỗi chữ số bằng 7 vạch đèn. Đặt tên các vạch: a là vạch ngang trên cùng, b là vạch dọc bên trái phía trên, c là vạch dọc bên phải phía trên, d là vạch ngang ở giữa, e là vạch dọc bên trái phía dưới, f là vạch dọc bên phải phía dưới, g là vạch ngang dưới cùng. Các vạch sáng của từng chữ số như sau:
0: abcefg. 1: cf. 2: acdeg. 3: acdfg. 4: bcdf. 5: abdfg. 6: abdefg. 7: acf. 8: abcdefg. 9: abcdfg.
Bảng đèn đang hiện số N. Một số vạch có thể bị hỏng nên không sáng, vì vậy số thật cần hiện có thể khác N. Số thật là X nếu X có cùng số chữ số với N và mọi vạch đang sáng cũng là vạch sáng của X ở đúng chữ số đó.
Hãy tính hai kết quả: số vạch đang sáng khi bảng hiện số N, và số lượng số X lớn hơn N có thể là số thật.
Vào: một dòng là số N, không có chữ số 0 thừa ở đầu.
Ra: dòng đầu là số vạch đang sáng; dòng hai là số dư khi chia số lượng số X cho 1000000007.
Giới hạn: N có từ 1 tới 1000 chữ số, N ≥ 1.
''', '''
DEN = ['abcefg', 'cf', 'acdeg', 'acdfg', 'bcdf', 'abdfg', 'abdefg', 'acf', 'abcdefg', 'abcdfg']
n = [int(c) for c in input()]
print(sum(len(DEN[d]) for d in n))

# bang[d]: các chữ số có mọi vạch sáng của d
bang = [[k for k in range(10) if set(DEN[d]) <= set(DEN[k])] for d in range(10)]
# lon_hon: số cách điền các chữ số đã xét để được số lớn hơn phần đầu của N
lon_hon = 0
for d in n:
    # Đã lớn hơn từ trước thì điền gì cũng được, chưa lớn hơn thì phải điền chữ số lớn hơn d
    lon_hon = (lon_hon * len(bang[d]) + sum(k > d for k in bang[d])) % 1000000007
print(lon_hon)
''', '''
Kết quả thứ nhất chỉ cần cộng số vạch sáng của từng chữ số.
Với mỗi chữ số d, tìm sẵn những chữ số có thể là chữ số thật: chữ số nào có mọi vạch sáng của d. Kiểu set có phép so sánh <= để kiểm tra một tập có nằm trong tập khác không.
Để đếm số X lớn hơn N, đi từ trái sang phải. Ở mỗi vị trí, phần đầu của X hoặc giống hệt N, hoặc đã lớn hơn N. Không bao giờ có phần đầu nhỏ hơn N mà cuối cùng X lại lớn hơn N.
Phần đầu đã lớn hơn thì chữ số tiếp theo chọn tùy ý trong danh sách. Phần đầu còn giống N thì phải chọn chữ số lớn hơn d mới thành lớn hơn. Cộng hai trường hợp lại.
''', ['17', '5', '90'], lambda r: str(r.randint(1, 10 ** r.randint(1, 4) - 1)), _led2,
    an=[('1', 'Số nhỏ nhất.'), ('8', 'Mọi vạch đều sáng.'), ('1111', 'Ít vạch sáng nhất.')],
    lon=[(['1', S(3, 999, '0123456789')], 'N dài nhất.'), ('1' * 1000, 'Toàn chữ số 1.'), ('8' * 1000, 'Không có số X nào.')],
    ten={'N': 'int(dong[0]) if isinstance(dong[0], str) else dong[0][0]'}, ngoai=('X',))


def _cp2(t):
    n = int(t)
    vuong = [[isqrt(a * b) ** 2 == a * b for b in range(n + 1)] for a in range(n + 1)]
    return sum(vuong[a][b] and vuong[a][c] and vuong[b][c] for a, b, c in combinations(range(1, n + 1), 3))


bai('dh20k10-b', 5, 'Số chính phương, đếm theo nhóm', '''
Ba số nguyên a < b < c gọi là một bộ ba vuông nếu cả ba tích a x b, a x c và b x c đều là số chính phương.
Hãy đếm số bộ ba vuông lấy từ các số 1, 2, ..., N.
Vào: một dòng là số N.
Ra: số bộ ba vuông.
Giới hạn: 1 ≤ N ≤ 5000000.
''', '''
from math import isqrt

n = int(input())
# goc[s] = 1 khi s không chia hết cho số chính phương nào lớn hơn 1
goc = bytearray([1]) * (n // 9 + 1)
goc[0] = 0
for i in range(2, isqrt(n // 9) + 1):
    goc[i * i::i * i] = bytes(len(range(i * i, len(goc), i * i)))

dem = 0
# Nhóm của s gồm s x 1, s x 4, s x 9, ... Xét các nhóm có đúng k số không quá N
for k in range(3, isqrt(n) + 1):
    dau, cuoi = n // (k + 1) ** 2 + 1, n // k ** 2
    dem += goc.count(1, dau, cuoi + 1) * (k * (k - 1) * (k - 2) // 6)
print(dem)
''', '''
Viết mỗi số thành s x (bình phương của một số), với s là phần không còn chia hết cho số chính phương nào lớn hơn 1. Ví dụ 18 = 2 x 9 và 8 = 2 x 4 đều có s = 2.
Tích hai số là số chính phương khi và chỉ khi chúng có cùng phần s. Vậy ba số của một bộ ba phải nằm trong cùng một nhóm.
Nhóm của s gồm các số s x 1, s x 4, s x 9, ... không vượt quá N. Nếu nhóm có k số thì chọn được k x (k - 1) x (k - 2) / 6 bộ ba.
Chỉ cần xét s tới N / 9 vì nhóm phải có ít nhất 3 số. Đánh dấu các giá trị s bằng sàng giống sàng số nguyên tố. Các nhóm có cùng k thì s nằm trong một đoạn liền nhau, nên đếm một lần cho cả đoạn.
''', ['20', '50'], lambda r: str(r.randint(1, 60)), _cp2,
    an=[('1', 'Chỉ có một số.'), ('8', 'Chưa có bộ ba nào.'), ('9', 'Bộ ba đầu tiên là 1, 4, 9.'), ('72', 'Nhiều nhóm cùng có bộ ba.')],
    lon=[('5000000', 'N lớn nhất.'), ('4999999', 'N lớn, không tròn.'), ('1000000', 'N là số chính phương.')], ngoai=('a', 'b', 'c'))


def _pv(r):
    n, m = r.randint(3, 5), r.randint(1, 6)
    return '\n'.join([f'{n} {m}', *(' '.join('0' if i == j else str(r.randint(0, 9)) for j in range(n)) for i in range(n)), ' '.join(str(r.randint(1, n)) for _ in range(m))])


def _pv2(t):
    (n, _), *c, goi = dong(t)

    @lru_cache(None)
    def it_nhat(i, vi_tri):
        if i == len(goi):
            return 0
        q = goi[i] - 1
        if q in vi_tri:
            return it_nhat(i + 1, vi_tri)
        return min(c[x][q] + it_nhat(i + 1, tuple(sorted({*vi_tri} - {x} | {q}))) for x in vi_tri)
    return it_nhat(0, (0, 1, 2))


bai('dh20k10-c', 5, 'Quy hoạch động theo vị trí', '''
Công ty có 3 nhân viên lưu động, lúc đầu đứng ở các địa điểm 1, 2 và 3. Có M yêu cầu phục vụ, phải làm lần lượt theo thứ tự.
Nếu nơi có yêu cầu chưa có nhân viên nào thì đúng một trong ba người phải đi thẳng tới đó. Đi từ địa điểm i tới địa điểm j tốn C_ij đồng. Chi phí đi từ i tới j có thể khác chi phí đi từ j tới i, và đi thẳng có khi tốn hơn đi vòng nhưng không ai được đi vòng.
Nếu nơi có yêu cầu đã có nhân viên thì không ai di chuyển. Hãy tính tổng chi phí ít nhất.
Vào: dòng đầu là N và M; N dòng tiếp theo, dòng thứ i gồm N số C_i1, C_i2, ..., C_iN; dòng cuối gồm M số là địa điểm của các yêu cầu, số thứ j là Q_j.
Ra: tổng chi phí ít nhất.
Giới hạn: 3 ≤ N ≤ 80, 1 ≤ M ≤ 300, 0 ≤ C_ij ≤ 2000, C_ii = 0, 1 ≤ Q_j ≤ N.
''', '''
from operator import add

VO_CUNG = float('inf')
n, m = map(int, input().split())
c = [list(map(int, input().split())) for _ in range(n)]
yeu_cau = list(map(int, input().split()))

# Một người đứng ở p, nơi vừa có yêu cầu. tot[a][b]: chi phí ít nhất khi hai người kia ở a và b
tot = [[VO_CUNG] * n for _ in range(n)]
p = 2
tot[0][1] = tot[1][0] = 0
for q in yeu_cau:
    q -= 1
    if q == p:
        continue
    toi_q = [hang[q] for hang in c]
    # Người ở a đi tới q (hoặc đã ở sẵn q nên tốn 0), hai người còn lại ở p và b
    moi = [min(map(add, hang, toi_q)) for hang in tot]
    # Người ở p đi tới q, hai người kia đứng yên
    tot = [[x + c[p][q] for x in hang] for hang in tot]
    for b in range(n):
        if b != p:
            tot[p][b] = tot[b][p] = moi[b]
    # Không ai khác được đứng ở q
    for b in range(n):
        tot[q][b] = tot[b][q] = VO_CUNG
    p = q
print(min(map(min, tot)))
''', '''
Sau khi phục vụ một yêu cầu, chắc chắn có một người đứng ngay ở nơi đó. Vì vậy chỉ cần nhớ vị trí a và b của hai người còn lại.
Đặt tot[a][b] là chi phí ít nhất để làm xong các yêu cầu đã qua mà hai người còn lại ở a và b.
Có yêu cầu mới ở q thì xét ba khả năng: người vừa phục vụ đi tới q, người ở a đi tới q, hoặc người ở b đi tới q. Người đã đứng sẵn ở q thì coi như đi với chi phí 0.
Luôn cử người gần nhất là sai, vì người đó có thể cần cho yêu cầu sau. Mỗi yêu cầu cập nhật bảng N x N một lần nên đủ nhanh. Nhớ loại các trường hợp có hai người đứng cùng một nơi.
''', ['4 5\n0 3 1 2\n2 0 4 1\n1 5 0 3\n4 2 6 0\n4 1 3 2 4', '3 2\n0 5 5\n5 0 5\n5 5 0\n2 1', '4 3\n0 9 9 1\n9 0 9 5\n9 9 0 6\n9 1 9 0\n4 1 4'], _pv, _pv2,
    an=[('4 1\n0 1 1 7\n1 0 1 8\n1 1 0 9\n1 1 1 0\n4', 'Chỉ có một yêu cầu.'), ('4 5\n0 1 1 0\n1 0 1 0\n1 1 0 0\n1 1 1 0\n4 4 4 4 4', 'Các yêu cầu ở cùng một nơi.')],
    lon=[(['80 300\n', '\n'.join(' '.join('0' if i == j else str((i * 733 + j * 411 + i * j * 97) % 2001) for j in range(80)) for i in range(80)), '\n', R(5, 300, 1, 80)], 'N và M lớn nhất.'), (['80 300\n', '\n'.join(' '.join('0' if i == j else '2000' for j in range(80)) for i in range(80)), '\n', X(75, '77 78 79 80', ' ')], 'Lần nào cũng phải trả chi phí lớn nhất.')],
    ten={'C': '[x for d in dong[1:-1] for x in d]', 'Q': 'dong[-1]'})


def _hc(r):
    n, k, x, cho = r.randint(1, 5), r.randint(1, 3), r.randint(1, 5), r.randint(0, 3)
    return '\n'.join([f'{n} {k} {x}', *(f'{(a := r.randint(0, 8))} {a + cho}' for _ in range(n))])


def _hc2(t):
    (n, k, x), *mb = dong(t)

    def nhieu_nhat(d):
        # duoc: các nhóm máy bay hạ cánh được trên một đường băng, thử mọi thứ tự
        duoc = {()}
        for so_luong in range(1, n + 1):
            for thu_tu in permutations(range(n), so_luong):
                gio = -d
                for i in thu_tu:
                    gio = max(gio + d, mb[i][0]) if gio + d <= mb[i][1] else 10 ** 9
                if gio < 10 ** 9:
                    duoc.add(tuple(sorted(thu_tu)))
        nhom = {frozenset()}
        for _ in range(k):
            nhom |= {a | frozenset(b) for a in nhom for b in duoc if not a & set(b)}
        return max(map(len, nhom))
    p = nhieu_nhat(x)
    return f'{p} {-1 if p <= k else next(d for d in range(max(b for _, b in mb), 0, -1) if nhieu_nhat(d) == p)}'


bai('dh20k10-d', 5, 'Tham lam, chia đôi kết quả', '''
Có N máy bay sắp tới sân bay. Máy bay thứ i chỉ có thể hạ cánh vào một thời điểm nguyên từ L_i đến R_i, quá giờ thì phải bay đi nơi khác. Hiệu R_i - L_i của các máy bay đều bằng nhau.
Sân bay có K đường băng. Trên cùng một đường băng, hai lần hạ cánh liền nhau phải cách nhau ít nhất X giây.
Hãy xếp lịch để số máy bay hạ cánh được là nhiều nhất. Trong các lịch như vậy, hãy chọn lịch có khoảng cách nhỏ nhất giữa hai lần hạ cánh trên cùng một đường băng là lớn nhất.
Vào: dòng đầu là N, K và X; N dòng tiếp theo, mỗi dòng gồm L_i và R_i.
Ra: một dòng gồm hai số: số máy bay hạ cánh được, và khoảng cách nhỏ nhất vừa nói. Nếu có lịch mà mỗi đường băng nhận nhiều nhất một máy bay thì in số thứ hai là -1.
Giới hạn: 1 ≤ N ≤ 15000, 1 ≤ K ≤ 4, 1 ≤ X ≤ 10^9, 0 ≤ L_i ≤ R_i ≤ 10^9.
''', '''
n, k, x = map(int, input().split())
may_bay = sorted(tuple(map(int, input().split())) for _ in range(n))

def ha_canh(d):
    """Số máy bay nhiều nhất hạ cánh được khi hai lần liền nhau trên một đường băng cách nhau ít nhất d giây."""
    gio = [-d] * k
    for som, muon in may_bay:
        # Đường băng rảnh sớm nhất là đường băng đã dùng cách đây k lần hạ cánh
        t = gio[-k] + d
        if t < som:
            t = som
        if t <= muon:
            gio.append(t)
    return len(gio) - k

nhieu_nhat = ha_canh(x)
if nhieu_nhat <= k:
    print(nhieu_nhat, -1)
else:
    trai, phai = x, 10 ** 9 + 1
    # Luôn giữ: giãn cách trai thì vẫn đủ số máy bay, giãn cách phai thì không đủ
    while phai - trai > 1:
        giua = (trai + phai) // 2
        if ha_canh(giua) == nhieu_nhat:
            trai = giua
        else:
            phai = giua
    print(nhieu_nhat, trai)
''', '''
Các khoảng chờ dài bằng nhau, nên máy bay nào tới sớm hơn thì cũng hết hạn sớm hơn. Vì vậy cứ xếp theo thứ tự L_i tăng dần.
Với mỗi máy bay, cho hạ cánh sớm nhất có thể trên đường băng rảnh sớm nhất. Nếu lúc đó đã quá R_i thì bỏ máy bay này, vì cho nó hạ cánh thì phải bỏ một máy bay khác.
Các lần hạ cánh có thời điểm tăng dần và các đường băng được dùng xoay vòng. Vậy đường băng rảnh sớm nhất chính là đường băng của lần hạ cánh cách đây K lần.
Giãn cách càng lớn thì số máy bay hạ cánh được càng ít hoặc giữ nguyên. Do đó dùng chia đôi để tìm giãn cách lớn nhất mà số máy bay vẫn nhiều nhất.
''', ['4 1 30\n0 10\n5 15\n50 60\n70 80', '4 2 30\n0 10\n5 15\n50 60\n70 80', '3 3 20\n8 9\n8 9\n30 31'], _hc, _hc2,
    an=[('1 1 1\n0 0', 'Chỉ có một máy bay.'), ('3 1 5\n2 2\n2 2\n2 2', 'Ba máy bay cùng một thời điểm nên chỉ một chiếc hạ cánh.'), ('4 4 3\n1 2\n1 2\n1 2\n1 2', 'Mỗi đường băng nhận một máy bay.')],
    lon=[(['15000 4 1\n', '\n'.join(f'{(a := i * 7919 % 999000001)} {a + 999999}' for i in range(15000))], 'N và K lớn nhất.'), (['15000 1 60\n', '\n'.join(f'{i * 66000} {i * 66000 + 10060000}' for i in range(15000))], 'Chỉ có một đường băng, khoảng chờ dài.'), (['15000 2 1000000000\n', X(15000, '0 1000000000', '\n')], 'X lớn nhất.')],
    ten={'L': '[x[0] for x in dong[1:]]', 'R': '[x[1] for x in dong[1:]]'})
