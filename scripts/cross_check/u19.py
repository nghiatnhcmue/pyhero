from fractions import Fraction
from itertools import combinations
import math

from registry import check


def _cross(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def _dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def _on_seg(a, b, p):
    return (
        _cross(a, b, p) == 0
        and min(a[0], b[0]) <= p[0] <= max(a[0], b[0])
        and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])
    )


def _hull(pts):
    pts = sorted(set(pts))
    lo, hi = [], []
    for p in pts:
        while len(lo) >= 2 and _cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(hi) >= 2 and _cross(hi[-2], hi[-1], p) <= 0:
            hi.pop()
        hi.append(p)
    return lo[:-1] + hi[:-1]


def _convex_and_queries(r):
    while True:
        pts = [(r.randint(-12, 12), r.randint(-12, 12)) for _ in range(r.randint(5, 20))]
        poly = _hull(pts)
        if len(poly) >= 3:
            break
    queries = [(r.randint(-14, 14), r.randint(-14, 14)) for _ in range(r.randint(0, 12))]
    queries.extend(r.sample(poly, min(len(poly), 2)))
    # Điểm nằm trên đường kéo dài của một cạnh
    k = r.randrange(len(poly))
    (x1, y1), (x2, y2) = poly[k - 1], poly[k]
    queries.append(r.choice([(2 * x2 - x1, 2 * y2 - y1), (2 * x1 - x2, 2 * y1 - y2)]))
    return poly, queries


@check("b19-24", _convex_and_queries)
def _(vung, diem):
    return sum(all(_cross(vung[i - 1], vung[i], p) >= 0 for i in range(len(vung))) for p in diem)


@check("b19-25", lambda r: ([(r.randint(-12, 12), r.randint(-12, 12)) for _ in range(r.randint(2, 18))],))
def _(ds):
    return max(_dist2(a, b) for a, b in combinations(ds, 2))


def _rects(r):
    rects = []
    for _ in range(r.randint(0, 10)):
        x1 = r.randint(-6, 5)
        y1 = r.randint(-6, 5)
        rects.append((x1, y1, r.randint(x1 + 1, 7), r.randint(y1 + 1, 7)))
    return (rects,)


@check("b19-26", _rects)
def _(ds):
    if not ds:
        return 0
    xs = range(min(x1 for x1, _, _, _ in ds), max(x2 for _, _, x2, _ in ds))
    ys = range(min(y1 for _, y1, _, _ in ds), max(y2 for _, _, _, y2 in ds))
    return sum(any(x1 <= x < x2 and y1 <= y < y2 for x1, y1, x2, y2 in ds) for x in xs for y in ys)


def _noncollinear_pts(r):
    while True:
        pts = [(r.randint(-10, 10), r.randint(-10, 10)) for _ in range(r.randint(3, 18))]
        if len(_hull(pts)) >= 3:
            return (pts,)


@check("b19-27", _noncollinear_pts)
def _(ds):
    pts = list(set(ds))
    start = min(pts)
    hull = [start]
    cur = start
    while True:
        nxt = None
        for p in pts:
            if p == cur:
                continue
            if nxt is None:
                nxt = p
            else:
                c = _cross(cur, nxt, p)
                if c < 0 or (c == 0 and _dist2(cur, p) > _dist2(cur, nxt)):
                    nxt = p
        if nxt == start:
            break
        hull.append(nxt)
        cur = nxt
    s = sum(hull[i - 1][0] * hull[i][1] - hull[i][0] * hull[i - 1][1] for i in range(len(hull)))
    return len(hull), abs(s) / 2


@check("b19-28", lambda r: ([(r.randint(-15, 15), r.randint(-15, 15)) for _ in range(r.randint(2, 22))],))
def _(ds):
    return min(_dist2(a, b) for a, b in combinations(ds, 2))


def _simple_poly_and_queries(r):
    seen_dirs = set()
    pts = []
    for _ in range(r.randint(4, 14)):
        for _try in range(20):
            x, y = r.randint(-12, 12), r.randint(-12, 12)
            if x == 0 and y == 0:
                continue
            g = math.gcd(abs(x), abs(y))
            d = (x // g, y // g)
            if d not in seen_dirs:
                seen_dirs.add(d)
                pts.append((x, y))
                break
        if len(pts) >= 12:
            break
    if len(pts) < 3:
        pts = [(0, 2), (-2, -1), (2, -1)]
    else:
        pts.sort(key=lambda p: math.atan2(p[1], p[0]))
    queries = [(r.randint(-14, 14), r.randint(-14, 14)) for _ in range(r.randint(0, 12))]
    queries.extend(r.sample(pts, min(len(pts), 2)))
    return pts, queries


@check("b19-29", _simple_poly_and_queries)
def _(p, q):
    dx, dy = 1000000007, 1000000009

    def inside(pt):
        px, py = pt
        hits = 0
        for i in range(len(p)):
            a, b = p[i - 1], p[i]
            if _on_seg(a, b, pt):
                return True
            ax, ay = a
            bx, by = b
            denom = dx * (by - ay) - dy * (bx - ax)
            if denom == 0:
                continue
            t = Fraction((ax - px) * (by - ay) - (ay - py) * (bx - ax), denom)
            u = Fraction((ax - px) * dy - (ay - py) * dx, denom)
            if t > 0 and 0 <= u <= 1:
                hits += 1
        return hits % 2 == 1

    return sum(1 for pt in q if inside(pt))


def _origin_points(r):
    seen = set()
    pts = []
    target = r.randint(3, 14)
    while len(pts) < target:
        x, y = r.randint(-10, 10), r.randint(-10, 10)
        if x == 0 and y == 0:
            continue
        g = math.gcd(abs(x), abs(y))
        d = (x // g, y // g)
        if d in seen or (-d[0], -d[1]) in seen:
            continue
        seen.add(d)
        pts.append((x, y))
    return (pts,)


@check("b19-30", _origin_points)
def _(ds):
    def cross0(a, b):
        return a[0] * b[1] - a[1] * b[0]

    count = 0
    for a, b, c in combinations(ds, 3):
        t = (cross0(a, b), cross0(b, c), cross0(c, a))
        if min(t) > 0 or max(t) < 0:
            count += 1
    return count
