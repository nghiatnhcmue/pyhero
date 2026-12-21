from collections import deque
from functools import lru_cache
from itertools import permutations

from registry import check, ints

M = 1000000007


def _balloons(r):
    n = r.randint(0, 7)
    return (ints(r, n, 0, 12),)


@check("b21-50", _balloons)
def _(a):
    @lru_cache(None)
    def solve(state):
        n = len(state)
        if n == 0:
            return 0
        best = 0
        for i in range(n):
            left = state[i - 1] if i > 0 else 1
            right = state[i + 1] if i + 1 < n else 1
            gain = left * state[i] * right + solve(state[:i] + state[i + 1 :])
            if gain > best:
                best = gain
        return best

    return solve(tuple(a))


def _stock_k(r):
    n = r.randint(0, 14)
    k = r.randint(0, 6)
    return ints(r, n, 0, 30), k


@check("b21-51", _stock_k)
def _(gia, k):
    n = len(gia)

    @lru_cache(None)
    def solve(i, giu, con):
        if i == n or (con == 0 and not giu):
            return 0
        best = solve(i + 1, giu, con)
        if giu:
            cand = gia[i] + solve(i + 1, False, con)
            if cand > best:
                best = cand
        elif con > 0:
            cand = -gia[i] + solve(i + 1, True, con - 1)
            if cand > best:
                best = cand
        return best

    return solve(0, False, k)


def _dag_or_digraph(r):
    n = r.randint(1, 7)
    canh = []
    for u in range(n):
        for v in range(n):
            if u != v and r.random() < 0.55:
                canh.append([u, v])
    if canh and r.random() < 0.2:
        canh.append(canh[0][:])
    return n, canh


@check("b21-52", _dag_or_digraph)
def _(n, canh):
    co = {(u, v) for u, v in canh if u != v}
    dem = 0
    for p in permutations(range(n)):
        if all((p[i], p[i + 1]) in co for i in range(n - 1)):
            dem += 1
    return dem


def _set_cover(r):
    n = r.randint(1, 8)
    m = r.randint(0, 11)
    cac_tap = []
    chi_phi = []
    for _ in range(m):
        sz = r.randint(0, min(4, n))
        cac_tap.append(r.sample(range(n), sz))
        chi_phi.append(r.randint(1, 20))
    return n, cac_tap, chi_phi


@check("b21-53", _set_cover)
def _(n, cac_tap, chi_phi):
    m = len(cac_tap)
    target = set(range(n))
    best = 10**18
    for mask in range(1 << m):
        phu = set()
        tong = 0
        for i in range(m):
            if (mask >> i) & 1:
                phu.update(cac_tap[i])
                tong += chi_phi[i]
                if tong >= best:
                    break
        if tong < best and phu == target:
            best = tong
    return -1 if best == 10**18 else best


def _digit_sum(r):
    L = r.randint(0, 3000)
    R = r.randint(L, L + 1200)
    S = r.randint(0, 30)
    return L, R, S


@check("b21-54", _digit_sum)
def _(L, R, S):
    return sum(1 for x in range(L, R + 1) if sum(int(c) for c in str(x)) == S)


def _random_tree(r, max_n):
    n = r.randint(1, max_n)
    canh = []
    for v in range(1, n):
        u = r.randint(0, v - 1)
        if r.random() < 0.5:
            canh.append([u, v])
        else:
            canh.append([v, u])
    return n, canh


def _weighted_tree(r):
    n, canh = _random_tree(r, 12)
    trong_so = ints(r, n, -10, 20)
    return n, trong_so, canh


@check("b21-55", _weighted_tree)
def _(n, trong_so, canh):
    best = 0
    for mask in range(1 << n):
        ok = True
        for u, v in canh:
            if ((mask >> u) & 1) and ((mask >> v) & 1):
                ok = False
                break
        if ok:
            tong = sum(trong_so[i] for i in range(n) if (mask >> i) & 1)
            if tong > best:
                best = tong
    return best


def _dep_range(r):
    if r.random() < 0.25:
        L = r.randint(1, 20)
        R = r.randint(L, 150)
    else:
        L = r.randint(1, 4000)
        R = r.randint(L, L + 1500)
    K = r.randint(1, 25)
    return L, R, K


@check("b21-57", _dep_range)
def _(L, R, K):
    dem = 0
    for x in range(L, R + 1):
        if x % K != 0:
            continue
        s = str(x)
        if all(s[i] != s[i + 1] for i in range(len(s) - 1)):
            dem += 1
    return dem


def _tree_io(r):
    n, canh = _random_tree(r, 12)
    lines = [str(n)] + [f"{u} {v}" for u, v in canh]
    return "\n".join(lines)


@check("b21-58", _tree_io)
def _(text):
    tokens = list(map(int, text.split()))
    n = tokens[0]
    canh = [(tokens[i], tokens[i + 1]) for i in range(1, len(tokens), 2)]
    best = n
    for mask in range(1 << n):
        cnt = mask.bit_count()
        if cnt >= best:
            continue
        if all(((mask >> u) & 1) or ((mask >> v) & 1) for u, v in canh):
            best = cnt
    return str(best)


def _dist_tree(r):
    return _random_tree(r, 25)


@check("b21-59", _dist_tree)
def _(n, canh):
    ke = [[] for _ in range(n)]
    for u, v in canh:
        ke[u].append(v)
        ke[v].append(u)
    kq = []
    for s in range(n):
        dist = [-1] * n
        dist[s] = 0
        q = deque([s])
        while q:
            u = q.popleft()
            for v in ke[u]:
                if dist[v] == -1:
                    dist[v] = dist[u] + 1
                    q.append(v)
        kq.append(sum(dist))
    return kq


def _inversions(r):
    n = r.randint(1, 7)
    k = r.randint(0, 15)
    return n, k


@check("b21-60", _inversions)
def _(n, k):
    dem = 0
    for p in permutations(range(n)):
        inv = 0
        for i in range(n):
            for j in range(i + 1, n):
                if p[i] > p[j]:
                    inv += 1
        if inv == k:
            dem += 1
    return dem % M
