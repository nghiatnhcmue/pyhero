"""HSG lớp 9 Hưng Yên 2023-2024. Đề đăng lại: github.com/hxn-lab/hxn--H-ng-Y-n."""
from collections import deque

from kit import L, R, S, X, bai, bo_de, dong, so

bo_de('hy2324', 'HSG lớp 9 Hưng Yên 2023-2024', 'tinh', 2023, 150, [('Số chẵn', 4), ('Số nhỏ nhất', 4), ('Đếm từ', 4), ('Tổng các ước số', 4), ('Cặp số chẵn lẻ', 4)])


bai('hy2324-a', 4, 'Phép chia lấy phần nguyên', '''
Cho hai số L và R. Hãy đếm xem từ L tới R, tính cả L và R, có bao nhiêu số chẵn.
Vào: một dòng gồm hai số L và R.
Ra: số lượng số chẵn.
Giới hạn: 1 ≤ L ≤ R ≤ 10^18.
''', '''
l, r = map(int, input().split())
print(r // 2 - (l - 1) // 2)
''', '''
Đoạn từ L tới R có thể rất dài nên không thể duyệt từng số.
Từ 1 tới X, cứ hai số liền nhau thì có một số chẵn, nên có đúng X // 2 số chẵn.
Số lượng cần tìm bằng số lượng từ 1 tới R, trừ đi số lượng từ 1 tới L - 1. Lưu ý phải trừ tới L - 1, vì nếu L là số chẵn thì L vẫn được đếm.
''', ['3 10', '4 4', '7 7'], lambda r: ' '.join(map(str, sorted((r.randint(1, 60), r.randint(1, 60))))), lambda t: len([x for x in range(int(t.split()[0]), int(t.split()[1]) + 1) if str(x)[-1] in '02468']),
    an=[('1 1', 'Đoạn chỉ có số 1.'), ('2 9', 'L là số chẵn, R là số lẻ.')],
    lon=[('1 1000000000000000000', 'Đoạn dài nhất.'), ('999999999999999998 999999999999999999', 'Hai số rất lớn liền nhau.')],
    ngoai=('X',))


bai('hy2324-b', 4, 'Tìm số nhỏ nhất thỏa điều kiện', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N và số nguyên K. Hãy tìm số lẻ nhỏ nhất trong dãy mà lớn hơn K. Nếu không có số nào như vậy thì in -1.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i.
Ra: số tìm được, hoặc -1.
Giới hạn: 1 ≤ N ≤ 100000, 1 ≤ K, A_i ≤ 10^9.
''', '''
n, k = map(int, input().split())
a = list(map(int, input().split()))
chon = [x for x in a if x % 2 == 1 and x > k]
if chon:
    print(min(chon))
else:
    print(-1)
''', '''
Có hai điều kiện cùng lúc: số phải lẻ, và số phải lớn hơn K. Hãy lọc riêng các số thỏa mãn cả hai điều kiện ra một danh sách.
Sau đó chỉ cần lấy số nhỏ nhất của danh sách bằng hàm min.
Nếu danh sách rỗng thì hàm min sẽ báo lỗi, nên phải kiểm tra trước và in -1. Đề yêu cầu lớn hơn K, nên số bằng K không được tính.
''', ['6 25\n12 25 41 30 27 5', '3 9\n8 9 10'], lambda r: f"{(n := r.randint(1, 8))} {r.randint(1, 15)}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}",
    lambda t: (lambda d: next((x for x in sorted(d[1]) if x > d[0][1] and x & 1), -1))(dong(t)),
    an=[('1 1\n1', 'Số trong dãy bằng K.'), ('2 1000000000\n999999999 1000000000', 'K lớn nhất nên không có đáp án.')],
    lon=[(['100000 500000000\n', R(3, 100000, 1, 1000000000)], 'N lớn nhất.'), (['100000 1\n', X(99999, '1000000000', ' '), ' 999999999'], 'Số lẻ duy nhất nằm ở cuối dãy.')])


bai('hy2324-c', 4, 'Tách từ trong một dòng chữ', '''
Cho một dòng chữ S gồm chữ cái không dấu và dấu cách. Mỗi từ là một nhóm chữ cái đứng liền nhau. Giữa hai từ có thể có nhiều dấu cách. Dòng chữ bắt đầu và kết thúc bằng chữ cái.
Hãy đếm số từ trong dòng chữ.
Vào: một dòng là S.
Ra: số từ.
Giới hạn: S có từ 1 tới 1000 ký tự.
''', '''
s = input()
dem = 1
for i in range(1, len(s)):
    # Một từ mới bắt đầu ở chữ cái đứng ngay sau dấu cách
    if s[i] != ' ' and s[i - 1] == ' ':
        dem += 1
print(dem)
''', '''
Nếu chỉ đếm dấu cách rồi cộng 1 thì sẽ sai khi giữa hai từ có nhiều dấu cách.
Hãy đếm số lần một từ mới bắt đầu: đó là chữ cái đứng ngay sau một dấu cách. Từ đầu tiên luôn có sẵn vì dòng chữ bắt đầu bằng chữ cái.
Cách ngắn gọn hơn trong Python là len(s.split()). Khi không ghi gì trong ngoặc, split tự bỏ qua nhiều dấu cách liền nhau.
''', ['Que huong em', 'mot   hai  ba'], lambda r: ''.join(r.choice(['a', 'bc', 'Ong']) + ' ' * r.randint(1, 3) for _ in range(r.randint(0, 6))) + 'z', lambda t: len(t.split()),
    an=[('a', 'Chỉ có một chữ cái.'), ('ab', 'Chỉ có một từ.')],
    lon=[([X(499, 'a', ' '), '  b'], 'Rất nhiều từ, mỗi từ một chữ cái.'), (['a', X(998, ' '), 'b'], 'Hai từ cách nhau rất xa.')])


def _tu2(t):
    return [sum(d for d in range(1, n + 1) if n % d == 0) for n in so(t)[1:]]


bai('hy2324-d', 5, 'Tìm các ước theo từng cặp', '''
Tổng các ước của số 6 là 1 + 2 + 3 + 6 = 12.
Cho Q số nguyên dương. Với mỗi số N, hãy tính tổng tất cả các ước của N, tính cả 1 và N.
Vào: dòng đầu là Q; Q dòng tiếp theo, mỗi dòng là một số N.
Ra: Q dòng, mỗi dòng là tổng các ước của số tương ứng.
Giới hạn: 1 ≤ Q ≤ 270, 1 ≤ N ≤ 10^6.
''', '''
def tong_uoc(n):
    tong = 0
    i = 1
    while i * i <= n:
        if n % i == 0:
            tong += i
            # Ước đi cùng với i, chỉ cộng khi khác i
            if i * i < n:
                tong += n // i
        i += 1
    return tong


q = int(input())
for _ in range(q):
    n = int(input())
    print(tong_uoc(n))
''', '''
Thử mọi số từ 1 tới N cho từng câu hỏi thì có thể tới 270 triệu phép chia, quá chậm.
Các ước của N đi theo từng cặp: nếu N chia hết cho i thì N // i cũng là ước. Trong mỗi cặp luôn có một số có bình phương không vượt quá N.
Vì vậy chỉ cần thử các số i có i × i không vượt quá N, tức là nhiều nhất 1000 số. Mỗi khi gặp ước i thì cộng cả i và N // i.
Khi N là số chính phương thì có một cặp gồm hai số bằng nhau, chỉ được cộng một lần.
''', ['3\n6\n9\n13', '2\n1\n28'], lambda r: '\n'.join([str(q := r.randint(1, 5)), *(str(r.randint(1, 120)) for _ in range(q))]), _tu2,
    an=[('1\n1', 'Số 1 chỉ có một ước.'), ('2\n36\n37', 'Một số chính phương và một số nguyên tố.')],
    lon=[(['270\n1000000\n999983\n', L(3, 268, [1, 1000000])], 'Nhiều câu hỏi nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]'}, ngoai=('i',))


def _cc2(t):
    ra = []
    for s in t.split()[1:]:
        tap, cho = {s}, deque([s])
        while cho:
            x = cho.popleft()
            for i in range(len(x) - 1):
                if (ord(x[i]) + ord(x[i + 1])) % 2:
                    y = x[:i] + x[i + 1] + x[i] + x[i + 2:]
                    if y not in tap:
                        tap.add(y)
                        cho.append(y)
        ra.append(min(tap))
    return ra


bai('hy2324-e', 5, 'Trộn hai dãy giữ nguyên thứ tự', '''
Một dãy chữ số được viết liền nhau. Mỗi bước, bạn được đổi chỗ hai chữ số đứng cạnh nhau nếu một chữ số là số chẵn và chữ số kia là số lẻ. Bạn được làm bao nhiêu bước cũng được.
Hãy tạo ra dãy nhỏ nhất. Mọi dãy đều có cùng số chữ số, dãy nào có chữ số nhỏ hơn ở vị trí khác nhau đầu tiên, tính từ trái sang, thì nhỏ hơn. Dãy được phép bắt đầu bằng chữ số 0.
Vào: dòng đầu là T; T dòng tiếp theo, mỗi dòng là một dãy chữ số.
Ra: T dòng, mỗi dòng là dãy nhỏ nhất tạo được từ dãy tương ứng.
Giới hạn: 1 ≤ T ≤ 100. Tổng số chữ số của các dãy không quá 2500.
''', '''
t = int(input())
for _ in range(t):
    day = input()
    chan = [c for c in day if int(c) % 2 == 0]
    le = [c for c in day if int(c) % 2 == 1]
    i = j = 0
    kq = []
    while i < len(chan) and j < len(le):
        if chan[i] < le[j]:
            kq.append(chan[i])
            i += 1
        else:
            kq.append(le[j])
            j += 1
    print(''.join(kq + chan[i:] + le[j:]))
''', '''
Thử xem điều gì không bao giờ thay đổi. Hai chữ số cùng chẵn không thể đổi chỗ cho nhau, nên thứ tự của các chữ số chẵn luôn giữ nguyên. Các chữ số lẻ cũng vậy.
Ngược lại, chữ số chẵn và chữ số lẻ đi qua nhau thoải mái. Vì vậy có thể trộn hai nhóm này theo bất kỳ cách nào, miễn là giữ thứ tự trong từng nhóm.
Tách dãy thành hai nhóm chẵn và lẻ. Mỗi lần so sánh hai chữ số đầu của hai nhóm, lấy chữ số nhỏ hơn viết ra trước. Hai chữ số này không bao giờ bằng nhau vì một số chẵn, một số lẻ.
Khi một nhóm đã hết thì viết nốt nhóm còn lại.
''', ['3\n152984\n9753\n4301', '1\n7'], lambda r: '\n'.join([str(n := r.randint(1, 4)), *(''.join(r.choice('0123456789') for _ in range(r.randint(1, 7))) for _ in range(n))]), _cc2,
    an=[('2\n2468\n1010', 'Dãy toàn chữ số chẵn và dãy có chữ số 0.')],
    lon=[(['100\n', L(3, 100, [1000000000, 9999999999])], 'Nhiều dãy nhất.'), (['1\n', S(4, 2500, '0123456789')], 'Dãy dài nhất.')])
