"""HSG lớp 9 Hà Nội 2017-2018. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from itertools import combinations

from kit import A, B, D, S, X, bai, bo_de, dong

bo_de('hn1718', 'HSG lớp 9 Hà Nội 2017-2018', 'tinh', 2017, 150, [('Tìm số đặc biệt', 5), ('Tặng quà', 5), ('Xâu chung lớn nhất', 5), ('Trò chơi với tấm bìa', 5)])


# ---------------------------------------------------------------- Tìm số đặc biệt
def _db2(t):
    n = int(t) + 1
    while True:
        tong = 0
        x = n
        while x:
            tong += (x % 10) ** 2
            x //= 10
        if tong in {p for p in range(2, tong + 1) if not any(p % d == 0 for d in range(2, p))}:
            return n
        n += 1


bai('hn1718-a', 4, 'Tách chữ số và kiểm tra số nguyên tố', '''
Một số nguyên dương được gọi là số đặc biệt nếu tổng bình phương các chữ số của nó là số nguyên tố. Ví dụ 21 là số đặc biệt vì 2 × 2 + 1 × 1 = 5 là số nguyên tố.
Cho số N, hãy tìm số đặc biệt nhỏ nhất lớn hơn N.
Vào: một dòng là số N.
Ra: số đặc biệt tìm được.
Giới hạn: 1 ≤ N ≤ 10^15.
''', '''
def nguyen_to(x):
    if x < 2:
        return False
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return True


def tong_binh_phuong(x):
    return sum(int(c) ** 2 for c in str(x))


n = int(input())
x = n + 1
while not nguyen_to(tong_binh_phuong(x)):
    x += 1
print(x)
''', '''
Viết một hàm tính tổng bình phương các chữ số. Đổi số thành chuỗi rồi duyệt từng ký tự là cách gọn nhất.
Tổng này rất nhỏ. Số có 16 chữ số thì tổng cũng không vượt quá 16 × 81, nên kiểm tra số nguyên tố bằng cách chia thử là đủ nhanh.
Bắt đầu từ N + 1 rồi tăng dần từng đơn vị. Số đặc biệt xuất hiện khá dày nên sẽ gặp sau vài chục bước.
''', ['10', '21', '99'], lambda r: str(r.choice([r.randint(1, 40), r.randint(1, 5000), 10 ** r.randint(1, 6) - 1])), _db2,
    an=[('1', 'Số nhỏ nhất.'), ('1000000000000000', 'Số lớn nhất.'), ('999999999999999', 'Số kế tiếp có thêm một chữ số.')])


# ---------------------------------------------------------------- Tặng quà
def _tq(r):
    n = r.randint(1, 9)
    return f"{n}\n{' '.join(map(str, r.sample(range(-6, 7), n)))}"


bai('hn1718-b', 4, 'Tra cứu bằng tập hợp', '''
Cô giáo có N phần quà, mỗi phần dán một số nguyên, các số đôi một khác nhau. Cô muốn tặng quà cho các cặp bạn cùng bàn, mỗi cặp nhận hai phần quà có tổng hai số bằng 0.
Hỏi có thể tặng nhiều nhất cho bao nhiêu cặp bạn?
Vào: dòng đầu là N; dòng hai gồm N số A_i ghi trên các phần quà.
Ra: số cặp bạn nhiều nhất.
Giới hạn: 1 ≤ N ≤ 10^5, -10^9 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
co = set(a)
dem = 0
for x in a:
    if x > 0 and -x in co:
        dem += 1
print(dem)
''', '''
Phần quà ghi số x phải đi với phần quà ghi số -x. Vì các số khác nhau nên mỗi phần quà có nhiều nhất một phần quà ghép được với nó.
Đưa cả dãy vào tập hợp (set) để biết ngay số -x có mặt hay không.
Nếu xét mọi x thì mỗi cặp bị đếm hai lần. Hãy chỉ xét x lớn hơn 0. Cách này cũng loại luôn số 0, vì chỉ có một phần quà ghi số 0 nên không ghép được với chính nó.
''', ['7\n3 -1 0 -3 5 1 4', '2\n0 8'], _tq, lambda t: sum(x + y == 0 for x, y in combinations(dong(t)[1], 2)),
    an=[('1\n0', 'Chỉ có một phần quà.'), ('4\n1000000000 -1000000000 7 -7', 'Các số rất xa nhau.')],
    lon=[(['100000\n', A(100000, -50000, 1)], 'N lớn nhất, gần như số nào cũng ghép được.'), (['100000\n', D(3, 100000, -200000, 200000)], 'Các số ngẫu nhiên.')])


# ---------------------------------------------------------------- Xâu chung lớn nhất
def _xc(r):
    abc = r.choice(['01a', '012ab', '0123456789', '10'])
    return '\n'.join(''.join(r.choice(abc) for _ in range(r.randint(1, 8))) for _ in range(2))


def _xc2(t):
    x, y = t.split()
    chung = {x[i:j] for i in range(len(x)) for j in range(i + 1, len(x) + 1) if x[i:j].isdigit() and x[i:j] in y}
    return max(map(int, chung), default=-1)


bai('hn1718-c', 5, 'Quy hoạch động trên hai chuỗi', '''
Cho hai chuỗi X và Y gồm chữ số và chữ cái thường. Lấy một đoạn chỉ gồm các chữ số đứng liền nhau trong một chuỗi thì được một số.
Hãy tìm số lớn nhất có thể lấy được từ cả hai chuỗi, nghĩa là đoạn chữ số đó có mặt trong cả X và Y. In số tìm được, không in các chữ số 0 thừa ở đầu.
Nếu hai chuỗi không có chữ số nào chung thì in -1.
Vào: dòng đầu là chuỗi X; dòng hai là chuỗi Y.
Ra: số lớn nhất tìm được, hoặc -1.
Giới hạn: X và Y, mỗi chuỗi có từ 1 tới 1000 ký tự.
''', '''
x = input()
y = input()
lon = -1
# dai[j]: độ dài đoạn chữ số chung dài nhất kết thúc tại ký tự đang xét của x và ký tự thứ j của y
dai = [0] * (len(y) + 1)
for i, c in enumerate(x):
    if c.isdigit():
        dai = [0] + [truoc + 1 if d == c else 0 for truoc, d in zip(dai, y)]
        k = max(dai)
        if k > 0:
            lon = max(lon, int(x[i + 1 - k:i + 1]))
    else:
        dai = [0] * (len(y) + 1)
print(lon)
''', '''
Trong các đoạn kết thúc tại cùng một ký tự của X, đoạn càng dài thì số càng lớn hoặc bằng. Vì vậy với mỗi vị trí của X, chỉ cần biết đoạn chung dài nhất kết thúc tại đó.
Gọi D(i, j) là độ dài đoạn chữ số chung dài nhất kết thúc tại ký tự thứ i của X và ký tự thứ j của Y. Nếu hai ký tự khác nhau hoặc không phải chữ số thì D(i, j) = 0.
Nếu hai ký tự là cùng một chữ số thì D(i, j) = D(i - 1, j - 1) + 1. Chỉ cần giữ một hàng của bảng này.
Với mỗi i, lấy độ dài lớn nhất trên hàng, cắt đoạn đó ra khỏi X, đổi thành số nguyên rồi so sánh. Hàm int() tự bỏ các chữ số 0 ở đầu.
''', ['ab2018c305\nx018y3052', 'a7b\n8c9', '1000a\nb00c'], _xc, _xc2,
    an=[('0\n0', 'Đoạn chung là chữ số 0.'), ('a\na', 'Có chữ cái chung nhưng không có chữ số chung.'), ('900a12345\n12345b900', 'Đoạn dài hơn cho số lớn hơn.')],
    lon=[([S(3, 1000, '0123456789'), '\n', S(4, 1000, '0123456789')], 'Hai chuỗi dài nhất, chỉ gồm chữ số.'), ([X(1000, '7'), '\n', X(999, '7'), 'a'], 'Đoạn chung có 999 chữ số.'), ([S(5, 1000, '01abc'), '\n', S(6, 1000, '01xyz')], 'Nhiều chữ cái xen giữa.')],
    ten={'X': 'x', 'Y': 'y'}, ngoai=('D',))


# ---------------------------------------------------------------- Trò chơi với tấm bìa
def _tb(r):
    m, n = r.randint(1, 4), r.randint(1, 4)
    return '\n'.join([f'{m} {n} {r.randint(1, 5)}', *(' '.join(str(r.randint(1, 7)) for _ in range(n)) for _ in range(m))])


def _tb2(t):
    (_, _, k), *hang = dong(t)
    a = [x for h in hang for x in h]
    loai = sorted(set(a))
    return max(sum(x in chon for x in a) for chon in combinations(loai, min(k, len(loai))))


bai('hn1718-d', 4, 'Đếm số lần xuất hiện rồi sắp xếp', '''
Trên bảng có các tấm bìa úp, xếp thành M hàng và N cột. Tấm bìa ở hàng i, cột j có ghi số A_ij. Bạn biết trước số ghi trên mọi tấm bìa.
Mỗi lượt, bạn đọc to một số, khi đó mọi tấm bìa ghi số này đều được lật ngửa. Bạn có K lượt.
Hỏi có thể lật ngửa nhiều nhất bao nhiêu tấm bìa?
Vào: dòng đầu là M, N, K; M dòng tiếp theo, mỗi dòng gồm N số A_ij.
Ra: số tấm bìa lật ngửa được nhiều nhất.
Giới hạn: 1 ≤ M, N ≤ 300, 1 ≤ K ≤ 10^5, 1 ≤ A_ij ≤ 10^9.
''', '''
import sys

doc = sys.stdin.readline
m, n, k = map(int, doc().split())
dem = {}
for _ in range(m):
    for x in map(int, doc().split()):
        dem[x] = dem.get(x, 0) + 1
nhieu = sorted(dem.values(), reverse=True)
print(sum(nhieu[:k]))
''', '''
Mỗi lượt đọc một số thì lật được số tấm bìa bằng số lần số đó xuất hiện trên bảng.
Đếm số lần xuất hiện của từng số bằng từ điển, đi qua bảng một lần.
Các lượt không ảnh hưởng tới nhau, nên cứ chọn K số xuất hiện nhiều nhất. Sắp xếp các số lần xuất hiện giảm dần rồi cộng K số đầu. Nếu có ít hơn K số khác nhau thì phép cắt danh sách tự lấy hết.
''', ['2 3 2\n5 1 5\n2 1 5', '2 2 9\n4 4\n4 4'], _tb, _tb2,
    an=[('1 1 1\n1000000000', 'Chỉ có một tấm bìa.')],
    lon=[(['300 300 100\n', B(3, 300, 300, 1, 1000)], 'Bảng lớn nhất.'), (['300 300 100000\n', B(4, 300, 300, 1, 1000000000)], 'Số lượt nhiều hơn số tấm bìa.')],
    ten={'A': '[x for hang in dong[1:] for x in hang]'})
