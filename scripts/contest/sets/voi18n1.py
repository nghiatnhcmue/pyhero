"""VOI 2018, ngày 1."""
from kit import G, L, Q, X, bai, dong


# ---------------------------------------------------------------- Robot
def _rb(r):
    n = r.randint(1, 5)
    while True:
        g = [[r.choice('..#') for _ in range(n)] for _ in range(n)]
        o = [(i, j) for i in range(n) for j in range(n) if g[i][j] == '.'
             and any(not (0 <= x < n and 0 <= y < n) or g[x][y] == '.' for x, y in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)))]
        if o:
            i, j = r.choice(o)
            return '\n'.join([f'{n} {i + 1} {j + 1} {r.choice([r.randint(0, 9), r.randint(0, 200)])}', *map(''.join, g)])


def _rb2(t):
    kt, *g = t.split('\n')
    n, i, j, s = map(int, kt.split())
    huong = [(-1, 0), (0, -1), (1, 0), (0, 1)]

    def chan(x, y):
        return 1 <= x <= n and 1 <= y <= n and g[x - 1][y - 1] == '#'
    for _ in range(s):
        while chan(i + huong[0][0], j + huong[0][1]):
            huong.append(huong.pop(0))
        i, j = i + huong[0][0], j + huong[0][1]
    return f'{i} {j}'


bai('voi18n1-a', 5, 'Mô phỏng, phát hiện chu trình', '''
Một mê cung gồm N hàng và N cột ô vuông nằm giữa một vùng đất trống rộng vô tận. Hàng 1 ở trên cùng, cột 1 ở bên trái. Trong mê cung, ô ghi dấu # là tường, ô ghi dấu chấm là ô trống. Ngoài mê cung không có tường, các hàng và cột vẫn được đánh số tiếp: phía trên hàng 1 là hàng 0, rồi hàng -1, ...
Robot đang đứng ở hàng H, cột C trong mê cung và quay mặt lên trên. Mỗi giây robot làm như sau: nếu ô ngay trước mặt là tường thì quay trái 90 độ, lặp lại tới khi trước mặt không phải tường, sau đó bước sang ô trước mặt. Việc quay không mất thời gian.
Sau S giây robot đứng ở ô nào?
Vào: dòng đầu gồm bốn số N, H, C, S; N dòng sau, mỗi dòng gồm N ký tự. Ô robot đang đứng là ô trống và có ít nhất một ô chung cạnh không phải tường.
Ra: số thứ tự hàng và cột của ô robot đứng sau S giây.
Giới hạn: 1 ≤ N ≤ 150, 1 ≤ H, C ≤ N, 0 ≤ S ≤ 10^18.
''', '''
HUONG = [(-1, 0), (0, -1), (1, 0), (0, 1)]


def di(n, bang, h, c, s):
    d = 0
    gio = 0
    # gap[(h, c, d)]: thời điểm robot tới ô (h, c) mà đang quay mặt theo hướng d
    gap = {}
    while gio < s:
        if not (1 <= h <= n and 1 <= c <= n):
            # Đã ra ngoài mê cung thì đi thẳng mãi
            return h + HUONG[d][0] * (s - gio), c + HUONG[d][1] * (s - gio)
        if (h, c, d) in gap:
            # Robot lặp lại một vòng, bỏ qua các vòng trọn vẹn
            vong = gio - gap[h, c, d]
            s = gio + (s - gio) % vong
            gap = {}
            continue
        gap[h, c, d] = gio
        while bang[h + HUONG[d][0]][c + HUONG[d][1]] == '#':
            d = (d + 1) % 4
        h += HUONG[d][0]
        c += HUONG[d][1]
        gio += 1
    return h, c


n, h, c, s = map(int, input().split())
# Thêm một vành ô trống quanh mê cung để khỏi phải kiểm tra ở mép
bang = ['.' * (n + 2)] + ['.' + input().strip() + '.' for _ in range(n)] + ['.' * (n + 2)]
print(*di(n, bang, h, c, s))
''', '''
S rất lớn nên không thể mô phỏng từng giây tới cùng. Hãy nghĩ xem về lâu dài robot sẽ đi như thế nào.
Nếu ra khỏi mê cung thì robot đi thẳng mãi, tính ngay được vị trí cuối cùng.
Nếu còn ở trong mê cung thì chỉ có 4 × N × N trạng thái gồm ô đang đứng và hướng quay mặt. Khi một trạng thái lặp lại, robot sẽ đi theo đúng vòng cũ mãi mãi. Vì vậy lưu thời điểm gặp mỗi trạng thái, khi gặp lại thì chia số giây còn lại cho độ dài vòng, chỉ cần mô phỏng thêm phần dư.
''', ['3 3 2 5\n.#.\n...\n#..', '2 1 1 1000\n..\n..'], _rb, _rb2,
    an=[('1 1 1 0\n.', 'Robot chưa kịp đi.'), ('4 2 2 77\n.##.\n#..#\n#..#\n.##.', 'Robot đi vòng quanh mãi bên trong mê cung.')],
    lon=[(['150 75 75 1000000000000000000\n', X(150, '#'), '\n', X(148, '#' + '.' * 148 + '#', '\n'), '\n', X(150, '#')], 'S lớn nhất, robot không ra khỏi mê cung.'),
         (['150 150 1 999999999999999999\n', G(3, 149, 150, '..............#'), '\n', X(150, '.')], 'Mê cung lớn nhất.'),
         (['150 2 2 1000000000000000000\n', X(150, '#'), '\n', X(74, '#' + '.' * 148 + '#\n#' + '.#' * 74 + '#', '\n'), '\n', X(150, '#')], 'Có nhiều tường nhỏ.')])


# ---------------------------------------------------------------- Dòng xe vào bến
def _ben(r):
    m, n = r.randint(1, 7), r.randint(1, 8)
    return '\n'.join([f'{m} {n}', *('{} {}'.format(*sorted(r.randint(1, m) for _ in range(2))) for _ in range(n))])


def _ben2(t):
    (m, _), *xe = dong(t)
    cho = {}

    def tim(i, da):
        for p in range(xe[i][0], xe[i][1] + 1):
            if p not in da:
                da.add(p)
                if p not in cho or tim(cho[p], da):
                    cho[p] = i
                    return True
        return False
    for i in range(len(xe)):
        if not tim(i, set()):
            return i
    return len(xe)


bai('voi18n1-b', 5, 'Tìm kiếm nhị phân và xếp chỗ tham lam', '''
Bến xe có M chỗ đỗ đánh số từ 1 tới M. Có N xe xếp hàng chờ vào bến, xe thứ i chỉ đỗ được ở một trong các chỗ từ A_i tới B_i, mỗi chỗ chỉ đỗ được một xe.
Người quản lý cho xe vào theo đúng thứ tự xếp hàng. Ông biết trước yêu cầu của tất cả các xe nên có thể chọn chỗ đỗ hợp lý cho từng xe ngay từ đầu. Khi có một xe không còn chỗ đỗ phù hợp thì xe đó và mọi xe phía sau đều phải rời đi.
Hỏi có thể đón được nhiều nhất bao nhiêu xe?
Vào: dòng đầu là M và N; N dòng sau, mỗi dòng gồm hai số A_i và B_i.
Ra: số xe nhiều nhất.
Giới hạn: 1 ≤ M, N ≤ 10000, 1 ≤ A_i ≤ B_i ≤ M.
''', '''
import sys


def du_cho(k):
    """k xe đầu tiên có xếp được mỗi xe một chỗ không."""
    # ke_tiep[p]: dẫn tới chỗ trống đầu tiên từ p trở đi
    ke_tiep = list(range(m + 2))
    for i in thu_tu:
        if i < k:
            p = a[i]
            while ke_tiep[p] != p:
                ke_tiep[p] = ke_tiep[ke_tiep[p]]
                p = ke_tiep[p]
            if p > b[i]:
                return False
            ke_tiep[p] = p + 1
    return True


doc = sys.stdin.readline
m, n = map(int, doc().split())
a = []
b = []
for _ in range(n):
    x, y = map(int, doc().split())
    a.append(x)
    b.append(y)
# Xe nào có chỗ xa nhất nhỏ hơn thì được chọn chỗ trước
thu_tu = sorted(range(n), key=lambda i: b[i])
thap = 0
cao = min(m, n)
while thap < cao:
    giua = (thap + cao + 1) // 2
    if du_cho(giua):
        thap = giua
    else:
        cao = giua - 1
print(thap)
''', '''
Nếu xếp được chỗ cho k xe đầu tiên thì cũng xếp được cho ít xe hơn. Vì vậy có thể tìm kiếm nhị phân số xe nhiều nhất.
Kiểm tra với một số k: trong k xe đầu tiên, xe có B nhỏ thì ít lựa chọn hơn nên cho chọn chỗ trước. Mỗi xe lấy chỗ trống có số nhỏ nhất từ A trở đi, nếu chỗ đó vượt quá B thì không xếp được.
Để tìm chỗ trống nhanh, mỗi chỗ đã dùng lưu một mũi tên chỉ tới chỗ kế tiếp. Đi theo các mũi tên tới chỗ trống và rút ngắn các mũi tên trên đường đi.
''', ['4 5\n2 2\n1 3\n2 3\n1 2\n4 4', '3 2\n1 1\n1 3'], _ben, _ben2,
    an=[('1 3\n1 1\n1 1\n1 1', 'Bến chỉ có một chỗ.'), ('2 1\n1 2', 'Chỉ có một xe.'), ('5 4\n1 5\n1 2\n1 2\n3 5', 'Xe đầu tiên không nên đỗ ở chỗ số 1.')],
    lon=[(['10000 10000\n', Q(3, 10000, 10000)], 'M và N lớn nhất.'), (['10000 10000\n', X(10000, '1 10000', '\n')], 'Xe nào cũng đỗ được ở mọi chỗ.')],
    ten={'A': '[d[0] for d in dong[1:]]', 'B': '[d[1] for d in dong[1:]]'})


# ---------------------------------------------------------------- Trò chơi khối hộp
def _khoi(r):
    while True:
        a, b, c, m, n = (r.randint(1, 3) for _ in range(3)), 0, 0, r.randint(1, 6), r.randint(1, 6)
        a, b, c = a
        if a <= m and b <= n:
            o = [(i, j) for i in range(1, m + 1) for j in range(1, n + 1) if i > a or j > b]
            do = r.sample(o, r.randint(0, min(len(o), r.choice([1, 4, 9]))))
            return '\n'.join([f'{a} {b} {c}', f'{m} {n} {len(do)}', *(f'{i} {j}' for i, j in do)])


def _khoi2(t):
    (a, b, c), (m, n, _), *do = dong(t)
    do = {tuple(x) for x in do}

    def day(s):
        i, j, h, w, _ = s
        return {(x, y) for x in range(i, i + h) for y in range(j, j + w)}
    cho = [(1, 1, a, b, c)]
    da = set(cho)
    for i, j, h, w, z in cho:
        for s in ((i + 1, j, h, w, z), (i - 1, j, h, w, z), (i, j + 1, h, w, z), (i, j - 1, h, w, z),
                  (i + h, j, z, w, h), (i - z, j, z, w, h), (i, j + w, h, z, w), (i, j - z, h, z, w)):
            if s not in da and not day(s) & do and all(1 <= x <= m and 1 <= y <= n for x, y in day(s)):
                da.add(s)
                cho.append(s)
    return len(set().union(*map(day, da)))


bai('voi18n1-c', 5, 'BFS trên trạng thái của khối hộp', '''
Sàn phòng là một bảng gồm M hàng và N cột ô vuông cạnh 1. Trên sàn có một khối hộp chữ nhật kích thước A × B × C, đang đặt sao cho mặt đáy phủ kín A hàng đầu và B cột đầu, chiều cao là C.
Mỗi bước, người chơi làm một trong hai việc:
- Đẩy khối hộp trượt đi đúng một ô theo một trong bốn hướng lên, xuống, trái, phải.
- Lật khối hộp qua một trong bốn cạnh đáy. Ví dụ khi lật sang phải, mặt bên phải của khối hộp trở thành mặt đáy mới, nằm ngay sát bên phải chỗ mặt đáy cũ.
Trên sàn có K ô bị sơn đỏ. Sau mỗi bước, mặt đáy phải nằm gọn trong sàn và không phủ lên ô đỏ nào.
Một ô gọi là tới được nếu có cách di chuyển để mặt đáy khối hộp phủ lên ô đó, kể cả lúc bắt đầu. Hãy đếm số ô tới được.
Vào: dòng đầu là A, B, C; dòng hai là M, N, K; K dòng sau, mỗi dòng gồm hàng và cột của một ô đỏ, một ô có thể được ghi nhiều lần. Lúc bắt đầu, khối hộp nằm gọn trong sàn và không phủ lên ô đỏ nào.
Ra: số ô tới được.
Giới hạn: 1 ≤ A, B, C ≤ 40, 1 ≤ M, N ≤ 40, 0 ≤ K ≤ 400.
''', '''
from itertools import accumulate


def tong_truoc(bang):
    """Bảng tổng tiền tố hai chiều, thêm một hàng và một cột số 0 ở đầu."""
    p = [[0] * (len(bang[0]) + 1)]
    for hang in bang:
        p.append([x + y for x, y in zip(p[-1], [0] + list(accumulate(hang)))])
    return p


a, b, c = map(int, input().split())
m, n, k = map(int, input().split())
do = [[0] * n for _ in range(m)]
for _ in range(k):
    h, w = map(int, input().split())
    do[h - 1][w - 1] = 1
p = tong_truoc(do)

# Trạng thái: hàng và cột của ô góc trên bên trái, số hàng, số cột của mặt đáy, chiều cao
hang_doi = [(0, 0, a, b, c)]
da_toi = set(hang_doi)
for i, j, h, w, z in hang_doi:
    for moi in ((i + 1, j, h, w, z), (i - 1, j, h, w, z), (i, j + 1, h, w, z), (i, j - 1, h, w, z),
                (i + h, j, z, w, h), (i - z, j, z, w, h), (i, j + w, h, z, w), (i, j - z, h, z, w)):
        x, y, cao, rong, _ = moi
        u = x + cao
        v = y + rong
        if x >= 0 and y >= 0 and u <= m and v <= n and moi not in da_toi:
            if p[u][v] - p[x][v] - p[u][y] + p[x][y] == 0:
                da_toi.add(moi)
                hang_doi.append(moi)

# Mỗi mặt đáy là một hình chữ nhật, đánh dấu ở bốn góc rồi cộng dồn để biết ô nào được phủ
dau = [[0] * (n + 1) for _ in range(m + 1)]
for i, j, h, w, _ in da_toi:
    dau[i][j] += 1
    dau[i + h][j] -= 1
    dau[i][j + w] -= 1
    dau[i + h][j + w] += 1
print(sum(x > 0 for hang in tong_truoc(dau) for x in hang))
''', '''
Trạng thái của khối hộp gồm vị trí ô góc trên bên trái của mặt đáy và cách đặt khối hộp. Có nhiều nhất 6 cách đặt nên có không quá 6 × 40 × 40 trạng thái, dùng BFS để tìm mọi trạng thái tới được.
Khi lật xuống dưới hoặc lên trên, chiều cao đổi chỗ với số hàng của mặt đáy. Khi lật sang trái hoặc phải, chiều cao đổi chỗ với số cột. Chú ý lật lên trên thì ô góc dời đi đúng bằng chiều cao cũ.
Dùng tổng tiền tố hai chiều để biết ngay mặt đáy có phủ lên ô đỏ không. Cuối cùng, để đếm số ô được phủ, đánh dấu +1 và -1 ở bốn góc của mỗi mặt đáy rồi cộng dồn cả bảng một lần.
''', ['1 1 2\n3 4 2\n2 2\n1 4', '2 1 1\n2 3 0'], _khoi, _khoi2,
    an=[('1 1 1\n1 1 0', 'Sàn chỉ có một ô.'), ('3 3 5\n5 5 1\n4 4', 'Khối hộp không lật được, chỉ trượt được vài bước.')],
    lon=[(['2 3 4\n40 40 400\n', L(3, 200, [3, 40], [4, 40]), '\n', L(4, 200, [20, 40], [1, 40])], 'M, N, K lớn nhất.'), ('1 2 3\n40 40 0', 'Không có ô đỏ nào.'), ('40 40 40\n40 40 0', 'Khối hộp lớn nhất, phủ kín sàn.')])
