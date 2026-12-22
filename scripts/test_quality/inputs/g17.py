from fractions import Fraction

from inputs_registry import arr, inputs, no_tie, word


def _spans(r, low=0, high=12, least=1, most=7):
    ds = []
    for _ in range(r.randint(0, most)):
        left = r.randint(low, high)
        ds.append((left, left + r.randint(least, 5)))
    return ds


def _coins(r):
    return sorted(r.sample(range(1, 10), r.randint(1, 4)), key=lambda _: r.random())


def _things(r, most=6):
    return [(r.randint(1, 7), r.randint(1, 12)) for _ in range(r.randint(0, most))]


def _grid(low, high):
    def generate(r):
        n, m = r.randint(1, 4), r.randint(1, 4)
        return ([[r.randint(low, high) for _ in range(m)] for _ in range(n)],)
    return generate


def _works(r):
    return f'{r.randint(1, 60)}\n' + ' '.join(str(r.randint(1, 30)) for _ in range(r.randint(1, 7)))


def _boats(r):
    w = r.randint(5, 20)
    return [r.randint(1, w) for _ in range(r.randint(0, 8))], w


def _best_share(data):
    left, total = Fraction(data[0]), Fraction(0)
    for heavy, price in sorted(data[1], key=lambda m: Fraction(m[1], m[0]), reverse=True):
        take = min(left, heavy)
        total += Fraction(take) * price / heavy
        left -= take
    return total


def _blocked(r):
    n, m = r.randint(1, 4), r.randint(1, 5)
    a = [[int(r.random() < .2) for _ in range(m)] for _ in range(n)]
    if r.random() < .9:
        a[0][0] = a[-1][-1] = 0
    return (a,)


def _fuel(r):
    n = r.randint(1, 6)
    cost = [r.randint(0, 6) for _ in range(n)]
    gas = cost[:]
    r.shuffle(gas)
    if r.random() < .3:
        gas[r.randrange(n)] += r.choice([-1, 1, 2]) if min(gas) > 0 else 1
    return gas, cost


inputs('u17-n6-c1', lambda r: (_spans(r),), ([(5, 9)],), ([(1, 3), (3, 5)],), ([(1, 4), (3, 5)],), ([(1, 5), (2, 5), (3, 5)],), ([(0, 9), (1, 2), (3, 4), (5, 6)],), ([(1, 6), (7, 10), (5, 8)],), ([(4, 10), (3, 9), (1, 9)],))
inputs('u17-n6-c2', lambda r: (_coins(r), r.randint(0, 30)), ([1], 0), ([5], 5), ([5], 4), ([1, 7, 10], 14), ([4, 6], 9), ([3, 5], 7), ([10, 5, 1], 28), ([3, 7], 11))
inputs('u17-n6-c3', lambda r: (r.randint(0, 14), _things(r)), (5, []), (5, [(5, 7)]), (4, [(5, 7)]), (10, [(6, 13), (5, 10), (5, 10)]), (10, [(3, 5)]), (6, [(1, 1), (2, 2), (3, 3)]), (4, [(2, 1), (2, 9), (2, 5)]))
inputs('u17-n5-boss', _grid(-6, 9), ([[5]],), ([[-5]],), ([[1, 2, 3]],), ([[1], [2], [3]],), ([[-1, -2], [-3, -4]],), ([[0, 9, 0], [0, 0, 9]],), ([[1, -9, 1], [1, 1, 1]],), ([[5, 1], [9, -3]],))
inputs('b17-05', _works, '10\n10', '10\n11', '30\n10 10 10', '5\n9 8 7', '100\n5 5 5', '10\n9 2 8 3', '20\n10 9 2')
inputs('b17-06', lambda r: (r.randint(0, 30),), (0,), (1,), (2,), (4,), (5,), (100,))
inputs('b17-12', _boats, ([], 10), ([10], 10), ([5, 5], 10), ([5, 6], 10), ([10, 10], 10), ([1, 2, 3], 10), ([9, 1, 8, 2], 10), ([3, 3, 3, 9], 10))
inputs('b17-13', arr((1, 9), (-6, 6)), ([5],), ([-5],), ([-3, -1, -2],), ([1, 2, 3],), ([5, -9, 6],), ([5, -4, 6],), ([-2, 0, -1],))
inputs('b17-14', lambda r: (r.randint(1, 30), *(r.randint(1, 9) for _ in range(3))), (5, 5, 7, 9), (4, 5, 7, 9), (6, 1, 2, 3), (11, 5, 6, 7), (8, 3, 5, 5), (7, 2, 2, 2), (9, 4, 5, 9))
inputs('b17-19', lambda r: (_spans(r, -4, 12, 0),), ([],), ([(3, 5)],), ([(1, 2), (2, 3)],), ([(1, 2), (3, 4)],), ([(1, 9), (2, 3), (5, 6)],), ([(1, 9), (4, 5), (5, 7)],), ([(4, 4), (4, 4)],), ([(-5, -1), (-3, 2)],))
inputs('b17-20', _grid(0, 9), ([[5]],), ([[1, 2, 3]],), ([[1], [2], [3]],), ([[0, 0], [0, 0]],), ([[1, 9, 1], [1, 1, 1]],), ([[1, 1, 9], [9, 1, 1]],))
inputs('b17-21', lambda r: (r.randint(0, 20), _coins(r)), (5, [5]), (4, [5]), (4, [1, 2]), (10, [2, 5, 3, 6]), (7, [2, 4]), (6, [3, 1]))
inputs('b17-22', lambda r: ([(r.randint(1, 7), r.randint(1, 7)) for _ in range(r.randint(0, 8))],), ([],), ([(3, 3)],), ([(3, 3), (3, 3)],), ([(1, 2), (1, 3)],), ([(1, 2), (2, 2)],), ([(1, 1), (2, 2), (3, 3)],), ([(5, 1), (1, 5)],), ([(2, 9), (3, 4), (4, 5), (5, 6)],))
inputs('b17-32', lambda r: '\n'.join(' '.join(str(r.randint(1, 9)) for _ in range(r.randint(1, 7))) for _ in range(2)), '5\n5', '5\n4', '1 2\n1 2 3', '3 3 3\n3', '9 8 7\n1 2 3', '10 9\n9 10', '4 1 4\n5 1 3')
inputs('b17-35', lambda r: ([r.choice([0, 0, 1, 2, 3]) for _ in range(r.randint(1, 8))],), ([5],), ([1, 0],), ([0, 1],), ([1, 1, 0, 1],), ([3, 0, 0, 1],), ([2, 0, 1, 0],), ([9, 0, 0],))
inputs('b17-36', no_tie(lambda r: (r.randint(0, 15), _things(r)), _best_share, 2), (5, [(5, 7)]), (3, [(5, 7)]), (10, [(5, 7)]), (10, [(4, 4), (3, 9), (5, 5)]), (4, [(3, 1), (3, 2)]), (6, [(1, 1), (2, 6), (3, 6)]))
inputs('b17-37', lambda r: ([r.randint(0, 9) for _ in range(r.randint(2, 9))],), ([3, 5],), ([5, 3],), ([0, 0, 0],), ([1, 100, 1],), ([1, 100, 1, 1, 1, 100, 1],), ([5, 1, 1, 9],))
inputs('b17-38', lambda r: ([r.randint(1, 12) for _ in range(r.randint(0, 8))],), ([],), ([5],), ([3, 5],), ([5, 5, 5],), ([1, 2, 3, 4, 5],), ([9, 1, 1],), ([10, 9, 2],))
inputs('b17-39', lambda r: (r.randint(1, 400),), (1,), (2,), (3,), (4,), (5,), (7,), (11,), (16,), (27,), (28,))
inputs('b17-42', _blocked, ([[0]],), ([[1]],), ([[0, 0, 0]],), ([[0], [0]],), ([[0, 1, 0]],), ([[1, 0], [0, 0]],), ([[0, 0], [0, 1]],), ([[0, 1], [1, 0]],), ([[0, 0], [1, 0]],), ([[0, 0, 0], [0, 0, 0]],), ([[0], [1], [0]],))
inputs('b17-43', lambda r: (word(r, 'abcA', 0, 7), word(r, 'abcA', 0, 7)), ('', ''), ('a', ''), ('', 'a'), ('a', 'a'), ('a', 'b'), ('abc', 'abc'), ('abc', 'cba'), ('ab', 'aabb'), ('aaa', 'aa'), ('Ab', 'ab'), ('bda', 'abdca'))
inputs('b17-44', lambda r: (lambda p: (p, r.randint(0, 12)))([r.randint(1, 20) for _ in range(r.randint(1, 6))]), ([5], 0), ([5], 1), ([5], 4), ([2, 5], 3), ([3, 5, 7], 3), ([1, 5, 8, 9], 4), ([1, 2, 10], 7), ([1, 2, 3, 100], 3))
inputs('b17-45', arr((1, 8), (-4, 4)), ([5],), ([-5],), ([0],), ([-2, -3],), ([-2, 3, -4],), ([-2, 0, -1],), ([2, -5, 3],), ([0, 2],), ([-1, -2, -3],), ([3, 0, 4, 5],), ([-2, 1],))
inputs('b17-46', lambda r: (''.join(r.choice('0112263789') for _ in range(r.randint(0, 8))),), ('',), ('0',), ('7',), ('10',), ('26',), ('27',), ('30',), ('100',), ('110',), ('101',), ('1111',), ('2020',), ('01',), ('1201234',))
inputs('b17-47', _fuel, ([5], [5]), ([4], [5]), ([5], [4]), ([1, 1], [1, 1]), ([0, 5], [1, 1]), ([2, 3, 4], [3, 4, 3]), ([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]), ([3, 1, 1], [1, 2, 2]), ([0, 0, 3], [1, 1, 1]))
inputs('b17-48', lambda r: ([(a, b) for a, b in _spans(r, -2, 10, 0)], r.randint(1, 14)), ([(0, 5)], 5), ([(0, 4)], 5), ([(1, 5)], 5), ([(0, 2), (3, 5)], 5), ([(0, 2), (2, 5)], 5), ([(-3, 9)], 5), ([(0, 3), (0, 5), (1, 2)], 5), ([(2, 5), (0, 3)], 5), ([], 4), ([(0, 2), (1, 6), (2, 4), (5, 9)], 9))
