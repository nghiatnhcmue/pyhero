"""Olympic Tin học Sinh viên 2020, khối Chuyên tin. PyHero viết lại đề, lời giải và test. Chưa đọc được đề bài 3."""
from itertools import combinations, product

from kit import R, S, X, bai, dong, so

bai('osv20ct-a', 4, 'Đếm bội số trong một đoạn', '''
Dọc một con đường có các cột mốc đánh số từ L đến R. Người ta sơn phản quang cho các cột mốc này. Cột mốc số X cần sơn K lớp, trong đó K là số lớn nhất sao cho X chia hết cho 2^K. Ví dụ cột số 12 cần 2 lớp vì 12 chia hết cho 4 nhưng không chia hết cho 8, còn cột số 7 thì không cần sơn.
Hỏi phải sơn tất cả bao nhiêu lớp?
Vào: một dòng gồm hai số L và R.
Ra: tổng số lớp sơn.
Giới hạn: 1 ≤ L ≤ R ≤ 10^18.
''', '''
def tong(n):
    """Tổng số lớp sơn của các cột từ 1 đến n."""
    lop = 0
    while n > 0:
        # Lần thứ k: cộng số bội của 2^k
        n //= 2
        lop += n
    return lop

l, r = map(int, input().split())
print(tong(r) - tong(l - 1))
''', '''
Tính tổng từ L đến R bằng cách lấy tổng từ 1 đến R trừ đi tổng từ 1 đến L - 1.
Đừng xét từng cột, hãy xét từng lớp sơn. Lớp thứ nhất có ở mọi cột chia hết cho 2, lớp thứ hai có ở mọi cột chia hết cho 4, lớp thứ ba có ở mọi cột chia hết cho 8.
Từ 1 đến N có N // 2 số chia hết cho 2, N // 4 số chia hết cho 4, N // 8 số chia hết cho 8. Cộng tất cả lại, chỉ mất khoảng 60 phép chia dù N tới 10^18.
''', ['5 12', '7 7'], lambda r: f'{(a := r.randint(1, 60))} {a + r.randint(0, 40)}',
    lambda t: sum(len(bin(x)) - len(bin(x).rstrip('0')) for x in range(so(t)[0], so(t)[1] + 1)),
    an=[('1 1', 'Chỉ có cột số 1.'), ('64 64', 'Chỉ có một cột, là lũy thừa của 2.')],
    lon=[('1 1000000000000000000', 'Đoạn dài nhất.'), ('1000000000000000000 1000000000000000000', 'L và R cùng lớn nhất.'), ('576460752303423488 987654321987654321', 'Đoạn bất kỳ.')])


def _dd(r):
    n, m = r.randint(2, 4), r.randint(2, 4)
    return '\n'.join([f'{n} {m}', *(' '.join(str(r.choice([0, 1, 2, 3, 4, 5, 6, 8, 10, 20, 25, 50])) for _ in range(m)) for _ in range(n))])


def _dd2(t):
    (n, m), *a = dong(t)
    ds = []
    for xuong in combinations(range(n + m - 2), n - 1):
        duong = ''.join('D' if i in xuong else 'P' for i in range(n + m - 2))
        x = y = 0
        tich = a[0][0]
        for c in duong:
            x, y = x + (c == 'D'), y + (c == 'P')
            tich *= a[x][y]
        ds.append((len(str(tich)) - len(str(tich).rstrip('0')), duong))
    return list(min(ds))


bai('osv20ct-b', 5, 'Quy hoạch động trên lưới, đếm thừa số 2 và 5', '''
Cho một bảng gồm N hàng và M cột, mỗi ô ghi một số nguyên không âm. Bạn đi từ ô góc trên bên trái tới ô góc dưới bên phải. Mỗi bước đi xuống ô bên dưới, ghi là chữ D, hoặc sang ô bên phải, ghi là chữ P.
Nhân tất cả các số ghi trên những ô đã đi qua, kể cả ô đầu và ô cuối. Hãy chọn đường đi để tích đó có ít chữ số 0 ở tận cùng nhất. Nếu tích bằng 0 thì coi như có một chữ số 0 ở tận cùng.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm M số.
Ra: dòng đầu là số chữ số 0 ít nhất; dòng hai là đường đi, viết bằng các chữ D và P. Nếu có nhiều đường đi như vậy thì in ra đường đứng trước theo thứ tự từ điển.
Giới hạn: 2 ≤ N, M ≤ 100, các số trong bảng từ 0 đến 10^9.
''', '''
NHIEU = 10 ** 9
n, m = map(int, input().split())
bang = [list(map(int, input().split())) for _ in range(n)]

def dem(x, p):
    """Số lần x chia hết cho p. Không cho đi qua ô ghi số 0."""
    if x == 0:
        return NHIEU
    lan = 0
    while x % p == 0:
        x //= p
        lan += 1
    return lan

def it_nhat(p):
    """Đường đi có ít thừa số p nhất. Bằng nhau thì min tự chọn đường đứng trước theo thứ tự từ điển."""
    # tot[j]: (số thừa số, đường đi) từ ô ở cột j tới ô cuối
    tot = [(NHIEU, '')] * (m + 1)
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            if i == n - 1 and j == m - 1:
                lan, duong = 0, ''
            else:
                lan, duong = min((tot[j][0], 'D' + tot[j][1]), (tot[j + 1][0], 'P' + tot[j + 1][1]))
            tot[j] = (lan + dem(bang[i][j], p), duong)
    return tot[0]

cach = [it_nhat(2), it_nhat(5)]
for i in range(n):
    for j in range(m):
        if bang[i][j] == 0:
            # Đi qua ô ghi số 0 thì tích bằng 0
            cach.append((1, 'D' * i + 'P' * j + 'D' * (n - 1 - i) + 'P' * (m - 1 - j)))
print(*min(cach), sep='\\n')
''', '''
Mỗi chữ số 0 ở tận cùng sinh ra từ một thừa số 2 và một thừa số 5. Vậy số chữ số 0 bằng số nhỏ hơn trong hai số: số thừa số 2 và số thừa số 5 của tích.
Muốn số nhỏ hơn đó nhỏ nhất thì chỉ cần tìm đường đi có ít thừa số 2 nhất và đường đi có ít thừa số 5 nhất, rồi lấy đường tốt hơn. Mỗi đường tìm bằng quy hoạch động, đi ngược từ ô cuối về ô đầu.
Lưu cả đường đi dưới dạng chuỗi. So sánh hai cặp (số thừa số, chuỗi) bằng hàm min thì khi bằng nhau, Python tự chọn chuỗi đứng trước theo thứ tự từ điển.
Còn trường hợp đi qua ô ghi số 0 thì kết quả là 1. Với mỗi ô như vậy, đường đứng trước nhất là đi xuống hết rồi sang phải để tới ô đó, sau đó lại xuống hết rồi sang phải.
''', ['3 3\n2 5 1\n4 10 3\n5 2 7', '2 3\n10 0 10\n10 10 10', '2 2\n1 1\n1 1'], _dd, _dd2,
    an=[('2 2\n10 0\n0 10', 'Đường nào cũng qua số 0.'), ('3 2\n0 10\n10 10\n10 10', 'Số 0 ở ngay ô đầu.')],
    lon=[(['100 100\n', X(100, '1000000000 ' * 99 + '1000000000', '\n')], 'Mọi số đều lớn nhất.'), (['100 100\n', '\n'.join(' '.join(str(2 ** (i * j % 29)) if (i + j) % 3 else str(5 ** (i % 12)) for j in range(100)) for i in range(100))], 'Toàn lũy thừa của 2 và của 5.'), (['2 100\n', R(3, 100, 0, 1000000000), '\n', R(4, 100, 1, 1000000000)], 'Bảng chỉ có hai hàng.')],
    ngoai=('D', 'P'))


def _vca2(t):
    k, s = t.split('\n')
    k, tot = int(k), None
    for giu in product((0, 1), repeat=len(s)):
        o = [i for i, g in enumerate(giu) if g]
        if sorted(s[i] for i in o) == sorted('VCA' * k):
            gia = o[-1] - o[0] + 1 - len(o)
            tot = gia if tot is None else min(tot, gia)
    return -1 if tot is None else tot


bai('osv20ct-d', 5, 'Hai con trỏ', '''
Một chuỗi hạt gồm nhiều hạt màu xếp thành hàng, mỗi hạt thuộc một trong ba màu: V là vàng, C là cam, A là xanh. Người thợ muốn chuỗi còn lại đúng K hạt mỗi màu.
Tháo hạt ở đầu chuỗi hoặc ở cuối chuỗi rất dễ, không mất thời gian, tháo bao nhiêu hạt cũng được. Tháo một hạt nằm giữa chuỗi thì mất 1 phút, vì phải nối dây lại.
Hỏi người thợ cần ít nhất bao nhiêu phút?
Vào: dòng đầu là số K; dòng hai là chuỗi S mô tả các hạt từ đầu đến cuối chuỗi.
Ra: số phút ít nhất, hoặc -1 nếu không làm được.
Giới hạn: S có từ 1 tới 50000 ký tự, 1 ≤ K ≤ 50000.
''', '''
def it_nhat(k, s):
    con = {'V': 0, 'C': 0, 'A': 0}
    # thieu: số màu chưa đủ k hạt trong đoạn đang xét
    thieu = 3
    trai = 0
    tot = -1
    for phai, mau in enumerate(s):
        con[mau] += 1
        if con[mau] == k:
            thieu -= 1
        while thieu == 0:
            # Đoạn từ trai đến phai đã đủ, thử rút ngắn từ bên trái
            phut = phai - trai + 1 - 3 * k
            if tot == -1 or phut < tot:
                tot = phut
            con[s[trai]] -= 1
            if con[s[trai]] < k:
                thieu += 1
            trai += 1
    return tot

k = int(input())
print(it_nhat(k, input()))
''', '''
Tháo hạt ở hai đầu không mất thời gian, nên trước hết hãy chọn một đoạn liền nhau để giữ lại, rồi tháo các hạt thừa bên trong đoạn đó.
Đoạn được chọn phải có ít nhất K hạt mỗi màu. Khi đó số hạt phải tháo bằng độ dài đoạn trừ đi 3K. Vậy cần tìm đoạn ngắn nhất có đủ K hạt mỗi màu.
Dùng hai con trỏ: kéo đầu phải của đoạn từng hạt một, đếm số hạt mỗi màu. Khi đã đủ thì thử rút đầu trái cho tới khi thiếu.
Mỗi hạt được thêm vào một lần và bỏ ra nhiều nhất một lần, nên chỉ mất khoảng 2 lần độ dài chuỗi. Nếu không lúc nào đủ thì in ra -1.
''', ['1\nVVCCAVC', '2\nVCAACVV', '3\nVCAVCA'], lambda r: f"{r.choice([1, 1, 2, 3])}\n{''.join(r.choice('VCA') for _ in range(r.randint(1, 11)))}", _vca2,
    an=[('1\nVCA', 'Không phải tháo hạt nào.'), ('1\nV', 'Chuỗi chỉ có một hạt.')],
    lon=[(['50\n', S(3, 50000, 'VCA')], 'Chuỗi dài nhất.'), (['10000\n', X(20000, 'V'), X(10000, 'CA'), X(10000, 'V')], 'Các hạt cùng màu nằm liền nhau.'), (['50000\n', X(16666, 'VCA'), 'VC'], 'Cần quá nhiều hạt.')],
    ngoai=('V', 'C', 'A'))
