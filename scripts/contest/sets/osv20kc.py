"""Olympic Tin học Sinh viên 2020, khối Không chuyên. PyHero viết lại đề, lời giải và test. Chưa đọc được đề bài 4 và bài 5."""
from math import gcd, prod

from kit import R, X, bai, dong, so


def _dt2(t):
    (_, m), a = dong(t)
    ds = []
    for x in range(min(a), max(a) + 1):
        moi = [max(x, y) for y in a]
        # Đổ nước từng lớp cao 1 mét
        nuoc = 0
        for cao in range(x + 1, max(moi) + 1):
            cot = [i for i, y in enumerate(moi) if y >= cao]
            nuoc += cot[-1] - cot[0] + 1 - len(cot)
        if nuoc >= m:
            ds.append(x)
    return max(ds, default=-1)


bai('osv20kc-a', 5, 'Chia đôi kết quả, nước đọng giữa các cột', '''
Đáy của một hồ chứa gồm N cột đất đứng sát nhau thành hàng, cột thứ i cao A_i mét, rộng 1 mét. Hai đầu hồ không có gì chắn. Mùa mưa, nước đọng lại ở chỗ trũng nằm giữa các cột cao hơn, tới mức không đọng thêm được nữa.
Để dễ dọn dẹp, người ta muốn lấp đất cho đáy hồ cao lên: mọi cột thấp hơn X mét được đắp lên cho cao đúng X mét, các cột còn lại giữ nguyên. Lấp càng nhiều thì hồ giữ được càng ít nước, mà hồ phải giữ được ít nhất M mét khối. Cột nước cao 1 mét trên một cột đất tính là 1 mét khối.
Hỏi X lớn nhất là bao nhiêu? X là số nguyên, không nhỏ hơn cột đất thấp nhất.
Vào: dòng đầu là N và M; dòng hai gồm N số A_i.
Ra: số X lớn nhất, hoặc -1 nếu chưa lấp mà hồ cũng không giữ được M mét khối.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ M ≤ 10^12, 1 ≤ A_i ≤ 10^9.
''', '''
from itertools import accumulate

n, m = map(int, input().split())
a = list(map(int, input().split()))
# muc[i]: mực nước ở cột i, là số nhỏ hơn trong hai số: cột cao nhất tính từ trái và tính từ phải
tu_trai = list(accumulate(a, max))
tu_phai = list(accumulate(a[::-1], max))[::-1]
muc = [min(x, y) for x, y in zip(tu_trai, tu_phai)]

def con_lai(x):
    """Lượng nước còn lại khi lấp mọi cột thấp lên tới x."""
    return sum(nuoc - max(dat, x) for nuoc, dat in zip(muc, a) if nuoc > x)

trai = min(a) - 1
phai = max(a)
# Luôn giữ: lấp tới trai thì còn đủ nước, lấp tới phai thì không đủ
while phai - trai > 1:
    giua = (trai + phai) // 2
    if con_lai(giua) >= m:
        trai = giua
    else:
        phai = giua
print(trai if trai >= min(a) else -1)
''', '''
Trước hết tính mực nước khi chưa lấp. Ở mỗi cột, mực nước bằng số nhỏ hơn trong hai số: cột cao nhất tính từ đầu hồ tới đó, và cột cao nhất tính từ đó tới cuối hồ.
Khi lấp tới độ cao X, mực nước không đổi, chỉ có đáy cao lên. Nước còn lại ở mỗi cột bằng mực nước trừ đi số lớn hơn trong hai số: độ cao cột đất và X. Nếu X đã vượt mực nước thì không còn nước.
Lấp càng cao thì nước càng ít. Vì vậy dùng chia đôi để tìm X lớn nhất mà nước còn ít nhất M.
Mỗi lần thử chỉ cần đi qua N cột, cả bài khoảng 30 lần thử. Đừng thử lần lượt từng độ cao vì độ cao tới một tỉ.
''', ['8 5\n3 1 2 5 2 1 4 1', '5 3\n1 4 2 3 1', '6 9\n9 1 1 1 1 8'], lambda r: f"{(n := r.randint(1, 8))} {r.randint(1, 10)}\n{' '.join(str(r.randint(1, 7)) for _ in range(n))}", _dt2,
    an=[('1 1\n5', 'Chỉ có một cột nên không giữ được nước.'), ('3 4\n5 1 5', 'Vừa đủ nước khi chưa lấp.')],
    lon=[(['20000 1000000000000\n', R(3, 20000, 1, 1000000000)], 'N và M lớn nhất.'), (['20000 1000000000000\n1000000000 ', X(19998, '1', ' '), ' 1000000000'], 'Hồ sâu và rộng.'), (['20000 1000000000000\n', X(20000, '1000000000', ' ')], 'Đáy bằng phẳng nên không giữ được nước.')])

bai('osv20kc-b', 4, 'Tổng của dãy số liên tiếp', '''
Bác Tư nuôi N con bò, đeo thẻ đánh số từ 1 đến N. Chiều nay lùa đàn bò về chuồng, bác thấy thiếu đúng một con.
Bác cộng số trên thẻ của các con bò đã về, được tổng là S. Hỏi con bò đi lạc đeo thẻ số mấy?
Vào: một dòng gồm hai số N và S.
Ra: số trên thẻ của con bò đi lạc.
Giới hạn: 2 ≤ N ≤ 10^9, S ≥ 1. Dữ liệu luôn cho đúng một con bò đi lạc.
''', '''
n, s = map(int, input().split())
# Tổng số trên thẻ của cả đàn trừ đi tổng của các con đã về
print(n * (n + 1) // 2 - s)
''', '''
Nếu cả đàn về đủ thì tổng các số trên thẻ là 1 + 2 + ... + N.
Tổng này tính nhanh bằng công thức N x (N + 1) / 2, không cần vòng lặp vì N tới một tỉ.
Tổng tính được khi thiếu một con đúng bằng tổng cả đàn trừ đi số thẻ của con đi lạc. Lấy hiệu là ra kết quả.
''', ['5 11', '2 1'], lambda r: f'{(n := r.randint(2, 30))} {n * (n + 1) // 2 - r.randint(1, n)}', lambda t: next(x for x in range(1, so(t)[0] + 1) if sum(range(so(t)[0] + 1)) - x == so(t)[1]),
    an=[('2 2', 'Con bò số 1 đi lạc.'), ('10 45', 'Con bò có số lớn nhất đi lạc.')],
    lon=[('1000000000 500000000499999999', 'N lớn nhất, con bò số 1 đi lạc.'), ('1000000000 499999999500000000', 'N lớn nhất, con bò cuối đi lạc.')])


def _ps(r):
    ra = [str(t := r.randint(1, 3))]
    for _ in range(t):
        n = r.randint(1, 4)
        ra += [str(n), *(' '.join(str(r.choice([1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 14, 15, 20, 21])) for _ in range(n)) for _ in range(2))]
    return '\n'.join(ra)


def _ps2(t):
    _, *ds = dong(t)
    kq = []
    for a, b in zip(ds[1::3], ds[2::3]):
        tu, mau = prod(a), prod(b)
        mau //= gcd(tu, mau)
        # Số thập phân hữu hạn khi nhân với một lũy thừa của 10 thì được số nguyên
        kq.append('HUU HAN' if 10 ** mau.bit_length() % mau == 0 else 'VO HAN')
    return kq


bai('osv20kc-c', 5, 'Số thập phân hữu hạn, thừa số nguyên tố', '''
Khi viết một phân số dưới dạng số thập phân, có phân số viết được hết như 3/8 = 0,375, có phân số phải viết mãi không hết như 1/3 = 0,333... Loại thứ nhất gọi là số thập phân hữu hạn, loại thứ hai gọi là số thập phân vô hạn.
Có T phân số. Tử số của mỗi phân số là tích của N số A_1, A_2, ..., A_N. Mẫu số là tích của N số B_1, B_2, ..., B_N.
Với mỗi phân số, hãy cho biết nó là số thập phân hữu hạn hay vô hạn. Phân số có giá trị nguyên cũng được tính là hữu hạn.
Vào: dòng đầu là số T; tiếp theo là T phân số, mỗi phân số gồm ba dòng: dòng thứ nhất là số N, dòng thứ hai gồm N số A_i, dòng thứ ba gồm N số B_i.
Ra: gồm T dòng, mỗi dòng ghi HUU HAN hoặc VO HAN.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ N ≤ 1000, 1 ≤ A_i, B_i ≤ 10^6.
''', '''
from math import prod

def bo_2_va_5(x):
    """Bỏ hết thừa số 2 và thừa số 5 của x."""
    for p in (2, 5):
        while x % p == 0:
            x //= p
    return x

t = int(input())
for _ in range(t):
    n = int(input())
    a = list(map(int, input().split()))
    b = list(map(int, input().split()))
    mau = prod(bo_2_va_5(x) for x in b)
    # Hữu hạn khi mọi thừa số khác 2 và 5 của mẫu đều rút gọn được với tử
    if prod(a) % mau == 0:
        print('HUU HAN')
    else:
        print('VO HAN')
''', '''
Rút gọn phân số trước. Phân số tối giản là số thập phân hữu hạn khi mẫu số chỉ có thừa số 2 và thừa số 5, vì khi đó nhân thêm để mẫu thành 10, 100, 1000, ...
Vậy các thừa số 2 và 5 của mẫu không gây ra vấn đề gì. Hãy bỏ hết chúng khỏi mẫu.
Phần còn lại của mẫu phải rút gọn hết với tử. Điều đó xảy ra đúng khi tử chia hết cho phần còn lại này.
Trong Python, số nguyên lớn bao nhiêu cũng được, nên có thể nhân 1000 số lại rồi lấy số dư. Với ngôn ngữ khác thì phải phân tích từng số ra thừa số nguyên tố rồi so sánh số mũ.
''', ['3\n1\n3\n8\n1\n1\n3\n2\n9 5\n6 3', '2\n1\n6\n3\n3\n1 1 1\n2 5 10'], _ps, _ps2,
    an=[('1\n1\n1\n1', 'Phân số bằng 1.'), ('2\n2\n7 1\n1 49\n2\n7 7\n1 49', 'Thừa số 7 xuất hiện nhiều lần.')],
    lon=[(['5\n', '\n'.join(['1000', ' '.join(['720720'] * 1000), ' '.join(['30030'] * 1000)] * 4), '\n1000\n', X(1000, '1000000', ' '), '\n', X(999, '1000000', ' '), ' 999999'], 'T và N lớn nhất.'), (['1\n1000\n', R(3, 1000, 1, 1000000), '\n', R(4, 1000, 1, 1000000)], 'Các số bất kỳ.'), (['1\n1000\n', X(1000, '255255', ' '), '\n', X(1000, '510510', ' ')], 'Rút gọn được hết trừ thừa số 2.')],
    ten={'N': '[x[0] for x in dong[1::3]]', 'A': '[y for x in dong[2::3] for y in x]', 'B': '[y for x in dong[3::3] for y in x]'})
