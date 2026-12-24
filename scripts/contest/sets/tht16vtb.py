"""Tin học trẻ 2016 Bà Rịa - Vũng Tàu, bảng B. Tóm tắt đề: hackmd.io/@algitect/thtbbrvt2016. PyHero viết lại đề, lời giải và test."""
from kit import B, X, bai, bo_de, dong

bo_de('tht16vtb', 'Tin học trẻ 2016 Bà Rịa - Vũng Tàu, bảng B (2 bài)', 'tre', 2016, 60, [('Màu của ký tự', 100), ('Đặt mìn', 100)])


def _mau2(t):
    s, k = t.split('\n')
    mau = ['XANH', 'DO', 'TIM', 'VANG']
    # Viết ra từng ký tự cùng màu của nó
    bang = [(c, mau[i % 4]) for _ in range(int(k)) for i, c in enumerate(s)]
    return ' '.join(bang[int(k) - 1])


bai('tht16vtb-a', 4, 'Phép chia lấy dư trong dãy lặp lại', '''
Một bảng điện tử viết đi viết lại chuỗi S thành một dòng rất dài, các lần viết nối liền nhau, không có dấu cách.
Trong mỗi lần viết, ký tự thứ nhất màu xanh, thứ hai màu đỏ, thứ ba màu tím, thứ tư màu vàng, rồi lại xanh, đỏ, tím, vàng cho tới hết chuỗi S. Lần viết tiếp theo lại bắt đầu bằng màu xanh.
Hỏi ký tự thứ K của dòng chữ là ký tự nào và có màu gì?
Vào: dòng đầu là chuỗi S gồm các chữ cái in hoa; dòng hai là số K.
Ra: một dòng gồm ký tự cần tìm và màu của nó, viết là XANH, DO, TIM hoặc VANG.
Giới hạn: S có từ 1 tới 200 ký tự, 1 ≤ K ≤ 10^9.
''', '''
s = input()
k = int(input())
# Vị trí của ký tự trong một lần viết, tính từ 0
i = (k - 1) % len(s)
print(s[i], ['XANH', 'DO', 'TIM', 'VANG'][i % 4])
''', '''
Không cần tạo ra cả dòng chữ dài. Chỉ cần biết ký tự thứ K nằm ở vị trí nào trong một lần viết.
Dòng chữ lặp lại sau mỗi len(S) ký tự, nên dùng phép chia lấy dư. Vị trí trong Python tính từ 0, vì vậy lấy (K - 1) % len(S).
Màu chỉ phụ thuộc vào vị trí trong lần viết đó, không phụ thuộc vào K, vì mỗi lần viết lại bắt đầu bằng màu xanh.
Các màu lặp lại sau mỗi 4 ký tự, nên lấy vị trí vừa tìm chia lấy dư cho 4.
''', ['PYTHON\n9', 'AB\n5', 'HOCSINH\n7'], lambda r: f"{''.join(r.choice('ABCDEFGH') for _ in range(r.randint(1, 9)))}\n{r.randint(1, 40)}", _mau2,
    an=[('A\n1', 'Chuỗi chỉ có một ký tự.'), ('VUNGTAU\n8', 'Bắt đầu lần viết thứ hai.')],
    lon=[('BARIAVUNGTAU\n1000000000', 'K lớn nhất.'), ([X(40, 'ABCDE'), '\n200'], 'Chuỗi dài nhất, ký tự cuối cùng.')],
    ten={'K': 'dong[1][0]'})


def _den2(t):
    (n,), *b = dong(t)
    a, b = b[:n], b[n:]
    can = sum(1 << i * n + j for i in range(n) for j in range(n) if a[i][j] != b[i][j])
    nut = [sum(1 << x * n + y for x, y in ((i, j), (i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)) if 0 <= x < n and 0 <= y < n) for i in range(n) for j in range(n)]
    # Đi qua mọi cách bấm, cách sau chỉ khác cách trước đúng một nút
    ra, dang, cach = [], 0, 0
    for k in range(1, 2 ** (n * n) + 1):
        if dang == can:
            ra.append(cach.bit_count())
        o = (k & -k).bit_length() - 1
        if o < n * n:
            dang ^= nut[o]
            cach ^= 1 << o
    return min(ra, default=-1)


def _den(r):
    n = r.choice([1, 2, 2, 3, 3, 4, 4])
    a = [[r.randint(0, 1) for _ in range(n)] for _ in range(n)]
    b = [[r.randint(0, 1) for _ in range(n)] for _ in range(n)]
    if n == 4 and r.random() < 0.7:
        # Bấm thử vài đèn để chắc chắn làm được
        b = [x[:] for x in a]
        for _ in range(r.randint(1, 9)):
            i, j = r.randrange(n), r.randrange(n)
            for x, y in ((i, j), (i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
                if 0 <= x < n and 0 <= y < n:
                    b[x][y] ^= 1
    return '\n'.join([str(n), *(' '.join(map(str, x)) for x in a + b)])


bai('tht16vtb-b', 5, 'Thử mọi cách của hàng đầu, số nhị phân', '''
Một tường đèn hình vuông gồm N hàng, mỗi hàng N đèn. Đèn sáng ghi là 1, đèn tắt ghi là 0.
Khi bấm vào một đèn, đèn đó và các đèn sát cạnh nó ở phía trên, dưới, trái, phải đều đổi trạng thái: đang sáng thành tắt, đang tắt thành sáng.
Hiện tại tường đèn ở trạng thái A. Hãy cho biết cần bấm ít nhất bao nhiêu lần để tường đèn chuyển sang trạng thái B.
Vào: dòng đầu là số N; N dòng tiếp theo là trạng thái A, mỗi dòng gồm N số 0 hoặc 1; N dòng cuối là trạng thái B, viết giống như trạng thái A.
Ra: số lần bấm ít nhất, hoặc -1 nếu không làm được.
Giới hạn: 1 ≤ N ≤ 12.
''', '''
def it_nhat(n, doi):
    tot = -1
    for dau in range(2 ** n):
        # truoc, nay: các đèn được bấm ở hàng trên và ở hàng đang xét, mỗi đèn là một bit
        truoc, nay, lan = 0, dau, 0
        for x in doi:
            lan += nay.bit_count()
            # Đèn nào ở hàng này vẫn còn sai thì phải bấm đèn ngay dưới nó
            sai = (x ^ truoc ^ nay ^ (nay << 1) ^ (nay >> 1)) % 2 ** n
            truoc, nay = nay, sai
        # Dưới hàng cuối cùng không còn đèn nào để bấm
        if nay == 0 and (tot == -1 or lan < tot):
            tot = lan
    return tot

n = int(input())
hang = [int(input().replace(' ', ''), 2) for _ in range(2 * n)]
# Bit 1 là đèn cần đổi trạng thái
print(it_nhat(n, [x ^ y for x, y in zip(hang[:n], hang[n:])]))
''', '''
Bấm một đèn hai lần thì không có gì thay đổi, và thứ tự bấm không quan trọng. Vậy mỗi đèn chỉ cần quyết định bấm hay không bấm.
Nếu đã quyết định xong hàng thứ nhất, những đèn còn sai ở hàng thứ nhất chỉ sửa được bằng cách bấm đèn ngay dưới chúng ở hàng thứ hai. Cứ thế, hàng trên quyết định hàng dưới.
Vì vậy chỉ cần thử mọi cách bấm của hàng thứ nhất, nhiều nhất là 2^12 = 4096 cách. Sau hàng cuối, nếu còn đèn sai thì cách đó bỏ đi.
Coi mỗi hàng là một số nhị phân thì tính rất nhanh: phép ^ đổi trạng thái nhiều đèn cùng lúc, dịch trái và dịch phải cho biết các đèn hai bên.
''', ['3\n0 1 0\n1 1 1\n0 1 0\n0 0 0\n0 0 0\n0 0 0', '2\n1 0\n0 0\n1 0\n0 0', '4\n1 0 0 0\n0 0 0 0\n0 0 0 0\n0 0 0 0\n0 0 0 0\n0 0 0 0\n0 0 0 0\n0 0 0 0'], _den, _den2,
    an=[('1\n1\n0', 'Chỉ có một đèn.'), ('1\n0\n0', 'Không cần bấm.')],
    lon=[(['12\n', B(3, 12, 12, 0, 1), '\n', B(4, 12, 12, 0, 1)], 'Tường đèn lớn nhất.'), (['11\n', B(5, 11, 11, 0, 1), '\n', B(6, 11, 11, 0, 1)], 'Có thể không làm được.')])
