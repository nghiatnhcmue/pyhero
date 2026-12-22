from inputs_registry import inputs


def pairs(r, n, most, first=1, one_way=False):
    """Các cạnh khác nhau giữa n đỉnh đánh số từ first, mỗi cạnh viết theo chiều ngẫu nhiên."""
    every = [(u, v) for u in range(first, n + first) for v in range(first, n + first) if (u != v if one_way else u < v)]
    chosen = r.sample(every, min(len(every), r.randint(0, most)))
    return chosen if one_way else [p if r.random() < .5 else p[::-1] for p in chosen]


def weighted(r, n, most, low, high, first=1, one_way=False):
    return [(u, v, r.randint(low, high)) for u, v in pairs(r, n, most, first, one_way)]


def _route(low, high, most=9, same=True):
    def generate(r):
        n = r.randint(1 if same else 2, 6)
        s, t = (r.randint(1, n), r.randint(1, n)) if same else r.sample(range(1, n + 1), 2)
        return n, weighted(r, n, most, low, high), s, t
    return generate


def _plain_route(r):
    n = r.randint(2, 7)
    return (n, pairs(r, n, 10), *r.sample(range(1, n + 1), 2))


def field(r, letters, size=5):
    n, m = r.randint(1, size), r.randint(1, size)
    return [[r.choice(letters) for _ in range(m)] for _ in range(n)]


def _towns(r):
    a = field(r, 'T....')
    a[r.randrange(len(a))][r.randrange(len(a[0]))] = 'T'
    return ([''.join(x) for x in a],)


def _heights(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    return ([[r.randint(0, 9) for _ in range(m)] for _ in range(n)],)


def _edges_and(tail, low, high, most=8, least=1, repeat=False):
    def generate(r):
        n = r.randint(least, 6)
        ds = weighted(r, n, most, low, high)
        if repeat and ds:
            ds += [(v, u, r.randint(low, high)) for u, v, _ in r.sample(ds, r.randint(0, len(ds)))]
        return f'{n} {len(ds)}' + ''.join(f'\n{u} {v} {w}' for u, v, w in ds) + '\n' + tail(r, n)
    return generate


def _connected(r):
    n = r.randint(1, 6)
    ds = [(r.randrange(v), v, r.randint(1, 9)) for v in range(1, n)]
    have = {(u, v) for u, v, _ in ds}
    ds += [(u, v, w) for u, v, w in weighted(r, n, 5, 1, 9, 0) if (min(u, v), max(u, v)) not in have]
    r.shuffle(ds)
    return n, ds


def _signed(r):
    """Cạnh âm nhưng không có chu trình âm: lấy trọng số không âm rồi cộng độ chênh giữa hai đỉnh."""
    n = r.randint(1, 6)
    lift = [r.randint(-6, 6) for _ in range(n + 1)]
    return n, [(u, v, w + lift[u] - lift[v]) for u, v, w in weighted(r, n, 10, 0, 7, 1, True)], r.randint(1, n)


def _maze(r):
    a = field(r, '...#')
    n, m = len(a), len(a[0])
    if n * m == 1:
        return (['SE'],)
    p, q = r.sample(range(n * m), 2)
    a[p // m][p % m], a[q // m][q % m] = 'S', 'E'
    return ([''.join(x) for x in a],)


def _loops(r):
    n = r.randint(1, 5)
    return n, weighted(r, n, 8, -4, 6, 1, True)


def _asks(r):
    n = r.randint(1, 6)
    return n, weighted(r, n, 10, 0, 9, 0, True), [(r.randrange(n), r.randrange(n)) for _ in range(r.randint(0, 6))]


def _stores(r):
    n = r.randint(1, 7)
    return n, weighted(r, n, 9, 0, 9), r.sample(range(1, n + 1), r.randint(0, min(3, n)))


def _tolls(r):
    n = r.randint(1, 6)
    return n, [r.randint(0, 9) for _ in range(n)], pairs(r, n, 9), r.randint(1, n), r.randint(1, n)


LINE = [(1, 2, 4), (2, 3, 5)]

inputs('u20-n6-c1', lambda r: ([r.randint(1, 12) for _ in range(r.randint(1, 8))],), ([5],), ([3, 5],), ([5, 5, 5],), ([10, 9, 2],), ([1, 2, 3, 4, 5],), ([9, 1, 1],))
inputs('u20-n6-c2', _route(1, 9), (1, [], 1, 1), (3, LINE, 2, 2), (2, [], 1, 2), (3, LINE, 3, 1), (4, [(1, 2, 1), (2, 3, 1), (3, 4, 1), (1, 4, 9)], 1, 4), (4, [(1, 2, 5), (1, 4, 4), (2, 4, 1)], 2, 1), (5, [(1, 2, 3), (4, 5, 1)], 1, 5))
inputs('u20-n6-c3', _towns, (['T'],), (['TT', 'TT'],), (['T...'],), (['.', '.', 'T', '.'],), (['...', '.T.', '...'],), (['T....', '.....', '....T'],))
inputs('u20-n5-boss', _heights, ([[5]],), ([[1, 2, 3]],), ([[1], [2], [3]],), ([[0, 0], [0, 0]],), ([[1, 9, 1, 1, 1], [1, 9, 1, 9, 1], [1, 1, 1, 9, 1]],), ([[1, 1, 1], [9, 9, 1], [1, 1, 1], [1, 9, 9], [1, 1, 1]],), ([[3, 1], [2, 7]],))
inputs('b20-05', _edges_and(lambda r, n: str(r.randint(1, n)), 1, 20), '1 0\n1', '3 1\n1 2 5\n3', '3 2\n1 2 5\n3 1 6\n1', '3 3\n1 2 1\n2 3 2\n3 1 4\n3')
inputs('b20-06', lambda r: (lambda a: (a, r.randint(0, len(a))))([r.randint(-9, 12) for _ in range(r.randint(0, 8))]), ([], 0), ([5, 3], 0), ([5], 1), ([5, 3], 2), ([2, 2, 2], 2), ([-5, 3, -1], 2), ([10, 9, 2], 2), ([1, 2, 3, 4], 1))
inputs('b20-12', lambda r: (lambda n: (n, weighted(r, n, 10, 0, 9, 1, True), r.randint(1, n)))(r.randint(1, 6)), (1, [], 1), (2, [(2, 1, 3)], 1), (3, [(1, 2, 0), (2, 3, 0)], 1), (3, [(1, 2, 3), (2, 1, 1), (2, 3, 4)], 2), (4, [(1, 2, 9), (1, 3, 1), (3, 4, 1), (4, 2, 1)], 1))
inputs('b20-13', _route(0, 1), (1, [], 1, 1), (3, [(1, 2, 1)], 1, 3), (3, [(1, 2, 0), (2, 3, 0), (1, 3, 1)], 1, 3), (4, [(1, 2, 1), (2, 3, 1), (3, 4, 1)], 4, 1), (4, [(1, 4, 1), (1, 2, 0), (2, 3, 0), (3, 4, 0)], 1, 4), (3, [(1, 2, 1), (2, 3, 0)], 2, 2))
inputs('b20-14', _connected, (1, []), (2, [(0, 1, 5)]), (3, [(0, 1, 1), (1, 2, 1), (0, 2, 9)]), (4, [(0, 1, 2), (0, 2, 3), (0, 3, 4)]), (3, [(2, 1, 4), (1, 0, 6)]))
inputs('b20-19', _route(1, 4, 12), (1, [], 1, 1), (3, [(1, 2, 3)], 1, 3), (3, [(1, 2, 3)], 2, 2), (4, [(1, 3, 1), (3, 4, 1), (1, 2, 1), (2, 4, 1)], 1, 4), (4, [(1, 2, 1), (2, 4, 5), (1, 3, 1), (3, 4, 1)], 1, 4), (3, [(1, 2, 1), (2, 3, 1), (1, 3, 2)], 1, 3), (3, [(1, 2, 1), (2, 3, 1), (1, 3, 2)], 3, 1))
inputs('b20-20', lambda r: ([''.join(x) for x in field(r, 'F...##')],), (['F'],), (['#'],), (['.'],), (['F...'],), (['F', '.', '.'],), (['F#.'],), (['F...F'],), (['...', '.F.', '...'],), (['F#.', '.#.', '...'],))
inputs('b20-21', _tolls, (1, [5], [], 1, 1), (3, [4, 5, 6], [(1, 2)], 1, 3), (3, [9, 5, 6], [(1, 2), (2, 3)], 1, 3), (3, [9, 5, 6], [(1, 2), (2, 3)], 3, 1), (4, [1, 9, 1, 1], [(1, 2), (2, 4), (1, 3), (3, 4)], 1, 4), (4, [0, 0, 0, 0], [(1, 2), (2, 3), (3, 4)], 1, 4), (3, [7, 2, 2], [(1, 2), (1, 3)], 2, 2))
inputs('b20-22', _plain_route, (2, [(1, 2)], 1, 2), (3, [(1, 2)], 1, 3), (4, [(1, 2), (1, 3), (2, 4), (3, 4), (2, 3)], 1, 4), (4, [(1, 4), (1, 2), (2, 4)], 1, 4), (6, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5), (4, 6), (5, 6)], 1, 6), (5, [(1, 5), (1, 2), (1, 3), (2, 4), (3, 4), (5, 4)], 4, 1))
inputs('b20-32', _edges_and(lambda r, n: ' '.join(map(str, r.sample(range(1, n + 1), 2))), 1, 20, 6, 2, True), '2 0\n1 2', '2 1\n1 2 7\n2 1', '3 2\n1 3 1\n3 2 1\n1 2', '2 3\n1 2 10\n2 1 9\n1 2 11\n1 2', '3 3\n1 2 5\n1 2 5\n1 3 2\n1 2', '2 1\n1 2 1000000000\n1 2')
inputs('b20-35', _plain_route, (1, [], 1, 1), (3, [(1, 2)], 1, 3), (3, [(1, 2)], 2, 2), (4, [(1, 3), (3, 4), (1, 2), (2, 4)], 4, 1), (4, [(1, 2), (2, 3), (3, 4), (1, 4)], 1, 4), (5, [(1, 4), (1, 3), (4, 5), (3, 5), (1, 2)], 1, 5), (11, [(1, 10), (1, 9), (10, 11), (9, 11)], 1, 11))
inputs('b20-36', _signed, (1, [], 1), (2, [(2, 1, -5)], 1), (3, [(1, 2, 5), (2, 3, -9)], 1), (3, [(1, 2, 2), (1, 3, 5), (3, 2, -4)], 1), (4, [(3, 4, 1), (2, 3, 1), (1, 2, 1)], 1), (3, [(1, 2, -1), (2, 1, 1), (2, 3, 0)], 1), (3, [(2, 3, -2)], 1))
inputs('b20-37', _maze, (['SE'],), (['S', '.', 'E'],), (['S#E'],), (['S..', '...', '..E'],), (['E.S'],), (['S#...', '.#.#.', '...#E'],), (['..E', '.##', '..S'],))
inputs('b20-38', _asks, (1, [], [(0, 0)]), (2, [(0, 1, 3)], [(0, 1), (1, 0)]), (2, [], []), (3, [(0, 1, 9), (0, 2, 1), (2, 1, 1)], [(0, 1)]), (3, [(0, 1, 0), (1, 2, 0)], [(0, 2), (2, 0), (1, 1)]), (4, [(3, 2, 1), (2, 1, 1), (1, 0, 1)], [(3, 0), (3, 0)]))
inputs('b20-39', _stores, (1, [], []), (1, [], [1]), (3, [(1, 2, 4), (2, 3, 1)], [1, 3]), (3, [(1, 2, 4)], [1]), (3, [(1, 2, 0), (2, 3, 0)], [2]), (4, [(1, 2, 1), (2, 3, 1), (3, 4, 1)], [4]), (4, [(1, 2, 9), (1, 3, 1), (3, 2, 1)], [1]), (2, [(1, 2, 3)], [1, 2]))
inputs('b20-42', lambda r: (lambda n: (n, pairs(r, n, 10, 0, True)))(r.randint(1, 6)), (1, []), (2, [(0, 1)]), (2, [(0, 1), (1, 0)]), (3, [(0, 1), (1, 2), (2, 0)]), (4, [(3, 2), (2, 1), (1, 0)]), (4, [(0, 1), (2, 3)]), (3, [(0, 1), (0, 2)]))
inputs('b20-43', _loops, (1, []), (2, [(1, 2, -5)]), (2, [(1, 2, 3), (2, 1, -3)]), (2, [(1, 2, 3), (2, 1, -4)]), (4, [(3, 4, 1), (4, 3, -2)]), (3, [(1, 2, 1), (2, 3, 1), (3, 1, 1)]), (4, [(1, 2, -1), (2, 3, -1), (3, 4, -1), (4, 2, 3)]))
inputs('b20-44', lambda r: ([''.join(x) for x in field(r, '01')],), (['0'],), (['01'],), (['0', '1', '0'],), (['01', '10'],), (['000', '000'],), (['0101'],), (['01000', '01010', '00010'],), (['10', '00'],), (['011', '000', '110'],))
inputs('b20-45', _route(0, 9), (1, [], 1, 1), (3, [(1, 2, 3)], 1, 3), (2, [(1, 2, 7)], 1, 2), (3, [(1, 2, 3), (2, 3, 4)], 1, 3), (3, [(1, 2, 4), (2, 3, 4)], 1, 3), (3, [(1, 2, 0), (2, 3, 0)], 1, 3), (4, [(1, 2, 1), (2, 3, 1), (3, 4, 9), (1, 4, 6)], 1, 4), (3, [(1, 2, 5)], 2, 2))
inputs('b20-46', _route(0, 4, 12), (1, [], 1, 1), (3, [(1, 2, 3)], 1, 3), (3, [(1, 2, 1), (2, 3, 1), (1, 3, 2)], 1, 3), (3, [(1, 2, 1), (2, 3, 1), (1, 3, 3)], 1, 3), (3, [(1, 2, 0), (2, 3, 0), (1, 3, 0)], 1, 3), (3, [(1, 2, 0)], 2, 2), (4, [(1, 2, 2), (2, 3, 2), (3, 4, 2), (1, 4, 6)], 4, 1))
inputs('b20-47', _route(0, 5, 12), (1, [], 1, 1), (3, [(1, 2, 3)], 1, 3), (3, [(1, 2, 0), (2, 3, 0)], 1, 3), (3, [(1, 2, 5), (2, 3, 5)], 1, 3), (3, [(1, 3, 5), (1, 2, 1), (2, 3, 1)], 1, 3), (3, [(1, 2, 5)], 2, 2), (5, [(1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 5, 5)], 5, 1))
inputs('b20-48', _edges_and(lambda r, n: ' '.join(str(r.randint(1, n)) for _ in range(3)), 0, 9), '1 0\n1 1 1', '3 2\n1 2 4\n2 3 5\n1 1 3', '3 2\n1 2 4\n2 3 5\n1 3 1', '3 1\n1 2 4\n1 2 3', '3 1\n1 3 4\n1 2 3', '3 3\n1 3 1\n1 2 5\n2 3 9\n1 2 3', '2 1\n1 2 0\n1 2 1')
