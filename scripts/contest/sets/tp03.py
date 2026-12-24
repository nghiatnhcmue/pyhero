"""Đề ôn thi cấp Thành phố số 3."""
import re

from kit import G, Q, R, S, X, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Số ẩn trong tin nhắn
def _tin(r):
    return ''.join(r.choice(['a', 'k', 'Xy', 'b']) + r.choice(['', str(r.randint(0, 99)), str(r.randint(0, 999999)), '007', '13'])
                   for _ in range(r.randint(1, 6)))[r.randint(0, 1):] or 'a'


def _tin2(t):
    a = [int(x) for x in re.findall(r'\d+', t)]
    return [sum(a), max((x for x in a if x > 1 and all(x % d for d in range(2, int(x ** 0.5) + 1))), default=-1)]


bai('tp03-a', 4, 'Xử lý chuỗi, kiểm tra số nguyên tố', '''
Một tin nhắn là chuỗi S chỉ gồm chữ cái tiếng Anh và chữ số. Các chữ số đứng liền nhau tạo thành một số, lấy dài nhất có thể. Ví dụ chuỗi ab12c007x5 chứa ba số là 12, 7 và 5.
Hãy tính tổng các số có trong tin nhắn và tìm số nguyên tố lớn nhất trong các số đó.
Vào: một dòng là chuỗi S.
Ra: dòng đầu là tổng các số, bằng 0 nếu tin nhắn không có số nào; dòng hai là số nguyên tố lớn nhất, hoặc -1 nếu không có.
Giới hạn: S có từ 1 tới 10^5 ký tự, mỗi nhóm chữ số liền nhau có không quá 6 chữ số.
''', '''
def la_nguyen_to(x):
    if x < 2:
        return False
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return True


s = input()
cac_so = []
nhom = ''
# Thêm một dấu cách ở cuối để nhóm chữ số cuối cùng cũng được chốt lại
for c in s + ' ':
    if c.isdigit():
        nhom += c
    elif nhom:
        cac_so.append(int(nhom))
        nhom = ''
lon_nhat = -1
for x in cac_so:
    if x > lon_nhat and la_nguyen_to(x):
        lon_nhat = x
print(sum(cac_so))
print(lon_nhat)
''', '''
Duyệt từng ký tự: gặp chữ số thì nối vào nhóm đang có, gặp chữ cái thì nhóm kết thúc.
Đừng bỏ sót nhóm chữ số nằm ở cuối chuỗi. Hàm int() tự bỏ các số 0 đứng đầu.
Có danh sách số rồi thì tổng dùng sum(). Với số nguyên tố, chỉ cần kiểm tra những số lớn hơn số tốt nhất đang có, và thử chia tới căn bậc hai.
''', ['ab12c007x5', 'Python'], _tin, _tin2,
    an=[('7', 'Chuỗi chỉ có một ký tự.'), ('a1b0c9', 'Có số nhưng không có số nguyên tố.'), ('999983x999984', 'Nhóm chữ số ở đầu và ở cuối chuỗi.')],
    lon=[([R(5, 36, 100000, 999999, 'z'), 'abcd'], 'Chuỗi dài 255 ký tự.'), ([R(5, 14285, 100000, 999999, 'k'), 'Xxxxxx'], 'Chuỗi dài 10^5 ký tự, có hơn 14 nghìn số.'),
         ([S(7, 100000, 'abcXYZ')], 'Chuỗi rất dài, không có chữ số nào.')],
    phan=(60, 'S dài không quá 255 ký tự', lambda t: len(t) <= 255))


# ---------------------------------------------------------------- Bài 2. Qua sông
def _song(r):
    w = r.randint(1, 20)
    a = [r.randint(1, w) for _ in range(r.randint(1, 8))]
    return f"{len(a)} {w}\n{' '.join(map(str, a))}"


def _song2(t):
    n, w, *a = so(t)

    def it_nhat(con):
        if not con:
            return 0
        dau, *sau = con
        return 1 + min([it_nhat(sau)] + [it_nhat(sau[:i] + sau[i + 1:]) for i in range(len(sau)) if a[dau] + a[sau[i]] <= w])
    return it_nhat(list(range(n)))


bai('tp03-b', 4, 'Tham lam và hai con trỏ', '''
Lớp học có N người cần qua sông, người thứ i nặng A_i kg. Mỗi chuyến thuyền chở được nhiều nhất 2 người và tổng cân nặng không vượt quá W kg. Người lái thuyền không tính vào số người và cân nặng.
Cần ít nhất bao nhiêu chuyến để đưa cả lớp qua sông?
Vào: dòng đầu là N và W; dòng hai là N số của dãy A.
Ra: số chuyến ít nhất.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ A_i ≤ W ≤ 10^9.
''', '''
n, w = map(int, input().split())
a = sorted(map(int, input().split()))
nhe = 0
nang = n - 1
chuyen = 0
while nhe <= nang:
    # Người nặng nhất còn lại chắc chắn đi chuyến này, rủ thêm người nhẹ nhất nếu được
    if a[nhe] + a[nang] <= w:
        nhe += 1
    nang -= 1
    chuyen += 1
print(chuyen)
''', '''
Muốn ít chuyến thì phải ghép được nhiều cặp nhất. Hãy xét người nặng nhất trước.
Nếu người nặng nhất không đi chung được với người nhẹ nhất thì không đi chung được với ai, phải đi một mình.
Nếu đi chung được với người nhẹ nhất thì ghép luôn hai người này. Sắp xếp cân nặng, đặt một con trỏ ở đầu nhẹ và một con trỏ ở đầu nặng rồi cho chúng tiến lại gần nhau.
''', ['5 100\n60 45 90 40 55', '4 50\n50 50 1 49'], _song, _song2,
    an=[('1 1\n1', 'Chỉ có một người.'), ('4 10\n5 5 5 5', 'Hai người nặng đúng bằng W.')],
    lon=[(['1000 100000\n', R(3, 1000, 1, 100000)], 'N = 1000.'), (['100000 1000000000\n', R(4, 100000, 1, 1000000000)], 'Với mỗi người lại đi tìm người ghép cùng thì sẽ quá giờ.'),
         (['99999 700000000\n700000000 ', R(5, 99998, 200000000, 500000000)], 'Số người là số lẻ.')],
    phan=(50, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))


# ---------------------------------------------------------------- Bài 3. Hai mật mã
def _ma(r):
    abc = r.choice(['ab', 'abc', 'abcde'])
    return '\n'.join(''.join(r.choice(abc) for _ in range(r.randint(1, 8))) for _ in range(2))


def _ma2(t):
    s, u = t.split('\n')

    def cac_phan(x):
        return {''.join(c for i, c in enumerate(x) if chon >> i & 1) for chon in range(1 << len(x))}
    return len(s) + len(u) - 2 * max(map(len, cac_phan(s) & cac_phan(u)))


bai('tp03-c', 5, 'Quy hoạch động trên hai chuỗi', '''
Có hai mật mã S và T, mỗi mật mã là một chuỗi chữ cái thường. Mỗi lần được xóa một ký tự bất kỳ ở một trong hai chuỗi. Hai chuỗi rỗng được coi là giống nhau.
Cần xóa ít nhất bao nhiêu lần để hai chuỗi giống hệt nhau?
Vào: dòng đầu là chuỗi S; dòng hai là chuỗi T.
Ra: số lần xóa ít nhất.
Giới hạn: mỗi chuỗi có từ 1 tới 800 ký tự.
''', '''
s = input()
t = input()
m, n = len(s), len(t)
# truoc[j]: độ dài phần giữ lại chung dài nhất của s[:i-1] và t[:j], nay[j] ứng với s[:i]
truoc = [0] * (n + 1)
for i in range(1, m + 1):
    nay = [0] * (n + 1)
    for j in range(1, n + 1):
        if s[i - 1] == t[j - 1]:
            nay[j] = truoc[j - 1] + 1
        else:
            nay[j] = max(truoc[j], nay[j - 1])
    truoc = nay
print(m + n - 2 * truoc[n])
''', '''
Xóa ít nhất nghĩa là giữ lại nhiều nhất. Phần giữ lại phải xuất hiện theo đúng thứ tự trong cả hai chuỗi.
Phần chung dài nhất gọi là dãy con chung dài nhất. Biết độ dài L của nó thì số lần xóa là |S| + |T| - 2L.
Gọi f[i][j] là độ dài phần chung dài nhất của i ký tự đầu của S và j ký tự đầu của T. Hai ký tự cuối giống nhau thì f[i][j] = f[i-1][j-1] + 1, khác nhau thì bỏ một trong hai: f[i][j] = max(f[i-1][j], f[i][j-1]).
''', ['hocsinh\nhocvien', 'abc\nabc'], _ma, _ma2,
    an=[('a\nb', 'Không có ký tự chung.'), ('aaaaaaaaaa\naaa', 'Một chuỗi nằm trọn trong chuỗi kia.')],
    lon=[([S(3, 800, 'abcd'), '\n', S(4, 800, 'abcd')], 'Hai chuỗi dài 800 ký tự: thử mọi cách xóa sẽ không bao giờ xong.'),
         ([S(5, 800, 'xyz'), '\n', S(6, 500, 'uvwxyz')], 'Hai chuỗi dài khác nhau.')],
    phan=(50, 'mỗi chuỗi dài không quá 10 ký tự', lambda t: max(map(len, t.split('\n'))) <= 10))


# ---------------------------------------------------------------- Bài 4. Trạm cứu hỏa
def _tram(r):
    m, n = r.randint(1, 5), r.randint(1, 5)
    o = [[r.choice('....##T'[:r.choice([5, 6, 7])]) for _ in range(n)] for _ in range(m)]
    o[r.randrange(m)][r.randrange(n)] = 'T'
    return f'{m} {n}\n' + '\n'.join(map(''.join, o))


def _tram2(t):
    dau, *o = t.split('\n')
    m, n = map(int, dau.split())
    vo_cung = 10 ** 6
    tg = {(i, j): 0 if o[i][j] == 'T' else vo_cung for i in range(m) for j in range(n) if o[i][j] != '#'}
    for _ in range(m * n):
        for i, j in tg:
            tg[i, j] = min([tg[i, j]] + [tg.get(k, vo_cung) + 1 for k in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1))])
    xa = max(tg.values())
    return -1 if xa >= vo_cung else xa


_DAI = '.' * 300 + '\n' + '#' * 299 + '.\n' + '.' * 300 + '\n.' + '#' * 299

bai('tp03-d', 5, 'Loang theo chiều rộng từ nhiều điểm', '''
Bản đồ khu phố là bảng M hàng, N cột. Mỗi ô là trạm cứu hỏa (chữ T), đường đi (dấu chấm) hoặc nhà dân (dấu #). Khi có báo cháy, xe từ các trạm xuất phát cùng lúc. Mỗi phút xe đi được sang một ô chung cạnh, chỉ đi qua ô đường hoặc ô trạm, không đi xuyên nhà dân và không ra khỏi bản đồ.
Hỏi sau ít nhất bao nhiêu phút thì ô đường nào cũng đã có xe tới?
Vào: dòng đầu là M và N; M dòng sau, mỗi dòng N ký tự. Bản đồ luôn có ít nhất một trạm.
Ra: số phút ít nhất, hoặc -1 nếu có ô đường mà không xe nào tới được.
Giới hạn: 1 ≤ M, N ≤ 300.
''', '''
from collections import deque

m, n = map(int, input().split())
ban_do = [input() for _ in range(m)]
phut = [[-1] * n for _ in range(m)]
hang_doi = deque()
for i in range(m):
    for j in range(n):
        if ban_do[i][j] == 'T':
            phut[i][j] = 0
            hang_doi.append((i, j))
lau_nhat = 0
while hang_doi:
    i, j = hang_doi.popleft()
    lau_nhat = phut[i][j]
    for x, y in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
        if 0 <= x < m and 0 <= y < n and ban_do[x][y] == '.' and phut[x][y] < 0:
            phut[x][y] = phut[i][j] + 1
            hang_doi.append((x, y))
for i in range(m):
    for j in range(n):
        if ban_do[i][j] == '.' and phut[i][j] < 0:
            lau_nhat = -1
print(lau_nhat)
''', '''
Với một trạm, loang theo chiều rộng cho biết thời gian ngắn nhất tới từng ô. Loang riêng cho từng trạm rồi lấy nhỏ nhất thì đúng nhưng chậm khi có nhiều trạm.
Xe ở các trạm chạy cùng lúc, nên có thể loang một lần duy nhất từ tất cả các trạm.
Đưa mọi trạm vào hàng đợi với thời gian 0 rồi loang như bình thường. Ô được tới sau cùng cho đáp án. Loang xong mà còn ô đường chưa tới thì in -1.
''', ['3 4\nT..#\n.#..\n...T', '2 3\nT#.\n.#.'], _tram, _tram2,
    an=[('1 1\nT', 'Không có ô đường nào.'), ('1 5\nT...T', 'Hai trạm ở hai đầu đường.')],
    lon=[(['20 20\nT', X(19, '.'), '\n', G(5, 19, 20, '.........#')], 'Bảng 20 × 20.'), (['300 300\nT', _DAI[1:], '\n', X(74, _DAI, '\n')], 'Đường đi ngoằn ngoèo dài hàng chục nghìn ô.'),
         (['300 300\n', G(6, 300, 300, '.................................T')], 'Rất nhiều trạm: loang riêng từng trạm sẽ quá giờ.')],
    phan=(50, 'M, N ≤ 20', lambda t: max(map(int, t.split('\n')[0].split())) <= 20))


# ---------------------------------------------------------------- Bài 5. Mực nước sông
def _nuoc(r):
    n, q = r.randint(1, 9), r.randint(1, 6)
    doan = [sorted(r.randint(1, n) for _ in range(2)) for _ in range(q)]
    return f"{n} {q}\n{' '.join(str(r.randint(0, 20)) for _ in range(n))}\n" + '\n'.join(f'{a} {b}' for a, b in doan)


def _nuoc2(t):
    _, a, *doan = dong(t)
    return sum(max(a[x - 1:y]) - min(a[x - 1:y]) for x, y in doan)


bai('tp03-e', 5, 'Bảng thưa cho truy vấn lớn nhất, nhỏ nhất', '''
Trạm quan trắc ghi mực nước sông trong N giờ liên tiếp, giờ thứ i là A_i xăng-ti-mét. Có Q lần phân tích, mỗi lần xét các giờ từ l tới r và tính độ chênh: mực nước cao nhất trừ mực nước thấp nhất trong những giờ đó.
Hãy tính tổng độ chênh của Q lần phân tích.
Vào: dòng đầu là N và Q; dòng hai là N số của dãy A; Q dòng sau, mỗi dòng gồm hai số l r.
Ra: tổng độ chênh.
Giới hạn: 1 ≤ N, Q ≤ 50000, 0 ≤ A_i ≤ 10^6, 1 ≤ l ≤ r ≤ N.
''', '''
import sys

doc = sys.stdin.readline
n, q = map(int, doc().split())
a = list(map(int, doc().split()))
# cao[k][i], thap[k][i]: lớn nhất, nhỏ nhất trong 2^k giờ liền nhau bắt đầu từ vị trí i
cao = [a]
thap = [a]
dai = 1
while 2 * dai <= n:
    cao.append(list(map(max, cao[-1], cao[-1][dai:])))
    thap.append(list(map(min, thap[-1], thap[-1][dai:])))
    dai *= 2
tong = 0
for _ in range(q):
    l, r = map(int, doc().split())
    k = (r - l + 1).bit_length() - 1
    # Hai đoạn dài 2^k, một đoạn bắt đầu ở l, một đoạn kết thúc ở r, phủ kín từ l tới r
    x = l - 1
    y = r - 2 ** k
    tong += max(cao[k][x], cao[k][y]) - min(thap[k][x], thap[k][y])
print(tong)
''', '''
Mỗi lần phân tích lại duyệt từ l tới r thì đúng nhưng quá chậm khi các đoạn dài.
Tính trước giá trị lớn nhất, nhỏ nhất của mọi đoạn có độ dài 1, 2, 4, 8, ... Đoạn dài 2^k ghép từ hai đoạn dài 2^(k-1).
Khi hỏi đoạn từ l tới r, lấy k lớn nhất mà 2^k không vượt quá độ dài đoạn. Hai đoạn dài 2^k, một bắt đầu ở l và một kết thúc ở r, phủ kín đoạn cần hỏi. Phần chồng lên nhau không làm sai kết quả lớn nhất, nhỏ nhất. Mỗi lần hỏi chỉ cần vài phép so sánh.
''', ['5 3\n3 8 1 6 4\n1 5\n2 3\n4 4', '2 1\n7 2\n1 2'], _nuoc, _nuoc2,
    an=[('1 1\n5\n1 1', 'Chỉ có một giờ.')],
    lon=[(['1000 1000\n', R(3, 1000, 0, 1000000), '\n', Q(4, 1000, 1000)], 'N = 1000, Q = 1000.'),
         (['50000 50000\n', R(5, 49999, 0, 999999), ' 1000000\n', Q(6, 50000, 50000)], 'Duyệt lại từng đoạn sẽ quá giờ.')],
    phan=(40, 'N, Q ≤ 1000', lambda t: max(so(t)[:2]) <= 1000),
    ten={'l': '[d[0] for d in dong[2:]]', 'r': '[d[1] for d in dong[2:]]'})
