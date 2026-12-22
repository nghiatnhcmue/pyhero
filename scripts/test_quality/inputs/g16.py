from inputs_registry import arr, inputs, word


def _brackets(r):
    def build(depth):
        if depth == 0 or r.random() < .3:
            return ''
        a, b = r.choice(['()', '[]', '{}'])
        return a + build(depth - 1) + b + build(depth - 1)
    s = list(build(3))
    if s and r.random() < .5:
        k = r.randrange(len(s))
        s[k:k + 1] = r.choice([[], [r.choice('()[]{}')]])
    return (''.join(s),)


def _pairs(r, n, most, same=False, repeat=False):
    every = [(u, v) for u in range(1, n + 1) for v in range(1, n + 1) if (u < v or same and u == v)]
    chosen = r.sample(every, min(len(every), r.randint(0, most)))
    if repeat and chosen and r.random() < .5:
        chosen.append(r.choice(chosen))
    return [p if r.random() < .5 else p[::-1] for p in chosen]


def _friends(r):
    n = r.randint(1, 7)
    return n, _pairs(r, n, 7)


def _maze(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    a = [[r.choice('...#') for _ in range(m)] for _ in range(n)]
    a[0][0] = a[-1][-1] = '.'
    return ([''.join(x) for x in a],)


def _map(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    return ([''.join(r.choice('01') for _ in range(m)) for _ in range(n)],)


def _commands(r, *kinds):
    lines = []
    for _ in range(r.randint(1, 9)):
        kind = r.choice(kinds)
        lines.append(kind(r) if callable(kind) else kind)
    return lines


def _plates(r):
    ds = _commands(r, lambda r: f'them {r.randint(1, 30)}', lambda r: f'them {r.randint(1, 30)}', 'lay')
    return f'{len(ds)}\n' + '\n'.join(ds)


def _counter(r):
    ds = _commands(r, lambda r: f"den {r.choice(['An', 'Binh', 'Chi', 'Hoa'])}", 'goi')
    return f'{len(ds)}\n' + '\n'.join(ds)


def _degree(r):
    n = r.randint(2, 6)
    ds = _pairs(r, n, 7)
    return f'{n} {len(ds)}\n' + '\n'.join(f'{a} {b}' for a, b in ds)


def _common(r):
    n = r.randint(3, 6)
    return (_pairs(r, n, 9), *r.sample(range(1, n + 1), 2))


def _postfix(r):
    def build(depth):
        if depth == 0 or r.random() < .3:
            return [str(r.randint(-5, 12))]
        return build(depth - 1) + build(depth - 1) + [r.choice('+-*')]
    return (' '.join(build(3)),)


def _route(r):
    n = r.randint(1, 7)
    return n, _pairs(r, n, 8), r.randint(1, n), r.randint(1, n)


def _paint(r):
    n, m = r.randint(1, 4), r.randint(1, 4)
    a = [[r.randint(0, 2) for _ in range(m)] for _ in range(n)]
    return a, r.randrange(n), r.randrange(m), r.randint(0, 3)


def _nesting(r):
    s = ''
    depth = 0
    for _ in range(r.randint(0, 12)):
        c = r.choice('((()))a1+')
        depth += (c == '(') - (c == ')')
        if depth < 0:
            depth, c = 0, 'b'
        s += c
    return (s + ')' * depth,)


def _known(r):
    n = r.randint(1, 5)
    star = r.randint(1, n)
    ds = {(a, star) for a in range(1, n + 1) if a != star and r.random() < .9}
    ds |= {(r.randint(1, n), r.randint(1, n)) for _ in range(r.randint(0, 3))}
    return n, [p for p in sorted(ds) if p[0] != p[1] and (p[0] != star or r.random() < .3)]


def _moments(r):
    t, ds = 0, []
    for _ in range(r.randint(0, 8)):
        t += r.choice([0, 1, 500, 1500, 2999, 3000, 3001])
        ds.append(t)
    return (ds,)


def _matrix(r):
    n = r.randint(1, 4)
    a = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i):
            a[i][j] = a[j][i] = r.randint(0, 1)
    if r.random() < .5:
        a[r.randrange(n)][r.randrange(n)] = r.choice([0, 1, 2, -1])
    return (a,)


def _knight(r):
    n = r.randint(1, 8)
    return (n, *(r.randrange(n) for _ in range(4)))


def _order(r):
    n = r.randint(0, 6)
    a = r.sample(range(-5, 10), n)
    stack, out, todo = [], [], a[:]
    while todo or stack:
        if todo and (not stack or r.random() < .5):
            stack.append(todo.pop(0))
        else:
            out.append(stack.pop())
    if n > 1 and r.random() < .5:
        i, j = r.sample(range(n), 2)
        out[i], out[j] = out[j], out[i]
    return a, out


inputs('u16-n6-c1', _brackets, ('',), ('()',), ('(',), (')',), ('(]',), ('([)]',), ('(()',), ('())',), ('{[()]}',), ('()[]{}',), (')(',), ('((',))
inputs('u16-n6-c2', _friends, (1, []), (4, []), (3, [(1, 2), (2, 3), (3, 1)]), (4, [(4, 3), (3, 2), (2, 1)]), (5, [(1, 5)]), (6, [(1, 2), (3, 4), (5, 6), (6, 1)]))
inputs('u16-n6-c3', _maze, (['.'],), (['...'],), (['.', '.'],), (['.#', '#.'],), (['..', '..'],), (['.#.'],), (['.#...', '.#.#.', '...#.'],), (['...', '###', '...'],))
inputs('u16-n5-boss', _map, (['0'],), (['1'],), (['000', '000'],), (['11', '11'],), (['10', '01'],), (['101', '111'],), (['1011', '1000', '1011'],), (['1', '0', '1', '1'],), (['10111'],))
inputs('b16-05', _plates, '1\nlay', '1\nthem 7', '3\nthem 1\nlay\nlay', '4\nlay\nthem 9\nthem 12\nlay', '6\nthem 1\nthem 2\nlay\nthem 3\nlay\nlay')
inputs('b16-06', _degree, '2 0', '2 1\n2 1', '4 3\n4 1\n4 2\n4 3', '3 3\n1 2\n2 3\n3 1')
inputs('b16-12', lambda r: (r.randint(1, 15), r.randint(0, 20)), (1, 0), (1, 3), (2, 0), (2, 1), (5, 0), (5, 5), (6, 1), (3, 10), (7, 3))
inputs('b16-13', lambda r: (word(r, 'abc', 0, 9),), ('',), ('a',), ('aa',), ('aaa',), ('aaaa',), ('abba',), ('abab',), ('cabbac',), ('aAa',))
inputs('b16-14', _common, ([], 1, 2), ([(1, 2)], 1, 2), ([(1, 3), (3, 2)], 1, 2), ([(3, 1), (2, 3)], 2, 1), ([(1, 10), (2, 10), (1, 9), (9, 2)], 1, 2), ([(1, 3), (2, 4)], 1, 2))
inputs('b16-19', _postfix, ('7',), ('5 3 -',), ('3 5 -',), ('-3 4 *',), ('2 3 4 * +',), ('10 2 3 - -',), ('1 2 + 3 4 + *',), ('0 5 *',))
inputs('b16-20', _route, (1, [], 1, 1), (2, [], 1, 2), (3, [(1, 2)], 2, 2), (3, [(2, 1), (3, 2)], 1, 3), (4, [(1, 2), (2, 3), (3, 4), (4, 1)], 1, 3), (5, [(1, 2), (3, 4), (4, 5)], 1, 5), (4, [(1, 2), (2, 3), (3, 4), (1, 4)], 1, 4))
inputs('b16-21', _paint, ([[1]], 0, 0, 2), ([[1]], 0, 0, 1), ([[1, 0], [0, 1]], 0, 0, 5), ([[1, 1], [1, 1]], 1, 1, 0), ([[1, 2, 1]], 0, 2, 9), ([[1, 2], [1, 1]], 0, 0, 2), ([[0, 0, 0], [1, 1, 0], [0, 0, 0]], 2, 0, 3))
inputs('b16-22', lambda r: _friends(r), (1, []), (2, [(1, 2)]), (3, [(1, 2), (2, 3)]), (4, [(1, 2), (2, 3), (3, 4), (4, 1)]), (5, [(1, 2), (3, 4), (4, 5), (5, 3)]), (4, [(1, 2), (1, 3), (1, 4)]), (6, [(1, 2), (3, 4), (5, 6)]))
inputs('b16-32', _counter, '1\ngoi', '1\nden An', '4\nden An\ngoi\ngoi\nden Chi', '6\nden An\nden Chi\ngoi\nden Hoa\ngoi\ngoi')
inputs('b16-35', _nesting, ('',), ('abc',), ('()',), ('()()',), ('(())',), ('((a)(b))',), ('(1)+((2))',), ('(((x)))+(y)',))
inputs('b16-36', lambda r: (word(r, 'ab##', 0, 6), word(r, 'ab##', 0, 6)), ('', ''), ('#', ''), ('##', '#'), ('a#', ''), ('a', 'b'), ('ab##', 'c#d#'), ('a##c', '#a#c'), ('#a', 'a'), ('ab#', 'a'), ('aB', 'ab'), ('xy#z', 'xzz#'))
inputs('b16-37', _known, (1, []), (2, [(1, 2)]), (2, [(1, 2), (2, 1)]), (2, []), (3, [(1, 2), (2, 3), (3, 1)]), (3, [(1, 2), (3, 2), (2, 1)]), (4, [(2, 1), (3, 1), (4, 1), (2, 3)]), (3, [(1, 3)]))
inputs('b16-38', _moments, ([],), ([5],), ([0, 3000],), ([0, 3001],), ([7, 7, 7],), ([0, 1000, 2000, 3000, 4000, 10000],))
inputs('b16-39', _matrix, ([[0]],), ([[1]],), ([[0, 1], [1, 0]],), ([[0, 1], [0, 0]],), ([[0, 0], [1, 0]],), ([[0, 2], [2, 0]],), ([[0, -1], [-1, 0]],), ([[0, 0], [0, 1]],), ([[0, 1, 0], [1, 0, 1], [0, 0, 0]],), ([[0, 0], [0, 0]],))
inputs('b16-42', lambda r: (_commands(r, lambda r: f'them {r.randint(-9, 9)}', lambda r: f'them {r.randint(-9, 9)}', 'lay', 'min', 'min'),), ([],), (['min'],), (['lay', 'min'],), (['them 5', 'min', 'lay', 'min'],), (['them 2', 'them 2', 'lay', 'min'],), (['them -3', 'them -7', 'min', 'lay', 'min'],), (['them 9', 'them 10', 'min'],), (['them 1', 'them 5', 'lay', 'min'],))
inputs('b16-43', arr((0, 9), (-3, 6)), ([],), ([5],), ([5, 5],), ([5, 6],), ([6, 5],), ([1, 2, 3],), ([3, 2, 1],), ([3, 1, 1, 4],), ([5, 1, 2, 3, 6],), ([-1, 0],))
inputs('b16-44', lambda r: ([r.choice([-1, 1]) * r.randint(1, 7) for _ in range(r.randint(0, 8))],), ([],), ([5],), ([-5, 5],), ([5, -5],), ([5, -3],), ([3, -5],), ([10, 2, -5],), ([-2, -1, 1, 2],), ([1, 2, 3, -3],), ([1, 2, 3, -9],), ([4, 4, -4],), ([-1, -2],))
inputs('b16-45', lambda r: (_commands(r, lambda r: f'them {r.randint(-5, 20)}', lambda r: f'them {r.randint(-5, 20)}', 'lay', 'dau'),), ([],), (['lay'],), (['dau'],), (['them 5', 'dau', 'lay', 'lay'],), (['them 1', 'them 2', 'lay', 'them 3', 'lay', 'lay'],), (['them 1', 'lay', 'them 2', 'dau'],), (['them -4', 'lay'],))
inputs('b16-46', lambda r: (lambda n: (n, _pairs(r, n, 8, True, True)))(r.randint(1, 7)), (1, []), (1, [(1, 1)]), (3, []), (3, [(1, 2), (2, 1)]), (3, [(1, 2), (2, 3), (3, 1)]), (6, [(1, 2), (3, 4), (4, 5), (5, 6)]), (5, [(1, 2), (2, 3), (4, 5)]), (2, [(1, 1), (2, 2)]))
inputs('b16-47', _knight, (1, 0, 0, 0, 0), (2, 0, 0, 1, 1), (3, 0, 0, 1, 1), (3, 0, 0, 2, 2), (4, 0, 0, 3, 3), (8, 0, 0, 7, 7), (8, 0, 0, 1, 1), (8, 3, 3, 3, 4), (5, 4, 4, 0, 0), (8, 7, 0, 7, 0))
inputs('b16-48', _order, ([], []), ([1], [1]), ([1, 2], [1, 2]), ([1, 2], [2, 1]), ([1, 2, 3], [3, 1, 2]), ([1, 2, 3], [2, 3, 1]), ([1, 2, 3], [1, 3, 2]), ([1, 2, 3, 4, 5], [4, 3, 5, 1, 2]))
