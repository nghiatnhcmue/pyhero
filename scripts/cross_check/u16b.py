import re

from registry import check, ints

STEPS = ((-1, 0), (1, 0), (0, -1), (0, 1))
MOD = 1000000007


def _simple_undirected_edges(r, n, chance):
    return [
        r.choice(((a, b), (b, a)))
        for a in range(1, n + 1)
        for b in range(a + 1, n + 1)
        if r.random() < chance
    ]


def _random_tree(r, n):
    edges = []
    for v in range(2, n + 1):
        u = r.randint(1, v - 1)
        edges.append(r.choice(((u, v), (v, u))))
    r.shuffle(edges)
    return edges


def _directed_graph(r):
    n = r.randint(1, 8)
    edges = [
        (u, v)
        for u in range(1, n + 1)
        for v in range(1, n + 1)
        if (u != v and r.random() < 0.25) or (u == v and r.random() < 0.08)
    ]
    if edges and r.random() < 0.3:
        edges.append(r.choice(edges))
    r.shuffle(edges)
    return n, edges


@check("b16-50", _directed_graph)
def _(n, edges):
    # Independent check: Floyd-Warshall transitive closure for cycle detection
    reach = [[False] * (n + 1) for _ in range(n + 1)]
    for u, v in edges:
        reach[u][v] = True
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            if reach[i][k]:
                for j in range(1, n + 1):
                    if reach[k][j]:
                        reach[i][j] = True
    return any(reach[i][i] for i in range(1, n + 1))


def _maybe_tree(r):
    n = r.randint(1, 10)
    mode = r.random()
    if mode < 0.45:
        return n, _random_tree(r, n)
    if mode < 0.7:
        edges = _random_tree(r, n)
        if edges:
            # Replace an edge with a duplicate or self-loop
            edges.pop()
            if r.random() < 0.5:
                edges.append((r.randint(1, n), r.randint(1, n)))
            else:
                edges.append(r.choice(edges) if edges else (1, 1))
        return n, edges
    return n, [
        r.choice(((u, v), (v, u)))
        for u in range(1, n + 1)
        for v in range(u, n + 1)
        if r.random() < (0.05 if u == v else 0.25)
    ]


@check("b16-51", _maybe_tree)
def _(n, edges):
    # Independent check: Disjoint Set Union (reject self-loops, duplicates, cycles)
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    seen_edges = set()
    components = n
    for a, b in edges:
        if a == b:
            return False
        key = (a, b) if a < b else (b, a)
        if key in seen_edges:
            return False
        seen_edges.add(key)
        ra, rb = find(a), find(b)
        if ra == rb:
            return False
        parent[ra] = rb
        components -= 1
    return components == 1


def _tree_case(r):
    n = r.randint(1, 12)
    return n, _random_tree(r, n)


@check("b16-52", _tree_case)
def _(n, edges):
    # Independent check: Floyd-Warshall all-pairs shortest paths
    inf = 10 ** 9
    dist = [[0 if i == j else inf for j in range(n + 1)] for i in range(n + 1)]
    for a, b in edges:
        dist[a][b] = dist[b][a] = 1
    for k in range(1, n + 1):
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
    return max(dist[i][j] for i in range(1, n + 1) for j in range(1, n + 1))


def _rooted_tree_case(r):
    n = r.randint(1, 12)
    return n, _random_tree(r, n), r.randint(1, n)


@check("b16-53", _rooted_tree_case)
def _(n, edges, root):
    # Independent check: recursive DFS computing subtree sizes
    adj = [[] for _ in range(n + 1)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    ans = [0] * n

    def dfs(u, p):
        total = 1
        for v in adj[u]:
            if v != p:
                total += dfs(v, u)
        ans[u - 1] = total
        return total

    dfs(root, 0)
    return ans


def _binary_grid(r):
    m = r.randint(1, 6)
    n = r.randint(1, 6)
    grid = [[r.choice((0, 1, 1)) for _ in range(n)] for _ in range(m)]
    grid[r.randint(0, m - 1)][r.randint(0, n - 1)] = 0
    return (grid,)


@check("b16-54", _binary_grid)
def _(grid):
    # Independent check: direct Manhattan distance to nearest zero
    m, n = len(grid), len(grid[0])
    zeros = [(i, j) for i in range(m) for j in range(n) if grid[i][j] == 0]
    return [[min(abs(i - x) + abs(j - y) for x, y in zeros) for j in range(n)] for i in range(m)]


def _encoded_string(r, depth=0):
    parts = []
    count = r.randint(1, 3)
    for _ in range(count):
        if depth < 3 and r.random() < 0.45:
            k = r.randint(1, 4 if depth > 0 else 12)
            inner = _encoded_string(r, depth + 1) if r.random() < 0.85 else ""
            parts.append(f"{k}[{inner}]")
        else:
            letters = "".join(r.choice("abcde") for _ in range(r.randint(1, 3)))
            parts.append(letters)
    return "".join(parts)


@check("b16-55", lambda r: (_encoded_string(r),))
def _(s):
    # Independent check: iterative innermost regex expansion
    pattern = re.compile(r"(\d+)\[([a-z]*)\]")
    cur = s
    while "[" in cur:
        cur = pattern.sub(lambda m: m.group(2) * int(m.group(1)), cur)
    return cur


def _arrow_grid(r):
    m = r.randint(1, 5)
    n = r.randint(1, 5)
    return (["".join(r.choice("RLDU") for _ in range(n)) for _ in range(m)],)


@check("b16-57", _arrow_grid)
def _(grid):
    # Independent check: Bellman-Ford relaxation loop
    m, n = len(grid), len(grid[0])
    dirs = (("R", 0, 1), ("L", 0, -1), ("D", 1, 0), ("U", -1, 0))
    dist = [[10 ** 9] * n for _ in range(m)]
    dist[0][0] = 0
    changed = True
    while changed:
        changed = False
        for i in range(m):
            for j in range(n):
                cur = dist[i][j]
                if cur == 10 ** 9:
                    continue
                for ch, di, dj in dirs:
                    ni, nj = i + di, j + dj
                    if 0 <= ni < m and 0 <= nj < n:
                        cand = cur + (0 if grid[i][j] == ch else 1)
                        if cand < dist[ni][nj]:
                            dist[ni][nj] = cand
                            changed = True
    return dist[m - 1][n - 1]


def _articulation_graph(r):
    n = r.randint(1, 10)
    edges = _simple_undirected_edges(r, n, r.choice((0.18, 0.3, 0.45)))
    if edges and r.random() < 0.35:
        edges.append(r.choice(edges))
    if r.random() < 0.35:
        v = r.randint(1, n)
        edges.append((v, v))
    r.shuffle(edges)
    return n, edges


def _count_components(n, edges, blocked):
    adj = [[] for _ in range(n + 1)]
    for a, b in edges:
        if a != blocked and b != blocked:
            adj[a].append(b)
            adj[b].append(a)
    seen = set()
    comps = 0
    for s in range(1, n + 1):
        if s == blocked or s in seen:
            continue
        comps += 1
        seen.add(s)
        stack = [s]
        while stack:
            u = stack.pop()
            for v in adj[u]:
                if v not in seen:
                    seen.add(v)
                    stack.append(v)
    return comps


@check("b16-58", _articulation_graph)
def _(n, edges):
    # Independent check: brute-force removal counting connected components
    base = _count_components(n, edges, 0)
    return [x for x in range(1, n + 1) if _count_components(n, edges, x) > base]


@check("b16-59", lambda r: (ints(r, r.randint(0, 25), 0, 20),))
def _(heights):
    # Independent check: brute-force over all intervals [i, j]
    best = 0
    n = len(heights)
    for i in range(n):
        low = heights[i]
        for j in range(i, n):
            if heights[j] < low:
                low = heights[j]
            area = low * (j - i + 1)
            if area > best:
                best = area
    return best


def _shortest_path_count_case(r):
    n = r.randint(1, 8)
    edges = _simple_undirected_edges(r, n, r.choice((0.25, 0.4, 0.55)))
    s = r.randint(1, n)
    t = r.randint(1, n)
    return n, edges, s, t


@check("b16-60", _shortest_path_count_case)
def _(n, edges, s, t):
    # Independent check: enumerate all simple paths from s to t via backtracking
    adj = [[] for _ in range(n + 1)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    best_len = 10 ** 9
    count = 0
    visited = {s}

    def dfs(u, length):
        nonlocal best_len, count
        if length > best_len:
            return
        if u == t:
            if length < best_len:
                best_len = length
                count = 1
            elif length == best_len:
                count = (count + 1) % MOD
            return
        for v in adj[u]:
            if v not in visited:
                visited.add(v)
                dfs(v, length + 1)
                visited.remove(v)

    dfs(s, 0)
    return 0 if best_len == 10 ** 9 else count
