from math import comb, factorial, prod

from registry import check


@check("b4-50", lambda r: str(r.randrange(3, 20, 2)))
def _(text):
    n = int(text)
    mid = n // 2
    grid = [["*" if abs(row - mid) + abs(col - mid) == mid else " " for col in range(n)] for row in range(n)]
    return "\n".join("".join(line).rstrip() for line in grid)


@check("b4-51", lambda r: str(r.randint(1, 20)))
def _(text):
    n = int(text)
    return "\n".join(" ".join(str(comb(i, j)) for j in range(i + 1)) for i in range(n))


def _amicable(r):
    special = [
        (220, 284),
        (284, 220),
        (1184, 1210),
        (1210, 1184),
        (6, 6),
        (28, 28),
        (1, 1),
        (1, 2),
        (2, 1),
    ]
    if r.random() < 0.25:
        return r.choice(special)
    return (r.randint(1, 1200), r.randint(1, 1200))


def _proper_sum(x):
    return sum(d for d in range(1, x) if x % d == 0)


@check("b4-52", _amicable)
def _(a, b):
    return a != b and _proper_sum(a) == b and _proper_sum(b) == a


def _tribo(r):
    if r.random() < 0.15:
        return f"{r.randint(0, 5)} {r.choice((1, 2, 5, 1000000007))}"
    return f"{r.randint(0, 80)} {r.randint(1, 10**9)}"


@check("b4-53", _tribo)
def _(text):
    n, m = map(int, text.split())
    seq = [0, 0, 1]
    while len(seq) <= n:
        seq.append(seq[-1] + seq[-2] + seq[-3])
    return seq[n] % m


def _pair_mod(r):
    if r.random() < 0.15:
        return f"{r.choice((1, 2, 3, 10))} {r.choice((1, 2, 3, 10, 20))}"
    return f"{r.randint(1, 70)} {r.randint(1, 25)}"


@check("b4-54", _pair_mod)
def _(text):
    n, k = map(int, text.split())
    return sum(1 for i in range(1, n + 1) for j in range(i + 1, n + 1) if (i + j) % k == 0)


@check("b4-55", lambda r: f"{r.randint(1, 60)} {r.randint(1, 20)} {r.choice((1, 2, 7, r.randint(1, 10**9)))}")
def _(text):
    n, k, m = map(int, text.split())
    return sum(i**k for i in range(1, n + 1)) % m


def _sos(r):
    if r.random() < 0.2:
        return str(r.choice((1, 2, 3, 4, 5, 10, 25, 50, 65, 100, 125)))
    return str(r.randint(1, 180))


@check("b4-57", _sos)
def _(text):
    n = int(text)
    return sum(1 for x in range(n + 1) for y in range(x, n + 1) if x * x + y * y == n)


def _digit_sum_range(r):
    if r.random() < 0.2:
        return str(r.choice((1, 9, 10, 19, 99, 100, 999, 1000)))
    return str(r.randint(1, 3000))


@check("b4-58", _digit_sum_range)
def _(text):
    n = int(text)
    return sum(int(ch) for k in range(1, n + 1) for ch in str(k))


def _sum_div_count(r):
    if r.random() < 0.2:
        return str(r.choice((1, 2, 4, 9, 10, 16, 25, 36, 100)))
    return str(r.randint(1, 220))


@check("b4-59", _sum_div_count)
def _(text):
    n = int(text)
    return sum(sum(1 for d in range(1, k + 1) if k % d == 0) for k in range(1, n + 1))


def _superfact_zeros(r):
    if r.random() < 0.2:
        return str(r.choice((1, 4, 5, 9, 10, 15, 24, 25, 50)))
    return str(r.randint(1, 55))


@check("b4-60", _superfact_zeros)
def _(text):
    n = int(text)
    s = str(prod(factorial(k) for k in range(1, n + 1)))
    return len(s) - len(s.rstrip("0"))
