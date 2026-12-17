from collections import deque
import heapq

from registry import check, ints

M = 1000000007
VC = 10**18


def _undirected_weighted(r, max_n=12, min_w=1, max_w=20):
    n = r.randint(1, max_n)
    m = r.randint(0, n * 2)
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(min_w, max_w)) for _ in range(m)]
    return n, edges, r.randint(1, n), r.randint(1, n)


@check("b20-24", lambda r: _undirected_weighted(r, max_n=14, min_w=1, max_w=25))
def _(n, edges, s, t):
    if s == t:
        return -1

    def can(limit):
        adj = [[] for _ in range(n + 1)]
        for u, v, w in edges:
            if w >= limit:
                adj[u].append(v)
                adj[v].append(u)
        seen = {s}
        q = deque([s])
        while q:
            u = q.popleft()
            if u == t:
                return True
            for v in adj[u]:
                if v not in seen:
                    seen.add(v)
                    q.append(v)
        return False

    lo, hi = 1, max((w for _, _, w in edges), default=0)
    ans = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if can(mid):
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans


def _directed_weighted(r, max_n=12, min_w=1, max_w=20):
    n = r.randint(1, max_n)
    m = r.randint(0, n * 2)
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(min_w, max_w)) for _ in range(m)]
    return n, edges, r.randint(1, n), r.randint(1, n)


@check("b20-25", lambda r: _directed_weighted(r, max_n=14, min_w=1, max_w=25))
def _(n, edges, s, t):
    def dijkstra(src, rev=False):
        adj = [[] for _ in range(n + 1)]
        for u, v, w in edges:
            if rev:
                adj[v].append((u, w))
            else:
                adj[u].append((v, w))
        dist = [VC] * (n + 1)
        dist[src] = 0
        h = [(0, src)]
        while h:
            d, u = heapq.heappop(h)
            if d > dist[u]:
                continue
            for v, w in adj[u]:
                if d + w < dist[v]:
                    dist[v] = d + w
                    heapq.heappush(h, (dist[v], v))
        return dist

    d_from_s = dijkstra(s, rev=False)
    d_to_t = dijkstra(t, rev=True)
    ans = d_from_s[t]
    for u, v, w in edges:
        if d_from_s[u] < VC and d_to_t[v] < VC:
            ans = min(ans, d_from_s[u] + w // 2 + d_to_t[v])
    return ans if ans < VC else -1


@check("b20-26", lambda r: _directed_weighted(r, max_n=7, min_w=1, max_w=12))
def _(n, edges, s, t):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))

    best = VC
    cnt = 0
    seen = [False] * (n + 1)
    seen[s] = True

    def dfs(u, dist):
        nonlocal best, cnt
        if dist > best:
            return
        if u == t:
            if dist < best:
                best = dist
                cnt = 1
            elif dist == best:
                cnt += 1
            return
        for v, w in adj[u]:
            if not seen[v]:
                seen[v] = True
                dfs(v, dist + w)
                seen[v] = False

    dfs(s, 0)
    if best == VC:
        return (-1, 0)
    return (best, cnt % M)


@check("b20-27", lambda r: _undirected_weighted(r, max_n=10, min_w=0, max_w=15))
def _(n, edges, s, t):
    max_steps = 2 * n
    dp = [[VC] * (n + 1) for _ in range(max_steps + 1)]
    dp[0][s] = 0
    for step in range(1, max_steps + 1):
        prev = dp[step - 1]
        cur = dp[step]
        for u, v, w in edges:
            if prev[u] + w < cur[v]:
                cur[v] = prev[u] + w
            if prev[v] + w < cur[u]:
                cur[u] = prev[v] + w
    ans = min(dp[step][t] for step in range(0, max_steps + 1, 2))
    return ans if ans < VC else -1


def _unlock_case(r):
    n = r.randint(1, 10)
    m = r.randint(0, n * 2)
    edges = [(r.randint(0, n - 1), r.randint(0, n - 1), r.randint(0, 15)) for _ in range(m)]
    order = list(range(n))
    r.shuffle(order)
    return n, edges, order


@check("b20-28", _unlock_case)
def _(n, edges, order):
    opened = set()
    res = []
    for k in order:
        opened.add(k)
        adj = {u: [] for u in opened}
        for u, v, w in edges:
            if u in opened and v in opened:
                adj[u].append((v, w))
                adj[v].append((u, w))
        total = 0
        for src in opened:
            dist = {u: VC for u in opened}
            dist[src] = 0
            h = [(0, src)]
            while h:
                d, u = heapq.heappop(h)
                if d > dist[u]:
                    continue
                for v, w in adj[u]:
                    if d + w < dist[v]:
                        dist[v] = d + w
                        heapq.heappush(h, (dist[v], v))
            total += sum(dist[v] for v in opened if v != src and dist[v] < VC)
        res.append(total)
    return res


@check("b20-29", lambda r: _undirected_weighted(r, max_n=10, min_w=1, max_w=15))
def _(n, edges, s, t):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))
    dists = [[] for _ in range(n + 1)]
    h = [(0, s)]
    while h:
        d, u = heapq.heappop(h)
        if len(dists[u]) >= 2 or (dists[u] and dists[u][-1] == d):
            continue
        dists[u].append(d)
        if u == t and len(dists[t]) == 2:
            return dists[t][1]
        for v, w in adj[u]:
            if len(dists[v]) < 2:
                heapq.heappush(h, (d + w, v))
    return -1


def _wall_grid(r):
    n, m = ints(r, 2, 1, 7)
    grid = []
    for i in range(n):
        row = []
        for j in range(m):
            if (i == 0 and j == 0) or (i == n - 1 and j == m - 1):
                row.append(".")
            else:
                row.append("#" if r.random() < 0.45 else ".")
        grid.append("".join(row))
    k = r.randint(0, 5)
    return grid, k


@check("b20-30", _wall_grid)
def _(grid, k):
    n, m = len(grid), len(grid[0])
    dist = [[[VC] * (k + 1) for _ in range(m)] for _ in range(n)]
    dist[0][0][0] = 0
    h = [(0, 0, 0, 0)]
    while h:
        d, i, j, used = heapq.heappop(h)
        if (i, j) == (n - 1, m - 1):
            return d
        if d > dist[i][j][used]:
            continue
        for x, y in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
            if 0 <= x < n and 0 <= y < m:
                nu = used + (1 if grid[x][y] == "#" else 0)
                if nu <= k and d + 1 < dist[x][y][nu]:
                    dist[x][y][nu] = d + 1
                    heapq.heappush(h, (d + 1, x, y, nu))
    return -1
