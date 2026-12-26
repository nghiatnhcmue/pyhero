"""VOI 2025, ngày 1."""
from itertools import combinations

from kit import L, R, T, X, bai, dong


# ---------------------------------------------------------------- Người giao hàng
def _gh(r):
    n, k = r.randint(2, 7), r.randint(1, 7)
    viec, o = [], 1
    for _ in range(k):
        u = o if r.random() < 0.6 else r.randint(1, n)
        v = r.choice([x for x in range(1, n + 1) if x != u])
        viec.append(f'{u} {v}')
        if r.random() < 0.8:
            o = v
    return '\n'.join([f'{n} {k}', ' '.join(str(r.randint(1, 9)) for _ in range(n)), *(f'{r.randint(1, i - 1)} {i}' for i in range(2, n + 1)), *viec])


def _gh2(t):
    (n, k), w, *d = dong(t)

    def lon(a, b, truoc=0):
        if a == b:
            return w[a - 1]
        for x, y in d[:n - 1]:
            for x, y in ((x, y), (y, x)):
                if x == a and y != truoc:
                    z = lon(y, b, a)
                    if z:
                        return max(z, w[a - 1])
        return 0
    viec = [(u, v, lon(u, v)) for u, v in d[n - 1:]]
    tot = 0
    for m in range(1 << k):
        o, tien = 1, 0
        for i, (u, v, c) in enumerate(viec):
            if m >> i & 1:
                if u != o:
                    break
                o, tien = v, tien + c
        else:
            tot = max(tot, tien)
    return tot


bai('voi25n1-a', 4, 'Quy hoạch động theo vị trí, đường đi trên cây', '''
Có N hòn đảo nối với nhau bằng N - 1 cây cầu, giữa hai đảo bất kỳ có đúng một cách đi. Đảo thứ i ghi một số W_i. Người giao hàng đang ở đảo 1.
Có K đơn hàng xuất hiện lần lượt, đơn thứ i cần chở hàng từ đảo U_i tới đảo V_i. Khi một đơn xuất hiện, người giao hàng chỉ nhận được nếu đang đứng đúng ở đảo U_i. Người đó cũng có thể bỏ qua đơn này.
Nhận đơn thì đi thẳng tới V_i, nhận tiền công bằng số lớn nhất trong các số ghi ở những đảo trên đường đi, kể cả U_i và V_i, rồi đứng ở V_i chờ đơn tiếp theo. Ngoài việc giao hàng, người đó không tự đi đâu cả.
Tìm tổng tiền công lớn nhất.
Vào: dòng đầu là N và K; dòng hai gồm N số W_i; N - 1 dòng tiếp theo, mỗi dòng là hai đảo có cầu nối; K dòng cuối, mỗi dòng gồm hai số U_i V_i.
Ra: tổng tiền công lớn nhất.
Giới hạn: 2 ≤ N ≤ 1000, 1 ≤ K ≤ 1000, 1 ≤ W_i ≤ 10^9, U_i khác V_i.
''', '''
import sys

CHUA_TOI = -1


def tien_cong(u, v):
    """Số lớn nhất trên đường đi từ đảo u tới đảo v."""
    lon = max(w[u], w[v])
    while u != v:
        # Đảo nào ở sâu hơn thì đi lên một bước
        if sau[u] < sau[v]:
            u, v = v, u
        u = cha[u]
        lon = max(lon, w[u])
    return lon


doc = sys.stdin.readline
n, k = map(int, doc().split())
w = [0] + list(map(int, doc().split()))
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    x, y = map(int, doc().split())
    ke[x].append(y)
    ke[y].append(x)
cha = [0] * (n + 1)
sau = [0] * (n + 1)
thu_tu = [1]
for x in thu_tu:
    for y in ke[x]:
        if y != cha[x]:
            cha[y] = x
            sau[y] = sau[x] + 1
            thu_tu.append(y)
# tot[x]: tổng tiền lớn nhất khi đang đứng ở đảo x
tot = [CHUA_TOI] * (n + 1)
tot[1] = 0
for _ in range(k):
    u, v = map(int, doc().split())
    if tot[u] != CHUA_TOI:
        tot[v] = max(tot[v], tot[u] + tien_cong(u, v))
print(max(tot))
''', '''
Không thể thử hết mọi cách nhận hay bỏ qua các đơn. Hãy nghĩ xem sau mỗi đơn hàng cần nhớ điều gì.
Chỉ cần nhớ: với mỗi đảo x, tổng tiền lớn nhất có được nếu hiện đang đứng ở x. Lúc đầu chỉ có đảo 1 với 0 đồng.
Khi đơn từ U tới V xuất hiện, nếu có cách đứng ở U thì cập nhật cho V bằng số lớn hơn giữa giá trị cũ của V và giá trị của U cộng tiền công. Các đảo khác giữ nguyên.
Để tính tiền công, treo cây lên đảo 1 và lưu đảo ngay phía trên cùng độ sâu của mỗi đảo. Từ hai đầu đường đi, cho đảo ở sâu hơn đi lên dần tới khi gặp nhau, vừa đi vừa ghi nhận số lớn nhất.
''', ['4 4\n3 1 5 2\n1 2\n2 3\n2 4\n1 4\n4 3\n1 3\n3 1', '2 2\n4 6\n1 2\n2 1\n2 1'], _gh, _gh2,
    an=[('2 1\n1000000000 1\n1 2\n1 2', 'Chỉ có một đơn hàng.'), ('5 3\n1 2 3 4 5\n1 2\n2 3\n3 4\n4 5\n1 2\n1 5\n5 1', 'Nên bỏ qua đơn đầu tiên.')],
    lon=[(['1000 1000\n', R(3, 1000, 1, 1000000000), '\n', T(4, 1000, 1), '\n', X(500, '1 1000\n1000 1', '\n')], 'N và K lớn nhất, các đảo nối thành một hàng.'),
         (['1000 1000\n', R(5, 1000, 1, 1000), '\n', T(6, 1000, 0), '\n1 6\n', L(7, 999, [1, 4], [5, 8])], 'Có nhiều đơn hàng nối tiếp nhau.')],
    ten={'W': 'dong[1]'})


# ---------------------------------------------------------------- Lập trình Robot AI
def _rb(r):
    n = r.randint(1, 9)
    moc = sorted(r.sample(range(n + 1), 2 * r.randint(1, max(1, (n + 1) // 4))))
    chan = [f'{a} {b}' for a, b in zip(moc[::2], moc[1::2])]
    r.shuffle(chan)
    return '\n'.join([f'{n} {len(chan)}', *chan])


def _rb2(t):
    (n, _), *chan = dong(t)

    def thay(u):
        # Các ô sàn dài một nửa đơn vị, xét điểm giữa. Tọa độ nhân 4 để là số nguyên
        ra = set()
        for o in range(-4 * n - 4, 8 * n + 4):
            m = (4 * u + 2 * o + 1) / 8
            if 0 < m < n and not any(a <= m <= b for a, b in chan):
                ra.add(o)
        return ra
    nhin = [thay(u) for u in range(n + 1)]
    return max(len(a | b) for a, b in combinations(nhin, 2)) // 2


bai('voi25n1-b', 5, 'Hình học, hàm tuyến tính từng đoạn', '''
Trong một phòng thử nghiệm nhìn ngang, sàn nhà là đường thẳng y = 0. Ở độ cao y = 1 có một bức vách ngang dài vô tận, chỉ để hở một ô cửa từ x = 0 tới x = N. Trong ô cửa này lại có K tấm chắn, tấm thứ i che từ x = A_i tới x = B_i. Các tấm chắn không chồng lên nhau.
Robot được đặt ở độ cao y = 2, tại một điểm có hoành độ là số nguyên từ 0 tới N. Robot nhìn thấy một điểm trên sàn nếu đoạn thẳng nối robot với điểm đó không bị bức vách hay tấm chắn nào cản.
Đặt hai robot ở hai vị trí khác nhau. Tìm tổng độ dài lớn nhất của phần sàn mà ít nhất một robot nhìn thấy.
Vào: dòng đầu là N và K; K dòng sau, mỗi dòng gồm hai số A_i B_i, không theo thứ tự nào.
Ra: tổng độ dài lớn nhất, luôn là một số nguyên.
Giới hạn: 1 ≤ N ≤ 10^9, 1 ≤ K ≤ 40, 0 ≤ A_i < B_i ≤ N.
''', '''
def phan_chung(d):
    """Độ dài phần sàn mà hai robot cách nhau d cùng nhìn thấy."""
    tong = 0
    j = 0
    for a, b in khe:
        # Bỏ các khe mà sau khi dời vẫn nằm hẳn bên trái khe này
        while khe[j][1] + d <= a:
            j += 1
        for x, y in khe[j:]:
            if x + d >= b:
                break
            tong += min(b, y + d) - max(a, x + d)
    return tong


n, k = map(int, input().split())
chan = sorted(tuple(map(int, input().split())) for _ in range(k))
# Robot ở hoành độ u nhìn qua điểm m trên ô cửa thì thấy điểm 2m - u trên sàn.
# khe: các phần hở của ô cửa, tọa độ đã nhân 2
khe = []
het = 0
for a, b in [*chan, (n, n)]:
    if a > het:
        khe.append((2 * het, 2 * a))
    het = b
# Phần chung thay đổi đều đặn, chỉ đổi hướng khi một đầu khe trùng với một đầu khe đã dời
dau = [x for doan in khe for x in doan]
moc = {1, n} | {y - x for x in dau for y in dau if 1 <= y - x <= n}
mot_robot = sum(b - a for a, b in khe)
print(2 * mot_robot - min(map(phan_chung, moc)))
''', '''
Robot ở hoành độ u nhìn qua điểm có hoành độ m ở độ cao 1 thì thấy điểm có hoành độ 2m - u trên sàn. Vậy phần sàn nhìn thấy có hình dạng giống các khe hở nhưng dài gấp đôi, và dời sang trái u đơn vị.
Độ dài mỗi robot nhìn thấy không phụ thuộc vào chỗ đặt. Muốn tổng lớn nhất thì phần chung của hai robot phải nhỏ nhất, và phần chung này chỉ phụ thuộc vào khoảng cách d giữa hai robot.
N có thể tới 10^9 nên không thử hết mọi d được. Khi d tăng dần, phần chung của từng cặp khe tăng hoặc giảm đều, chỉ đổi hướng khi một đầu khe trùng với một đầu khe đã dời.
Vì vậy giá trị nhỏ nhất đạt được tại một trong các khoảng cách giữa hai đầu khe, hoặc tại d = 1, d = N. Có nhiều nhất vài nghìn giá trị d như vậy.
''', ['5 1\n2 3', '6 2\n4 5\n0 1'], _rb, _rb2,
    an=[('1 1\n0 1', 'Ô cửa bị che kín.'), ('8 2\n2 4\n4 5', 'Hai tấm chắn chạm nhau.')],
    lon=[('\n'.join(['1000000000 40', *(f'{i * 24000000 + i * i * 1001} {i * 24000000 + i * i * 1001 + 9000000 + i * 77777}' for i in range(39, -1, -1))]), 'N và K lớn nhất.'),
         ('\n'.join(['80 40', *(f'{2 * i} {2 * i + 1}' for i in range(40))]), 'Các tấm chắn cách đều nhau.')],
    ten={'A': '[d[0] for d in dong[1:]]', 'B': '[d[1] for d in dong[1:]]'})


# ---------------------------------------------------------------- Số nguyên dương
def _w(x):
    s = [int(c) for c in str(x)]
    if any((a + b) % 5 == 0 for a, b in zip(s, s[1:])):
        return 0
    dem = 0
    for i in range(len(s)):
        z = 0
        for c in s[i:]:
            z ^= c
            dem += z == 0
    return dem


def _so(r):
    a = r.randint(1, 10 ** r.randint(1, 5))
    return f'{a} {a + r.randint(0, r.choice([5, 300]))}'


def _so2(t):
    a, b = map(int, t.split())
    return sum(map(_w, range(a, b + 1)))


bai('voi25n1-c', 5, 'Quy hoạch động theo chữ số, cộng dồn cho cả nhóm', '''
Phép XOR của hai số được tính trên cách viết nhị phân: một bit của kết quả bằng 1 khi hai bit tương ứng khác nhau. Trong Python, phép này viết là x ^ y.
Với một số nguyên dương X, xét các đoạn gồm một hoặc nhiều chữ số liền nhau của X. Đoạn gọi là cân bằng nếu XOR của tất cả các chữ số trong đoạn bằng 0. Ví dụ số 1230 có 3 đoạn cân bằng: 123, 1230 và 0.
Gọi W(X) là số đoạn cân bằng của X. Riêng khi X có hai chữ số liền nhau mà tổng của chúng chia hết cho 5 thì W(X) = 0. Như vậy W(1230) = 0 vì 2 + 3 = 5.
Tính tổng của W(X) với mọi X từ L tới H.
Vào: một dòng gồm hai số L và H.
Ra: tổng cần tính.
Giới hạn: 1 ≤ L ≤ H ≤ 10^18.
''', '''
# Một nhóm số được ghi bằng 18 con số: có bao nhiêu số, tổng các W,
# rồi với mỗi x từ 0 tới 15: có tất cả bao nhiêu đoạn kéo dài tới chữ số cuối và có XOR bằng x
KHONG_CO = [0] * 18
SO_RONG = [1] + [0] * 17


def viet_them(nhom, c):
    """Nhóm mới khi viết thêm chữ số c vào sau mọi số của nhóm."""
    dem = [nhom[2 + (x ^ c)] for x in range(16)]
    dem[c] += nhom[0]
    return [nhom[0], nhom[1] + dem[0], *dem]


def nho_hon(n):
    """Tổng W(X) với mọi số nguyên dương X nhỏ hơn n."""
    chu = list(map(int, str(n)))
    # theo_cuoi[c]: nhóm các số có chữ số cuối là c, viết thêm gì vào sau thì vẫn nhỏ hơn n
    theo_cuoi = [KHONG_CO] * 10
    phan_dau = SO_RONG
    for i, gioi_han in enumerate(chu):
        moi = []
        for c in range(10):
            cac_nhom = [theo_cuoi[d] for d in range(10) if (d + c) % 5 > 0]
            if i > 0 and c > 0:
                cac_nhom.append(SO_RONG)
            if c < gioi_han and (c > 0 if i == 0 else (chu[i - 1] + c) % 5 > 0):
                cac_nhom.append(phan_dau)
            moi.append(viet_them([sum(cot) for cot in zip(*cac_nhom)], c))
        theo_cuoi = moi
        if i > 0 and (chu[i - 1] + gioi_han) % 5 == 0:
            phan_dau = KHONG_CO
        phan_dau = viet_them(phan_dau, gioi_han)
    return sum(nhom[1] for nhom in theo_cuoi)


l, h = map(int, input().split())
print(nho_hon(h + 1) - nho_hon(l))
''', '''
Tính tổng W của các số nhỏ hơn n rồi lấy hiệu. Viết các số từ trái sang phải, từng chữ số một.
Khi viết thêm chữ số c, số đoạn cân bằng tăng thêm đúng bằng số đoạn kết thúc ở c có XOR bằng 0. Để biết con số này, cần nhớ có bao nhiêu đoạn kết thúc ở chữ số ngay trước với từng giá trị XOR. Chữ số lớn nhất là 9 nên XOR chỉ từ 0 tới 15.
Không cần nhớ riêng cho từng số. Gom các số có cùng chữ số cuối thành một nhóm, với mỗi nhóm lưu số lượng, tổng W, và tổng số đoạn theo từng giá trị XOR. Khi viết thêm một chữ số, cả nhóm được cập nhật cùng lúc.
Chỉ được viết c sau d khi d + c không chia hết cho 5. Riêng phần đầu trùng với các chữ số đầu của n thì tách ra một nhóm chỉ có một số, vì chữ số tiếp theo của nó bị giới hạn.
''', ['1 11', '1230 1234'], _so, _so2,
    an=[('1 1', 'Số nhỏ nhất.'), ('100 100', 'Hai chữ số 0 liền nhau có tổng chia hết cho 5.'), ('995 1015', 'Hai đầu có số chữ số khác nhau.')],
    lon=[('1 1000000000000000000', 'L nhỏ nhất, H lớn nhất.'), ('123456789012345678 987654321987654321', 'Hai số có cùng 18 chữ số.'), ('999999999999999999 1000000000000000000', 'L và H đều rất lớn.')],
    ngoai=('X', 'W'))
