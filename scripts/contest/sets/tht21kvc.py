"""Tin học trẻ 2021, vòng khu vực, bảng C. Cách giải công bố: hackmd.io/@Editorial-Slayers/tht21_kvc_badmi, tht21_kvc_permu, tht21_kvc_pnum."""
from itertools import permutations

from kit import P, R, X, bai, dong


def _cl(r):
    n = r.randint(1, 4)
    m = r.randint(n, 7)
    q = r.randint(1, 3)
    hang = [f'{n} {m} {q}']
    hang += [' '.join(str(r.randint(1, 7)) for _ in range(so)) for so in (n, n, m, m)]
    return '\n'.join(hang + [str(r.randint(1, m - n + 1)) for _ in range(q)])


def _cl2(t):
    (n, _, _), a, b, x, y, *hoi = dong(t)
    return [max(sum(a[i] > x[s - 1 + j] and b[i] > y[s - 1 + j] for i, j in enumerate(cap)) for cap in permutations(range(n))) for s, in hoi]


bai('tht21kvc-a', 5, 'Tham lam và danh sách có thứ tự', '''
Đội nhà có N vận động viên cầu lông, người thứ i có sức bền A_i và kỹ thuật B_i. Câu lạc bộ bạn có M người, người thứ j có sức bền X_j và kỹ thuật Y_j.
Có Q buổi giao lưu. Ở mỗi buổi, đội nhà gặp N người của câu lạc bộ bạn có số thứ tự liên tiếp từ S đến S + N - 1. Mỗi người đấu đúng một trận với một người bên kia. Người i thắng người j nếu có cả sức bền lẫn kỹ thuật cao hơn hẳn, tức là A_i > X_j và B_i > Y_j.
Với mỗi buổi, hãy xếp cặp để đội nhà thắng nhiều trận nhất.
Vào: dòng đầu là N, M và Q; dòng hai gồm N số A_i; dòng ba gồm N số B_i; dòng bốn gồm M số X_j; dòng năm gồm M số Y_j; Q dòng tiếp theo, mỗi dòng một số S.
Ra: gồm Q dòng, mỗi dòng là số trận thắng nhiều nhất của một buổi.
Giới hạn: 1 ≤ N ≤ 10000, N ≤ M ≤ 20000, 1 ≤ Q ≤ 5, 1 ≤ A_i, B_i, X_j, Y_j ≤ 10^9, 1 ≤ S ≤ M - N + 1.
''', '''
from bisect import bisect_left, insort

n, m, q = map(int, input().split())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
x = list(map(int, input().split()))
y = list(map(int, input().split()))
nha = sorted(zip(a, b))

def dau(s):
    ban = sorted(zip(x[s - 1:s - 1 + n], y[s - 1:s - 1 + n]))
    # cho: kỹ thuật của các đối thủ có sức bền kém hơn người đang xét
    cho = []
    j = thang = 0
    for ben, kt in nha:
        while j < n and ban[j][0] < ben:
            insort(cho, ban[j][1])
            j += 1
        k = bisect_left(cho, kt)
        if k > 0:
            cho.pop(k - 1)
            thang += 1
    return thang

for _ in range(q):
    print(dau(int(input())))
''', '''
Hãy xử lý từng điều kiện một. Sắp xếp người của đội nhà theo sức bền tăng dần, đối thủ cũng vậy.
Xét lần lượt từng người của đội nhà. Đưa vào danh sách chờ các đối thủ có sức bền kém hơn hẳn người này. Những đối thủ đó cũng kém sức bền hơn mọi người xét sau, nên từ đây chỉ cần so kỹ thuật.
Trong danh sách chờ, chọn đối thủ có kỹ thuật cao nhất mà người này vẫn thắng được, rồi xóa đối thủ đó đi. Nếu không thắng được ai thì bỏ qua.
Chọn như vậy để dành các đối thủ dễ hơn cho những người xét sau. Giữ danh sách chờ luôn có thứ tự thì tìm bằng cách chia đôi rất nhanh.
''', ['3 4 2\n5 8 3\n6 2 9\n4 2 7 1\n5 8 1 1\n1\n2', '2 2 1\n5 5\n5 5\n5 4\n4 5\n1'], _cl, _cl2,
    an=[('1 1 1\n1\n1\n1\n1\n1', 'Ngang sức thì không thắng.'), ('1 1 1\n1000000000\n1000000000\n1000000000\n1000000000\n1', 'Hai người mạnh nhất gặp nhau.'), ('1 3 5\n5\n5\n1 9 4\n4 1 5\n1\n2\n3\n1\n2', 'Nhiều buổi giao lưu nhất.')],
    lon=[(['10000 20000 5\n', R(3, 10000, 1, 1000000000), '\n', R(4, 10000, 1, 1000000000), '\n', R(5, 20000, 1, 1000000000), '\n', R(6, 20000, 1, 1000000000), '\n1\n10001\n5000\n2\n7777'], 'Mọi số đều lớn nhất.'), (['10000 10000 1\n', P(3, 10000), '\n', P(4, 10000), '\n', P(5, 10000), '\n', P(6, 10000), '\n1'], 'M bằng N.'), (['10000 10000 1\n', X(10000, '1000000000', ' '), '\n', X(10000, '1000000000', ' '), '\n', X(10000, '999999999', ' '), '\n', X(10000, '999999999', ' '), '\n1'], 'Đội nhà thắng hết.')],
    ten={'S': '[x[0] for x in dong[5:]]'})


def _hv(r):
    n = r.randint(1, 7)
    q = r.randint(1, 3)
    return '\n'.join([f'{n} {q}', *(f'{u} {v}' for u, v in (sorted((r.randint(1, n), r.randint(1, n))) for _ in range(q)))])


def _hv2(t):
    (n, _), *doan = dong(t)
    cam = {i for u, v in doan for i in range(u, v + 1)}
    return sum(all(x != i for i, x in enumerate(h, 1) if i in cam) for h in permutations(range(1, n + 1)))


bai('tht21kvc-b', 5, 'Nguyên lý bù trừ, nghịch đảo theo modulo', '''
Có N bạn, đánh số từ 1 đến N, và N chiếc ghế, cũng đánh số từ 1 đến N. Mỗi bạn ngồi một ghế.
Cô giáo đưa ra Q đoạn số [L, R]. Bạn nào có số thứ tự thuộc ít nhất một trong các đoạn này thì không được ngồi vào ghế mang đúng số của mình. Các bạn còn lại ngồi ghế nào cũng được.
Hỏi có bao nhiêu cách xếp chỗ? Chỉ in ra số dư khi chia cho 1000000007.
Vào: dòng đầu là N và Q; Q dòng tiếp theo, mỗi dòng gồm hai số L và R.
Ra: số dư khi chia số cách xếp cho 1000000007.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ Q ≤ 10000, 1 ≤ L ≤ R ≤ N.
''', '''
du = 1000000007

def dem_cam(n, q):
    # thay[i]: số đoạn mở ra trừ số đoạn đã đóng ở vị trí i
    thay = [0] * (n + 2)
    for _ in range(q):
        l, r = map(int, input().split())
        thay[l] += 1
        thay[r + 1] -= 1
    k = mo = 0
    for i in range(1, n + 1):
        mo += thay[i]
        if mo > 0:
            k += 1
    return k

n, q = map(int, input().split())
k = dem_cam(n, q)
gt = [1] * (n + 1)
for i in range(1, n + 1):
    gt[i] = gt[i - 1] * i % du
nghich = [1] * (n + 1)
nghich[n] = pow(gt[n], du - 2, du)
for i in range(n, 0, -1):
    nghich[i - 1] = nghich[i] * i % du
kq = 0
dau = 1
for i in range(k + 1):
    # Chọn i bạn ngồi đúng ghế của mình, các bạn còn lại ngồi tùy ý
    to_hop = gt[k] * nghich[i] % du * nghich[k - i] % du
    kq += dau * to_hop * gt[n - i]
    dau = -dau
print(kq % du)
''', '''
Trước hết đếm xem có bao nhiêu bạn bị cấm ngồi đúng ghế của mình, gọi là K. Các đoạn có thể chồng lên nhau nên đừng cộng độ dài. Hãy đánh dấu đầu và cuối mỗi đoạn rồi đi một lượt từ 1 đến N.
Kết quả chỉ phụ thuộc vào N và K, không phụ thuộc đó là những bạn nào.
Nếu không cấm gì thì có N! cách. Trừ đi các cách có ít nhất một bạn bị cấm ngồi đúng ghế, nhưng khi trừ thì cách nào có hai bạn ngồi đúng ghế bị trừ hai lần nên phải cộng lại, cứ thế tiếp tục.
Đó là nguyên lý bù trừ: kết quả là tổng của (-1)^i x C(K, i) x (N - i)! với i từ 0 đến K. Tính trước giai thừa và nghịch đảo của giai thừa theo số dư, nghịch đảo của x là x mũ 1000000005.
''', ['3 1\n1 3', '4 2\n1 2\n2 3', '2 1\n2 2'], _hv, _hv2,
    an=[('1 1\n1 1', 'Không có cách nào.'), ('6 2\n1 1\n6 6', 'Hai đoạn ở hai đầu.')],
    lon=[(['50000 1\n1 50000'], 'Mọi bạn đều bị cấm.'), (['50000 10000\n', *[]] + [['q', 3, 10000, 50000]], 'N và Q lớn nhất.'), ('50000 2\n10 20000\n15000 30000', 'Hai đoạn chồng lên nhau.')],
    ngoai=('K', 'C', 'i', 'x'))


def _hh(r):
    n = r.choice([10, 10, 11, 11, 12])
    m = r.randint(1, min(3, n - 9))
    vt = sorted(r.sample(range(1, n - 8), m))
    return f"{n} {r.choice([2, 3, 3]) if n < 12 else 2} {m} {r.choice([7, 1000, 1000000000])}\n{' '.join(map(str, vt))}"


def _hh2(t):
    (n, k, _, d), vt = dong(t)
    so_cuoi = {p + 9 for p in vt}

    def dien(day):
        if len(day) in so_cuoi and sum(day[-10:]) != 20:
            return 0
        if len(day) == n:
            return 1
        return sum(dien(day + [x]) for x in range(1, k + 1))
    return dien([]) % d


bai('tht21kvc-c', 5, 'Quy hoạch động, trạng thái là nhiều tổng', '''
Mật mã của một kho báu là dãy gồm N chữ số, mỗi chữ số từ 1 đến K. Bản đồ cho biết M vị trí P_1, P_2, ..., P_M. Với mỗi vị trí P_i, tổng 10 chữ số liên tiếp bắt đầu từ chữ số thứ P_i của mật mã phải đúng bằng 20.
Hỏi có bao nhiêu dãy có thể là mật mã? Chỉ in ra số dư khi chia cho D.
Vào: dòng đầu là N, K, M và D; dòng hai gồm M số P_i theo thứ tự tăng dần, không có hai số nào bằng nhau.
Ra: số dư khi chia số dãy thỏa mãn cho D.
Giới hạn: 10 ≤ N ≤ 100, 1 ≤ K ≤ 9, 1 ≤ M ≤ 5, 2 ≤ D ≤ 10^9, 1 ≤ P_i ≤ N - 9.
''', '''
def dem(n, k, d, vt):
    bat_dau = set(vt)
    ket_thuc = set(p + 9 for p in vt)
    # Khóa là các tổng còn thiếu của những đoạn đang mở, đoạn mở trước đứng trước
    cach = {(): 1}
    for i in range(1, n + 1):
        moi = {}
        for thieu, so_cach in cach.items():
            if i in bat_dau:
                thieu = thieu + (10,)
            # Bớt mỗi chữ số đi 1: chữ số từ 0 đến k - 1, tổng mỗi đoạn là 10
            for x in range(k):
                con = tuple(t - x for t in thieu)
                if con and con[0] < 0:
                    break
                if i in ket_thuc:
                    if con[0] > 0:
                        continue
                    con = con[1:]
                moi[con] = (moi.get(con, 0) + so_cach) % d
        cach = moi
    return cach.get((), 0)

n, k, m, d = map(int, input().split())
print(dem(n, k, d, list(map(int, input().split()))))
''', '''
Điền chữ số từ trái sang phải. Chữ số vừa điền có thể nằm trong nhiều đoạn 10 chữ số cùng lúc, nên phải nhớ tổng của từng đoạn đang điền dở.
Trạng thái là danh sách các tổng còn thiếu của những đoạn đang mở. Với mỗi trạng thái, ghi lại số cách điền dẫn tới nó. Hai cách điền khác nhau mà cho cùng trạng thái thì phần sau giống hệt nhau.
Khi tới đầu một đoạn thì thêm một tổng mới vào trạng thái. Khi điền xong chữ số cuối của đoạn thì tổng còn thiếu phải bằng 0, rồi bỏ đoạn đó đi.
Bớt mỗi chữ số đi 1 thì tổng mỗi đoạn chỉ còn 10 nên số trạng thái ít đi nhiều. Đoạn mở trước luôn thiếu ít hơn hoặc bằng đoạn mở sau, vì vậy chỉ cần kiểm tra đoạn mở trước nhất có bị âm hay không.
''', ['10 2 1 1000\n1', '11 3 2 1000000\n1 2', '12 3 1 1000\n2'], _hh, _hh2,
    an=[('10 1 1 2\n1', 'K bằng 1 thì tổng chỉ được 10.'), ('14 2 2 1000000000\n1 5', 'Hai đoạn chồng lên nhau, D lớn nhất.')],
    lon=[('100 9 5 1000000000\n1 2 3 4 5', 'Năm đoạn chồng lên nhau.'), ('100 9 5 999999937\n10 30 50 70 91', 'Năm đoạn rời nhau.'), ('100 9 5 1000000000\n1 11 21 31 41', 'Các đoạn nằm sát nhau.'), ('60 5 5 1000000000\n20 22 24 26 28', 'Các đoạn lệch nhau hai vị trí.')],
    ten={'P': 'dong[1]'})
