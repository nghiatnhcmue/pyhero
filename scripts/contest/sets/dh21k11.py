"""Duyên Hải 2021, khối 11. PyHero viết lại đề, lời giải và test."""
from itertools import product

from kit import G, R, S, T, X, bai, dong


def _gc(r):
    m, n, k = r.randint(2, 4), r.randint(2, 4), r.randint(2, 5)
    luoi = [''.join(r.choice('ABC') for _ in range(n)) for _ in range(m)]
    return '\n'.join([f'{m} {n} {k}', ''.join(r.choice(''.join(luoi)) for _ in range(k)), *luoi])


def _gc2(t):
    dau, s, *san = t.split('\n')
    m, n, k = map(int, dau.split())
    lop, da, buoc = {(i, j, 0) for i in range(m) for j in range(n)}, set(), 0
    while not any(d == k for _, _, d in lop):
        da |= lop
        sau = set()
        for i, j, d in lop:
            for u, v in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if 0 <= u < m and 0 <= v < n:
                    sau |= {(u, v, d)} | ({(u, v, d + 1)} if san[u][v] == s[d] else set())
        lop = sau - da
        buoc += 1
    return buoc


bai('dh21k11-a', 5, 'Đường đi ngắn nhất theo từng lớp', '''
Sân chơi là một lưới ô vuông có M hàng và N cột, mỗi ô ghi một chữ cái in hoa. Bé có một từ S gồm K chữ cái và muốn viết ra từ này theo đúng thứ tự.
Bé chọn một ô bất kỳ để đứng. Ở mỗi lượt, bé bắt buộc phải bước sang một ô có chung cạnh với ô đang đứng. Sau khi bước, bé có thể viết ra chữ cái của ô vừa tới, hoặc không viết gì. Mỗi lượt viết được nhiều nhất một chữ. Chữ của ô xuất phát không được viết nếu bé chưa bước đi rồi quay lại.
Hãy tính số bước ít nhất để viết xong từ S.
Vào: dòng đầu là M, N và K; dòng hai là từ S; M dòng tiếp theo, mỗi dòng gồm N chữ cái viết liền.
Ra: số bước ít nhất.
Giới hạn: 2 ≤ M, N ≤ 40, 2 ≤ K ≤ 100. Mọi chữ cái của S đều có trên sân.
''', '''
VO_CUNG = 10 ** 9
m, n, k = map(int, input().split())
s = input()
san = [input() for _ in range(m)]
# tot[i][j]: số bước ít nhất để viết xong phần đầu của từ và đứng ở ô (i, j)
tot = [[0] * n for _ in range(m)]
rong = [VO_CUNG] * n
for chu in s:
    # Bước đầu tiên phải sang một ô kề
    moi = []
    for tren, hang, duoi in zip([rong] + tot, tot, tot[1:] + [rong]):
        trai = [VO_CUNG] + hang
        phai = hang[1:] + [VO_CUNG]
        moi.append([min(x) + 1 for x in zip(tren, duoi, trai, phai)])
    # Sau đó đi tự do: lan số bước sang bốn phía
    for i in range(1, m):
        moi[i] = [min(x, y + 1) for x, y in zip(moi[i], moi[i - 1])]
    for i in range(m - 2, -1, -1):
        moi[i] = [min(x, y + 1) for x, y in zip(moi[i], moi[i + 1])]
    for hang in moi:
        for j in range(1, n):
            if hang[j - 1] + 1 < hang[j]:
                hang[j] = hang[j - 1] + 1
        for j in range(n - 2, -1, -1):
            if hang[j + 1] + 1 < hang[j]:
                hang[j] = hang[j + 1] + 1
    # Chỉ các ô ghi đúng chữ cần viết mới viết được
    tot = [[x if o == chu else VO_CUNG for x, o in zip(hang, dong)] for hang, dong in zip(moi, san)]
print(min(map(min, tot)))
''', '''
Đặt tot[i][j] là số bước ít nhất để vừa viết xong một phần đầu của từ S khi đứng ở ô (i, j). Chỉ những ô ghi đúng chữ cuối vừa viết mới có giá trị.
Từ ô này sang ô khác cần số bước bằng tổng số hàng và số cột chênh nhau. Riêng muốn viết lại chữ của chính ô đang đứng thì phải bước ra rồi bước vào, mất 2 bước.
Nếu thử mọi cặp ô thì quá chậm. Hãy làm hai việc: bước một bước bắt buộc sang ô kề, rồi lan kết quả ra cả lưới.
Để lan kết quả, quét lưới bốn lượt: từ trên xuống, từ dưới lên, từ trái sang, từ phải sang. Mỗi lần quét, một ô nhận giá trị của ô trước cộng thêm 1 nếu nhỏ hơn. Với mỗi chữ cái chỉ tốn vài lượt quét.
''', ['3 3 4\nCABC\nABC\nBBA\nCAA', '2 2 3\nAAA\nAB\nBB'], _gc, _gc2,
    an=[('2 2 2\nZZ\nZZ\nZZ', 'Các ô đều giống nhau.'), ('2 5 3\nABA\nACCCB\nCCCCC', 'Hai chữ nằm xa nhau.'), ('2 2 2\nAB\nAC\nCB', 'Hai chữ nằm chéo nhau.')],
    lon=[(['40 40 100\n', S(3, 100, 'ABCDEF'), '\n', G(4, 40, 40, 'ABCDEF')], 'M, N và K lớn nhất.'), (['40 40 100\n', X(50, 'AZ'), '\nA', X(39, 'M'), '\n', X(38, 'M' * 40, '\n'), '\n', X(39, 'M'), 'Z'], 'Phải đi từ góc này tới góc kia nhiều lần.')])


def _ki(r):
    n, k = r.randint(1, 8), r.randint(1, 3)
    return '\n'.join([f'{n} {k}', ' '.join(str(r.randint(1, min(n, 4))) for _ in range(n)), *(f'{r.randint(1, v - 1)} {v}' for v in range(2, n + 1))])


def _ki2(t):
    (n, k), mau, *canh = dong(t)
    dem = 0
    for chon in product((0, 1), repeat=n):
        mo = [i for i in range(n) if chon[i]]
        if mo and set(range(1, k + 1)) <= {mau[i] for i in mo}:
            # Cây con liên thông khi số cạnh giữa các đỉnh còn lại đúng bằng số đỉnh trừ 1
            dem += sum(chon[u - 1] and chon[v - 1] for u, v in canh) == len(mo) - 1
    return dem % 1000000007


bai('dh21k11-b', 5, 'Đếm trên cây, bù trừ', '''
Khu chợ có N quầy hàng, quầy i chỉ bán mặt hàng số C_i. Có N - 1 lối đi hai chiều, mỗi lối đi nối hai quầy, và giữa hai quầy bất kỳ luôn đi được tới nhau.
Người ta muốn tạm đóng một số quầy (có thể không đóng quầy nào). Đóng một quầy thì mọi lối đi nối với quầy đó cũng bị chặn. Các quầy còn mở phải thỏa hai điều kiện:
Giữa hai quầy còn mở bất kỳ vẫn đi được tới nhau.
Mỗi mặt hàng từ số 1 tới số K đều có ít nhất một quầy còn mở bán nó.
Hãy đếm số cách chọn các quầy để đóng.
Vào: dòng đầu là N và K; dòng hai gồm N số C_i; N - 1 dòng tiếp theo, mỗi dòng gồm hai quầy U_j và V_j có lối đi nối với nhau.
Ra: số dư khi chia số cách chọn cho 1000000007.
Giới hạn: 1 ≤ N ≤ 2000, 1 ≤ K ≤ 8, 1 ≤ C_i ≤ N, 1 ≤ U_j, V_j ≤ N.
''', '''
MOD = 1000000007
n, k = map(int, input().split())
c = list(map(int, input().split()))
ke = [[] for _ in range(n)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u - 1].append(v - 1)
    ke[v - 1].append(u - 1)

# Xếp các quầy theo thứ tự cha trước, con sau
cha = [-1] * n
thu_tu = [0]
for u in thu_tu:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            thu_tu.append(v)
con_truoc = [(v, cha[v]) for v in reversed(thu_tu[1:])]

kq = 0
for bo in range(1 << k):
    # Đếm các nhóm quầy liền nhau mà không quầy nào bán mặt hàng trong tập bo
    # dem[v]: số nhóm có quầy trên cùng là v
    dem = [0 if x <= k and bo >> (x - 1) & 1 else 1 for x in c]
    for v, u in con_truoc:
        dem[u] = dem[u] * (dem[v] + 1) % MOD
    if bin(bo).count('1') % 2:
        kq -= sum(dem)
    else:
        kq += sum(dem)
print(kq % MOD)
''', '''
Trước hết hãy đếm số nhóm quầy liền nhau khi bỏ qua điều kiện về mặt hàng. Chọn quầy 1 làm gốc, đặt dem[v] là số nhóm có quầy v nằm trên cùng. Với mỗi quầy con, có thể không lấy hoặc lấy một nhóm của nó, nên dem[v] là tích của các số (dem[con] + 1).
Muốn các nhóm không chứa một số mặt hàng nào đó thì cho dem của những quầy bán chúng bằng 0.
Để đếm các nhóm có đủ K mặt hàng, dùng cách bù trừ: lấy tất cả các nhóm, trừ các nhóm thiếu mặt hàng 1, trừ các nhóm thiếu mặt hàng 2, cộng lại các nhóm thiếu cả hai, và cứ thế.
Có 2 mũ K tập mặt hàng bị thiếu, mỗi tập đếm một lượt trên cây. Tập có số phần tử chẵn thì cộng, lẻ thì trừ.
''', ['5 2\n1 2 3 1 2\n1 2\n1 3\n3 4\n3 5', '3 3\n1 1 2\n1 2\n2 3'], _ki, _ki2,
    an=[('1 1\n1', 'Chỉ có một quầy.'), ('4 1\n1 1 1 1\n1 2\n2 3\n3 4', 'Các quầy nằm thành một hàng.'), ('5 1\n2 1 1 1 1\n1 2\n1 3\n1 4\n1 5', 'Quầy ở giữa nối với mọi quầy khác.')],
    lon=[(['2000 8\n', R(3, 2000, 1, 9), '\n', T(4, 2000, 0)], 'N và K lớn nhất.'), (['2000 8\n', R(5, 1999, 1, 8), ' 2000\n', T(6, 2000, 3)], 'Cây dài.'), (['2000 1\n', X(2000, '1', ' '), '\n', T(7, 2000, 1)], 'Các quầy nằm thành một hàng dài.')],
    ten={'U': '[x[0] for x in dong[2:]] or [1, 1]', 'V': '[x[1] for x in dong[2:]] or [1, 1]'})


def _np2(t):
    dau, s = t.split('\n')
    n, k = map(int, dau.split())
    return min(sum(a != b for a, b in zip(s, moi)) for moi in map(''.join, product('01', repeat=n)) if 1 + sum(a != b for a, b in zip(moi, moi[1:])) <= k)


bai('dh21k11-c', 5, 'Tham lam có sửa sai, hàng đợi ưu tiên', '''
Cho xâu S gồm N ký tự 0 và 1. Mỗi lần đảo là đổi một ký tự 0 thành 1 hoặc 1 thành 0.
Hãy đảo ít ký tự nhất để cắt được xâu mới thành không quá K đoạn liền nhau, mà mỗi đoạn chỉ gồm toàn ký tự giống nhau.
Vào: dòng đầu là N và K; dòng hai là xâu S.
Ra: số ký tự ít nhất cần đảo.
Giới hạn: 1 ≤ K ≤ N ≤ 10000.
''', '''
from heapq import heapify, heappop, heappush
from itertools import groupby

VO_CUNG = float('inf')

def chon(a, can):
    """Tổng nhỏ nhất khi chọn `can` số không kề nhau của a, không được lấy số đầu và số cuối."""
    n = len(a)
    if can > (n - 1) // 2:
        return VO_CUNG
    a = [VO_CUNG] + a[1:-1] + [VO_CUNG]
    trai = list(range(-1, n - 1))
    phai = list(range(1, n + 1))
    bo = [False] * n
    hang = [(x, i) for i, x in enumerate(a)]
    heapify(hang)
    tong = 0
    while can > 0:
        x, i = heappop(hang)
        if bo[i]:
            continue
        can -= 1
        tong += x
        # Gộp i với hai số bên cạnh. Sau này chọn lại số gộp nghĩa là bỏ i, lấy hai số bên cạnh
        l, r = trai[i], phai[i]
        bo[l] = bo[r] = True
        a[i] = a[l] + a[r] - x
        trai[i], phai[i] = trai[l], phai[r]
        if trai[i] >= 0:
            phai[trai[i]] = i
        if phai[i] < n:
            trai[phai[i]] = i
        heappush(hang, (a[i], i))
    return tong

n, k = map(int, input().split())
doan = [len(list(nhom)) for _, nhom in groupby(input())]
bot = len(doan) - k
if bot <= 0:
    print(0)
else:
    kq = VO_CUNG
    for dao_dau in (False, True):
        for dao_cuoi in (False, True):
            a, phi, can = doan[:], 0, bot
            # Đảo đoạn đầu hoặc đoạn cuối thì chỉ bớt được một đoạn
            if dao_dau:
                phi += a[0]
                a[:2] = [a[0] + a[1]]
                can -= 1
            if dao_cuoi and len(a) > 1:
                phi += a[-1]
                a[-2:] = [a[-1] + a[-2]]
                can -= 1
            kq = min(kq, phi + chon(a, (can + 1) // 2))
    print(kq)
''', '''
Cắt S thành các đoạn gồm những ký tự giống nhau đứng liền nhau. Muốn bớt số đoạn thì đảo hết cả một đoạn, khi đó nó nhập với hai đoạn bên cạnh.
Đảo một đoạn ở giữa thì bớt được hai đoạn. Đảo đoạn đầu hoặc đoạn cuối thì chỉ bớt được một đoạn. Hãy thử riêng bốn trường hợp: có hay không đảo đoạn đầu, có hay không đảo đoạn cuối.
Bài toán còn lại: chọn một số đoạn ở giữa, không có hai đoạn kề nhau, sao cho tổng độ dài nhỏ nhất.
Cứ lấy đoạn ngắn nhất thì có thể sai, vì hai đoạn bên cạnh cộng lại mới tốt hơn. Cách sửa: sau khi lấy đoạn dài x có hai bên dài l và r, thay cả ba bằng một đoạn dài l + r - x. Nếu sau này lấy đoạn mới đó thì coi như bỏ x và lấy l, r.
''', ['9 3\n001011001', '7 2\n1101000'], lambda r: f"{(n := r.randint(1, 9))} {r.randint(1, n)}\n{''.join(r.choice('01') for _ in range(n))}", _np2,
    an=[('1 1\n0', 'Chỉ có một ký tự.'), ('6 6\n010101', 'Không cần đảo ký tự nào.'), ('9 1\n000011111', 'Phải đưa về một đoạn.'), ('8 6\n01010101', 'Đảo một ký tự ở giữa hay hai ký tự ở hai đầu.')],
    lon=[(['10000 300\n', S(3, 10000, '01')], 'N lớn nhất.'), (['10000 10000\n', X(5000, '01')], 'K lớn nhất, không cần đảo.'), (['10000 1\n', S(5, 10000, '0001')], 'K nhỏ nhất.'), (['10000 1234\n', X(400, '0110001010110010111010011')], 'Nhiều đoạn dài ngắn xen kẽ.')])
