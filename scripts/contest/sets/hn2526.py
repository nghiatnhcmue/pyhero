"""HSG lớp 9 Hà Nội 2025-2026. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import A, R, S, L, U, X, bai, bo_de, dong

bo_de('hn2526', 'HSG lớp 9 Hà Nội 2025-2026', 'tinh', 2025, 150, [('Chợ xuân', 5), ('Cân bằng', 5), ('Khoảng cách', 4), ('Xóa đoạn', 3), ('Bắn súng', 3)])


# ---------------------------------------------------------------- Chợ xuân
def _cx2(t):
    n, k = map(int, t.split())
    for _ in range(7):
        n -= k
    return max(n, -1)


bai('hn2526-a', 4, 'Phép tính và rẽ nhánh', '''
Cô Lan có N đồng và muốn thuê một gian hàng ở chợ xuân đúng 7 ngày, mỗi ngày trả K đồng.
Hãy tính số tiền còn lại sau khi trả đủ tiền thuê. Nếu cô Lan không đủ tiền thuê cả 7 ngày thì in -1.
Vào: một dòng gồm hai số N và K.
Ra: số tiền còn lại, hoặc -1.
Giới hạn: 1 ≤ N ≤ 10^10, 1 ≤ K ≤ 10^9.
''', '''
n, k = map(int, input().split())
con_lai = n - 7 * k
if con_lai < 0:
    print(-1)
else:
    print(con_lai)
''', '''
Tiền thuê của cả 7 ngày là 7 × K đồng.
Lấy N trừ đi tiền thuê. Kết quả nhỏ hơn 0 nghĩa là không đủ tiền.
Khi N đúng bằng 7 × K thì cô Lan vẫn thuê được và còn lại 0 đồng, không phải -1.
''', ['1000 120', '500 100'], lambda r: f'{r.randint(1, 60)} {r.randint(1, 9)}', _cx2,
    an=[('700 100', 'Vừa đủ tiền thuê, còn lại 0 đồng.'), ('1 1', 'Số tiền nhỏ nhất.'), ('10000000000 1000000000', 'Số lớn nhất.'), ('6999999999 1000000000', 'Chỉ thiếu 1 đồng.')])


# ---------------------------------------------------------------- Cân bằng
def _cb(r):
    n = r.randint(1, 9)
    return f"{n} {r.randint(1, 4)}\n{' '.join(map(str, r.sample(range(-9, 10), n)))}"


def _cb2(t):
    (n, k), a = dong(t)
    return sum(sum(abs(x - y) == k for y in a) == 2 for x in a)


bai('hn2526-b', 4, 'Tra cứu bằng tập hợp', '''
Cho dãy gồm N số nguyên đôi một khác nhau A_1, A_2, ..., A_N và số K.
Số A_i được gọi là cân bằng nếu cả hai số A_i - K và A_i + K đều có trong dãy.
Hãy đếm các số cân bằng.
Vào: dòng đầu là N và K; dòng hai gồm N số của dãy.
Ra: số lượng số cân bằng.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ K ≤ 10^9, -10^9 ≤ A_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))
co = set(a)
dem = 0
for x in a:
    if x - k in co and x + k in co:
        dem += 1
print(dem)
''', '''
Với mỗi số x, cần biết nhanh hai số x - K và x + K có mặt trong dãy hay không.
Tìm trong danh sách phải dò từng số, dãy dài thì rất chậm. Hãy đưa cả dãy vào một tập hợp (set) trước.
Kiểm tra một số có trong tập hợp gần như tức thì, nên chỉ cần duyệt dãy một lần.
''', ['6 2\n1 3 5 7 10 12', '3 1\n4 8 6'], _cb, _cb2,
    an=[('1 1\n1000000000', 'Dãy chỉ có một số.'), ('3 1000000000\n0 -1000000000 1000000000', 'Các số cách nhau rất xa.')],
    lon=[(['100000 1\n', A(100000, -50000, 1)], 'N lớn nhất, các số liên tiếp.'), (['100000 7\n', U(3, 100000, -900000, 1, 9)], 'Dãy tăng với các khoảng cách ngẫu nhiên.')])


# ---------------------------------------------------------------- Khoảng cách
def _kc(r):
    s = ''.join(r.choice(r.choice(['az', 'abn', 'abcxyz', 'acegikmoqsuwy'])) for _ in range(r.randint(1, 9)))
    hoi = [sorted(r.choices(range(1, len(s) + 1), k=2)) for _ in range(r.randint(1, 5))]
    return '\n'.join([s, str(len(hoi)), *(f'{x} {y}' for x, y in hoi)])


def _kc2(t):
    s, _, *hoi = t.split('\n')
    ra = []
    for h in hoi:
        l, r = map(int, h.split())
        xa = 0
        for x in s[l - 1:r]:
            for y in s[l - 1:r]:
                buoc = 0
                while chr((ord(x) - 97 + buoc) % 26 + 97) != y:
                    buoc += 1
                if buoc <= 13:
                    xa = max(xa, buoc)
        ra.append(xa)
    return ra


bai('hn2526-c', 5, 'Mảng cộng dồn cho từng chữ cái', '''
Viết 26 chữ cái từ a tới z theo thứ tự quanh một vòng tròn, sau z lại là a. Khoảng cách giữa hai chữ cái là số bước ít nhất để đi từ chữ này tới chữ kia trên vòng tròn. Ví dụ a cách c 2 bước, a cách z 1 bước, a cách n 13 bước.
Khoảng cách của một chuỗi là khoảng cách lớn nhất giữa hai chữ cái có trong chuỗi đó. Chuỗi chỉ có một loại chữ cái thì khoảng cách bằng 0.
Cho chuỗi S và Q câu hỏi. Mỗi câu hỏi gồm hai số L và R, hãy tính khoảng cách của phần chuỗi từ ký tự thứ L tới ký tự thứ R.
Vào: dòng đầu là chuỗi S; dòng hai là Q; Q dòng tiếp theo, mỗi dòng gồm hai số L R.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: S có từ 1 tới 10000 ký tự, chỉ gồm chữ cái thường từ a tới z. 1 ≤ Q ≤ 1000, 1 ≤ L ≤ R ≤ độ dài của S.
''', '''
import sys


def khoang_cach(l, r):
    """Khoảng cách của phần chuỗi từ ký tự thứ l tới ký tự thứ r."""
    co = [c for c in range(26) if dem[c][r] > dem[c][l - 1]]
    xa = 0
    for x in co:
        for y in co:
            xa = max(xa, min(abs(x - y), 26 - abs(x - y)))
    return xa


doc = sys.stdin.readline
s = doc().strip()
q = int(doc())
# dem[c][i]: số lần chữ cái thứ c xuất hiện trong i ký tự đầu của s
dem = []
for c in 'abcdefghijklmnopqrstuvwxyz':
    cot = [0]
    for x in s:
        cot.append(cot[-1] + (x == c))
    dem.append(cot)
for _ in range(q):
    l, r = map(int, doc().split())
    print(khoang_cach(l, r))
''', '''
Chỉ có 26 chữ cái, nên với mỗi câu hỏi chỉ cần biết những chữ nào có mặt trong đoạn từ L tới R.
Nếu cắt đoạn ra rồi duyệt từng ký tự thì mỗi câu hỏi có thể mất 10000 bước. Hãy chuẩn bị trước: với mỗi chữ cái, đếm số lần nó xuất hiện trong 1, 2, 3... ký tự đầu của S.
Chữ cái có mặt trong đoạn nếu số lần xuất hiện trong R ký tự đầu lớn hơn số lần xuất hiện trong L - 1 ký tự đầu.
Biết các chữ có mặt rồi thì thử mọi cặp. Hai chữ cách nhau d vị trí trong bảng chữ cái thì khoảng cách trên vòng tròn là số nhỏ hơn trong hai số d và 26 - d.
''', ['abzn\n3\n1 3\n1 4\n2 2', 'hoctin\n2\n1 6\n3 5'], _kc, _kc2,
    an=[('a\n1\n1 1', 'Chuỗi chỉ có một ký tự.'), ('zzzaz\n3\n1 3\n3 4\n5 5', 'Chữ a và chữ z đứng cạnh nhau trên vòng tròn.')],
    lon=[([S(3, 10000, 'abcdefghijklmnopqrstuvwxyz'), '\n1000\n', L(4, 1000, [1, 5000], [5000, 10000])], 'Chuỗi dài nhất, nhiều câu hỏi nhất.'), ([S(5, 9990, 'abcdef'), 'mnopqrstuv\n1000\n', L(6, 1000, [1, 9995], [9995, 10000])], 'Vài chữ cái chỉ xuất hiện ở cuối chuỗi.')],
    ten={'S': 's', 'L': '[x[0] for x in dong[2:]]', 'R': '[x[1] for x in dong[2:]]'})


# ---------------------------------------------------------------- Xóa đoạn
def _xd(r):
    n = r.randint(1, 9)
    return f"{n} {r.randint(-12, 12)}\n{' '.join(str(r.randint(-6, 9)) for _ in range(n))}"


def _xd2(t):
    (n, s), a = dong(t)
    for dai in range(n + 1):
        for i in range(n - dai + 1):
            if sum(a[:i]) + sum(a[i + dai:]) <= s:
                return dai
    return -1


bai('hn2526-d', 5, 'Tổng cộng dồn kết hợp hàng đợi đơn điệu', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N, có thể có số nhỏ hơn 0, và số nguyên S.
Bạn được xóa nhiều nhất một đoạn gồm các số đứng liền nhau, có thể xóa cả dãy. Tổng của dãy rỗng bằng 0.
Muốn tổng các số còn lại không lớn hơn S thì phải xóa đoạn ngắn nhất gồm bao nhiêu số? Nếu không cần xóa thì in 0. Nếu xóa đoạn nào cũng không được thì in -1.
Vào: dòng đầu là N và S; dòng hai gồm N số của dãy.
Ra: số lượng số ít nhất cần xóa, hoặc -1.
Giới hạn: 1 ≤ N ≤ 10^5, -10^9 ≤ A_i ≤ 10^9, -10^14 ≤ S ≤ 10^14.
''', '''
from collections import deque


def doan_ngan_nhat(a, can):
    """Độ dài đoạn ngắn nhất có tổng từ can trở lên, -1 nếu không có."""
    cong = [0]
    for x in a:
        cong.append(cong[-1] + x)
    ngan = len(a) + 1
    cho = deque()
    for i, tong in enumerate(cong):
        while cho and tong - cong[cho[0]] >= can:
            ngan = min(ngan, i - cho.popleft())
        while cho and cong[cho[-1]] >= tong:
            cho.pop()
        cho.append(i)
    return ngan if ngan <= len(a) else -1


n, s = map(int, input().split())
a = list(map(int, input().split()))
can = sum(a) - s
print(doan_ngan_nhat(a, can) if can > 0 else 0)
''', '''
Gọi T là tổng cả dãy. Xóa một đoạn có tổng là X thì còn lại T - X. Cần T - X ≤ S, tức là đoạn bị xóa phải có tổng ít nhất là T - S. Nếu T ≤ S thì không cần xóa.
Bài toán trở thành: tìm đoạn ngắn nhất có tổng từ T - S trở lên. Dùng tổng cộng dồn: đoạn từ sau vị trí i tới vị trí j có tổng là C[j] - C[i].
Dãy có số nhỏ hơn 0 nên cửa sổ trượt thông thường không dùng được. Hãy giữ một hàng đợi các vị trí i đang chờ, với C[i] tăng dần từ đầu tới cuối hàng.
Với mỗi j: khi vị trí ở đầu hàng thỏa điều kiện thì ghi nhận độ dài rồi bỏ nó đi, vì các j sau chỉ cho đoạn dài hơn. Trước khi đưa j vào cuối hàng, bỏ các vị trí có C không nhỏ hơn C[j], vì j đứng sau mà lại tốt hơn chúng.
''', ['6 10\n3 5 -2 6 4 1', '4 20\n5 1 2 3', '3 -5\n2 1 4'], _xd, _xd2,
    an=[('1 -1\n7', 'Xóa cả dãy vẫn không đủ.'), ('1 0\n7', 'Phải xóa cả dãy.'), ('5 -8\n-5 9 -4 -3 9', 'Không thể xóa hai số 9 bằng một đoạn ngắn.'), ('3 1\n5 -5 1', 'Tổng vừa bằng S, không cần xóa.')],
    lon=[(['100000 100000000000000\n', X(100000, '1000000000', ' ')], 'Mọi số đều lớn nhất, tổng vừa bằng S.'), (['100000 -100000000000000\n', X(99999, '-1000000000', ' '), ' 1'], 'Mọi số đều rất nhỏ.'), (['100000 1000000\n', R(3, 100000, -1000000000, 1000000000)], 'N lớn nhất, số lớn và số nhỏ xen lẫn.')],
    ngoai=('T', 'X', 'C'))


# ---------------------------------------------------------------- Bắn súng
def _bs(r):
    n = r.randint(1, 6)
    return f"{n} {r.choice([1, 1, 2, 3, 5, 9])}\n{' '.join(str(r.randint(1, 15)) for _ in range(n))}"


def _bs2(t):
    (n, k), a = dong(t)
    x = 0
    while True:
        x += 1
        bia, phat = a[:], 0
        while max(bia) > 0 and phat < k:
            phat += 1
            i = next(j for j in range(n) if bia[j] > 0)
            for j in range(i, n):
                bia[j] -= max(0, x - (j - i) ** 2)
        if max(bia) <= 0:
            return x


bai('hn2526-e', 5, 'Tìm kiếm nhị phân theo đáp án kết hợp cửa sổ trượt', '''
Có N tấm bia xếp thành một hàng, đánh số từ 1 tới N. Tấm bia thứ i có độ bền A_i. Bia có độ bền từ 0 trở xuống thì đổ.
Khẩu súng có sức mạnh X, X là số nguyên từ 1 trở lên. Mỗi phát đạn luôn trúng tấm bia còn đứng có số nhỏ nhất, gọi là bia i. Khi đó mỗi bia j từ i trở đi bị giảm độ bền một lượng là X - (j - i)^2, nếu lượng này nhỏ hơn 0 thì bia j không bị ảnh hưởng.
Tìm X nhỏ nhất để bắn đổ hết N tấm bia bằng không quá K phát.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: số X nhỏ nhất.
Giới hạn: 1 ≤ N ≤ 5000, 1 ≤ K ≤ 10^9, 1 ≤ A_i ≤ 10^9.
''', '''
from math import isqrt


def du_phat(x):
    """Với sức mạnh x, k phát có bắn đổ hết bia không."""
    xa = isqrt(x - 1)
    phat = [0] * n
    con = k
    # Các phát đang ảnh hưởng tới bia j: số phát, tổng vị trí, tổng bình phương vị trí
    so = tong = binh = 0
    for j in range(n):
        if j > xa:
            i = j - xa - 1
            so -= phat[i]
            tong -= phat[i] * i
            binh -= phat[i] * i * i
        ben = a[j] - (so * (x - j * j) + 2 * j * tong - binh)
        if ben > 0:
            them = (ben + x - 1) // x
            con -= them
            if con < 0:
                return False
            phat[j] = them
            so += them
            tong += them * j
            binh += them * j * j
    return True


n, k = map(int, input().split())
a = list(map(int, input().split()))
thap, cao = 1, max(a) + n * n
while thap < cao:
    giua = (thap + cao) // 2
    if du_phat(giua):
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Sức mạnh X càng lớn thì cần càng ít phát. Vì vậy có thể tìm X bằng tìm kiếm nhị phân, chỉ cần kiểm tra nhanh một giá trị X có đủ hay không.
Để kiểm tra, duyệt các bia từ trái sang phải. Tới bia j, tính độ bền còn lại sau các phát đã bắn. Nếu bia còn đứng thì phải bắn thêm vào chính nó, số phát bằng độ bền còn lại chia cho X, làm tròn lên.
Phát bắn vào bia i chỉ ảnh hưởng tới bia j khi (j - i)^2 < X, nên chỉ cần quan tâm các bia i đứng cách j không quá một khoảng cố định. Khoảng này trượt dần sang phải theo j.
Khai triển X - (j - i)^2 = X - j^2 + 2·i·j - i^2. Muốn cộng cho mọi phát trong khoảng thì chỉ cần giữ ba tổng: số phát, tổng các i, tổng các i^2. Mỗi bia chỉ mất vài phép tính.
''', ['4 2\n6 3 9 2', '3 5\n4 4 4', '1 3\n10'], _bs, _bs2,
    an=[('1 1\n1', 'Một tấm bia, một phát.'), ('1 40\n40', 'Mỗi phát chỉ cần giảm độ bền đi 1.'), ('6 1\n1 1 1 1 1 9', 'Chỉ được bắn một phát.')],
    lon=[(['5000 1\n', R(3, 5000, 900000000, 1000000000)], 'Chỉ một phát cho 5000 tấm bia.'), (['5000 300000\n', R(4, 5000, 1, 1000000000)], 'N lớn nhất, độ bền ngẫu nhiên.'), (['5000 1000000000\n', R(5, 5000, 1, 1000000)], 'Rất nhiều phát, X nhỏ.'), ('1 1000000000\n1000000000', 'Một tấm bia rất bền, được bắn rất nhiều phát.')],
    ngoai=('X',))
