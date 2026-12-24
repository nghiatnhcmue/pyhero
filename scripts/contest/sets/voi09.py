"""VOI 2009."""
from itertools import permutations, product

from kit import L, R, S, T, X, bai, dong, so


# ---------------------------------------------------------------- Trò chơi với băng số
def _bang(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}"


def _bang2(t):
    n, *a = so(t)
    tot = 0
    for chon in product((0, 1), repeat=n):
        lay = [x for x, c in zip(a, chon) if c]
        tot = max(tot, sum(lay[::2]) - sum(lay[1::2]))
    return tot


bai('voi09-a', 4, 'Quy hoạch động hai trạng thái', '''
Một băng giấy có N ô, ô thứ i ghi số nguyên dương A_i. Người chơi chọn một hoặc nhiều ô, các ô không cần đứng cạnh nhau.
Điểm được tính theo các ô đã chọn từ trái sang phải: số ở ô thứ nhất được cộng, số ở ô thứ hai bị trừ, số ở ô thứ ba được cộng, cứ thế luân phiên. Hãy tìm số điểm lớn nhất.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: số điểm lớn nhất.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ 10^4.
''', '''
n = int(input())
a = list(map(int, input().split()))
# cong: điểm lớn nhất khi ô chọn sau cùng được cộng
# tru: điểm lớn nhất khi ô chọn sau cùng bị trừ hoặc chưa chọn ô nào
cong = 0
tru = 0
for x in a:
    cong, tru = max(cong, tru + x), max(tru, cong - x)
print(cong)
''', '''
Khi duyệt tới một ô, ta chỉ cần biết ô chọn trước đó được cộng hay bị trừ.
Giữ hai số: điểm lớn nhất khi ô chọn sau cùng được cộng, và điểm lớn nhất khi ô chọn sau cùng bị trừ (hoặc chưa chọn ô nào).
Tại ô ghi số x: muốn cộng x thì phải đi từ trạng thái trừ, muốn trừ x thì phải đi từ trạng thái cộng, không chọn thì giữ nguyên. Đáp án là trạng thái cộng, vì kết thúc bằng một ô bị trừ thì bỏ ô đó đi sẽ được nhiều điểm hơn.
''', ['5\n4 9 2 4 1', '4\n8 6 5 2'], _bang, _bang2,
    an=[('1\n10000', 'Băng giấy chỉ có một ô.'), ('5\n1 2 3 4 5', 'Các số tăng dần: chỉ nên chọn một ô.')],
    lon=[(['100000\n', R(3, 100000, 1, 10000)], 'N lớn nhất.'), (['100000\n', X(50000, '1 10000', ' ')], 'Số nhỏ và số lớn xen kẽ.')])


# ---------------------------------------------------------------- Nút st - xung yếu
def _nut(r):
    n = r.randint(2, 7)
    dinh = r.sample(range(1, n + 1), n)
    duong = dinh[:r.randint(2, n)]
    canh = [*zip(duong, duong[1:]), *(tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, 7)))]
    r.shuffle(canh)
    return '\n'.join([f'{n} {len(canh)} {duong[0]} {duong[-1]}', *(f'{u} {v}' for u, v in canh)])


def _nut2(t):
    (n, _, s, e), *canh = dong(t)

    def toi(bo):
        co = {s}
        while True:
            them = {v for u, v in canh if u in co and v not in co and v != bo}
            if not them:
                return e in co
            co |= them
    return sum(not toi(x) for x in range(1, n + 1) if x not in (s, e))


bai('voi09-b', 5, 'Loang trên đồ thị có hướng', '''
Mạng có N nút và M kênh truyền một chiều, kênh (u, v) chuyển tin từ nút u sang nút v. Luôn có cách chuyển tin từ nút S tới nút T, có thể phải qua nhiều nút trung gian.
Một nút trung gian là xung yếu nếu mọi cách chuyển tin từ S tới T đều phải đi qua nút đó. Hãy đếm số nút xung yếu.
Vào: dòng đầu gồm bốn số N, M, S, T; M dòng sau, mỗi dòng là u và v của một kênh.
Ra: số nút xung yếu, không tính S và T.
Giới hạn: 2 ≤ N ≤ 10000, 1 ≤ M ≤ 40000. Các nút đánh số từ 1 tới N, S khác T.
''', '''
import sys
from collections import deque

doc = sys.stdin.readline
n, m, s, t = map(int, doc().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, doc().split())
    ke[u].append(v)

# Tìm một đường bất kỳ từ s tới t
truoc = [0] * (n + 1)
truoc[s] = s
hang_doi = deque([s])
while hang_doi:
    u = hang_doi.popleft()
    for v in ke[u]:
        if truoc[v] == 0:
            truoc[v] = u
            hang_doi.append(v)
duong = [t]
while duong[-1] != s:
    duong.append(truoc[duong[-1]])
duong.reverse()
vi_tri = {x: i for i, x in enumerate(duong)}

# Loang lần lượt từ từng nút của đường. xa: vị trí xa nhất trên đường mà ta đã chạm tới
da_qua = [False] * (n + 1)
xa = 0
dem = 0
for i in range(len(duong) - 1):
    if i > 0 and xa == i:
        dem += 1
    ngan = [duong[i]]
    while ngan:
        u = ngan.pop()
        for v in ke[u]:
            if v in vi_tri:
                xa = max(xa, vi_tri[v])
            elif not da_qua[v]:
                da_qua[v] = True
                ngan.append(v)
print(dem)
''', '''
Nút xung yếu phải nằm trên mọi đường từ S tới T. Vậy chỉ cần tìm một đường bất kỳ rồi xét các nút của đường đó.
Nút thứ i trên đường không xung yếu khi có lối đi vòng: từ các nút đứng trước nó, đi qua các nút ngoài đường, tới được một nút đứng sau nó.
Loang lần lượt từ từng nút của đường theo thứ tự, chỉ đi qua các nút ngoài đường và nhớ vị trí xa nhất trên đường đã chạm tới. Trước khi loang từ nút thứ i, nếu vị trí xa nhất đúng bằng i thì nút đó xung yếu. Mỗi nút chỉ được loang một lần nên rất nhanh.
''', ['6 7 1 6\n1 2\n1 3\n2 4\n3 4\n4 5\n5 6\n6 4', '4 4 1 4\n1 2\n2 4\n1 3\n3 4'], _nut, _nut2,
    an=[('2 1 2 1\n2 1', 'S nối thẳng tới T.'), ('5 6 1 5\n1 2\n2 3\n3 4\n4 5\n4 2\n1 3', 'Có lối đi vòng qua nút 2, còn kênh đi ngược không tạo ra lối mới.')],
    lon=[(['10000 40000 1 10000\n', T(3, 10000, 1), '\n', T(4, 10000, 2), '\n', L(5, 20002, [5001, 10000], [1, 5000])], 'Đường từ S tới T rất dài.'),
         (['10000 39996 1 10000\n', T(6, 10000, 1), '\n', T(7, 10000, 3), '\n', T(8, 10000, 9), '\n', T(9, 10000, 5000)], 'Có nhiều lối đi vòng.')],
    ten={'S': 'dong[0][2]', 'T': 'dong[0][3]'})


# ---------------------------------------------------------------- Đường lên Bái Đính
def _ve(r):
    n = r.randint(1, 6)
    top = r.choice(['12', '123', '12345', '123456789'])

    def tao():
        return ''.join(r.choice(top) for _ in range(n))
    c = tao()
    a = ''.join(r.sample(c, n)) if r.random() < 0.5 else tao()
    return f'{n}\n{a}\n{tao()}\n{c}'


def _ve2(t):
    _, a, b, c = t.split()
    tot = [''.join(x) for x in permutations(c)]
    tot = [x for x in tot if x > a and x > b and x[::-1] < a[::-1] and x[::-1] < b[::-1]]
    return min(tot, default=-1)


bai('voi09-c', 5, 'Tham lam từng chữ số, kiểm tra khả năng xếp tiếp', '''
Đường lên núi có hai tấm vé đã bán mang số A và B. Tấm vé thứ ba mang số C đang in nhầm thứ tự chữ số. Cả ba số đều có đúng N chữ số và không có chữ số 0 nào.
Hãy đổi chỗ các chữ số của C để được số X thỏa mãn cùng lúc hai điều kiện:
- X lớn hơn A và lớn hơn B.
- Đọc ngược từ phải sang trái thì X nhỏ hơn A và nhỏ hơn B, trong đó A và B cũng đọc ngược.
Nếu có nhiều số X như vậy thì chọn số nhỏ nhất.
Vào: dòng đầu là N; ba dòng sau lần lượt là A, B, C.
Ra: số X nhỏ nhất, hoặc -1 nếu không có số nào thỏa mãn.
Giới hạn: 1 ≤ N ≤ 1000.
''', '''
n = int(input())
a = input().strip()
b = input().strip()
c = input().strip()
# Các số có cùng số chữ số nên so sánh xâu cũng là so sánh số
can_hon = max(a, b)
can_kem = min(a[::-1], b[::-1])


def dat(x):
    return x > can_hon and x[::-1] < can_kem


# con: các chữ số chưa dùng, xếp từ lớn tới nhỏ
con = ''.join(sorted(c, reverse=True))
if dat(con):
    x = ''
    while con:
        for chu_so in sorted(set(con)):
            bot = con.replace(chu_so, '', 1)
            if dat(x + chu_so + bot):
                x += chu_so
                con = bot
                break
    print(x)
else:
    print(-1)
''', '''
Giả sử đã chọn xong vài chữ số đầu của X. Các chữ số còn lại nên xếp thế nào để dễ thỏa mãn cả hai điều kiện nhất?
Xếp từ lớn tới nhỏ: khi đó X lớn nhất có thể, còn số đọc ngược lại nhỏ nhất có thể. Vì vậy chỉ cần thử đúng một cách xếp này là biết phần đầu đã chọn có dùng được không.
Muốn X nhỏ nhất thì chọn từng chữ số từ trái sang phải, mỗi vị trí thử các chữ số từ nhỏ tới lớn và lấy chữ số đầu tiên mà phần còn lại vẫn xếp được. Nếu ngay từ đầu đã không xếp được thì in -1.
''', ['3\n213\n231\n312', '2\n21\n12\n21'], _ve, _ve2,
    an=[('1\n5\n5\n5', 'Số có một chữ số thì không thể vừa lớn hơn vừa nhỏ hơn.'), ('6\n123321\n122331\n321123', 'Các số có cùng phần đầu.')],
    lon=[(['1000\n', S(3, 1000, '123456789'), '\n', S(4, 1000, '12345678'), '\n', S(5, 1000, '123456789')], 'N lớn nhất, thử mọi cách đổi chỗ không thể xong.'),
         (['1000\n', X(500, '12'), '\n', X(500, '12'), '\n', X(500, '21')], 'Có rất nhiều chữ số giống nhau.')],
    ngoai=('X',))
