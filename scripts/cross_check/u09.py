from datetime import date, timedelta
from fractions import Fraction
from math import gcd, isqrt

from registry import check


def _fractions(r):
    return "\n".join(f"{r.randint(-12, 12)} {r.randint(1, 12)}" for _ in range(2))


@check("b9-24", _fractions)
def _(text):
    a, b, c, d = map(int, text.split())
    s = Fraction(a, b) + Fraction(c, d)
    return f"{s.numerator} {s.denominator}"


def _date(r):
    d = date(1, 1, 1) + timedelta(days=r.randint(0, 800000))
    return d.day, d.month, d.year


@check("b9-25", _date)
def _(d, m, y):
    return date(y, m, d).weekday() + 2


@check("b9-26", lambda r: (r.choice((r.randint(0, 50), r.randint(0, 10**6))),))
def _(c):
    x = 100.0
    for _step in range(200):
        x -= (x**3 + x - c) / (3 * x * x + 1)
    return abs(round(x, 4))


@check("b9-27", lambda r: (lambda a: (a, a + r.randint(0, 900)))(r.randint(0, 900)))
def _(a, b):
    return sum(isqrt(x) ** 2 == x for x in range(a, b + 1))


@check("b9-28", lambda r: (r.randint(1, 60),))
def _(n):
    return sum(gcd(a, b) == 1 for b in range(1, n + 1) for a in range(1, b))


@check("b9-29", lambda r: (lambda m: (r.randint(1, m - 1), m))(r.randint(2, 300)))
def _(a, m):
    return next((x for x in range(1, m) if a * x % m == 1), -1)


@check("b9-30", lambda r: (r.randint(0, 25),))
def _(radius):
    side = range(-radius, radius + 1)
    return sum(x * x + y * y <= radius * radius for x in side for y in side)
