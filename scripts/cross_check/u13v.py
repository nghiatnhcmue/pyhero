"""Lời giải thứ hai cho các bài VNOI chương 13 (src/data/vnoi/graded.ts)."""
from itertools import product

from registry import check, ints


def _game(r):
    n = r.randint(1, 12)
    return f"{n}\n{' '.join(map(str, ints(r, n, -50, 50)))}\n{' '.join(map(str, ints(r, n, -50, 50)))}\n"


@check("b13-61", _game)
def _(stdin):
    lines = stdin.split("\n")
    b = list(map(int, lines[1].split()))
    c = list(map(int, lines[2].split()))
    return str(min(abs(x + y) for x in b for y in c))


def _points(r):
    n = r.randint(1, 3)
    pts = r.sample(range(-20, 21), 2 * n)
    return f"{n}\n{' '.join(map(str, pts[:n]))}\n{' '.join(map(str, pts[n:]))}\n"


@check("b13-62", _points)
def _(stdin):
    lines = stdin.split("\n")
    a = list(map(int, lines[1].split()))
    b = list(map(int, lines[2].split()))
    pairs = [(x, y) for x in a for y in b]
    best = 0
    for pick in product((0, 1), repeat=len(pairs)):
        chosen = [p for p, s in zip(pairs, pick) if s]
        segs = sorted((min(p), max(p)) for p in chosen)
        if all(segs[i][1] < segs[i + 1][0] for i in range(len(segs) - 1)):
            best = max(best, len(chosen))
    return str(best)


def _cave(r):
    n = 2 * r.randint(1, 6)
    h_top = r.randint(1, 12)
    return f"{n} {h_top}\n{' '.join(str(r.randint(1, h_top)) for _ in range(n))}\n"


@check("b13-63", _cave)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, h_top = data[0], data[1]
    h = data[2:2 + n]
    counts = []
    for y in range(1, h_top + 1):
        hit = 0
        for i, x in enumerate(h):
            if i % 2 == 0 and y <= x:
                hit += 1
            if i % 2 == 1 and y >= h_top - x + 1:
                hit += 1
        counts.append(hit)
    best = min(counts)
    return f"{best} {counts.count(best)}"


def _sticks(r):
    t = r.randint(1, 3)
    parts = [str(t)]
    for _ in range(t):
        n = r.randint(1, 9)
        parts.append(str(n))
        parts.extend(f"{r.randint(1, 6)} {r.randint(1, 6)}" for _ in range(n))
    return "\n".join(parts) + "\n"


@check("b13-64", _sticks)
def _(stdin):
    data = list(map(int, stdin.split()))
    t, p = data[0], 1
    out = []
    for _ in range(t):
        n = data[p]
        p += 1
        sticks = sorted((data[p + 2 * i], data[p + 2 * i + 1]) for i in range(n))
        p += 2 * n
        used = [False] * n
        rounds = 0
        # tham lam: mỗi lượt lấy đoạn chưa xử lý đầu tiên rồi quét tiếp các đoạn nặng hơn
        for s in range(n):
            if used[s]:
                continue
            rounds += 1
            used[s] = True
            w = sticks[s][1]
            for i in range(s + 1, n):
                if not used[i] and sticks[i][1] >= w:
                    used[i] = True
                    w = sticks[i][1]
        out.append(str(rounds))
    return "\n".join(out)
