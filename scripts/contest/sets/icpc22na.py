"""ICPC Việt Nam 2022, vòng Quốc gia. PyHero viết lại đề, lời giải và test.

Đề gốc nhận mọi đáp án đúng ở bài K và L, bài D là bài hỏi đáp với máy chấm. Bản này đổi câu hỏi để chỉ có một đáp án.
"""
from itertools import combinations_with_replacement, product
from math import gcd

from kit import G, M, R, T, X, bai, dong, so


def _ban(r):
    n, q = r.randint(1, 5), r.randint(1, 10)
    ra, s = [f'{n} {q}'], 1
    for i in range(q):
        k = '?' if i == q - 1 else r.choice('AA?QQC')
        u, v = r.randint(1, n), r.randint(1, n)
        ra.append('C' if k == 'C' else f'Q {r.randrange(s)} {u} {v}' if k == 'Q' else f'{k} {u} {v}')
        s += k == 'C'
    return '\n'.join(ra)


def _ban2(t):
    dau, *viec = t.split('\n')
    n = so(dau)[0]
    canh, ban, kq = [], [[]], ''

    def noi(ds, u, v):
        vung = {u}
        for _ in range(n):
            vung |= {b if a in vung else a for a, b in ds if a in vung or b in vung}
        return 'Y' if v in vung else 'N'
    for x in viec:
        k, *a = x.split()
        a = list(map(int, a))
        if k == 'A':
            canh.append(a)
        elif k == 'C':
            ban.append(canh[:])
        else:
            kq += noi(canh if k == '?' else ban[a[0]], *a[-2:])
    return kq


bai('icpc22na-a', 5, 'Nhóm rời nhau có ghi thời điểm', '''
Hệ thống quản lý phiên bản của một mạng gồm N máy tính, lúc đầu chưa có dây nối nào. Hệ thống lưu các bản chụp của mạng, đánh số từ 0 theo thứ tự thời gian. Bản chụp số 0 là mạng lúc đầu.
Có Q thao tác, mỗi thao tác thuộc một trong bốn loại:
A u v: thêm một dây nối hai máy u và v.
? u v: hỏi trong mạng hiện tại, hai máy u và v có liên lạc được với nhau không.
C: chụp lại mạng hiện tại thành một bản chụp mới.
Q s u v: hỏi trong bản chụp số s, hai máy u và v có liên lạc được với nhau không. Bản chụp này đã có.
Hai máy liên lạc được với nhau khi đi được từ máy này tới máy kia qua các dây nối. Một máy luôn liên lạc được với chính nó.
Vào: dòng đầu là N và Q; Q dòng tiếp theo, mỗi dòng là một thao tác.
Ra: một dòng gồm các chữ cái viết liền, mỗi câu hỏi ứng với một chữ: Y nếu liên lạc được, N nếu không. Có ít nhất một câu hỏi.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ Q ≤ 20000, 1 ≤ u, v ≤ N. Có không quá 3000 câu hỏi.
''', '''
n, q = map(int, input().split())
cha = list(range(n + 1))
co = [1] * (n + 1)
# luc[x]: bản chụp đầu tiên mà x đã được nối vào cha[x]
luc = [0] * (n + 1)

def dai_dien(x, ban):
    """Máy đại diện của nhóm chứa x, chỉ tính các dây đã có trong bản chụp số ban."""
    while cha[x] != x and luc[x] <= ban:
        x = cha[x]
    return x

moi_nhat = 1  # số của bản chụp sắp được tạo
kq = []
for _ in range(q):
    loai, *so = input().split()
    so = list(map(int, so))
    if loai == 'C':
        moi_nhat += 1
    elif loai == 'A':
        u, v = (dai_dien(x, moi_nhat) for x in so)
        if u != v:
            # Nối nhóm nhỏ vào nhóm lớn để đường lên đại diện luôn ngắn
            if co[u] > co[v]:
                u, v = v, u
            cha[u] = v
            co[v] += co[u]
            luc[u] = moi_nhat
    else:
        *ban, u, v = so
        s = ban[0] if ban else moi_nhat
        kq.append('Y' if dai_dien(u, s) == dai_dien(v, s) else 'N')
print(''.join(kq))
''', '''
Nếu chỉ hỏi mạng hiện tại thì dùng cấu trúc các nhóm rời nhau: mỗi máy nhớ một máy cha, đi lên mãi thì gặp máy đại diện của nhóm.
Với các bản chụp cũ, chép lại cả cấu trúc cho mỗi bản thì quá tốn. Dây chỉ được thêm chứ không bao giờ bị bỏ, hãy tận dụng điều này.
Mỗi lần nối hai nhóm chỉ có đúng một máy đại diện được gắn thêm cha. Ghi lại lần nối đó thuộc về bản chụp thứ mấy.
Muốn hỏi trong bản chụp s thì khi đi lên chỉ đi qua các mối nối có từ bản chụp s trở về trước. Không được rút ngắn đường đi vì sẽ làm mất thông tin cũ, nhưng nối nhóm nhỏ vào nhóm lớn thì đường lên chỉ dài khoảng vài chục bước.
''', ['5 8\nA 1 2\nC\nA 2 3\n? 1 3\nQ 1 1 3\nQ 1 1 2\nQ 0 1 2\n? 4 4', '3 5\nC\nC\nA 3 1\nQ 2 3 1\n? 3 1'], _ban, _ban2,
    an=[('1 1\n? 1 1', 'Chỉ có một máy.'), ('4 7\nA 1 2\nA 3 4\nC\nA 2 3\nC\nQ 1 1 4\nQ 2 1 4', 'Hai nhóm được nối ở bản chụp sau.'), ('2 4\nA 1 2\nA 1 2\nA 2 2\n? 1 2', 'Nối lại hai máy đã nối, nối máy với chính nó.')],
    lon=[(['20000 20000\n', '\n'.join(f'Q {i // 28} {i // 3 + 1} {i // 2 + 1}' if i % 14 == 6 else f'? {i // 2 + 1} {i}' if i % 14 == 13 else 'C' if i % 14 == 5 else f'A {i} {i + 1}' for i in range(1, 20000)), '\n? 1 20000'], 'N và Q lớn nhất.'), (['20000 20000\n', '\n'.join(f'A {i % 10000 + 1} {i % 10000 + 1 + 2 ** (i // 1300)}' for i in range(12999)), '\n', X(1001, 'C', '\n'), '\n', M(5, 2000, ['?', [1, 20000], [1, 20000]], ['Q', [0, 1001], [1, 20000], [1, 20000]]), '\n', X(4000, 'A 1 1', '\n')], 'Các nhóm được gộp dần thành nhóm lớn.')],
    ten={'N': 'int(dong[0][0])', 'Q': 'int(dong[0][1])', 'u': '[int(x[-2]) for x in dong[1:] if len(x) > 1]', 'v': '[int(x[-1]) for x in dong[1:] if len(x) > 1]'})


def _np(r):
    m = r.randint(1, 5)
    tat_ca = [''.join(x) for x in product('01', repeat=m)]
    n = r.randint(1, min(6, len(tat_ca)))
    ds = r.sample(tat_ca, n)
    if r.random() < 0.5:
        # Thêm dần các kết quả còn thiếu để có tập đẹp
        while len(ds) < 7:
            them = {''.join(sorted(c)[1] for c in zip(*x)) for x in combinations_with_replacement(ds, 3)} - set(ds)
            if not them:
                break
            ds.append(min(them))
    n = len(ds)
    return '\n'.join([f'{n} {m} {r.randrange(1, n + 1, 2)}', *ds])


def _np2(t):
    dau, *ds = t.split('\n')
    k = so(dau)[2]
    return 'YES' if all(''.join(sorted(c)[k // 2] for c in zip(*x)) in ds for x in combinations_with_replacement(ds, k)) else 'NO'


bai('icpc22na-b', 5, 'Ràng buộc từng cặp vị trí, bit', '''
Cho K xâu nhị phân dài bằng nhau, K là số lẻ. Kết quả bỏ phiếu của K xâu này là một xâu cùng độ dài: ở mỗi vị trí, chữ số nào có nhiều xâu mang hơn thì được chọn. Ví dụ kết quả bỏ phiếu của 100, 111, 010 là 110.
Có N xâu nhị phân khác nhau, mỗi xâu dài M. Tập N xâu này được gọi là tập tốt nếu lấy K xâu bất kỳ trong tập (một xâu được lấy nhiều lần cũng được) thì kết quả bỏ phiếu luôn là một xâu trong tập.
Hãy cho biết tập đã cho có phải là tập tốt không.
Vào: dòng đầu là N, M và K; N dòng tiếp theo, mỗi dòng là một xâu nhị phân.
Ra: YES nếu là tập tốt, NO nếu không phải.
Giới hạn: 1 ≤ K ≤ N ≤ 200, 1 ≤ M ≤ 200, K là số lẻ.
''', '''
n, m, k = map(int, input().split())
xau = [int(input()[::-1], 2) for _ in range(n)]  # bit thứ i là ký tự thứ i

# Đếm các xâu mà mọi cặp vị trí đều giống một xâu nào đó trong tập
dau = [0]  # phần đầu của các xâu như vậy
for i in range(m):
    day = (1 << i) - 1
    moi = []
    for bit in (0, 1):
        nhom = [x for x in xau if x >> i & 1 == bit]
        # Các vị trí từng mang chữ số 1, chữ số 0 khi vị trí i mang chữ số bit
        co_1 = co_0 = 0
        for x in nhom:
            co_1 |= x
            co_0 |= ~x
        if nhom:
            moi += [d | bit << i for d in dau if d & ~co_1 == 0 and (d ^ day) & ~co_0 == 0]
    dau = moi
    if len(dau) > n:
        break
print('YES' if k == 1 or len(dau) == n else 'NO')
''', '''
Với K = 1 thì tập nào cũng tốt. Với K lớn hơn, hãy chỉ ra rằng tốt với K = 3 thì cũng tốt với mọi K lẻ khác và ngược lại: lấy ba xâu với số lần khéo chọn thì kết quả bỏ phiếu của K xâu giống hệt của ba xâu.
Xét hai vị trí bất kỳ. Trong kết quả bỏ phiếu, cặp chữ số ở hai vị trí này luôn giống cặp chữ số của ít nhất một xâu đã lấy, vì mỗi chữ số thắng đều có hơn nửa số xâu mang nó.
Vì vậy xâu nào bỏ phiếu ra được thì mọi cặp vị trí của nó đều phải xuất hiện trong tập. Người ta chứng minh được điều ngược lại cũng đúng: xâu nào có mọi cặp vị trí đều xuất hiện trong tập thì tạo ra được bằng cách bỏ phiếu nhiều lần.
Đếm các xâu có mọi cặp vị trí đều hợp lệ, dựng dần từ trái sang phải. Phần đầu nào hợp lệ cũng kéo dài được tới hết, nên khi có quá N phần đầu thì dừng ngay và trả lời NO. Dùng phép toán bit để kiểm tra một lúc mọi vị trí.
''', ['4 3 3\n000\n011\n101\n001', '3 3 3\n110\n101\n011'], _np, _np2,
    an=[('1 1 1\n0', 'Tập chỉ có một xâu.'), ('3 4 1\n1100\n0011\n1010', 'K bằng 1 nên luôn là tập tốt.'), ('5 4 5\n0000\n0001\n0011\n0111\n1111', 'Các xâu tạo thành một chuỗi tăng dần.'), ('4 3 3\n100\n010\n001\n111', 'Ba xâu đầu bỏ phiếu ra 000.')],
    lon=[(['200 200 199\n', '\n'.join('1' * i + '0' * (200 - i) for i in range(1, 201))], 'N, M và K lớn nhất, là tập tốt.'), (['200 200 3\n', G(3, 200, 200, '01')], 'Các xâu bất kỳ.'), (['200 200 101\n', '\n'.join('0' * i + '1' + '0' * (199 - i) for i in range(199)), '\n', X(200, '0')], 'Mỗi xâu có nhiều nhất một chữ số 1.'), (['128 200 3\n', '\n'.join(f'{i:07b}' + '01' * 96 + '1' for i in range(128))], 'Bảy vị trí đầu nhận mọi giá trị có thể.')])


def _nt2(t):
    kq = []
    for n in so(t)[1:]:
        uoc, x, d = [], n, 2
        while d * d <= x:
            while x % d == 0:
                uoc.append(d)
                x //= d
            d += 1
        uoc += [x] * (x > 1)
        dep = n > 1 and len(set(uoc)) == len(uoc) and not any(all(y % z for z in range(2, int(y ** 0.5) + 1)) for a, b in zip(uoc, uoc[1:]) for y in range(a + 1, b))
        kq.append('NICE' if dep else 'UGLY')
    return kq


bai('icpc22na-c', 5, 'Sàng nguyên tố, kiểm tra nguyên tố nhanh', '''
Số nguyên dương N được gọi là số đẹp nếu N là một số nguyên tố, hoặc là tích của nhiều số nguyên tố khác nhau đứng liền nhau trong dãy các số nguyên tố 2, 3, 5, 7, 11, 13, ... Ví dụ 6 = 2 x 3 và 1001 = 7 x 11 x 13 là số đẹp, còn 10 = 2 x 5 và 4 = 2 x 2 thì không.
Có T số, hãy cho biết mỗi số có phải là số đẹp không.
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng là một số N.
Ra: gồm T dòng, mỗi dòng ghi NICE nếu là số đẹp, ghi UGLY nếu không phải.
Giới hạn: 1 ≤ T ≤ 300, 1 ≤ N ≤ 10^10.
''', '''
from math import isqrt

t = int(input())
cac_so = [int(input()) for _ in range(t)]
LON = max(cac_so)
CAN = isqrt(LON) + 100  # hơn căn bậc hai của số lớn nhất một chút

sang = bytearray([1]) * CAN
sang[:2] = b'\\0\\0'
for i in range(2, isqrt(CAN) + 1):
    if sang[i]:
        sang[i * i::i] = bytes(len(range(i * i, CAN, i)))
nguyen_to = [i for i in range(CAN) if sang[i]]

# Tích của từ hai số nguyên tố liên tiếp trở lên
tich_dep = set()
for i, p in enumerate(nguyen_to):
    j = i + 1
    while j < len(nguyen_to) and p * nguyen_to[j] <= LON:
        p *= nguyen_to[j]
        tich_dep.add(p)
        j += 1

def la_nguyen_to(x):
    """Phép thử Miller - Rabin, đúng với mọi số không quá 10^10."""
    if x < CAN:
        return sang[x] == 1
    d, r = x - 1, 0
    while d % 2 == 0:
        d //= 2
        r += 1
    for a in (2, 3, 5, 7, 11):
        y = pow(a, d, x)
        if y not in (1, x - 1) and all(pow(y, 2 ** i, x) != x - 1 for i in range(1, r)):
            return False
    return True

for x in cac_so:
    print('NICE' if x in tich_dep or la_nguyen_to(x) else 'UGLY')
''', '''
Chia làm hai trường hợp: N là số nguyên tố, hoặc N là tích của ít nhất hai số nguyên tố liên tiếp.
Ở trường hợp sau, số nguyên tố nhỏ nhất không quá 100 nghìn. Vì vậy có thể sàng các số nguyên tố tới khoảng 100 nghìn rồi tính sẵn mọi tích như vậy, chỉ có khoảng 10 nghìn tích.
Với trường hợp đầu, thử chia N cho mọi số nguyên tố tới 100 nghìn thì chậm khi có hàng trăm số lớn. Cần một phép thử nhanh hơn.
Phép thử Miller - Rabin dựa vào tính chất: nếu N là số nguyên tố thì a mũ N - 1 chia N luôn dư 1. Thử với vài số a nhỏ và xét thêm các căn bậc hai của 1 thì đúng với mọi N trong giới hạn. Mỗi số chỉ cần vài chục phép nhân.
''', ['6\n35\n21\n17\n9\n30\n1', '3\n1000003\n1000001\n7429'], lambda r: '\n'.join(map(str, [t := r.randint(1, 6), *(r.randint(1, r.choice([40, 400, 5000])) for _ in range(t))])), _nt2,
    an=[('1\n1', 'Số 1 không phải số nguyên tố.'), ('4\n2\n4\n25\n49', 'Bình phương của số nguyên tố không phải số đẹp.'), ('2\n9998200081\n9996800207', 'Bình phương của số nguyên tố lớn, và tích của hai số nguyên tố liên tiếp.')],
    lon=[(['300\n', R(3, 299, 1, 10000000000, '\n'), '\n10000000000'], 'T và N lớn nhất.'), (['300\n', '\n'.join(str(x) for i in range(75) for x in (9999900001 + 2 * i, 9999999967 - 2 * i, 6469693230, 223092870 + i))], 'Có số nguyên tố rất lớn và tích của mười số nguyên tố đầu tiên.')],
    ten={'N': '[x[0] for x in dong[1:]]'})


def _cn(r):
    n, q = r.randint(2, 8), r.randint(1, 5)
    ra = [f'{n} {q}', *(f'{r.randint(1, v - 1)} {v}' for v in range(2, n + 1))]
    return '\n'.join([*ra, *('{} {} {}'.format(r.choice(['distance', 'subtree']), *r.sample(range(1, n + 1), 2)) for _ in range(q))])


def _cn2(t):
    dau, *d = t.split('\n')
    n, _ = so(dau)
    ke = {v: set() for v in range(1, n + 1)}
    for x in d[:n - 1]:
        u, v = so(x)
        ke[u].add(v)
        ke[v].add(u)

    def duong(u, v, cha=0):
        if u == v:
            return [u]
        return next(([u, *p] for w in ke[u] - {cha} for p in [duong(w, v, u)] if p), None)
    kq = []
    for x in d[n - 1:]:
        k, u, v = x.split()
        u, v = int(u), int(v)
        # Đỉnh w thuộc cây con của v khi đường từ u tới w đi qua v
        kq.append(len(duong(u, v)) - 1 if k == 'distance' else max(len(p) - 1 for w in ke for p in [duong(u, w)] if v in p))
    return [*kq, max(len(duong(u, v)) - 1 for u in ke for v in ke)]


bai('icpc22na-d', 5, 'Duyệt cây, đường kính của cây', '''
Thắng và Trang trang trí một cây thông. Cây gồm N quả cầu đánh số từ 1 đến N, nối với nhau bằng N - 1 sợi dây sao cho đi được từ quả cầu này tới mọi quả cầu khác. Khoảng cách giữa hai quả cầu là số sợi dây trên đường đi giữa chúng.
Trang không thấy cây, chỉ được hỏi Thắng Q câu thuộc hai loại:
distance u v: khoảng cách giữa hai quả cầu u và v là bao nhiêu? Hai quả cầu u và v luôn khác nhau.
subtree u v: nắm quả cầu u để cả cây rủ xuống, trong các quả cầu treo dưới v, kể cả v, quả cầu xa u nhất cách u bao nhiêu?
Bạn hãy đóng vai Thắng để trả lời các câu hỏi, rồi cho biết đường kính của cây, tức là khoảng cách lớn nhất giữa hai quả cầu.
Trong đề gốc, thí sinh đóng vai Trang và phải tìm đường kính bằng cách đặt câu hỏi.
Vào: dòng đầu là N và Q; N - 1 dòng tiếp theo, mỗi dòng gồm hai quả cầu X_i và Y_i có dây nối với nhau; Q dòng cuối, mỗi dòng là một câu hỏi.
Ra: gồm Q dòng trả lời các câu hỏi, dòng cuối cùng là đường kính của cây.
Giới hạn: 2 ≤ N ≤ 2000, 1 ≤ Q ≤ 50, 1 ≤ X_i, Y_i ≤ N, 1 ≤ u, v ≤ N.
''', '''
n, q = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    x, y = map(int, input().split())
    ke[x].append(y)
    ke[y].append(x)

def duyet(goc):
    """Trả về thứ tự đi từ gốc ra xa, cha và khoảng cách tới gốc của mỗi quả cầu."""
    cha, xa = [0] * (n + 1), [0] * (n + 1)
    thu_tu = [goc]
    for u in thu_tu:
        for v in ke[u]:
            if v != cha[u]:
                cha[v] = u
                xa[v] = xa[u] + 1
                thu_tu.append(v)
    return thu_tu, cha, xa

for _ in range(q):
    loai, u, v = input().split()
    u, v = int(u), int(v)
    thu_tu, cha, xa = duyet(u)
    if loai == 'subtree':
        # Đi từ ngoài vào trong, mỗi quả cầu báo cho cha khoảng cách xa nhất bên dưới nó
        for x in reversed(thu_tu):
            xa[cha[x]] = max(xa[cha[x]], xa[x])
    print(xa[v])

# Quả cầu xa quả cầu 1 nhất luôn là một đầu của đường kính
dau = duyet(1)[0][-1]
thu_tu, _, xa = duyet(dau)
print(xa[thu_tu[-1]])
''', '''
Loang từ quả cầu u thì biết ngay khoảng cách từ u tới mọi quả cầu. Câu hỏi distance chỉ cần đọc khoảng cách của v.
Với câu hỏi subtree, khi loang hãy nhớ thêm cha của mỗi quả cầu. Các quả cầu treo dưới v là những quả cầu có v nằm trên đường đi về u.
Đi ngược thứ tự loang, từ ngoài vào trong: mỗi quả cầu báo cho cha khoảng cách xa nhất đã biết ở bên dưới. Khi tới v thì v đã nhận đủ thông tin.
Đường kính tìm được bằng hai lần loang: lần đầu từ một quả cầu bất kỳ để tìm quả cầu xa nhất, lần sau loang từ quả cầu vừa tìm được. Khoảng cách xa nhất ở lần sau chính là đường kính.
''', ['7 4\n1 2\n2 3\n2 4\n4 5\n1 6\n6 7\ndistance 3 5\nsubtree 1 4\nsubtree 5 2\nsubtree 3 3'.replace('subtree 3 3', 'distance 7 1'), '2 1\n1 2\nsubtree 2 1'], _cn, _cn2,
    an=[('3 3\n2 1\n3 1\nsubtree 2 1\nsubtree 2 3\ndistance 3 2', 'Các quả cầu nối thành một hàng.'), ('5 2\n3 1\n3 2\n3 4\n3 5\nsubtree 1 3\ndistance 4 5', 'Mọi quả cầu nối với quả cầu 3.')],
    lon=[(['2000 50\n', T(3, 2000, 0), '\n', M(4, 50, ['distance', [1, 1000], [1001, 2000]], ['subtree', [1, 1000], [1001, 2000]])], 'N và Q lớn nhất.'), (['2000 50\n', T(5, 2000, 1), '\n', M(6, 49, ['distance', [1001, 2000], [1, 1000]], ['subtree', [1001, 2000], [1, 1000]]), '\nsubtree 1000 2000'], 'Các quả cầu nối thành một hàng dài.')],
    ten={'N': 'int(dong[0][0])', 'X': '[int(x[0]) for x in dong[1:int(dong[0][0])]]', 'Y': '[int(x[1]) for x in dong[1:int(dong[0][0])]]', 'u': '[int(x[1]) for x in dong[int(dong[0][0]):]]', 'v': '[int(x[2]) for x in dong[int(dong[0][0]):]]', 'Q': 'int(dong[0][1])'})


def _tt(r):
    ra = [f'{(n := r.randint(1, 4))} {r.randint(1, 4)}']
    for _ in range(n):
        (a, b), (c, d) = sorted((r.randint(1, 6), r.randint(1, 6))), sorted((r.randint(1, 6), r.randint(1, 6)))
        ra.append(f'{a} {c} {b} {d}')
    return '\n'.join(ra)


bai('icpc22na-e', 5, 'Quét theo cột, tổng lũy thừa', '''
Bàn chơi là một bảng ô vuông rất lớn, hàng và cột đều được đánh số từ 1. Ô ở hàng i, cột j có giá trị bằng (i x j) mũ K.
Vua muốn xây N khu đất, mỗi khu là một hình chữ nhật gồm các ô nằm từ hàng X1 đến hàng X2 và từ cột Y1 đến cột Y2. Các khu đất có thể chồng lên nhau, nhưng giá trị của mỗi ô chỉ được tính một lần.
Hãy tính tổng giá trị của mọi ô nằm trong ít nhất một khu đất.
Vào: dòng đầu là N và K; N dòng tiếp theo, mỗi dòng gồm X1, Y1, X2, Y2 của một khu đất.
Ra: số dư khi chia tổng cho 1000000007.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ K ≤ 20, 1 ≤ X1 ≤ X2 ≤ 10^9, 1 ≤ Y1 ≤ Y2 ≤ 10^9.
''', '''
from itertools import pairwise
from math import comb

MOD = 1000000007
n, k = map(int, input().split())
khu = [tuple(map(int, input().split())) for _ in range(n)]
nghich_dao = [0] + [pow(i, -1, MOD) for i in range(1, k + 2)]

nho = {}
def tong_mu(x):
    """1 mũ k + 2 mũ k + ... + x mũ k."""
    if x not in nho:
        tong = []
        for mu in range(k + 1):
            # (x + 1) mũ (mu + 1) - 1 bằng tổng của comb(mu + 1, j) nhân với tổng các lũy thừa bậc j
            con = pow(x + 1, mu + 1, MOD) - 1 - sum(comb(mu + 1, j) * tong[j] for j in range(mu))
            tong.append(con * nghich_dao[mu + 1] % MOD)
        nho[x] = tong[k]
    return nho[x]

kq = 0
# Giữa hai mốc liền nhau, mọi hàng đều có các ô được chọn giống hệt nhau
moc = sorted({x for x1, _, x2, _ in khu for x in (x1, x2 + 1)})
for tren, duoi in pairwise(moc):
    cot = 0
    da_toi = 0  # các cột không quá da_toi đã được tính
    for y1, y2 in sorted((y1, y2) for x1, y1, x2, y2 in khu if x1 <= tren <= x2):
        if y2 > da_toi:
            cot += tong_mu(y2) - tong_mu(max(y1 - 1, da_toi))
            da_toi = y2
    kq += cot * (tong_mu(duoi - 1) - tong_mu(tren - 1))
print(kq % MOD)
''', '''
Tổng giá trị của một hình chữ nhật tách được thành tích: (tổng các i mũ K theo hàng) nhân với (tổng các j mũ K theo cột).
Các hình chồng lên nhau nên không cộng thẳng được. Hãy cắt bàn chơi thành các dải ngang tại những hàng mà một khu đất bắt đầu hoặc kết thúc. Trong một dải, các hàng giống hệt nhau.
Với mỗi dải, gom các đoạn cột của những khu đất đi qua dải, xếp theo đầu trái rồi quét để chỉ tính mỗi cột một lần.
Còn phải tính nhanh 1 mũ K + 2 mũ K + ... + x mũ K với x tới một tỉ. Khai triển (t + 1) mũ K + 1 trừ t mũ K + 1 rồi cộng lại với mọi t từ 1 tới x, ta tính được tổng bậc K từ các tổng bậc nhỏ hơn. Chỉ cần khoảng K bình phương phép tính cho mỗi x.
''', ['2 1\n1 1 2 3\n2 2 3 4', '1 3\n2 2 2 2'], _tt, lambda t: (lambda d: sum((x * y) ** d[0][1] for x, y in {(x, y) for a, b, c, e in d[1:] for x in range(a, c + 1) for y in range(b, e + 1)}) % 1000000007)(dong(t)),
    an=[('1 1\n1 1 1 1', 'Chỉ có một ô.'), ('3 2\n1 1 4 4\n2 2 3 3\n1 1 4 4', 'Khu này nằm trọn trong khu kia.'), ('2 1\n1 1 2 2\n3 3 4 4', 'Hai khu không có ô chung.')],
    lon=[(['100 20\n', '\n'.join(f'{i * 1000003 + 1} {(100 - i) * 999983} {i * 1000003 + 500000000} {1000000000 - i * i}' for i in range(100))], 'N và K lớn nhất.'), (['100 7\n', '\n'.join(f'{i * 9000000 + 1} 1 {i * 9000000 + 5000000} 1000000000' if i % 2 else f'1 {i * 9000000 + 1} 1000000000 {i * 9000000 + 4000000}' for i in range(100))], 'Các khu đất cắt nhau như bàn cờ.')],
    ten={'X1': '[x[0] for x in dong[1:]]', 'Y1': '[x[1] for x in dong[1:]]', 'X2': '[x[2] for x in dong[1:]]', 'Y2': '[x[3] for x in dong[1:]]'}, ngoai=('i', 'j'))


bai('icpc22na-f', 4, 'Ghép xâu', '''
Anh bảo vệ cần biết khách có phải là người Việt không. Tấm thẻ của khách bị mờ nên anh chỉ đọc được xâu S gồm mọi chữ cái của họ tên viết liền, không có dấu cách. Khách nói tên của mình là F, họ của mình là L và không có tên đệm.
Họ tên người Việt luôn viết họ trước, tên sau. Hãy cho biết xâu S có đúng là họ tên viết theo kiểu người Việt không.
Có T người khách, xét riêng từng người.
Vào: dòng đầu là số T; mỗi người gồm ba dòng: xâu S, tên F và họ L.
Ra: gồm T dòng, mỗi dòng ghi YES nếu đúng kiểu người Việt, ghi NO nếu không.
Giới hạn: 1 ≤ T ≤ 100, mỗi xâu có từ 1 đến 50 chữ cái thường không dấu, độ dài của S bằng tổng độ dài của F và L.
''', '''
t = int(input())
for _ in range(t):
    s = input()
    ten = input()
    ho = input()
    print('YES' if ho + ten == s else 'NO')
''', '''
Họ tên viết theo kiểu người Việt, bỏ hết dấu cách, là họ viết liền với tên.
Trong Python, phép + nối hai xâu lại với nhau.
Chú ý thứ tự các dòng trong dữ liệu: tên đứng trước họ, nhưng khi ghép thì họ phải đứng trước.
So sánh xâu ghép được với S là có ngay câu trả lời cho mỗi người khách.
''', ['2\ntranbinh\nbinh\ntran\nmariacurie\nmaria\ncurie', '1\nanan\nan\nan'], lambda r: '\n'.join([str(t := r.randint(1, 4)), *(x for _ in range(t) for f, l in [(''.join(r.choice('ab') for _ in range(r.randint(1, 3))), ''.join(r.choice('ab') for _ in range(r.randint(1, 3))))] for x in (r.choice([f + l, l + f]), f, l))]),
    lambda t: (lambda d: ['YES' if d[i].startswith(d[i + 2]) and d[i].endswith(d[i + 1]) else 'NO' for i in range(1, len(d), 3)])(t.split('\n')),
    an=[('1\nab\nb\na', 'Họ và tên chỉ có một chữ cái.'), ('2\naaa\na\naa\nabab\nba\nab', 'Có thể ghép hai cách ra cùng một xâu.'), ('1\nleminh\nle\nminh', 'Tên đứng trước họ.')],
    lon=[(['100\n', '\n'.join(f"{'ab' * (i % 12 + 1) + 'c' * (i % 25 + 1) if i % 3 else 'c' * (i % 25 + 1) + 'ab' * (i % 12 + 1)}\n{'c' * (i % 25 + 1)}\n{'ab' * (i % 12 + 1)}" for i in range(99)), '\n', X(50, 'n'), '\n', X(49, 'n'), '\nn'], 'T lớn nhất, có xâu dài 50 chữ cái.')],
    ten={'T': 'int(dong[0][0])'})


def _gd2(t):
    _, a, *hoi = dong(t)
    return [sum(gcd(*a[u:v + 1]) <= d for u in range(l - 1, r) for v in range(u, r)) for l, r, d in hoi]


bai('icpc22na-g', 5, 'Hai con trỏ, bảng thưa', '''
Cho dãy A gồm N số nguyên dương. Có Q câu hỏi, mỗi câu hỏi gồm ba số L, R và D: có bao nhiêu đoạn con nằm trọn trong các vị trí từ L đến R mà ước chung lớn nhất của các số trong đoạn không vượt quá D?
Đoạn con gồm một hoặc nhiều số đứng liền nhau. Ước chung lớn nhất của đoạn chỉ có một số chính là số đó.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; Q dòng tiếp theo, mỗi dòng gồm L, R và D.
Ra: gồm Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ Q ≤ 100, 1 ≤ A_i ≤ 10^9, 1 ≤ L ≤ R ≤ N, 1 ≤ D ≤ 10^9.
''', '''
from math import gcd

n, q = map(int, input().split())
a = list(map(int, input().split()))
# bang[k][i]: ước chung lớn nhất của 2 mũ k số bắt đầu từ vị trí i
bang = [a]
while 2 ** len(bang) <= n:
    k = len(bang) - 1
    bang.append([gcd(bang[k][i], bang[k][i + 2 ** k]) for i in range(n - 2 ** (k + 1) + 1)])

def ucln(u, v):
    """Ước chung lớn nhất của các số từ vị trí u đến v, ghép từ hai đoạn có thể chồng lên nhau."""
    k = (v - u + 1).bit_length() - 1
    return gcd(bang[k][u], bang[k][v - 2 ** k + 1])

for _ in range(q):
    l, r, d = map(int, input().split())
    dem = 0
    # u là đầu trái nhỏ nhất mà đoạn từ u đến v có ước chung lớn hơn D
    u = l - 1
    for v in range(l - 1, r):
        while u <= v and ucln(u, v) <= d:
            u += 1
        dem += u - (l - 1)
    print(dem)
''', '''
Kéo dài một đoạn thì ước chung lớn nhất chỉ giữ nguyên hoặc nhỏ đi. Vì vậy với một đầu phải v cố định, các đầu trái thỏa điều kiện nằm liền nhau, bắt đầu từ L.
Khi v tăng lên, đoạn dài hơn nên đầu trái nào đã thỏa thì vẫn thỏa. Mốc ngăn cách chỉ tiến về phía phải, nên dùng được hai con trỏ.
Mỗi bước cần biết ngay ước chung lớn nhất của một đoạn bất kỳ. Tính sẵn cho mọi đoạn có độ dài 1, 2, 4, 8, ... gọi là bảng thưa.
Đoạn bất kỳ được phủ bởi hai đoạn như vậy, một đoạn ở đầu và một đoạn ở cuối. Hai đoạn chồng lên nhau cũng không sao vì tính ước chung hai lần không làm thay đổi kết quả.
''', ['5 3\n12 18 6 35 7\n1 5 6\n1 3 6\n4 5 1', '3 2\n5 5 5\n1 3 4\n1 3 5'], lambda r: f"{(n := r.randint(1, 8))} {(q := r.randint(1, 4))}\n{' '.join(str(r.choice([1, 2, 3, 4, 6, 8, 9, 12, 18])) for _ in range(n))}\n" + '\n'.join('{} {} {}'.format(*sorted((r.randint(1, n), r.randint(1, n))), r.randint(1, 10)) for _ in range(q)), _gd2,
    an=[('1 2\n7\n1 1 6\n1 1 7', 'Dãy chỉ có một số.'), ('4 1\n2 3 5 7\n1 4 1', 'Các đoạn có từ hai số đều có ước chung bằng 1.')],
    lon=[(['1000 100\n', ' '.join(str(2 ** (i * 7 % 29) * 3 ** (i % 2)) for i in range(1000)), '\n', '\n'.join(f'{i * 3 + 1} {1000 - i * 2} {2 ** (i % 30)}' for i in range(99)), '\n1 1000 1000000000'], 'N, Q và D lớn nhất.'), (['1000 100\n', X(1000, '1000000000', ' '), '\n', X(50, '1 1000 999999999\n1 1000 1000000000', '\n')], 'Mọi số bằng nhau và lớn nhất.')],
    ten={'L': '[x[0] for x in dong[2:]]', 'R': '[x[1] for x in dong[2:]]', 'D': '[x[2] for x in dong[2:]]'})


def _lg2(t):
    n = int(t)

    def dat(o, da):
        """Tổng số ô được lát trong mọi cách lát, xét từng khối 2 x 2."""
        if o == n - 1:
            return len(da)
        tong = dat(o + 1, da)
        for bo in range(4):
            vien = {(o + i // 2, i % 2) for i in range(4) if i != bo}
            if not vien & da:
                tong += dat(o + 1, da | vien)
        return tong
    if n < 9:
        return dat(0, frozenset()) % 998244353
    # Đếm riêng theo số viên gạch đã dùng
    dem = {(0, 0): 1}
    for _ in range(n):
        moi = {}
        for (lan, vien), c in dem.items():
            for sau, them, cach in {0: [(0, 0, 1), (1, 1, 2), (2, 1, 2)], 1: [(0, 0, 1), (2, 1, 1)], 2: [(0, 0, 1)]}[lan]:
                moi[sau, vien + them] = moi.get((sau, vien + them), 0) + c * cach
        dem = moi
    return sum(3 * vien * c for (lan, vien), c in dem.items() if lan == 0) % 998244353


bai('icpc22na-h', 5, 'Nhân ma trận, đếm và tính tổng cùng lúc', '''
Hành lang là hình chữ nhật có 2 hàng và N cột ô vuông. Người ta trang trí hành lang bằng các viên gạch hình chữ L, mỗi viên phủ đúng ba ô của một khối 2 x 2. Các viên gạch không được chồng lên nhau, có thể dùng ít viên tùy ý, kể cả không dùng viên nào.
Độ phủ của một cách trang trí là số ô được gạch phủ. Hai cách trang trí khác nhau nếu có viên gạch nằm ở cách này mà không nằm ở cách kia.
Hãy tính tổng độ phủ của mọi cách trang trí.
Vào: một dòng là số N.
Ra: số dư khi chia tổng cho 998244353.
Giới hạn: 2 ≤ N ≤ 10^18.
''', '''
MOD = 998244353
n = int(input())

# Trạng thái của một cột: 0, 1 hoặc 2 ô đã bị gạch của cột trước lấn sang
# cach[a][b]: số cách đi từ trạng thái a sang trạng thái b ở cột sau
# gach[a][b]: trong đó có bao nhiêu cách đặt thêm một viên gạch
cach = [[1, 2, 2], [1, 0, 1], [1, 0, 0]]
gach = [[0, 2, 2], [0, 0, 1], [0, 0, 0]]

def nhan(p, q):
    """Nhân hai bảng, mỗi bảng gồm (số cách, tổng số viên gạch)."""
    (a, x), (b, y) = p, q
    def tich(u, v):
        return [[sum(u[i][k] * v[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    so_cach, trai, phai = tich(a, b), tich(x, b), tich(a, y)
    return ([[so_cach[i][j] % MOD for j in range(3)] for i in range(3)],
            [[(trai[i][j] + phai[i][j]) % MOD for j in range(3)] for i in range(3)])

kq = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0] * 3 for _ in range(3)])
mu = (cach, gach)
while n:
    if n & 1:
        kq = nhan(kq, mu)
    mu = nhan(mu, mu)
    n >>= 1
# Cột đầu còn trống, sau cột cuối không có gạch nào lấn ra ngoài
print(3 * kq[1][0][0] % MOD)
''', '''
Mỗi viên gạch nằm trên hai cột liền nhau. Đi từng cột từ trái sang phải, chỉ cần nhớ cột hiện tại đã bị viên gạch trước lấn mấy ô.
Từ một cột còn trống có 1 cách không đặt gạch, 2 cách đặt viên phủ hai ô cột này và một ô cột sau, 2 cách đặt viên phủ một ô cột này và hai ô cột sau. Từ cột đã bị lấn một ô chỉ còn 1 cách đặt gạch. Ghi các số này thành bảng 3 x 3.
Số cách đi qua N cột là lũy thừa bậc N của bảng, tính bằng cách bình phương liên tiếp nên chỉ cần khoảng 60 bước.
Đề hỏi tổng độ phủ chứ không hỏi số cách. Với mỗi bảng, giữ thêm bảng tổng số viên gạch. Ghép hai phần lại: tổng số viên mới bằng (tổng viên phần trước x số cách phần sau) cộng (số cách phần trước x tổng viên phần sau). Mỗi viên phủ 3 ô.
''', ['3', '4'], lambda r: str(r.randint(2, 7)), _lg2,
    an=[('2', 'Có bốn cách đặt một viên gạch.'), ('50', 'Kết quả phải lấy số dư.')],
    lon=[('1000000000000000000', 'N lớn nhất.'), ('999999999999999999', 'N lẻ rất lớn.')])


def _nt(p):
    def dem(q):
        return sum(q[i] > q[j] for i in range(len(q)) for j in range(i + 1, len(q)))
    n = len(p)
    ra = [str(n)]
    for u in range(n):
        ra.append(' '.join(str(dem([p[v] if i == u else p[u] if i == v else x for i, x in enumerate(p)])) for v in range(n)))
    return '\n'.join(ra)


def _nt_lon(p):
    """Bảng c của hoán vị dài, tính bằng số giá trị nằm giữa."""
    n = len(p)
    goc = sum(p[i] > p[j] for i in range(n) for j in range(i + 1, n))
    ra = [str(n)]
    for u in range(n):
        h = []
        for v in range(n):
            i, j = min(u, v), max(u, v)
            giua = sum(min(p[i], p[j]) < x < max(p[i], p[j]) for x in p[i + 1:j])
            h.append(goc + (0 if u == v else 1 + 2 * giua if p[i] < p[j] else -1 - 2 * giua))
        ra.append(' '.join(map(str, h)))
    return '\n'.join(ra)


def _nt3(t):
    from itertools import permutations
    n = int(t.split('\n')[0])
    return ' '.join(map(str, next(p for p in permutations(range(1, n + 1)) if _nt(list(p)) == t)))


bai('icpc22na-i', 5, 'Hoán vị, nghịch thế', '''
Hoán vị là một cách sắp xếp các số từ 1 đến N. Một nghịch thế của hoán vị là một cặp vị trí mà số đứng trước lớn hơn số đứng sau.
Có một hoán vị bí mật P. Người ta cho bảng C gồm N hàng và N cột: C_uv là số nghịch thế của P sau khi đổi chỗ hai số ở vị trí u và v. Khi u = v thì không đổi gì cả, nên C_uu là số nghịch thế của chính P.
Hãy tìm hoán vị P. Dữ liệu bảo đảm có đúng một hoán vị phù hợp.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm N số của một hàng trong bảng C.
Ra: một dòng gồm N số là hoán vị P.
Giới hạn: 1 ≤ N ≤ 100.
''', '''
n = int(input())
c = [list(map(int, input().split())) for _ in range(n)]
goc = c[0][0]

p = []
for u in range(n):
    # Đếm các số nhỏ hơn số ở vị trí u
    truoc = sum(c[u][v] > goc for v in range(u))
    sau = sum(c[u][v] < goc for v in range(u + 1, n))
    p.append(truoc + sau + 1)
print(*p)
''', '''
Xét hai vị trí u < v. Nếu số ở u nhỏ hơn số ở v thì sau khi đổi chỗ, số lớn lên đứng trước nên số nghịch thế chắc chắn tăng.
Ngược lại, nếu số ở u lớn hơn số ở v thì đổi chỗ xong số nghịch thế chắc chắn giảm.
Vì vậy so sánh C_uv với số nghịch thế ban đầu là biết ngay trong hai số ở u và v, số nào lớn hơn.
Biết kết quả so sánh của mọi cặp thì biết số ở vị trí u lớn hơn bao nhiêu số khác. Nếu nó lớn hơn k số thì chính nó là k + 1.
''', [_nt([2, 4, 1, 3]), _nt([3, 2, 1])], lambda r: _nt(r.sample(range(1, (n := r.randint(1, 5)) + 1), n)), _nt3,
    an=[('1\n0', 'Hoán vị chỉ có một số.'), (_nt([1, 2, 3, 4, 5]), 'Hoán vị đã xếp tăng dần.'), (_nt([5, 1, 4, 2, 3, 6]), 'Hoán vị bất kỳ.')],
    lon=[([_nt_lon([i * 37 % 101 for i in range(1, 101)])], 'N lớn nhất.'), ([_nt_lon(list(range(100, 0, -1)))], 'Hoán vị giảm dần.')], ngoai=('P', 'u', 'v'))


def _rg(r):
    ra = [str(t := r.randint(1, 3))]
    for _ in range(t):
        n, m = r.randint(1, 4), r.randint(1, 4)
        b = [[r.choice([1, 1, 1, 1, 2]) for _ in range(m)] for _ in range(n)]
        ra += [f'{n} {m}', *(' '.join(map(str, h)) for h in b)]
    return '\n'.join(ra)


def _rg2(t):
    d, kq, i = dong(t), [], 1
    for _ in range(d[0][0]):
        n, m = d[i]
        b = d[i + 1:i + 1 + n]
        i += n + 1
        kq.append(sum(all(b[x][y] == b[u][v] for u in range(n) for v in range(m) if u == x or v == y) for x in range(n) for y in range(m)))
    return kq


bai('icpc22na-j', 4, 'Duyệt hàng và cột', '''
Khu rừng của đàn khỉ là bảng gồm N hàng và M cột, mỗi ô có một cây, cây ở hàng i, cột j cao H_ij. Đàn khỉ muốn chọn một ô làm nhà sao cho mọi cây cùng hàng và mọi cây cùng cột với ô đó đều cao bằng cây ở ô đó.
Hãy đếm số ô có thể chọn làm nhà.
Vào: dòng đầu là số khu rừng T; mỗi khu rừng gồm một dòng ghi N và M, sau đó là N dòng, mỗi dòng gồm M số là chiều cao các cây.
Ra: gồm T dòng, mỗi dòng là số ô có thể chọn trong một khu rừng.
Giới hạn: 1 ≤ T ≤ 10, 1 ≤ N, M ≤ 100, 1 ≤ H_ij ≤ 10^9.
''', '''
t = int(input())
for _ in range(t):
    n, m = map(int, input().split())
    h = [list(map(int, input().split())) for _ in range(n)]
    # Đếm các hàng và các cột mà mọi cây đều cao bằng nhau
    hang = sum(len(set(dong)) == 1 for dong in h)
    cot = sum(len(set(cot)) == 1 for cot in zip(*h))
    print(hang * cot)
''', '''
Kiểm tra từng ô bằng cách nhìn cả hàng và cả cột thì phải làm khoảng 2 triệu phép so sánh cho mỗi khu rừng. Có cách nhanh hơn nhiều.
Ô được chọn khi hàng của nó gồm các cây cao bằng nhau và cột của nó cũng gồm các cây cao bằng nhau.
Hàng đều và cột đều luôn gặp nhau ở một ô, nên chiều cao của hai bên tự động bằng nhau.
Vậy chỉ cần đếm số hàng đều và số cột đều rồi nhân lại. Dùng set để biết một hàng có mấy chiều cao khác nhau, dùng zip(*h) để lấy các cột.
''', ['2\n2 3\n5 5 5\n5 1 5\n1 1\n9', '1\n3 3\n4 4 4\n4 4 4\n4 4 4'], _rg, _rg2,
    an=[('1\n1 4\n2 2 2 2', 'Khu rừng chỉ có một hàng.'), ('1\n2 2\n1000000000 1000000000\n1000000000 1', 'Chỉ có một ô chọn được.'), ('1\n3 1\n7\n7\n8', 'Khu rừng chỉ có một cột, các cây không cao bằng nhau.'), ('2\n2 2\n1 2\n2 1\n1 1\n5', 'Không có hàng nào đều.')],
    lon=[([f'10\n', '\n'.join('\n'.join(['100 100', *(' '.join(['7'] * 100) if (i * k) % 9 == 0 else ' '.join('7' if (j * k) % 7 == 0 else str(i * j + 8) for j in range(100)) for i in range(100))]) for k in range(1, 11))], 'T, N và M lớn nhất.')],
    ten={'N': '[x[0] for x in [dong[1]]]', 'M': '[x[1] for x in [dong[1]] if len(x) > 1]', 'H': '[y for x in dong[2:2+dong[1][0]] for y in x]'})


def _dg(r):
    # Các vectơ cạnh có độ dài nguyên, xếp theo chiều kim đồng hồ
    from math import atan2
    mau = [(3, 4), (4, 3), (-3, 4), (-4, 3), (3, -4), (4, -3), (-3, -4), (-4, -3), (0, 5), (5, 0), (0, -5), (-5, 0)]
    if r.random() < 0.55:
        while True:
            ds = r.sample(mau, r.randint(3, 6))
            if sum(x for x, _ in ds) == sum(y for _, y in ds) == 0:
                break
        ds.sort(key=lambda v: -atan2(v[1], v[0]))
        x, y, dinh = r.randint(-5, 5), r.randint(-5, 5), []
        for a, b in ds:
            dinh.append((x, y))
            x, y = x + a, y + b
        if r.random() < 0.2:
            dinh.reverse()
    else:
        dinh = r.sample([(x, y) for x in range(-2, 3) for y in range(-2, 3)], r.randint(3, 5))
    if r.random() < 0.15:
        dinh[0] = 1000001, dinh[0][1]
    return '\n'.join([str(len(dinh)), *(f'{x} {y}' for x, y in dinh)])


def _dg2(t):
    (n,), *d = dong(t)
    if any(abs(z) > 10 ** 6 for p in d for z in p):
        return 1
    # Lồi và theo chiều kim đồng hồ: ba đỉnh bất kỳ lấy theo thứ tự đều rẽ phải
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                (a, b), (c, e), (f, g) = d[i], d[j], d[k]
                if (c - a) * (g - b) - (f - a) * (e - b) >= 0:
                    return 2
    for i in range(n):
        if round(s := ((d[i][0] - d[i - 1][0]) ** 2 + (d[i][1] - d[i - 1][1]) ** 2) ** 0.5) ** 2 != round(s * s):
            return 3
    return 0


bai('icpc22na-k', 5, 'Hình học, đa giác lồi', '''
Thuận cần tạo dữ liệu cho một bài hình học. Dữ liệu là một đa giác phải thỏa ba điều kiện, xét lần lượt:
Điều kiện 1: tọa độ của mọi đỉnh đều nằm trong đoạn từ -10^6 đến 10^6.
Điều kiện 2: đa giác lồi, các đỉnh được liệt kê theo chiều kim đồng hồ và không có ba đỉnh nào thẳng hàng.
Điều kiện 3: độ dài mọi cạnh đều là số nguyên.
Trong đề gốc, thí sinh phải tự tạo một đa giác như vậy. Bản này cho biết N đỉnh của một đa giác, hãy kiểm tra nó.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng là tọa độ một đỉnh, các tọa độ đều là số nguyên. Các đỉnh khác nhau.
Ra: số 0 nếu đa giác thỏa cả ba điều kiện, nếu không thì in số của điều kiện đầu tiên bị sai.
Giới hạn: 3 ≤ N ≤ 250, mọi tọa độ có giá trị tuyệt đối không quá 2 x 10^6.
''', '''
from math import isqrt

n = int(input())
dinh = [tuple(map(int, input().split())) for _ in range(n)]
canh = [(dinh[i - 1], dinh[i]) for i in range(n)]

def ben_phai(a, b, c):
    """Đi từ a tới b thì c có nằm hẳn về bên phải không."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0

def do_dai_nguyen(a, b):
    d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
    return isqrt(d) ** 2 == d

if any(abs(z) > 10 ** 6 for p in dinh for z in p):
    print(1)
elif not all(ben_phai(a, b, c) for a, b in canh for c in dinh if c != a and c != b):
    print(2)
elif not all(do_dai_nguyen(a, b) for a, b in canh):
    print(3)
else:
    print(0)
''', '''
Điều kiện 1 và điều kiện 3 kiểm tra trực tiếp được. Với điều kiện 3, đừng dùng căn bậc hai của số thực vì số lớn sẽ bị làm tròn, hãy dùng isqrt.
Với điều kiện 2, tưởng tượng đi dọc theo một cạnh của đa giác lồi theo chiều kim đồng hồ: mọi đỉnh khác đều nằm hẳn về bên phải.
Ngược lại, nếu với mỗi cạnh mà mọi đỉnh khác đều nằm hẳn về bên phải thì đa giác lồi, đúng chiều và không có ba đỉnh thẳng hàng. Chỉ kiểm tra từng góc rẽ phải là chưa đủ, vì hình ngôi sao năm cánh cũng luôn rẽ phải.
Dùng tích có hướng để biết một điểm nằm bên nào của đường thẳng. Với 250 đỉnh chỉ cần khoảng 62 nghìn phép kiểm tra.
''', ['4\n0 0\n0 5\n12 5\n12 0', '3\n0 0\n1 1\n2 0', '3\n0 0\n3 0\n0 4'], _dg, _dg2,
    an=[('3\n0 0\n0 1000001\n5 5', 'Có tọa độ quá lớn.'), ('4\n0 0\n0 3\n0 6\n8 6', 'Có ba đỉnh thẳng hàng.'), ('5\n0 10\n6 -8\n-10 3\n10 3\n-6 -8', 'Hình ngôi sao, góc nào cũng rẽ phải.'), ('4\n0 0\n3 1\n0 4\n-3 1'.replace('3 1\n0 4\n-3 1', '-3 4\n0 8\n3 4'), 'Hình thoi có cạnh dài 5.')],
    lon=[(['250\n', '\n'.join(f'{x} {y}' for x, y in [(-1000000 + 8 * i, i * i * 8 + 4 * i) for i in range(125)] + [(0, 1000000)] + [(1000000 - 8 * (124 - i), (124 - i) ** 2 * 8 + 4 * (124 - i)) for i in range(1, 125)])], 'N lớn nhất.'), ('4\n-1000000 -1000000\n-1000000 1000000\n1000000 1000000\n1000000 -1000000', 'Hình vuông lớn nhất.'), ('4\n-1000000 -1000000\n-1000000 1000000\n999999 1000000\n1000000 -1000000', 'Có một cạnh gần như dài đúng số nguyên.')])


def _hc2(t):
    r, c, e, j = so(t)
    o = [(x, y) for x in range(1, r + 1) for y in range(1, c + 1)]
    for a, b in o:
        for u, v in o:
            gan = [abs(x - a) + abs(y - b) - abs(x - u) - abs(y - v) for x, y in o]
            if sum(g < 0 for g in gan) == e and sum(g > 0 for g in gan) == j:
                return f'{a} {b} {u} {v}'
    return '-1 -1 -1 -1'


bai('icpc22na-l', 5, 'Vét cạn có tính trước', '''
Hai tàu vũ trụ của ông E và ông J hạ cánh xuống một vùng đất hình chữ nhật gồm R hàng và C cột ô vuông. Mỗi tàu đáp xuống một ô. Khoảng cách giữa hai ô bằng độ lệch số hàng cộng độ lệch số cột.
Mỗi ô đất thuộc về ông nào có ô hạ cánh gần nó hơn. Ô cách đều hai nơi hạ cánh thì không thuộc về ai.
Biết ông E có đúng E ô, ông J có đúng J ô. Hãy tìm ô hạ cánh của hai ông.
Nếu có nhiều cách thì chọn cách có hàng của ông E nhỏ nhất, rồi tới cột của ông E, rồi tới hàng của ông J, rồi tới cột của ông J nhỏ nhất. Đề gốc nhận mọi cách đúng.
Vào: một dòng gồm R, C, E và J.
Ra: bốn số: hàng và cột của ông E, hàng và cột của ông J. Nếu không có cách nào thì in bốn số -1.
Giới hạn: 1 ≤ R, C ≤ 10, E ≥ 1, J ≥ 1, E + J ≤ R x C.
''', '''
from operator import gt, lt

r, c, e, j = map(int, input().split())
o = [(x, y) for x in range(1, r + 1) for y in range(1, c + 1)]
# Khoảng cách từ mỗi ô tới mọi ô, tính trước một lần
xa = {(a, b): [abs(x - a) + abs(y - b) for x, y in o] for a, b in o}

def tim():
    for p in o:
        for q in o:
            if sum(map(lt, xa[p], xa[q])) == e and sum(map(gt, xa[p], xa[q])) == j:
                return *p, *q
    return -1, -1, -1, -1

print(*tim())
''', '''
Vùng đất chỉ có không quá 100 ô nên có không quá 10 nghìn cách chọn hai ô hạ cánh. Có thể thử hết.
Duyệt ô của ông E theo thứ tự hàng rồi cột, với mỗi ô lại duyệt ô của ông J cũng theo thứ tự đó. Cách đúng đầu tiên gặp được chính là cách cần tìm.
Mỗi cách thử phải so sánh khoảng cách của 100 ô, tổng cộng khoảng một triệu phép so sánh. Nếu tính lại khoảng cách mỗi lần thì khá chậm.
Tính trước danh sách khoảng cách từ mỗi ô tới mọi ô. Khi thử chỉ cần so hai danh sách, dùng map với hàm so sánh có sẵn sẽ nhanh hơn viết vòng lặp.
''', ['2 3 2 4', '3 3 1 7'], lambda r: f"{(a := r.randint(1, 4))} {(b := r.randint(2, 4))} {(e := r.randint(1, a * b - 1))} {r.randint(1, a * b - e)}", _hc2,
    an=[('1 2 1 1', 'Chỉ có hai ô.'), ('2 1 1 1', 'Chỉ có một cột.'), ('4 4 8 8', 'Chia đôi vùng đất.'), ('3 3 1 1', 'Rất nhiều ô cách đều hai nơi hạ cánh.')],
    lon=[('10 10 50 50', 'Vùng đất lớn nhất.'), ('10 10 1 1', 'Hai ông đều chỉ có một ô.'), ('10 10 99 1', 'Hai bên chênh lệch nhiều nhất.')],
    bo=('2 <= R * C',))


def _tv2(t):
    kq = []
    for a, b, c, d in dong(t)[1:]:
        ds = sorted(x ^ y for x in range(a, b + 1) for y in range(c, d + 1))
        kq.append(ds[(len(ds) - 1) // 2])
    return kq


bai('icpc22na-m', 5, 'Chọn từng bit từ cao xuống thấp', '''
Phép XOR của hai số x và y, trong Python viết là x ^ y, so sánh từng bit của hai số: bit nào khác nhau thì kết quả là 1, giống nhau thì là 0.
Cho bốn số A, B, C, D. Với mọi số x từ A đến B và mọi số y từ C đến D, tính x ^ y rồi ghi lại, số nào xuất hiện nhiều lần thì ghi nhiều lần. Xếp tất cả các số đã ghi theo thứ tự tăng dần. Nếu có n số thì số đứng giữa là số thứ n / 2 khi n chẵn, là số thứ (n + 1) / 2 khi n lẻ.
Hãy tìm số đứng giữa.
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng gồm bốn số A, B, C, D.
Ra: gồm T dòng, mỗi dòng là số đứng giữa ứng với một dòng dữ liệu.
Giới hạn: 1 ≤ T ≤ 5, 0 ≤ A ≤ B ≤ 10^100, 0 ≤ C ≤ D ≤ 10^100.
''', '''
def so_giua(a, b, c, d):
    # Số cặp với x < X, y < Y. Cặp cần xét bằng các phần này cộng trừ với nhau
    phan = [(b + 1, d + 1, 1), (a, d + 1, -1), (b + 1, c, -1), (a, c, 1)]
    # cach[(sat_x, sat_y)]: số cách chọn các bit cao của x và y để x ^ y khớp với phần đã chọn
    # sat = 1 nghĩa là các bit cao đang giống hệt X (hoặc Y), sat = 0 nghĩa là đã nhỏ hơn hẳn
    cach = [{(1, 1): 1} for _ in phan]
    con_lai = ((b - a + 1) * (d - c + 1) + 1) // 2
    kq = 0
    for i in range(max(b, d).bit_length(), -1, -1):
        kha_nang = []
        for bit in (0, 1):
            moi, tong = [], 0
            for (gx, gy, dau), cu in zip(phan, cach):
                bang = {}
                for (sx, sy), so_cach in cu.items():
                    for x in (0, 1):
                        y = x ^ bit
                        # Khi còn sát, bit chọn không được lớn hơn bit của số chặn
                        if (not sx or x <= gx >> i & 1) and (not sy or y <= gy >> i & 1):
                            khoa = int(sx and x == gx >> i & 1), int(sy and y == gy >> i & 1)
                            bang[khoa] = bang.get(khoa, 0) + so_cach
                moi.append(bang)
                day = 1 << i
                for (sx, sy), so_cach in bang.items():
                    tong += dau * so_cach * (gx % day if sx else day) * (gy % day if sy else day)
            kha_nang.append((moi, tong))
        # Bit này bằng 0 nếu số đứng giữa nằm trong nhóm có bit 0
        bit = int(con_lai > kha_nang[0][1])
        con_lai -= bit * kha_nang[0][1]
        cach = kha_nang[bit][0]
        kq = 2 * kq + bit
    return kq

t = int(input())
for _ in range(t):
    print(so_giua(*map(int, input().split())))
''', '''
Tìm số đứng giữa bằng cách xác định từng bit, từ bit cao nhất xuống. Nếu số cặp có bit cao nhất của x ^ y bằng 0 đủ nhiều thì số đứng giữa có bit này bằng 0, nếu không thì bằng 1 và bỏ các cặp kia đi.
Vậy cần đếm: có bao nhiêu cặp mà các bit cao của x ^ y đúng bằng phần đã chọn. Đoạn từ A đến B khó xử lý, hãy đếm với x < X và y < Y rồi cộng trừ bốn lần đếm.
Khi chọn dần các bit của x, chỉ có hai tình trạng: các bit cao đang giống hệt X, hoặc đã nhỏ hơn hẳn. Với y cũng vậy, nên chỉ có bốn nhóm cách chọn.
Ở nhóm đã nhỏ hơn hẳn, các bit thấp được chọn tùy ý. Ở nhóm đang giống hệt, số cách chọn các bit thấp bằng phần dư của X. Từ đó tính ngay được số cặp, mỗi bit chỉ cần vài chục phép tính. Python tính được với số có hàng trăm chữ số.
''', ['2\n2 4 1 3\n0 0 5 5', '1\n10 20 7 30'], lambda r: '\n'.join([str(t := r.randint(1, 3)), *('{} {} {} {}'.format(*sorted((r.randint(0, 20), r.randint(0, 20))), *sorted((r.randint(0, 20), r.randint(0, 20)))) for _ in range(t))]), _tv2,
    an=[('1\n0 0 0 0', 'Chỉ có một cặp, kết quả bằng 0.'), ('2\n0 7 0 7\n0 8 0 8', 'Đoạn dài đúng lũy thừa của 2 và dài hơn một số.'), ('1\n5 5 1 6', 'Chỉ có một số x.')],
    lon=[(['5\n0 1', X(100, '0'), ' 0 1', X(100, '0'), '\n1', X(100, '0'), ' 1', X(100, '0'), ' 1', X(100, '0'), ' 1', X(100, '0'), '\n', '123456789' * 10, ' ', '987654321' * 11, ' ', '31415926' * 9, ' ', '2718281' * 14, '\n', X(99, '9'), ' 1', X(99, '0'), ' 5 ', X(100, '9'), '\n1 2 3 4'], 'T lớn nhất, các số có hàng trăm chữ số.')],
    ten={'A': '[int(x[0]) for x in dong[1:]]', 'B': '[int(x[1]) for x in dong[1:]]', 'C': '[int(x[2]) for x in dong[1:]]', 'D': '[int(x[3]) for x in dong[1:]]'}, ngoai=('x', 'y', 'n'))
