export type PlaygroundSampleCategory = 'Cơ bản' | 'Cấu trúc dữ liệu' | 'Thuật toán' | 'Tệp & Đề thi';

export interface PlaygroundSample {
  id: string;
  unitLabel: string;
  unitNumber: number;
  category: PlaygroundSampleCategory;
  title: string;
  description: string;
  stdin: string;
  /** Nếu đặt (VD: 'BAI1'), code đọc BAI1.INP và ghi BAI1.OUT */
  ioFile?: string;
  code: string;
}

export const PLAYGROUND_SAMPLES: PlaygroundSample[] = [
  {
    id: 'sample-u1',
    unitLabel: 'Unit 1',
    unitNumber: 1,
    category: 'Cơ bản',
    title: 'Thẻ chào mừng PyHero',
    description: 'Biến, lệnh print() và tham số sep.',
    stdin: '',
    code: `ten = "Bibi"
cap_do = 5
print("=== THẺ ANH HÙNG ===")
print("Tên:", ten)
print("Cấp độ:", cap_do)
print("Khẩu hiệu:", "Học", "Python", "Mỗi", "Ngày", sep=" • ")`,
  },
  {
    id: 'sample-u2',
    unitLabel: 'Unit 2',
    unitNumber: 2,
    category: 'Cơ bản',
    title: 'Đổi giây sang Giờ:Phút:Giây',
    description: 'Toán tử chia nguyên //, chia dư % và f-string.',
    stdin: '3665',
    code: `tong_giay = int(input())
gio = tong_giay // 3600
phut = (tong_giay % 3600) // 60
giay = tong_giay % 60
print(f"{tong_giay} giây = {gio}:{phut}:{giay}")`,
  },
  {
    id: 'sample-u3',
    unitLabel: 'Unit 3',
    unitNumber: 3,
    category: 'Cơ bản',
    title: 'Xếp loại học lực',
    description: 'Rẽ nhánh if - elif - else.',
    stdin: '8.2',
    code: `diem = float(input())
if diem >= 8.0:
    print("Học lực: Giỏi")
elif diem >= 6.5:
    print("Học lực: Khá")
elif diem >= 5.0:
    print("Học lực: Đạt")
else:
    print("Học lực: Chưa đạt")`,
  },
  {
    id: 'sample-u4',
    unitLabel: 'Unit 4',
    unitNumber: 4,
    category: 'Cơ bản',
    title: 'Vẽ tam giác sao & tính tổng',
    description: 'Vòng lặp for và range().',
    stdin: '',
    code: `for dong in range(1, 6):
    print("*" * dong)

tong = 0
for i in range(1, 11):
    if i % 3 == 0:
        tong += i
print("Tổng bội số của 3 (1..10):", tong)`,
  },
  {
    id: 'sample-u5',
    unitLabel: 'Unit 5',
    unitNumber: 5,
    category: 'Cơ bản',
    title: 'Tìm ƯCLN (Thuật toán Euclid)',
    description: 'Vòng lặp while rất hợp để thử Chạy từng bước!',
    stdin: '48\n18',
    code: `a = int(input())
b = int(input())
x, y = a, b
while y != 0:
    x, y = y, x % y
print(f"ƯCLN({a}, {b}) = {x}")`,
  },
  {
    id: 'sample-u6',
    unitLabel: 'Unit 6',
    unitNumber: 6,
    category: 'Cơ bản',
    title: 'Thống kê danh sách điểm',
    description: 'List comprehension, sum(), len() và max().',
    stdin: '',
    code: `diem_lop = [7.5, 8.5, 9.0, 6.0, 8.0, 9.5]
diem_gioi = [d for d in diem_lop if d >= 8.0]
print("Điểm giỏi:", diem_gioi)
print("Trung bình:", round(sum(diem_lop) / len(diem_lop), 2))
print("Cao nhất:", max(diem_lop))`,
  },
  {
    id: 'sample-u7',
    unitLabel: 'Unit 7',
    unitNumber: 7,
    category: 'Cơ bản',
    title: 'Chuẩn hóa họ tên tiếng Việt',
    description: 'split(), join() và title().',
    stdin: '  nguyễn   thị MINH  anh ',
    code: `ho_ten = input()
sach = " ".join(ho_ten.split()).title()
print("Trước:", repr(ho_ten))
print("Sau  :", sach)`,
  },
  {
    id: 'sample-u8',
    unitLabel: 'Unit 8',
    unitNumber: 8,
    category: 'Cơ bản',
    title: 'Máy tính chia an toàn try-except',
    description: 'Xử lý ngoại lệ ZeroDivisionError và ValueError.',
    stdin: '',
    code: `def chia_an_toan(a, b):
    try:
        return round(float(a) / float(b), 2)
    except ZeroDivisionError:
        return "Lỗi: Không thể chia cho 0!"
    except (ValueError, TypeError):
        return "Lỗi: Dữ liệu không phải số!"

print(chia_an_toan(10, 3))
print(chia_an_toan(10, 0))
print(chia_an_toan("abc", 2))`,
  },
  {
    id: 'sample-u9',
    unitLabel: 'Unit 9',
    unitNumber: 9,
    category: 'Cơ bản',
    title: 'Trò chơi đoán xúc xắc',
    description: 'Dùng thư viện random và math/abs.',
    stdin: '4',
    code: `import random

doan = int(input("Bạn đoán mấy (1-6)? "))
xuc_xac = random.randint(1, 6)
print("Xúc xắc ra:", xuc_xac)
if doan == xuc_xac:
    print("Đoán đúng rồi!")
else:
    print("Lệch", abs(doan - xuc_xac), "đơn vị. Chạy lại để thử tiếp nhé!")`,
  },
  {
    id: 'sample-u10',
    unitLabel: 'Unit 10',
    unitNumber: 10,
    category: 'Cơ bản',
    title: 'Dò lỗi bằng print()',
    description: 'Thử bấm Chạy từng bước để phát hiện lỗi dòng 7.',
    stdin: '',
    code: `# Cần tính trung bình của 6, 8, 10 (đúng là 8.0)
# nhưng kết quả in ra lại sai. Bạn tìm được lỗi không?
diem = [6, 8, 10]
tong = 0
for d in diem:
    tong = d
    print("d =", d, "tong =", tong)
print("Trung bình:", round(tong / len(diem), 2))`,
  },
  {
    id: 'sample-u11',
    unitLabel: 'Unit 11',
    unitNumber: 11,
    category: 'Cấu trúc dữ liệu',
    title: 'Đếm tần suất từ bằng Counter',
    description: 'Từ điển, Counter và sắp xếp theo số lần xuất hiện.',
    stdin: 'hoc python vui hoc python moi ngay hoc',
    code: `from collections import Counter

words = input().split()
dem = Counter(words)
for tu, sl in dem.most_common():
    print(f"{tu}: {sl}")`,
  },
  {
    id: 'sample-u12',
    unitLabel: 'Unit 12',
    unitNumber: 12,
    category: 'Cấu trúc dữ liệu',
    title: 'Ma trận xoắn ốc n × n',
    description: 'Tạo và in bảng hai chiều theo đường xoắn ốc.',
    stdin: '4',
    code: `n = int(input())
a = [[0] * n for _ in range(n)]
tren, duoi, trai, phai = 0, n - 1, 0, n - 1
so = 1
while so <= n * n:
    for c in range(trai, phai + 1):
        a[tren][c] = so
        so += 1
    tren += 1
    for r in range(tren, duoi + 1):
        a[r][phai] = so
        so += 1
    phai -= 1
    for c in range(phai, trai - 1, -1):
        a[duoi][c] = so
        so += 1
    duoi -= 1
    for r in range(duoi, tren - 1, -1):
        a[r][trai] = so
        so += 1
    trai += 1
for hang in a:
    print(" ".join(f"{x:2d}" for x in hang))`,
  },
  {
    id: 'sample-u13',
    unitLabel: 'Unit 13',
    unitNumber: 13,
    category: 'Thuật toán',
    title: 'Tìm kiếm nhị phân từng bước',
    description: 'Rất trực quan khi xem bằng Visual Debugger.',
    stdin: '23',
    code: `a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
x = int(input())
lo, hi = 0, len(a) - 1
kq = -1
while lo <= hi:
    mid = (lo + hi) // 2
    if a[mid] == x:
        kq = mid
        break
    if a[mid] < x:
        lo = mid + 1
    else:
        hi = mid - 1
print("Tìm thấy tại chỉ số:", kq)`,
  },
  {
    id: 'sample-u14',
    unitLabel: 'Unit 14',
    unitNumber: 14,
    category: 'Thuật toán',
    title: 'Sàng Eratosthenes & Mảng cộng dồn',
    description: 'Tìm tất cả số nguyên tố không vượt quá n.',
    stdin: '50',
    code: `n = int(input())
snt = [True] * (n + 1)
snt[0] = snt[1] = False
i = 2
while i * i <= n:
    if snt[i]:
        for j in range(i * i, n + 1, i):
            snt[j] = False
    i += 1
kq = [x for x in range(n + 1) if snt[x]]
print(f"Có {len(kq)} số nguyên tố <= {n}:")
print(kq)`,
  },
  {
    id: 'sample-u15',
    unitLabel: 'Unit 15',
    unitNumber: 15,
    category: 'Thuật toán',
    title: 'Quay lui sinh dãy ngoặc đúng',
    description: 'Xem call stack đệ quy cực rõ ở tab Từng bước!',
    stdin: '3',
    code: `n = int(input())
kq = []

def sinh(s, mo, dong):
    if len(s) == 2 * n:
        kq.append(s)
        return
    if mo < n:
        sinh(s + "(", mo + 1, dong)
    if dong < mo:
        sinh(s + ")", mo, dong + 1)

sinh("", 0, 0)
print(f"Có {len(kq)} cách:")
print("\\n".join(kq))`,
  },
  {
    id: 'sample-u16',
    unitLabel: 'Unit 16',
    unitNumber: 16,
    category: 'Cấu trúc dữ liệu',
    title: 'BFS tìm đường ngắn nhất trên đồ thị',
    description: 'Hàng đợi deque và truy vết đường đi.',
    stdin: '5 5\n0 1\n0 2\n1 3\n2 3\n3 4',
    code: `from collections import deque

d = list(map(int, input().split()))
n, m = d[0], d[1]
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v = map(int, input().split())
    adj[u].append(v)
    adj[v].append(u)

dist = [-1] * n
dist[0] = 0
q = deque([0])
while q:
    u = q.popleft()
    for v in adj[u]:
        if dist[v] == -1:
            dist[v] = dist[u] + 1
            q.append(v)
print("Khoảng cách từ đỉnh 0:", dist)`,
  },
  {
    id: 'sample-u17',
    unitLabel: 'Unit 17',
    unitNumber: 17,
    category: 'Thuật toán',
    title: 'Quy hoạch động đổi tiền ít tờ nhất',
    description: '1D DP tính số đồng xu nhỏ nhất cho tổng S.',
    stdin: '11',
    code: `s = int(input())
xu = [1, 3, 4]
dp = [10**9] * (s + 1)
dp[0] = 0
for tong in range(1, s + 1):
    for c in xu:
        if tong >= c and dp[tong - c] + 1 < dp[tong]:
            dp[tong] = dp[tong - c] + 1
print("Số xu ít nhất:", dp[s])`,
  },
  {
    id: 'sample-u18',
    unitLabel: 'Unit 18',
    unitNumber: 18,
    category: 'Thuật toán',
    title: 'Tổ hợp nCk & Tam giác Pascal',
    description: 'Tính số Catalan bằng math.comb.',
    stdin: '6',
    code: `from math import comb

n = int(input())
cat = [comb(2 * i, i) // (i + 1) for i in range(n + 1)]
print("Dãy Catalan:", cat)`,
  },
  {
    id: 'sample-u19',
    unitLabel: 'Unit 19',
    unitNumber: 19,
    category: 'Thuật toán',
    title: 'Diện tích đa giác (Shoelace)',
    description: 'Tính chính xác 2 × diện tích bằng số nguyên.',
    stdin: '4\n0 0\n4 0\n4 3\n0 3',
    code: `n = int(input())
pts = [tuple(map(int, input().split())) for _ in range(n)]
area2 = 0
for i in range(n):
    x1, y1 = pts[i]
    x2, y2 = pts[(i + 1) % n]
    area2 += x1 * y2 - x2 * y1
print("2 * diện tích =", abs(area2))
print("Diện tích =", abs(area2) / 2)`,
  },
  {
    id: 'sample-u20',
    unitLabel: 'Unit 20',
    unitNumber: 20,
    category: 'Thuật toán',
    title: 'Dijkstra với hàng đợi ưu tiên heapq',
    description: 'Đường đi ngắn nhất có trọng số không âm.',
    stdin: '4 5\n0 1 1\n0 2 4\n1 2 2\n1 3 6\n2 3 3',
    code: `import heapq

n, m = map(int, input().split())
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v, w = map(int, input().split())
    adj[u].append((v, w))

INF = 10**18
dist = [INF] * n
dist[0] = 0
pq = [(0, 0)]
while pq:
    d, u = heapq.heappop(pq)
    if d != dist[u]:
        continue
    for v, w in adj[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))
print("Khoảng cách ngắn nhất từ 0:", dist)`,
  },
  {
    id: 'sample-u21',
    unitLabel: 'Unit 21',
    unitNumber: 21,
    category: 'Thuật toán',
    title: 'Dãy con tăng dài nhất O(n log n)',
    description: 'LIS dùng bisect_left cực gọn và nhanh.',
    stdin: '10 9 2 5 3 7 101 18',
    code: `from bisect import bisect_left

a = list(map(int, input().split()))
d = []
for x in a:
    pos = bisect_left(d, x)
    if pos == len(d):
        d.append(x)
    else:
        d[pos] = x
print("Độ dài LIS:", len(d))
print("Mảng đuôi tối ưu:", d)`,
  },
  {
    id: 'sample-u22',
    unitLabel: 'Unit 22',
    unitNumber: 22,
    category: 'Cấu trúc dữ liệu',
    title: 'Cây Fenwick (BIT) & DSU nhỏ gọn',
    description: 'Cập nhật điểm và truy vấn tổng đoạn O(log n).',
    stdin: '',
    code: `a = [3, 2, -1, 6, 5, 4]
n = len(a)
bit = [0] * (n + 1)

def add(i, delta):
    while i <= n:
        bit[i] += delta
        i += i & -i

def prefix(i):
    s = 0
    while i > 0:
        s += bit[i]
        i -= i & -i
    return s

for i, v in enumerate(a, 1):
    add(i, v)
print("Tổng [1..4] =", prefix(4))
print("Tổng [3..6] =", prefix(6) - prefix(2))
add(3, 10)
print("Sau khi cộng 10 vào vị trí 3, tổng [3..6] =", prefix(6) - prefix(2))`,
  },
  {
    id: 'sample-u23-file',
    unitLabel: 'Unit 23',
    unitNumber: 23,
    category: 'Tệp & Đề thi',
    title: 'Đọc ghi tệp BAI1.INP → BAI1.OUT',
    description: 'Chế độ tệp ảo: tự tạo BAI1.INP và hiển thị BAI1.OUT ngay sau khi chạy!',
    ioFile: 'BAI1',
    stdin: '5 10\n3 7 -2 8 4',
    code: `with open("BAI1.INP") as f:
    data = list(map(int, f.read().split()))
n, k = data[0], data[1]
a = data[2:2 + n]

seen = set()
dem = 0
for x in a:
    if k - x in seen:
        dem += 1
    seen.add(x)

with open("BAI1.OUT", "w") as f:
    print(dem, file=f)`,
  },
  {
    id: 'sample-u23-xephang',
    unitLabel: 'Unit 23',
    unitNumber: 23,
    category: 'Tệp & Đề thi',
    title: 'XEPHANG: Tổng hợp điểm từ tệp',
    description: 'Gom nhóm dict + sắp xếp đa tiêu chí (-điểm, tên).',
    ioFile: 'XEPHANG',
    stdin: '5 2\nAn 10\nBinh 15\nAn 8\nChi 15\nBinh 3',
    code: `with open("XEPHANG.INP") as f:
    d = f.read().split()
n, k = int(d[0]), int(d[1])
tong = {}
for i in range(n):
    ma, diem = d[2 + 2 * i], int(d[3 + 2 * i])
    tong[ma] = tong.get(ma, 0) + diem

bang = sorted(tong.items(), key=lambda x: (-x[1], x[0]))[:k]
with open("XEPHANG.OUT", "w") as f:
    f.write("\\n".join(f"{ma} {diem}" for ma, diem in bang))`,
  },
];
