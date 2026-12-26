"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2023. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2023. PyHero viết lại đề, lời giải và test."""
from itertools import product

from kit import L, X, bai, bo_de, dong, so

bo_de('ts10vt23', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2023', 'khu-vuc', 2023, 150, [('Lật sách', 2.5), ('Số chính phương', 2.5), ('Xếp hàng', 2.5), ('Thẻ nhớ', 2.5)])


def _ls2(t):
    n, p = so(t)
    # Các trang nhìn thấy sau mỗi lần lật: trang 1, rồi trang 2 và 3, trang 4 và 5, ..., cuối cùng là trang n
    mo = [{1}, *({i, i + 1} for i in range(2, n, 2)), {n}]
    o = next(i for i, x in enumerate(mo) if p in x)
    return min(o, len(mo) - 1 - o)


bai('ts10vt23-a', 4, 'Tìm quy luật, xét hai chiều', '''
Một cuốn sách có N trang, N là số chẵn. Mở bìa trước ra thì thấy trang 1 nằm một mình ở bên phải. Lật một tờ thì thấy hai trang 2 và 3, lật thêm một tờ thì thấy hai trang 4 và 5, cứ như thế. Mở bìa sau ra thì thấy trang N nằm một mình ở bên trái. Từ đó lật ngược lại một tờ thì thấy hai trang N - 1 và N - 2.
Mai muốn đọc trang P. Mai có thể mở bìa trước rồi lật dần về phía sau, hoặc mở bìa sau rồi lật ngược về phía trước.
Hỏi Mai phải lật ít nhất bao nhiêu tờ để nhìn thấy trang P? Việc mở bìa không tính là lật.
Vào: một dòng gồm hai số N và P.
Ra: số tờ ít nhất phải lật.
Giới hạn: 2 ≤ N ≤ 10^18, 1 ≤ P ≤ N.
''', '''
n, p = map(int, input().split())
# Số tờ phải lật từ bìa trước, và từ bìa trước tới trang cuối cùng
truoc = p // 2
tat_ca = n // 2
print(min(truoc, tat_ca - truoc))
''', '''
Hãy tính thử khi lật từ bìa trước: trang 1 lật 0 tờ, trang 2 và 3 lật 1 tờ, trang 4 và 5 lật 2 tờ. Vậy trang P cần lật P // 2 tờ.
Lật từ bìa trước tới trang N cuối cùng thì hết N // 2 tờ, đó là tất cả số tờ của cuốn sách.
Lật từ bìa sau thì số tờ phải lật bằng tất cả số tờ trừ đi số tờ nằm trước trang P.
So sánh hai cách rồi lấy số nhỏ hơn. Không dùng vòng lặp vì cuốn sách có thể có tới 10^18 trang.
''', ['12 5', '12 9', '6 3'], lambda r: f'{(n := 2 * r.randint(1, 20))} {r.randint(1, n)}', _ls2,
    an=[('2 1', 'Cuốn sách mỏng nhất.'), ('8 8', 'Trang cuối cùng.')],
    lon=[('1000000000000000000 1000000000000000000', 'Trang cuối của cuốn sách dày nhất.'), ('1000000000000000000 499999999999999999', 'Trang ở giữa cuốn sách.'), ('1000000000000000000 987654321987654321', 'Trang gần cuối.')])

bai('ts10vt23-b', 5, 'Số nhị phân, đếm số chính phương', '''
Hai con rô-bốt chỉ biết viết số theo hệ nhị phân, tức là chỉ dùng hai chữ số 0 và 1. Rô-bốt thứ nhất viết số A, rô-bốt thứ hai viết số B, trong đó A không lớn hơn B.
Hãy đếm xem từ A đến B, tính cả A và B, có bao nhiêu số chính phương.
Vào: dòng đầu là số A viết theo hệ nhị phân; dòng hai là số B viết theo hệ nhị phân.
Ra: số lượng số chính phương, viết theo hệ thập phân như bình thường.
Giới hạn: Mỗi số viết theo hệ nhị phân có từ 1 tới 60 ký tự và bắt đầu bằng 1.
''', '''
from math import isqrt

a = int(input(), 2)
b = int(input(), 2)
print(isqrt(b) - isqrt(a - 1))
''', '''
Trước hết đổi hai số sang hệ thập phân. Hàm int có tham số thứ hai là cơ số: int('1101', 2) cho kết quả 13.
Nếu tự đổi thì đọc từng chữ số từ trái sang phải, mỗi lần nhân kết quả với 2 rồi cộng thêm chữ số vừa đọc.
Các số chính phương từ 1 đến X là 1 x 1, 2 x 2, ... Số lượng của chúng bằng phần nguyên của căn bậc hai của X.
Lấy số lượng tính tới B trừ đi số lượng tính tới A - 1. Dùng isqrt để kết quả chính xác với những số rất lớn.
''', ['101\n11001', '10\n11', '1\n1'], lambda r: f"{(a := r.choice([r.randint(1, 90), r.randint(1, 9) ** 2])):b}\n{a + r.choice([0, r.randint(1, 60)]):b}",
    lambda t: sum(any(i * i == x for i in range(1, 20)) for x in range(int(t.split()[0], 2), int(t.split()[1], 2) + 1)),
    an=[('100\n100', 'Hai số bằng nhau và là số chính phương.'), ('101\n1000', 'Không có số chính phương nào.')],
    lon=[(['1\n', X(60, '1')], 'Khoảng rộng nhất.'), ([X(60, '1'), '\n', X(60, '1')], 'Hai số lớn nhất.'), (['1', X(58, '0'), '\n1', X(58, '0')], 'Số chính phương rất lớn.')],
    ngoai=('X',))

bai('ts10vt23-c', 4, 'Đếm bằng công thức truy hồi', '''
Trong một trò chơi tập thể, N học sinh đứng thành một hàng dọc. Để hàng không quá ồn, thầy giáo không cho ba bạn nam đứng liền nhau.
Thầy chỉ quan tâm mỗi vị trí là bạn nam hay bạn nữ. Số bạn nam và số bạn nữ bao nhiêu cũng được.
Hỏi có bao nhiêu cách xếp hàng?
Vào: một dòng là số N.
Ra: số cách xếp hàng.
Giới hạn: 1 ≤ N ≤ 64.
''', '''
n = int(input())
# Số cách xếp mà cuối hàng có đúng 0, 1, 2 bạn nam đứng liền nhau
nu, nam1, nam2 = 1, 0, 0
for _ in range(n):
    nu, nam1, nam2 = nu + nam1 + nam2, nu, nam1
print(nu + nam1 + nam2)
''', '''
Mỗi vị trí có hai khả năng nên có tới 2^64 cách, không thể thử hết. Hãy xếp thêm từng bạn vào cuối hàng.
Khi xếp thêm một bạn, chỉ cần biết ở cuối hàng đang có mấy bạn nam đứng liền nhau: 0, 1 hoặc 2 bạn.
Thêm một bạn nữ thì cuối hàng có 0 bạn nam, lúc nào cũng thêm được. Thêm một bạn nam thì 0 thành 1, 1 thành 2, còn đang có 2 thì không được thêm.
Giữ ba biến đếm số cách ứng với ba trường hợp, cập nhật N lần rồi cộng lại. Kết quả của các hàng ngắn là 2, 4, 7, 13.
''', ['3', '1', '5'], lambda r: str(r.randint(1, 12)), lambda t: sum('111' not in ''.join(c) for c in product('01', repeat=int(t))),
    an=[('2', 'Hàng có hai bạn thì xếp thế nào cũng được.'), ('4', 'Hàng có bốn bạn.')],
    lon=[('64', 'Hàng dài nhất.'), ('63', 'Hàng rất dài.'), ('40', 'Hàng dài.')])


def _tn2(t):
    (_, k), *q = dong(t)
    tong = 1024 * k

    # Thử mọi số lượng của từng loại ảnh
    def di(i, con):
        if i == len(q):
            return 0
        a, b = q[i]
        return max(c * b + di(i + 1, con - c * a) for c in range(con // a + 1))
    return di(0, tong)


bai('ts10vt23-d', 5, 'Cái túi, mỗi loại dùng nhiều lần', '''
Hoàng có một thẻ nhớ dung lượng K GB, mỗi GB bằng 1024 MB. Hoàng muốn chép ảnh vào thẻ nhớ.
Có N loại ảnh. Mỗi tấm ảnh loại thứ i chiếm A_i MB và có điểm đẹp là B_i. Mỗi loại có thể chép bao nhiêu tấm cũng được, hoặc không chép tấm nào.
Hãy tính tổng điểm đẹp lớn nhất của các tấm ảnh chép được vào thẻ nhớ.
Vào: dòng đầu là N và K; N dòng tiếp theo, mỗi dòng gồm hai số A_i và B_i.
Ra: tổng điểm đẹp lớn nhất.
Giới hạn: 1 ≤ N ≤ 100, 1 ≤ K ≤ 4, 1 ≤ A_i ≤ 1024, 1 ≤ B_i ≤ 10^9.
''', '''
def dep_nhat(suc_chua, anh):
    # tot[m]: tổng điểm lớn nhất khi các tấm ảnh chiếm không quá m MB
    tot = [0] * (suc_chua + 1)
    for a, b in anh:
        # Đi từ nhỏ đến lớn để một loại ảnh được dùng nhiều lần
        for m in range(a, suc_chua + 1):
            moi = tot[m - a] + b
            if moi > tot[m]:
                tot[m] = moi
    return tot[suc_chua]

n, k = map(int, input().split())
print(dep_nhat(1024 * k, [tuple(map(int, input().split())) for _ in range(n)]))
''', '''
Chọn loại ảnh có điểm đẹp cao nhất, hoặc loại có nhiều điểm nhất trên mỗi MB, đều có thể sai vì phần còn trống không dùng được.
Đổi dung lượng ra MB, nhiều nhất là 4096 MB. Gọi TOT[M] là tổng điểm lớn nhất khi dùng không quá M MB.
Với loại ảnh chiếm A MB, thử chép thêm một tấm: TOT[M] có thể bằng TOT[M - A] cộng với điểm của tấm ảnh đó.
Cho M tăng dần từ A trở lên. Khi đó TOT[M - A] có thể đã có tấm ảnh cùng loại, nên mỗi loại được dùng nhiều lần. Nếu cho M giảm dần thì mỗi loại chỉ được dùng một lần.
''', ['3 1\n500 30\n400 22\n700 45', '1 1\n1000 7', '2 2\n1024 50\n600 28'], lambda r: '\n'.join([f'{(n := r.randint(1, 4))} {r.randint(1, 2)}', *(f'{r.randint(150, 1024)} {r.randint(1, 60)}' for _ in range(n))]), _tn2,
    an=[('1 1\n1024 1', 'Thẻ nhớ chỉ đủ cho một tấm ảnh.'), ('2 1\n512 10\n512 11', 'Hai loại ảnh chiếm chỗ như nhau.'), ('2 1\n1023 100\n341 34', 'Nhiều tấm nhỏ tốt hơn một tấm lớn.')],
    lon=[(['100 4\n1 1000000000\n', L(3, 99, [2, 1024], [1, 1000000000])], 'Chép được 4096 tấm ảnh.'), (['100 4\n', L(4, 100, [300, 1024], [900000000, 1000000000])], 'Các tấm ảnh đều lớn.')],
    ten={'A': '[x[0] for x in dong[1:]]', 'B': '[x[1] for x in dong[1:]]'}, ngoai=('M',))
