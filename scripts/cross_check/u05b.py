import math

from registry import check


def _legendre_gen(r):
    p = r.choice((2, 3, 5, 7, 11, 13))
    n = r.randint(1, 220)
    return f"{n} {p}"


@check("b5-50", _legendre_gen)
def _(text):
    n, p = map(int, text.split())
    val = math.factorial(n)
    count = 0
    while val % p == 0:
        val //= p
        count += 1
    return count


@check("b5-51", lambda r: str(r.choice((1, 7, 19, 4, 20, r.randint(1, 50000)))))
def _(text):
    n = int(text)
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(ch) ** 2 for ch in str(n))
    return "Có" if n == 1 else "Không"


def _kaprekar_gen(r):
    while True:
        n = r.choice((6174, 123, 1000, r.randint(0, 9999)))
        if len(set(f"{n:04d}")) >= 2:
            return (n,)


@check("b5-52", _kaprekar_gen)
def _(n):
    steps = 0
    while n != 6174:
        digits = f"{n:04d}"
        big = int("".join(sorted(digits, reverse=True)))
        small = int("".join(sorted(digits)))
        n = big - small
        steps += 1
    return steps


def _modpow_gen(r):
    choice = r.randint(0, 9)
    if choice == 0:
        return f"0 0 {r.randint(1, 10)}"
    if choice == 1:
        return f"{r.randint(0, 1000)} {r.randint(0, 1000)} 1"
    a = r.randint(0, 10**12)
    b = r.randint(0, 10**18)
    m = r.randint(1, 10**12)
    return f"{a} {b} {m}"


@check("b5-53", _modpow_gen)
def _(text):
    a, b, m = map(int, text.split())
    return pow(a, b, m)


@check("b5-54", lambda r: f"{r.randint(1, 80)} {r.randint(1, 30)}")
def _(text):
    n, k = map(int, text.split())
    circle = list(range(1, n + 1))
    idx = 0
    while len(circle) > 1:
        idx = (idx + k - 1) % len(circle)
        circle.pop(idx)
    return circle[0]


@check("b5-55", lambda r: str(r.randint(1, 2500)))
def _(text):
    n = int(text)
    return sum(d for d in range(1, n + 1) if n % d == 0)


@check("b5-57", lambda r: f"{r.randint(1, 25)} {r.randint(1, 25)} {r.randint(1, 150)}")
def _(text):
    a, b, k = map(int, text.split())
    found = 0
    x = 0
    while found < k:
        x += 1
        if x % a == 0 or x % b == 0:
            found += 1
    return x


@check("b5-58", lambda r: str(r.randint(2, 90)))
def _(text):
    m = int(text)
    limit = 12 * m + 10
    seq = [0, 1]
    for _ in range(limit - 2):
        seq.append((seq[-1] + seq[-2]) % m)
    for p in range(1, 6 * m + 2):
        if seq[:p] == seq[p : 2 * p]:
            return p
    return -1


@check("b5-59", lambda r: str(r.choice((0, 1, 4, 5, 6, r.randint(0, 60)))))
def _(text):
    k = int(text)
    x = 0
    while True:
        s = str(math.factorial(x))
        zeros = len(s) - len(s.rstrip("0"))
        if zeros >= k:
            return x
        x += 1


@check("b5-60", lambda r: str(r.randint(1, 1500)))
def _(text):
    n = int(text)
    count = 0
    for x in range(1, n + 1):
        t = x
        for p in (2, 3, 5):
            while t % p == 0:
                t //= p
        if t == 1:
            count += 1
    return count
