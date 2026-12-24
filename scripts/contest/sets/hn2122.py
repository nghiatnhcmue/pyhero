"""HSG lớp 9 Hà Nội 2021-2022. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import A, D, L, R, S, X, bai, bo_de, dong

bo_de('hn2122', 'HSG lớp 9 Hà Nội 2021-2022', 'tinh', 2021, 150, [('Đua robot', 5), ('Chuỗi ARN', 5), ('Tải bài giảng', 4), ('Hình chữ nhật', 3), ('Cổ phiếu', 3)])


# ---------------------------------------------------------------- Đua robot
def _dr2(t):
    a, va, b, vb = map(int, t.split())
    truoc = a - b
    for giay in range(1, 200):
        nay = a + va * giay - b - vb * giay
        if truoc == 0:
            return giay - 1
        if truoc * nay < 0:
            return giay - 1
        truoc = nay
    return -1


bai('hn2122-a', 4, 'Rẽ nhánh và chia lấy phần nguyên', '''
Hai robot chạy cùng chiều trên một đường thẳng, theo chiều số tăng dần, và xuất phát cùng lúc. Robot thứ nhất xuất phát tại điểm S1, mỗi giây chạy được V1 mét. Robot thứ hai xuất phát tại điểm S2, mỗi giây chạy được V2 mét.
Hỏi sau bao nhiêu giây thì hai robot ở cùng một điểm? Hãy in phần nguyên của thời gian đó. Nếu hai robot xuất phát cùng một điểm thì in 0, nếu không bao giờ gặp nhau thì in -1.
Vào: một dòng gồm bốn số S1, V1, S2, V2.
Ra: phần nguyên của thời gian gặp nhau, hoặc -1.
Giới hạn: 0 ≤ S1, S2 ≤ 10^9, 1 ≤ V1, V2 ≤ 10^9.
''', '''
s1, v1, s2, v2 = map(int, input().split())
if s1 == s2:
    print(0)
elif s1 < s2 and v1 > v2:
    print((s2 - s1) // (v1 - v2))
elif s1 > s2 and v2 > v1:
    print((s1 - s2) // (v2 - v1))
else:
    print(-1)
''', '''
Hai robot xuất phát cùng một điểm thì gặp nhau ngay lúc đầu.
Nếu khác điểm, robot đứng sau phải chạy nhanh hơn thì mới đuổi kịp robot đứng trước.
Mỗi giây, robot đứng sau rút ngắn được một đoạn bằng hiệu hai vận tốc. Thời gian gặp nhau bằng khoảng cách lúc đầu chia cho hiệu vận tốc, lấy phần nguyên. Đừng quên trường hợp robot thứ hai đứng sau.
''', ['0 7 10 3', '20 2 5 5', '4 3 9 3'], lambda r: f'{r.randint(0, 9)} {r.randint(1, 5)} {r.randint(0, 9)} {r.randint(1, 5)}', _dr2,
    an=[('6 1 6 9', 'Xuất phát cùng một điểm.'), ('0 1 5 2', 'Robot đứng sau chạy chậm hơn.')],
    lon=[('0 1000000000 1000000000 999999999', 'Khoảng cách lớn nhất, hiệu vận tốc bằng 1.'), ('1000000000 1 0 1000000000', 'Robot thứ hai đứng sau và chạy rất nhanh.')])


# ---------------------------------------------------------------- Chuỗi ARN
def _ar(r):
    abc = r.choice(['AU', 'AUGC', 'A'])
    return ''.join(r.choice(abc) for _ in range(r.randint(1, 14))) + '\n' + ''.join(r.choice(abc) for _ in range(r.randint(1, 3)))


def _ar2(t):
    s, x = t.split()
    f = [0]
    for i in range(1, len(s) + 1):
        f.append(f[-1])
        if s[:i].endswith(x):
            f[i] = max(f[i], f[i - len(x)] + 1)
    return f[-1]


bai('hn2122-b', 4, 'Tìm và cắt chuỗi con', '''
Một chuỗi ARN gồm các chữ cái A, U, G, C viết liền nhau. Các nhà khoa học muốn cắt từ chuỗi S các đoạn giống hệt chuỗi X. Mỗi đoạn gồm các ký tự đứng liền nhau trong S, hai đoạn khác nhau không được dùng chung ký tự nào.
Hỏi cắt được nhiều nhất bao nhiêu đoạn?
Vào: dòng đầu là chuỗi S; dòng hai là chuỗi X.
Ra: số đoạn nhiều nhất.
Giới hạn: S có từ 1 tới 100000 ký tự. X có từ 1 tới 1000 ký tự.
''', '''
s = input()
x = input()
dem = 0
i = s.find(x)
while i >= 0:
    dem += 1
    # Tìm tiếp từ ngay sau đoạn vừa cắt
    i = s.find(x, i + len(x))
print(dem)
''', '''
Hãy đi từ trái sang phải: gặp đoạn giống X đầu tiên thì cắt luôn.
Cắt đoạn kết thúc sớm nhất thì phần còn lại dài nhất, nên cách cắt này không bao giờ thiệt.
Sau khi cắt, tìm tiếp từ ký tự ngay sau đoạn vừa cắt, không phải từ ký tự kế tiếp, vì hai đoạn không được dùng chung ký tự. Lệnh s.find(x, i) tìm x bắt đầu từ vị trí i và trả về -1 nếu không thấy.
''', ['AUAUAGAUA\nAUA', 'AAAAA\nAA', 'GCGC\nU'], _ar, _ar2,
    an=[('A\nA', 'Hai chuỗi giống nhau.'), ('AU\nAUG', 'Chuỗi X dài hơn S.')],
    lon=[([X(100000, 'A'), '\nAAA'], 'S dài nhất, các đoạn nối tiếp nhau.'), ([S(3, 100000, 'AUGC'), '\nGAU'], 'Chuỗi ngẫu nhiên.'), ([X(500, 'AU'), 'G', X(49000, 'AU'), '\n', X(500, 'AU')], 'X dài nhất.')],
    ten={'S': 's', 'X': 'x'})


# ---------------------------------------------------------------- Tải bài giảng
def _tb2(t):
    x, y, z = map(int, t.split())
    cho = 0
    while any((cho + giay) * y < giay * x for giay in range(1, z + 1)):
        cho += 1
    return cho


bai('hn2122-c', 4, 'Chia và làm tròn lên', '''
Bạn Hà xem một bài giảng qua mạng, bài giảng dài Z giây. Mỗi giây xem cần X MB dữ liệu, còn mạng nhà Hà mỗi giây chỉ tải được Y MB.
Để xem không bị dừng giữa chừng, Hà cho máy tải trước T giây rồi mới bắt đầu xem. Trong lúc xem, máy vẫn tiếp tục tải. Tại mọi thời điểm, lượng dữ liệu đã tải phải không ít hơn lượng dữ liệu đã xem.
Tìm số nguyên T nhỏ nhất. Nếu không cần tải trước thì in 0.
Vào: một dòng gồm ba số X, Y, Z.
Ra: số T nhỏ nhất.
Giới hạn: 1 ≤ X, Y, Z ≤ 10^9.
''', '''
x, y, z = map(int, input().split())
if y >= x:
    print(0)
else:
    thieu = z * (x - y)
    # Chia rồi làm tròn lên
    print((thieu + y - 1) // y)
''', '''
Nếu mỗi giây tải được không ít hơn mỗi giây xem thì không cần chờ.
Ngược lại, càng xem thì càng thiếu, nên lúc khó khăn nhất là giây cuối cùng. Khi đó cần tổng cộng Z × X MB.
Trong Z giây xem, máy tải được Z × Y MB, còn thiếu Z × (X - Y) MB. Phần này phải được tải trước.
Số giây cần để tải phần thiếu là Z × (X - Y) chia cho Y, làm tròn lên. Muốn chia a cho b rồi làm tròn lên thì viết (a + b - 1) // b, không dùng số thực vì số có thể rất lớn.
''', ['4 1 1', '10 3 13', '2 5 60'], lambda r: f'{r.randint(1, 9)} {r.randint(1, 9)} {r.randint(1, 9)}', _tb2,
    an=[('1 1 1', 'Tải vừa kịp, không cần chờ.'), ('9 4 8', 'Phép chia hết, không được cộng thêm 1.')],
    lon=[('1000000000 1 1000000000', 'Bài giảng dài nhất, mạng chậm nhất.'), ('1000000000 999999999 1000000000', 'Mạng chỉ chậm hơn một chút.'), ('999999999 1000000000 1', 'Mạng nhanh hơn, không cần chờ.')],
    ngoai=('T',))


# ---------------------------------------------------------------- Hình chữ nhật
def _hc(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    o = r.sample([(i, j) for i in range(1, n + 1) for j in range(1, m + 1)], r.randint(1, min(6, n * m)))
    return '\n'.join([f'{n} {m} {len(o)}', *(f'{i} {j}' for i, j in o)])


def _hc2(t):
    (n, m, _), *o = dong(t)
    tot = 0
    for a in range(1, n + 1):
        for b in range(a, n + 1):
            for c in range(1, m + 1):
                for d in range(c, m + 1):
                    if sum(a <= x <= b and c <= y <= d for x, y in o) == 1:
                        tot = max(tot, (b - a + 1) * (d - c + 1))
    return tot


bai('hn2122-d', 5, 'Mở rộng dần từ từng điểm đặc biệt', '''
Khu đất là một bảng gồm N hàng và M cột, các ô vuông có cạnh 1 mét. Có K ô khác nhau, mỗi ô có một cây cổ thụ.
Cần chọn một mảnh đất hình chữ nhật gồm các ô nguyên vẹn, có cạnh song song với cạnh khu đất, sao cho trong mảnh đất có đúng một cây cổ thụ.
Tính diện tích lớn nhất của mảnh đất.
Vào: dòng đầu là N, M, K; K dòng tiếp theo, mỗi dòng gồm hai số là hàng và cột của một cây cổ thụ.
Ra: diện tích lớn nhất, tính bằng mét vuông.
Giới hạn: 1 ≤ N, M ≤ 10^9, 1 ≤ K ≤ 100.
''', '''
def mo_rong(h, c, cay, bien):
    """Mở rộng từ hàng h về phía hàng bien, cay xếp từ gần tới xa.
    Mỗi mục: số hàng lấy được kể cả hàng h, cột chặn bên trái, cột chặn bên phải."""
    trai, phai = 0, m + 1
    ra = []
    for hang, cot in cay:
        if hang != h:
            ra.append((abs(hang - h), trai, phai))
        if cot < c:
            trai = max(trai, cot)
        elif cot > c:
            phai = min(phai, cot)
        elif hang != h:
            return ra
    ra.append((abs(bien - h), trai, phai))
    return ra


n, m, k = map(int, input().split())
cay = sorted(tuple(map(int, input().split())) for _ in range(k))
tot = 0
for h, c in cay:
    len_tren = mo_rong(h, c, [x for x in reversed(cay) if x[0] <= h], 0)
    xuong_duoi = mo_rong(h, c, [x for x in cay if x[0] >= h], n + 1)
    for a, trai1, phai1 in len_tren:
        for b, trai2, phai2 in xuong_duoi:
            tot = max(tot, (a + b - 1) * (min(phai1, phai2) - max(trai1, trai2) - 1))
print(tot)
''', '''
Bảng rất lớn nhưng chỉ có ít cây. Hãy xét lần lượt từng cây, tìm mảnh đất lớn nhất chứa đúng cây đó.
Mảnh đất tốt nhất luôn được mở rộng hết mức, tức là mỗi cạnh chạm vào một cây khác hoặc chạm vào biên khu đất.
Từ hàng của cây đang xét, đi dần lên trên. Mỗi khi gặp một cây khác: hoặc dừng ngay trước hàng của cây đó, hoặc đi tiếp nhưng phải thu hẹp cột để không chứa nó. Ghi lại mọi lựa chọn: lấy được bao nhiêu hàng, bị chặn bởi cột nào bên trái và cột nào bên phải.
Làm tương tự khi đi xuống dưới. Sau đó ghép mỗi lựa chọn phía trên với mỗi lựa chọn phía dưới: số hàng cộng lại, còn cột thì lấy phần chung. Mỗi cây có nhiều nhất vài nghìn cách ghép.
''', ['4 5 3\n2 2\n3 4\n1 5', '3 3 1\n2 2', '1 6 2\n1 2\n1 5'], _hc, _hc2,
    an=[('1 1 1\n1 1', 'Khu đất chỉ có một ô.'), ('3 3 5\n2 2\n1 2\n3 2\n2 1\n2 3', 'Cây ở giữa bị chặn cả bốn phía.')],
    lon=[(['1000000000 1000000000 100\n', L(3, 100, [1, 1000000000], [1, 1000000000])], 'Khu đất lớn nhất, nhiều cây nhất.'), (['1000 1000000000 100\n', L(4, 100, [1, 30], [1, 1000000000])], 'Nhiều cây nằm cùng hàng.')],
    ten={'N': 'dong[0][0]', 'M': 'dong[0][1]'})


# ---------------------------------------------------------------- Cổ phiếu
def _cp(r):
    n = r.randint(1, 6)
    q = r.randint(1, n)
    return f"{n} {q}\n{' '.join(str(r.randint(1, 9)) for _ in range(n))}\n{' '.join(map(str, r.sample(range(1, n + 1), q)))}"


def _cp2(t):
    (n, _), a, hoi = dong(t)

    def lai(i, giu):
        if i == n:
            return 0
        return max(lai(i + 1, giu + 1) - a[i], *(lai(i + 1, giu - ban) + ban * a[i] for ban in range(giu + 1)))
    return [lai(x - 1, 0) for x in hoi]


bai('hn2122-e', 5, 'Giá trị lớn nhất phía sau và tổng cộng dồn', '''
Bác Tư biết trước giá của một loại cổ phiếu trong N ngày, ngày thứ i mỗi cổ phiếu có giá A_i đồng.
Mỗi ngày bác được làm nhiều nhất một trong hai việc: mua đúng một cổ phiếu, hoặc bán một số cổ phiếu bác đang có, bán bao nhiêu cũng được. Bác luôn có đủ tiền để mua.
Có Q câu hỏi. Mỗi câu hỏi cho ngày T: nếu bác bắt đầu tham gia từ ngày T, lúc đó chưa có cổ phiếu nào, thì bác có thể lãi nhiều nhất bao nhiêu đồng?
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; dòng ba gồm Q số T.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 10^5, 1 ≤ Q ≤ 180, 1 ≤ A_i ≤ 10^9, 1 ≤ T ≤ N.
''', '''
n, q = map(int, input().split())
a = list(map(int, input().split()))
t = list(map(int, input().split()))
# lai[i]: tiền lãi nhiều nhất nếu tham gia từ ngày i (ngày đầu tiên là ngày 0)
lai = [0] * (n + 1)
cao = 0
for i in range(n - 1, -1, -1):
    cao = max(cao, a[i])
    lai[i] = lai[i + 1] + cao - a[i]
for ngay in t:
    print(lai[ngay - 1])
''', '''
Hãy xét riêng cổ phiếu mua ở ngày i. Nên bán nó vào lúc nào thì lãi nhiều nhất?
Bán vào ngày có giá cao nhất kể từ ngày i trở đi. Nếu không ngày nào cao hơn thì không mua, coi như lãi 0 đồng.
Một ngày không bao giờ vừa cần bán vừa cần mua: nếu sau đó còn giá cao hơn thì các cổ phiếu cũ cũng nên giữ lại chờ bán. Vì vậy tiền lãi của các ngày cộng lại được với nhau.
Đi từ ngày cuối về ngày đầu, luôn giữ giá cao nhất đã gặp. Tiền lãi khi tham gia từ ngày i bằng tiền lãi khi tham gia từ ngày i + 1 cộng với giá cao nhất trừ A_i.
''', ['5 3\n3 1 4 2 5\n1 3 5', '3 1\n9 5 2\n1'], _cp, _cp2,
    an=[('1 1\n7\n1', 'Chỉ có một ngày.'), ('3 2\n1 1000000000 1\n1 2', 'Giá chênh lệch rất nhiều.')],
    lon=[(['100000 180\n', R(3, 100000, 1, 1000000000), '\n1 ', D(4, 179, 2, 100000)], 'N và Q lớn nhất.'), (['100000 2\n', A(100000, 1, 9999), '\n1 100000'], 'Giá tăng dần mỗi ngày.')])
