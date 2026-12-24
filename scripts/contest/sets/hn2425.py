"""HSG lớp 9 Hà Nội 2024-2025. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import A, L, P, R, W, bai, bo_de, dong

bo_de('hn2425', 'HSG lớp 9 Hà Nội 2024-2025', 'tinh', 2024, 150, [('Cắt hình', 5), ('Mạch DNA', 5), ('Dây đèn', 4), ('Trò chơi', 3), ('Mua hàng', 3)])


# ---------------------------------------------------------------- Cắt hình
def _ch2(t):
    m, n, k = map(int, t.split())
    o = {(i, j) for i in range(m) for j in range(n)}
    for i in range(0, m, k):
        for j in range(0, n, k):
            hinh = {(i + x, j + y) for x in range(k) for y in range(k)}
            if hinh <= o:
                o -= hinh
    return len(o)


bai('hn2425-a', 4, 'Chia lấy phần nguyên', '''
Một tờ giấy hình chữ nhật có hai cạnh dài M và N xăng-ti-mét. Bạn Bình cắt tờ giấy thành các hình vuông cạnh K xăng-ti-mét, cạnh của hình vuông luôn song song với cạnh của tờ giấy.
Bình muốn cắt được nhiều hình vuông nhất. Khi đó phần giấy thừa có diện tích bao nhiêu xăng-ti-mét vuông?
Vào: một dòng gồm ba số M, N, K.
Ra: diện tích phần giấy thừa.
Giới hạn: 1 ≤ M, N, K ≤ 10^9.
''', '''
m, n, k = map(int, input().split())
so_hinh = (m // k) * (n // k)
print(m * n - so_hinh * k * k)
''', '''
Dọc theo cạnh dài M xếp được bao nhiêu hình vuông cạnh K? Dùng phép chia lấy phần nguyên.
Làm tương tự với cạnh dài N rồi nhân hai số với nhau để có số hình vuông.
Diện tích thừa bằng diện tích tờ giấy trừ đi tổng diện tích các hình vuông. Nếu K dài hơn một cạnh thì không cắt được hình nào, cả tờ giấy là phần thừa.
''', ['7 5 2', '6 4 2', '3 9 5'], lambda r: f'{r.randint(1, 9)} {r.randint(1, 9)} {r.randint(1, 6)}', _ch2,
    an=[('1 1 1', 'Tờ giấy nhỏ nhất.')],
    lon=[('1000000000 999999999 1000000000', 'Hình vuông dài hơn một cạnh của tờ giấy 1 xăng-ti-mét.'), ('999999999 1000000000 7', 'Tờ giấy rất lớn.')])


# ---------------------------------------------------------------- Mạch DNA
def _md(r):
    return ''.join(f"{r.choice([1, 1, 2, 3, 10, 12])}{r.choice('ATGC')}" for _ in range(r.randint(1, 5)))


def _md2(t):
    ra = t.strip()
    ra = ra.translate(str.maketrans('ATGC', 'tacg'))
    while any(c.isdigit() for c in ra):
        i = min(ra.index(c) for c in 'atgc' if c in ra and ra.index(c) > 0 and ra[ra.index(c) - 1].isdigit()) if any(c.isdigit() for c in ra) else 0
        j = i
        while j > 0 and ra[j - 1].isdigit():
            j -= 1
        ra = ra[:j] + ra[i].upper() * int(ra[j:i]) + ra[i + 1:]
    return ra


bai('hn2425-b', 4, 'Tách số trong chuỗi', '''
Một mạch DNA là chuỗi gồm các chữ cái A, T, G, C. Để viết ngắn gọn, người ta ghi số lần lặp ngay trước mỗi chữ cái. Ví dụ 3A1C2A là mạch AAACAA.
Mạch bổ sung có được bằng cách thay A thành T, T thành A, G thành C, C thành G.
Cho chuỗi viết gọn S, hãy in ra mạch bổ sung của mạch đó, viết đầy đủ từng chữ cái.
Vào: một dòng là chuỗi S. Trước mỗi chữ cái luôn có một số từ 1 trở lên và không bắt đầu bằng chữ số 0.
Ra: mạch bổ sung.
Giới hạn: S có từ 2 tới 1000 ký tự. Mạch viết đầy đủ gồm D chữ cái, 1 ≤ D ≤ 2500.
''', '''
s = input()
bo_sung = {'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G'}
mach = ''
so = 0
for c in s:
    if c in bo_sung:
        mach += bo_sung[c] * so
        so = 0
    else:
        so = so * 10 + int(c)
print(mach)
''', '''
Duyệt từng ký tự của S. Số lần lặp có thể gồm nhiều chữ số, ví dụ 12A.
Giữ một biến để ghép số: gặp chữ số thì lấy giá trị cũ nhân 10 rồi cộng chữ số mới.
Gặp chữ cái thì thêm chữ bổ sung lặp lại đúng số lần vừa ghép được, sau đó đặt biến ghép số về 0 để chuẩn bị cho nhóm tiếp theo.
''', ['3A1C2A', '12G1T'], _md, _md2,
    an=[('1A', 'Chuỗi ngắn nhất.'), ('100T10G1C', 'Số lần lặp có chữ số 0.'), ('2500C', 'Một chữ cái lặp rất nhiều lần.')],
    lon=[([W(3, 500, '1A|2T|3G|4C|9A|5T|7C|8G', '')], 'Chuỗi viết gọn dài nhất.')],
    ten={'D': "sum(map(int, s.replace('A', ' ').replace('T', ' ').replace('G', ' ').replace('C', ' ').split()))"})


# ---------------------------------------------------------------- Dây đèn
def _dd(r):
    n = r.randint(1, 12)
    m, q = r.randint(1, 5), r.randint(1, 5)
    return f"{n} {r.choice([0, 1, 2, 5])} {m} {q}\n{' '.join(str(r.randint(1, n)) for _ in range(m))}\n{' '.join(str(r.randint(1, n)) for _ in range(q))}"


def _dd2(t):
    (n, k, _, _), x, p = dong(t)
    den = [False] * (n + 1)
    for v in x:
        for i in range(max(1, v - k), min(n, v + k) + 1):
            den[i] = not den[i]
    return ['SANG' if den[i] else 'TAT' for i in p]


bai('hn2425-c', 5, 'Sắp xếp và tìm kiếm nhị phân', '''
Dây đèn trang trí có N bóng, đánh số từ 1 tới N, lúc đầu mọi bóng đều tắt.
Bạn Chi lần lượt chạm vào dây M lần. Mỗi lần chạm vào bóng X thì mọi bóng cách bóng X không quá K bóng đều đổi trạng thái: đang tắt thì sáng, đang sáng thì tắt. Bóng X cũng đổi trạng thái.
Sau M lần chạm, Chi muốn biết trạng thái của Q bóng đèn.
Vào: dòng đầu là N, K, M, Q; dòng hai gồm M số là các bóng bị chạm; dòng ba gồm Q số P là các bóng cần xem.
Ra: Q dòng, mỗi dòng là SANG hoặc TAT.
Giới hạn: 1 ≤ N ≤ 10^9, 0 ≤ K ≤ 10^9, 1 ≤ M ≤ 10^5, 1 ≤ Q ≤ 500, 1 ≤ X, P ≤ N.
''', '''
from bisect import bisect_left, bisect_right

n, k, m, q = map(int, input().split())
x = sorted(map(int, input().split()))
p = list(map(int, input().split()))
for bong in p:
    so_lan = bisect_right(x, bong + k) - bisect_left(x, bong - k)
    if so_lan % 2 == 1:
        print('SANG')
    else:
        print('TAT')
''', '''
Có tới 10^9 bóng đèn nên không thể lưu trạng thái của từng bóng. Chỉ cần tính cho những bóng được hỏi.
Bóng P đổi trạng thái mỗi khi có người chạm vào một bóng nằm trong đoạn từ P - K tới P + K. Số lần đổi là số lẻ thì bóng sáng.
Sắp xếp các vị trí bị chạm tăng dần. Khi đó số vị trí nằm trong một đoạn được tìm bằng hai lần tìm kiếm nhị phân: đếm số vị trí không vượt quá P + K rồi trừ đi số vị trí nhỏ hơn P - K.
''', ['10 2 3 4\n3 5 10\n1 4 8 7', '5 0 2 3\n2 2\n1 2 3'], _dd, _dd2,
    an=[('1 0 1 1\n1\n1', 'Dây chỉ có một bóng.'), ('9 9 3 2\n1 9 5\n1 9', 'Lần chạm nào cũng làm đổi cả dây.')],
    lon=[(['1000000000 100000 100000 500\n', R(3, 100000, 1, 1000000000), '\n', R(4, 500, 1, 1000000000)], 'M và Q lớn nhất.'), (['100000 3000 100000 500\n', R(5, 100000, 1, 100000), '\n', R(6, 500, 1, 100000)], 'Nhiều bóng bị chạm nhiều lần.'), ('1000000000 1000000000 3 2\n1 1000000000 500000000\n1 1000000000', 'Dây dài nhất, lần chạm nào cũng làm đổi cả dây.')])


# ---------------------------------------------------------------- Trò chơi
def _tc(r):
    n = r.randint(1, 5)
    q = r.randint(1, 6)
    return '\n'.join([f'{n} {q}', *(f'{r.randint(1, n * n)} {r.randint(1, n)} {r.randint(1, n)}' for _ in range(q))])


def _tc2(t):
    (n, _), *luot = dong(t)
    bang = [[i * n + j + 1 for j in range(n)] for i in range(n)]
    ra = []
    for p, x, y in luot:
        h = next(i for i in range(n) if p in bang[i])
        lan = 0
        while bang[h][y - 1] != p:
            bang[h] = bang[h][-1:] + bang[h][:-1]
            lan += 1
        lan = min(lan, n - lan)
        doc = 0
        while bang[x - 1][y - 1] != p:
            cot = [hang[y - 1] for hang in bang]
            for i in range(n):
                bang[i][y - 1] = cot[i - 1]
            doc += 1
        ra.append(lan + min(doc, n - doc))
    return ra


bai('hn2425-d', 5, 'Lưu các thao tác thay vì lưu cả bảng', '''
Bảng vuông gồm N hàng và N cột, ghi các số từ 1 tới N^2 theo thứ tự từ trái sang phải, từ trên xuống dưới: hàng 1 là 1 tới N, hàng 2 là N + 1 tới 2N, và cứ thế.
Mỗi lần xoay một hàng, mọi số trong hàng dịch sang phải một ô hoặc sang trái một ô, số bị đẩy ra khỏi bảng thì vào lại từ đầu bên kia. Xoay một cột cũng tương tự, dịch xuống hoặc lên một ô.
Trò chơi có Q lượt. Ở mỗi lượt, cần đưa số P về ô ở hàng X, cột Y: trước hết xoay hàng đang chứa P cho tới khi P nằm ở cột Y, sau đó xoay cột Y cho tới khi P nằm ở hàng X. Ở mỗi bước hãy chọn chiều xoay cần ít lần hơn.
Bảng giữ nguyên trạng thái từ lượt này sang lượt sau. Hãy tính số lần xoay ít nhất của từng lượt.
Vào: dòng đầu là N và Q; Q dòng tiếp theo, mỗi dòng gồm ba số P X Y.
Ra: Q dòng, mỗi dòng là số lần xoay của một lượt.
Giới hạn: 1 ≤ N ≤ 30000, 1 ≤ Q ≤ 400, 1 ≤ P ≤ N^2, 1 ≤ X, Y ≤ N.
''', '''
import sys


def vi_tri(p):
    """Hàng và cột hiện tại của số p, tính từ 0."""
    h, c = divmod(p - 1, n)
    for hang, sang, cot, xuong in da_lam:
        if h == hang:
            c = (c + sang) % n
        if c == cot:
            h = (h + xuong) % n
    return h, c


doc = sys.stdin.readline
n, q = map(int, doc().split())
da_lam = []
for _ in range(q):
    p, x, y = map(int, doc().split())
    h, c = vi_tri(p)
    sang = (y - 1 - c) % n
    xuong = (x - 1 - h) % n
    print(min(sang, n - sang) + min(xuong, n - xuong))
    da_lam.append((h, sang, y - 1, xuong))
''', '''
Bảng có tới 900 triệu ô, không thể lưu hết. Nhưng mỗi lượt chỉ xoay một hàng rồi xoay một cột, và chỉ có tối đa 400 lượt.
Vì vậy chỉ cần lưu lại các thao tác đã làm: xoay hàng nào, sang phải bao nhiêu ô, rồi xoay cột nào, xuống bao nhiêu ô.
Muốn biết số P đang ở đâu, lấy vị trí ban đầu rồi áp dụng lần lượt từng thao tác. Thao tác xoay hàng chỉ ảnh hưởng nếu P đang ở đúng hàng đó, xoay cột cũng vậy.
Dịch sang phải d ô giống như dịch sang trái N - d ô, nên số lần xoay là số nhỏ hơn trong hai số d và N - d.
''', ['3 3\n1 2 2\n5 1 1\n9 3 3', '4 2\n1 1 4\n2 3 1'], _tc, _tc2,
    an=[('1 1\n1 1 1', 'Bảng chỉ có một ô.'), ('4 3\n1 3 3\n1 1 1\n16 4 4', 'Hai chiều xoay cần số lần bằng nhau.')],
    lon=[(['30000 400\n900000000 1 1\n', L(3, 399, [1, 900000000], [1, 30000], [1, 30000])], 'Bảng lớn nhất, nhiều lượt nhất.'), (['20 400\n', L(4, 400, [1, 400], [1, 20], [1, 20])], 'Bảng nhỏ nên các lượt ảnh hưởng nhiều tới nhau.')],
    ten={'P': '[x[0] for x in dong[1:]]', 'X': '[x[1] for x in dong[1:]]', 'Y': '[x[2] for x in dong[1:]]'})


# ---------------------------------------------------------------- Mua hàng
def _mh(r):
    m = r.randint(1, 4)
    a = [*range(1, m + 1), *(r.randint(1, m) for _ in range(r.randint(0, 5)))]
    r.shuffle(a)
    return f"{len(a)} {m}\n{' '.join(map(str, a))}\n{' '.join(str(r.randint(1, 9)) for _ in a)}"


def _mh2(t):
    (n, m), a, g = dong(t)

    def mua(mon, cho):
        if mon > m:
            return 0
        return min((abs(i - cho) if mon > 1 else 0) + g[i] + mua(mon + 1, i) for i in range(n) if a[i] == mon)
    return mua(1, 0)


bai('hn2425-e', 5, 'Quy hoạch động, bỏ dấu trị tuyệt đối', '''
Khu chợ có N quầy hàng xếp thành một hàng, đánh số từ 1 tới N. Đi giữa hai quầy cạnh nhau mất 1 phút. Quầy thứ i chỉ bán mặt hàng A_i, mua ở quầy này mất T_i phút.
Mẹ dặn bạn Dũng mua M mặt hàng theo đúng thứ tự: mặt hàng 1, rồi mặt hàng 2, cho tới mặt hàng M. Mỗi mặt hàng mua ở một quầy. Dũng được chọn quầy bắt đầu, thời gian tính từ lúc bắt đầu mua mặt hàng 1.
Hãy tính số phút ít nhất để mua đủ M mặt hàng.
Vào: dòng đầu là N và M; dòng hai gồm N số A_i; dòng ba gồm N số T_i. Mặt hàng nào từ 1 tới M cũng có ít nhất một quầy bán.
Ra: số phút ít nhất.
Giới hạn: 1 ≤ M ≤ N ≤ 50000, 1 ≤ A_i ≤ M, 1 ≤ T_i ≤ 10^9.
''', '''
def di_toi(truoc, sau):
    """truoc: các cặp (quầy, thời gian mua xong tại đó), quầy tăng dần. Trả về thời gian ít nhất để có mặt ở từng quầy trong sau."""
    ra = []
    tot = 10 ** 15
    i = 0
    for q in sau:
        while i < len(truoc) and truoc[i][0] < q:
            tot = min(tot, truoc[i][1] - truoc[i][0])
            i += 1
        ra.append(tot + q)
    return ra


n, m = map(int, input().split())
a = list(map(int, input().split()))
t = list(map(int, input().split()))
quay = [[] for _ in range(m + 1)]
for i in range(n):
    quay[a[i]].append(i)
xong = [(i, t[i]) for i in quay[1]]
for mon in range(2, m + 1):
    trai = di_toi(xong, quay[mon])
    # Lật ngược chiều để tính các quầy nằm bên phải
    phai = di_toi([(-i, x) for i, x in reversed(xong)], [-i for i in reversed(quay[mon])])
    xong = [(i, min(x, y) + t[i]) for i, x, y in zip(quay[mon], trai, reversed(phai))]
print(min(x for _, x in xong))
''', '''
Gọi F(i) là thời gian ít nhất để mua xong mặt hàng A_i tại quầy i. Quầy đứng trước đó phải là một quầy j bán mặt hàng A_i - 1.
Khi đó F(i) = T_i + giá trị nhỏ nhất của F(j) + |i - j|. Nếu thử mọi cặp quầy i, j thì quá chậm khi một mặt hàng có nhiều quầy bán.
Hãy bỏ dấu trị tuyệt đối. Với các quầy j ở bên trái i, giá trị cần tìm là (F(j) - j) + i, nên chỉ cần giữ F(j) - j nhỏ nhất khi đi từ trái sang phải. Các quầy ở bên phải thì đi ngược lại và giữ F(j) + j nhỏ nhất.
Mỗi quầy chỉ được xét vài lần nên chương trình chạy rất nhanh.
''', ['6 3\n1 2 1 3 2 3\n4 2 1 5 3 1', '4 1\n1 1 1 1\n7 3 9 5'], _mh, _mh2,
    an=[('1 1\n1\n1000000000', 'Chỉ có một quầy.'), ('5 2\n2 1 1 1 2\n1 9 1 9 1', 'Đi sang trái hay sang phải đều mất thời gian như nhau.')],
    lon=[(['50000 50000\n', P(3, 50000), '\n', R(4, 50000, 1, 1000)], 'Mỗi mặt hàng chỉ có một quầy bán.'), (['50000 2\n1 ', R(5, 49998, 1, 2), ' 2\n', R(6, 50000, 1, 1000000000)], 'Rất nhiều quầy bán cùng một mặt hàng.'), (['50000 500\n', A(500, 1, 1), ' ', R(7, 49500, 1, 500), '\n', R(8, 50000, 1, 1000)], 'Mỗi mặt hàng có khoảng 100 quầy bán.')],
    ngoai=('F',))
