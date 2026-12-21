from collections import Counter, deque

from registry import check, ints

M = 1000000007


@check("b22-50", lambda r: (ints(r, r.randint(0, 60), -50, 50),))
def _(a):
    total = 0
    n = len(a)
    for i in range(n):
        lo = hi = a[i]
        for j in range(i, n):
            v = a[j]
            if v < lo:
                lo = v
            if v > hi:
                hi = v
            total += hi - lo
    return total % M


def _diff_ops(r):
    n = r.randint(1, 15)
    ops = []
    for _ in range(r.randint(0, 45)):
        u = r.randrange(n)
        v = r.randrange(n)
        if r.random() < 0.55:
            ops.append(("=", u, v, r.randint(-20, 20)))
        else:
            ops.append(("?", u, v))
    return n, ops


@check("b22-51", _diff_ops)
def _(n, ops):
    adj = [[] for _ in range(n)]

    def diff(u, v):
        # Returns x[u] - x[v] using BFS, or None if unreachable
        if u == v:
            return 0
        dist = {v: 0}
        q = deque([v])
        while q:
            cur = q.popleft()
            if cur == u:
                return dist[cur]
            for nxt, w in adj[cur]:
                if nxt not in dist:
                    dist[nxt] = dist[cur] + w
                    q.append(nxt)
        return None

    res = []
    for op in ops:
        if op[0] == "=":
            _, u, v, d = op
            cur = diff(u, v)
            if cur is None:
                # x[u] = x[v] + d  =>  v -> u has +d, u -> v has -d
                adj[v].append((u, d))
                adj[u].append((v, -d))
                res.append(True)
            else:
                res.append(cur == d)
        else:
            res.append(diff(op[1], op[2]))
    return res


def _grid_ops(r):
    rows = r.randint(1, 12)
    cols = r.randint(1, 12)
    ops = []
    for _ in range(r.randint(0, 45)):
        if r.random() < 0.5:
            ops.append(("+", r.randint(1, rows), r.randint(1, cols), r.randint(-30, 30)))
        else:
            x1 = r.randint(1, rows)
            x2 = r.randint(x1, rows)
            y1 = r.randint(1, cols)
            y2 = r.randint(y1, cols)
            ops.append(("?", x1, y1, x2, y2))
    return rows, cols, ops


@check("b22-52", _grid_ops)
def _(rows, cols, ops):
    grid = [[0] * (cols + 1) for _ in range(rows + 1)]
    res = []
    for op in ops:
        if op[0] == "+":
            _, x, y, v = op
            grid[x][y] += v
        else:
            _, x1, y1, x2, y2 = op
            s = 0
            for x in range(x1, x2 + 1):
                s += sum(grid[x][y1 : y2 + 1])
            res.append(s)
    return res


def _first_ge_ops(r):
    n = r.randint(1, 35)
    a = ints(r, n, -50, 50)
    ops = []
    for _ in range(r.randint(0, 45)):
        if r.random() < 0.4:
            ops.append(("S", r.randrange(n), r.randint(-50, 50)))
        else:
            l = r.randrange(n)
            ri = r.randint(l, n - 1)
            ops.append(("F", l, ri, r.randint(-55, 55)))
    return a, ops


@check("b22-53", _first_ge_ops)
def _(a, ops):
    arr = list(a)
    res = []
    for op in ops:
        if op[0] == "S":
            arr[op[1]] = op[2]
        else:
            _, l, ri, x = op
            found = -1
            for i in range(l, ri + 1):
                if arr[i] >= x:
                    found = i
                    break
            res.append(found)
    return res


def _max_xor_case(r):
    n = r.randint(0, 45)
    hi = r.choice([0, 7, 1023, (1 << 30) - 1])
    return (ints(r, n, 0, hi),)


@check("b22-54", _max_xor_case)
def _(a):
    best = 0
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            val = a[i] ^ a[j]
            if val > best:
                best = val
    return best


def _short_sub_case(r):
    n = r.randint(0, 50)
    return ints(r, n, -25, 25), r.randint(1, 60)


@check("b22-55", _short_sub_case)
def _(a, k):
    n = len(a)
    best = n + 1
    for i in range(n):
        s = 0
        for j in range(i, n):
            s += a[j]
            if s >= k and j - i + 1 < best:
                best = j - i + 1
                break
    return best if best <= n else -1


def _lazy_min_ops(r):
    n = r.randint(1, 35)
    a = ints(r, n, -50, 50)
    ops = []
    for _ in range(r.randint(0, 45)):
        l = r.randrange(n)
        ri = r.randint(l, n - 1)
        if r.random() < 0.5:
            ops.append(("+", l, ri, r.randint(-30, 30)))
        else:
            ops.append(("?", l, ri))
    return a, ops


@check("b22-57", _lazy_min_ops)
def _(a, ops):
    arr = list(a)
    res = []
    for op in ops:
        if op[0] == "+":
            _, l, ri, v = op
            for i in range(l, ri + 1):
                arr[i] += v
        else:
            _, l, ri = op
            res.append(min(arr[l : ri + 1]))
    return res


def _lazy_assign_ops(r):
    n = r.randint(1, 35)
    a = ints(r, n, -50, 50)
    ops = []
    for _ in range(r.randint(0, 45)):
        l = r.randrange(n)
        ri = r.randint(l, n - 1)
        if r.random() < 0.5:
            ops.append(("=", l, ri, r.choice([0, r.randint(-30, 30)])))
        else:
            ops.append(("?", l, ri))
    return a, ops


@check("b22-58", _lazy_assign_ops)
def _(a, ops):
    arr = list(a)
    res = []
    for op in ops:
        if op[0] == "=":
            _, l, ri, v = op
            for i in range(l, ri + 1):
                arr[i] = v
        else:
            _, l, ri = op
            res.append(sum(arr[l : ri + 1]))
    return res


def _dyn_conn_ops(r):
    n = r.randint(1, 18)
    ops = []
    pool = []
    for _ in range(r.randint(0, 50)):
        roll = r.random()
        if roll < 0.4:
            u = r.randrange(n)
            v = r.randrange(n)
            ops.append(("+", u, v))
            pool.append((u, v))
        elif roll < 0.7:
            if pool and r.random() < 0.8:
                u, v = r.choice(pool)
                if r.random() < 0.5:
                    u, v = v, u
                ops.append(("-", u, v))
            else:
                ops.append(("-", r.randrange(n), r.randrange(n)))
        else:
            ops.append(("?",))
    return n, ops


@check("b22-59", _dyn_conn_ops)
def _(n, ops):
    cnt = Counter()
    res = []
    for op in ops:
        if op[0] == "+":
            u, v = op[1], op[2]
            if u > v:
                u, v = v, u
            cnt[(u, v)] += 1
        elif op[0] == "-":
            u, v = op[1], op[2]
            if u > v:
                u, v = v, u
            if cnt[(u, v)] > 0:
                cnt[(u, v)] -= 1
                if cnt[(u, v)] == 0:
                    del cnt[(u, v)]
        else:
            adj = [[] for _ in range(n)]
            for u, v in cnt:
                adj[u].append(v)
                adj[v].append(u)
            seen = [False] * n
            comps = 0
            for s in range(n):
                if not seen[s]:
                    comps += 1
                    seen[s] = True
                    q = deque([s])
                    while q:
                        x = q.popleft()
                        for y in adj[x]:
                            if not seen[y]:
                                seen[y] = True
                                q.append(y)
            res.append(comps)
    return res


def _offline_kruskal_case(r):
    n = r.randint(1, 20)
    m = r.randint(0, 40)
    edges = [(r.randrange(n), r.randrange(n), r.randint(-10, 50)) for _ in range(m)]
    queries = [(r.randrange(n), r.randint(-15, 55)) for _ in range(r.randint(0, 30))]
    return n, edges, queries


@check("b22-60", _offline_kruskal_case)
def _(n, edges, queries):
    res = []
    for start, limit in queries:
        adj = [[] for _ in range(n)]
        for u, v, w in edges:
            if w <= limit:
                adj[u].append(v)
                adj[v].append(u)
        seen = {start}
        q = deque([start])
        while q:
            x = q.popleft()
            for y in adj[x]:
                if y not in seen:
                    seen.add(y)
                    q.append(y)
        res.append(len(seen))
    return res
