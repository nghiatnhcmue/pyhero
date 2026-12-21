"""Lời giải thứ hai cho các bài VNOI chương 22 (src/data/vnoi/graded.ts)."""
from registry import check, ints


def _bins(r):
    p = r.randint(1, 25)
    reqs = [(r.randint(1, 8), r.randint(1, 8), r.randint(1, 2)) for _ in range(p)]
    return f"{p}\n" + "".join(f"{x} {y} {z}\n" for x, y, z in reqs)


@check("b22-61", _bins)
def _(stdin):
    data = list(map(int, stdin.split()))
    adj = {}
    out = []
    for i in range(data[0]):
        x, y, z = data[1 + 3 * i: 4 + 3 * i]
        if z == 1:
            adj.setdefault(x, set()).add(y)
            adj.setdefault(y, set()).add(x)
        else:
            seen, stack = {x}, [x]
            while stack:
                for w in adj.get(stack.pop(), ()):
                    if w not in seen:
                        seen.add(w)
                        stack.append(w)
            out.append("1" if y in seen else "0")
    return "\n".join(out)


def _inv(r):
    a = ints(r, r.randint(1, 40), 1, 12)
    return f"{len(a)}\n" + "".join(f"{x}\n" for x in a)


@check("b22-62", _inv)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    return str(sum(a[i] > a[j] for i in range(len(a)) for j in range(i + 1, len(a))))


def _windows(r):
    t = r.randint(1, 3)
    parts = [str(t)]
    for _ in range(t):
        a = ints(r, r.randint(1, 15), 1, 20)
        parts.append(f"{len(a)} {r.randint(1, len(a))}")
        parts.append(" ".join(map(str, a)))
    return "\n".join(parts) + "\n"


@check("b22-63", _windows)
def _(stdin):
    lines = stdin.split("\n")
    out = []
    for i in range(int(lines[0])):
        n, k = map(int, lines[1 + 2 * i].split())
        a = list(map(int, lines[2 + 2 * i].split()))
        out.append(" ".join(str(min(a[j:j + k])) for j in range(n - k + 1)))
    return "\n".join(out)


def _lineup(r):
    h = ints(r, r.randint(1, 20), 1, 30)
    qs = []
    for _ in range(r.randint(1, 10)):
        a, b = sorted((r.randint(1, len(h)), r.randint(1, len(h))))
        qs.append(f"{a} {b}")
    return f"{len(h)} {len(qs)}\n" + "".join(f"{x}\n" for x in h) + "\n".join(qs) + "\n"


@check("b22-64", _lineup)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, q = data[0], data[1]
    h = data[2:2 + n]
    out = []
    for t in range(q):
        a, b = data[2 + n + 2 * t], data[3 + n + 2 * t]
        part = h[a - 1:b]
        out.append(str(max(part) - min(part)))
    return "\n".join(out)
