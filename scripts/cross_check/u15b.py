from itertools import combinations, permutations, product

from registry import check, ints


def _pal_string(r):
    alphabet = r.choice(("ab", "abc", "a"))
    n = r.randint(1, 9 if alphabet != "a" else 8)
    return ("".join(r.choice(alphabet) for _ in range(n)),)


@check("b15-50", _pal_string)
def _(s):
    n = len(s)
    parts = []
    for mask in range(1 << (n - 1)):
        cur = []
        start = 0
        ok = True
        for i in range(n - 1):
            if (mask >> i) & 1:
                piece = s[start : i + 1]
                if piece != piece[::-1]:
                    ok = False
                    break
                cur.append(piece)
                start = i + 1
        if ok:
            tail = s[start:]
            if tail == tail[::-1]:
                cur.append(tail)
                parts.append(cur)
    return sorted(parts)


def _word_grid(r):
    alphabet = r.choice(("AB", "ABC", "ABCD"))
    m = r.randint(1, 4)
    n = r.randint(1, 4)
    grid = [[r.choice(alphabet) for _ in range(n)] for _ in range(m)]
    if r.random() < 0.5:
        h, c = r.randint(0, m - 1), r.randint(0, n - 1)
        path = [(h, c)]
        used = {(h, c)}
        for _ in range(r.randint(0, min(6, m * n - 1))):
            nbrs = [
                (h + dh, c + dc)
                for dh, dc in ((1, 0), (-1, 0), (0, 1), (0, -1))
                if 0 <= h + dh < m and 0 <= c + dc < n and (h + dh, c + dc) not in used
            ]
            if not nbrs:
                break
            h, c = r.choice(nbrs)
            path.append((h, c))
            used.add((h, c))
        word = "".join(grid[x][y] for x, y in path)
    else:
        word = "".join(r.choice(alphabet) for _ in range(r.randint(1, 6)))
    return grid, word


@check("b15-51", _word_grid)
def _(grid, word):
    m, n = len(grid), len(grid[0])
    stack = [
        (h, c, 0, frozenset([(h, c)]))
        for h in range(m)
        for c in range(n)
        if grid[h][c] == word[0]
    ]
    while stack:
        h, c, idx, visited = stack.pop()
        if idx == len(word) - 1:
            return True
        nxt = word[idx + 1]
        for dh, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nh, nc = h + dh, c + dc
            if 0 <= nh < m and 0 <= nc < n and (nh, nc) not in visited and grid[nh][nc] == nxt:
                stack.append((nh, nc, idx + 1, visited | {(nh, nc)}))
    return False


def _color_graph(r):
    n = r.randint(1, 6)
    m = r.randint(1, 3)
    possible = [(u, v) for u in range(n) for v in range(u + 1, n)]
    edges = [list(e) for e in possible if r.random() < 0.45]
    if edges and r.random() < 0.3:
        edges.append(list(r.choice(edges)))
    if edges and r.random() < 0.3:
        u, v = r.choice(edges)
        edges.append([v, u])
    return n, edges, m


@check("b15-52", _color_graph)
def _(n, edges, m):
    pairs = {(u, v) for u, v in edges if u != v}
    return sum(
        all(colors[u] != colors[v] for u, v in pairs)
        for colors in product(range(m), repeat=n)
    )


def _ham_graph(r):
    n = r.randint(1, 7)
    possible = [(u, v) for u in range(n) for v in range(u + 1, n)]
    edges = [list(e) for e in possible if r.random() < 0.4]
    if r.random() < 0.3 and n >= 2:
        order = list(range(n))
        r.shuffle(order)
        for a, b in zip(order, order[1:]):
            edges.append([a, b])
    return n, edges


@check("b15-53", _ham_graph)
def _(n, edges):
    adj = {frozenset((u, v)) for u, v in edges if u != v}
    return any(all(frozenset((a, b)) in adj for a, b in zip(p, p[1:])) for p in permutations(range(n)))


def _fib_case(r):
    if r.random() < 0.4:
        return r.randint(0, 100), r.randint(2, 1000)
    return r.randint(0, 10 ** 18), r.randint(2, 10 ** 9 + 7)


@check("b15-54", _fib_case)
def _(n, m):
    def mat_mul(x, y):
        return (
            (x[0] * y[0] + x[1] * y[2]) % m,
            (x[0] * y[1] + x[1] * y[3]) % m,
            (x[2] * y[0] + x[3] * y[2]) % m,
            (x[2] * y[1] + x[3] * y[3]) % m,
        )

    res = (1, 0, 0, 1)
    base = (1, 1, 1, 0)
    e = n
    while e > 0:
        if e & 1:
            res = mat_mul(res, base)
        base = mat_mul(base, base)
        e >>= 1
    return res[1] % m


def _expr_target_case(r):
    length = r.randint(1, 6)
    digits = "".join(r.choice("0123456789") for _ in range(length))
    # Pick target from an actual valid expression ~60% of the time
    if r.random() < 0.6:
        sample = digits[0]
        for d in digits[1:]:
            op = r.choice(("", "+", "-"))
            sample += op + d
        tokens = sample.replace("-", "+-").split("+")
        if all(len(t.lstrip("-")) == 1 or not t.lstrip("-").startswith("0") for t in tokens if t):
            return digits, eval(sample)
    return digits, r.randint(-50, 100)


@check("b15-55", _expr_target_case)
def _(s, target):
    found = []
    for ops in product(("", "+", "-"), repeat=len(s) - 1):
        expr = "".join(ch + op for ch, op in zip(s, ops)) + s[-1]
        parts = expr.replace("-", "+").split("+")
        if any(len(p) > 1 and p[0] == "0" for p in parts):
            continue
        if eval(expr) == target:
            found.append(expr)
    return sorted(found)


@check("b15-57", lambda r: (r.randint(1, 7),))
def _(n):
    boards = []
    for cols in permutations(range(n)):
        if len({r - c for r, c in enumerate(cols)}) == n and len({r + c for r, c in enumerate(cols)}) == n:
            boards.append(["." * c + "Q" + "." * (n - 1 - c) for c in cols])
    return sorted(boards)


def _latin_case(r):
    n = r.randint(1, 4)
    # Construct a valid cyclic shifted Latin square then shuffle rows/cols/symbols
    base = [[(i + j) % n + 1 for j in range(n)] for i in range(n)]
    sym = list(range(1, n + 1))
    r.shuffle(sym)
    row_perm = list(range(n))
    col_perm = list(range(n))
    r.shuffle(row_perm)
    r.shuffle(col_perm)
    grid = [[sym[base[i][j] - 1] for j in col_perm] for i in row_perm]
    for i in range(n):
        for j in range(n):
            if r.random() < 0.7:
                grid[i][j] = 0
    if r.random() < 0.25:
        grid[r.randint(0, n - 1)][r.randint(0, n - 1)] = r.randint(1, n)
    return (grid,)


@check("b15-58", _latin_case)
def _(a):
    n = len(a)
    row_perms = list(permutations(range(1, n + 1)))

    def compatible(row_idx, perm):
        return all(a[row_idx][j] in (0, perm[j]) for j in range(n))

    valid_by_row = [[p for p in row_perms if compatible(i, p)] for i in range(n)]
    total = 0

    def rec(i, used_cols):
        nonlocal total
        if i == n:
            total += 1
            return
        for p in valid_by_row[i]:
            if all(p[j] not in used_cols[j] for j in range(n)):
                for j in range(n):
                    used_cols[j].add(p[j])
                rec(i + 1, used_cols)
                for j in range(n):
                    used_cols[j].remove(p[j])

    rec(0, [set() for _ in range(n)])
    return total


def _make_expr(r, depth=0):
    if depth >= 3 or (depth > 0 and r.random() < 0.45):
        return str(r.randint(0, 25))
    if r.random() < 0.25:
        pad = " " if r.random() < 0.5 else ""
        return f"({pad}{_make_expr(r, depth + 1)}{pad})"
    op = r.choice(("+", "-", "*"))
    sp = " " if r.random() < 0.6 else ""
    return f"{_make_expr(r, depth + 1)}{sp}{op}{sp}{_make_expr(r, depth + 1)}"


@check("b15-59", lambda r: (_make_expr(r),))
def _(s):
    return eval(s)


def _signed_subset_case(r):
    a = ints(r, r.randint(0, 10), -12, 12)
    s = r.randint(-20, 20)
    return a, s


@check("b15-60", _signed_subset_case)
def _(a, s):
    return sum(sum(c) == s for k in range(len(a) + 1) for c in combinations(a, k))
