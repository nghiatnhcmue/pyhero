"""Công thức dựng dữ liệu lớn, viết giống hệt src/data/contest/recipe.ts để hai bên cho cùng một dữ liệu.

Dữ liệu là danh sách các mảnh: chữ giữ nguyên, hoặc [tên cách dựng, tham số...]. Trong tệp nguồn dùng các hàm viết hoa.
"""
# Một lần lấy của rng() cho số nhỏ hơn mức này
DRAW = 2 ** 31 - 1
# JavaScript làm tròn số nguyên lớn hơn mức này
SAFE = 2 ** 53


def rng(seed):
    x = seed

    def draw(n):
        nonlocal x
        x = x * 48271 % 2147483647
        return x % n
    return draw


def _pick(r, lo, hi):
    """Số ngẫu nhiên trong [lo, hi]. Khoảng rộng hơn một lần lấy thì ghép ba lần lấy."""
    span = hi - lo + 1
    if span <= DRAW:
        return lo + r(span)
    return lo + ((r(DRAW) * DRAW + r(DRAW)) * DRAW + r(DRAW)) % span


def _columns(r, ranges):
    return [_pick(r, lo, hi) for lo, hi in ranges]


def _ints(value):
    if isinstance(value, int):
        yield value
    elif isinstance(value, (list, tuple)):
        for v in value:
            yield from _ints(v)


def _summed(x):
    """Số cộng dồn: trình duyệt cộng bằng số thực nên phải dừng ở mức còn chính xác."""
    if abs(x) > SAFE:
        raise ValueError(f'dãy cộng dồn tới {x}, trình duyệt không dựng đúng được')


def _line(*values):
    return ' '.join(map(str, values))


def _numbers(seed, n, lo, hi, sep=' '):
    r = rng(seed)
    return sep.join(str(_pick(r, lo, hi)) for _ in range(n))


def _steps(n, first, step, sep=' '):
    _summed(first + n * step)
    return sep.join(str(first + i * step) for i in range(n))


def _repeat(n, text, sep=''):
    return sep.join([text] * n)


def _permutation(seed, n, sep=' '):
    r, a = rng(seed), list(range(1, n + 1))
    for i in range(n - 1, 0, -1):
        j = r(i + 1)
        a[i], a[j] = a[j], a[i]
    return sep.join(map(str, a))


def _letters(seed, n, abc):
    r = rng(seed)
    return ''.join(abc[r(len(abc))] for _ in range(n))


def _words(seed, n, choices, sep=' '):
    r, words = rng(seed), choices.split('|')
    return sep.join(words[r(len(words))] for _ in range(n))


def _lines(seed, n, *ranges):
    r = rng(seed)
    return '\n'.join(_line(*_columns(r, ranges)) for _ in range(n))


def _numbered(seed, n, first, step, *ranges):
    _summed(first + n * step)
    r = rng(seed)
    return '\n'.join(_line(first + i * step, *_columns(r, ranges)) for i in range(n))


def _mixed(seed, n, *kinds):
    r, rows = rng(seed), []
    for _ in range(n):
        kind, *ranges = kinds[r(len(kinds))]
        if isinstance(ranges[0], int):
            top, *ranges = ranges
            a, b = r(top) + 1, r(top) + 1
            rows.append(_line(kind, min(a, b), max(a, b), *_columns(r, ranges)))
        else:
            rows.append(_line(kind, *_columns(r, ranges)))
    return '\n'.join(rows)


def _rising(seed, n, first, low, high, sep=' '):
    r, a = rng(seed), [first]
    while len(a) < n:
        a.append(a[-1] + low + r(high - low + 1))
    _summed(a[-1])
    return sep.join(map(str, a[:n]))


def _tree(seed, n, near, *ranges):
    r, rows = rng(seed), []
    for i in range(2, n + 1):
        low = max(1, i - near) if near else 1
        rows.append(_line(low + r(i - low), i, *_columns(r, ranges)))
    return '\n'.join(rows)


def _edges(seed, n, m, *ranges):
    r, used, rows = rng(seed), set(), []
    while len(rows) < m:
        u, v = r(n) + 1, r(n) + 1
        key = (min(u, v), max(u, v))
        if u != v and key not in used:
            used.add(key)
            rows.append(_line(u, v, *_columns(r, ranges)))
    return '\n'.join(rows)


def _segments(seed, n, top, *ranges):
    r, rows = rng(seed), []
    for _ in range(n):
        a, b = r(top) + 1, r(top) + 1
        rows.append(_line(min(a, b), max(a, b), *_columns(r, ranges)))
    return '\n'.join(rows)


def _grid(seed, rows, columns, abc, sep=''):
    r = rng(seed)
    return '\n'.join(sep.join(abc[r(len(abc))] for _ in range(columns)) for _ in range(rows))


def _table(seed, rows, columns, lo, hi):
    r = rng(seed)
    return '\n'.join(_line(*(_pick(r, lo, hi) for _ in range(columns))) for _ in range(rows))


def _distinct(seed, n, lo, hi, sep=' '):
    r, a = rng(seed), {}
    while len(a) < n:
        a[_pick(r, lo, hi)] = True
    return sep.join(map(str, a))


MAKERS = {
    'r': _numbers, 'a': _steps, 'x': _repeat, 'p': _permutation, 's': _letters, 'w': _words, 'l': _lines, 'u': _rising,
    't': _tree, 'e': _edges, 'q': _segments, 'g': _grid, 'b': _table, 'd': _distinct, 'i': _numbered, 'm': _mixed,
}


def make_input(parts):
    # Trong tệp JSON, trình duyệt đọc mọi số thành số thực
    lost = [x for x in _ints(parts) if int(float(x)) != x]
    if lost:
        raise ValueError(f'trình duyệt đọc {lost[0]} thành {int(float(lost[0]))}, hãy ghi số này trong mảnh chữ')
    return ''.join(p if isinstance(p, str) else MAKERS[p[0]](*p[1:]) for p in parts)


def _maker(name):
    return lambda *args: [name, *args]


R, A, X, P, S, W, L, U, T, E, Q, G, B, D, I, M = map(_maker, 'raxpswluteqgbdim')
