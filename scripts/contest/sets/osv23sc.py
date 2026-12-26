"""Siêu cúp Olympic Tin học Sinh viên 2023. PyHero viết lại đề, lời giải và test. Bài 1 trong đề gốc là bài hỏi đáp với máy chấm, bài 3 được chấm theo độ tốt của cách phân công."""
from itertools import combinations

from kit import R, X, bai, dong


def _gia(loai, u):
    u /= 10
    return u if loai == 1 else u * u if loai == 3 else -(-u) ** (1 / 3) if u < 0 else u ** (1 / 3)


def _tb(loai, r, u, nho):
    """Tiền thưởng trung bình khi còn r ván và đang có u phần mười điểm, tính bằng cách chia đoạn 0..1 tại mốc hòa vốn."""
    if r == 0:
        return _gia(loai, u)
    if (r, u) not in nho:
        a, b, c = (_tb(loai, r - 1, u + x, nho) for x in (-1, 10, -10))
        moc = min(max((a - c) / (b - c), 0), 1) if abs(b - c) > 1e-12 else None
        if moc is None:
            kq = max(a, b)
        elif b > c:
            kq = moc * a + (1 - moc) * (c + moc * (b - c) + b) / 2
        else:
            kq = (1 - moc) * a + moc * (c + moc * (b - c) + c) / 2
        nho[r, u] = kq
    return nho[r, u]


def _hon(loai, r, s, p):
    """Chơi hơn bỏ bao nhiêu tiền thưởng trung bình."""
    a, b, c = (_tb(loai, r - 1, 10 * s + x, {}) for x in (-1, 10, -10))
    return (p * b + (100 - p) * c) / 100 - a


def _bv(r):
    ra = []
    while len(ra) < 4:
        x = r.randint(1, 3), r.randint(1, 6), r.randint(-10, 10), r.randint(0, 100)
        if abs(_hon(*x)) > 1e-3:
            ra.append(' '.join(map(str, x)))
    return '\n'.join(['4', *ra])


def _bv2(t):
    kq = []
    for x in dong(t)[1:]:
        hon = _hon(*x)
        assert abs(hon) > 1e-4, x
        kq.append(int(hon > 0))
    return kq


bai('osv23sc-a', 5, 'Quy hoạch động, giá trị trung bình', '''
Quang chơi một giải đấu gồm nhiều ván. Trước mỗi ván, máy báo khả năng thắng ván đó của Quang là P phần trăm. Quang được chọn chơi hoặc bỏ ván này. Bỏ thì mất 0.1 điểm. Chơi mà thắng thì được thêm 1 điểm, chơi mà thua thì mất 1 điểm.
Nếu hết giải Quang có U điểm thì số tiền thưởng tùy theo loại giải đấu:
Loại 1: tiền thưởng bằng U.
Loại 2: tiền thưởng bằng căn bậc ba của U. Căn bậc ba của số âm là số âm, ví dụ căn bậc ba của -8 là -2.
Loại 3: tiền thưởng bằng U x U.
Khả năng thắng của mỗi ván là một số ngẫu nhiên, mọi giá trị từ 0 đến 100 phần trăm (kể cả số lẻ) dễ xuất hiện như nhau. Quang không biết trước khả năng thắng của các ván sau.
Trong đề gốc, thí sinh chơi trực tiếp với máy chấm. Bản này cho Q tình huống, hãy cho biết Quang nên chơi hay nên bỏ ván sắp tới để tiền thưởng trung bình là lớn nhất, biết rằng ở các ván sau Quang cũng luôn chọn tốt nhất.
Vào: dòng đầu là số Q; Q dòng tiếp theo, mỗi dòng gồm bốn số nguyên F, R, S và P: loại giải đấu, số ván còn lại kể cả ván sắp tới, số điểm đang có, khả năng thắng ván sắp tới.
Ra: gồm Q dòng, mỗi dòng ghi 1 nếu nên chơi, ghi 0 nếu nên bỏ. Dữ liệu bảo đảm hai lựa chọn hơn kém nhau rõ ràng.
Giới hạn: 1 ≤ Q ≤ 20, 1 ≤ F ≤ 3, 1 ≤ R ≤ 20, -10 ≤ S ≤ 10, 0 ≤ P ≤ 100.
''', '''
from functools import lru_cache

def tien_thuong(loai, u):
    if loai == 1:
        return u
    if loai == 2:
        return u ** (1 / 3) if u >= 0 else -(-u) ** (1 / 3)
    return u * u

@lru_cache(None)
def ba_ket_cuc(loai, con, diem):
    """Tiền thưởng trung bình sau khi bỏ, thắng, thua một ván mà vẫn còn con ván nữa. Điểm tính theo phần mười."""
    return [trung_binh(loai, con, diem + x) for x in (-1, 10, -10)]

@lru_cache(None)
def trung_binh(loai, con, diem):
    """Tiền thưởng trung bình khi còn con ván mà chưa biết khả năng thắng của ván nào."""
    if con == 0:
        return tien_thuong(loai, diem / 10)
    bo, thang, thua = ba_ket_cuc(loai, con - 1, diem)
    # Trong hai kết cục thắng và thua, luôn có ít nhất một cái tốt hơn bỏ
    cao, thap = max(thang, thua), min(thang, thua)
    if thap > bo:
        return (cao + thap) / 2
    # Chỉ chơi khi khả năng thắng vượt qua mốc hòa vốn
    return bo + (cao - bo) ** 2 / (cao - thap) / 2

q = int(input())
for _ in range(q):
    loai, con, diem, p = map(int, input().split())
    bo, thang, thua = ba_ket_cuc(loai, con - 1, 10 * diem)
    print(int(p * thang + (100 - p) * thua > 100 * bo))
''', '''
Với ván sắp tới, tính ba số: tiền thưởng trung bình nếu bỏ, nếu thắng và nếu thua. Chơi thì trung bình được P phần của số khi thắng cộng với phần còn lại của số khi thua. Số này lớn hơn số khi bỏ thì nên chơi.
Để có ba số đó, cần biết tiền thưởng trung bình khi còn ít hơn một ván. Cứ thế lùi dần cho tới khi không còn ván nào, lúc đó tiền thưởng tính thẳng từ số điểm.
Ở các ván sau chưa biết khả năng thắng. Khi khả năng thắng đi từ 0 tới 100 phần trăm, tiền thưởng trung bình nếu chơi thay đổi đều từ số khi thua tới số khi thắng. Quang chỉ chơi ở phần cao hơn số khi bỏ.
Phần cao hơn này là một hình tam giác nên tính diện tích là ra số tiền hơn được. Nếu cả thắng và thua đều hơn bỏ thì luôn chơi. Điểm số chỉ nhận ít giá trị nên hãy nhớ lại các kết quả đã tính, và tính điểm theo phần mười để dùng số nguyên.
''', ['4\n1 1 0 60\n1 3 5 40\n3 1 -2 10\n2 1 0 40', '3\n2 2 1 50\n3 4 0 45\n2 5 -1 48'], _bv, _bv2,
    an=[('1\n1 1 0 0', 'Chắc chắn thua thì nên bỏ.'), ('2\n1 2 -10 100\n3 2 -10 100', 'Chắc chắn thắng, nhưng ở loại 3 điểm âm càng nhiều càng tốt.'), ('4\n1 5 3 44\n1 5 3 46\n1 1 -4 44\n1 1 -4 46', 'Ở loại 1 chỉ cần so với mốc 45 phần trăm.')],
    lon=[(['20\n', '\n'.join(f'{i % 3 + 1} 20 {i * 7 % 21 - 10} {[30, 47, 44, 52, 61, 39, 49][i % 7]}' for i in range(20))], 'Q và R lớn nhất.'), (['20\n', '\n'.join(f'3 {20 - i % 3} {i % 5 - 2} {i * 5}' for i in range(20))], 'Tiền thưởng loại 3, số điểm gần 0.'), (['20\n', '\n'.join(f'2 {20 - i % 2} {i % 5 - 2} {i * 3 + 19}' for i in range(20))], 'Tiền thưởng loại 2, số điểm gần 0.')],
    ten={'F': '[x[0] for x in dong[1:]]', 'R': '[x[1] for x in dong[1:]]', 'S': '[x[2] for x in dong[1:]]', 'P': '[x[3] for x in dong[1:]]'}, ngoai=('U',))


def _hv(r):
    n, q = r.randint(1, 6), r.randint(1, 9)
    ra = [f'{n} {q}', ' '.join(str(r.randint(0, 9)) for _ in range(n)), ' '.join(map(str, r.sample(range(1, n + 1), n)))]
    for i in range(1, q + 1):
        k = 2 if i == q else r.randint(1, 4)
        x, y = r.randint(1, n), r.randint(1, n)
        ra.append(f'1 {min(x, y)} {max(x, y)} {r.randint(0, 9)}' if k == 1 else f'2 {min(x, y)} {max(x, y)}' if k == 2 else f'3 {x} {y}' if k == 3 else f'4 {r.randint(1, i)}')
    return '\n'.join(ra)


def _hv2(t):
    (n, _), a0, p0, *viec = dong(t)

    def luc(i):
        """Làm lại từ đầu để có A và P ngay trước thao tác i (đánh số từ 0)."""
        a, p, j = a0[:], p0[:], 0
        # Chỉ giữ những thao tác còn hiệu lực
        con = []
        for j in range(i):
            if viec[j][0] == 4:
                con = giu[viec[j][1] - 1][:]
            elif viec[j][0] != 2:
                con.append(j)
        for j in con:
            k, x, y, *v = viec[j]
            if k == 1:
                for u in range(x, y + 1):
                    a[p[u - 1] - 1] += v[0]
            else:
                p[x - 1], p[y - 1] = p[y - 1], p[x - 1]
        return a, con
    giu, kq = [], []
    for i, x in enumerate(viec):
        a, con = luc(i)
        giu.append(con)
        if x[0] == 2:
            kq.append(sum(a[x[1] - 1:x[2]]))
    return kq


bai('osv23sc-b', 4, 'Mô phỏng, lưu lại trạng thái', '''
Cho dãy A gồm N số và dãy P là một cách sắp xếp lại các số từ 1 đến N. Có Q thao tác, đánh số từ 1 đến Q, thuộc bốn loại:
1 L R V: với mọi i từ L đến R, cộng thêm V vào phần tử thứ P_i của dãy A.
2 L R: tính tổng các phần tử từ thứ L đến thứ R của dãy A.
3 X Y: đổi chỗ P_X và P_Y.
4 T: đưa cả hai dãy A và P trở lại như lúc ngay trước khi làm thao tác thứ T. Thao tác thứ T đã được làm rồi, hoặc chính là thao tác này.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; dòng ba gồm N số P_i; Q dòng tiếp theo, mỗi dòng là một thao tác.
Ra: với mỗi thao tác loại 2, in tổng trên một dòng. Có ít nhất một thao tác loại 2.
Giới hạn: 1 ≤ N, Q ≤ 1000, 0 ≤ A_i ≤ 10^9, 1 ≤ L ≤ R ≤ N, 0 ≤ V ≤ 100000, 1 ≤ X, Y ≤ N.
''', '''
n, q = map(int, input().split())
a = list(map(int, input().split()))
p = list(map(int, input().split()))
# da_luu[i]: hai dãy ngay trước thao tác thứ i, đánh số từ 0
da_luu = []

for _ in range(q):
    da_luu.append((a[:], p[:]))
    loai, *so = map(int, input().split())
    if loai == 1:
        l, r, v = so
        for i in p[l - 1:r]:
            a[i - 1] += v
    elif loai == 2:
        l, r = so
        print(sum(a[l - 1:r]))
    elif loai == 3:
        x, y = so
        p[x - 1], p[y - 1] = p[y - 1], p[x - 1]
    else:
        # Chép ra dãy mới để các thao tác sau không làm hỏng bản đã lưu
        a, p = map(list, da_luu[so[0] - 1])
''', '''
Ba loại thao tác đầu chỉ cần làm đúng như đề. Chỉ có loại 4 cần biết hai dãy ở một thời điểm trong quá khứ.
Trước mỗi thao tác, hãy chép lại cả hai dãy và cất vào một danh sách. Thao tác loại 4 chỉ việc lấy ra bản đã cất.
Nhớ chép thành dãy mới bằng a[:] hoặc list(a). Nếu chỉ gán a = b thì cả hai tên cùng chỉ một dãy, sửa một bên là hỏng luôn bên kia.
Có không quá 1000 thao tác, mỗi thao tác chép hai dãy không quá 1000 số. Tổng cộng khoảng 2 triệu số nên vẫn đủ nhanh và đủ bộ nhớ.
''', ['4 7\n5 1 0 2\n3 1 4 2\n1 1 2 10\n2 1 3\n3 1 4\n1 1 1 7\n2 1 4\n4 3\n2 2 4', '3 4\n1 2 3\n1 2 3\n1 1 3 1\n4 1\n4 3\n2 1 3'], _hv, _hv2,
    an=[('1 1\n0\n1\n2 1 1', 'Chỉ có một phần tử và một thao tác.'), ('2 3\n4 6\n2 1\n3 1 1\n1 1 1 0\n2 1 2', 'Đổi chỗ với chính nó, cộng thêm 0.'), ('2 6\n1 1\n1 2\n1 1 2 5\n4 1\n1 1 1 3\n4 2\n4 5\n2 1 2', 'Đưa trở lại nhiều lần.')],
    lon=[(['1000 1000\n', R(3, 1000, 0, 1000000000), '\n', ' '.join(str(i * 7 % 1000 + 1) if i % 1000 else '1' for i in range(1000)), '\n', '\n'.join([f'1 {i % 400 + 1} {1000 - i % 300} {i * 100 % 100001}', f'3 {i + 1} {1000 - i}', f'1 1 1000 {i}', f'2 {i % 500 + 1} {1000 - i % 77}', f'4 {i - i % 9 + 1}'][i % 5] for i in range(1000))], 'N và Q lớn nhất.'), (['1000 1000\n', X(1000, '1000000000', ' '), '\n', ' '.join(map(str, range(1000, 0, -1))), '\n', X(899, '1 1 1000 100000', '\n'), '\n4 1\n', X(100, '2 1 1000', '\n')], 'Mọi số lớn nhất, làm rất nhiều lần cộng rồi đưa trở lại từ đầu.')],
    ten={'A': 'dong[1]', 'L': '[x[1] for x in dong[3:] if x[0] < 3]', 'R': '[x[2] for x in dong[3:] if x[0] < 3]', 'V': '[x[3] for x in dong[3:] if x[0] == 1]', 'X': '[x[1] for x in dong[3:] if x[0] == 3]', 'Y': '[x[2] for x in dong[3:] if x[0] == 3]'}, ngoai=('P', 'T'))


def _gh2(t):
    (n, k), c = dong(t)
    kq = []
    for cat in combinations(range(1, n), k - 1):
        moc = [0, *cat, n]
        tong = [sum(c[i:j]) for i, j in zip(moc, moc[1:])]
        kq.append(max(tong) - min(tong))
    return min(kq)


bai('osv23sc-c', 5, 'Hai con trỏ, tập các số viết bằng bit', '''
Có N khu dân cư nằm dọc theo một con đường, khu thứ i có C_i đơn hàng cần giao. Công ty có K nhân viên giao hàng. Mỗi khu do đúng một nhân viên phụ trách, mỗi nhân viên phụ trách ít nhất một khu, và các khu của một nhân viên phải nằm liền nhau.
Mỗi nhân viên giao hết đơn hàng trong các khu của mình. Hãy phân công sao cho số đơn hàng của người giao nhiều nhất và của người giao ít nhất chênh lệch nhau ít nhất có thể.
Trong đề gốc, các khu nối với nhau thành một mạng lưới bất kỳ và bài nộp được chấm theo độ tốt của cách phân công. Bản này chỉ xét các khu nằm trên một con đường và cần in ra độ chênh lệch nhỏ nhất.
Vào: dòng đầu là N và K; dòng hai gồm N số C_i theo thứ tự dọc con đường.
Ra: độ chênh lệch nhỏ nhất.
Giới hạn: 1 ≤ K ≤ N ≤ 40, 0 ≤ C_i ≤ 10000.
''', '''
from itertools import accumulate

n, k = map(int, input().split())
tong = [0, *accumulate(map(int, input().split()))]

def chia_duoc(thap, cao):
    """Có chia được thành K phần mà mỗi phần có từ thap tới cao đơn hàng không."""
    # Bit thứ j của so_phan[i] bằng 1 nếu i khu đầu tiên chia được thành j phần
    so_phan = [1] + [0] * n
    for i in range(1, n + 1):
        for j in range(i):
            if thap <= tong[i] - tong[j] <= cao:
                so_phan[i] |= so_phan[j] << 1
    return so_phan[n] >> k & 1

# Số đơn hàng của một người chỉ có thể là một trong các số này
muc = sorted({tong[i] - tong[j] for i in range(1, n + 1) for j in range(i)})
kq = muc[-1] - muc[0]
cao = 0
for thap in muc:
    while cao < len(muc) and not chia_duoc(thap, muc[cao]):
        cao += 1
    if cao == len(muc):
        break
    kq = min(kq, muc[cao] - thap)
print(kq)
''', '''
Giả sử biết trước người giao ít nhất phải giao ít nhất A đơn, người giao nhiều nhất giao không quá B đơn. Hãy tìm cách kiểm tra xem có phân công được như vậy không.
Đi dọc con đường, với mỗi i ghi lại các số j sao cho i khu đầu tiên chia được thành j phần hợp lệ. Có thể ghi cả tập các số j vào một số nguyên: bit thứ j bằng 1 nghĩa là chia được. Thêm một phần thì dời các bit sang trái một vị trí.
Số đơn hàng của một nhân viên luôn là tổng của một đoạn khu liền nhau nên A và B chỉ cần chọn trong các tổng này, có không quá 820 số.
Khi A tăng thì B nhỏ nhất thỏa điều kiện không thể giảm. Vì vậy cho A tăng dần và chỉ đẩy B lên, không bao giờ kéo B lùi lại. Cách này gọi là hai con trỏ.
''', ['6 3\n4 1 7 2 3 5', '4 4\n6 6 1 6'], lambda r: f"{(n := r.randint(1, 8))} {r.randint(1, n)}\n{' '.join(str(r.randint(0, 9)) for _ in range(n))}", _gh2,
    an=[('1 1\n0', 'Chỉ có một khu, không có đơn hàng nào.'), ('5 2\n0 0 0 0 0', 'Mọi khu đều không có đơn hàng.'), ('5 1\n3 1 4 1 5', 'Chỉ có một nhân viên.')],
    lon=[(['40 9\n', R(3, 40, 0, 10000)], 'N lớn nhất.'), (['40 40\n', R(4, 38, 0, 10000), ' 0 10000'], 'Mỗi nhân viên phụ trách đúng một khu.'), (['40 8\n', X(40, '10000', ' ')], 'Các khu có số đơn hàng bằng nhau.')],
    ten={'C': 'dong[1]'})
