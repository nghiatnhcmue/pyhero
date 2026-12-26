"""Duyên Hải 2021, khối 10. PyHero viết lại đề, lời giải và test."""
from itertools import permutations, product

from kit import L, P, R, X, bai, dong


def _nt(x):
    return x > 1 and all(x % i for i in range(2, x))


def _bd2(t):
    (n,), a = dong(t)
    return max(sum(a[i - 1:j]) for i in range(1, n + 1) for j in range(i, n + 1) if _nt(i) and _nt(j))


bai('dh21k10-a', 4, 'Tổng tiền tố, số nguyên tố', '''
Cho dãy số nguyên A_1, A_2, ..., A_N. Đoạn từ vị trí L tới vị trí R gọi là đoạn đẹp nếu cả hai số L và R đều là số nguyên tố. L có thể bằng R.
Hãy tìm tổng lớn nhất của các số trong một đoạn đẹp.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: tổng lớn nhất.
Giới hạn: 2 ≤ N ≤ 100000, |A_i| ≤ 10^6.
''', '''
n = int(input())
a = list(map(int, input().split()))
# la_nt[i] = 1 khi i là số nguyên tố
la_nt = bytearray([1]) * (n + 1)
la_nt[0] = la_nt[1] = 0
for i in range(2, int(n ** 0.5) + 1):
    la_nt[i * i::i] = bytes(len(range(i * i, n + 1, i)))

lon_nhat = float('-inf')
# truoc: tổng các số đứng trước vị trí đang xét, be_nhat: giá trị nhỏ nhất của truoc tại các vị trí nguyên tố
truoc = 0
be_nhat = float('inf')
for i, x in enumerate(a, 1):
    if la_nt[i]:
        be_nhat = min(be_nhat, truoc)
        lon_nhat = max(lon_nhat, truoc + x - be_nhat)
    truoc += x
print(lon_nhat)
''', '''
Đề hỏi vị trí L và R là số nguyên tố, không phải giá trị của các số trong dãy. Trước hết dùng sàng để biết vị trí nào là số nguyên tố.
Tổng của đoạn từ L tới R bằng tổng R số đầu trừ đi tổng L - 1 số đầu.
Đi qua dãy từ trái sang phải. Tại mỗi vị trí nguyên tố R, cần tìm vị trí nguyên tố L không vượt quá R có tổng L - 1 số đầu là nhỏ nhất.
Chỉ cần giữ một biến nhớ giá trị nhỏ nhất đó và cập nhật dần, nên cả bài chỉ đi qua dãy một lần.
''', ['7\n4 3 -5 9 2 8 6', '3\n5 -4 -7'], lambda r: f"{(n := r.randint(2, 12))}\n{' '.join(str(r.randint(-9, 9)) for _ in range(n))}", _bd2,
    an=[('2\n100 -3', 'Chỉ có vị trí 2 là số nguyên tố.'), ('4\n9 -1 -2 9', 'Mọi đoạn đẹp đều có tổng âm.'), ('5\n0 6 -9 -9 5', 'Nên lấy đoạn chỉ có một số.')],
    lon=[(['100000\n', R(3, 100000, -1000000, 1000000)], 'N lớn nhất.'), (['100000\n', X(100000, '1000000', ' ')], 'Mọi số đều lớn nhất.'), (['100000\n', X(100000, '-1000000', ' ')], 'Mọi số đều nhỏ nhất.')], ngoai=('L', 'R'))


def _xh2(t):
    (n,), p, a = dong(t)
    hang = [set() for _ in range(n)]
    for s in permutations(range(1, n + 1)):
        muc = [2 ** x + 2 ** y + 2 ** z for x, y, z in zip(p, a, s)]
        for i in range(n):
            hang[i].add(1 + sum(m < muc[i] for m in muc))
    return [(min(h), max(h)) for h in hang]


bai('dh21k10-b', 5, 'Tham lam ghép cặp', '''
Có N bạn thi ba môn. Ở mỗi môn, các bạn được xếp hạng từ 1 đến N và không có hai bạn cùng hạng.
Bạn thứ i đứng hạng P_i ở môn một, hạng A_i ở môn hai và hạng S_i ở môn ba. Chỉ số của bạn ấy là 2^P_i + 2^A_i + 2^S_i, càng nhỏ càng tốt. Thứ hạng chung cuộc của một bạn bằng số bạn có chỉ số nhỏ hơn bạn ấy cộng thêm 1.
Kết quả hai môn đầu đã có, môn thứ ba chưa thi. Với mỗi bạn, hãy tìm thứ hạng chung cuộc tốt nhất và kém nhất có thể xảy ra.
Vào: dòng đầu là số N; dòng hai gồm N số P_i; dòng ba gồm N số A_i.
Ra: gồm N dòng, mỗi dòng gồm thứ hạng tốt nhất và thứ hạng kém nhất của một bạn.
Giới hạn: 1 ≤ N ≤ 300. Các số P_i đôi một khác nhau, các số A_i đôi một khác nhau, 1 ≤ P_i, A_i ≤ N.
''', '''
n = int(input())
p = list(map(int, input().split()))
a = list(map(int, input().split()))
tong = [2 ** x + 2 ** y for x, y in zip(p, a)]

for i in range(n):
    nguoi_khac = tong[:i] + tong[i + 1:]

    # Tốt nhất: bạn i đứng thứ 1 môn ba. can: hạng nhỏ nhất để người khác có chỉ số không nhỏ hơn bạn i
    moc = tong[i] + 2
    can = sorted((moc - t - 1).bit_length() if t < moc else 1 for t in nguoi_khac)
    hang = 1
    khong_hon = 0
    for c in can:
        hang = max(hang + 1, c)
        if hang > n:
            break
        khong_hon += 1

    # Kém nhất: bạn i đứng cuối môn ba. cho_phep: hạng lớn nhất để người khác có chỉ số nhỏ hơn bạn i
    moc = tong[i] + 2 ** n
    cho_phep = sorted((moc - t - 1).bit_length() - 1 if t < moc else 0 for t in nguoi_khac)
    hon = 0
    for c in cho_phep:
        if c > hon:
            hon += 1
    print(n - khong_hon, hon + 1)
''', '''
Muốn hạng tốt nhất thì bạn i phải đứng thứ 1 ở môn ba. Muốn hạng kém nhất thì bạn i phải đứng cuối môn ba. Các bạn khác chia nhau những hạng còn lại.
Trường hợp tốt nhất: với mỗi bạn khác, tính hạng môn ba nhỏ nhất đủ làm chỉ số của bạn đó không nhỏ hơn chỉ số của i. Trường hợp kém nhất: tính hạng lớn nhất mà chỉ số của bạn đó vẫn nhỏ hơn.
Sau đó cần chia các hạng khác nhau cho nhiều bạn thỏa điều kiện nhất. Xếp các yêu cầu tăng dần rồi lần lượt cho mỗi bạn hạng nhỏ nhất còn dùng được.
Chỉ số có thể lên tới 2 mũ 300, nhưng số nguyên trong Python không giới hạn độ dài. Hàm bit_length cho biết ngay một số nằm giữa hai lũy thừa nào của 2.
''', ['4\n2 1 4 3\n1 3 2 4', '3\n3 1 2\n3 2 1'], lambda r: (lambda n: f"{n}\n{' '.join(map(str, r.sample(range(1, n + 1), n)))}\n{' '.join(map(str, r.sample(range(1, n + 1), n)))}")(r.randint(1, 6)), _xh2,
    an=[('1\n1\n1', 'Chỉ có một bạn.'), ('5\n1 2 3 4 5\n1 2 3 4 5', 'Hai môn đầu xếp hạng giống nhau.'), ('5\n1 2 3 4 5\n5 4 3 2 1', 'Hai môn đầu xếp hạng ngược nhau.')],
    lon=[(['300\n', P(3, 300), '\n', P(4, 300)], 'N lớn nhất.'), (['300\n', ' '.join(map(str, range(1, 301))), '\n', ' '.join(map(str, range(300, 0, -1)))], 'Hai môn đầu xếp hạng ngược nhau.')], ngoai=('S',))


def _mh2(t):
    (n,), *gia = dong(t)
    kq = []
    for chon in product(range(3), repeat=n):
        dem, tien = [0, 0, 0], 0
        for g, c in zip(gia, chon):
            tien += g[c] - (dem[c] if c else 0)
            dem[c] += 1
        kq.append(tien)
    return min(kq)


bai('dh21k10-c', 5, 'Tham lam, quy hoạch động', '''
Hồng cần mua N món hàng. Mỗi món mua ở một trong ba siêu thị A, B, C. Món thứ i có giá X_i ở siêu thị A, Y_i ở siêu thị B và Z_i ở siêu thị C.
Siêu thị B và siêu thị C đều có giảm giá cho khách quen: nếu Hồng đã mua k món ở siêu thị đó thì món tiếp theo mua ở đây được giảm k đồng. Hai siêu thị tính riêng. Siêu thị A không giảm giá.
Hãy tính số tiền ít nhất để mua đủ N món.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm X_i, Y_i và Z_i.
Ra: số tiền ít nhất.
Giới hạn: 1 ≤ N ≤ 1000, N ≤ X_i, Y_i, Z_i ≤ 10^9.
''', '''
from bisect import insort
from itertools import accumulate, count
from operator import sub

def it_nhat(ds):
    """ds gồm các cặp (giá ở A, giá ở siêu thị có giảm). Phần tử thứ t của kết quả: tiền ít nhất để mua t món đầu."""
    kq = [0]
    tien_a = 0
    chenh = []
    for gia_a, gia in ds:
        tien_a += gia_a
        insort(chenh, gia - gia_a)
        # Chuyển k món có chênh lệch nhỏ nhất sang siêu thị có giảm, được giảm thêm 0 + 1 + ... + (k - 1)
        kq.append(tien_a + min(0, min(accumulate(map(sub, chenh, count())))))
    return kq

n = int(input())
hang = [tuple(map(int, input().split())) for _ in range(n)]
# Món nào mua ở B có lợi hơn mua ở C thì đứng trước
hang.sort(key=lambda gia: gia[1] - gia[2])
dau = it_nhat([(x, y) for x, y, z in hang])
cuoi = it_nhat([(x, z) for x, y, z in reversed(hang)])
# t món đầu chỉ mua ở A hoặc B, các món sau chỉ mua ở A hoặc C
print(min(dau[t] + cuoi[n - t] for t in range(n + 1)))
''', '''
Tiền được giảm chỉ phụ thuộc số món mua ở mỗi siêu thị, không phụ thuộc món nào mua trước. Mua k món thì được giảm tổng cộng 0 + 1 + ... + (k - 1).
Xét những món mua ở B hoặc C. Món có hiệu giá B trừ giá C nhỏ hơn thì nên mua ở B. Vì vậy hãy xếp các món theo hiệu này.
Sau khi xếp, có một điểm chia: các món đứng trước chỉ mua ở A hoặc B, các món đứng sau chỉ mua ở A hoặc C. Hai phần không ảnh hưởng tới nhau nên tính riêng rồi cộng lại.
Với một phần, giả sử mua hết ở A rồi chuyển k món có hiệu giá nhỏ nhất sang siêu thị có giảm. Giữ danh sách hiệu giá luôn xếp tăng dần để thử mọi k bằng tổng cộng dồn.
''', ['4\n6 7 9\n8 7 8\n5 9 6\n9 9 8', '3\n4 9 9\n4 9 9\n5 5 5'], lambda r: f"{(n := r.randint(1, 7))}\n" + '\n'.join(' '.join(str(r.randint(n, n + 6)) for _ in range(3)) for _ in range(n)), _mh2,
    an=[('1\n1 1 1', 'Chỉ có một món.'), ('5\n5 6 9\n5 6 9\n5 6 9\n5 6 9\n5 6 9', 'Mua hết ở B thì được giảm nhiều.'), ('2\n2 9 9\n2 9 9', 'Mua hết ở siêu thị A.')],
    lon=[(['1000\n', L(3, 1000, [1000, 1000000000], [1000, 1000000000], [1000, 1000000000])], 'N lớn nhất.'), (['1000\n', L(4, 1000, [100000, 100500], [100000, 100900], [100000, 100900])], 'Giá gần bằng nhau nên phải tính kỹ.'), (['1000\n', X(999, '1000 1000 1000', '\n'), '\n1000000000 1000000000 1000000000'], 'Có đủ giá nhỏ nhất và giá lớn nhất.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]', 'Z': '[x[2] for x in dong[1:]]'}, ngoai=('k',))
