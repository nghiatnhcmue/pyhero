"""Olympic Tin học Sinh viên 2023, khối Không chuyên. PyHero viết lại đề, lời giải và test."""
from decimal import Decimal

from kit import R, S, X, bai, dong, so


def _bs(r):
    n, q = r.randint(1, 12), r.randint(1, 5)
    ra = [f'{n} {q}', ''.join(r.choice('abcdef') for _ in range(n))]
    return '\n'.join([*ra, *('{} {}'.format(*sorted((r.randrange(n), r.randrange(n)))) for _ in range(q))])


def _bs2(t):
    _, s, *hoi = t.split('\n')
    kq = []
    for i, j in map(so, hoi):
        doan = s[i:j + 1]
        # Mỗi lần đổi một chữ cái lẻ thành chữ cái lẻ khác thì bớt được hai chữ cái lẻ
        le, dem = sum(doan.count(c) % 2 for c in set(doan)), 0
        while le > 1:
            le -= 2
            dem += 1
        kq.append(dem)
    return kq


bai('osv23kc-a', 4, 'Tổng cộng dồn trên bit', '''
Một xâu được gọi là đẹp nếu có nhiều nhất một chữ cái xuất hiện lẻ lần trong xâu đó. Ví dụ xâu abbac là đẹp vì chỉ có chữ c xuất hiện lẻ lần.
Cho xâu S gồm N chữ cái thường, các vị trí được đánh số từ 0. Có Q câu hỏi, mỗi câu hỏi gồm hai số I và J: phải đổi ít nhất bao nhiêu chữ cái để đoạn từ vị trí I đến vị trí J của S trở thành xâu đẹp? Mỗi lần đổi là thay một chữ cái bằng một chữ cái khác. Các câu hỏi độc lập với nhau.
Vào: dòng đầu là N và Q; dòng hai là xâu S; Q dòng tiếp theo, mỗi dòng gồm I và J.
Ra: gồm Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ Q ≤ 1000, 0 ≤ I ≤ J ≤ N - 1.
''', '''
n, q = map(int, input().split())
s = input()

# chan_le[i]: bit thứ c bằng 1 nếu chữ cái thứ c xuất hiện lẻ lần trong i chữ cái đầu của S
chan_le = [0]
for c in s:
    chan_le.append(chan_le[-1] ^ 1 << ord(c) - ord('a'))

for _ in range(q):
    i, j = map(int, input().split())
    so_le = (chan_le[j + 1] ^ chan_le[i]).bit_count()
    print(so_le // 2)
''', '''
Giả sử trong đoạn có x chữ cái xuất hiện lẻ lần. Đổi một chữ cái như vậy thành một chữ cái xuất hiện lẻ lần khác thì cả hai cùng trở thành chẵn.
Mỗi lần đổi bớt được nhiều nhất hai chữ cái lẻ, mà chỉ cần còn không quá một. Vậy đáp số là x chia 2, lấy phần nguyên.
Để biết nhanh x, dùng một số nguyên có 26 bit, mỗi bit ứng với một chữ cái: bit bằng 1 nếu chữ cái đó xuất hiện lẻ lần. Gặp một chữ cái thì đảo bit của nó bằng phép ^.
Tính trước số nguyên này cho mọi đoạn đầu của S. Tính chẵn lẻ trong đoạn từ I đến J bằng hai số ở hai đầu đoạn ghép với nhau bằng phép ^, rồi đếm số bit 1 bằng bit_count.
''', ['10 3\nabcdabceff\n0 3\n2 6\n8 9', '5 2\nzzzzz\n0 4\n1 1'], _bs, _bs2,
    an=[('1 1\na\n0 0', 'Đoạn chỉ có một chữ cái.'), ('26 2\nabcdefghijklmnopqrstuvwxyz\n0 25\n0 24', 'Đủ 26 chữ cái, chữ nào cũng xuất hiện lẻ lần.'), ('6 2\nabccba\n0 5\n1 5', 'Mọi chữ cái đều xuất hiện chẵn lần.')],
    lon=[(['20000 1000\n', S(3, 20000, 'abcdefghijklmnopqrstuvwxyz'), '\n', '\n'.join(f'{i * 7} {19999 - i * 11}' for i in range(1000))], 'N và Q lớn nhất.'), (['20000 1000\n', X(20000, 'a'), '\n', '\n'.join(f'{i} {i + 17 * i % 900}' for i in range(1000))], 'Chỉ có một loại chữ cái.')],
    ten={'I': '[int(x[0]) for x in dong[2:]]', 'J': '[int(x[1]) for x in dong[2:]]'})


def _bx(r):
    m = r.randint(3, 12)
    n = r.randint(2, min(5, m - 1))
    ra = [f'{n} {m}', ' '.join(map(str, sorted(r.sample(range(1, m + 1), n)))), ' '.join(str(r.randint(1, 5)) for _ in range(n)), str(q := r.randint(1, 5))]
    return '\n'.join([*ra, *(str(r.randint(1, 45)) for _ in range(q))])


def _bx2(t):
    (n, m), v, h, _, *hoi = dong(t)

    def tran(vach, k):
        """Rót từng đơn vị xăng từ đầu bên trái, trả về các vách có xăng chảy qua."""
        muc = [0] * m
        for x, cao in vach:
            muc[x] = cao
        qua = set()
        for _ in range(k):
            x = thap = 0
            while x + 1 < m and muc[x + 1] <= muc[x]:
                x += 1
                if muc[x] < muc[thap]:
                    thap = x
            muc[thap] += 1
            qua |= {i for i, (y, _) in enumerate(vach) if y <= x}
        return qua
    kq = []
    for k, in hoi:
        trai = tran([(x - 1, y) for x, y in zip(v, h)], k)
        phai = tran([(m - x, y) for x, y in zip(v[::-1], h[::-1])], k)
        kq.append(len(trai | {n - 1 - i for i in phai}))
    return kq


bai('osv23kc-b', 5, 'Ngăn xếp đơn điệu, tìm kiếm nhị phân', '''
Một bể chứa xăng là hộp chữ nhật dài M ô, rộng 1 ô, hai thành ở hai đầu cao vô tận. Các ô được đánh số từ 1 đến M từ trái sang phải. Trong bể có N vách ngăn, vách thứ i nằm kín ô V_i và cao H_i.
Hai vòi bơm đặt ở hai đầu bể, một vòi đổ vào ô 1, một vòi đổ vào ô M. Mỗi vòi bơm đúng K đơn vị xăng, mỗi đơn vị xăng chiếm một ô với chiều cao 1. Xăng dâng đều trong khoang của nó. Khi mực xăng đã ngang đỉnh vách mà vẫn được bơm thêm thì xăng tràn qua vách sang phía bên kia. Hai vách có thể đứng sát nhau.
Vách nằm ngay tại ô có vòi bơm thì bị xăng chảy qua ngay khi vòi bắt đầu bơm.
Có Q câu hỏi, mỗi câu hỏi cho một số K. Hãy đếm số vách bị xăng tràn qua, dù là tràn từ bên trái hay từ bên phải.
Vào: dòng đầu là N và M; dòng hai gồm N số V_i theo thứ tự tăng dần; dòng ba gồm N số H_i; dòng bốn là số Q; Q dòng tiếp theo, mỗi dòng là một số K.
Ra: gồm Q dòng, mỗi dòng là số vách bị xăng tràn qua.
Giới hạn: 2 ≤ N ≤ 5000, N < M ≤ 10^9, 1 ≤ V_i ≤ M, 1 ≤ H_i ≤ 100000, 1 ≤ Q ≤ 500, 1 ≤ K ≤ 10^15.
''', '''
from bisect import bisect_left

n, m = map(int, input().split())
v = list(map(int, input().split()))
h = list(map(int, input().split()))

def luong_xang(vach):
    """Với mỗi vách, tính lượng xăng bơm từ đầu bể tới khi ngang đỉnh vách đó."""
    kq = []
    khoang = []  # các cặp (mực xăng, số ô), mực xăng giảm dần
    tong = 0     # tổng số đơn vị thể tích dưới mực xăng, tính cả phần vách chiếm chỗ
    truoc = da_chiem = 0
    for cho, cao in vach:
        so_o = cho - truoc
        # Xăng phải dâng tới đỉnh vách này nên lấp luôn các khoang thấp hơn đứng trước
        while khoang and khoang[-1][0] <= cao:
            muc, rong = khoang.pop()
            tong -= muc * rong
            so_o += rong
        khoang.append((cao, so_o))
        tong += cao * so_o
        da_chiem += cao
        kq.append(tong - da_chiem)
        truoc = cho
    return kq

trai = luong_xang(list(zip(v, h)))
phai = luong_xang([(m + 1 - x, y) for x, y in zip(v[::-1], h[::-1])])
for _ in range(int(input())):
    k = int(input())
    # Vách bị tràn khi lượng xăng cần có nhỏ hơn hẳn K
    print(min(n, bisect_left(trai, k) + bisect_left(phai, k)))
''', '''
Chỉ xét vòi bên trái trước. Gọi T_i là lượng xăng cần bơm để mực xăng vừa ngang đỉnh vách thứ i. Vách thứ i bị tràn đúng khi K lớn hơn T_i.
Lúc đó mực xăng ở mỗi ô bằng độ cao lớn nhất của các vách từ ô đó tới vách thứ i. Vách cao đứng trước giữ lại nhiều xăng, vách thấp đứng trước thì bị ngập.
Khi xét thêm một vách, các khoang có mực xăng thấp hơn vách này đều dâng lên bằng nó. Lưu các khoang trong một ngăn xếp có mực xăng giảm dần thì mỗi khoang chỉ bị gộp một lần.
Các số T_i không giảm nên dùng bisect để đếm số vách bị tràn. Vòi bên phải làm tương tự sau khi lật ngược bể. Số vách bị tràn là tổng của hai phía nhưng không quá N, vì khi hai dòng xăng gặp nhau thì mọi vách đều đã bị tràn.
''', ['3 9\n3 5 8\n4 2 3\n4\n3\n8\n9\n11', '2 5\n1 4\n2 6\n2\n1\n6'], _bx, _bx2,
    an=[('2 3\n1 3\n5 5\n1\n1', 'Vách nằm ngay ở ô có vòi bơm.'), ('2 3\n2 3\n1 2\n3\n1\n2\n4', 'Hai vách sát nhau.'), ('4 10\n2 4 6 8\n5 4 3 2\n3\n5\n6\n30', 'Vách thấp dần từ trái sang phải.')],
    lon=[(['5000 1000000000\n', ' '.join(str(i * 199999 + i % 7) for i in range(1, 5001)), '\n', R(3, 4999, 1, 100000), ' 100000\n500\n', '\n'.join(str(i * i * 400000000 + 1) for i in range(499)), '\n1000000000000000'], 'N, M, Q và K lớn nhất.'), (['5000 5001\n', ' '.join(map(str, range(1, 5001))), '\n', ' '.join(map(str, range(5000, 0, -1))), '\n100\n', '\n'.join(str(i * 100 + 1) for i in range(100))], 'Các vách sát nhau và thấp dần.'), (['3000 9001\n', ' '.join(str(3 * i) for i in range(1, 3001)), '\n', ' '.join(str(20 * i) for i in range(1, 3001)), '\n200\n', '\n'.join(str(i * i * 9000 + 7) for i in range(200))], 'Các vách cao dần.')],
    ten={'V': 'dong[1]', 'H': 'dong[2]', 'Q': 'dong[3][0]', 'K': '[x[0] for x in dong[4:]]'}, ngoai=('T',))


def _kb(r):
    n = r.randint(1, 12)
    diem = r.sample([(x, y) for x in range(-2, 4) for y in range(-2, 4)], n)
    return '\n'.join([f'{n} {r.randint(1, 5)}', *(f'{x} {y}' for x, y in diem)])


def _kb2(t):
    (_, s), *d = dong(t)
    return sum(x1 == x and y2 == y and x2 != x and y1 != y and abs(x2 - x) * abs(y1 - y) == 2 * s for x, y in d for x1, y1 in d for x2, y2 in d)


bai('osv23kc-c', 5, 'Ước số, tra cứu bằng tập hợp', '''
Trên bản đồ một khu rừng có N cây cổ thụ, cây thứ i ở điểm có tọa độ X_i, Y_i. Không có hai cây nào ở cùng một điểm.
Kho báu được giấu trong những vùng đất đặc biệt. Mỗi vùng đất như vậy là một tam giác vuông có diện tích đúng bằng S, ba đỉnh là ba điểm có cây, hai cạnh góc vuông song song với hai trục tọa độ.
Hãy đếm số vùng đất đặc biệt.
Vào: dòng đầu là N và S; N dòng tiếp theo, mỗi dòng gồm X_i và Y_i.
Ra: số vùng đất đặc biệt.
Giới hạn: 1 ≤ N ≤ 2000, 1 ≤ S ≤ 10^6, -100000 ≤ X_i, Y_i ≤ 100000.
''', '''
from collections import defaultdict

n, s = map(int, input().split())
cay = [tuple(map(int, input().split())) for _ in range(n)]
# hang[y]: hoành độ các cây có tung độ y, cot[x]: tung độ các cây có hoành độ x
hang, cot = defaultdict(set), defaultdict(set)
for x, y in cay:
    hang[y].add(x)
    cot[x].add(y)

uoc = [a for a in range(1, 2 * s + 1) if 2 * s % a == 0]
dem = 0
for x, y in cay:
    cung_hang, cung_cot = hang[y], cot[x]
    # Cây này là đỉnh góc vuông, a và b là độ dài hai cạnh góc vuông
    for a in uoc:
        ngang = (x - a in cung_hang) + (x + a in cung_hang)
        if ngang:
            b = 2 * s // a
            dem += ngang * ((y - b in cung_cot) + (y + b in cung_cot))
print(dem)
''', '''
Một tam giác vuông được xác định bởi đỉnh góc vuông và hai đỉnh còn lại, một đỉnh cùng hàng và một đỉnh cùng cột với nó.
Gọi a và b là độ dài hai cạnh góc vuông thì a x b = 2 x S. Vì vậy a phải là ước của 2 x S, và biết a thì biết ngay b.
Một số không quá 2 triệu có nhiều nhất khoảng 300 ước. Với mỗi cây làm đỉnh góc vuông, chỉ cần thử từng ước thay vì thử mọi cặp cây khác.
Với mỗi ước a, kiểm tra xem hai điểm cách a về bên trái và bên phải có cây không, hai điểm cách b về phía trên và phía dưới có cây không. Lưu các cây cùng hàng, cùng cột trong tập hợp để tra rất nhanh. Số tam giác bằng tích của hai số đếm được.
''', ['6 3\n0 0\n2 0\n0 3\n2 3\n-2 0\n6 0', '4 2\n1 1\n2 2\n3 1\n1 4'], _kb, _kb2,
    an=[('1 1\n5 5', 'Chỉ có một cây.'), ('5 2\n0 0\n2 0\n-2 0\n0 2\n0 -2', 'Bốn tam giác chung đỉnh góc vuông.'), ('4 1\n0 0\n1 0\n0 1\n1 1', 'Diện tích không khớp.')],
    lon=[(['2000 720720\n', '\n'.join(f'{(i % 50) * 1440 - 100000} {(i // 50) * 1001 - 100000}' for i in range(2000))], 'N lớn nhất, 2 x S có rất nhiều ước.'), (['2000 1000000\n', '\n'.join(f'{100000 - 1000 * (i % 40)} {100000 - 2000 * (i // 40)}' for i in range(2000))], 'S lớn nhất.'), (['2000 6\n', '\n'.join(f'{i % 45} {i // 45}' for i in range(2000))], 'Các cây đứng kín một vùng, có rất nhiều tam giác.')],
    ten={'X': '[x[0] for x in dong[1:]]', 'Y': '[x[1] for x in dong[1:]]'})


bai('osv23kc-d', 4, 'Hình học, số nguyên lớn', '''
Trong hình vuông lớn ABCD có hình vuông nhỏ MNPQ, bốn đỉnh M, N, P, Q nằm trên bốn cạnh của hình vuông lớn. Hai đường chéo MP và NQ của hình vuông nhỏ cắt nhau tại O.
Đỉnh P nằm trên cạnh BC, chia cạnh này thành hai đoạn: BP dài U và PC dài V. Hãy tính diện tích tam giác MNO.
Vào: một dòng gồm hai số nguyên U và V.
Ra: diện tích tam giác MNO, viết với đúng hai chữ số sau dấu chấm.
Giới hạn: 1 ≤ U, V ≤ 2 × 10^9.
''', '''
u, v = map(int, input().split())
# Bốn lần diện tích cần tính là một số nguyên
bon_lan = u * u + v * v
print(f'{bon_lan // 4}.{bon_lan % 4 * 25:02d}')
''', '''
Hai đường chéo chia hình vuông nhỏ thành bốn tam giác bằng nhau, nên diện tích tam giác MNO bằng một phần tư diện tích hình vuông nhỏ.
Ở bốn góc của hình vuông lớn là bốn tam giác vuông bằng nhau, hai cạnh góc vuông dài U và V. Cạnh huyền của chúng là cạnh của hình vuông nhỏ.
Theo định lý Pytago, diện tích hình vuông nhỏ là U x U + V x V. Chia cho 4 thì được đáp số.
Số này có thể tới 19 chữ số, số thực chỉ giữ đúng khoảng 16 chữ số nên sẽ sai ở phần cuối. Hãy tính bằng số nguyên: phần nguyên là thương khi chia cho 4, phần thập phân là số dư nhân với 25.
''', ['4 6', '1 2', '5 5'], lambda r: f'{r.randint(1, 60)} {r.randint(1, 60)}', lambda t: f'{Decimal(sum(x * x for x in so(t))) / 4:.2f}',
    an=[('1 1', 'Hai số nhỏ nhất.'), ('2 2', 'Kết quả là số nguyên.'), ('3 4', 'Phần thập phân là 25.')],
    lon=[('2000000000 2000000000', 'Hai số lớn nhất.'), ('1999999999 2000000000', 'Phần thập phân khác 0, số có 19 chữ số.'), ('1999999999 1999999997', 'Hai số lẻ rất lớn.')],
    ngoai=('A', 'B', 'C', 'D', 'M', 'N', 'P', 'Q', 'O'))


def _bd(r):
    n, m = r.randint(2, 7), r.randint(2, 9)
    return f"{n} {m}\n{' '.join(str(r.randrange(m)) for _ in range(n))}"


def _bd2(t):
    (_, m), b = dong(t)
    tot = 10 ** 9
    for x in range(m):
        tong = 0
        for p, q in zip(b, b[1:]):
            # Đi từng bước theo mọi hướng cho tới khi gặp q
            dang, buoc = {p}, 0
            while q not in dang:
                dang = {(y + 1) % m for y in dang} | {x}
                buoc += 1
            tong += buoc
        tot = min(tot, tong)
    return tot


bai('osv23kc-e', 5, 'Mảng hiệu', '''
Có một biến a và hai loại thao tác:
Thay a bằng số dư khi chia a + 1 cho M.
Gán a bằng X, với X là một số được chọn trước, từ 0 đến M - 1, và không đổi trong suốt quá trình.
Lúc đầu a bằng B_1. Cần làm cho a lần lượt nhận các giá trị B_2, B_3, ..., B_N theo đúng thứ tự, ở giữa có thể nhận các giá trị khác. Hai số liền nhau trong dãy B mà bằng nhau thì không cần thao tác nào.
Hãy chọn X để tổng số thao tác là ít nhất.
Vào: dòng đầu là N và M; dòng hai gồm N số B_i.
Ra: số thao tác ít nhất.
Giới hạn: 2 ≤ N ≤ 20000, 2 ≤ M ≤ 20000, 0 ≤ B_i ≤ M - 1.
''', '''
from itertools import pairwise

n, m = map(int, input().split())
b = list(map(int, input().split()))

# Trải vòng tròn 0, 1, ..., m - 1 thành hai vòng liền nhau để không phải lo việc quay về 0
doi_do_doc = [0] * (2 * m + 2)
roi = [0] * (2 * m + 2)
tong = 0
for p, q in pairwise(b):
    d = (q - p) % m
    tong += d
    # Chọn X = p + 2, p + 3, ..., p + d thì bớt được 1, 2, ..., d - 1 thao tác
    doi_do_doc[p + 2] += 1
    doi_do_doc[p + d + 1] -= 1
    roi[p + d + 1] += d - 1

bot = [0] * m
dang = do_doc = 0
for x in range(2 * m + 2):
    do_doc += doi_do_doc[x]
    dang += do_doc - roi[x]
    bot[x % m] += dang
print(tong - max(bot))
''', '''
Nếu chỉ dùng thao tác cộng 1 thì từ số p tới số q liền sau cần d bước, với d là số dư của q - p khi chia cho M. Cộng các số d lại rồi xem mỗi cách chọn X bớt được bao nhiêu.
Từ p gán ngay thành X rồi cộng dần tới q. Nếu X = q thì chỉ mất 1 thao tác, bớt được d - 1. X lùi lại một số thì bớt được ít hơn 1.
Vậy mỗi cặp liền nhau cộng một dãy 1, 2, 3, ..., d - 1 vào các ô X = p + 2, p + 3, ..., p + d của bảng ghi số thao tác bớt được. Cộng từng ô thì quá chậm.
Dùng mảng hiệu: chỉ ghi lại chỗ dãy bắt đầu tăng và chỗ dãy rơi về 0, sau cùng đi qua bảng một lượt để có mọi giá trị. Đáp số là tổng ban đầu trừ đi số lớn nhất trong bảng.
''', ['5 10\n1 6 8 5 6', '3 5\n4 0 1', '4 6\n2 2 1 2'], _bd, _bd2,
    an=[('2 2\n0 0', 'Hai số bằng nhau nên không cần thao tác.'), ('2 2\n1 0', 'Cộng 1 rồi quay về 0.'), ('2 9\n5 3', 'Gán ngay thành số cần có.'), ('6 7\n0 6 0 6 0 6', 'Nên gán thành 6.')],
    lon=[(['20000 20000\n', R(3, 19998, 0, 19999), ' 0 19999'], 'N và M lớn nhất.'), (['20000 20000\n', X(10000, '19999 0', ' ')], 'Hai số lặp đi lặp lại.'), (['20000 3\n', R(5, 20000, 0, 2)], 'M rất nhỏ.')])
