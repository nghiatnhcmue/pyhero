from functools import lru_cache
from itertools import combinations, permutations, product

from registry import check, ints


def _two_strings(r, alpha="abcd", max_len=9):
    s = "".join(r.choice(alpha) for _ in range(r.randint(0, max_len)))
    t = "".join(r.choice(alpha) for _ in range(r.randint(0, max_len)))
    return s, t


@check("b17-50", _two_strings)
def _(s, t):
    @lru_cache(maxsize=None)
    def dist(i, j):
        if i == 0:
            return j
        if j == 0:
            return i
        if s[i - 1] == t[j - 1]:
            return dist(i - 1, j - 1)
        return 1 + min(dist(i - 1, j - 1), dist(i - 1, j), dist(i, j - 1))

    return dist(len(s), len(t))


@check("b17-51", lambda r: (ints(r, r.randint(0, 11), 0, 15),))
def _(a):
    total = sum(a)
    for picks in product((0, 1), repeat=len(a)):
        if sum(x for x, p in zip(a, picks) if p) * 2 == total:
            return True
    return False


def _triangle(r):
    n = r.randint(1, 9)
    return ([ints(r, i + 1, -20, 20) for i in range(n)],)


@check("b17-52", _triangle)
def _(t):
    best = []
    for moves in product((0, 1), repeat=len(t) - 1):
        col = 0
        total = t[0][0]
        for row, step in enumerate(moves, 1):
            col += step
            total += t[row][col]
        best.append(total)
    return min(best)


def _meetings(r):
    items = []
    for _ in range(r.randint(0, 12)):
        start = r.randint(0, 20)
        items.append((start, start + r.randint(1, 8)))
    return (items,)


@check("b17-53", _meetings)
def _(lich):
    if not lich:
        return 0
    lo = min(d for d, _ in lich)
    hi = max(c for _, c in lich)
    return max(sum(1 for d, c in lich if d <= t < c) for t in range(lo, hi))


def _binary_grid(r):
    n = r.randint(1, 7)
    m = r.randint(1, 7)
    return ([ints(r, m, 0, 1) for _ in range(n)],)


@check("b17-54", _binary_grid)
def _(a):
    n, m = len(a), len(a[0])
    best = 0
    for i in range(n):
        for j in range(m):
            for k in range(1, min(n - i, m - j) + 1):
                if all(a[x][y] == 1 for x in range(i, i + k) for y in range(j, j + k)):
                    best = max(best, k * k)
    return best


def _deadlines(r):
    n = r.randint(0, 8)
    return ([(r.randint(0, 6), r.randint(0, 30)) for _ in range(n)],)


@check("b17-55", _deadlines)
def _(viec):
    n = len(viec)
    best = 0
    for size in range(n + 1):
        for subset in combinations(viec, size):
            deadlines = sorted(d for d, _ in subset)
            if all(d >= i + 1 for i, d in enumerate(deadlines)):
                best = max(best, sum(w for _, w in subset))
    return best


@check("b17-57", lambda r: ("".join(r.choice("abcde") for _ in range(r.randint(0, 11))),))
def _(s):
    best = 0
    for picks in product((0, 1), repeat=len(s)):
        sub = "".join(ch for ch, p in zip(s, picks) if p)
        if sub == sub[::-1] and len(sub) > best:
            best = len(sub)
    return best


def _stocks_k(r):
    return ints(r, r.randint(0, 11), 0, 10), r.randint(0, 5)


@check("b17-58", _stocks_k)
def _(gia, k):
    @lru_cache(maxsize=None)
    def dfs(day, holding, left):
        if day == len(gia) or (left == 0 and not holding):
            return 0
        ans = dfs(day + 1, holding, left)
        if holding:
            ans = max(ans, gia[day] + dfs(day + 1, False, left))
        elif left > 0:
            ans = max(ans, -gia[day] + dfs(day + 1, True, left - 1))
        return ans

    return dfs(0, False, k)


def _stick(r):
    length = r.randint(2, 20)
    count = r.randint(0, min(6, length - 1))
    cuts = r.sample(range(1, length), count)
    return length, cuts


@check("b17-59", _stick)
def _(length, cuts):
    if not cuts:
        return 0
    best = None
    for order in permutations(cuts):
        points = [0, length]
        cost = 0
        for cut in order:
            pos = 0
            while points[pos + 1] < cut:
                pos += 1
            cost += points[pos + 1] - points[pos]
            points.insert(pos + 1, cut)
        if best is None or cost < best:
            best = cost
    return best


@check("b17-60", lambda r: (ints(r, r.randint(0, 7), 0, 8),))
def _(a):
    @lru_cache(maxsize=None)
    def dfs(nums):
        if not nums:
            return 0
        best = 0
        n = len(nums)
        for i in range(n):
            left = nums[i - 1] if i > 0 else 1
            right = nums[i + 1] if i + 1 < n else 1
            gain = left * nums[i] * right + dfs(nums[:i] + nums[i + 1 :])
            if gain > best:
                best = gain
        return best

    return dfs(tuple(a))
