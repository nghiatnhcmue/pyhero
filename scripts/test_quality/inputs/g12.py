from inputs_registry import inputs, row


def grid(r, n, m, low, high):
    return [[r.randint(low, high) for _ in range(m)] for _ in range(n)]


def table(low, high, header='nm', size=5):
    """Bảng đọc từ bàn phím, dòng đầu là n m hoặc chỉ có n."""
    def generate(r):
        n, m = r.randint(1, size), r.randint(1, size)
        head = f'{n} {m}' if header == 'nm' else f'{n}'
        return head + '\n' + '\n'.join(' '.join(map(str, x)) for x in grid(r, n, m, low, high))
    return generate


def one_table(low, high, size=4):
    return lambda r: (grid(r, r.randint(1, size), r.randint(1, size), low, high),)


def square(low, high, size=4):
    def generate(r):
        n = r.randint(1, size)
        return (grid(r, n, n, low, high),)
    return generate


def _teams(r):
    n = r.randint(1, 5)
    return f'{n}\n' + '\n'.join(' '.join(str(r.randint(0, 10)) for _ in range(r.randint(1, 5))) for _ in range(n))


def _seats(r):
    n, m = r.randint(1, 5), r.randint(1, 6)
    return f'{n}\n' + '\n'.join(''.join(r.choice('.xx') for _ in range(m)) for _ in range(n))


def _around(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    return grid(r, n, m, 0, 1), r.randrange(n), r.randrange(m)


def _mirrored(r):
    n = r.randint(1, 4)
    a = grid(r, n, n, 0, 3)
    for i in range(n):
        for j in range(i):
            a[i][j] = a[j][i]
    if r.random() < .5:
        a[r.randrange(n)][r.randrange(n)] += 1
    return (a,)


def _moves(r):
    n = r.randint(1, 5)
    cells = [(i, j) for i in range(1, n + 1) for j in range(1, n + 1)]
    k = r.randint(1, len(cells))
    return f'{n} {k}\n' + '\n'.join(f'{i} {j}' for i, j in r.sample(cells, k))


def _columns(r):
    n, m = r.randint(1, 4), r.randint(1, 5)
    a = [sorted(r.sample(range(-3, 9), n)) if r.random() < .6 else [r.randint(0, 5) for _ in range(n)] for _ in range(m)]
    return ([list(x) for x in zip(*a)],)


def _diagonals(r):
    n, m = r.randint(1, 4), r.randint(1, 5)
    d = [r.randint(0, 5) for _ in range(n + m)]
    a = [[d[j - i + n] for j in range(m)] for i in range(n)]
    if r.random() < .5:
        a[r.randrange(n)][r.randrange(m)] += 1
    return (a,)


def _identity(r):
    n = r.randint(1, 4)
    a = [[int(i == j) for j in range(n)] for i in range(n)]
    if r.random() < .4:
        a[r.randrange(n)][r.randrange(n)] = r.choice([0, 1, 2, -1])
    if r.random() < .2:
        a = r.choice([a[:-1] or a, a + [[0] * n], [x + [0] for x in a]])
    return (a,)


def _two_tables(r):
    n, m = r.randint(1, 4), r.randint(1, 4)
    return grid(r, n, m, -9, 9), grid(r, n, m, -9, 9)


def _product(r):
    n, k, m = (r.randint(1, 3) for _ in range(3))
    return grid(r, n, k, -4, 5), grid(r, k, m, -4, 5)


inputs('u12-n6-c1', table(-9, 9), '1 1\n7', '1 4\n1 2 3 4', '3 1\n5\n-2\n0', '2 2\n-1 -2\n-3 -4')
inputs('u12-n6-c2', table(-9, 9), '1 1\n7', '1 4\n1 2 3 4', '3 1\n5\n-2\n0', '3 2\n1 -1\n2 -2\n3 -3')
inputs('u12-n6-c3', _around, ([[1]], 0, 0), ([[1, 1, 1], [1, 1, 1], [1, 1, 1]], 1, 1), ([[0, 1], [1, 1]], 0, 0), ([[1, 1], [1, 0]], 1, 1), ([[1, 0, 1, 1]], 0, 2), ([[1], [0], [1]], 1, 0), ([[0, 0, 0], [0, 1, 0], [0, 0, 0]], 1, 1), ([[1, 0, 1], [0, 0, 0], [1, 0, 1]], 1, 1))
inputs('u12-n5-boss', one_table(0, 9), ([[5]],), ([[1, 2, 3]],), ([[1], [2], [3]],), ([[1, 2, 3], [4, 5, 6]],), ([[1, 2], [3, 4], [5, 6]],))
inputs('b12-05', table(-9, 30, 'n'), '1\n5', '1\n1 2 3 4', '3\n1\n2\n3', '2\n-5 5\n0 0')
inputs('b12-06', row((1, 8), (1, 8)), '1 1', '1 5', '4 1')
inputs('b12-12', _teams, '1\n7', '3\n5\n9 1\n2 8 8', '2\n10 1 2\n0 0', '2\n-3 -1\n4 5')
inputs('b12-13', _seats, '1\n.', '1\nx', '2\nxx\nxx', '2\n...\n...', '3\nx\n.\nx')
inputs('b12-14', square(-9, 9), ([[5]],), ([[1, 2, 3], [4, 5, 6], [7, 8, 9]],), ([[0, 7], [-3, 0]],))
inputs('b12-19', _mirrored, ([[5]],), ([[1, 2], [3, 1]],), ([[1, 2, 3], [2, 4, 5], [3, 5, 6]],), ([[1, 2, 3], [2, 4, 5], [3, 6, 6]],), ([[1, 2, 4], [2, 5, 6], [3, 6, 7]],))
inputs('b12-20', _moves, '1 1\n1 1', '2 4\n1 1\n1 2\n2 1\n2 2', '3 2\n1 3\n3 1', '4 3\n4 4\n1 4\n2 3')
inputs('b12-21', _columns, ([[4, 2]],), ([[1], [2], [3]],), ([[3, 1], [2, 1]],), ([[1, 9], [2, 8], [3, 10]],), ([[1, 5], [3, 6], [2, 7]],), ([[1, 2], [2, 3]],), ([[-5, 0], [-4, 0]],))
inputs('b12-22', lambda r: (one_table(0, 9)(r)[0], r.choice(['ngang', 'doc'])), ([[1, 2], [3, 4]], 'doc'), ([[5]], 'doc'), ([[1, 2, 3]], 'ngang'), ([[1, 2, 3]], 'doc'), ([[1], [2], [3]], 'doc'), ([[1], [2]], 'ngang'), ([[1, 2, 3], [4, 5, 6]], 'ngang'))
inputs('b12-32', table(-9, 20), '1 1\n0', '1 1\n3', '2 2\n1 3\n5 7', '2 2\n-2 -3\n-4 0', '2 2\n2 4\n6 8')
inputs('b12-35', one_table(0, 9), ([[5]],), ([[1, 2, 3]],), ([[1], [2], [3]],), ([[1, 2], [3, 4]],))
inputs('b12-36', one_table(-9, 9, 5), ([[5]],), ([[1, 2, 3]],), ([[1], [2], [3]],), ([[1, 2], [3, 4]],), ([[1, 1, 1, 1], [1, 9, 9, 1], [1, 9, 9, 1], [1, 1, 1, 1]],), ([[1, 2, 3], [4, 5, 6]],))
inputs('b12-37', table(-9, 9), '1 1\n-5', '2 2\n1 2\n2 1', '3 1\n-5\n-2\n-9', '2 2\n9 9\n1 1', '3 2\n0 0\n1 1\n5 5')
inputs('b12-38', row((1, 8), (1, 8)), '1 1', '1 5', '5 1', '4 4')
inputs('b12-39', _two_tables, ([[1]], [[2]]), ([[1, 2, 3]], [[4, 5, 6]]), ([[1], [2]], [[-1], [-2]]))
inputs('b12-42', one_table(0, 1, 5), ([[0]],), ([[1]],), ([[1, 1], [1, 1]],), ([[0, 1, 0]],), ([[0], [1], [0]],), ([[1, 1, 1], [1, 0, 1], [1, 1, 1]],), ([[0, 0], [0, 0]],))
inputs('b12-43', one_table(0, 9), ([[5]],), ([[1, 2, 3]],), ([[1], [2], [3]],), ([[1, 2], [3, 4], [5, 6]],))
inputs('b12-44', _diagonals, ([[5]],), ([[1, 2, 3]],), ([[1], [2], [3]],), ([[1, 2], [3, 1]],), ([[1, 2], [3, 4]],), ([[1, 2, 3], [4, 1, 9]],), ([[1, 2], [4, 1], [5, 9]],))
inputs('b12-45', _identity, ([[1]],), ([[0]],), ([[1, 0]],), ([[1], [0]],), ([[1, 0], [0, 1], [0, 0]],), ([[1, 1], [0, 1]],), ([[1, 0], [1, 1]],), ([[1, 0], [0, 2]],), ([[0, 1], [1, 0]],), ([[1, 0], [0, 0]],))
inputs('b12-46', one_table(0, 1, 5), ([[0]],), ([[1]],), ([[1, 0], [0, 1]],), ([[1, 1], [1, 1]],), ([[1, 1, 1], [1, 0, 1], [1, 1, 1]],), ([[1, 1, 1]],), ([[1], [1]],), ([[1, 0, 1]],))
inputs('b12-47', lambda r: (r.randint(1, 6), r.randint(1, 6)), (1, 1), (1, 5), (5, 1), (2, 2), (3, 4), (4, 3), (2, 5), (5, 2), (4, 4))
inputs('b12-48', _product, ([[3]], [[4]]), ([[1, 2, 3]], [[4], [5], [6]]), ([[1], [2]], [[3, 4]]), ([[1, 0], [0, 1]], [[7, 8], [9, 1]]), ([[0, 0]], [[5], [6]]), ([[1, -1]], [[2, 3], [2, 3]]))
