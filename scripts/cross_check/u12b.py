from registry import check, ints


def _grid(r, low, high, max_n=6, max_m=6):
    n = r.randint(1, max_n)
    m = r.randint(1, max_m)
    return [ints(r, m, low, high) for _ in range(n)]


def _binary_grid(r, max_n=7, max_m=7, p_one=0.5):
    n = r.randint(1, max_n)
    m = r.randint(1, max_m)
    return [[1 if r.random() < p_one else 0 for _ in range(m)] for _ in range(n)]


def _components(a):
    n, m = len(a), len(a[0])
    seen = set()
    sizes = []

    def bfs(si, sj):
        queue = [(si, sj)]
        seen.add((si, sj))
        idx = 0
        while idx < len(queue):
            x, y = queue[idx]
            idx += 1
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < n and 0 <= ny < m and a[nx][ny] == 1 and (nx, ny) not in seen:
                    seen.add((nx, ny))
                    queue.append((nx, ny))
        return len(queue)

    for i in range(n):
        for j in range(m):
            if a[i][j] == 1 and (i, j) not in seen:
                sizes.append(bfs(i, j))
    return sizes


@check("b12-50", lambda r: (_binary_grid(r, 8, 8, r.choice((0.0, 0.25, 0.5, 0.75, 1.0))),))
def _(a):
    return len(_components(a))


@check("b12-51", lambda r: (_binary_grid(r, 8, 8, r.choice((0.0, 0.25, 0.5, 0.75, 1.0))),))
def _(a):
    sizes = _components(a)
    return max(sizes) if sizes else 0


def _siamese(n):
    return [[(i + j + 1 + n // 2) % n * n + (i + 2 * j + 1) % n + 1 for j in range(n)] for i in range(n)]


def _magic_case(r):
    kind = r.choice(("valid_odd", "valid_even", "swap", "dup", "rect", "diag_bad", "shift"))
    if kind == "valid_odd":
        n = r.choice((1, 3, 5, 7))
        a = _siamese(n)
        if r.random() < 0.5:
            a = [list(col) for col in zip(*a[::-1])]
        return (a,)
    if kind == "valid_even":
        # Lo shu transformed / standard 4x4 Dürer magic square
        a = [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]]
        if r.random() < 0.5:
            a = [row[::-1] for row in a]
        return (a,)
    if kind == "swap":
        n = r.choice((3, 5))
        a = _siamese(n)
        i1, j1 = r.randint(0, n - 1), r.randint(0, n - 1)
        i2, j2 = r.randint(0, n - 1), r.randint(0, n - 1)
        a[i1][j1], a[i2][j2] = a[i2][j2], a[i1][j1]
        return (a,)
    if kind == "dup":
        n = r.randint(2, 4)
        v = r.randint(1, n * n)
        return ([[v] * n for _ in range(n)],)
    if kind == "rect":
        return (_grid(r, 1, 9, 4, 4),)
    if kind == "diag_bad":
        return ([[1, 5, 9], [6, 7, 2], [8, 3, 4]],)
    # shift values by +1 (sums equal, wrong value range)
    n = r.choice((1, 3))
    a = [[x + 1 for x in row] for row in _siamese(n)]
    return (a,)


@check("b12-52", _magic_case)
def _(a):
    if not a or any(len(row) != len(a) for row in a):
        return False
    n = len(a)
    flat = sorted(x for row in a for x in row)
    if flat != list(range(1, n * n + 1)):
        return False
    sums = set()
    for row in a:
        sums.add(sum(row))
    for col in zip(*a):
        sums.add(sum(col))
    sums.add(sum(a[i][i] for i in range(n)))
    sums.add(sum(a[i][n - 1 - i] for i in range(n)))
    return len(sums) == 1


_BASE_SUDOKU = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9],
]


def _sudoku_case(r):
    perm = list(range(1, 10))
    r.shuffle(perm)
    mapping = {i + 1: perm[i] for i in range(9)}
    board = [[mapping[x] for x in row] for row in _BASE_SUDOKU]
    # Permute rows within bands and cols within stacks
    for b in (0, 3, 6):
        idxs = [b, b + 1, b + 2]
        r.shuffle(idxs)
        band = [board[i] for i in idxs]
        board[b : b + 3] = band
    for s in (0, 3, 6):
        idxs = [s, s + 1, s + 2]
        r.shuffle(idxs)
        board = [[row[j] if j < s or j >= s + 3 else row[idxs[j - s]] for j in range(9)] for row in board]
    # Randomly erase cells
    keep_prob = r.choice((0.0, 0.25, 0.5, 0.8, 1.0))
    for i in range(9):
        for j in range(9):
            if r.random() > keep_prob:
                board[i][j] = 0
    # Possibly inject one conflict
    mode = r.choice(("ok", "row", "col", "box"))
    if mode != "ok":
        i1, j1 = r.randint(0, 8), r.randint(0, 8)
        v = r.randint(1, 9)
        board[i1][j1] = v
        if mode == "row":
            j2 = (j1 + r.randint(1, 8)) % 9
            board[i1][j2] = v
        elif mode == "col":
            i2 = (i1 + r.randint(1, 8)) % 9
            board[i2][j1] = v
        else:
            br, bc = (i1 // 3) * 3, (j1 // 3) * 3
            others = [(i, j) for i in range(br, br + 3) for j in range(bc, bc + 3) if (i, j) != (i1, j1)]
            i2, j2 = r.choice(others)
            board[i2][j2] = v
    return (board,)


@check("b12-53", _sudoku_case)
def _(a):
    def no_dup(vals):
        nonzero = [x for x in vals if x != 0]
        return len(nonzero) == len(set(nonzero))

    for row in a:
        if not no_dup(row):
            return False
    for col in zip(*a):
        if not no_dup(col):
            return False
    for br in (0, 3, 6):
        for bc in (0, 3, 6):
            box = [a[i][j] for i in range(br, br + 3) for j in range(bc, bc + 3)]
            if not no_dup(box):
                return False
    return True


@check("b12-54", lambda r: (_grid(r, -20, 20, 7, 7),))
def _(a):
    n, m = len(a), len(a[0])
    groups = {}
    for i in range(n):
        for j in range(m):
            groups.setdefault(i + j, []).append(a[i][j])
    out = []
    for s in range(n + m - 1):
        diag = groups[s]
        out.extend(diag[::-1] if s % 2 == 0 else diag)
    return out


def _layer_case(r):
    a = _grid(r, -50, 50, 7, 7)
    k = r.choice((0, 1, 2, 3, r.randint(0, 30), 10**9 + r.randint(0, 100)))
    return a, k


@check("b12-55", _layer_case)
def _(a, k):
    n, m = len(a), len(a[0])
    b = [row[:] for row in a]
    top, bot, left, right = 0, n - 1, 0, m - 1
    while top < bot and left < right:
        # Build ring counter-clockwise: left down, bottom right, right up, top left
        coords = (
            [(i, left) for i in range(top, bot)]
            + [(bot, j) for j in range(left, right)]
            + [(i, right) for i in range(bot, top, -1)]
            + [(top, j) for j in range(right, left, -1)]
        )
        size = len(coords)
        step = k % size
        for idx, (di, dj) in enumerate(coords):
            si, sj = coords[(idx - step) % size]
            b[di][dj] = a[si][sj]
        top += 1
        bot -= 1
        left += 1
        right -= 1
    return b


def _diff_case(r):
    n = r.randint(1, 7)
    m = r.randint(1, 7)
    ops = []
    for _ in range(r.randint(0, 15)):
        h1, h2 = sorted(ints(r, 2, 1, n))
        c1, c2 = sorted(ints(r, 2, 1, m))
        ops.append((h1, c1, h2, c2, r.randint(-20, 20)))
    return n, m, ops


@check("b12-57", _diff_case)
def _(n, m, ops):
    a = [[0] * m for _ in range(n)]
    for h1, c1, h2, c2, v in ops:
        for i in range(h1 - 1, h2):
            for j in range(c1 - 1, c2):
                a[i][j] += v
    return a


@check("b12-58", lambda r: (_binary_grid(r, 7, 7, r.choice((0.0, 0.3, 0.6, 0.85, 1.0))),))
def _(a):
    n, m = len(a), len(a[0])
    best = 0
    for i in range(n):
        for j in range(m):
            for side in range(1, min(n - i, m - j) + 1):
                if all(a[x][y] == 1 for x in range(i, i + side) for y in range(j, j + side)):
                    best = max(best, side * side)
                else:
                    break
    return best


@check("b12-59", lambda r: (_binary_grid(r, 7, 7, r.choice((0.0, 0.3, 0.6, 0.85, 1.0))),))
def _(a):
    n, m = len(a), len(a[0])
    best = 0
    for r1 in range(n):
        for r2 in range(r1, n):
            for c1 in range(m):
                for c2 in range(c1, m):
                    if all(a[i][j] == 1 for i in range(r1, r2 + 1) for j in range(c1, c2 + 1)):
                        best = max(best, (r2 - r1 + 1) * (c2 - c1 + 1))
    return best


@check("b12-60", lambda r: (_grid(r, r.choice((-20, -10, -5)), r.choice((-1, 0, 5, 20)), 6, 6),))
def _(a):
    n, m = len(a), len(a[0])
    best = None
    for r1 in range(n):
        for r2 in range(r1, n):
            for c1 in range(m):
                for c2 in range(c1, m):
                    total = sum(a[i][j] for i in range(r1, r2 + 1) for j in range(c1, c2 + 1))
                    if best is None or total > best:
                        best = total
    return best
