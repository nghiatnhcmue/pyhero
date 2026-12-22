export interface BenchmarkPreset {
  id: string;
  title: string;
  desc: string;
  stdin: string;
  labelA: string;
  codeA: string;
  labelB: string;
  codeB: string;
}

export const BENCHMARK_PRESETS: BenchmarkPreset[] = [
  {
    id: 'bench-two-sum',
    title: 'Đếm cặp tổng K: O(n²) vs Hash Set O(n)',
    desc: 'Thấy rõ sức mạnh của set/dict khi n = 2000.',
    stdin: '2000 1500\n' + Array.from({ length: 2000 }, (_, i) => (i * 37) % 1000).join(' '),
    labelA: 'Cách A — Hai vòng lặp O(n²)',
    codeA: `d = list(map(int, input().split()))
n, k = d[0], d[1]
a = list(map(int, input().split()))
dem = 0
for i in range(n):
    for j in range(i + 1, n):
        if a[i] + a[j] == k:
            dem += 1
print(dem)`,
    labelB: 'Cách B — Dùng Counter O(n)',
    codeB: `from collections import Counter
d = list(map(int, input().split()))
n, k = d[0], d[1]
a = list(map(int, input().split()))
cnt = Counter()
dem = 0
for x in a:
    dem += cnt[k - x]
    cnt[x] += 1
print(dem)`,
  },
  {
    id: 'bench-prefix',
    title: 'Tổng đoạn [l, r]: Cộng trực tiếp vs Prefix Sum',
    desc: '500 truy vấn trên mảng 3000 phần tử.',
    stdin:
      '3000 500\n' +
      Array.from({ length: 3000 }, (_, i) => (i % 100) + 1).join(' ') +
      '\n' +
      Array.from({ length: 500 }, (_, i) => `${i % 500} ${2500 + (i % 499)}`).join('\n'),
    labelA: 'Cách A — sum(a[l:r+1]) mỗi lần',
    codeA: `n, q = map(int, input().split())
a = list(map(int, input().split()))
tong = 0
for _ in range(q):
    l, r = map(int, input().split())
    tong += sum(a[l:r + 1])
print(tong)`,
    labelB: 'Cách B — Mảng cộng dồn O(n + q)',
    codeB: `n, q = map(int, input().split())
a = list(map(int, input().split()))
pref = [0] * (n + 1)
for i, v in enumerate(a):
    pref[i + 1] = pref[i] + v
tong = 0
for _ in range(q):
    l, r = map(int, input().split())
    tong += pref[r + 1] - pref[l]
print(tong)`,
  },
  {
    id: 'bench-prime',
    title: 'Đếm số nguyên tố: O(n√n) vs Sàng Eratosthenes',
    desc: 'Tìm số lượng số nguyên tố từ 2 đến 8000.',
    stdin: '8000',
    labelA: 'Cách A — Thử chia đến √x',
    codeA: `n = int(input())
dem = 0
for x in range(2, n + 1):
    ok = True
    i = 2
    while i * i <= x:
        if x % i == 0:
            ok = False
            break
        i += 1
    if ok:
        dem += 1
print(dem)`,
    labelB: 'Cách B — Sàng Eratosthenes',
    codeB: `n = int(input())
snt = [True] * (n + 1)
snt[0] = snt[1] = False
i = 2
while i * i <= n:
    if snt[i]:
        snt[i*i : n+1 : i] = [False] * ((n - i*i) // i + 1)
    i += 1
print(sum(snt))`,
  },
];
