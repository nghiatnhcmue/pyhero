"""Lời giải thứ hai cho các bài VNOI chương 19 (src/data/vnoi/graded.ts)."""
from fractions import Fraction
from itertools import combinations

from registry import check


def _line(r):
    a, b = r.randint(-5, 5), r.randint(-5, 5)
    if a == 0 and b == 0:
        b = 1
    x, y = r.randint(-6, 6), r.randint(-6, 6)
    c = -(a * x + b * y) if r.random() < 0.5 else r.randint(-20, 20)
    return f"{x} {y} {a} {b} {c}\n"


@check("b19-61", _line)
def _(stdin):
    x, y, a, b, c = map(int, stdin.split())
    # đường thẳng qua một điểm cụ thể theo vectơ chỉ phương (-b, a)
    if b != 0:
        return "YES" if Fraction(-(a * x + c), b) == y else "NO"
    return "YES" if Fraction(-c, a) == x else "NO"


def _sides(r):
    while True:
        x0, y0, x1, y1 = (r.randint(-10, 10) for _ in range(4))
        a, b, c = (r.randint(-20, 20) for _ in range(3))
        if (a or b) and a * x0 + b * y0 + c != 0 and a * x1 + b * y1 + c != 0:
            return f"{x0} {y0} {x1} {y1} {a} {b} {c}\n"


@check("b19-62", _sides)
def _(stdin):
    x0, y0, x1, y1, a, b, c = map(int, stdin.split())

    def sign(v):
        return (v > 0) - (v < 0)

    return "YES" if sign(a * x0 + b * y0 + c) == sign(a * x1 + b * y1 + c) else "NO"


def _segment(r):
    xa, ya = r.randint(-5, 5), r.randint(-5, 5)
    xb, yb = xa, ya
    while (xb, yb) == (xa, ya):
        xb, yb = r.randint(-5, 5), r.randint(-5, 5)
    if r.random() < 0.5:
        t = Fraction(r.randint(-2, 6), 4)
        xp, yp = xa + t * (xb - xa), ya + t * (yb - ya)
        if xp.denominator == 1 and yp.denominator == 1:
            return f"{int(xp)} {int(yp)} {xa} {ya} {xb} {yb}\n"
    return f"{r.randint(-5, 5)} {r.randint(-5, 5)} {xa} {ya} {xb} {yb}\n"


@check("b19-63", _segment)
def _(stdin):
    xp, yp, xa, ya, xb, yb = map(int, stdin.split())
    # P = A + t (B - A) với t trong [0, 1]
    dx, dy = xb - xa, yb - ya
    t = Fraction(xp - xa, dx) if dx else Fraction(yp - ya, dy)
    on = xa + t * dx == xp and ya + t * dy == yp and 0 <= t <= 1
    return "YES" if on else "NO"


def _points(r):
    n = r.randint(1, 12)
    pts = r.sample([(x, y) for x in range(5) for y in range(5)], n)
    return f"{n}\n" + "".join(f"{x} {y}\n" for x, y in pts)


@check("b19-64", _points)
def _(stdin):
    data = list(map(int, stdin.split()))
    p = [(data[1 + 2 * i], data[2 + 2 * i]) for i in range(data[0])]
    return str(sum(
        (b[0] - a[0]) * (c[1] - a[1]) == (b[1] - a[1]) * (c[0] - a[0]) for a, b, c in combinations(p, 3)
    ))
