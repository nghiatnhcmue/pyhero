"""HSG lớp 9 Hà Nội 2023-2024. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
import random

from kit import B, L, R, bai, bo_de, dong

bo_de('hn2324', 'HSG lớp 9 Hà Nội 2023-2024', 'tinh', 2023, 150, [('Hóa học', 5), ('Ước chung', 5), ('Nâng cấp kỹ năng', 4), ('Thử thách robot', 3), ('Nhóm đoạn thẳng', 3)])


# ---------------------------------------------------------------- Hóa học
def _hh2(t):
    a, b = map(int, t.split())
    dem = 0
    while a >= 3 and b >= 2:
        # Bớt từng nhóm lớn trước để không phải trừ từng chút một
        goi = max(1, min(a, b) // 10)
        a, b, dem = a - 3 * goi, b - 2 * goi, dem + goi
    return dem


bai('hn2324-a', 4, 'Chia lấy phần nguyên', '''
Khi đốt sắt trong khí ô-xi, cứ 3 phần sắt kết hợp với 2 phần ô-xi thì tạo ra 1 phần sắt từ ô-xít.
Phòng thí nghiệm có A phần sắt và B phần ô-xi. Phản ứng dừng lại khi một trong hai chất không còn đủ.
Hỏi tạo ra được nhiều nhất bao nhiêu phần sắt từ ô-xít nguyên vẹn?
Vào: một dòng gồm hai số A và B.
Ra: số phần sắt từ ô-xít nhiều nhất.
Giới hạn: 1 ≤ A, B ≤ 10^18.
''', '''
a, b = map(int, input().split())
print(min(a // 3, b // 2))
''', '''
Nếu chỉ xét sắt thì tạo ra được bao nhiêu phần? Mỗi phần cần 3 phần sắt.
Nếu chỉ xét ô-xi thì tạo ra được bao nhiêu phần? Mỗi phần cần 2 phần ô-xi.
Chất nào hết trước sẽ quyết định kết quả, nên đáp án là số nhỏ hơn. Dùng phép chia lấy phần nguyên // vì phép chia / cho số thực, không còn chính xác khi số rất lớn.
''', ['10 7', '4 20'], lambda r: f'{r.randint(1, 30)} {r.randint(1, 30)}', _hh2,
    an=[('1 1', 'Không đủ chất nào.'), ('3 2', 'Vừa đủ một phần.'), ('1000000000000000000 1000000000000000000', 'Số lớn nhất.'), ('999999999999999998 1000000000000000000', 'Số rất lớn, chia bằng / sẽ bị sai.')])


# ---------------------------------------------------------------- Ước chung
def _uc2(t):
    a, b = map(int, t.split())
    uoc = [d for d in range(1, min(a, b) + 1) if a % d == 0 and b % d == 0]
    return uoc[-2] if len(uoc) > 1 else -1


bai('hn2324-b', 4, 'Ước chung lớn nhất và ước nguyên tố nhỏ nhất', '''
Cho hai số nguyên dương A và B. Xếp mọi ước chung khác nhau của A và B theo thứ tự giảm dần.
Hãy in ước chung đứng thứ hai. Nếu A và B chỉ có một ước chung thì in -1.
Vào: một dòng gồm hai số A và B.
Ra: ước chung lớn thứ hai, hoặc -1.
Giới hạn: 1 ≤ A, B ≤ 10^12.
''', '''
from math import gcd

a, b = map(int, input().split())
g = gcd(a, b)
if g == 1:
    print(-1)
else:
    # Tìm ước nhỏ nhất lớn hơn 1 của g
    d = 2
    while d * d <= g and g % d != 0:
        d += 1
    if d * d > g:
        d = g
    print(g // d)
''', '''
Mọi ước chung của A và B đều là ước của ước chung lớn nhất, gọi là G. Vậy cần tìm ước lớn thứ hai của G.
Các ước của G đi theo cặp: ước d đi với ước G : d. Ước càng nhỏ thì ước đi cùng càng lớn.
Ước nhỏ nhất là 1, đi với G. Ước nhỏ nhất lớn hơn 1, gọi là d, sẽ đi với ước lớn thứ hai.
Chỉ cần thử d từ 2 cho tới khi d × d > G. Không tìm được thì G là số nguyên tố và d bằng chính G.
''', ['12 18', '7 9', '10 15'], lambda r: f'{r.randint(1, 60)} {r.randint(1, 60)}' if r.random() < .5 else ' '.join(str(r.randint(1, 6) * k) for k in [r.randint(2, 40)] * 2), _uc2,
    an=[('1 1', 'Chỉ có một ước chung.'), ('49 98', 'Ước chung lớn nhất là bình phương của số nguyên tố.')],
    lon=[('1000000000000 1000000000000', 'Hai số lớn nhất.'), ('999999999989 999999999989', 'Một số nguyên tố rất lớn.'), ('999998000001 999998000001', 'Bình phương của một số lớn.')],
    ngoai=('G', 'd'))


# ---------------------------------------------------------------- Nâng cấp kỹ năng
def _nk(r):
    n = r.randint(1, 4)
    return '\n'.join([f'{n} {r.randint(1, 6)}', *(f'{r.randint(1, 9)} {r.randint(1, 9)}' for _ in range(n))])


def _nk2(t):
    (_, m), *ky_nang = dong(t)
    tot = {(0,) * len(ky_nang): 0}
    for _ in range(m):
        moi = {}
        for da, diem in tot.items():
            for i, (s, e) in enumerate(ky_nang):
                k = da[:i] + (1,) + da[i + 1:]
                moi[k] = max(moi.get(k, 0), diem + e + (0 if da[i] else s))
        tot = moi
    return max(tot.values())


bai('hn2324-c', 5, 'Tham lam trên các giá trị đã sắp xếp', '''
Nhân vật trong trò chơi có N kỹ năng. Lần đầu nâng cấp kỹ năng thứ i được cộng S_i + E_i điểm, từ lần thứ hai trở đi mỗi lần được cộng E_i điểm.
Bạn có đúng M lượt nâng cấp, mỗi lượt chọn một kỹ năng tùy ý, một kỹ năng được nâng cấp nhiều lần.
Tính tổng điểm lớn nhất có thể nhận được.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm hai số S_i và E_i.
Ra: tổng điểm lớn nhất.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ M ≤ 10^9, 1 ≤ S_i, E_i ≤ 10^9.
''', '''
import sys

doc = sys.stdin.readline
n, m = map(int, doc().split())
lan_dau = []
deu = 0
for _ in range(n):
    s, e = map(int, doc().split())
    lan_dau.append(s + e)
    deu = max(deu, e)
# Chỉ dùng những lần đầu được nhiều điểm hơn mức deu
chon = sorted(x for x in lan_dau if x > deu)[-m:]
print(sum(chon) + (m - len(chon)) * deu)
''', '''
Có hai loại điểm thưởng: lần đầu của mỗi kỹ năng chỉ nhận được một lần, còn E_i thì nhận bao nhiêu lần cũng được sau lần đầu.
Nếu còn thừa lượt thì nên dồn hết vào kỹ năng có E lớn nhất. Gọi giá trị đó là D.
Lần đầu của một kỹ năng chỉ đáng chọn nếu S_i + E_i > D. Lấy các giá trị như vậy từ lớn tới nhỏ, tối đa M giá trị, các lượt còn lại mỗi lượt được D điểm.
Cách chọn này luôn làm được: kỹ năng có E bằng D thì lần đầu cho nhiều hơn D điểm, nên đã nằm trong các giá trị được chọn trước khi dồn lượt.
''', ['3 4\n5 2\n1 6\n9 1', '2 1\n3 3\n1 7'], _nk, _nk2,
    an=[('1 1\n1 1', 'Một kỹ năng, một lượt.'), ('3 2\n1 1\n1 1\n1 1', 'Ít lượt hơn số kỹ năng.'), ('2 6\n1 9\n8 1', 'Dồn lượt vào kỹ năng có E lớn.')],
    lon=[(['50000 1000000000\n', L(3, 50000, [1, 1000000000], [1, 1000000000])], 'N và M lớn nhất.'), (['50000 20000\n1000000000 1\n', L(4, 49999, [1, 1000], [1, 1000])], 'Ít lượt hơn số kỹ năng.'), ('1 1000000000\n1000000000 1000000000', 'Mọi lượt dồn vào một kỹ năng.')],
    ngoai=('D',))


# ---------------------------------------------------------------- Thử thách robot
def _rb(r):
    n, m = r.randint(1, 4), r.randint(1, 4)
    k = r.randint(1, 3)
    q = r.randint(1, k)
    return '\n'.join([f'{n} {m} {k} {q}', *(' '.join(str(r.randint(1, 9)) for _ in range(m)) for _ in range(n)), *map(str, r.sample(range(k), q))])


def _rb2(t):
    (n, m, k, _), *d = dong(t)
    ra = []
    for (x,) in d[n:]:
        def di(i, j):
            if i == n or j == m:
                return 0
            return (d[i][j] % k == x) + max(di(i + 1, j), di(i, j + 1))
        ra.append(di(0, 0))
    return ra


bai('hn2324-d', 5, 'Dãy con không giảm dài nhất', '''
Bảng gồm N hàng và M cột, mỗi ô ghi một số nguyên dương. Robot bắt đầu ở ô góc trên bên trái và đi tới ô góc dưới bên phải, mỗi bước sang phải một ô hoặc xuống dưới một ô.
Cho số K và Q câu hỏi. Với mỗi câu hỏi X, hãy tìm đường đi có nhiều ô nhất mà số ghi trong ô chia cho K dư X, tính cả ô đầu và ô cuối. In số ô nhiều nhất đó.
Vào: dòng đầu là N, M, K, Q; N dòng tiếp theo, mỗi dòng gồm M số A_ij; Q dòng cuối, mỗi dòng là một số X.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N, M ≤ 300, 1 ≤ K ≤ 10^9, 1 ≤ Q ≤ 500, 1 ≤ A_ij ≤ 10^9, 0 ≤ X < K.
''', '''
import sys
from bisect import bisect_right

doc = sys.stdin.readline
n, m, k, q = map(int, doc().split())
# cuoi[x][d]: cột nhỏ nhất của ô cuối cùng khi đã đi qua d + 1 ô có số dư x
cuoi = {}
for _ in range(n):
    hang = list(map(int, doc().split()))
    for j in range(m):
        c = cuoi.setdefault(hang[j] % k, [])
        d = bisect_right(c, j)
        if d == len(c):
            c.append(j)
        else:
            c[d] = j
for _ in range(q):
    x = int(doc())
    print(len(cuoi.get(x, [])))
''', '''
Trả lời riêng từng câu hỏi bằng quy hoạch động trên cả bảng thì mất 90000 bước cho mỗi câu, quá chậm.
Hãy chỉ nhìn các ô có số dư X. Robot đi được từ ô này tới ô kia khi hàng không giảm và cột không giảm.
Duyệt các ô theo từng hàng từ trên xuống, trong hàng thì từ trái sang phải. Khi đó hàng đã không giảm, chỉ còn cần chọn nhiều ô nhất sao cho cột không giảm. Đây là bài dãy con không giảm dài nhất.
Mỗi ô chỉ thuộc về một số dư, nên tính sẵn kết quả cho mọi số dư chỉ cần đi qua bảng một lần. Với mỗi số dư, giữ danh sách cột cuối nhỏ nhất ứng với từng độ dài và dùng tìm kiếm nhị phân.
''', ['3 4 3 2\n1 4 2 7\n3 5 1 2\n6 1 4 3\n1\n2', '2 2 5 1\n5 5\n5 5\n1'], _rb, _rb2,
    an=[('1 1 1 1\n7\n0', 'Bảng chỉ có một ô.'), ('3 3 2 2\n1 2 1\n2 1 2\n1 2 1\n0\n1', 'Bảng bàn cờ.'), ('2 2 1000000000 2\n1000000000 999999999\n1 1000000000\n0\n999999999', 'Số ghi trong ô bằng K.')],
    lon=[(['300 300 7 7\n', B(3, 300, 300, 1, 1000000000), '\n0\n1\n2\n3\n4\n5\n6'], 'Bảng lớn nhất.'), (['300 300 1000000000 500\n', B(4, 300, 300, 1, 1000000000), '\n', R(5, 498, 0, 999999999, '\n'), '\n0\n999999999'], 'K lớn nhất, nhiều câu hỏi nhất.'), (['300 300 1 1\n', B(6, 300, 300, 1, 9), '\n0'], 'Ô nào cũng được tính.')],
    ten={'A': 'dong[1:dong[0][0] + 1]', 'X': '[x[0] for x in dong[dong[0][0] + 1:]]'})


# ---------------------------------------------------------------- Nhóm đoạn thẳng
def _nd(r):
    n = r.randint(1, 7)
    doan = [sorted(r.choices(range(-9, 15), k=2)) if r.random() < .5 else [x, x + r.randint(0, 3)] for x in [r.randint(-9, 14) for _ in range(n)]]
    return '\n'.join([str(n), *(f'{x} {y}' for x, y in doan)])


def _nd3(hat, n, xa):
    """Các đoạn ngắn trước, đoạn dài sau."""
    r = random.Random(hat)
    dau = [r.randint(-xa, xa) for _ in range(n)]
    return '\n'.join([str(n), *(f'{x} {x + r.randint(0, 9000 if i < n * 3 // 4 else 90000)}' for i, x in enumerate(dau))])


def _nd2(t):
    _, *doan = dong(t)
    ra = []
    for k in range(1, len(doan) + 1):
        con, tich = set(range(k)), 1
        while con:
            nhom = {con.pop()}
            them = nhom
            while them:
                them = {j for j in con if any(doan[i][0] <= doan[j][1] and doan[j][0] <= doan[i][1] for i in them)}
                con -= them
                nhom = nhom | them
            tich = tich * len(nhom) % (10 ** 9 + 7)
        ra.append(tich)
    return ra


bai('hn2324-e', 5, 'Gộp các đoạn giao nhau', '''
Trên trục số, lần lượt vẽ thêm N đoạn thẳng, đoạn thứ i gồm mọi điểm từ L_i tới R_i.
Hai đoạn có ít nhất một điểm chung thì cùng một nhóm. Nếu đoạn a cùng nhóm với đoạn b và đoạn b cùng nhóm với đoạn c thì cả ba đoạn cùng một nhóm.
Sau mỗi lần vẽ thêm một đoạn, hãy đếm số đoạn của từng nhóm rồi nhân các số đó với nhau. In phần dư khi chia tích này cho 10^9 + 7.
Vào: dòng đầu là N; N dòng tiếp theo, mỗi dòng gồm hai số L_i và R_i.
Ra: N dòng, dòng thứ i là kết quả sau khi vẽ đoạn thứ i.
Giới hạn: 1 ≤ N ≤ 270, -10^9 ≤ L_i ≤ R_i ≤ 10^9.
''', '''
CHIA = 10 ** 9 + 7

n = int(input())
# Mỗi nhóm gồm: điểm đầu, điểm cuối, số đoạn
nhom = []
for _ in range(n):
    l, r = map(int, input().split())
    moi = (l, r, 1)
    con_lai = []
    for dau, cuoi, so in nhom:
        if dau <= r and l <= cuoi:
            moi = (min(moi[0], dau), max(moi[1], cuoi), moi[2] + so)
        else:
            con_lai.append((dau, cuoi, so))
    nhom = con_lai + [moi]
    tich = 1
    for _, _, so in nhom:
        tich = tich * so % CHIA
    print(tich)
''', '''
Các đoạn trong cùng một nhóm phủ kín một đoạn liền nhau trên trục số. Vì vậy mỗi nhóm chỉ cần lưu ba số: điểm đầu, điểm cuối và số đoạn.
Khi vẽ thêm đoạn từ L tới R, tìm mọi nhóm có điểm chung với nó: điểm đầu của nhóm không vượt quá R và điểm cuối của nhóm không nhỏ hơn L.
Gộp các nhóm tìm được với đoạn mới thành một nhóm: điểm đầu là số nhỏ nhất, điểm cuối là số lớn nhất, số đoạn là tổng cộng thêm 1. Các nhóm khác giữ nguyên.
Sau đó nhân số đoạn của mọi nhóm lại, mỗi lần nhân lấy luôn số dư khi chia cho 10^9 + 7 để số không quá lớn.
''', ['5\n1 3\n5 6\n8 9\n2 5\n7 7', '3\n0 0\n0 4\n4 4'], _nd, _nd2,
    an=[('1\n-1000000000 1000000000', 'Chỉ có một đoạn.'), ('4\n1 2\n3 4\n5 6\n2 5', 'Đoạn cuối nối các nhóm lại với nhau.')],
    lon=[(_nd3(3, 270, 1000000), 'N lớn nhất, nhiều nhóm rời nhau rồi gộp dần.'), (_nd3(4, 270, 10000000), 'Rất nhiều nhóm.')],
    ngoai=('a', 'b', 'c'))
