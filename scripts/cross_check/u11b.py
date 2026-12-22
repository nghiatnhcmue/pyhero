from collections import Counter

from registry import check, ints


@check("b11-50", lambda r: ([ints(r, r.randint(0, 5), -2, 3) for _ in range(r.randint(0, 10))],))
def _(ds):
    seen = []
    for group in ds:
        key = tuple(sorted(set(group)))
        if key not in seen:
            seen.append(key)
    return len(seen)


@check("b11-51", lambda r: ("".join(r.choice("abcde") for _ in range(r.randint(0, 18))), r.randint(0, 5)))
def _(s, k):
    n = len(s)
    return max((j - i for i in range(n) for j in range(i + 1, n + 1) if len(set(s[i:j])) <= k), default=0)


@check("b11-52", lambda r: (ints(r, r.randint(0, 16), -4, 4), r.randint(-6, 6)))
def _(a, s):
    n = len(a)
    total = 0
    for i in range(n):
        for j in range(i + 1, n):
            for l in range(j + 1, n):
                if a[i] + a[j] + a[l] == s:
                    total += 1
    return total


@check("b11-53", lambda r: (ints(r, r.randint(0, 15), -5, 5), r.randint(1, 6)))
def _(a, k):
    n = len(a)
    return sum(sum(a[i:j]) % k == 0 for i in range(n) for j in range(i + 1, n + 1))


def _graph_query(r):
    nv = r.randint(2, 9)
    verts = list(range(1, nv + 1))
    m = r.randint(0, nv * 2)
    edges = []
    for _ in range(m):
        u, v = r.sample(verts, 2)
        edges.append([u, v])
    return edges, r.randint(0, nv + 1), r.randint(0, nv + 1)


@check("b11-54", _graph_query)
def _(edges, u, v):
    parent = {}

    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    if u == v:
        return True
    for x, y in edges:
        rx, ry = find(x), find(y)
        if rx != ry:
            parent[rx] = ry
    return u in parent and v in parent and find(u) == find(v)


def _lru_ops(r):
    cap = r.randint(1, 4)
    keys = [1, 2, 3, 4, 5] if r.random() < 0.7 else ["a", "b", "c", "d"]
    ops = []
    for _ in range(r.randint(0, 20)):
        if r.random() < 0.45:
            ops.append(["get", r.choice(keys)])
        else:
            ops.append(["put", r.choice(keys), r.randint(0, 50)])
    return cap, ops


@check("b11-55", _lru_ops)
def _(cap, ops):
    entries = []
    out = []
    for op in ops:
        if op[0] == "get":
            k = op[1]
            idx = next((i for i, (ek, _) in enumerate(entries) if ek == k), -1)
            if idx == -1:
                out.append(-1)
            else:
                pair = entries.pop(idx)
                entries.append(pair)
                out.append(pair[1])
        else:
            k, v = op[1], op[2]
            idx = next((i for i, (ek, _) in enumerate(entries) if ek == k), -1)
            if idx != -1:
                entries.pop(idx)
            elif len(entries) == cap:
                entries.pop(0)
            entries.append((k, v))
    return out


@check("b11-57", lambda r: (ints(r, r.randint(0, 15), -3, 3), r.randint(-5, 5)))
def _(a, s):
    n = len(a)
    return max((j - i for i in range(n) for j in range(i + 1, n + 1) if sum(a[i:j]) == s), default=0)


@check("b11-58", lambda r: (ints(r, r.randint(0, 16), -2, 3), r.randint(0, 6)))
def _(a, k):
    n = len(a)
    return sum(len(set(a[i:j])) == k for i in range(n) for j in range(i + 1, n + 1))


@check("b11-59", _graph_query)
def _(edges, u, v):
    if u == v:
        return 0
    nodes = {u, v}
    for x, y in edges:
        nodes.add(x)
        nodes.add(y)
    dist = {x: float("inf") for x in nodes}
    dist[u] = 0
    for _ in range(len(nodes) - 1):
        changed = False
        for x, y in edges:
            if dist[x] + 1 < dist[y]:
                dist[y] = dist[x] + 1
                changed = True
            if dist[y] + 1 < dist[x]:
                dist[x] = dist[y] + 1
                changed = True
        if not changed:
            break
    return -1 if dist[v] == float("inf") else dist[v]


@check(
    "b11-60",
    lambda r: (
        "".join(r.choice("abABc") for _ in range(r.randint(0, 20))),
        "".join(r.choice("abABc") for _ in range(r.randint(0, 5))),
    ),
)
def _(s, p):
    m = len(p)
    if m == 0 or m > len(s):
        return []
    target = Counter(p)
    return [i for i in range(len(s) - m + 1) if Counter(s[i : i + m]) == target]
