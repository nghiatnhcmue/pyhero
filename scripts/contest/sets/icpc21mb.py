"""ICPC miền Bắc 2021. PyHero viết lại đề, lời giải và test."""
from itertools import permutations, product
from math import acos, atan2, cos, hypot, pi, sin

from kit import E, L, R, S, X, bai, dong, so

bai('icpc21mb-a', 4, 'Xử lý chuỗi', '''
Phần mở rộng của tên tệp là phần đứng sau dấu chấm cuối cùng. Ví dụ tệp bao.cao.docx có phần mở rộng là docx. Tên không có dấu chấm nào thì không có phần mở rộng.
Tệp mã nguồn Python có phần mở rộng là py. Hệ điều hành Windows không phân biệt chữ hoa và chữ thường trong tên tệp, nên PY, Py hay pY đều được xem như py.
Cho tên một tệp, hãy cho biết Windows có xem nó là tệp mã nguồn Python không.
Vào: một dòng là tên tệp S.
Ra: yes nếu đúng là tệp Python, no nếu không phải.
Giới hạn: S có từ 1 đến 128 ký tự, chỉ gồm chữ cái không dấu, dấu chấm và dấu gạch dưới.
''', '''
s = input().lower()
print('yes' if s.endswith('.py') else 'no')
''', '''
Đổi cả tên tệp về chữ thường trước khi so sánh, khi đó không cần xét từng cách viết hoa.
Phần mở rộng là py nghĩa là tên tệp kết thúc bằng ba ký tự .py, kể cả dấu chấm.
Chỉ kiểm tra hai chữ cuối là py thì sai với tên như happy, vì tên này không có dấu chấm.
Hàm endswith cho biết một xâu có kết thúc bằng một xâu khác hay không, dùng được cả khi tên tệp rất ngắn.
''', ['bai_tap.Py', 'main.py.txt', 'happy'], lambda r: ''.join(r.choice(['p', 'y', '.py', '.PY', '.', 'a', '_', 'P', 'Y']) for _ in range(r.randint(1, 5))),
    lambda t: 'yes' if '.' in t and t.split('.')[-1] in ('py', 'pY', 'Py', 'PY') else 'no',
    an=[('y', 'Tên chỉ có một ký tự.'), ('a.b.pY', 'Tên có nhiều dấu chấm.'), ('.py', 'Không có ký tự nào trước dấu chấm.'), ('main.pyc', 'Phần mở rộng chỉ bắt đầu bằng py.'), ('py', 'Không có dấu chấm.')],
    lon=[([S(3, 125, 'abcXYZ_.'), '.PY'], 'Tên dài nhất.'), ([S(4, 126, 'abcXYZ_.'), 'py'], 'Tên dài, thiếu dấu chấm trước py.')])


def _giay(r):
    k = r.randint(1, 5)
    doi = [x for _ in range(k) for v in [r.randint(1, 6)] for x in (v, -v)]
    r.shuffle(doi)
    return f'{2 * k - 1}\n{" ".join(map(str, doi[1:]))}'


def _giay2(t):
    ds = dong(t)[1]
    con = []
    for x in ds:
        if -x in con:
            con.remove(-x)
        else:
            con.append(x)
    return -con[0]


bai('icpc21mb-b', 4, 'Tổng của dãy', '''
Một dãy giày gồm nhiều đôi, mỗi đôi có một chiếc bên trái và một chiếc bên phải cùng cỡ. Có thể có nhiều đôi cùng một cỡ. Người quản trò trộn các chiếc giày lên rồi giấu đi một chiếc, còn lại N chiếc.
Mỗi chiếc giày được ghi bằng một số nguyên: giày bên trái cỡ x ghi là -x, giày bên phải cỡ x ghi là x.
Hãy tìm chiếc giày bị giấu.
Vào: dòng đầu là số N; dòng hai gồm N số A_i là các chiếc giày còn lại.
Ra: số nguyên ghi chiếc giày bị giấu.
Giới hạn: 1 ≤ N ≤ 19999, N là số lẻ, -10^9 ≤ A_i ≤ 10^9, A_i khác 0.
''', '''
n = int(input())
a = list(map(int, input().split()))
print(-sum(a))
''', '''
Hai chiếc của cùng một đôi được ghi bằng hai số đối nhau. Cộng hai số này lại thì được 0.
Vì vậy tổng của tất cả các chiếc giày khi chưa giấu là 0, dù chúng đứng theo thứ tự nào.
Tổng của các chiếc còn lại cộng với chiếc bị giấu cũng bằng 0.
Vậy chiếc bị giấu là số đối của tổng các chiếc còn lại. Cách này chỉ đi qua dãy một lần và không cần ghép từng đôi.
''', ['5\n38 -40 -38 40 -41', '3\n5 5 -5'], _giay, _giay2,
    an=[('1\n1000000000', 'Chỉ có một đôi.'), ('3\n-7 7 7', 'Có hai đôi cùng cỡ.'), ('1\n-1000000000', 'Chiếc bị giấu là chiếc bên phải.')],
    lon=[(['19999\n', ' '.join(str((i % 2 * 2 - 1) * (i // 2 * 49999 % 1000000000 + 1)) for i in range(19999))], 'N lớn nhất.'), (['19999\n', X(9999, '1000000000 -1000000000', ' '), ' 1000000000'], 'Mọi đôi đều cùng một cỡ.')])


def _xu2(t):
    kq = []
    for s in t.split('\n')[1:]:
        # Giải hệ phương trình của ô tô mát: e[i] là số lần tung trung bình khi đã khớp i ký tự đầu
        n = len(s)
        # e[i] viết dạng p[i] + q[i] * e[0]; từ e[i] = 1 + (e[i+1] + e[j]) / 2 suy ra e[i+1]
        p, q = [0], [1]
        for i in range(n):
            c = '1' if s[i] == '0' else '0'
            x = s[:i] + c
            j = next(k for k in range(i + 1, -1, -1) if k <= i and x.endswith(s[:k]))
            p.append(2 * p[i] - 2 - p[j])
            q.append(2 * q[i] - q[j])
        kq.append(-p[n] // q[n])
    return kq


bai('icpc21mb-c', 5, 'Đoạn đầu trùng đoạn cuối, giá trị trung bình', '''
Kết quả tung đồng xu nhiều lần được ghi thành xâu: 0 là mặt ngửa, 1 là mặt sấp. Hai mặt xuất hiện với khả năng như nhau.
Cho xâu S. Một người tung đồng xu liên tục và dừng lại ngay khi các kết quả gần nhất tạo thành đúng xâu S.
Hãy tính số lần tung trung bình. Người ta chứng minh được rằng đáp số luôn là số nguyên.
Vào: dòng đầu là số Q của các câu hỏi; Q dòng tiếp theo, mỗi dòng là một xâu S.
Ra: gồm Q dòng, mỗi dòng là số lần tung trung bình ứng với một xâu.
Giới hạn: 1 ≤ Q ≤ 100, mỗi xâu có từ 1 đến 60 ký tự 0 hoặc 1.
''', '''
q = int(input())
for _ in range(q):
    s = input()
    tong = 0
    for k in range(1, len(s) + 1):
        # k ký tự đầu giống hệt k ký tự cuối
        if s[:k] == s[-k:]:
            tong += 2 ** k
    print(tong)
''', '''
Thử với xâu ngắn: chờ xuất hiện 0 thì trung bình tung 2 lần. Chờ 01 thì trung bình 4 lần, còn chờ 00 thì tới 6 lần. Vì sao khác nhau?
Hãy tưởng tượng trước mỗi lần tung có một người chơi mới bước vào với 1 đồng, đặt hết tiền vào ký tự đầu của S. Thắng thì tiền gấp đôi và đặt tiếp vào ký tự kế, thua thì mất hết và ra về.
Trò chơi công bằng nên trung bình tổng tiền thu vào bằng tổng tiền trả ra. Tiền thu vào chính là số lần tung.
Lúc dừng lại, những người còn tiền là người bắt đầu cách đây k lượt mà k kết quả cuối giống k ký tự đầu của S. Người đó đang có 2 mũ k đồng. Vậy đáp số là tổng các số 2 mũ k với mọi k mà k ký tự đầu của S giống k ký tự cuối.
''', ['4\n0\n01\n00\n1011', '2\n010101\n111000'], lambda r: '\n'.join([str(q := r.randint(1, 4)), *(''.join(r.choice('01') for _ in range(r.randint(1, 8))) for _ in range(q))]), _xu2,
    an=[('1\n1', 'Xâu chỉ có một ký tự.'), ('1\n1111111111', 'Đoạn đầu nào cũng trùng với đoạn cuối.'), ('2\n0110110\n1000001', 'Có vài đoạn đầu trùng đoạn cuối.')],
    lon=[(['100\n', '\n'.join(('01' * 30)[i % 2:i % 2 + 11 + i // 2] for i in range(98)), '\n', X(60, '1'), '\n', S(3, 60, '01')], 'Q lớn nhất, có xâu dài 60 ký tự.')],
    ten={'Q': 'int(dong[0][0])'})


def _nhi2(t):
    kq = []
    for s in t.split('\n')[1:]:
        # Mọi xâu ghép được từ 0, 01, 10 mà có mặt trong s theo đúng thứ tự
        tot, dang = 0, {(0, 0)}
        while dang:
            tiep = set()
            for vi_tri, dai in dang:
                tot = max(tot, dai)
                for x in ('0', '01', '10'):
                    j = vi_tri
                    for c in x:
                        j = s.find(c, j) + 1 or len(s) + 1
                    if j <= len(s):
                        tiep.add((j, dai + len(x)))
            dang = tiep
        kq.append(len(s) - tot)
    return kq


bai('icpc21mb-d', 5, 'Quy hoạch động theo trạng thái', '''
Một xâu được gọi là đẹp nếu là xâu rỗng, hoặc được ghép từ các mảnh 0, 01 và 10, mỗi mảnh dùng bao nhiêu lần cũng được. Ví dụ 00110 là xâu đẹp vì ghép được từ 0, 01, 10.
Cho N xâu chỉ gồm chữ số 0 và 1. Với mỗi xâu, hãy tìm số ký tự ít nhất phải xóa để phần còn lại là một xâu đẹp. Các ký tự còn lại giữ nguyên thứ tự.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng là một xâu.
Ra: gồm N dòng, mỗi dòng là số ký tự ít nhất phải xóa ở một xâu.
Giới hạn: 1 ≤ N ≤ 200, tổng độ dài các xâu không quá 20000.
''', '''
VO_CUNG = 10 ** 9
n = int(input())
for _ in range(n):
    s = input()
    # Số ký tự ít nhất đã xóa trong ba trường hợp:
    # xong: các mảnh đều đã đủ và mảnh cuối không thể ghép thêm
    # so_0: mảnh cuối là 0, có thể ghép với chữ số 1 đứng sau thành 01
    # cho: mảnh cuối mới có chữ số 1, đang chờ chữ số 0
    xong, so_0, cho = 0, VO_CUNG, VO_CUNG
    for c in s:
        if c == '0':
            xong, so_0, cho = min(xong + 1, cho), min(xong, so_0), VO_CUNG
        else:
            xong, so_0, cho = min(xong + 1, so_0), VO_CUNG, min(xong, so_0, cho + 1)
    print(min(xong, so_0))
''', '''
Đi từ trái sang phải, với mỗi ký tự ta chọn giữ hoặc xóa. Muốn biết ký tự tiếp theo có giữ được không, chỉ cần biết mảnh cuối cùng đang ở tình trạng nào.
Có ba tình trạng: mọi mảnh đã xong, mảnh cuối là một chữ số 0 còn ghép thêm được chữ số 1, hoặc mảnh cuối mới có chữ số 1 và đang chờ chữ số 0.
Với mỗi tình trạng, nhớ số ký tự ít nhất đã phải xóa. Gặp một ký tự mới thì tính lại ba số này từ ba số cũ.
Đang chờ chữ số 0 mà gặp 0 thì luôn nên nhận. Chữ số 1 gặp khi mảnh cuối là 0 thì có thể ghép ngay thành 01, hoặc mở mảnh mới 10. Cuối xâu không được còn mảnh đang chờ.
''', ['3\n1101\n0110\n111', '2\n1\n0000'], lambda r: '\n'.join([str(n := r.randint(1, 4)), *(''.join(r.choice('011') for _ in range(r.randint(1, 9))) for _ in range(n))]), _nhi2,
    an=[('1\n0', 'Xâu đã đẹp.'), ('2\n1111011110\n01110', 'Có nhiều chữ số 1 đứng liền nhau.'), ('1\n100110011001', 'Mỗi chữ số 1 đều ghép được với một chữ số 0.')],
    lon=[(['200\n', '\n'.join(('110' * 40 + '01' * 40)[i % 90:i % 90 + 100] for i in range(200))], 'N lớn nhất.'), (['1\n', S(3, 20000, '01')], 'Một xâu dài nhất.'), (['2\n', S(4, 10000, '0111'), '\n', X(5000, '10')], 'Phải xóa nhiều chữ số 1.')])


def _db2(t):
    n = int(t)

    def dac_biet(x):
        s = sum(map(int, str(x)))
        return s > 1 and all(s % d for d in range(2, s))
    return sum(dac_biet(y) and dac_biet(n - 2 * y) for y in range(1, (n + 1) // 2))


bai('icpc21mb-e', 5, 'Quy hoạch động theo chữ số', '''
Một số nguyên dương được gọi là đặc biệt nếu tổng các chữ số của nó là số nguyên tố. Ví dụ 12 là số đặc biệt vì 1 + 2 = 3.
Cho số N. Hãy đếm số cặp số nguyên dương x và y sao cho cả hai đều là số đặc biệt và x + 2 x y = N, tức là N bằng x cộng với hai lần y.
Vào: một dòng là số N.
Ra: số cặp đếm được.
Giới hạn: 1 ≤ N ≤ 10^15.
''', '''
from collections import defaultdict

n = input()
# dem[(nho, a, b)]: số cách chọn các chữ số cuối của x và y để khớp với các chữ số cuối của N
# nho là số phải nhớ sang hàng sau, a và b là tổng các chữ số đã chọn của x và y
dem = {(0, 0, 0): 1}
for c in reversed(n):
    moi = defaultdict(int)
    for (nho, a, b), so_cach in dem.items():
        for y in range(10):
            # Chữ số của x phải làm cho hàng này của tổng đúng bằng c
            x = (int(c) - 2 * y - nho) % 10
            moi[(x + 2 * y + nho) // 10, a + x, b + y] += so_cach
    dem = moi

nguyen_to = {p for p in range(2, 200) if all(p % d for d in range(2, p))}
# Hàng cao nhất không được còn nhớ
print(sum(so_cach for (nho, a, b), so_cach in dem.items() if nho == 0 and a in nguyen_to and b in nguyen_to))
''', '''
N quá lớn nên không thử từng số y được. Hãy đặt phép cộng x + y + y theo hàng dọc và chọn các chữ số từ hàng đơn vị trở lên.
Ở mỗi hàng, khi đã chọn chữ số của y và biết số nhớ từ hàng trước thì chữ số của x chỉ có đúng một cách chọn, vì hàng đó phải ra đúng chữ số của N.
Khi xét tiếp, không cần nhớ các chữ số đã chọn. Chỉ cần ba thứ: số nhớ, tổng các chữ số của x và tổng các chữ số của y. Gom các cách chọn có cùng ba thứ này lại và chỉ giữ số lượng.
Sau hàng cao nhất, số nhớ phải bằng 0. Cộng số cách mà cả hai tổng chữ số đều là số nguyên tố. Số 0 có tổng chữ số bằng 0 nên tự nhiên bị loại.
''', ['20', '137'], lambda r: str(r.randint(1, r.choice([30, 300, 3000]))), _db2,
    an=[('1', 'Không có cặp nào.'), ('6', 'Chỉ có x = 2 và y = 2.'), ('1000', 'Các hàng đều phải nhớ.')],
    lon=[('1000000000000000', 'N lớn nhất.'), ('999999999999999', 'N gồm toàn chữ số 9.'), ('314159265358979', 'N bất kỳ rất lớn.')], ngoai=('x', 'y'))


def _tc2(t):
    (n, k), a = dong(t)
    for ngay in range(2 ** k):
        d = 2 ** ngay
        a = [a[(i - d) % n] + a[(i + d) % n] for i in range(n)]
    return ' '.join(str(x % 1000000007) for x in a)


bai('icpc21mb-f', 5, 'Tổng cách đều, bình phương liên tiếp', '''
Làng có N nhà xếp thành một vòng tròn, đánh số từ 0 đến N - 1. Lúc đầu nhà i có mức vui vẻ là A_i.
Mỗi buổi sáng, mỗi nhà gửi hai tấm thiệp. Ở ngày t (ngày đầu tiên có t = 0), nhà i gửi thiệp cho hai nhà cách nhà mình đúng 2 mũ t bước theo hai chiều của vòng tròn. Hai nhà đó có thể là một nhà, khi ấy nhà này nhận hai tấm.
Cuối ngày, mức vui vẻ mới của mỗi nhà bằng tổng mức vui vẻ buổi sáng của các nhà đã gửi thiệp cho nó, mỗi tấm thiệp tính một lần. Mức vui vẻ cũ không còn nữa.
Hãy tính mức vui vẻ của mọi nhà sau 2 mũ K ngày.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: một dòng gồm N số, mỗi số là mức vui vẻ của một nhà chia cho 1000000007 lấy số dư.
Giới hạn: 2 ≤ N ≤ 250, 0 ≤ K ≤ 100000, 1 ≤ A_i ≤ 10^9.
''', '''
from math import gcd

MOD = 1000000007
n, k = map(int, input().split())
a = list(map(int, input().split()))

# Sau T ngày, mỗi nhà nhận từ X = 2 mũ T nhà, cách nó -(X - 1), -(X - 3), ..., X - 3, X - 1 bước
# Với T = 2 mũ K thì X được tính bằng cách bình phương số 2 đúng K lần
x = 2
for _ in range(k):
    x = x * x % (n * MOD)

# Các khoảng cách lặp lại sau mỗi chu_ky số
chu_ky = n // gcd(n, 2)
du_vong, con_du = divmod(x, chu_ky)
so_lan = [0] * n
for j in range(chu_ky):
    so_lan[(2 * j - x + 1) % n] = du_vong + (j < con_du)

print(*(sum(so_lan[d] * a[(i + d) % n] for d in range(n)) % MOD for i in range(n)))
''', '''
Thử với vài ngày đầu. Sau ngày 0, nhà i nhận từ các nhà cách nó -1 và 1 bước. Sau ngày 1, nhận từ các nhà cách -3, -1, 1, 3 bước. Quy luật là gì?
Sau T ngày, nhà i nhận từ đúng X = 2 mũ T nơi, cách nó -(X - 1), -(X - 3), ..., X - 3, X - 1 bước, mỗi nơi một lần. Các nơi này cách đều nhau 2 bước.
Vòng tròn chỉ có N nhà nên các khoảng cách lặp lại. Chỉ cần biết mỗi khoảng cách từ 0 đến N - 1 được dùng mấy lần, rồi nhân với mức vui vẻ ban đầu.
X = 2 mũ (2 mũ K) là số khổng lồ nhưng bình phương số 2 đúng K lần thì được nó. Vì sau này còn phải chia X cho số vòng, hãy lấy số dư theo N x 1000000007 thay vì theo 1000000007, khi đó cả thương và số dư đều dùng được.
''', ['4 1\n1 5 2 7', '3 0\n10 20 40'], lambda r: f"{(n := r.randint(2, 8))} {r.randint(0, 4)}\n{' '.join(str(r.randint(1, 30)) for _ in range(n))}", _tc2,
    an=[('2 0\n1 9', 'Hai tấm thiệp đều gửi cho cùng một nhà.'), ('5 5\n1 1 1 1 1', 'Mọi nhà vui vẻ như nhau.'), ('6 3\n1000000000 1 1 1 1 1', 'Số nhà là số chẵn.')],
    lon=[(['250 100000\n', R(3, 250, 1, 1000000000)], 'N và K lớn nhất.'), (['249 99999\n', R(4, 249, 1, 1000000000)], 'Số nhà là số lẻ.'), (['250 0\n', X(250, '1000000000', ' ')], 'Chỉ có một ngày.')],
    ngoai=('t', 'i', 'X', 'T'))


def _bao(r):
    n, m = r.randint(0, 3), r.randint(0, 2)
    n += n + m == 0
    ra = [f'{n} {m}', *(f'{r.randint(-9, 9)} {r.randint(-9, 9)} {r.randint(0, 5)}' for _ in range(n))]
    for _ in range(m):
        ra.append(' '.join(map(str, [p := r.randint(1, 3), *(r.randint(-9, 9) for _ in range(2 * p))])))
    return '\n'.join(ra)


def _bao2(t):
    (n, _), *d = dong(t)
    hinh = {tuple(x) for x in d[:n]} | {(x[i], x[i + 1], 0) for x in d[n:] for i in range(1, len(x), 2)}
    tong = 0
    # Chu vi bằng tổng theo mọi hướng của khoảng cách từ gốc tọa độ tới tiếp tuyến vuông góc với hướng đó
    for x, y, r in hinh:
        moc = {0, 2 * pi}
        khac = [h for h in hinh if h != (x, y, r)]
        for u, v, s in khac:
            xa = hypot(x - u, y - v)
            if xa and abs(s - r) <= xa:
                g, w = atan2(y - v, x - u), acos((s - r) / xa)
                moc |= {(g - w) % (2 * pi), (g + w) % (2 * pi)}
        moc = sorted(moc)
        for a, b in zip(moc, moc[1:]):
            g = (a + b) / 2
            if b - a > 1e-9 and all((x - u) * cos(g) + (y - v) * sin(g) + r - s >= -1e-12 for u, v, s in khac):
                tong += x * (sin(b) - sin(a)) - y * (cos(b) - cos(a)) + r * (b - a)
    return f'{abs(tong):.4f}'


bai('icpc21mb-g', 5, 'Hình học, bao lồi của các đường tròn', '''
Trên mặt phẳng có N hình tròn và M đa giác. Người ta căng một sợi dây chun bao quanh tất cả các hình. Hãy tính độ dài của sợi dây khi nó co lại sát vào các hình.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm ba số nguyên X, Y, R là tọa độ tâm và bán kính của một hình tròn; M dòng cuối, mỗi dòng gồm số đỉnh P của một đa giác rồi tới tọa độ X, Y của từng đỉnh. Bán kính có thể bằng 0, đa giác có thể chỉ có một hoặc hai đỉnh.
Ra: độ dài sợi dây, viết với đúng 4 chữ số sau dấu chấm.
Giới hạn: 0 ≤ N, M ≤ 40, N + M ≥ 1, P ≥ 1, tổng số hình tròn và số đỉnh của các đa giác không quá 40, 0 ≤ R ≤ 10000, -10000 ≤ X, Y ≤ 10000.
''', '''
from itertools import pairwise
from math import acos, atan2, cos, hypot, pi, sin

n, m = map(int, input().split())
# Đỉnh đa giác là hình tròn có bán kính 0
hinh = [tuple(map(int, input().split())) for _ in range(n)]
for _ in range(m):
    p, *so = map(int, input().split())
    hinh += [(x, y, 0) for x, y in zip(so[::2], so[1::2])]

# Tìm các hướng mà tại đó hai hình vươn xa bằng nhau
moc = [0, 2 * pi]
for i, (x, y, r) in enumerate(hinh):
    for u, v, s in hinh[:i]:
        xa = hypot(x - u, y - v)
        if xa > abs(r - s):
            giua = atan2(y - v, x - u)
            lech = acos((s - r) / xa)
            moc += [(giua - lech) % (2 * pi), (giua + lech) % (2 * pi)]
moc.sort()

dai = 0
xa_nhat = []
for a, b in pairwise(moc):
    if b - a > 1e-9:
        huong = (a + b) / 2
        # Hình vươn xa nhất theo hướng này là hình mà dây đang tựa vào
        x, y, r = max(hinh, key=lambda h: h[0] * cos(huong) + h[1] * sin(huong) + h[2])
        dai += r * (b - a)
        xa_nhat.append((x, y, r))
# Mỗi lần dây rời hình này sang hình khác thì có một đoạn thẳng
for i in range(len(xa_nhat)):
    x, y, r = xa_nhat[i - 1]
    u, v, s = xa_nhat[i]
    dai += ((x - u) ** 2 + (y - v) ** 2 - (r - s) ** 2) ** 0.5
print(f'{dai:.4f}')
''', '''
Mỗi đỉnh của đa giác có thể xem như một hình tròn bán kính 0, nên chỉ còn bài toán với các hình tròn.
Đi một vòng quanh các hình và nhìn theo hướng vuông góc với sợi dây. Ở mỗi hướng, dây tựa vào hình vươn xa nhất theo hướng đó. Hình có tâm (x, y), bán kính r vươn xa x cos g + y sin g + r theo hướng g.
Khi quay hướng nhìn, hình xa nhất chỉ đổi tại những hướng mà hai hình vươn xa bằng nhau. Tìm hết các hướng này cho mọi cặp hình rồi xếp tăng dần. Giữa hai hướng liền nhau, dây luôn tựa vào một hình.
Phần dây tựa vào hình bán kính r trong góc quay a dài r x a. Khi dây rời hình này sang hình khác, phần dây thẳng dài bằng căn của bình phương khoảng cách hai tâm trừ bình phương hiệu hai bán kính.
''', ['2 0\n0 0 5\n12 0 5', '1 1\n0 0 3\n4 10 10 10 -10 -10 -10 -10 10', '0 1\n3 0 0 3 0 0 4'], _bao, _bao2,
    an=[('1 0\n5 -7 0', 'Chỉ có một điểm nên dây dài 0.'), ('1 0\n-3 4 7', 'Chỉ có một hình tròn.'), ('0 1\n1 9 9', 'Đa giác chỉ có một đỉnh.'), ('3 0\n0 0 10\n1 1 2\n0 0 4', 'Hình lớn chứa các hình khác.'), ('0 2\n2 0 0 5 5\n2 2 2 9 9', 'Mọi điểm đều thẳng hàng.')],
    lon=[(['40 0\n', L(3, 38, [-10000, 10000], [-10000, 10000], [0, 5000]), '\n10000 10000 10000\n-10000 -10000 0'], 'Nhiều hình tròn nhất.'), (['0 40\n', '\n'.join(f'1 {i * i * 13 % 20001 - 10000} {i * i * 29 % 20001 - 10000}' for i in range(40))], 'Nhiều đa giác nhất.'), (['10 1\n', L(5, 10, [-10000, 10000], [-10000, 10000], [0, 3000]), '\n30 ', ' '.join(f'{round(9999 * cos(i / 5))} {round(9999 * sin(i / 5))}' for i in range(30))], 'Vừa có hình tròn vừa có đa giác nhiều đỉnh.')],
    ten={'X': '[x[0] for x in dong[1:dong[0][0]+1]] + [y for x in dong[dong[0][0]+1:] for y in x[1::2]]', 'Y': '[x[1] for x in dong[1:dong[0][0]+1]] + [y for x in dong[dong[0][0]+1:] for y in x[2::2]]', 'R': '[x[2] for x in dong[1:dong[0][0]+1]] or [0]', 'P': '[x[0] for x in dong[dong[0][0]+1:]] or [1]'})


def _nhom2(t):
    n, x = so(t)
    dem = 0
    for s in range(1 << 2 * n):
        dem += not (s & s >> 1 or s & s >> n + x) and bin(s).count('1') > 1
    return dem % 1000000007


bai('icpc21mb-h', 5, 'Nhân ma trận, đếm tập hợp', '''
Trường có 2 x N học sinh, đánh số từ 1 đến 2 x N. Cần chọn một nhóm có ít nhất hai học sinh sao cho với hai học sinh a và b bất kỳ trong nhóm, hiệu của số lớn trừ số nhỏ khác 1 và khác N + X.
Hãy đếm số cách chọn nhóm.
Vào: một dòng gồm N và X.
Ra: số dư khi chia số cách cho 1000000007.
Giới hạn: 1 ≤ N ≤ 10^18, 0 ≤ X ≤ N.
''', '''
MOD = 1000000007
n, x = map(int, input().split())

def nhan(a, b):
    return [[sum(p * q for p, q in zip(dong, cot)) % MOD for cot in zip(*b)] for dong in a]

def luy_thua(a, mu):
    kq = [[int(i == j) for j in range(len(a))] for i in range(len(a))]
    while mu:
        if mu & 1:
            kq = nhan(kq, a)
        a = nhan(a, a)
        mu >>= 1
    return kq

def fib(k):
    return luy_thua([[1, 1], [1, 0]], k)[0][1]

# Xếp học sinh i và học sinh i + N + X thành một cặp, có so_cap cặp như vậy
so_cap = n - x
if so_cap == 0:
    tong = fib(2 * n + 2)
else:
    # Mỗi cặp có ba khả năng: không chọn ai (0, 0), chọn người đầu (1, 0), chọn người sau (0, 1)
    dang = [(0, 0), (1, 0), (0, 1)]
    ke = [[int(a * c == 0 and b * d == 0) for c, d in dang] for a, b in dang]
    cach = luy_thua(ke, so_cap - 1)
    tong = 0
    for i, (_, sau) in enumerate(dang):
        for j, (dau, _) in enumerate(dang):
            # Đoạn giữa có 2X học sinh, nối người đầu của cặp cuối với người sau của cặp thứ nhất
            tong += cach[i][j] * fib(2 * x + 2 - sau - dau)
# Bỏ cách không chọn ai và các cách chỉ chọn một người
print((tong - 1 - 2 * n) % MOD)
''', '''
Bắt đầu từ bài dễ hơn: có m người đứng thành hàng, không được chọn hai người cạnh nhau. Số cách chọn (kể cả không chọn ai) là số Fibonacci thứ m + 2.
Điều kiện thứ hai chỉ liên quan tới các cặp gồm người i và người i + N + X. Có N - X cặp như vậy. Hai người trong một cặp không được cùng chọn, nên mỗi cặp có ba khả năng.
Đi từ cặp i sang cặp i + 1: hai người đầu cạnh nhau, hai người sau cũng cạnh nhau. Lập bảng 3 x 3 cho biết khả năng nào được đi liền khả năng nào rồi lấy lũy thừa của bảng để đi qua rất nhiều cặp.
Còn 2 x X người ở giữa, đứng nối người đầu của cặp cuối cùng với người sau của cặp thứ nhất. Người ở hai đầu đoạn này đã được chọn thì đoạn giữa ngắn đi một. Nhân số cách của các phần lại, cuối cùng bỏ đi cách không chọn ai và các cách chọn một người.
''', ['3 1', '2 0'], lambda r: f"{(n := r.randint(1, 6))} {r.randint(0, n)}", _nhom2,
    an=[('1 0', 'Có hai học sinh, không chọn được cả hai.'), ('1 1', 'Điều kiện thứ hai không cấm cặp nào.'), ('5 5', 'X bằng N.')],
    lon=[('1000000000000000000 0', 'N lớn nhất, X nhỏ nhất.'), ('1000000000000000000 1000000000000000000', 'N và X lớn nhất.'), ('999999999999999999 123456789012345678', 'N và X bất kỳ rất lớn.')], ngoai=('a', 'b'))


def _hop2(t):
    (n,), a = dong(t)
    tap = [s for s in range(1, 2 ** n - 1) if s & 1]
    tot = 0
    for dung in product((0, 1), repeat=len(tap)):
        nghi = {s for s, d in zip(tap, dung) if d}
        gia = lan = 0
        for p in permutations(range(n)):
            s = 0
            for i in p:
                s |= 1 << i
                gia += a[i]
                lan += 1
                if s in nghi:
                    break
        tot = max(tot, gia / lan)
    return f'{tot:.3f}'


bai('icpc21mb-i', 5, 'Quy hoạch động trên tập con, giá trị trung bình', '''
Có vô số hộp quà giống hệt nhau. Mỗi hộp có N món quà đánh số từ 1 đến N, món thứ i có giá trị A_i. Bảo biết trước các giá trị này.
Bảo mở một hộp rồi lần lượt rút từng món, mỗi món còn trong hộp có khả năng được rút như nhau. Bình thường phải rút hết hộp này mới được sang hộp khác. Riêng khi đã rút được món số 1 của hộp đang mở, Bảo có quyền bỏ các món còn lại để sang hộp mới bất cứ lúc nào. Ở hộp mới, phải rút được món số 1 của hộp đó thì mới lại có quyền này.
Bảo chơi rất lâu và luôn quyết định tốt nhất. Hỏi trung bình mỗi lần rút Bảo nhận được giá trị bao nhiêu?
Vào: dòng đầu là số N; dòng hai gồm N số nguyên A_i.
Ra: giá trị trung bình lớn nhất cho mỗi lần rút, viết với đúng 3 chữ số sau dấu chấm.
Giới hạn: 1 ≤ N ≤ 11, 0 ≤ A_i ≤ 10^6.
''', '''
n = int(input())
a = list(map(int, input().split()))
HET = 2 ** n - 1

def mot_hop(muc_tieu):
    """Chơi một hộp sao cho phần vượt mục tiêu là lớn nhất. Trả về tổng giá trị và số lần rút trung bình."""
    gia, lan = [0.0] * (HET + 1), [0.0] * (HET + 1)
    # tap là tập các món đã rút, bit 0 ứng với món số 1
    for tap in range(HET - 1, -1, -1):
        con = [i for i in range(n) if not tap >> i & 1]
        g = sum(a[i] + gia[tap | 1 << i] for i in con) / len(con)
        s = 1 + sum(lan[tap | 1 << i] for i in con) / len(con)
        # Rút tiếp nếu chưa được quyền bỏ, hoặc nếu rút tiếp còn vượt mục tiêu
        if not tap & 1 or g > muc_tieu * s:
            gia[tap], lan[tap] = g, s
    return gia[0], lan[0]

muc_tieu = 0
while True:
    g, s = mot_hop(muc_tieu)
    if g / s <= muc_tieu + 1e-9:
        break
    muc_tieu = g / s
print(f'{muc_tieu:.3f}')
''', '''
Giả sử đã biết mục tiêu là trung bình m cho mỗi lần rút. Mỗi lần rút coi như phải trả m, hãy chơi sao cho phần lời của một hộp là lớn nhất.
Lưu tập các món đã rút bằng một số nhị phân. Từ mỗi tập, nếu rút tiếp thì lấy trung bình trên các món còn lại. Khi đã có món số 1 thì được chọn: rút tiếp nếu còn lời, không thì bỏ hộp. Tính từ tập đầy đủ lùi về tập rỗng.
Lời lớn nhất dương nghĩa là đạt được trung bình cao hơn m. Lấy luôn cách chơi vừa tìm được, trung bình của nó là tổng giá trị chia cho số lần rút, và đó là mục tiêu mới.
Lặp lại cho tới khi không tăng được nữa. Cách này chỉ cần vài vòng lặp là dừng.
''', ['2\n4 1', '3\n3 0 9'], lambda r: f"{(n := r.randint(1, 4))}\n{' '.join(str(r.randint(0, 9)) for _ in range(n))}", _hop2,
    an=[('1\n7', 'Hộp chỉ có một món.'), ('3\n0 0 0', 'Mọi món đều không có giá trị.'), ('2\n0 1000000', 'Món số 1 không có giá trị nên luôn rút hết.'), ('4\n9 1 1 1', 'Nên bỏ hộp ngay khi rút được món số 1.')],
    lon=[(['11\n', R(3, 11, 0, 1000000)], 'N lớn nhất.'), ('11\n1000000 0 0 0 0 0 0 0 0 0 1', 'Món số 1 rất quý.'), ('11\n5 1 2 3 4 5 6 7 8 9 1000000', 'Có một món rất quý khác món số 1.')])


def _cn2(t):
    (_, m), *tho = dong(t)
    ngay = lam = 0
    while lam < m:
        ngay += 1
        lam += sum(a for a, b in tho if ngay % (b + 1))
    return ngay


bai('icpc21mb-j', 4, 'Tìm kiếm nhị phân theo đáp số', '''
Xưởng nhận đơn hàng M sản phẩm và phải làm từ đầu. Xưởng có N người thợ, người thứ i mỗi ngày làm được A_i sản phẩm, nhưng cứ làm liền B_i ngày thì phải nghỉ một ngày rồi mới làm tiếp.
Mọi người cùng bắt đầu từ ngày 1. Hỏi sớm nhất đến hết ngày thứ mấy thì xưởng làm đủ M sản phẩm?
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm A_i và B_i.
Ra: số ngày cần tìm.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ M ≤ 10^15, 1 ≤ A_i, B_i ≤ 10^15.
''', '''
n, m = map(int, input().split())
tho = [tuple(map(int, input().split())) for _ in range(n)]

def lam_duoc(ngay):
    # Cứ b + 1 ngày thì người thợ nghỉ đúng một ngày
    return sum(a * (ngay - ngay // (b + 1)) for a, b in tho)

thap, cao = 1, 2 * m
while thap < cao:
    giua = (thap + cao) // 2
    if lam_duoc(giua) >= m:
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Tính xem sau D ngày một người thợ làm được bao nhiêu sản phẩm: cứ B + 1 ngày thì nghỉ một ngày, nên số ngày nghỉ là D chia cho B + 1, lấy phần nguyên.
Vậy nếu biết trước D thì tính ngay được tổng số sản phẩm của cả xưởng.
D càng lớn thì số sản phẩm càng nhiều. Vì thế có thể tìm D bằng cách chia đôi: thử một số ở giữa, đủ hàng thì tìm nhỏ hơn, chưa đủ thì tìm lớn hơn.
Trường hợp chậm nhất là một người thợ mỗi ngày làm một sản phẩm, làm một ngày nghỉ một ngày. Khi đó cần chưa tới 2 x M ngày, lấy số này làm mốc trên.
''', ['2 20\n3 2\n1 4', '1 7\n2 3'], lambda r: f"{(n := r.randint(1, 4))} {r.randint(1, 60)}\n" + '\n'.join(f'{r.randint(1, 5)} {r.randint(1, 5)}' for _ in range(n)), _cn2,
    an=[('1 1\n1 1', 'Chỉ cần một sản phẩm.'), ('1 5\n1 1', 'Làm một ngày nghỉ một ngày.'), ('3 12\n2 1\n2 2\n2 3', 'Có ngày nhiều người cùng nghỉ.')],
    lon=[('1 1000000000000000\n1 1', 'Người thợ làm chậm nhất.'), (['100 1000000000000000\n', L(3, 99, [1, 1000], [1, 9]), '\n1 1000000000000000'], 'N và M lớn nhất.'), ('2 999999999999999\n1000000000000000 1000000000000000\n1 1', 'Làm xong ngay trong ngày đầu.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]'}, ngoai=('D',))


def _mt(r):
    m, n = r.randint(1, 4), r.randint(1, 4)
    ra = [f'{m} {n} {(q := r.randint(1, 5))}', *(' '.join(map(str, r.sample(range(1, n + 1), n))) for _ in range(m))]
    return '\n'.join([*ra, *(f'{r.randint(1, m)} {r.randint(1, n)}' for _ in range(q))])


def _mt2(t):
    (m, n, _), *d = dong(t)
    tot = max([[d[i][j] for j in cot] for i in hang] for hang in permutations(range(m)) for cot in permutations(range(n)))
    return [tot[x - 1][y - 1] for x, y in d[m:]]


bai('icpc21mb-k', 5, 'Sắp xếp hàng và cột, so sánh theo thứ tự từ điển', '''
Cho bảng số gồm M hàng và N cột. Mỗi hàng là một cách sắp xếp của các số từ 1 đến N. Được đổi chỗ hai hàng bất kỳ hoặc hai cột bất kỳ, làm bao nhiêu lần tùy ý.
So sánh hai bảng như sau: đọc các ô từ hàng đầu đến hàng cuối, mỗi hàng đọc từ trái sang phải. Ở ô đầu tiên mà hai bảng khác nhau, bảng nào có số lớn hơn thì bảng đó lớn hơn.
Gọi B là bảng lớn nhất nhận được từ bảng đã cho. Có Q câu hỏi, mỗi câu hỏi yêu cầu cho biết số nằm ở hàng X, cột Y của bảng B.
Vào: dòng đầu là M, N và Q; M dòng tiếp theo, mỗi dòng gồm N số của một hàng; Q dòng cuối, mỗi dòng gồm X và Y.
Ra: gồm Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ M, N ≤ 40, 1 ≤ Q ≤ 200, 1 ≤ X ≤ M, 1 ≤ Y ≤ N.
''', '''
m, n, q = map(int, input().split())
bang = [list(map(int, input().split())) for _ in range(m)]

b = []
for dau in bang:
    # Đưa hàng này lên đầu: phải xếp các cột để nó giảm dần
    cot = sorted(range(n), key=lambda j: -dau[j])
    # Các cột đã cố định thì chỉ còn xếp các hàng giảm dần
    moi = sorted(([hang[j] for j in cot] for hang in bang), reverse=True)
    b = max(b, moi)

for _ in range(q):
    x, y = map(int, input().split())
    print(b[x - 1][y - 1])
''', '''
Hàng đầu tiên của bảng lớn nhất phải là N, N - 1, ..., 2, 1. Hàng nào của bảng cũng có thể trở thành hàng đầu này, chỉ cần xếp lại các cột cho phù hợp.
Thử lần lượt từng hàng làm hàng đầu. Khi đã chọn hàng đầu thì thứ tự các cột được xác định hoàn toàn.
Các cột đã cố định, chỉ còn đổi chỗ các hàng. Bảng lớn nhất khi các hàng được xếp giảm dần theo thứ tự so sánh trong đề.
Python so sánh hai danh sách đúng theo cách này: gặp phần tử khác nhau đầu tiên thì quyết định. Vì vậy dùng ngay sorted cho các hàng và max cho các bảng.
''', ['3 3 3\n2 1 3\n1 2 3\n3 1 2\n1 1\n2 1\n3 2', '2 2 2\n1 2\n1 2\n1 2\n2 1'], _mt, _mt2,
    an=[('1 1 1\n1\n1 1', 'Bảng chỉ có một ô.'), ('1 5 2\n3 5 1 2 4\n1 1\n1 5', 'Bảng chỉ có một hàng.'), ('4 1 1\n1\n1\n1\n1\n4 1', 'Bảng chỉ có một cột.')],
    lon=[(['40 40 200\n', '\n'.join(' '.join(str((j * [1, 3, 7, 9, 11, 13, 17, 19][i % 8] + i * i) % 40 + 1) for j in range(40)) for i in range(40)), '\n', L(5, 200, [1, 40], [1, 40])], 'M, N và Q lớn nhất.'), (['40 40 100\n', X(20, ' '.join(map(str, range(1, 41))) + '\n' + ' '.join(map(str, range(40, 0, -1))), '\n'), '\n', L(6, 100, [20, 40], [1, 40])], 'Nhiều hàng giống nhau.')],
    ten={'X': '[x[0] for x in dong[dong[0][0]+1:]]', 'Y': '[x[1] for x in dong[dong[0][0]+1:]]'}, ngoai=('B',))


def _tapcon(r):
    ra = []
    for _ in range(r.randint(1, 3)):
        n = r.randint(1, 8)
        ra += [str(n), ' '.join(str(r.randint(1, n)) for _ in range(n))]
    return '\n'.join([*ra, '0'])


def _tapcon2(t):
    kq = []
    for a in dong(t)[1::2]:
        dem = 0
        for s in range(1, 1 << len(a)):
            tap = {i + 1 for i in range(len(a)) if s >> i & 1}
            den = {a[i - 1] for i in tap}
            dem += not den <= tap and not tap <= den
        kq.append(dem % 998244353)
    return kq


bai('icpc21mb-l', 5, 'Đồ thị hàm, đếm bằng phần bù', '''
Cho dãy A gồm N số, mỗi số từ 1 đến N. Hãy đếm số tập con S của tập các số từ 1 đến N thỏa cả hai điều kiện:
Có ít nhất một số x thuộc S mà A_x không thuộc S.
Có ít nhất một số y thuộc S mà không có số x nào thuộc S để A_x = y.
Dữ liệu gồm nhiều dãy. Với mỗi dãy, in kết quả trên một dòng.
Vào: mỗi dãy gồm hai dòng, dòng đầu là số N, dòng sau gồm N số A_i. Sau dãy cuối cùng là một dòng chỉ có số 0.
Ra: với mỗi dãy, in số dư khi chia số tập con cho 998244353.
Giới hạn: có từ 1 đến 200 dãy, N ≥ 1, tổng các số N không quá 20000, 1 ≤ A_i ≤ N.
''', '''
MOD = 998244353

while True:
    n = int(input())
    if n == 0:
        break
    a = [0, *map(int, input().split())]
    # Vẽ mũi tên từ x tới A_x. Đếm các tập đóng: có x thì phải có A_x
    con_tro_vao = [0] * (n + 1)
    for x in a[1:]:
        con_tro_vao[x] += 1
    # tich[v]: số cách chọn trong các nhánh đi vào v khi v đã được chọn
    tich = [1] * (n + 1)
    hang = [v for v in range(1, n + 1) if con_tro_vao[v] == 0]
    for v in hang:
        # Không chọn v thì cả nhánh phải bỏ trống, đó là một cách
        cha = a[v]
        tich[cha] = tich[cha] * (1 + tich[v]) % MOD
        con_tro_vao[cha] -= 1
        if con_tro_vao[cha] == 0:
            hang.append(cha)
    # Các đỉnh còn lại nằm trên vòng tròn: chọn cả vòng hoặc không chọn đỉnh nào
    tap_dong = 1
    for v in range(1, n + 1):
        if con_tro_vao[v] > 0:
            ca_vong, x = 1, v
            while con_tro_vao[x] > 0:
                con_tro_vao[x] = 0
                ca_vong = ca_vong * tich[x] % MOD
                x = a[x]
            tap_dong = tap_dong * (1 + ca_vong) % MOD
    print((pow(2, n, MOD) - tap_dong) % MOD)
''', '''
Vẽ mũi tên từ mỗi số x tới số A_x. Hãy đếm các tập không thỏa điều kiện rồi lấy 2 mũ N trừ đi.
Tập vi phạm điều kiện đầu là tập đóng: có x thì phải có A_x. Tập vi phạm điều kiện sau là tập mà số nào cũng có mũi tên từ một số trong tập đi tới. Tập như vậy có k số thì k mũi tên phải tới đủ k số khác nhau, nên nó gồm trọn các vòng tròn và cũng là tập đóng. Vậy chỉ cần đếm các tập đóng.
Mỗi nhóm số nối với nhau gồm một vòng tròn và các nhánh cây đi vào vòng. Với một số v trên nhánh: không chọn v thì mọi số đi tới v cũng không được chọn, chọn v thì các nhánh đi vào v được chọn độc lập. Vậy số cách bằng 1 cộng tích số cách của các nhánh.
Các số trên một vòng tròn phải được chọn hết hoặc không chọn số nào. Tính các nhánh từ ngoài vào trong bằng cách lần lượt bỏ đi những số không còn mũi tên nào tới, phần còn lại chính là các vòng tròn.
''', ['3\n2 3 1\n4\n1 1 2 2\n0', '2\n1 2\n0'], _tapcon, _tapcon2,
    an=[('1\n1\n0', 'Chỉ có một số, không tập nào thỏa.'), ('5\n2 3 4 5 5\n0', 'Các mũi tên nối thành một hàng.'), ('6\n2 1 4 3 6 5\n0', 'Ba vòng tròn, mỗi vòng hai số.')],
    lon=[(['20000\n', R(3, 20000, 1, 20000), '\n0'], 'N lớn nhất.'), (['20000\n', ' '.join(map(str, [*range(2, 20001), 1])), '\n0'], 'Một vòng tròn rất lớn.'), ([X(200, '100\n' + ' '.join(str(max(i // 2, 1)) for i in range(1, 101)), '\n'), '\n0'], 'Nhiều dãy nhất.')],
    ten={'N': '[x[0] for x in dong[:-1:2]]', 'A': '[y for x in dong[1::2] for y in x]'}, ngoai=('S', 'x', 'y'))


def _dt(r):
    n = r.randint(2, 5)
    canh = [(u, v) for u in range(1, n + 1) for v in range(1, n + 1) if u != v]
    duong = [1, *r.sample(range(2, n), r.randint(0, n - 2)), n]
    chon = {*zip(duong, duong[1:]), *((u, v) for u, v in r.sample(canh, r.randint(0, min(4, len(canh)))) if u < v or r.random() < 0.3)}
    chon = r.sample(sorted(chon), len(chon))
    return '\n'.join([f'{n} {len(chon)}', *(f'{u} {v} {r.randint(1, 9)}' for u, v in chon)])


def _dt2(t):
    (n, m), *canh = dong(t)
    tot = -1
    for chon in range(1 << m):
        thay, hang = {(1, 0)}, [(1, 0)]
        for u, k in hang:
            for i, (a, b, _) in enumerate(canh):
                moi = b, min(2, k + (chon >> i & 1))
                if a == u and moi not in thay:
                    thay.add(moi)
                    hang.append(moi)
        if (n, 1) in thay and (n, 0) not in thay and (n, 2) not in thay:
            gia = sum(c for i, (_, _, c) in enumerate(canh) if chon >> i & 1)
            tot = gia if tot < 0 else min(tot, gia)
    return tot


bai('icpc21mb-m', 5, 'Luồng cực đại, lát cắt nhỏ nhất', '''
Thành phố có N ngã tư và M con đường một chiều. Con đường thứ i đi từ ngã tư U_i tới ngã tư V_i, chi phí đặt trạm thu phí trên đường này là C_i. Một lộ trình bắt đầu ở ngã tư 1, kết thúc ở ngã tư N, có thể đi qua một con đường hay một ngã tư nhiều lần, kể cả đi qua ngã tư N rồi quay lại.
Cần chọn một số con đường để đặt trạm thu phí sao cho mọi lộ trình đều gặp trạm đúng một lần. Đi qua một con đường có trạm hai lần thì tính là gặp trạm hai lần.
Hãy tìm tổng chi phí nhỏ nhất.
Vào: dòng đầu là N và M; M dòng tiếp theo, mỗi dòng gồm U_i, V_i và C_i. Từ một ngã tư tới một ngã tư khác có nhiều nhất một con đường. Luôn có ít nhất một lộ trình.
Ra: tổng chi phí nhỏ nhất, hoặc -1 nếu không có cách đặt nào.
Giới hạn: 2 ≤ N ≤ 40, 1 ≤ M ≤ 300, 1 ≤ U_i, V_i ≤ N, 1 ≤ C_i ≤ 10^9.
''', '''
VO_CUNG = 10 ** 15
n, m = map(int, input().split())
duong = [tuple(map(int, input().split())) for _ in range(m)]

def toi_duoc(goc, canh):
    """Các ngã tư tới được từ goc."""
    ds = [goc]
    for u in ds:
        ds += {b for a, b in canh if a == u} - set(ds)
    return set(ds)

# Chỉ quan tâm các ngã tư nằm trên ít nhất một lộ trình
co_ich = toi_duoc(1, [(u, v) for u, v, c in duong]) & toi_duoc(n, [(v, u) for u, v, c in duong])
suc_chua = [[0] * (n + 1) for _ in range(n + 1)]
for u, v, c in duong:
    if u in co_ich and v in co_ich:
        suc_chua[u][v] += c
        # Không được đi từ phía sau trạm về lại phía trước trạm
        suc_chua[v][u] += VO_CUNG

luong = 0
while luong < VO_CUNG:
    # Tìm một đường từ 1 tới N còn tăng luồng được
    truoc = {1: 0}
    hang = [1]
    for u in hang:
        for v in range(1, n + 1):
            if v not in truoc and suc_chua[u][v] > 0:
                truoc[v] = u
                hang.append(v)
    if n not in truoc:
        break
    canh = []
    v = n
    while v != 1:
        canh.append((truoc[v], v))
        v = truoc[v]
    them = min(suc_chua[u][v] for u, v in canh)
    for u, v in canh:
        suc_chua[u][v] -= them
        suc_chua[v][u] += them
    luong += them
print(luong if luong < VO_CUNG else -1)
''', '''
Chia các ngã tư thành hai phía: phía trước trạm (chứa ngã tư 1) và phía sau trạm (chứa ngã tư N). Con đường có trạm là con đường đi từ phía trước sang phía sau.
Mỗi lộ trình phải gặp trạm đúng một lần, nên không được có con đường nào đi từ phía sau về phía trước. Nếu có thì lộ trình đi qua đó sẽ phải gặp trạm lần nữa.
Đây là bài toán lát cắt nhỏ nhất, giá trị của nó bằng luồng lớn nhất từ 1 tới N. Để cấm đi ngược từ phía sau về phía trước, với mỗi con đường thêm một đường ngược chiều có sức chứa vô cùng lớn.
Chỉ xét những con đường nằm trên ít nhất một lộ trình: ngã tư đầu tới được từ 1 và ngã tư cuối tới được N. Mỗi bước tìm một đường còn tăng luồng được bằng cách loang rồi đẩy thêm luồng. Luồng lớn hơn mọi tổng chi phí nghĩa là không có cách đặt nào.
''', ['5 6\n1 2 4\n2 5 7\n1 3 5\n3 4 2\n4 5 6\n2 4 3', '3 3\n1 2 5\n2 1 1\n2 3 6', '2 2\n1 2 3\n2 1 3'], _dt, _dt2,
    an=[('2 1\n1 2 1000000000', 'Chỉ có một con đường.'), ('4 4\n1 2 3\n2 4 3\n3 2 1\n2 3 1', 'Có hai con đường đi qua lại giữa ngã tư 2 và 3.'), ('5 5\n1 2 9\n2 5 8\n1 3 1\n4 5 1\n4 3 2', 'Có con đường không nằm trên lộ trình nào.')],
    lon=[(['40 300\n', '\n'.join(f'{u} {u + d} {(u * 7919 + d * 104729) % 1000 * 1000000 + 1000000}' for u, d in [(u, d) for d in range(1, 10) for u in range(1, 41 - d)][:300])], 'N và M lớn nhất, mọi con đường đi về phía số lớn hơn.'), (['40 300\n', '1 40 5\n', E(3, 40, 299, [1, 1000000000])], 'Các con đường đi theo mọi hướng.')],
    ten={'U': '[x[0] for x in dong[1:]]', 'V': '[x[1] for x in dong[1:]]', 'C': '[x[2] for x in dong[1:]]'})
