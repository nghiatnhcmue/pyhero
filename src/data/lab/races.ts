import type { LabRace } from './types.ts';

/** So số việc các thuật toán phải làm khi dữ liệu lớn dần. Số đếm lấy từ lần chạy thật, không viết sẵn. */
export const LAB_RACES: LabRace[] = [
  {
    id: 'search',
    unit: 13,
    title: 'Tìm một số trong dãy',
    measure: 'Số lần xem một phần tử',
    about: 'Dãy đã xếp tăng dần, số cần tìm lớn hơn mọi số trong dãy.',
    size: 'số phần tử của dãy',
    sizes: [5, 10, 20, 30, 40, 50, 100, 200, 300, 400, 500, 600, 800, 1000],
    zooms: [50, 500, 1000],
    runners: [
      { name: 'Tuần tự', algorithm: 'linear' },
      { name: 'Nhị phân', algorithm: 'binary' },
    ],
    code: `def tuan_tu(a, x):
    dem = 0
    for so in a:
        dem += 1
        if so == x:
            break
    return dem

def nhi_phan(a, x):
    dem = 0
    trai, phai = 0, len(a) - 1
    while trai <= phai:
        dem += 1
        giua = (trai + phai) // 2
        if a[giua] == x:
            break
        if a[giua] < x:
            trai = giua + 1
        else:
            phai = giua - 1
    return dem

for n in map(int, input().split()):
    a = list(range(n))
    print(n, tuan_tu(a, n), nhi_phan(a, n))`,
    learn: 'Dãy dài gấp đôi thì tìm tuần tự phải xem gấp đôi, còn tìm nhị phân chỉ xem thêm đúng một lần. Đổi lại, dãy phải được sắp xếp trước.',
  },
  {
    id: 'sort',
    unit: 13,
    title: 'Sắp xếp dãy số',
    measure: 'Số lần so sánh hai số',
    about: 'Dãy số ngẫu nhiên, ba bên cùng nhận một dãy như nhau.',
    size: 'số phần tử của dãy',
    sizes: [2, 5, 10, 15, 20, 30, 40, 50, 75, 100, 125, 150, 175, 200],
    zooms: [20, 50, 200],
    runners: [
      { name: 'Nổi bọt', algorithm: 'bubble' },
      { name: 'Chèn', algorithm: 'insertion' },
      { name: 'Trộn', algorithm: 'merge' },
    ],
    code: `import random

def noi_bot(a):
    dem = 0
    n = len(a)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            dem += 1
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return dem

def chen(a):
    dem = 0
    for i in range(1, len(a)):
        so = a[i]
        j = i - 1
        while j >= 0:
            dem += 1
            if a[j] <= so:
                break
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = so
    return dem

def tron(a):
    if len(a) <= 1:
        return a, 0
    giua = len(a) // 2
    trai, d1 = tron(a[:giua])
    phai, d2 = tron(a[giua:])
    kq = []
    dem = d1 + d2
    i = j = 0
    while i < len(trai) and j < len(phai):
        dem += 1
        if trai[i] <= phai[j]:
            kq.append(trai[i])
            i += 1
        else:
            kq.append(phai[j])
            j += 1
    return kq + trai[i:] + phai[j:], dem

random.seed(2026)
for n in map(int, input().split()):
    a = [random.randint(1, 1000) for _ in range(n)]
    print(n, noi_bot(a[:]), chen(a[:]), tron(a)[1])`,
    learn: 'n gấp đôi thì nổi bọt và chèn phải so sánh gấp khoảng bốn lần, còn trộn chỉ hơn gấp đôi một chút. Dãy ngắn thì ba cách gần như nhau.',
  },
  {
    id: 'pairs',
    unit: 14,
    title: 'Tìm cặp có tổng bằng x',
    measure: 'Số cặp phải thử',
    about: 'Dãy đã xếp tăng dần và không có cặp nào có tổng bằng x.',
    size: 'số phần tử của dãy',
    sizes: [2, 5, 10, 15, 20, 30, 40, 50, 75, 100, 125, 150, 175, 200],
    zooms: [20, 50, 200],
    runners: [{ name: 'Hai vòng lặp' }, { name: 'Hai con trỏ', algorithm: 'two-pointers' }],
    code: `def hai_vong_lap(a, x):
    dem = 0
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            dem += 1
            if a[i] + a[j] == x:
                return dem
    return dem

def hai_con_tro(a, x):
    dem = 0
    i, j = 0, len(a) - 1
    while i < j:
        dem += 1
        tong = a[i] + a[j]
        if tong == x:
            break
        if tong < x:
            i += 1
        else:
            j -= 1
    return dem

for n in map(int, input().split()):
    a = [2 * k for k in range(n)]  # toàn số chẵn, tổng không thể lẻ
    print(n, hai_vong_lap(a, 2 * n + 1), hai_con_tro(a, 2 * n + 1))`,
    learn: 'Mỗi lần so, hai con trỏ loại hẳn một số nên nhiều nhất chỉ thử n - 1 cặp. Hai vòng lặp thử mọi cặp: 200 số đã là 19.900 cặp.',
  },
  {
    id: 'prime',
    unit: 14,
    title: 'Kiểm tra số nguyên tố',
    measure: 'Số phép chia',
    about: 'Mỗi n đem thử đều là số nguyên tố, trường hợp phải chia nhiều nhất.',
    size: 'số cần kiểm tra',
    sizes: [11, 23, 47, 97, 199, 293, 397, 499, 599, 701, 797, 907, 997],
    zooms: [100, 500, 1000],
    runners: [{ name: 'Chia tới n - 1' }, { name: 'Chia tới căn bậc hai của n' }],
    code: `def toi_n(n):
    dem = 0
    for i in range(2, n):
        dem += 1
        if n % i == 0:
            break
    return dem

def toi_can(n):
    dem = 0
    i = 2
    while i * i <= n:
        dem += 1
        if n % i == 0:
            break
        i += 1
    return dem

for n in map(int, input().split()):
    print(n, toi_n(n), toi_can(n))`,
    learn: 'Nếu n chia hết cho một số lớn hơn căn bậc hai của nó thì cũng chia hết cho một số nhỏ hơn, nên chỉ cần thử tới căn bậc hai.',
  },
  {
    id: 'fib',
    unit: 17,
    title: 'Tính số Fibonacci thứ n',
    measure: 'Số lần gọi hàm',
    about: 'Hai hàm đệ quy cùng công thức, một hàm ghi nhớ kết quả đã tính.',
    size: 'số thứ tự cần tính',
    sizes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    zooms: [8, 12, 20],
    runners: [{ name: 'Đệ quy thường', algorithm: 'fib' }, { name: 'Có ghi nhớ' }],
    code: `def thuong(n):
    global dem
    dem += 1
    if n < 2:
        return n
    return thuong(n - 1) + thuong(n - 2)

def ghi_nho(n, nho):
    global dem
    dem += 1
    if n < 2:
        return n
    if n not in nho:
        nho[n] = ghi_nho(n - 1, nho) + ghi_nho(n - 2, nho)
    return nho[n]

for n in map(int, input().split()):
    dem = 0
    thuong(n)
    so_1 = dem
    dem = 0
    ghi_nho(n, {})
    print(n, so_1, dem)`,
    learn: 'Đệ quy thường tính lại cùng một giá trị rất nhiều lần nên số lần gọi tăng vọt. Ghi nhớ kết quả thì mỗi giá trị chỉ tính một lần.',
  },
];
