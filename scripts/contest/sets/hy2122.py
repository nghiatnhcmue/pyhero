"""HSG lớp 9 Hưng Yên 2021-2022. Đề đăng lại: github.com/hxn-lab/hxn--H-ng-Y-n."""
from kit import A, L, R, S, X, bai, bo_de, dong

bo_de('hy2122', 'HSG lớp 9 Hưng Yên 2021-2022', 'tinh', 2021, 150, [('Thuê pin', 5), ('Trượt giải', 3), ('Cắt chuỗi', 4), ('Số phong phú', 4), ('Tìm vị trí', 4)])


bai('hy2122-a', 4, 'Tính tiền theo mức', '''
Mỗi tháng, chủ một chiếc xe điện trả X đồng tiền thuê pin nếu xe đi không quá 500 km. Nếu đi quá 500 km thì ngoài X đồng, cứ mỗi km vượt thêm phải trả Y đồng.
Tháng này xe đi được N km. Hãy tính số tiền thuê pin phải trả.
Vào: một dòng gồm ba số X, Y, N.
Ra: số tiền phải trả.
Giới hạn: 1 ≤ X, Y, N ≤ 10^9.
''', '''
x, y, n = map(int, input().split())
vuot = max(0, n - 500)
print(x + vuot * y)
''', '''
Tiền thuê pin gồm hai phần: X đồng cố định và phần trả thêm cho số km vượt quá 500.
Số km vượt bằng N - 500. Nếu xe chưa đi quá 500 km thì hiệu này âm, khi đó số km vượt phải là 0.
Có thể dùng câu lệnh if, hoặc viết gọn bằng max(0, n - 500).
''', ['650000 2000 400', '650000 2000 540', '300 7 500'], lambda r: f'{r.randint(1, 50)} {r.randint(1, 9)} {r.choice([r.randint(1, 600), r.randint(495, 505)])}',
    lambda t: (lambda x, y, n: x + y * len(range(500, n)))(*map(int, t.split())),
    an=[('1 1 1', 'Các số nhỏ nhất.'), ('10 3 501', 'Chỉ vượt 1 km.')],
    lon=[('1000000000 1000000000 1000000000', 'Các số lớn nhất.')], ngoai=('500',))


bai('hy2122-b', 4, 'Tìm số lớn nhất thỏa điều kiện', '''
Một cuộc thi có N thí sinh, thí sinh thứ i được A_i điểm. Thí sinh có từ K điểm trở lên thì được giải.
Hãy tìm điểm cao nhất trong số các thí sinh không được giải. Nếu ai cũng được giải thì in -1.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: điểm cao nhất của thí sinh không được giải, hoặc -1.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ K, A_i ≤ 100.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))
cao = -1
for x in a:
    if x < k:
        cao = max(cao, x)
print(cao)
''', '''
Thí sinh không được giải là thí sinh có điểm nhỏ hơn K. Thí sinh có đúng K điểm vẫn được giải.
Duyệt qua từng điểm, chỉ xét những điểm nhỏ hơn K và giữ lại điểm cao nhất.
Đặt giá trị ban đầu là -1. Nếu ai cũng được giải thì giá trị này không thay đổi, đúng bằng số cần in.
''', ['5 8\n9 6 3 8 10', '3 3\n5 3 7'], lambda r: f"{(n := r.randint(1, 8))} {r.randint(1, 10)}\n{' '.join(str(r.randint(1, 12)) for _ in range(n))}",
    lambda t: (lambda d: max([-1, *(x for x in d[1] if x < d[0][1])]))(dong(t)),
    an=[('1 1\n1', 'Một thí sinh có điểm bằng K.'), ('2 100\n99 100', 'K lớn nhất.')],
    lon=[(['1000 50\n', R(3, 1000, 1, 100)], 'N lớn nhất.')])


def _ch2(t):
    s, p = t.split()
    f = [0]
    for i in range(1, len(s) + 1):
        f.append(max(f[-1], f[i - len(p)] + 1 if i >= len(p) and s[i - len(p):i] == p else 0))
    return f[-1]


bai('hy2122-c', 4, 'Tìm chuỗi con từ trái sang phải', '''
Cho hai chuỗi S và P gồm các chữ cái thường. Người ta cắt chuỗi S thành nhiều đoạn, không đổi thứ tự các chữ cái. Hãy tìm cách cắt để có nhiều đoạn bằng đúng P nhất.
Ví dụ S = mmumumumm và P = mum: cắt thành m, mum, u, mum, m thì được 2 đoạn bằng P.
Vào: dòng đầu là S; dòng hai là P.
Ra: số đoạn bằng P nhiều nhất.
Giới hạn: S có từ 1 tới 100000 ký tự, P có từ 1 tới 10 ký tự.
''', '''
s = input()
p = input()
dem = 0
vi_tri = s.find(p)
while vi_tri != -1:
    dem += 1
    # Đoạn tiếp theo phải nằm sau đoạn vừa cắt
    vi_tri = s.find(p, vi_tri + len(p))
print(dem)
''', '''
Nếu đếm mọi vị trí mà P xuất hiện trong S thì sẽ thừa, vì hai lần xuất hiện có thể chồng lên nhau. Các đoạn cắt ra không được chồng lên nhau.
Hãy đi từ trái sang phải, gặp P ở đâu thì cắt ngay ở đó, rồi tìm tiếp từ sau đoạn vừa cắt. Cắt càng sớm thì phần còn lại càng dài, nên cách này luôn cho nhiều đoạn nhất.
Dùng s.find(p, i) để tìm lần xuất hiện đầu tiên của P kể từ vị trí i, hàm trả về -1 nếu không tìm thấy. Hàm s.count(p) của Python cũng đếm đúng theo cách này.
''', ['mmumumumm\nmum', 'hoahongtrang\nh', 'abc\nxyz'], lambda r: f"{''.join(r.choice('ab') for _ in range(r.randint(1, 14)))}\n{''.join(r.choice('ab') for _ in range(r.randint(1, 3)))}", _ch2,
    an=[('a\na', 'Hai chuỗi giống nhau, chỉ có một chữ cái.'), ('ab\nabab', 'P dài hơn S.')],
    lon=[([X(100000, 'a'), '\n', X(10, 'a')], 'Hai chuỗi dài nhất, chỉ có một loại chữ cái.'), ([S(3, 100000, 'ab'), '\naba'], 'S dài nhất.')])


def _pp2(t):
    _, *hoi = dong(t)
    return [sum(sum(d for d in range(1, x) if x % d == 0) > x for x in range(l, r + 1)) for l, r in hoi]


def _pp(r):
    q = r.randint(1, 3)
    return '\n'.join([str(q), *(f'{l} {l + r.randint(0, 40)}' for l in (r.randint(1, 100) for _ in range(q)))])


bai('hy2122-d', 5, 'Sàng tổng các ước và cộng dồn', '''
Một số được gọi là số phong phú nếu tổng các ước của nó, không tính chính nó, lớn hơn nó. Ví dụ 12 là số phong phú vì 1 + 2 + 3 + 4 + 6 = 16 lớn hơn 12. Số 10 thì không vì 1 + 2 + 5 = 8.
Có Q câu hỏi, mỗi câu hỏi cho hai số L và R. Hãy đếm các số phong phú từ L tới R.
Vào: dòng đầu là Q; Q dòng tiếp theo, mỗi dòng gồm hai số L R.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ Q ≤ 400, 1 ≤ L ≤ R ≤ 50000.
''', '''
def bang_dem(m):
    """dem[x]: số lượng số phong phú từ 1 tới x."""
    tong = [0] * (m + 1)
    for i in range(1, m + 1):
        # i là ước của mọi bội lớn hơn nó
        for x in range(2 * i, m + 1, i):
            tong[x] += i
    dem = [0]
    for x in range(1, m + 1):
        dem.append(dem[-1] + (tong[x] > x))
    return dem


q = int(input())
hoi = [tuple(map(int, input().split())) for _ in range(q)]
dem = bang_dem(max(r for l, r in hoi))
for l, r in hoi:
    print(dem[r] - dem[l - 1])
''', '''
Tìm ước của từng số cho từng câu hỏi thì quá chậm, vì các câu hỏi có thể lặp lại cùng những số đó.
Hãy tính trước tổng các ước của mọi số bằng cách làm ngược: với mỗi số i, cộng i vào tất cả các bội lớn hơn i, là 2 × i, 3 × i, 4 × i...
Tổng số phép cộng chỉ khoảng vài trăm nghìn, vì số i càng lớn thì càng ít bội.
Sau đó lập bảng cộng dồn: dem[x] là số lượng số phong phú từ 1 tới x. Câu trả lời cho mỗi câu hỏi là dem[R] - dem[L - 1].
''', ['2\n1 20\n7 10', '1\n12 12'], _pp, _pp2,
    an=[('1\n1 1', 'Đoạn chỉ có số 1.'), ('2\n6 6\n28 28', 'Số 6 và 28 có tổng các ước vừa bằng chính nó.')],
    lon=[(['400\n1 50000\n50000 50000\n', L(3, 398, [1, 25000], [25001, 50000])], 'Nhiều câu hỏi nhất, đoạn dài nhất.')],
    ten={'L': '[x[0] for x in dong[1:]]', 'R': '[x[1] for x in dong[1:]]'}, ngoai=('i',))


def _vt(r):
    n = r.randint(1, 7)
    q = r.randint(1, 4)
    return f"{n} {q}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}\n{' '.join(str(r.randint(1, n)) for _ in range(q))}"


bai('hy2122-e', 5, 'Sắp xếp, tổng dồn và tìm kiếm nhị phân', '''
Dọc một con đường thẳng có N ngôi làng, làng thứ i nằm ở vị trí X_i. Khoảng cách giữa hai làng là hiệu của vị trí lớn hơn và vị trí nhỏ hơn.
Người ta muốn đặt bưu cục ở một trong các làng. Có Q phương án, phương án thứ j đặt bưu cục ở làng số P_j. Với mỗi phương án, hãy tính tổng khoảng cách từ bưu cục tới tất cả các làng.
Vào: dòng đầu là N và Q; dòng hai gồm N số X_i; dòng ba gồm Q số P_j.
Ra: Q dòng, mỗi dòng là tổng khoảng cách của một phương án.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ Q ≤ 200, 1 ≤ X_i ≤ 10^6, 1 ≤ P_j ≤ N.
''', '''
from bisect import bisect_left

n, q = map(int, input().split())
x = list(map(int, input().split()))
p = list(map(int, input().split()))
sap = sorted(x)
cong = [0]
for v in sap:
    cong.append(cong[-1] + v)
for lang in p:
    v = x[lang - 1]
    # trai: số làng nằm phía trước bưu cục
    trai = bisect_left(sap, v)
    truoc = v * trai - cong[trai]
    sau = cong[n] - cong[trai] - v * (n - trai)
    print(truoc + sau)
''', '''
Cộng khoảng cách tới từng làng cho mọi phương án thì mất tới 20 triệu phép tính, chạy chậm trong Python.
Hãy chia các làng thành hai nhóm: nhóm nằm phía trước bưu cục và nhóm còn lại. Gọi V là vị trí bưu cục.
Nếu phía trước có C làng thì tổng khoảng cách của nhóm này bằng V × C trừ đi tổng vị trí của C làng đó. Nhóm phía sau thì ngược lại: tổng vị trí trừ đi V nhân với số làng.
Sắp xếp các vị trí và tính sẵn tổng dồn, khi đó tổng vị trí của C làng đầu tiên lấy được ngay. Tìm C bằng tìm kiếm nhị phân. Nhớ giữ lại dãy ban đầu, vì P là số thứ tự của làng trước khi sắp xếp.
''', ['4 2\n5 3 1 6\n1 3', '3 1\n7 7 7\n2'], _vt, lambda t: (lambda d: [sum(abs(v - d[1][i - 1]) for v in d[1]) for i in d[2]])(dong(t)),
    an=[('1 1\n1\n1', 'Chỉ có một làng.'), ('2 2\n1 1000000\n1 2', 'Hai làng ở hai đầu con đường.')],
    lon=[(['100000 200\n', R(3, 100000, 1, 1000000), '\n100000 1 ', R(4, 198, 1, 100000)], 'N và Q lớn nhất.'), (['100000 200\n', A(100000, 1, 1), '\n', A(200, 100000, -500)], 'Các làng cách đều nhau.')],
    ngoai=('V', 'C'))
