"""Lời giải thứ hai cho các bài trong bộ đề thật của mục Đội tuyển (src/data/contest/realGraded.ts).

Phần lớn là vét cạn trên dữ liệu nhỏ. Bài vào ra bằng tệp: hàm sinh trả về nội dung tệp INP.
"""
import re
from itertools import combinations, permutations

import u04v  # noqa: F401  (đăng kí lời giải thứ hai của bài kho để dùng lại)
import u11v  # noqa: F401
from registry import CHECKS, check, ints

# Bài dùng lại từ kho, chỉ đổi sang vào ra bằng tệp
CHECKS["dt-th20-b"] = CHECKS["b11-61"]
CHECKS["dt-nd2021-b"] = CHECKS["b11-63"]
CHECKS["dt-nd2223-a"] = CHECKS["b4-61"]
CHECKS["dt-nd2223-e"] = CHECKS["b11-62"]


def _prime(x):
    return x >= 2 and all(x % d for d in range(2, int(x ** 0.5) + 1))


def _divisors(x):
    return sum(1 for d in range(1, x + 1) if x % d == 0)


# ===== Hải Phòng =====
def _hp21b(r):
    n = r.randint(1, 12)
    a = [r.choice([1, 2, 3, 5, 7, 11, 23, 29, 31, 37, 53, 59, 71, 73, 233, 239, 313, 317, 373, 399, r.randint(1, 500)])
         for _ in range(n)]
    t = r.randint(1, 4)
    qs = []
    for _ in range(t):
        u = r.randint(1, n)
        qs.append(f"{u} {r.randint(u, n)}")
    return f"{n}\n{' '.join(map(str, a))}\n{t}\n" + "\n".join(qs) + "\n"


@check("dt-hp21-b", _hp21b)
def _(stdin):
    lines = stdin.split("\n")
    a = list(map(int, lines[1].split()))
    t = int(lines[2])

    def good(x):
        s = str(x)
        return all(_prime(int(s[:k])) for k in range(1, len(s) + 1)) and any(_prime(10 * x + c) for c in range(10))

    out = []
    for k in range(t):
        u, v = map(int, lines[3 + k].split())
        out.append(str(sum(1 for x in a[u - 1:v] if good(x))))
    return "\n".join(out)


def _hp21c(r):
    n = r.randint(2, 8)
    return f"{n} {r.randint(-5, 5)}\n{' '.join(map(str, ints(r, n, -5, 5)))}\n"


@check("dt-hp21-c", _hp21c)
def _(stdin):
    lines = stdin.split("\n")
    n, k = map(int, lines[0].split())
    a = list(map(int, lines[1].split()))
    for p in range(n):
        for q in range(p + 1, n):
            if a[p] + a[q] == 2 * k:
                return f"{p + 1} {q + 1}"
    return "0 0"


@check("dt-hp22-a", lambda r: "".join(r.choice("virusxv") for _ in range(r.randint(1, 40))) + "\n")
def _(stdin):
    s = stdin.split("\n")[0]
    return str(sum(1 for i in range(len(s)) if s[i:i + 5] == "virus"))


def _hp22b(r):
    n = r.randint(1, 6)
    return f"{n}\n{' '.join(str(r.choice([r.randint(1, 9), r.randint(10, 99)])) for _ in range(n))}\n"


@check("dt-hp22-b", _hp22b)
def _(stdin):
    a = stdin.split()[1:]
    return str(max(int("".join(p)) for p in permutations(a)))


def _hp22c(r):
    n = r.randint(1, 4)
    return f"{n} {r.randint(1, 30)}\n" + "".join(f"{r.randint(1, 10)} {r.randint(1, 10)}\n" for _ in range(n))


@check("dt-hp22-c", _hp22c)
def _(stdin):
    d = list(map(int, stdin.split()))
    n, x = d[0], d[1]
    ga = [(d[2 + 2 * i], d[3 + 2 * i]) for i in range(n)]
    t = 0
    while sum(len(range(p, t + 1, c)) for p, c in ga) < x:
        t += 1
    return str(t)


@check("dt-hp23-a", lambda r: f"{r.randint(1, 3000)}\n")
def _(stdin):
    return str(_divisors(int(stdin)))


@check("dt-hp23-b", lambda r: "".join(r.choice("ab9z05") for _ in range(r.randint(1, 30))) + "\n")
def _(stdin):
    return str(len(re.findall(r"[0-9]", stdin.split("\n")[0])))


def _hp23c(r):
    n = r.randint(1, 8)
    m = r.randint(1, 5)
    qs = []
    for _ in range(m):
        u = r.randint(1, n)
        qs.append(f"{u} {r.randint(u, n)}")
    return f"{n} {m}\n{' '.join(map(str, ints(r, n, -10, 20)))}\n" + "\n".join(qs) + "\n"


@check("dt-hp23-c", _hp23c)
def _(stdin):
    lines = stdin.split("\n")
    n, m = map(int, lines[0].split())
    a = list(map(int, lines[1].split()))
    out = []
    for k in range(m):
        u, v = map(int, lines[2 + k].split())
        out.append("1" if _prime(sum(a[u - 1:v])) else "0")
    return "\n".join(out)


def _hp23d(r):
    t = r.randint(2, 5)
    parts = []
    for _ in range(t):
        n = r.randint(1, 6)
        parts.append(f"{n} {r.randint(1, 40)}\n{' '.join(map(str, ints(r, n, 1, 20)))}")
    return f"{t}\n" + "\n".join(parts) + "\n"


@check("dt-hp23-d", _hp23d)
def _(stdin):
    lines = stdin.split("\n")
    t = int(lines[0])
    out = ""
    for i in range(t):
        n, k = map(int, lines[1 + 2 * i].split())
        a = list(map(int, lines[2 + 2 * i].split()))
        ok = any(x % 2 == 0 and y % 2 == 1 and x + y == k for x in a for y in a)
        out += "1" if ok else "0"
    return out


# ===== TP.HCM =====
def _hcm21a(r):
    p = r.randint(4, r.choice([12, 120, 2777]))
    return f"{sum(len(str(x)) for x in range(4, p + 1))}\n"


@check("dt-hcm21-a", _hcm21a)
def _(stdin):
    n = int(stdin)
    # Hàng chục có từ trang 10, hàng trăm có từ trang 100...; bỏ 3 chữ số của ba trang đầu
    return str(next(p for p in range(3, n + 4) if sum(max(0, p + 1 - 10 ** k) for k in range(6)) - 3 == n))


def _hcm21b(r):
    p = r.randint(1, 15)
    n = r.randint(1, 50)
    rr = r.randint(0, p - 1)
    if n == rr:
        n += p
    return f"{n} {p}\n{r.randint(1, p)} {r.randint(1, p)} {rr}\n"


@check("dt-hcm21-b", _hcm21b)
def _(stdin):
    n, p, a, b, rr = map(int, stdin.split())
    cur = {n}
    for steps in range(1, p + 2):
        cur = {(x + d) % p for x in cur for d in (a, b, a + b)}
        if rr in cur:
            return str(steps)
    return "-1"


def _hcm21c(r):
    n = r.randint(2, 5)
    return f"{n}\n" + "".join(" ".join(map(str, ints(r, n, 0, 20))) + "\n" for _ in range(n))


@check("dt-hcm21-c", _hcm21c)
def _(stdin):
    d = list(map(int, stdin.split()))
    n = d[0]
    h = [d[1 + i * n:1 + (i + 1) * n] for i in range(n)]
    diffs = {0} | {abs(h[i][j] - h[a][b]) for i in range(n) for j in range(n)
                   for a, b in ((i + 1, j), (i, j + 1)) if a < n and b < n}
    for lim in sorted(diffs):
        seen = {(0, 0)}
        stack = [(0, 0)]
        while stack:
            i, j = stack.pop()
            for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if 0 <= a < n and 0 <= b < n and (a, b) not in seen and abs(h[a][b] - h[i][j]) <= lim:
                    seen.add((a, b))
                    stack.append((a, b))
        if (n - 1, n - 1) in seen:
            return str(lim)
    return "?"


def _hcm22a(r):
    n = r.randint(2, 4)
    rows = []
    for i in range(n):
        row = ints(r, n, 0, 4)
        row[i] = r.choice([sum(row) - row[i], sum(row) - row[i] + 1, r.randint(0, 12)])
        rows.append(" ".join(map(str, row)))
    return f"{n}\n" + "\n".join(rows) + "\n"


@check("dt-hcm22-a", _hcm22a)
def _(stdin):
    d = list(map(int, stdin.split()))
    n = d[0]
    a = [d[1 + i * n:1 + (i + 1) * n] for i in range(n)]
    rest = [sum(a[i][j] for j in range(n) if j != i) for i in range(n)]
    if all(a[i][i] >= rest[i] for i in range(n)) and any(a[i][i] > rest[i] for i in range(n)):
        return f"YES\n{sum(1 for i in range(n) if a[i][i] > rest[i])}"
    return "NO"


def _hcm22b(r):
    n = r.randint(1, 8)
    q = r.randint(1, 8)
    qs = []
    for _ in range(q):
        l = r.randint(1, n)
        rr = r.randint(l, n)
        qs.append(f"1 {l} {rr} {r.randint(1, 300)}" if r.random() < 0.6 else f"2 {l} {rr}")
    return f"{n} {q}\n" + "\n".join(qs) + "\n"


@check("dt-hcm22-b", _hcm22b)
def _(stdin):
    lines = stdin.split("\n")
    n, q = map(int, lines[0].split())
    a = [0] * (n + 1)
    out = []
    for k in range(q):
        t = list(map(int, lines[1 + k].split()))
        if t[0] == 1:
            f0, f1 = 0, 1
            for _ in range(t[3]):
                f0, f1 = f1, f0 + f1
            for i in range(t[1], t[2] + 1):
                a[i] += f0 % 1007
        else:
            out.append(str(sum(a[t[1]:t[2] + 1])))
    return "\n".join(out)


def _hcm22c(r):
    n = r.randint(2, 6)
    m = r.randint(0, 8)
    k = r.randint(1, 3)
    s, t = r.sample(range(1, n + 1), 2)
    e = [f"{r.randint(1, n)} {r.randint(1, n)} {r.randint(1, 20)}" for _ in range(m)]
    p = [f"{r.randint(1, n)} {r.randint(1, n)} {r.randint(1, 20)}" for _ in range(k)]
    return f"{n} {m} {k} {s} {t}\n" + "".join(x + "\n" for x in e + p)


@check("dt-hcm22-c", _hcm22c)
def _(stdin):
    d = list(map(int, stdin.split()))
    n, m, k, s, t = d[:5]
    e = [tuple(d[5 + 3 * i:8 + 3 * i]) for i in range(m)]
    props = [tuple(d[5 + 3 * m + 3 * i:8 + 3 * m + 3 * i]) for i in range(k)]
    inf = float("inf")
    best = inf
    for u, v, q in props:
        edges = e + [(u, v, q), (v, u, q)]
        dist = [inf] * (n + 1)
        dist[s] = 0
        for _ in range(n):
            for a, b, w in edges:
                if dist[a] + w < dist[b]:
                    dist[b] = dist[a] + w
        best = min(best, dist[t])
    return str(best) if best < inf else "-1"


def _hcm23a(r):
    n = r.randint(1, 8)
    a = list(range(1, n + 1))
    r.shuffle(a)
    return f"{n}\n" + "\n".join(map(str, a)) + "\n"


@check("dt-hcm23-a", _hcm23a)
def _(stdin):
    d = list(map(int, stdin.split()))
    n = d[0]
    a = d[1:1 + n]
    out = []
    lo, hi = 1, n
    for step in range(1, n + 1):
        swaps = 0
        if step % 2:
            i = a.index(lo)
            while i + 1 > lo:
                a[i - 1], a[i] = a[i], a[i - 1]
                i -= 1
                swaps += 1
            lo += 1
        else:
            i = a.index(hi)
            while i + 1 < hi:
                a[i + 1], a[i] = a[i], a[i + 1]
                i += 1
                swaps += 1
            hi -= 1
        out.append(str(swaps))
    return "\n".join(out)


def _hcm23b(r):
    n = r.randint(2, 8)
    return f"{n} {r.randint(1, n - 1)}\n{' '.join(map(str, ints(r, n, 0, 30)))}\n"


@check("dt-hcm23-b", _hcm23b)
def _(stdin):
    d = list(map(int, stdin.split()))
    n, k = d[0], d[1]
    a = d[2:2 + n]
    best = None
    for mask in range(1 << (n - 1)):
        if bin(mask).count("1") > k:
            continue
        cost, start = 0, 0
        for i in range(n):
            if i == n - 1 or mask >> i & 1:
                seg = a[start:i + 1]
                cost += max(seg) * len(seg) - sum(seg)
                start = i + 1
        best = cost if best is None else min(best, cost)
    return str(best)


def _hcm23c(r):
    cells = r.sample(range(16), r.randint(1, 8))
    tiles = [f"{c % 4 * 3} {c // 4 * 3} {r.randint(1, 3)} {r.randint(1, 3)}" for c in cells]
    return f"{len(tiles)}\n" + "\n".join(tiles) + "\n"


@check("dt-hcm23-c", _hcm23c)
def _(stdin):
    d = list(map(int, stdin.split()))
    n = d[0]
    g = [tuple(d[1 + 4 * i:5 + 4 * i]) for i in range(n)]

    def touch(p, q):
        x1, y1, w1, h1 = p
        x2, y2, w2, h2 = q
        return x1 <= x2 + w2 and x2 <= x1 + w1 and y1 <= y2 + h2 and y2 <= y1 + h1

    seen = [False] * n
    best = 0
    for s in range(n):
        if seen[s]:
            continue
        seen[s] = True
        stack, area = [s], 0
        while stack:
            u = stack.pop()
            area += g[u][2] * g[u][3]
            for v in range(n):
                if not seen[v] and touch(g[u], g[v]):
                    seen[v] = True
                    stack.append(v)
        best = max(best, area)
    return str(best)


# ===== Thanh Hóa =====
@check("dt-th20-a", lambda r: f"{r.randint(1, 2000)} {r.randint(1, 2000)}\n")
def _(stdin):
    x, y = map(int, stdin.split())
    return str(sum(1 for d in range(1, min(x, y) + 1) if x % d == 0 and y % d == 0))


def _th20c(r):
    return str(r.randint(1, 9)) + "".join(str(r.randint(0, 9)) for _ in range(r.randint(0, 7))) + "\n"


@check("dt-th20-c", _th20c)
def _(stdin):
    s = stdin.strip()
    ways = 1 if int(s) % 3 == 0 else 0
    for i in range(len(s)):
        for j in range(i + 1, len(s) + 1):
            rest = s[:i] + s[j:]
            if rest and int(rest) % 3 == 0:
                ways += 1
    return str(ways)


@check("dt-th20-d", lambda r: "".join(r.choice("abeiouxz") for _ in range(r.randint(1, 15))) + "\n")
def _(stdin):
    s = stdin.strip()
    v = set("aeiou")
    return str(sum(1 for i in range(len(s)) for j in range(i + 1, len(s)) if (s[i] in v) != (s[j] in v)))


def _th20e(r):
    n = r.randint(3, 9)
    return f"{n}\n{' '.join(map(str, r.sample(range(1, 31), n)))}\n"


@check("dt-th20-e", _th20e)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    res = [0, 0, 0]
    for t in combinations(sorted(a), 3):
        x, y, z = t
        if x + y > z:
            s = x * x + y * y - z * z
            res[0 if s > 0 else 1 if s == 0 else 2] += 1
    return " ".join(map(str, res))


def _th21a(r):
    n = r.randint(1, 10)
    return f"{n} {r.randint(0, n)} {r.randint(0, n)}\n"


@check("dt-th21-a", _th21a)
def _(stdin):
    n, a, b = map(int, stdin.split())
    good = [a - x for x in range(0, b + 1) if x <= a and b - x <= n - a]
    return f"{min(good)} {max(good)}"


def _th21b(r):
    k = r.randint(1, 5)
    w2 = ["".join(r.choice("ab") for _ in range(r.randint(1, 4))) for _ in range(k)]
    w1 = []
    for w in w2:
        mode = r.randint(0, 3)
        if mode == 0:
            w1.append(w)
        elif mode == 1:
            w1.append("".join(c * r.randint(1, 3) for c in w))
        elif mode == 2:
            w1.append(w[:-1] if len(w) > 1 else w + "b")
        else:
            w1.append("".join(r.choice("ab") for _ in range(r.randint(1, 6))))
    return " ".join(w1) + "\n" + " ".join(w2) + "\n"


@check("dt-th21-b", _th21b)
def _(stdin):
    l1, l2 = stdin.split("\n")[:2]
    count = 0
    for u, v in zip(l1.split(), l2.split()):
        pattern = "".join(re.escape(m.group(0)[0]) + "{" + str(len(m.group(0))) + ",}" for m in re.finditer(r"(.)\1*", v))
        if re.fullmatch(pattern, u):
            count += 1
    return str(count)


def _th21c(r):
    n = r.randint(1, 7)
    return f"{n} {r.randint(1, 5)}\n{' '.join(map(str, ints(r, n, 1, 10)))}\n"


@check("dt-th21-c", _th21c)
def _(stdin):
    d = list(map(int, stdin.split()))
    n, k = d[0], d[1]
    a = d[2:2 + n]
    best = [sum(a)]

    def go(i, groups):
        if i == n:
            best[0] = min(best[0], sum(max(g) for g in groups))
            return
        for g in groups:
            if all(abs(a[i] - x) >= k for x in g):
                g.append(a[i])
                go(i + 1, groups)
                g.pop()
        groups.append([a[i]])
        go(i + 1, groups)
        groups.pop()

    go(0, [])
    return str(best[0])


def _th21d(r):
    lo = r.randint(1, 2500)
    return f"{lo} {lo + r.randint(0, 500)}\n"


@check("dt-th21-d", _th21d)
def _(stdin):
    lo, hi = map(int, stdin.split())
    return str(sum(1 for x in range(lo, hi + 1) if not _prime(x) and _prime(_divisors(x))))


def _th21e(r):
    n = r.randint(8, 13)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 20)))}\n"


@check("dt-th21-e", _th21e)
def _(stdin):
    d = list(map(int, stdin.split()))
    n = d[0]
    a = d[1:1 + n]
    best = None
    for mask in range(1 << (n - 1)):
        cost, start = 0, 0
        for i in range(n):
            if i == n - 1 or mask >> i & 1:
                basket = sorted(a[start:i + 1])
                cost += sum(basket[len(basket) // 10:])
                start = i + 1
        best = cost if best is None else min(best, cost)
    return str(best)


@check("dt-th22-a", lambda r: f"{r.randint(-10, 10)} {r.randint(-10, 10)}\n{r.randint(-10, 10)} {r.randint(-10, 10)}\n")
def _(stdin):
    x1, y1, x2, y2 = map(int, stdin.split())
    steps = 0
    while (x1, y1) != (x2, y2):
        x1 += (x2 > x1) - (x2 < x1)
        y1 += (y2 > y1) - (y2 < y1)
        steps += 1
    return str(steps)


def _th22b(r):
    n = r.randint(1, 8)
    return f"{n}\n{' '.join(str(r.choice([0, 3, 6, 9, 30, r.randint(0, 40)])) for _ in range(n))}\n"


@check("dt-th22-b", _th22b)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    eat, rest = 0, 0
    for x in a:
        if x and x % 3 == 0:
            eat += 1
            rest += x - 3
    return f"{eat}\n{rest // 3}"


def _th22c(r):
    return str(r.randint(1, 9)) + "".join(r.choice("0123456789000") for _ in range(r.randint(0, 5))) + "\n"


@check("dt-th22-c", _th22c)
def _(stdin):
    s = stdin.strip()
    best = -1
    for p in set(permutations(s)):
        v = int("".join(p))
        if v % 30 == 0:
            best = max(best, v)
    return str(best) if best > 0 else "-1"


def _th22d(r):
    q = r.randint(1, 3)
    parts = []
    for _ in range(q):
        n = r.randint(1, 5)
        parts.append(f"{n} {r.randint(1, n)}\n{' '.join(map(str, ints(r, n, 1, 6)))}")
    return f"{q}\n" + "\n".join(parts) + "\n"


@check("dt-th22-d", _th22d)
def _(stdin):
    lines = stdin.split("\n")
    q = int(lines[0])
    out = []
    for i in range(q):
        n, k = map(int, lines[1 + 2 * i].split())
        b = list(map(int, lines[2 + 2 * i].split()))
        while sum(b) > 0:
            b.sort(reverse=True)
            if b[k - 1] == 0:
                break
            for j in range(k):
                b[j] -= 1
        out.append("YES" if sum(b) == 0 else "NO")
    return "\n".join(out)


def _th22e(r):
    n = r.randint(1, 6)
    return f"{n} {r.randint(-5, 5)} {r.randint(1, 25)}\n" + "".join(
        f"{r.randint(-10, 10)} {r.randint(1, 9)}\n" for _ in range(n))


@check("dt-th22-e", _th22e)
def _(stdin):
    d = list(map(int, stdin.split()))
    n, x, k = d[0], d[1], d[2]
    m = [(d[3 + 2 * i], d[4 + 2 * i]) for i in range(n)]
    best = 0
    for a in range(0, k + 1):
        for c in range(0, k + 1):
            # đi trái a rồi phải c (hoặc ngược lại): quãng đường ngắn nhất là min(2a + c, a + 2c)
            if min(2 * a + c, a + 2 * c) <= k:
                best = max(best, sum(w for p, w in m if x - a <= p <= x + c))
    return str(best)


# ===== Nam Định =====
def _nd2021a(r):
    n = r.randint(1, 6)
    return f"{n}\n" + "".join(f"{r.randint(1, 300)}\n" for _ in range(n))


@check("dt-nd2021-a", _nd2021a)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    good = [x for x in a if 2 * x <= sum(dv for dv in range(1, x + 1) if x % dv == 0)]
    return "\n".join([str(len(good))] + [str(x) for x in good])


def _nd2021c(r):
    n = r.randint(1, 6)
    return f"{n}\n" + "".join("".join(r.choice("ab12") for _ in range(r.randint(1, 5))) + "\n" for _ in range(n))


@check("dt-nd2021-c", _nd2021c)
def _(stdin):
    lines = stdin.split("\n")
    codes = lines[1:1 + int(lines[0])]
    out = []
    for cnt in range(0, 300):
        out += [c for c in codes if sum(ch.isdigit() for ch in c) == cnt]
    return "\n".join(out)


def _nd2021d(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 60)))}\n{' '.join(map(str, ints(r, n - 1, 1, 100)))}\n"


@check("dt-nd2021-d", _nd2021d)
def _(stdin):
    d = list(map(int, stdin.split()))
    n = d[0]
    t = d[1:1 + n]
    p = d[1 + n:2 * n]

    def go(i):
        if i >= n:
            return 0
        best = t[i] + go(i + 1)
        if i + 1 < n:
            best = min(best, p[i] + go(i + 2))
        return best

    return str(go(0))


def _nd2122a(r):
    n = r.randint(1, 8)
    return f"{n}\n{' '.join(str(r.choice([6, 28, 496, 8128, r.randint(1, 40), r.randint(1, 9000)])) for _ in range(n))}\n"


@check("dt-nd2122-a", _nd2122a)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    good = [x for x in a if sum(dv for dv in range(1, x) if x % dv == 0) == x]
    return f"{len(good)}\n{' '.join(map(str, good))}" if good else "0"


def _nd2122b(r):
    m = r.randint(1, 4)
    boxes = [(r.randint(1, 4), r.randint(1, 20)) for _ in range(m)]
    n = r.randint(1, sum(b for b, _ in boxes))
    return f"{n} {m}\n" + "".join(f"{a} {b}\n" for a, b in boxes)


@check("dt-nd2122-b", _nd2122b)
def _(stdin):
    d = list(map(int, stdin.split()))
    n, m = d[0], d[1]
    all_boxes = []
    for i in range(m):
        all_boxes += [d[3 + 2 * i]] * d[2 + 2 * i]
    return str(sum(sorted(all_boxes, reverse=True)[:n]))


def _nd2122c(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(map(str, ints(r, n, 0, 4)))}\n"


@check("dt-nd2122-c", _nd2122c)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    n = len(a)
    keep_best = 0
    for mask in range(1 << n):
        kept = [a[i] for i in range(n) if mask >> i & 1]
        if all(kept.count(v) == v for v in kept):
            keep_best = max(keep_best, len(kept))
    return str(n - keep_best)


def _nd2122d(r):
    n = r.randint(1, 9)
    names = set()
    while len(names) < n:
        names.add(r.choice("HSGPTAB") + "".join(r.choice("XYZ") for _ in range(r.randint(0, 3))))
    return f"{n}\n" + "\n".join(sorted(names, key=lambda _: r.random())) + "\n"


@check("dt-nd2122-d", _nd2122d)
def _(stdin):
    names = stdin.split()[1:]
    return str(sum(1 for a, b, c in combinations(names, 3)
                   if len({a[0], b[0], c[0]}) == 3 and {a[0], b[0], c[0]} <= set("HSGPT")))


def _nd2223b(r):
    return "\n".join("".join(r.choice("AAB") * r.randint(1, 12) for _ in range(r.randint(1, 4)))
                     for _ in range(r.randint(1, 3))) + "\n"


@check("dt-nd2223-b", _nd2223b)
def _(stdin):
    out = []
    for s in stdin.split("\n"):
        s = s.strip()
        if not s:
            continue
        res, i = "", 0
        while i < len(s):
            j = i
            while j < len(s) and s[j] == s[i]:
                j += 1
            res += (str(j - i) if j - i > 1 else "") + s[i]
            i = j
        out.append(res)
    return "\n".join(out)


def _nd2223c(r):
    n = r.randint(1, 8)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 4)))}\n"


@check("dt-nd2223-c", _nd2223c)
def _(stdin):
    s = sorted(list(map(int, stdin.split()))[1:], reverse=True)
    best = [len(s)]

    def go(i, bins):
        if len(bins) >= best[0]:
            return
        if i == len(s):
            best[0] = len(bins)
            return
        for j in range(len(bins)):
            if bins[j] + s[i] <= 4:
                bins[j] += s[i]
                go(i + 1, bins)
                bins[j] -= s[i]
        bins.append(s[i])
        go(i + 1, bins)
        bins.pop()

    go(0, [])
    return str(best[0])


def _nd2223d(r):
    n = r.randint(1, 5)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 2000)))}\n"


@check("dt-nd2223-d", _nd2223d)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    out = []
    for x in a:
        b = x
        while _divisors(b) != 3:
            b += 1
        out.append(str(b))
    return " ".join(out)
