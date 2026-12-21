from collections import deque
from itertools import combinations

from registry import check, ints


def _rotated(r):
    n = r.randint(0, 20)
    a = sorted(r.sample(range(-50, 51), n))
    if n > 0:
        shift = r.randint(0, n - 1)
        a = a[shift:] + a[:shift]
    x = r.choice(a) if a and r.random() < 0.7 else r.randint(-60, 60)
    return a, x


@check("b13-50", _rotated)
def _(a, x):
    return a.index(x) if x in a else -1


def _packages(r):
    w = ints(r, r.randint(1, 10), 1, 25)
    d = r.randint(1, len(w) + 5)
    return w, d


@check("b13-51", _packages)
def _(w, d):
    for cap in range(max(w), sum(w) + 1):
        days = 1
        load = 0
        for weight in w:
            if load + weight > cap:
                days += 1
                load = weight
            else:
                load += weight
        if days <= d:
            return cap
    return sum(w)


def _meetings(r):
    n = r.randint(0, 12)
    lich = []
    for _ in range(n):
        start = r.randint(0, 20)
        lich.append([start, start + r.randint(1, 10)])
    return (lich,)


@check("b13-52", _meetings)
def _(lich):
    if not lich:
        return 0
    lo = min(s for s, _ in lich)
    hi = max(e for _, e in lich)
    return max(sum(1 for s, e in lich if s <= t < e) for t in range(lo, hi))


def _kth_case(r):
    if r.random() < 0.15:
        v = r.randint(-5, 5)
        a = [v] * r.randint(1, 15)
    else:
        a = ints(r, r.randint(1, 25), -10, 10)
    return a, r.randint(0, len(a) - 1)


@check("b13-53", _kth_case)
def _(a, k):
    return sorted(a)[k]


def _distinct_arr(r):
    n = r.randint(0, 12)
    return (r.sample(range(-20, 21), n),)


@check("b13-54", _distinct_arr)
def _(a):
    n = len(a)
    if n <= 5:
        start = tuple(a)
        goal = tuple(sorted(a))
        if start == goal:
            return 0
        seen = {start}
        q = deque([(start, 0)])
        while q:
            cur, dist = q.popleft()
            for i in range(n):
                for j in range(i + 1, n):
                    nxt = list(cur)
                    nxt[i], nxt[j] = nxt[j], nxt[i]
                    t = tuple(nxt)
                    if t == goal:
                        return dist + 1
                    if t not in seen:
                        seen.add(t)
                        q.append((t, dist + 1))
    b = a[:]
    target = sorted(a)
    swaps = 0
    for i in range(n):
        if b[i] != target[i]:
            p = b.index(target[i], i + 1)
            b[i], b[p] = b[p], b[i]
            swaps += 1
    return swaps


def _schedule_case(r):
    n = r.randint(0, 10)
    lich = []
    for _ in range(n):
        start = r.randint(0, 15)
        lich.append([start, start + r.randint(1, 10)])
    return (lich,)


@check("b13-55", _schedule_case)
def _(lich):
    n = len(lich)
    for size in range(n, 0, -1):
        for chosen in combinations(lich, size):
            ordered = sorted(chosen)
            if all(ordered[i][1] <= ordered[i + 1][0] for i in range(size - 1)):
                return size
    return 0


def _two_sorted(r):
    m = r.randint(0, 12)
    n = r.randint(0, 12)
    if m == 0 and n == 0:
        n = 1
    return sorted(ints(r, m, -20, 20)), sorted(ints(r, n, -20, 20))


@check("b13-57", _two_sorted)
def _(a, b):
    c = sorted(a + b)
    mid = len(c) // 2
    if len(c) % 2 == 1:
        return float(c[mid])
    return (c[mid - 1] + c[mid]) / 2


def _mul_table(r):
    m = r.randint(1, 20)
    n = r.randint(1, 20)
    return m, n, r.randint(1, m * n)


@check("b13-58", _mul_table)
def _(m, n, k):
    return sorted(i * j for i in range(1, m + 1) for j in range(1, n + 1))[k - 1]


def _pair_dist(r):
    n = r.randint(2, 18)
    if r.random() < 0.2:
        a = ints(r, n, -3, 3)
    else:
        a = ints(r, n, -30, 30)
    return a, r.randint(1, n * (n - 1) // 2)


@check("b13-59", _pair_dist)
def _(a, k):
    return sorted(abs(a[i] - a[j]) for i, j in combinations(range(len(a)), 2))[k - 1]


def _range_sum(r):
    a = ints(r, r.randint(0, 20), -15, 15)
    u, v = r.randint(-40, 40), r.randint(-40, 40)
    return a, min(u, v), max(u, v)


@check("b13-60", _range_sum)
def _(a, lo, hi):
    return sum(lo <= sum(a[i:j]) <= hi for i in range(len(a)) for j in range(i + 1, len(a) + 1))
