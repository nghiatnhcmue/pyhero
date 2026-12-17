import heapq
import math
from collections import deque

from registry import check, ints

M = 1000000007


@check("b22-24", lambda r: (ints(r, r.randint(0, 60), -50, 50),))
def _(a):
    total = 0
    for i in range(len(a)):
        m = a[i]
        for j in range(i, len(a)):
            if a[j] < m:
                m = a[j]
            total += m
    return total % M


def _graph(r):
    n = r.randint(1, 30)
    m = r.randint(0, 50)
    edges = [(r.randrange(n), r.randrange(n)) for _ in range(m)]
    return n, edges


@check("b22-25", _graph)
def _(n, edges):
    adj = [[] for _ in range(n)]
    res = []
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
        seen = [False] * n
        comps = 0
        best = 0
        for s in range(n):
            if not seen[s]:
                comps += 1
                seen[s] = True
                q = deque([s])
                sz = 0
                while q:
                    x = q.popleft()
                    sz += 1
                    for y in adj[x]:
                        if not seen[y]:
                            seen[y] = True
                            q.append(y)
                if sz > best:
                    best = sz
        res.append((comps, best))
    return res


def _gcd_queries(r):
    n = r.randint(1, 40)
    a = ints(r, n, 1, 120)
    ops = []
    for _ in range(r.randint(0, 40)):
        if r.random() < 0.4:
            ops.append(("S", r.randrange(n), r.randint(1, 120)))
        else:
            l = r.randrange(n)
            ri = r.randint(l, n - 1)
            ops.append(("G", l, ri))
    return a, ops


@check("b22-26", _gcd_queries)
def _(a, ops):
    arr = list(a)
    res = []
    for kind, x, y in ops:
        if kind == "S":
            arr[x] = y
        else:
            res.append(math.gcd(*arr[x : y + 1]))
    return res


@check("b22-27", lambda r: ("".join(r.choice("abcd") for _ in range(r.randint(0, 45))),))
def _(s):
    return len({s[i:j] for i in range(len(s)) for j in range(i + 1, len(s) + 1)})


def _mst_extra(r):
    n = r.randint(1, 25)
    existing = [(r.randrange(n), r.randrange(n)) for _ in range(r.randint(0, n))]
    cand = [(r.randrange(n), r.randrange(n), r.randint(0, 50)) for _ in range(r.randint(0, 40))]
    return n, existing, cand


@check("b22-28", _mst_extra)
def _(n, existing, cand):
    adj = [[] for _ in range(n)]
    for u, v in existing:
        adj[u].append((0, v))
        adj[v].append((0, u))
    for u, v, w in cand:
        adj[u].append((w, v))
        adj[v].append((w, u))
    seen = set()
    heap = [(0, 0)]
    total = 0
    while heap and len(seen) < n:
        w, u = heapq.heappop(heap)
        if u in seen:
            continue
        seen.add(u)
        total += w
        for nw, v in adj[u]:
            if v not in seen:
                heapq.heappush(heap, (nw, v))
    return total if len(seen) == n else -1


def _range_ops(r):
    n = r.randint(1, 40)
    ops = []
    for _ in range(r.randint(0, 40)):
        l = r.randint(1, n)
        ri = r.randint(l, n)
        if r.random() < 0.5:
            ops.append(("+", l, ri, r.randint(-50, 50)))
        else:
            ops.append(("?", l, ri))
    return n, ops


@check("b22-29", _range_ops)
def _(n, ops):
    arr = [0] * (n + 1)
    res = []
    for kind, l, ri, *rest in ops:
        if kind == "+":
            v = rest[0]
            for i in range(l, ri + 1):
                arr[i] += v
        else:
            res.append(sum(arr[l : ri + 1]))
    return res


def _kadane_queries(r):
    n = r.randint(1, 40)
    a = ints(r, n, -50, 50)
    ops = []
    for _ in range(r.randint(0, 40)):
        if r.random() < 0.4:
            ops.append(("S", r.randrange(n), r.randint(-50, 50)))
        else:
            l = r.randrange(n)
            ri = r.randint(l, n - 1)
            ops.append(("Q", l, ri))
    return a, ops


@check("b22-30", _kadane_queries)
def _(a, ops):
    arr = list(a)
    res = []
    for kind, x, y in ops:
        if kind == "S":
            arr[x] = y
        else:
            cur = best = arr[x]
            for v in arr[x + 1 : y + 1]:
                cur = max(v, cur + v)
                if cur > best:
                    best = cur
            res.append(best)
    return res
