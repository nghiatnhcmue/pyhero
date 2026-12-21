from datetime import date, timedelta
from decimal import Decimal, getcontext
from fractions import Fraction

from registry import check, ints

getcontext().prec = 50


@check("b3-50", lambda r: str(r.randint(0, 400)))
def _(text):
    k = int(text)
    total = 0
    for i in range(1, k + 1):
        if i <= 50:
            total += 1800
        elif i <= 100:
            total += 1900
        elif i <= 200:
            total += 2200
        else:
            total += 2600
    return total


def _quad(r):
    mode = r.randrange(5)
    if mode == 0:
        a = 0
        b = r.randint(-5, 5)
        c = r.randint(-5, 5)
    elif mode == 1:
        a = r.choice([i for i in range(-6, 7) if i != 0])
        k = r.randint(-6, 6)
        b = -2 * a * k
        c = a * k * k
    else:
        a, b, c = ints(r, 3, -15, 15)
    return f"{a} {b} {c}"


@check("b3-51", _quad)
def _(text):
    a, b, c = map(int, text.split())
    if a == 0:
        if b == 0:
            return "Vô số" if c == 0 else "0"
        return "1"
    da, db, dc = Decimal(a), Decimal(b), Decimal(c)
    disc = db * db - Decimal(4) * da * dc
    if disc < 0:
        return "0"
    if disc == 0:
        return "1"
    root = disc.sqrt()
    r1 = (-db - root) / (Decimal(2) * da)
    r2 = (-db + root) / (Decimal(2) * da)
    return str(len({r1, r2}))


def _prev_day_input(r):
    special = r.randrange(8)
    if special == 0:
        y = r.choice([1900, 2000, 2023, 2024, 2100])
        return f"1 3 {y}"
    if special == 1:
        y = r.randint(1891, 2200)
        return f"1 1 {y}"
    d = date(1890, 1, 2) + timedelta(days=r.randint(0, 60000))
    return f"{d.day} {d.month} {d.year}"


@check("b3-52", _prev_day_input)
def _(text):
    d, m, y = map(int, text.split())
    p = date(y, m, d) - timedelta(days=1)
    return f"{p.day} {p.month} {p.year}"


@check("b3-53", lambda r: (r.randint(0, 23), r.randint(0, 59)))
def _(h, m):
    hour_deg = Fraction((h % 12) * 60 + m, 2)
    minute_deg = Fraction(m * 6)
    diff = abs(hour_deg - minute_deg)
    return float(min(diff, 360 - diff))


def _two_closed(r):
    a = r.randint(-15, 15)
    b = a + r.randint(0, 12)
    c = r.randint(-15, 15)
    d = c + r.randint(0, 12)
    return f"{a} {b} {c} {d}"


@check("b3-54", _two_closed)
def _(text):
    a, b, c, d = map(int, text.split())
    return len(set(range(a, b)) | set(range(c, d)))


def _piece_move(r):
    loai = r.choice(["vua", "xe", "tuong", "ma", "hau"])
    (h1, c1), (h2, c2) = r.sample([(h, c) for h in range(1, 9) for c in range(1, 9)], 2)
    return f"{loai}\n{h1} {c1}\n{h2} {c2}"


def _reachable(loai, h1, c1):
    res = set()
    if loai == "vua":
        for dh in (-1, 0, 1):
            for dc in (-1, 0, 1):
                if (dh, dc) != (0, 0) and 1 <= h1 + dh <= 8 and 1 <= c1 + dc <= 8:
                    res.add((h1 + dh, c1 + dc))
        return res
    if loai == "ma":
        for dh, dc in ((1, 2), (2, 1), (-1, 2), (2, -1), (1, -2), (-2, 1), (-1, -2), (-2, -1)):
            if 1 <= h1 + dh <= 8 and 1 <= c1 + dc <= 8:
                res.add((h1 + dh, c1 + dc))
        return res
    dirs = []
    if loai in ("xe", "hau"):
        dirs.extend(((1, 0), (-1, 0), (0, 1), (0, -1)))
    if loai in ("tuong", "hau"):
        dirs.extend(((1, 1), (1, -1), (-1, 1), (-1, -1)))
    for dh, dc in dirs:
        h, c = h1 + dh, c1 + dc
        while 1 <= h <= 8 and 1 <= c <= 8:
            res.add((h, c))
            h, c = h + dh, c + dc
    return res


@check("b3-55", _piece_move)
def _(text):
    lines = text.splitlines()
    loai = lines[0].strip()
    h1, c1 = map(int, lines[1].split())
    h2, c2 = map(int, lines[2].split())
    return "Có" if (h2, c2) in _reachable(loai, h1, c1) else "Không"


def _two_rects(r):
    def rect():
        x1 = r.randint(-8, 5)
        y1 = r.randint(-8, 5)
        return x1, y1, x1 + r.randint(1, 6), y1 + r.randint(1, 6)

    r1, r2 = rect(), rect()
    return f"{r1[0]} {r1[1]} {r1[2]} {r1[3]}\n{r2[0]} {r2[1]} {r2[2]} {r2[3]}"


@check("b3-57", _two_rects)
def _(text):
    nums = list(map(int, text.split()))
    x1, y1, x2, y2, x3, y3, x4, y4 = nums
    s1 = {(x, y) for x in range(x1, x2) for y in range(y1, y2)}
    s2 = {(x, y) for x in range(x3, x4) for y in range(y3, y4)}
    return len(s1 & s2)


def _two_proper_segs(r):
    mode = r.randrange(5)
    a = r.randint(-10, 10)
    b = a + r.randint(1, 8)
    if mode == 0:
        return f"{a} {b} {a} {b}"
    if mode == 1:
        c = a + r.randint(0, b - a - 1)
        d = b - r.randint(0, b - c - 1)
        return f"{a} {b} {c} {d}" if r.randrange(2) else f"{c} {d} {a} {b}"
    if mode == 2:
        c = b
        d = c + r.randint(1, 6)
        return f"{a} {b} {c} {d}" if r.randrange(2) else f"{c} {d} {a} {b}"
    c = r.randint(-10, 10)
    d = c + r.randint(1, 8)
    return f"{a} {b} {c} {d}"


@check("b3-58", _two_proper_segs)
def _(text):
    a, b, c, d = map(int, text.split())
    s1 = set(range(2 * a, 2 * b + 1))
    s2 = set(range(2 * c, 2 * d + 1))
    if s1 == s2:
        return "Trùng nhau"
    if s1 < s2 or s2 < s1:
        return "Chứa nhau"
    common = s1 & s2
    if not common:
        return "Rời nhau"
    if len(common) == 1:
        return "Chạm nhau"
    return "Giao nhau"


def _date_args(r):
    y = r.choice([0, -5, 1900, 2000, 2023, 2024, 2100, r.randint(1, 2500)])
    m = r.randint(-1, 14) if r.randrange(4) == 0 else r.randint(1, 12)
    d = r.choice([0, -1, 28, 29, 30, 31, 32, r.randint(1, 31)])
    return (d, m, y)


@check("b3-59", _date_args)
def _(ngay, thang, nam):
    try:
        date(nam, thang, ngay)
        return True
    except ValueError:
        return False


def _bricks(r):
    a = r.randint(0, 12)
    b = r.randint(0, 10)
    target = r.randint(0, 65)
    return f"{a} {b} {target}"


@check("b3-60", _bricks)
def _(text):
    a, b, target = map(int, text.split())
    ok = any(i + 5 * j == target for i in range(a + 1) for j in range(b + 1))
    return "Có" if ok else "Không"
