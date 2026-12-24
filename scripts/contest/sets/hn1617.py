"""HSG lớp 9 Hà Nội 2016-2017. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import B, G, R, S, W, X, bai, bo_de, dong, so

bo_de('hn1617', 'HSG lớp 9 Hà Nội 2016-2017', 'tinh', 2016, 150, [('Đếm số', 5), ('Siêu thị', 5), ('Biến đổi xâu ký tự', 5), ('Xây dựng đường băng', 5)])


# ---------------------------------------------------------------- Đếm số
bai('hn1617-a', 4, 'Sàng đếm ước', '''
Cho hai số N và K. Hãy đếm xem trong các số từ 1 tới N có bao nhiêu số có đúng K ước số dương. Ví dụ số 6 có đúng 4 ước là 1, 2, 3, 6.
Vào: một dòng gồm hai số N và K.
Ra: số lượng số có đúng K ước.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ K ≤ 200.
''', '''
def dem_uoc(n):
    """so_uoc[x]: số ước của x, với mọi x từ 1 tới n."""
    so_uoc = [0] * (n + 1)
    for d in range(1, n + 1):
        for x in range(d, n + 1, d):
            so_uoc[x] += 1
    return so_uoc


n, k = map(int, input().split())
print(dem_uoc(n)[1:].count(k))
''', '''
Đếm ước riêng cho từng số bằng cách chia thử thì mất rất nhiều phép chia khi N lớn.
Hãy làm ngược lại: thay vì hỏi số x có những ước nào, hãy hỏi số d là ước của những số nào. Đó là d, 2d, 3d và cứ thế.
Với mỗi d từ 1 tới N, đi qua mọi bội của d và cộng thêm 1 vào số ước của bội đó. Khi d càng lớn thì càng ít bội nên tổng số bước chỉ hơn một triệu.
Cuối cùng đếm xem có bao nhiêu số có số ước bằng K.
''', ['10 4', '7 2', '20 9'], lambda r: f'{r.randint(1, 60)} {r.randint(1, 8)}',
    lambda t: (nk := so(t)) and sum(sum(x % d == 0 for d in range(1, x + 1)) == nk[1] for x in range(1, nk[0] + 1)),
    an=[('1 1', 'Chỉ có số 1.')],
    lon=[('100000 2', 'Đếm các số nguyên tố.'), ('100000 128', 'Số có nhiều ước nhất.'), ('100000 200', 'Không số nào có nhiều ước như vậy.'), ('100000 12', 'N lớn nhất.')])


# ---------------------------------------------------------------- Siêu thị
def _st(r):
    n = r.randint(1, 7)
    return f"{n} {r.randint(2, 4)}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}"


def _st2(t):
    (n, k), a = dong(t)
    tra = [0]
    for m in range(1, 1 << n):
        lan, tot = m, 10 ** 15
        while lan:
            mon = [a[i] for i in range(n) if lan >> i & 1]
            tot = min(tot, tra[m ^ lan] + sum(mon) - (min(mon) if len(mon) >= k else 0)) if m ^ lan < m else tot
            lan = (lan - 1) & m
        tra.append(tot)
    return tra[-1]


bai('hn1617-b', 4, 'Sắp xếp và tham lam', '''
Siêu thị có chương trình khuyến mãi: trong một lần thanh toán có từ K món hàng trở lên thì món rẻ nhất của lần đó được miễn phí.
Cô Mai cần mua N món hàng, món thứ i có giá A_i đồng. Cô được chia các món thành nhiều lần thanh toán tùy ý.
Tính số tiền ít nhất cô Mai phải trả để mua đủ N món.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: số tiền ít nhất.
Giới hạn: 1 ≤ N ≤ 10^5, 2 ≤ K ≤ 10^5, 1 ≤ A_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
a = sorted(map(int, input().split()), reverse=True)
mien_phi = sum(a[k - 1::k])
print(sum(a) - mien_phi)
''', '''
Trong một lần thanh toán có nhiều hơn K món thì phần dư ra không được lợi gì thêm. Vì vậy chỉ nên chia thành các lần có đúng K món, phần còn lại thanh toán riêng.
Món được miễn phí là món rẻ nhất trong nhóm. Muốn món miễn phí càng đắt càng tốt thì các món đi cùng nó phải đắt hơn hoặc bằng nó.
Sắp xếp giá giảm dần, K món đắt nhất vào một nhóm, K món tiếp theo vào nhóm sau, và cứ thế.
Khi đó các món được miễn phí đứng ở vị trí K, 2K, 3K... trong danh sách đã sắp xếp. Đáp án là tổng giá trừ đi giá các món này.
''', ['5 2\n10 3 8 5 6', '3 4\n5 5 5'], _st, _st2,
    an=[('1 2\n1', 'Chỉ mua một món.'), ('4 4\n7 1 1000000000 3', 'Vừa đủ một lần thanh toán có khuyến mãi.')],
    lon=[(['100000 3\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất.'), (['100000 100000\n', R(4, 100000, 500, 1000000000)], 'Chỉ được miễn phí một món.')])


# ---------------------------------------------------------------- Biến đổi xâu ký tự
def _bd(r):
    n, dai = r.randint(1, 3), r.randint(1, 3)
    abc = r.choice(['ab', 'abc'])
    return '\n'.join([f'{n} {dai}', *(''.join(r.choice(abc) for _ in range(dai)) for _ in range(n + 1))])


def _bd2(t):
    _, *xau, dich = t.strip().split('\n')
    lop, da, buoc = {tuple(xau)}, set(), 0
    while lop:
        if any(dich in x for x in lop):
            return buoc
        da |= lop
        moi = set()
        for x in lop:
            for i in range(len(x)):
                for j in range(i):
                    for k in range(len(dich)):
                        y = [list(s) for s in x]
                        y[i][k], y[j][k] = y[j][k], y[i][k]
                        moi.add(tuple(map(''.join, y)))
        lop = moi - da
        buoc += 1
    return -1


bai('hn1617-c', 5, 'So sánh từng cột ký tự', '''
Có N chuỗi, mỗi chuỗi gồm L chữ cái thường. Mỗi phép biến đổi chọn hai chuỗi và một vị trí k, rồi đổi chỗ ký tự thứ k của hai chuỗi đó cho nhau.
Cho thêm chuỗi mẫu S cũng gồm L chữ cái. Cần dùng ít nhất bao nhiêu phép biến đổi để có một chuỗi trong N chuỗi giống hệt S?
Nếu không thể làm được thì in -1.
Vào: dòng đầu là N và L; N dòng tiếp theo, mỗi dòng là một chuỗi; dòng cuối là chuỗi S.
Ra: số phép biến đổi ít nhất, hoặc -1.
Giới hạn: 1 ≤ N, L ≤ 300.
''', '''
import sys

doc = sys.stdin.readline
n, l = map(int, doc().split())
xau = [doc().strip() for _ in range(n)]
s = doc().strip()
lam_duoc = True
for k in range(l):
    if s[k] not in [x[k] for x in xau]:
        lam_duoc = False
if lam_duoc:
    # Chuỗi đã giống mẫu nhiều nhất thì cần ít phép nhất
    giong = max(sum(a == b for a, b in zip(x, s)) for x in xau)
    print(l - giong)
else:
    print(-1)
''', '''
Phép biến đổi chỉ đổi chỗ các ký tự cùng một vị trí k, nên các ký tự ở cột k không bao giờ sang cột khác.
Vì vậy, muốn có S thì với mỗi vị trí k, phải có ít nhất một chuỗi có ký tự thứ k bằng ký tự thứ k của S. Thiếu ở một cột nào đó thì không làm được.
Khi đã làm được, chọn một chuỗi để biến thành S. Mỗi vị trí đang khác S cần đúng một phép: đổi với chuỗi có ký tự đúng ở cột đó.
Vậy nên chọn chuỗi đang giống S ở nhiều vị trí nhất. Đáp án là L trừ đi số vị trí giống nhau.
''', ['3 4\nabca\nbbcd\ncacb\nabcd', '2 2\nab\ncd\nxb'], _bd, _bd2,
    an=[('1 1\na\na', 'Đã có sẵn chuỗi giống mẫu.'), ('1 3\nabc\nabd', 'Chỉ có một chuỗi nên không đổi được.')],
    lon=[(['300 300\n', G(3, 300, 300, 'abcdefgh'), '\n', S(4, 300, 'abcdefgh')], 'Nhiều chuỗi nhất, chuỗi dài nhất.'), (['300 300\n', X(299, 'a' * 300, '\n'), '\n', 'b' * 300, '\n', W(5, 300, 'a|b', '')], 'Hầu hết các chuỗi giống nhau.')])


# ---------------------------------------------------------------- Xây dựng đường băng
def _db(r):
    m, n = r.randint(1, 5), r.randint(1, 5)
    rong = r.randint(1, 3)
    return '\n'.join([f'{m} {n} {rong + r.randint(0, 3)} {rong} {r.randint(1, 6)}', *(' '.join(str(r.randint(1, 6)) for _ in range(n)) for _ in range(m))])


def _db3(t):
    (m, n, d, r, h), *a = dong(t)
    gia = [sum(abs(x - h) for hang in a[i:p] for x in hang[j:q]) for i in range(m) for j in range(n) for p in range(i + 1, m + 1) for q in range(j + 1, n + 1)
           if max(p - i, q - j) >= d and min(p - i, q - j) >= r]
    return min(gia, default=-1)


bai('hn1617-d', 5, 'Tổng cộng dồn hai chiều', '''
Bản đồ một hòn đảo là bảng gồm M hàng và N cột, ô ở hàng i, cột j có độ cao A_ij. Người ta muốn xây một đường băng hình chữ nhật gồm các ô nguyên vẹn, dài ít nhất D ô và rộng ít nhất R ô, nằm ngang hoặc nằm dọc trên bản đồ.
Mọi ô của đường băng phải có độ cao đúng bằng H. Muốn đưa ô có độ cao A_ij về độ cao H thì tốn |A_ij - H| đồng.
Tính chi phí ít nhất để xây đường băng. Nếu hòn đảo không đủ chỗ thì in -1.
Vào: dòng đầu là M, N, D, R, H; M dòng tiếp theo, mỗi dòng gồm N số A_ij.
Ra: chi phí ít nhất, hoặc -1.
Giới hạn: 1 ≤ M, N ≤ 250, 1 ≤ R ≤ D ≤ 250, 1 ≤ H ≤ 10^9, 1 ≤ A_ij ≤ 10^9.
''', '''
import sys


def re_nhat(cao, rong):
    """Chi phí ít nhất của hình chữ nhật gồm cao hàng và rong cột, None nếu không đủ chỗ."""
    tot = None
    for i in range(cao, m + 1):
        tren, duoi = cong[i - cao], cong[i]
        for j in range(rong, n + 1):
            gia = duoi[j] - tren[j] - duoi[j - rong] + tren[j - rong]
            if tot is None or gia < tot:
                tot = gia
    return tot


doc = sys.stdin.readline
m, n, d, r, h = map(int, doc().split())
# cong[i][j]: tổng chi phí của các ô thuộc i hàng đầu và j cột đầu
cong = [[0] * (n + 1)]
for _ in range(m):
    tren = cong[-1]
    hang = [0]
    tong = 0
    for x, t in zip(map(int, doc().split()), tren[1:]):
        tong += abs(x - h)
        hang.append(tong + t)
    cong.append(hang)
cach = [x for x in (re_nhat(d, r), re_nhat(r, d)) if x is not None]
print(min(cach) if cach else -1)
''', '''
Chi phí của mỗi ô không bao giờ nhỏ hơn 0, nên đường băng lớn hơn mức cần thiết chỉ tốn thêm tiền. Vì vậy chỉ cần xét hai kích thước: D hàng và R cột, hoặc R hàng và D cột.
Thay mỗi ô bằng chi phí san ô đó. Bài toán trở thành tìm hình chữ nhật có kích thước cho trước và có tổng nhỏ nhất.
Cộng lại từng ô của mỗi hình chữ nhật thì quá chậm. Hãy lập bảng tổng cộng dồn: C(i, j) là tổng của các ô thuộc i hàng đầu và j cột đầu.
Tổng của một hình chữ nhật bất kỳ tính được từ bốn giá trị của bảng này. Lấy phần lớn trừ đi phần phía trên và phần bên trái, rồi cộng lại phần góc đã bị trừ hai lần.
''', ['3 4 3 1 5\n5 9 5 5\n2 6 5 4\n8 5 5 7', '2 2 3 1 4\n1 2\n3 4'], _db, _db3,
    an=[('1 1 1 1 1\n1000000000', 'Hòn đảo chỉ có một ô.'), ('3 1 3 1 2\n1\n2\n3', 'Đường băng phải nằm dọc.')],
    lon=[(['250 250 60 8 500000000\n', B(3, 250, 250, 1, 1000000000)], 'Bản đồ lớn nhất.'), (['250 250 250 250 1000000000\n', B(4, 250, 250, 1, 1000000000)], 'Đường băng là cả hòn đảo.'), (['249 249 250 1 7\n', B(5, 249, 249, 1, 100)], 'Hòn đảo thiếu đúng một ô.')],
    ten={'A': '[x for hang in dong[1:] for x in hang]'}, ngoai=('C',))
