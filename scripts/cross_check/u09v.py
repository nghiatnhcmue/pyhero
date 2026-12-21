"""Lời giải thứ hai cho các bài VNOI chương 9 (src/data/vnoi/graded.ts)."""
from math import gcd

from registry import check


def _is_prime(x):
    return x >= 2 and all(x % d for d in range(2, int(x ** 0.5) + 1))


def _primes(r):
    lo = r.randint(1, 3000)
    return f"{lo} {lo + r.randint(0, 200)}\n"


@check("b9-61", _primes)
def _(stdin):
    lo, hi = map(int, stdin.split())
    return "\n".join(str(x) for x in range(lo, hi + 1) if _is_prime(x))


def _phi(r):
    t = r.randint(1, 5)
    return f"{t}\n" + "".join(f"{r.randint(1, 400)}\n" for _ in range(t))


@check("b9-62", _phi)
def _(stdin):
    ns = list(map(int, stdin.split()))[1:]
    return "\n".join(str(sum(1 for k in range(1, n + 1) if gcd(k, n) == 1)) for n in ns)


def _power(r):
    kind = r.randint(0, 3)
    if kind == 0:
        p = r.choice([2, 3, 5, 7, 11, 13, 97, 101, 997, 1009])
        q = r.randint(1, 12)
        return f"{p ** q}\n"
    if kind == 1:
        c = r.choice([4, 6, 8, 9, 10, 12, 15, 25, 49])
        return f"{c ** r.randint(1, 8)}\n"
    if kind == 2:
        p = r.choice([2, 3, 5, 7, 11])
        return f"{p ** r.randint(1, 6) * r.choice([1, 2, 3, 5, 7])}\n"
    return f"{r.randint(1, 10 ** 6)}\n"


@check("b9-63", _power)
def _(stdin):
    n = int(stdin)
    factors = {}
    d = 2
    while d * d <= n:
        while n % d == 0:
            factors[d] = factors.get(d, 0) + 1
            n //= d
        d += 1
    if n > 1:
        factors[n] = factors.get(n, 0) + 1
    if len(factors) == 1:
        (p, q), = factors.items()
        if q > 1:
            return f"{p} {q}"
    return "0"
