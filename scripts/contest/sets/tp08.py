"""Đề ôn thi cấp Thành phố số 8. Vào ra bằng tệp."""
from itertools import permutations

from kit import E, G, R, S, T, X, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Cặp số nguyên tố cùng nhau
def _cap(r):
    n = r.randint(1, 9)
    return f"{n}\n{' '.join(str(r.randint(1, r.choice([3, 12, 60]))) for _ in range(n))}"


def _cap2(t):
    _, *a = so(t)
    return sum(not any(x % d == 0 and y % d == 0 for d in range(2, x + 1)) for i, x in enumerate(a) for y in a[:i])


bai('tp08-a', 4, 'Ước chung lớn nhất, đếm theo giá trị', '''
Hai số nguyên dương được gọi là nguyên tố cùng nhau nếu ước chung lớn nhất của chúng bằng 1, ví dụ 8 và 15. Cho dãy N số nguyên dương A_1, A_2, ..., A_N. Hãy đếm số cách chọn ra hai vị trí khác nhau trong dãy mà hai số ở đó nguyên tố cùng nhau. Thứ tự chọn không quan trọng.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: số cách chọn.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ 1000.
''', '''
from math import gcd

with open('BAI1.INP') as f:
    n = int(f.readline())
    a = list(map(int, f.readline().split()))
# so_lan[v]: số lần giá trị v có mặt trong dãy
so_lan = [0] * 1001
for x in a:
    so_lan[x] += 1
gia_tri = [v for v in range(1, 1001) if so_lan[v] > 0]
cach = 0
for i in range(len(gia_tri)):
    v = gia_tri[i]
    for w in gia_tri[i + 1:]:
        if gcd(v, w) == 1:
            cach += so_lan[v] * so_lan[w]
# Hai số bằng nhau chỉ nguyên tố cùng nhau khi cả hai đều là 1
cach += so_lan[1] * (so_lan[1] - 1) // 2
with open('BAI1.OUT', 'w') as f:
    print(cach, file=f)
''', '''
Xét mọi cặp vị trí thì đúng nhưng N = 10^5 có khoảng 5 tỉ cặp.
Các số không vượt quá 1000 nên dãy dài tới đâu cũng chỉ có tối đa 1000 giá trị khác nhau.
Đếm số lần xuất hiện của từng giá trị. Nếu v và w khác nhau và nguyên tố cùng nhau thì có so_lan[v] * so_lan[w] cách chọn. Riêng giá trị 1 thì hai số 1 cũng nguyên tố cùng nhau, thêm so_lan[1] * (so_lan[1] - 1) / 2 cách.
''', ['5\n2 3 4 9 1', '4\n1 1 1 6'], _cap, _cap2, tep='BAI1',
    an=[('1\n1', 'Chưa đủ hai số.'), ('3\n10 10 10', 'Các số bằng nhau và lớn hơn 1.'), ('2\n1000 999', 'Hai số liền nhau.')],
    lon=[(['1000\n', R(3, 1000, 1, 1000)], 'N = 1000.'), (['100000\n', R(4, 99999, 1, 1000), ' 1000'], 'Xét mọi cặp vị trí sẽ quá giờ.'),
         (['100000\n', X(100000, '1', ' ')], 'Dãy toàn số 1.')],
    phan=(60, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))


# ---------------------------------------------------------------- Bài 2. Phòng khám
def _kham(r):
    n = r.randint(1, 6)
    return f"{n} {r.randint(1, n)}\n{' '.join(str(r.randint(1, 15)) for _ in range(n))}"


def _kham2(t):
    n, k, *a = so(t)
    tot = 10 ** 9
    for thu_tu in permutations(a):
        ranh, cho = [0] * k, 0
        for x in thu_tu:
            ranh.sort()
            cho += ranh[0]
            ranh[0] += x
        tot = min(tot, cho)
    return tot


bai('tp08-b', 4, 'Tham lam sau khi sắp xếp', '''
Phòng khám có K bác sĩ làm việc cùng lúc, mỗi bác sĩ khám lần lượt từng người. Lúc phòng khám mở cửa đã có N người đứng đợi, người thứ i cần khám trong T_i phút. Thời gian chờ của một người là số phút từ lúc mở cửa tới lúc người đó bắt đầu được khám.
Hãy chia người cho các bác sĩ và xếp thứ tự khám để tổng thời gian chờ của N người là nhỏ nhất.
Vào: dòng đầu là N và K; dòng hai là N số của dãy T.
Ra: tổng thời gian chờ nhỏ nhất.
Giới hạn: 1 ≤ K ≤ N ≤ 10^5, 1 ≤ T_i ≤ 10^4.
''', '''
with open('BAI2.INP') as f:
    n, k = map(int, f.readline().split())
    t = sorted(map(int, f.readline().split()))
tong = 0
for i in range(n):
    # Sau người thứ i, cứ cách K người lại có một người khám cùng bác sĩ và phải chờ thêm t[i] phút
    tong += t[i] * ((n - 1 - i) // k)
with open('BAI2.OUT', 'w') as f:
    print(tong, file=f)
''', '''
Thử với một bác sĩ và hai người cần 2 phút và 9 phút: ai nên khám trước?
Người khám trước làm cho mọi người khám sau cùng bác sĩ phải chờ thêm. Vì vậy người cần ít thời gian nên được khám trước.
Sắp xếp T tăng dần rồi chia lần lượt cho các bác sĩ: K người đầu khám ngay, K người tiếp theo khám lượt hai, cứ thế. Người ở vị trí i (tính từ 0) có (N - 1 - i) // K người khám sau cùng bác sĩ, nên góp T_i nhân số đó vào tổng thời gian chờ.
''', ['4 1\n5 2 9 3', '5 2\n4 1 7 3 2'], _kham, _kham2, tep='BAI2',
    an=[('1 1\n1', 'Chỉ có một người.'), ('4 4\n9 9 9 9', 'Mỗi người có một bác sĩ riêng.')],
    lon=[(['1000 1\n', R(3, 1000, 1, 100)], 'Một bác sĩ, 1000 người.'), (['100000 1\n', R(4, 99999, 1, 9999), ' 10000'], 'Một bác sĩ, rất nhiều người.'),
         (['100000 37\n', R(5, 100000, 1, 10000)], 'Tìm người cần ít thời gian nhất cho từng lượt khám sẽ quá giờ.'),
         (['100000 99999\n', R(6, 100000, 1, 10000)], 'Chỉ thiếu một bác sĩ.')],
    phan=(50, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))


# ---------------------------------------------------------------- Bài 3. Nhà kính
def _kinh(r):
    m, n = r.randint(1, 5), r.randint(1, 5)
    o = r.choice(['.#', '...#', '......#'])
    return f'{m} {n}\n' + '\n'.join(''.join(r.choice(o) for _ in range(n)) for _ in range(m))


def _kinh2(t):
    dau, *dat = t.split('\n')
    m, n = map(int, dau.split())
    for canh in range(min(m, n), 0, -1):
        dem = sum(all(set(hang[j:j + canh]) == {'.'} for hang in dat[i:i + canh])
                  for i in range(m - canh + 1) for j in range(n - canh + 1))
        if dem:
            return f'{canh} {dem}'
    return '0 0'


bai('tp08-c', 5, 'Quy hoạch động trên bảng', '''
Khu đất được chia thành M hàng và N cột ô vuông bằng nhau. Mỗi ô hoặc còn trống, ghi bằng dấu chấm (.), hoặc đã trồng cây, ghi bằng dấu thăng (#). Người ta muốn dựng một nhà kính hình vuông chỉ gồm những ô còn trống, cạnh nhà kính nằm theo các đường kẻ ô.
Hãy tìm cạnh lớn nhất của nhà kính và đếm số chỗ dựng được nhà kính có cạnh lớn nhất đó. Các chỗ dựng có thể chồng lên nhau.
Vào: dòng đầu là M và N; M dòng sau, mỗi dòng gồm N ký tự viết liền.
Ra: hai số trên một dòng: cạnh lớn nhất và số chỗ dựng. Không còn ô trống nào thì in 0 0.
Giới hạn: 1 ≤ M, N ≤ 500.
''', '''
with open('BAI3.INP') as f:
    m, n = map(int, f.readline().split())
    dat = [f.readline().strip() for _ in range(m)]
# tren[j]: cạnh hình vuông trống lớn nhất có góc dưới bên phải ở cột j của hàng vừa xét
tren = [0] * (n + 1)
canh = 0
so_cho = 0
for hang in dat:
    nay = [0] * (n + 1)
    for j in range(1, n + 1):
        if hang[j - 1] == '.':
            nay[j] = min(tren[j], tren[j - 1], nay[j - 1]) + 1
            if nay[j] > canh:
                canh = nay[j]
                so_cho = 1
            elif nay[j] == canh:
                so_cho += 1
    tren = nay
with open('BAI3.OUT', 'w') as f:
    print(canh, so_cho, file=f)
''', '''
Thử mọi góc và mọi độ dài cạnh rồi kiểm tra từng ô thì chỉ kịp với khu đất nhỏ.
Với mỗi ô trống, hãy hỏi: hình vuông trống lớn nhất nhận ô này làm góc dưới bên phải có cạnh bằng bao nhiêu?
Câu trả lời cho ô (i, j) bằng số nhỏ nhất trong ba ô kề phía trên, bên trái và chéo trên bên trái, cộng thêm 1. Ô có cây thì bằng 0. Cạnh lớn nhất là số lớn nhất trong bảng, số chỗ dựng là số ô đạt giá trị đó.
''', ['4 5\n..#..\n.....\n....#\n#....', '2 2\n##\n##'], _kinh, _kinh2, tep='BAI3',
    an=[('1 1\n.', 'Khu đất chỉ có một ô.'), ('3 1\n.\n#\n.', 'Khu đất chỉ có một cột.'), ('1 4\n..#.', 'Khu đất chỉ có một hàng.')],
    lon=[(['20 20\n', G(3, 20, 20, '......#')], 'M = 20, N = 20.'), (['500 500\n', X(500, '.' * 500, '\n')], 'Khu đất chưa có cây nào.'),
         (['500 500\n', G(4, 500, 500, '.' * 300 + '#')], 'Ít cây, nhà kính có thể khá lớn.'), (['500 1\n', X(250, '.\n#', '\n')], 'Khu đất dài và hẹp.')],
    phan=(50, 'M, N ≤ 20', lambda t: max(map(int, t.split('\n')[0].split())) <= 20))


# ---------------------------------------------------------------- Bài 4. Đưa điện về làng
def _dien(r):
    n = r.randint(1, 7)
    day = [f'\n{u} {v} {r.randint(1, 20)}' for u, v in (r.sample(range(1, n + 1), 2) for _ in range(r.randint(0, 10) if n > 1 else 0))]
    return f"{n} {len(day)}\n{' '.join(str(r.randint(1, 30)) for _ in range(n))}" + ''.join(day)


def _dien2(t):
    (n, _), p, *day = dong(t)
    # Thêm dần từng làng, mỗi lần chọn cách rẻ nhất để một làng chưa có điện có điện
    co, tong = set(), 0
    while len(co) < n:
        cach = [(p[i - 1], i) for i in range(1, n + 1) if i not in co]
        cach += [(c, b) for u, v, c in day for a, b in ((u, v), (v, u)) if a in co and b not in co]
        gia, lang = min(cach)
        tong += gia
        co.add(lang)
    return tong


bai('tp08-d', 5, 'Cây khung nhỏ nhất (Kruskal)', '''
Có N ngôi làng chưa có điện. Làng thứ i có thể dựng một trạm phát điện với chi phí P_i triệu đồng. Ngoài ra có M tuyến dây có thể kéo, mỗi tuyến nối hai làng. Một làng có điện nếu làng đó có trạm phát, hoặc được nối bằng dây tới một làng đã có điện.
Tính tổng chi phí nhỏ nhất để cả N làng đều có điện.
Vào: dòng đầu là N và M; dòng hai là N số của dãy P; M dòng sau, mỗi dòng gồm ba số u v c cho biết kéo dây giữa hai làng u và v tốn c triệu đồng. Các làng đánh số từ 1 tới N.
Ra: tổng chi phí nhỏ nhất, tính bằng triệu đồng.
Giới hạn: 1 ≤ N ≤ 10000, 0 ≤ M ≤ 30000, 1 ≤ P_i, c ≤ 10^6.
''', '''
with open('BAI4.INP') as f:
    n, m = map(int, f.readline().split())
    p = list(map(int, f.readline().split()))
    # Dựng trạm ở làng i giống như kéo một tuyến dây từ nguồn điện 0 tới làng i
    day = [(p[i], 0, i + 1) for i in range(n)]
    for _ in range(m):
        u, v, c = map(int, f.readline().split())
        day.append((c, u, v))
day.sort()
cha = list(range(n + 1))


def goc(x):
    """Làng đại diện cho nhóm làng đã nối với nhau có chứa x."""
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x


tong = 0
for c, u, v in day:
    a = goc(u)
    b = goc(v)
    # Chỉ kéo dây khi hai đầu chưa nối với nhau
    if a != b:
        cha[a] = b
        tong += c
with open('BAI4.OUT', 'w') as f:
    print(tong, file=f)
''', '''
Nếu chỉ kéo dây thì đây là bài cây khung nhỏ nhất. Điểm mới là mỗi làng còn có thể tự dựng trạm.
Hãy tưởng tượng có thêm một điểm số 0 là nguồn điện. Dựng trạm ở làng i chính là kéo dây từ điểm 0 tới làng i với giá P_i.
Khi đó cần nối N + 1 điểm với chi phí nhỏ nhất. Sắp các tuyến theo giá tăng dần, tuyến nào nối hai nhóm chưa thông nhau thì chọn, dùng cấu trúc hợp nhất tập hợp để biết hai điểm đã cùng nhóm chưa.
''', ['4 4\n10 3 8 20\n1 2 4\n2 3 9\n3 4 5\n1 4 30', '3 0\n5 6 7'], _dien, _dien2, tep='BAI4',
    an=[('1 0\n1', 'Chỉ có một làng.'), ('2 1\n1000000 1000000\n1 2 1000000', 'Dựng hai trạm hay kéo dây đều tốn như nhau.'), ('3 2\n9 9 9\n1 2 1\n1 2 2', 'Có hai tuyến dây nối cùng hai làng.')],
    lon=[(['100 300\n', R(3, 100, 50, 500), '\n', E(4, 100, 300, [1, 300])], 'N = 100, M = 300.'),
         (['10000 30000\n', R(5, 9999, 1000, 1000000), ' 1000000\n', E(6, 10000, 30000, [1, 1000000])], 'N = 10000, M = 30000.'),
         (['10000 9999\n', R(7, 10000, 900000, 1000000), '\n', T(8, 10000, 1, [1, 1000])], 'Chỉ nên dựng một trạm rồi kéo dây tới mọi làng.')],
    phan=(50, 'N ≤ 100 và M ≤ 300', lambda t: so(t)[0] <= 100 and so(t)[1] <= 300))


# ---------------------------------------------------------------- Bài 5. Đoạn gen mẫu
def _gen(r):
    mau = ''.join(r.choice(r.choice(['AC', 'ACGT'])) for _ in range(r.randint(1, 6)))
    s = (mau * 6)[:r.randint(1, 16)]
    if r.random() < 0.3:
        s += r.choice('ACGT')
    return s


def _gen2(t):
    s = t.strip()
    return next(p for p in range(1, len(s) + 1) if all(s[i] == s[i % p] for i in range(len(s))))


bai('tp08-e', 5, 'Hàm tiền tố (thuật toán KMP)', '''
Phòng thí nghiệm tạo chuỗi gen S bằng cách viết một đoạn mẫu liên tiếp nhiều lần, rồi có thể cắt bỏ một phần ở cuối. Ví dụ chuỗi ACGACGAC có thể được tạo từ đoạn mẫu ACG, cũng có thể được tạo từ đoạn mẫu ACGACG hoặc từ chính nó.
Cho chuỗi S, hãy tìm độ dài ngắn nhất của đoạn mẫu có thể tạo ra S.
Vào: một dòng là chuỗi S.
Ra: độ dài ngắn nhất của đoạn mẫu.
Giới hạn: S có từ 1 tới 10^6 ký tự, chỉ gồm các chữ A, C, G, T.
''', '''
def do_dai_trung(s):
    """Độ dài lớn nhất, ngắn hơn s, của đoạn vừa mở đầu s vừa kết thúc s."""
    n = len(s)
    # bien[i]: đáp án khi chỉ xét i ký tự đầu của s
    bien = [0] * (n + 1)
    k = 0
    for i in range(1, n):
        while k > 0 and s[i] != s[k]:
            k = bien[k]
        if s[i] == s[k]:
            k += 1
        bien[i + 1] = k
    return bien[n]


with open('BAI5.INP') as f:
    s = f.readline().strip()
with open('BAI5.OUT', 'w') as f:
    print(len(s) - do_dai_trung(s), file=f)
''', '''
Đoạn mẫu dài p tạo được S khi mỗi ký tự giống ký tự đứng trước nó p vị trí. Thử lần lượt p = 1, 2, 3, ... thì đúng nhưng chậm khi S dài.
Nói cách khác, bỏ p ký tự đầu của S thì phần còn lại phải trùng với phần mở đầu của S. Vậy cần tìm đoạn dài nhất, ngắn hơn S, vừa mở đầu S vừa kết thúc S.
Hàm tiền tố của thuật toán KMP tính độ dài đó cho mọi phần đầu của S. Khi ký tự tiếp theo khớp thì độ dài tăng 1, không khớp thì lùi về đoạn ngắn hơn đã tính trước. Tổng cộng chỉ khoảng 2N bước. Đáp án bằng N trừ độ dài tìm được cho cả chuỗi S.
''', ['ACGACGAC', 'GATTACA'], _gen, _gen2, tep='BAI5',
    an=[('T', 'Chuỗi chỉ có một ký tự.'), ('AAAAAA', 'Đoạn mẫu chỉ có một ký tự.'), ('AACAAAC', 'Phần cuối giống phần đầu nhưng có đoạn gần khớp.')],
    lon=[([X(40, 'ACGTTGCAACGGTACCATGATTACA')], 'Chuỗi dài 1000 ký tự.'), ([X(999999, 'A'), 'C'], 'Thử từng độ dài của đoạn mẫu sẽ quá giờ.'),
         ([X(40000, 'ACGTTGCAACGGTACCATGATTACA')], 'Đoạn mẫu 25 ký tự lặp lại 40000 lần.'), ([S(5, 1000000, 'ACGT')], 'Chuỗi ngẫu nhiên dài 10^6 ký tự.')],
    phan=(40, 'S dài không quá 1000 ký tự', lambda t: len(t.strip()) <= 1000))
