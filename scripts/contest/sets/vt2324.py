"""Chọn học sinh giỏi lớp 9 Bà Rịa - Vũng Tàu 2023-2024. Tóm tắt đề: hackmd.io/@algitect/hsg9brvt2024. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import R, X, bai, bo_de, dong

bo_de('vt2324', 'HSG lớp 9 Bà Rịa - Vũng Tàu 2023-2024', 'tinh', 2023, 150, [('Tổng dãy số', 8), ('Mua hàng', 7), ('Tham quan', 5)])

bai('vt2324-a', 4, 'Tìm quy luật của tổng', '''
Một con rô-bốt đứng ở vạch số 0 trên một trục số. Rô-bốt bước N lần. Ở lần thứ i, nó đi đúng i vạch: nếu i lẻ thì đi về phía các số âm, nếu i chẵn thì đi về phía các số dương.
Hỏi sau N lần bước, rô-bốt đứng ở vạch số mấy?
Vào: một dòng là số N.
Ra: vạch số mà rô-bốt đang đứng.
Giới hạn: 1 ≤ N ≤ 10^15.
''', '''
n = int(input())
if n % 2 == 0:
    # Cứ hai lần bước thì tiến thêm được 1 vạch
    print(n // 2)
else:
    print((n - 1) // 2 - n)
''', '''
Vị trí của rô-bốt là -1 + 2 - 3 + 4 - 5 + ... Hãy tính tay vài vị trí đầu: -1, 1, -2, 2, -3, 3.
Ghép hai lần bước liền nhau thành một cặp: -1 + 2 = 1, -3 + 4 = 1, -5 + 6 = 1. Mỗi cặp làm rô-bốt tiến thêm 1 vạch.
Nếu N chẵn thì có đúng N / 2 cặp, rô-bốt đứng ở vạch N / 2.
Nếu N lẻ thì có (N - 1) / 2 cặp, sau đó rô-bốt còn lùi thêm N vạch. Không dùng vòng lặp vì N tới 10^15.
''', ['4', '7'], lambda r: str(r.randint(1, 300)), lambda t: sum(i if i % 2 == 0 else -i for i in range(1, int(t) + 1)),
    an=[('1', 'Chỉ bước một lần.'), ('2', 'Bước đủ một cặp.')],
    lon=[('1000000000000000', 'N lớn nhất.'), ('999999999999999', 'N lẻ rất lớn.')])


def _mh2(t):
    a = dong(t)[1]
    return max(sum(c) for k in range(len(a) + 1) for c in combinations(a, k) if sum(c) % 2 == 0)


bai('vt2324-b', 4, 'Tham lam theo tính chẵn lẻ', '''
Cửa hàng còn đúng N món đồ, món thứ i giá A_i nghìn đồng. Bác Ba chỉ mang theo các tờ tiền mệnh giá 2 nghìn đồng, còn người bán thì không có tiền thối lại. Vì vậy tổng số tiền mua đồ phải là một số chẵn nghìn đồng.
Bác muốn mua một số món sao cho tổng số tiền là lớn nhất. Tiền mang theo thì bao nhiêu cũng đủ.
Vào: dòng đầu là số N; dòng hai gồm N số A_i.
Ra: tổng số tiền lớn nhất, tính bằng nghìn đồng. Nếu không mua được món nào thì in ra 0.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = list(map(int, input().split()))
tong = sum(a)
if tong % 2 == 1:
    # Bỏ lại món rẻ nhất trong các món có giá lẻ
    tong -= min(x for x in a if x % 2 == 1)
print(tong)
''', '''
Muốn tổng lớn nhất thì trước hết hãy thử mua hết mọi món.
Nếu tổng là số chẵn thì đó là kết quả. Nếu tổng là số lẻ thì phải bỏ bớt để tổng thành số chẵn.
Bỏ một món có giá chẵn thì tổng vẫn lẻ. Vậy phải bỏ một món có giá lẻ, và nên chọn món rẻ nhất trong số đó.
Khi tổng là số lẻ thì chắc chắn có ít nhất một món giá lẻ, nên luôn tìm được món để bỏ.
''', ['4\n3 5 8 7', '3\n4 1 9', '1\n5'], lambda r: f"{(n := r.randint(1, 9))}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}", _mh2,
    an=[('1\n1', 'Chỉ có một món giá lẻ.'), ('2\n2 4', 'Mua được hết.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất.'), (['100000\n', X(99999, '1000000000', ' '), ' 999999999'], 'Chỉ có một món giá lẻ, đứng cuối.')])


def _tq2(t):
    (n,), a, c = dong(t)

    # Thử mọi cách đi từ tầng i lên tầng trên cùng
    def di(i):
        if i == n - 1:
            return a[i]
        ds = [di(i + 1)]
        if i + 2 < n:
            ds.append(c[i] + di(i + 2))
        return a[i] + min(ds)
    return di(0)


bai('vt2324-c', 5, 'Quy hoạch động', '''
Trung tâm thương mại có N tầng. Mai vào từ tầng 1 và muốn lên tới tầng N. Đặt chân tới tầng nào, kể cả tầng 1 và tầng N, Mai cũng mua một món quà ở tầng đó: món quà ở tầng i giá A_i đồng.
Từ tầng i, Mai có thể đi thang bộ lên tầng i + 1, không mất tiền. Mai cũng có thể đi thang máy từ tầng i lên thẳng tầng i + 2, bỏ qua tầng i + 1, và trả C_i đồng tiền vé.
Hỏi Mai tốn ít nhất bao nhiêu tiền?
Vào: dòng đầu là số N; dòng hai gồm N số A_i; dòng ba gồm N - 2 số C_i.
Ra: số tiền ít nhất.
Giới hạn: 3 ≤ N ≤ 100000, 1 ≤ A_i, C_i ≤ 1000.
''', '''
n = int(input())
a = list(map(int, input().split()))
c = list(map(int, input().split()))
# duoi, nay: số tiền ít nhất khi vừa mua xong quà ở tầng ngay dưới và ở tầng đang xét
duoi = a[0]
nay = a[0] + a[1]
for qua, ve in zip(a[2:], c):
    duoi, nay = nay, min(nay, duoi + ve) + qua
print(nay)
''', '''
Muốn tới tầng i thì tầng ngay trước đó trên đường đi là tầng i - 1 (đi thang bộ) hoặc tầng i - 2 (đi thang máy).
Gọi TIEN[i] là số tiền ít nhất khi đã tới tầng i và mua quà ở đó. Lấy cách rẻ hơn trong hai cách, rồi cộng thêm A_i.
Đi thang bộ thì tốn TIEN[i - 1]. Đi thang máy thì tốn TIEN[i - 2] cộng tiền vé ở tầng i - 2.
Tầng 1 và tầng 2 phải tính riêng vì chỉ có một cách đi. Từ tầng 3 trở lên dùng chung một công thức.
''', ['5\n4 9 2 8 3\n1 5 2', '3\n1 1 1\n9', '4\n2 7 6 3\n5 4'], lambda r: f"{(n := r.randint(3, 9))}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}\n{' '.join(str(r.randint(1, 12)) for _ in range(n - 2))}", _tq2,
    an=[('3\n5 9 5\n1', 'Nên đi thang máy qua tầng 2.'), ('3\n5 4 5\n4', 'Hai cách đi tốn bằng nhau.')],
    lon=[(['100000\n', R(3, 100000, 1, 1000), '\n', R(4, 99998, 1, 1000)], 'N lớn nhất.'), (['100000\n', X(50000, '1 1000', ' '), '\n', X(99998, '1', ' ')], 'Đi thang máy suốt.')])
