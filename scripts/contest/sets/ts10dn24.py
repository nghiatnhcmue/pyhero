"""Vào lớp 10 chuyên Tin Đà Nẵng 2024. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import R, S, X, bai, bo_de, dong, so

bo_de('ts10dn24', 'Vào lớp 10 chuyên Tin Đà Nẵng 2024', 'khu-vuc', 2024, 150, [('Số chuẩn 1', 2.5), ('Từ vựng', 2.5), ('Nobita', 2.5), ('Trò chơi', 2.5)])


def _hieu(x):
    s = str(x)[::-1]
    return sum(map(int, s[::2])) - sum(map(int, s[1::2]))


bai('ts10dn24-a', 5, 'Quy hoạch động theo từng chữ số', '''
Đánh số vị trí các chữ số của một số nguyên dương từ phải sang trái: hàng đơn vị là vị trí 1, hàng chục là vị trí 2, hàng trăm là vị trí 3, cứ như vậy.
Một số được gọi là số chuẩn 1 nếu tổng các chữ số ở vị trí lẻ trừ đi tổng các chữ số ở vị trí chẵn đúng bằng 1. Ví dụ 1, 12 và 100 là số chuẩn 1, còn 10 thì không.
Cho hai số A và B, hãy đếm các số chuẩn 1 từ A đến B.
Vào: một dòng gồm hai số A và B.
Ra: số lượng số chuẩn 1.
Giới hạn: 1 ≤ A ≤ B ≤ 10^18.
''', '''
from functools import lru_cache

@lru_cache(None)
def dem(k, hieu):
    """Số cách điền k chữ số cuối tùy ý để tổng ở vị trí lẻ trừ tổng ở vị trí chẵn bằng hieu."""
    if k == 0:
        return int(hieu == 0)
    dau = 1 if k % 2 == 1 else -1
    return sum(dem(k - 1, hieu - dau * d) for d in range(10))

def tu_0(n):
    """Số lượng số chuẩn 1 nhỏ hơn n."""
    s = str(n)
    tong = 0
    can = 1
    for i, c in enumerate(s):
        k = len(s) - i
        dau = 1 if k % 2 == 1 else -1
        # Chữ số này nhỏ hơn chữ số của n thì các chữ số sau điền tùy ý
        for d in range(int(c)):
            tong += dem(k - 1, can - dau * d)
        can -= dau * int(c)
    return tong

a, b = map(int, input().split())
print(tu_0(b + 1) - tu_0(a))
''', '''
Đếm số chuẩn 1 từ A đến B bằng cách lấy số lượng nhỏ hơn B + 1 trừ đi số lượng nhỏ hơn A.
Để đếm các số nhỏ hơn N, đi từ chữ số đầu tiên. Nếu ở một vị trí ta điền chữ số nhỏ hơn chữ số của N thì các chữ số phía sau điền gì cũng được.
Vậy cần biết: còn K chữ số điền tùy ý, có bao nhiêu cách để tổng ở vị trí lẻ trừ tổng ở vị trí chẵn bằng một số cho trước. Tính bằng đệ quy theo K, mỗi lần thử một chữ số.
Hiệu chỉ nằm trong khoảng từ -90 đến 90 và K không quá 18, nên có rất ít trạng thái. Dùng lru_cache để không tính lại.
''', ['1 30', '100 100', '95 1000'], lambda r: f'{(a := r.randint(1, 3000))} {a + r.randint(0, 1500)}', lambda t: sum(_hieu(x) == 1 for x in range(so(t)[0], so(t)[1] + 1)),
    an=[('1 1', 'Số chuẩn 1 nhỏ nhất.'), ('10 10', 'Đoạn chỉ có một số, không phải số chuẩn 1.')],
    lon=[('1 1000000000000000000', 'Đoạn dài nhất.'), ('1000000000000000000 1000000000000000000', 'A và B cùng lớn nhất.'), ('123456789012345678 987654321098765432', 'Đoạn bất kỳ.')])

bai('ts10dn24-b', 4, 'Đếm ký tự và quy tắc nhân', '''
Trong bảng chữ cái tiếng Anh có 5 nguyên âm là a, e, i, o, u. Các chữ cái còn lại là phụ âm.
Cho chuỗi S gồm các chữ cái thường. Lấy ra một đoạn gồm các ký tự liền nhau của S. Đoạn đó được gọi là một từ nếu trong hai ký tự đầu và cuối của đoạn có đúng một nguyên âm và một phụ âm.
Hỏi có bao nhiêu cách lấy đoạn để được một từ? Hai đoạn ở vị trí khác nhau được coi là khác nhau.
Vào: một dòng là chuỗi S.
Ra: số cách lấy.
Giới hạn: S có từ 1 tới 100000 ký tự.
''', '''
s = input()
nguyen_am = sum(c in 'aeiou' for c in s)
# Mỗi cặp gồm một nguyên âm và một phụ âm cho đúng một đoạn
print(nguyen_am * (len(s) - nguyen_am))
''', '''
Một đoạn được quyết định bởi vị trí của ký tự đầu và ký tự cuối.
Nếu chọn một nguyên âm bất kỳ và một phụ âm bất kỳ trong S thì ký tự nào đứng trước sẽ là đầu đoạn, ký tự kia là cuối đoạn.
Vậy mỗi cặp gồm một nguyên âm và một phụ âm cho đúng một cách lấy đoạn. Số cách bằng số nguyên âm nhân với số phụ âm.
Chỉ cần đếm một lượt, không cần thử mọi đoạn, vì S dài 100000 ký tự thì có tới 5 tỉ đoạn.
''', ['banana', 'xyz', 'hoa'], lambda r: ''.join(r.choice('abciou') for _ in range(r.randint(1, 12))), lambda t: sum((a in 'aeiou') != (b in 'aeiou') for a, b in combinations(t, 2)),
    an=[('a', 'Chuỗi chỉ có một ký tự.'), ('aeiou', 'Toàn nguyên âm.'), ('qwrtypsdfghjklzxcvbnm', 'Toàn phụ âm.')],
    lon=[([S(3, 100000, 'abcdefghijklmnopqrstuvwxyz')], 'Chuỗi dài nhất.'), ([X(50000, 'ab')], 'Nhiều từ nhất.')])


def _nb2(t):
    (_, x), *ds = dong(t)
    # (tiền đang có, tổng niềm vui) sau mỗi tháng, thử mua hoặc không mua
    tt = {(0, 0)}
    for c, h in ds:
        tt = {(tien + x, vui) for tien, vui in tt | {(tien - c, vui + h) for tien, vui in tt if tien >= c}}
    return max(vui for _, vui in tt)


bai('ts10dn24-c', 5, 'Cái túi, đổi vai trò giá trị và trọng lượng', '''
Cứ cuối mỗi tháng, Nobita nhận được X đồng tiền tiêu vặt, tiền chưa dùng thì để dành cho các tháng sau. Lúc đầu Nobita không có đồng nào.
Có N tháng. Ở đầu tháng thứ i, Doraemon bán một món bảo bối giá C_i đồng, có phép thuật là H_i. Nobita chỉ mua được nếu lúc đó có đủ tiền, và món nào chỉ bán trong tháng đó. Nobita không được vay tiền.
Hỏi tổng phép thuật lớn nhất mà Nobita có thể mua được là bao nhiêu?
Vào: dòng đầu là N và X; N dòng tiếp theo, mỗi dòng gồm hai số C_i và H_i.
Ra: tổng phép thuật lớn nhất.
Giới hạn: 1 ≤ N ≤ 50, 1 ≤ X ≤ 10^8, 0 ≤ C_i ≤ 10^8, 1 ≤ H_i ≤ 100.
''', '''
KHONG = 10 ** 18
n, x = map(int, input().split())
# re[v]: số tiền ít nhất phải trả để có tổng phép thuật đúng bằng v
re = [0]
for thang in range(n):
    c, h = map(int, input().split())
    moi = re + [KHONG] * h
    for v, tien in enumerate(re):
        # Đầu tháng này Nobita đã nhận tiền của các tháng trước
        if tien + c <= thang * x:
            moi[v + h] = min(moi[v + h], tien + c)
    re = moi
print(max(v for v, tien in enumerate(re) if tien < KHONG))
''', '''
Đây giống bài cái túi: mỗi món chọn hoặc không chọn. Cách làm quen thuộc là nhớ phép thuật lớn nhất theo số tiền đã tiêu, nhưng số tiền ở đây quá lớn.
Trong khi đó tổng phép thuật nhiều nhất chỉ là 50 x 100 = 5000. Hãy đổi vai trò: với mỗi tổng phép thuật V, nhớ số tiền ít nhất phải trả.
Xét lần lượt từng tháng. Muốn mua món của tháng i thì tổng tiền đã trả, kể cả món này, không được vượt quá số tiền đã nhận trong i - 1 tháng trước đó.
Tiêu càng ít tiền mà được cùng tổng phép thuật thì càng tốt cho các tháng sau, nên chỉ cần nhớ số tiền ít nhất. Kết quả là V lớn nhất có thể đạt được.
''', ['3 10\n5 7\n8 3\n12 6', '4 5\n0 2\n4 5\n7 6\n3 1', '2 100\n101 9\n100 4'], lambda r: '\n'.join([f'{(n := r.randint(1, 7))} {r.randint(1, 9)}', *(f'{r.randint(0, 20)} {r.randint(1, 9)}' for _ in range(n))]), _nb2,
    an=[('1 5\n1 1', 'Tháng đầu chưa có tiền.'), ('1 5\n0 8', 'Món đồ được tặng.')],
    lon=[(['50 100000000\n', '\n'.join(f'{(i * 37 % 50 + 50) * 1000000} {i * 13 % 100 + 1}' for i in range(50))], 'Mọi số đều lớn.'), (['50 100000000\n', X(50, '100000000 100', '\n')], 'Mua được mọi món trừ món đầu.'), (['50 1\n', X(50, '100000000 100', '\n')], 'Không mua được món nào.')],
    ten={'C': '[x[0] for x in dong[1:]]', 'H': '[x[1] for x in dong[1:]]'})


def _tc2(t):
    (n, k), a = dong(t)
    return max(sorted(a[i:j])[(j - i + 1) // 2 - 1] for i in range(n) for j in range(i + k, n + 1))


bai('ts10dn24-d', 5, 'Chia đôi kết quả, tổng cộng dồn', '''
Số đứng giữa của một dãy có M số là số ở vị trí (M + 1) // 2 sau khi sắp xếp dãy từ nhỏ đến lớn. Ví dụ số đứng giữa của dãy 5 2 9 là 5, của dãy 4 1 3 7 là 3.
Cho dãy A gồm N số. Xét mọi đoạn gồm các số liền nhau của A có ít nhất K số. Hãy tìm giá trị lớn nhất trong các số đứng giữa của những đoạn đó.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: giá trị lớn nhất tìm được.
Giới hạn: 1 ≤ K ≤ N ≤ 10000, 1 ≤ A_i ≤ 10^9.
''', '''
from itertools import accumulate

n, k = map(int, input().split())
a = list(map(int, input().split()))

def dat(x):
    """Có đoạn nào dài ít nhất k mà số đứng giữa không nhỏ hơn x không."""
    # Số không nhỏ hơn x tính là 1, số nhỏ hơn x tính là -1
    cong = [0, *accumulate(1 if y >= x else -1 for y in a)]
    nho = 0
    for truoc, sau in zip(cong, cong[k:]):
        nho = min(nho, truoc)
        if sau > nho:
            return True
    return False

gia_tri = sorted(set(a))
trai = 0
phai = len(gia_tri) - 1
while trai < phai:
    giua = (trai + phai + 1) // 2
    if dat(gia_tri[giua]):
        trai = giua
    else:
        phai = giua - 1
print(gia_tri[trai])
''', '''
Kết quả luôn là một số có trong dãy. Nếu có đoạn mà số đứng giữa không nhỏ hơn X thì với số nhỏ hơn X cũng có. Vì vậy dùng chia đôi trên các giá trị đã sắp xếp.
Cần kiểm tra: có đoạn nào dài ít nhất K mà số đứng giữa không nhỏ hơn X không? Thay mỗi số không nhỏ hơn X bằng 1, mỗi số nhỏ hơn X bằng -1.
Số đứng giữa của một đoạn không nhỏ hơn X đúng khi tổng của đoạn sau khi thay lớn hơn 0.
Dùng tổng cộng dồn: tổng của đoạn bằng tổng tới cuối đoạn trừ tổng tới trước đầu đoạn. Khi đi qua từng cuối đoạn, luôn nhớ tổng nhỏ nhất ở các vị trí cách đó ít nhất K.
''', ['5 3\n1 2 3 2 1', '4 2\n1 7 3 9', '3 1\n4 8 6'], lambda r: f"{(n := r.randint(1, 9))} {r.randint(1, n)}\n{' '.join(str(r.randint(1, 8)) for _ in range(n))}", _tc2,
    an=[('1 1\n5', 'Dãy chỉ có một số.'), ('4 4\n9 1 2 8', 'Chỉ có một đoạn.')],
    lon=[(['10000 100\n', R(3, 10000, 1, 1000000000)], 'N lớn nhất.'), (['10000 10000\n', X(5000, '1 1000000000', ' ')], 'Phải lấy cả dãy.'), (['10000 2\n', X(10000, '7', ' ')], 'Mọi số bằng nhau.')])
