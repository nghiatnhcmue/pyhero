from collections import deque
from itertools import combinations, islice, permutations, product
from math import comb, gcd

from registry import check, ints

M = 1000000007
SMALL_PRIMES = (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31)


def _lucas_case(r):
    mode = r.random()
    if mode < 0.2:
        n = r.randint(0, 10 ** 18)
        k = r.randint(0, n)
        return n, k, 2
    p = r.choice(SMALL_PRIMES)
    n = r.randint(0, 400)
    k = r.randint(0, n)
    return n, k, p


@check("b18-50", _lucas_case)
def _(n, k, p):
    if p == 2:
        return 1 if (n & k) == k else 0
    return comb(n, k) % p


def _kth_comb_case(r):
    n = r.randint(1, 10)
    m = r.randint(1, n)
    k = r.randint(1, comb(n, m))
    return n, m, k


@check("b18-51", _kth_comb_case)
def _(n, m, k):
    return list(next(islice(combinations(range(1, n + 1), m), k - 1, None)))


def _rencontres_case(r):
    n = r.randint(0, 7)
    k = r.randint(0, n)
    return n, k


@check("b18-52", _rencontres_case)
def _(n, k):
    return sum(sum(x == i for i, x in enumerate(p)) == k for p in permutations(range(n))) % M


def _rank_string_case(r):
    alphabet = r.choice(("ab", "abc", "abcd", "abcz"))
    n = r.randint(1, 7 if len(alphabet) <= 3 else 6)
    return ("".join(r.choice(alphabet) for _ in range(n)),)


@check("b18-53", _rank_string_case)
def _(s):
    distinct = sorted({"".join(p) for p in permutations(s)})
    return distinct.index(s) + 1


def _ballot_case(r):
    n = r.randint(0, 28)
    m = r.randint(0, n)
    return n, m


@check("b18-54", _ballot_case)
def _(n, m):
    f = [[0] * (m + 1) for _ in range(n + 1)]
    f[0][0] = 1
    for x in range(n + 1):
        for y in range(min(x, m) + 1):
            if x == 0 and y == 0:
                continue
            val = 0
            if x > 0 and x - 1 >= y:
                val += f[x - 1][y]
            if y > 0:
                val += f[x][y - 1]
            f[x][y] = val % M
    return f[n][m]


def _color_row_case(r):
    if r.random() < 0.7:
        n = r.randint(1, 6)
        k = r.randint(1, min(4, n + 1))
    else:
        n = r.randint(1, 8)
        k = r.randint(1, 3)
    return f"{n} {k}\n"


@check("b18-55", _color_row_case)
def _(text):
    n, k = map(int, text.split())
    total = sum(
        len(set(t)) == k and all(t[i] != t[i + 1] for i in range(n - 1))
        for t in product(range(k), repeat=n)
    )
    return str(total % M)


def _tree_deg_case(r):
    n = r.randint(1, 5)
    if n == 1:
        return ([r.choice((0, 1))],)
    if r.random() < 0.65:
        # Build a random labeled tree via edges (independent of Prüfer)
        deg = [0] * n
        for v in range(1, n):
            u = r.randint(0, v - 1)
            deg[u] += 1
            deg[v] += 1
        perm = list(range(n))
        r.shuffle(perm)
        return ([deg[i] for i in perm],)
    return (ints(r, n, 0, n - 1),)


@check("b18-57", _tree_deg_case)
def _(bac):
    n = len(bac)
    if n == 1:
        return 1 if bac[0] == 0 else 0
    edges = [(u, v) for u in range(n) for v in range(u + 1, n)]
    count = 0
    for chosen in combinations(edges, n - 1):
        deg = [0] * n
        adj = [[] for _ in range(n)]
        for u, v in chosen:
            deg[u] += 1
            deg[v] += 1
            adj[u].append(v)
            adj[v].append(u)
        if deg != bac:
            continue
        seen = {0}
        q = deque([0])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in seen:
                    seen.add(v)
                    q.append(v)
        if len(seen) == n:
            count += 1
    return count % M


def _necklace_case(r):
    if r.random() < 0.65:
        n = r.randint(1, 8)
        max_c = 4 if n <= 6 else 3 if n == 7 else 2
        c = r.randint(1, max_c)
        return n, c
    return r.randint(1, 2000), r.randint(1, 10 ** 9)


@check("b18-58", _necklace_case)
def _(n, c):
    if c ** n <= 10000:
        seen = set()
        for t in product(range(c), repeat=n):
            seen.add(min(t[i:] + t[:i] for i in range(n)))
        return len(seen) % M
    return sum(pow(c % M, gcd(n, i), M) for i in range(n)) * pow(n, M - 2, M) % M


def _inversion_case(r):
    n = r.randint(1, 7)
    k = r.randint(0, min(25, n * (n - 1) // 2 + 2))
    return n, k


@check("b18-59", _inversion_case)
def _(n, k):
    count = 0
    for p in permutations(range(n)):
        inv = sum(p[i] > p[j] for i in range(n) for j in range(i + 1, n))
        if inv == k:
            count += 1
    return count % M


def _paren_depth_case(r):
    n = r.randint(1, 7)
    d = r.randint(1, n)
    return f"{n} {d}\n"


@check("b18-60", _paren_depth_case)
def _(text):
    n, d = map(int, text.split())
    count = 0

    def gen(opens, closes, cur, mx):
        nonlocal count
        if opens == n and closes == n:
            if mx == d:
                count += 1
            return
        if opens < n:
            gen(opens + 1, closes, cur + 1, max(mx, cur + 1))
        if closes < opens:
            gen(opens, closes + 1, cur - 1, mx)

    gen(0, 0, 0, 0)
    return str(count % M)
