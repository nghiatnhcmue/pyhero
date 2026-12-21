"""Lời giải thứ hai cho các bài VNOI chương 16 (src/data/vnoi/graded.ts)."""
from registry import check


def _munch(r):
    rows, cols = r.randint(1, 6), r.randint(1, 6)
    if rows * cols < 2:
        cols = 2
    g = [["." if r.random() < 0.7 else "*" for _ in range(cols)] for _ in range(rows)]
    # đường an toàn dọc hàng 0 và cột cuối để luôn về được chuồng
    for j in range(cols):
        g[0][j] = "."
    for i in range(rows):
        g[i][cols - 1] = "."
    g[0][0] = "B"
    # chỉ đặt Bessie ở ô về được chuồng
    seen, stack = {(0, 0)}, [(0, 0)]
    while stack:
        i, j = stack.pop()
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < rows and 0 <= b < cols and g[a][b] == "." and (a, b) not in seen:
                seen.add((a, b))
                stack.append((a, b))
    cells = sorted(c for c in seen if c != (0, 0))
    ci, cj = r.choice(cells)
    g[ci][cj] = "C"
    return f"{rows} {cols}\n" + "\n".join("".join(row) for row in g) + "\n"


@check("b16-61", _munch)
def _(stdin):
    lines = stdin.split("\n")
    rows, cols = map(int, lines[0].split())
    g = lines[1:1 + rows]
    inf = 10 ** 9
    # Bellman-Ford trên lưới: lặp đến khi khoảng cách ổn định
    d = [[inf] * cols for _ in range(rows)]
    for i in range(rows):
        for j in range(cols):
            if g[i][j] == "B":
                d[i][j] = 0
    changed = True
    while changed:
        changed = False
        for i in range(rows):
            for j in range(cols):
                if g[i][j] == "*":
                    continue
                for x, y in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                    if 0 <= x < rows and 0 <= y < cols and d[x][y] + 1 < d[i][j]:
                        d[i][j] = d[x][y] + 1
                        changed = True
    for i in range(rows):
        for j in range(cols):
            if g[i][j] == "C":
                return str(d[i][j])


def _clumps(r):
    br, bc = r.randint(1, 4), r.randint(1, 4)
    rows, cols = 3 * br, 3 * bc
    g = [["."] * cols for _ in range(rows)]
    for i in range(0, rows, 3):
        for j in range(0, cols, 3):
            k = r.randint(0, 3)
            if k >= 1:
                g[i][j] = "#"
            if k == 2:
                g[i][j + 1] = "#"
            if k == 3:
                g[i + 1][j] = "#"
    return f"{rows} {cols}\n" + "\n".join("".join(row) for row in g) + "\n"


@check("b16-62", _clumps)
def _(stdin):
    lines = stdin.split("\n")
    rows, cols = map(int, lines[0].split())
    g = lines[1:1 + rows]
    cells = [(i, j) for i in range(rows) for j in range(cols) if g[i][j] == "#"]
    parent = {c: c for c in cells}

    def find(c):
        while parent[c] != c:
            c = parent[c]
        return c

    for i, j in cells:
        for x, y in ((i + 1, j), (i, j + 1)):
            if (x, y) in parent:
                parent[find((i, j))] = find((x, y))
    return str(len({find(c) for c in cells}))


def _hills(r):
    n, m = r.randint(2, 6), r.randint(2, 6)
    top = r.randint(1, 4)
    return f"{n} {m}\n" + "".join(" ".join(str(r.randint(0, top)) for _ in range(m)) + "\n" for _ in range(n))


@check("b16-63", _hills)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, m = data[0], data[1]
    h = [data[2 + i * m: 2 + (i + 1) * m] for i in range(n)]
    label = [[-1] * m for _ in range(n)]

    def fill(i, j, lab):
        label[i][j] = lab
        for x in range(i - 1, i + 2):
            for y in range(j - 1, j + 2):
                if 0 <= x < n and 0 <= y < m and label[x][y] < 0 and h[x][y] == h[i][j]:
                    fill(x, y, lab)

    count = 0
    for i in range(n):
        for j in range(m):
            if label[i][j] < 0:
                fill(i, j, count)
                count += 1
    higher = set()
    for i in range(n):
        for j in range(m):
            for x in range(i - 1, i + 2):
                for y in range(j - 1, j + 2):
                    if 0 <= x < n and 0 <= y < m and h[x][y] > h[i][j]:
                        higher.add(label[i][j])
    return str(count - len(higher))


def _ads(r):
    n = r.randint(1, 8)
    pairs = [(u, v) for u in range(1, n + 1) for v in range(u + 1, n + 1)]
    chosen = r.sample(pairs, r.randint(0, len(pairs)))
    return f"{n} {len(chosen)}\n" + "".join(f"{u} {v}\n" for u, v in chosen)


@check("b16-64", _ads)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, m = data[0], data[1]
    adj = {v: [] for v in range(1, n + 1)}
    for i in range(m):
        u, v = data[2 + 2 * i], data[3 + 2 * i]
        adj[u].append(v)
        adj[v].append(u)
    seen = set()
    parts = 0
    for s in range(1, n + 1):
        if s not in seen:
            parts += 1
            seen.add(s)
            stack = [s]
            while stack:
                for w in adj[stack.pop()]:
                    if w not in seen:
                        seen.add(w)
                        stack.append(w)
    return str(m - n + parts)
