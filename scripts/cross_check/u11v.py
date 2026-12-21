"""Lời giải thứ hai cho các bài VNOI chương 11 (src/data/vnoi/graded.ts)."""
from registry import check, ints


def _pixels(r):
    n = r.randint(1, 15)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 6)))}\n"


@check("b11-61", _pixels)
def _(stdin):
    a = sorted(stdin.split()[1:], key=int)
    best = run = 1
    for i in range(1, len(a)):
        run = run + 1 if a[i] == a[i - 1] else 1
        best = max(best, run)
    return str(best)


def _pairs(r):
    n = r.randint(1, 15)
    return f"{n}\n{' '.join(map(str, ints(r, n, 1, 5)))}\n"


@check("b11-62", _pairs)
def _(stdin):
    a = stdin.split()[1:]
    return str(sum(1 for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] == a[j]))


def _special(r):
    n = r.randint(1, 10)
    return f"{n}\n" + "".join(f"{x}\n" for x in ints(r, n, -4, 4))


@check("b11-63", _special)
def _(stdin):
    a = stdin.split()[1:]
    once = [x for x in a if a.count(x) == 1]
    return "\n".join([str(len(once))] + once)


def _odd(r):
    names = ["an", "binh", "cuong", "Dung", "dung", "e", "py"]
    k = r.randint(0, 5)
    words = [r.choice(names) for _ in range(k)] * 2
    if r.random() < 0.7:
        words.append(r.choice(names))
    if not words:
        words = ["an", "an"]
    r.shuffle(words)
    return f"{len(words)}\n" + "".join(f"{w}\n" for w in words)


@check("b11-64", _odd)
def _(stdin):
    words = sorted(stdin.split()[1:])
    i = 0
    while i < len(words):
        j = i
        while j < len(words) and words[j] == words[i]:
            j += 1
        if (j - i) % 2 == 1:
            return words[i]
        i = j
    return "-1"
