from itertools import combinations
import math

from registry import check, ints


def spans(n):
    return combinations(range(n + 1), 2)


@check("b14-50", lambda r: (ints(r, r.randint(0, 14), -6, 6), r.randint(0, 8)))
def _(a, k):
    return sum(sum(abs(x) % 2 for x in a[i:j]) == k for i, j in spans(len(a)))


@check("b14-51", lambda r: (ints(r, r.randint(1, 14), -8, 8),))
def _(a):
    n = len(a)
    doubled = a + a
    return max(sum(doubled[i : i + length]) for i in range(n) for length in range(1, n + 1))


@check("b14-52", lambda r: (ints(r, r.randint(0, 15), 1, 150),))
def _(a):
    def count_factors(x):
        cnt = 0
        d = 2
        while d <= x:
            while x % d == 0:
                cnt += 1
                x //= d
            d += 1
        return cnt

    return [count_factors(x) for x in a]


@check("b14-53", lambda r: (r.randint(1, 120),))
def _(n):
    return sum(sum(math.gcd(k, i) == 1 for k in range(1, i + 1)) for i in range(1, n + 1))


def _comb_case(r):
    n = r.randint(0, 80)
    k = r.randint(-2, n + 2)
    return n, k


@check("b14-54", _comb_case)
def _(n, k):
    if k < 0 or k > n:
        return 0
    return math.comb(n, k) % 1000000007


@check("b14-55", lambda r: (ints(r, r.randint(0, 14), -9, 9), r.choice((1, 2, 3, 5, r.randint(1, 12), 10**9))))
def _(a, k):
    return sum(sum(a[i:j]) % k == 0 for i, j in spans(len(a)))


@check("b14-57", lambda r: (r.randint(-60, 60), r.randint(-60, 60), r.randint(1, 120)))
def _(a, b, m):
    for x in range(m):
        if (a * x - b) % m == 0:
            return x
    return -1


@check("b14-58", lambda r: (r.randint(-40, 40), r.randint(1, 35), r.randint(-40, 40), r.randint(1, 35)))
def _(a1, m1, a2, m2):
    limit = math.lcm(m1, m2)
    for x in range(limit):
        if x % m1 == a1 % m1 and x % m2 == a2 % m2:
            return x
    return -1


@check("b14-59", lambda r: (ints(r, r.randint(0, 14), -2, 3), r.randint(0, 6)))
def _(a, k):
    return sum(len(set(a[i:j])) == k for i, j in spans(len(a)))


@check("b14-60", lambda r: (r.randint(1, 400),))
def _(n):
    return sum(n // i for i in range(1, n + 1))
