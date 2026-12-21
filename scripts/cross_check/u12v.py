"""Lời giải thứ hai cho các bài VNOI chương 12 (src/data/vnoi/graded.ts)."""
from registry import check


def _bonus(r):
    n = r.randint(1, 7)
    k = r.randint(max(1, -(-n // 3)), n)
    return f"{n} {k}\n" + "".join(" ".join(str(r.randint(0, 20)) for _ in range(n)) + "\n" for _ in range(n))


@check("b12-61", _bonus)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, k = data[0], data[1]
    a = [data[2 + i * n: 2 + (i + 1) * n] for i in range(n)]
    return str(max(
        sum(a[x][y] for x in range(i, i + k) for y in range(j, j + k))
        for i in range(n - k + 1) for j in range(n - k + 1)
    ))


def _grid(r):
    m, n = r.randint(1, 5), r.randint(1, 5)
    return f"{m} {n}\n" + "".join(" ".join(str(r.randint(-9, 9)) for _ in range(n)) + "\n" for _ in range(m))


@check("b12-62", _grid)
def _(stdin):
    data = list(map(int, stdin.split()))
    m, n = data[0], data[1]
    a = [data[2 + i * n: 2 + (i + 1) * n] for i in range(m)]

    def walk(i, j):
        if j == n - 1:
            return a[i][j]
        return a[i][j] + max(walk(x, j + 1) for x in (i - 1, i, i + 1) if 0 <= x < m)

    return str(max(walk(i, 0) for i in range(m)))
