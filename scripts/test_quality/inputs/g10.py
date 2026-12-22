import math
from fractions import Fraction

from inputs_registry import args, arr, col, dec, inputs, lst, one_of, word

GCD = "__import__('math').gcd(a, b)"


def _halves(r, low=-20, high=20, least=0, most=7):
    return [r.randint(low * 2, high * 2) / 2 for _ in range(r.randint(least, most))]


def _untied(make, digits):
    """Danh sách có trung bình không nằm sát giữa hai số làm tròn."""
    def generate(r):
        while True:
            a = make(r)
            mean = Fraction(sum(map(Fraction, a)), len(a)) * 10 ** digits if a else Fraction(0)
            if abs(mean - math.floor(mean) - Fraction(1, 2)) > Fraction(1, 1000):
                return a
    return generate


def _items(r):
    a = [r.choice(['7', '8.5', 'x', '-3', '10', 'vắng', '0', '6']) for _ in range(r.randint(1, 7))]
    good = [Fraction(x) for x in a if x not in ('x', 'vắng')]
    mean = sum(good) / len(good) * 100 if good else 0
    return ' '.join(a) if abs(mean - math.floor(mean) - Fraction(1, 2)) > Fraction(1, 1000) else _items(r)


def _lines(r):
    a = [r.choice(['a', 'b', 'a ', ' a', '', '12']) for _ in range(r.randint(0, 5))]
    b = [r.choice([x, x, x, x + ' ', 'c']) for x in a] + ['z'] * r.choice([0, 0, 0, 1])
    return a, b[:r.randint(0, len(b))] if r.random() < .2 else b


def _sorted_search(r):
    a = sorted(r.sample(range(-20, 30), r.randint(0, 9)))
    return a, r.choice(a + [r.randint(-22, 32)])


def _prefix(r):
    a = [r.randint(-5, 9) for _ in range(r.randint(0, 6))]
    ps = [sum(a[:i + 1]) for i in range(len(a))]
    if ps and r.random() < .5:
        ps[r.randrange(len(ps))] += r.choice([-1, 1, 5])
    return a, r.choice([ps, ps, ps[:-1], ps + [3]])


def _division(r):
    b = r.choice([r.randint(1, 9), r.randint(-9, 0)])
    q, rest = r.randint(-9, 9), r.randint(-2, 10)
    return r.choice([b * q + rest, r.randint(-50, 50)]), b, q, rest


def _tries(functions, pairs):
    def generate(r):
        chosen = ', '.join(r.choice(pairs) for _ in range(r.randint(0, 5)))
        return f'({r.choice(functions)}, [{chosen}])'
    return generate


_FUNCTIONS = ['lambda x: 12 // x', 'abs', 'lambda x: [1, 2, 3][x]', 'lambda x: x * 2']
_PAIRS = ['(0, 0)', '(2, 6)', '(-3, 3)', '(3, 4)', '(1, 2)', "('a', 1)", '(5, 2)', '(4, 8)']


def _release(r):
    n = r.choice([r.randint(1, 30), r.randint(1, 10 ** 18)])
    return f'tim_loi({n}, lambda v: v >= {r.choice([1, n, n + 1, r.randint(1, n)])})'


def _patched(r):
    n = r.choice([r.randint(1, 30), r.randint(1, 10 ** 18)])
    left = r.choice([1, r.randint(1, n)])
    right = r.choice([n, r.randint(left, n)])
    return f'khoang_loi({n}, {r.choice([left, right, r.randint(left, right)])}, lambda v: {left} <= v <= {right})'


def _reduce(r):
    a = [r.randint(0, 6) for _ in range(r.randint(1, 7))]
    x = r.choice(a)
    return f'thu_gon_loi({a}, lambda s: ' + r.choice([f'{x} in s', f'sum(s) >= {r.randint(0, sum(a))}', f'len(s) >= {r.randint(0, len(a))}', f's.count({x}) >= {a.count(x)}']) + ')'


SORTERS = [
    'sorted', 'lambda a: a', 'lambda a: sorted(a, reverse=True)', 'lambda a: sorted(a)[:3]', 'lambda a: sorted(a) if a else None',
    'lambda a: sorted(a) if len(a) < 4 else a', 'lambda a: sorted(a) if a != [2, 1, 0, 2] else a', 'lambda a: sorted(set(a))',
    'lambda a: [a.pop() for _ in a[:]] and sorted(a)', 'lambda a: tuple(sorted(a))', 'lambda a: sorted(a[:])', 'lambda a: (a.append(0), sorted(a[:-1]))[1]',
    'lambda a: sorted(a) if 1 // len(a) >= 0 else a', 'lambda a: [x for v in range(3) for x in a if x == v]', 'lambda a: [x for v in range(2) for x in a if x == v]',
]
GCDS = [
    f'lambda a, b: {GCD}', 'lambda a, b: min(a, b)', f'lambda a, b: {GCD} if a and b else 0', f'lambda a, b: {GCD} if (a, b) != (20, 20) else 1',
    f'lambda a, b: {GCD} if a or b else 1', f'lambda a, b: {GCD} // (1 if b else 0)', f'lambda a, b: {GCD} if {GCD} != 1 else True', f'lambda a, b: {GCD} * 1.0',
    f'lambda a, b: {GCD} if a >= b else 1', f'lambda a, b: {GCD} if b else -a', f'lambda a, b: str({GCD})', f'lambda a, b: {GCD} if a != 0 else 0',
]


inputs('u10-n6-c1', col((0, 900)), '0', '1', '250')
inputs('u10-n6-c2', arr((1, 8), (-20, 20)), ([7],), ([3, 9, 1],), ([1, 5, 9],), ([-4, -1, -9, -2],), ([6, 6, 6],), ([0, 5, -1],))
inputs('u10-n6-c3', lambda r: (_untied(lambda r: _halves(r, 0, 10), 2)(r),), ([],), ([5],), ([1, 1, 2],), ([0, 0],), ([-3, -4],), ([6.5, 8],))
inputs('u10-n5-boss', lambda r: (_untied(lambda r: _halves(r, -5, 40), 1)(r),), ([],), ([35],), ([34.9],), ([-5, -2, -9],), ([36, 38, 40],), ([40, 20, 21],), ([30, 31, 31],), ([0, 0],))
inputs('b10-05', lambda r: r.choice(['Lan', 'Minh', 'Thu Hà', 'Bi']), 'Nguyễn Văn An', 'Y')
inputs('b10-06', col((-50, 50), (-50, 50)), '-5\n3', '0\n0', '100\n250')
inputs('b10-12', arr((0, 6), (-5, 6)), ([],), ([7],), ([5, 0, 3],), ([-2, 3],), ([-1, -1],))
inputs('b10-13', args((0, 60)), (0,), (1,), (2,), (3,), (11,))
inputs('b10-14', lambda r: ([word(r, 'abcxyz', 1, 6) for _ in range(r.randint(0, 6))],), ([],), (['An'],), (['Lan', 'Mai', 'Hoa'],), (['Bi', 'Ngọc', 'Minh'],), (['An', 'Bình', 'Phương'],))
inputs('b10-19', lambda r: (r.randint(0, 40) / 4,), (8,), (7.99,), (6.5,), (6.49,), (5,), (4.99,), (10,), (0,))
inputs('b10-20', arr((0, 7), (0, 6)), ([],), ([5],), ([2, 1],), ([1, 2, 3, 2],), ([3, 1, 2, 4],), ([4, 4, 4],), ([-3, -1, 0],))
inputs('b10-21', _items, 'vắng vắng', '5', 'x', '-4 4', '1 1 2', '0', '7.5 a b 8')
inputs('b10-22', lambda r: (' ' * r.randint(0, 2) + (' ' * r.randint(1, 3)).join(word(r, 'abc', 1, 3) for _ in range(r.randint(0, 5))) + ' ' * r.randint(0, 2),), ('',), ('   ',), ('chào',), ('  một hai  ',), ('a b c',))
inputs('b10-32', lst((1, 7), (-20, 30), head=False), '7', '3 4', '-5 0 5', '-2 9 -3')
inputs('b10-35', lambda r: (r.randint(0, 9), [r.randint(0, 9) for _ in range(r.randint(0, 4))]), "[them_muc('a'), them_muc('b')]", (1, []), (3, [1, 2]), "(lambda d: (them_muc('b', d), d))(['a'])", 'them_muc(0)')
inputs('b10-36', arr((0, 8), (-4, 4)), ([],), ([0, -1, 0],), ([-1, -2, -3],), ([1, 2],), ([-1],), ([5, -1, -2, 6],))
inputs('b10-37', one_of(args((-50, 50), (1, 9)), args((-50, 50), (-9, -1)), args((-10 ** 30, 10 ** 30), (1, 10 ** 6))), (-7, 2), (7, -2), (-7, -2), (0, 5), (-6, 3), (3, 7), (-3, 7), (10 ** 30 + 1, 3), (-10 ** 30 - 1, 3))
inputs('b10-38', lambda r: (lambda a: (a, r.choice([round(sum(a), 6), round(sum(a) + r.choice([-1, 1]) * r.randint(1, 100) / 100, 6)])))([r.randint(1, 60) / 10 for _ in range(r.randint(0, 6))]),
       ([], 0), ([0.1] * 3, 0.3), ([0.7, 0.1], 0.8), ([1.5, 2], 3.49), ([5], 10), ([5], 4.999), ([0.1] * 10, 1))
inputs('b10-39', lambda r: (lambda h, c: (h, c, r.randrange(h), r.randrange(c), r.randint(-9, 9)))(r.randint(1, 4), r.randint(1, 4)), (1, 1, 0, 0, 9), (3, 1, 2, 0, 7), (3, 3, 1, 2, -4), (2, 2, 0, 0, 1))
inputs('b10-42', _lines, ([], []), (['a'], ['a']), (['a', 'b'], ['a']), (['a'], ['a', 'b']), ([], ['x']), (['a  ', 'b'], ['a', 'b ']), ([' a'], ['a']), (['a', 'b', 'c'], ['x', 'y', 'c']), (['a', ''], ['a', ' ']), (['a', 'b'], ['a', 'c', 'd']))
inputs('b10-43', _sorted_search, ([], 5), ([4], 4), ([4], 3), ([1, 3, 5], 1), ([1, 3, 5], 5), ([1, 3, 5], 4), ([1, 3, 5], 0), ([1, 3, 5], 9), ([2, 4], 4), ([-9, -3, 0, 8], -3))
inputs('b10-44', one_of(args((0, 200)), args((0, 10 ** 12)), lambda r: (r.randint(1, 10 ** 15) ** 2 - r.randint(0, 1),)), (0,), (1,), (3,), (24,), (25,), (10 ** 18,), (10 ** 18 - 1,), ((10 ** 15 + 1) ** 2 - 1,))
inputs('b10-45', _prefix, ([], []), ([5], [5]), ([5], [4]), ([1, 2], [1]), ([1], [1, 1]), ([], [0]), ([1, 2, 3], [1, 3, 7]), ([1, -1, 2], [1, 0, 2]), ([1, 2], [2, 4]), ([1, 2, 3], [1, 4]))
inputs('b10-46', _division, (17, 5, 3, 3), (10, 5, 2, 0), (10, 5, 1, 5), (-7, 2, -4, 1), (-7, 2, -3, -1), (6, -3, -2, 0), (5, 0, 0, 5), (0, 4, 0, 0), (3, 7, 0, 3), (12, 5, 1, 7))
inputs('b10-47', lambda r: ([r.choice(['VAO', 'VAO', 'RA']) for _ in range(r.randint(0, 7))],), ([],), (['RA'],), (['VAO'],), (['VAO', 'RA', 'RA', 'VAO'],), (['VAO', 'RA', 'VAO'],), (['VAO', 'RA', 'VAO', 'RA'],), (['RA', 'VAO'],))
inputs('b10-48', lambda r: ([[word(r, 'abc', 1, 3), r.randint(0, 20) / 2] for _ in range(r.randint(0, 5))], r.randint(0, 6) / 2), ([], 1), ([['An', 8]], 2), ([['An', 8.5]], 2), ([['An', 0], ['Bo', 10]], 0), ([['An', 5]], 0.5))

inputs('b10-26', lambda r: 'cham' + _tries(_FUNCTIONS, _PAIRS)(r), 'cham(abs, [(-1, 1)])', 'cham(abs, [(-1, 2)])', 'cham(lambda x: 1 // x, [(0, 0), (0, 0), (1, 1)])', "cham(lambda s: s[0], [('', 'a'), ('an', 'a'), ('bi', 'b')])", 'cham(lambda x: {}[x], [(1, 1)])')
inputs('b10-52', lambda r: 'thong_ke_cham' + _tries(_FUNCTIONS, _PAIRS)(r), 'thong_ke_cham(abs, [(-1, 1), (2, 2)])', 'thong_ke_cham(abs, [(-1, 2), (2, 3)])', 'thong_ke_cham(lambda x: 1 // x, [(0, 0), (0, 1)])', 'thong_ke_cham(lambda x: None, [(1, None), (2, 0)])', 'thong_ke_cham(lambda x: {}[x], [(1, 1)])')
inputs('b10-28', _release, 'tim_loi(1, lambda v: False)', 'tim_loi(2, lambda v: v >= 2)', 'tim_loi(2, lambda v: v >= 1)', 'tim_loi(7, lambda v: v >= 1)', 'tim_loi(1000000000000000000, lambda v: False)', 'tim_loi(1000000000000000000, lambda v: v >= 1000000000000000000)')
inputs('b10-60', _patched, 'khoang_loi(10, 5, lambda v: True)', 'khoang_loi(10, 3, lambda v: 3 <= v <= 7)', 'khoang_loi(10, 7, lambda v: 3 <= v <= 7)', 'khoang_loi(2, 2, lambda v: v == 2)', 'khoang_loi(2, 1, lambda v: v == 1)', 'khoang_loi(10**18, 10**18, lambda v: True)')
inputs('b10-54', _reduce, 'thu_gon_loi([], lambda s: True)', 'thu_gon_loi([1, 2, 3], lambda s: len(s) >= 3)', 'thu_gon_loi([3, 1, 3], lambda s: 3 in s)', 'thu_gon_loi([4, 1, 2, 4], lambda s: s.count(4) == 2)', '(lambda a: (thu_gon_loi(a, lambda s: 2 in s), a))([1, 2, 3])')
inputs('b10-29', lambda r: f'kiem_dinh({r.choice(SORTERS)})', *[f'kiem_dinh({SORTERS[i]})' for i in (2, 3, 4, 5, 6, 11, 12, 13, 14)])
inputs('b10-58', lambda r: f'kiem_dinh_ucln({r.choice(GCDS)})', *[f'kiem_dinh_ucln({GCDS[i]})' for i in (0, 2, 3, 4, 5, 6, 8, 9, 10, 11)])
