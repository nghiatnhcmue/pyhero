"""Chọn học sinh giỏi lớp 10 và 11 Bà Rịa - Vũng Tàu 2024-2025. Tóm tắt đề: hackmd.io/@algitect/hsg1011brvt2025. PyHero viết lại đề, lời giải và test."""
from collections import Counter
from itertools import permutations

from kit import R, X, bai, bo_de, dong, so

bo_de('vtk11', 'HSG lớp 10-11 Bà Rịa - Vũng Tàu 2024-2025', 'tinh', 2024, 180, [('Đếm số', 4), ('Tổng số nguyên tố', 5), ('Đoạn con đẹp', 6), ('Lắp ráp thiết bị', 5)])

bai('vtk11-a', 5, 'Chu kỳ, bội chung nhỏ nhất', '''
Có N viên bi đánh số từ 1 đến N. Hai bạn An và Bình cùng chia bi vào các hộp theo cách của mình.
An bỏ viên bi số X vào hộp có số bằng số dư khi chia X cho A. Bình thì tính số dư khi chia X cho B.
Hỏi có bao nhiêu viên bi được hai bạn bỏ vào hộp mang số giống nhau?
Vào: một dòng gồm ba số N, A, B.
Ra: số viên bi tìm được.
Giới hạn: 1 ≤ N, A, B ≤ 10^18.
''', '''
from math import lcm

n, a, b = map(int, input().split())
chu_ky = lcm(a, b)
nho = min(a, b)

def dem(k):
    """Trong các số từ 0 đến k - 1 có bao nhiêu số thỏa mãn."""
    # Mỗi chu kỳ chỉ có các số đầu tiên, từ 0 đến nho - 1, là thỏa mãn
    return k // chu_ky * nho + min(k % chu_ky, nho)

# Trừ đi 1 vì đã đếm cả số 0
print(dem(n + 1) - 1)
''', '''
Viết thử các số dư với A = 4 và B = 6: hai số dư giống nhau ở 0, 1, 2, 3, rồi ở 12, 13, 14, 15, rồi ở 24, 25, 26, 27.
Các số thỏa mãn lặp lại theo chu kỳ bằng bội chung nhỏ nhất của A và B, vì sau mỗi chu kỳ cả hai số dư quay về 0.
Trong một chu kỳ, chỉ các số từ 0 đến min(A, B) - 1 thỏa mãn. Nếu hai số dư cùng bằng R thì X - R chia hết cho cả A và B, tức là chia hết cho chu kỳ.
Đếm số chu kỳ đầy đủ rồi cộng phần lẻ ở cuối. Đếm từ 0 thì dễ hơn, sau đó bớt số 0 đi vì bi đánh số từ 1.
''', ['20 4 6', '10 3 3', '5 7 9'], lambda r: f'{r.randint(1, 80)} {r.randint(1, 12)} {r.randint(1, 12)}', lambda t: sum(x % so(t)[1] == x % so(t)[2] for x in range(1, so(t)[0] + 1)),
    an=[('1 1 1', 'Các số nhỏ nhất.'), ('12 4 6', 'N đúng bằng một chu kỳ.')],
    lon=[('1000000000000000000 1000000000000000000 1000000000000000000', 'Mọi số đều lớn nhất.'), ('1000000000000000000 999999999999999989 3', 'Chu kỳ rất dài.'), ('987654321987654321 123456 654321', 'Các số bất kỳ.')])


def _tp2(t):
    _, *q = dong(t)
    return [sum(x for x in range(a, b + 1) if x > 1 and all(x % d for d in range(2, x))) for a, b in q]


def _tp(r):
    ra = [str(q := r.randint(1, 4))]
    for _ in range(q):
        a = r.randint(1, 60)
        ra.append(f'{a} {a + r.randint(0, 40)}')
    return '\n'.join(ra)


bai('vtk11-b', 4, 'Sàng nguyên tố, tổng cộng dồn', '''
Kho hàng có 100000 kệ, đánh số từ 1 đến 100000. Kệ nào mang số nguyên tố P thì chứa đúng P thùng hàng, các kệ khác đều trống.
Có T lượt kiểm kê. Ở mỗi lượt, người ta muốn biết các kệ từ số A đến số B có tất cả bao nhiêu thùng hàng.
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng gồm hai số A và B.
Ra: gồm T dòng, mỗi dòng là số thùng hàng của một lượt.
Giới hạn: 1 ≤ T ≤ 250, 1 ≤ A ≤ B ≤ 100000.
''', '''
from itertools import accumulate

CAO = 100000
thung = list(range(CAO + 1))
thung[1] = 0
for p in range(2, 317):
    if thung[p] == p:
        # Các bội của p, bắt đầu từ p * p, đều không phải số nguyên tố
        for x in range(p * p, CAO + 1, p):
            thung[x] = 0
# cong[x]: tổng số thùng ở các kệ từ 1 đến x
cong = list(accumulate(thung))
for _ in range(int(input())):
    a, b = map(int, input().split())
    print(cong[b] - cong[a - 1])
''', '''
Trước hết cần biết những số nào là số nguyên tố. Dùng sàng: lần lượt với mỗi số nguyên tố P, xóa các bội của P.
Chỉ cần xóa bắt đầu từ P x P, vì các bội nhỏ hơn đã bị xóa bởi số nguyên tố nhỏ hơn. P chỉ cần chạy tới căn bậc hai của 100000.
Có nhiều lượt kiểm kê, mỗi lượt cộng lại từ đầu thì chậm. Hãy tính sẵn CONG[X] là tổng số thùng ở các kệ từ 1 đến X.
Khi đó tổng từ kệ A đến kệ B bằng CONG[B] - CONG[A - 1], mỗi lượt chỉ mất một phép trừ.
''', ['3\n1 10\n14 16\n7 7', '1\n90 100'], _tp, _tp2,
    an=[('1\n1 1', 'Kệ số 1 không có thùng nào.'), ('2\n2 3\n4 4', 'Hai số nguyên tố đầu tiên.')],
    lon=[(['250\n1 100000\n100000 100000\n', '\n'.join(f'{i * 397 % 50000 + 1} {50000 + i * 7919 % 50001}' for i in range(248))], 'Nhiều lượt nhất.')],
    ten={'T': 'dong[0][0]'}, ngoai=('P',))


def _dd(r):
    n, q = r.randint(1, 10), r.randint(1, 5)
    ra = [f'{n} {q}', ' '.join(str(r.randint(1, 3)) for _ in range(n))]
    for _ in range(q):
        i = r.randint(1, n)
        ra.append(f'{i} {r.randint(i, n)}')
    return '\n'.join(ra)


def _dd2(t):
    _, a, *q = dong(t)
    return [int(all(c % 2 == 0 for c in Counter(a[i - 1:j]).values())) for i, j in q]


bai('vtk11-c', 5, 'Gán số ngẫu nhiên, phép XOR cộng dồn', '''
Trên bàn có N tấm thẻ xếp thành hàng, tấm thứ i ghi số A_i. Trò chơi có T lượt. Ở mỗi lượt, người dẫn chương trình chỉ vào các tấm thẻ từ vị trí I đến vị trí J.
Người chơi thắng lượt đó nếu có thể chia tất cả các tấm thẻ được chỉ thành từng đôi, mỗi đôi gồm hai tấm ghi số giống nhau.
Với mỗi lượt, hãy cho biết người chơi có thắng được không.
Vào: dòng đầu là N và T; dòng hai gồm N số A_i; T dòng tiếp theo, mỗi dòng gồm hai số I và J.
Ra: gồm T dòng, mỗi dòng là 1 nếu thắng được, 0 nếu không.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ T ≤ 1000, 1 ≤ A_i ≤ 10^8, 1 ≤ I ≤ J ≤ N.
''', '''
from random import getrandbits

n, t = map(int, input().split())
a = list(map(int, input().split()))
# ma[x]: một số ngẫu nhiên rất lớn thay cho số x
ma = {x: getrandbits(64) for x in a}
# cong[k]: kết quả phép XOR của các mã từ tấm thẻ 1 đến tấm thẻ k
cong = [0]
for x in a:
    cong.append(cong[-1] ^ ma[x])
for _ in range(t):
    i, j = map(int, input().split())
    # Mọi số xuất hiện chẵn lần thì các mã triệt tiêu hết
    print(int(cong[j] == cong[i - 1]))
''', '''
Chia được thành từng đôi khi mỗi số xuất hiện một số chẵn lần trong đoạn. Đếm lại từ đầu cho mỗi lượt thì quá chậm.
Phép XOR (dấu ^ trong Python) có tính chất: một số XOR với chính nó bằng 0, và đổi thứ tự không làm thay đổi kết quả. Vì vậy số nào xuất hiện chẵn lần sẽ biến mất.
Tính sẵn XOR cộng dồn từ đầu hàng. XOR của đoạn từ I đến J bằng CONG[J] ^ CONG[I - 1], nên đoạn cho kết quả 0 khi hai số này bằng nhau.
Dùng thẳng các số A_i thì có thể sai, ví dụ 1 ^ 2 ^ 3 = 0 dù không số nào lặp lại. Hãy thay mỗi số bằng một số ngẫu nhiên 64 bit, khi đó khả năng trùng hợp gần như bằng 0.
''', ['6 4\n1 2 3 1 1 2\n1 3\n4 5\n1 6\n2 6', '2 2\n5 5\n1 2\n1 1'], _dd, _dd2,
    an=[('1 1\n1\n1 1', 'Chỉ có một tấm thẻ.'), ('4 2\n1 2 1 2\n1 4\n2 3', 'Hai đôi xen kẽ nhau.')],
    lon=[(['50000 1000\n100000000 ', R(3, 49999, 1, 2), '\n1 50000\n', '\n'.join(f'{i * 37 % 25000 + 1} {25000 + i * 211 % 25001}' for i in range(999))], 'N và T lớn nhất.'), (['50000 1000\n', X(25000, '7 7', ' '), '\n', '\n'.join(f'{i + 1} {50000 - i * 2}' for i in range(1000))], 'Mọi tấm thẻ giống nhau.')],
    ten={'I': '[x[0] for x in dong[2:]]', 'J': '[x[1] for x in dong[2:]]', 'T': 'dong[0][1]'})


def _tb2(t):
    (_, k), p, q = dong(t)
    return min(sum(abs(x - y) for x, y in zip(c, q)) for c in permutations(p, k))


bai('vtk11-d', 5, 'Sắp xếp và quy hoạch động', '''
Phòng thí nghiệm có N bộ nguồn, bộ thứ i có công suất P_i. Cần cấp điện cho K thiết bị, thiết bị thứ j cần công suất T_j. Mỗi thiết bị phải dùng riêng một bộ nguồn.
Dùng bộ nguồn công suất P cho thiết bị cần công suất T thì thiết bị bị hao mòn một lượng bằng độ chênh lệch giữa P và T.
Hãy chọn bộ nguồn cho các thiết bị sao cho tổng lượng hao mòn là nhỏ nhất.
Vào: dòng đầu là N và K; dòng hai gồm N số P_i; dòng ba gồm K số T_j.
Ra: tổng lượng hao mòn nhỏ nhất.
Giới hạn: 1 ≤ K ≤ N ≤ 500, 1 ≤ P_i, T_j ≤ 10^6.
''', '''
LON = 10 ** 18
n, k = map(int, input().split())
nguon = sorted(map(int, input().split()))
may = sorted(map(int, input().split()))
# tot[j]: tổng hao mòn nhỏ nhất khi đã cấp điện cho j thiết bị đầu tiên bằng các bộ nguồn đã xét
tot = [0] + [LON] * k
for p in nguon:
    # Đi từ cuối về đầu để mỗi bộ nguồn chỉ được dùng một lần
    for j in range(k, 0, -1):
        tot[j] = min(tot[j], tot[j - 1] + abs(p - may[j - 1]))
print(tot[k])
''', '''
Giả sử có hai thiết bị và hai bộ nguồn. Ghép nhỏ với nhỏ, lớn với lớn không bao giờ tệ hơn ghép chéo. Vì vậy hãy sắp xếp cả hai dãy trước.
Sau khi sắp xếp, thiết bị đứng sau luôn dùng bộ nguồn đứng sau. Chỉ còn phải quyết định bộ nguồn nào bị bỏ lại.
Xét lần lượt từng bộ nguồn. Gọi TOT[j] là tổng hao mòn nhỏ nhất khi đã cấp điện xong cho j thiết bị đầu tiên. Bộ nguồn đang xét hoặc bỏ lại, hoặc dùng cho thiết bị thứ j.
Cập nhật j từ lớn về nhỏ để một bộ nguồn không bị dùng cho hai thiết bị. Tất cả chỉ khoảng 250000 bước.
''', ['4 2\n3 9 5 14\n8 4', '3 3\n1 5 10\n10 6 2', '2 1\n7 1\n3'], lambda r: '\n'.join([f'{(n := r.randint(1, 6))} {(k := r.randint(1, n))}', *(' '.join(str(r.randint(1, 20)) for _ in range(c)) for c in (n, k))]), _tb2,
    an=[('1 1\n1\n1', 'Công suất vừa khớp.'), ('5 1\n9 9 9 9 9\n4', 'Chỉ có một thiết bị.')],
    lon=[(['500 250\n1000000 ', R(3, 499, 1, 1000000), '\n1000000 ', R(4, 249, 1, 1000000)], 'Nhiều bộ nguồn nhất.'), (['500 500\n', R(5, 500, 1, 1000000), '\n', R(6, 500, 1, 1000000)], 'Phải dùng hết bộ nguồn.')],
    ten={'P': 'dong[1]', 'T': 'dong[2]'})
