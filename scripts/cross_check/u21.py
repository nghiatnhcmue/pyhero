from functools import lru_cache
from itertools import combinations, permutations

from registry import check, ints

M = 1000000007


def _cost_matrix(r):
    n = r.randint(1, 7)
    return ([[r.randint(1, 20) for _ in range(n)] for _ in range(n)],)


@check("b21-24", _cost_matrix)
def _(phi):
    n = len(phi)
    return min(sum(phi[i][p[i]] for i in range(n)) for p in permutations(range(n)))


def _dist_matrix(r):
    n = r.randint(1, 7)
    d = [[r.randint(1, 20) for _ in range(n)] for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
    return (d,)


@check("b21-25", _dist_matrix)
def _(d):
    n = len(d)
    return min(sum(d[p[i]][p[i + 1]] for i in range(n - 1)) for p in permutations(range(n)))


def _envelopes(r):
    n = r.randint(0, 30)
    return ([[r.randint(1, 15), r.randint(1, 15)] for _ in range(n)],)


@check("b21-26", _envelopes)
def _(ds):
    if not ds:
        return 0
    sap = sorted(ds)
    n = len(sap)
    f = [1] * n
    for i in range(n):
        for j in range(i):
            if sap[j][0] < sap[i][0] and sap[j][1] < sap[i][1]:
                f[i] = max(f[i], f[j] + 1)
    return max(f)


def _elevator(r):
    n = r.randint(0, 7)
    tai = r.randint(5, 25)
    return ints(r, n, 1, tai), tai


@check("b21-27", _elevator)
def _(can, tai):
    if not can:
        return 0
    best = len(can)
    for p in permutations(can):
        chuyen, cur = 1, 0
        for w in p:
            if cur + w <= tai:
                cur += w
            else:
                chuyen += 1
                cur = w
        best = min(best, chuyen)
    return best


@check("b21-28", lambda r: (ints(r, r.randint(1, 7), 1, 12),))
def _(a):
    @lru_cache(None)
    def solve(state):
        if len(state) <= 1:
            return 0
        n = len(state)
        best = 10**18
        for i in range(n):
            j = (i + 1) % n
            merged = state[i] + state[j]
            if i < j:
                nxt = state[:i] + (merged,) + state[j + 1 :]
            else:
                nxt = (merged,) + state[1:-1]
            best = min(best, merged + solve(nxt))
        return best

    return solve(tuple(a))


def _subseq_pair(r):
    n = r.randint(0, 14)
    m = r.randint(0, min(6, n + 2))
    s = "".join(r.choice("abc") for _ in range(n))
    t = "".join(r.choice("abc") for _ in range(m))
    return s, t


@check("b21-29", _subseq_pair)
def _(s, t):
    if len(t) > len(s):
        return 0
    target = tuple(t)
    return sum(1 for sub in combinations(s, len(t)) if sub == target) % M


def _compat_matrix(r):
    n = r.randint(1, 7)
    return ([[r.randint(0, 1) for _ in range(n)] for _ in range(n)],)


@check("b21-30", _compat_matrix)
def _(thich):
    n = len(thich)
    return sum(1 for p in permutations(range(n)) if all(thich[i][p[i]] for i in range(n))) % M
