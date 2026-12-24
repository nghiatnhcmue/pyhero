"""Tuyển sinh lớp 10 chuyên Tin, Phổ thông Năng khiếu TP. Hồ Chí Minh 2025. Tóm tắt đề: hackmd.io/2XJX0usxRr6wZGUKibubMQ."""
from itertools import combinations

from kit import R, S, W, X, bai, bo_de, dong

bo_de('ts10ptnk25', 'Vào lớp 10 chuyên Tin Phổ thông Năng khiếu 2025', 'khu-vuc', 2025, 150, [('Trực tuyến', 2.5), ('Chuyến xe điện', 2.5), ('Trò chơi xóa chữ', 2.5), ('Mua đồ vật', 2.5)])


def _tt(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(r.choice(['ONLINE', 'ONLINE', 'OFFLINE', 'IDLE']) for _ in range(n))}"


def _tt2(t):
    n, *a = t.split()
    return max(k for k in range(int(n) + 1) if ' '.join(['ONLINE'] * k) in ' '.join(a))


bai('ts10ptnk25-a', 4, 'Đếm đoạn liên tiếp dài nhất', '''
Một phần mềm ghi lại trạng thái của bạn Khoa sau mỗi phút. Có ba trạng thái: ONLINE là đang trực tuyến, OFFLINE là đã thoát, IDLE là đang treo máy.
Cho N trạng thái theo thứ tự thời gian. Hỏi Khoa trực tuyến lâu nhất trong bao nhiêu phút liên tiếp?
Vào: dòng đầu là N; dòng hai gồm N trạng thái, cách nhau bởi dấu cách.
Ra: số phút trực tuyến liên tiếp dài nhất, in 0 nếu Khoa không trực tuyến phút nào.
Giới hạn: 1 ≤ N ≤ 1440.
''', '''
n = int(input())
trang_thai = input().split()
dai = 0
hien_tai = 0
for t in trang_thai:
    if t == 'ONLINE':
        hien_tai += 1
        dai = max(dai, hien_tai)
    else:
        hien_tai = 0
print(dai)
''', '''
Đi qua từng trạng thái theo thứ tự, dùng một biến đếm số phút trực tuyến liên tiếp tính tới lúc này.
Gặp ONLINE thì tăng biến đếm. Gặp trạng thái khác thì chuỗi bị đứt, đưa biến đếm về 0.
Dùng thêm một biến nhớ giá trị lớn nhất mà biến đếm từng đạt được. Phải cập nhật ngay mỗi lần tăng, vì chuỗi dài nhất có thể nằm ở cuối dãy.
''', ['8\nONLINE ONLINE IDLE ONLINE ONLINE ONLINE OFFLINE ONLINE', '3\nIDLE OFFLINE IDLE'], _tt, _tt2,
    an=[('1\nONLINE', 'Chỉ có một phút.'), ('4\nOFFLINE ONLINE ONLINE ONLINE', 'Chuỗi dài nhất nằm ở cuối.')],
    lon=[(['1440\n', X(1440, 'ONLINE', ' ')], 'Trực tuyến cả ngày.'), (['1440\n', W(3, 1440, 'ONLINE|ONLINE|ONLINE|IDLE|OFFLINE')], 'N lớn nhất, trạng thái ngẫu nhiên.')],
    ten={'N': 'dong[0][0]'})


def _xd(r):
    d = r.randint(2, 30)
    n = r.randint(1, 7)
    return f"{n} {r.randint(1, 14)} {d}\n{' '.join(str(r.randint(1, d - 1)) for _ in range(n))}"


def _xd2(t):
    (_, p, d), a = dong(t)
    cho = [0, *sorted(a), d]
    f = [0]
    for i in range(1, len(cho)):
        f.append(min((f[j] + 1 for j in range(i) if cho[i] - cho[j] <= p), default=10 ** 9))
    return f[-1] - 1 if f[-1] < 10 ** 9 else -1


bai('ts10ptnk25-b', 5, 'Tham lam: đi xa nhất rồi mới sạc', '''
Một chiếc xe điện đi trên con đường thẳng từ vị trí 0 tới vị trí D. Pin đầy có P đơn vị điện, đi mỗi km tốn 1 đơn vị. Lúc xuất phát pin đang đầy.
Dọc đường có N trạm sạc, trạm thứ i ở vị trí A_i. Mỗi lần dừng sạc, pin lại đầy P đơn vị.
Hỏi cần dừng sạc ít nhất mấy lần để tới được vị trí D? Xe được phép tới nơi khi pin vừa hết. Nếu không thể tới thì in -1.
Vào: dòng đầu là N, P, D; dòng hai gồm N số A_i.
Ra: số lần sạc ít nhất, hoặc -1.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ P ≤ 10^9, 2 ≤ D ≤ 10^9, 1 ≤ A_i < D. Các trạm không xếp theo thứ tự.
''', '''
n, p, d = map(int, input().split())
a = sorted(map(int, input().split()))
dem = 0
# sac: nơi pin đầy lần gần nhất, truoc: trạm vừa đi qua
sac = truoc = 0
for x in [*a, d]:
    if x - sac > p:
        # Không tới được x nên phải sạc ở trạm vừa đi qua
        dem += 1
        sac = truoc
    if x - sac > p:
        dem = -1
        break
    truoc = x
print(dem)
''', '''
Sắp xếp các trạm theo vị trí tăng dần, coi đích D là điểm cuối cùng.
Muốn sạc ít lần thì đừng sạc sớm. Hãy đi xa nhất có thể, chỉ sạc ở trạm vừa đi qua khi thấy không đủ pin để tới điểm tiếp theo.
Vì sao cách này tốt nhất? Sạc ở trạm càng xa thì sau đó càng đi được xa hơn, nên không bao giờ thiệt so với sạc sớm.
Nếu đã sạc ở trạm vừa đi qua mà vẫn không tới được điểm tiếp theo thì không có cách nào, in -1.
''', ['5 10 25\n8 3 17 9 20', '2 5 20\n4 9', '1 9 9\n5'], _xd, _xd2,
    an=[('1 1 2\n1', 'Quãng đường ngắn nhất, phải sạc một lần.'), ('1 1 3\n1', 'Sạc rồi vẫn không tới được đích.'), ('3 4 12\n8 4 4', 'Hai trạm ở cùng một chỗ, tới trạm khi vừa hết pin.')],
    lon=[(['100000 20000 1000000000\n', R(3, 100000, 1, 999999999)], 'N lớn nhất, phải sạc nhiều lần.'), (['100000 1000000000 1000000000\n', R(4, 100000, 1, 999999999)], 'Pin đầy đủ đi tới đích.')])


def _xc2(t):
    s = t.strip()
    return next(k for k in range(len(s) + 1) if any(c == c[::-1] for c in combinations(s, len(s) - k)))


bai('ts10ptnk25-c', 5, 'Quy hoạch động trên đoạn của chuỗi', '''
Chuỗi đối xứng là chuỗi viết ngược lại vẫn được chính nó, ví dụ abba và cdc.
Cho chuỗi S gồm các chữ cái thường. Hãy xóa đi ít chữ cái nhất, ở những vị trí bất kỳ, để các chữ cái còn lại, giữ nguyên thứ tự, tạo thành một chuỗi đối xứng.
Vào: một dòng là S.
Ra: số chữ cái ít nhất phải xóa.
Giới hạn: S có từ 1 tới 900 ký tự.
''', '''
def doi_xung_dai_nhat(s):
    n = len(s)
    # duoi[j]: kết quả của đoạn từ vị trí i + 1 tới j, dong[j]: kết quả của đoạn từ i tới j
    duoi = [0] * n
    for i in range(n - 1, -1, -1):
        dong = [0] * n
        dong[i] = 1
        for j in range(i + 1, n):
            if s[i] == s[j]:
                dong[j] = duoi[j - 1] + 2
            else:
                dong[j] = max(duoi[j], dong[j - 1])
        duoi = dong
    return duoi[n - 1]


s = input()
print(len(s) - doi_xung_dai_nhat(s))
''', '''
Xóa ít nhất cũng có nghĩa là giữ lại nhiều nhất. Vậy hãy tìm chuỗi đối xứng dài nhất có thể giữ lại.
Gọi F(i, j) là số chữ cái giữ lại nhiều nhất khi chỉ xét đoạn từ vị trí i tới vị trí j.
Nếu hai chữ cái ở hai đầu giống nhau thì giữ cả hai, phần còn lại là đoạn ở giữa: F(i, j) = F(i + 1, j - 1) + 2.
Nếu khác nhau thì phải bỏ một trong hai đầu: lấy số lớn hơn trong F(i + 1, j) và F(i, j - 1).
Đoạn có một chữ cái thì F = 1. Tính các đoạn có i lớn trước, khi đó chỉ cần nhớ kết quả của hai dòng i và i + 1.
''', ['abcda', 'level', 'xyz'], lambda r: ''.join(r.choice('abc') for _ in range(r.randint(1, 10))), _xc2,
    an=[('a', 'Chỉ có một chữ cái.'), ('ab', 'Phải xóa một trong hai chữ.')],
    lon=[([S(3, 900, 'abcdefghijklmnopqrstuvwxyz')], 'S dài nhất.'), ([S(4, 900, 'ab')], 'Chỉ có hai loại chữ cái.'), ([X(450, 'xy')], 'Hai chữ cái lặp lại xen kẽ.')],
    ngoai=('F', 'i', 'j'))


def _mv(r):
    n = r.randint(1, 6)
    k = r.randint(0, 4) if n > 1 else 0
    return '\n'.join([f'{n} {k} {r.randint(1, 25)}', *(f'{r.randint(1, 9)} {r.randint(1, 9)}' for _ in range(n)), *(' '.join(map(str, r.sample(range(1, n + 1), 2))) for _ in range(k))])


def _mv2(t):
    (n, k, m), *d = dong(t)
    vat, can = d[:n], d[n:]
    return max(sum(vat[i - 1][0] for i in c) for so in range(n + 1) for c in combinations(range(1, n + 1), so)
               if sum(vat[i - 1][1] for i in c) <= m and all(b in c for a, b in can if a in c))


bai('ts10ptnk25-d', 5, 'Duyệt mọi tập con bằng số nhị phân', '''
Cửa hàng có N đồ vật, mỗi đồ vật chỉ có một cái. Đồ vật thứ i có giá trị V_i và giá tiền C_i. Bạn có M đồng.
Có K quy định, mỗi quy định gồm hai số A, B: nếu mua đồ vật A thì phải mua cả đồ vật B.
Hãy chọn mua một số đồ vật sao cho tổng tiền không quá M đồng, đúng mọi quy định, và tổng giá trị lớn nhất. Được phép không mua gì, khi đó tổng giá trị bằng 0.
Vào: dòng đầu là N, K, M; N dòng tiếp theo, mỗi dòng gồm hai số V_i C_i; K dòng cuối, mỗi dòng gồm hai số A B khác nhau.
Ra: tổng giá trị lớn nhất.
Giới hạn: 1 ≤ N ≤ 16, 0 ≤ K ≤ 40, 1 ≤ V_i, C_i, M ≤ 1000, 1 ≤ A, B ≤ N.
''', '''
def tot_nhat(vat, can, m):
    # Mỗi cách chọn là một số nhị phân: chữ số thứ i bằng 1 nếu mua đồ vật i
    gia_tri, tien, phai_co = [0], [0], [0]
    for (v, c), kem in zip(vat, can):
        # Các cách có thêm đồ vật này được tạo từ mọi cách chưa có nó
        gia_tri += [x + v for x in gia_tri]
        tien += [x + c for x in tien]
        phai_co += [x | kem for x in phai_co]
    return max(gia_tri[t] for t in range(len(tien)) if tien[t] <= m and phai_co[t] & ~t == 0)


n, k, m = map(int, input().split())
vat = [tuple(map(int, input().split())) for _ in range(n)]
can = [0] * n
for _ in range(k):
    a, b = map(int, input().split())
    can[a - 1] |= 1 << (b - 1)
print(tot_nhat(vat, can, m))
''', '''
Có nhiều nhất 16 đồ vật nên có nhiều nhất 65536 cách chọn. Thử hết mọi cách là được, chỉ cần kiểm tra mỗi cách thật nhanh.
Dùng một số nhị phân để ghi một cách chọn: chữ số thứ i bằng 1 nếu mua đồ vật i. Các đồ vật phải mua kèm với một đồ vật cũng ghi được bằng một số nhị phân.
Thêm từng đồ vật một: từ mọi cách chọn đã có, tạo ra một cách mới có thêm đồ vật này. Tổng giá trị và tổng tiền chỉ cần cộng thêm, các đồ vật phải mua kèm thì gộp bằng phép | (hoặc).
Một cách chọn đúng quy định khi mọi đồ vật phải mua kèm đều nằm trong cách chọn đó. Phép & ~ cho biết còn thiếu đồ vật nào không, kết quả bằng 0 là không thiếu.
''', ['4 2 10\n6 4\n5 3\n9 8\n2 2\n1 4\n3 2', '2 1 5\n9 3\n1 4\n1 2'], _mv, _mv2,
    an=[('1 0 1\n1 1', 'Một đồ vật, không có quy định nào.'), ('2 2 6\n4 3\n5 3\n1 2\n2 1', 'Hai đồ vật phải mua cùng nhau.'), ('1 0 1\n7 2', 'Không đủ tiền mua gì.')],
    lon=[('16 0 1000\n' + '\n'.join(f'{1000 - 37 * i} {60 + 53 * i % 71}' for i in range(15)) + '\n1 1000', 'Nhiều đồ vật nhất, không có quy định.'),
         ('16 40 1000\n' + '\n'.join(f'{100 + 91 * i % 401} {30 + 47 * i % 113}' for i in range(16)) + '\n' + '\n'.join(f'{i % 15 + 2} {i * 7 % (i % 15 + 1) + 1}' for i in range(40)), 'Nhiều quy định nhất.')],
    ten={'V': '[x[0] for x in dong[1:dong[0][0] + 1]]', 'C': '[x[1] for x in dong[1:dong[0][0] + 1]]'})
