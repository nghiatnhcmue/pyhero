from itertools import combinations
from math import prod

from registry import check, ints


def spans(n):
    return combinations(range(n + 1), 2)


@check("b14-24", lambda r: (ints(r, r.randint(1, 10), 1, 9), r.randint(1, 40)))
def _(a, s):
    return min((j - i for i, j in spans(len(a)) if sum(a[i:j]) >= s), default=0)


@check("b14-25", lambda r: (ints(r, r.randint(1, 10), -1, 1),))
def _(a):
    return sum(sum(a[:i]) == sum(a[i:j]) == sum(a[j:]) for i, j in combinations(range(1, len(a)), 2))


@check("b14-26", lambda r: (r.randint(1, 400),))
def _(n):
    return max(range(1, n + 1), key=lambda x: (sum(x % d == 0 for d in range(1, x + 1)), -x))


@check("b14-27", lambda r: (ints(r, r.randint(2, 12), 0, 12),))
def _(h):
    return max((j - i) * min(h[i], h[j]) for i, j in combinations(range(len(h)), 2))


@check("b14-28", lambda r: (ints(r, r.randint(0, 12), 0, 3), r.randint(1, 5)))
def _(a, k):
    return sum(max(a[i:j].count(x) for x in a[i:j]) >= k for i, j in spans(len(a)))


@check("b14-29", lambda r: (lambda left: (left, left + r.randint(0, 120)))(r.randint(1, 3000)))
def _(left, right):
    return sum(x > 1 and all(x % d for d in range(2, int(x**0.5) + 1)) for x in range(left, right + 1))


@check("b14-30", lambda r: (ints(r, r.randint(0, 10), 1, 6), r.randint(0, 200)))
def _(a, x):
    return sum(prod(a[i:j]) < x for i, j in spans(len(a)))
