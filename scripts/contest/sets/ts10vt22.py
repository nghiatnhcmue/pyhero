"""Tuyển sinh lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2022. Tóm tắt đề: hackmd.io/@algitect/ts10brvt2022. PyHero viết lại đề, lời giải và test."""
from itertools import combinations
from math import gcd

from kit import R, W, X, bai, bo_de, dong, so

bo_de('ts10vt22', 'Vào lớp 10 chuyên Tin Bà Rịa - Vũng Tàu 2022', 'khu-vuc', 2022, 150, [('Đếm bội số', 2.5), ('Ước chung lớn nhất', 2.5), ('Cặp số có tổng K', 2.5), ('Dãy đèn lồng', 2.5)])

bai('ts10vt22-a', 4, 'Đếm bội số bằng phép chia', '''
Một rạp phim in vé mang các số liên tiếp từ A đến B. Vé có số chia hết cho K thì được tặng một phần bắp rang.
Hỏi rạp phim phải chuẩn bị bao nhiêu phần bắp rang để đủ tặng cho mọi vé trúng thưởng?
Vào: một dòng gồm ba số A, B, K.
Ra: số phần bắp rang.
Giới hạn: 1 ≤ A ≤ B ≤ 10^18, 1 ≤ K ≤ 10^18.
''', '''
a, b, k = map(int, input().split())
print(b // k - (a - 1) // k)
''', '''
Nếu duyệt từng vé từ A đến B thì có thể phải lặp tới 10^18 lần, không chương trình nào chạy kịp.
Hãy đếm trước: từ 1 đến X có bao nhiêu số chia hết cho K? Đó là K, 2K, 3K, ... cho tới khi vượt quá X, có tất cả X // K số.
Số vé trúng thưởng từ A đến B bằng số lượng tính từ 1 đến B, bớt đi số lượng tính từ 1 đến A - 1.
Phải bớt tới A - 1 chứ không phải tới A, vì vé số A cũng có thể trúng thưởng.
''', ['5 20 5', '7 9 4', '3 4 10'], lambda r: f'{(a := r.randint(1, 60))} {a + r.randint(0, 60)} {r.randint(1, 15)}', lambda t: sum(x % so(t)[2] == 0 for x in range(so(t)[0], so(t)[1] + 1)),
    an=[('1 1 1', 'Chỉ có một vé.'), ('6 6 4', 'Vé duy nhất không trúng thưởng.')],
    lon=[('1 1000000000000000000 1', 'Mọi vé đều trúng thưởng.'), ('1000000000000000000 1000000000000000000 1000000000000000000', 'Các số lớn nhất.'), ('123456789 987654321987654321 1234567', 'Các số bất kỳ.')],
    ngoai=('X',))

bai('ts10vt22-b', 4, 'Tính chất của ước chung lớn nhất', '''
Hai bạn An và Bình nuôi heo đất. Hiện nay heo của An có A đồng xu, heo của Bình có B đồng xu, trong đó A nhỏ hơn B. Mỗi ngày, mỗi bạn bỏ thêm đúng một đồng xu vào heo của mình.
Hai bạn sẽ đập heo vào ngày mà ước chung lớn nhất của hai số đồng xu bằng đúng B - A.
Hỏi phải chờ ít nhất bao nhiêu ngày nữa? Nếu hôm nay đã thỏa mãn thì kết quả là 0.
Vào: một dòng gồm hai số A và B.
Ra: số ngày ít nhất phải chờ.
Giới hạn: 1 ≤ A < B ≤ 10^18.
''', '''
a, b = map(int, input().split())
hieu = b - a
print((hieu - a % hieu) % hieu)
''', '''
Sau X ngày, hai con heo có A + X và B + X đồng xu. Hiệu của hai số vẫn luôn là B - A, không thay đổi.
Ước chung của hai số cũng là ước của hiệu hai số. Vậy ước chung lớn nhất không bao giờ vượt quá B - A.
Ước chung lớn nhất bằng đúng D = B - A khi A + X chia hết cho D. Khi đó B + X = A + X + D cũng chia hết cho D.
Vậy cần tìm X nhỏ nhất để A + X chia hết cho D. Nếu A chia cho D dư R thì cần thêm D - R, riêng khi R = 0 thì không cần thêm.
''', ['5 8', '6 9', '10 17'], lambda r: f'{(a := r.randint(1, 60))} {a + r.randint(1, 40)}', lambda t: next(x for x in range(100) if gcd(so(t)[0] + x, so(t)[1] + x) == so(t)[1] - so(t)[0]),
    an=[('1 2', 'Hai số liền nhau.'), ('1 7', 'A nhỏ hơn hiệu.')],
    lon=[('1 1000000000000000000', 'B lớn nhất.'), ('999999999999999999 1000000000000000000', 'Hai số rất lớn liền nhau.'), ('600000000000000007 900000000000000000', 'Hiệu rất lớn.')],
    ngoai=('X', 'D', 'R'))

bai('ts10vt22-c', 4, 'Đếm cặp bằng từ điển', '''
Trong hội chợ có N chiếc hộp quà, hộp thứ i ghi số A_i. Mỗi bạn được chọn hai hộp. Nếu tổng hai số ghi trên hộp bằng đúng K thì được nhận cả hai hộp.
Hỏi có bao nhiêu cách chọn hai hộp để được nhận quà? Hai hộp ghi số giống nhau vẫn là hai hộp khác nhau.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: số cách chọn.
Giới hạn: 2 ≤ N ≤ 100000, 1 ≤ K ≤ 2 × 10^9, 1 ≤ A_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))
# gap[x]: số hộp ghi số x đã gặp
gap = {}
dem = 0
for x in a:
    dem += gap.get(k - x, 0)
    gap[x] = gap.get(x, 0) + 1
print(dem)
''', '''
Xét mọi cặp hộp thì có tới 5 tỉ cặp, quá chậm.
Khi đang xét hộp ghi số X, hộp đi cùng với nó phải ghi số K - X. Vậy chỉ cần biết trước đó đã gặp bao nhiêu hộp ghi số K - X.
Dùng từ điển để đếm mỗi số đã gặp bao nhiêu lần. Tra từ điển rất nhanh, không phụ thuộc vào số lượng hộp.
Hãy tra trước rồi mới ghi hộp hiện tại vào từ điển. Nếu ghi trước thì một hộp có thể được ghép với chính nó.
''', ['5 10\n3 7 5 5 7', '3 4\n2 2 2', '4 100\n1 2 3 4'], lambda r: f"{(n := r.randint(2, 9))} {r.randint(2, 20)}\n{' '.join(str(r.randint(1, 10)) for _ in range(n))}",
    lambda t: sum(x + y == dong(t)[0][1] for x, y in combinations(dong(t)[1], 2)),
    an=[('2 1\n1 1', 'K quá nhỏ.'), ('2 2\n1 1', 'Chỉ có một cách chọn.'), ('3 8\n4 1 2', 'Một hộp không ghép được với chính nó.')],
    lon=[(['100000 2000000000\n', X(100000, '1000000000', ' ')], 'Mọi cặp đều được nhận quà.'), (['100000 1000\n', R(3, 100000, 1, 999)], 'Rất nhiều cặp.'), (['100000 1000000001\n', X(50000, '1 1000000000', ' ')], 'Chỉ có hai loại hộp.')],
    ngoai=('X',))


def _dl2(t):
    n, a = int(t.split('\n')[0]), dong(t)[1]
    vuong = {i * i for i in range(1, 40)}

    # Thử mọi cách đi tiếp từ vị trí i
    def di(i):
        return 1 + max((di(j) for j in range(i + 1, min(n, i + 11)) if abs(a[i] - a[j]) in vuong), default=0)
    return max(di(i) for i in range(n))


def _dl(r):
    n = r.choice([r.randint(1, 9), r.randint(10, 15)])
    return f"{n}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}"


bai('ts10vt22-d', 5, 'Quy hoạch động trong phạm vi gần', '''
Dọc phố đi bộ có N chiếc cột, cột thứ i cao A_i xăng-ti-mét. Người ta chọn một số cột để treo dây đèn lồng, dây đi qua các cột được chọn theo thứ tự từ đầu phố đến cuối phố.
Với hai cột liền nhau trên dây:
- Dây khá ngắn nên từ cột i chỉ nối được tới một trong các cột i + 1, i + 2, ..., i + 10.
- Chênh lệch chiều cao của hai cột phải là một số chính phương lớn hơn 0, ví dụ 1, 4, 9, 16.
Hỏi dây đèn lồng đi qua được nhiều nhất bao nhiêu cột? Dây chỉ treo trên một cột cũng được.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: số cột nhiều nhất.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ A_i ≤ 10^9.
''', '''
from math import isqrt

def dai_nhat(a):
    # f[i]: số cột nhiều nhất của dây kết thúc ở cột i
    f = []
    for i, x in enumerate(a):
        tot = 0
        for j in range(max(0, i - 10), i):
            lech = abs(x - a[j])
            if f[j] > tot and lech > 0 and isqrt(lech) ** 2 == lech:
                tot = f[j]
        f.append(tot + 1)
    return max(f)

n = int(input())
print(dai_nhat(list(map(int, input().split()))))
''', '''
Gọi F[i] là số cột nhiều nhất của một dây đèn kết thúc đúng ở cột i.
Cột ngay trước cột i trên dây chỉ có thể là một trong 10 cột đứng trước nó. Vì vậy mỗi cột chỉ cần xét 10 khả năng.
Trong các cột đó, chọn cột j có chênh lệch chiều cao là số chính phương lớn hơn 0 và có F[j] lớn nhất. Khi đó F[i] = F[j] + 1. Không có cột nào thì F[i] = 1.
Kiểm tra số chính phương bằng isqrt. Kết quả là số lớn nhất trong các F[i], vì dây có thể kết thúc ở bất kỳ cột nào.
''', ['6\n5 9 7 10 1 17', '4\n3 3 3 3', '12\n1 50 60 70 80 90 101 113 126 140 155 5'], _dl, _dl2,
    an=[('1\n1', 'Chỉ có một cột.'), ('11\n1 105 208 311 414 517 620 723 826 929 2', 'Cột 1 vẫn nối được tới cột 11.'), ('12\n1 105 208 311 414 517 620 723 826 929 1032 2', 'Cột 1 không nối được tới cột 12.'), ('3\n10 6 5', 'Các cột thấp dần.')],
    lon=[(['20000\n1000000000 ', W(3, 19999, '1|5|21|2|11|100|36')], 'N lớn nhất.'), (['20000\n', R(4, 20000, 1, 1000000000)], 'Các chiều cao bất kỳ.'), (['20000\n', X(10000, '999999999 1000000000', ' ')], 'Dây đi qua mọi cột.')],
    ten={'A': 'dong[1]'})
