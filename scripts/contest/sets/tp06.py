"""Đề ôn thi cấp Thành phố số 6. Vào ra bằng tệp."""

from kit import A, E, R, T, U, W, bai, dong, so


# ---------------------------------------------------------------- Bài 1. Tên đăng nhập
def _ten(r):
    ho = ['Nguyen', 'TRAN', 'le', 'Vo']
    dem = ['Van', 'thi', 'MINH', '']
    ten = ['An', 'BINH', 'an', 'Chau']
    dong_ten = []
    for _ in range(r.randint(1, 6)):
        cach = [' ' * r.choice([1, 1, 2, 3]) for _ in range(2)]
        dong_ten.append(r.choice(['', ' ', '  ']) + r.choice(ho) + cach[0] + r.choice(dem) + cach[1] + r.choice(ten) + r.choice(['', ' ']))
    return f'{len(dong_ten)}\n' + '\n'.join(dong_ten)


def _ten2(t):
    goc = []
    for ho_ten in t.lower().split('\n')[1:]:
        *dau, ten = ho_ten.split()
        goc.append(ten + ''.join(x[0] for x in dau))
    return [x + (str(goc[:i + 1].count(x)) if x in goc[:i] else '') for i, x in enumerate(goc)]


bai('tp06-a', 4, 'Xử lý chuỗi, từ điển đếm', '''
Trung tâm tạo tên đăng nhập cho N học viên từ họ tên viết không dấu. Tên đăng nhập gồm từ cuối cùng của họ tên, viết liền với chữ cái đầu của các từ đứng trước theo đúng thứ tự, tất cả đổi thành chữ thường. Ví dụ "NGUYEN van An" được tên đăng nhập annv.
Nếu nhiều người có tên đăng nhập giống nhau thì người đầu tiên giữ nguyên, người thứ hai được viết thêm số 2 vào cuối, người thứ ba được thêm số 3, cứ như vậy. Họ tên trong danh sách có thể thừa dấu cách ở đầu, ở cuối hoặc giữa các từ.
Vào: dòng đầu là N; N dòng sau, mỗi dòng là một họ tên có ít nhất 2 từ.
Ra: N dòng, dòng thứ i là tên đăng nhập của người thứ i.
Giới hạn: 1 ≤ N ≤ 200, mỗi dòng họ tên dài không quá 50 ký tự, chỉ gồm chữ cái tiếng Anh và dấu cách.
''', '''
with open('BAI1.INP') as f:
    n = int(f.readline())
    ho_ten = [f.readline() for _ in range(n)]
# so_nguoi[t]: số người đã được tạo tên đăng nhập t
so_nguoi = {}
with open('BAI1.OUT', 'w') as f:
    for dong in ho_ten:
        cac_tu = dong.lower().split()
        ten = cac_tu[-1]
        for tu in cac_tu[:-1]:
            ten += tu[0]
        so_nguoi[ten] = so_nguoi.get(ten, 0) + 1
        if so_nguoi[ten] > 1:
            print(ten + str(so_nguoi[ten]), file=f)
        else:
            print(ten, file=f)
''', '''
Hàm split() không có tham số tự bỏ hết dấu cách thừa và cho danh sách các từ.
Từ cuối cùng là cac_tu[-1], các từ đứng trước là cac_tu[:-1]. Đổi sang chữ thường bằng lower().
Dùng từ điển đếm xem mỗi tên đăng nhập đã có mấy người. Lần đầu gặp thì in nguyên, từ lần thứ hai thì in thêm số đếm.
''', ['3\nNGUYEN van An\nTran Thi Binh\n  nguyen   Van an', '2\nLe Hoa\nLe Hoa'], _ten, _ten2, tep='BAI1',
    an=[('4\nVo Chau\nvo chau\nVO CHAU\nVo Thi Chau', 'Ba người trùng tên đăng nhập.'),
        ('1\n' + 'Nguyen Hoang Thi Bao  Ngoc'.rjust(50), 'Dòng dài 50 ký tự, nhiều dấu cách ở đầu.')],
    lon=[(['200\n', W(5, 200, 'Nguyen Van An|TRAN thi Binh| le  Van an|Pham Minh Chau|pham My Chau|Vo Thanh Dat|nguyen Vu An|Ho Ngoc Ha|Dang  Hung', '\n')],
          '200 người, nhiều người trùng tên đăng nhập.')])


# ---------------------------------------------------------------- Bài 2. Đổ xăng dọc đường
def _xang(r):
    dai = r.randint(6, 30)
    x = sorted(r.sample(range(1, dai), r.randint(1, 5)))
    return f"{len(x)} {dai} {r.randint(2, 14)}\n{' '.join(map(str, x))}"


def _xang2(t):
    n, dai, d, *x = so(t)
    moc = [0, *x, dai]
    f = [0] + [10 ** 9] * (n + 1)
    for i in range(1, n + 2):
        f[i] = min([10 ** 9] + [f[j] + 1 for j in range(i) if moc[i] - moc[j] <= d])
    return f[-1] - 1 if f[-1] < 10 ** 9 else -1


bai('tp06-b', 4, 'Thuật toán tham lam', '''
Anh Tuấn lái xe máy từ A tới B, quãng đường dài L km. Đổ đầy bình thì xe đi được D km. Dọc đường có N trạm xăng, trạm thứ i cách A đúng X_i km, các trạm cho theo thứ tự xa dần và đều nằm giữa A và B. Lúc xuất phát bình đang đầy. Mỗi lần dừng ở trạm, anh Tuấn đổ đầy bình.
Anh Tuấn phải dừng đổ xăng ít nhất mấy lần?
Vào: dòng đầu là N, L và D; dòng hai là N số của dãy X.
Ra: số lần dừng ít nhất, hoặc -1 nếu không thể tới B.
Giới hạn: 1 ≤ N ≤ 10^5, 2 ≤ L ≤ 10^9, 1 ≤ D ≤ 10^9.
''', '''
with open('BAI2.INP') as f:
    n, l, d = map(int, f.readline().split())
    x = list(map(int, f.readline().split()))
lan = 0
cho_do = 0
truoc = 0
# Coi B là điểm dừng cuối cùng
for p in x + [l]:
    if p - truoc > d:
        # Hai chỗ đổ xăng liền nhau quá xa
        lan = -1
        break
    if p - cho_do > d:
        # Không đi thẳng tới p được nữa nên phải đổ ở trạm ngay trước
        cho_do = truoc
        lan += 1
    truoc = p
with open('BAI2.OUT', 'w') as f:
    print(lan, file=f)
''', '''
Đổ xăng sớm không có lợi hơn đổ xăng muộn: càng đi xa mới đổ thì sau đó càng tới được xa.
Vì vậy cứ đi tiếp chừng nào còn đủ xăng, chỉ đổ ở trạm xa nhất còn tới được.
Duyệt các trạm từ gần tới xa, cuối cùng là B. Nếu từ chỗ đổ xăng gần nhất tới điểm đang xét vượt quá D thì phải đổ ở trạm ngay trước. Nếu hai điểm liền nhau đã cách nhau hơn D thì không thể đi tới B.
''', ['4 100 40\n20 35 60 80', '2 50 10\n10 30'], _xang, _xang2, tep='BAI2',
    an=[('1 2 2\n1', 'Đủ xăng đi thẳng tới B.'), ('1 2 1\n1', 'Phải đổ ở trạm duy nhất.'), ('3 40 10\n10 20 30', 'Các trạm cách nhau đúng D.')],
    lon=[(['1000 5000 25\n', U(3, 1000, 2, 1, 7)], 'N = 1000.'), (['100000 1000000000 30000\n', U(4, 100000, 5000, 5000, 14000)], 'N lớn nhất.'),
         (['100000 100001 1000000000\n', A(100000, 1, 1)], 'Bình xăng rất lớn.')],
    phan=(50, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))


# ---------------------------------------------------------------- Bài 3. Vượt suối
def _suoi(r):
    n = r.randint(1, 9)
    return f"{n} {r.randint(1, 4)} {r.randint(0, 6)}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}"


def _suoi2(t):
    n, k, c, *h = so(t)

    def di(i):
        if i == n - 1:
            return 0
        return min(c + abs(h[i] - h[j]) + di(j) for j in range(i + 1, min(n, i + k + 1)))
    return di(0)


bai('tp06-c', 5, 'Quy hoạch động tối ưu trên dãy', '''
Có N hòn đá xếp thành một hàng qua con suối, hòn thứ i cao H_i cm. Chú ếch đang ngồi trên hòn đá thứ nhất và muốn tới hòn đá thứ N. Mỗi bước, ếch nhảy sang một trong K hòn đá tiếp theo. Mỗi cú nhảy tốn C đơn vị năng lượng để lấy đà, cộng với phần chênh lệch độ cao giữa hai hòn đá.
Tính năng lượng ít nhất để ếch tới được hòn đá thứ N.
Vào: dòng đầu là N, K và C; dòng hai là N số của dãy H.
Ra: năng lượng ít nhất.
Giới hạn: 1 ≤ N ≤ 10000, 1 ≤ K ≤ 50, 0 ≤ C ≤ 10^6, 1 ≤ H_i ≤ 10^6.
''', '''
with open('BAI3.INP') as f:
    n, k, c = map(int, f.readline().split())
    h = list(map(int, f.readline().split()))
# it_nhat[i]: năng lượng ít nhất để tới hòn đá i
it_nhat = [0] * n
for i in range(1, n):
    it_nhat[i] = min(it_nhat[j] + abs(h[i] - h[j]) for j in range(max(0, i - k), i)) + c
with open('BAI3.OUT', 'w') as f:
    print(it_nhat[n - 1], file=f)
''', '''
Chọn cú nhảy rẻ nhất ở từng bước có thể dẫn tới đường đi đắt. Cần so sánh cả hành trình.
Hỏi ngược lại: trước khi đáp xuống hòn đá i, ếch ở hòn đá nào? Chỉ có thể là một trong K hòn đứng ngay trước i.
Gọi f[i] là năng lượng ít nhất để tới hòn đá i. Khi đó f[i] bằng giá trị nhỏ nhất của f[j] + |H_i - H_j| + C với j từ i - K tới i - 1. Hòn đá thứ nhất có f bằng 0.
''', ['5 2 1\n10 30 40 20 25', '4 3 10\n1 50 50 2'], _suoi, _suoi2, tep='BAI3',
    an=[('1 1 5\n7', 'Ếch đã ở đích.'), ('6 1 0\n1 5 2 8 3 9', 'Chỉ nhảy được sang hòn kế bên.')],
    lon=[(['15 3 20\n', R(3, 15, 1, 100)], 'N = 15.'), (['10000 50 1000\n', R(4, 9999, 1, 999999), ' 1000000'], 'Thử mọi cách nhảy sẽ không bao giờ xong.'),
         (['10000 50 1000000\n', R(5, 10000, 1, 1000000)], 'Mỗi cú nhảy rất tốn sức nên cần ít cú nhảy.')],
    phan=(50, 'N ≤ 15', lambda t: so(t)[0] <= 15))


# ---------------------------------------------------------------- Bài 4. Chia hai đội
def _doi(r):
    n, m = (r.randint(33, 45), r.randint(0, 5)) if r.random() < 0.25 else (r.randint(1, 8), None)
    if m is None:
        m = r.randint(0, n) if n > 1 else 0
    mau = [r.randint(0, 1) for _ in range(n + 1)]
    canh = []
    for _ in range(m):
        u, v = r.sample(range(1, n + 1), 2)
        if mau[u] != mau[v] or r.random() < 0.15:
            canh.append(f'\n{u} {v}')
    return f'{n} {len(canh)}' + ''.join(canh)


def _doi2(t):
    (n, _), *canh = dong(t)
    if n <= 8:
        return sum(all(chon >> u & 1 != chon >> v & 1 for u, v in canh) for chon in range(0, 2 ** (n + 1), 2))
    # Mỗi thành viên có hai bản: ở đội Đỏ là v, ở đội Xanh là v + n. Hai bản cùng nhóm nghĩa là mâu thuẫn.
    nhom = list(range(2 * n + 1))
    for u, v in canh:
        for a, b in ((u, v + n), (u + n, v)):
            nhom = [nhom[a] if x == nhom[b] else x for x in nhom]
    if any(nhom[v] == nhom[v + n] for v in range(1, n + 1)):
        return 0
    return 2 ** (len(set(nhom[1:])) // 2) % (10 ** 9 + 7)


bai('tp06-d', 5, 'Đồ thị hai phía và đếm tổ hợp', '''
Câu lạc bộ có N thành viên và M cặp thành viên không muốn ở chung một đội. Huấn luyện viên chia tất cả thành viên vào hai đội Đỏ và Xanh sao cho không có cặp nào trong M cặp đó ở chung đội. Được phép để một đội không có ai.
Hỏi có bao nhiêu cách chia? Hai cách khác nhau nếu có ít nhất một người ở hai đội khác nhau.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng gồm hai số u v là hai người không muốn ở chung đội. Các thành viên đánh số từ 1 tới N.
Ra: phần dư của số cách chia khi chia cho 10^9 + 7.
Giới hạn: 1 ≤ N ≤ 10000, 0 ≤ M ≤ 20000.
''', '''
MOD = 10 ** 9 + 7

with open('BAI4.INP') as f:
    n, m = map(int, f.readline().split())
    ke = [[] for _ in range(n + 1)]
    for _ in range(m):
        u, v = map(int, f.readline().split())
        ke[u].append(v)
        ke[v].append(u)
# doi[u]: 0 là chưa xếp, 1 là đội Đỏ, 2 là đội Xanh
doi = [0] * (n + 1)
cach = 1
for s in range(1, n + 1):
    if doi[s]:
        continue
    # Người đầu tiên của nhóm có 2 lựa chọn, những người còn lại của nhóm bị xếp theo
    cach = cach * 2 % MOD
    doi[s] = 1
    cho_xet = [s]
    while cho_xet:
        u = cho_xet.pop()
        for v in ke[u]:
            if doi[v] == 0:
                doi[v] = 3 - doi[u]
                cho_xet.append(v)
            elif doi[v] == doi[u]:
                cach = 0
with open('BAI4.OUT', 'w') as f:
    print(cach, file=f)
''', '''
Coi mỗi thành viên là một đỉnh, mỗi cặp không muốn chung đội là một cạnh. Hai đầu của cạnh phải ở hai đội khác nhau.
Trong một nhóm liên thông, biết đội của một người thì suy ra đội của mọi người khác. Vì vậy mỗi nhóm có đúng 2 cách chia, hoặc không có cách nào nếu bị mâu thuẫn.
Duyệt từng nhóm, xếp xen kẽ hai đội dọc theo các cạnh. Gặp cạnh nối hai người cùng đội thì đáp án là 0. Ngược lại đáp án là 2 mũ số nhóm, người không có cạnh nào cũng là một nhóm.
''', ['5 3\n1 2\n2 3\n4 5', '3 3\n1 2\n2 3\n3 1'], _doi, _doi2, tep='BAI4',
    an=[('1 0', 'Chỉ có một người.'), ('4 4\n1 2\n2 3\n3 4\n4 1', 'Vòng tròn có số người chẵn.')],
    lon=[(['15 12\n', T(3, 13, 3)], 'N = 15.'), (['10000 9999\n', T(4, 10000, 1)], 'Các thành viên nối thành một hàng dài: đệ quy thường sẽ quá sâu.'),
         (['10000 4000\n', E(6, 10000, 4000)], 'Rất nhiều nhóm nhỏ.'), (['10000 20000\n', E(5, 10000, 20000)], 'N = 10000, M = 20000.')],
    phan=(50, 'N ≤ 15', lambda t: so(t)[0] <= 15))


# ---------------------------------------------------------------- Bài 5. Điểm trung vị
def _tv(r):
    n = r.randint(1, 12)
    return f"{n}\n{' '.join(str(r.randint(0, r.choice([5, 30]))) for _ in range(n))}"


def _tv2(t):
    n, *a = so(t)
    return sum(sorted(a[:i])[(i - 1) // 2] for i in range(1, n + 1))


bai('tp06-e', 5, 'Hai hàng đợi ưu tiên', '''
Ban giám khảo chấm lần lượt N bài thi, bài thứ i được A_i điểm. Sau mỗi bài được chấm, máy tính tìm điểm trung vị của những bài đã chấm: sắp các điểm tăng dần, nếu số bài là số lẻ thì lấy điểm đứng chính giữa, nếu số bài là số chẵn thì lấy điểm nhỏ hơn trong hai điểm đứng giữa.
Hãy tính tổng của N điểm trung vị tìm được.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: tổng các điểm trung vị.
Giới hạn: 1 ≤ N ≤ 10^5, 0 ≤ A_i ≤ 10^6.
''', '''
import heapq

with open('BAI5.INP') as f:
    n = int(f.readline())
    a = list(map(int, f.readline().split()))
# nua_nho giữ nửa điểm nhỏ, lưu số đối để lấy nhanh điểm lớn nhất. nua_lon giữ nửa điểm lớn.
nua_nho = []
nua_lon = []
tong = 0
for x in a:
    if nua_nho and x > -nua_nho[0]:
        heapq.heappush(nua_lon, x)
    else:
        heapq.heappush(nua_nho, -x)
    # Giữ cho nửa nhỏ có số bài bằng hoặc hơn nửa lớn đúng một bài
    if len(nua_nho) > len(nua_lon) + 1:
        heapq.heappush(nua_lon, -heapq.heappop(nua_nho))
    elif len(nua_nho) < len(nua_lon):
        heapq.heappush(nua_nho, -heapq.heappop(nua_lon))
    tong -= nua_nho[0]
with open('BAI5.OUT', 'w') as f:
    print(tong, file=f)
''', '''
Sắp xếp lại từ đầu sau mỗi bài thì đúng nhưng quá chậm khi N lớn.
Chỉ cần biết điểm đứng giữa. Hãy chia các điểm thành hai nửa: nửa nhỏ và nửa lớn. Trung vị luôn là điểm lớn nhất của nửa nhỏ.
Dùng hai hàng đợi ưu tiên: một cái lấy nhanh điểm lớn nhất của nửa nhỏ, một cái lấy nhanh điểm nhỏ nhất của nửa lớn. Thêm điểm mới vào đúng nửa, rồi chuyển một điểm sang nửa kia nếu hai nửa lệch nhau. heapq chỉ lấy được số nhỏ nhất nên nửa nhỏ lưu số đối.
''', ['5\n7 3 9 5 5', '4\n1 2 3 4'], _tv, _tv2, tep='BAI5',
    an=[('1\n0', 'Chỉ có một bài thi.'), ('6\n9 8 7 6 5 4', 'Điểm giảm dần.')],
    lon=[(['1000\n', R(3, 1000, 0, 100)], 'N = 1000.'), (['100000\n', R(4, 99999, 0, 1000000), ' 1000000'], 'Sắp xếp lại sau mỗi bài sẽ quá giờ.'),
         (['100000\n', A(100000, 500000, -5)], 'Điểm giảm dần.')],
    phan=(40, 'N ≤ 1000', lambda t: so(t)[0] <= 1000))
