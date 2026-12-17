from itertools import combinations, permutations, product

from registry import check, ints


@check("b15-24", lambda r: (r.randint(1, 6),))
def _(n):
    def balanced(s):
        while "()" in s:
            s = s.replace("()", "")
        return not s

    return [s for s in map("".join, product("()", repeat=2 * n)) if balanced(s)]


@check("b15-25", lambda r: (r.randint(1, 6),))
def _(n):
    return sum(all(abs(x - y) != 1 for x, y in zip(p, p[1:])) for p in permutations(range(n)))


def _pane(r):
    n = 2 ** r.randint(0, 5)
    return n, r.randint(0, n - 1), r.randint(0, n - 1)


@check("b15-26", _pane)
def _(n, _h, _c):
    return (n * n - 1) // 3


@check("b15-27", lambda r: ("".join(r.choice("ab") for _ in range(r.randint(0, 10))), r.sample(["a", "b", "ab", "ba", "aa", "abb", "bab"], r.randint(1, 5))))
def _(s, words):
    ways = [1] + [0] * len(s)
    for i in range(1, len(s) + 1):
        ways[i] = sum(ways[i - len(w)] for w in words if s[:i].endswith(w) and i >= len(w))
    return ways[len(s)]


def _bags(r):
    a = ints(r, r.randint(1, 7), 1, 6)
    return a, r.randint(1, 4)


@check("b15-28", _bags)
def _(a, k):
    for groups in product(range(k), repeat=len(a)):
        totals = [0] * k
        for g, x in zip(groups, a):
            totals[g] += x
        if min(totals) == max(totals):
            return True
    return False


ROWS = list(permutations(range(1, 5)))
SQUARES = [
    rows
    for rows in product(ROWS, repeat=4)
    if all(len(set(col)) == 4 for col in zip(*rows))
    and all(len({rows[x][y], rows[x][y + 1], rows[x + 1][y], rows[x + 1][y + 1]}) == 4 for x in (0, 2) for y in (0, 2))
]


def _puzzle(r):
    a = [list(row) for row in r.choice(SQUARES)]
    for i, j in product(range(4), repeat=2):
        if r.random() < 0.75:
            a[i][j] = 0
    if r.random() < 0.2:
        a[r.randint(0, 3)][r.randint(0, 3)] = r.randint(1, 4)
    return (a,)


@check("b15-29", _puzzle)
def _(a):
    return sum(all(v in (0, w) for row, full in zip(a, s) for v, w in zip(row, full)) for s in SQUARES)


@check("b15-30", lambda r: (ints(r, r.randint(0, 9), 1, 30), r.randint(0, 90)))
def _(a, s):
    return max(t for k in range(len(a) + 1) for c in combinations(a, k) if (t := sum(c)) <= s)
