"""Tin học trẻ 2024 Bà Rịa - Vũng Tàu, bảng B. Tóm tắt đề: hackmd.io/@algitect/thtbbrvt2024. PyHero viết lại đề, lời giải và test."""
from kit import L, X, bai, bo_de, dong, so

bo_de('tht24vtb', 'Tin học trẻ 2024 Bà Rịa - Vũng Tàu, bảng B', 'tre', 2024, 90, [('Hình chữ nhật', 40), ('Số chính phương', 30), ('Phần thưởng', 30)])


def _hcn(r):
    ra = [str(n := r.randint(1, 4))]
    for _ in range(n):
        a, b = r.randint(-8, 4), r.randint(-8, 4)
        ra.append(f'{a} {b} {a + r.randint(1, 10)} {b + r.randint(1, 10)}')
    return '\n'.join(ra)


def _hcn2(t):
    _, *h = dong(t)
    # Đếm các ô vuông cạnh 1 nằm trong mọi hình
    return sum(all(a <= x < c and b <= y < d for a, b, c, d in h) for x in range(-9, 16) for y in range(-9, 16))


bai('tht24vtb-a', 4, 'Phần chung của nhiều hình chữ nhật', '''
Trên bản đồ có N tấm bìa trong suốt hình chữ nhật, các cạnh song song với hai trục tọa độ. Tấm thứ i có góc dưới bên trái ở điểm (A_i, B_i) và góc trên bên phải ở điểm (C_i, D_i).
Có thể có một vùng nằm dưới tất cả N tấm bìa. Hãy tính diện tích của vùng đó.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm bốn số A_i, B_i, C_i, D_i.
Ra: diện tích của vùng chung, hoặc 0 nếu không có vùng chung.
Giới hạn: 1 ≤ N ≤ 10000, -10^9 ≤ A_i < C_i ≤ 10^9, -10^9 ≤ B_i < D_i ≤ 10^9.
''', '''
n = int(input())
trai = duoi = -10 ** 9
phai = tren = 10 ** 9
for _ in range(n):
    a, b, c, d = map(int, input().split())
    # Vùng chung chỉ có thể nhỏ lại
    trai = max(trai, a)
    duoi = max(duoi, b)
    phai = min(phai, c)
    tren = min(tren, d)
print(max(0, phai - trai) * max(0, tren - duoi))
''', '''
Phần chung của hai hình chữ nhật có cạnh song song với trục cũng là một hình chữ nhật. Với nhiều hình thì cũng vậy.
Một điểm nằm trong mọi tấm bìa thì phải ở bên phải mọi cạnh trái, tức là bên phải cạnh trái lớn nhất. Nó cũng phải ở bên trái cạnh phải nhỏ nhất.
Tương tự với cạnh dưới và cạnh trên. Vậy chỉ cần tìm số lớn nhất của A và B, số nhỏ nhất của C và D.
Nếu cạnh phải không nằm bên phải cạnh trái thì không có vùng chung. Dùng max(0, ...) cho từng chiều, vì hai số âm nhân với nhau sẽ cho kết quả dương sai.
''', ['2\n0 0 5 4\n2 1 8 3', '2\n0 0 2 2\n3 3 5 5', '3\n-3 -2 4 6\n-1 0 3 3\n-5 1 2 9'], _hcn, _hcn2,
    an=[('1\n0 0 1 1', 'Chỉ có một tấm bìa.'), ('2\n0 0 2 2\n2 0 4 2', 'Hai tấm chỉ chạm nhau ở cạnh.')],
    lon=[(['10000\n-1000000000 -1000000000 1000000000 1000000000\n', L(3, 9999, [-1000000000, -1], [-1000000000, -1], [0, 1000000000], [0, 1000000000])], 'N lớn nhất.'), (['10000\n', X(10000, '-1000000000 -1000000000 1000000000 1000000000', '\n')], 'Mọi tấm bìa đều lớn nhất.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]', 'C': '[x[2] for x in dong[1:]]', 'D': '[x[3] for x in dong[1:]]'})

bai('tht24vtb-b', 5, 'Bội chung nhỏ nhất, phân tích thừa số', '''
Một xưởng gốm đóng các viên gạch vào thùng. Có hai loại thùng: loại thứ nhất chứa A viên, loại thứ hai chứa B viên.
Khách muốn mua một số viên gạch thỏa mãn cả ba điều kiện: xếp vừa đầy các thùng loại thứ nhất, xếp vừa đầy các thùng loại thứ hai, và lát vừa kín một sân hình vuông có số viên mỗi cạnh là số nguyên.
Hỏi khách phải mua ít nhất bao nhiêu viên gạch?
Vào: một dòng gồm hai số A và B.
Ra: số viên gạch ít nhất.
Giới hạn: 1 ≤ A, B ≤ 100000.
''', '''
from math import lcm

a, b = map(int, input().split())
gach = con = lcm(a, b)
p = 2
while p * p <= con:
    mu = 0
    while con % p == 0:
        con //= p
        mu += 1
    if mu % 2 == 1:
        # Thừa số p xuất hiện lẻ lần, phải nhân thêm một lần
        gach *= p
    p += 1
# con bằng 1, hoặc là thừa số nguyên tố lớn nhất và chỉ xuất hiện một lần
print(gach * con)
''', '''
Số viên gạch phải chia hết cho A và cho B, tức là chia hết cho bội chung nhỏ nhất của chúng. Đồng thời nó phải là số chính phương.
Một số là số chính phương khi trong phân tích ra thừa số nguyên tố, mỗi thừa số xuất hiện một số chẵn lần. Ví dụ 36 = 2 x 2 x 3 x 3.
Vậy hãy phân tích bội chung nhỏ nhất. Thừa số nào xuất hiện lẻ lần thì nhân thêm một lần nữa, đó là cách nhân thêm ít nhất.
Khi thử các thừa số P mà P x P đã vượt quá phần còn lại thì phần còn lại là số nguyên tố, chỉ xuất hiện đúng một lần.
''', ['4 6', '9 3', '1 1'], lambda r: f'{r.randint(1, 36)} {r.randint(1, 36)}', lambda t: next(k * k for k in range(1, 1300) if k * k % so(t)[0] == 0 and k * k % so(t)[1] == 0),
    an=[('8 1', 'Thừa số 2 xuất hiện ba lần.'), ('7 7', 'Hai thùng như nhau.')],
    lon=[('100000 99999', 'Hai số lớn nhất khác nhau.'), ('99991 99989', 'Hai số nguyên tố lớn.'), ('100000 100000', 'Cả hai số lớn nhất.')],
    ngoai=('P',))


def _pt2(t):
    m, n = so(t)

    # Thử mọi cách phát, mỗi bạn nhận không nhiều hơn bạn đứng trước
    def phat(con, ban, toi_da):
        if ban == 0:
            return int(con == 0)
        return sum(phat(con - k, ban - 1, k) for k in range(min(con, toi_da) + 1))
    return phat(m, n, m)


bai('tht24vtb-c', 5, 'Đếm số cách chia', '''
Cô giáo có M quyển vở để phát hết cho N bạn học sinh đứng theo thứ hạng, bạn hạng nhất đứng đầu. Các quyển vở giống hệt nhau.
Bạn đứng trước phải nhận được số vở không ít hơn bạn đứng ngay sau. Có thể có bạn không nhận được quyển nào.
Hỏi có bao nhiêu cách phát vở khác nhau? Hai cách khác nhau nếu có một bạn nhận số vở khác nhau ở hai cách.
Vào: một dòng gồm hai số M và N.
Ra: số cách phát vở.
Giới hạn: 1 ≤ M, N ≤ 1000.
''', '''
m, n = map(int, input().split())
# cach[j]: số cách phát hết j quyển, mỗi đợt phát cho nhiều nhất là số bạn đang xét
cach = [1] + [0] * m
for ban in range(1, n + 1):
    # Thêm loại đợt phát cho đúng ban bạn đầu tiên, mỗi bạn một quyển
    for j in range(ban, m + 1):
        cach[j] += cach[j - ban]
print(cach[m])
''', '''
Hãy nhìn việc phát vở theo cách khác. Chia thành nhiều đợt, mỗi đợt phát cho một số bạn đứng đầu hàng, mỗi bạn một quyển.
Vì bạn đứng trước nhận không ít hơn bạn đứng sau, mỗi cách phát ứng với đúng một cách chọn các đợt, các đợt xếp từ đông tới ít.
Vậy cần đếm số cách viết M thành tổng của các số từ 1 đến N, không quan tâm thứ tự. Đây là bài đổi tiền với các tờ mệnh giá 1, 2, ..., N.
Thêm dần từng mệnh giá. Với mệnh giá X, đi từ X đến M và cộng CACH[J - X] vào CACH[J]. Cả bài không quá một triệu phép cộng.
''', ['5 3', '4 1', '6 10'], lambda r: f'{r.randint(1, 12)} {r.randint(1, 6)}', _pt2,
    an=[('1 1', 'Một quyển vở, một bạn.'), ('3 3', 'Số vở bằng số bạn.')],
    lon=[('1000 1000', 'M và N lớn nhất.'), ('1000 37', 'Ít bạn, nhiều vở.')])
