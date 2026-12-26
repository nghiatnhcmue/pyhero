"""Tin học trẻ Hà Nội 2021-2022, vòng chung kết, bảng B. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import I, bai, bo_de, dong

bo_de('tht22hnckb', 'Tin học trẻ 2022 Hà Nội, vòng chung kết, bảng B', 'tre', 2022, 90, [('Cặp số chẵn', 100), ('Phần thưởng', 100), ('Vị trí quan trọng', 100)])


bai('tht22hnckb-a', 4, 'Đếm bằng công thức, đếm phần bù', '''
Cho số N. Hãy đếm số cặp số nguyên (a, b) thỏa 1 ≤ a ≤ b ≤ N và tích a × b là số chẵn.
Vào: một dòng là số N.
Ra: số lượng cặp số.
Giới hạn: 1 ≤ N ≤ 10^9.
''', '''
n = int(input())
le = (n + 1) // 2
tat_ca = n * (n + 1) // 2
tich_le = le * (le + 1) // 2
print(tat_ca - tich_le)
''', '''
Tích hai số là số lẻ chỉ khi cả hai số đều lẻ. Đếm các cặp có tích lẻ dễ hơn nhiều so với đếm các cặp có tích chẵn.
Số cặp a ≤ b chọn từ N số: có N cặp có hai số bằng nhau và N × (N - 1) : 2 cặp có hai số khác nhau, tổng cộng là N × (N + 1) : 2.
Từ 1 tới N có (N + 1) // 2 số lẻ. Số cặp có tích lẻ cũng tính bằng công thức trên với số lượng số lẻ này.
Lấy tổng số cặp trừ đi số cặp có tích lẻ thì được đáp án.
''', ['3', '4'], lambda r: str(r.randint(1, 40)), lambda t: sum(a * b % 2 == 0 for b in range(1, int(t) + 1) for a in range(1, b + 1)),
    an=[('1', 'Không có cặp nào.')],
    lon=[('1000000000', 'Số lớn nhất.'), ('999999999', 'Số lẻ rất lớn.')], ngoai=('a', 'b'))


# ---------------------------------------------------------------- Phần thưởng
BUOC = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]


def _pt(r):
    n = r.randint(1, 5)
    o = [(x, y) for x in range(1, n + 1) for y in range(1, n + 1)]
    k = r.randint(1, max(1, min(6, n * n - 1)))
    if n == 1:
        n, o = 2, [(1, 1), (2, 1)]
        k = 1
    return '\n'.join([f'{n} {k}', *(f'{x} {y} {r.randint(1, 9)}' for x, y in r.sample(o, k))])


def _pt2(t):
    (n, _), *thuong = dong(t)
    co = {(x, y): v for x, y, v in thuong}
    return max(sum(v for (x, y), v in co.items() if {abs(x - u), abs(y - w)} == {1, 2}) for u in range(1, n + 1) for w in range(1, n + 1) if (u, w) not in co)


bai('tht22hnckb-b', 5, 'Đảo ngược cách đếm, gom bằng từ điển', '''
Bàn cờ vuông gồm N hàng và N cột. Có K ô khác nhau chứa tiền thưởng, ô thứ i ở hàng X_i, cột Y_i có V_i đồng.
Bạn đặt một quân mã vào một ô không có tiền thưởng. Quân mã ăn được mọi ô cách nó một nước đi: hai ô theo một hướng rồi một ô theo hướng vuông góc. Bạn nhận tổng tiền thưởng của các ô mà quân mã ăn được.
Tính số tiền nhiều nhất có thể nhận.
Vào: dòng đầu là N và K; K dòng tiếp theo, mỗi dòng gồm ba số X_i Y_i V_i. Bàn cờ luôn còn ít nhất một ô không có tiền thưởng.
Ra: số tiền nhiều nhất.
Giới hạn: 2 ≤ N ≤ 10^9, 1 ≤ K ≤ 10000, 1 ≤ X_i, Y_i ≤ N, 1 ≤ V_i ≤ 10^9.
''', '''
import sys

BUOC = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]

doc = sys.stdin.readline
n, k = map(int, doc().split())
co_thuong = set()
# tien[ô]: tổng tiền nhận được nếu đặt quân mã ở ô đó
tien = {}
for _ in range(k):
    x, y, v = map(int, doc().split())
    co_thuong.add((x, y))
    for a, b in BUOC:
        o = (x + a, y + b)
        tien[o] = tien.get(o, 0) + v
nhieu = 0
for (x, y), v in tien.items():
    if v > nhieu and 1 <= x <= n and 1 <= y <= n and (x, y) not in co_thuong:
        nhieu = v
print(nhieu)
''', '''
Bàn cờ quá lớn nên không thể thử đặt quân mã vào từng ô. Nhưng chỉ có tối đa 10000 ô có tiền thưởng.
Hãy nghĩ ngược lại: từ một ô có tiền thưởng, quân mã phải đứng ở đâu mới ăn được nó? Chỉ có 8 ô như vậy, chính là các ô cách nó một nước đi của quân mã.
Với mỗi ô có tiền thưởng, cộng số tiền vào cả 8 ô đó. Dùng từ điển với khóa là vị trí ô để gom các số tiền cùng một ô.
Cuối cùng duyệt từ điển, bỏ các ô nằm ngoài bàn cờ và các ô có tiền thưởng, rồi lấy số lớn nhất. Nếu không ô nào dùng được thì đáp án là 0.
''', ['4 3\n1 1 5\n3 1 2\n1 4 7', '3 1\n2 2 9', '5 4\n1 2 3\n2 3 8\n4 3 1\n5 2 6'], _pt, _pt2,
    an=[('2 1\n1 1 1', 'Bàn cờ nhỏ nhất, quân mã không ăn được ô nào.'), ('3 2\n1 1 4\n2 3 6', 'Hai ô thưởng cách nhau một nước đi, không được đứng lên ô thưởng.')],
    lon=[(['1000000000 10000\n', I(3, 10000, 1, 100000, [1, 1000000000], [1, 1000000000])], 'Các ô thưởng nằm rải rác.'), (['1000000000 10000\n', I(4, 9999, 1, 1, [1, 3], [1, 1000000000]), '\n1000000000 1000000000 1000000000'], 'Các ô thưởng nằm sát nhau trên ba cột.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]', 'V': '[x[2] for x in dong[1:]]'})


# ---------------------------------------------------------------- Vị trí quan trọng
def _vt(r):
    m, n = r.randint(1, 6), r.randint(1, 6)
    o = [(x, y) for x in range(1, m + 1) for y in range(1, n + 1)]
    k = r.randint(1, min(7, len(o)))
    return '\n'.join([f'{m} {n} {k}', *(f'{x} {y}' for x, y in r.sample(o, k))])


def _nhieu(o):
    f = {}
    for x, y in sorted(o):
        f[x, y] = 1 + max((v for (a, b), v in f.items() if a <= x and b <= y), default=0)
    return max(f.values(), default=0)


def _vt2(t):
    _, *o = dong(t)
    return sum(_nhieu([x for x in o if x != bo]) < _nhieu(o) for bo in o)


bai('tht22hnckb-c', 5, 'Dãy con không giảm dài nhất từ hai phía', '''
Khu vui chơi là bảng gồm M hàng và N cột, có K ô khác nhau đặt quà. Bạn An đi từ ô góc trên bên trái tới ô góc dưới bên phải, mỗi bước sang phải một ô hoặc xuống dưới một ô, và nhặt quà ở mọi ô đi qua. An luôn chọn đường đi nhặt được nhiều quà nhất.
Một ô có quà được gọi là quan trọng nếu bỏ phần quà ở ô đó đi thì số quà nhiều nhất An nhặt được bị giảm.
Hãy đếm số ô quan trọng.
Vào: dòng đầu là M, N, K; K dòng tiếp theo, mỗi dòng gồm hai số là hàng và cột của một ô có quà.
Ra: số ô quan trọng.
Giới hạn: 1 ≤ M, N ≤ 10^9, 1 ≤ K ≤ 20000.
''', '''
import sys
from bisect import bisect_right


def dai_nhat(day):
    """Với mỗi vị trí, độ dài lớn nhất của dãy con không giảm kết thúc tại đó."""
    cuoi = []
    ra = []
    for x in day:
        i = bisect_right(cuoi, x)
        if i == len(cuoi):
            cuoi.append(x)
        else:
            cuoi[i] = x
        ra.append(i + 1)
    return ra


doc = sys.stdin.readline
m, n, k = map(int, doc().split())
o = sorted(tuple(map(int, doc().split())) for _ in range(k))
cot = [y for _, y in o]
# truoc[i]: số quà nhiều nhất từ đầu tới ô i. sau[i]: số quà nhiều nhất từ ô i tới cuối
truoc = dai_nhat(cot)
sau = dai_nhat([-y for y in reversed(cot)])[::-1]
nhieu = max(truoc)
# dem[d]: có bao nhiêu ô có thể là món quà thứ d trên một đường đi tốt nhất
dem = [0] * (nhieu + 1)
for a, b in zip(truoc, sau):
    if a + b - 1 == nhieu:
        dem[a] += 1
print(dem.count(1))
''', '''
An đi được từ ô này tới ô kia khi hàng không giảm và cột không giảm. Sắp xếp các ô có quà theo hàng rồi theo cột. Khi đó số quà nhiều nhất chính là độ dài của dãy con không giảm dài nhất của các số cột.
Gọi F_i là số quà nhiều nhất nhặt được khi món cuối cùng ở ô i, và G_i là số quà nhiều nhất khi món đầu tiên ở ô i. Tính G giống hệt F nhưng đi ngược từ cuối về đầu.
Gọi L là số quà nhiều nhất. Ô i nằm trên một đường đi tốt nhất nào đó khi F_i + G_i - 1 = L, và lúc này nó luôn là món quà thứ F_i của đường đi.
Nếu chỉ có một ô có thể là món quà thứ d thì mọi đường đi tốt nhất đều phải qua ô đó, nên ô đó quan trọng. Nếu có từ hai ô trở lên thì bỏ một ô vẫn còn đường khác. Vì vậy chỉ cần đếm số thứ tự d có đúng một ô.
''', ['4 4 5\n1 2\n2 1\n2 3\n3 3\n4 4', '3 3 2\n1 3\n3 1'], _vt, _vt2,
    an=[('1 1 1\n1 1', 'Chỉ có một ô.'), ('2 2 4\n1 1\n1 2\n2 1\n2 2', 'Có hai đường đi tốt như nhau.')],
    lon=[(['1000000000 1000000000 20000\n', I(3, 20000, 1, 50000, [1, 1000000000])], 'K lớn nhất, các ô nằm rải rác.'), (['20000 1 20000\n', I(4, 20000, 1, 1, [1, 1])], 'Mọi ô nằm trên một cột.'), (['20000 3 20000\n', I(6, 20000, 1, 1, [1, 3])], 'Mỗi hàng có một ô, chỉ có ba cột.')],
    ten={'M': 'dong[0][0]', 'N': 'dong[0][1]'}, ngoai=('F', 'G', 'L', 'd', 'i'))
