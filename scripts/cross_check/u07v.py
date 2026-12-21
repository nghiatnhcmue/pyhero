"""Lời giải thứ hai cho các bài VNOI chương 7 (src/data/vnoi/graded.ts)."""
import re
import string

from registry import check


def _latin(r):
    pool = string.ascii_letters + string.digits + " #!.,@*+-=?"
    return "".join(r.choice(pool) for _ in range(r.randint(1, 30))) + "\n"


@check("b7-61", _latin)
def _(stdin):
    line = stdin.split("\n")[0]
    return "".join(re.findall(r"[A-Za-z]", line))


def _upper(r):
    words = []
    for _ in range(r.randint(1, 6)):
        w = "".join(r.choice("abcdeghiklmnopqrstuvxy") for _ in range(r.randint(1, 6)))
        if r.random() < 0.2:
            w = w[0].upper() + w[1:]
        words.append(w)
    gaps = [" " * r.randint(1, 3) for _ in words]
    head = " " * r.randint(0, 2)
    return head + "".join(w + g for w, g in zip(words, gaps)) + "\n"


@check("b7-62", _upper)
def _(stdin):
    line = stdin.split("\n")[0]
    out = []
    new_word = True
    for c in line:
        if c == " ":
            new_word = True
        else:
            out.append(c.upper() if new_word else c)
            new_word = False
    return "".join(out)


def _prefix(r):
    a = "".join(r.choice("ab") for _ in range(r.randint(1, 7)))
    b = "".join(r.choice("ab") for _ in range(r.randint(1, 7)))
    return f"{a}\n{b}\n"


@check("b7-63", _prefix)
def _(stdin):
    a, b = stdin.split("\n")[:2]
    la, lb = len(a), len(b)
    for size in range(max(la, lb), la + lb + 1):
        cells = [None] * size
        for i, c in enumerate(a):
            cells[i] = c
        ok = True
        for i, c in enumerate(b):
            j = size - lb + i
            if cells[j] is not None and cells[j] != c:
                ok = False
                break
            cells[j] = c
        if ok and None not in cells:
            return "".join(cells)
    return ""
