"""ICPC Việt Nam 2021, vòng Quốc gia. PyHero viết lại đề, lời giải và test.

Đề gốc nhận mọi đáp án đúng ở các bài A, D, E, J, M. Bản này hỏi một con số hoặc cho sẵn cách làm để chỉ có một đáp án.
"""
from collections import Counter
from itertools import combinations, permutations, product
from math import comb

from kit import G, L, R, S, W, X, bai, dong, so


def _bi2(t):
    (n,), c = dong(t)
    con, kq = sorted(Counter(c).items()), []
    for _ in range(n):
        con = [x for x in con if x[1]]
        a, x = sorted(con, key=lambda x: x[1])[0]
        x = min(x, n)
        con = [(m, k - x * (m == a)) for m, k in con]
        b, y = max(con, key=lambda x: x[1]) if x < n else (0, 0)
        con = [(m, k - (n - x) * (m == b)) for m, k in con]
        kq.append((a, x, b, n - x))
    return kq


bai('icpc21na-a', 4, 'Tham lam, đếm theo màu', '''
Hiếu có N x N viên bi, các màu được đánh số từ 1 đến N + 1. Hiếu muốn xếp bi vào N hộp, mỗi hộp có đúng N viên và có không quá hai màu.
Hiếu xếp lần lượt từng hộp theo quy tắc:
Chọn màu còn ít viên nhất trong các màu chưa hết bi. Bỏ hết các viên màu này vào hộp, nếu màu này còn nhiều hơn N viên thì chỉ bỏ N viên.
Nếu hộp chưa đủ N viên thì chọn màu còn nhiều viên nhất, lấy thêm từ màu này cho đủ N viên.
Khi có nhiều màu cùng thỏa thì chọn màu có số nhỏ hơn.
Đề gốc nhận mọi cách xếp đúng. Bản này cần in kết quả của quy tắc trên.
Vào: dòng đầu là số N; dòng hai gồm N x N số C_i là màu của từng viên bi.
Ra: gồm N dòng, mỗi dòng là một hộp, ghi bốn số: màu chọn trước, số viên màu đó, màu chọn sau, số viên màu đó. Hộp chỉ có một màu thì hai số cuối đều là 0.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ C_i ≤ N + 1.
''', '''
from collections import Counter

n = int(input())
c = list(map(int, input().split()))
con = Counter(c)

def lay(mau, so_vien):
    con[mau] -= so_vien
    if con[mau] == 0:
        del con[mau]

for _ in range(n):
    it = min(con, key=lambda mau: (con[mau], mau))
    a = min(con[it], n)
    lay(it, a)
    if a == n:
        print(it, n, 0, 0)
    else:
        nhieu = min(con, key=lambda mau: (-con[mau], mau))
        lay(nhieu, n - a)
        print(it, a, nhieu, n - a)
''', '''
Không cần nhớ từng viên bi, chỉ cần đếm mỗi màu còn bao nhiêu viên. Counter làm việc này rất gọn.
Muốn chọn màu ít viên nhất mà trùng thì lấy số nhỏ hơn, dùng min với khóa là cặp (số viên, số của màu). Muốn chọn màu nhiều nhất thì đổi dấu số viên.
Màu nào hết bi thì phải xóa khỏi bảng đếm, nếu không lần sau nó lại được chọn là màu ít viên nhất.
Quy tắc này luôn làm được: khi còn b hộp thì còn không quá b + 1 màu. Bỏ màu ít nhất ra, các viên còn lại chia cho không quá b màu nên màu nhiều nhất chắc chắn đủ để lấp đầy hộp. Sau mỗi hộp, số màu lại giảm đi ít nhất một.
''', ['3\n2 2 2 2 2 4 4 1 1', '2\n1 3 2 3'], lambda r: f"{(n := r.randint(1, 5))}\n{' '.join(str(r.randint(1, r.randint(1, n + 1))) for _ in range(n * n))}", _bi2,
    an=[('1\n2', 'Chỉ có một viên bi.'), ('2\n3 3 3 3', 'Chỉ có một màu.'), ('3\n1 1 1 4 4 4 2 2 2', 'Các màu có số viên bằng nhau.')],
    lon=[(['100\n', R(3, 10000, 1, 101)], 'N lớn nhất.'), (['100\n', X(9950, '101', ' '), ' ', R(5, 50, 1, 100)], 'Một màu nhiều hơn hẳn các màu khác.'), (['100\n', ' '.join(str(min(i % 101, i // 101) + 1) for i in range(10000))], 'Số viên của các màu chênh lệch nhiều.')])


def _bdep(r):
    a, b = r.randint(1, 5), r.randint(1, 5)
    return '\n'.join([f'{a} {b}', *(''.join(r.choice('ABCMYZ') for _ in range(b)) for _ in range(a))])


def _bdep2(t):
    dau, *b = t.split('\n')
    r, c = so(dau)
    nhom = {}
    for i in range(r):
        for j in range(c):
            nhom.setdefault((abs(2 * i - r + 1), abs(2 * j - c + 1)), []).append(ord(b[i][j]))
    return sum(min(sum(next(k for k in range(26) if (x - y - k) % 26 == 0 or (y - x - k) % 26 == 0) for x in ds) for y in range(26)) for ds in nhom.values())


bai('icpc21na-b', 4, 'Đối xứng trên bảng, vét cạn', '''
Bảng chữ cái của Minh có R hàng và C cột, mỗi ô là một chữ cái in hoa. Bảng được gọi là đẹp nếu mỗi hàng đọc từ trái sang phải hay từ phải sang trái đều như nhau, và mỗi cột đọc từ trên xuống hay từ dưới lên cũng như nhau.
Mỗi thao tác, Minh chọn một ô rồi đổi chữ cái trong ô thành chữ cái đứng ngay sau hoặc ngay trước nó trong bảng chữ cái. Bảng chữ cái được xem như một vòng tròn: đứng ngay sau Z là A, đứng ngay trước A là Z.
Hãy tìm số thao tác ít nhất để bảng trở thành đẹp.
Vào: dòng đầu là R và C; R dòng tiếp theo, mỗi dòng gồm C chữ cái in hoa viết liền.
Ra: số thao tác ít nhất.
Giới hạn: 1 ≤ R, C ≤ 50.
''', '''
r, c = map(int, input().split())
bang = [[ord(x) - ord('A') for x in input()] for _ in range(r)]

def khoang_cach(x, y):
    d = abs(x - y)
    return min(d, 26 - d)

tong = 0
for i in range((r + 1) // 2):
    for j in range((c + 1) // 2):
        # Các ô phải giống ô (i, j). Ô nằm ở giữa bảng thì có thể trùng nhau nên dùng tập hợp
        nhom = {(i, j), (r - 1 - i, j), (i, c - 1 - j), (r - 1 - i, c - 1 - j)}
        chu = [bang[u][v] for u, v in nhom]
        tong += min(sum(khoang_cach(x, y) for x in chu) for y in range(26))
print(tong)
''', '''
Mỗi ô phải giống ô đối xứng với nó qua trục dọc và ô đối xứng với nó qua trục ngang. Vì vậy các ô chia thành từng nhóm, nhiều nhất bốn ô một nhóm.
Các nhóm không ảnh hưởng tới nhau, tính riêng từng nhóm rồi cộng lại. Ô nằm trên trục đối xứng thì nhóm có ít ô hơn.
Với mỗi nhóm, thử lần lượt 26 chữ cái làm chữ cái chung và chọn chữ tốn ít thao tác nhất.
Số thao tác để đổi chữ x thành chữ y là đường ngắn hơn trong hai chiều trên vòng tròn 26 chữ cái: d hoặc 26 - d, với d là khoảng cách giữa hai chữ.
''', ['2 5\nPYTHO\nHELLO', '3 3\nAZA\nZZZ\nAZB'], _bdep, _bdep2,
    an=[('1 1\nQ', 'Bảng chỉ có một ô.'), ('1 4\nAZZB', 'Đi qua chỗ nối giữa Z và A thì gần hơn.'), ('4 1\nA\nN\nB\nM', 'Bảng chỉ có một cột.')],
    lon=[(['50 50\n', G(3, 50, 50, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')], 'Bảng lớn nhất.'), (['49 49\n', G(4, 49, 49, 'AMNZ')], 'Số hàng và số cột đều lẻ.')])


def _tgb2(t):
    (n,), *d = dong(t)

    def dai(a, b):
        return (d[a][0] - d[b][0]) ** 2 + (d[a][1] - d[b][1]) ** 2
    dem = 0
    for i in combinations(range(n), 3):
        (a, b), (c, e), (f, g) = (d[x] for x in i)
        if (c - a) * (g - b) != (f - a) * (e - b):
            for j in permutations([x for x in range(n) if x not in i], 3):
                dem += all(dai(i[k], i[k - 1]) == dai(j[k], j[k - 1]) for k in range(3))
    return dem


bai('icpc21na-c', 5, 'Hình học, gom nhóm', '''
Viết tam giác ABC bằng tam giác DEF nghĩa là AB = DE, BC = EF và CA = FD. Thứ tự các đỉnh rất quan trọng: tam giác ABC bằng tam giác DEF thì chưa chắc đã bằng tam giác FED.
Trên mặt phẳng có N điểm khác nhau, điểm thứ i có tọa độ X_i, Y_i. Hãy đếm số cách chọn sáu điểm khác nhau có số thứ tự lần lượt là a, b, c, d, e, f sao cho:
a < b < c và ba điểm này không thẳng hàng.
Tam giác tạo bởi các điểm a, b, c bằng tam giác tạo bởi các điểm d, e, f theo đúng thứ tự đỉnh đó.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm X_i và Y_i.
Ra: số cách chọn.
Giới hạn: 6 ≤ N ≤ 36, -10^9 ≤ X_i, Y_i ≤ 10^9.
''', '''
from collections import defaultdict
from itertools import combinations

n = int(input())
diem = [tuple(map(int, input().split())) for _ in range(n)]

# nhom[ba cạnh]: các tam giác có đúng ba cạnh đó, mỗi tam giác ghi bằng một số có ba bit 1
nhom = defaultdict(list)
for a, b, c in combinations(range(n), 3):
    (x1, y1), (x2, y2), (x3, y3) = diem[a], diem[b], diem[c]
    if (x2 - x1) * (y3 - y1) != (x3 - x1) * (y2 - y1):
        canh = sorted([(x1 - x2) ** 2 + (y1 - y2) ** 2, (x2 - x3) ** 2 + (y2 - y3) ** 2, (x3 - x1) ** 2 + (y3 - y1) ** 2])
        nhom[tuple(canh)].append(1 << a | 1 << b | 1 << c)

dem = 0
for (p, q, r), ds in nhom.items():
    # Tam giác cân thì có hai cách ghép đỉnh. Không có tam giác đều nào mà mọi tọa độ đều nguyên
    cach_ghep = 2 if p == q or q == r else 1
    # Mỗi cặp tam giác không chung đỉnh được tính hai lần vì tam giác nào đứng trước cũng được
    dem += sum(2 * cach_ghep for u, v in combinations(ds, 2) if u & v == 0)
print(dem)
''', '''
Thử mọi cách chọn sáu điểm thì có tới hàng tỉ cách. Hãy xét từng tam giác trước, chỉ có vài nghìn tam giác.
Hai tam giác ghép được với nhau khi có cùng bộ ba độ dài cạnh. Gom các tam giác theo bộ ba này, viết theo thứ tự tăng dần. Dùng bình phương độ dài để chỉ phải làm việc với số nguyên.
Trong mỗi nhóm, xét từng cặp tam giác không có đỉnh chung. Ba cạnh khác nhau thì chỉ có một cách ghép đỉnh, tam giác cân thì có hai cách.
Ghi mỗi tam giác bằng một số có ba bit 1 ở vị trí của ba đỉnh. Phép & của hai số bằng 0 nghĩa là hai tam giác không chung đỉnh, kiểm tra như vậy rất nhanh.
''', ['7\n0 0\n3 0\n0 4\n10 10\n10 13\n14 10\n5 5', '6\n0 0\n2 0\n1 3\n7 7\n7 5\n4 6'], lambda r: f"{(n := r.randint(6, 7))}\n" + '\n'.join(f'{x} {y}' for x, y in r.sample([(a, b) for a in range(-1, 3) for b in range(3)], n)), _tgb2,
    an=[('6\n0 0\n1 1\n2 2\n3 3\n4 4\n5 5', 'Mọi điểm đều thẳng hàng.'), ('6\n1000000000 1000000000\n-1000000000 -1000000000\n1000000000 -1000000000\n0 0\n5 5\n9 1', 'Tọa độ lớn nhất.'), ('8\n0 0\n0 1\n1 0\n1 1\n5 5\n5 6\n6 5\n6 6', 'Hai hình vuông bằng nhau.')],
    lon=[(['36\n', '\n'.join(f'{x} {y}' for x in range(6) for y in range(6))], 'N lớn nhất, các điểm tạo thành lưới vuông.'), (['36\n', L(3, 36, [-1000000000, 1000000000], [-1000000000, 1000000000])], 'Các điểm bất kỳ.'), (['36\n', '\n'.join(f'{x * 1000003} {y * 999983}' for x in range(9) for y in range(4))], 'Lưới chữ nhật có tọa độ lớn.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'}, ngoai=('A', 'B', 'C', 'D', 'E', 'F', 'a', 'b', 'c'))


def _vt(r):
    n = r.randint(3, 5)
    canh = [(u, v) for u in range(1, n + 1) for v in range(u + 1, n + 1)]
    chon = r.sample(canh, r.randint(0, r.randint(0, len(canh))))
    return '\n'.join([f'{n} {len(chon)} {r.randint(0, len(canh) - n + 2)}', *(f'{u} {v}' for u, v in chon)])


def _vt2(t):
    (n, _, k), *co = dong(t)
    moi = [(u, v) for u in range(1, n + 1) for v in range(u + 1, n + 1)]
    co = {tuple(sorted(x)) for x in co}
    # Mọi vòng tham quan có thể có, viết thành tập các con đường
    vong = {frozenset(tuple(sorted((p[i], p[i - 1]))) for i in range(len(p))) for d in range(3, n + 1) for p in permutations(range(1, n + 1), d)}

    def nhieu_nhat(canh):
        if n < 5:
            ds = [v for v in vong if v <= canh]
            return max(d for d in range(len(ds) + 1) for b in combinations(ds, d) if all(x - frozenset().union(*(y for y in b if y != x)) for x in b))
        cha = list(range(n + 1))
        for _ in range(n):
            for u, v in canh:
                cha[u] = cha[v] = min(cha[u], cha[v])
        return len(canh) - n + sum(cha[i] == i for i in range(1, n + 1))
    for them in range(len(moi) + 1):
        if any(nhieu_nhat(co | set(x)) >= k for x in combinations([x for x in moi if x not in co], them)):
            return them
    return -1


bai('icpc21na-d', 5, 'Đồ thị, số chu trình độc lập', '''
Thành phố có N điểm tham quan và M con đường hai chiều, giữa hai điểm có nhiều nhất một con đường. Hạnh muốn lập K vòng tham quan. Mỗi vòng là một đường đi khép kín qua ít nhất ba điểm và không qua điểm nào hai lần. Mỗi vòng phải có ít nhất một con đường mà không vòng nào khác đi qua.
Có thể phải xây thêm đường thì mới lập được K vòng như vậy. Sau khi xây, giữa hai điểm vẫn có nhiều nhất một con đường. Hãy tính số con đường ít nhất cần xây thêm.
Đề gốc còn yêu cầu in ra các con đường và các vòng tham quan. Bản này chỉ cần số con đường.
Vào: dòng đầu là N, M và K; M dòng tiếp theo, mỗi dòng gồm hai điểm U_i và V_i có đường nối với nhau.
Ra: số con đường ít nhất cần xây thêm, hoặc -1 nếu xây thế nào cũng không lập được.
Giới hạn: 3 ≤ N ≤ 50, 0 ≤ M ≤ N x (N - 1) / 2, 0 ≤ K ≤ 2000, 1 ≤ U_i, V_i ≤ N.
''', '''
n, m, k = map(int, input().split())
cum = [{i} for i in range(n + 1)]
for _ in range(m):
    u, v = map(int, input().split())
    if cum[u] is not cum[v]:
        cum[u] |= cum[v]
        for x in cum[v]:
            cum[x] = cum[u]

# Số điểm của từng cụm, cụm lớn đứng trước
co = sorted((len(cum[i]) for i in range(1, n + 1) if min(cum[i]) == i), reverse=True)
dang_co = m - n + len(co)

def toi_da(cac_cum):
    """Số vòng nhiều nhất khi mọi cặp điểm trong cùng một cụm đều có đường nối."""
    return sum(s * (s - 1) // 2 - s + 1 for s in cac_cum)

kq = -1
for gop in range(len(co)):
    # Nối gop + 1 cụm lớn nhất thành một cụm, tốn gop con đường
    if toi_da([sum(co[:gop + 1])] + co[gop + 1:]) >= k:
        kq = gop + max(k - dang_co, 0)
        break
print(kq)
''', '''
Hãy tìm xem một mạng đường cho trước lập được nhiều nhất bao nhiêu vòng. Trong một cụm liền nhau có s điểm, cần s - 1 con đường để nối các điểm với nhau mà chưa có vòng nào.
Mỗi con đường thêm vào sau đó tạo ra đúng một vòng mới có con đường riêng là chính nó. Vì vậy số vòng nhiều nhất bằng số đường trừ số điểm cộng số cụm.
Xây thêm một con đường trong cùng một cụm thì số vòng tăng 1. Xây một con đường nối hai cụm thì số vòng chưa tăng, nhưng cụm mới lớn hơn nên còn chỗ để xây thêm nhiều đường.
Vì vậy chỉ nối các cụm khi thật cần thiết: khi đã nối hết mọi cặp điểm trong từng cụm mà vẫn chưa đủ K vòng. Nối các cụm lớn nhất với nhau thì được thêm nhiều chỗ nhất. Đáp số bằng số lần nối cụm cộng với số vòng còn thiếu.
''', ['5 4 3\n1 2\n2 3\n3 1\n4 5', '6 3 5\n1 2\n3 4\n5 6', '4 0 4'], _vt, _vt2,
    an=[('3 0 0', 'Không cần vòng nào.'), ('3 3 1\n1 2\n2 3\n3 1', 'Đã có sẵn một vòng.'), ('3 0 1', 'Phải xây đủ ba con đường.'), ('5 6 3\n1 2\n1 3\n1 4\n2 3\n2 4\n3 4', 'Cụm bốn điểm đã nối đủ, vừa đúng ba vòng.'), ('5 6 4\n1 2\n1 3\n1 4\n2 3\n2 4\n3 4', 'Phải nối thêm điểm còn lại.')],
    lon=[(['50 1225 1176\n', '\n'.join(f'{u} {v}' for u in range(1, 51) for v in range(u + 1, 51))], 'Mọi cặp điểm đều có đường.'), ('50 0 2000', 'Không đủ chỗ để xây.'), (['50 40 700\n', '\n'.join(f'{5 * (i // 4) + 1} {5 * (i // 4) + 2 + i % 4}' for i in range(40))], 'Mười cụm, phải nối nhiều cụm với nhau.')],
    ten={'U': '[x[0] for x in dong[1:]] or [1, dong[0][0]]', 'V': '[x[1] for x in dong[1:]] or [1, dong[0][0]]'})


def _chay(r):
    m = r.randint(1, 3)
    o = [(x, y) for x in range(m + 1) for y in range(m + 1)]
    sang = r.sample(o, r.randint(0, len(o)))
    ra = [f'{m} {len(sang)}', *(f'{x} {y}' for x, y in sang), str(p := r.randint(1, 5))]
    for _ in range(p):
        duong = [r.choice(o)]
        for _ in range(r.randint(0, 5)):
            x, y = duong[-1]
            ke = [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
            tot = [z for z in ke if z in o and z not in duong]
            duong.append(r.choice(tot if tot and r.random() < 0.9 else ke))
        ra.append(' '.join(map(str, [len(duong) - 1, *(z for d in duong for z in d)])))
    return '\n'.join(ra)


def _chay2(t):
    (m, n), *d = dong(t)
    bang = [[0] * (m + 1) for _ in range(m + 1)]
    for x, y in d[:n]:
        bang[x][y] = 1
    sai = 0
    for _, *a in d[n + 1:]:
        x, y = a[::2], a[1::2]
        dung = len(x) % 2 == 1 and min(a) >= 0 and max(a) <= m
        dung &= all(abs(x[i] - x[i + 1]) + abs(y[i] - y[i + 1]) == 1 for i in range(len(x) - 1))
        dung &= all((x[i], y[i]) != (x[j], y[j]) for i in range(len(x)) for j in range(i))
        sai += not dung
        for u, v in zip(x, y) if dung else ():
            bang[u][v] += 1
    return [sai, sum(v % 2 for h in bang for v in h)]


bai('icpc21na-e', 4, 'Mô phỏng, kiểm tra điều kiện', '''
Sân thi đấu của rô-bốt là lưới gồm các điểm có tọa độ nguyên từ 0 0 đến M M. Mỗi điểm có một ngọn đèn, lúc đầu có N đèn đang sáng.
Một lượt chạy của rô-bốt là một dãy điểm. Lượt chạy hợp lệ khi mọi điểm đều nằm trong sân, không điểm nào lặp lại, hai điểm liên tiếp cách nhau đúng 1 đơn vị theo chiều ngang hoặc chiều dọc, và số bước đi là số chẵn. Dãy chỉ có một điểm thì có 0 bước, vẫn hợp lệ.
Rô-bốt bị lỗi: đi qua điểm nào thì đèn ở điểm đó đổi trạng thái, đang sáng thành tắt, đang tắt thành sáng.
Trong đề gốc, thí sinh phải tự tìm các lượt chạy để tắt hết đèn. Bản này cho sẵn kế hoạch gồm P lượt chạy, hãy kiểm tra kế hoạch đó. Lượt chạy không hợp lệ thì bị bỏ qua, rô-bốt không chạy lượt đó.
Vào: dòng đầu là M và N; N dòng tiếp theo, mỗi dòng là tọa độ một đèn đang sáng; dòng tiếp theo là số P; P dòng cuối, mỗi dòng gồm số bước K rồi tới tọa độ của K + 1 điểm.
Ra: dòng đầu là số lượt chạy không hợp lệ, dòng hai là số đèn còn sáng sau khi chạy xong.
Giới hạn: 1 ≤ M ≤ 50, 0 ≤ N ≤ (M + 1) x (M + 1), 1 ≤ P ≤ 200, 0 ≤ K ≤ 100.
''', '''
from itertools import pairwise

m, n = map(int, input().split())
sang = {tuple(map(int, input().split())) for _ in range(n)}

def hop_le(k, diem):
    trong_san = all(0 <= x <= m and 0 <= y <= m for x, y in diem)
    ke_nhau = all(abs(x - u) + abs(y - v) == 1 for (x, y), (u, v) in pairwise(diem))
    return k % 2 == 0 and trong_san and ke_nhau and len(set(diem)) == len(diem)

khong_hop_le = 0
p = int(input())
for _ in range(p):
    k, *so = map(int, input().split())
    diem = list(zip(so[::2], so[1::2]))
    if hop_le(k, diem):
        # Đèn có mặt ở đúng một trong hai tập thì sẽ sáng
        sang ^= set(diem)
    else:
        khong_hop_le += 1
print(khong_hop_le)
print(len(sang))
''', '''
Lưu các đèn đang sáng trong một tập hợp, mỗi đèn là một cặp tọa độ.
Với mỗi lượt chạy, kiểm tra lần lượt bốn điều kiện: số bước chẵn, mọi điểm nằm trong sân, hai điểm liên tiếp kề nhau, không có điểm lặp lại. Để biết có điểm lặp lại không, so số phần tử của dãy với số phần tử của tập hợp.
Hai điểm kề nhau khi tổng độ lệch theo chiều ngang và chiều dọc đúng bằng 1.
Lượt chạy hợp lệ thì đổi trạng thái mọi điểm trong dãy. Phép ^ của hai tập hợp giữ lại những phần tử chỉ có ở một bên: đèn đang sáng mà rô-bốt đi qua thì mất đi, đèn đang tắt mà rô-bốt đi qua thì được thêm vào.
''', ['2 4\n0 0\n0 1\n1 1\n2 2\n3\n2 0 0 0 1 1 1\n0 2 2\n1 0 0 1 0', '1 0\n3\n2 0 0 0 1 0 0\n2 0 0 1 1 1 0\n2 1 0 1 1 1 2'], _chay, _chay2,
    an=[('1 1\n0 0\n1\n0 0 0', 'Lượt chạy chỉ qua một điểm.'), ('1 4\n0 0\n0 1\n1 0\n1 1\n2\n2 0 1 0 0 1 0\n0 1 1', 'Lúc đầu mọi đèn đều sáng.'), ('3 0\n2\n2 0 0 -1 0 -1 1\n4 0 0 1 0 1 1 0 1 0 0', 'Ra ngoài sân, quay lại điểm đầu.')],
    lon=[(['50 2601\n', '\n'.join(f'{x} {y}' for x in range(51) for y in range(51)), '\n200\n', '\n'.join(' '.join(map(str, [100, *(z for j in range(101) for z in ((j, i % 50) if j < 51 else (101 - j, i % 50 + 1)))])) for i in range(200))], 'Sân lớn nhất, mọi đèn đều sáng.'), (['50 100\n', '\n'.join(f'{i % 50} {i // 2}' for i in range(100)), '\n200\n', '\n'.join(' '.join(map(str, [2 * (i % 25), *(z for j in range(2 * (i % 25) + 1) for z in (i % 53, j))])) for i in range(200))], 'Có nhiều lượt chạy ra ngoài sân.')],
    ten={'P': 'dong[dong[0][1] + 1][0]', 'K': '[x[0] for x in dong[dong[0][1] + 2:]]'})


def _hang2(t):
    n = int(t)
    if n < 7:
        return len({tuple(sorted(1 + sum(y > x for y in d) for x in d)) for d in product(range(n), repeat=n)})
    # Chọn những người có điểm thấp hơn hẳn người đứng trước
    return sum(comb(n - 1, k) for k in range(n))


bai('icpc21na-f', 4, 'Quy luật đếm', '''
Sau một cuộc thi có N thí sinh, thứ hạng của mỗi người bằng số người có điểm cao hơn hẳn người đó cộng 1. Ví dụ bốn người có điểm 100, 90, 90, 88 thì thứ hạng lần lượt là 1, 2, 2, 4.
Viết các thứ hạng theo thứ tự từ nhỏ đến lớn thì được một dãy N số. Hãy đếm xem có bao nhiêu dãy khác nhau có thể xuất hiện.
Vào: một dòng là số N.
Ra: số dãy khác nhau.
Giới hạn: 1 ≤ N ≤ 1000.
''', '''
n = int(input())
# Từ người thứ hai trở đi, mỗi người hoặc bằng điểm người đứng trước, hoặc kém điểm hơn
print(2 ** (n - 1))
''', '''
Hãy viết ra hết các dãy với N = 2 và N = 3 để thấy cách chúng được tạo ra.
Đi dọc theo dãy đã xếp. Người đầu tiên luôn có hạng 1. Từ người thứ hai, chỉ có hai khả năng: bằng điểm người đứng ngay trước hoặc thấp điểm hơn.
Bằng điểm thì thứ hạng giống người đứng trước. Thấp điểm hơn thì thứ hạng đúng bằng vị trí trong dãy. Vì vậy mỗi lựa chọn cho ra một dãy khác.
Có N - 1 người phải chọn, mỗi người có 2 khả năng, nên có 2 mũ N - 1 dãy. Python tính được số này dù nó dài hàng trăm chữ số.
''', ['2', '5'], lambda r: str(r.randint(1, 6)), _hang2,
    an=[('1', 'Chỉ có một thí sinh.'), ('4', 'Đếm bằng tay được 8 dãy.'), ('50', 'Kết quả có 15 chữ số.')], lon=[('1000', 'N lớn nhất.'), ('999', 'N lớn và lẻ.')])


bai('icpc21na-g', 4, 'Sắp xếp, tham lam', '''
Để tiết kiệm bộ xét nghiệm, người ta gộp mẫu của cả gia đình lại rồi xét nghiệm một lần. Kết quả âm tính thì cả nhà không ai nhiễm bệnh. Kết quả dương tính thì phải xét nghiệm lại từng người trong nhà, trừ khi nhà đó chỉ có một người vì đã biết chắc người đó nhiễm bệnh.
Khu phố có N gia đình, gia đình thứ i có A_i người. Sau khi xét nghiệm gộp, có đúng K gia đình dương tính nhưng chưa biết là những nhà nào.
Hãy tính số lần xét nghiệm từng người ít nhất và nhiều nhất phải làm thêm.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: hai số trên một dòng: số lần ít nhất và số lần nhiều nhất.
Giới hạn: 0 ≤ K ≤ N, 1 ≤ N ≤ 1000, 1 ≤ A_i ≤ 10.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))
# Nhà chỉ có một người thì không phải xét nghiệm lại
them = sorted(0 if x == 1 else x for x in a)
print(sum(them[:k]), sum(them[n - k:]))
''', '''
Với mỗi gia đình, hãy tính số lần phải làm thêm nếu nhà đó dương tính. Nhà có một người thì là 0, các nhà khác thì bằng số người.
Xếp các số này theo thứ tự tăng dần.
Ít nhất khi K nhà dương tính là K nhà có số nhỏ nhất, nhiều nhất khi là K nhà có số lớn nhất.
Lấy K phần tử cuối bằng them[n - k:]. Viết them[-k:] sẽ sai khi K bằng 0, vì lúc đó Python lấy cả danh sách.
''', ['6 3\n4 1 2 1 5 3', '2 2\n1 1'], lambda r: f"{(n := r.randint(1, 7))} {r.randint(0, n)}\n{' '.join(str(r.randint(1, 5)) for _ in range(n))}",
    lambda t: (lambda d: (lambda ds: f'{min(ds)} {max(ds)}')([sum(x * (x > 1) for x in c) for c in combinations(d[1], d[0][1])]))(dong(t)),
    an=[('1 0\n7', 'Không có nhà nào dương tính.'), ('1 1\n1', 'Chỉ có một nhà một người.'), ('4 1\n1 10 2 2', 'Chọn nhà một người thì không phải làm thêm.')],
    lon=[(['1000 437\n', R(3, 1000, 1, 10)], 'N lớn nhất.'), (['1000 1000\n', X(1000, '10', ' ')], 'Mọi nhà đều dương tính.')])


def _hl(r):
    h, n = r.randint(1, 4), r.randint(1, 6)
    o = [(x, y) for x in range(1, h + 1) for y in range(1, n + 1)]
    ds = r.sample(o, min(len(o), r.choice([0, 0, 1, 2, 2, 3, 4])))
    return '\n'.join([f'{h} {n} {len(ds)}', *(f'{x} {y}' for x, y in ds)])


def _hl2(t):
    (r, n, _), *cot = dong(t)
    trong = {(x, y) for x in range(1, r + 1) for y in range(1, n + 1)} - {tuple(x) for x in cot}

    def dem(con):
        if not con:
            return 1
        x, y = min(con)
        return sum(dem(con - {(x, y), z}) for z in ((x + 1, y), (x, y + 1)) if z in con)
    return dem(frozenset(trong))


bai('icpc21na-h', 5, 'Quy hoạch động theo cột, nhân ma trận', '''
Hành lang của trường là hình chữ nhật có R hàng và N cột ô vuông. Có K ô là chân cột nhà nên không lát gạch. Người ta lát kín các ô còn lại bằng những viên gạch 1 x 2, có thể đặt ngang hoặc dọc, không viên nào chồng lên viên nào.
Hãy đếm số cách lát.
Vào: dòng đầu là R, N và K; K dòng tiếp theo, mỗi dòng gồm hàng X_i và cột Y_i của một chân cột nhà, không có hai chân cột ở cùng một ô.
Ra: số dư khi chia số cách lát cho 1000000007.
Giới hạn: 1 ≤ R ≤ 4, 1 ≤ N ≤ 10^12, 0 ≤ K ≤ 10, 1 ≤ X_i ≤ R, 1 ≤ Y_i ≤ N.
''', '''
MOD = 1000000007
r, n, k = map(int, input().split())
# Các ô chân cột nhà của từng cột, ghi bằng bit
chan_cot = {}
for _ in range(k):
    x, y = map(int, input().split())
    chan_cot[y] = chan_cot.get(y, 0) | 1 << x - 1

SO_DANG = 1 << r
# buoc[a][b]: số cách lát kín một cột đã có sẵn các ô a, làm lấn sang các ô b của cột sau
buoc = [[0] * SO_DANG for _ in range(SO_DANG)]

def lat(a, hang, day, b):
    if hang == r:
        buoc[a][b] += 1
    elif day >> hang & 1:
        lat(a, hang + 1, day, b)
    else:
        lat(a, hang + 1, day, b | 1 << hang)
        if hang + 1 < r and not day >> hang + 1 & 1:
            lat(a, hang + 2, day, b)

for a in range(SO_DANG):
    lat(a, 0, a, 0)

def nhan(dong, bang):
    return [sum(x * y for x, y in zip(dong, cot)) % MOD for cot in zip(*bang)]

# mu[i]: ma trận đi qua 2 mũ i cột bình thường
mu = [buoc]
while len(mu) < n.bit_length():
    mu.append([nhan(dong, mu[-1]) for dong in mu[-1]])

# cach[a]: số cách lát xong mọi cột đứng trước, lấn sang các ô a của cột đang xét
cach = [1] + [0] * (SO_DANG - 1)
da_xong = 0
for y in sorted(chan_cot) + [n + 1]:
    so_cot = y - 1 - da_xong
    for i in range(so_cot.bit_length()):
        if so_cot >> i & 1:
            cach = nhan(cach, mu[i])
    if y <= n:
        # Gạch không được lấn vào chân cột nhà
        cot_nha = chan_cot[y]
        cach = nhan([0 if not a & cot_nha == cot_nha else cach[a ^ cot_nha] for a in range(SO_DANG)], buoc)
        da_xong = y
print(cach[0])
''', '''
Lát từng cột từ trái sang phải. Khi lát xong một cột, chỉ cần nhớ những ô nào của cột sau đã bị viên gạch nằm ngang lấn sang. Với R hàng có 2 mũ R khả năng.
Lập bảng buoc[a][b]: cột đang có sẵn các ô a, có mấy cách lát kín cột đó và lấn sang đúng các ô b của cột sau. Bảng này tính được bằng hàm đệ quy đi từng hàng.
N tới một nghìn tỉ nên không đi từng cột được. Đi qua hai cột liền ứng với nhân bảng với chính nó, nên tính sẵn bảng cho 1, 2, 4, 8, ... cột. Mọi số cột đều ghép được từ các bảng này.
Chỉ có không quá 10 cột có chân cột nhà. Đi nhanh tới từng cột đó, xử lý riêng: gạch lấn vào ô chân cột thì bỏ, còn lại xem các ô chân cột như đã được lát. Cuối cùng không ô nào được lấn ra ngoài hành lang.
''', ['3 4 2\n2 1\n2 4', '4 4 0', '2 3 1\n1 2'], _hl, _hl2,
    an=[('1 1 0', 'Chỉ có một ô, không lát được.'), ('1 1 1\n1 1', 'Chỉ có một ô và là chân cột nhà.'), ('4 1 4\n1 1\n2 1\n3 1\n4 1', 'Mọi ô đều là chân cột nhà.'), ('4 3 4\n1 1\n2 2\n3 2\n4 3', 'Các chân cột nằm chéo nhau.')],
    lon=[(['4 1000000000000 10\n1 1\n2 2\n4 3\n3 500000000000\n1 500000000001\n2 999999999998\n4 999999999998\n1 999999999999\n4 1000000000000\n2 777777777777'], 'N và K lớn nhất.'), ('4 1000000000000 0', 'Không có chân cột nào.'), ('3 999999999998 2\n1 1\n1 999999999998', 'Hành lang ba hàng.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'})

NHAN = ['dp', 'graph', 'mathgeo', 'ds', 'adhoc']


def _de(r):
    n = r.randint(1, 7)
    ra = [str(n)]
    for _ in range(n):
        ds = r.sample(NHAN, r.choice([1, 1, 2, 2, 3, 5]))
        ra.append(' '.join([str(len(ds)), *ds]))
    return '\n'.join([*ra, *('{} {}'.format(*sorted((r.randint(0, 3), r.randint(0, 3)))) for _ in range(5))])


def _de2(t):
    n, *d = t.split('\n')
    n = int(n)
    bai_tap, moc = [x.split()[1:] for x in d[:n]], [so(x) for x in d[n:]]
    return sum(all(lo <= sum(nhan in b for b in ds) <= hi for nhan, (lo, hi) in zip(NHAN, moc)) for k in range(1, n + 1) for ds in combinations(bai_tap, k))


bai('icpc21na-i', 5, 'Quy hoạch động nhiều chiều', '''
Ban ra đề nhận được N bài đề xuất. Mỗi bài thuộc ít nhất một trong năm chủ đề: dp (quy hoạch động), graph (đồ thị), mathgeo (toán và hình học), ds (cấu trúc dữ liệu), adhoc (suy luận riêng).
Ban ra đề muốn chọn ra một đề thi có ít nhất một bài. Với mỗi chủ đề, số bài thuộc chủ đề đó phải nằm trong đoạn từ Lo đến Hi của chủ đề ấy. Một bài thuộc nhiều chủ đề thì được tính cho mọi chủ đề của nó.
Hãy đếm số cách chọn đề thi. Hai cách chọn khác nhau khi có bài được chọn trong cách này mà không được chọn trong cách kia.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm số chủ đề của một bài rồi tới tên các chủ đề khác nhau; năm dòng cuối, mỗi dòng gồm Lo và Hi của các chủ đề theo thứ tự dp, graph, mathgeo, ds, adhoc.
Ra: số cách chọn.
Giới hạn: 1 ≤ N ≤ 50, 0 ≤ Lo ≤ Hi ≤ 3.
''', '''
from collections import defaultdict
from itertools import product

CHU_DE = ['dp', 'graph', 'mathgeo', 'ds', 'adhoc']
n = int(input())
bai = []
for _ in range(n):
    _, *ten = input().split()
    bai.append([int(x in ten) for x in CHU_DE])
doan = [list(map(int, input().split())) for _ in CHU_DE]

# cach[(a, b, c, d, e)]: số cách chọn để năm chủ đề có số bài lần lượt là a, b, c, d, e
cach = defaultdict(int)
cach[0, 0, 0, 0, 0] = 1
for them in bai:
    for dang, so_cach in list(cach.items()):
        moi = tuple(x + y for x, y in zip(dang, them))
        if all(x <= hi for x, (lo, hi) in zip(moi, doan)):
            cach[moi] += so_cach

kq = sum(cach.get(dang, 0) for dang in product(*(range(lo, hi + 1) for lo, hi in doan)))
# Bỏ cách không chọn bài nào nếu nó được tính ở trên
if all(lo == 0 for lo, hi in doan):
    kq -= 1
print(kq)
''', '''
Có tới 2 mũ 50 cách chọn nên không thử hết được. Hãy xét từng bài: chọn hoặc không chọn.
Khi xét tới một bài, chỉ cần biết hiện giờ mỗi chủ đề đã có bao nhiêu bài. Mỗi chủ đề có không quá 3 bài nên chỉ có 4 mũ 5 = 1024 trạng thái.
Dùng bảng cach, khóa là bộ năm số. Với mỗi bài, từ mỗi trạng thái đang có, thêm bài này vào thì được trạng thái mới. Trạng thái nào vượt quá Hi thì bỏ ngay.
Phải lấy danh sách các trạng thái ra trước khi cập nhật, để một bài không được chọn hai lần. Đề thi phải có ít nhất một bài, nên nếu mọi Lo đều bằng 0 thì trừ đi cách không chọn bài nào.
''', ['4\n1 dp\n2 dp graph\n1 ds\n2 mathgeo adhoc\n1 2\n0 1\n0 1\n0 1\n0 3', '2\n1 graph\n1 adhoc\n0 1\n0 1\n0 1\n0 1\n0 1'], _de, _de2,
    an=[('1\n5 dp graph mathgeo ds adhoc\n0 0\n0 0\n0 0\n0 0\n0 0', 'Không được chọn bài nào nhưng đề thi phải có bài.'), ('1\n1 ds\n0 0\n0 0\n0 0\n1 1\n0 0', 'Phải chọn đúng bài duy nhất.'), ('2\n1 dp\n1 dp\n3 3\n0 3\n0 3\n0 3\n0 3', 'Không đủ bài quy hoạch động.')],
    lon=[(['50\n', '\n'.join(['1 dp', '1 graph', '1 mathgeo', '1 ds', '1 adhoc', '2 dp graph', '2 ds adhoc', '3 mathgeo dp ds', '2 graph adhoc', '1 dp'][i % 10] for i in range(50)), '\n0 3\n0 3\n0 3\n0 3\n0 3'], 'N lớn nhất, có nhiều cách chọn.'), (['50\n', X(50, '1 adhoc', '\n'), '\n0 3\n0 3\n0 3\n0 3\n2 3'], 'Mọi bài cùng một chủ đề.'), (['50\n', X(50, '5 dp graph mathgeo ds adhoc', '\n'), '\n1 3\n2 3\n1 3\n1 3\n0 3'], 'Bài nào cũng thuộc cả năm chủ đề.')],
    ten={'N': 'int(dong[0][0])', 'Lo': '[int(x[0]) for x in dong[-5:]]', 'Hi': '[int(x[1]) for x in dong[-5:]]'})


def _hop(r):
    c = r.randint(8, 12)
    ra = [str(c), *(' '.join(str(r.randrange(c)) for _ in range(3)) for _ in range(3)), str(k := r.randint(1, 5))]
    return '\n'.join([*ra, *(' '.join(map(str, [*(r.randint(0, 1) for _ in range(4)), r.choice([1, 3, 7, 9]), r.randint(1, 100)])) for _ in range(k))])


def _hop2(t):
    (c,), *d = dong(t)
    o = [x for h in d[:3] for x in h]
    for *bat, khoa, lan in d[4:]:
        # Loang: khóa đang quay kéo theo mọi khóa quanh chốt đang bật có chung khóa đó
        quay = {khoa - 1}
        for _ in range(5):
            for b, dau in zip(bat, (0, 1, 3, 4)):
                quanh = {dau, dau + 1, dau + 3, dau + 4}
                if b and quanh & quay:
                    quay |= quanh
        o = [(x + lan) % c if i in quay else x for i, x in enumerate(o)]
    return [o[:3], o[3:6], o[6:], 'NO' if any(o) else 'YES']


bai('icpc21na-j', 4, 'Mô phỏng', '''
Trên nắp hộp trang sức có 9 ổ khóa tròn xếp thành 3 hàng, hàng đầu là các ổ 1, 2, 3, hàng giữa là 4, 5, 6, hàng cuối là 7, 8, 9. Mỗi ổ khóa đang chỉ một số từ 0 đến C - 1. Quay ổ khóa một nấc thì số x đổi thành x + 1, riêng số C - 1 đổi thành 0.
Giữa các ổ khóa có 4 cái chốt. Chốt A nằm giữa các ổ 1, 2, 4, 5. Chốt B nằm giữa các ổ 2, 3, 5, 6. Chốt C nằm giữa các ổ 4, 5, 7, 8. Chốt D nằm giữa các ổ 5, 6, 8, 9.
Khi một chốt đang bật, bốn ổ khóa quanh nó dính vào nhau: một ổ quay thì ba ổ kia quay theo, và các ổ đó lại kéo theo những ổ dính với chúng qua các chốt đang bật khác.
Chỉ quay trực tiếp được bốn ổ ở góc là 1, 3, 7, 9. Hộp mở ra khi cả 9 ổ khóa đều chỉ số 0.
Đề gốc yêu cầu tự tìm cách mở hộp. Bản này cho biết K bước Minh đã làm, hãy tính xem các ổ khóa đang chỉ số nào và hộp đã mở chưa.
Vào: dòng đầu là số C; ba dòng tiếp theo, mỗi dòng gồm 3 số là trạng thái ban đầu; dòng tiếp theo là số K; K dòng cuối, mỗi dòng gồm 6 số: bốn số đầu cho biết các chốt A, B, C, D bật (1) hay tắt (0), số thứ năm là ổ khóa được quay, số thứ sáu là số nấc quay G.
Ra: ba dòng đầu là trạng thái của các ổ khóa, dòng thứ tư ghi YES nếu hộp đã mở, ghi NO nếu chưa.
Giới hạn: 8 ≤ C ≤ 50, 1 ≤ K ≤ 1000, 1 ≤ G ≤ 100.
''', '''
# Các ổ khóa quanh mỗi chốt, đánh số từ 0
QUANH_CHOT = [{0, 1, 3, 4}, {1, 2, 4, 5}, {3, 4, 6, 7}, {4, 5, 7, 8}]

c = int(input())
o = [x for _ in range(3) for x in map(int, input().split())]
k = int(input())
for _ in range(k):
    *chot, khoa, g = map(int, input().split())
    # Chốt nào cũng nằm cạnh ổ giữa nên các chốt đang bật dính hết vào nhau
    dinh = set().union(*(quanh for bat, quanh in zip(chot, QUANH_CHOT) if bat))
    quay = dinh if khoa - 1 in dinh else {khoa - 1}
    for i in quay:
        o[i] = (o[i] + g) % c

for i in range(0, 9, 3):
    print(*o[i:i + 3])
print('NO' if any(o) else 'YES')
''', '''
Hãy vẽ 9 ổ khóa và 4 chốt ra giấy rồi thử bật vài chốt để xem những ổ nào quay cùng nhau.
Ổ khóa số 5 nằm cạnh cả bốn chốt. Vì vậy mọi ổ khóa nằm quanh các chốt đang bật đều dính với nhau thành một khối duy nhất.
Nếu ổ được quay thuộc khối đó thì cả khối quay, nếu không thì chỉ một mình nó quay. Dùng tập hợp để ghép các ổ quanh những chốt đang bật.
Quay G nấc cùng lúc bằng phép (x + G) % C, không cần quay từng nấc.
''', ['10\n1 2 3\n4 5 6\n7 8 9\n2\n1 0 0 0 1 3\n0 1 1 0 9 1', '8\n5 5 0\n5 5 0\n0 0 0\n1\n1 0 0 0 1 3'], _hop, _hop2,
    an=[('8\n0 0 0\n0 0 0\n0 0 0\n1\n0 0 0 0 7 8', 'Quay đúng một vòng nên hộp vẫn mở.'), ('50\n49 49 49\n49 49 49\n49 49 49\n1\n1 1 1 1 3 1', 'Bật cả bốn chốt.'), ('9\n0 0 0\n0 0 0\n0 0 8\n1\n1 1 1 0 9 100', 'Ổ được quay không nằm trong khối dính.')],
    lon=[(['50\n', '\n'.join(' '.join(str((i * 3 + j) * 7 % 50) for j in range(3)) for i in range(3)), '\n1000\n', '\n'.join(f'{i & 1} {i >> 1 & 1} {i >> 2 & 1} {i >> 3 & 1} {[1, 3, 7, 9][i // 3 % 4]} {i % 100 + 1}' for i in range(1000))], 'C và K lớn nhất.')],
    ten={'C': 'dong[0][0]', 'K': 'dong[4][0]', 'G': '[x[5] for x in dong[5:]]'}, ngoai=('A', 'B', 'D', 'x'))


def _bong(r):
    n, q = r.randint(1, 6), r.randint(1, 7)
    ra, m = [f'{n} {q}', ''.join(r.choice('BW') for _ in range(n))], n
    for i in range(q):
        k = 'Q' if i == q - 1 else r.choice('IDFQQ')
        if m <= 1 and k == 'D':
            k = 'I'
        if k == 'I':
            them = r.randint(1, 4)
            ra.append(f"I {r.randint(0, m)} {them} {r.choice('BW')}")
            m += them
        else:
            x = r.randint(1, m)
            d = r.randint(1, m - x + 1)
            if k == 'D' and d == m:
                d -= 1
            ra.append(f'{k} {x} {d}')
            m -= d * (k == 'D')
    return '\n'.join(ra)


def _bong2(t):
    _, s, *viec = t.split('\n')
    kq = []
    for v in viec:
        k, x, d, *c = v.split()
        x, d = int(x), int(d)
        if k == 'I':
            s = s[:x] + c[0] * d + s[x:]
        elif k == 'D':
            s = s[:x - 1] + s[x - 1 + d:]
        elif k == 'F':
            s = s[:x - 1] + s[x - 1:x - 1 + d].swapcase().replace('b', 'W').replace('w', 'B') + s[x - 1 + d:]
        else:
            kq.append(sum(len(p) ** 2 for p in s[x - 1:x - 1 + d].replace('BW', 'B W').replace('WB', 'W B').split()))
    return [x % 998244353 for x in kq]


bai('icpc21na-k', 5, 'Nén dãy thành các đoạn giống nhau', '''
Có một hàng N quả bóng, mỗi quả màu đen (B) hoặc trắng (W). Có Q thao tác, mỗi thao tác thuộc một trong bốn loại. Các quả bóng luôn được đánh số lại từ 1 theo thứ tự hiện tại trong hàng.
I X K C: chèn thêm K quả bóng màu C vào ngay sau quả thứ X. Nếu X = 0 thì chèn vào đầu hàng.
D X K: bỏ đi K quả bóng liền nhau, bắt đầu từ quả thứ X.
F X K: đổi màu K quả bóng liền nhau bắt đầu từ quả thứ X, đen thành trắng và trắng thành đen.
Q X K: chỉ xét K quả bóng liền nhau bắt đầu từ quả thứ X. Chia chúng thành ít đoạn nhất sao cho mỗi đoạn gồm các quả cùng màu đứng liền nhau, rồi tính tổng bình phương độ dài các đoạn.
Vào: dòng đầu là N và Q; dòng hai gồm N chữ cái B hoặc W viết liền; Q dòng tiếp theo, mỗi dòng là một thao tác. Trong mọi thao tác, các quả bóng được nói tới luôn có trong hàng.
Ra: với mỗi thao tác loại Q, in số dư khi chia tổng cho 998244353. Có ít nhất một thao tác loại Q.
Giới hạn: 1 ≤ N ≤ 500, 1 ≤ Q ≤ 500. Ở thao tác loại I, 1 ≤ K ≤ 10^9.
''', '''
from itertools import groupby

n, q = map(int, input().split())
# Hàng bóng được nén thành các khúc [màu, số quả]
khuc = [[c, len(list(nhom))] for c, nhom in groupby(input())]

def cat(x):
    """Cắt hàng ngay sau quả thứ x, trả về số khúc đứng trước chỗ cắt."""
    i = 0
    while x > 0:
        mau, dai = khuc[i]
        if dai > x:
            khuc[i:i + 1] = [[mau, x], [mau, dai - x]]
        x -= dai
        i += 1
    return i

for _ in range(q):
    loai, x, k, *mau = input().split()
    x, k = int(x), int(k)
    if loai == 'I':
        khuc.insert(cat(x), [mau[0], k])
        continue
    dau = cat(x - 1)
    cuoi = cat(x - 1 + k)
    if loai == 'D':
        del khuc[dau:cuoi]
    elif loai == 'F':
        for o in khuc[dau:cuoi]:
            o[0] = 'W' if o[0] == 'B' else 'B'
    else:
        # Các khúc cùng màu đứng cạnh nhau phải gộp lại thành một đoạn
        doan = [sum(dai for _, dai in nhom) for _, nhom in groupby(khuc[dau:cuoi], lambda o: o[0])]
        print(sum(d * d for d in doan) % 998244353)
''', '''
Mỗi lần có thể chèn tới một tỉ quả bóng nên không thể lưu từng quả. Nhưng K quả chèn vào đều cùng màu, chỉ cần nhớ màu và số quả.
Lưu cả hàng thành danh sách các khúc, mỗi khúc gồm màu và số quả. Lúc đầu có nhiều nhất N khúc, mỗi thao tác chỉ làm tăng thêm vài khúc.
Viết một hàm cắt hàng ngay sau quả thứ x: nếu chỗ cắt nằm giữa một khúc thì tách khúc đó làm hai. Có hàm này thì cả bốn thao tác đều trở thành thao tác trên một dãy khúc trọn vẹn.
Sau khi chèn, xóa, đổi màu, hai khúc cạnh nhau có thể cùng màu. Vì vậy khi tính tổng bình phương phải gộp chúng lại trước, dùng groupby theo màu.
''', ['6 5\nBWWBBB\nQ 1 6\nI 3 2 W\nQ 2 5\nF 6 3\nQ 1 8', '3 4\nWBW\nD 2 1\nQ 1 2\nI 0 1000000000 W\nQ 1 1000000002'], _bong, _bong2,
    an=[('1 1\nB\nQ 1 1', 'Chỉ có một quả bóng.'), ('2 4\nBB\nI 2 1 W\nF 3 1\nQ 1 3\nQ 3 1', 'Chèn vào cuối hàng rồi đổi màu.'), ('4 3\nBWBW\nF 1 4\nD 2 2\nQ 1 2', 'Đổi màu cả hàng.')],
    lon=[(['500 500\n', S(3, 500, 'BW'), '\n', '\n'.join([f"I {i % 400} {1000000000 - i} {'BW'[i // 4 % 2]}", f'F {i % 90 + 1} {300 + i}', f'Q {i % 50 + 1} {400 + i}', f'D {i % 300 + 1} {i % 7 + 1}'][i % 4] for i in range(500))], 'N, Q và K lớn nhất.'), (['500 500\n', X(250, 'BW'), '\n', X(250, 'F 1 500\nQ 1 500', '\n')], 'Đổi màu cả hàng nhiều lần.')],
    ten={'N': 'int(dong[0][0])', 'Q': 'int(dong[0][1])', 'K': '[int(x[2]) for x in dong[2:] if x[0] == "I"]'}, ngoai=('X',))


bai('icpc21na-l', 5, 'Phân tích thừa số nguyên tố, gom nhóm', '''
Cặp số nguyên dương x và y được gọi là cặp may mắn nếu có một số nguyên dương k sao cho tổng của x mũ k và y mũ k chia hết cho tích x y.
Ví dụ 2 và 4 là cặp may mắn vì 2 mũ 3 cộng 4 mũ 3 bằng 72, chia hết cho 8. Còn 1 và 2 thì không, vì tổng luôn là số lẻ.
Cho dãy A gồm N số. Hãy đếm số cặp vị trí i < j sao cho A_i và A_j là cặp may mắn.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số cặp vị trí tìm được.
Giới hạn: 2 ≤ N ≤ 2000, 1 ≤ A_i ≤ 10^6.
''', '''
from collections import Counter

n = int(input())
a = list(map(int, input().split()))
nguyen_to = [p for p in range(2, 1001) if all(p % d for d in range(2, int(p ** 0.5) + 1))]

def tich_uoc_nguyen_to(x):
    """Tích các ước nguyên tố khác nhau của x."""
    tich = 1
    for p in nguyen_to:
        if p * p > x:
            break
        if x % p == 0:
            tich *= p
            while x % p == 0:
                x //= p
    # Phần còn lại là 1 hoặc là một số nguyên tố
    return tich * x

dem = Counter(map(tich_uoc_nguyen_to, a))
print(sum(c * (c - 1) // 2 for c in dem.values()))
''', '''
Giả sử số nguyên tố p là ước của x nhưng không phải là ước của y. Khi đó x mũ k chia hết cho p, còn y mũ k thì không, nên tổng không chia hết cho p và cũng không chia hết cho tích x y.
Vậy hai số của một cặp may mắn phải có các ước nguyên tố giống hệt nhau. Ngược lại, khi các ước nguyên tố giống nhau thì chọn k đủ lớn, cả hai lũy thừa đều chia hết cho tích x y.
Với mỗi số, tính tích các ước nguyên tố khác nhau của nó. Hai số là cặp may mắn đúng khi hai tích này bằng nhau.
Đếm mỗi tích xuất hiện mấy lần. Tích xuất hiện c lần thì tạo ra c x (c - 1) / 2 cặp. Số không quá một triệu nên chỉ cần thử chia cho các số nguyên tố không quá 1000.
''', ['7\n6 12 5 25 18 10 1', '3\n1 1 1'], lambda r: f"{(n := r.randint(2, 8))}\n{' '.join(str(r.randint(1, 30)) for _ in range(n))}",
    lambda t: sum(any((x ** k + y ** k) % (x * y) == 0 for k in range(1, 12)) for x, y in combinations(dong(t)[1], 2)),
    an=[('2\n1 2', 'Số 1 không có ước nguyên tố nào.'), ('4\n2 4 8 16', 'Các lũy thừa của 2.'), ('3\n999983 999983 1000000', 'Số nguyên tố rất lớn.')],
    lon=[(['2000\n', R(3, 2000, 1, 1000000)], 'N lớn nhất.'), (['2000\n', W(4, 2000, '999983|1000000|999979|10|994009|997|524288')], 'Nhiều số giống nhau, có số nguyên tố lớn.')], ngoai=('i', 'x', 'y', 'k'))


def _mon(r):
    n = r.choice([2, 2, 3, 3, 4])
    p = n - 1
    # Mặt phẳng xạ ảnh: n * p + 1 bàn, hai bàn bất kỳ có đúng một món chung
    ban = [list(range(1, n + 1))] + [[1, *(n + 1 + p * i + j for j in range(p))] for i in range(p)]
    ban += [[a + 2, *(n + 1 + p * i + (a * i + b) % p for i in range(p))] for a in range(p) for b in range(p)]
    ds = r.sample(ban, r.randint(1, len(ban)))
    if r.random() < 0.5:
        i = r.randrange(len(ds))
        ds[i] = r.sample(range(1, n * p + 2), n)
    return '\n'.join([f'{n} {len(ds)}', *(' '.join(map(str, r.sample(x, n))) for x in ds)])


def _mon2(t):
    (n, k), *ban = dong(t)
    tat_ca = [x for b in ban for x in b]
    dung = max(map(tat_ca.count, tat_ca)) <= n
    for i in range(k):
        for j in range(i):
            dung &= sum(x == y for x in ban[i] for y in ban[j]) == 1
    return [n * n - n + 1, 'YES' if dung else 'NO']


bai('icpc21na-m', 5, 'Suy luận, tập hợp', '''
Cô Yến mở tiệc mừng giải đầu bếp. Thực đơn các bàn tiệc phải thỏa ba điều kiện:
Mỗi bàn có đúng N món khác nhau.
Mỗi món có mặt ở không quá N bàn.
Hai bàn bất kỳ có đúng một món chung.
Cô chỉ xét những số N mà N - 1 bằng 1 hoặc là số nguyên tố. Với những số N này, số bàn nhiều nhất mà ba điều kiện cho phép luôn đạt được.
Đề gốc yêu cầu lập thực đơn có nhiều bàn nhất. Bản này cho sẵn một thực đơn gồm T bàn, hãy kiểm tra nó và tính xem nhiều nhất có thể có bao nhiêu bàn.
Vào: dòng đầu là N và T; T dòng tiếp theo, mỗi dòng gồm N số khác nhau là các món của một bàn. Các món là số nguyên dương.
Ra: dòng đầu là số bàn nhiều nhất có thể có, dòng hai ghi YES nếu thực đơn đã cho thỏa ba điều kiện, ghi NO nếu không.
Giới hạn: 2 ≤ N ≤ 14, 1 ≤ T ≤ 183.
''', '''
from collections import Counter
from itertools import combinations

n, t = map(int, input().split())
ban = [set(map(int, input().split())) for _ in range(t)]

# Xét một bàn: mỗi món của nó có mặt ở không quá n - 1 bàn khác, mà bàn nào cũng chung với nó một món
print(1 + n * (n - 1))

so_ban = Counter(mon for b in ban for mon in b)
dung = max(so_ban.values()) <= n and all(len(a & b) == 1 for a, b in combinations(ban, 2))
print('YES' if dung else 'NO')
''', '''
Chọn một bàn bất kỳ, bàn này có N món. Mỗi món chỉ được có mặt ở thêm nhiều nhất N - 1 bàn khác.
Bàn nào cũng phải có một món chung với bàn đang xét, nên ngoài bàn này chỉ có thêm nhiều nhất N x (N - 1) bàn. Đề đã cho biết số này đạt được.
Để kiểm tra thực đơn, đếm mỗi món có mặt ở bao nhiêu bàn, rồi xét từng cặp bàn.
Lưu mỗi bàn thành một tập hợp thì a & b cho ngay các món chung. Có không quá 183 bàn nên chỉ khoảng 17 nghìn cặp.
''', ['3 4\n1 2 3\n1 4 5\n2 4 6\n3 5 6', '2 3\n1 2\n2 3\n4 1'], _mon, _mon2,
    an=[('2 1\n7 9', 'Chỉ có một bàn.'), ('3 4\n1 2 3\n1 4 5\n1 6 7\n1 8 9', 'Món số 1 có mặt ở quá nhiều bàn.'), ('4 2\n1 2 3 4\n3 4 5 6', 'Hai bàn có hai món chung.'), ('4 2\n1 2 3 4\n5 6 7 8', 'Hai bàn không có món chung.')],
    lon=[(['14 183\n', '\n'.join(' '.join(map(str, x)) for x in [list(range(1, 15)), *([1, *(15 + 13 * i + j for j in range(13))] for i in range(13)), *([a + 2, *(15 + 13 * i + (a * i + b) % 13 for i in range(13))] for a in range(13) for b in range(13))])], 'Thực đơn có nhiều bàn nhất, thỏa cả ba điều kiện.'), (['14 183\n', '\n'.join(' '.join(map(str, x)) for x in [list(range(1, 15)), *([1, *(15 + 13 * i + j for j in range(13))] for i in range(13)), *([a + 2, *(15 + 13 * i + (a * i + b + (a == b == i == 12)) % 13 for i in range(13))] for a in range(13) for b in range(13))])], 'Sai đúng một món ở bàn cuối.')])
