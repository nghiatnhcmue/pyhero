"""HSG lớp 9 Hà Nội 2018-2019. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from itertools import combinations

from kit import B, L, R, S, bai, bo_de, dong, so

bo_de('hn1819', 'HSG lớp 9 Hà Nội 2018-2019', 'tinh', 2018, 150, [('Cặp số', 5), ('Biến đổi khí hậu', 5), ('Chọn xâu', 5), ('Hình vuông con', 5)])


# ---------------------------------------------------------------- Cặp số
def _cs2(t):
    a, b, k = so(t)
    return sum(a <= x * x <= b and a <= y ** 3 <= b and abs(x * x - y ** 3) <= k for x in range(1, 40) for y in range(1, 15))


def _cs(r):
    a, b = sorted(r.choices(range(1, 1300), k=2))
    return f'{a} {b} {r.choice([0, 3, 20, 100, 900])}'


bai('hn1819-a', 5, 'Duyệt một số, tính nhanh số còn lại', '''
Cho ba số A, B, K. Hãy đếm số cặp số nguyên dương (x, y) thỏa cả hai điều kiện:
- Bình phương của x và lập phương của y đều nằm trong đoạn từ A tới B.
- Bình phương của x và lập phương của y chênh lệch nhau không quá K.
Vào: một dòng gồm ba số A, B, K.
Ra: số lượng cặp số.
Giới hạn: 1 ≤ A ≤ B ≤ 10^12, 0 ≤ K ≤ 10^12.
''', '''
from math import isqrt

a, b, k = map(int, input().split())
dem = 0
y = 1
while y ** 3 <= b:
    lap = y ** 3
    if lap >= a:
        # Bình phương của x phải nằm trong đoạn từ thap tới cao
        thap = max(a, lap - k)
        cao = min(b, lap + k)
        dem += isqrt(cao) - isqrt(thap - 1)
    y += 1
print(dem)
''', '''
Số x có thể tới một triệu, nhưng số y chỉ tới 10000 vì lập phương tăng rất nhanh. Hãy duyệt y rồi đếm nhanh số x phù hợp.
Khi đã biết y, bình phương của x phải nằm trong đoạn từ A tới B và cách lập phương của y không quá K. Hai điều kiện này gộp lại thành một đoạn từ P tới Q.
Số các số nguyên dương có bình phương không vượt quá Q bằng phần nguyên của căn bậc hai của Q, tính bằng isqrt(Q).
Vậy số x phù hợp bằng isqrt(Q) - isqrt(P - 1). Hàm isqrt tính chính xác với số nguyên lớn, còn phép lũy thừa 0.5 có thể bị sai.
''', ['1 30 2', '10 100 0', '5 7 9'], _cs, _cs2,
    an=[('1 1 0', 'Chỉ có cặp số 1 và 1.'), ('64 64 0', 'Số 64 vừa là bình phương vừa là lập phương.')],
    lon=[('1 1000000000000 1000000000000', 'Các số lớn nhất.'), ('1 1000000000000 0', 'Bình phương phải bằng lập phương.'), ('1000000000000 1000000000000 5', 'Đoạn chỉ có một số.'), ('123456789 987654321987 1000000', 'Đoạn dài, K vừa phải.')],
    ngoai=('P', 'Q'))


# ---------------------------------------------------------------- Biến đổi khí hậu
def _kh(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    return '\n'.join([f'{n} {m}', *(' '.join(map(str, [*sorted(r.choices(range(1, 13), k=2)), r.randint(1, 9)])) for _ in range(n)), ' '.join(str(r.randint(1, 13)) for _ in range(m))])


def _kh2(t):
    (n, _), *d = dong(t)
    cao = [0] * 20
    for l, r, x in d[:n]:
        for p in range(l, r + 1):
            cao[p] += x
            x = -x
    return [cao[p] for p in d[n]]


bai('hn1819-b', 4, 'Xét tính chẵn lẻ của khoảng cách', '''
Dọc theo bờ biển có rất nhiều điểm đo, đánh số 1, 2, 3 và cứ thế. Lúc đầu mọi điểm có độ cao 0.
Có N đợt biến đổi. Đợt biến đổi gồm ba số L, R, X làm độ cao của các điểm từ L tới R lần lượt tăng X, giảm X, tăng X, giảm X, và cứ xen kẽ như vậy. Điểm L luôn tăng X.
Hãy tính độ cao của M điểm sau tất cả các đợt biến đổi.
Vào: dòng đầu là N và M; N dòng tiếp theo, mỗi dòng gồm ba số L R X; dòng cuối gồm M số là các điểm cần tính.
Ra: M dòng, mỗi dòng là độ cao của một điểm.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ M ≤ 180, 1 ≤ L ≤ R ≤ 10^9, 1 ≤ X ≤ 10^9. Các điểm cần tính có số từ 1 tới 10^9.
''', '''
import sys

doc = sys.stdin.readline
n, m = map(int, doc().split())
dot = []
for _ in range(n):
    l, r, x = map(int, doc().split())
    dot.append((l, r, x))
diem = list(map(int, doc().split()))
for p in diem:
    cao = 0
    for l, r, x in dot:
        if l <= p <= r:
            if (p - l) % 2 == 0:
                cao += x
            else:
                cao -= x
    print(cao)
''', '''
Có tới một tỉ điểm đo nên không thể lưu độ cao của mọi điểm. Chỉ cần tính cho M điểm được hỏi.
Với mỗi điểm P, xét từng đợt biến đổi. Đợt đó chỉ ảnh hưởng tới P nếu L ≤ P ≤ R.
Điểm L tăng, điểm L + 1 giảm, điểm L + 2 tăng. Vậy P tăng khi P - L là số chẵn, giảm khi P - L là số lẻ.
Cộng lại ảnh hưởng của mọi đợt. Tổng cộng chỉ có N × M phép kiểm tra.
''', ['2 4\n2 6 5\n3 4 1\n2 3 4 7', '1 2\n1 1 9\n1 2'], _kh, _kh2,
    an=[('1 1\n1 1 1\n1', 'Một đợt, một điểm.')],
    lon=[(['1000 180\n1 1000000000 1000000000\n1000000000 1000000000 7\n', L(3, 998, [1, 400000000], [600000000, 1000000000], [1, 1000000000]), '\n1 1000000000 ', R(4, 178, 1, 1000000000)], 'Nhiều đợt, các đoạn rất dài.'), (['1000 180\n', L(5, 1000, [1, 500], [500, 1000], [1, 1000000000]), '\n', R(6, 180, 1, 1000)], 'Các điểm nằm gần nhau.')],
    ten={'M': 'dong[0][1]'}, ngoai=('P',))


# ---------------------------------------------------------------- Chọn xâu
def _cx(r):
    abc = r.choice(['ab', 'abc', 'xyz', 'abcdxyz'])
    return '\n'.join(''.join(r.choice(abc) for _ in range(r.randint(1, 7))) for _ in range(2))


def _cx2(t):
    a, b = ({''.join(c) for k in range(1, len(s) + 1) for c in combinations(s, k)} for s in t.split())
    return max(a & b, default='-1')


bai('hn1819-c', 5, 'Tham lam chọn chữ cái lớn nhất', '''
Cho hai chuỗi S và T gồm các chữ cái thường. Xóa đi một số ký tự của một chuỗi, có thể không xóa ký tự nào, và giữ nguyên thứ tự các ký tự còn lại thì được một chuỗi con của chuỗi đó.
Trong các chuỗi là chuỗi con của cả S và T, hãy tìm chuỗi đứng sau cùng khi xếp theo thứ tự từ điển. Theo thứ tự này, b đứng sau az, và aba đứng sau ab.
Nếu S và T không có ký tự nào chung thì in -1.
Vào: dòng đầu là chuỗi S; dòng hai là chuỗi T.
Ra: chuỗi tìm được, hoặc -1.
Giới hạn: S và T, mỗi chuỗi có từ 1 tới 3000 ký tự.
''', '''
s = input()
t = input()
i = j = 0
chon = ''
for c in 'zyxwvutsrqponmlkjihgfedcba':
    # Lấy chữ c nhiều lần nhất có thể rồi mới chuyển sang chữ nhỏ hơn
    while c in s[i:] and c in t[j:]:
        chon += c
        i = s.index(c, i) + 1
        j = t.index(c, j) + 1
print(chon if chon else -1)
''', '''
Khi so sánh theo thứ tự từ điển, ký tự đầu tiên quan trọng nhất. Vì vậy ký tự đầu của đáp án phải là chữ cái lớn nhất có mặt trong cả hai chuỗi.
Chữ cái đó có thể xuất hiện nhiều lần. Hãy lấy lần xuất hiện sớm nhất trong mỗi chuỗi, để phần còn lại phía sau dài nhất.
Lặp lại với phần phía sau của hai chuỗi: lại chọn chữ cái lớn nhất có mặt ở cả hai phần.
Sau khi không lấy thêm được chữ z nào thì về sau cũng không lấy được z nữa. Vì thế chỉ cần duyệt các chữ cái từ z về a một lần.
''', ['bacz\ncabz', 'banana\nnabana', 'abc\nxyz'], _cx, _cx2,
    an=[('a\na', 'Hai chuỗi chỉ có một ký tự.'), ('zab\nabz', 'Lấy chữ z thì không lấy thêm được chữ nào.')],
    lon=[([S(3, 3000, 'abcdefghijklmnopqrstuvwxyz'), '\n', S(4, 3000, 'abcdefghijklmnopqrstuvwxyz')], 'Hai chuỗi dài nhất.'), ([S(5, 3000, 'ab'), '\n', S(6, 3000, 'ab')], 'Chỉ có hai chữ cái.'), ([S(7, 3000, 'abcde'), '\n', S(8, 3000, 'vwxyz')], 'Không có chữ cái nào chung.')],
    ten={'S': 's', 'T': 't'})


# ---------------------------------------------------------------- Hình vuông con
def _hv(r):
    m, n = r.randint(1, 5), r.randint(1, 5)
    return '\n'.join([f'{m} {n} {r.randint(1, min(m, n))}', *(' '.join(str(r.randint(1, 9)) for _ in range(n)) for _ in range(m))])


def _hv2(t):
    (m, n, k), *a = dong(t)
    return max(min(a[i + x][j + y] for x in range(k) for y in range(k)) for i in range(m - k + 1) for j in range(n - k + 1))


bai('hn1819-d', 5, 'Giá trị nhỏ nhất trong cửa sổ trượt', '''
Cánh đồng là một bảng gồm M hàng và N cột, ô ở hàng i, cột j có độ màu mỡ A_ij.
Cần chọn một mảnh ruộng hình vuông gồm K hàng liền nhau và K cột liền nhau. Độ màu mỡ của mảnh ruộng là độ màu mỡ của ô kém nhất trong mảnh.
Hãy tìm độ màu mỡ lớn nhất của một mảnh ruộng.
Vào: dòng đầu là M, N, K; M dòng tiếp theo, mỗi dòng gồm N số A_ij.
Ra: độ màu mỡ lớn nhất.
Giới hạn: 1 ≤ M, N ≤ 300, 1 ≤ K ≤ M, K ≤ N, 1 ≤ A_ij ≤ 10^9.
''', '''
import sys
from collections import deque


def nho_nhat(day):
    """Số nhỏ nhất trong mỗi đoạn gồm k số liền nhau của dãy."""
    ra = []
    cho = deque()
    for i, x in enumerate(day):
        while cho and day[cho[-1]] >= x:
            cho.pop()
        cho.append(i)
        if cho[0] == i - k:
            cho.popleft()
        if i >= k - 1:
            ra.append(day[cho[0]])
    return ra


doc = sys.stdin.readline
m, n, k = map(int, doc().split())
# Tìm số nhỏ nhất theo chiều ngang trước, rồi theo chiều dọc
ngang = [nho_nhat(list(map(int, doc().split()))) for _ in range(m)]
doc_cot = [nho_nhat(cot) for cot in zip(*ngang)]
print(max(map(max, doc_cot)))
''', '''
Duyệt mọi ô của mọi hình vuông thì quá nhiều bước. Hãy chia việc tìm số nhỏ nhất thành hai lượt.
Lượt thứ nhất: trên mỗi hàng, tìm số nhỏ nhất của từng đoạn gồm K ô liền nhau. Lượt thứ hai: trên mỗi cột của bảng kết quả, lại tìm số nhỏ nhất của từng đoạn gồm K ô. Kết quả chính là số nhỏ nhất của từng hình vuông.
Bài toán còn lại: tìm số nhỏ nhất của mọi đoạn K số liền nhau trong một dãy, chỉ đi qua dãy một lần.
Dùng hàng đợi giữ các vị trí còn hy vọng. Khi gặp số mới, bỏ các số ở cuối hàng đợi không nhỏ hơn nó, vì số mới vừa nhỏ hơn vừa ở lại lâu hơn. Vị trí đầu hàng đợi đã ra khỏi đoạn thì bỏ đi. Số ở đầu hàng đợi luôn là số nhỏ nhất.
''', ['3 4 2\n5 1 7 8\n6 9 6 7\n2 8 9 5', '2 2 1\n3 8\n4 6'], _hv, _hv2,
    an=[('1 1 1\n1000000000', 'Bảng chỉ có một ô.'), ('2 3 2\n4 4 4\n4 4 4', 'Mọi ô đều giống nhau.')],
    lon=[(['300 300 20\n', B(3, 300, 300, 1, 1000000000)], 'Bảng lớn nhất.'), (['300 300 300\n', B(4, 300, 300, 500, 1000000000)], 'Mảnh ruộng là cả cánh đồng.'), (['300 300 1\n', B(5, 300, 300, 1, 1000000)], 'Mảnh ruộng chỉ có một ô.')],
    ten={'A': '[x for hang in dong[1:] for x in hang]'})
