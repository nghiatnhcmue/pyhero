import math

from inputs_registry import args, col, dec, inputs, no_tie, one_of, pick, row


def _points(r):
    return f'{r.randint(-20, 20)} {r.randint(-20, 20)}\n{r.randint(-20, 20)} {r.randint(-20, 20)}'


def _distance(d):
    x1, y1, x2, y2 = map(float, d.split())
    return math.hypot(x2 - x1, y2 - y1)


def _fraction(r):
    g = r.randint(1, 12)
    return f'{g * r.randint(1, 15)} {g * r.randint(1, 15)}'


def _quadratic(r):
    if r.random() < .6:
        a, p, q = r.choice([1, 1, 2, -1, -2]), r.randint(-8, 8), r.randint(-8, 8)
        return a, -a * (p + q), a * p * q
    return r.choice([1, 2, 3, -1, -4, 5]), r.randint(-9, 9), r.randint(-9, 9)


def _wall(r):
    return ' '.join(f'{r.randint(1, 60) / 4:g}' for _ in range(3))


def _buses(r):
    while True:
        a = [r.choice([5, 6, 10, 12, 15, 18, 20, 24, 30, 40]) for _ in range(3)]
        if math.lcm(*a) < 1080:
            return ' '.join(map(str, a))


def _sector(r):
    return f'{dec(r, 1, 20)} {r.randint(1, 360)}'


def _teams(r):
    n = r.randint(0, 20)
    return f'{n} {r.randint(0, n)}'


def _sums(r):
    a = [r.choice([.1, .2, .3, .7, 1.5, -.4, 2]) for _ in range(r.randint(0, 8))]
    return a, r.choice([round(math.fsum(a), 6), round(math.fsum(a) + r.choice([.1, -.001, 1]), 6)])


inputs('u9-n6-c1', lambda r: dec(r, 0, 30), '0', '10', '2.5', '0.5')
inputs('u9-n6-c2', no_tie(_points, _distance, 2), '1 1\n1 1', '0 0\n1 1', '-3 -4\n0 0', '5 2\n1 -1', '7 0\n7 9')
inputs('u9-n6-c3', _fraction, '5 5', '7 3', '12 4', '4 12', '1 9', '100 75')
inputs('u9-n5-boss', _quadratic, (1, 2, 1), (1, 0, 1), (-1, 3, -2), (2, -7, 3), (1, 0, -2), (1, -5, 0), (4, 4, 1), (1, 0, 0), (1, 1, -1))
inputs('b9-05', lambda r: dec(r, 0, 200), '0', '2', '0.25', '1')
inputs('b9-06', lambda r: dec(r, 1, 90), '0.5', '26', '1')
inputs('b9-12', _fraction, '7 7', '5 9', '30 10', '10 30', '1 8')
inputs('b9-13', one_of(col((0, 400)), lambda r: str(r.randint(0, 10 ** 9) ** 2), lambda r: str(r.randint(2, 10 ** 9) ** 2 - 1)),
       '0', '1', '2', '8', '1000000000000000000', '999999999999999999', '999999998000000001')
inputs('b9-14', _wall, '10 3 7.5', '1 1 50', '2.5 4 3', '8 2.5 1', '10 3 30')
inputs('b9-19', lambda r: tuple(r.randint(1, 12) for _ in range(3)), (1, 2, 3), (1, 3, 2), (3, 1, 2), (1, 1, 5), (5, 1, 1), (1, 5, 1), (5, 5, 5), (2.5, 2.5, 3), (13, 5, 12))
inputs('b9-20', _buses, '1 1 1', '7 7 7', '4 6 9', '30 45 60', '59 59 59', '5 10 20', '20 24 9')
inputs('b9-21', args((0, 300), (0, 50)), (0, 1), (1, 5), (6, 2), (600, 2026))
inputs('b9-22', one_of(args((2, 30), (1, 40)), args((2, 10 ** 6), (1, 60))), (2, 1), (10, 1), (10, 5), (99, 2), (9, 1), (3, 9), (1000000, 1000), (2, 1000), (999999, 1000))
inputs('b9-32', lambda r: f'{dec(r, 1, 90)} {dec(r, 1, 90)}', '1 1', '47.5 26.7', '5 12', '100 0.5')
inputs('b9-35', no_tie(lambda r: '\n'.join(f'{dec(r, 0, 20)} {dec(r, 0, 20)}' for _ in range(2)), _distance, 3), '1.5 2.5\n1.5 2.5', '-1 -1\n2 3', '0 0\n1 1', '2.5 0\n0 0', '3 7\n3 1.5')
inputs('b9-36', _sector, '1 360', '2.5 180', '10 1', '3 45.5')
inputs('b9-37', one_of(args((1, 300)), args((1, 10 ** 9)), lambda r: (2 ** r.randint(0, 29) + r.randint(0, 1),)), (2,), (3,), (4,), (5,), (256,), (257,), (1000000000,), (536870912,), (536870913,))
inputs('b9-38', _teams, '0 0', '6 0', '6 6', '6 1', '20 10', '1 1')
inputs('b9-39', lambda r: (lambda a: (a, r.randint(0, len(a)), r.randint(0, 99)))([r.randint(1, 60) for _ in range(r.randint(0, 9))]), ([1, 2, 3], 0, 5), ([1, 2, 3], 3, 5), ([9], 1, 0), (list(range(1, 46)), 6, 2026))
inputs('b9-42', lambda r: f'{r.randint(3, 60)} {dec(r, 1, 20)}', '3 1', '6 2', '1000 1', '5 0.5')
inputs('b9-43', lambda r: (r.randint(1, 20), r.randint(1, 20), r.randint(1, 179)), (5, 5, 60), (3, 4, 120), (1, 1, 1), (7, 2, 179), (2.5, 6, 90), (10, 3, 30))
inputs('b9-44', _sums, ([], 0), ([], 1), ([0.1, 0.2], 0.3), ([1e16, 1, -1e16], 1), ([1, 2], 3.0000001), ([0.5], 0.4), ([-0.1] * 3, -0.3), ([1, 1], 3))
inputs('b9-45', lambda r: ([r.randint(1, 6) * r.randint(1, 12) for _ in range(r.randint(1, 5))],), ([7],), ([5, 5],), ([3, 5, 7],), ([2, 4, 8],), ([1, 9],), (list(range(1, 51)),))
inputs('b9-46', lambda r: (['A', 'B', 'C', 'D'][:r.randint(1, 4)],) and (lambda k: (['A', 'B', 'C', 'D'][:k], [r.randint(1, 9) for _ in range(k)], r.randint(0, 40), r.randint(0, 99)))(r.randint(1, 4)),
       (['A'], [1], 5, 1), (['A', 'B'], [1, 0], 20, 3), (['x', 'y', 'z'], [5, 1, 1], 0, 9), (['z', 'a'], [1, 1], 50, 2026))
inputs('b9-47', args((0, 80), (0, 99)), (0, 1), (1, 1), (100, 2026), (25, 0))
inputs('b9-48', args((1, 200), (0, 99)), (1, 1), (10, 3), (5000, 2026))
