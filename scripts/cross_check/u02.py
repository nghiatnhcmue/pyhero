from datetime import datetime, timedelta
from math import prod

from registry import check


@check("b2-24", lambda r: f"{r.randint(0, 23)} {r.randint(0, 59)}\n{r.randint(0, 9999)}")
def _(text):
    h, m, k = map(int, text.split())
    t = datetime(2026, 1, 1, h, m) + timedelta(minutes=k)
    return f"{t.hour} {t.minute}"


@check("b2-25", lambda r: str(r.randint(1000, 9999)))
def _(text):
    digits = [int(c) for c in text]
    return f"{sum(digits)} {prod(digits)}"


@check("b2-26", lambda r: f"{r.randint(1, 300)} {r.randint(1, 40)}")
def _(text):
    n, k = map(int, text.split())
    sizes = [min(k, n - i) for i in range(0, n, k)]
    full = sizes.count(k)
    return f"{full} {sizes[-1] if sizes[-1] < k else 0} {len(sizes)}"


def _progress(r):
    total = r.randint(1, 60)
    return f"{r.randint(0, total)} {total}"


@check("b2-27", _progress)
def _(text):
    done, total = map(int, text.split())
    percent = next(p for p in range(100, -1, -1) if p * total <= done * 100)
    bar = "".join("#" if (i + 1) * 10 <= percent else "-" for i in range(10))
    return f"{bar} {percent}%"


def _wheel(r):
    n = r.randint(1, 15)
    return f"{n} {r.randint(1, n)} {r.randint(-60, 60)}"


@check("b2-28", _wheel)
def _(text):
    n, v, k = map(int, text.split())
    for _step in range(abs(k)):
        v = (1 if v == n else v + 1) if k > 0 else (n if v == 1 else v - 1)
    return v


@check("b2-29", lambda r: str(r.randint(100, 999)))
def _(text):
    return sum(len(str(i)) for i in range(1, int(text) + 1))


def _multiples(r):
    n = r.randint(1, 500)
    return f"{n} {r.randint(1, n)}"


@check("b2-30", _multiples)
def _(text):
    n, k = map(int, text.split())
    return sum(i for i in range(1, n + 1) if i % k == 0)
