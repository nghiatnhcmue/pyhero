"""ICPC Việt Nam 2022, vòng Regional. PyHero viết lại đề, lời giải và test.

Đề gốc nhận mọi đáp án đúng ở bài C, bài I là bài hỏi đáp với máy chấm. Bản này đổi câu hỏi để chỉ có một đáp án.
Bài A đổi cách ghi bảng: mỗi ô ghi chữ cái của bể thay cho hình vẽ bằng ký tự.
"""
import random
from collections import Counter
from itertools import combinations, permutations, product
from math import atan2, pi

from kit import E, L, M, R, S, T, X, bai, dong, so


def _be(r, h, c, k):
    """Chia bảng h x c thành k bể liền khối."""
    o = [(x, y) for x in range(h) for y in range(c)]
    bang = {p: chr(65 + i) for i, p in enumerate(r.sample(o, k))}
    while len(bang) < h * c:
        x, y = r.choice([p for p in o if p not in bang])
        gan = [bang[p] for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if p in bang]
        if gan:
            bang[x, y] = r.choice(gan)
    return [''.join(bang[x, y] for y in range(c)) for x in range(h)]


def _nuoc(bang, muc):
    """Số ô có nước ở mỗi hàng khi bể b có nước từ hàng muc[b] trở xuống."""
    return [sum(muc[b] <= x for b in h) for x, h in enumerate(bang)]


def _aqua(r, h=0, c=0, k=0, bo=0.5):
    h, c = h or r.randint(1, 4), c or r.randint(1, 4)
    k = k or r.randint(1, min(4, h * c))
    bang = _be(r, h, c, k)
    can = _nuoc(bang, {chr(65 + i): r.randint(0, h) for i in range(k)})
    return '\n'.join([f'{h} {c}', *bang, ' '.join(str(-1 if r.random() < bo else x) for x in can)])


def _aqua2(t):
    d = t.split('\n')
    h, _ = so(d[0])
    bang, can = d[1:-1], so(d[-1])
    be = sorted(set(''.join(bang)))
    # Mỗi bể có nước từ một hàng của nó trở xuống, hoặc không có nước (mức h)
    muc = [[x for x in range(h) if b in bang[x]] + [h] for b in be]
    return sum(all(a in (-1, b) for a, b in zip(can, _nuoc(bang, dict(zip(be, m))))) for m in product(*muc))


bai('icpc22re-a', 5, 'Quy hoạch động theo hàng, tập hợp', '''
Trò chơi Aqua có một bảng gồm R hàng và C cột ô vuông. Bảng được chia thành nhiều bể, mỗi bể là một khối ô liền nhau. Mỗi ô ghi chữ cái của bể chứa nó, hai bể khác nhau ghi hai chữ khác nhau.
Người ra đề đổ nước vào các bể. Mỗi ô hoặc đầy nước, hoặc không có nước. Trong cùng một bể, nước dồn xuống dưới: nếu một ô có nước thì mọi ô của bể đó ở cùng hàng hoặc ở các hàng bên dưới cũng có nước. Các bể không liên quan tới nhau, có thể có bể không được đổ nước.
Với mỗi hàng, người ra đề có thể yêu cầu số ô có nước đúng bằng một số cho trước. Hãy đếm số cách đổ nước thỏa mọi yêu cầu.
Vào: dòng đầu là R và C; R dòng tiếp theo là bảng, kể từ hàng trên cùng, mỗi dòng gồm C chữ cái; dòng cuối gồm R số X_i, là số ô có nước cần có ở hàng thứ i từ trên xuống, X_i = -1 nghĩa là hàng này không có yêu cầu.
Ra: số cách đổ nước.
Giới hạn: 1 ≤ R, C ≤ 10, -1 ≤ X_i ≤ C, bảng chỉ dùng các chữ cái từ A đến H.
''', '''
from collections import defaultdict

r, c = map(int, input().split())
bang = [input() for _ in range(r)]
can = list(map(int, input().split()))

# cach[day]: số cách đổ nước ở các hàng đã xét, day là tập các bể đang có nước
cach = {frozenset(): 1}
for i in range(r):
    # Xét từng bể trong hàng, nhớ thêm số ô có nước của hàng này
    dang_xet = {(day, 0): so_cach for day, so_cach in cach.items()}
    for be in set(bang[i]):
        rong = bang[i].count(be)
        moi = defaultdict(int)
        for (day, o), so_cach in dang_xet.items():
            moi[day | {be}, o + rong] += so_cach
            if be not in day:
                moi[day, o] += so_cach
        dang_xet = moi
    cach = defaultdict(int)
    con_lai = set(''.join(bang[i + 1:]))
    for (day, o), so_cach in dang_xet.items():
        if can[i] in (-1, o):
            # Bể nào không còn ở các hàng dưới thì không cần nhớ nữa
            cach[day & con_lai] += so_cach
print(sum(cach.values()))
''', '''
Mỗi bể được xác định bởi hàng cao nhất có nước. Xét các hàng từ trên xuống: một bể đã có nước ở hàng trên thì chắc chắn có nước ở mọi hàng dưới.
Vì vậy khi sang hàng mới, chỉ cần biết những bể nào đã có nước. Gom các cách đổ có cùng tập bể đang có nước lại với nhau.
Ở mỗi hàng, bể đã có nước thì buộc phải có nước tiếp, bể chưa có nước thì được chọn bắt đầu có nước từ hàng này hoặc chưa. Vừa chọn vừa cộng số ô có nước của hàng.
Hết hàng, chỉ giữ các cách có số ô có nước đúng yêu cầu. Bể nào không còn ô ở các hàng dưới thì bỏ khỏi tập để số tập phải nhớ ít đi.
''', ['3 4\nAABB\nACCB\nACCC\n-1 2 3', '2 2\nAB\nAB\n-1 -1'], _aqua, _aqua2,
    an=[('1 1\nA\n0', 'Bảng chỉ có một ô và ô này không có nước.'), ('1 5\nABCDE\n2', 'Chỉ có một hàng, chọn hai trong năm bể.'), ('3 3\nAAA\nABA\nABA\n-1 1 1', 'Hai bể lồng vào nhau.'), ('2 3\nAAB\nABB\n1 0', 'Không có cách nào.')],
    lon=[(['10 10\n', '\n'.join(['ABCDEFGHHH'] * 10), '\n-1 -1 -1 3 -1 -1 -1 -1 -1 10'], 'Tám bể dài từ trên xuống dưới.'), ([_aqua(random.Random(7), 10, 10, 8, 0.6)], 'R, C lớn nhất.'), ([_aqua(random.Random(8), 10, 10, 8, 1)], 'Không hàng nào có yêu cầu.')],
    ten={'X': '[int(x) for x in dong[-1]]'})


def _bin(r):
    n, q = r.randint(1, 7), r.randint(1, 4)
    ra = [f'{n} {q}', ''.join(r.choice('01') for _ in range(n))]
    for _ in range(q):
        a, b = sorted((r.randint(1, n), r.randint(1, n)))
        ra.append(f"{r.choice('01FF')} {a} {b}")
    return '\n'.join(ra)


def _bin2(t):
    _, s, *viec = t.split('\n')
    s, kq = list(s), []
    for x in viec:
        k, a, b = x.split()
        for i in range(int(a) - 1, int(b)):
            s[i] = str(1 - int(s[i])) if k == 'F' else k
        con = {''.join(c) for m in range(len(s) + 1) for c in combinations(s, m)}
        dai = 1
        while len([x for x in con if len(x) == dai]) == 2 ** dai:
            dai += 1
        kq.append((dai, 2 ** dai - len([x for x in con if len(x) == dai])))
    return kq


bai('icpc22re-b', 5, 'Quy hoạch động trên xâu con', '''
Cho xâu nhị phân S dài N. Xâu T được gọi là lấy ra được từ S nếu xóa bớt một số ký tự của S (có thể không xóa ký tự nào) thì còn lại đúng T. Ví dụ 010 lấy ra được từ 00110, còn 101 thì không.
Gọi X là độ dài của xâu nhị phân ngắn nhất không lấy ra được từ S, Y là số xâu nhị phân dài X không lấy ra được từ S.
Người ta lần lượt thay đổi S bằng Q thao tác. Thao tác 0 L R đổi mọi ký tự từ vị trí L đến R thành 0. Thao tác 1 L R đổi chúng thành 1. Thao tác F L R đảo ngược chúng: 0 thành 1, 1 thành 0.
Sau mỗi thao tác, hãy tính X và Y.
Vào: dòng đầu là N và Q; dòng hai là xâu S; Q dòng tiếp theo, mỗi dòng là một thao tác. Các vị trí được đánh số từ 1.
Ra: gồm Q dòng, mỗi dòng ghi X và số dư của Y khi chia cho 1000000007.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ Q ≤ 50, 1 ≤ L ≤ R ≤ N.
''', '''
MOD = 1000000007
n, q = map(int, input().split())
s = list(input())

def gop(dai, cach):
    """Thêm một ký tự vào đầu: chọn ký tự dẫn tới xâu ngắn nhất, cộng số cách nếu bằng nhau."""
    ngan = min(dai.values())
    return ngan + 1, sum(cach[c] for c in '01' if dai[c] == ngan) % MOD

for _ in range(q):
    loai, l, r = input().split()
    l, r = int(l) - 1, int(r)
    for i in range(l, r):
        s[i] = loai if loai != 'F' else '1' if s[i] == '0' else '0'
    # dai[c], cach[c]: phần đứng sau ký tự c đầu tiên có xâu ngắn nhất không lấy ra được dài bao nhiêu, có mấy xâu
    # Khi chưa gặp c thì chỉ riêng ký tự c đã không lấy ra được
    dai = {'0': 0, '1': 0}
    cach = {'0': 1, '1': 1}
    for c in reversed(s):
        dai[c], cach[c] = gop(dai, cach)
    print(*gop(dai, cach))
''', '''
Muốn lấy ra một xâu T từ S, cách tốt nhất là đi từ trái sang phải và luôn lấy ký tự phù hợp gần nhất. Lấy xong ký tự đầu của T thì chỉ còn dùng được phần của S đứng sau đó.
Vậy với một phần cuối của S, xâu ngắn nhất không lấy ra được gồm một ký tự c, rồi tới xâu ngắn nhất không lấy ra được từ phần đứng sau ký tự c đầu tiên. Nếu phần đang xét không có c thì chỉ một mình c là đủ.
Chọn c là 0 hay 1, bên nào ngắn hơn thì lấy bên đó. Hai bên bằng nhau thì cộng số xâu của cả hai.
Đi từ cuối S về đầu, chỉ cần nhớ kết quả ứng với chữ số 0 gần nhất và chữ số 1 gần nhất. Mỗi thao tác làm lại một lần, tổng cộng khoảng 50 nghìn bước.
''', ['5 3\n01001\nF 1 5\n1 2 3\n0 1 5', '2 1\n00\nF 2 2'], _bin, _bin2,
    an=[('1 2\n1\n0 1 1\nF 1 1', 'Xâu chỉ có một ký tự.'), ('6 2\n000000\nF 4 6\nF 1 6', 'Các chữ số giống nhau đứng liền nhau.'), ('8 1\n01010101\nF 8 8', 'Các chữ số xen kẽ.')],
    lon=[(['1000 50\n', X(500, '01'), '\n', M(3, 25, ['F', [1, 500], [501, 1000]], ['0', [100, 110], [110, 130]], ['1', [600, 610], [610, 630]]), '\n', X(25, 'F 1 1000', '\n')], 'N và Q lớn nhất.'), (['1000 50\n', S(4, 1000, '01'), '\n', M(5, 49, ['F', [1, 400], [500, 1000]], ['1', [300, 310], [310, 330]]), '\n0 1 1000'], 'Xâu bất kỳ, cuối cùng đổi hết thành 0.')],
    ten={'L': '[int(x[1]) for x in dong[2:]]', 'R': '[int(x[2]) for x in dong[2:]]'}, ngoai=('X', 'Y', 'T'))


# Các lượt đổi chỗ cho hai cột 1 và 2 khi ghế trống ở hàng trên cột 0. Số là ghế: 0, 1, 2 ở hàng trên; 3, 4, 5 ở hàng dưới
_MAU = [4, 2, 5, 4, 2, 1, 4, 2]


def _thang(tren, duoi):
    """Dãy lượt đi giúp cả nhóm thắng. Ghế trống là số 0, số cột phải lẻ."""
    if 0 in duoi:
        tren, duoi = duoi, tren
    k = tren.index(0)
    cot = [i for i in range(len(tren)) if i != k]
    luot = []
    for i, j in zip(cot[::2], cot[1::2]):
        luot += [[0, tren[i], tren[j], 0, duoi[i], duoi[j]][x] for x in _MAU]
    return [*luot, duoi[k]]


def _ghe(r):
    n = r.choice([1, 2, 2, 3, 3, 3, 4])
    a = r.sample(range(2 * n), 2 * n)
    tren, duoi = a[:n], a[n:]
    if n % 2 and r.random() < 0.5:
        luot = _thang(tren, duoi)
        for _ in range(r.choice([0, 0, 1])):
            luot[r.randrange(len(luot))] = r.randint(1, 2 * n - 1)
    else:
        luot, h = [], [tren[:], duoi[:]]
        for _ in range(r.randint(1, 5)):
            k = 0 in h[1]
            x = r.choice([v for v in h[r.random() < 0.9 and not k or r.random() < 0.1] if v] or [r.randint(1, 2 * n - 1)])
            luot.append(x)
            for g in h:
                g[:] = [0 if v == x else x if v == 0 else v for v in g]
    return '\n'.join([f'{n} {len(luot)}', ' '.join(map(str, tren)), ' '.join(map(str, duoi)), ' '.join(map(str, luot))])


def _ghe2(t):
    _, a, b, luot = dong(t)
    dau = a, b
    for i, x in enumerate(luot):
        if (x in a) == (0 in a):
            return i + 1
        a, b = ([0 if v == x else x if v == 0 else v for v in g] for g in (a, b))
    return 'YES' if (b, a) == dau else 'NO'


bai('icpc22re-c', 4, 'Mô phỏng, lưu vị trí', '''
Trong một trò chơi có 2 x N chiếc ghế xếp thành hai hàng đối diện nhau, mỗi hàng N ghế. Có 2 x N - 1 người, đánh số từ 1, mỗi người ngồi một ghế nên còn đúng một ghế trống.
Ở mỗi lượt, cả nhóm chọn một người đang ngồi ở hàng không có ghế trống. Người đó chuyển sang ngồi ghế trống.
Cả nhóm thắng nếu sau lượt cuối cùng, mỗi người đều ngồi ở ghế đối diện với ghế ban đầu của mình.
Trong đề gốc, thí sinh phải tự tìm cách đi. Bản này cho sẵn danh sách người được chọn ở từng lượt, hãy kiểm tra danh sách đó.
Vào: dòng đầu là N và số lượt M; hai dòng tiếp theo, mỗi dòng gồm N số là người ngồi ở từng ghế của một hàng, số 0 là ghế trống; dòng cuối gồm M số là người được chọn ở từng lượt.
Ra: nếu có lượt chọn sai luật thì in số thứ tự của lượt sai đầu tiên. Nếu mọi lượt đều đúng luật thì in YES khi cả nhóm thắng, in NO khi không thắng.
Giới hạn: 1 ≤ N ≤ 1001, 1 ≤ M ≤ 5000.
''', '''
n, m = map(int, input().split())
ghe = [list(map(int, input().split())) for _ in range(2)]
chon = list(map(int, input().split()))

# cho[x]: hàng và cột của người x, riêng cho[0] là vị trí của ghế trống
cho = {ghe[hang][cot]: (hang, cot) for hang in range(2) for cot in range(n)}
ban_dau = dict(cho)

for luot, nguoi in enumerate(chon, 1):
    if cho[nguoi][0] == cho[0][0]:
        print(luot)
        break
    cho[nguoi], cho[0] = cho[0], cho[nguoi]
else:
    thang = all(cho[x] == (1 - hang, cot) for x, (hang, cot) in ban_dau.items())
    print('YES' if thang else 'NO')
''', '''
Nếu mỗi lượt lại đi tìm xem người được chọn ngồi ở đâu thì phải dò cả hai hàng ghế, tốn tới hai nghìn bước mỗi lượt.
Hãy lưu theo người thay vì theo ghế: với mỗi người, nhớ hàng và cột đang ngồi. Ghế trống xem như người số 0.
Một lượt đúng luật khi người được chọn và ghế trống ở hai hàng khác nhau. Khi đó đổi vị trí của người này với ghế trống.
Sau lượt cuối, so vị trí của từng người với vị trí ban đầu: cột phải giữ nguyên, còn hàng phải đổi từ 0 thành 1 hoặc từ 1 thành 0.
''', ['1 1\n0\n1\n1', '2 3\n1 0\n2 3\n3 1 3', '3 3\n1 2 3\n4 0 5\n1 4 5'], _ghe, _ghe2,
    an=[('3 9\n0 1 2\n3 4 5\n4 2 5 4 2 1 4 2 3', 'Cả nhóm thắng sau chín lượt.'), ('3 9\n0 1 2\n3 4 5\n4 2 5 4 2 1 4 2 2', 'Lượt cuối cùng chọn sai luật.'), ('1 3\n1\n0\n1 1 1', 'Một người chuyển qua lại nhiều lần.'), ('1 2\n0\n1\n1 1', 'Quay về đúng chỗ cũ thì không thắng.')],
    lon=[(['1001 4001\n', ' '.join(map(str, range(1001))), '\n', ' '.join(map(str, range(1001, 2002))), '\n', ' '.join(map(str, _thang(list(range(1001)), list(range(1001, 2002)))))], 'N lớn nhất, cả nhóm thắng.'), (['1000 5000\n', ' '.join(map(str, range(1, 1001))), '\n0 ', ' '.join(map(str, range(1001, 2000))), '\n', ' '.join(f'{i % 1000 + 1} {i % 999 + 1001}' for i in range(2500))], 'M lớn nhất.')])


def _hen(r):
    n = r.randint(2, 8)
    canh = [(u, r.choice([v for v in range(1, n + 1) if v != u])) for u in range(1, n + 1) if r.random() < 0.8 or u == 1]
    co = {x for c in canh for x in c}
    canh += [(u, r.choice(sorted(co - {u}))) for u in range(1, n + 1) if u not in co]
    return '\n'.join([f'{n} {len(canh)}', *(f'{u} {v}' for u, v in canh)])


def _hen2(t):
    (n, _), *canh = dong(t)
    ke = {u: {b if a == u else a for a, b in canh if u in (a, b)} for u in range(1, n + 1)}
    dem = 0
    for x in range(1, n + 1):
        for y in range(1, n + 1):
            thay, hang = {(x, y)}, [(x, y)]
            for a, b in hang:
                moi = {(u, v) for u in ke[a] for v in ke[b]} - thay
                thay |= moi
                hang += moi
            dem += any(a == b for a, b in thay)
    return dem


bai('icpc22re-d', 5, 'Loang, tô hai màu', '''
Thành phố có N ngã tư và M con đường hai chiều, đi hết mỗi con đường mất đúng một phút. Ngã tư nào cũng có ít nhất một con đường.
Hai bạn xuất phát cùng lúc, mỗi bạn từ một ngã tư. Cứ mỗi phút, mỗi bạn chọn một con đường ở ngã tư mình đang đứng và đi hết con đường đó, không bạn nào được đứng yên. Hai bạn gặp nhau khi cùng đứng ở một ngã tư vào cùng một lúc, kể cả lúc xuất phát. Đi ngang qua nhau ở giữa đường thì không tính.
Hãy đếm số cặp ngã tư X và Y sao cho nếu bạn thứ nhất xuất phát từ X, bạn thứ hai xuất phát từ Y thì hai bạn có cách đi để gặp nhau.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm hai ngã tư U_i và V_i có đường nối với nhau, U_i khác V_i.
Ra: số cặp đếm được. Cặp X, Y và cặp Y, X được tính là hai cặp nếu X khác Y.
Giới hạn: 2 ≤ N ≤ 10000, 1 ≤ M ≤ 20000, 1 ≤ U_i, V_i ≤ N.
''', '''
n, m = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

mau = [-1] * (n + 1)
tong = 0
for goc in range(1, n + 1):
    if mau[goc] == -1:
        # Loang cả vùng, hai đầu mỗi con đường tô hai màu khác nhau
        mau[goc] = 0
        vung = [goc]
        to_duoc = True
        for u in vung:
            for v in ke[u]:
                if mau[v] == -1:
                    mau[v] = 1 - mau[u]
                    vung.append(v)
                elif mau[v] == mau[u]:
                    to_duoc = False
        den = sum(mau[u] for u in vung)
        trang = len(vung) - den
        tong += den ** 2 + trang ** 2 if to_duoc else len(vung) ** 2
print(tong)
''', '''
Hai ngã tư không đi được tới nhau thì hai bạn không bao giờ gặp. Vì vậy xét riêng từng vùng liên thông.
Hai bạn gặp nhau ở một ngã tư sau k phút nghĩa là có đường đi dài k từ X và đường đi dài k từ Y tới đó. Ghép lại thành một đường đi từ X tới Y có độ dài chẵn.
Ngược lại, có đường đi dài chẵn từ X tới Y thì hai bạn gặp nhau ở chính giữa. Vậy cần đếm các cặp nối được bằng một đường đi dài chẵn.
Tô hai màu xen kẽ cho các ngã tư. Nếu tô được, đường đi chẵn chỉ nối hai ngã tư cùng màu, nên cộng bình phương số ngã tư của mỗi màu. Nếu không tô được, vùng có vòng đi lẻ và mọi cặp trong vùng đều gặp nhau được.
''', ['4 3\n1 2\n2 3\n3 4', '5 4\n1 2\n2 3\n3 1\n4 5'], _hen, _hen2,
    an=[('2 1\n1 2', 'Chỉ có một con đường.'), ('4 4\n1 2\n2 3\n3 4\n4 1', 'Vòng đi có độ dài chẵn.'), ('6 6\n1 2\n2 3\n3 1\n3 4\n4 5\n5 6', 'Vòng đi lẻ nối với một nhánh dài.'), ('2 2\n1 2\n2 1', 'Có hai con đường nối cùng hai ngã tư.')],
    lon=[(['10000 20000\n', T(3, 10000, 0), '\n', E(4, 10000, 10001)], 'N và M lớn nhất.'), (['10000 9999\n', T(5, 10000, 2)], 'Thành phố không có vòng đi nào.'), (['10000 10000\n', '\n'.join(f'{i} {i + 1 if i % 5 else i - 4}' for i in range(1, 10001))], 'Rất nhiều vùng nhỏ, mỗi vùng là một vòng đi lẻ.')],
    ten={'U': '[x[0] for x in dong[1:]]', 'V': '[x[1] for x in dong[1:]]'}, ngoai=('X', 'Y'))


def _loi(r, k, lon):
    """Đa giác lồi ngẫu nhiên, đỉnh theo ngược chiều kim đồng hồ, không có ba đỉnh thẳng hàng."""
    while True:
        p = sorted({(r.randint(-lon, lon), r.randint(-lon, lon)) for _ in range(k)})
        vo = []
        for ds in (p, p[::-1]):
            nua = []
            for q in ds:
                while len(nua) > 1 and (nua[-1][0] - nua[-2][0]) * (q[1] - nua[-2][1]) - (nua[-1][1] - nua[-2][1]) * (q[0] - nua[-2][0]) <= 0:
                    nua.pop()
                nua.append(q)
            vo += nua[:-1]
        if len(vo) > 2:
            return vo


def _xx2(t):
    _, *p = dong(t)
    n = len(p)
    tich = [p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1] for i in range(n)]
    x = sum((p[i][0] + p[(i + 1) % n][0]) * tich[i] for i in range(n))
    y = sum((p[i][1] + p[(i + 1) % n][1]) * tich[i] for i in range(n))
    s = 3 * sum(tich)
    q = [(a * s - x, b * s - y) for a, b in p]

    def vao(i, j):
        """Hình chiếu của P_i lên cạnh từ P_j tới P_j+1 có dấu gì."""
        (a, b), (c, d) = q[j % n], q[(j + 1) % n]
        return q[i][0] * (c - a) + q[i][1] * (d - b)
    # Các đỉnh xa trọng tâm nhất so với hai bên ngăn cách các vùng lăn về từng cạnh
    dinh = [i for i in range(n) if vao(i, i - 1) >= 0 >= vao(i, i)]
    kq = [0] * n
    for i, j in zip(dinh, dinh[1:] + dinh[:1]):
        ds = [k % n for k in range(i, j if j > i else j + n)]
        day = next(k for k in ds if vao(k, k) <= 0 <= vao((k + 1) % n, k))
        kq[day] = (atan2(q[j][1], q[j][0]) - atan2(q[i][1], q[i][0])) % (2 * pi) / (2 * pi)
    return [f'{x:.4f}' for x in kq]


bai('icpc22re-e', 5, 'Hình học, trọng tâm của đa giác', '''
Một con xúc xắc phẳng có hình đa giác lồi N đỉnh, làm từ một chất liệu đều. Người ta đưa nó lên cao, xoay một góc ngẫu nhiên quanh trọng tâm (mọi góc có khả năng như nhau) rồi thả xuống mặt đất phẳng. Xúc xắc không nảy lên.
Gọi H là điểm trên mặt đất nằm ngay bên dưới trọng tâm. Nếu mọi điểm chạm đất đều ở bên phải H thì xúc xắc lăn sang trái, nếu mọi điểm chạm đất đều ở bên trái H thì xúc xắc lăn sang phải. Nó cứ lăn như vậy cho tới khi có một cạnh nằm sát đất và H thuộc cạnh đó thì dừng lại.
Với mỗi cạnh, hãy tính xác suất để xúc xắc dừng lại trên cạnh đó.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm tọa độ X_i, Y_i của một đỉnh. Các đỉnh được liệt kê ngược chiều kim đồng hồ, không có ba đỉnh nào thẳng hàng.
Ra: gồm N dòng, dòng thứ i là xác suất của cạnh nối đỉnh i với đỉnh i + 1 (dòng cuối là cạnh nối đỉnh N với đỉnh 1), viết với đúng 4 chữ số sau dấu chấm.
Giới hạn: 3 ≤ N ≤ 300, -10^6 ≤ X_i, Y_i ≤ 10^6.
''', '''
from math import atan2, pi

n = int(input())
p = [tuple(map(int, input().split())) for _ in range(n)]
p.append(p[0])

# Trọng tâm có tọa độ gx / g, gy / g
gx = gy = g = 0
for (x, y), (u, v) in zip(p, p[1:]):
    tich = x * v - u * y
    gx += (x + u) * tich
    gy += (y + v) * tich
    g += 3 * tich
# Phóng to g lần rồi dời trọng tâm về gốc tọa độ, khi đó mọi số vẫn là số nguyên
p = [(x * g - gx, y * g - gy) for x, y in p]
canh = [(u - x, v - y) for (x, y), (u, v) in zip(p, p[1:])]

def goc(a, b):
    """Góc quay ngược chiều kim đồng hồ từ vectơ a tới vectơ b."""
    return atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])

roi = [0.0] * n
for i in range(n):
    # Đỉnh i chạm đất khi hướng xuống nằm giữa hai pháp tuyến của cạnh i - 1 và cạnh i
    dx, dy = canh[i - 1]
    rong = goc(canh[i - 1], canh[i])
    # Hướng xuống ở trước hướng từ trọng tâm tới đỉnh thì lăn về cạnh i - 1, ở sau thì lăn về cạnh i
    truoc = min(rong, max(0, goc((dy, -dx), p[i])))
    roi[i - 1] += truoc
    roi[i] += rong - truoc

dung = [0.0] * n
for i in range(n):
    # Từ cạnh không đứng vững, xúc xắc lăn tiếp sang cạnh bên
    j = i
    while True:
        dx, dy = canh[j]
        if p[j][0] * dx + p[j][1] * dy > 0:
            j = (j - 1) % n
        elif p[j + 1][0] * dx + p[j + 1][1] * dy < 0:
            j = (j + 1) % n
        else:
            break
    dung[j] += roi[i]
for x in dung:
    print(f'{x / (2 * pi):.4f}')
''', '''
Chia đa giác thành các tam giác có đỉnh chung là gốc tọa độ, trọng tâm của đa giác là trung bình có trọng số (theo diện tích có dấu) trọng tâm của các tam giác đó.
Thay vì xoay xúc xắc, hãy giữ nó đứng yên và xoay hướng xuống đất. Với mỗi hướng, điểm chạm đất là đỉnh xa nhất theo hướng đó. Đỉnh i chạm đất khi hướng xuống nằm giữa hai hướng vuông góc với hai cạnh kề nó.
Khi đỉnh i chạm đất, hướng từ trọng tâm tới đỉnh i chia khoảng này làm hai phần: một phần làm xúc xắc lăn về cạnh trước, phần kia lăn về cạnh sau. Có khi cả khoảng nằm về một phía.
Nằm trên một cạnh rồi mà H ở ngoài cạnh thì xúc xắc lăn tiếp sang cạnh bên. Trọng tâm luôn thấp dần nên cuối cùng sẽ dừng. Dùng tích vô hướng với số nguyên để biết H nằm ở đâu so với hai đầu cạnh.
''', ['3\n0 0\n8 0\n0 4', '4\n0 0\n2 0\n2 2\n0 2', '4\n0 0\n12 0\n11 1\n1 1'], lambda r: '\n'.join([str(len(p := _loi(r, r.randint(3, 9), r.choice([4, 9, 30])))), *(f'{x} {y}' for x, y in p)]), _xx2,
    an=[('3\n-1000000 -1000000\n1000000 -1000000\n1000000 -999999', 'Tam giác rất dẹt.'), ('5\n0 0\n10 0\n14 3\n16 7\n16 8', 'Có nhiều cạnh ngắn, xúc xắc lăn qua vài cạnh rồi mới dừng.'), ('4\n0 -5\n1 0\n0 5\n-1 0', 'Hình thoi.')],
    lon=[(['300\n', '\n'.join(f'{x} {y}' for x, y in [(-1000000 + 13000 * i, 5 * i * (i - 1) - 100000) for i in range(150)] + [(1000000 - 13000 * i, 1000000 - 5 * i * (i - 1)) for i in range(150)])], 'N lớn nhất.'), ('4\n-1000000 -1000000\n1000000 -1000000\n1000000 1000000\n-1000000 1000000', 'Hình vuông lớn nhất.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'}, ngoai=('H',))


def _ve2(t):
    n, _, _, a, b = so(t)
    # Mọi cách vẽ: nhóm[i] là các tổng độ dài khi chỉ dùng i điểm đầu
    nhom = [[0], [0]]
    for i in range(2, n + 2):
        nhom.append(nhom[i - 1] + [x + i - 1 - j for j in range(i - 1) for x in nhom[j]])
    return f'{sum(nhom[-1]) / len(nhom[-1]) * (a * a + b * b) ** 0.5:.4f}'


bai('icpc22re-f', 4, 'Đếm bằng cách nhìn khác', '''
Trên mặt phẳng có N + 1 điểm thẳng hàng, cách đều nhau: điểm P_0 có tọa độ (X, Y), mỗi điểm tiếp theo có tọa độ x lớn hơn A và tọa độ y lớn hơn B so với điểm đứng trước.
Một bức vẽ gồm một số đoạn thẳng, có thể không có đoạn nào. Mỗi đoạn nối hai trong các điểm trên, và hai đoạn bất kỳ không được có điểm chung, kể cả ở đầu mút. Độ dài của bức vẽ là tổng độ dài các đoạn.
Xét tất cả các bức vẽ khác nhau. Độ dài trung bình của chúng là bao nhiêu?
Vào: một dòng gồm năm số N, X, Y, A, B.
Ra: độ dài trung bình, viết với đúng 4 chữ số sau dấu chấm.
Giới hạn: 1 ≤ N, X, Y, A, B ≤ 10000.
''', '''
from math import hypot

n, x, y, a, b = map(int, input().split())
print(f'{n / 2 * hypot(a, b):.4f}')
''', '''
Giữa N + 1 điểm có N khoảng trống nhỏ, mỗi khoảng dài bằng nhau. Mỗi bức vẽ phủ lên một số khoảng trống.
Hai đoạn không được chung đầu mút, nên các khoảng được phủ đứng liền nhau chắc chắn thuộc cùng một đoạn. Vậy biết khoảng nào được phủ thì biết đúng bức vẽ.
Ngược lại, chọn tập khoảng trống nào để phủ cũng được một bức vẽ. Do đó số bức vẽ bằng 2 mũ N, mỗi khoảng được phủ trong đúng một nửa số bức vẽ.
Trung bình mỗi bức vẽ phủ N / 2 khoảng. Độ dài mỗi khoảng tính bằng định lý Pytago từ A và B.
''', ['2 1 1 3 4', '5 7 2 1 2'], lambda r: ' '.join(map(str, (r.randint(1, 9), *(r.randint(1, 20) for _ in range(4))))), _ve2,
    an=[('1 5 5 1 1', 'Chỉ có hai điểm.'), ('10 1 10000 6 8', 'Khoảng cách giữa hai điểm liền nhau là số nguyên.')],
    lon=[('10000 10000 10000 10000 10000', 'Mọi số đều lớn nhất.'), ('9999 1 1 10000 1', 'N lẻ và lớn.')], ngoai=('P', 'x', 'y'))


def _bong(r):
    a, b = r.sample(range(-12, 13), 2)
    return f'{(n := r.randint(1, 6))} {r.randint(1, 5)} {a} {b}\n' + ' '.join(str(r.randint(min(a, b) - 5, max(a, b) + 5)) for _ in range(n))


def _bong2(t):
    (_, r, a, b), p = dong(t)
    # Lật trục để khung thành luôn nằm bên trái vạch
    if a > b:
        a, p = -a, [-x for x in p]
    return 'GOAL' if min(p) + r <= a else 'NO GOAL'


bai('icpc22re-g', 4, 'Rẽ nhánh theo hai phía', '''
Nhìn từ trên xuống, vạch cầu môn là dải nằm giữa hai đường thẳng x = X1 và x = X2. Phía ngoài của đường x = X1 là bên trong khung thành, phía ngoài của đường x = X2 là sân bóng.
Quả bóng là hình tròn bán kính R. Bàn thắng được công nhận khi có một thời điểm cả quả bóng nằm hẳn bên trong khung thành, chạm vào đường x = X1 cũng được tính.
Máy quay ghi lại tọa độ x của tâm bóng ở N thời điểm. Hãy cho biết có bàn thắng không.
Vào: dòng đầu là N, R, X1 và X2; dòng hai gồm N số P_i là tọa độ x của tâm bóng.
Ra: GOAL nếu có bàn thắng, NO GOAL nếu không.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ R ≤ 111, -10^6 ≤ X1, X2, P_i ≤ 10^6, X1 khác X2.
''', '''
n, r, x1, x2 = map(int, input().split())
p = list(map(int, input().split()))
if x1 < x2:
    # Khung thành nằm bên trái
    vao = min(p) + r <= x1
else:
    vao = max(p) - r >= x1
print('GOAL' if vao else 'NO GOAL')
''', '''
Trước hết phải biết khung thành nằm bên nào. Nếu X1 nhỏ hơn X2 thì khung thành ở bên trái đường x = X1, ngược lại thì ở bên phải.
Khi khung thành ở bên trái, bóng nằm hẳn bên trong nếu mép phải của bóng không vượt quá X1. Mép phải có tọa độ bằng tâm cộng bán kính.
Khi khung thành ở bên phải thì xét mép trái của bóng, có tọa độ bằng tâm trừ bán kính.
Chỉ cần một thời điểm thỏa là có bàn thắng, nên xét thời điểm bóng vào sâu nhất: tâm nhỏ nhất hoặc tâm lớn nhất.
''', ['3 2 5 1\n4 6 7', '4 3 0 10\n5 1 -2 6', '2 1 3 8\n9 2'], _bong, _bong2,
    an=[('1 1 0 1\n-1', 'Bóng vừa chạm đường x = X1 từ bên trong.'), ('1 1 1 0\n1', 'Tâm bóng nằm ngay trên đường x = X1.'), ('2 111 -1000000 1000000\n-1000000 1000000', 'Tọa độ ở hai đầu giới hạn.'), ('2 5 1000000 -1000000\n0 999995', 'Bóng còn ở trên vạch.')],
    lon=[(['1000 111 999000 5\n', R(3, 999, -1000000, 999110), ' 999111'], 'N lớn nhất, chỉ thời điểm cuối có bàn thắng.'), (['1000 1 -999999 -999998\n', R(4, 1000, -999999, 1000000)], 'Không thời điểm nào có bàn thắng.')])


def _hv2(t):
    n, d, k = so(t)
    dem = Counter()
    for p in permutations(range(n)):
        if [x for x in p if x < d] == list(range(d)):
            dem[sum(p[i] > p[j] for i in range(n) for j in range(i + 1, n))] += 1
    return [dem[i] for i in range(1, k + 1)]


bai('icpc22re-h', 5, 'Quy hoạch động, tổng cộng dồn', '''
Xét các hoán vị của N số từ 1 đến N. Một nghịch thế là một cặp vị trí mà số đứng trước lớn hơn số đứng sau.
Cho số D. Một hoán vị được chọn nếu sau khi xóa hết các số lớn hơn D, những số còn lại đứng theo thứ tự tăng dần. Ví dụ với D = 3, hoán vị 1 5 2 4 3 được chọn vì còn lại 1 2 3.
Với mỗi k từ 1 đến K, hãy đếm số hoán vị được chọn có đúng k nghịch thế.
Vào: một dòng gồm N, D và K.
Ra: gồm K dòng, dòng thứ k là số hoán vị đếm được chia cho 998244353 lấy số dư.
Giới hạn: 1 ≤ D ≤ N ≤ 300, 1 ≤ K ≤ 200.
''', '''
from itertools import accumulate

MOD = 998244353
n, d, k = map(int, input().split())
# dem[j]: số cách xếp các số đã xét mà có đúng j nghịch thế
dem = [1] + [0] * k
for i in range(d + 1, n + 1):
    # Chèn số i vào giữa i - 1 số nhỏ hơn, tạo thêm từ 0 đến i - 1 nghịch thế
    cong = [0, *accumulate(dem)]
    dem = [(cong[j + 1] - cong[max(0, j + 1 - i)]) % MOD for j in range(k + 1)]
print(*dem[1:], sep='\\n')
''', '''
Dựng hoán vị bằng cách chèn dần các số từ nhỏ tới lớn. D số đầu bắt buộc phải đứng tăng dần nên chỉ có một cách, chưa có nghịch thế nào.
Khi chèn số i vào hàng đã có i - 1 số nhỏ hơn, số nghịch thế tăng thêm đúng bằng số lượng số đứng sau nó. Có thể tăng 0, 1, ..., cho tới i - 1, mỗi cách một lần.
Gọi dem[j] là số cách có j nghịch thế. Sau khi chèn số i, dem mới tại j bằng tổng của i giá trị cũ dem[j], dem[j - 1], ..., dem[j - i + 1].
Cộng lại từ đầu mỗi lần thì chậm. Dùng mảng cộng dồn thì mỗi tổng chỉ cần một phép trừ, cả bài khoảng 60 nghìn bước.
''', ['4 2 5', '3 1 3'], lambda r: f'{(n := r.randint(1, 6))} {r.randint(1, n)} {r.randint(1, 16)}', _hv2,
    an=[('1 1 1', 'Chỉ có một hoán vị và không có nghịch thế nào.'), ('5 5 3', 'D bằng N nên mọi số phải đứng tăng dần.'), ('5 4 6', 'Chỉ có một số được chèn tự do.')],
    lon=[('300 1 200', 'N và K lớn nhất.'), ('300 300 200', 'D lớn nhất.'), ('300 150 200', 'D ở giữa.')], ngoai=('k',))


def _nt(r):
    n, q = r.randint(1, 8), r.randint(1, 5)
    return '\n'.join([f'{n} {q}', ' '.join(map(str, r.sample(range(1, n + 1), n))), *(f'{r.randint(1, n)} {r.randint(1, n)}' for _ in range(q))])


def _nt2(t):
    _, p, *hoi = dong(t)
    kq = []
    for i, j in hoi:
        a = p[:]
        a[i - 1], a[j - 1] = a[j - 1], a[i - 1]
        kq.append(sum(x > y for k, x in enumerate(a) for y in a[k:]))
    return kq


bai('icpc22re-i', 5, 'Đếm nghịch thế, ảnh hưởng của một lần đổi chỗ', '''
Lộc giữ một hoán vị bí mật P gồm các số từ 1 đến N. Một nghịch thế là một cặp vị trí mà số đứng trước lớn hơn số đứng sau.
Người chơi được hỏi Lộc các câu dạng: nếu đổi chỗ hai số ở vị trí i và j thì hoán vị có bao nhiêu nghịch thế? Mỗi câu hỏi chỉ là giả sử, hoán vị thật không thay đổi.
Trong đề gốc, thí sinh đóng vai người chơi và phải tìm ra hoán vị. Bản này bạn đóng vai Lộc, hãy trả lời Q câu hỏi.
Vào: dòng đầu là N và Q; dòng hai gồm N số của hoán vị P; Q dòng tiếp theo, mỗi dòng gồm hai vị trí i và j, có thể bằng nhau.
Ra: gồm Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ Q ≤ 100, 1 ≤ i, j ≤ N.
''', '''
from bisect import bisect, insort

n, q = map(int, input().split())
p = list(map(int, input().split()))

# Đếm nghịch thế ban đầu: với mỗi số, đếm các số lớn hơn đã đứng trước
goc = 0
da_xet = []
for x in p:
    goc += len(da_xet) - bisect(da_xet, x)
    insort(da_xet, x)

for _ in range(q):
    i, j = sorted(map(int, input().split()))
    a, b = p[i - 1], p[j - 1]
    # Các số đứng giữa và có giá trị nằm giữa a và b
    giua = sum(min(a, b) < x < max(a, b) for x in p[i:j - 1])
    if a < b:
        print(goc + 2 * giua + 1)
    elif a > b:
        print(goc - 2 * giua - 1)
    else:
        print(goc)
''', '''
Đếm lại từ đầu cho mỗi câu hỏi thì quá chậm. Hãy đếm số nghịch thế một lần rồi xem mỗi lần đổi chỗ làm nó thay đổi bao nhiêu.
Gọi hai số được đổi là a (đứng trước) và b (đứng sau). Các số nằm ngoài đoạn giữa hai vị trí không bị ảnh hưởng.
Xét một số x đứng giữa. Nếu x nhỏ hơn cả a và b, hoặc lớn hơn cả hai, thì đổi chỗ xong số nghịch thế liên quan tới x không đổi. Nếu x nằm giữa a và b thì thay đổi đúng 2.
Riêng cặp a và b thay đổi 1. Nếu a < b thì sau khi đổi, số nghịch thế tăng, còn a > b thì giảm. Để đếm ban đầu cho nhanh, giữ danh sách các số đã đi qua theo thứ tự tăng dần và tìm kiếm nhị phân trên đó.
''', ['5 3\n3 1 5 2 4\n1 3\n3 4\n2 2', '4 2\n4 3 2 1\n1 4\n4 1'], _nt, _nt2,
    an=[('1 1\n1\n1 1', 'Hoán vị chỉ có một số.'), ('6 3\n1 2 3 4 5 6\n1 6\n6 1\n3 4', 'Ban đầu không có nghịch thế nào.'), ('5 2\n5 1 2 3 4\n1 5\n2 4', 'Số đứng giữa có thể nhỏ hơn hoặc nằm giữa hai số được đổi.')],
    lon=[(['5000 100\n', ' '.join(map(str, random.Random(9).sample(range(1, 5001), 5000))), '\n', L(5, 99, [1, 5000], [1, 5000]), '\n1 5000'], 'N và Q lớn nhất.'), (['5000 100\n', ' '.join(map(str, range(5000, 0, -1))), '\n', L(6, 100, [1, 500], [4500, 5000])], 'Hoán vị giảm dần, số nghịch thế nhiều nhất.')],
    ten={'i': '[x[0] for x in dong[2:]]', 'j': '[x[1] for x in dong[2:]]'}, ngoai=('P',))


def _ic2(t):
    kq = []
    for s in t.split('\n')[:-1]:
        cho = {c: [i for i, x in enumerate(s) if x == c] for c in 'ICP'}
        kq.append(sum(1 for y in cho['C'] for z in cho['P'] if z - y > 1 for x in cho['I'] if y - x > 1 for u in cho['C'] if u - z > 1))
    return kq


bai('icpc22re-j', 5, 'Quy hoạch động, đếm cách chọn', '''
Cho xâu S gồm các chữ cái in hoa. Hãy đếm số cách chọn bốn vị trí trong xâu, kể từ trái sang phải, sao cho bốn chữ cái được chọn lần lượt là I, C, P, C và không có hai vị trí nào được chọn đứng cạnh nhau.
Vào: gồm nhiều dòng, mỗi dòng là một xâu S. Dòng cuối cùng chỉ có ký tự $ để báo hết dữ liệu.
Ra: với mỗi xâu, in số cách chọn trên một dòng.
Giới hạn: có ít nhất một xâu, mỗi xâu có ít nhất một chữ cái, tổng độ dài các xâu không quá 20000.
''', '''
MAU = 'ICPC'
s = input()
while s != '$':
    # Số cách chọn k chữ cái đầu của ICPC, dùng các vị trí cách vị trí đang xét ít nhất 2 bước (cu) hoặc 1 bước (nay)
    cu = nay = [1, 0, 0, 0, 0]
    for c in s:
        moi = nay[:]
        for k in range(4):
            if c == MAU[k]:
                moi[k + 1] += cu[k]
        cu, nay = nay, moi
    print(nay[4])
    s = input()
''', '''
Đếm trực tiếp mọi bộ bốn vị trí thì quá nhiều. Hãy đi từ trái sang phải và đếm số cách chọn được I, rồi IC, rồi ICP, rồi ICPC.
Khi gặp một chữ cái, xem nó có thể là chữ thứ mấy của ICPC. Nếu là chữ thứ k thì mỗi cách chọn k - 1 chữ trước đó cho thêm một cách mới.
Điều kiện không đứng cạnh nhau: chữ được chọn trước đó phải cách vị trí hiện tại ít nhất 2 bước. Vì vậy cần dùng số đếm của lúc chưa xét chữ cái liền trước.
Giữ hai bộ số đếm: một bộ tính tới chữ liền trước, một bộ tính tới chữ trước nữa. Chữ C xuất hiện hai lần trong ICPC nên phải xét cả hai vai trò của nó.
''', ['IXCXPXC\nICPC\nIIACBPDCC\n$', 'PCPIC\n$'], lambda r: '\n'.join([*(''.join(r.choice('ICPCX') for _ in range(r.randint(1, 14))) for _ in range(r.randint(1, 3))), '$']), _ic2,
    an=[('C\n$', 'Xâu chỉ có một chữ cái.'), ('ICCPPCC\n$', 'Có những cặp chữ đứng cạnh nhau.'), ('ICPCICPCICPC\n$', 'Nhiều chữ được dùng ở nhiều vai trò.')],
    lon=[([X(100, 'ICPCXYICCPPIIC' * 14 + 'ABCP', '\n'), '\n$'], 'Nhiều xâu nhất.'), ([S(3, 20000, 'ICPC'), '\n$'], 'Một xâu dài nhất.')])


def _kd(r):
    n = r.randint(2, 7)
    ma = r.sample(range(1, n + 1), n)
    return '\n'.join([f'{n} {r.randint(1, n // 2)}', ' '.join(str(r.randint(0, 20)) for _ in range(n)), *(f'{ma[i]} {ma[r.randrange(i)]}' for i in range(1, n))])


def _kd2(t):
    (n, k), a, *canh = dong(t)
    ke = {u: {x for c in canh for x in c if u in c and x != u} for u in range(1, n + 1)}

    def duong(u, v, cha=0):
        if u == v:
            return {u}
        return next(({u} | p for w in ke[u] - {cha} for p in [duong(w, v, u)] if p), None)
    ds = [(a[u - 1] + a[v - 1], duong(u, v)) for u in range(1, n + 1) for v in range(u + 1, n + 1)]
    kq = [max(g for g, _ in b) for b in combinations(ds, k) if len(set().union(*(d for _, d in b))) == sum(len(d) for _, d in b)]
    return min(kq, default=-1)


bai('icpc22re-k', 5, 'Tìm kiếm nhị phân, tham lam trên cây', '''
Một cây gồm N đỉnh đánh số từ 1 đến N và N - 1 cạnh, đi được từ đỉnh này tới mọi đỉnh khác. Đỉnh i mang nhãn A_i.
Cần chọn K đường đi trên cây sao cho mỗi đường có hai đầu mút khác nhau và không có đỉnh nào thuộc hai đường. Chi phí của một đường là tổng nhãn của hai đầu mút.
Hãy chọn sao cho chi phí của đường đắt nhất là nhỏ nhất.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i; N - 1 dòng cuối, mỗi dòng gồm hai đỉnh U_i và V_i có cạnh nối với nhau.
Ra: chi phí nhỏ nhất của đường đắt nhất, hoặc -1 nếu không chọn được K đường.
Giới hạn: 2 ≤ N ≤ 1000, 1 ≤ K ≤ N / 2, 0 ≤ A_i ≤ 10^9, 1 ≤ U_i, V_i ≤ N.
''', '''
VO_CUNG = 10 ** 10
n, k = map(int, input().split())
a = [VO_CUNG, *map(int, input().split())]
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)
cha = [0] * (n + 1)
thu_tu = [1]
for u in thu_tu:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            thu_tu.append(v)

def so_duong(muc):
    """Số đường nhiều nhất chọn được khi chi phí mỗi đường không quá muc."""
    # nhat[u], nhi[u]: hai nhãn nhỏ nhất của các đầu mút còn kéo được tới u
    nhat, nhi = a[:], [VO_CUNG] * (n + 1)
    dem = 0
    for u in reversed(thu_tu):
        if nhat[u] + nhi[u] <= muc:
            dem += 1
        else:
            # Kéo đầu mút có nhãn nhỏ nhất lên đỉnh cha
            x, p = nhat[u], cha[u]
            if x < nhat[p]:
                nhat[p], nhi[p] = x, nhat[p]
            elif x < nhi[p]:
                nhi[p] = x
    return dem

thap, cao = 0, 2 * 10 ** 9 + 1
while thap < cao:
    giua = (thap + cao) // 2
    if so_duong(giua) >= k:
        cao = giua
    else:
        thap = giua + 1
print(thap if thap <= 2 * 10 ** 9 else -1)
''', '''
Đoán trước chi phí tối đa của mỗi đường. Nếu với mức này chọn được ít nhất K đường thì thử mức nhỏ hơn, không thì phải tăng mức lên. Đó là tìm kiếm nhị phân.
Còn lại bài toán: với một mức cho trước, chọn được nhiều nhất bao nhiêu đường không chung đỉnh? Chọn một đỉnh làm gốc rồi xét các đỉnh từ dưới lên.
Tại mỗi đỉnh, nhìn các đầu mút có thể kéo tới đây: chính đỉnh này và các đầu mút từ những nhánh con còn tự do. Nếu hai nhãn nhỏ nhất có tổng không quá mức thì ghép ngay thành một đường. Ghép sớm không thiệt vì mỗi đỉnh chỉ thuộc một đường.
Nếu chưa ghép được, chỉ một đầu mút được kéo tiếp lên đỉnh cha, nên giữ nhãn nhỏ nhất. Mỗi lần thử đi qua cây một lượt, cần khoảng 31 lần thử.
''', ['5 2\n5 1 8 2 9\n1 2\n2 3\n3 4\n4 5', '4 2\n1 2 3 4\n2 1\n2 3\n2 4'], _kd, _kd2,
    an=[('2 1\n0 0\n1 2', 'Chỉ có một đường.'), ('6 3\n1 1 1 1 1 1\n1 2\n1 3\n1 4\n1 5\n1 6', 'Mọi cạnh đều chung một đỉnh.'), ('2 1\n1000000000 1000000000\n2 1', 'Nhãn lớn nhất.'), ('6 2\n1 9 9 9 9 1\n1 2\n2 3\n3 4\n4 5\n5 6', 'Một đường dài rẻ nhất lại chiếm hết các đỉnh.')],
    lon=[(['1000 500\n', R(3, 1000, 0, 1000000000), '\n', T(4, 1000, 1)], 'N và K lớn nhất.'), (['1000 200\n', R(5, 1000, 0, 1000000000), '\n', T(6, 1000, 0)], 'Cây bất kỳ.')],
    ten={'A': 'dong[1]', 'U': '[x[0] for x in dong[2:]]', 'V': '[x[1] for x in dong[2:]]'})


def _tu2(t):
    d, kq = t.split('\n')[1:], []
    for s, k in zip(d[::2], d[1::2]):
        k = int(k)
        kq.append(next((''.join(p) for p in permutations(sorted(s)) if not any(len(set(p[i:i + k])) == 1 for i in range(len(p) - k + 1))), 'OH NO!'))
    return kq


bai('icpc22re-l', 5, 'Tham lam có kiểm tra trước', '''
Cho xâu S gồm các chữ cái thường và số K. Hãy đổi thứ tự các chữ cái của S để không có K chữ cái giống nhau nào đứng liền nhau. Trong các cách xếp như vậy, tìm xâu đứng đầu tiên theo thứ tự từ điển.
Có T bộ dữ liệu, xét riêng từng bộ.
Vào: dòng đầu là số T; mỗi bộ gồm hai dòng, dòng đầu là xâu S, dòng sau là số K.
Ra: gồm T dòng, mỗi dòng là xâu tìm được, hoặc OH NO! nếu không có cách xếp nào.
Giới hạn: 1 ≤ T ≤ 100, mỗi xâu có ít nhất một chữ cái, tổng độ dài các xâu không quá 1000, 1 ≤ K ≤ 1000.
''', '''
from collections import Counter

def xep(s, k):
    con = Counter(s)
    kq = ''
    dai = 0  # số chữ giống nhau liền nhau ở cuối kq
    for _ in s:
        for c in sorted(con):
            moi = dai + 1 if kq[-1:] == c else 1
            if moi < k:
                con[c] -= 1
                tong = con.total()
                # Giữa các chữ khác có đủ chỗ để chèn mọi chữ x không
                if all(m <= (tong - m) * (k - 1) + (k - 1 - moi if x == c else k - 1) for x, m in con.items()):
                    break
                con[c] += 1
        else:
            return 'OH NO!'
        kq += c
        dai = moi
        if con[c] == 0:
            del con[c]
    return kq

t = int(input())
for _ in range(t):
    s = input()
    k = int(input())
    print(xep(s, k))
''', '''
Muốn xâu đứng đầu theo thứ tự từ điển, hãy điền từng chữ từ trái sang phải và mỗi lần thử chữ nhỏ nhất trước.
Chọn chữ nhỏ nhất đôi khi làm phần còn lại không xếp được nữa. Vì vậy trước khi chọn phải kiểm tra: các chữ còn lại có xếp được không?
Khó khăn duy nhất là một chữ x còn quá nhiều. Các chữ khác chia hàng thành từng khoảng, mỗi khoảng chứa nhiều nhất K - 1 chữ x. Nếu còn m chữ x và các chữ khác có tổng là t thì cần m không quá (t + 1) x (K - 1).
Riêng với chữ vừa điền, khoảng đầu tiên đã bị dùng mất một phần: phải trừ đi số chữ giống nhau đang đứng liền ở cuối. Với K = 1 thì không bao giờ xếp được.
''', ['3\naabbb\n2\naaab\n3\naaab\n2', '2\nzyx\n1\nccbbaa\n3'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *(x for _ in range(t) for x in (''.join(r.choice('aabbc') for _ in range(r.randint(1, 7))), str(r.randint(1, 4))))]), _tu2,
    an=[('1\na\n1', 'K bằng 1 thì không xếp được.'), ('1\na\n2', 'Xâu chỉ có một chữ cái.'), ('2\nabbbb\n3\nabbbbb\n3', 'Vừa đủ chỗ và thiếu một chỗ.'), ('1\nabcabcaaa\n2', 'Chữ a phải đứng xen kẽ ngay từ đầu.')],
    lon=[(['100\n', '\n'.join(f"{'a' * (i % 5 + 1) + 'b' * (i % 4) + 'z' * (i % 2)}\n{i % 4 + 1}" for i in range(99)), '\n', S(3, 400, 'abcdefz'), '\n1000'], 'T và K lớn nhất.'), (['1\n', S(4, 500, 'abcdefghijklmnopqrstuvwxyz'), X(500, 'a'), '\n2'], 'Chữ a chiếm một nửa xâu.'), (['1\n', X(250, 'z'), X(750, 'm'), '\n4'], 'Vừa đủ chỗ để xếp.')],
    ten={'T': 'int(dong[0][0])', 'K': '[int(x[0]) for x in dong[2::2]]'})


def _gx2(t):
    kq = []
    for a, b, c, d in dong(t)[1:]:
        ds = sorted({x ^ y for x in range(a, b + 1) for y in range(c, d + 1)})
        kq.append(ds[(len(ds) - 1) // 2])
    return kq


bai('icpc22re-m', 5, 'Đếm theo từng bit, ghi nhớ kết quả', '''
Phép XOR của hai số x và y, trong Python viết là x ^ y, so sánh từng bit của hai số: bit nào khác nhau thì kết quả là 1, giống nhau thì là 0.
Cho bốn số A, B, C, D. Gọi S là tập các giá trị x ^ y với x từ A đến B, y từ C đến D. Trong S, mỗi giá trị chỉ được tính một lần dù có nhiều cặp x, y cho cùng giá trị đó.
Xếp các số của S theo thứ tự tăng dần. Nếu có n số thì số đứng giữa là số thứ n / 2 khi n chẵn, là số thứ (n + 1) / 2 khi n lẻ. Hãy tìm số đứng giữa.
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng gồm bốn số A, B, C, D.
Ra: gồm T dòng, mỗi dòng là số đứng giữa ứng với một dòng dữ liệu.
Giới hạn: 1 ≤ T ≤ 10, 0 ≤ A ≤ B ≤ 10^18, 0 ≤ C ≤ D ≤ 10^18.
''', '''
from functools import cache

def so_giua(a, b, c, d):
    def di_tiep(tinh_trang, i, bit):
        """Các tình trạng có được sau khi chọn bit thứ i của x và y sao cho x ^ y có bit này bằng bit."""
        moi = set()
        for sat_a, sat_b, sat_c, sat_d in tinh_trang:
            for x in (0, 1):
                y = x ^ bit
                if (not sat_a or x >= a >> i & 1) and (not sat_b or x <= b >> i & 1) and \\
                        (not sat_c or y >= c >> i & 1) and (not sat_d or y <= d >> i & 1):
                    moi.add((sat_a and x == a >> i & 1, sat_b and x == b >> i & 1,
                             sat_c and y == c >> i & 1, sat_d and y == d >> i & 1))
        return frozenset(moi)

    @cache
    def dem(tinh_trang, i):
        """Số cách điền i bit cuối của x ^ y."""
        # x hoặc y chọn tùy ý được thì mọi cách điền đều có mặt
        if any(not (sat_a or sat_b) or not (sat_c or sat_d) for sat_a, sat_b, sat_c, sat_d in tinh_trang):
            return 2 ** i
        if i == 0 or not tinh_trang:
            return len(tinh_trang) > 0
        return dem(di_tiep(tinh_trang, i - 1, 0), i - 1) + dem(di_tiep(tinh_trang, i - 1, 1), i - 1)

    # sat_a: các bit đã chọn của x giống hệt của a; tương tự với b, c, d
    tinh_trang = frozenset({(True, True, True, True)})
    can = (dem(tinh_trang, 60) + 1) // 2
    kq = 0
    for i in range(59, -1, -1):
        nho = di_tiep(tinh_trang, i, 0)
        bit = int(can > dem(nho, i))
        if bit:
            can -= dem(nho, i)
            nho = di_tiep(tinh_trang, i, 1)
        tinh_trang = nho
        kq = 2 * kq + bit
    return kq

t = int(input())
for _ in range(t):
    print(so_giua(*map(int, input().split())))
''', '''
Tìm số đứng giữa bằng cách chọn từng bit từ cao xuống thấp. Muốn vậy phải đếm được: sau khi đã chọn các bit cao của x ^ y, có bao nhiêu cách điền các bit thấp để được một số trong S?
Khi chọn dần các bit của x, chỉ cần nhớ phần đã chọn có đang giống hệt A không, có đang giống hệt B không. Giống A thì bit tiếp theo không được nhỏ hơn bit của A, giống B thì không được lớn hơn bit của B. Với y cũng vậy.
Mỗi giá trị chỉ được đếm một lần, trong khi nhiều cặp x, y cho cùng một giá trị. Vì vậy phải nhớ cả tập các tình trạng có thể xảy ra ứng với phần đã chọn, không được cộng riêng từng tình trạng.
Nếu trong tập có tình trạng mà x (hoặc y) đã được chọn tùy ý, thì với bất kỳ y nào cũng chọn được x để ra mọi giá trị, nên có 2 mũ i cách. Nhờ vậy số tập khác nhau phải xét rất ít, ghi nhớ lại là đủ nhanh.
''', ['2\n2 4 1 3\n5 6 9 12', '1\n0 0 7 7'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *('{} {} {} {}'.format(*sorted((r.randint(0, 40), r.randint(0, 40))), *sorted((r.randint(0, 40), r.randint(0, 40)))) for _ in range(t))]), _gx2,
    an=[('1\n0 0 0 0', 'Tập S chỉ có số 0.'), ('2\n0 7 0 7\n1 1 1 8', 'Đoạn dài đúng lũy thừa của 2; x chỉ có một giá trị.'), ('1\n7 8 7 8', 'Hai số liền nhau khác nhau ở mọi bit.')],
    lon=[('10\n0 1000000000000000000 0 1000000000000000000\n1000000000000000000 1000000000000000000 1000000000000000000 1000000000000000000\n1 999999999999999999 576460752303423488 576460752303423489\n576460752303423487 576460752303423488 576460752303423487 576460752303423488\n123456789012345678 123456789012345690 987654321098765432 987654321098765500\n500000000000000000 500000000000001000 3 90\n314159265358979323 314159265358999999 271828182845904523 271828182845999999\n0 1 0 1000000000000000000\n999999999999999990 1000000000000000000 999999999999999990 1000000000000000000\n5 6 7 8', 'T lớn nhất, các số rất lớn.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]', 'C': '[x[2] for x in dong[1:]]', 'D': '[x[3] for x in dong[1:]]'}, ngoai=('x', 'y', 'n', 'S'))
