from inputs_registry import arr, inputs, lst, word

PEOPLE = ['An', 'Binh', 'Chi', 'Dung', 'Hoa', 'Lan', 'Minh']


def increasing(r, low, high, most, distinct=False):
    n = r.randint(0, most)
    return sorted(r.sample(range(low, high + 1), min(n, high - low + 1))) if distinct else sorted(r.randint(low, high) for _ in range(n))


def _ranking(r):
    n = r.randint(1, 7)
    return f'{n}\n' + '\n'.join(f'{x} {r.randint(5, 11)}' for x in r.sample(PEOPLE, n))


def _search(r):
    a = increasing(r, -9, 15, 10, True)
    return a, r.choice(a) if a and r.random() < .6 else r.randint(-10, 16)


def _bound(r):
    a = increasing(r, -5, 9, 10)
    return a, r.choice(a) if a and r.random() < .5 else r.randint(-6, 10)


def _ranges(r):
    asked = []
    for _ in range(r.randint(0, 5)):
        left = r.randint(-6, 11)
        asked.append((left, left + r.randint(0, 7)))
    return [r.randint(-5, 12) for _ in range(r.randint(0, 9))], asked


def _teams(r):
    n = r.randint(1, 6)
    return f'{n}\n' + '\n'.join(f'{x} {r.randint(7, 11)} {r.randint(-3, 3)}' for x in r.sample(PEOPLE, n))


def _rotated(r):
    a = sorted(r.sample(range(-9, 20), r.randint(1, 9)))
    k = r.randrange(len(a))
    return (a[k:] + a[:k],)


def _find(r):
    a = [r.randint(-3, 9) for _ in range(r.randint(0, 8))]
    return a, r.choice(a) if a and r.random() < .7 else r.randint(-4, 10)


def _versions(r):
    return (['.'.join(str(r.choice([0, 0, 1, 2, 3, 9, 10, 11])) for _ in range(r.randint(1, 4))) for _ in range(r.randint(0, 6))],)


def _new_alphabet(r):
    letters = list('abcde')
    r.shuffle(letters)
    return [word(r, 'abcde', 1, 4) for _ in range(r.randint(0, 6))], ''.join(letters)


def _segments(r):
    ds = []
    for _ in range(r.randint(0, 6)):
        left = r.randint(-5, 15)
        ds.append([left, left + r.randint(0, 6)])
    return (ds,)


inputs('u13-n6-c1', _ranking, '1\nAn 8', '3\nChi 7\nAn 7\nBinh 7', '3\nAn 9\nBinh 10\nChi 8', '4\nLan 5\nHoa 9\nAn 5\nBinh 9')
inputs('u13-n6-c2', _search, ([], 5), ([7], 7), ([7], 3), ([1, 3], 3), ([1, 3], 1), ([1, 3], 2), ([1, 3, 5, 7], 0), ([1, 3, 5, 7], 9), ([1, 3, 5, 7, 9], 1), ([1, 3, 5, 7, 9], 9), ([-8, -3, 0, 4], -3))
inputs('u13-n6-c3', arr((2, 10), (-20, 30)), ([5, 5],), ([1, 10],), ([10, 1],), ([-3, 4, 1],), ([1, 100, 50, 99],), ([1, 3, 6, 10],), ([10, 6, 3, 1],))
inputs('u13-n5-boss', _ranges, ([], [(1, 5)]), ([1, 2], []), ([5], [(5, 5)]), ([5], [(6, 9), (1, 4)]), ([2, 2, 2], [(2, 2), (1, 2), (2, 3)]), ([1, 9], [(2, 8)]), ([-5, 0, 5], [(-5, 5), (-4, 4), (-9, -5)]))
inputs('b13-05', _find, ([], 1), ([5], 5), ([5], 4), ([3, 3, 3], 3), ([1, 2, 3], 3), ([1, 2, 1], 1), ([0, -1], -1))
inputs('b13-06', lst((1, 8), (-9, 180)), '150', '10 9', '5 5 5', '1 2 3', '3 2 1', '-1 0 -5')
inputs('b13-12', lambda r: ' '.join(word(r, 'abc', 1, 4) for _ in range(r.randint(1, 7))), 'xin', 'cc aa bb', 'dai hon ca', 'mot hai ba bon nam', 'a bb ccc')
inputs('b13-13', arr((1, 9), (-9, 20)), ([5],), ([4, 1],), ([1, 2, 3, 4],), ([10, 9, 2],), ([3, 3, 3, 3],), ([-5, -1, -3],), ([1, 2],))
inputs('b13-14', arr((0, 8), (-3, 9)), ([],), ([5],), ([1, 2, 3],), ([2, 2, 2],), ([5, 4, 3, 2, 1],), ([2, 1, 2, 1],), ([3, 1, 2],))
inputs('b13-19', _teams, '1\nSao 0 0', '2\nNui 5 -2\nGio 5 3', '3\nLan 4 1\nAn 4 1\nHoa 4 1', '2\nA 9 5\nB 10 -5', '3\nMua 6 10\nNang 6 9\nMay 6 -1')
inputs('b13-20', _bound, ([], 5), ([3], 3), ([3], 2), ([3], 4), ([2, 2, 2], 2), ([1, 3, 5], 9), ([1, 3, 5], 0), ([1, 3, 5], 4), ([1, 1, 2, 2, 2, 3], 2), ([-5, -3, 0], -4))
inputs('b13-21', lambda r: ([r.randint(1, 9) for _ in range(r.randint(0, 7))], [r.randint(1, 9) for _ in range(r.randint(0, 7))]), ([], [1, 2]), ([1, 2], []), ([], []), ([5], [5]), ([5], [4]), ([3, 1], [1, 2, 3]), ([2, 2], [3]), ([10, 9, 8], [7, 8, 9]), ([1, 5, 5], [5, 1, 4]))
inputs('b13-22', _rotated, ([5],), ([1, 2],), ([2, 1],), ([1, 2, 3],), ([2, 3, 1],), ([3, 1, 2],), ([1, 2, 3, 4, 5, 6],), ([-1, 5, -8, -3],))
inputs('b13-32', lst((1, 8), (-6, 6)), '5', '-3 3', '3 -3', '0 -1 1', '-7 -2 -5', '4 -4 4 -1')
inputs('b13-35', lambda r: ([word(r, 'abc', 1, 3) for _ in range(r.randint(0, 6))],), ([],), (['a'],), (['ba', 'aa', 'ca'],), (['ab', 'ba'],), (['xa', 'a', 'xb', 'b'],), (['ga', 'ga'],))
inputs('b13-36', lst((1, 8), (-4, 9)), '5', '1 2 3', '2 2 2', '4 3 2 1', '1 3 2', '2 1 2 1', '0 -1 -2')
inputs('b13-37', lambda r: (increasing(r, -4, 9, 6), increasing(r, -4, 9, 6)), ([], []), ([1, 2], []), ([], [3]), ([1, 2], [3, 4]), ([3, 4], [1, 2]), ([2, 2], [2]), ([5], [1, 9]), ([-3, 0], [-5, -1, 7]))
inputs('b13-38', lambda r: ([r.choice([0, 100, 1, 99, 50, 7, 7]) for _ in range(r.randint(0, 9))],), ([],), ([0],), ([100],), ([100, 0, 50, 0, 100],), ([1, 2, 3],), ([3, 2, 1],), ([7, 7, 7],))
inputs('b13-39', lambda r: (r.sample(range(-10, 25), r.randint(2, 9)),), ([5, 1],), ([1, 5],), ([10, 1, 4, 20],), ([-3, -1, 4, 6],), ([9, 3, 6],), ([1, 100, 2, 50],))
inputs('b13-42', _bound, ([], 5), ([3], 3), ([3], 2), ([3], 4), ([2, 2, 2], 2), ([1, 3, 5], 5), ([1, 3, 5], 0), ([1, 3, 5], 4), ([1, 1, 2, 2, 2, 3], 1), ([-5, -3, 0], -4))
inputs('b13-43', _versions, ([],), (['1'],), (['1.10', '1.9'],), (['1.2.0', '1.2'],), (['1.2', '1.2.0'],), (['1.2.1', '1.2'],), (['2', '1.9.9', '1.10'],), (['0', '0.0', '0.0.1'],), (['1.0.1', '1.1'],), (['10', '9'],))
inputs('b13-44', _new_alphabet, ([], 'ab'), (['a'], 'a'), (['a', 'b'], 'ba'), (['ab', 'a'], 'ab'), (['ab', 'a'], 'ba'), (['aa', 'ab', 'aa'], 'ba'), (['cb', 'ca', 'b'], 'cba'))
inputs('b13-45', arr((0, 8), (-4, 9)), ([],), ([5],), ([7, 7, 7],), ([1, 2, 3],), ([3, 2, 1],), ([-5, 0, -5, 100],))
inputs('b13-46', _segments, ([],), ([[1, 2]],), ([[1, 2], [2, 3]],), ([[1, 2], [3, 4]],), ([[5, 6], [1, 2]],), ([[1, 10], [2, 3], [4, 5]],), ([[1, 10], [2, 3], [9, 12]],), ([[3, 3], [3, 3]],), ([[1, 4], [1, 2]],), ([[-5, -1], [-1, 0]],))
inputs('b13-47', arr((0, 9), (-2, 4)), ([],), ([5],), ([3, 1, 2],), ([2, 2, 1, 1],), ([5, 5, 5],), ([1, 9, 9],), ([-1, -1, -2, -2, 0],))
inputs('b13-48', lambda r: ([r.randint(-6, 9) for _ in range(r.randint(0, 9))], r.randint(-10, 16)), ([], 5), ([1], 5), ([2, 3], 5), ([2, 3], 4), ([3, 3, 3], 6), ([-5, -3, 2], -1), ([4, 1, 3, 2], 100), ([4, 1, 3, 2], 0), ([9, 1, 5], 10))
