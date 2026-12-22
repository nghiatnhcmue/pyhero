from inputs_registry import arr, inputs, lst, row, word


def _days(r):
    a = [r.randint(-3, 9) for _ in range(r.randint(1, 8))]
    asked = []
    for _ in range(r.randint(0, 5)):
        left = r.randrange(len(a))
        asked.append((left, r.randrange(left, len(a))))
    return a, asked


def _sorted_distinct(r):
    a = sorted(r.sample(range(-8, 15), r.randint(0, 10)))
    return a, r.choice([r.randint(-10, 22), sum(r.sample(a, 2)) if len(a) > 1 else 3])


def _budget(r):
    a = [r.randint(1, 9) for _ in range(r.randint(0, 9))]
    return a, r.randint(0, 20)


def _window(r):
    a = [r.randint(-5, 9) for _ in range(r.randint(1, 9))]
    return a, r.randint(1, len(a))


def _spans(r, value=True):
    n = r.randint(1, 8)
    ds = []
    for _ in range(r.randint(0, 5)):
        left = r.randint(1, n)
        ds.append((left, r.randint(left, n)) + ((r.choice([-3, 1, 2, 5]),) if value else ()))
    return n, ds


def _balanced(r):
    a = [r.randint(-3, 5) for _ in range(r.randint(0, 4))]
    if r.random() < .6:
        b = a[:]
        r.shuffle(b)
        return (a + [r.randint(-3, 5)] + b,)
    return (a,)


def _sorted(r, low=-4, high=9, most=8):
    return sorted(r.randint(low, high) for _ in range(r.randint(0, most)))


def _interval(r):
    left = r.randint(1, 60)
    return left, r.randint(left, left + 40)


inputs('u14-n6-c1', _days, ([5], [(0, 0)]), ([1, 2, 3], []), ([1, 2, 3], [(0, 0), (2, 2)]), ([1, 2, 3], [(0, 2)]), ([4, 0, 0, 7], [(1, 2), (2, 3), (1, 2)]))
inputs('u14-n6-c2', lambda r: (r.randint(1, 130),), (1,), (2,), (3,), (4,), (25,), (29,), (49,), (100,))
inputs('u14-n6-c3', _sorted_distinct, ([], 5), ([5], 10), ([1, 4], 5), ([1, 4], 6), ([1, 2, 3, 4, 5, 6], 7), ([2, 4, 6], 8), ([-5, -2, 0, 2, 5], 0), ([1, 2, 3], 100))
inputs('u14-n5-boss', _budget, ([], 5), ([5], 5), ([5], 4), ([1, 1, 1], 100), ([9, 1, 1, 1, 9], 3), ([3, 1, 2, 2], 5), ([7, 8, 9], 6), ([1, 2, 3], 0), ([2, 2, 9, 2, 2, 1], 5))
inputs('b14-05', lst((1, 8), (0, 12)), '5', '0 0', '1 0 3')
inputs('b14-06', lambda r: (r.randint(1, 130),), (1,), (2,), (13,), (16,), (100,))
inputs('b14-12', _window, ([5], 1), ([-3, -1, -2], 1), ([1, 2, 3], 3), ([1, 2, 3], 1), ([9, 1, 1, 1], 2), ([1, 1, 1, 9], 2), ([-5, -4, -3], 2))
inputs('b14-13', arr((1, 5), (1, 20)), ([7],), ([1],), ([1, 1, 5],), ([6, 6],), ([3, 5, 7],), ([2, 4, 8],), ([12, 18, 30],))
inputs('b14-14', lambda r: (word(r, 'aeioubcd ', 0, 8),), ('',), ('a',), ('b',), ('bcd',), ('aeiou',), ('ab',), ('xin chao ban',), ('aba',))
inputs('b14-19', _spans, (1, []), (1, [(1, 1, 5)]), (3, [(1, 3, 2)]), (3, [(3, 3, 7), (1, 1, -2)]), (4, [(2, 3, 5), (2, 3, -5)]), (5, [(1, 5, 1), (1, 5, 1), (5, 5, 1)]))
inputs('b14-20', lambda r: (r.randint(1, 200),), (1,), (4,), (5,), (6,), (7,), (12,), (31,), (32,))
inputs('b14-21', arr((1, 9), (-6, 6)), ([5],), ([-5],), ([-3, -1, -2],), ([1, -1, 1],), ([0, 5],), ([5, 0],), ([3, -3, 3],), ([-1, 0, 0],), ([1, 2, 3],))
inputs('b14-22', lambda r: (r.randint(1, 400),), (1,), (2,), (4,), (7,), (8,), (30,), (36,), (72,), (999999937,))
inputs('b14-32', row((1, 60), (1, 60)), '1 1', '1 9', '9 1', '2 4', '7 7', '15 8', '17 34', '1000000000 999999999')
inputs('b14-35', _balanced, ([],), ([5],), ([1, 2],), ([0, 0, 0],), ([2, 1, -1],), ([1, -1, 4],), ([-1, -1, -1],), ([1, 2, 3],))
inputs('b14-36', lambda r: _window(r) + (r.randint(-6, 20),), ([5], 1, 5), ([5], 1, 6), ([1, 2, 3], 3, 6), ([1, 2, 3], 3, 7), ([4, 4, 4], 1, 4), ([-1, -2, -3], 2, -3), ([1, 1, 9], 2, 10), ([9, 1, 1], 2, 10))
inputs('b14-37', lambda r: (_sorted(r), _sorted(r)), ([], []), ([1, 1], []), ([], [2, 2, 3]), ([1, 1], [1, 1]), ([1, 2], [3, 4]), ([3, 4], [1, 2]), ([1, 5, 5], [5, 5, 9]), ([-3, 0], [-3, 7]))
inputs('b14-38', lambda r: (r.randint(1, 400),), (1,), (2,), (13,), (16,), (36,), (28,), (999983 * 999983,))
inputs('b14-39', lambda r: (r.randint(2, 500),), (2,), (3,), (4,), (8,), (9,), (13,), (15,), (49,), (2 * 499999999979,), (999983 * 999983,))
inputs('b14-42', arr((1, 9), (-6, 6)), ([5],), ([-5],), ([-3, -1, -2],), ([1, 2, 3],), ([5, -9, 6],), ([5, -4, 6],), ([0, -1],), ([-1, 8],))
inputs('b14-43', lambda r: (2 * r.randint(2, 90),), (4,), (6,), (8,), (12,), (22,), (100,))
inputs('b14-44', lambda r: (r.randint(1, 300),), (1,), (11,), (17,), (18,), (24,), (28,), (100,))
inputs('b14-45', lambda r: (_sorted(r), r.randint(-9, 19)), ([], 5), ([1], 5), ([2, 3], 5), ([2, 3], 4), ([2, 2, 2], 4), ([-5, -1, 3], -2), ([1, 2, 3], 0), ([1, 2, 3], 100))
inputs('b14-46', lambda r: (r.randint(1, 300),), (2,), (3,), (4,), (6,), (9,), (12,), (13,), (30,), (999983 * 999983,))
inputs('b14-47', lambda r: _spans(r, False) + (r.randint(1, 3),), (1, [], 1), (1, [(1, 1)], 1), (3, [(1, 3)], 1), (3, [(1, 3)], 2), (4, [(1, 1), (4, 4)], 1), (5, [(1, 5), (1, 5), (5, 5)], 3), (4, [(1, 2), (2, 4)], 2))
inputs('b14-48', _interval, (1, 1), (1, 2), (1, 3), (2, 3), (4, 4), (4, 6), (4, 7), (8, 10), (7, 11), (20, 30), (89, 97), (90, 96))
