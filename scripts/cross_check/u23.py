from collections import deque
from functools import lru_cache
import heapq

from registry import check, ints


def _b24_data(r):
    n = r.randint(1, 12)
    k = r.randint(1, 10)
    a = ints(r, n, -15, 15)
    return f"{n} {k}\n" + " ".join(map(str, a))


@check("b23-24", _b24_data)
def _(text):
    d = list(map(int, text.split()))
    n, k = d[0], d[1]
    a = d[2 : 2 + n]
    count = 0
    for i in range(n):
        total = 0
        for j in range(i, n):
            total += a[j]
            if total % k == 0:
                count += 1
    return str(count)


def _b25_data(r):
    n = r.randint(1, 14)
    d = r.randint(0, 12)
    a = ints(r, n, -15, 15)
    return f"{n} {d}\n" + " ".join(map(str, a))


@check("b23-25", _b25_data)
def _(text):
    vals = list(map(int, text.split()))
    n, d = vals[0], vals[1]
    a = vals[2 : 2 + n]
    return str(max(sum(lo <= y <= lo + d for y in a) for lo in a))


def _b26_data(r):
    lich = []
    for _ in range(r.randint(0, 14)):
        s = r.randint(0, 20)
        e = s + r.randint(1, 10)
        lich.append((s, e))
    return (lich,)


@check("b23-26", _b26_data)
def _(lich):
    if not lich:
        return 0
    points = {s for s, _ in lich}
    return max(sum(a <= t < b for a, b in lich) for t in points)


def _b27_data(r):
    n = r.randint(1, 7)
    m = r.randint(1, 7)
    rows = ["".join("#" if r.random() < 0.25 else "." for _ in range(m)) for _ in range(n)]
    return f"{n} {m}\n" + "\n".join(rows)


@check("b23-27", _b27_data)
def _(text):
    d = text.split()
    n, m = int(d[0]), int(d[1])
    grid = d[2 : 2 + n]
    mod = 1000000007

    @lru_cache(maxsize=None)
    def ways(i, j):
        if i >= n or j >= m or grid[i][j] == "#":
            return 0
        if i == n - 1 and j == m - 1:
            return 1
        return (ways(i + 1, j) + ways(i, j + 1)) % mod

    return str(ways(0, 0))


def _b28_data(r):
    n = r.randint(1, 10)
    k = r.randint(1, n)
    a = ints(r, n, 1, 20)
    return f"{n} {k}\n" + " ".join(map(str, a))


@check("b23-28", _b28_data)
def _(text):
    d = list(map(int, text.split()))
    n, k = d[0], d[1]
    a = d[2 : 2 + n]
    inf = 10**18
    dp = [[inf] * (k + 1) for _ in range(n + 1)]
    dp[0][0] = 0
    for i in range(1, n + 1):
        for seg in range(1, min(i, k) + 1):
            cur = 0
            for j in range(i - 1, seg - 2, -1):
                cur += a[j]
                dp[i][seg] = min(dp[i][seg], max(dp[j][seg - 1], cur))
    return str(min(dp[n][1 : k + 1]))


def _b29_data(r):
    n = r.randint(1, 9)
    m = r.randint(0, 14)
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(1, 30)) for _ in range(m)]
    lines = [f"{n} {m}"] + [f"{u} {v} {w}" for u, v, w in edges]
    return "\n".join(lines)


@check("b23-29", _b29_data)
def _(text):
    d = list(map(int, text.split()))
    n, m = d[0], d[1]
    if n == 1:
        return "-1"
    adj = [[] for _ in range(n + 1)]
    weights = set()
    for i in range(m):
        u, v, w = d[2 + 3 * i], d[2 + 3 * i + 1], d[2 + 3 * i + 2]
        adj[u].append((v, w))
        adj[v].append((u, w))
        weights.add(w)

    def can(limit):
        seen = {1}
        q = deque([1])
        while q:
            u = q.popleft()
            if u == n:
                return True
            for v, w in adj[u]:
                if w >= limit and v not in seen:
                    seen.add(v)
                    q.append(v)
        return False

    ws = sorted(weights)
    lo, hi = 0, len(ws) - 1
    ans = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if can(ws[mid]):
            ans = ws[mid]
            lo = mid + 1
        else:
            hi = mid - 1
    return str(ans)


def _b30_data(r):
    n = r.randint(1, 8)
    m = r.randint(0, 15)
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(0, 30)) for _ in range(m)]
    lines = [f"{n} {m}"] + [f"{u} {v} {w}" for u, v, w in edges]
    return "\n".join(lines)


@check("b23-30", _b30_data)
def _(text):
    d = list(map(int, text.split()))
    n, m = d[0], d[1]
    fwd = [[] for _ in range(n + 1)]
    rev = [[] for _ in range(n + 1)]
    edges = []
    for i in range(m):
        u, v, w = d[2 + 3 * i], d[2 + 3 * i + 1], d[2 + 3 * i + 2]
        fwd[u].append((v, w))
        rev[v].append((u, w))
        edges.append((u, v, w))

    inf = 10**18

    def dijkstra(adj, start):
        dist = [inf] * (n + 1)
        dist[start] = 0
        h = [(0, start)]
        while h:
            cost, u = heapq.heappop(h)
            if cost > dist[u]:
                continue
            for v, w in adj[u]:
                if cost + w < dist[v]:
                    dist[v] = cost + w
                    heapq.heappush(h, (dist[v], v))
        return dist

    d1 = dijkstra(fwd, 1)
    dn = dijkstra(rev, n)
    best = d1[n]
    for u, v, _w in edges:
        if d1[u] < inf and dn[v] < inf:
            best = min(best, d1[u] + dn[v])
    return str(best if best < inf else -1)
