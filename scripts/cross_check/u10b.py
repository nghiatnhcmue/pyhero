import math
import re
from itertools import combinations

from registry import check, ints


@check("b10-50", lambda r: (r.choice((1, 2, 3, 4, 5, 10, r.randint(1, 35))),))
def _(d):
    n = 2
    while True:
        passes_buggy = all(n % k != 0 for k in range(2, d + 1))
        is_composite = any(n % k == 0 for k in range(2, n))
        if passes_buggy and is_composite:
            return n
        n += 1


def _sorted_with_dups(r):
    a = sorted(ints(r, r.randint(0, 20), -5, 5))
    x = r.choice(a) if a and r.random() < 0.7 else r.randint(-7, 7)
    return a, x


@check("b10-51", _sorted_with_dups)
def _(a, x):
    return a.index(x) if x in a else -1


def _grading_case(r):
    funcs = (
        lambda x: 12 // x,
        lambda x: [10, 20, 30][x],
        lambda x: x * x - 1,
        lambda x: int(str(x)),
        lambda x: 5 // (x - 1),
    )
    f = r.choice(funcs)
    tests = [(r.randint(-3, 5), r.randint(-2, 10)) for _ in range(r.randint(0, 10))]
    return f, tests


@check("b10-52", _grading_case)
def _(f, tests):
    outcomes = []
    for given, expected in tests:
        try:
            actual = f(given)
        except (ZeroDivisionError, IndexError, ValueError):
            outcomes.append("re")
        else:
            outcomes.append("ok" if actual == expected else "wa")
    return [outcomes.count("ok"), outcomes.count("wa"), outcomes.count("re")]


def _diff_lines(r):
    n = r.randint(0, 6)
    tokens = ("alpha", "beta", "12", "0", "", "x y")
    def make_line():
        parts = [r.choice(tokens) for _ in range(r.randint(0, 3))]
        return r.choice(("", " ", "   ")).join(parts)

    expected = [make_line() for _ in range(n)]
    actual = []
    for line in expected:
        if r.random() < 0.5:
            pieces = line.split()
            actual.append(" " * r.randint(0, 3) + (" " * r.randint(1, 3)).join(pieces) + " " * r.randint(0, 3))
        else:
            actual.append(make_line())
    return "\n".join([str(n), *expected, *actual]) + "\n"


@check("b10-53", _diff_lines)
def _(text):
    raw = text.split("\n")
    n = int(raw[0])
    expected = raw[1 : 1 + n]
    actual = raw[1 + n : 1 + 2 * n]
    norm = lambda s: re.sub(r"\s+", " ", s.strip())
    mismatches = [str(i) for i in range(1, n + 1) if norm(expected[i - 1]) != norm(actual[i - 1])]
    return " ".join(mismatches) if mismatches else "KHỚP"


def _reduce_case(r):
    a = ints(r, r.randint(0, 10), -3, 6)
    threshold = sum(a) - r.randint(0, 5)
    min_len = max(0, len(a) // 2)
    target = a[0] if a else None
    unique_cnt = len(set(a))
    hi = max(a) if a else None
    preds = (
        lambda s: True,
        lambda s, t=threshold: sum(s) >= t,
        lambda s, ml=min_len: len(s) >= ml,
        lambda s, tg=target: True if tg is None else any(x == tg for x in s),
        lambda s, uc=unique_cnt: len(set(s)) == uc,
        lambda s, h=hi: (not s) if h is None else (bool(s) and max(s) == h),
    )
    candidates = [p for p in preds if p(a)]
    return a, r.choice(candidates)


@check("b10-54", _reduce_case)
def _(a, bad):
    def shrink(seq):
        for i in range(len(seq)):
            cand = seq[:i] + seq[i + 1 :]
            if bad(cand):
                return shrink(cand)
        return seq

    return shrink(list(a))


@check("b10-55", lambda r: (ints(r, r.randint(0, 18), -5, 5),))
def _(a):
    if not a:
        return 0
    best = 1
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if all(a[k] < a[k + 1] for k in range(i, j)):
                best = max(best, j - i + 1)
    return best


def _ropes_case(r):
    day = ints(r, r.randint(0, 8), 1, 25)
    k = r.randint(1, 35)
    return day, k


@check("b10-57", _ropes_case)
def _(day, k):
    if not day:
        return 0
    best = 0
    for length in range(1, max(day) + 1):
        if sum(d // length for d in day) >= k:
            best = length
    return best


def _euclid_ok(a, b):
    while b:
        a, b = b, a % b
    return a


def _euclid_rec(a, b):
    return a if b == 0 else _euclid_rec(b, a % b)


_GCD_CANDIDATES = (
    math.gcd,
    _euclid_ok,
    _euclid_rec,
    lambda a, b: float(_euclid_ok(a, b)),
    lambda a, b: _euclid_ok(a, b) if (a or b) else 1,
    lambda a, b: [d for d in range(min(a, b), 0, -1) if a % d == 0 and b % d == 0][0],
    lambda a, b: min(a, b) if a and b else max(a, b),
    lambda a, b: 1 if (a == 0 and b > 0) else _euclid_ok(a, b),
    lambda a, b: True if (a == 1 and b == 1) else _euclid_ok(a, b),
    lambda a, b: _euclid_ok(a, b) if a != 19 or b != 19 else 1,
)


@check("b10-58", lambda r: (r.choice(_GCD_CANDIDATES),))
def _(f):
    for a in range(21):
        for b in range(21):
            expected = _euclid_ok(a, b)
            try:
                got = f(a, b)
            except ZeroDivisionError:
                return False
            except IndexError:
                return False
            if isinstance(got, bool) or not isinstance(got, int) or got != expected:
                return False
    return True


def _pair_div_case(r):
    a = ints(r, r.randint(0, 25), -20, 20)
    k = r.choice((1, 2, 3, 5, 7, r.randint(1, 30), 10**9))
    return a, k


@check("b10-59", _pair_div_case)
def _(a, k):
    return sum((x + y) % k == 0 for x, y in combinations(a, 2))


def _bug_range_case(r):
    n = r.randint(1, 45)
    left = r.randint(1, n)
    right = r.randint(left, n)
    bad = r.randint(left, right)
    return n, bad, lambda v: left <= v <= right


@check("b10-60", _bug_range_case)
def _(n, bad, is_buggy):
    assert is_buggy(bad)
    failing = [v for v in range(1, n + 1) if is_buggy(v)]
    return [failing[0], failing[-1]]
