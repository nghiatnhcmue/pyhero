"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2014-2015. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2015. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import R, X, bai, bo_de, dong, so

bo_de('vt1415', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2014-2015', 'tinh', 2014, 150, [('Thừa kế', 7), ('Chọn quà', 7), ('Đổ nước vào chai', 6)])

bai('vt1415-a', 4, 'Tổng của dãy số cách đều', '''
Ông để lại cho hai anh em các mảnh ruộng đánh số liên tiếp từ A đến B. Mảnh ruộng số X có diện tích X mét vuông.
Người anh nhận các mảnh mang số chẵn, người em nhận các mảnh mang số lẻ. Hãy tính tổng diện tích của mỗi người.
Vào: một dòng gồm hai số A và B.
Ra: một dòng gồm hai số: tổng diện tích của anh và tổng diện tích của em.
Giới hạn: 1 ≤ A ≤ B ≤ 10^9.
''', '''
def tong_chan(n):
    """Tổng các số chẵn từ 1 đến n."""
    k = n // 2
    return k * (k + 1)

a, b = map(int, input().split())
anh = tong_chan(b) - tong_chan(a - 1)
tat_ca = (a + b) * (b - a + 1) // 2
print(anh, tat_ca - anh)
''', '''
Dùng vòng lặp từ A đến B thì đúng nhưng quá chậm khi có tới một tỉ mảnh. Hãy tìm công thức.
Tổng các số chẵn từ 1 đến N là 2 + 4 + ... + 2K với K = N // 2, bằng K x (K + 1).
Muốn có tổng các số chẵn từ A đến B thì lấy tổng tính tới B trừ đi tổng tính tới A - 1.
Tổng tất cả các số từ A đến B bằng (A + B) x (số các số) / 2. Trừ đi phần của anh thì được phần của em.
''', ['3 10', '7 7'], lambda r: f'{(a := r.randint(1, 30))} {a + r.randint(0, 25)}', lambda t: f'{sum(x for x in range(so(t)[0], so(t)[1] + 1) if x % 2 == 0)} {sum(x for x in range(so(t)[0], so(t)[1] + 1) if x % 2)}',
    an=[('1 1', 'Chỉ có mảnh số 1.'), ('2 2', 'Chỉ có một mảnh mang số chẵn.')],
    lon=[('1 1000000000', 'Nhiều mảnh ruộng nhất.'), ('1000000000 1000000000', 'Chỉ có một mảnh rất lớn.')])

bai('vt1415-b', 4, 'Đếm cặp theo tính chẵn lẻ', '''
Có N hộp kẹo, hộp thứ i có A_i viên. Lan chọn đúng hai hộp để tặng bạn, rồi đổ chung kẹo của các hộp còn lại và chia đều cho mình và em gái.
Muốn chia đều được thì số kẹo còn lại phải là số chẵn. Số kẹo còn lại bằng 0 cũng được coi là chia đều.
Hỏi Lan có bao nhiêu cách chọn hai hộp để tặng?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số cách chọn.
Giới hạn: 2 ≤ N ≤ 100000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
le = sum(x % 2 for x in map(int, input().split()))
chan = n - le
if le % 2 == 0:
    # Tổng số kẹo chẵn: hai hộp đem tặng phải cùng chẵn hoặc cùng lẻ
    print(chan * (chan - 1) // 2 + le * (le - 1) // 2)
else:
    # Tổng số kẹo lẻ: tặng một hộp chẵn và một hộp lẻ
    print(chan * le)
''', '''
Chỉ cần biết mỗi hộp có số kẹo chẵn hay lẻ, không cần biết chính xác bao nhiêu viên.
Nếu tổng số kẹo của N hộp là số chẵn thì hai hộp đem tặng phải có tổng chẵn: cùng chẵn hoặc cùng lẻ. Nếu tổng là số lẻ thì phải tặng một hộp chẵn và một hộp lẻ.
Tổng của N hộp chẵn hay lẻ là do số lượng hộp lẻ quyết định.
Có K hộp cùng loại thì có K x (K - 1) / 2 cách chọn hai hộp trong đó. Nhớ rằng thử mọi cặp hộp thì mất tới 5 tỉ bước.
''', ['5\n3 4 7 2 6', '4\n1 2 4 6', '2\n5 8'], lambda r: f"{(n := r.randint(2, 9))}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}",
    lambda t: sum((sum(dong(t)[1]) - x - y) % 2 == 0 for x, y in combinations(dong(t)[1], 2)),
    an=[('2\n1 1', 'Chỉ có hai hộp.'), ('3\n1 1 1', 'Mọi hộp đều lẻ.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất.'), (['100000\n', X(100000, '1000000000', ' ')], 'Mọi hộp đều chẵn.')],
    ten={'A': 'dong[1]'})


def _tach(a):
    """Tổng lớn nhất khi không lấy hai số cạnh nhau, thử mọi cách."""
    return max(sum(a[i] for i in chon) for k in range(len(a) + 1) for chon in combinations(range(len(a)), k) if all(y - x > 1 for x, y in zip(chon, chon[1:])))


bai('vt1415-c', 5, 'Quy hoạch động: lấy hay không lấy', '''
Trên bàn có N cái chai đặt sát nhau thành một hàng, chai thứ i chứa được A_i mi-li-lít. Nam muốn đổ nước vào một số chai, chai nào đã đổ thì đổ đầy.
Phễu rót khá to nên không thể đổ nước vào hai chai đứng cạnh nhau. Hỏi Nam đổ được nhiều nhất bao nhiêu mi-li-lít nước?
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: lượng nước nhiều nhất.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
# bo, do: lượng nước nhiều nhất khi chai vừa xét để trống, và khi chai đó được đổ đầy
bo = do = 0
for x in map(int, input().split()):
    bo, do = max(bo, do), bo + x
print(max(bo, do))
''', '''
Chọn chai to nhất trước chưa chắc đã đúng. Ví dụ ba chai 5, 6, 5: chọn chai 6 thì chỉ được 6, còn chọn hai chai 5 thì được 10.
Đi từ trái sang phải. Tới mỗi chai chỉ có hai lựa chọn: để trống hoặc đổ đầy.
Để trống chai này thì chai trước thế nào cũng được, lấy kết quả tốt hơn trong hai trường hợp của chai trước. Đổ đầy chai này thì chai trước phải để trống.
Chỉ cần nhớ hai con số của chai ngay trước, rồi cập nhật cho tới chai cuối cùng.
''', ['5\n5 6 5 1 9', '4\n1 9 9 1', '1\n7'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}", lambda t: _tach(dong(t)[1]),
    an=[('1\n1', 'Chỉ có một chai nhỏ nhất.'), ('2\n4 9', 'Chỉ có hai chai.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất.'), (['99999\n', X(99999, '1000000000', ' ')], 'Mọi chai đều lớn nhất.')],
    ten={'A': 'dong[1]'})
