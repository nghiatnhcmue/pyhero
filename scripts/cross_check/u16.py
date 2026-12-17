from itertools import permutations, product

from registry import check

STEPS = ((-1, 0), (1, 0), (0, -1), (0, 1))


def random_edges(r, n, chance):
    return [r.choice(((a, b), (b, a))) for a in range(1, n + 1) for b in range(a + 1, n + 1) if r.random() < chance]


def reachable(start, edges):
    seen = {start}
    while True:
        more = {y for a, b in edges for x, y in ((a, b), (b, a)) if x in seen} - seen
        if not more:
            return seen
        seen |= more


def _expression(r, depth=3):
    if depth == 0 or r.random() < 0.3:
        return str(r.randint(0, 20))
    text = "".join((_expression(r, depth - 1), r.choice("+-*"), _expression(r, depth - 1)))
    return f"({text})" if r.random() < 0.5 else text


@check("b16-24", lambda r: (_expression(r),))
def _(text):
    return eval(text)


def _grid(r, alphabet, n=5):
    m = r.randint(1, n)
    return ["".join(r.choice(alphabet) for _ in range(m)) for _ in range(r.randint(1, n))]


@check("b16-25", lambda r: (_grid(r, "TTTTF."),))
def _(rows):
    grid = {(i, j): c for i, row in enumerate(rows) for j, c in enumerate(row)}
    minutes = 0
    while True:
        new = [p for p, c in grid.items() if c == "T" and any(grid.get((p[0] + x, p[1] + y)) == "F" for x, y in STEPS)]
        if not new:
            return -1 if "T" in grid.values() else minutes
        for p in new:
            grid[p] = "F"
        minutes += 1


def _courses(r):
    n = r.randint(1, 6)
    pairs = [(a, b) for a in range(1, n + 1) for b in range(1, n + 1) if a != b and r.random() < 0.18]
    return n, pairs


@check("b16-26", _courses)
def _(n, pairs):
    for p in permutations(range(1, n + 1)):
        if all(p.index(a) < p.index(b) for a, b in pairs):
            return list(p)
    return []


def _class(r):
    n = r.randint(1, 8)
    return n, random_edges(r, n, 0.2)


@check("b16-27", _class)
def _(n, pairs):
    leaders = {min(reachable(i, pairs)) for i in range(1, n + 1)}
    for sides in product((0, 1), repeat=n):
        if all(sides[a - 1] != sides[b - 1] for a, b in pairs) and all(sides[x - 1] == 0 for x in leaders):
            return [i for i in range(1, n + 1) if sides[i - 1] == 0]
    return []


@check("b16-28", lambda r: (r.randint(1, 12), r.randint(1, 12), r.randint(0, 13)))
def _(a, b, c):
    layer, seen, steps = {(0, 0)}, set(), 0
    while layer:
        if any(c in state for state in layer):
            return steps
        seen |= layer
        nxt = set()
        for x, y in layer:
            nxt |= {(a, y), (x, b), (0, y), (x, 0)}
            nxt.add((max(0, x + y - b), min(b, x + y)))
            nxt.add((min(a, x + y), max(0, x + y - a)))
        layer = nxt - seen
        steps += 1
    return -1


def _maze(r):
    rows = [list(row) for row in _grid(r, "..##")]
    rows[0][0] = rows[-1][-1] = "."
    return (["".join(row) for row in rows],)


def _walk(rows):
    n, m = len(rows), len(rows[0])
    layer, seen, steps = {(0, 0)}, {(0, 0)}, 0
    while layer:
        if (n - 1, m - 1) in layer:
            return steps
        layer = {
            (i + x, j + y)
            for i, j in layer
            for x, y in STEPS
            if 0 <= i + x < n and 0 <= j + y < m and rows[i + x][j + y] == "."
        } - seen
        seen |= layer
        steps += 1
    return None


@check("b16-29", _maze)
def _(rows):
    options = [_walk(rows)]
    for i, row in enumerate(rows):
        for j, c in enumerate(row):
            if c == "#":
                options.append(_walk(rows[:i] + [row[:j] + "." + row[j + 1 :]] + rows[i + 1 :]))
    return min((x for x in options if x is not None), default=-1)


def _villages(r):
    n = r.randint(1, 8)
    tree = {(r.randint(1, v - 1), v) for v in range(2, n + 1)}
    extra = {tuple(sorted(e)) for e in random_edges(r, n, 0.1)}
    return n, sorted(tree | extra, key=lambda _e: r.random())


@check("b16-30", _villages)
def _(n, roads):
    return sorted(e for e in roads if len(reachable(1, [x for x in roads if x != e])) < n)
