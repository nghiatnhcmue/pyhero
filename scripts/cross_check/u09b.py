from decimal import Decimal, getcontext
from fractions import Fraction
from itertools import combinations, permutations
import math
import random

from registry import check


def _balls_gen(r):
    do = r.randint(0, 7)
    xanh = r.randint(0 if do > 0 else 1, 7)
    k = r.randint(1, do + xanh)
    m = r.randint(0, k)
    return f"{do} {xanh} {k} {m}"


@check("b9-50", _balls_gen)
def _(text):
    do, xanh, k, m = map(int, text.split())
    balls = [1] * do + [0] * xanh
    total = 0
    good = 0
    for pick in combinations(balls, k):
        total += 1
        if sum(pick) == m:
            good += 1
    prob = Fraction(good, total)
    return f"{prob.numerator}/{prob.denominator}"


def _savings_gen(r):
    von = r.randint(1, 500)
    p = r.randint(1, 100)
    mult = r.choice((1, 2, 5, 10, r.randint(1, 1000)))
    muc_tieu = von * mult
    if r.random() < 0.2:
        muc_tieu += r.randint(-5, 5)
        muc_tieu = max(1, muc_tieu)
    return von, p, muc_tieu


@check("b9-51", _savings_gen)
def _(von, lai_phan_tram, muc_tieu):
    cur_num = von
    cur_den = 1
    step = 0
    while cur_num < muc_tieu * cur_den:
        cur_num *= 100 + lai_phan_tram
        cur_den *= 100
        step += 1
    return step


def _circle_overlap_simpson(x1, y1, r1, x2, y2, r2):
    d = math.hypot(x1 - x2, y1 - y2)
    if d >= r1 + r2:
        return 0.0
    if d <= abs(r1 - r2):
        return math.pi * min(r1, r2) ** 2
    # Dịch hệ trục để hai tâm nằm ở (0, 0) và (d, 0)
    left = max(-r1, d - r2)
    right = min(r1, d + r2)
    x_cross = (d * d + r1 * r1 - r2 * r2) / (2 * d)

    def height(x):
        h1 = math.sqrt(max(0.0, r1 * r1 - x * x))
        h2 = math.sqrt(max(0.0, r2 * r2 - (x - d) ** 2))
        return 2.0 * min(h1, h2)

    def integrate_smooth(a, b, steps=120):
        mid = 0.5 * (a + b)
        half = 0.5 * (b - a)
        # Đổi biến x = mid + half * cos(t) khử điểm kỳ dị của căn ở hai đầu mút
        dt = math.pi / steps
        acc = 0.0
        for i in range(steps + 1):
            t = i * dt
            w = 1 if (i == 0 or i == steps) else (4 if i % 2 == 1 else 2)
            acc += w * height(mid + half * math.cos(t)) * half * math.sin(t)
        return acc * dt / 3.0

    return integrate_smooth(left, x_cross) + integrate_smooth(x_cross, right)


def _circles_gen(r):
    while True:
        x1, y1 = r.randint(-5, 5), r.randint(-5, 5)
        x2, y2 = r.randint(-5, 5), r.randint(-5, 5)
        r1 = r.choice((0, r.randint(1, 7)))
        r2 = r.choice((0, r.randint(1, 7)))
        area = _circle_overlap_simpson(x1, y1, r1, x2, y2, r2)
        if abs((area * 100) % 1 - 0.5) > 1e-4:
            return x1, y1, r1, x2, y2, r2


@check("b9-52", _circles_gen)
def _(x1, y1, r1, x2, y2, r2):
    return round(_circle_overlap_simpson(x1, y1, r1, x2, y2, r2), 2)


@check("b9-53", lambda r: (r.choice((0, 1, 2, 3, 4, 5, 6, 7, r.randint(8, 20))),))
def _(n):
    if n <= 7:
        return sum(all(p[i] != i for i in range(n)) for p in permutations(range(n)))
    getcontext().prec = 60
    return int((Decimal(math.factorial(n)) / Decimal(1).exp()).to_integral_value())


def _gcd_lcm_gen(r):
    if r.random() < 0.25:
        return r.randint(1, 50), r.randint(1, 150)
    g = r.randint(1, 12)
    l = g * r.randint(1, 25)
    return g, l


@check("b9-54", _gcd_lcm_gen)
def _(g, l):
    if l % g != 0:
        return 0
    return sum(
        math.gcd(a, b) == g and math.lcm(a, b) == l
        for a in range(g, l + 1, g)
        for b in range(g, l + 1, g)
    )


@check("b9-55", lambda r: (r.randint(1, 12), r.randint(5, 80), r.randint(0, 1000)))
def _(m, so_lan, hat_giong):
    rng = random.Random(hat_giong)
    full = (1 << m) - 1
    total = 0
    for _ in range(so_lan):
        mask = 0
        draws = 0
        while mask != full:
            mask |= 1 << rng.randrange(m)
            draws += 1
        total += draws
    return round(total / so_lan, 2)


def _coprime_range_gen(r):
    left = r.randint(1, 200)
    right = left + r.randint(0, 200)
    m = r.randint(1, 250)
    return left, right, m


@check("b9-57", _coprime_range_gen)
def _(left, right, m):
    return sum(math.gcd(x, m) == 1 for x in range(left, right + 1))


@check("b9-58", lambda r: (r.randint(1, 120),))
def _(n):
    count = 0
    for a in range(1, n):
        aa = a * a
        for b in range(a + 1, n):
            cc = aa + b * b
            c = math.isqrt(cc)
            if c > n:
                break
            if c * c == cc:
                count += 1
    return count


def _dice_sum_gen(r):
    n = r.randint(1, 12)
    s = r.randint(max(0, n - 2), 6 * n + 2)
    return n, s


@check("b9-59", _dice_sum_gen)
def _(n, s):
    if s < n or s > 6 * n:
        return "0/1"
    dp = [1]
    for _ in range(n):
        nxt = [0] * (len(dp) + 6)
        for i, val in enumerate(dp):
            for face in range(1, 7):
                nxt[i + face] += val
        dp = nxt
    prob = Fraction(dp[s], 6 ** n)
    return f"{prob.numerator}/{prob.denominator}"


@check("b9-60", lambda r: (r.randint(1, 80),))
def _(n):
    return sum(
        math.isqrt(a * b) ** 2 == a * b
        for a in range(1, n + 1)
        for b in range(1, n + 1)
    )
