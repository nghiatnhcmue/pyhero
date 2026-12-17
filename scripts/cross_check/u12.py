from registry import check, ints


def grid(r, low, high, most=5):
    m = r.randint(1, most)
    return [ints(r, m, low, high) for _ in range(r.randint(1, most))]


@check("b12-24", lambda r: (grid(r, 0, 99),))
def _(a):
    path = []
    while a:
        path += a[0]
        a = [list(row) for row in zip(*a[1:])][::-1]
    return path


@check("b12-25", lambda r: (grid(r, 1, 4),))
def _(a):
    return [
        (i + 1, j + 1)
        for i, row in enumerate(a)
        for j, x in enumerate(row)
        if all(y <= x for y in row) and all(other[j] >= x for other in a)
    ]


@check("b12-26", lambda r: (grid(r, 0, 1, 6),))
def _(a):
    alive = {(i, j) for i, row in enumerate(a) for j, x in enumerate(row) if x}

    def near(i, j):
        return sum((i + x, j + y) in alive for x in (-1, 0, 1) for y in (-1, 0, 1) if x or y)

    return [[int(near(i, j) in ((2, 3) if x else (3,))) for j, x in enumerate(row)] for i, row in enumerate(a)]


def _letters(r):
    m = r.randint(1, 6)
    board = ["".join(r.choice("ab") for _ in range(m)) for _ in range(r.randint(1, 6))]
    return board, "".join(r.choice("ab") for _ in range(r.randint(2, 4)))


@check("b12-27", _letters)
def _(board, word):
    lines = board + ["".join(col) for col in zip(*board)]
    return sum(line.startswith(word, i) for line in lines for i in range(len(line)))


def _rectangles(r):
    a = grid(r, -9, 9)
    queries = []
    for _i in range(r.randint(0, 6)):
        h1, h2 = sorted(ints(r, 2, 1, len(a)))
        c1, c2 = sorted(ints(r, 2, 1, len(a[0])))
        queries.append((h1, c1, h2, c2))
    return a, queries


@check("b12-28", _rectangles)
def _(a, queries):
    return [sum(sum(row[c1 - 1 : c2]) for row in a[h1 - 1 : h2]) for h1, c1, h2, c2 in queries]


@check("b12-29", lambda r: (r.choice((1, 3, 5, 7, 9)),))
def _(n):
    cells = {}
    h, c = 0, n // 2
    for value in range(1, n * n + 1):
        cells[h, c] = value
        if value % n == 0:
            h = (h + 1) % n
        else:
            h, c = (h + n - 1) % n, (c + 1) % n
    return [[cells[i, j] for j in range(n)] for i in range(n)]


def _sorted_grid(r):
    a = grid(r, 0, 5, 6)
    a = [sorted(row) for row in a]
    columns = [sorted(col) for col in zip(*a)]
    return [list(row) for row in zip(*columns)], r.randint(-1, 6)


@check("b12-30", _sorted_grid)
def _(a, x):
    return sum(y <= x for row in a for y in row)
