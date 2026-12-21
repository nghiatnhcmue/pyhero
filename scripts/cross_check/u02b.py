from datetime import datetime, timedelta
from fractions import Fraction
from math import ceil

from registry import check


@check("b2-50", lambda r: f"{r.randint(1, 300)} {r.randint(1, 300)}\n{r.randint(1, 500)}")
def _(text):
    d, r_side, c = map(int, text.split())
    along_d = ceil(Fraction(d * 100, c))
    along_r = ceil(Fraction(r_side * 100, c))
    return along_d * along_r


@check("b2-51", lambda r: str(r.randint(10000, 99999)))
def _(text):
    s = text.strip()
    return int(s[-1] + s[1:-1] + s[0])


@check("b2-52", lambda r: f"{r.randint(-5, 20)} {r.randint(-5, 20)} {r.randint(-5, 20)}")
def _(text):
    x, y, z = sorted(map(int, text.split()))
    return str(x > 0 and x + y > z)


def _two_times(r):
    h1, m1, s1 = r.randint(0, 23), r.randint(0, 59), r.randint(0, 59)
    h2, m2, s2 = r.randint(0, 23), r.randint(0, 59), r.randint(0, 59)
    return f"{h1} {m1} {s1}\n{h2} {m2} {s2}"


@check("b2-53", _two_times)
def _(text):
    h1, m1, s1, h2, m2, s2 = map(int, text.split())
    t1 = datetime(2026, 1, 1, h1, m1, s1)
    t2 = datetime(2026, 1, 1, h2, m2, s2)
    if t2 < t1:
        t2 += timedelta(days=1)
    return int((t2 - t1).total_seconds())


@check("b2-54", lambda r: str(r.randint(0, 500000)))
def _(text):
    t = datetime(2026, 1, 1) + timedelta(seconds=int(text))
    return t.strftime("%H:%M:%S")


@check("b2-55", lambda r: f"{r.randint(0, 60)} {r.randint(1, 15)} {r.randint(1, 20)}")
def _(text):
    n, k, t = map(int, text.split())
    total = 0
    while n > 0:
        n -= k
        total += t
        if n > 0:
            total += t
    return total


def _even_range(r):
    a = r.randint(-200, 200)
    b = r.randint(a, a + 250)
    return f"{a} {b}"


@check("b2-57", _even_range)
def _(text):
    left, right = map(int, text.split())
    return sum(x for x in range(left, right + 1) if x % 2 == 0)


@check("b2-58", lambda r: str(r.randint(0, 250)))
def _(text):
    k = int(text)
    cost = 0
    for idx in range(1, k + 1):
        if idx <= 50:
            cost += 1800
        elif idx <= 100:
            cost += 2200
        else:
            cost += 2800
    return cost


def _square_range(r):
    left = r.randint(1, 3000)
    right = r.randint(left, left + 2000)
    return f"{left} {right}"


@check("b2-59", _square_range)
def _(text):
    left, right = map(int, text.split())
    count = 0
    k = 1
    while k * k <= right:
        if k * k >= left:
            count += 1
        k += 1
    return count


@check("b2-60", lambda r: f"{r.randint(1, 500)} {r.randint(1, 30)} {r.randint(1, 30)}")
def _(text):
    n, a, b = map(int, text.split())
    return sum(1 for x in range(1, n + 1) if x % a == 0 or x % b == 0)
