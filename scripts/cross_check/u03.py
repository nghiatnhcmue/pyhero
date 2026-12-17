from datetime import date, timedelta
from itertools import product

from registry import check, ints


@check("b3-24", lambda r: str(r.randint(0, 60)))
def _(text):
    return sum(6000 if i <= 10 else 7000 if i <= 20 else 9000 for i in range(1, int(text) + 1))


def _squares(r, count):
    cells = r.sample([(h, c) for h in range(1, 9) for c in range(1, 9)], count)
    return "\n".join(f"{h} {c}" for h, c in cells)


@check("b3-25", lambda r: _squares(r, 2))
def _(text):
    h1, c1, h2, c2 = map(int, text.split())
    jumps = {(1, 2), (2, 1), (-1, 2), (2, -1), (1, -2), (-2, 1), (-1, -2), (-2, -1)}
    return "Có" if (h2 - h1, c2 - c1) in jumps else "Không"


@check("b3-26", lambda r: " ".join(map(str, ints(r, 3, -9, 9))))
def _(text):
    return " ".join(map(str, sorted(map(int, text.split()))))


def _shifts(r):
    a, c = r.randint(0, 20), r.randint(0, 20)
    return f"{a} {a + r.randint(1, 10)} {c} {c + r.randint(1, 10)}"


@check("b3-27", _shifts)
def _(text):
    a, b, c, d = map(int, text.split())
    return len(set(range(a, b)) & set(range(c, d)))


def _day(r):
    d = date(1890, 1, 1) + timedelta(days=r.randint(0, 60000))
    return f"{d.day} {d.month} {d.year}"


@check("b3-28", _day)
def _(text):
    d, m, y = map(int, text.split())
    t = date(y, m, d) + timedelta(days=1)
    return f"{t.day} {t.month} {t.year}"


@check("b3-29", lambda r: " ".join(map(str, ints(r, 4, 1, 8))))
def _(text):
    w = list(map(int, text.split()))
    ok = any(sum(x * s for x, s in zip(w, signs)) == 0 for signs in product((1, -1), repeat=4))
    return "Có" if ok else "Không"


@check("b3-30", lambda r: _squares(r, 3))
def _(text):
    h1, c1, h2, c2, h3, c3 = map(int, text.split())
    for dh, dc in product((-1, 0, 1), repeat=2):
        if (dh, dc) == (0, 0):
            continue
        h, c = h1 + dh, c1 + dc
        while 1 <= h <= 8 and 1 <= c <= 8 and (h, c) != (h3, c3):
            if (h, c) == (h2, c2):
                return "Có"
            h, c = h + dh, c + dc
    return "Không"
