import re

from registry import check, ints

AMICABLE = (220, 284, 1184, 1210, 2620, 2924, 6, 28, 496)


@check("b8-24", lambda r: (r.choice((r.choice(AMICABLE), r.randint(1, 1500))),))
def _(n):
    def total(x):
        return sum(d for d in range(1, x // 2 + 1) if x % d == 0)

    m = total(n)
    return m if m != n and m > 0 and total(m) == n else 0


def _spans(r):
    a, c = ints(r, 2, 0, 20)
    return a, a + r.randint(0, 15), c, c + r.randint(0, 15)


@check("b8-25", _spans)
def _(a, b, c, d):
    return len(set(range(a, b)) | set(range(c, d)))


def _line(r):
    parts = [r.choice((str(r.randint(-20, 20)), "a", "2.5")) if r.random() < 0.2 else str(r.randint(-20, 20)), r.choice(("+", "-", "*", "//", "/", "?")), str(r.randint(-2, 6))]
    if r.random() < 0.1:
        parts.pop()
    if r.random() < 0.1:
        parts.append("7")
    return (" ".join(parts),)


@check("b8-26", _line)
def _(text):
    m = re.fullmatch(r"(-?\d+) (\+|-|\*|//) (-?\d+)", text)
    if not m:
        return "Không hợp lệ"
    if m[2] == "//" and int(m[3]) == 0:
        return "Chia cho 0"
    return eval(f"({m[1]}) {m[2]} ({m[3]})")


@check("b8-27", lambda r: (r.choice((lambda t: 2 * t - 1, lambda t: t + 7, lambda t: -t)), r.randint(-9, 9), r.randint(0, 12)))
def _(f, x, n):
    return x if n == 0 else f(CHECK_REPEAT(f, x, n - 1))


CHECK_REPEAT = _


def _radix(r):
    digits = "0123456789ABCDEFG"
    base = r.randint(2, 16)
    top = min(16, base + (r.random() < 0.15))
    size = r.randint(0 if r.random() < 0.2 else 1, 8)
    return "".join(digits[r.randint(0, top - 1)] for _ in range(size)), base, r.randint(2, 16)


@check("b8-28", _radix)
def _(text, source, target):
    try:
        n = int(text, source)
    except ValueError:
        return "Sai"
    digits = []
    while n or not digits:
        n, d = divmod(n, target)
        digits.append("0123456789ABCDEF"[d])
    return "".join(reversed(digits))


@check("b8-29", lambda r: (r.randint(1, 3999),))
def _(n):
    tables = (
        ("", "M", "MM", "MMM"),
        ("", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"),
        ("", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"),
        ("", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"),
    )
    return "".join(table[int(d)] for table, d in zip(tables, f"{n:04d}"))


@check("b8-30", lambda r: (r.randint(1, 10**9), r.choice((r.randint(0, 40), r.randint(0, 10**18))), r.randint(1, 9)))
def _(a, b, k):
    return f"{pow(a, b, 10**k):0{k}d}"
