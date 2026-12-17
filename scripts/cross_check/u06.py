from itertools import combinations

from registry import check, ints


def row(values):
    return " ".join(map(str, values))


@check("b6-24", lambda r: row(ints(r, r.randint(1, 6), -4, 4)))
def _(text):
    distinct = sorted(set(map(int, text.split())))
    return distinct[-2] if len(distinct) > 1 else "Không có"


@check("b6-25", lambda r: row(ints(r, r.randint(1, 12), 0, 9)))
def _(text):
    a = list(map(int, text.split()))
    n = len(a)
    return max(
        j - i for i in range(n) for j in range(i + 1, n + 1) if all(x < y for x, y in zip(a[i:j], a[i + 1 : j]))
    )


@check("b6-26", lambda r: row(ints(r, r.randint(1, 10), -2, 8)))
def _(text):
    seen = set(map(int, text.split()))
    return min(set(range(1, 20)) - seen)


def _scores(r):
    n = r.randint(1, 6)
    names = r.sample("ABCDEFGH", n)
    return f"{row(names)}\n{row(ints(r, n, 0, 10))}\n{row(ints(r, n, 0, 10))}"


@check("b6-27", _scores)
def _(text):
    names, first, second = (line.split() for line in text.split("\n"))
    gains = [(int(b) - int(a), -i, name) for i, (a, b, name) in enumerate(zip(first, second, names))]
    gain, _i, name = max(gains)
    return f"{name} {gain}"


def _trees(r):
    trees = []
    for _i in range(r.randint(1, 11)):
        trees.append(0 if trees and trees[-1] else int(r.random() < 0.3))
    return row(trees)


@check("b6-28", _trees)
def _(text):
    a = list(map(int, text.split()))
    free = [i for i, x in enumerate(a) if x == 0]

    def fits(chosen):
        b = a[:]
        for i in chosen:
            b[i] = 1
        return not any(x and y for x, y in zip(b, b[1:]))

    return max(k for k in range(len(free) + 1) if any(map(fits, combinations(free, k))))


@check("b6-29", lambda r: row(ints(r, r.randint(1, 8), -2, 2)))
def _(text):
    a = list(map(int, text.split()))
    return next((i + 1 for i in range(len(a)) if sum(a[:i]) == sum(a[i + 1 :])), -1)


@check("b6-30", lambda r: row(ints(r, r.randint(1, 9), 1, r.randint(1, 3))))
def _(text):
    a = text.split()
    return next((x for x in a if a.count(x) > len(a) / 2), "Không có")
