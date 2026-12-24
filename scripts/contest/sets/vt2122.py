"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2021-2022. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2022. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import A, R, X, bai, bo_de, dong

bo_de('vt2122', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2021-2022', 'tinh', 2021, 150, [('Đếm số ô trống', 6), ('Tam giác đều lớn nhất', 7), ('Aladdin', 7)])


def _ot2(t):
    lo, n = 0, int(t)
    while n:
        n, c = divmod(n, 10)
        lo += (1, 0, 0, 0, 1, 0, 1, 0, 2, 1)[c]
    return lo


bai('vt2122-a', 4, 'Duyệt các chữ số', '''
Bác thợ mộc khoét số nhà trên tấm gỗ. Khi khoét, phần gỗ nằm kín bên trong chữ số sẽ rơi ra, tạo thành ô trống. Chữ số 8 có 2 ô trống, mỗi chữ số 0, 4, 6, 9 có 1 ô trống, các chữ số 1, 2, 3, 5, 7 không có ô trống nào.
Cho số nhà N, hãy tính tổng số ô trống trong các chữ số của N.
Vào: một dòng là số N.
Ra: tổng số ô trống.
Giới hạn: 1 ≤ N ≤ 10^18.
''', '''
n = input()
# Chữ số 8 được đếm hai lần
print(sum(c in '04689' for c in n) + n.count('8'))
''', '''
Đọc N dưới dạng chuỗi thì đi qua từng chữ số rất dễ, không cần chia cho 10.
Với mỗi chữ số, cộng thêm số ô trống của nó vào tổng.
Có thể ghi sẵn số ô trống của từng chữ số vào một danh sách gồm 10 số, hoặc kiểm tra chữ số có nằm trong chuỗi '04689' không.
Chữ số 8 đặc biệt vì có hai ô trống, nên cộng thêm một lần nữa số chữ số 8.
''', ['2084', '1357'], lambda r: str(r.randint(1, 10 ** r.randint(1, 8))), _ot2,
    an=[('1', 'Số nhà nhỏ nhất.'), ('8', 'Chỉ có chữ số 8.'), ('69', 'Mỗi chữ số có một ô trống.')],
    lon=[('1000000000000000000', 'Số nhà lớn nhất.'), ('888888888888888888', 'Nhiều ô trống nhất.')],
    ten={'N': 'int(dong[0]) if isinstance(dong[0], str) else dong[0][0]'})


def _tg2(t):
    a = dong(t)[1]
    ba = [c[0] for c in combinations(a, 3) if c[0] == c[1] == c[2]]
    return ba.count(max(ba)) if ba else 0


bai('vt2122-b', 4, 'Đếm số lần xuất hiện, tổ hợp', '''
Có N thanh gỗ, thanh thứ i dài A_i xăng-ti-mét. Bạn chọn ba thanh dài bằng nhau để ghép thành một tam giác đều. Các thanh cùng độ dài vẫn là những thanh khác nhau.
Trong các tam giác đều ghép được, chỉ xét những tam giác có cạnh dài nhất. Hỏi có bao nhiêu cách chọn ba thanh để ghép được một tam giác như thế?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số cách chọn, hoặc 0 nếu không ghép được tam giác đều nào.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
# dem[x]: số thanh gỗ dài x
dem = {}
for x in a:
    dem[x] = dem.get(x, 0) + 1
canh = max((x for x in dem if dem[x] >= 3), default=0)
k = dem.get(canh, 0)
print(k * (k - 1) * (k - 2) // 6)
''', '''
Cạnh dài nhất là độ dài lớn nhất có từ ba thanh trở lên. Vậy cần đếm mỗi độ dài có bao nhiêu thanh.
Độ dài có thể tới một tỉ nên không dùng danh sách để đếm được. Hãy dùng từ điển, khóa là độ dài, giá trị là số thanh.
Có K thanh cùng độ dài. Chọn thanh thứ nhất có K cách, thanh thứ hai có K - 1 cách, thanh thứ ba có K - 2 cách.
Mỗi bộ ba thanh bị đếm lặp lại 6 lần do đổi thứ tự, nên số cách chọn là K x (K - 1) x (K - 2) / 6.
''', ['8\n5 5 5 5 9 9 2 2', '4\n1 2 2 3', '3\n6 6 6'], lambda r: f"{(n := r.randint(1, 12))}\n{' '.join(str(r.randint(1, 4)) for _ in range(n))}", _tg2,
    an=[('1\n1', 'Chỉ có một thanh gỗ.'), ('2\n7 7', 'Chưa đủ ba thanh.')],
    lon=[(['100000\n', X(50000, '1000000000', ' '), ' ', R(3, 50000, 1, 1000)], 'Nhiều thanh dài nhất.'), (['100000\n', A(99997, 1000, 7), ' 3 3 3'], 'Chỉ có các thanh ngắn ghép được.')])


def _al2(t):
    (_, k), a = dong(t)
    return max(sum(c) for d in range(1, len(a) + 1) for c in combinations(a, d) if all(x < y <= x + k for x, y in zip(c, c[1:])))


bai('vt2122-c', 5, 'Quy hoạch động trên dãy', '''
Aladdin đi qua một đường hầm có N cổ vật xếp dọc theo lối đi, cổ vật thứ i có giá trị A_i. Đường hầm chỉ đi được một chiều, đã đi qua thì không quay lại.
Cây đèn thần ra điều kiện: cổ vật lấy sau phải có giá trị lớn hơn cổ vật vừa lấy trước đó, nhưng không được lớn hơn quá K đơn vị.
Aladdin có thể lấy bất kỳ cổ vật nào đầu tiên. Hãy tính tổng giá trị lớn nhất có thể lấy được.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: tổng giá trị lớn nhất.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ K ≤ 10^9, 1 ≤ A_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))
# tong[i]: tổng giá trị lớn nhất khi cổ vật lấy cuối cùng là cổ vật i
tong = []
for x in a:
    truoc = [t for t, y in zip(tong, a) if y < x <= y + k]
    tong.append(x + max(truoc, default=0))
print(max(tong))
''', '''
Nếu biết cổ vật lấy cuối cùng là cổ vật nào thì sẽ biết cổ vật tiếp theo có lấy được không.
Gọi TONG[i] là tổng giá trị lớn nhất khi cổ vật lấy cuối cùng là cổ vật thứ i.
Trước cổ vật i, có thể không lấy gì, hoặc đã lấy một cổ vật j đứng trước có giá trị nhỏ hơn A_i và kém không quá K. Chọn j có TONG[j] lớn nhất.
Kết quả là số lớn nhất trong các TONG[i], vì cổ vật cuối cùng có thể là bất kỳ cổ vật nào.
''', ['6 3\n4 1 6 3 9 5', '3 1\n5 5 5', '4 100\n9 2 3 4'], lambda r: f"{(n := r.randint(1, 9))} {r.randint(1, 8)}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}", _al2,
    an=[('1 1\n1', 'Chỉ có một cổ vật.'), ('2 4\n3 8', 'Chênh lệch vượt quá K.'), ('2 5\n3 8', 'Chênh lệch đúng bằng K.')],
    lon=[(['1000 1000000000\n1000000000 ', R(3, 999, 1, 1000000000)], 'N và K lớn nhất.'), (['1000 7\n', A(1000, 1, 5)], 'Lấy được mọi cổ vật.')])
