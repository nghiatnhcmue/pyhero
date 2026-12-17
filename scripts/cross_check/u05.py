from decimal import Decimal, getcontext
from math import isqrt

from registry import check


@check("b5-24", lambda r: str(r.randint(2, 5000)))
def _(text):
    n = int(text)
    primes = [p for p in range(2, n + 1) if n % p == 0 and all(p % d for d in range(2, isqrt(p) + 1))]
    factors = []
    for p in primes:
        power = p
        while n % power == 0:
            factors.append(p)
            power *= p
    return " x ".join(map(str, factors))


@check("b5-25", lambda r: str(r.randint(0, 5000)))
def _(text):
    return f"{int(text):b}"


@check("b5-26", lambda r: f"{r.randint(1, 80)} {r.randint(1, 80)}")
def _(text):
    a, b = map(int, text.split())
    count = 0
    while a and b:
        a, b = max(a, b) - min(a, b), min(a, b)
        count += 1
    return count


def _snail(r):
    down = r.randint(0, 6)
    return f"{r.randint(1, 80)} {down + r.randint(1, 6)} {down}"


@check("b5-27", _snail)
def _(text):
    h, a, b = map(int, text.split())
    height, day = 0, 0
    while True:
        day += 1
        height += a
        if height >= h:
            return day
        height -= b


@check("b5-28", lambda r: str(r.choice((r.randint(0, 50), r.randint(0, 10**30), r.randint(0, 10**15) ** 2))))
def _(text):
    return isqrt(int(text))


def _fraction(r):
    b = r.randint(2, 120)
    return f"{r.randint(1, b - 1)} {b}"


@check("b5-29", _fraction)
def _(text):
    a, b = map(int, text.split())
    getcontext().prec = 700
    digits = f"{Decimal(a) / Decimal(b):.650f}"[200:640]
    if set(digits) == {"0"}:
        return 0
    return next(p for p in range(1, 200) if digits[p:] == digits[:-p])


SEQUENCE = "".join(map(str, range(1, 4000)))


@check("b5-30", lambda r: str(r.randint(1, 10000)))
def _(text):
    return SEQUENCE[int(text) - 1]
