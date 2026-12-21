"""Lời giải thứ hai cho các bài VNOI chương 20 (src/data/vnoi/graded.ts)."""
from itertools import combinations

from registry import check


def _pairs(r, n, extra):
    """Cặp đỉnh khác nhau, không lặp: một đường nối 1..n để liên thông, thêm vài cặp ngẫu nhiên."""
    chain = [(i, i + 1) for i in range(1, n)]
    rest = [p for p in combinations(range(1, n + 1), 2) if p[1] != p[0] + 1]
    return chain + r.sample(rest, min(len(rest), extra))


def _school(r):
    n = r.randint(1, 7)
    edges = []
    for u, v in _pairs(r, n, r.randint(0, 8)):
        kind = 2 if (v == u + 1 or r.random() < 0.5) else 1
        if r.random() < 0.5:
            u, v = v, u
        edges.append((kind, u, v, r.randint(1, 4)))
        if r.random() < 0.2:
            edges.append((r.randint(1, 2), u, v, r.randint(1, 4)))
    return f"{n} {len(edges)}\n" + "".join(f"{k} {u} {v} {l}\n" for k, u, v, l in edges)


@check("b20-61", _school)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, m = data[0], data[1]
    arcs = []
    for i in range(m):
        k, u, v, l = data[2 + 4 * i: 6 + 4 * i]
        arcs.append((u, v, l))
        if k == 2:
            arcs.append((v, u, l))
    inf = float("inf")
    d = [[inf] * (n + 1) for _ in range(n + 1)]
    for v in range(1, n + 1):
        d[v][v] = 0
    for u, v, l in arcs:
        d[u][v] = min(d[u][v], l)
    for w in range(1, n + 1):
        for u in range(1, n + 1):
            for v in range(1, n + 1):
                d[u][v] = min(d[u][v], d[u][w] + d[w][v])
    dist = d[1]
    cnt = [0] * (n + 1)
    cnt[1] = 1
    for v in sorted(range(1, n + 1), key=lambda x: dist[x]):
        if v != 1:
            cnt[v] = sum(cnt[u] for u, x, l in arcs if x == v and dist[u] + l == dist[v])
    return f"{dist[n]} {cnt[n]}"


def _city(r):
    n = r.randint(2, 8)
    edges = [(u, v, r.randint(1, 20)) for u, v in _pairs(r, n, r.randint(0, 10))]
    r.shuffle(edges)
    return f"{n} {len(edges)}\n" + "".join(f"{u} {v} {t}\n" for u, v, t in edges)


@check("b20-62", _city)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, m = data[0], data[1]
    edges = [tuple(data[2 + 3 * i: 5 + 3 * i]) for i in range(m)]

    def connected(limit):
        adj = {v: [] for v in range(1, n + 1)}
        for u, v, t in edges:
            if t <= limit:
                adj[u].append(v)
                adj[v].append(u)
        seen, stack = {1}, [1]
        while stack:
            for w in adj[stack.pop()]:
                if w not in seen:
                    seen.add(w)
                    stack.append(w)
        return len(seen) == n

    return str(min(t for _, _, t in edges if connected(t)))


def _bus(r):
    n = r.randint(2, 7)
    edges = [(u, v, r.randint(0, 15)) for u, v in _pairs(r, n, r.randint(0, 8))]
    k = r.randint(1, 3)
    s, t = r.randint(1, n), r.randint(1, n)
    return f"{n} {len(edges)} {k} {s} {t}\n" + "".join(f"{u} {v} {c}\n" for u, v, c in edges)


@check("b20-63", _bus)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, m, k, s, t = data[:5]
    edges = [tuple(data[5 + 3 * i: 8 + 3 * i]) for i in range(m)]
    inf = float("inf")
    # Bellman-Ford theo lớp: best[x][v] là chi phí nhỏ nhất tới v khi dùng đúng tối đa x vé
    best = [[inf] * (n + 1) for _ in range(k + 1)]
    best[0][s] = 0
    for _ in range(n * (k + 1) + 1):
        for x in range(k + 1):
            for u, v, c in edges:
                for a, b in ((u, v), (v, u)):
                    if best[x][a] + c < best[x][b]:
                        best[x][b] = best[x][a] + c
                    if x < k and best[x][a] < best[x + 1][b]:
                        best[x + 1][b] = best[x][a]
    return str(min(best[x][t] for x in range(k + 1)))


def _mst(r):
    n = r.randint(2, 8)
    edges = [(u, v, r.randint(0, 12)) for u, v in _pairs(r, n, r.randint(0, 10))]
    r.shuffle(edges)
    return f"{n} {len(edges)}\n" + "".join(f"{u} {v} {c}\n" for u, v, c in edges)


@check("b20-64", _mst)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, m = data[0], data[1]
    inf = float("inf")
    w = [[inf] * (n + 1) for _ in range(n + 1)]
    for i in range(m):
        u, v, c = data[2 + 3 * i: 5 + 3 * i]
        w[u][v] = w[v][u] = min(w[u][v], c)
    # Prim O(n^2)
    used = [False] * (n + 1)
    best = [inf] * (n + 1)
    best[1] = 0
    total = 0
    for _ in range(n):
        u = min((v for v in range(1, n + 1) if not used[v]), key=lambda v: best[v])
        used[u] = True
        total += best[u]
        for v in range(1, n + 1):
            if not used[v] and w[u][v] < best[v]:
                best[v] = w[u][v]
    return str(total)
