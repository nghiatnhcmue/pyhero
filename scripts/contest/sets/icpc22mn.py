"""ICPC miền Nam 2022. PyHero viết lại đề, lời giải và test.

Đề gốc nhận mọi cặp đường đúng ở bài M, bản này chọn cặp có số thứ tự nhỏ nhất.
"""
from fractions import Fraction
from itertools import combinations, permutations, product

from kit import E, L, M, P, R, S, T, X, bai, dong, lam_tron, so


def _sip2(t):
    n = int(t)
    kq = [0, 0, 0]
    for tong in range(2, 2 * n + 1):
        o = [(x, tong - x) for x in range(1, tong)]
        di = {(x, y): [(x // 2, y + x // 2)] * (x % 2 == 0) + [(x + y // 2, y // 2)] * (y % 2 == 0) for x, y in o}
        loai = {}
        doi = True
        # Tô dần các thế chắc thắng và chắc thua, còn lại là hòa
        while doi:
            doi = False
            for p in o:
                if p not in loai:
                    if any(loai.get(q) == 2 for q in di[p]):
                        loai[p], doi = 0, True
                    elif all(loai.get(q) == 0 for q in di[p]):
                        loai[p], doi = 2, True
        for x, y in o:
            if x <= n and y <= n:
                kq[loai.get((x, y), 1)] += 1
    return kq


bai('icpc22mn-a', 5, 'Tìm quy luật của trò chơi', '''
Cường và Mai chơi một trò chơi với hai số nguyên dương x và y, Cường đi trước. Đến lượt mình, mỗi người phải làm một trong hai việc:
Nếu x là số chẵn thì được chuyển một nửa của x sang y: x còn x / 2, y tăng thêm x / 2.
Nếu y là số chẵn thì được chuyển một nửa của y sang x: y còn y / 2, x tăng thêm y / 2.
Khi cả hai số đều lẻ thì người đến lượt không đi được và thua. Nếu gặp lại một cặp số đã từng xuất hiện thì ván chơi hòa. Cả hai đều chơi hay nhất có thể.
Cho số N. Trong các cặp số ban đầu mà x và y đều từ 1 đến N, có bao nhiêu cặp làm Cường thắng, bao nhiêu cặp hòa, bao nhiêu cặp làm Mai thắng?
Vào: một dòng là số N.
Ra: gồm ba dòng, lần lượt là số cặp Cường thắng, số cặp hòa và số cặp Mai thắng.
Giới hạn: 1 ≤ N ≤ 10^9.
''', '''
n = int(input())
cuong = mai = 0
k = 0
# Đếm các số chia hết cho 2 mũ k, tăng dần k
while n >> k:
    it_nhat = n >> k
    dung = it_nhat - (n >> k + 1)
    if k % 2 == 1:
        # Số nhỏ hơn trong hai số mũ đúng bằng k, k lẻ
        cuong += it_nhat ** 2 - (it_nhat - dung) ** 2
    else:
        # Cả hai số mũ đều bằng k, k chẵn
        mai += dung ** 2
    k += 1
print(cuong)
print(n * n - cuong - mai)
print(mai)
''', '''
Thử với N nhỏ và ghi lại kết quả của từng cặp. Hãy để ý mỗi số chia hết cho 2 được bao nhiêu lần: gọi p là số lần của x, q là số lần của y.
Khi p = q thì sau mỗi lượt cả hai đều giảm đúng 1. Người đi khi p = q = 0 thì thua, nên p = q lẻ thì người đi trước thắng, chẵn thì thua.
Khi p khác q, chia đôi số có số lần nhỏ hơn thì được hai số lần bằng nhau và nhỏ hơn 1. Nếu số lần nhỏ hơn là số lẻ thì đi như vậy là thắng.
Nếu số lần nhỏ hơn là số chẵn thì đi như vậy sẽ thua, nên người chơi luôn chọn chia đôi số kia. Đối thủ cũng làm như thế, ván chơi hòa. Vậy chỉ cần đếm các số theo số lần chia hết cho 2: có N chia 2 mũ k số chia hết cho 2 mũ k.
''', ['3', '6'], lambda r: str(r.randint(1, 13)), _sip2,
    an=[('1', 'Chỉ có cặp gồm hai số 1.'), ('8', 'N là lũy thừa của 2.'), ('16', 'N lớn hơn một chút.')],
    lon=[('1000000000', 'N lớn nhất.'), ('536870912', 'N là lũy thừa của 2 rất lớn.')], ngoai=('x', 'y'))


def _gt(r):
    n, m, q = r.randint(1, 5), r.randint(1, 7), r.randint(1, 6)
    ra = [f'{n} {m} {q}', *(f'{r.randint(1, n)} {r.randint(1, n)} {r.randint(1, 6)}' for _ in range(m))]
    for i in range(q):
        ra.append(f'C {r.randint(1, m)} {r.randint(1, 6)}' if i < q - 1 and r.random() < 0.4 else f'S {r.randint(1, n)} {r.randint(1, n)} {r.randint(1, 6)}')
    return '\n'.join(ra)


def _gt2(t):
    dau, *d = t.split('\n')
    n, m, _ = so(dau)
    duong, kq = [so(x) for x in d[:m]], []
    for x in d[m:]:
        k, *v = x.split()
        v = list(map(int, v))
        if k == 'C':
            duong[v[0] - 1][2] = v[1]
        else:
            toi = {v[0]}
            for _ in range(n):
                toi |= {y for a, b, c in duong if c >= v[2] and (a in toi or b in toi) for y in (a, b)}
            kq.append('YES' if v[1] in toi else 'NO')
    return kq


bai('icpc22mn-b', 4, 'Loang trên các đường đủ tải', '''
Thành phố có N ngã tư đánh số từ 1 đến N và M con đường hai chiều đánh số từ 1 đến M. Con đường thứ i nối ngã tư U_i với ngã tư V_i và chịu được tải trọng W_i. Xe nặng w đi được trên một con đường khi w không vượt quá tải trọng của đường đó.
Thành phố đang sửa đường nên tải trọng có thể thay đổi. Có Q sự kiện, mỗi sự kiện thuộc một trong hai loại:
C i x: tải trọng của con đường thứ i đổi thành x.
S a b w: hỏi xe nặng w có đi được từ ngã tư a đến ngã tư b không. Nếu a = b thì luôn đi được.
Vào: dòng đầu là N, M và Q; M dòng tiếp theo, mỗi dòng gồm U_i, V_i và W_i; Q dòng cuối, mỗi dòng là một sự kiện. Có ít nhất một sự kiện loại S.
Ra: với mỗi sự kiện loại S, in YES nếu đi được, NO nếu không, mỗi câu trả lời trên một dòng.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ M ≤ 1000, 1 ≤ Q ≤ 200, 1 ≤ U_i, V_i ≤ N, mọi tải trọng và cân nặng đều từ 1 đến 10^9.
''', '''
n, m, q = map(int, input().split())
ke = [[] for _ in range(n + 1)]  # ke[u]: các cặp (ngã tư kề, số thứ tự con đường)
tai = [0]
for i in range(1, m + 1):
    u, v, w = map(int, input().split())
    ke[u].append((v, i))
    ke[v].append((u, i))
    tai.append(w)

def di_duoc(a, b, nang):
    da_toi = [False] * (n + 1)
    da_toi[a] = True
    hang = [a]
    for u in hang:
        for v, i in ke[u]:
            if not da_toi[v] and tai[i] >= nang:
                da_toi[v] = True
                hang.append(v)
    return da_toi[b]

for _ in range(q):
    loai, *so = input().split()
    so = list(map(int, so))
    if loai == 'C':
        tai[so[0]] = so[1]
    else:
        print('YES' if di_duoc(*so) else 'NO')
''', '''
Với một chiếc xe nặng w, chỉ những con đường có tải trọng từ w trở lên là dùng được.
Loang từ ngã tư a, chỉ đi qua các con đường dùng được. Nếu loang tới b thì trả lời YES.
Tải trọng thay đổi theo thời gian nên lưu riêng trong một danh sách theo số thứ tự con đường. Danh sách kề chỉ lưu số thứ tự, nhờ vậy khi đổi tải trọng chỉ cần sửa một chỗ.
Mỗi câu hỏi loang nhiều nhất qua 1000 con đường, 200 câu hỏi vẫn chạy nhanh.
''', ['3 2 5\n1 2 5\n2 3 4\nS 1 3 4\nS 1 3 5\nC 2 6\nS 3 1 5\nS 2 2 9', '4 3 1\n1 2 1\n3 4 1\n1 2 3\nS 1 4 1'], _gt, _gt2,
    an=[('1 1 1\n1 1 1\nS 1 1 1000000000', 'Chỉ có một ngã tư.'), ('2 2 4\n1 2 3\n2 1 1000000000\nS 2 1 1000000000\nC 2 1\nS 1 2 4\nS 1 2 3', 'Có hai con đường nối cùng hai ngã tư.')],
    lon=[(['200 1000 200\n', E(3, 200, 1000, [1, 1000000000]), '\n', M(4, 200, ['S', [1, 200], [1, 200], [1, 1000000000]], ['C', [1, 1000], [1, 1000000000]], ['S', [1, 200], [1, 200], [900000000, 1000000000]])], 'N, M và Q lớn nhất.'), (['200 199 200\n', '\n'.join(f'{i} {i + 1} {1000 + i}' for i in range(1, 200)), '\n', X(100, 'S 1 200 1001\nS 200 1 1002', '\n')], 'Các ngã tư nối thành một hàng dài.')],
    ten={'M': 'int(dong[0][1])', 'U': '[int(x[0]) for x in dong[1:int(dong[0][1])+1]]', 'V': '[int(x[1]) for x in dong[1:int(dong[0][1])+1]]'}, ngoai=('W', 'w', 'a', 'b', 'x', 'i'))


def _tau2(t):
    (n, k), *tau = dong(t)
    return min(sum(w * min(abs(x - tau[j][0]) for j in o) for x, w in tau) for o in combinations(range(n), k))


bai('icpc22mn-c', 5, 'Quy hoạch động chia đoạn, trung vị có trọng số', '''
Thành phố sắp gặp thiên tai nên mọi người phải rời đi bằng tàu vũ trụ. Có N con tàu nằm trên một đường thẳng, con tàu thứ i ở tọa độ X_i và đang có W_i người. Tàu chứa được bao nhiêu người cũng được, nhưng nhiên liệu chỉ đủ cho K con tàu bay.
Vì vậy phải chọn K con tàu để bay, người ở các con tàu còn lại được chuyển sang những con tàu này. Chuyển W_i người từ tọa độ X_i tới tọa độ X_j tốn W_i nhân với khoảng cách giữa hai tọa độ.
Hãy tính tổng chi phí chuyển người nhỏ nhất.
Vào: dòng đầu là N và K; N dòng tiếp theo, mỗi dòng gồm X_i và W_i.
Ra: tổng chi phí nhỏ nhất.
Giới hạn: 1 ≤ K ≤ 10, K ≤ N ≤ 150, 1 ≤ X_i, W_i ≤ 10^6.
''', '''
from itertools import accumulate

n, k = map(int, input().split())
tau = sorted(tuple(map(int, input().split())) for _ in range(n))
x = [a for a, _ in tau]
nguoi = [0, *accumulate(b for _, b in tau)]
tich = [0, *accumulate(a * b for a, b in tau)]

# gom[i][j]: chi phí nhỏ nhất để dồn các tàu i, i + 1, ..., j - 1 vào một tàu
gom = [[0] * (n + 1) for _ in range(n)]
for i in range(n):
    m = i  # tàu được chọn, dịch dần sang phải khi thêm tàu
    for j in range(i + 1, n + 1):
        while 2 * (nguoi[m + 1] - nguoi[i]) < nguoi[j] - nguoi[i]:
            m += 1
        trai = x[m] * (nguoi[m] - nguoi[i]) - (tich[m] - tich[i])
        phai = tich[j] - tich[m] - x[m] * (nguoi[j] - nguoi[m])
        gom[i][j] = trai + phai

# tot[j]: chi phí nhỏ nhất cho j tàu đầu khi đã chọn một số tàu bay
tot = [0] + [10 ** 20] * n
for _ in range(k):
    tot = [0] + [min(tot[i] + gom[i][j] for i in range(j)) for j in range(1, n + 1)]
print(tot[n])
''', '''
Xếp các tàu theo tọa độ. Người ở mỗi tàu nên chuyển tới tàu bay gần nhất, nên những tàu dồn vào cùng một tàu bay luôn nằm liền nhau. Vậy cần chia hàng tàu thành K đoạn.
Dồn một đoạn vào một tàu nào là rẻ nhất? Đó là tàu ở giữa tính theo số người: số người bên trái và bên phải đều không quá một nửa. Đây gọi là trung vị có trọng số.
Tính nhanh chi phí dồn bằng hai mảng cộng dồn: tổng số người và tổng của tọa độ nhân số người. Khi mở rộng đoạn sang phải thì tàu ở giữa cũng chỉ dịch sang phải.
Gọi tot[j] là chi phí nhỏ nhất cho j tàu đầu với số đoạn đã dùng. Thử mọi chỗ bắt đầu của đoạn cuối cùng. Lặp lại K lần, tổng cộng khoảng 110 nghìn phép thử.
''', ['4 2\n1 3\n5 1\n6 2\n20 1', '3 3\n7 7\n1 1\n4 4', '5 1\n10 1\n2 5\n4 1\n6 1\n8 1'], lambda r: f"{(n := r.randint(1, 7))} {r.randint(1, n)}\n" + '\n'.join(f'{r.randint(1, 20)} {r.randint(1, 6)}' for _ in range(n)), _tau2,
    an=[('1 1\n1000000 1000000', 'Chỉ có một con tàu.'), ('4 1\n1 1\n1 2\n9 1\n9 1', 'Có những con tàu ở cùng một tọa độ.'), ('3 1\n1 1000000\n500 1\n1000000 1', 'Một con tàu có rất nhiều người.')],
    lon=[(['150 10\n', L(3, 149, [1, 1000000], [1, 1000000]), '\n1000000 1000000'], 'N, K và chi phí lớn nhất.'), (['150 1\n', L(4, 150, [1, 1000000], [1, 1000000])], 'Chỉ một con tàu được bay.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'W': '[x[1] for x in dong[1:]]'})


def _vung2(t):
    d = t.split('\n')
    s, kq = d[1], []
    ds = sorted(s[i:j] for i in range(len(s)) for j in range(i + 1, len(s) + 1) if s[i:j] == s[i:j][::-1])
    for k in map(int, d[2:]):
        gt = 0
        if k <= len(ds):
            for c in ds[k - 1]:
                gt = (gt * 100001 + ord(c)) % 1000000007
        kq.append(gt if k <= len(ds) else -1)
    return kq


bai('icpc22mn-d', 5, 'Xâu đối xứng, sắp xếp xâu con', '''
Các nhà khảo cổ tìm thấy kho báu được khóa bằng nhiều lớp mật mã, cùng với một xâu S gồm N chữ cái thường.
Xâu đối xứng là xâu đọc xuôi hay đọc ngược đều như nhau. Liệt kê mọi đoạn con đối xứng của S (đoạn con gồm một hoặc nhiều ký tự liền nhau, hai đoạn ở hai chỗ khác nhau được liệt kê riêng dù giống hệt nhau) rồi xếp theo thứ tự từ điển.
Mỗi lớp mật mã ứng với một số K. Mật mã là giá trị của đoạn đứng thứ K trong danh sách trên. Giá trị của một xâu tính như sau: bắt đầu từ 0, với từng ký tự từ trái sang phải, nhân giá trị đang có với 100001 rồi cộng mã ASCII của ký tự đó; cuối cùng lấy số dư khi chia cho 1000000007. Mã ASCII của a là 97, của b là 98, ..., của z là 122.
Hãy tìm mật mã của Q lớp.
Vào: dòng đầu là N và Q; dòng hai là xâu S; Q dòng tiếp theo, mỗi dòng là một số K.
Ra: gồm Q dòng, mỗi dòng là mật mã của một lớp, hoặc -1 nếu danh sách không có đủ K đoạn.
Giới hạn: 1 ≤ N ≤ 200, 1 ≤ Q ≤ 200, 1 ≤ K ≤ N x (N + 1) / 2.
''', '''
MOD = 1000000007
n, q = map(int, input().split())
s = input()

doan = []
for tam in range(n):
    # Tâm ở một ký tự, hoặc ở giữa ký tự này và ký tự đứng sau
    for trai, phai in ((tam, tam), (tam, tam + 1)):
        while trai >= 0 and phai < n and s[trai] == s[phai]:
            doan.append(s[trai:phai + 1])
            trai -= 1
            phai += 1
doan.sort()

for _ in range(q):
    k = int(input())
    if k > len(doan):
        print(-1)
    else:
        gia_tri = 0
        for c in doan[k - 1]:
            gia_tri = (gia_tri * 100001 + ord(c)) % MOD
        print(gia_tri)
''', '''
Xét từng đoạn con rồi kiểm tra có đối xứng không thì tốn khoảng N mũ 3 bước. Có cách tìm các đoạn đối xứng nhanh hơn.
Mỗi đoạn đối xứng có một tâm: hoặc ở một ký tự, hoặc ở giữa hai ký tự liền nhau. Từ mỗi tâm, mở rộng dần sang hai bên chừng nào hai ký tự ở hai đầu còn bằng nhau.
Mỗi lần mở rộng được cho thêm một đoạn đối xứng. Gom hết vào danh sách rồi sắp xếp, Python so sánh hai xâu đúng theo thứ tự từ điển.
Tính giá trị của đoạn thứ K theo đúng cách trong đề. Lấy số dư sau mỗi bước để số không quá lớn.
''', ['5 4\nbabab\n1\n3\n5\n15', '3 2\nzzz\n6\n2'], lambda r: '\n'.join([f'{(n := r.randint(1, 8))} {(q := r.randint(1, 4))}', ''.join(r.choice('aab') for _ in range(n)), *(str(r.randint(1, n * (n + 1) // 2)) for _ in range(q))]), _vung2,
    an=[('1 1\nq\n1', 'Xâu chỉ có một ký tự.'), ('4 2\nabcd\n4\n5', 'Chỉ các đoạn có một ký tự là đối xứng.'), ('4 2\nabba\n3\n6', 'Có đoạn đối xứng dài số chẵn.')],
    lon=[(['200 200\n', X(200, 'a'), '\n', R(3, 199, 1, 20100, '\n'), '\n20100'], 'Mọi đoạn con đều đối xứng.'), (['200 200\n', X(20, 'abacabadab'), '\n', R(4, 200, 1, 1500, '\n')], 'Có rất nhiều đoạn đối xứng.')],
    ten={'S': '[x for x in dong[1]]', 'K': '[int(x[0]) for x in dong[2:]]'})


def _bp2(t):
    _, a, b = dong(t)
    n = len(a)

    def tb(i, j):
        return Fraction(sum(x * y for x, y in zip(a[i:j], b[i:j])), sum(y * y for y in b[i:j]))
    # Công thức lớn nhất, nhỏ nhất của hồi quy đơn điệu
    r = [min(max(tb(s, u) for u in range(i + 1, n + 1)) for s in range(i + 1)) for i in range(n)]
    return lam_tron(sum((x - y * z) ** 2 for x, y, z in zip(a, b, r)), 3)


bai('icpc22mn-e', 5, 'Gộp nhóm bằng ngăn xếp', '''
Nhật giải một bài toán gồm N bước. Ở bước thứ i, Nhật được cho hai số A_i và B_i, sau đó phải chọn một số thực R_i không lớn hơn mọi số đã chọn ở các bước trước. Vậy các số được chọn không tăng: R_1 ≥ R_2 ≥ ... ≥ R_N.
Điểm của bước thứ i là bình phương của A_i - R_i x B_i. Điểm của cả bài là tổng điểm các bước.
Hỏi điểm của cả bài nhỏ nhất là bao nhiêu?
Vào: dòng đầu là số N; dòng hai gồm N số A_i; dòng ba gồm N số B_i.
Ra: điểm nhỏ nhất, viết với đúng 3 chữ số sau dấu chấm.
Giới hạn: 2 ≤ N ≤ 1000, 1 ≤ A_i, B_i ≤ 1000.
''', '''
n = int(input())
a = list(map(int, input().split()))
b = list(map(int, input().split()))

# Mỗi nhóm gồm các bước liền nhau dùng chung một số R, lưu tổng A x B và tổng B x B
# Số R tốt nhất của một nhóm là thương của hai tổng này
nhom = []
for x, y in zip(a, b):
    ab, bb = x * y, y * y
    # Nhóm trước có R nhỏ hơn nhóm này thì phải gộp lại
    while nhom and nhom[-1][0] * bb < ab * nhom[-1][1]:
        p, q = nhom.pop()
        ab += p
        bb += q
    nhom.append((ab, bb))

print(f'{sum(x * x for x in a) - sum(ab * ab / bb for ab, bb in nhom):.3f}')
''', '''
Trước hết xét các bước dùng chung một số R. Tổng bình phương là một hàm bậc hai của R, nhỏ nhất khi R bằng tổng các A x B chia cho tổng các B x B.
Nếu không có điều kiện không tăng thì mỗi bước tự chọn R_i = A_i / B_i và điểm bằng 0. Điều kiện chỉ gây khó khi một bước sau muốn số lớn hơn bước trước.
Khi đó hai bước này phải dùng chung một số. Đi từ trái sang phải, giữ các nhóm có R giảm dần. Nhóm mới có R lớn hơn nhóm đứng trước thì gộp hai nhóm lại, rồi tiếp tục so với nhóm trước nữa.
Với một nhóm có tổng A x B là p, tổng B x B là q thì điểm của nhóm bằng tổng A x A trừ p x p / q. So sánh hai thương bằng cách nhân chéo để tránh sai số.
''', ['3\n1 4 2\n1 2 1', '4\n9 6 3 1\n3 3 3 3'], lambda r: f"{(n := r.randint(2, 8))}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}", _bp2,
    an=[('2\n1 1000\n1000 1', 'Hai bước phải dùng chung một số.'), ('5\n1 2 3 4 5\n1 1 1 1 1', 'Mọi bước phải gộp thành một nhóm.'), ('3\n5 5 5\n5 5 5', 'Mọi bước đều muốn chọn cùng một số.')],
    lon=[(['1000\n', R(3, 1000, 1, 1000), '\n', R(4, 1000, 1, 1000)], 'N lớn nhất.'), (['1000\n', ' '.join(map(str, range(1, 1001))), '\n', ' '.join(map(str, range(1000, 0, -1)))], 'Bước sau luôn muốn số lớn hơn bước trước.')], ngoai=('R',))


def _dx2(t):
    kq, d, i = [], dong(t), 0
    while d[i][0]:
        n, k, x = d[i]
        ds = d[i + 1:i + 1 + n]
        tot = 0
        for b in permutations(ds, k):
            y = Fraction(x)
            for a, l, p in b:
                y = Fraction(p, 100) * (y + a) + Fraction(100 - p, 100) * y * Fraction(100 - l, 100)
            tot = max(tot, y)
        kq.append(lam_tron(tot, 2))
        i += n + 1
    return kq


def _dx(r):
    while True:
        ra = []
        for _ in range(r.randint(1, 3)):
            n = r.randint(1, 5)
            ra += [f'{n} {r.randint(1, min(n, 4))} {r.choice([0, r.randint(1, 300)])}', *(' '.join(str(r.choice([0, 100, r.randint(1, 99)])) for _ in range(3)) for _ in range(n))]
        ra = '\n'.join([*ra, '0 0 0'])
        try:
            _dx2(ra)
            return ra
        except ValueError:
            pass


bai('icpc22mn-f', 5, 'Kỳ vọng, sắp xếp theo hoán đổi, quy hoạch động', '''
Bạn có X đồng tiền thưởng và một bộ N đồng xu. Đồng xu thứ i khi tung có P_i phần trăm khả năng ra mặt ngửa.
Bạn chơi đúng K ván. Ở mỗi ván, bạn chọn một đồng xu chưa dùng rồi tung. Nếu ra mặt ngửa thì được thêm A_i đồng thưởng, nếu không thì mất L_i phần trăm số tiền thưởng đang có. Số tiền thưởng có thể là số lẻ thập phân.
Phải chọn trước K đồng xu và thứ tự dùng chúng. Hãy chọn sao cho số tiền thưởng trung bình sau K ván là lớn nhất.
Vào: gồm nhiều bộ dữ liệu. Mỗi bộ có dòng đầu là N, K và X; N dòng tiếp theo, mỗi dòng gồm A_i, L_i và P_i. Dòng cuối cùng của dữ liệu là 0 0 0 để báo hết.
Ra: với mỗi bộ dữ liệu, in số tiền thưởng trung bình lớn nhất trên một dòng, viết với đúng 2 chữ số sau dấu chấm.
Giới hạn: có ít nhất 1 bộ dữ liệu, tổng các số N không quá 200, 1 ≤ K ≤ N ≤ 100, 0 ≤ X ≤ 10^6, 0 ≤ A_i, L_i, P_i ≤ 100.
''', '''
from math import inf

while True:
    n, k, x = map(int, input().split())
    if n == 0:
        break
    # Dùng một đồng xu thì tiền trung bình y đổi thành y - mat x y + them
    xu = []
    for _ in range(n):
        a, l, p = map(int, input().split())
        xu.append(((100 - p) * l / 10000, a * p / 100))
    # Đồng xu nào có them / mat nhỏ hơn thì dùng trước, đồng xu không làm mất gì thì dùng sau cùng
    xu.sort(key=lambda u: u[1] / u[0] if u[0] > 0 else inf)

    # tot[j]: tiền trung bình lớn nhất khi đã dùng j đồng xu
    tot = [x] + [-1] * k
    for mat, them in xu:
        for j in range(k, 0, -1):
            if tot[j - 1] >= 0:
                tot[j] = max(tot[j], tot[j - 1] * (1 - mat) + them)
    print(f'{tot[k]:.2f}')
''', '''
Gọi y là số tiền trung bình trước một ván. Sau ván đó, trung bình được thêm d = A x P / 100 đồng và mất đi m x y đồng, với m = (100 - P) x L / 10000. Vậy y đổi thành y - m x y + d.
Đã chọn K đồng xu thì dùng theo thứ tự nào? Thử đổi chỗ hai đồng xu liền nhau u và v rồi so sánh: nên dùng u trước khi d_u / m_u nhỏ hơn d_v / m_v. Đồng xu có m = 0 không làm mất gì nên để sau cùng.
Sắp xếp mọi đồng xu theo quy tắc này. Khi đó dù chọn K đồng nào thì cũng dùng chúng theo thứ tự trong danh sách.
Còn lại là chọn K đồng: đi qua từng đồng xu, tot[j] là số tiền trung bình lớn nhất khi đã dùng j đồng. Có nhiều tiền hơn trước ván thì sau ván cũng không ít hơn, nên chỉ cần giữ giá trị lớn nhất.
''', ['2 1 50\n10 20 30\n40 50 60\n0 0 0', '3 2 10\n7 100 50\n0 0 0\n9 10 25\n1 1 1000\n5 5 100\n0 0 0'], _dx, _dx2,
    an=[('1 1 0\n0 0 0\n0 0 0', 'Không có đồng nào và cũng không được thêm gì.'), ('1 1 1000000\n100 100 0\n0 0 0', 'Chắc chắn mất hết.'), ('3 3 100\n50 0 50\n10 90 10\n100 30 100\n0 0 0', 'Phải dùng hết các đồng xu, chỉ chọn thứ tự.')],
    lon=[(['100 100 1000000\n', L(3, 100, [0, 100], [0, 100], [0, 100]), '\n100 37 0\n', L(4, 100, [0, 100], [0, 100], [0, 100]), '\n0 0 0'], 'N, K và X lớn nhất.'), (['100 50 1000000\n', L(5, 100, [0, 100], [0, 5], [50, 100]), '\n0 0 0'], 'Mỗi lần thua chỉ mất ít tiền.')],
    ten={'N': '[x[0] for x in [dong[0]]]', 'K': '[x[1] for x in [dong[0]]]', 'X': '[x[2] for x in [dong[0]]]', 'A': '[x[0] for x in dong[1:dong[0][0]+1]]', 'L': '[x[1] for x in dong[1:dong[0][0]+1]]', 'P': '[x[2] for x in dong[1:dong[0][0]+1]]'})


def _lis(p):
    dai = []
    for i, x in enumerate(p):
        dai.append(1 + max((dai[j] for j in range(i) if p[j] < x), default=0))
    return max(dai)


def _dc2(t):
    (n, _), p, *cap = dong(t)
    nhom = [{i} for i in range(n)]
    for u, v in cap:
        a = next(g for g in nhom if u - 1 in g)
        b = next(g for g in nhom if v - 1 in g)
        if a is not b:
            nhom.remove(b)
            a |= b
    tot = 0
    for cach in product(*(permutations([p[i] for i in g]) for g in nhom)):
        q = [0] * n
        for g, c in zip(nhom, cach):
            for i, x in zip(g, c):
                q[i] = x
        tot = max(tot, _lis(q))
    return tot


bai('icpc22mn-g', 5, 'Dãy con chung dài nhất, tính bằng bit', '''
Cho hoán vị P gồm các số từ 1 đến N và M cặp vị trí U_i, V_i. Ở mỗi bước, bạn được chọn một cặp rồi đổi chỗ hai số đang đứng ở hai vị trí của cặp đó. Mỗi cặp được dùng bao nhiêu lần tùy ý.
Dãy con tăng của P là một số phần tử giữ nguyên thứ tự trước sau và tăng dần từ trái sang phải.
Hãy đổi chỗ sao cho dãy con tăng dài nhất của hoán vị nhận được là dài nhất có thể. In độ dài đó.
Vào: dòng đầu là N và M; dòng hai gồm N số của hoán vị P; M dòng tiếp theo, mỗi dòng gồm hai vị trí U_i và V_i.
Ra: độ dài lớn nhất của dãy con tăng.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ M ≤ 5000, 1 ≤ U_i, V_i ≤ N.
''', '''
n, m = map(int, input().split())
p = list(map(int, input().split()))
cha = list(range(n + 1))

def goc(x):
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x

for _ in range(m):
    u, v = map(int, input().split())
    cha[goc(u)] = goc(v)

# cho[g]: các giá trị (dạng bit) có thể đặt vào những vị trí của nhóm g
cho = {}
for i, x in enumerate(p, 1):
    g = goc(i)
    cho[g] = cho.get(g, 0) | 1 << x - 1

# Dãy con chung dài nhất của dãy nhóm theo vị trí và dãy nhóm theo giá trị, tính cả hàng bằng phép toán bit
day = (1 << n) - 1
hang = day
for i in range(1, n + 1):
    chung = hang & cho[goc(i)]
    hang = (hang + chung | hang - chung) & day
print(n - hang.bit_count())
''', '''
Các cặp nối những vị trí thành từng nhóm. Trong một nhóm, dùng nhiều lần đổi chỗ thì xếp các số theo thứ tự nào cũng được. Còn số ở nhóm này không bao giờ sang nhóm khác.
Dãy con tăng là một chuỗi các cặp (vị trí, giá trị) tăng cả hai phía, trong đó vị trí và giá trị phải thuộc cùng một nhóm. Chỉ xếp tăng dần trong từng nhóm chưa chắc đã tốt nhất.
Viết dãy thứ nhất: nhóm của vị trí 1, 2, ..., N. Viết dãy thứ hai: nhóm chứa giá trị 1, 2, ..., N. Chuỗi cần tìm chính là dãy con chung dài nhất của hai dãy này.
Bảng quy hoạch động có 25 triệu ô nên tính từng ô thì chậm. Trên mỗi hàng của bảng, hai ô liền nhau chỉ hơn kém 0 hoặc 1, nên lưu cả hàng bằng một số nhị phân dài N bit và cập nhật bằng vài phép cộng, trừ, and, or.
''', ['5 2\n3 1 4 5 2\n1 2\n3 5', '4 1\n2 3 4 1\n2 4'], lambda r: '\n'.join([f'{(n := r.randint(1, 6))} {(m := r.randint(1, 4))}', ' '.join(map(str, r.sample(range(1, n + 1), n))), *(f'{r.randint(1, n)} {r.randint(1, n)}' for _ in range(m))]), _dc2,
    an=[('1 1\n1\n1 1', 'Hoán vị chỉ có một số.'), ('5 4\n5 4 3 2 1\n1 2\n2 3\n3 4\n4 5', 'Mọi vị trí cùng một nhóm nên xếp tăng dần được cả dãy.'), ('4 1\n2 3 4 1\n1 4', 'Không đổi chỗ gì lại tốt hơn.')],
    lon=[(['5000 5000\n', P(3, 5000), '\n', '\n'.join(f'{i * 7 % 5000 + 1} {(i * 7 + 40 * (i % 9 == 0)) % 5000 + 1}' for i in range(5000))], 'N và M lớn nhất.'), (['5000 4000\n', P(4, 5000), '\n', '\n'.join(f'{i} {i + 1000}' for i in range(1, 4001))], 'Có 1000 nhóm, mỗi nhóm năm vị trí.'), (['5000 1\n', ' '.join(map(str, range(5000, 0, -1))), '\n1 5000'], 'Hoán vị giảm dần, chỉ có một cặp.')],
    ten={'U': '[x[0] for x in dong[2:]]', 'V': '[x[1] for x in dong[2:]]'})


def _dep2(t):
    a, b = so(t)
    tot = 0
    for x in range(a, b + 1):
        y = 1
        for c in str(x):
            y *= int(c)
        tot = max(tot, y)
    return tot % 1000000007


def _dep(r):
    k = r.choice([30, 200, 3000])
    return '{}\n{}'.format(*sorted((r.randint(1, k), r.randint(1, k))))


bai('icpc22mn-h', 5, 'Số lớn, thử từng chỗ giảm chữ số', '''
Vẻ đẹp của một số nguyên dương là tích của tất cả các chữ số của nó. Ví dụ số 123 có vẻ đẹp là 1 x 2 x 3 = 6.
Cho hai số L và R. Trong các số từ L đến R, hãy tìm vẻ đẹp lớn nhất.
Vào: dòng đầu là số L; dòng hai là số R. Mỗi số có thể dài tới 1000 chữ số.
Ra: số dư khi chia vẻ đẹp lớn nhất cho 1000000007.
Giới hạn: 1 ≤ L ≤ R < 10^1000.
''', '''
l = input()
r = input()
n = len(r)
# Thêm số 0 vào đầu cho hai số dài bằng nhau
l = l.zfill(n)

chung = 0  # số chữ số đầu giống nhau của L và R
while chung < n and l[chung] == r[chung]:
    chung += 1

dau = 1  # tích các chữ số đã giữ nguyên của R
tot = 0
for i in range(n):
    c = int(r[i])
    # Giữ i chữ số đầu của R, giảm chữ số tiếp theo đi 1, còn lại toàn chữ số 9
    if i >= chung and c > 0:
        giam = c - 1
        if i == 0 and giam == 0:
            # Chữ số đầu thành 0 thì bỏ đi, số còn n - 1 chữ số 9
            giam = 1
        tot = max(tot, dau * giam * 9 ** (n - 1 - i))
    dau *= c
# Chính số R cũng là một lựa chọn
print(max(tot, dau) % 1000000007)
''', '''
Muốn tích các chữ số lớn thì nên có nhiều chữ số 9. Nhưng số tìm được không được vượt quá R.
Một số nhỏ hơn R luôn có dạng: vài chữ số đầu giống R, chữ số tiếp theo nhỏ hơn chữ số của R, phần còn lại tùy ý. Tốt nhất là giảm chữ số đó đúng 1 và cho phần còn lại toàn chữ số 9.
Thử mọi vị trí giảm, thêm trường hợp giữ nguyên cả số R. Nếu chữ số đầu tiên của R là 1 thì giảm xong thành 0, khi đó số tìm được có ít hơn một chữ số.
Còn điều kiện không nhỏ hơn L: chỉ được giảm từ vị trí đầu tiên mà L và R khác nhau trở về sau. Phải so sánh các tích thật rồi mới lấy số dư, Python tính được với số hàng nghìn chữ số.
''', ['20\n45', '7\n7', '95\n130'], _dep, _dep2,
    an=[('1\n1', 'Chỉ có số 1.'), ('100\n109', 'Số nào cũng có chữ số 0.'), ('5\n10', 'Số tốt nhất có ít chữ số hơn R.'), ('1000\n1999', 'Hai số dài bằng nhau.'), ('2880\n2905', 'Hai số có chữ số đầu giống nhau.')],
    lon=[(['1\n', X(1000, '9')], 'R lớn nhất.'), (['1', X(999, '0'), '\n', S(3, 1000, '789')], 'Hai số đều có 1000 chữ số.'), ([S(4, 600, '123'), X(400, '1'), '\n', S(4, 600, '123'), X(400, '2')], 'Hai số có nhiều chữ số đầu giống nhau.'), ([X(1000, '9'), '\n', X(1000, '9')], 'L cũng lớn nhất.')],
    ten={'L': 'int(dong[0][0])', 'R': 'int(dong[1][0])'}, bo=('R < 10 ** 1000',))


def _mt(r):
    while True:
        n = r.randint(4, 6)
        cap = list(combinations(range(1, n + 1), 2))
        m = r.randint(n - 1, (n - 1) * (n - 2) // 2)
        chon = r.sample(cap, m)
        if all(_lien(n, ds) for ds in (chon, [c for c in cap if c not in chon])):
            return '\n'.join([f'{n} {m}', *(f'{a} {b} {r.randint(1, 9)}' if r.random() < 0.5 else f'{b} {a} {r.randint(1, 9)}' for a, b in chon)])


def _lien(n, ds):
    vung = {1}
    for _ in range(n):
        vung |= {x for c in ds if set(c) & vung for x in c}
    return len(vung) == n


def _mt2(t):
    (n, _), *canh = dong(t)
    xa = [[10 ** 10] * (n + 1) for _ in range(n + 1)]
    for a, b, c in canh:
        xa[a][b] = xa[b][a] = c

    def tot(d):
        d = [h[:] for h in d]
        for k in range(1, n + 1):
            for i in range(1, n + 1):
                for j in range(1, n + 1):
                    d[i][j] = min(d[i][j], max(d[i][k], d[k][j]))
        return d
    d = tot(xa)
    bus = [[d[i][j] if xa[i][j] == 10 ** 10 else 10 ** 10 for j in range(n + 1)] for i in range(n + 1)]
    d = tot(bus)
    return ' '.join(str(d[a][b]) for a, b, _ in canh)


bai('icpc22mn-i', 5, 'Gộp nhóm theo giá tăng dần', '''
Thành phố có N ga tàu điện và M tuyến tàu hai chiều. Tuyến thứ i nối ga A_i với ga B_i và có giá C_i. Giá của một hành trình gồm nhiều tuyến bằng giá của tuyến đắt nhất trong hành trình, và khách luôn chọn hành trình rẻ nhất.
Với mỗi cặp ga chưa có tuyến tàu nối trực tiếp, thành phố mở một tuyến xe buýt hai chiều. Giá của tuyến xe buýt này bằng giá hành trình rẻ nhất giữa hai ga khi chỉ đi tàu. Giá của một hành trình gồm nhiều tuyến xe buýt cũng bằng giá của tuyến đắt nhất trong hành trình.
Để cạnh tranh, mỗi tuyến tàu đổi giá mới: giá mới của tuyến nối ga A_i với ga B_i bằng giá hành trình rẻ nhất giữa hai ga này khi chỉ đi xe buýt.
Hãy tính giá mới của mọi tuyến tàu.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm A_i, B_i và C_i. Hai ga bất kỳ có nhiều nhất một tuyến tàu nối trực tiếp. Chỉ đi tàu hay chỉ đi xe buýt đều có thể đi từ ga này tới mọi ga khác.
Ra: một dòng gồm M số, lần lượt là giá mới của từng tuyến tàu.
Giới hạn: 4 ≤ N ≤ 80, 3 ≤ M ≤ 250, 1 ≤ A_i, B_i ≤ N, 1 ≤ C_i ≤ 10^9.
''', '''
n, m = map(int, input().split())
tau = [tuple(map(int, input().split())) for _ in range(m)]

def re_nhat(tuyen):
    """gia[a][b]: giá hành trình rẻ nhất giữa hai ga khi chỉ dùng các tuyến đã cho."""
    gia = [[0] * (n + 1) for _ in range(n + 1)]
    nhom = [[v] for v in range(n + 1)]
    for a, b, c in sorted(tuyen, key=lambda t: t[2]):
        if nhom[a] is not nhom[b]:
            # Lần đầu tiên hai nhóm nối được với nhau, mọi cặp ga ở hai nhóm có giá c
            for x in nhom[a]:
                for y in nhom[b]:
                    gia[x][y] = gia[y][x] = c
            nhom[a] += nhom[b]
            for y in nhom[b]:
                nhom[y] = nhom[a]
    return gia

gia_tau = re_nhat(tau)
co_tau = {(a, b) for a, b, _ in tau} | {(b, a) for a, b, _ in tau}
buyt = [(a, b, gia_tau[a][b]) for a in range(1, n + 1) for b in range(a + 1, n + 1) if (a, b) not in co_tau]
gia_buyt = re_nhat(buyt)
print(*(gia_buyt[a][b] for a, b, _ in tau))
''', '''
Bài gồm hai lần tính giống nhau: từ các tuyến tàu tính giá hành trình rẻ nhất giữa mọi cặp ga, rồi từ các tuyến xe buýt lại tính như vậy. Hãy viết một hàm dùng cho cả hai.
Mở dần các tuyến theo giá tăng dần. Lúc đầu mỗi ga là một nhóm riêng. Khi mở một tuyến nối hai nhóm khác nhau thì hai nhóm gộp lại thành một.
Đúng lúc đó, mọi cặp gồm một ga ở nhóm này và một ga ở nhóm kia lần đầu tiên đi được tới nhau, nên giá rẻ nhất của chúng chính là giá của tuyến vừa mở.
Mỗi cặp ga được ghi giá đúng một lần nên hàm chạy khoảng N bình phương bước, cộng với thời gian sắp xếp các tuyến.
''', ['5 5\n1 2 4\n2 3 1\n3 4 6\n4 5 2\n5 1 3', '4 3\n2 1 5\n2 4 2\n4 3 8'], _mt, _mt2,
    an=[('4 3\n1 2 1000000000\n2 3 1\n3 4 1000000000', 'Các ga nối thành một hàng.'), ('5 4\n1 2 3\n2 3 3\n3 4 3\n4 5 3', 'Mọi tuyến có cùng giá.')],
    lon=[(['80 250\n', '\n'.join(f'{u} {u + d} {(u * 7919 * d + 104729 * d) % 1000 * 1000000 + 1000000}' for u, d in [(u, d) for d in (1, 2, 5, 11) for u in range(1, 81 - d)][:250])], 'N và M lớn nhất.'), (['80 79\n', T(3, 80, 0, [1, 1000000000])], 'Vừa đủ tuyến để nối các ga.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]', 'C': '[x[2] for x in dong[1:]]'})


def _dem2(t):
    s, u, _, *hoi = t.split('\n')
    kq = []
    for x in hoi:
        i, j, a, b = so(x)
        x, y = s[i - 1:j], u[a - 1:b]
        kq.append(sum(y[k:].startswith(x) for k in range(len(y))))
    return kq


bai('icpc22mn-j', 4, 'Tìm xâu con nhiều lần', '''
Cho hai xâu S và T. Có Q câu hỏi, mỗi câu hỏi gồm bốn số I, J, U, V. Gọi X là đoạn con của S từ vị trí I đến vị trí J, Y là đoạn con của T từ vị trí U đến vị trí V. Hỏi X xuất hiện bao nhiêu lần trong Y? Các lần xuất hiện có thể chồng lên nhau, ví dụ aa xuất hiện hai lần trong aaa.
Vào: dòng đầu là xâu S; dòng hai là xâu T; dòng ba là số Q; Q dòng tiếp theo, mỗi dòng gồm I, J, U, V.
Ra: gồm Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: hai xâu gồm các chữ cái thường, mỗi xâu có từ 1 đến 1000 ký tự, 1 ≤ Q ≤ 200, I ≤ J, U ≤ V, các vị trí được đánh số từ 1.
''', '''
s = input()
t = input()
q = int(input())
for _ in range(q):
    i, j, u, v = map(int, input().split())
    x = s[i - 1:j]
    dem = 0
    # Tìm từ trái sang phải, lần sau bắt đầu ngay sau chỗ vừa tìm thấy một ký tự
    cho = t.find(x, u - 1, v)
    while cho != -1:
        dem += 1
        cho = t.find(x, cho + 1, v)
    print(dem)
''', '''
Hàm count của Python không đếm các lần xuất hiện chồng lên nhau: aaa có hai lần xuất hiện của aa nhưng count chỉ trả về 1.
Dùng hàm find: nó cho biết chỗ xuất hiện đầu tiên kể từ một vị trí cho trước, hoặc trả về -1 nếu không còn.
Mỗi khi tìm thấy, đếm thêm 1 rồi tìm tiếp từ vị trí ngay sau chỗ vừa tìm thấy, chỉ dịch một ký tự để không bỏ sót các lần chồng nhau.
Hàm find nhận thêm hai tham số là chỗ bắt đầu và chỗ kết thúc, nên không cần cắt đoạn Y ra. Nhớ rằng đề đánh số từ 1 còn Python đánh số từ 0.
''', ['aba\nbababa\n3\n1 3 1 6\n2 3 3 6\n2 2 2 2', 'xyz\nzz\n1\n1 3 1 2'], lambda r: '\n'.join([(s := ''.join(r.choice('ab') for _ in range(r.randint(1, 5)))), (t := ''.join(r.choice('ab') for _ in range(r.randint(1, 9)))), str(q := r.randint(1, 4)), *('{} {} {} {}'.format(*sorted((r.randint(1, len(s)), r.randint(1, len(s)))), *sorted((r.randint(1, len(t)), r.randint(1, len(t))))) for _ in range(q))]), _dem2,
    an=[('k\nk\n1\n1 1 1 1', 'Mỗi xâu chỉ có một ký tự.'), ('aa\naaaa\n2\n1 2 1 4\n1 1 2 3', 'Các lần xuất hiện chồng lên nhau.'), ('abc\nab\n1\n1 3 1 2', 'Đoạn cần tìm dài hơn đoạn đang xét.')],
    lon=[([X(1000, 'a'), '\n', X(1000, 'a'), '\n200\n', X(100, '1 1 1 1000\n1 500 1 1000', '\n')], 'Hai xâu dài nhất, mọi ký tự giống nhau.'), ([S(3, 1000, 'ab'), '\n', S(4, 1000, 'ab'), '\n200\n', '\n'.join(f'{i * 4 + 1} {i * 4 + 1 + i % 7} {i + 1} {1000 - i * 3}' for i in range(200))], 'Hai xâu bất kỳ.')],
    ten={'I': '[int(x[0]) for x in dong[3:]]', 'J': '[int(x[1]) for x in dong[3:]]', 'U': '[int(x[2]) for x in dong[3:]]', 'V': '[int(x[3]) for x in dong[3:]]', 'Q': 'int(dong[2][0])'}, ngoai=('X', 'Y', 'S', 'T'))

_MAU = {'White': (255, 255, 255), 'Silver': (192, 192, 192), 'Gray': (128, 128, 128), 'Black': (0, 0, 0), 'Red': (255, 0, 0), 'Maroon': (128, 0, 0),
        'Yellow': (255, 255, 0), 'Olive': (128, 128, 0), 'Lime': (0, 255, 0), 'Green': (0, 128, 0), 'Aqua': (0, 255, 255), 'Teal': (0, 128, 128),
        'Blue': (0, 0, 255), 'Navy': (0, 0, 128), 'Fuchsia': (255, 0, 255), 'Purple': (128, 0, 128)}


def _mau2(t):
    kq = []
    for a, b, c in dong(t)[:-1]:
        tot = None
        for ten, (x, y, z) in _MAU.items():
            d = (a - x) ** 2 + (b - y) ** 2 + (c - z) ** 2
            if tot is None or d < tot:
                tot, chon = d, ten
        kq.append(chon)
    return kq


bai('icpc22mn-k', 4, 'Tìm phần tử gần nhất', '''
Trên trang web, mỗi màu được tạo từ ba số R, G, B là cường độ của màu đỏ, xanh lá và xanh dương. Chuẩn HTML đặt tên cho 16 màu sau, kèm theo ba số R G B:
1 White 255 255 255; 2 Silver 192 192 192; 3 Gray 128 128 128; 4 Black 0 0 0
5 Red 255 0 0; 6 Maroon 128 0 0; 7 Yellow 255 255 0; 8 Olive 128 128 0
9 Lime 0 255 0; 10 Green 0 128 0; 11 Aqua 0 255 255; 12 Teal 0 128 128
13 Blue 0 0 255; 14 Navy 0 0 128; 15 Fuchsia 255 0 255; 16 Purple 128 0 128
Khoảng cách giữa hai màu là căn bậc hai của tổng bình phương ba độ lệch R, G, B. Với mỗi màu cho trước, hãy tìm màu có tên gần nó nhất. Nếu có nhiều màu gần nhất thì chọn màu có số thứ tự nhỏ hơn.
Vào: gồm nhiều dòng, mỗi dòng là ba số R, G, B của một màu. Dòng cuối cùng là -1 -1 -1 để báo hết dữ liệu.
Ra: với mỗi màu, in tên của màu gần nhất trên một dòng.
Giới hạn: có ít nhất 1 màu và không quá 300 màu, 0 ≤ R, G, B ≤ 255.
''', '''
BANG = """White 255 255 255
Silver 192 192 192
Gray 128 128 128
Black 0 0 0
Red 255 0 0
Maroon 128 0 0
Yellow 255 255 0
Olive 128 128 0
Lime 0 255 0
Green 0 128 0
Aqua 0 255 255
Teal 0 128 128
Blue 0 0 255
Navy 0 0 128
Fuchsia 255 0 255
Purple 128 0 128"""
mau = []
for dong in BANG.splitlines():
    ten, *so = dong.split()
    mau.append((ten, *map(int, so)))

r, g, b = map(int, input().split())
while r != -1:
    # min giữ phần tử đứng trước khi có nhiều phần tử bằng nhau
    gan = min(mau, key=lambda m: (m[1] - r) ** 2 + (m[2] - g) ** 2 + (m[3] - b) ** 2)
    print(gan[0])
    r, g, b = map(int, input().split())
''', '''
Lưu 16 màu vào một danh sách theo đúng thứ tự trong đề, mỗi phần tử gồm tên và ba số.
Với mỗi màu cần tìm, tính khoảng cách tới cả 16 màu rồi chọn màu có khoảng cách nhỏ nhất.
Không cần lấy căn bậc hai: khoảng cách nhỏ hơn khi và chỉ khi bình phương của nó nhỏ hơn. Tính bằng số nguyên thì so sánh luôn chính xác.
Hàm min với tham số key trả về phần tử đứng trước nếu có nhiều phần tử cùng nhỏ nhất, đúng như đề yêu cầu.
''', ['250 10 5\n60 70 200\n-1 -1 -1', '128 128 64\n0 0 0\n-1 -1 -1'], lambda r: '\n'.join([*(' '.join(str(r.choice([r.randint(0, 255), 64, 192, 0, 255])) for _ in range(3)) for _ in range(r.randint(1, 5))), '-1 -1 -1']), _mau2,
    an=[('0 0 255\n0 255 0\n255 0 0\n255 255 255\n-1 -1 -1', 'Màu trùng với màu có tên.'), ('64 0 0\n0 64 0\n64 64 0\n160 160 160\n-1 -1 -1', 'Có hai màu cách đều màu cần tìm.'), ('\n'.join(' '.join(map(str, x)) for x in _MAU.values()) + '\n-1 -1 -1', 'Đủ 16 màu trong bảng.')],
    lon=[([L(3, 300, [0, 255], [0, 255], [0, 255]), '\n-1 -1 -1'], 'Nhiều màu nhất.')],
    ten={'R': '[x[0] for x in dong[:-1]]', 'G': '[x[1] for x in dong[:-1]]', 'B': '[x[2] for x in dong[:-1]]'})


def _pc(r):
    ra = []
    for _ in range(r.randint(1, 3)):
        n = r.randint(1, 6)
        a, b = (''.join(str(r.randint(0, 9)) for _ in range(n)) for _ in range(2))
        c = list(str(int(a) + int(b)).zfill(n)[-n:])
        for _ in range(r.randint(0, 2)):
            c[r.randrange(n)] = str(r.randint(0, 9))
        ra += [str(n), a, b, ''.join(c)]
    return '\n'.join([*ra, '0'])


def _pc2(t):
    d, kq = t.split('\n'), []
    for i in range(0, len(d) - 1, 4):
        cot = list(zip(*d[i + 1:i + 4]))
        for bo in range(len(cot) + 1):
            for con in combinations(cot, len(cot) - bo):
                a, b, c = (int(''.join(h) or '0') for h in zip(*con)) if con else (0, 0, 0)
                if a + b == c:
                    break
            else:
                continue
            break
        kq.append(bo)
    return kq


bai('icpc22mn-l', 5, 'Quy hoạch động theo cột có số nhớ', '''
Long đang học cộng hai số bằng cách đặt tính theo cột. Bạn ấy đã viết hai số hạng và kết quả vào vở, mỗi số có đúng N chữ số, đặt thẳng cột với nhau. Đôi khi Long tính sai.
Bạn chỉ được xóa một số cột, mỗi cột gồm ba chữ số thẳng hàng của ba số. Các cột còn lại ghép sát vào nhau phải tạo thành một phép cộng đúng. Các số được phép bắt đầu bằng chữ số 0. Xóa hết mọi cột cũng được xem là đúng.
Hỏi phải xóa ít nhất bao nhiêu cột?
Vào: gồm nhiều phép cộng, mỗi phép cộng gồm bốn dòng: số N, số hạng thứ nhất, số hạng thứ hai, kết quả. Sau phép cộng cuối cùng là một dòng chỉ có số 0.
Ra: với mỗi phép cộng, in số cột ít nhất phải xóa trên một dòng.
Giới hạn: có từ 1 đến 100 phép cộng, N ≥ 1, tổng các số N không quá 5000.
''', '''
n = int(input())
while n != 0:
    a = input()
    b = input()
    c = input()
    # giu[nho]: số cột nhiều nhất giữ được khi xét từ phải sang trái và đang nhớ nho
    giu = [0, -1]
    for x, y, z in zip(reversed(a), reversed(b), reversed(c)):
        moi = giu[:]
        for nho in (0, 1):
            tong = int(x) + int(y) + nho
            if giu[nho] >= 0 and tong % 10 == int(z):
                moi[tong // 10] = max(moi[tong // 10], giu[nho] + 1)
        giu = moi
    # Cột ngoài cùng bên trái không được còn nhớ
    print(n - giu[0])
    n = int(input())
''', '''
Cộng theo cột từ phải sang trái, mỗi cột chỉ phụ thuộc vào số nhớ từ cột đứng sau. Số nhớ chỉ có thể là 0 hoặc 1.
Với mỗi số nhớ, hãy giữ số cột nhiều nhất giữ lại được cho tới lúc này. Lúc đầu chưa có cột nào và số nhớ là 0.
Xét thêm một cột: có thể xóa nó, khi đó không gì thay đổi. Hoặc giữ nó nếu hai chữ số cộng với số nhớ có chữ số hàng đơn vị đúng bằng chữ số kết quả, khi đó số nhớ được tính lại.
Hết các cột, số nhớ phải bằng 0 vì kết quả không còn chỗ để viết thêm. Số cột phải xóa bằng N trừ số cột nhiều nhất giữ được.
''', ['4\n1905\n0217\n2132\n3\n999\n001\n000\n0', '2\n12\n34\n46\n0'], _pc, _pc2,
    an=[('1\n5\n5\n0\n0', 'Phải xóa cột duy nhất vì còn số nhớ.'), ('1\n0\n0\n0\n0', 'Phép cộng đã đúng.'), ('5\n99999\n00001\n00000\n0', 'Số nhớ kéo dài qua mọi cột.'), ('3\n191\n919\n110\n0', 'Xóa một cột làm số nhớ thay đổi.')],
    lon=[(['3000\n', S(3, 3000, '0123456789'), '\n', S(4, 3000, '0123456789'), '\n', S(5, 3000, '0123456789'), '\n1000\n', X(999, '9'), '1\n', X(999, '0'), '9\n', X(1000, '0'), '\n', X(97, '10\n1234567890\n8765432109\n9999999999', '\n'), '\n30\n', X(30, '4'), '\n', X(30, '5'), '\n', X(30, '9'), '\n0'], 'N lớn, có nhiều phép cộng.')],
    ten={'N': '[int(x[0]) for x in dong[:-1:4]]'}, bo=('từ 1 đến 100',))


def _dd(r):
    n = r.randint(3, 6)
    cap = [(a, b) for a in range(1, n + 1) for b in range(a + 1, n + 1)]
    while True:
        m = r.randint(n - 1, min(len(cap), n + 1))
        chon = r.sample(cap, m)
        if _lien(n, chon):
            break
    k = r.randint(1, 5)
    return '\n'.join([f'{n} {m}', *(f'{a} {b}' for a, b in chon), str(k), *('{} {}'.format(*r.sample(range(1, n + 1), 2)) for _ in range(k))])


def _dd2(t):
    (n, m), *d = dong(t)
    duong, dan = d[:m], d[m + 1:]
    tot = (-1,)
    for i, j in combinations(range(m), 2):
        tong = 0
        for u, v in dan:
            xa = [10 ** 6] * (n + 1)
            xa[u] = 0
            for _ in range(2 * n):
                for e, (a, b) in enumerate(duong):
                    w = e in (i, j)
                    xa[a], xa[b] = min(xa[a], xa[b] + w), min(xa[b], xa[a] + w)
            tong += xa[v]
        if tong > tot[0]:
            tot = tong, i + 1, j + 1
    return ' '.join(map(str, tot))


bai('icpc22mn-m', 5, 'Cầu và cặp cạnh cắt của đồ thị', '''
Thành phố có N ngã tư và M con đường hai chiều đánh số từ 1 đến M, đi được từ ngã tư này tới mọi ngã tư khác. Hai ngã tư bất kỳ có nhiều nhất một con đường nối trực tiếp.
Người ta sẽ chọn hai con đường làm đường đặc biệt. Mỗi lần đi qua một đường đặc biệt phải trả 1 xu, các đường khác miễn phí.
Có K người dân, người thứ i cần đi từ ngã tư U_i tới ngã tư V_i và luôn chọn cách đi tốn ít xu nhất.
Hãy chọn hai đường đặc biệt để tổng số xu mà K người phải trả là lớn nhất. Nếu có nhiều cách chọn thì lấy cách có đường thứ nhất mang số nhỏ nhất, rồi tới đường thứ hai mang số nhỏ nhất.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm hai ngã tư A_i và B_i có đường nối với nhau; dòng tiếp theo là số K; K dòng cuối, mỗi dòng gồm U_i và V_i, hai số này khác nhau.
Ra: một dòng gồm tổng số xu lớn nhất, số của đường thứ nhất và số của đường thứ hai (đường thứ nhất có số nhỏ hơn).
Giới hạn: 3 ≤ N ≤ 40, 2 ≤ M ≤ 60, 1 ≤ K ≤ 100, 1 ≤ A_i, B_i ≤ N, 1 ≤ U_i, V_i ≤ N.
''', '''
n, m = map(int, input().split())
ke = [[] for _ in range(n + 1)]
for i in range(1, m + 1):
    a, b = map(int, input().split())
    ke[a].append((b, i))
    ke[b].append((a, i))
k = int(input())
dan = [tuple(map(int, input().split())) for _ in range(k)]

def bi_cat(i, j):
    """Số người không đi được nếu bỏ hẳn hai con đường i và j."""
    vung = [0] * (n + 1)
    for goc in range(1, n + 1):
        if vung[goc] == 0:
            vung[goc] = goc
            hang = [goc]
            for u in hang:
                for v, e in ke[u]:
                    if vung[v] == 0 and e != i and e != j:
                        vung[v] = goc
                        hang.append(v)
    # vung chỉ có một giá trị thì không ai bị cắt
    return sum(vung[u] != vung[v] for u, v in dan) if max(vung) > 1 else 0

# cau[i]: số người buộc phải đi qua con đường i
cau = [0] + [bi_cat(i, i) for i in range(1, m + 1)]
tot = (-1, 0, 0)
for i in range(1, m):
    for j in range(i + 1, m + 1):
        if cau[i] or cau[j]:
            # Có một đường là cầu: hai đường không ảnh hưởng tới nhau
            xu = cau[i] + cau[j]
        else:
            xu = bi_cat(i, j)
        if xu > tot[0]:
            tot = xu, i, j
print(*tot)
''', '''
Một người phải trả xu khi không thể tránh các đường đặc biệt. Vậy hãy xem điều gì xảy ra nếu bỏ hẳn hai con đường đó đi.
Nếu một con đường là cầu (bỏ nó thì thành phố bị tách đôi), những người ở hai phía khác nhau buộc phải đi qua nó đúng một lần. Hai đường mà có ít nhất một cầu thì số xu bằng tổng số người buộc phải qua từng đường.
Nếu cả hai đều không phải cầu, có thể bỏ cả hai thì thành phố mới bị tách đôi. Khi đó người ở hai phía khác nhau chỉ cần đi qua một trong hai đường, trả đúng 1 xu.
Thử mọi cặp đường, mỗi cặp loang một lần để biết thành phố bị tách thế nào. Với 60 con đường có 1770 cặp, mỗi lần loang khoảng 100 bước.
''', ['4 4\n1 2\n2 3\n3 1\n3 4\n3\n1 4\n2 4\n1 2', '3 2\n1 2\n2 3\n2\n1 3\n3 1'], _dd, _dd2,
    an=[('4 4\n1 2\n2 3\n3 4\n4 1\n2\n1 3\n2 4', 'Thành phố là một vòng, không có cầu nào.'), ('3 3\n1 2\n2 3\n1 3\n1\n1 2', 'Phải chọn hai con đường cùng đi vào một ngã tư.'), ('5 5\n1 2\n2 3\n3 1\n3 4\n4 5\n1\n1 2', 'Người duy nhất đi trong vòng, hai cầu không có ích gì.')],
    lon=[(['40 60\n', '\n'.join([*(f'{i} {i % 20 + 1}' for i in range(1, 21)), *(f'{i + 20} {i % 10 + 21 if i <= 10 else (i - 10) % 10 + 31}' for i in range(1, 21)), '1 21', '5 31', *(f'{i} {i + 5}' for i in range(21, 24)), *(f'{i} {i + 7}' for i in range(1, 13)), '31 35', '33 38', '32 36']), '\n100\n', '\n'.join(f'{i * 7 % 20 + 1} {i * 11 % 20 + 21}' for i in range(100))], 'N, M và K lớn nhất.'), (['40 39\n', T(3, 40, 0), '\n100\n', '\n'.join(f'{i % 20 + 1} {i % 19 + 21}' for i in range(100))], 'Mọi con đường đều là cầu.'), (['40 40\n', '\n'.join(f'{i} {i % 40 + 1}' for i in range(1, 41)), '\n100\n', '\n'.join(f'{i % 39 + 1} {i % 39 + 2 + (i % 7 if i % 39 < 30 else 0)}' for i in range(100))], 'Thành phố là một vòng lớn.')],
    ten={'M': 'dong[0][1]', 'A': '[x[0] for x in dong[1:dong[0][1]+1]]', 'B': '[x[1] for x in dong[1:dong[0][1]+1]]', 'K': 'dong[dong[0][1]+1][0]', 'U': '[x[0] for x in dong[dong[0][1]+2:]]', 'V': '[x[1] for x in dong[dong[0][1]+2:]]'})
