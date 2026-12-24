"""Tin học trẻ Hà Nội 2020-2021, vòng chung kết, bảng B. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import R, X, bai, bo_de, dong

bo_de('tht21hnckb', 'Tin học trẻ 2021 Hà Nội, vòng chung kết, bảng B', 'tre', 2021, 60, [('Ghép hình', 100), ('Robot tặng quà', 100)])


# ---------------------------------------------------------------- Ghép hình
def _gh(r):
    if r.random() < .3:
        return '\n'.join(f'{r.randint(1, 4)} {r.randint(1, 4)}' for _ in range(3))
    a, b, c, d = (r.randint(1, 3) for _ in range(4))
    hinh = r.choice([[(a, b), (c, b), (d, b)], [(a, b), (a, c), (d, b + c)]])
    r.shuffle(hinh)
    return '\n'.join(f'{x} {y}' if r.random() < .5 else f'{y} {x}' for x, y in hinh)


def _gh2(t):
    hinh = dong(t)
    dt = sum(x * y for x, y in hinh)

    def xep(o, con, w, h):
        if not con:
            return not o
        x, y = min(o)
        for i, (a, b) in enumerate(con):
            for p, q in ((a, b), (b, a)):
                m = {(x + u, y + v) for u in range(p) for v in range(q)}
                if m <= o and xep(o - m, con[:i] + con[i + 1:], w, h):
                    return True
        return False
    tot = -1
    for w in range(1, dt + 1):
        h = dt // w
        if w * h == dt and xep({(u, v) for u in range(w) for v in range(h)}, hinh, w, h):
            cheo = 0
            while (cheo + 1) ** 2 <= w * w + h * h:
                cheo += 1
            tot = max(tot, cheo)
    return tot


bai('tht21hnckb-a', 5, 'Thử mọi cách xếp', '''
Bạn Nam có ba tấm gỗ hình chữ nhật. Nam muốn ghép cả ba tấm thành một hình chữ nhật lớn, các tấm được xoay ngang hoặc dọc, không chồng lên nhau và không để hở chỗ nào.
Trong các hình chữ nhật lớn ghép được, hãy tìm hình có đường chéo dài nhất và in phần nguyên độ dài đường chéo đó. Nếu không ghép được thì in -1.
Đường chéo của hình chữ nhật có hai cạnh A và B dài bằng căn bậc hai của A × A + B × B.
Vào: ba dòng, mỗi dòng gồm hai số W H là hai cạnh của một tấm gỗ.
Ra: phần nguyên độ dài đường chéo lớn nhất, hoặc -1.
Giới hạn: 1 ≤ W, H ≤ 10^9.
''', '''
from itertools import permutations, product
from math import isqrt

tam = []
for _ in range(3):
    w, h = map(int, input().split())
    tam.append((w, h))
tot = -1
for thu_tu in permutations(tam):
    for xoay in product([1, -1], repeat=3):
        # Mỗi tấm sau khi xoay: rộng, cao
        (r1, c1), (r2, c2), (r3, c3) = [t[::x] for t, x in zip(thu_tu, xoay)]
        # Cách 1: ba tấm cao bằng nhau đứng thành một hàng
        if c1 == c2 == c3:
            tot = max(tot, isqrt((r1 + r2 + r3) ** 2 + c1 ** 2))
        # Cách 2: hai tấm rộng bằng nhau chồng lên nhau, đứng cạnh tấm thứ ba
        if r1 == r2 and c1 + c2 == c3:
            tot = max(tot, isqrt((r1 + r3) ** 2 + c3 ** 2))
print(tot)
''', '''
Ba tấm gỗ ghép kín một hình chữ nhật thì chỉ có hai kiểu: ba tấm đứng cạnh nhau thành một hàng, hoặc hai tấm chồng lên nhau rồi đứng cạnh tấm còn lại.
Kiểu thứ nhất cần ba tấm cao bằng nhau. Kiểu thứ hai cần hai tấm chồng nhau rộng bằng nhau và tổng chiều cao của chúng bằng chiều cao tấm thứ ba.
Chưa biết tấm nào đứng ở đâu và xoay thế nào, nên hãy thử hết: 6 thứ tự và 8 cách xoay, chỉ có 48 trường hợp.
Cạnh có thể rất dài nên bình phương có tới 19 chữ số. Dùng isqrt để lấy phần nguyên của căn bậc hai một cách chính xác.
''', ['2 3\n3 4\n1 3', '4 1\n2 3\n2 4', '1 2\n3 4\n5 6'], _gh, _gh2,
    an=[('1 1\n1 1\n1 1', 'Ba tấm vuông nhỏ nhất.'), ('2 1\n1 2\n2 2', 'Có nhiều cách ghép, chọn hình dài nhất.')],
    lon=[('1000000000 1000000000\n1000000000 1000000000\n1000000000 1000000000', 'Ba tấm vuông lớn nhất.'), ('999999999 1\n1 1000000000\n1000000000 1000000000', 'Hai tấm nhỏ không vừa với tấm lớn.')])


# ---------------------------------------------------------------- Robot tặng quà
def _rb(r):
    n = r.randint(1, 8)
    return f"{n}\n{' '.join(str(r.randint(-30, 30)) for _ in range(n))}"


def _rb2(t):
    a = dong(t)[1]
    return max(sum(any(x == d * k for k in range(-15, 16)) for x in a) for d in range(2, 31))


bai('tht21hnckb-b', 5, 'Đếm bội của từng số', '''
Trên một con đường thẳng có N bạn nhỏ đứng ở các điểm có tọa độ A_1, A_2, ..., A_N. Nhiều bạn có thể đứng cùng một điểm. Robot đứng ở điểm 0 và mang theo quà.
Trước khi đi, bạn đặt cho robot một độ dài bước nhảy là số nguyên lớn hơn 1. Từ đó, mỗi lần nhảy robot tiến hoặc lùi đúng độ dài này. Robot nhảy bao nhiêu lần cũng được và tặng quà cho mọi bạn đứng ở những điểm nó dừng chân, kể cả điểm 0.
Hãy chọn độ dài bước nhảy để nhiều bạn được tặng quà nhất. In số bạn được tặng quà.
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: số bạn được tặng quà nhiều nhất.
Giới hạn: 1 ≤ N ≤ 50000, -10^5 ≤ A_i ≤ 10^5.
''', '''
n = int(input())
a = list(map(int, input().split()))
xa = max(abs(x) for x in a)
# ban[x]: số bạn cách điểm 0 đúng x đơn vị
ban = [0] * (xa + 1)
for x in a:
    ban[abs(x)] += 1
nhieu = 0
for d in range(2, xa + 1):
    nhieu = max(nhieu, sum(ban[d::d]))
print(ban[0] + nhieu)
''', '''
Với bước nhảy d, robot dừng được ở các điểm 0, d, 2d, 3d và các điểm đối xứng phía bên kia. Vậy bạn đứng ở điểm x được tặng quà đúng khi x chia hết cho d.
Các bạn ở điểm 0 luôn được tặng quà. Hai điểm x và -x như nhau, nên chỉ cần quan tâm khoảng cách tới điểm 0.
Đếm trước số bạn ở từng khoảng cách. Với mỗi d, cộng số bạn ở các khoảng cách d, 2d, 3d và cứ thế.
Số d càng lớn thì càng ít bội không vượt quá 100000, nên tổng số phép cộng chỉ hơn một triệu. Có thể tính nhanh hơn nữa bằng cách chỉ thử các số nguyên tố, vì bội của 6 thì cũng là bội của 2.
''', ['6\n-6 4 9 0 15 7', '3\n5 -5 5'], _rb, _rb2,
    an=[('1\n1', 'Không bước nhảy nào tới được điểm 1.'), ('2\n0 0', 'Mọi bạn đều đứng ở điểm 0.')],
    lon=[('3\n99991 -99991 100000', 'Bước nhảy là một số nguyên tố lớn.'), (['50000\n-100000 100000 ', R(3, 49998, -100000, 100000)], 'N lớn nhất.'), (['50000\n', X(50000, '-99999', ' ')], 'Mọi bạn đứng cùng một điểm.')],
    ngoai=('d', 'x'))
