import re
from itertools import combinations, product

from registry import check, ints


@check("b10-24", lambda r: ())
def _():
    suspect = {n for n in range(2, 200) if n in (2, 3) or (n % 2 and n % 3)}
    primes = {n for n in range(2, 200) if all(n % d for d in range(2, n))}
    return min(suspect ^ primes)


@check("b10-25", lambda r: (ints(r, r.randint(2, 9), -9, 9),))
def _(a):
    return max(y - x for x, y in combinations(a, 2))


def _tests(r):
    f = r.choice((lambda x: 6 // x, lambda x: x * x, lambda x: [1, 2, 3][x]))
    return f, [(r.randint(-4, 4), r.randint(0, 6)) for _ in range(r.randint(0, 8))]


@check("b10-26", _tests)
def _(f, tests):
    passed = 0
    for given, want in tests:
        try:
            passed += f(given) == want
        except (ZeroDivisionError, IndexError):
            continue
    return passed


def _table(r):
    rows = [
        r.choice(("An", "", " ", "Bình")) + r.choice((":", ":", ":", " ", "::")) + r.choice(("8", "10", "10.5", "0", "-1", "x", "", "7.25"))
        for _ in range(r.randint(1, 6))
    ]
    return "\n".join([str(len(rows)), *rows])


@check("b10-27", _table)
def _(text):
    rows = text.split("\n")[1:]
    ok = re.compile(r"[^:]*[^:\s][^:]*:(10|\d(\.\d+)?)")
    bad = [i for i, row in enumerate(rows, 1) if not ok.fullmatch(row)]
    return " ".join(map(str, bad)) or "OK"


def _versions(r):
    n = r.randint(1, 40)
    first = r.randint(1, n + 3)
    return n, lambda v: v >= first


@check("b10-28", _versions)
def _(n, broken):
    return next((v for v in range(1, n + 1) if broken(v)), -1)


SORTERS = (
    sorted,
    lambda a: a,
    lambda a: sorted(set(a)),
    lambda a: a.sort() or a,
    lambda a: sorted(a, reverse=True),
    lambda a: [a[0]] + sorted(a[1:]),
    lambda a: sorted(list(a)),
)


@check("b10-29", lambda r: (r.choice(SORTERS),))
def _(f):
    for size in range(5):
        for values in product(range(3), repeat=size):
            given = list(values)
            try:
                result = f(given)
            except IndexError:
                return False
            if result != sorted(values) or given != list(values):
                return False
    return True


@check("b10-30", lambda r: (ints(r, r.randint(0, 25), 0, 6),))
def _(a):
    return sum(x == y for x, y in combinations(a, 2))
