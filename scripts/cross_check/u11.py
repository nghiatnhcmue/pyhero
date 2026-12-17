from itertools import combinations, product

from registry import check, ints


@check("b11-24", lambda r: (r.sample(range(-15, 16), r.randint(0, 15)), r.randint(1, 8)))
def _(a, k):
    return sum(abs(x - y) == k for x, y in combinations(a, 2))


@check("b11-25", lambda r: (ints(r, r.randint(0, 14), 0, 6),))
def _(a):
    n = len(a)
    return max((j - i for i in range(n) for j in range(i + 1, n + 1) if len(set(a[i:j])) == j - i), default=0)


@check("b11-26", lambda r: (["".join(r.choice("abc") for _ in range(r.randint(1, 3))) for _ in range(r.randint(0, 10))],))
def _(words):
    groups = []
    for w in words:
        for g in groups:
            if len(g[0]) == len(w) and all(g[0].count(c) == w.count(c) for c in w):
                g.append(w)
                break
        else:
            groups.append([w])
    return groups


@check("b11-27", lambda r: ([r.choice("abcdef") for _ in range(r.randint(0, 14))], r.randint(0, 7)))
def _(items, k):
    left = sorted(set(items))
    ranked = []
    while left and len(ranked) < k:
        best = max(items.count(x) for x in left)
        pick = next(x for x in left if items.count(x) == best)
        left.remove(pick)
        ranked.append(pick)
    return ranked


@check("b11-28", lambda r: (ints(r, r.randint(0, 12), -3, 3), r.randint(-4, 4)))
def _(a, s):
    n = len(a)
    return sum(sum(a[i:j]) == s for i in range(n) for j in range(i + 1, n + 1))


@check("b11-29", lambda r: (ints(r, r.randint(0, 14), -8, 12),))
def _(a):
    best = run = 0
    last = None
    for x in sorted(set(a)):
        run = run + 1 if last is not None and x == last + 1 else 1
        best, last = max(best, run), x
    return best


@check("b11-30", lambda r: (*(ints(r, r.randint(0, 5), -4, 4) for _ in range(4)), r.randint(-6, 6)))
def _(a, b, c, d, s):
    return sum(sum(t) == s for t in product(a, b, c, d))
