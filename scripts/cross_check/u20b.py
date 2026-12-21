from collections import deque
import heapq

from registry import check, ints

VC = 10**18


def _k_stop_case(r):
    n = r.randint(1, 10)
    m = r.randint(0, n * 2)
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(0, 20)) for _ in range(m)]
    s = r.randint(1, n)
    t = r.randint(1, n)
    k = r.randint(0, min(8, n + 1))
    return n, edges, s, t, k


@check("b20-50", _k_stop_case)
def _(n, edges, s, t, k):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))
    max_edges = k + 1
    best_edges = [VC] * (n + 1)
    h = [(0, 0, s)]
    while h:
        d, e, u = heapq.heappop(h)
        if u == t:
            return d
        if e >= best_edges[u] or e == max_edges:
            continue
        best_edges[u] = e
        for v, w in adj[u]:
            if e + 1 < best_edges[v]:
                heapq.heappush(h, (d + w, e + 1, v))
    return -1


def _turn_grid_case(r):
    n, m = ints(r, 2, 1, 7)
    grid = []
    for i in range(n):
        row = []
        for j in range(m):
            if (i == 0 and j == 0) or (i == n - 1 and j == m - 1):
                row.append(".")
            else:
                row.append("#" if r.random() < 0.3 else ".")
        grid.append("".join(row))
    return (grid,)


@check("b20-51", _turn_grid_case)
def _(grid):
    n, m = len(grid), len(grid[0])
    if n == 1 and m == 1:
        return 0
    # Ray BFS: distance is minimum straight segments needed minus 1
    dist = [[-1] * m for _ in range(n)]
    dist[0][0] = 0
    q = deque([(0, 0)])
    while q:
        i, j = q.popleft()
        cur = dist[i][j]
        for di, dj in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            x, y = i + di, j + dj
            while 0 <= x < n and 0 <= y < m and grid[x][y] != "#":
                if dist[x][y] == -1:
                    dist[x][y] = cur + 1
                    if x == n - 1 and y == m - 1:
                        return cur
                    q.append((x, y))
                elif dist[x][y] <= cur:
                    break
                x += di
                y += dj
    return -1


def _free_k_case(r):
    n = r.randint(1, 12)
    m = r.randint(0, n * 2)
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(0, 25)) for _ in range(m)]
    return n, edges, r.randint(1, n), r.randint(1, n), r.randint(0, 6)


@check("b20-52", _free_k_case)
def _(n, edges, s, t, k):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))

    def relax_dijkstra(init_dist):
        dist = init_dist[:]
        h = [(dist[u], u) for u in range(1, n + 1) if dist[u] < VC]
        heapq.heapify(h)
        while h:
            d, u = heapq.heappop(h)
            if d > dist[u]:
                continue
            for v, w in adj[u]:
                if d + w < dist[v]:
                    dist[v] = d + w
                    heapq.heappush(h, (dist[v], v))
        return dist

    base = [VC] * (n + 1)
    base[s] = 0
    dp = relax_dijkstra(base)
    for _ in range(k):
        nxt = dp[:]
        for u, v, _ in edges:
            if dp[u] < nxt[v]:
                nxt[v] = dp[u]
            if dp[v] < nxt[u]:
                nxt[u] = dp[v]
        dp = relax_dijkstra(nxt)
    return dp[t] if dp[t] < VC else -1


def _min_cycle_case(r):
    n = r.randint(1, 12)
    m = r.randint(0, n * 2)
    edges = [(r.randint(0, n - 1), r.randint(0, n - 1), r.randint(1, 20)) for _ in range(m)]
    return n, edges


@check("b20-53", _min_cycle_case)
def _(n, edges):
    adj = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((v, w))
    ans = VC
    for s in range(n):
        dist = [VC] * n
        h = []
        for v, w in adj[s]:
            if w < dist[v]:
                dist[v] = w
                heapq.heappush(h, (w, v))
        while h:
            d, u = heapq.heappop(h)
            if d >= ans:
                break
            if u == s:
                ans = d
                break
            if d > dist[u]:
                continue
            for v, w in adj[u]:
                if d + w < dist[v]:
                    dist[v] = d + w
                    heapq.heappush(h, (dist[v], v))
    return ans if ans < VC else -1


def _effort_grid_case(r):
    n, m = ints(r, 2, 1, 7)
    grid = [[r.randint(0, 30) for _ in range(m)] for _ in range(n)]
    return (grid,)


@check("b20-54", _effort_grid_case)
def _(grid):
    n, m = len(grid), len(grid[0])

    def can(limit):
        seen = [[False] * m for _ in range(n)]
        seen[0][0] = True
        q = deque([(0, 0)])
        while q:
            i, j = q.popleft()
            if (i, j) == (n - 1, m - 1):
                return True
            for x, y in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
                if (
                    0 <= x < n
                    and 0 <= y < m
                    and not seen[x][y]
                    and abs(grid[x][y] - grid[i][j]) <= limit
                ):
                    seen[x][y] = True
                    q.append((x, y))
        return False

    vals = [x for row in grid for x in row]
    lo, hi = 0, max(vals) - min(vals)
    ans = hi
    while lo <= hi:
        mid = (lo + hi) // 2
        if can(mid):
            ans = mid
            hi = mid - 1
        else:
            lo = mid + 1
    return ans


def _edges_on_sp_case(r):
    n = r.randint(1, 12)
    m = r.randint(0, n * 2)
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(1, 15)) for _ in range(m)]
    return n, edges, r.randint(1, n), r.randint(1, n)


@check("b20-55", _edges_on_sp_case)
def _(n, edges, s, t):
    d = [[VC] * (n + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        d[i][i] = 0
    for u, v, w in edges:
        if w < d[u][v]:
            d[u][v] = w
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            if d[i][k] == VC:
                continue
            for j in range(1, n + 1):
                if d[k][j] < VC and d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    if d[s][t] == VC:
        return 0
    target = d[s][t]
    return sum(1 for u, v, w in edges if d[s][u] + w + d[v][t] == target)


def _fuel_case(r):
    n = r.randint(1, 10)
    m = r.randint(0, n * 2)
    cap = r.randint(1, 6)
    prices = [r.randint(1, 20) for _ in range(n)]
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(1, 6)) for _ in range(m)]
    return n, prices, edges, cap, r.randint(1, n), r.randint(1, n)


@check("b20-57", _fuel_case)
def _(n, prices, edges, cap, s, t):
    # SPFA allowing buying any valid integer amount of fuel at each station
    adj = [[] for _ in range(n + 1)]
    for u, v, d in edges:
        if d <= cap:
            adj[u].append((v, d))
            adj[v].append((u, d))
    dist = [[VC] * (cap + 1) for _ in range(n + 1)]
    dist[s][0] = 0
    q = deque([(s, 0)])
    in_q = {(s, 0)}
    while q:
        u, f = q.popleft()
        in_q.discard((u, f))
        cur = dist[u][f]
        price = prices[u - 1]
        for v, d in adj[u]:
            low_buy = max(0, d - f)
            for buy in range(low_buy, cap - f + 1):
                nf = f + buy - d
                nc = cur + buy * price
                if nc < dist[v][nf]:
                    dist[v][nf] = nc
                    if (v, nf) not in in_q:
                        in_q.add((v, nf))
                        q.append((v, nf))
    ans = min(dist[t])
    return ans if ans < VC else -1


def _shared_road_case(r):
    n = r.randint(1, 12)
    m = r.randint(0, n * 2)
    edges = [(r.randint(1, n), r.randint(1, n), r.randint(0, 20)) for _ in range(m)]
    return n, edges, r.randint(1, n), r.randint(1, n), r.randint(1, n)


@check("b20-58", _shared_road_case)
def _(n, edges, a, b, t):
    d = [[VC] * (n + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        d[i][i] = 0
    for u, v, w in edges:
        if w < d[u][v]:
            d[u][v] = w
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            if d[i][k] == VC:
                continue
            for j in range(1, n + 1):
                if d[k][j] < VC and d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    ans = min(d[a][x] + d[b][x] + d[x][t] for x in range(1, n + 1))
    return ans if ans < VC else -1


def _keys_grid_case(r):
    n, m = ints(r, 2, 2, 6)
    num_k = r.randint(0, 4)
    cells = []
    for i in range(n):
        row = []
        for j in range(m):
            roll = r.random()
            if roll < 0.2:
                row.append("#")
            elif num_k > 0 and roll < 0.35:
                row.append(chr(ord("a") + r.randint(0, num_k - 1)))
            elif num_k > 0 and roll < 0.5:
                row.append(chr(ord("A") + r.randint(0, num_k - 1)))
            else:
                row.append(".")
        cells.append(row)
    positions = [(i, j) for i in range(n) for j in range(m)]
    (si, sj), (ei, ej) = r.sample(positions, 2)
    cells[si][sj] = "S"
    cells[ei][ej] = "T"
    return (["".join(row) for row in cells],)


@check("b20-59", _keys_grid_case)
def _(grid):
    n, m = len(grid), len(grid[0])
    si = sj = 0
    for i in range(n):
        for j in range(m):
            if grid[i][j] == "S":
                si, sj = i, j
    start_keys = frozenset()
    dist = {(si, sj, start_keys): 0}
    h = [(0, si, sj, start_keys)]
    while h:
        d, i, j, keys = heapq.heappop(h)
        if grid[i][j] == "T":
            return d
        if d > dist[(i, j, keys)]:
            continue
        for x, y in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
            if 0 <= x < n and 0 <= y < m:
                ch = grid[x][y]
                if ch == "#":
                    continue
                if "A" <= ch <= "F" and ch.lower() not in keys:
                    continue
                nk = keys | {ch} if "a" <= ch <= "f" else keys
                st = (x, y, nk)
                if d + 1 < dist.get(st, VC):
                    dist[st] = d + 1
                    heapq.heappush(h, (d + 1, x, y, nk))
    return -1


def _timetable_case(r):
    n = r.randint(1, 12)
    m = r.randint(0, n * 2)
    edges = [
        (r.randint(1, n), r.randint(1, n), r.randint(1, 12), r.randint(1, 8))
        for _ in range(m)
    ]
    return n, edges, r.randint(1, n), r.randint(1, n)


@check("b20-60", _timetable_case)
def _(n, edges, s, t):
    # Bellman-Ford relaxation works because departure function is monotonic non-decreasing
    dist = [VC] * (n + 1)
    dist[s] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w, p in edges:
            if dist[u] < VC:
                arr = ((dist[u] + p - 1) // p) * p + w
                if arr < dist[v]:
                    dist[v] = arr
                    changed = True
            if dist[v] < VC:
                arr = ((dist[v] + p - 1) // p) * p + w
                if arr < dist[u]:
                    dist[u] = arr
                    changed = True
        if not changed:
            break
    return dist[t] if dist[t] < VC else -1
