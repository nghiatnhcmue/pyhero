from inputs_registry import inputs, lst, word


def _arcs(r, low=0, weights=None):
    """Đồ thị có hướng không chu trình: mọi cạnh đi theo một thứ tự ngẫu nhiên của các đỉnh."""
    n = r.randint(low, 7)
    order = r.sample(range(n), n)
    every = [[order[i], order[j]] for i in range(n) for j in range(i + 1, n)]
    chosen = r.sample(every, r.randint(0, min(len(every), 9)))
    return n, [e + [r.randint(*weights)] for e in chosen] if weights else chosen


def _table(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    return f'{n} {m}\n' + '\n'.join(' '.join(str(r.randint(0, 12)) for _ in range(m)) for _ in range(n))


def _field(r):
    n, m = r.randint(1, 5), r.randint(1, 5)
    a = [[r.choice('.....#') for _ in range(m)] for _ in range(n)]
    if r.random() < .8:
        a[0][0] = a[-1][-1] = '.'
    return ([''.join(x) for x in a],)


def _groups(r):
    return [[[r.randint(0, 6), r.randint(1, 12)] for _ in range(r.randint(1, 3))] for _ in range(r.randint(0, 4))], r.randint(0, 12)


def _stock(r):
    return [[r.randint(1, 6), r.randint(1, 12), r.randint(0, 7)] for _ in range(r.randint(0, 4))], r.randint(0, 16)


def _tour(r):
    n = r.randint(1, 5)
    return ([[0 if i == j else r.randint(1, 20) for j in range(n)] for i in range(n)],)


def _numbers(size, value):
    return lambda r: ([r.randint(*value) for _ in range(r.randint(*size))],)


def _cuts(r):
    length = r.randint(2, 20)
    return length, r.sample(range(1, length), r.randint(0, min(6, length - 1)))


inputs('u21-n6-c1', lambda r: (word(r, 'ABC', 0, 9), word(r, 'ABC', 0, 9)), ('', ''), ('ABC', ''), ('A', 'A'), ('A', 'B'), ('ABC', 'CBA'), ('ABCBDAB', 'BDCABA'), ('AXBYC', 'ABC'), ('Aa', 'aA'))
inputs('u21-n6-c2', lambda r: (word(r, 'ABC', 0, 7), word(r, 'ABC', 0, 7)), ('', ''), ('A', 'A'), ('A', 'B'), ('ABC', 'ABCD'), ('XABC', 'ABC'), ('ABCDE', 'BCDEF'), ('A', 'a'), ('AAAA', 'BB'))
inputs('u21-n6-c3', lambda r: ([r.randint(1, 15) for _ in range(r.randint(0, 8))],), ([3, 3],), ([1, 2],), ([1, 1, 1],), ([3, 3, 2, 2, 2],), ([2, 9, 4, 4],))
inputs('u21-n5-boss', _tour, ([[0, 1, 1], [1, 0, 1], [1, 1, 0]],), ([[0, 9, 1], [1, 0, 9], [9, 1, 0]],), ([[0, 1, 2, 5], [1, 0, 1, 20], [2, 1, 0, 3], [20, 9, 3, 0]],), ([[0, 1, 5, 9], [9, 0, 1, 5], [5, 9, 0, 1], [1, 5, 9, 0]],))
inputs('b21-05', _table, '1 1\n5', '3 3\n1 1 9\n9 1 9\n9 1 1', '2 2\n1 9\n1 1', '2 2\n1 1\n9 1', '2 2\n0 0\n0 0', '2 2\n10 9\n100 1')
inputs('b21-06', lambda r: (word(r, 'abc', 0, 10),), ('aa',), ('ab',), ('abcba',), ('bbbab',), ('aabcdaa',), ('abcaa',))
inputs('b21-12', lambda r: ([r.randint(1, 9) for _ in range(r.randint(0, 8))], r.randint(0, 20)), ([], 0), ([], 5), ([3], 3), ([5], 3), ([2, 2, 2], 4), ([1, 1, 2], 2), ([1, 2, 3], 6), ([1, 2, 3], 7))
inputs('b21-13', _field, (['#'],), (['...'],), (['.', '.', '.'],), (['.#.'],), (['.#', '#.'],), (['....', '....', '....'],), (['..#', '...', '#..'],), (['.', '#', '.'],))
inputs('b21-14', _numbers((0, 10), (-5, 12)), ([5],), ([1, 2, 3, 4],), ([-3, 5, -2, 0],), ([1, 3, 2, 3, 4],), ([10, 9, 11],), ([2, 2, 3, 3],))
inputs('b21-19', _numbers((1, 7), (1, 12)), ([4, 4, 4, 4],), ([1, 1, 9],), ([9, 1, 1],), ([1, 9, 1, 9],), ([10, 9, 2],))
inputs('b21-20', lambda r: (word(r, 'abc', 1, 10),), ('a',), ('aa',), ('ab',), ('aaba',), ('abbac',), ('cabba',), ('aAa',))
inputs('b21-21', lambda r: (word(r, 'ABC', 0, 8), word(r, 'ABC', 0, 8)), ('', 'ABC'), ('A', 'A'), ('ABC', 'ABC'), ('BDCABA', 'ABCBDAB'), ('AA', 'AAA'), ('CAB', 'ABC'))
inputs('b21-22', lambda r: ([r.randint(1, 15) for _ in range(r.randint(2, 7))],), ([1, 1, 1, 1],), ([10, 1, 10, 1, 10],), ([5, 4, 3, 2, 1],), ([1, 2, 3, 4, 5],), ([3, 9, 2, 9, 3],))
inputs('b21-32', lambda r: ([r.randint(1, 20) for _ in range(r.randint(0, 9))], r.randint(0, 6)), ([5], 0), ([1, 5], 0), ([1, 5], 4), ([1, 5], 9), ([1, 4, 2, 6], 0), ([1, 4, 3, 6], 2), ([2, 2, 2], 0))
inputs('b21-35', lambda r: word(r, 'abc', 1, 9), 'a', 'ab', 'aab', 'leetcode', 'abcba', 'Aa', 'abab')
inputs('b21-36', _numbers((0, 9), (1, 15)), ([],), ([1, 5],), ([1, 5, 1, 5],), ([1, 4, 7, 1, 9],), ([3, 3, 3],), ([6, 1, 6, 4, 3, 1, 2],))
inputs('b21-37', _arcs, (0, []), (1, []), (2, [[1, 0]]), (4, [[0, 1], [1, 2], [2, 3], [0, 3]]), (4, [[0, 1], [0, 2], [0, 3]]), (4, [[0, 3], [1, 3], [2, 3]]), (4, [[3, 2], [2, 1], [1, 0]]))
inputs('b21-38', _groups, ([[[3, 5]]], 3), ([[[3, 5]]], 2), ([[[1, 5], [2, 9]]], 10), ([[[0, 4]]], 0), ([[[0, 4], [0, 5]]], 3), ([[[2, 3]], [[2, 4]], [[2, 5]]], 4), ([[[1, 1], [3, 9]], [[2, 2], [3, 9]]], 4))
inputs('b21-39', lambda r: (r.randint(0, 5), r.randint(0, 6), r.randint(0, 14)), (0, 5, 0), (0, 5, 3), (3, 0, 0), (3, 0, 1), (1, 5, 5), (1, 5, 6), (2, 3, 6), (2, 3, 7), (4, 3, 6))
inputs('b21-42', _stock, ([], 5), ([[2, 3, 0]], 5), ([[2, 3, 10]], 5), ([[2, 3, 1]], 5), ([[5, 9, 1]], 5), ([[2, 3, 2]], 0), ([[3, 5, 2], [2, 3, 3]], 8), ([[1, 1, 6]], 6), ([[1, 2, 5]], 9))
inputs('b21-43', _numbers((0, 9), (-4, 9)), ([5],), ([3, 2, 1],), ([1, 2, 3],), ([3, 4, 1, 2],), ([1, 5, 2, 6, 3],), ([-2, -1, -3],), ([10, 9, 11],))
inputs('b21-44', _numbers((0, 9), (-3, 6)), ([5],), ([1, 2, 3],), ([3, 2, 1],), ([1, 1, 2],), ([2, 1, 3],), ([-1, 0, -2, 1],), ([1, 2, 1, 2],))
inputs('b21-45', lst((1, 8), (0, 12)), '2\n1 9', '4\n3 9 1 2', '4\n1 2 3 4', '3\n7 7 7', '5\n1 2 10 9 1')
inputs('b21-46', _numbers((0, 10), (-3, 8)), ([],), ([1, 2],), ([2, 2, 2],), ([1, 2, 2, 1],), ([1, 5, 2, 6, 3, 1],), ([5, 1, 6, 2],), ([-3, 0, -5],), ([1, 9, 2, 3, 4, 1],))
inputs('b21-47', lambda r: _arcs(r, 1, (1, 15)), (1, []), (2, [[1, 0, 5]]), (3, [[0, 1, 2], [1, 2, 2], [0, 2, 9]]), (3, [[0, 1, 2], [1, 2, 2], [0, 2, 3]]), (4, [[0, 1, 5], [2, 3, 7]]), (2, [[0, 1, 3], [0, 1, 8]]), (5, [[0, 1, 1], [1, 2, 1], [3, 2, 9], [2, 4, 2]]))
inputs('b21-48', _cuts, (2, [1]), (10, [1, 2, 3]), (10, [9, 1]), (100, [10, 9]), (10, [5, 2, 8]))
