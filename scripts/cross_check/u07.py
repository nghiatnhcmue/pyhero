import re
import string
from itertools import groupby

from registry import check


def letters(r, size, alphabet):
    return "".join(r.choice(alphabet) for _ in range(size))


@check("b7-24", lambda r: letters(r, r.randint(1, 20), "ab"))
def _(text):
    runs = ((c, len(list(g))) for c, g in groupby(text))
    return "".join(c + (str(n) if n > 1 else "") for c, n in runs)


@check("b7-25", lambda r: "".join(r.choice("abc") + r.choice(("", str(r.randint(1, 14)))) for _ in range(r.randint(1, 8))))
def _(text):
    return re.sub(r"([a-z])(\d*)", lambda m: m[1] * int(m[2] or 1), text)


@check("b7-26", lambda r: f"{r.randint(1, 25)}\n" + "x" + letters(r, r.randint(0, 25), string.ascii_letters + " ,.!7"))
def _(text):
    k, s = text.split("\n")
    k = int(k)
    low, up = string.ascii_lowercase, string.ascii_uppercase
    return s.translate(str.maketrans(low[k:] + low[:k] + up[k:] + up[:k], low + up))


@check("b7-27", lambda r: "Hội " + "  ".join(r.choice(("và", "của", "Cho", "các", "học", "sinh", "giỏi", "Văn")) for _ in range(r.randint(0, 7))))
def _(text):
    kept = re.sub(r"(?i)(?<!\S)(và|của|cho|các)(?!\S)", "", text)
    return "".join(w[0] for w in kept.split()).upper()


def _numbers(r):
    return "\n".join(str(r.choice((r.randint(0, 99), r.randint(0, 10 ** r.randint(1, 60))))) for _ in range(2))


@check("b7-28", _numbers)
def _(text):
    return sum(map(int, text.split()))


@check("b7-29", lambda r: letters(r, r.randint(1, 14), "abc"))
def _(text):
    for size in range(len(text), 0, -1):
        for i in range(len(text) - size + 1):
            part = text[i : i + size]
            if part == part[::-1]:
                return part


def _expression(r):
    parts = [r.choice(("", "-"))] + [str(r.randint(0, 300))]
    for _i in range(r.randint(0, 6)):
        parts += [r.choice("+-"), str(r.randint(0, 300))]
    return r.choice(("", " ")).join(parts).strip()


@check("b7-30", _expression)
def _(text):
    return eval(re.sub(r"\d+", lambda m: str(int(m[0])), text))
