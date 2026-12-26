"""Đề ôn thi cấp Thành phố số 10. Vào ra bằng tệp."""
from functools import cache
from itertools import combinations, permutations
from random import Random

from kit import E, Q, R, S, T, X, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Số khổng lồ
def _lo(r):
    k = r.choice([1, 2, 3, 5, 7, 9, 11, r.randint(1, 30)])
    return f'{r.randint(1, 9)}' + ''.join(str(r.randint(0, 9)) for _ in range(r.randint(1, 9))) + f'\n{k}'


def _lo2(t):
    a, k = t.split()
    return sum(int(a[:i] + a[i + 1:]) % int(k) == 0 for i in range(len(a)))


bai('tp10-a', 4, 'Số nhiều chữ số và phép chia lấy dư', '''
Cho số nguyên dương A có rất nhiều chữ số và số nguyên dương K. Xóa đúng một chữ số của A, giữ nguyên thứ tự các chữ số còn lại, ta được một số mới. Số mới được phép bắt đầu bằng chữ số 0.
Có bao nhiêu vị trí mà xóa chữ số ở đó thì số mới chia hết cho K?
Vào: dòng đầu là A; dòng hai là K.
Ra: số vị trí tìm được.
Giới hạn: A có từ 2 tới 10^5 chữ số, 1 ≤ K ≤ 1000.
''', '''
with open('BAI1.INP') as f:
    a = f.readline().strip()
    k = int(f.readline())
n = len(a)
# truoc[i]: phần dư khi chia số gồm i chữ số đầu của a cho k
truoc = [0] * (n + 1)
for i in range(n):
    truoc[i + 1] = (truoc[i] * 10 + int(a[i])) % k
dem = 0
# sau: phần dư của số gồm các chữ số đứng sau vị trí i. mu: 10 mũ số chữ số đó, cũng lấy dư.
sau = 0
mu = 1
for i in range(n - 1, -1, -1):
    if (truoc[i] * mu + sau) % k == 0:
        dem += 1
    sau = (int(a[i]) * mu + sau) % k
    mu = mu * 10 % k
with open('BAI1.OUT', 'w') as f:
    print(dem, file=f)
''', '''
Tạo từng số mới rồi chia cho K thì mỗi lần phải xử lý cả một số rất dài. Python cũng không đổi chuỗi dài hơn 4300 chữ số sang int.
Xóa chữ số ở vị trí i thì số mới gồm phần bên trái ghép với phần bên phải. Giá trị của nó bằng trái * 10^(số chữ số bên phải) + phải.
Chỉ cần phần dư khi chia cho K. Tính trước phần dư của mọi phần bên trái bằng cách thêm dần từng chữ số: du = (du * 10 + chữ số) % K. Sau đó đi từ phải sang trái, vừa cập nhật phần dư của phần bên phải vừa cập nhật lũy thừa của 10.
''', ['1234\n3', '105\n5'], _lo, _lo2, tep='BAI1',
    an=[('10\n1', 'Số nào cũng chia hết cho 1.'), ('70\n1000', 'Số mới có thể bằng 0.'), ('9999\n7', 'Không có vị trí nào.')],
    lon=[([S(3, 999, '369'), '3\n9'], 'A có 1000 chữ số.'), ([S(4, 99999, '123456789'), '7\n997'], 'Chia lại từ đầu cho mỗi vị trí sẽ quá giờ.'),
         ([X(100000, '1'), '\n1000'], 'A gồm toàn chữ số 1.'), ([S(6, 50000, '13579'), X(50000, '0'), '\n8'], 'Nửa sau của A toàn chữ số 0.')],
    phan=(60, 'A có không quá 1000 chữ số', lambda t: len(t.split()[0]) <= 1000))


# ---------------------------------------------------------------- Bài 2. Ảnh kỷ niệm
def _anh(r):
    n = r.randint(1, 8)
    doan = [sorted(r.randint(1, 12) for _ in range(2)) for _ in range(n)]
    return f'{n}\n' + '\n'.join(f'{a} {b}' for a, b in doan)


def _anh2(t):
    doan = dong(t)[1:]
    for so_tam in range(1, len(doan) + 1):
        # Chỉ cần thử chụp vào lúc có người sắp về
        if any(all(any(a <= p <= b for p in chup) for a, b in doan) for chup in combinations(sorted({b for _, b in doan}), so_tam)):
            return so_tam


bai('tp10-b', 4, 'Tham lam trên các đoạn thời gian', '''
Trung tâm tổ chức ngày hội, có N học viên tới dự. Học viên thứ i có mặt từ phút S_i tới phút F_i, tính cả hai phút đó. Thầy phụ trách muốn chụp ảnh kỷ niệm sao cho mỗi học viên có mặt trong ít nhất một tấm ảnh. Mỗi tấm chụp vào một phút và có mặt tất cả những ai đang ở ngày hội lúc đó.
Thầy cần chụp ít nhất mấy tấm ảnh?
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm hai số S_i và F_i.
Ra: số tấm ảnh ít nhất.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ S_i ≤ F_i ≤ 10^6.
''', '''
with open('BAI2.INP') as f:
    n = int(f.readline())
    khach = []
    for _ in range(n):
        den, ve = map(int, f.readline().split())
        khach.append((ve, den))
# Ai về sớm hơn thì xét trước
khach.sort()
so_tam = 0
lan_cuoi = 0
for ve, den in khach:
    # Người này tới sau lần chụp gần nhất nên chưa có trong ảnh nào
    if den > lan_cuoi:
        so_tam += 1
        lan_cuoi = ve
with open('BAI2.OUT', 'w') as f:
    print(so_tam, file=f)
''', '''
Xét người về sớm nhất. Trước lúc người này về phải có ít nhất một tấm ảnh.
Chụp càng muộn thì càng có thêm người tới. Vậy nên chụp đúng vào phút người đó về.
Sắp xếp theo phút về tăng dần và nhớ phút chụp gần nhất. Người nào tới sau phút chụp gần nhất thì chưa có trong ảnh: chụp thêm một tấm vào phút người đó về. Những người khác đã có trong tấm vừa chụp.
''', ['4\n1 5\n4 8\n6 9\n10 12', '3\n1 10\n2 3\n5 6'], _anh, _anh2, tep='BAI2',
    an=[('1\n1 1', 'Chỉ có một người.'), ('2\n1 5\n5 9', 'Người sau tới đúng lúc người trước về.'), ('3\n1 1000000\n1 1\n1000000 1000000', 'Có người ở lại cả ngày.')],
    lon=[(['1000\n', Q(3, 1000, 100000)], 'N = 1000.'), (['100000\n', Q(4, 100000, 1000000)], 'N lớn nhất.'),
         (['100000\n', X(50000, '7 7\n999999 1000000', '\n')], 'Nhiều người có mặt cùng lúc.')],
    phan=(50, 'N ≤ 1000', lambda t: so(t)[0] <= 1000),
    ten={'s': '[d[0] for d in dong[1:]]', 'f': '[d[1] for d in dong[1:]]'})


# ---------------------------------------------------------------- Bài 3. Mã khóa
def _ma(r):
    n = r.randint(1, r.choice([4, 12]))
    return f'{n} {r.randint(0, min(450, 9 * n + 2))}'


def _ma2(t):
    n, s = so(t)

    @cache
    def dem(con_vong, con_tong, truoc):
        if con_vong == 0:
            return int(con_tong == 0)
        return sum(dem(con_vong - 1, con_tong - d, d) for d in range(min(9, con_tong) + 1) if d != truoc)
    return dem(n, s, -1) % (10 ** 9 + 7)


bai('tp10-c', 5, 'Quy hoạch động đếm cấu hình', '''
Một chiếc khóa số có N vòng, trên mỗi vòng có đủ mười chữ số. Chủ nhà muốn đặt mã sao cho tổng N chữ số bằng S và hai chữ số ở hai vòng cạnh nhau luôn khác nhau. Mã được phép bắt đầu bằng chữ số 0.
Có bao nhiêu mã thỏa mãn?
Vào: một dòng gồm hai số N và S.
Ra: phần dư của số mã khi chia cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 50, 0 ≤ S ≤ 450.
''', '''
MOD = 10 ** 9 + 7

with open('BAI3.INP') as f:
    n, s = map(int, f.readline().split())
# dem[t][d]: số mã có tổng các chữ số bằng t và chữ số cuối là d
dem = [[0] * 10 for _ in range(s + 1)]
for d in range(min(9, s) + 1):
    dem[d][d] = 1
for _ in range(n - 1):
    moi = [[0] * 10 for _ in range(s + 1)]
    for t in range(s + 1):
        tong = sum(dem[t])
        for d in range(min(9, s - t) + 1):
            # Ghép thêm chữ số d vào các mã có tổng t mà không kết thúc bằng d
            moi[t + d][d] = (tong - dem[t][d]) % MOD
    dem = moi
with open('BAI3.OUT', 'w') as f:
    print(sum(dem[s]) % MOD, file=f)
''', '''
Với N nhỏ, có thể thử mọi mã từ 00...0 tới 99...9 rồi kiểm tra hai điều kiện. Với N = 50 thì không thể.
Đặt mã từ trái sang phải. Để biết vòng tiếp theo được chọn chữ số nào, chỉ cần nhớ tổng hiện có và chữ số vừa đặt.
Gọi dem[t][d] là số mã có tổng t và kết thúc bằng chữ số d. Ghép thêm chữ số d vào những mã có tổng t mà không kết thúc bằng d thì được các mã có tổng t + d. Làm N - 1 lượt, đáp án là tổng của dem[S][d] với d từ 0 tới 9.
''', ['2 3', '3 1'], _ma, _ma2, tep='BAI3',
    an=[('1 0', 'Khóa chỉ có một vòng.'), ('2 0', 'Hai vòng không thể cùng là số 0.'), ('5 43', 'Năm vòng, tổng gần lớn nhất.'), ('1 450', 'Tổng quá lớn so với số vòng.')],
    lon=[('5 22', 'N = 5.'), ('50 225', 'Thử mọi mã sẽ không bao giờ xong.'), ('50 450', 'Tổng lớn nhất thì mọi chữ số đều phải là 9.'), ('50 420', 'Các chữ số phải rất lớn.')],
    phan=(50, 'N ≤ 5', lambda t: so(t)[0] <= 5))


# ---------------------------------------------------------------- Bài 4. Dự án
def _du(r):
    n = r.randint(1, 7)
    canh = []
    for _ in range(r.randint(0, 9) if n > 1 else 0):
        u, v = sorted(r.sample(range(1, n + 1), 2))
        canh.append(f'\n{v} {u}' if r.random() < 0.08 else f'\n{u} {v}')
    return f"{n} {len(canh)}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}" + ''.join(canh)


def _du2(t):
    (n, _), lam, *canh = dong(t)
    xong = lam[:]
    for _ in range(n):
        truoc = xong[:]
        for u, v in canh:
            xong[v - 1] = max(xong[v - 1], xong[u - 1] + lam[v - 1])
        if xong == truoc:
            return max(xong)
    return -1


bai('tp10-d', 5, 'Sắp xếp tô pô, đường dài nhất', '''
Một dự án có N công việc, công việc thứ i làm trong T_i ngày. Có M quy định, mỗi quy định gồm hai số u v nghĩa là phải làm xong công việc u thì mới được bắt đầu công việc v. Những công việc không phải chờ nhau có thể làm cùng lúc.
Tính số ngày ít nhất để làm xong cả dự án.
Vào: dòng đầu là N và M; dòng hai là N số của dãy T; M dòng sau, mỗi dòng gồm hai số u v. Các công việc đánh số từ 1 tới N.
Ra: số ngày ít nhất, hoặc -1 nếu các quy định làm cho dự án không bao giờ xong được.
Giới hạn: 1 ≤ N ≤ 10000, 0 ≤ M ≤ 30000, 1 ≤ T_i ≤ 1000.
''', '''
with open('BAI4.INP') as f:
    n, m = map(int, f.readline().split())
    t = [0] + list(map(int, f.readline().split()))
    sau = [[] for _ in range(n + 1)]
    # cho[v]: số công việc phải xong trước v mà chưa làm
    cho = [0] * (n + 1)
    for _ in range(m):
        u, v = map(int, f.readline().split())
        sau[u].append(v)
        cho[v] += 1
# bat_dau[v]: ngày sớm nhất có thể bắt đầu công việc v
bat_dau = [0] * (n + 1)
san_sang = [v for v in range(1, n + 1) if cho[v] == 0]
da_lam = 0
ngay = 0
while san_sang:
    u = san_sang.pop()
    da_lam += 1
    xong = bat_dau[u] + t[u]
    ngay = max(ngay, xong)
    for v in sau[u]:
        bat_dau[v] = max(bat_dau[v], xong)
        cho[v] -= 1
        if cho[v] == 0:
            san_sang.append(v)
with open('BAI4.OUT', 'w') as f:
    print(ngay if da_lam == n else -1, file=f)
''', '''
Công việc v bắt đầu được khi công việc cuối cùng trong số các việc phải chờ đã xong. Vậy cần tính các việc phải chờ trước rồi mới tính v.
Thứ tự tính như vậy gọi là thứ tự tô pô: luôn lấy ra một công việc không còn phải chờ việc nào.
Lấy công việc u ra thì biết ngày xong của nó, cập nhật ngày bắt đầu của các việc đứng sau u và giảm số việc chúng còn phải chờ. Việc nào không phải chờ nữa thì cho vào danh sách sẵn sàng. Nếu có việc không bao giờ được lấy ra thì các quy định tạo thành vòng tròn, in -1.
''', ['5 5\n3 2 4 1 5\n1 3\n2 3\n3 4\n1 5\n4 5', '3 3\n1 1 1\n1 2\n2 3\n3 1'], _du, _du2, tep='BAI4',
    an=[('1 0\n1', 'Chỉ có một công việc.'), ('3 0\n4 9 2', 'Không có quy định nào nên làm cùng lúc.'), ('4 4\n1 2 3 4\n2 3\n3 2\n1 4\n1 4', 'Chỉ một phần của dự án bị kẹt, có quy định ghi hai lần.')],
    lon=[(['100 297\n', R(3, 100, 1, 50), '\n', T(4, 100, 5), '\n', T(5, 100, 0), '\n', T(6, 100, 20)], 'N = 100.'),
         (['10000 30000\n', R(7, 9999, 1, 999), ' 1000\n', T(8, 10000, 3), '\n', T(9, 10000, 0), '\n', T(10, 10000, 100), '\n1 10000\n2 9999\n3 9998'], 'Cập nhật đi cập nhật lại mọi quy định sẽ quá giờ.'),
         (['10000 9999\n', X(10000, '1000', ' '), '\n', T(11, 10000, 1)], 'Các công việc nối thành một hàng dài.'), (['10000 30000\n', R(12, 10000, 1, 1000), '\n', E(13, 10000, 30000)], 'Các quy định tạo thành vòng tròn.')],
    phan=(50, 'N ≤ 100', lambda t: so(t)[0] <= 100), ten={'t': 'dong[1]'})


# ---------------------------------------------------------------- Bài 5. Người giao hàng
def _bang(r, n, lon):
    return f'{n}\n' + '\n'.join(' '.join('0' if i == j else str(r.randint(1, lon)) for j in range(n)) for i in range(n))


def _giao(r):
    return _bang(r, r.randint(2, 6), r.choice([9, 50]))


def _giao2(t):
    (n,), *c = dong(t)
    return min(sum(c[a][b] for a, b in zip((0, *di), (*di, 0))) for di in permutations(range(1, n)))


bai('tp10-e', 5, 'Quy hoạch động trên tập hợp (bitmask)', '''
Anh Nam giao hàng tới các địa điểm được đánh số từ 1 tới N, kho hàng ở địa điểm 1. Anh xuất phát từ kho, ghé mỗi địa điểm còn lại đúng một lần rồi quay về kho. Thời gian đi từ địa điểm i tới địa điểm j có thể khác thời gian đi từ j về i.
Tính tổng thời gian đi đường ít nhất.
Vào: dòng đầu là N; N dòng sau, dòng thứ i gồm N số, số thứ j là số phút đi từ địa điểm i tới địa điểm j. Số thứ i trên dòng thứ i luôn bằng 0.
Ra: tổng số phút đi đường ít nhất.
Giới hạn: 2 ≤ N ≤ 14. Thời gian đi giữa hai địa điểm khác nhau từ 1 tới 1000 phút.
''', '''
with open('BAI5.INP') as f:
    n = int(f.readline())
    c = [list(map(int, f.readline().split())) for _ in range(n)]
VO_CUNG = 10 ** 9
# Tập các địa điểm đã ghé được viết thành một số, bit i bằng 1 nếu đã ghé địa điểm i (đánh số từ 0).
# it_nhat[tap][i]: thời gian ít nhất để ghé hết các địa điểm trong tap và đang đứng ở i
it_nhat = [[VO_CUNG] * n for _ in range(1 << n)]
it_nhat[1][0] = 0
# Kho luôn nằm trong tập nên chỉ xét các số lẻ
for tap in range(1, 1 << n, 2):
    chua_ghe = [j for j in range(n) if tap >> j & 1 == 0]
    for i in range(n):
        t = it_nhat[tap][i]
        if t < VO_CUNG:
            for j in chua_ghe:
                moi = it_nhat[tap | 1 << j]
                moi[j] = min(moi[j], t + c[i][j])
tat_ca = it_nhat[(1 << n) - 1]
with open('BAI5.OUT', 'w') as f:
    print(min(tat_ca[i] + c[i][0] for i in range(1, n)), file=f)
''', '''
Với N nhỏ, thử mọi thứ tự ghé các địa điểm. N = 14 thì có hơn 6 tỉ thứ tự.
Nhiều thứ tự khác nhau dẫn tới cùng một tình trạng: đã ghé những địa điểm nào và đang đứng ở đâu. Với mỗi tình trạng chỉ cần giữ thời gian ít nhất.
Viết tập địa điểm đã ghé thành một số nhị phân N bit. Gọi f[tap][i] là thời gian ít nhất để ghé hết các địa điểm trong tap và đang ở i. Từ đó đi tới từng địa điểm j chưa ghé để cập nhật f[tap thêm j][j]. Cuối cùng cộng thêm thời gian từ địa điểm cuối về kho. Có khoảng N * N * 2^N bước.
''', ['4\n0 5 9 4\n6 0 3 8\n2 7 0 6\n5 1 4 0', '2\n0 3\n8 0'], _giao, _giao2, tep='BAI5',
    an=[('3\n0 1 1000\n1000 0 1\n1 1000 0', 'Hai chiều đi vòng chênh lệch rất nhiều.'), ('4\n0 7 7 7\n7 0 7 7\n7 7 0 7\n7 7 7 0', 'Đường nào cũng dài bằng nhau.')],
    lon=[(_bang(Random(3), 8, 100), 'N = 8.'), (_bang(Random(4), 14, 1000), 'Thử mọi thứ tự ghé sẽ không bao giờ xong.'), (_bang(Random(5), 13, 9), 'Đi tới địa điểm gần nhất trước chưa chắc tốt.')],
    phan=(40, 'N ≤ 8', lambda t: so(t)[0] <= 8))
