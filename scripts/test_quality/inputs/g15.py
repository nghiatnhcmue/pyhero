from inputs_registry import arr, inputs, word


def _digits(r):
    return (r.choice([r.randint(0, 9), r.randint(10, 999), r.randint(1000, 10 ** 9)]),)


def _menu(r):
    prices = [r.randint(1, 6) for _ in range(r.randint(0, 7))]
    return prices, r.choice([r.randint(0, 15), sum(r.sample(prices, r.randint(0, len(prices))))])


def _nested(r, depth=0):
    return [_nested(r, depth + 1) if depth < 3 and r.random() < .35 else r.randint(-5, 9) for _ in range(r.randint(0, 4))]


def _subsets(r):
    return sorted(r.sample(range(1, 13), r.randint(0, 7))), r.randint(1, 20)


def _rising(r):
    a = sorted(r.sample(range(-9, 20), r.randint(0, 7)))
    if len(a) > 1 and r.random() < .5:
        k = r.randrange(len(a) - 1)
        a[k + 1] = a[k] - r.randint(0, 2)
    return (a,)


def _hanoi_step(r):
    n = r.randint(1, 6)
    return n, r.randint(1, 2 ** n - 1)


def _choose(r):
    n = r.randint(1, 6)
    return n, r.randint(0, n)


def _maze(r):
    n, m = r.randint(1, 4), r.randint(1, 4)
    a = [[int(r.random() < .25) for _ in range(m)] for _ in range(n)]
    if r.random() < .85:
        a[0][0] = a[-1][-1] = 0
    return (a,)


inputs('u15-n6-c1', _digits, (0,), (9,), (10,), (99,), (1000,), (123456789,))
inputs('u15-n6-c2', lambda r: (r.randint(0, 12), r.randint(0, 40), r.randint(2, 50)), (5, 0, 7), (5, 1, 7), (12, 1, 5), (3, 2, 100), (0, 5, 7), (2, 7, 1000), (7, 3, 7), (10, 9, 13))
inputs('u15-n6-c3', _menu, ([], 0), ([], 5), ([4], 4), ([4], 3), ([4, 2], 0), ([3, 3, 3], 3), ([3, 3, 3], 6), ([1, 2, 3], 6), ([1, 2, 3], 7), ([9, 1, 2], 3))
inputs('u15-n5-boss', lambda r: (r.randint(1, 7),), (1,), (2,), (3,), (5,), (6,), (7,), (8,))
inputs('b15-05', lambda r: (r.randint(0, 30),), (0,), (1,), (2,), (10,), (100,))
inputs('b15-06', lambda r: (word(r, 'abcAB 1', 0, 9),), ('',), ('a',), ('ab',), ('aba',), ('xin chao',), ('Ab1!',))
inputs('b15-12', lambda r: (r.randint(0, 300),), (0,), (1,), (2,), (3,), (7,), (8,), (255,), (256,))
inputs('b15-13', arr((1, 9), (-9, 9)), ([5],), ([-3, -1, -2],), ([9, 1, 2],), ([1, 2, 9],), ([4, 4, 4],), ([0, -5],))
inputs('b15-14', lambda r: (r.randint(0, 90),), (0,), (1,), (2,), (3,), (50,), (300,))
inputs('b15-19', lambda r: (_nested(r),), ([],), ([1, 2, 3],), ([[[5]]],), ([[], [1, []], []],), ([[1, 2], 3, [4, [5, 6]]],), ([[[-1], 0], [[2]]],))
inputs('b15-20', lambda r: (r.randint(1, 6), *r.sample(['A', 'B', 'C', 'X', '1'], 3)), (2, 'A', 'B', 'C'), (3, 'A', 'B', 'C'), (2, 'X', 'Y', 'Z'), (1, 'C', 'A', 'B'), (4, 'A', 'C', 'B'))
inputs('b15-21', _subsets, ([], 5), ([5], 5), ([5], 4), ([1, 2, 3], 6), ([1, 2, 3], 7), ([1, 2, 3, 4, 5, 6], 6), ([3, 5, 8], 8), ([2, 4, 6], 5))
inputs('b15-22', lambda r: (r.randint(-4, 6), r.randint(0, 25)), (5, 0), (5, 1), (3, 2), (3, 3), (2, 15), (2, 16), (0, 4), (-2, 3), (1, 7))
inputs('b15-32', _digits, (0,), (7,), (10,), (105,), (111,), (99,), (999999999999,), (1000000000000,))
inputs('b15-35', lambda r: (r.randint(0, 5000), r.randint(2, 16)), (0, 2), (0, 16), (1, 2), (2, 2), (15, 16), (16, 16), (10, 11), (11, 11), (255, 2), (100, 3), (4095, 16))
inputs('b15-36', _rising, ([],), ([5],), ([1, 2],), ([2, 1],), ([3, 3],), ([1, 2, 3, 3],), ([5, 1, 2, 3],), ([1, 2, 9, 4],), ([-3, -2, 0],))
inputs('b15-37', _digits, (0,), (5,), (10,), (19,), (91,), (555,), (1000000000000000000,), (123456789,))
inputs('b15-38', lambda r: (word(r, 'aabA 1', 0, 10),), ('',), ('a',), ('aa',), ('ab',), ('aba',), ('aab',), ('abb',), ('aAa',), ('  a  b',), ('zzzz',))
inputs('b15-39', lambda r: (_nested(r),), ([],), ([5],), ([1, 2, 3],), ([[[4]]],), ([[], [[]], 2],), ([-1, [-2, [3]]],), ([[1, 1], 2, [1, 1]],))
inputs('b15-42', lambda r: (r.randint(1, 6),), (2,), (3,), (4,), (10,))
inputs('b15-43', _hanoi_step, (1, 1), (2, 1), (2, 3), (3, 1), (3, 3), (3, 6), (3, 7), (4, 8), (60, 2 ** 59), (60, 1), (59, 1), (60, 2 ** 60 - 1))
inputs('b15-44', _choose, (1, 1), (1, 0), (3, 0), (4, 4), (4, 1), (5, 3), (5, 4))
inputs('b15-45', lambda r: (r.randint(1, 8),), (1,), (3,), (4,), (5,))
inputs('b15-46', _maze, ([[0]],), ([[1]],), ([[0, 0]],), ([[0], [1], [0]],), ([[0, 0], [0, 0]],), ([[1, 0], [0, 0]],), ([[0, 0], [0, 1]],), ([[0, 1], [1, 0]],), ([[0, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 0]],))
inputs('b15-47', lambda r: (r.randint(1, 9),), (1,), (2,), (3,), (5,), (6,))
inputs('b15-48', lambda r: (word(r, 'abc', 1, 5),), ('a',), ('ab',), ('ba',), ('aaa',), ('cba',), ('abab',), ('zaz',))
