from bisect import bisect_left, bisect_right
from collections import deque
from functools import lru_cache
import heapq

from registry import check, ints


def _b50_data(r):
    m = r.randint(1, 10)
    n = r.randint(1, 35)
    t = ints(r, m, 1, 20)
    return f"{m} {n}\n" + " ".join(map(str, t))


@check("b23-50", _b50_data)
def _(text):
    d = list(map(int, text.split()))
    m, n = d[0], d[1]
    t = d[2 : 2 + m]
    h = [(x, x) for x in t]
    heapq.heapify(h)
    ans = 0
    for _ in range(n):
        finish, speed = heapq.heappop(h)
        ans = finish
        heapq.heappush(h, (finish + speed, speed))
    return str(ans)


def _b51_data(r):
    n = r.randint(1, 14)
    k = r.randint(0, n + 2)
    a = ints(r, n, -6, 6)
    return f"{n} {k}\n" + " ".join(map(str, a))


@check("b23-51", _b51_data)
def _(text):
    d = list(map(int, text.split()))
    n, k = d[0], d[1]
    a = d[2 : 2 + n]
    if k == 0:
        return "0"
    best = 0
    for i in range(n):
        seen = set()
        for j in range(i, n):
            seen.add(a[j])
            if len(seen) > k:
                break
            best = max(best, j - i + 1)
    return str(best)


def _b52_data(r):
    n = r.randint(1, 11)
    rows = [f"{n}"]
    for _ in range(n):
        s = r.randint(0, 15)
        e = s + r.randint(1, 10)
        w = r.randint(1, 20)
        rows.append(f"{s} {e} {w}")
    return "\n".join(rows)


@check("b23-52", _b52_data)
def _(text):
    d = list(map(int, text.split()))
    n = d[0]
    items = sorted((d[1 + 3 * i], d[2 + 3 * i], d[3 + 3 * i]) for i in range(n))
    best = 0
    for mask in range(1, 1 << n):
        last_end = -1
        total = 0
        ok = True
        for i in range(n):
            if mask & (1 << i):
                s, e, w = items[i]
                if s < last_end:
                    ok = False
                    break
                last_end = e
                total += w
        if ok and total > best:
            best = total
    return str(best)


def _b53_data(r):
    n = r.randint(1, 7)
    m = r.randint(1, 7)
    rows = []
    for _ in range(n):
        row = []
        for _ in range(m):
            p = r.random()
            if p < 0.22:
                row.append("#")
            elif p < 0.36:
                row.append("H")
            else:
                row.append(".")
        rows.append("".join(row))
    return f"{n} {m}\n" + "\n".join(rows)


@check("b23-53", _b53_data)
def _(text):
    d = text.split()
    n, m = int(d[0]), int(d[1])
    grid = d[2 : 2 + n]

    def bfs_nearest(si, sj):
        q = deque([(si, sj, 0)])
        seen = {(si, sj)}
        while q:
            i, j, dist = q.popleft()
            if grid[i][j] == "H":
                return dist
            for ni, nj in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
                if 0 <= ni < n and 0 <= nj < m and grid[ni][nj] != "#" and (ni, nj) not in seen:
                    seen.add((ni, nj))
                    q.append((ni, nj, dist + 1))
        return -1

    total = 0
    unreachable = 0
    for i in range(n):
        for j in range(m):
            if grid[i][j] == ".":
                dist = bfs_nearest(i, j)
                if dist == -1:
                    unreachable += 1
                else:
                    total += dist
    return f"{total} {unreachable}"


def _b54_data(r):
    mode = r.randint(0, 4)
    if mode == 0:
        n = r.randint(0, 4)
        pts = [(r.randint(-3, 3), r.randint(-3, 3)) for _ in range(n)]
    elif mode == 1:
        # Collinear points
        dx, dy = r.randint(-3, 3), r.randint(-3, 3)
        if dx == 0 and dy == 0:
            dx = 1
        pts = [(k * dx, k * dy) for k in ints(r, r.randint(2, 8), -4, 4)]
    else:
        n = r.randint(3, 16)
        pts = [(r.randint(-10, 10), r.randint(-10, 10)) for _ in range(n)]
    return (pts,)


@check("b23-54", _b54_data)
def _(diem):
    pts = list(set(diem))
    if len(pts) < 3:
        return 0

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    def dist2(a, b):
        return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

    start = min(pts)
    hull = []
    cur = start
    while True:
        hull.append(cur)
        nxt = pts[0] if pts[0] != cur else pts[1]
        for p in pts:
            if p == cur or p == nxt:
                continue
            c = cross(cur, nxt, p)
            if c < 0 or (c == 0 and dist2(cur, p) > dist2(cur, nxt)):
                nxt = p
        cur = nxt
        if cur == start:
            break
    if len(hull) < 3:
        return 0
    area2 = 0
    for i in range(len(hull)):
        x1, y1 = hull[i]
        x2, y2 = hull[(i + 1) % len(hull)]
        area2 += x1 * y2 - x2 * y1
    return abs(area2)


def _b55_data(r):
    n = r.randint(1, 16)
    lo = r.randint(1, n)
    hi = r.randint(lo, n)
    a = ints(r, n, -20, 20)
    return f"{n} {lo} {hi}\n" + " ".join(map(str, a))


@check("b23-55", _b55_data)
def _(text):
    d = list(map(int, text.split()))
    n, lo, hi = d[0], d[1], d[2]
    a = d[3 : 3 + n]
    best = None
    for i in range(n):
        s = 0
        for length in range(1, hi + 1):
            if i + length > n:
                break
            s += a[i + length - 1]
            if length >= lo:
                if best is None or s > best:
                    best = s
    return str(best)


def _b57_data(r):
    n = r.randint(1, 15)
    q = r.randint(1, 15)
    a = ints(r, n, -15, 15)
    lines = [f"{n} {q}", " ".join(map(str, a))]
    for _ in range(q):
        l = r.randint(1, n)
        rr = r.randint(l, n)
        k = r.randint(-20, 20)
        lines.append(f"{l} {rr} {k}")
    return "\n".join(lines)


@check("b23-57", _b57_data)
def _(text):
    d = list(map(int, text.split()))
    n, q = d[0], d[1]
    a = d[2 : 2 + n]
    out = []
    idx = 2 + n
    for _ in range(q):
        l, rr, k = d[idx], d[idx + 1], d[idx + 2]
        idx += 3
        out.append(str(sum(1 for x in a[l - 1 : rr] if x <= k)))
    return "\n".join(out)


def _b58_data(r):
    n = r.randint(1, 10)
    t = ints(r, n, 1, 20)
    edges = []
    if r.random() < 0.7:
        # Build DAG using random topological order
        perm = list(range(1, n + 1))
        r.shuffle(perm)
        for i in range(n):
            for j in range(i + 1, n):
                if r.random() < 0.35:
                    edges.append((perm[i], perm[j]))
    else:
        # Arbitrary directed graph (may contain cycles or self-loops)
        m = r.randint(0, n * 2)
        for _ in range(m):
            edges.append((r.randint(1, n), r.randint(1, n)))
    lines = [f"{n} {len(edges)}", " ".join(map(str, t))]
    for u, v in edges:
        lines.append(f"{u} {v}")
    return "\n".join(lines)


@check("b23-58", _b58_data)
def _(text):
    d = list(map(int, text.split()))
    n, m = d[0], d[1]
    t = [0] + d[2 : 2 + n]
    prereq = [[] for _ in range(n + 1)]
    idx = 2 + n
    for _ in range(m):
        u, v = d[idx], d[idx + 1]
        idx += 2
        prereq[v].append(u)

    state = [0] * (n + 1)

    def has_cycle(u):
        state[u] = 1
        for p in prereq[u]:
            if state[p] == 1:
                return True
            if state[p] == 0 and has_cycle(p):
                return True
        state[u] = 2
        return False

    for u in range(1, n + 1):
        if state[u] == 0 and has_cycle(u):
            return "-1"

    @lru_cache(maxsize=None)
    def finish(u):
        best_prev = 0
        for p in prereq[u]:
            val = finish(p)
            if val > best_prev:
                best_prev = val
        return best_prev + t[u]

    return str(max(finish(u) for u in range(1, n + 1)))


def _b59_data(r):
    n = r.randint(1, 8)
    m = r.randint(1, 8)
    lines = [f"{n} {m}"]
    neg_only = r.random() < 0.2
    for _ in range(n):
        row = ints(r, m, -20, -1) if neg_only else ints(r, m, -15, 15)
        lines.append(" ".join(map(str, row)))
    return "\n".join(lines)


@check("b23-59", _b59_data)
def _(text):
    d = list(map(int, text.split()))
    n, m = d[0], d[1]
    ps = [[0] * (m + 1) for _ in range(n + 1)]
    idx = 2
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            ps[i][j] = d[idx] + ps[i - 1][j] + ps[i][j - 1] - ps[i - 1][j - 1]
            idx += 1
    best = None
    for r1 in range(n):
        for r2 in range(r1 + 1, n + 1):
            for c1 in range(m):
                for c2 in range(c1 + 1, m + 1):
                    s = ps[r2][c2] - ps[r1][c2] - ps[r2][c1] + ps[r1][c1]
                    if best is None or s > best:
                        best = s
    return str(best)


def _b60_data(r):
    n = r.randint(1, 11)
    a = ints(r, n, -12, 12)
    l = r.randint(-20, 20)
    rr = l + r.randint(0, 25)
    return f"{n} {l} {rr}\n" + " ".join(map(str, a))


@check("b23-60", _b60_data)
def _(text):
    d = list(map(int, text.split()))
    n, lo, hi = d[0], d[1], d[2]
    a = d[3 : 3 + n]
    count = 0
    for mask in range(1 << n):
        s = 0
        for i in range(n):
            if mask & (1 << i):
                s += a[i]
        if lo <= s <= hi:
            count += 1
    return str(count)
