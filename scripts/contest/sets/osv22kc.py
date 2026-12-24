"""Olympic Tin học Sinh viên 2022, khối Không chuyên. PyHero viết lại đề, lời giải và test."""
from itertools import permutations

from kit import B, R, X, bai, dong


def _cot2(t):
    _, *h = dong(t)
    n, m = len(h), len(h[0])
    return sum(h[i][j] > min(max(h[i][:j], default=0), max(h[i][j + 1:], default=0), max((h[u][j] for u in range(i)), default=0), max((h[u][j] for u in range(i + 1, n)), default=0)) for i in range(n) for j in range(m))


bai('osv22kc-a', 4, 'Duyệt bảng theo bốn hướng', '''
Một tác phẩm gồm các khối lập phương xếp chồng thành những cột trên lưới N hàng và M cột ô vuông. Ô ở hàng i, cột j có cột gạch cao H_ij khối, H_ij = 0 nghĩa là ô trống.
Người xem đi vòng quanh và nhìn ngang tầm mắt theo bốn hướng: từ trái, từ phải, từ trên, từ dưới. Mỗi tia nhìn đi thẳng dọc theo một hàng hoặc một cột của lưới. Cột gạch được nhìn thấy nếu nó cao hơn mọi cột gạch đứng trước nó theo hướng nhìn.
Hãy đếm số cột gạch nhìn thấy được từ ít nhất một hướng.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm M số H_ij.
Ra: số cột gạch nhìn thấy được.
Giới hạn: 1 ≤ N, M ≤ 200, 0 ≤ H_ij ≤ 10^9.
''', '''
n, m = map(int, input().split())
h = [list(map(int, input().split())) for _ in range(n)]
thay = set()

def nhin(cac_o):
    """Đi qua các ô theo hướng nhìn, ghi lại những cột gạch nhìn thấy."""
    cao = 0
    for i, j in cac_o:
        if h[i][j] > cao:
            cao = h[i][j]
            thay.add((i, j))

for i in range(n):
    hang = [(i, j) for j in range(m)]
    nhin(hang)
    nhin(hang[::-1])
for j in range(m):
    cot = [(i, j) for i in range(n)]
    nhin(cot)
    nhin(cot[::-1])
print(len(thay))
''', '''
Xét một hướng nhìn trước, ví dụ nhìn từ trái sang phải dọc theo một hàng. Đi lần lượt qua các ô và nhớ độ cao lớn nhất đã gặp.
Gặp cột cao hơn hẳn số đang nhớ thì cột đó được nhìn thấy. Bằng nhau thì vẫn bị che. Ô trống cao 0 nên không bao giờ được tính.
Làm như vậy cho cả bốn hướng, tức là mỗi hàng đi hai lượt và mỗi cột đi hai lượt.
Một cột gạch có thể nhìn thấy từ nhiều hướng nhưng chỉ đếm một lần. Đưa vị trí của nó vào một tập hợp, tập hợp tự bỏ phần tử trùng.
''', ['3 4\n5 5 5 5\n5 2 7 5\n5 5 5 5', '3 3\n4 4 4\n4 1 4\n4 4 4', '2 3\n0 0 0\n0 3 0'], lambda r: f"{(n := r.randint(1, 5))} {(m := r.randint(1, 5))}\n" + '\n'.join(' '.join(str(r.randint(0, 5)) for _ in range(m)) for _ in range(n)), _cot2,
    an=[('1 1\n0', 'Chỉ có một ô trống.'), ('1 5\n3 1 2 1 3', 'Chỉ có một hàng.'), ('4 1\n2\n2\n1\n2', 'Chỉ có một cột.')],
    lon=[(['200 200\n', B(3, 200, 200, 0, 1000000000)], 'N và M lớn nhất.'), (['200 200\n', X(200, ' '.join(['1000000000'] * 200), '\n')], 'Các cột cao bằng nhau.'), (['200 200\n', '\n'.join(' '.join(str(min(i, j, 199 - i, 199 - j)) for j in range(200)) for i in range(200))], 'Càng vào giữa càng cao.')])


def _tg(r):
    def hinh():
        while True:
            p = [(r.randint(0, 5), r.randint(0, 5)) for _ in range(4)]
            for q in permutations(p):
                if all((q[(i + 1) % 4][0] - q[i][0]) * (q[(i + 2) % 4][1] - q[(i + 1) % 4][1]) - (q[(i + 1) % 4][1] - q[i][1]) * (q[(i + 2) % 4][0] - q[(i + 1) % 4][0]) < 0 for i in range(4)):
                    return list(q)
    goc = hinh()
    ra = [goc]
    for _ in range(r.randint(1, 4)):
        h = r.choice([goc, goc, goc, hinh()])
        for _ in range(r.randint(0, 3)):
            h = [(y, -x) for x, y in h]
        if r.random() < 0.3:
            h = [(-x, y) for x, y in h][::-1]
        k, a, b = r.randint(0, 3), r.randint(-4, 4), r.randint(-4, 4)
        ra.append([(x + a, y + b) for x, y in h[k:] + h[:k]])
    viet = [' '.join(f'{x} {y}' for x, y in h) for h in ra]
    return '\n'.join([viet[0], str(len(viet) - 1), *viet[1:]])


def _tg2(t):
    goc, _, *ds = dong(t)
    # Dùng số phức: phép xoay là phép nhân với một số có độ dài 1
    def diem(h):
        return [complex(x, y) for x, y in zip(h[::2], h[1::2])]
    p, dem = diem(goc), 0
    for h in ds:
        q = diem(h)
        for k in range(4):
            z = q[k:] + q[:k]
            u, v = p[1] - p[0], z[1] - z[0]
            if abs(abs(u) - abs(v)) < 1e-9 and all(abs((z[i] - z[0]) * u - (p[i] - p[0]) * v) < 1e-6 for i in range(4)):
                dem += 1
                break
    return dem


bai('osv22kc-b', 5, 'Hình học, so sánh hai hình', '''
Cô giáo cắt mẫu một hình tứ giác lồi. Có T bạn cắt theo mẫu rồi dán vào vở, có thể dán lệch chỗ và có thể xoay hình đi. Không bạn nào được lật úp hình.
Bài làm đúng khi hình của bạn ấy dời chỗ và xoay thì trùng khít với hình mẫu. Hãy đếm số bài làm đúng.
Mỗi tứ giác được ghi bằng tọa độ bốn đỉnh, liệt kê theo chiều kim đồng hồ, bắt đầu từ một đỉnh bất kỳ.
Vào: dòng đầu gồm 8 số nguyên X_1, Y_1, X_2, Y_2, X_3, Y_3, X_4, Y_4 là bốn đỉnh của hình mẫu; dòng hai là số T; T dòng tiếp theo, mỗi dòng gồm 8 số nguyên là bốn đỉnh của một bài làm.
Ra: số bài làm đúng.
Giới hạn: 1 ≤ T ≤ 2000. Mọi tọa độ từ -10^6 tới 10^6.
''', '''
def kich_thuoc(so):
    """Bình phương độ dài bốn cạnh và hai đường chéo, tính từ đỉnh đầu tiên."""
    dinh = list(zip(so[::2], so[1::2]))
    cap = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2), (1, 3)]
    return [(dinh[a][0] - dinh[b][0]) ** 2 + (dinh[a][1] - dinh[b][1]) ** 2 for a, b in cap]

mau = kich_thuoc(list(map(int, input().split())))
# Bốn cách bắt đầu từ một đỉnh khác của hình mẫu
cac_kieu = []
for i in range(4):
    canh, cheo = mau[:4], mau[4:]
    cac_kieu.append(canh[i:] + canh[:i] + (cheo[::-1] if i % 2 else cheo))

dem = 0
for _ in range(int(input())):
    if kich_thuoc(list(map(int, input().split()))) in cac_kieu:
        dem += 1
print(dem)
''', '''
Dời chỗ và xoay không làm thay đổi khoảng cách giữa các đỉnh. Hãy so sánh các khoảng cách thay vì so sánh tọa độ.
Bốn cạnh bằng nhau là chưa đủ, ví dụ hình vuông và hình thoi. Thêm hai đường chéo thì tứ giác được xác định hoàn toàn.
Các đỉnh đều liệt kê theo chiều kim đồng hồ nên hình bị lật úp sẽ có thứ tự cạnh ngược lại, không khớp với mẫu.
Bài làm có thể bắt đầu từ đỉnh khác với hình mẫu, nên phải thử đủ bốn cách bắt đầu. Dùng bình phương khoảng cách để chỉ phải so sánh số nguyên.
''', ['0 0 0 2 3 2 3 0\n3\n5 5 5 8 7 8 7 5\n0 0 0 2 2 2 2 0\n4 1 7 1 7 -1 4 -1', '0 0 1 3 4 3 6 0\n2\n6 0 5 -3 2 -3 0 0\n0 0 2 3 5 3 6 0'], _tg, _tg2,
    an=[('0 0 0 5 5 5 5 0\n2\n0 0 3 4 7 1 4 -3\n0 0 3 4 8 4 5 0', 'Hình vuông xoay chéo và hình thoi cùng độ dài cạnh.'), ('0 0 1 3 4 3 6 0\n1\n0 0 2 3 5 3 6 0', 'Hình bị lật úp thì không đúng.')],
    lon=[(['0 0 300 400 900 500 1000 0\n2000\n', X(1000, '10 10 310 410 910 510 1010 10', '\n'), '\n', X(500, '0 0 -400 300 -500 900 0 1000', '\n'), '\n', X(500, '0 0 -400 300 -500 900 0 1001', '\n')], 'T lớn nhất.'), ('-1000000 -1000000 -1000000 1000000 1000000 1000000 1000000 -1000000\n2\n1000000 1000000 1000000 -1000000 -1000000 -1000000 -1000000 1000000\n-1000000 -999999 -1000000 1000000 1000000 1000000 1000000 -1000000', 'Tọa độ lớn nhất.')],
    ten={'T': 'dong[1][0]'}, ngoai=('X', 'Y'))


def _qn2(t):
    (n, _), *thich = dong(t)
    # Ghép cặp bé với quà bằng đường tăng
    cua = {}

    def tim(be, da):
        for q in thich[be]:
            if q not in da:
                da.add(q)
                if q not in cua or tim(cua[q], da):
                    cua[q] = be
                    return True
        return False
    return sum(tim(be, set()) for be in range(len(thich)))


bai('osv22kc-c', 5, 'Các nhóm rời nhau', '''
Ông già Noel có N món quà khác nhau, đánh số từ 1 đến N. Có M bé, bé thứ i thích đúng hai món quà khác nhau là X_i và Y_i.
Mỗi món quà chỉ phát được cho một bé, mỗi bé nhận nhiều nhất một món, và chỉ nhận món mình thích.
Hãy tính số bé nhiều nhất có thể nhận được quà.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm X_i và Y_i.
Ra: số bé nhiều nhất có thể nhận được quà.
Giới hạn: 2 ≤ N ≤ 20000, 1 ≤ M ≤ 20000, 1 ≤ X_i, Y_i ≤ N.
''', '''
n, m = map(int, input().split())
cha = list(range(n + 1))
# con_thua[g]: nhóm quà có đại diện g còn một món chưa có chủ
con_thua = [True] * (n + 1)

def dai_dien(x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x

dem = 0
for _ in range(m):
    x, y = map(dai_dien, map(int, input().split()))
    if con_thua[x] or con_thua[y]:
        dem += 1
        # Khác nhóm thì gộp lại. Nhóm mới chỉ thừa một món khi cả hai nhóm cũ đều thừa
        con_thua[y] = x != y and con_thua[x] and con_thua[y]
        cha[x] = y
print(dem)
''', '''
Coi mỗi món quà là một điểm, mỗi bé là một đường nối hai món mình thích. Các món quà nối với nhau tạo thành từng nhóm rời nhau.
Trong một nhóm có a món quà và b bé thì nhiều nhất phát được cho số bé nhỏ hơn trong hai số a và b. Luôn có cách phát đạt được số đó.
Xét từng bé một. Lúc đầu mỗi món quà là một nhóm riêng, nhóm nào cũng còn thừa một món. Bé tới thì nhận món thừa của một trong hai nhóm, rồi hai nhóm gộp lại.
Hai nhóm đều thừa thì sau khi gộp vẫn thừa một món. Nếu hai món quà vốn cùng một nhóm thì nhóm đó hết món thừa. Để tìm nhanh nhóm của một món quà, mỗi món nhớ một món khác cùng nhóm, đi theo cho tới món đại diện.
''', ['6 6\n1 2\n2 3\n3 1\n1 3\n5 6\n4 5', '4 2\n1 2\n3 4'], lambda r: f"{(n := r.randint(2, 7))} {(m := r.randint(1, 9))}\n" + '\n'.join('{} {}'.format(*r.sample(range(1, n + 1), 2)) for _ in range(m)), _qn2,
    an=[('2 1\n2 1', 'Chỉ có một bé.'), ('2 4\n1 2\n2 1\n1 2\n1 2', 'Nhiều bé cùng thích hai món.'), ('5 5\n1 2\n1 2\n3 4\n4 5\n2 3', 'Nhóm hết quà gộp với nhóm còn thừa.')],
    lon=[(['20000 20000\n', '\n'.join(f'{i % 20000 + 1} {(i * 7919 + 13) % 19999 + 1 if (i * 7919 + 13) % 19999 != i % 20000 else 20000}' for i in range(20000))], 'N và M lớn nhất.'), (['20000 19999\n', '\n'.join(f'{i} {i + 1}' for i in range(1, 20000))], 'Các món quà nối thành một chuỗi dài.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'})


def _pin(r):
    n, m = r.randint(1, 8), r.randint(1, 5)
    ra = [f'{n} {m}', ' '.join(str(r.choice([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 15, 16, 25, 27, 30, 32])) for _ in range(n))]
    return '\n'.join([*ra, *('{} {}'.format(*sorted((r.randint(0, 33), r.randint(0, 33)))) for _ in range(m))])


def _pin2(t):
    _, a, *hoi = dong(t)

    def ly_tuong(x):
        if x < 1:
            return False
        for p in (2, 3, 5):
            y = x
            while y % p == 0:
                y //= p
            if y == 1:
                return True
        return False
    return [sum(ly_tuong(x) and l <= x <= h for x in a) for l, h in hoi]


bai('osv22kc-d', 4, 'Tìm kiếm nhị phân', '''
Số lý tưởng là số viết được thành lũy thừa của 2, hoặc lũy thừa của 3, hoặc lũy thừa của 5. Số 1 cũng là số lý tưởng vì 1 là lũy thừa mũ 0.
Cửa hàng có N viên pin, viên thứ i có mức năng lượng A_i. Có M câu hỏi. Mỗi câu hỏi gồm hai số Lo và Hi, hãy đếm số viên pin có mức năng lượng là số lý tưởng và nằm trong đoạn từ Lo đến Hi.
Vào: dòng đầu là N và M; dòng hai gồm N số A_i; M dòng tiếp theo, mỗi dòng gồm Lo và Hi.
Ra: gồm M dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ M ≤ 500, 0 ≤ A_i ≤ 10^9, 0 ≤ Lo ≤ Hi ≤ 10^9.
''', '''
from bisect import bisect_left, bisect_right

# Mọi số lý tưởng không quá 10^9, chỉ có vài chục số
ly_tuong = set()
for p in (2, 3, 5):
    x = 1
    while x <= 10 ** 9:
        ly_tuong.add(x)
        x *= p

n, m = map(int, input().split())
pin = sorted(x for x in map(int, input().split()) if x in ly_tuong)
for _ in range(m):
    lo, hi = map(int, input().split())
    print(bisect_right(pin, hi) - bisect_left(pin, lo))
''', '''
Lũy thừa tăng rất nhanh nên tới một tỉ chỉ có vài chục số lý tưởng. Hãy lập sẵn tập hợp các số này.
Chỉ giữ lại những viên pin có mức năng lượng nằm trong tập đó, rồi xếp tăng dần.
Với mỗi câu hỏi, số viên nằm trong đoạn bằng số viên không vượt quá Hi trừ đi số viên nhỏ hơn Lo.
Hàm bisect tìm hai vị trí này bằng cách chia đôi danh sách đã xếp, nên không phải duyệt lại cả danh sách cho từng câu hỏi.
''', ['6 3\n8 12 1 27 100 25\n1 8\n10 30\n50 200', '3 1\n6 10 0\n0 1000'], _pin, _pin2,
    an=[('1 1\n1\n1 1', 'Số 1 là số lý tưởng.'), ('4 2\n5 5 5 5\n5 5\n6 9', 'Nhiều viên giống nhau.'), ('3 2\n0 2 3\n0 0\n0 2', 'Số 0 không phải số lý tưởng.')],
    lon=[(['20000 500\n', ' '.join(str([2 ** (i % 30), 3 ** (i % 19), 5 ** (i % 13), i * 49999][i * 7 % 4]) for i in range(20000)), '\n0 1000000000\n', '\n'.join(f'{i * i * 100} {i * i * 1900 + 7}' for i in range(499))], 'N và M lớn nhất.'), (['20000 100\n', R(3, 19998, 0, 1000000000), ' 0 1000000000\n', X(50, '1000000000 1000000000\n0 0', '\n')], 'Rất ít số lý tưởng.')],
    ten={'A': 'dong[1]', 'Lo': '[x[0] for x in dong[2:]]', 'Hi': '[x[1] for x in dong[2:]]'})
