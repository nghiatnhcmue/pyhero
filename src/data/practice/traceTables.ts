import type { UNIT_IDS } from '../curriculum/unitIds.ts';

/** Bảng theo dõi biến: người học điền giá trị của các biến sau từng dòng chạy */
export interface TraceTable {
  id: string;
  unitId: (typeof UNIT_IDS)[number];
  title: string;
  /** Đoạn code dùng để làm gì, hoặc cần để ý điều gì */
  note: string;
  code: string;
  /** Các cột của bảng. "return" là giá trị hàm trả về. */
  watch: string[];
  /** Mỗi lần một trong các dòng này chạy xong thì bảng có thêm một hàng */
  at: number[];
}

/** Giá trị đúng trong bảng lấy từ vết chạy thật (npm run build-traces), không gõ tay. */
export const TRACE_TABLES: TraceTable[] = [
  {
    id: 't1-1',
    unitId: 'unit-1',
    title: 'Gán lại giá trị',
    note: 'Mỗi phép gán tính vế phải trước, rồi mới cất vào biến bên trái.',
    code: `a = 5
b = a + 2
a = b * 2
b = a - b`,
    watch: ['a', 'b'],
    at: [1, 2, 3, 4],
  },
  {
    id: 't1-2',
    unitId: 'unit-1',
    title: 'Đổi chỗ hai biến',
    note: 'Biến tam giữ hộ giá trị cũ của x.',
    code: `x = 3
y = 8
tam = x
x = y
y = tam`,
    watch: ['x', 'y', 'tam'],
    at: [1, 2, 3, 4, 5],
  },
  {
    id: 't2-1',
    unitId: 'unit-2',
    title: 'Đổi giây ra giờ, phút, giây',
    note: '// lấy phần nguyên của phép chia, % lấy phần dư.',
    code: `giay = 7384
gio = giay // 3600
giay = giay % 3600
phut = giay // 60
giay = giay % 60`,
    watch: ['giay', 'gio', 'phut'],
    at: [1, 2, 3, 4, 5],
  },
  {
    id: 't2-2',
    unitId: 'unit-2',
    title: 'Số nguyên hay số thực?',
    note: 'Phép / luôn cho số thực. Số thực in ra luôn có dấu chấm.',
    code: `a = 7
b = a / 2
c = a // 2
d = a % 2
a = c * 2.0`,
    watch: ['a', 'b', 'c', 'd'],
    at: [1, 2, 3, 4, 5],
  },
  {
    id: 't3-1',
    unitId: 'unit-3',
    title: 'Nhánh nào chạy?',
    note: 'Dòng không chạy thì không có hàng trong bảng.',
    code: `diem = 7
thuong = 0
if diem >= 8:
    thuong = 50
elif diem >= 6:
    thuong = 20
    diem = diem + 1
if diem >= 8:
    thuong = thuong + 10`,
    watch: ['diem', 'thuong'],
    at: [1, 2, 4, 6, 7, 9],
  },
  {
    id: 't3-2',
    unitId: 'unit-3',
    title: 'Số lớn nhất trong ba số',
    note: 'Dòng if cũng có một hàng, dù nó chỉ so sánh chứ không gán gì.',
    code: `a, b, c = 4, 9, 6
lon = a
if b > lon:
    lon = b
if c > lon:
    lon = c
con_lai = a + b + c - lon`,
    watch: ['lon', 'con_lai'],
    at: [2, 3, 4, 5, 6, 7],
  },
  {
    id: 't4-1',
    unitId: 'unit-4',
    title: 'Cộng dồn trong vòng lặp',
    note: 'Biến tong giữ kết quả của các lượt trước.',
    code: `tong = 0
for i in range(1, 6):
    tong = tong + i`,
    watch: ['i', 'tong'],
    at: [3],
  },
  {
    id: 't4-2',
    unitId: 'unit-4',
    title: 'Đếm lùi với bước nhảy',
    note: 'range(10, 1, -3) bắt đầu từ 10, mỗi lần bớt 3 và dừng trước 1.',
    code: `tich = 1
dem = 0
for k in range(10, 1, -3):
    dem = dem + 1
    tich = tich * k`,
    watch: ['k', 'dem', 'tich'],
    at: [5],
  },
  {
    id: 't5-1',
    unitId: 'unit-5',
    title: 'Tách từng chữ số',
    note: 'n % 10 là chữ số cuối, n // 10 bỏ chữ số cuối đi.',
    code: `n = 4725
tong = 0
while n > 0:
    chu_so = n % 10
    tong = tong + chu_so
    n = n // 10`,
    watch: ['chu_so', 'tong', 'n'],
    at: [6],
  },
  {
    id: 't5-2',
    unitId: 'unit-5',
    title: 'Thuật toán Euclid',
    note: 'Khi b về 0 thì a là ước chung lớn nhất.',
    code: `a, b = 84, 30
while b != 0:
    r = a % b
    a = b
    b = r`,
    watch: ['a', 'b', 'r'],
    at: [1, 5],
  },
  {
    id: 't6-1',
    unitId: 'unit-6',
    title: 'Thêm và bớt phần tử',
    note: 'Viết cả danh sách, ví dụ [1, 2, 3].',
    code: `a = [4, 7, 1]
a.append(9)
x = a.pop(0)
a.insert(1, x)
a.remove(9)
a[0] = a[-1] + 5`,
    watch: ['a', 'x'],
    at: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 't6-2',
    unitId: 'unit-6',
    title: 'Lọc số chẵn',
    note: 'Lượt nào x lẻ thì danh sách giữ nguyên.',
    code: `a = [5, 8, 3, 6, 2]
chan = []
for x in a:
    if x % 2 == 0:
        chan.append(x)
    so_luong = len(chan)`,
    watch: ['x', 'chan', 'so_luong'],
    at: [6],
  },
  {
    id: 't7-1',
    unitId: 'unit-7',
    title: 'Đảo ngược một xâu',
    note: 'Chữ mới được ghép vào phía trước.',
    code: `s = 'python'
kq = ''
for c in s:
    kq = c + kq`,
    watch: ['c', 'kq'],
    at: [4],
  },
  {
    id: 't7-2',
    unitId: 'unit-7',
    title: 'Đổi dấu cách thành gạch dưới',
    note: 'upper() đổi chữ thường thành chữ hoa.',
    code: `s = 'ha noi'
dem = 0
viet = ''
for c in s:
    if c == ' ':
        dem += 1
        viet += '_'
    else:
        viet += c.upper()`,
    watch: ['dem', 'viet'],
    at: [7, 9],
  },
  {
    id: 't8-1',
    unitId: 'unit-8',
    title: 'x ở trong hàm và x ở ngoài',
    note: 'Hàng nào ghi "trong gap_doi" thì hỏi x của riêng hàm đó.',
    code: `def gap_doi(x):
    x = x * 2
    return x

x = 5
y = gap_doi(x)
x = gap_doi(y + 1)`,
    watch: ['x', 'y'],
    at: [2, 5, 6, 7],
  },
  {
    id: 't8-2',
    unitId: 'unit-8',
    title: 'Hàm trả về gì?',
    note: 'Kết quả lần gọi trước trở thành tham số của lần gọi sau.',
    code: `def lon_hon(a, b):
    if a > b:
        return a
    return b

m = lon_hon(4, 9)
m = lon_hon(m, 7)
m = lon_hon(m - 3, m)`,
    watch: ['a', 'b', 'return'],
    at: [3, 4],
  },
  {
    id: 't9-1',
    unitId: 'unit-9',
    title: 'Làm tròn xuống, làm tròn lên',
    note: 'floor và ceil cho số nguyên, sqrt luôn cho số thực.',
    code: `import math

x = 17 / 4
a = math.floor(x)
b = math.ceil(x)
d = math.sqrt(a * 4)`,
    watch: ['x', 'a', 'b', 'd'],
    at: [3, 4, 5, 6],
  },
  {
    id: 't9-2',
    unitId: 'unit-9',
    title: 'Ước chung của nhiều số',
    note: 'gcd(0, x) bằng chính x, nên bắt đầu từ 0.',
    code: `import math

a = [24, 36, 60, 32]
uoc = 0
for x in a:
    uoc = math.gcd(uoc, x)`,
    watch: ['x', 'uoc'],
    at: [6],
  },
  {
    id: 't10-1',
    unitId: 'unit-10',
    title: 'Trung bình của 6, 8, 9 sao lại là 3?',
    note: 'Code chạy được nhưng sai kết quả. Theo dõi biến tong để tìm dòng sai.',
    code: `a = [6, 8, 9]
tong = 0
for x in a:
    tong = x
tb = tong / len(a)`,
    watch: ['x', 'tong', 'tb'],
    at: [4, 5],
  },
  {
    id: 't10-2',
    unitId: 'unit-10',
    title: 'Giai thừa của 5 sao lại ra 24?',
    note: 'Đúng ra phải là 120. Đếm xem vòng lặp chạy mấy lượt.',
    code: `n = 5
tich = 1
for i in range(1, n):
    tich = tich * i`,
    watch: ['i', 'tich'],
    at: [4],
  },
  {
    id: 't11-1',
    unitId: 'unit-11',
    title: 'Đếm chữ cái bằng từ điển',
    note: "Viết cả từ điển, ví dụ {'x': 1, 'y': 2}.",
    code: `dem = {}
for c in 'anna':
    dem[c] = dem.get(c, 0) + 1`,
    watch: ['c', 'dem'],
    at: [3],
  },
  {
    id: 't11-2',
    unitId: 'unit-11',
    title: 'Tìm số bị lặp bằng tập hợp',
    note: 'Tập hợp không giữ phần tử trùng. Viết dạng {1, 2}, thứ tự nào cũng được.',
    code: `da_gap = set()
trung = 0
for x in [3, 5, 3, 8, 5]:
    if x in da_gap:
        trung += 1
    da_gap.add(x)`,
    watch: ['x', 'trung', 'da_gap'],
    at: [6],
  },
  {
    id: 't12-1',
    unitId: 'unit-12',
    title: 'Tổng từng hàng của bảng',
    note: 's trở về 0 mỗi khi sang hàng mới.',
    code: `bang = [[1, 2], [4, 5]]
tong = []
for hang in bang:
    s = 0
    for x in hang:
        s += x
    tong.append(s)`,
    watch: ['x', 's', 'tong'],
    at: [6, 7],
  },
  {
    id: 't12-2',
    unitId: 'unit-12',
    title: 'Hai đường chéo của bảng',
    note: 'a[i][i] nằm trên đường chéo chính, a[i][2 - i] nằm trên đường chéo phụ.',
    code: `a = [[2, 7, 1], [4, 5, 8], [3, 6, 9]]
chinh = 0
for i in range(3):
    phu = a[i][2 - i]
    chinh = chinh + a[i][i]`,
    watch: ['i', 'phu', 'chinh'],
    at: [5],
  },
  {
    id: 't13-1',
    unitId: 'unit-13',
    title: 'Tìm kiếm nhị phân',
    note: 'Mỗi lượt bỏ đi một nửa đoạn đang tìm.',
    code: `a = [2, 5, 8, 11, 14, 19, 23]
x = 14
trai, phai = 0, 6
while trai <= phai:
    giua = (trai + phai) // 2
    if a[giua] < x:
        trai = giua + 1
    elif a[giua] > x:
        phai = giua - 1
    else:
        break`,
    watch: ['trai', 'phai', 'giua'],
    at: [5],
  },
  {
    id: 't13-2',
    unitId: 'unit-13',
    title: 'Sắp xếp chọn',
    note: 'm là vị trí của số nhỏ nhất trong phần chưa sắp xếp.',
    code: `a = [5, 2, 8, 1]
for i in range(3):
    m = i
    for j in range(i + 1, 4):
        if a[j] < a[m]:
            m = j
    a[i], a[m] = a[m], a[i]`,
    watch: ['i', 'm', 'a'],
    at: [7],
  },
  {
    id: 't14-1',
    unitId: 'unit-14',
    title: 'Mảng cộng dồn',
    note: 'p[k] là tổng của k số đầu tiên.',
    code: `a = [3, 1, 4, 2]
p = [0]
for x in a:
    p.append(p[-1] + x)
tong = p[4] - p[1]`,
    watch: ['x', 'p', 'tong'],
    at: [4, 5],
  },
  {
    id: 't14-2',
    unitId: 'unit-14',
    title: 'Hai con trỏ tìm cặp có tổng 11',
    note: 'Tổng còn nhỏ thì dời i sang phải, tổng quá lớn thì dời j sang trái.',
    code: `a = [1, 3, 4, 7, 9]
i, j = 0, 4
while a[i] + a[j] != 11:
    if a[i] + a[j] < 11:
        i += 1
    else:
        j -= 1
    tong = a[i] + a[j]`,
    watch: ['i', 'j', 'tong'],
    at: [2, 8],
  },
  {
    id: 't15-1',
    unitId: 'unit-15',
    title: 'Giai thừa bằng đệ quy',
    note: 'Lần gọi sau cùng xong trước, nên hàng đầu tiên là n = 0.',
    code: `def gt(n):
    if n == 0:
        return 1
    return n * gt(n - 1)

kq = gt(4)`,
    watch: ['n', 'return'],
    at: [3, 4],
  },
  {
    id: 't15-2',
    unitId: 'unit-15',
    title: 'Lũy thừa nhanh',
    note: 'Tính 2 mũ 10 mà chỉ cần vài lần gọi hàm.',
    code: `def mu(a, n):
    if n == 0:
        return 1
    nua = mu(a, n // 2)
    if n % 2 == 0:
        return nua * nua
    return nua * nua * a

kq = mu(2, 10)`,
    watch: ['n', 'nua', 'return'],
    at: [3, 6, 7],
  },
  {
    id: 't16-1',
    unitId: 'unit-16',
    title: 'Ghép cặp dấu ngoặc bằng ngăn xếp',
    note: 'Ngăn xếp giữ vị trí của các dấu mở chưa có dấu đóng.',
    code: `s = '(()())'
ngan = []
for i in range(6):
    if s[i] == '(':
        ngan.append(i)
    else:
        mo = ngan.pop()`,
    watch: ['i', 'ngan', 'mo'],
    at: [5, 7],
  },
  {
    id: 't16-2',
    unitId: 'unit-16',
    title: 'Duyệt đồ thị theo chiều rộng',
    note: 'Lấy đỉnh ở đầu hàng đợi, thêm các đỉnh kề chưa thăm vào cuối.',
    code: `ke = {1: [2, 3], 2: [4], 3: [4], 4: []}
hang = [1]
tham = [1]
while hang:
    u = hang.pop(0)
    for v in ke[u]:
        if v not in tham:
            tham.append(v)
            hang.append(v)
    con_cho = len(hang)`,
    watch: ['u', 'hang', 'tham'],
    at: [10],
  },
  {
    id: 't17-1',
    unitId: 'unit-17',
    title: 'Đổi tiền theo cách tham lam',
    note: 'Luôn dùng tờ lớn nhất còn vừa.',
    code: `tien = 88
to = 0
for menh_gia in [50, 20, 10, 5, 1]:
    so = tien // menh_gia
    tien = tien - so * menh_gia
    to = to + so`,
    watch: ['menh_gia', 'so', 'tien', 'to'],
    at: [6],
  },
  {
    id: 't17-2',
    unitId: 'unit-17',
    title: 'Đoạn con có tổng lớn nhất',
    note: 'hien là tổng lớn nhất của đoạn kết thúc tại x, tot là kỷ lục tới lúc này.',
    code: `a = [4, -6, 3, 2, -1, 5]
tot = a[0]
hien = a[0]
for x in a[1:]:
    hien = max(x, hien + x)
    tot = max(tot, hien)`,
    watch: ['x', 'hien', 'tot'],
    at: [6],
  },
  {
    id: 't18-1',
    unitId: 'unit-18',
    title: 'Từng hàng của tam giác Pascal',
    note: 'Mỗi số bằng tổng hai số đứng cạnh nhau ở hàng trên.',
    code: `hang = [1]
for i in range(4):
    moi = [1]
    for j in range(len(hang) - 1):
        moi.append(hang[j] + hang[j + 1])
    hang = moi + [1]`,
    watch: ['i', 'hang'],
    at: [6],
  },
  {
    id: 't18-2',
    unitId: 'unit-18',
    title: 'Nhân tới đâu lấy dư tới đó',
    note: 'Phép * và % làm từ trái sang phải.',
    code: `m = 7
kq = 1
for i in range(1, 7):
    kq = kq * i % m`,
    watch: ['i', 'kq'],
    at: [4],
  },
  {
    id: 't19-1',
    unitId: 'unit-19',
    title: 'Diện tích đa giác từ tọa độ',
    note: 'j là đỉnh đứng ngay sau i, đỉnh cuối thì nối về đỉnh 0.',
    code: `x = [0, 4, 4, 0]
y = [0, 0, 3, 3]
s = 0
for i in range(4):
    j = (i + 1) % 4
    s += x[i] * y[j] - x[j] * y[i]
dien_tich = abs(s) / 2`,
    watch: ['j', 's', 'dien_tich'],
    at: [6, 7],
  },
  {
    id: 't19-2',
    unitId: 'unit-19',
    title: 'Khoảng trải rộng của các điểm',
    note: 'trai và phai là hoành độ nhỏ nhất và lớn nhất đã gặp.',
    code: `trai, phai = 99, -99
for x, y in [(3, 1), (-2, 4), (5, 0), (1, 1)]:
    trai = min(trai, x)
    phai = max(phai, x)
    rong = phai - trai`,
    watch: ['trai', 'phai', 'rong'],
    at: [5],
  },
  {
    id: 't20-1',
    unitId: 'unit-20',
    title: 'Cập nhật khoảng cách ngắn nhất',
    note: 'd[v] là đường ngắn nhất từ đỉnh 0 tới v đã biết, 99 là chưa tới được.',
    code: `d = [0, 99, 99, 99]
canh = [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 5)]
for u, v, w in canh:
    if d[u] + w < d[v]:
        d[v] = d[u] + w`,
    watch: ['u', 'v', 'd'],
    at: [5],
  },
  {
    id: 't20-2',
    unitId: 'unit-20',
    title: 'Hàng đợi ưu tiên luôn đưa số nhỏ nhất',
    note: 'h[0] luôn là số nhỏ nhất, heappop lấy nó ra.',
    code: `import heapq

h = []
for x in [5, 2, 8, 1]:
    heapq.heappush(h, x)
    dau = h[0]
lay = heapq.heappop(h)
dau = h[0]`,
    watch: ['x', 'dau', 'lay'],
    at: [6, 7, 8],
  },
  {
    id: 't21-1',
    unitId: 'unit-21',
    title: 'Dãy con chung dài nhất',
    note: 'hang[j] là độ dài dãy con chung của phần đã đọc trong a và j chữ đầu của b.',
    code: `a = 'cat'
b = 'cart'
truoc = [0] * 5
for x in a:
    hang = [0]
    for j in range(4):
        if x == b[j]:
            hang.append(truoc[j] + 1)
        else:
            hang.append(max(hang[j], truoc[j + 1]))
    truoc = hang`,
    watch: ['x', 'hang'],
    at: [11],
  },
  {
    id: 't21-2',
    unitId: 'unit-21',
    title: 'Có bao nhiêu cách trả 5 đồng?',
    note: 'cach[s] là số cách tạo ra số tiền s từ các loại xu đã xét.',
    code: `cach = [1, 0, 0, 0, 0, 0]
for xu in [1, 2, 5]:
    for s in range(xu, 6):
        cach[s] += cach[s - xu]
    tong = cach[5]`,
    watch: ['xu', 'cach', 'tong'],
    at: [5],
  },
  {
    id: 't22-1',
    unitId: 'unit-22',
    title: 'Ngăn xếp luôn giảm dần',
    note: 'Số nào nhỏ hơn hoặc bằng x thì bị lấy ra trước khi thêm x.',
    code: `a = [5, 3, 4, 6]
ngan = []
for x in a:
    while ngan and ngan[-1] <= x:
        ngan.pop()
    ngan.append(x)`,
    watch: ['x', 'ngan'],
    at: [6],
  },
  {
    id: 't22-2',
    unitId: 'unit-22',
    title: 'Gộp các nhóm rời nhau',
    note: 'goc(u) đi ngược lên tới đỉnh đứng đầu nhóm chứa u.',
    code: `cha = [0, 1, 2, 3]

def goc(u):
    while cha[u] != u:
        u = cha[u]
    return u

for a, b in [(0, 1), (2, 3), (1, 3)]:
    x, y = goc(a), goc(b)
    cha[y] = x`,
    watch: ['x', 'y', 'cha'],
    at: [10],
  },
  {
    id: 't23-1',
    unitId: 'unit-23',
    title: 'Đọc từng dòng dữ liệu',
    note: 'Các phần tử của dong giống như các dòng đọc được từ tệp.',
    code: `dong = ['3', '4 7 2', '5 1', '8 0 6']
n = int(dong[0])
tong = 0
for i in range(1, n + 1):
    so = list(map(int, dong[i].split()))
    tong += max(so)`,
    watch: ['i', 'so', 'tong'],
    at: [6],
  },
  {
    id: 't23-2',
    unitId: 'unit-23',
    title: 'Ghép kết quả trước khi ghi tệp',
    note: "' '.join(kq) nối các phần tử, giữa hai phần tử có một dấu cách.",
    code: `kq = []
for x in [12, 7, 30]:
    if x % 2 == 0:
        kq.append('CO')
    else:
        kq.append('KHONG')
    noi_dung = ' '.join(kq)`,
    watch: ['x', 'noi_dung'],
    at: [7],
  },
];
