"""Tuyển sinh lớp 10 chuyên Tin, Đại học Khoa học Tự nhiên Hà Nội 2026. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from itertools import product

from kit import A, G, L, P, R, W, X, bai, bo_de, dong, so

bo_de('ts10khtn26', 'Vào lớp 10 chuyên Tin Đại học Khoa học Tự nhiên Hà Nội 2026', 'khu-vuc', 2026, 150, [('Đếm số chính phương', 2), ('Lá bài', 2), ('Viên gạch', 2), ('Tuyển chọn', 2), ('Quân mã', 2)])


bai('ts10khtn26-a', 4, 'Kiểm tra số chính phương', '''
Số chính phương là bình phương của một số nguyên, ví dụ 1, 4, 9, 16.
Cho dãy gồm N số nguyên dương. Hãy đếm xem trong dãy có bao nhiêu số chính phương.
Vào: dòng đầu là N; dòng hai gồm N số A_i của dãy.
Ra: số lượng số chính phương.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ 10^18.
''', '''
from math import isqrt

n = int(input())
a = list(map(int, input().split()))
dem = 0
for x in a:
    if isqrt(x) ** 2 == x:
        dem += 1
print(dem)
''', '''
Số x là số chính phương khi căn bậc hai của nó là số nguyên.
Hàm isqrt trong thư viện math trả về phần nguyên của căn bậc hai. Bình phương kết quả này lên, nếu bằng đúng x thì x là số chính phương.
Đừng dùng x ** 0.5 vì số thực chỉ giữ được khoảng 16 chữ số, với số gần 10^18 sẽ bị sai.
''', ['5\n4 7 16 25 8', '3\n2 3 5'], lambda r: f"{(n := r.randint(1, 8))}\n{' '.join(str(r.choice([r.randint(1, 40), r.randint(1, 12) ** 2])) for _ in range(n))}",
    lambda t: sum(x in {i * i for i in range(1, 100)} for x in dong(t)[1]),
    an=[('1\n1', 'Dãy chỉ có một số.')],
    lon=[('4\n1000000000000000000 999999999999999999 999999998000000001 999999998000000002', 'Các số rất lớn, chỉ khác nhau 1 đơn vị.'), (['100000\n', A(100000, 1, 1)], 'N lớn nhất, các số liên tiếp.'), (['100000\n', R(3, 100000, 1, 1000000)], 'Các số ngẫu nhiên.')])


# ---------------------------------------------------------------- Lá bài
def _lb2(t):
    _, *a = so(t)
    while len(a) > 1:
        x, y, *con = a
        a = con if x == y else [max(x, y), *con]
    return a[0] if a else 0


bai('ts10khtn26-b', 4, 'Chỉ giữ lại lá bài trên cùng', '''
Chồng bài có N lá, từ trên xuống dưới ghi các số A_1, A_2, ..., A_N. Mỗi lượt, bạn Vy lấy hai lá trên cùng ra so sánh:
- Nếu hai lá ghi hai số bằng nhau thì bỏ cả hai lá.
- Nếu khác nhau thì bỏ lá ghi số nhỏ hơn, đặt lá ghi số lớn hơn trở lại lên trên cùng.
Vy dừng lại khi chồng bài còn không quá một lá. Hãy in số ghi trên lá còn lại, hoặc in 0 nếu không còn lá nào.
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: số ghi trên lá còn lại, hoặc 0.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
# giu: số ghi trên lá trên cùng đang giữ, 0 nếu không giữ lá nào
giu = 0
for x in a:
    if x == giu:
        giu = 0
    else:
        giu = max(giu, x)
print(giu)
''', '''
Làm đúng như mô tả bằng cách xóa phần tử ở đầu danh sách thì rất chậm, vì mỗi lần xóa Python phải dời cả danh sách.
Hãy để ý: sau mỗi lượt, chỉ lá trên cùng là thay đổi, các lá phía dưới vẫn y nguyên. Vì vậy chỉ cần nhớ số ghi trên lá đang giữ.
Duyệt các lá từ trên xuống. Lá mới bằng lá đang giữ thì cả hai cùng mất. Khác nhau thì giữ lá có số lớn hơn.
Khi không giữ lá nào, coi như đang giữ số 0. Mọi lá bài đều ghi số lớn hơn 0 nên lá tiếp theo luôn được giữ lại.
''', ['5\n3 3 2 5 4', '4\n1 6 6 2', '2\n7 7'], lambda r: f"{(n := r.randint(1, 8))}\n{' '.join(str(r.randint(1, 4)) for _ in range(n))}", _lb2,
    an=[('1\n1000000000', 'Chồng bài chỉ có một lá.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất.'), (['100000\n', X(100000, '5', ' ')], 'Mọi lá đều giống nhau.'), (['99999\n', W(4, 99999, '1|2|3')], 'Chỉ có ba loại lá bài.')])


# ---------------------------------------------------------------- Viên gạch
def _vg2(t):
    n, *mau = so(t)

    def lat(con):
        return 1 if con == 0 else sum(mau[d - 1] * lat(con - d) for d in range(1, min(con, 3) + 1))
    return lat(n) % 998244853


bai('ts10khtn26-c', 5, 'Quy hoạch động theo viên gạch cuối cùng', '''
Lối đi trong vườn rộng 1 mét và dài N mét. Người ta lát kín lối đi bằng các viên gạch rộng 1 mét, dài 1 mét, 2 mét hoặc 3 mét. Gạch dài 1 mét có A màu, gạch dài 2 mét có B màu, gạch dài 3 mét có C màu. Mỗi loại gạch có rất nhiều viên.
Hai cách lát khác nhau nếu nhìn từ đầu tới cuối lối đi thấy độ dài hoặc màu của các viên gạch khác nhau.
Hãy đếm số cách lát, in phần dư khi chia cho 998244853.
Vào: một dòng gồm bốn số N, A, B, C.
Ra: phần dư của số cách lát.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A, B, C ≤ 10^9.
''', '''
CHIA = 998244853


def dem_cach(n, a, b, c):
    # x, y, z: số cách lát khi lối đi ngắn hơn 3 mét, 2 mét, 1 mét
    x, y, z = 0, 0, 1
    for _ in range(n):
        x, y, z = y, z, (a * z + b * y + c * x) % CHIA
    return z


print(dem_cach(*map(int, input().split())))
''', '''
Gọi F(d) là số cách lát lối đi dài d mét. Hãy nhìn vào viên gạch cuối cùng.
Nếu viên cuối dài 1 mét thì phần trước dài d - 1 mét, và viên cuối có A màu, được A × F(d - 1) cách. Tương tự, viên dài 2 mét cho B × F(d - 2) cách, viên dài 3 mét cho C × F(d - 3) cách.
Cộng ba trường hợp lại. Bắt đầu từ F(0) = 1 vì lối đi dài 0 mét có đúng một cách là không lát viên nào. Các giá trị trước đó coi như bằng 0.
Chỉ cần giữ ba giá trị gần nhất. Lấy số dư sau mỗi bước để số không quá lớn.
''', ['3 1 1 1', '4 2 1 3'], lambda r: f'{r.randint(1, 9)} {r.randint(1, 4)} {r.randint(1, 4)} {r.randint(1, 4)}', _vg2,
    an=[('1 1 1 1', 'Lối đi ngắn nhất.'), ('2 1000000000 1000000000 1000000000', 'Số màu rất lớn.')],
    lon=[('100000 1000000000 999999999 999999998', 'Lối đi dài nhất.'), ('99999 1 1 1', 'Mỗi loại gạch chỉ có một màu.')],
    ten={'N': 'dong[0][0]', 'A': 'dong[0][1]', 'B': 'dong[0][2]', 'C': 'dong[0][3]'}, ngoai=('F', 'd'))


# ---------------------------------------------------------------- Tuyển chọn
def _tc(r):
    m = r.randint(2, 5)
    k = r.randint(2, m)
    j = r.randint(1, 6)
    ma = r.sample(range(1, 10), m)
    return '\n'.join([f'{m} {k} {j}', ' '.join(map(str, ma)), *(' '.join(map(str, r.sample([*ma, 11, 12, 13][:r.randint(k, m + 3)], k))) for _ in range(j))])


def _tc2(t):
    (m, k, _), ds, *hs = dong(t)
    nhom = [0] * 7
    for h in hs:
        h = set(h)
        dk = [h <= set(ds[:k]), h <= set(ds), len(h & set(ds[:k - 1])) >= k - 1, len(h & set(ds[:k])) >= k - 1, len(h & set(ds)) >= k - 1, len(h & set(ds)) >= k - 2, True]
        nhom[dk.index(True)] += 1
    tat_ca = [x for h in hs for x in h]
    return [nhom, sorted(x for x in set(tat_ca) if tat_ca.count(x) == max(map(tat_ca.count, tat_ca)))]


bai('ts10khtn26-d', 5, 'Mô phỏng cẩn thận theo nhiều điều kiện', '''
Trường công bố danh sách gồm M chuyên đề trọng tâm, xếp theo mức ưu tiên giảm dần. Mỗi chuyên đề có một mã số. Mỗi học sinh đăng ký đúng K chuyên đề khác nhau, có thể gồm cả chuyên đề không thuộc danh sách.
Mỗi học sinh được xếp vào nhóm đầu tiên, tính từ nhóm 1 tới nhóm 7, mà bạn ấy thỏa điều kiện:
- Nhóm 1: cả K chuyên đề đã đăng ký đều nằm trong K chuyên đề đầu danh sách.
- Nhóm 2: cả K chuyên đề đều có trong danh sách.
- Nhóm 3: có ít nhất K - 1 chuyên đề nằm trong K - 1 chuyên đề đầu danh sách.
- Nhóm 4: có ít nhất K - 1 chuyên đề nằm trong K chuyên đề đầu danh sách.
- Nhóm 5: có ít nhất K - 1 chuyên đề có trong danh sách.
- Nhóm 6: có ít nhất K - 2 chuyên đề có trong danh sách.
- Nhóm 7: các trường hợp còn lại.
Hãy đếm số học sinh của từng nhóm và tìm các chuyên đề được nhiều học sinh đăng ký nhất.
Vào: dòng đầu là M, K và số học sinh J; dòng hai gồm M mã số khác nhau theo thứ tự ưu tiên; J dòng tiếp theo, mỗi dòng gồm K mã số mà một học sinh đăng ký.
Ra: dòng đầu gồm 7 số là số học sinh của nhóm 1, 2, 3, 4, 5, 6, 7; dòng hai là mã số của các chuyên đề được đăng ký nhiều nhất, theo thứ tự tăng dần.
Giới hạn: 2 ≤ K ≤ M ≤ 100, 1 ≤ J ≤ 2000. Mã số từ 1 tới 2026.
''', '''
import sys

doc = sys.stdin.readline
m, k, j = map(int, doc().split())
# hang[mã số]: vị trí của chuyên đề trong danh sách, tính từ 1
hang = {}
for i, ma in enumerate(doc().split()):
    hang[ma] = i + 1
dem = {}
nhom = [0] * 7
for _ in range(j):
    # Số chuyên đề nằm trong k - 1 chuyên đề đầu, trong k chuyên đề đầu, trong cả danh sách
    x = y = z = 0
    for ma in doc().split():
        dem[ma] = dem.get(ma, 0) + 1
        if ma in hang:
            z += 1
            y += hang[ma] <= k
            x += hang[ma] <= k - 1
    dieu_kien = [y == k, z == k, x >= k - 1, y >= k - 1, z >= k - 1, z >= k - 2, True]
    nhom[dieu_kien.index(True)] += 1
print(*nhom)
nhieu = max(dem.values())
print(*sorted(int(ma) for ma in dem if dem[ma] == nhieu))
''', '''
Đề dài nhưng mọi điều kiện chỉ cần ba con số cho mỗi học sinh: có bao nhiêu chuyên đề nằm trong K - 1 chuyên đề đầu, trong K chuyên đề đầu, và trong cả danh sách.
Muốn đếm nhanh, hãy lập sẵn từ điển cho biết mỗi mã số đứng thứ mấy trong danh sách ưu tiên. Không có trong từ điển nghĩa là không thuộc danh sách.
Viết 7 điều kiện theo đúng thứ tự vào một danh sách, nhóm của học sinh là vị trí đầu tiên có giá trị True. Điều kiện của nhóm 7 luôn đúng.
Song song với việc xếp nhóm, dùng một từ điển khác để đếm số lần mỗi chuyên đề được đăng ký. Cuối cùng lấy các mã có số lần đếm lớn nhất rồi sắp xếp theo giá trị số.
''', ['5 3 4\n10 20 30 40 50\n10 30 20\n20 40 50\n10 20 99\n7 8 9', '3 2 3\n5 6 7\n5 1\n6 1\n7 1'], _tc, _tc2,
    an=[('2 2 1\n1 2026\n2026 1', 'Danh sách ngắn nhất, một học sinh.'), ('4 4 2\n9 100 11 12\n100 9 12 5\n9 100 11 5', 'Đăng ký đúng cả danh sách thì mới vào nhóm 1.')],
    lon=[(['100 5 2000\n', P(3, 100), '\n', L(4, 2000, [1, 30], [31, 60], [61, 90], [91, 120], [121, 2026])], 'Nhiều học sinh nhất.'), (['100 100 1\n', P(5, 100), '\n', A(100, 1, 1)], 'Học sinh đăng ký cả danh sách.')],
    ten={'M': 'dong[0][0]', 'số': '[x for hang in dong[1:] for x in hang]'})


# ---------------------------------------------------------------- Quân mã
def _qm(r):
    n = r.randint(1, 3)
    return '\n'.join([str(n), *(''.join(r.choice('..#') for _ in range(n)) for _ in range(4))])


def _qm2(t):
    n, *b = t.split()
    o = [(i, j) for i in range(4) for j in range(int(n)) if b[i][j] == '.']
    tot = {}
    for chon in product([0, 1], repeat=len(o)):
        x = [p for p, c in zip(o, chon) if c]
        if all({abs(a - c), abs(e - d)} != {1, 2} for a, e in x for c, d in x):
            tot[len(x)] = tot.get(len(x), 0) + 1
    return f'{max(tot)} {tot[max(tot)] % (10 ** 9 + 7)}'


bai('ts10khtn26-e', 5, 'Quy hoạch động trên trạng thái của hai cột', '''
Bàn cờ gồm 4 hàng và N cột. Một số ô bị khóa, không được đặt quân. Quân mã ở một ô tấn công các ô cách nó hai ô theo một hướng rồi một ô theo hướng vuông góc.
Hãy đặt nhiều quân mã nhất lên các ô không bị khóa sao cho không có hai quân nào tấn công nhau. Có bao nhiêu cách đặt được số quân nhiều nhất đó?
Vào: dòng đầu là N; 4 dòng tiếp theo, mỗi dòng gồm N ký tự mô tả một hàng của bàn cờ, dấu chấm (.) là ô được đặt quân, dấu thăng (#) là ô bị khóa.
Ra: hai số: số quân mã nhiều nhất và phần dư khi chia số cách đặt cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 60.
''', '''
CHIA = 10 ** 9 + 7


def lech(a, b, d):
    """Có quân ở cột a và quân ở cột b cách nhau đúng d hàng không."""
    return a << d & b or a >> d & b


n = int(input())
bang = [input() for _ in range(4)]
# Hai cột liền nhau: không được cách nhau 2 hàng. Hai cột cách một cột: không được cách nhau 1 hàng
gan = [[not lech(a, b, 2) for b in range(16)] for a in range(16)]
xa = [[not lech(a, b, 1) for b in range(16)] for a in range(16)]
quan = [bin(a).count('1') for a in range(16)]
# tot[(cột trước nữa, cột trước)] = (số quân nhiều nhất, số cách)
tot = {(0, 0): (0, 1)}
for cot in range(n):
    khoa = sum(1 << i for i in range(4) if bang[i][cot] == '#')
    dat = [c for c in range(16) if c & khoa == 0]
    moi = {}
    for (a, b), (so, cach) in tot.items():
        for c in dat:
            if gan[b][c] and xa[a][c]:
                so_moi = so + quan[c]
                cu, cach_cu = moi.get((b, c), (0, 0))
                if so_moi > cu:
                    moi[b, c] = so_moi, cach
                elif so_moi == cu:
                    moi[b, c] = cu, (cach_cu + cach) % CHIA
    tot = moi
nhieu = max(so for so, _ in tot.values())
print(nhieu, sum(cach for so, cach in tot.values() if so == nhieu) % CHIA)
''', '''
Bàn cờ chỉ có 4 hàng, nên mỗi cột có nhiều nhất 16 cách đặt quân. Hãy đặt lần lượt từng cột từ trái sang phải.
Quân mã chỉ tấn công sang cột liền kề (cách nhau 2 hàng) và cột cách đó một cột (cách nhau 1 hàng). Vì vậy khi đặt cột mới, chỉ cần biết hai cột ngay trước đó.
Gọi trạng thái là cặp cách đặt của hai cột gần nhất. Với mỗi trạng thái, lưu hai giá trị: số quân nhiều nhất và số cách đạt được số quân đó.
Khi thêm cột mới, nếu số quân lớn hơn giá trị đang lưu thì thay bằng giá trị mới, nếu bằng nhau thì cộng thêm số cách. Mỗi cột có nhiều nhất 16 × 16 × 16 = 4096 lần thử.
''', ['3\n...\n...\n...\n...', '2\n.#\n..\n#.\n..'], _qm, _qm2,
    an=[('1\n.\n#\n.\n.', 'Bàn cờ chỉ có một cột.'), ('2\n##\n##\n##\n##', 'Mọi ô đều bị khóa.')],
    lon=[(['60\n', G(3, 4, 60, '.')], 'Bàn cờ dài nhất, không có ô bị khóa.'), (['60\n', G(4, 4, 60, '...#')], 'Bàn cờ dài nhất, vài ô bị khóa.')])
