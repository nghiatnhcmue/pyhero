from fractions import Fraction
from itertools import combinations
import math

from registry import check


def _cross(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def _dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def _dot(u, v):
    return u[0] * v[0] + u[1] * v[1]


def _on_seg(a, b, p):
    return (
        _cross(a, b, p) == 0
        and min(a[0], b[0]) <= p[0] <= max(a[0], b[0])
        and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])
    )


def _hull_jarvis(pts):
    pts = list(set(pts))
    if len(pts) <= 1:
        return pts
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
    return hull


def _rects(r, max_n=9, lo=-5, hi=6):
    rects = []
    for _ in range(r.randint(0, max_n)):
        x1 = r.randint(lo, hi - 1)
        y1 = r.randint(lo, hi - 1)
        rects.append((x1, y1, r.randint(x1 + 1, hi), r.randint(y1 + 1, hi)))
    return (rects,)


@check("b19-50", _rects)
def _(ds):
    if len(ds) < 2:
        return 0
    xs = range(min(x1 for x1, _, _, _ in ds), max(x2 for _, _, x2, _ in ds))
    ys = range(min(y1 for _, y1, _, _ in ds), max(y2 for _, _, _, y2 in ds))
    total = 0
    for x in xs:
        for y in ys:
            cov = 0
            for x1, y1, x2, y2 in ds:
                if x1 <= x < x2 and y1 <= y < y2:
                    cov += 1
                    if cov >= 2:
                        total += 1
                        break
    return total


def _pts_for_pick(r):
    # Có cả trường hợp rỗng / 1-2 điểm / thẳng hàng / có điểm trùng
    mode = r.randint(0, 5)
    if mode == 0:
        x0, y0 = r.randint(-3, 3), r.randint(-3, 3)
        dx, dy = r.randint(-2, 2), r.randint(-2, 2)
        return ([(x0 + i * dx, y0 + i * dy) for i in range(r.randint(1, 5))],)
    return ([(r.randint(-6, 6), r.randint(-6, 6)) for _ in range(r.randint(1, 16))],)


@check("b19-51", _pts_for_pick)
def _(ds):
    hull = _hull_jarvis(ds)
    if len(hull) < 3:
        return 0
    min_x = min(x for x, _ in hull)
    max_x = max(x for x, _ in hull)
    min_y = min(y for _, y in hull)
    max_y = max(y for _, y in hull)
    inside = 0
    for x in range(min_x + 1, max_x):
        for y in range(min_y + 1, max_y):
            p = (x, y)
            if all(_cross(hull[i - 1], hull[i], p) > 0 for i in range(len(hull))):
                inside += 1
    return inside


def _distinct_pts(r, min_n=1, max_n=12, lo=-5, hi=5):
    seen = set()
    pts = []
    target = r.randint(min_n, max_n)
    while len(pts) < target:
        p = (r.randint(lo, hi), r.randint(lo, hi))
        if p not in seen:
            seen.add(p)
            pts.append(p)
    return (pts,)


@check("b19-52", lambda r: _distinct_pts(r, 1, 12, -4, 4))
def _(ds):
    count = 0
    for a, b, c, d in combinations(ds, 4):
        s_ab = (a[0] + b[0], a[1] + b[1])
        s_cd = (c[0] + d[0], c[1] + d[1])
        s_ac = (a[0] + c[0], a[1] + c[1])
        s_bd = (b[0] + d[0], b[1] + d[1])
        s_ad = (a[0] + d[0], a[1] + d[1])
        s_bc = (b[0] + c[0], b[1] + c[1])
        if (
            (s_ab == s_cd and _cross(a, c, b) != 0)
            or (s_ac == s_bd and _cross(a, b, c) != 0)
            or (s_ad == s_bc and _cross(a, b, d) != 0)
        ):
            count += 1
    return count


@check("b19-53", lambda r: _distinct_pts(r, 1, 14, -4, 4))
def _(ds):
    count = 0
    for a, b, c in combinations(ds, 3):
        s = sorted((_dist2(a, b), _dist2(b, c), _dist2(c, a)))
        if s[0] + s[1] == s[2]:
            count += 1
    return count


def _two_point_sets(r):
    mode = r.randint(0, 6)
    if mode == 0:
        # Dễ tạo trường hợp 1 điểm hoặc đoạn thẳng
        a = [(r.randint(-3, 3), r.randint(-3, 3)) for _ in range(r.randint(1, 3))]
        b = [(r.randint(-3, 3), r.randint(-3, 3)) for _ in range(r.randint(1, 3))]
        return a, b
    if mode == 1:
        # Hai đoạn thẳng cùng đường
        return [(r.randint(-4, 4), 2) for _ in range(r.randint(2, 4))], [
            (r.randint(-4, 4), 2) for _ in range(r.randint(2, 4))
        ]
    ox, oy = r.randint(-4, 4), r.randint(-4, 4)
    a = [(r.randint(-5, 5), r.randint(-5, 5)) for _ in range(r.randint(1, 10))]
    b = [(r.randint(-5, 5) + ox, r.randint(-5, 5) + oy) for _ in range(r.randint(1, 10))]
    return a, b


@check("b19-54", _two_point_sets)
def _(a, b):
    # Thuật toán trục phân tách (SAT) cho hai bao lồi
    ha = _hull_jarvis(a)
    hb = _hull_jarvis(b)
    axes = [(1, 0), (0, 1)]
    for poly in (ha, hb):
        if len(poly) >= 2:
            for i in range(len(poly)):
                dx = poly[i][0] - poly[i - 1][0]
                dy = poly[i][1] - poly[i - 1][1]
                axes.append((-dy, dx))
                axes.append((dx, dy))
    for ax in axes:
        pa = [_dot(p, ax) for p in ha]
        pb = [_dot(p, ax) for p in hb]
        if max(pa) < min(pb) or max(pb) < min(pa):
            return False
    return True


@check("b19-55", _rects)
def _(ds):
    if not ds:
        return 0
    cells = set()
    for x1, y1, x2, y2 in ds:
        for x in range(x1, x2):
            for y in range(y1, y2):
                cells.add((x, y))
    perim = 0
    for x, y in cells:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in cells:
                perim += 1
    return perim


def _points_and_window(r):
    n = r.randint(0, 18)
    pts = [(r.randint(-8, 8), r.randint(-8, 8)) for _ in range(n)]
    w = r.randint(0, 12)
    h = r.randint(0, 12)
    return pts, w, h


@check("b19-57", _points_and_window)
def _(ds, w, h):
    if not ds:
        return 0
    xs = sorted({x for x, _ in ds})
    ys = sorted({y for _, y in ds})
    best = 0
    for x0 in xs:
        for y0 in ys:
            cnt = sum(1 for x, y in ds if x0 <= x <= x0 + w and y0 <= y <= y0 + h)
            if cnt > best:
                best = cnt
    return best


def _hv_segments(r):
    nh = r.randint(0, 12)
    nv = r.randint(0, 12)
    ngang = []
    used_y = {}
    for _ in range(nh):
        y = r.randint(-6, 6)
        x1 = r.randint(-8, 7)
        x2 = r.randint(x1, 8)
        if all(x2 < ox1 or ox2 < x1 for ox1, ox2 in used_y.get(y, [])):
            used_y.setdefault(y, []).append((x1, x2))
            ngang.append((y, x1, x2))
    doc = []
    used_x = {}
    for _ in range(nv):
        x = r.randint(-8, 8)
        y1 = r.randint(-6, 5)
        y2 = r.randint(y1, 6)
        if all(y2 < oy1 or oy2 < y1 for oy1, oy2 in used_x.get(x, [])):
            used_x.setdefault(x, []).append((y1, y2))
            doc.append((x, y1, y2))
    return ngang, doc


@check("b19-58", _hv_segments)
def _(ngang, doc):
    return sum(1 for y, x1, x2 in ngang for x, y1, y2 in doc if x1 <= x <= x2 and y1 <= y <= y2)


def _two_convex_polys(r):
    def make_poly():
        while True:
            pts = [(r.randint(-7, 7), r.randint(-7, 7)) for _ in range(r.randint(4, 14))]
            h = _hull_jarvis(pts)
            if len(h) >= 3:
                return h

    return make_poly(), make_poly()


def _in_convex_frac(poly, pt):
    for i in range(len(poly)):
        a, b = poly[i - 1], poly[i]
        c = (b[0] - a[0]) * (pt[1] - a[1]) - (b[1] - a[1]) * (pt[0] - a[0])
        if c < 0:
            return False
    return True


def _seg_inter_frac(a, b, c, d):
    ax, ay = a
    bx, by = b
    cx, cy = c
    dx, dy = d
    den = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx)
    if den == 0:
        return None
    t = Fraction((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx), den)
    u = Fraction((cx - ax) * (by - ay) - (cy - ay) * (bx - ax), den)
    if 0 <= t <= 1 and 0 <= u <= 1:
        return (ax + t * (bx - ax), ay + t * (by - ay))
    return None


@check("b19-59", _two_convex_polys)
def _(p, q):
    pf = [(Fraction(x), Fraction(y)) for x, y in p]
    qf = [(Fraction(x), Fraction(y)) for x, y in q]
    pts = set()
    for pt in pf:
        if _in_convex_frac(qf, pt):
            pts.add(pt)
    for pt in qf:
        if _in_convex_frac(pf, pt):
            pts.add(pt)
    for i in range(len(pf)):
        for j in range(len(qf)):
            inter = _seg_inter_frac(pf[i - 1], pf[i], qf[j - 1], qf[j])
            if inter is not None:
                pts.add(inter)
    if len(pts) < 3:
        return (0, 1)
    pts = list(pts)
    cx = sum(x for x, _ in pts) / len(pts)
    cy = sum(y for _, y in pts) / len(pts)
    pts.sort(key=lambda pt: math.atan2(float(pt[1] - cy), float(pt[0] - cx)))
    s2 = Fraction(0)
    for i in range(len(pts)):
        x1, y1 = pts[i - 1]
        x2, y2 = pts[i]
        s2 += x1 * y2 - x2 * y1
    area = abs(s2) / 2
    return (area.numerator, area.denominator)


def _pts_and_k(r):
    pts = [(r.randint(-12, 12), r.randint(-12, 12)) for _ in range(r.randint(0, 20))]
    k = r.randint(-1, 30)
    return pts, k


@check("b19-60", _pts_and_k)
def _(ds, k):
    return sum(
        1 for a, b in combinations(ds, 2) if abs(a[0] - b[0]) + abs(a[1] - b[1]) <= k
    )
