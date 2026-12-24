"""Tin học trẻ Hà Nội 2023-2024, vòng sơ khảo, bảng B. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from itertools import combinations

from kit import L, R, X, bai, bo_de, dong, so

bo_de('tht24hnskb', 'Tin học trẻ 2024 Hà Nội, vòng sơ khảo, bảng B', 'tre', 2024, 120, [('Số lớn nhất', 100), ('Tổng chéo', 100), ('Ba đoạn con', 100), ('Chín số', 100)])


bai('tht24hnskb-a', 4, 'So sánh các trường hợp', '''
Cho số nguyên A. Điền một trong ba dấu +, -, × vào chỗ trống của phép tính A ? A.
Hãy in kết quả lớn nhất có thể nhận được.
Vào: một dòng là số A.
Ra: kết quả lớn nhất.
Giới hạn: -10^9 ≤ A ≤ 10^9.
''', '''
a = int(input())
print(max(a + a, a - a, a * a))
''', '''
Chỉ có ba phép tính, hãy tính cả ba rồi lấy số lớn nhất bằng hàm max.
Đừng đoán rằng phép nhân luôn cho kết quả lớn nhất. Với A bằng 1 thì 1 + 1 lớn hơn 1 × 1.
Khi A nhỏ hơn 0 thì A × A lại là số lớn hơn 0, nên tính đủ ba trường hợp là cách chắc chắn nhất.
''', ['5', '1', '-3'], lambda r: str(r.randint(-9, 9)), lambda t: (a := int(t)) and max(a * a, 2 * a) or 0,
    an=[('0', 'Phép tính nào cũng cho kết quả 0.'), ('2', 'Phép cộng và phép nhân cho kết quả bằng nhau.'), ('1000000000', 'Số lớn nhất.'), ('-1000000000', 'Số nhỏ nhất.')])


# ---------------------------------------------------------------- Tổng chéo
def _tc(r):
    n, q = r.randint(1, 6), r.randint(1, 5)
    return '\n'.join([f'{n} {q}', *(f'{r.randint(1, n)} {r.randint(1, n)}' for _ in range(q))])


def _tc2(t):
    (n, _), *hoi = dong(t)
    return [sum((i - 1) * n + j for i in range(1, n + 1) for j in range(1, n + 1) if abs(i - x) == abs(j - y)) % (10 ** 9 + 7) for x, y in hoi]


bai('tht24hnskb-b', 5, 'Tổng của dãy số cách đều', '''
Bảng vuông gồm N hàng và N cột, ghi các số từ 1 tới N^2 theo thứ tự từ trái sang phải, từ trên xuống dưới.
Có Q câu hỏi. Mỗi câu hỏi cho một ô ở hàng X, cột Y. Hãy tính tổng các số nằm trên hai đường chéo đi qua ô đó, số trong ô đó chỉ tính một lần. In phần dư khi chia tổng cho 10^9 + 7.
Vào: dòng đầu là N và Q; Q dòng tiếp theo, mỗi dòng gồm hai số X Y.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 10^9, 1 ≤ Q ≤ 250, 1 ≤ X, Y ≤ N.
''', '''
CHIA = 10 ** 9 + 7


def tong(hang, cot, so_o, cach):
    """Tổng của so_o số cách đều nhau, bắt đầu từ ô (hang, cot), số sau hơn số trước cach đơn vị."""
    dau = (hang - 1) * n + cot
    cuoi = dau + (so_o - 1) * cach
    return (dau + cuoi) * so_o // 2


n, q = map(int, input().split())
for _ in range(q):
    x, y = map(int, input().split())
    # Đường chéo đi xuống bên phải
    len_tren = min(x, y) - 1
    cheo1 = tong(x - len_tren, y - len_tren, n - abs(x - y), n + 1)
    # Đường chéo đi xuống bên trái
    len_tren = min(x - 1, n - y)
    xuong_duoi = min(n - x, y - 1)
    cheo2 = tong(x - len_tren, y + len_tren, len_tren + xuong_duoi + 1, n - 1)
    print((cheo1 + cheo2 - (x - 1) * n - y) % CHIA)
''', '''
Bảng quá lớn nên không thể duyệt từng ô của đường chéo. Hãy tìm quy luật của các số trên đường chéo.
Đi xuống một hàng và sang phải một cột thì số tăng thêm N + 1. Đi xuống một hàng và sang trái một cột thì số tăng thêm N - 1. Vậy mỗi đường chéo là một dãy số cách đều.
Tổng của dãy số cách đều bằng (số đầu + số cuối) × số lượng số : 2. Cần tìm ô trên cùng của mỗi đường chéo và số ô của nó.
Từ ô (X, Y), đi chéo lên trên cho tới khi chạm biên trên hoặc biên bên cạnh, số bước là số nhỏ hơn trong hai khoảng cách tới hai biên.
Cộng tổng hai đường chéo rồi trừ đi số ở ô (X, Y) vì nó bị tính hai lần. Số nguyên của Python không bị tràn, nên chỉ cần lấy số dư ở bước cuối.
''', ['3 2\n2 2\n1 3', '4 3\n2 3\n4 4\n3 1'], _tc, _tc2,
    an=[('1 1\n1 1', 'Bảng chỉ có một ô.')],
    lon=[(['1000000000 250\n1 1\n1000000000 1000000000\n1 1000000000\n1000000000 1\n', L(3, 246, [1, 1000000000], [1, 1000000000])], 'Bảng lớn nhất, nhiều câu hỏi nhất.'), (['999999999 250\n', L(4, 250, [499999990, 500000010], [499999990, 500000010])], 'Các ô ở gần giữa bảng.')])


# ---------------------------------------------------------------- Ba đoạn con
def _bd(r):
    n = r.randint(3, 8)
    return f"{n}\n{' '.join(str(r.randint(-9, 9)) for _ in range(n))}"


def _bd2(t):
    n, *a = so(t)
    doan = [(i, j, sum(a[i:j])) for i in range(n) for j in range(i + 1, n + 1)]
    return max(x[2] + y[2] + z[2] for x in doan for y in doan if x[1] <= y[0] for z in doan if y[1] <= z[0])


bai('tht24hnskb-c', 5, 'Quy hoạch động theo số đoạn đã chọn', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N. Hãy chọn ba đoạn, mỗi đoạn gồm một hoặc nhiều số đứng liền nhau của dãy. Hai đoạn khác nhau không có số nào chung, nhưng được đứng sát nhau.
Tính tổng lớn nhất của tất cả các số trong ba đoạn.
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: tổng lớn nhất.
Giới hạn: 3 ≤ N ≤ 50000, -10^9 ≤ A_i ≤ 10^9.
''', '''
def ba_doan(a):
    AM = -10 ** 15
    # trong_k: đoạn thứ k đang mở và có chứa số vừa xét. xong_k: đã chọn xong k đoạn
    trong1 = trong2 = trong3 = AM
    xong1 = xong2 = xong3 = AM
    for x in a:
        # Tính đoạn 3 trước để các giá trị của đoạn 2 và đoạn 1 vẫn là giá trị cũ
        trong3 = max(trong3, xong2) + x
        xong3 = max(xong3, trong3)
        trong2 = max(trong2, xong1) + x
        xong2 = max(xong2, trong2)
        trong1 = max(trong1, 0) + x
        xong1 = max(xong1, trong1)
    return xong3


n = int(input())
print(ba_doan(list(map(int, input().split()))))
''', '''
Hãy bắt đầu từ bài toán một đoạn. Gọi T là tổng lớn nhất của đoạn kết thúc đúng tại số vừa xét. Khi thêm số x thì hoặc nối x vào đoạn cũ, hoặc mở đoạn mới chỉ có x.
Với ba đoạn, cần nhớ thêm đang ở đoạn thứ mấy. Với mỗi k từ 1 tới 3, giữ hai giá trị: tổng lớn nhất khi đoạn thứ k chứa số vừa xét, và tổng lớn nhất khi đã chọn đủ k đoạn ở phần đã xét.
Khi gặp số x, đoạn thứ k có thể nối dài đoạn đang mở, hoặc bắt đầu mới ngay sau khi đã chọn xong k - 1 đoạn.
Phải cập nhật từ đoạn 3 về đoạn 1, để số x không bị dùng cho hai đoạn cùng lúc. Các giá trị chưa thể có thì đặt là một số rất nhỏ. Cả dãy chỉ duyệt một lần.
''', ['7\n4 -9 5 3 -2 -8 6', '4\n1 2 3 4', '3\n-5 -1 -7'], _bd, _bd2,
    an=[('4\n-3 -8 -2 -6', 'Mọi số đều nhỏ hơn 0, vẫn phải chọn đủ ba đoạn.')],
    lon=[(['50000\n', R(3, 50000, -1000000000, 1000000000)], 'N lớn nhất.'), (['50000\n', X(50000, '1000000000', ' ')], 'Mọi số đều lớn nhất.'), (['50000\n', X(50000, '-1000000000', ' ')], 'Mọi số đều nhỏ nhất.')],
    ten={'A': 'dong[1]'}, ngoai=('T', 'k', 'x'))


# ---------------------------------------------------------------- Chín số
def _c9(r):
    n = r.randint(9, 11)
    return f"{n}\n{' '.join(str(r.randint(-9, 9)) for _ in range(n))}"


def _c92(t):
    n, *a = so(t)
    # Tổng lớn nhất khi các số trong nhóm m được chia hết thành bộ ba
    tot = {0: 0}
    for lan in range(3):
        moi = {}
        for m, tong in tot.items():
            for i, j, k in combinations(range(n), 3):
                b = 1 << i | 1 << j | 1 << k
                if not m & b and (m == 0 or b > m):
                    moi[m | b] = max(moi.get(m | b, -10 ** 9), tong + a[i] * a[j] * a[k])
        tot = moi
    return max(tot.values())


bai('tht24hnskb-d', 5, 'Sắp xếp rồi thử các cách chia nhóm', '''
Cho dãy gồm N số nguyên. Hãy chọn ra 9 số ở 9 vị trí khác nhau rồi chia chúng thành ba nhóm, mỗi nhóm 3 số.
Với mỗi nhóm, tính tích của ba số trong nhóm. Sau đó cộng ba tích lại.
Tìm cách chọn và cách chia để tổng này lớn nhất.
Vào: dòng đầu là N; dòng hai gồm N số A_i của dãy.
Ra: tổng lớn nhất.
Giới hạn: 9 ≤ N ≤ 50000, -10^6 ≤ A_i ≤ 10^6.
''', '''
from itertools import combinations


def chia_nhom(x):
    """Tổng lớn nhất khi chia 9 số của x thành ba nhóm."""
    tot = None
    dau = x[0]
    # Số đầu tiên đi với hai số nào trong 8 số còn lại
    for i, j in combinations(range(1, 9), 2):
        con = [x[k] for k in range(1, 9) if k != i and k != j]
        for p, q in combinations(range(1, 6), 2):
            u, v, w = [con[k] for k in range(1, 6) if k != p and k != q]
            tong = dau * x[i] * x[j] + con[0] * con[p] * con[q] + u * v * w
            if tot is None or tong > tot:
                tot = tong
    return tot


n = int(input())
a = sorted(map(int, input().split()))
# Lấy i số nhỏ nhất và 9 - i số lớn nhất
print(max(chia_nhom(a[:i] + a[n - 9 + i:]) for i in range(10)))
''', '''
Khi giữ nguyên 8 số kia, tổng chỉ phụ thuộc vào số còn lại theo kiểu nhân với một số cố định rồi cộng thêm. Vì vậy, đổi số đó thành số lớn hơn hoặc thành số nhỏ hơn thì ít nhất một cách không làm tổng giảm.
Nghĩa là luôn có một cách tốt nhất mà các số được chọn nằm ở hai đầu của dãy đã sắp xếp: i số nhỏ nhất và 9 - i số lớn nhất, với i từ 0 tới 9.
Với mỗi i có đúng 9 số. Hãy thử mọi cách chia 9 số thành ba nhóm: số đầu tiên chọn 2 bạn trong 8 số còn lại, rồi số đầu tiên của 6 số còn lại chọn 2 bạn trong 5 số.
Có 28 × 10 = 280 cách chia, nhân với 10 giá trị của i thì chỉ có 2800 trường hợp.
''', ['9\n1 2 3 4 5 6 7 8 9', '10\n-5 -4 0 3 2 -1 6 -8 1 7'], _c9, _c92,
    an=[('9\n-1 -2 -3 -4 -5 -6 -7 -8 -9', 'Mọi số đều nhỏ hơn 0.'), ('11\n0 0 0 0 0 0 0 0 0 0 -3', 'Chọn toàn số 0.')],
    lon=[(['50000\n', R(3, 50000, -1000000, 1000000)], 'N lớn nhất.'), (['50000\n', X(49990, '-1000000', ' '), ' ', R(4, 10, 999990, 1000000)], 'Rất nhiều số nhỏ, ít số lớn.')],
    ngoai=('i',))
