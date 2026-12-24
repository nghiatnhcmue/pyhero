"""VOI 2016, ngày 1."""
from collections import deque

from kit import E, R, T, bai, dong, so


# ---------------------------------------------------------------- SEQ198
def _seq(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(str(r.randint(0, r.choice([12, 25]))) for _ in range(n))}"


def _seq2(t):
    n, *b = so(t)
    tot = 0
    for tap in range(2 ** n):
        giu = [b[i] for i in range(n) if tap >> i & 1]
        if not any(x - y in (1, 8, 9) for x in giu for y in giu):
            tot = max(tot, len(giu))
    return n - tot


bai('voi16n1-a', 5, 'Quy hoạch động trạng thái trên từng nhóm 9 số', '''
Một dãy số được gọi là an toàn nếu trong dãy không có hai số nào hơn kém nhau đúng 1, đúng 8 hoặc đúng 9 đơn vị. Hai số bằng nhau thì không sao.
Cho dãy B gồm N số. Hãy xóa ít số nhất để dãy còn lại là dãy an toàn. Dãy không còn số nào cũng là dãy an toàn.
Vào: dòng đầu là N; dòng hai là N số của dãy B.
Ra: số lượng số ít nhất phải xóa.
Giới hạn: 1 ≤ N ≤ 10000, 0 ≤ B_i ≤ 5000.
''', '''
# Trong một nhóm 9 số liên tiếp từ 9k tới 9k + 8, bit r bằng 1 nghĩa là giữ số 9k + r.
# Hai số cạnh nhau hơn kém 1, số đầu và số cuối của nhóm hơn kém 8
MOT_NHOM = [s for s in range(512) if s & s >> 1 == 0 and s & 257 != 257]


def hop(s, t):
    """Nhóm trước giữ tập s, nhóm ngay sau giữ tập t có được không."""
    # Cùng vị trí thì hơn kém 9, lùi một vị trí thì hơn kém 8, cuối nhóm trước và đầu nhóm sau hơn kém 1
    return s & t == 0 and (s >> 1) & t == 0 and not (s & 256 and t & 1)


def giu_nhieu_nhat(b):
    dem = [0] * (max(b) + 9)
    for x in b:
        dem[x] += 1
    truoc_duoc = [[i for i, s in enumerate(MOT_NHOM) if hop(s, t)] for t in MOT_NHOM]
    tot = [0] * len(MOT_NHOM)
    for dau in range(0, max(b) + 1, 9):
        # co[s]: số phần tử giữ được khi nhóm này giữ tập s
        co = [0]
        for r in range(9):
            co += [x + dem[dau + r] for x in co]
        moi = []
        for t, truoc in zip(MOT_NHOM, truoc_duoc):
            moi.append(co[t] + max([tot[i] for i in truoc]))
        tot = moi
    return max(tot)


n = int(input())
b = list(map(int, input().split()))
print(n - giu_nhieu_nhat(b))
''', '''
Các số bằng nhau thì cùng giữ hoặc cùng xóa. Vậy chỉ cần biết giữ những giá trị nào, giá trị xuất hiện nhiều lần thì được tính nhiều lần.
Chia các giá trị thành từng nhóm 9 số liên tiếp: 0 tới 8, 9 tới 17, ... Hai số hơn kém nhau 1, 8 hoặc 9 thì hoặc ở cùng nhóm, hoặc ở hai nhóm liền nhau.
Trong một nhóm chỉ có 76 cách chọn tập giá trị không vi phạm. Quy hoạch động lần lượt qua các nhóm, trạng thái là tập giá trị được giữ của nhóm gần nhất. Tính trước xem hai tập nào được đứng ở hai nhóm liền nhau để không phải kiểm tra lại nhiều lần.
''', ['6\n1 2 10 11 5 5', '3\n4 4 4'], _seq, _seq2,
    an=[('1\n5000', 'Dãy chỉ có một số.'), ('2\n0 8', 'Hai số hơn kém nhau 8.'), ('2\n8 9', 'Hai số liền nhau nhưng thuộc hai nhóm khác nhau.'), ('10\n0 1 2 3 4 5 6 7 8 9', 'Mười số liên tiếp.')],
    lon=[(['10000\n', R(3, 10000, 0, 5000)], 'N lớn nhất, giá trị trải rộng.'), (['9999\n', R(4, 9999, 0, 60)], 'Nhiều số bằng nhau.')])


# ---------------------------------------------------------------- Hậu cần
def _hau(r):
    d = r.randint(1, 3)
    return f'{r.randint(1, 3 * d)} {r.randint(1, 9)} {r.randint(1, 7)} {d}'


def _hau2(t):
    """Loang trên mọi trạng thái: xăng ở từng bể, xe đang ở đâu và chở bao nhiêu."""
    xa, q, k, d = so(t)
    moc = list(range(0, xa, d)) + [xa]
    dau = ((q,) + (0,) * (len(moc) - 1), 0, 0)
    da, cho, tot = {dau}, deque([dau]), -1
    while cho:
        be, i, xe = cho.popleft()
        if i == len(moc) - 1:
            tot = max(tot, xe + be[i])
        ke = [(be[:i] + (be[i] + x,) + be[i + 1:], i, xe - x) for x in (-1, 1) if be[i] + x >= 0 and 0 <= xe - x <= k]
        ke += [(be, j, xe - abs(moc[i] - moc[j])) for j in (i - 1, i + 1) if 0 <= j < len(moc) and xe >= abs(moc[i] - moc[j])]
        for s in ke:
            if s not in da:
                da.add(s)
                cho.append(s)
    return tot


bai('voi16n1-b', 5, 'Suy luận từng chặng, bài toán chở xăng', '''
Một xe bồn phải đưa xăng từ kho chính tới điểm tập kết cách đó L km trên một con đường thẳng. Kho chính có Q lít xăng. Xe chở được nhiều nhất K lít, tính cả xăng để chạy, và cứ đi 1 km thì tốn 1 lít trong số xăng đang chở.
Trên đường, tại các vị trí cách kho chính D km, 2D km, 3D km, ... đều có một bể chứa đang rỗng, chứa được bao nhiêu xăng cũng được. Tại kho chính, tại các bể và tại điểm tập kết, xe được lấy thêm xăng hoặc trút bớt xăng tùy ý. Xe được đi qua đi lại nhiều lần nhưng không được hết xăng giữa đường.
Hỏi có thể đưa tới điểm tập kết nhiều nhất bao nhiêu lít xăng?
Vào: một dòng gồm bốn số L, Q, K, D.
Ra: số lít xăng nhiều nhất ở điểm tập kết khi xe tới đó lần cuối, tính cả xăng còn trên xe, hoặc -1 nếu xe không thể tới được.
Giới hạn: 1 ≤ L, Q, K, D ≤ 10^9, L không quá 10^5 lần D.
''', '''
def qua_chang(x, k, d):
    """Có x lít ở đầu một chặng dài d km. Trả về số lít nhiều nhất đưa được tới cuối chặng."""
    if x < d or k < d:
        return -1
    if k <= 2 * d:
        # Quay lại chở tiếp không được lợi gì
        return min(x, k) - d
    chuyen = x // k
    # Chuyến chở phần lẻ chỉ có lợi khi phần lẻ nhiều hơn lượng xăng tốn thêm
    if chuyen == 0 or x % k > 2 * d:
        chuyen += 1
    return min(x, chuyen * k) - (2 * chuyen - 1) * d


l, q, k, d = map(int, input().split())
x = q
for i in range(0, l, d):
    x = qua_chang(x, k, min(d, l - i))
    if x < 0:
        break
print(x)
''', '''
Chia đường đi thành các chặng giữa hai bể liền nhau, chặng cuối có thể ngắn hơn. Đưa được càng nhiều xăng tới cuối chặng này thì càng có lợi cho chặng sau, nên cứ làm tốt nhất ở từng chặng.
Xét một chặng dài d km, đầu chặng có x lít. Đi n chuyến thì xe đi tới n lần và quay về n - 1 lần, tốn (2n - 1) × d lít, còn chở được nhiều nhất n × K lít.
Thêm một chuyến đầy chỉ có lợi khi K lớn hơn 2d. Khi đó nên chở hết các chuyến đầy, còn phần lẻ chỉ chở nếu nhiều hơn 2d lít. Nếu K không lớn hơn 2d thì chỉ đi một chuyến. Không đủ xăng để đi hết chặng thì in -1.
''', ['10 40 20 4', '5 3 9 5'], _hau, _hau2,
    an=[('1 1 1 1', 'Xe vừa đủ xăng để tới nơi.'), ('6 9 2 3', 'Xe quá nhỏ so với quãng đường giữa hai bể.'), ('5 30 8 9', 'Điểm tập kết nằm trước bể đầu tiên.')],
    lon=[('100000 1000000000 1000 1', 'Phải qua 100000 chặng.'), ('1000000000 1000000000 1000000000 1000000000', 'Các số đều lớn nhất.'), ('1000000000 999999999 123456789 10000', 'Đường rất dài.')])


# ---------------------------------------------------------------- Mã thẻ công dân
def _ma(r):
    n = r.randint(1, 8)
    canh = {(r.randint(1, i - 1), i) for i in range(2, n + 1)}
    for _ in range(r.randint(0, 6)):
        if n > 1:
            canh.add(tuple(sorted(r.sample(range(1, n + 1), 2))))
    ten = r.sample(range(1, n + 1), n)
    canh = [(ten[u - 1], ten[v - 1]) for u, v in canh]
    r.shuffle(canh)
    return '\n'.join([f'{n} {len(canh)}', *(f'{u} {v}' for u, v in canh)])


def _ma2(t):
    (n, _), *canh = dong(t)
    ma = {1: 1}
    while len(ma) < n:
        nhan = {}
        for u, v in canh:
            for a, b in ((u, v), (v, u)):
                if a in ma and b not in ma:
                    nhan.setdefault(b, []).append(ma[a])
        ma[min((sorted(x), b) for b, x in nhan.items())[1]] = len(ma) + 1
    return [[ma[i] for i in range(1, n + 1)]]


bai('voi16n1-c', 4, 'Mô phỏng, so sánh dãy theo thứ tự từ điển', '''
Một vùng có N người, đánh số từ 1 tới N, và M cặp người quen nhau. Người ta phát cho họ các thẻ mang mã 1, 2, ..., N, mỗi người một thẻ, theo quy tắc sau.
Người số 1 nhận mã 1. Ở mỗi bước tiếp theo, mỗi người chưa có thẻ nhưng quen ít nhất một người đã có thẻ được ghi một nhãn: đó là dãy mã thẻ của tất cả người quen đã có thẻ, viết theo thứ tự tăng dần. Người có nhãn nhỏ nhất được phát mã tiếp theo.
Hai nhãn được so sánh như trong từ điển: ở vị trí khác nhau đầu tiên, nhãn nào có số nhỏ hơn thì nhỏ hơn; nếu một nhãn là phần đầu của nhãn kia thì nhãn ngắn hơn là nhỏ hơn. Nếu nhiều người có nhãn giống nhau và cùng nhỏ nhất thì phát cho người có số thứ tự nhỏ nhất.
Hãy tìm mã thẻ của từng người.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng là hai người quen nhau, mỗi cặp ghi một lần. Từ người số 1 có thể tới mọi người khác qua các mối quen biết.
Ra: N số trên một dòng, số thứ i là mã thẻ của người thứ i.
Giới hạn: 1 ≤ N ≤ 700, 0 ≤ M ≤ 10000.
''', '''
import sys

doc = sys.stdin.readline
n, m = map(int, doc().split())
quen = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, doc().split())
    quen[u].append(v)
    quen[v].append(u)

ma = [0] * (n + 1)
# nhan[x]: dãy mã thẻ của những người quen với x, chỉ lưu cho người chưa có thẻ
nhan = {1: []}
for moi in range(1, n + 1):
    nguoi = min(nhan, key=lambda x: (nhan[x], x))
    del nhan[nguoi]
    ma[nguoi] = moi
    for x in quen[nguoi]:
        if ma[x] == 0:
            if x not in nhan:
                nhan[x] = []
            nhan[x].append(moi)
print(*ma[1:])
''', '''
Hãy làm đúng theo quy tắc: giữ nhãn của những người đang chờ, mỗi bước chọn người có nhãn nhỏ nhất.
Mã mới luôn lớn hơn mọi mã đã phát. Vì vậy khi một người nhận thẻ, chỉ cần viết thêm mã mới vào cuối nhãn của những người quen chưa có thẻ, nhãn vẫn tăng dần mà không phải sắp xếp lại.
Python so sánh hai danh sách đúng theo kiểu từ điển, danh sách là phần đầu của danh sách kia thì nhỏ hơn. Mỗi bước duyệt một lượt những người đang chờ, tổng cộng khoảng N × N / 2 phép so sánh.
''', ['5 5\n1 4\n1 2\n4 3\n2 5\n3 5', '3 2\n3 1\n2 3'], _ma, _ma2,
    an=[('1 0', 'Chỉ có một người.'), ('5 6\n1 2\n1 3\n1 4\n2 3\n3 5\n4 5', 'Nhãn ngắn hơn và là phần đầu của nhãn kia thì đứng trước.')],
    lon=[(['700 10000\n', E(4, 700, 10000)], 'N và M lớn nhất.'), (['700 1397\n', T(3, 700, 1), '\n', '\n'.join(f'{j} {j + 2}' for j in range(1, 699))], 'Mỗi người chỉ quen vài người có số thứ tự gần mình.')])
