import math
from collections import Counter

from registry import check, ints


@check("b6-50", lambda r: (r.choice(([0, 2, 0, 4], [0, 3, -2], ints(r, r.randint(2, 8), -5, 5))),))
def _(a):
    n = len(a)
    return [math.prod(a[:i] + a[i + 1 :]) for i in range(n)]


@check("b6-51", lambda r: (ints(r, r.randint(0, 25), -5, 10),))
def _(a):
    out = []
    for i in range(len(a)):
        span = 1
        j = i - 1
        while j >= 0 and a[j] <= a[i]:
            span += 1
            j -= 1
        out.append(span)
    return out


@check("b6-52", lambda r: (ints(r, r.randint(1, 20), -10, 10),))
def _(a):
    n = len(a)
    return max(sum(i * a[(i + k) % n] for i in range(n)) for k in range(n))


@check("b6-53", lambda r: (ints(r, r.randint(0, 18), -2, r.randint(0, 4)),))
def _(a):
    counts = Counter(a)
    limit = len(a) // 3
    return sorted(val for val, cnt in counts.items() if cnt > limit)


@check("b6-54", lambda r: (ints(r, r.randint(1, 20), 1, 8),))
def _(a):
    total = sum(a)
    pref = set()
    s = 0
    for x in a[:-1]:
        s += x
        pref.add(s)
    suff = set()
    s = 0
    for x in reversed(a[1:]):
        s += x
        suff.add(s)
    pairs = sum(1 for p in pref if p in suff and 2 * p < total)
    center = 1 if total % 2 == 0 and (total // 2) in pref else 0
    blocks = 1 + 2 * pairs + center
    return len(a) - blocks


def _mountain_gen(r):
    if r.random() < 0.25:
        n = r.randint(1, 20)
        up = [r.randint(0, 5) for _ in range(n // 2)]
        return (up + up[::-1],)
    return (ints(r, r.randint(0, 22), 0, 6),)


@check("b6-55", _mountain_gen)
def _(a):
    n = len(a)
    best = 0
    for l in range(n):
        for r in range(l + 2, n):
            for p in range(l + 1, r):
                if all(a[k] < a[k + 1] for k in range(l, p)) and all(a[k] > a[k + 1] for k in range(p, r)):
                    if r - l + 1 > best:
                        best = r - l + 1
    return best


@check("b6-57", lambda r: (ints(r, r.randint(0, 22), 0, 9),))
def _(h):
    n = len(h)
    return sum(max(0, min(max(h[: i + 1]), max(h[i:])) - h[i]) for i in range(n))


@check("b6-58", lambda r: (ints(r, r.randint(1, 20), 0, 5),))
def _(diem):
    n = len(diem)
    candies = [1] * n
    changed = True
    while changed:
        changed = False
        for i in range(n):
            need = 1
            if i > 0 and diem[i] > diem[i - 1]:
                need = max(need, candies[i - 1] + 1)
            if i < n - 1 and diem[i] > diem[i + 1]:
                need = max(need, candies[i + 1] + 1)
            if need > candies[i]:
                candies[i] = need
                changed = True
    return sum(candies)


def _gas_gen(r):
    n = r.randint(1, 15)
    gas = ints(r, n, 0, 6)
    cost = ints(r, n, 0, 6)
    if r.random() < 0.3:
        # Force cases with equal sums / ties
        cost = gas[:]
        r.shuffle(cost)
    return (gas, cost)


@check("b6-59", _gas_gen)
def _(gas, cost):
    n = len(gas)
    for start in range(n):
        tank = 0
        ok = True
        for step in range(n):
            idx = (start + step) % n
            tank += gas[idx] - cost[idx]
            if tank < 0:
                ok = False
                break
        if ok:
            return start
    return -1


@check("b6-60", lambda r: (ints(r, r.randint(1, 22), -5, 10),))
def _(a):
    n = len(a)
    return max(j - i for i in range(n) for j in range(i, n) if a[i] <= a[j])
