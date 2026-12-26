"""Chọn đội tuyển lớp 12 THPT Kim Liên, Hà Nội 2023-2024. Tóm tắt đề: github.com/trinhtanphat/hsg-tin-12-kim-lien-2023-2024."""
from itertools import product

from kit import R, S, X, bai, bo_de

bo_de('kimlien23', 'Chọn đội tuyển lớp 12 THPT Kim Liên (Hà Nội) 2023', 'tinh', 2023, 180, [('Tích ba số nguyên tố', 5), ('Tổng hợp amino acid', 5), ('Bàn bi-a', 4), ('Chia hết cho 11', 3), ('Alkane', 3)])


def _bnt2(t):
    n = int(t)
    ng = [p for p in range(2, n + 1) if all(p % d for d in range(2, p))]
    return 'YES' if any(n == a * b * c for a in ng for b in ng for c in ng if a <= b <= c) else 'NO'


bai('kimlien23-a', 4, 'Phân tích ra thừa số nguyên tố', '''
Cho số nguyên dương N. Hãy cho biết N có phải là tích của đúng ba số nguyên tố hay không. Ba số nguyên tố này có thể bằng nhau.
Ví dụ 12 = 2 × 2 × 3 và 8 = 2 × 2 × 2 là tích của đúng ba số nguyên tố, còn 6 và 16 thì không.
Vào: một dòng là số N.
Ra: YES nếu N là tích của đúng ba số nguyên tố, ngược lại in NO.
Giới hạn: 1 ≤ N ≤ 10^12.
''', '''
n = int(input())
dem = 0
i = 2
while i * i <= n:
    while n % i == 0:
        n //= i
        dem += 1
    i += 1
# Phần còn lại lớn hơn 1 là một số nguyên tố
if n > 1:
    dem += 1
if dem == 3:
    print('YES')
else:
    print('NO')
''', '''
Hãy phân tích N thành tích các số nguyên tố rồi đếm xem có bao nhiêu thừa số, thừa số lặp lại được đếm nhiều lần.
Cho i chạy từ 2. Chừng nào N còn chia hết cho i thì chia N cho i và tăng biến đếm.
Vì N giảm dần sau mỗi lần chia nên chỉ cần chạy khi i × i không vượt quá N. Khi vòng lặp dừng mà N vẫn lớn hơn 1 thì phần còn lại là một số nguyên tố, đếm thêm 1.
Cuối cùng so sánh số thừa số với 3.
''', ['12', '30', '16'], lambda r: str(r.randint(1, 60)), _bnt2,
    an=[('1', 'Số nhỏ nhất, không có thừa số nào.'), ('8', 'Ba số nguyên tố bằng nhau.'), ('7', 'Chỉ có một số nguyên tố.')],
    lon=[('1000000000000', 'Số lớn nhất.'), ('999999999989', 'Số nguyên tố rất lớn.'), ('988939464559', 'Tích của ba số nguyên tố gần 10 nghìn.'), ('999999067497', 'Tích của 3 và hai số nguyên tố lớn.'), ('999999999958', 'Chỉ là tích của hai số nguyên tố.')],
    ngoai=('i',))


_AMINO = {a + b + c: 'Unk' for a in 'AUCG' for b in 'AUCG' for c in 'AUCG'}
for _dau, _ten in (('UC', 'Ser'), ('AC', 'Thr'), ('CG', 'Arg'), ('GG', 'Gly'), ('CC', 'Pro')):
    for _c in 'AUCG':
        _AMINO[_dau + _c] = _ten
_AMINO.update(UAU='Tyr', UAC='Tyr', CAU='His', CAC='His')


def _aa2(t):
    m = t.strip().replace('A', 'u').replace('T', 'a').replace('C', 'g').replace('G', 'c').upper()
    ten = ''
    while m:
        ten += _AMINO[m[:3]] + '-'
        m = m[3:]
    return ten[:-1]


bai('kimlien23-b', 4, 'Đổi ký tự và tra bảng bằng từ điển', '''
Một đoạn ADN được ghi bằng chuỗi S gồm các chữ cái A, T, C, G. Máy phân tích đọc đoạn ADN theo hai bước.
Bước một, đổi từng chữ cái: A thành U, T thành A, C thành G, G thành C.
Bước hai, chia chuỗi vừa đổi thành từng nhóm 3 chữ cái liền nhau, tính từ trái sang phải. Mỗi nhóm ứng với một tên:
- Nhóm bắt đầu bằng UC là Ser, bắt đầu bằng AC là Thr, bắt đầu bằng CG là Arg, bắt đầu bằng GG là Gly, bắt đầu bằng CC là Pro.
- Nhóm UAU và UAC là Tyr, nhóm CAU và CAC là His.
- Các nhóm còn lại ghi là Unk.
Hãy in các tên theo thứ tự, giữa hai tên có một dấu gạch ngang.
Vào: một dòng là chuỗi S.
Ra: các tên tìm được, ngăn cách bằng dấu gạch ngang.
Giới hạn: S có từ 3 tới 2100 ký tự, số ký tự chia hết cho 3.
''', '''
s = input()
doi = {'A': 'U', 'T': 'A', 'C': 'G', 'G': 'C'}
hai_chu = {'UC': 'Ser', 'AC': 'Thr', 'CG': 'Arg', 'GG': 'Gly', 'CC': 'Pro'}
ba_chu = {'UAU': 'Tyr', 'UAC': 'Tyr', 'CAU': 'His', 'CAC': 'His'}
m = ''.join(doi[c] for c in s)
ten = []
for i in range(0, len(m), 3):
    nhom = m[i:i + 3]
    if nhom[:2] in hai_chu:
        ten.append(hai_chu[nhom[:2]])
    else:
        ten.append(ba_chu.get(nhom, 'Unk'))
print('-'.join(ten))
''', '''
Làm lần lượt hai bước như đề mô tả. Cả hai bước đều là tra bảng, nên dùng từ điển sẽ gọn hơn nhiều lệnh if.
Bước một: từ điển cho biết mỗi chữ cái đổi thành chữ nào. Đừng gọi replace nhiều lần nối nhau, vì chữ vừa đổi có thể bị đổi tiếp lần nữa.
Bước hai: dùng range với bước nhảy 3 để cắt chuỗi thành từng nhóm.
Năm loại nhóm chỉ cần nhìn 2 chữ đầu, hai loại còn lại phải nhìn đủ 3 chữ. Hàm get của từ điển cho phép đặt sẵn giá trị Unk khi không tìm thấy. Cuối cùng dùng join để nối các tên.
''', ['AGTAGGGTAGCACCT', 'ATAAAATGG'], lambda r: ''.join(r.choice(['AG', 'TG', 'GC', 'CC', 'GG', 'AT', 'GT', 'TA', 'CA']) + r.choice('ATCG') for _ in range(r.randint(1, 8))), _aa2,
    an=[('TTT', 'Chỉ có một nhóm.'), ('ATAATGATTATCGTAGTGGTTGTC', 'Các nhóm bắt đầu bằng UA và CA.')],
    lon=[([S(3, 2100, 'ATCG')], 'Đoạn dài nhất.'), ([X(700, 'GTG')], 'Mọi nhóm đều là His.')])


def _ba2(t):
    m, n, x, y, a, b, t = map(int, t.split())
    for _ in range(t):
        if not 0 <= x + a <= m:
            a = -a
        if not 0 <= y + b <= n:
            b = -b
        x, y = x + a, y + b
    return f'{x} {y}'


def _ba(r):
    m, n = r.randint(2, 6), r.randint(2, 6)
    return f'{m} {n} {r.randint(1, m - 1)} {r.randint(1, n - 1)} {r.randint(-1, 1)} {r.randint(-1, 1)} {r.randint(1, 40)}'


bai('kimlien23-c', 5, 'Chuyển động lặp lại theo chu kỳ', '''
Mặt bàn bi-a là hình chữ nhật, chiều ngang dài M, chiều dọc dài N. Lúc đầu viên bi cách thành bàn bên trái X đơn vị và cách thành bàn phía dưới Y đơn vị.
Mỗi giây viên bi đi A đơn vị theo chiều ngang và B đơn vị theo chiều dọc. A bằng 1 là đi sang phải, -1 là đi sang trái, 0 là không đi theo chiều ngang. B bằng 1 là đi lên, -1 là đi xuống, 0 là không đi theo chiều dọc.
Khi chạm thành bên trái hoặc bên phải, viên bi bật lại nên đổi chiều đi ngang. Khi chạm thành trên hoặc thành dưới, viên bi đổi chiều đi dọc. Chạm đúng góc bàn thì đổi cả hai chiều.
Hỏi sau T giây, viên bi cách thành bên trái và cách thành phía dưới bao nhiêu đơn vị?
Vào: một dòng gồm bảy số M, N, X, Y, A, B, T.
Ra: hai số là khoảng cách tới thành bên trái và khoảng cách tới thành phía dưới.
Giới hạn: 2 ≤ M, N ≤ 100, 1 ≤ X < M, 1 ≤ Y < N, -1 ≤ A, B ≤ 1, 1 ≤ T ≤ 10^9.
''', '''
def vi_tri(dai, dau, buoc, giay):
    """Khoảng cách tới thành bàn khi đi qua đi lại trên một cạnh."""
    p = (dau + buoc * giay) % (2 * dai)
    # Nửa sau của chu kỳ là lúc viên bi đang đi ngược lại
    return min(p, 2 * dai - p)


m, n, x, y, a, b, t = map(int, input().split())
print(vi_tri(m, x, a, t), vi_tri(n, y, b, t))
''', '''
Chiều ngang và chiều dọc không ảnh hưởng tới nhau, nên tính riêng từng chiều bằng cùng một cách.
Mô phỏng từng giây thì quá chậm vì T có thể tới 10^9. Hãy để ý viên bi đi hết một lượt sang phải rồi quay về thì mất 2 × M giây, sau đó mọi thứ lặp lại.
Tưởng tượng thành bàn là một tấm gương: viên bi cứ đi thẳng, không bật lại, trên một đường dài 2 × M rồi nối vòng. Vị trí khi đó là (X + A × T) % (2 × M).
Nếu vị trí này không vượt quá M thì giữ nguyên. Nếu vượt quá M thì viên bi đang đi ngược lại, khoảng cách thật là 2 × M trừ đi vị trí đó. Trong Python, phép % luôn cho kết quả không âm, kể cả khi A = -1.
''', ['11 7 2 4 1 1 14', '5 3 1 2 -1 0 8'], _ba, _ba2,
    an=[('2 2 1 1 1 -1 1', 'Bàn nhỏ nhất, viên bi chạm góc.'), ('4 5 3 2 0 0 7', 'Viên bi đứng yên.')],
    lon=[('100 100 99 99 1 1 1000000000', 'Bàn lớn nhất, thời gian dài nhất.'), ('97 89 45 1 -1 -1 999999999', 'Bi đi sang trái và đi xuống trong thời gian rất dài.')])


def _c11(r):
    n = r.randint(1, 8)
    return f"{n}\n{' '.join(str(r.choice([r.randint(1, 9), r.randint(1, 200)])) for _ in range(n))}"


def _c112(t):
    a = t.split()[1:]
    return sum(int(''.join(x for x, c in zip(a, chon) if c)) % 11 == 0 for chon in product([0, 1], repeat=len(a)) if any(chon))


bai('kimlien23-d', 5, 'Quy hoạch động theo số dư', '''
Có N tấm thẻ xếp thành một hàng, tấm thứ i ghi số A_i. Bạn lấy ra ít nhất một tấm, giữ nguyên thứ tự các tấm được lấy, rồi ghép các số ghi trên đó thành một số. Ví dụ lấy hai tấm ghi 12 và 1 thì được số 121.
Hỏi có bao nhiêu cách lấy để số ghép được chia hết cho 11? Hai cách lấy khác nhau nếu có một tấm thẻ được lấy ở cách này mà không được lấy ở cách kia.
Vào: dòng đầu là N; dòng hai gồm N số A_i.
Ra: phần dư khi chia số cách lấy cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ A_i ≤ 10^9.
''', '''
CHIA = 10 ** 9 + 7


def dem_cach(the):
    # dem[d]: số cách lấy để số ghép được chia 11 dư d, tính cả cách không lấy tấm nào
    dem = [1] + [0] * 10
    for a in the:
        nhan = 10 ** len(a) % 11
        them = int(a) % 11
        moi = dem[:]
        for d in range(11):
            e = (d * nhan + them) % 11
            moi[e] = (moi[e] + dem[d]) % CHIA
        dem = moi
    return (dem[0] - 1) % CHIA


n = int(input())
print(dem_cach(input().split()))
''', '''
Có tới 2 lũy thừa N cách lấy nên không thể thử hết. Để biết một số có chia hết cho 11 không, chỉ cần quan tâm số dư của nó.
Khi ghép thêm tấm thẻ A vào sau một số Z, số mới bằng Z nhân 10 lũy thừa số chữ số của A, rồi cộng A. Vì vậy từ số dư của Z tính được ngay số dư của số mới.
Gọi dem[d] là số cách lấy để số ghép được chia 11 dư d. Xét lần lượt từng tấm thẻ: hoặc không lấy, các số đếm giữ nguyên; hoặc lấy, mỗi số dư d chuyển sang số dư mới.
Phải tính bảng mới từ bảng cũ, không sửa trực tiếp trên bảng cũ, để một tấm thẻ không bị lấy hai lần. Cách không lấy tấm nào có số dư 0, nhớ trừ đi ở cuối.
''', ['5\n1 2 1 2 1', '3\n11 5 22'], _c11, _c112,
    an=[('1\n1', 'Một tấm thẻ không chia hết cho 11.'), ('2\n1000000000 1', 'Số lớn nhất có 10 chữ số.')],
    lon=[(['20000\n', R(3, 20000, 1, 1000000000)], 'N lớn nhất.'), (['20000\n', X(20000, '11', ' ')], 'Lấy cách nào cũng chia hết cho 11.'), (['20000\n', R(4, 20000, 1, 9)], 'Mỗi thẻ ghi một chữ số.')],
    ten={'A': 'dong[1]'}, ngoai=('A', 'Z', 'd'))


def _al2(t):
    def dang(ke, u, cha):
        return '(' + ''.join(sorted(dang(ke, v, u) for v in ke[u] if v != cha)) + ')'

    cay = {'()': [[]]}
    for n in range(1, int(t)):
        moi = {}
        for ke in cay.values():
            for u in range(n):
                if len(ke[u]) < 4:
                    k = [x[:] for x in ke] + [[u]]
                    k[u].append(n)
                    moi.setdefault(min(dang(k, v, -1) for v in range(n + 1)), k)
        cay = moi
    return len(cay)


bai('kimlien23-e', 5, 'Đếm cây bằng cách nhìn từ trọng tâm', '''
Phân tử alkane có N nguyên tử carbon. Các nguyên tử carbon nối với nhau bằng N - 1 liên kết thành một khối liền nhau, không có vòng kín. Không có nguyên tử carbon nào nối với từ 5 nguyên tử carbon khác trở lên.
Hai phân tử được coi là giống nhau nếu có thể đánh số các nguyên tử của chúng từ 1 tới N để các cặp số được nối với nhau ở hai phân tử hoàn toàn như nhau.
Hỏi có bao nhiêu loại phân tử khác nhau?
Vào: một dòng là số N.
Ra: số loại phân tử khác nhau.
Giới hạn: 1 ≤ N ≤ 20.
''', '''
from math import comb


def dem_phan_tu(n):
    # cay[s][c]: số cách ghép một gốc với c nhánh, tổng cộng có s nguyên tử
    cay = [[0] * 5 for _ in range(n + 1)]
    cay[1][0] = 1
    # Mỗi nhánh có k nguyên tử, ít hơn một nửa số nguyên tử
    for k in range(1, (n + 1) // 2):
        loai = sum(cay[k][:4])
        for s in range(n, k, -1):
            for c in range(4, 0, -1):
                # Thêm từ 1 tới c nhánh có k nguyên tử, được chọn nhánh giống nhau
                for them in range(1, c + 1):
                    if s - them * k >= 1:
                        cay[s][c] += cay[s - them * k][c - them] * comb(loai + them - 1, them)
    tong = sum(cay[n])
    if n % 2 == 0:
        # Hai nửa bằng nhau nối với nhau bằng một liên kết
        nua = sum(cay[n // 2][:4])
        tong += comb(nua + 1, 2)
    return tong


n = int(input())
print(dem_phan_tu(n))
''', '''
Khó nhất là không đếm trùng khi cùng một phân tử được vẽ theo nhiều cách. Hãy chọn một nguyên tử đặc biệt làm gốc, sao cho mỗi phân tử chỉ có một cách chọn.
Gốc tốt nhất là trọng tâm: nguyên tử mà khi bỏ nó đi, mỗi nhánh còn lại có ít hơn một nửa số nguyên tử. Mỗi phân tử có nhiều nhất một nguyên tử như vậy. Nếu không có thì N chẵn, và phân tử gồm hai nửa bằng nhau nối với nhau bằng một liên kết.
Đếm các nhánh trước: nhánh có k nguyên tử là một gốc nối với nhiều nhất 3 nhánh nhỏ hơn, vì một liên kết đã dùng để nối ra ngoài. Riêng trọng tâm được nối với nhiều nhất 4 nhánh.
Khi chọn M nhánh cùng cỡ từ L loại nhánh, được phép chọn giống nhau và không phân biệt thứ tự, số cách là tổ hợp chập M của L + M - 1. Xét các cỡ nhánh từ nhỏ tới lớn và cộng dồn vào bảng như bài toán cái túi.
''', ['5', '1', '8'], lambda r: str(r.randint(1, 9)), _al2,
    an=[('2', 'Hai nguyên tử, chỉ có một loại.'), ('4', 'Mạch thẳng và mạch nhánh.'), ('10', 'N chẵn, có loại gồm hai nửa bằng nhau.')],
    lon=[('20', 'Phân tử lớn nhất.'), ('19', 'N lẻ lớn nhất.'), ('15', 'Phân tử cỡ vừa.')],
    ngoai=('M', 'L', 'k'))
