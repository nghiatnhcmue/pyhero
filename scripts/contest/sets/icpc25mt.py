"""ICPC miền Trung 2025. PyHero viết lại đề, lời giải và test.

Đề gốc có bài nhận nhiều đáp án hoặc chấm bằng hỏi đáp, bản này đổi câu hỏi để chỉ có một đáp số:
e: chọn xâu nhỏ nhất theo thứ tự từ điển, đồ thị bất kỳ. h: in số cách và cách đầu tiên thay vì in mọi cách.
i: kiến chỉ bò theo các đường lưới. k: cho sẵn mọi khối và hỏi cách xếp nhỏ nhất còn thiếu.
"""
import random
from fractions import Fraction
from itertools import permutations, product

from kit import bai, dong, lam_tron


def _vuon2(t):
    (n, k), a = dong(t)
    doan = [(l, r) for l in range(n) for r in range(l, n)]
    dem = 0
    for c in product(doan, repeat=k):
        b = [x + sum(l <= i <= r for l, r in c) for i, x in enumerate(a)]
        dem += all(x < y for x, y in zip(b, b[1:]))
    return dem % 1000000007


def _vuon(r):
    n = r.randint(1, 4)
    k = r.randint(1, 4 if n < 3 else 3)
    return f"{n} {k}\n{' '.join(str(r.randint(1, 4) + i * r.randint(0, 1)) for i in range(n))}"


bai('icpc25mt-a', 5, 'Quy hoạch động, tổ hợp', '''
Khu vườn của bác Sinh có N cây trồng thành một hàng, cây thứ i cao A_i. Trong đúng K ngày, mỗi ngày bác chọn một đoạn gồm các cây liên tiếp rồi tưới thần dược cho đoạn đó. Mỗi cây được tưới cao thêm đúng 1 đơn vị.
Sau K ngày, bác muốn hàng cây cao dần từ trái sang phải: cây sau phải cao hơn cây ngay trước nó.
Một kế hoạch tưới gồm K đoạn được chọn trong ngày thứ nhất, ngày thứ hai, ..., ngày thứ K. Hai kế hoạch khác nhau nếu có một ngày chọn hai đoạn khác nhau. Hãy đếm số kế hoạch đạt yêu cầu.
Vào: dòng đầu là N và K; dòng thứ hai gồm N số A_i.
Ra: số dư khi chia số kế hoạch cho 1000000007.
Giới hạn: 1 ≤ N ≤ 20, 1 ≤ K ≤ 20, 1 ≤ A_i ≤ 20.
''', '''
from math import comb

MOD = 10 ** 9 + 7
n, k = map(int, input().split())
a = list(map(int, input().split()))

# Mỗi trạng thái (chua, mo): số ngày chưa chọn đầu trái, số ngày đã chọn đầu trái mà chưa chọn đầu phải
dem = {(k - x, x): comb(k, x) for x in range(k + 1)}
for i in range(n - 1):
    # y đoạn kết thúc ở cây i, x đoạn bắt đầu ở cây i + 1. Cần A[i + 1] + x - y > A[i]
    du = a[i + 1] - a[i] - 1
    moi = {}
    for (chua, mo), cach in dem.items():
        for x in range(chua + 1):
            for y in range(min(mo, x + du) + 1):
                khoa = chua - x, mo + x - y
                moi[khoa] = (moi.get(khoa, 0) + cach * comb(chua, x) * comb(mo, y)) % MOD
    dem = moi
# Các đoạn còn mở đều kết thúc ở cây cuối cùng
print(sum(cach for (chua, mo), cach in dem.items() if chua == 0) % MOD)
''', '''
Không cần biết chiều cao của từng cây, chỉ cần biết hiệu giữa hai cây cạnh nhau. Tưới đoạn từ L tới R chỉ làm đổi hai hiệu: tăng hiệu giữa L - 1 và L thêm 1, giảm hiệu giữa R và R + 1 đi 1.
Vậy điều kiện giữa cây i và cây i + 1 chỉ phụ thuộc vào số đoạn kết thúc ở i và số đoạn bắt đầu ở i + 1.
Quét từ trái sang phải. Mỗi ngày ứng với một đoạn, đang ở một trong ba tình trạng: chưa bắt đầu, đang mở, đã kết thúc. Chỉ cần nhớ có bao nhiêu ngày ở mỗi tình trạng.
Khi đi từ cây i sang cây i + 1, chọn x ngày trong những ngày chưa bắt đầu để mở đoạn, và y ngày trong những đoạn đang mở để kết thúc. Số cách chọn là tích hai tổ hợp. Có khoảng K^4 / 24 cách chuyển ở mỗi bước.
''', ['3 2\n2 2 1', '2 3\n1 3'], _vuon, _vuon2,
    an=[('1 1\n5', 'Chỉ có một cây.'), ('3 1\n1 2 3', 'Tưới một lần vẫn phải giữ thứ tự.'), ('2 1\n9 1', 'Không có kế hoạch nào.'), ('4 3\n4 4 4 4', 'Phải tưới lệch về bên phải.')],
    lon=[('20 20\n' + ' '.join(str(5 + i // 2) for i in range(20)), 'N và K lớn nhất.'), ('20 20\n' + ' '.join(map(str, range(1, 21))), 'Các cây đã cao dần.'), ('20 19\n' + ' '.join(['7'] * 20), 'Các cây cao bằng nhau.')])


def _cay(r, n, gan):
    p = [0, *r.sample(range(1, n + 1), n)]
    ra = [(p[r.randint(max(1, i - gan), i - 1)], p[i]) for i in range(2, n + 1)]
    r.shuffle(ra)
    return ra


def _lua2(t):
    (n,), *c = dong(t)
    ke = {i: [] for i in range(1, n + 1)}
    for u, v, w in c:
        ke[u].append((v, w))
        ke[v].append((u, w))

    def di(u, cha, x):
        return x + sum(di(v, u, x ^ w) for v, w in ke[u] if v != cha)
    return sum(di(u, 0, 0) for u in ke) // 2


def _lua(r, n=None, gan=None, lon=15):
    n = n or r.randint(2, 8)
    return '\n'.join([str(n), *(f'{u} {v} {r.randint(0, lon)}' for u, v in _cay(r, n, gan or r.choice([1, 2, 9])))])


bai('icpc25mt-b', 5, 'Cây, đếm theo từng bit', '''
Con đường tơ lụa nối N thành phố cổ bằng N - 1 tuyến đường, giữa hai thành phố bất kỳ luôn có đúng một đường đi. Mỗi tuyến đường có một chỉ số may mắn W_i.
Chỉ số may mắn của đường đi giữa hai thành phố bằng phép XOR của chỉ số các tuyến đường trên đường đi đó. Phép XOR trong Python là dấu ^, ví dụ 3 ^ 5 = 6.
Hãy tính tổng chỉ số may mắn của đường đi giữa mọi cặp thành phố. Mỗi cặp chỉ tính một lần.
Vào: dòng đầu là số N; N - 1 dòng tiếp theo, mỗi dòng gồm hai thành phố U_i, V_i và chỉ số W_i của một tuyến đường.
Ra: tổng tìm được.
Giới hạn: 2 ≤ N ≤ 2000, 1 ≤ U_i ≤ N, 1 ≤ V_i ≤ N, 0 ≤ W_i ≤ 10^6.
''', '''
n = int(input())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v, w = map(int, input().split())
    ke[u].append((v, w))
    ke[v].append((u, w))

# x[u]: XOR của các chỉ số trên đường từ thành phố 1 tới u
x = [None] * (n + 1)
x[1] = 0
hang = [1]
for u in hang:
    for v, w in ke[u]:
        if x[v] is None:
            x[v] = x[u] ^ w
            hang.append(v)

tong = 0
for b in range(20):
    co = sum(y >> b & 1 for y in x[1:])
    # Hai thành phố có bit b khác nhau thì góp 2 mũ b vào tổng
    tong += co * (n - co) * 2 ** b
print(tong)
''', '''
Gọi x[u] là XOR của các chỉ số trên đường từ thành phố 1 tới u. Đường đi từ u tới v có XOR bằng x[u] ^ x[v], vì phần chung của hai đường bị triệt tiêu.
Tính mọi x[u] bằng cách đi loang từ thành phố 1.
Bây giờ cần tổng của x[u] ^ x[v] với mọi cặp. Duyệt từng cặp thì có khoảng N x N / 2 phép tính, hơi nhiều.
Hãy tính riêng từng bit: bit b của x[u] ^ x[v] bằng 1 khi đúng một trong hai số có bit b bằng 1. Nếu có c số có bit b bằng 1 thì có c x (N - c) cặp như vậy, mỗi cặp góp 2 mũ b. Các số không vượt quá 10^6 nên chỉ có 20 bit.
''', ['5\n1 2 6\n2 3 3\n2 4 1\n4 5 4', '2\n2 1 9'], _lua, _lua2,
    an=[('2\n1 2 0', 'Chỉ số may mắn bằng 0.'), ('4\n1 2 7\n2 3 7\n3 4 7', 'Các thành phố nằm trên một đường thẳng.'), ('5\n3 1 1\n3 2 2\n3 4 4\n3 5 8', 'Một thành phố ở giữa nối với mọi thành phố khác.')],
    lon=[(_lua(random.Random(3), 2000, 5, 10 ** 6), 'N lớn nhất.'), (_lua(random.Random(4), 2000, 2000, 10 ** 6), 'Cây có nhiều nhánh.'), ('2\n1 2 1000000', 'Chỉ số lớn nhất.')])


def _con_tro2(t):
    d = t.split('\n')
    n, s = int(d[0]), d[1]
    kc = [[abs(i - j) for j in range(n)] for i in range(n)]
    ngan = []
    for i, c in enumerate(s):
        if c == '(':
            ngan.append(i)
        else:
            j = ngan.pop()
            kc[i][j] = kc[j][i] = 1
    for k in range(n):
        for i in range(n):
            for j in range(n):
                kc[i][j] = min(kc[i][j], kc[i][k] + kc[k][j])
    return [kc[u - 1][v - 1] for u, v in (map(int, x.split()) for x in d[3:])]


def _ngoac(r, cap, sau=0.5):
    ra, mo = [], 0
    for i in range(2 * cap):
        con = 2 * cap - i
        if mo == 0 or mo < con and r.random() < sau:
            ra.append('(')
            mo += 1
        else:
            ra.append(')')
            mo -= 1
    return ''.join(ra)


def _con_tro(r, cap=None, q=None, sau=0.5):
    cap = cap or r.randint(1, 6)
    s = _ngoac(r, cap, sau)
    q = q or r.randint(1, 4)
    return '\n'.join([str(len(s)), s, str(q), *(f'{r.randint(1, len(s))} {r.randint(1, len(s))}' for _ in range(q))])


bai('icpc25mt-c', 5, 'Ngăn xếp, tìm kiếm theo chiều rộng', '''
Bình đang sửa một tệp chỉ gồm các dấu ngoặc tròn, tạo thành một dãy ngoặc đúng: mỗi dấu mở có một dấu đóng tương ứng và ngược lại. Con trỏ luôn nằm ngay trên một dấu ngoặc. Bình có ba phím:
- Phím trái: con trỏ sang trái một vị trí. Nếu đang ở vị trí đầu tiên thì đứng yên.
- Phím phải: con trỏ sang phải một vị trí. Nếu đang ở vị trí cuối cùng thì đứng yên.
- Phím nhảy: con trỏ nhảy tới dấu ngoặc tương ứng với dấu ngoặc đang đứng.
Có Q câu hỏi. Với mỗi câu hỏi, hãy tính số lần bấm phím ít nhất để đưa con trỏ từ vị trí S tới vị trí T.
Vào: dòng đầu là số N; dòng thứ hai là dãy gồm N dấu ngoặc; dòng thứ ba là số Q; Q dòng tiếp theo, mỗi dòng gồm S và T.
Ra: với mỗi câu hỏi, in số lần bấm phím ít nhất trên một dòng.
Giới hạn: 2 ≤ N ≤ 1000, 1 ≤ Q ≤ 50, 1 ≤ S ≤ N, 1 ≤ T ≤ N.
''', '''
n = int(input())
day = input()

# cap[i]: vị trí của dấu ngoặc tương ứng với dấu ngoặc ở vị trí i
cap = [0] * n
mo = []
for i, x in enumerate(day):
    if x == '(':
        mo.append(i)
    else:
        j = mo.pop()
        cap[i], cap[j] = j, i

q = int(input())
for _ in range(q):
    s, t = map(int, input().split())
    s -= 1
    t -= 1
    buoc = [-1] * n
    buoc[s] = 0
    hang = [s]
    for u in hang:
        if u == t:
            break
        for v in u - 1, u + 1, cap[u]:
            if 0 <= v < n and buoc[v] < 0:
                buoc[v] = buoc[u] + 1
                hang.append(v)
    print(buoc[t])
''', '''
Trước hết tìm dấu ngoặc tương ứng của mỗi dấu ngoặc. Dùng một ngăn xếp: gặp dấu mở thì cất vị trí vào, gặp dấu đóng thì lấy vị trí ra.
Coi mỗi vị trí là một địa điểm, mỗi lần bấm phím là một bước đi. Từ mỗi vị trí có nhiều nhất ba bước đi.
Mọi bước đều tốn 1 lần bấm, nên tìm kiếm theo chiều rộng từ S sẽ cho số bước ít nhất tới mọi vị trí.
Mỗi câu hỏi xét nhiều nhất N vị trí. Đề gốc có 100000 dấu ngoặc và 100000 câu hỏi nên phải dùng cách khác, dựa vào cây của các cặp ngoặc.
''', ['8\n(()(()))\n3\n1 8\n2 7\n6 3', '4\n()()\n2\n1 4\n3 3'], _con_tro, _con_tro2,
    an=[('2\n()\n1\n2 1', 'Dãy ngắn nhất.'), ('10\n((((()))))\n3\n1 10\n3 9\n5 10', 'Các cặp ngoặc lồng nhau.'), ('12\n()()()()()()\n2\n12 1\n2 11', 'Các cặp ngoặc nối tiếp nhau.')],
    lon=[(_con_tro(random.Random(3), 500, 50, 0.7), 'N và Q lớn nhất.'), (_con_tro(random.Random(4), 500, 50, 0.1), 'Nhiều cặp ngoặc nối tiếp nhau.'), ('1000\n' + '(' * 500 + ')' * 500 + '\n3\n1 1000\n250 740\n1000 499', 'Các cặp ngoặc lồng nhau rất sâu.')])

_CHU = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()


def _may2(t):
    if t.isdigit():
        return _CHU[int(t) - 1]
    sua = {}
    for i, w in enumerate(_CHU, 1):
        for j in range(len(w)):
            for c in 'abcdefghijklmnopqrstuvwxyz':
                sua.setdefault(w[:j] + c + w[j + 1:], set()).add(i)
    kq, = sua[t]
    return kq


def _may(r):
    while True:
        i = r.randint(1, 20)
        if r.random() < 0.4:
            return str(i)
        w = list(_CHU[i - 1])
        if r.random() < 0.8:
            w[r.randrange(len(w))] = r.choice('abcdefghijklmnopqrstuvwxyz')
        w = ''.join(w)
        if sum(len(x) == len(w) and sum(a != b for a, b in zip(x, w)) < 2 for x in _CHU) == 1:
            return w


bai('icpc25mt-d', 4, 'Danh sách từ, so sánh từng ký tự', '''
Bạn Tín làm một máy đổi số bỏ túi để học tiếng Anh. Máy biết các số từ 1 đến 20:
one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty.
Nếu Tín gõ một số viết bằng chữ số thì máy in ra từ tiếng Anh. Nếu Tín gõ một từ tiếng Anh thì máy in ra số viết bằng chữ số.
Khi gõ từ, Tín có thể gõ sai nhiều nhất một chữ cái, tức là một chữ cái bị thay bằng chữ cái khác. Ví dụ gõ aight thì máy vẫn hiểu là eight. Dữ liệu bảo đảm chỉ có một từ phù hợp.
Vào: một dòng là nội dung Tín gõ.
Ra: kết quả máy in ra.
Giới hạn: nội dung Tín gõ là một số từ 1 đến 20, hoặc một từ gồm các chữ cái thường.
''', '''
TU = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
      'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen',
      'eighteen', 'nineteen', 'twenty']
s = input().strip()
if s.isdigit():
    print(TU[int(s) - 1])
else:
    for so, tu in enumerate(TU, 1):
        if len(tu) == len(s) and sum(x != y for x, y in zip(tu, s)) <= 1:
            print(so)
''', '''
Cất 20 từ vào một danh sách theo đúng thứ tự, như vậy đổi từ số sang chữ chỉ cần lấy phần tử có chỉ số đúng bằng số đó trừ 1.
Phân biệt hai loại dữ liệu bằng hàm isdigit.
Với một từ, so sánh nó với từng từ trong danh sách. Chỉ xét những từ có cùng độ dài, vì gõ sai không làm thay đổi số chữ cái.
Đếm số vị trí có chữ cái khác nhau bằng zip. Nếu không quá 1 thì đó là từ cần tìm.
''', ['8', 'seben', 'twelve'], _may, _may2,
    an=[('1', 'Số nhỏ nhất.'), ('20', 'Số lớn nhất.'), ('ona', 'Sai chữ cái cuối.'), ('zwenty', 'Sai chữ cái đầu.'), ('fourtean', 'Từ dài.'), ('siz', 'Từ ngắn, gõ sai một chữ.'), ('ten', 'Từ gõ đúng.')])


def _chia2(t):
    (n, m), *c = dong(t)
    for x in product('01', repeat=n):
        if x[0] == '0' and '1' in x:
            dem = [0] * n
            for u, v in c:
                if x[u - 1] != x[v - 1]:
                    dem[u - 1] += 1
                    dem[v - 1] += 1
            if max(dem) <= 1:
                return ''.join(x)
    return -1


def _chia(r, n=None, m=None):
    n = n or r.randint(2, 7)
    cap = [(i, j) for i in range(1, n + 1) for j in range(i + 1, n + 1)]
    m = min(len(cap), m or r.randint(1, r.choice([n + 2, len(cap)])))
    c = [r.sample(x, 2) for x in r.sample(cap, m)]
    return '\n'.join([f'{n} {m}', *(f'{u} {v}' for u, v in c)])


bai('icpc25mt-e', 5, 'Đồ thị, duyệt mọi cách chia', '''
Có N máy tính, đánh số từ 1 đến N, và M dây nối. Mỗi dây nối hai máy khác nhau, hai máy có nhiều nhất một dây nối.
Người ta muốn chia các máy thành hai nhóm, nhóm 0 và nhóm 1, nhóm nào cũng có ít nhất một máy. Yêu cầu: mỗi máy được nối với nhiều nhất một máy của nhóm kia.
Hãy viết cách chia thành một xâu gồm N ký tự, ký tự thứ i là 0 hoặc 1 cho biết nhóm của máy i. Máy 1 luôn thuộc nhóm 0.
Đề gốc nhận mọi cách chia. Bản này yêu cầu in xâu nhỏ nhất theo thứ tự từ điển.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng là hai máy được nối với nhau.
Ra: xâu tìm được, hoặc -1 nếu không có cách chia nào.
Giới hạn: 2 ≤ N ≤ 15, 1 ≤ M ≤ 105.
''', '''
n, m = map(int, input().split())
# Máy i ứng với bit n - i, như vậy so sánh hai xâu cũng là so sánh hai số
ke = [0] * n
for _ in range(m):
    u, v = map(int, input().split())
    ke[n - u] |= 1 << (n - v)
    ke[n - v] |= 1 << (n - u)

kq = -1
# Máy 1 thuộc nhóm 0 nên chỉ cần xét các số nhỏ hơn 2 mũ n - 1
for nhom in range(1, 2 ** (n - 1)):
    for i in range(n):
        khac = ke[i] & ~nhom if nhom >> i & 1 else ke[i] & nhom
        # khac có từ hai bit 1 trở lên khi bỏ bit 1 thấp nhất mà vẫn còn
        if khac & (khac - 1):
            break
    else:
        kq = f'{nhom:0{n}b}'
        break
print(kq)
''', '''
N chỉ tới 15 và máy 1 đã biết thuộc nhóm 0, nên có không quá 2 mũ 14 cách chia, tức là 16384 cách. Có thể thử hết.
Viết cách chia thành số nhị phân có N chữ số thì xâu nhỏ nhất theo thứ tự từ điển cũng là số nhỏ nhất. Thử các số từ 1 trở lên và dừng ở số đầu tiên phù hợp.
Lưu các máy kề với mỗi máy cũng bằng một số nhị phân. Lấy phép & với nhóm bên kia là biết ngay các máy kề thuộc nhóm bên kia.
Muốn biết một số nhị phân có nhiều hơn một chữ số 1 hay không: x & (x - 1) xóa chữ số 1 cuối cùng, nếu kết quả vẫn khác 0 thì có từ hai chữ số 1 trở lên.
''', ['5 6\n1 2\n2 3\n1 3\n3 4\n4 5\n5 3', '4 6\n1 2\n1 3\n1 4\n2 3\n2 4\n3 4'], _chia, _chia2,
    an=[('2 1\n1 2', 'Chỉ có hai máy.'), ('4 4\n1 2\n2 3\n3 4\n4 1', 'Các máy nối thành vòng tròn.'), ('5 1\n2 4', 'Có máy không nối với máy nào.'), ('6 9\n1 4\n1 5\n1 6\n2 4\n2 5\n2 6\n3 4\n3 5\n3 6', 'Không có cách chia nào.')],
    lon=[('15 105\n' + '\n'.join(f'{i} {j}' for i in range(1, 16) for j in range(i + 1, 16)), 'N và M lớn nhất.'), (_chia(random.Random(5), 15, 26), 'N lớn nhất.'),
         ('14 45\n' + '\n'.join(f'{i} {j}' for a in (range(1, 15, 2), range(2, 15, 2)) for i in a for j in a if i < j) + '\n' + '\n'.join(f'{i} {i + 1}' for i in (1, 5, 9)), 'Hai nhóm máy nối chặt với nhau.')], ngoai=('i',))


def _chieu2(t):
    d = dong(t)
    n, r, x, y = d[0]
    m = d[1][0]
    c, (dich, k) = d[2:2 + m], d[-1]

    def gan(a, b):
        return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 <= r * r
    day = [[]]
    for _ in range(n):
        day = [s + [i] for s in day for i in range(m) if gan(c[s[-1]] if s else (x, y), c[i])] or day
        if not day[0]:
            break
    return [[sum(s.count(dich - 1) >= k for s in day), len(day)]]


def _chieu(r):
    n, m = r.randint(1, 5), r.randint(1, 4)
    xa = r.randint(2, 4)
    ra = [f'{n} {xa} {r.randint(0, 3)} {r.randint(0, 3)}', str(m)]
    ra += [f'{r.randint(0, 5)} {r.randint(0, 5)}' for _ in range(m)]
    return '\n'.join([*ra, f'{r.randint(1, m)} {r.randint(0, 3)}'])


bai('icpc25mt-f', 5, 'Đếm đường đi bằng lũy thừa ma trận', '''
Trong một trò chơi, nhân vật Yug có tuyệt chiêu gồm nhiều nhất N đòn đánh. Trước mỗi đòn, Yug tìm mọi mục tiêu cách mình không quá R. Yug chọn một trong các mục tiêu đó, dịch chuyển tới đúng vị trí của nó rồi đánh một đòn. Lần tìm kiếm tiếp theo được thực hiện từ vị trí mới, và mục tiêu vừa bị đánh vẫn có thể được chọn lại.
Nếu không tìm thấy mục tiêu nào thì tuyệt chiêu kết thúc ngay.
Lúc đầu Yug đứng ở điểm (X, Y). Có M mục tiêu đứng yên, mục tiêu thứ i ở điểm (X_i, Y_i).
Một diễn biến là dãy các mục tiêu bị đánh theo thứ tự. Gọi Q là số diễn biến khác nhau, P là số diễn biến mà mục tiêu thứ D bị đánh ít nhất K đòn. Nếu ngay từ đầu không có mục tiêu nào trong tầm thì chỉ có một diễn biến là không đánh đòn nào.
Vào: dòng đầu là N, R, X, Y; dòng thứ hai là số M; M dòng tiếp theo, mỗi dòng gồm X_i và Y_i; dòng cuối là D và K.
Ra: một dòng gồm số dư khi chia P và Q cho 998244353.
Giới hạn: 1 ≤ N ≤ 10^9, 1 ≤ R ≤ 10^9, 1 ≤ M ≤ 6, 1 ≤ D ≤ M, 0 ≤ K ≤ 3, mọi tọa độ từ -10^9 đến 10^9.
''', '''
MOD = 998244353
n, r, x, y = map(int, input().split())
m = int(input())
muc = [tuple(map(int, input().split())) for _ in range(m)]
d, k = map(int, input().split())

def tam(u, v):
    return (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2 <= r * r

# Trạng thái: đang đứng ở mục tiêu i, mục tiêu d đã bị đánh j đòn (từ k đòn trở lên thì ghi là k)
def so(i, j):
    return i * (k + 1) + min(k, j + (i == d - 1))

cd = m * (k + 1)
bang = [[0] * cd for _ in range(cd)]
for i in range(m):
    for j in range(k + 1):
        for v in range(m):
            if tam(muc[i], muc[v]):
                bang[i * (k + 1) + j][so(v, j)] = 1

# Đòn đầu tiên
hang = [0] * cd
for v in range(m):
    if tam((x, y), muc[v]):
        hang[so(v, 0)] = 1

if sum(hang) == 0:
    print(1 if k == 0 else 0, 1)
else:
    mu = n - 1
    while mu > 0:
        cot = list(zip(*bang))
        if mu % 2 == 1:
            hang = [sum(a * b for a, b in zip(hang, c)) % MOD for c in cot]
        bang = [[sum(a * b for a, b in zip(h, c)) % MOD for c in cot] for h in bang]
        mu //= 2
    print(sum(hang[k::k + 1]) % MOD, sum(hang) % MOD)
''', '''
Sau đòn đầu tiên, Yug luôn đứng ngay tại một mục tiêu nên lúc nào cũng còn ít nhất một mục tiêu trong tầm. Vì vậy hoặc không đánh được đòn nào, hoặc đánh đủ N đòn.
Coi mỗi mục tiêu là một địa điểm, hai mục tiêu cách nhau không quá R thì đi được sang nhau. Q là số đường đi gồm N địa điểm, bắt đầu bằng một mục tiêu trong tầm của vị trí ban đầu.
Muốn biết mục tiêu D bị đánh bao nhiêu đòn, thêm số đếm vào trạng thái. Chỉ cần đếm tới K, nhiều hơn K cũng ghi là K. Có M x (K + 1) trạng thái, nhiều nhất là 24.
N tới một tỉ nên không đi từng bước. Viết các bước chuyển thành một ma trận rồi tính lũy thừa bằng cách bình phương liên tiếp, chỉ cần khoảng 30 lần nhân ma trận.
''', ['3 3 0 0\n3\n2 2\n4 3\n1 -2\n2 1', '4 2 5 5\n2\n0 0\n1 1\n1 0'], _chieu, _chieu2,
    an=[('1 1 0 0\n1\n0 0\n1 1', 'Chỉ đánh một đòn.'), ('5 2 9 9\n2\n0 0\n1 1\n2 1', 'Không có mục tiêu nào trong tầm.'), ('4 5 0 0\n2\n3 4\n5 1\n1 3', 'Mục tiêu cách đúng bằng R.')],
    lon=[('1000000000 5 0 0\n6\n1 1\n2 -3\n-4 0\n6 2\n-1 -4\n9 5\n4 3', 'N và M lớn nhất.'), ('999999999 1000000000 -1000000000 1000000000\n6\n0 1000000000\n-1000000000 0\n1000000000 1000000000\n0 0\n-600000000 200000000\n1000000000 -1000000000\n1 2', 'Tọa độ lớn nhất và nhỏ nhất.')],
    ten={'N': 'dong[0][0]', 'R': 'dong[0][1]', 'mọi tọa độ': 'dong[0][2:] + [y for x in dong[2:-1] for y in x]', 'D': 'dong[-1][0]', 'K': 'dong[-1][1]'}, ngoai=('i', 'P', 'Q', 'X', 'Y', 'X_i', 'Y_i'))


def _da2(t):
    d = t.split('\n')
    n, m, q = map(int, d[0].split())
    b = d[1:n + 1]
    kq = []
    for x in d[n + 1:]:
        w, h, k = map(int, x.split())
        kq.append(sum(all(sum(b[i + a][j + c] == '#' for a in range(w)) <= k for c in range(h)) for i in range(n - w + 1) for j in range(m - h + 1)))
    return kq


def _da(r, n=None, m=None, q=None, day=None):
    n, m, q = n or r.randint(1, 5), m or r.randint(1, 5), q or r.randint(1, 4)
    day = day or r.choice([0.1, 0.4, 0.8])
    ra = [f'{n} {m} {q}', *(''.join('.#'[r.random() < day] for _ in range(m)) for _ in range(n))]
    return '\n'.join([*ra, *(f'{r.randint(1, n)} {r.randint(1, m)} {r.randint(0, r.choice([1, 5]))}' for _ in range(q))])


bai('icpc25mt-g', 5, 'Tổng dồn theo cột, đếm đoạn', '''
Khu vườn đá của một tu viện là bảng gồm N hàng và M cột. Mỗi ô là cát (.) hoặc có một viên đá (#).
Một mảnh vườn là một phần của bảng gồm W hàng liên tiếp và H cột liên tiếp. Mảnh vườn được gọi là cân bằng nếu mỗi cột của nó có không quá K viên đá.
Có Q câu hỏi, mỗi câu hỏi cho W, H và K. Hãy đếm số mảnh vườn gồm W hàng và H cột mà cân bằng.
Vào: dòng đầu là N, M và Q; N dòng tiếp theo, mỗi dòng gồm M ký tự; Q dòng cuối, mỗi dòng gồm W, H và K.
Ra: với mỗi câu hỏi, in đáp số trên một dòng.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ M ≤ 50, 1 ≤ Q ≤ 50, 1 ≤ W ≤ N, 1 ≤ H ≤ M, 0 ≤ K ≤ 5.
''', '''
n, m, q = map(int, input().split())
# tren[i][j]: số viên đá ở cột j trong i hàng đầu tiên
tren = [[0] * m]
for _ in range(n):
    hang = input()
    tren.append([x + (o == '#') for x, o in zip(tren[-1], hang)])

for _ in range(q):
    w, h, k = map(int, input().split())
    dem = 0
    for i in range(n - w + 1):
        dai = 0  # số cột đạt yêu cầu liền nhau, tính tới cột đang xét
        for x, y in zip(tren[i], tren[i + w]):
            if y - x <= k:
                dai += 1
                if dai >= h:
                    dem += 1
            else:
                dai = 0
    print(dem)
''', '''
Điều kiện được xét riêng cho từng cột, không cần đếm số viên đá của cả mảnh vườn.
Với mỗi cột, tính trước số viên đá trong i hàng đầu tiên. Khi đó số viên đá của cột trong W hàng bắt đầu từ hàng i chỉ là một phép trừ.
Cố định hàng trên cùng của mảnh vườn. Mỗi cột trở thành đạt hoặc không đạt, và cần đếm số đoạn gồm H cột liên tiếp đều đạt.
Đi từ trái sang phải, đếm xem có bao nhiêu cột đạt liền nhau tính tới cột đang xét. Nếu có ít nhất H cột thì có đúng một đoạn kết thúc ở cột này. Mỗi câu hỏi cần khoảng N x M bước.
''', ['3 4 3\n.#..\n##..\n...#\n1 2 0\n2 2 1\n3 4 2', '2 2 2\n##\n#.\n2 1 1\n1 2 5'], _da, _da2,
    an=[('1 1 1\n#\n1 1 0', 'Vườn chỉ có một ô.'), ('4 1 2\n#\n.\n#\n#\n2 1 1\n4 1 3', 'Vườn chỉ có một cột.'), ('6 3 2\n###\n###\n###\n###\n###\n###\n6 3 5\n5 3 5', 'Mọi ô đều có đá.')],
    lon=[(_da(random.Random(3), 50, 50, 50, 0.12), 'N, M và Q lớn nhất.'), ('50 50 3\n' + '\n'.join(['.' * 50] * 50) + '\n50 50 0\n1 1 0\n25 25 5', 'Vườn không có viên đá nào.')])


def _tam_giac2(t):
    n, tong = map(int, t.split())
    k = n // 3
    kq = [p for p in permutations(range(1, n + 1)) if sum(p[:k + 1]) == tong and sum(p[k:2 * k + 1]) == tong and sum(p[2 * k:]) + p[0] == tong]
    return [len(kq), kq[0]] if kq else -1


bai('icpc25mt-h', 5, 'Quay lui có cắt nhánh', '''
Trên ba cạnh của một tam giác đều có N vị trí, N chia hết cho 3. Mỗi cạnh có số vị trí bằng nhau, tính cả hai đỉnh ở hai đầu. Mỗi đỉnh thuộc hai cạnh, nên mỗi cạnh có N / 3 + 1 vị trí.
Cần điền các số từ 1 đến N vào các vị trí, mỗi số dùng một lần, sao cho tổng các số trên mỗi cạnh đều đúng bằng T.
Viết một cách điền thành dãy gồm N số: bắt đầu từ một đỉnh cố định rồi đi quanh tam giác theo chiều kim đồng hồ. Hai cách điền là khác nhau nếu hai dãy khác nhau, kể cả khi xoay hoặc lật tam giác thì được cùng một hình.
Đề gốc yêu cầu in mọi cách điền. Bản này yêu cầu in số cách điền, và cách điền đứng đầu khi so sánh các dãy từ số đầu tiên trở đi.
Vào: một dòng gồm N và T.
Ra: nếu có cách điền thì dòng đầu là số cách, dòng thứ hai là dãy đứng đầu. Nếu không có cách nào thì chỉ in -1.
Giới hạn: 3 ≤ N ≤ 9, N chia hết cho 3, 1 ≤ T ≤ 40.
''', '''
n, t = map(int, input().split())
canh = n // 3
day = []
con = set(range(1, n + 1))
dau_tien = None
dem = 0

def dien():
    global dem, dau_tien
    i = len(day)
    if i == n:
        dem += 1
        if dem == 1:
            dau_tien = day[:]
        return
    # Vị trí cuối cùng chưa điền của một cạnh thì chỉ có một số phù hợp
    if i == n - 1:
        thu = [t - sum(day[2 * canh:]) - day[0]]
    elif i > 0 and i % canh == 0:
        thu = [t - sum(day[i - canh:])]
    else:
        thu = sorted(con)
    for x in thu:
        if x in con:
            con.remove(x)
            day.append(x)
            dien()
            day.pop()
            con.add(x)

dien()
if dem == 0:
    print(-1)
else:
    print(dem)
    print(*dau_tien)
''', '''
Đánh số các vị trí từ 0 theo chiều kim đồng hồ. Với N = 9, các đỉnh ở vị trí 0, 3, 6, và ba cạnh là 0 đến 3, 3 đến 6, 6 đến 8 rồi quay về 0.
Điền lần lượt từng vị trí, thử các số chưa dùng từ nhỏ đến lớn. Cách điền đầy đủ đầu tiên tìm được cũng là dãy đứng đầu.
Thử hết mọi thứ tự thì với N = 9 có 362880 dãy. Hãy bớt đi: khi chỉ còn một vị trí trống trên một cạnh thì số ở đó phải bằng T trừ tổng các số đã có trên cạnh.
Số bắt buộc đó có thể đã được dùng hoặc nằm ngoài khoảng từ 1 đến N, khi đó bỏ nhánh này ngay. Nhờ vậy chỉ còn vài nghìn trường hợp.
''', ['6 10', '3 7'], lambda r: f"{(n := r.choice([3, 6, 6, 6]))} {r.randint(*((1, 9) if n == 3 else (6, 15)))}", _tam_giac2,
    an=[('3 4', 'Ba số không thể có tổng từng đôi bằng nhau.'), ('9 17', 'N lớn nhất, T nhỏ nhất có cách điền.'), ('9 20', 'N lớn nhất, có nhiều cách điền.'), ('6 1', 'T nhỏ nhất.'), ('9 40', 'T lớn nhất.')])


def _kien2(t):
    x, y, z, px, py = map(int, t.split())
    diem = [p for p in product(range(x + 1), range(y + 1), range(z + 1)) if p[0] in (0, x) or p[1] in (0, y) or p[2] in (0, z)]

    def mat(p):
        return {i for i, (c, m) in enumerate(((p[0], 0), (p[0], x), (p[1], 0), (p[1], y), (p[2], 0), (p[2], z))) if c == m}
    kc = {}
    for s in diem:
        kc[s, s] = 0
        hang = [s]
        for u in hang:
            for v in diem:
                if (s, v) not in kc and sum(abs(a - b) for a, b in zip(u, v)) == 1 and mat(u) & mat(v):
                    kc[s, v] = kc[s, u] + 1
                    hang.append(v)
    dau = (px, py, z)
    # Chọn thứ tự ghé thăm: mỗi lần tới thẳng một điểm có thêm mặt mới
    tot = {(frozenset(mat(dau)), dau): 0}
    for _ in range(4):
        moi = dict(tot)
        for (m, u), d in tot.items():
            for v in diem:
                if not mat(v) <= m:
                    k = m | mat(v), v
                    moi[k] = min(moi.get(k, 99), d + kc[u, v])
        tot = moi
    return min(d + kc[u, dau] for (m, u), d in tot.items() if len(m) == 6)


bai('icpc25mt-i', 5, 'Tìm kiếm theo chiều rộng với tập đã thăm', '''
Một hộp sữa có dạng hình hộp chữ nhật rộng X, dài Y, cao Z. Trên cả sáu mặt có kẻ lưới ô vuông cạnh 1, các đường lưới gồm cả các cạnh của hộp.
Một con kiến đang ở mặt trên của hộp, tại điểm cách mặt trái PX đơn vị và cách mặt trước PY đơn vị. Mỗi bước, kiến bò 1 đơn vị theo một đường lưới tới giao điểm bên cạnh.
Kiến muốn thăm đủ sáu mặt của hộp rồi quay về đúng chỗ ban đầu. Một mặt được coi là đã thăm nếu kiến đã tới một điểm của mặt đó, kể cả điểm nằm trên cạnh hoặc ở đỉnh của hộp.
Đề gốc cho kiến bò theo hướng bất kỳ và hỏi quãng đường. Bản này hỏi số bước ít nhất.
Vào: một dòng gồm X, Y, Z, PX, PY.
Ra: số bước ít nhất.
Giới hạn: 1 ≤ X ≤ 8, 1 ≤ Y ≤ 8, 1 ≤ Z ≤ 8, 0 ≤ PX ≤ X, 0 ≤ PY ≤ Y.
''', '''
x, y, z, px, py = map(int, input().split())

def mat(a, b, c):
    """Các mặt chứa điểm (a, b, c), mỗi mặt là một bit. Bằng 0 nếu điểm nằm bên trong hoặc bên ngoài hộp."""
    if not (0 <= a <= x and 0 <= b <= y and 0 <= c <= z):
        return 0
    return (a == 0) | (a == x) << 1 | (b == 0) << 2 | (b == y) << 3 | (c == 0) << 4 | (c == z) << 5

# Hai điểm cạnh nhau nối được với nhau nếu có một mặt chứa cả hai
ke = {}
for a in range(x + 1):
    for b in range(y + 1):
        for c in range(z + 1):
            m = mat(a, b, c)
            canh = [(a - 1, b, c), (a + 1, b, c), (a, b - 1, c), (a, b + 1, c), (a, b, c - 1), (a, b, c + 1)]
            ke[a, b, c] = [(v, mat(*v)) for v in canh if m & mat(*v)]

dau = (px, py, z)
bat_dau = (dau, mat(*dau))
buoc = {bat_dau: 0}
hang = [bat_dau]
for diem, da_tham in hang:
    if da_tham == 63 and diem == dau:
        print(buoc[diem, da_tham])
        break
    for v, m in ke[diem]:
        moi = (v, da_tham | m)
        if moi not in buoc:
            buoc[moi] = buoc[diem, da_tham] + 1
            hang.append(moi)
''', '''
Mỗi giao điểm của lưới có ba tọa độ. Điểm nằm trên mặt hộp khi có ít nhất một tọa độ bằng 0 hoặc bằng kích thước của hộp.
Hai điểm cạnh nhau chỉ nối được với nhau nếu cùng nằm trên một mặt. Nếu không kiểm tra điều này thì với hộp hẹp, kiến sẽ bò xuyên qua bên trong hộp.
Chỉ biết kiến đang ở đâu là chưa đủ, còn phải biết đã thăm những mặt nào. Trạng thái gồm vị trí và tập các mặt đã thăm, tập này viết thành số nhị phân 6 bit.
Tìm kiếm theo chiều rộng trên các trạng thái, bắt đầu từ vị trí ban đầu với các mặt chứa nó. Dừng khi quay về vị trí ban đầu và tập đã thăm đủ cả sáu mặt, tức là bằng 63.
''', ['2 3 1 1 1', '1 1 1 0 0'], lambda r: f"{(x := r.randint(1, 3))} {(y := r.randint(1, 3))} {r.randint(1, 3)} {r.randint(0, x)} {r.randint(0, y)}", _kien2,
    an=[('1 3 2 1 1', 'Hộp hẹp, kiến ở trên cạnh.'), ('3 3 1 1 2', 'Hộp thấp.'), ('1 2 3 1 0', 'Kiến ở đỉnh của hộp.')],
    lon=[('8 8 8 4 3', 'Hộp lớn nhất.'), ('8 8 8 8 8', 'Kiến ở đỉnh của hộp lớn nhất.'), ('1 8 8 0 5', 'Hộp rất mỏng.'), ('8 1 1 3 1', 'Hộp dài và thấp.')])


def _me_cung2(t):
    d = t.split('\n')
    r, c = map(int, d[0].split())
    b = d[1:]
    # mau[o]: số máu nhiều nhất còn lại khi đứng ở ô o sau đúng số bước đang xét
    mau = {(i, j): 3 for i in range(r) for j in range(c) if b[i][j] == 'S'}
    for buoc in range(1, 3 * r * c + 1):
        moi = {}
        for (i, j), m in mau.items():
            for a, e in (i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1):
                if 0 <= a < r and 0 <= e < c:
                    x = m - (b[a][e] == '+')
                    if x > moi.get((a, e), 0):
                        moi[a, e] = x
        mau = moi
        if any(b[i][j] == 'D' for i, j in mau):
            return buoc
    return -1


def _me_cung(r, h=None, c=None, bay=None):
    h, c = h or r.randint(2, 5), c or r.randint(2, 5)
    bay = bay or r.choice([0.3, 0.6, 0.85])
    b = [['-+'[r.random() < bay] for _ in range(c)] for _ in range(h)]
    (i, j), (k, l) = r.sample(list(product(range(h), range(c))), 2)
    b[i][j], b[k][l] = 'S', 'D'
    return '\n'.join([f'{h} {c}', *map(''.join, b)])


bai('icpc25mt-j', 5, 'Tìm kiếm theo chiều rộng có thêm số máu', '''
Chiến binh Riven tỉnh dậy trong một mê cung, là bảng gồm R hàng và C cột. Ký tự S là chỗ Riven đang đứng, D là lối ra, - là ô an toàn, + là ô có bẫy.
Riven có 3 điểm máu. Mỗi lần bước vào một ô có bẫy thì mất 1 điểm máu, kể cả khi đã từng bước vào ô đó. Khi hết máu thì Riven chết.
Mỗi bước, Riven đi sang một ô có chung cạnh với ô đang đứng. Hãy tìm số bước ít nhất để Riven tới được lối ra mà vẫn còn sống.
Vào: dòng đầu là R và C; R dòng tiếp theo, mỗi dòng gồm C ký tự.
Ra: số bước ít nhất, hoặc -1 nếu không thể tới lối ra.
Giới hạn: 2 ≤ R ≤ 50, 2 ≤ C ≤ 50.
''', '''
r, c = map(int, input().split())
bang = [input() for _ in range(r)]
for i in range(r):
    for j in range(c):
        if bang[i][j] == 'S':
            dau = (i, j, 3)

# Trạng thái gồm vị trí và số máu còn lại
buoc = {dau: 0}
hang = [dau]
kq = -1
for i, j, mau in hang:
    if bang[i][j] == 'D':
        kq = buoc[i, j, mau]
        break
    for a, b in (i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1):
        if 0 <= a < r and 0 <= b < c:
            con = mau - 1 if bang[a][b] == '+' else mau
            if con > 0 and (a, b, con) not in buoc:
                buoc[a, b, con] = buoc[i, j, mau] + 1
                hang.append((a, b, con))
print(kq)
''', '''
Tìm đường ngắn nhất trên bảng thì dùng tìm kiếm theo chiều rộng. Nhưng ở đây tới cùng một ô với số máu khác nhau là hai tình huống khác nhau.
Ví dụ, tới một ô sớm hơn nhưng chỉ còn 1 điểm máu có thể tệ hơn tới muộn mà còn đủ 3 điểm.
Vì vậy trạng thái phải gồm ba số: hàng, cột và số máu còn lại. Có không quá R x C x 3 trạng thái.
Khi bước vào ô có bẫy thì trừ 1 điểm máu, nếu hết máu thì bỏ qua trạng thái đó. Lần đầu tiên lấy ra một trạng thái đứng ở lối ra cho đáp số.
''', ['3 5\nS+-+D\n-+++-\n-----', '2 5\nS+++D\n+++++'], _me_cung, _me_cung2,
    an=[('2 2\nSD\n++', 'Lối ra ở ngay bên cạnh.'), ('2 4\nS++D\n----', 'Đi qua đúng hai ô có bẫy.'), ('3 4\nS+++\n+++-\n++-D', 'Hết máu trước khi tới lối ra.'), ('4 4\n+D++\n++++\n++++\n++S+', 'Bẫy ở khắp nơi.')],
    lon=[('50 50\n' + '\n'.join('S' + '-' * 49 if i == 0 else '-' * 49 + 'D' if i == 49 else ('+' * 49 + '-' if i % 4 == 1 else '-' + '+' * 49 if i % 4 == 3 else '-' * 50) for i in range(50)), 'R và C lớn nhất, đường đi rất dài.'), (_me_cung(random.Random(4), 50, 50, 0.35), 'Nhiều bẫy rải rác.')])


def _keo2(t):
    d = [tuple(x) for x in dong(t)[1:]]
    dau = ()
    # Có bao nhiêu khối bắt đầu bằng dau thì so với số khối tối đa có thể có
    for con in 120, 24, 6, 2, 1, 1:
        for x in range(1, 7):
            if x not in dau and sum(k[:len(dau) + 1] == dau + (x,) for k in d) < con:
                dau += (x,)
                break
    return [dau]


def _keo(r, n=None, bat_dau=0):
    ds = list(permutations(range(1, 7)))
    n = n or r.choice([r.randint(1, 5), r.randint(1, 30)])
    c = ds[:bat_dau] + r.sample(ds[bat_dau + 1:], n - bat_dau)
    r.shuffle(c)
    return '\n'.join([str(n), *(' '.join(map(str, x)) for x in c)])


def _keo_nho(r):
    k = r.choice([0, 0, 1, 2, 6, 24, 30])
    return _keo(r, k + r.randint(1, 9), k)


bai('icpc25mt-k', 4, 'Hoán vị, tập hợp', '''
Một bạn nhỏ có rất nhiều kẹo thuộc 6 màu, đánh số từ 1 đến 6. Bạn xếp kẹo thành từng khối, mỗi khối gồm 6 viên đủ cả 6 màu theo một thứ tự nào đó. Không có hai khối nào giống nhau.
Bạn đã xếp được N khối và muốn xếp thêm một khối mới khác với tất cả các khối đã có.
Đề gốc là bài hỏi đáp, chỉ cho hỏi màu của từng viên kẹo. Bản này cho sẵn mọi khối đã xếp và yêu cầu tìm khối mới đứng đầu theo thứ tự: so sánh màu của viên thứ nhất, nếu bằng nhau thì so sánh viên thứ hai, cứ như vậy, số nhỏ hơn đứng trước.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm 6 số là một khối đã xếp.
Ra: 6 số của khối mới.
Giới hạn: 1 ≤ N ≤ 719.
''', '''
from itertools import permutations

n = int(input())
da_xep = {tuple(map(int, input().split())) for _ in range(n)}
for khoi in permutations(range(1, 7)):
    if khoi not in da_xep:
        print(*khoi)
        break
''', '''
Có 6 x 5 x 4 x 3 x 2 x 1 = 720 cách xếp một khối. Đã dùng nhiều nhất 719 cách nên luôn còn ít nhất một cách mới.
Hàm permutations của thư viện itertools tạo ra mọi hoán vị. Nếu dãy đưa vào đã tăng dần thì các hoán vị cũng được tạo ra theo đúng thứ tự mà đề yêu cầu.
Vậy chỉ cần xét từng hoán vị và dừng ở hoán vị đầu tiên chưa được dùng.
Cất các khối đã xếp vào một tập hợp, mỗi khối là một tuple, để kiểm tra ngay một khối đã có hay chưa. Tìm trong danh sách cũng được nhưng chậm hơn nhiều.
''', ['3\n1 2 3 4 6 5\n2 1 3 4 5 6\n1 2 3 4 5 6', '1\n6 5 4 3 2 1'], _keo_nho, _keo2,
    an=[('1\n1 2 3 4 5 6', 'Khối đứng đầu đã được dùng.')],
    lon=[(_keo(random.Random(3), 719, 719), 'N lớn nhất, chỉ còn khối cuối cùng.'), (_keo(random.Random(4), 719, 432), 'N lớn nhất, còn thiếu một khối ở giữa.'), (_keo(random.Random(5), 300, 120), 'Đã dùng hết các khối bắt đầu bằng màu 1.')])


def _den_do2(t):
    d = dong(t)
    n, m, v = d[0]
    s, e = d[-1]
    ke = {i: [] for i in range(1, n + 1)}
    for a, b, w in d[1:-1]:
        ke[a].append((b, w))
        ke[b].append((a, w))
    kq = []

    def di(u, da_qua, tong):
        if u == e:
            kq.append(tong)
            return
        if u != s:
            tong += max(0, len(ke[u]) - 2)
        for x, w in ke[u]:
            if x not in da_qua:
                di(x, da_qua | {x}, tong + Fraction(w, v))
    di(s, {s}, Fraction(0))
    return lam_tron(min(kq), 3)


def _den_do(r, n=None, m=None, v=None, w=20):
    n = n or r.randint(2, 7)
    cap = [(i, j) for i in range(1, n + 1) for j in range(i + 1, n + 1)]
    c = {tuple(sorted(x)) for x in _cay(r, n, r.choice([1, 3, 9]))}
    con = [x for x in cap if x not in c]
    c |= set(r.sample(con, min(len(con), r.randint(0, n) if m is None else m - n + 1)))
    c = [(*r.sample(x, 2), r.randint(1, w)) for x in sorted(c)]
    r.shuffle(c)
    v = v or r.choice([1, 2, 3, 7, 10, 13])
    s, e = r.sample(range(1, n + 1), 2)
    return '\n'.join([f'{n} {len(c)} {v}', *(f'{a} {b} {x}' for a, b, x in c), f'{s} {e}'])


bai('icpc25mt-l', 5, 'Đường đi ngắn nhất có thời gian chờ', '''
Minh đạp xe đi học với vận tốc không đổi V mét mỗi giây. Thành phố có N địa điểm và M con đường hai chiều. Giữa hai địa điểm bất kỳ luôn có đường đi.
Mỗi khi đi qua một ngã rẽ, Minh luôn gặp đèn đỏ. Ở địa điểm có 3 con đường gặp nhau thì phải chờ 1 giây, có 4 con đường thì chờ 2 giây, cứ thêm một con đường thì chờ thêm 1 giây. Địa điểm chỉ có 1 hoặc 2 con đường thì không phải chờ. Ở nơi xuất phát và nơi đến cũng không phải chờ.
Hãy tính thời gian ngắn nhất để đi từ địa điểm S tới địa điểm T.
Vào: dòng đầu là N, M và V; M dòng tiếp theo, mỗi dòng gồm hai địa điểm A_i, B_i và độ dài D_i tính bằng mét của một con đường; dòng cuối là S và T, hai địa điểm khác nhau.
Ra: thời gian ngắn nhất tính bằng giây, làm tròn tới 3 chữ số thập phân.
Giới hạn: 2 ≤ N ≤ 1000, N - 1 ≤ M ≤ 3000, 1 ≤ V ≤ 1000, 1 ≤ D_i ≤ 10^6.
''', '''
from heapq import heappop, heappush

n, m, v = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    a, b, d = map(int, input().split())
    ke[a].append((b, d))
    ke[b].append((a, d))
s, t = map(int, input().split())

# Nhân mọi thời gian với v để chỉ phải tính với số nguyên
it = [None] * (n + 1)
hang = [(0, s)]
while it[t] is None:
    tong, u = heappop(hang)
    if it[u] is not None:
        continue
    it[u] = tong
    cho = 0 if u == s else max(0, len(ke[u]) - 2) * v
    for x, d in ke[u]:
        if it[x] is None:
            heappush(hang, (tong + cho + d, x))
print(f'{it[t] / v:.3f}')
''', '''
Bài này là đường đi ngắn nhất, dùng thuật toán Dijkstra. Điểm khác là có thêm thời gian chờ ở các địa điểm.
Thời gian chờ ở u chỉ phụ thuộc vào số con đường gặp nhau ở u. Khi rời khỏi u để đi tiếp thì cộng thêm thời gian chờ này, trừ khi u là nơi xuất phát.
Nơi đến không bị tính thời gian chờ, vì ta dừng ngay khi tới T chứ không rời đi.
Chia độ dài cho V có thể cho số lẻ, cộng nhiều lần thì sai số tăng dần. Hãy nhân mọi thời gian với V để chỉ tính với số nguyên, tới lúc in mới chia cho V.
''', ['4 5 2\n1 2 5\n2 3 4\n3 4 3\n1 3 9\n2 4 9\n1 4', '3 2 7\n2 1 10\n3 1 6\n3 2'], _den_do, _den_do2,
    an=[('2 1 3\n1 2 10\n2 1', 'Chỉ có một con đường.'), ('5 6 1\n1 2 2\n2 5 2\n2 3 9\n2 4 9\n1 3 3\n3 5 3\n1 5', 'Đường ngắn hơn nhưng phải chờ lâu hơn.')],
    lon=[(_den_do(random.Random(3), 1000, 3000, 997, 10 ** 6), 'N và M lớn nhất.'), (_den_do(random.Random(4), 1000, 999, 1000, 10 ** 6), 'V lớn nhất, chỉ có một đường đi.'), ('3 3 1\n1 2 1000000\n2 3 1\n1 3 1000000\n1 2', 'Đường dài nhất và ngắn nhất.')],
    ten={'D_i': '[x[2] for x in dong[1:-1]]'}, ngoai=('A_i', 'B_i'))


def _tau2(t):
    d = dong(t)[1:]
    *mo, a, b = d

    def kc(u, v):
        return abs(u[0] - v[0]) + abs(u[1] - v[1])

    def dau(dao, duong):
        return sum(i * kc(u, v) for i, (u, v) in enumerate(zip([dao, *duong], [*duong, dao])))
    return min(dau(a, p[:i]) + dau(b, p[i:]) for p in permutations(mo) for i in range(len(mo) + 1))


def _tau(r, n=None, lon=6):
    n = n or r.randint(1, 5)
    d = r.sample([(x, y) for x in range(-lon, lon + 1) for y in range(-lon, lon + 1)], n + 2) if lon < 50 else [(r.randint(-lon, lon), r.randint(-lon, lon)) for _ in range(n + 2)]
    return '\n'.join([str(n), *(f'{x} {y}' for x, y in d)])


bai('icpc25mt-m', 5, 'Quy hoạch động trên tập con', '''
Trên biển có N mỏ khoáng sản, mỗi mỏ có đúng 1 tấn khoáng sản, và hai hòn đảo A, B. Mỗi đảo có một con tàu. Mỗi tàu rời đảo của mình nhiều nhất một lần, đi qua một số mỏ theo thứ tự tùy ý, lấy hết khoáng sản ở đó rồi quay về đảo của mình.
Khi đi từ điểm (x1, y1) tới điểm (x2, y2), tàu tốn lượng nhiên liệu bằng số tấn khoáng sản đang chở nhân với |x1 - x2| + |y1 - y2|. Lúc rời đảo, tàu chưa chở gì nên chặng đầu tiên không tốn nhiên liệu.
Hãy chia N mỏ cho hai tàu và chọn thứ tự đi để lấy hết khoáng sản với tổng lượng nhiên liệu ít nhất. Có thể có một tàu không phải đi.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng là tọa độ của một mỏ; hai dòng cuối là tọa độ của đảo A và đảo B.
Ra: tổng lượng nhiên liệu ít nhất.
Giới hạn: 1 ≤ N ≤ 9, mọi tọa độ từ -1000 đến 1000, các điểm đều khác nhau.
''', '''
VO_CUC = 10 ** 9
n = int(input())
mo = [tuple(map(int, input().split())) for _ in range(n)]
dao = [tuple(map(int, input().split())) for _ in range(2)]

def kc(u, v):
    return abs(u[0] - v[0]) + abs(u[1] - v[1])

# it[tap][i]: ít nhiên liệu nhất để lấy hết các mỏ trong tap, mỏ lấy cuối cùng là i
it = [[VO_CUC] * n for _ in range(2 ** n)]
# ve[tap][k]: ít nhiên liệu nhất nếu tàu của đảo k lấy các mỏ trong tap rồi về đảo
ve = [[0, 0]] + [None] * (2 ** n - 1)
for i in range(n):
    it[1 << i][i] = 0
for tap in range(1, 2 ** n):
    cho = tap.bit_count()
    trong = [i for i in range(n) if tap >> i & 1]
    for i in trong:
        for j in range(n):
            if not tap >> j & 1:
                moi = it[tap][i] + cho * kc(mo[i], mo[j])
                it[tap | 1 << j][j] = min(it[tap | 1 << j][j], moi)
    ve[tap] = [min(it[tap][i] + cho * kc(mo[i], d) for i in trong) for d in dao]

print(min(ve[tap][0] + ve[-1 - tap][1] for tap in range(2 ** n)))
''', '''
Thử mọi thứ tự đi của mọi cách chia thì quá nhiều. Nhưng khi tàu đã lấy xong một nhóm mỏ, các chặng sau chỉ phụ thuộc vào nhóm mỏ đó và vị trí hiện tại, không phụ thuộc vào thứ tự đã đi.
Gọi it[tap][i] là lượng nhiên liệu ít nhất để lấy hết các mỏ trong tập tap, kết thúc ở mỏ i. Đi tiếp tới mỏ j thì tốn thêm số mỏ trong tap nhân với khoảng cách từ i tới j.
Chặng rời đảo không tốn nhiên liệu, nên bảng này dùng chung cho cả hai tàu. Chỉ có chặng quay về là khác nhau.
Cuối cùng, với mỗi tập giao cho tàu A, phần còn lại giao cho tàu B, chọn tổng nhỏ nhất. Bảng có 2 mũ N x N ô, mỗi ô thử N bước đi tiếp.
''', ['3\n2 1\n5 5\n1 4\n0 0\n6 6', '2\n0 3\n0 5\n0 0\n9 9'], _tau, _tau2,
    an=[('1\n3 3\n0 0\n3 4', 'Chỉ có một mỏ.'), ('3\n-1 0\n1 0\n0 1\n0 0\n5 5', 'Tàu B không phải đi.')],
    lon=[(_tau(random.Random(3), 9, 1000), 'N lớn nhất.'), ('2\n1000 1000\n-1000 -1000\n1000 -1000\n-1000 1000', 'Tọa độ lớn nhất và nhỏ nhất.')],
    ten={'mọi tọa độ': '[y for x in dong[1:] for y in x]'}, ngoai=('x1', 'x2', 'y1', 'y2'))
