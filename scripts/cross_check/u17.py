from itertools import combinations, product

from registry import check, ints


def _items(r):
    return [(r.randint(1, 8), r.randint(1, 12)) for _ in range(r.randint(0, 7))], r.randint(0, 20)


@check("b17-24", _items)
def _(items, w):
    def worth(chosen):
        return sum(items[i][1] for i in chosen)

    n = len(items)
    fits = [c for k in range(n + 1) for c in combinations(range(n), k) if sum(items[i][0] for i in c) <= w]
    best = max(map(worth, fits))
    # Ưu tiên bỏ món cuối trước: chọn tập có dãy chỉ số giảm dần nhỏ nhất theo từ điển
    tie = min((c for c in fits if worth(c) == best), key=lambda c: [int(i in c) for i in range(n - 1, -1, -1)])
    return list(tie)


@check("b17-25", lambda r: (ints(r, r.randint(1, 12), 0, 4),))
def _(a):
    reach, steps = {0}, 0
    while len(a) - 1 not in reach:
        bigger = reach | {j for i in reach for j in range(i, min(len(a), i + a[i] + 1))}
        if bigger == reach:
            return -1
        reach, steps = bigger, steps + 1
    return steps


@check("b17-26", lambda r: (ints(r, r.randint(0, 11), 0, 9),))
def _(prices):
    def worth(day, held, rest):
        if day == len(prices):
            return 0 if not held else -(10**9)
        options = [worth(day + 1, held, False)]
        if held:
            options.append(prices[day] + worth(day + 1, False, True))
        elif not rest:
            options.append(worth(day + 1, True, False) - prices[day])
        return max(options)

    return worth(0, False, False)


@check("b17-27", lambda r: (ints(r, r.randint(1, 10), 0, 9),))
def _(a):
    n = len(a)
    best = 0
    for picks in product((0, 1), repeat=n):
        if n == 1 or not any(picks[i] and picks[(i + 1) % n] for i in range(n)):
            best = max(best, sum(x for x, p in zip(a, picks) if p))
    return best


def _jobs(r):
    jobs = []
    for _i in range(r.randint(0, 8)):
        start = r.randint(0, 12)
        jobs.append((start, start + r.randint(1, 6), r.randint(1, 20)))
    return (jobs,)


@check("b17-28", _jobs)
def _(jobs):
    best = 0
    for picks in product((0, 1), repeat=len(jobs)):
        chosen = sorted(j for j, p in zip(jobs, picks) if p)
        if all(x[1] <= y[0] for x, y in zip(chosen, chosen[1:])):
            best = max(best, sum(j[2] for j in chosen))
    return best


def _garden(r):
    m = r.randint(1, 4)
    return ([ints(r, m, 0, 9) for _ in range(r.randint(1, 4))],)


@check("b17-29", _garden)
def _(a):
    n, m = len(a), len(a[0])
    paths = []
    for downs in combinations(range(n + m - 2), n - 1):
        x = y = 0
        cells = {(0, 0)}
        for step in range(n + m - 2):
            x, y = (x + 1, y) if step in downs else (x, y + 1)
            cells.add((x, y))
        paths.append(cells)
    return max(sum(a[x][y] for x, y in p | q) for p in paths for q in paths)


def _segments(r):
    a = ints(r, r.randint(1, 9), 0, 9)
    return a, r.randint(1, len(a))


@check("b17-30", _segments)
def _(a, k):
    best = []
    for cuts in combinations(range(1, len(a)), k - 1):
        ends = [0, *cuts, len(a)]
        best.append(sum(sum(a[i:j]) ** 2 for i, j in zip(ends, ends[1:])))
    return min(best)
