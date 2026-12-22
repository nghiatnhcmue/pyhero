"""Lời giải thứ hai cho bộ đề tự luyện của mục Đội tuyển (src/data/contest/originalSets.ts).

Phần lớn là vét cạn trên dữ liệu nhỏ. Mọi bài vào ra bằng tệp: hàm sinh trả về nội dung tệp INP.
"""
from collections import deque
from itertools import combinations

from registry import check, ints


def _nums(text):
    return list(map(int, text.split()))


# ===== Đề tự luyện số 1 =====
@check("dt-tl01-a", lambda r: f"{r.randint(1, r.choice([100, 10 ** 5, 10 ** 11])) * 10}\n")
def _(text):
    # Quy hoạch động đổi tiền trên phần nhỏ, phần lớn chia cho tờ 500 (500 = bội chung của mọi cách đổi)
    n = int(text) // 10
    coins = (50, 20, 10, 5, 2, 1)
    big = max(0, n // 50 - 20)
    rest = n - big * 50
    best = [0] + [10 ** 9] * rest
    for v in range(1, rest + 1):
        best[v] = min(best[v - c] + 1 for c in coins if c <= v)
    return str(big + best[rest])


def _pairs(r):
    n = r.randint(1, 12)
    k = r.randint(1, 10)
    return f"{n} {k}\n{' '.join(map(str, ints(r, n, 1, 30)))}\n"


@check("dt-tl01-b", _pairs)
def _(text):
    d = _nums(text)
    n, k, a = d[0], d[1], d[2:]
    return str(sum(1 for i, j in combinations(range(n), 2) if (a[i] + a[j]) % k == 0))


def _seg(r):
    n = r.randint(1, 12)
    return f"{n} {r.randint(1, 40)}\n{' '.join(map(str, ints(r, n, 1, 15)))}\n"


@check("dt-tl01-c", _seg)
def _(text):
    d = _nums(text)
    n, s, a = d[0], d[1], d[2:]
    return str(max([j - i for i in range(n) for j in range(i + 1, n + 1) if sum(a[i:j]) <= s], default=0))


def _grid(r, m, n, wall):
    cells = [["#" if r.random() < wall else "." for _ in range(n)] for _ in range(m)]
    return cells


def _maze(r):
    while True:
        m, n = r.randint(1, 6), r.randint(1, 6)
        if m * n >= 2:
            break
    g = _grid(r, m, n, 0.3)
    s, t = r.sample(range(m * n), 2)
    g[s // n][s % n] = "S"
    g[t // n][t % n] = "T"
    return f"{m} {n}\n" + "\n".join("".join(row) for row in g) + "\n"


@check("dt-tl01-d", _maze)
def _(text):
    # Bellman-Ford trên lưới: lặp nới khoảng cách cho tới khi không đổi
    lines = text.split("\n")
    m, n = map(int, lines[0].split())
    g = lines[1:1 + m]
    inf = 10 ** 9
    dist = [[0 if g[i][j] == "S" else inf for j in range(n)] for i in range(m)]
    changed = True
    while changed:
        changed = False
        for i in range(m):
            for j in range(n):
                if g[i][j] == "#":
                    continue
                for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                    if 0 <= a < m and 0 <= b < n and dist[a][b] + 1 < dist[i][j]:
                        dist[i][j] = dist[a][b] + 1
                        changed = True
    t = next((i, j) for i in range(m) for j in range(n) if g[i][j] == "T")
    v = dist[t[0]][t[1]]
    return str(v if v < inf else -1)


# ===== Đề tự luyện số 2 =====
@check("dt-tl02-a", lambda r: str(r.choice([r.randint(0, 10 ** 6), r.randint(0, 10 ** 30), int("9" * r.randint(1, 60))])) + "\n")
def _(text):
    def step(x):
        p = 1
        while x:
            p *= x % 10
            x //= 10
        return p

    x, cnt = int(text), 0
    while x >= 10:
        x, cnt = step(x), cnt + 1
    return str(cnt)


@check("dt-tl02-b", lambda r: "".join(r.choice("abc"[:r.randint(1, 3)] + "d") for _ in range(r.randint(1, 15))) + "\n")
def _(text):
    s = text.strip()
    return str(max(j - i for i in range(len(s)) for j in range(i + 1, len(s) + 1) if len(set(s[i:j])) <= 2))


def _meet(r):
    n = r.randint(1, 9)
    out = []
    for _ in range(n):
        s = r.randint(0, 12)
        out.append(f"{s} {s + r.randint(1, 5)}")
    return f"{n}\n" + "\n".join(out) + "\n"


@check("dt-tl02-c", _meet)
def _(text):
    d = _nums(text)
    n = d[0]
    m = [(d[1 + 2 * i], d[2 + 2 * i]) for i in range(n)]
    best = 0
    for mask in range(1 << n):
        chosen = sorted(m[i] for i in range(n) if mask >> i & 1)
        if all(chosen[i][1] <= chosen[i + 1][0] for i in range(len(chosen) - 1)):
            best = max(best, len(chosen))
    return str(best)


def _islands(r):
    m, n = r.randint(1, 7), r.randint(1, 7)
    p = r.random()
    rows = ["".join("0" if r.random() < p else str(r.randint(1, 9)) for _ in range(n)) for _ in range(m)]
    return f"{m} {n}\n" + "\n".join(rows) + "\n"


@check("dt-tl02-d", _islands)
def _(text):
    # DSU thay cho loang
    lines = text.split("\n")
    m, n = map(int, lines[0].split())
    g = lines[1:1 + m]
    par = list(range(m * n))

    def root(x):
        while par[x] != x:
            x = par[x]
        return x

    for i in range(m):
        for j in range(n):
            if g[i][j] == "0":
                continue
            for a, b in ((i + 1, j), (i, j + 1)):
                if a < m and b < n and g[a][b] != "0":
                    par[root(a * n + b)] = root(i * n + j)
    size = {}
    for i in range(m):
        for j in range(n):
            if g[i][j] != "0":
                k = root(i * n + j)
                size[k] = size.get(k, 0) + 1
    return f"{len(size)} {max(size.values(), default=0)}"


# ===== Đề tự luyện số 3 =====
@check("dt-tl03-a", lambda r: f"{r.randint(1, r.choice([200, 5000, 60000]))}\n")
def _(text):
    k = int(text)
    s, x = "", 0
    while len(s) < k:
        x += 1
        s += str(x)
    return s[k - 1]


def _parity(r):
    n = r.randint(1, 12)
    return f"{n}\n{' '.join(map(str, ints(r, n, -9, 9)))}\n"


@check("dt-tl03-b", _parity)
def _(text):
    d = _nums(text)
    a = d[1:]
    return str(sum(1 for i in range(len(a)) for j in range(i + 1, len(a) + 1) if sum(a[i:j]) % 2 == 0))


def _stairs(r):
    n = r.randint(1, 14)
    k = r.randint(1, 4)
    bad = sorted(r.sample(range(1, n), r.randint(0, min(3, n - 1)))) if n > 1 else []
    return f"{n} {k} {len(bad)}\n{' '.join(map(str, bad))}\n"


@check("dt-tl03-c", _stairs)
def _(text):
    # Đệ quy liệt kê mọi cách leo
    d = _nums(text)
    n, k, m = d[0], d[1], d[2]
    bad = set(d[3:3 + m])

    def ways(i):
        if i == n:
            return 1
        return sum(ways(i + s) for s in range(1, k + 1) if i + s <= n and i + s not in bad)

    return str(ways(0) % (10 ** 9 + 7))


def _network(r):
    n = r.randint(1, 6)
    m = r.randint(0, 8)
    edges = [f"{r.randint(1, n)} {r.randint(1, n)} {r.randint(1, 9)}" for _ in range(m)]
    return f"{n} {m}\n" + "\n".join(edges) + "\n"


@check("dt-tl03-d", _network)
def _(text):
    # Thử mọi tập N - 1 cáp, kiểm tra nối được mọi phòng
    d = _nums(text)
    n, m = d[0], d[1]
    e = [tuple(d[2 + 3 * i:5 + 3 * i]) for i in range(m)]
    if n == 1:
        return "0"
    best = None
    for pick in combinations(range(m), n - 1):
        adj = {v: [] for v in range(1, n + 1)}
        for i in pick:
            u, v, _c = e[i]
            adj[u].append(v)
            adj[v].append(u)
        seen = {1}
        q = deque([1])
        while q:
            x = q.popleft()
            for y in adj[x]:
                if y not in seen:
                    seen.add(y)
                    q.append(y)
        if len(seen) == n:
            cost = sum(e[i][2] for i in pick)
            best = cost if best is None else min(best, cost)
    return str(-1 if best is None else best)


# ===== Đề tự luyện số 4 =====
def _div(r):
    a = r.randint(1, 300)
    return f"{a} {a + r.randint(0, 300)} {r.randint(1, 30)} {r.randint(1, 30)}\n"


@check("dt-tl04-a", _div)
def _(text):
    a, b, x, y = _nums(text)
    return str(sum(1 for v in range(a, b + 1) if v % x == 0 or v % y == 0))


@check("dt-tl04-b", lambda r: "".join(r.choice("ab" if r.random() < 0.5 else "abc") * r.randint(1, 13) for _ in range(r.randint(1, 8))) + "\n")
def _(text):
    from itertools import groupby

    out = []
    for ch, grp in groupby(text.strip()):
        k = len(list(grp))
        out.append(ch + (str(k) if k > 1 else ""))
    return "".join(out)


def _garden(r):
    m, n = r.randint(1, 6), r.randint(1, 6)
    k = r.randint(1, min(m, n))
    return f"{m} {n} {k}\n" + "\n".join(" ".join(map(str, ints(r, n, -9, 9))) for _ in range(m)) + "\n"


@check("dt-tl04-c", _garden)
def _(text):
    d = _nums(text)
    m, n, k = d[0], d[1], d[2]
    a = [d[3 + i * n:3 + (i + 1) * n] for i in range(m)]
    return str(max(sum(a[x][y] for x in range(i, i + k) for y in range(j, j + k))
                   for i in range(m - k + 1) for j in range(n - k + 1)))


def _lis(r):
    n = r.randint(1, 12)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 10)))}\n"


@check("dt-tl04-d", _lis)
def _(text):
    d = _nums(text)
    a = d[1:]
    f = [1] * len(a)
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i]:
                f[i] = max(f[i], f[j] + 1)
    return str(max(f))


def _bus(r):
    n = r.randint(1, 7)
    m = r.randint(0, 10)
    edges = [f"{r.randint(1, n)} {r.randint(1, n)} {r.randint(1, 20)}" for _ in range(m)]
    return f"{n} {m}\n" + "\n".join(edges) + "\n"


@check("dt-tl04-e", _bus)
def _(text):
    # Floyd–Warshall
    d = _nums(text)
    n, m = d[0], d[1]
    inf = float("inf")
    dist = [[0 if i == j else inf for j in range(n + 1)] for i in range(n + 1)]
    for i in range(m):
        u, v, w = d[2 + 3 * i:5 + 3 * i]
        dist[u][v] = dist[v][u] = min(dist[u][v], w)
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
    return str(dist[1][n] if dist[1][n] < inf else -1)


# ===== Đề tự luyện số 5 =====
def _date(r):
    from datetime import date, timedelta

    out = []
    for _ in range(r.randint(1, 6)):
        x = date(1, 1, 1) + timedelta(days=r.randint(0, 3652000))
        if r.random() < 0.4:  # cuối tháng
            x = date(x.year, x.month + 1, 1) - timedelta(days=1) if x.month < 12 else date(x.year, 12, 31)
        if r.random() < 0.2:
            x = date(r.choice([1900, 2000, 2023, 2024, 2100, 2400]), 2, r.choice([27, 28]))
        out.append(f"{x.day} {x.month} {x.year}")
    return f"{len(out)}\n" + "\n".join(out) + "\n"


@check("dt-tl05-a", _date)
def _(text):
    from datetime import date, timedelta

    rows = text.strip().split("\n")[1:]
    res = []
    for row in rows:
        d, m, y = map(int, row.split())
        x = date(y, m, d) + timedelta(days=1)
        res.append(f"{x.day} {x.month} {x.year}")
    return "\n".join(res)


@check("dt-tl05-b", lambda r: f"{r.choice([r.randint(2, 5000), 2 ** r.randint(1, 30), r.randint(2, 100) ** r.randint(1, 4)])}\n")
def _(text):
    n = int(text)
    parts = []
    for p in range(2, n + 1):
        if n == 1:
            break
        k = 0
        while n % p == 0:
            n //= p
            k += 1
        if k:
            parts.append(f"{p}^{k}" if k > 1 else str(p))
    return " * ".join(parts)


def _rank(r):
    n = r.randint(1, 9)
    names = r.sample(["an", "binh", "chi", "dung", "em", "giang", "ha", "khoa", "lan", "minh", "a", "ab", "b"], n)
    rows = [f"{x} {r.randint(0, 3)} {r.randint(0, 2)}" for x in names]
    return f"{n} {r.randint(1, n)}\n" + "\n".join(rows) + "\n"


@check("dt-tl05-c", _rank)
def _(text):
    lines = text.strip().split("\n")
    n, k = map(int, lines[0].split())
    people = []
    for row in lines[1:1 + n]:
        name, sc, t = row.split()
        people.append((name, int(sc), int(t)))

    def better(p, q):
        return p[1] > q[1] or (p[1] == q[1] and p[2] < q[2])

    order = sorted(people, key=lambda p: (-p[1], p[2], p[0]))
    return "\n".join(f"{1 + sum(1 for q in people if better(q, p))} {p[0]} {p[1]}" for p in order[:k])


def _bag(r):
    n = r.randint(1, 10)
    return f"{n} {r.randint(1, 30)}\n" + "\n".join(f"{r.randint(1, 15)} {r.randint(1, 50)}" for _ in range(n)) + "\n"


@check("dt-tl05-d", _bag)
def _(text):
    d = _nums(text)
    n, cap = d[0], d[1]
    items = [(d[2 + 2 * i], d[3 + 2 * i]) for i in range(n)]
    best = 0
    for mask in range(1 << n):
        w = sum(items[i][0] for i in range(n) if mask >> i & 1)
        if w <= cap:
            best = max(best, sum(items[i][1] for i in range(n) if mask >> i & 1))
    return str(best)


# ===== Đề tự luyện số 6 =====
def _join(r):
    n = r.randint(1, 6)
    pool = [0, 1, 9, 10, 12, 121, 3, 30, 34, 5, 50, 98, 989, 100]
    return f"{n}\n{' '.join(str(r.choice(pool) if r.random() < 0.6 else r.randint(0, 999)) for _ in range(n))}\n"


@check("dt-tl06-a", _join)
def _(text):
    from itertools import permutations

    d = text.split()
    return str(max(int("".join(p)) for p in permutations(d[1:])))


def _diff(r):
    n = r.randint(1, 12)
    return f"{n} {r.randint(0, 4)}\n{' '.join(map(str, ints(r, n, 0, 8)))}\n"


@check("dt-tl06-b", _diff)
def _(text):
    d = _nums(text)
    n, k, a = d[0], d[1], d[2:]
    return str(sum(1 for i, j in combinations(range(n), 2) if abs(a[i] - a[j]) == k))


def _brackets(r):
    t = r.randint(1, 5)
    out = []
    for _ in range(t):
        out.append("".join(r.choice("()[]{}" if r.random() < 0.5 else "(()[]") for _ in range(r.randint(1, 10))))
    return f"{t}\n" + "\n".join(out) + "\n"


@check("dt-tl06-c", _brackets)
def _(text):
    lines = text.split("\n")
    t = int(lines[0])
    out = []
    for s in lines[1:1 + t]:
        prev = None
        while prev != s:
            prev = s
            s = s.replace("()", "").replace("[]", "").replace("{}", "")
        out.append("YES" if s == "" else "NO")
    return "\n".join(out)


def _robot(r):
    m, n = r.randint(1, 6), r.randint(1, 6)
    p = r.random() * 0.4
    rows = ["".join("#" if r.random() < p else "." for _ in range(n)) for _ in range(m)]
    return f"{m} {n}\n" + "\n".join(rows) + "\n"


@check("dt-tl06-d", _robot)
def _(text):
    from functools import lru_cache

    lines = text.split("\n")
    m, n = map(int, lines[0].split())
    g = lines[1:1 + m]

    @lru_cache(maxsize=None)
    def ways(i, j):
        if i >= m or j >= n or g[i][j] == "#":
            return 0
        if (i, j) == (m - 1, n - 1):
            return 1
        return ways(i + 1, j) + ways(i, j + 1)

    return str(ways(0, 0) % (10 ** 9 + 7))


# ===== Đề tự luyện số 7 =====
def _sq(r):
    a = r.randint(1, 2000)
    return f"{a} {a + r.randint(0, 3000)}\n"


@check("dt-tl07-a", _sq)
def _(text):
    a, b = _nums(text)
    cnt, k = 0, 1
    while k * k <= b:
        if k * k >= a:
            cnt += 1
        k += 1
    return str(cnt)


def _cipher(r):
    s = "".join(r.choice("abcxyzABCXYZ ,.!09[]_{}~") for _ in range(r.randint(1, 30)))
    return f"{r.choice([0, 1, 3, 25, 26, 27, r.randint(0, 10 ** 9)])}\n{s.strip() or 'a'}\n"


@check("dt-tl07-b", _cipher)
def _(text):
    import string

    k_line, s = text.split("\n")[:2]
    k = int(k_line) % 26
    low, up = string.ascii_lowercase, string.ascii_uppercase
    table = str.maketrans(low + up, low[-k:] + low[:-k] + up[-k:] + up[:-k]) if k else {}
    return s.translate(table)


def _profit(r):
    n = r.randint(1, 12)
    return f"{n}\n{' '.join(map(str, ints(r, n, -9, 9)))}\n"


@check("dt-tl07-c", _profit)
def _(text):
    d = _nums(text)
    a = d[1:]
    return str(max(sum(a[i:j]) for i in range(len(a)) for j in range(i + 1, len(a) + 1)))


def _cover(r):
    n = r.randint(1, 8)
    rows = []
    for _ in range(n):
        lft = r.randint(0, 25)
        rows.append(f"{lft} {lft + r.randint(1, 6)}")
    return f"{n}\n" + "\n".join(rows) + "\n"


@check("dt-tl07-d", _cover)
def _(text):
    d = _nums(text)
    cells = set()
    for i in range(d[0]):
        cells.update(range(d[1 + 2 * i], d[2 + 2 * i]))
    return str(len(cells))


def _coins(r):
    n = r.randint(1, 4)
    return f"{n} {r.randint(0, 40)}\n{' '.join(map(str, ints(r, n, 1, 12)))}\n"


@check("dt-tl07-e", _coins)
def _(text):
    # BFS theo số tờ
    d = _nums(text)
    n, s = d[0], d[1]
    coins = d[2:2 + n]
    seen = {0: 0}
    q = deque([0])
    while q:
        v = q.popleft()
        for c in coins:
            if v + c <= s and v + c not in seen:
                seen[v + c] = seen[v] + 1
                q.append(v + c)
    return str(seen.get(s, -1))


# ===== Đề tự luyện số 8 =====
@check("dt-tl08-a", lambda r: f"{r.choice([r.randint(1, 3000), r.randint(1, 60) ** 2, 2 ** r.randint(0, 11), r.randint(1, 40) * 360])}\n")
def _(text):
    n = int(text)
    ds = [d for d in range(1, n + 1) if n % d == 0]
    return f"{len(ds)} {sum(ds)}"


def _sentence(r):
    words = ["".join(r.choice("abcXYZ") for _ in range(r.randint(1, 6))) for _ in range(r.randint(1, 7))]
    return " " * r.randint(0, 2) + "".join(w + " " * r.randint(1, 3) for w in words).rstrip() + " " * r.randint(0, 2) + "\n"


@check("dt-tl08-b", _sentence)
def _(text):
    words = [w for w in text.strip("\n").split(" ") if w]
    return f"{len(words)}\n{max(words, key=len)}"


def _ropes(r):
    n = r.randint(1, 6)
    return f"{n} {r.randint(1, 30)}\n{' '.join(map(str, ints(r, n, 1, 40)))}\n"


@check("dt-tl08-c", _ropes)
def _(text):
    d = _nums(text)
    n, k, a = d[0], d[1], d[2:]
    return str(next((x for x in range(max(a), 0, -1) if sum(v // x for v in a) >= k), 0))


def _topo(r):
    n = r.randint(1, 7)
    m = r.randint(0, 9)
    edges = []
    for _ in range(m if n > 1 else 0):
        u, v = r.sample(range(1, n + 1), 2)
        if u < v or r.random() < 0.2:  # phần lớn đi xuôi, thỉnh thoảng có cạnh ngược tạo vòng
            edges.append(f"{u} {v}")
    return f"{n} {len(edges)}\n" + "\n".join(edges) + "\n"


@check("dt-tl08-d", _topo)
def _(text):
    # Mỗi bước quét lấy chủ đề nhỏ nhất chưa học mà mọi chủ đề trước nó đã học
    d = _nums(text)
    n, m = d[0], d[1]
    need = {v: set() for v in range(1, n + 1)}
    for i in range(m):
        need[d[3 + 2 * i]].add(d[2 + 2 * i])
    done, order = set(), []
    while len(order) < n:
        ok = [v for v in range(1, n + 1) if v not in done and need[v] <= done]
        if not ok:
            return "-1"
        order.append(ok[0])
        done.add(ok[0])
    return " ".join(map(str, order))


# ===== Đề tự luyện số 9 =====
def _clock(r):
    return f"{r.randint(0, 23):02d}:{r.randint(0, 59):02d}:{r.randint(0, 59):02d}\n{r.choice([0, 1, 59, 60, 3600, 86400, r.randint(0, 300000)])}\n"


@check("dt-tl09-a", _clock)
def _(text):
    first, second = text.split("\n")[:2]
    h, m, s = map(int, first.split(":"))
    for _ in range(int(second) % 86400):
        s += 1
        if s == 60:
            s, m = 0, m + 1
        if m == 60:
            m, h = 0, h + 1
        if h == 24:
            h = 0
    return "%02d:%02d:%02d" % (h, m, s)


def _near(r):
    n = r.randint(2, 10)
    return f"{n}\n{' '.join(map(str, ints(r, n, -30, 30)))}\n"


@check("dt-tl09-b", _near)
def _(text):
    d = _nums(text)
    a = d[1:]
    return str(min(abs(a[i] - a[j]) for i, j in combinations(range(len(a)), 2)))


def _edit(r):
    w = lambda: "".join(r.choice("abc") for _ in range(r.randint(1, 7)))  # noqa: E731
    return f"{w()}\n{w()}\n"


@check("dt-tl09-c", _edit)
def _(text):
    from functools import lru_cache

    a, b = text.split("\n")[:2]

    @lru_cache(maxsize=None)
    def go(i, j):
        if i == len(a):
            return len(b) - j
        if j == len(b):
            return len(a) - i
        if a[i] == b[j]:
            return go(i + 1, j + 1)
        return 1 + min(go(i + 1, j + 1), go(i + 1, j), go(i, j + 1))

    return str(go(0, 0))


def _stones(r):
    n = r.randint(1, 6)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 20)))}\n"


@check("dt-tl09-d", _stones)
def _(text):
    # Thử mọi thứ tự gộp
    from functools import lru_cache

    a = tuple(sorted(_nums(text)[1:]))

    @lru_cache(maxsize=None)
    def best(piles):
        if len(piles) == 1:
            return 0
        res = None
        for i, j in combinations(range(len(piles)), 2):
            rest = [piles[k] for k in range(len(piles)) if k not in (i, j)]
            c = piles[i] + piles[j] + best(tuple(sorted(rest + [piles[i] + piles[j]])))
            res = c if res is None else min(res, c)
        return res

    return str(best(a))


# ===== Đề tự luyện số 10 =====
@check("dt-tl10-a", lambda r: f"{r.choice([r.randint(0, 30), r.randint(0, 3000)])}\n")
def _(text):
    a, b = 0, 1
    for _ in range(int(text)):
        a, b = b, a + b
    return str(a % (10 ** 9 + 7))


def _perm(r):
    n = r.randint(1, 6)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 4)))}\n"


@check("dt-tl10-b", _perm)
def _(text):
    from itertools import permutations

    d = _nums(text)
    a = tuple(d[1:])
    allp = sorted(set(permutations(a)))
    i = allp.index(a)
    return "-1" if i == len(allp) - 1 else " ".join(map(str, allp[i + 1]))


def _tree(r):
    n = r.randint(1, 8)
    edges = [f"{i + 2} {r.randint(1, i + 1)} {r.randint(1, 20)}" for i in range(n - 1)]
    return f"{n}\n" + "\n".join(edges) + "\n"


@check("dt-tl10-c", _tree)
def _(text):
    # Khoảng cách mọi cặp bằng Floyd–Warshall
    d = _nums(text)
    n = d[0]
    inf = float("inf")
    dist = [[0 if i == j else inf for j in range(n + 1)] for i in range(n + 1)]
    for i in range(n - 1):
        u, v, w = d[1 + 3 * i:4 + 3 * i]
        dist[u][v] = dist[v][u] = w
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
    return str(max(dist[i][j] for i in range(1, n + 1) for j in range(1, n + 1)))


def _split(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 30)))}\n"


@check("dt-tl10-d", _split)
def _(text):
    d = _nums(text)
    a = d[1:]
    tot = sum(a)
    return str(min(abs(tot - 2 * sum(a[i] for i in range(len(a)) if mask >> i & 1)) for mask in range(1 << len(a))))


def _jobs(r):
    n = r.randint(1, 9)
    rows = []
    for _ in range(n):
        s = r.randint(0, 12)
        rows.append(f"{s} {s + r.randint(1, 5)} {r.randint(1, 20)}")
    return f"{n}\n" + "\n".join(rows) + "\n"


@check("dt-tl10-e", _jobs)
def _(text):
    d = _nums(text)
    n = d[0]
    jobs = [tuple(d[1 + 3 * i:4 + 3 * i]) for i in range(n)]
    best = 0
    for mask in range(1 << n):
        ch = sorted(jobs[i] for i in range(n) if mask >> i & 1)
        if all(ch[i][1] <= ch[i + 1][0] for i in range(len(ch) - 1)):
            best = max(best, sum(p for _, _, p in ch))
    return str(best)
