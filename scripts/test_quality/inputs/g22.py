from inputs_registry import inputs, word


def _numbers(size, value):
    return lambda r: ([r.randint(*value) for _ in range(r.randint(*size))],)


def _window(value):
    def generate(r):
        a = [r.randint(*value) for _ in range(r.randint(1, 10))]
        return a, r.randint(1, len(a))
    return generate


def _span(r, low, high):
    left = r.randint(low, high)
    return left, r.randint(left, high)


def _array(change, question, value, size=9):
    """Mảng ban đầu và các lệnh gán một ô, hỏi một đoạn (đánh số từ 0)."""
    def generate(r):
        a = [r.randint(*value) for _ in range(r.randint(1, size))]
        n = len(a)
        return a, [(change, r.randrange(n), r.randint(*value)) if r.random() < .45 else (question, *_span(r, 0, n - 1)) for _ in range(r.randint(0, 7))]
    return generate


def _static(value):
    """Mảng không đổi và các đoạn cần hỏi."""
    def generate(r):
        a = [r.randint(*value) for _ in range(r.randint(1, 17))]
        return a, [_span(r, 0, len(a) - 1) for _ in range(r.randint(0, 5))]
    return generate


def _edges(r, low, high, most):
    n = r.randint(low, high)
    pairs = [(u, v) for u in range(n) for v in range(n) if u != v]
    return n, [r.choice(pairs) for _ in range(r.randint(0, most))] if pairs else []


def _groups(join, question, both):
    """Lệnh nối hai nhóm và lệnh hỏi một hoặc hai đỉnh."""
    def generate(r):
        n = r.randint(1, 8)
        any_one = lambda: r.randrange(n)
        return n, [(join, any_one(), any_one()) if r.random() < .55 else (question, any_one(), any_one()) if both else (question, any_one()) for _ in range(r.randint(0, 10))]
    return generate


def _days(r):
    n = r.randint(1, 10)
    return n, [('+', r.randint(1, n), r.randint(1, 9)) if r.random() < .5 else ('?', *_span(r, 1, n)) for _ in range(r.randint(0, 9))]


def _spans(r):
    n = r.randint(1, 10)
    return n, [('+', *_span(r, 1, n), r.randint(-6, 9)) if r.random() < .5 else ('?', r.randint(1, n)) for _ in range(r.randint(0, 9))]


def _bag(r):
    m, inside, orders = r.randint(1, 12), [], []
    for _ in range(r.randint(0, 12)):
        kind = r.random()
        if inside and kind < .2:
            orders.append(('-', inside.pop(r.randrange(len(inside)))))
        elif inside and kind < .6:
            orders.append(('?', r.randint(1, len(inside))))
        else:
            inside.append(r.randint(1, m))
            orders.append(('+', inside[-1]))
    return m, orders


def _words(r, low, high):
    return [word(r, 'ab', 1, 4) for _ in range(r.randint(low, high))]


def _breaks(r):
    n, edges = _edges(r, 2, 7, 8)
    return n, edges, r.sample(range(len(edges)), r.randint(0, len(edges)))


def _cables(r):
    n, edges = _edges(r, 1, 7, 10)
    return n, [(u, v, r.randint(1, 12)) for u, v in edges]


def _dictionary(*kinds):
    return lambda r: ([(r.choice(kinds), word(r, 'ab', 1, r.choice([1, 2, 3]))) for _ in range(r.randint(0, 9))],)

inputs('u22-n6-c1', _numbers((0, 10), (15, 35)), ([25],), ([30, 29, 28],), ([20, 21, 22],), ([25, 25, 25],), ([30, 20, 21, 22, 31],), ([9, 10, 8],), ([-5, -2, -9, 0],))
inputs('u22-n6-c2', _cables, (2, []), (3, [(2, 1, 4), (1, 0, 4), (2, 0, 4)]), (3, [(0, 1, 10), (1, 2, 9), (0, 2, 2)]), (5, [(0, 1, 1), (1, 2, 1), (2, 0, 1), (3, 4, 1)]), (4, [(0, 1, 1), (1, 2, 2), (2, 0, 3), (2, 3, 9)]), (4, [(3, 2, 5), (2, 1, 5), (1, 0, 5)]))
inputs('u22-n6-c3', _days, (1, [('?', 1, 1)]), (4, [('+', 2, 3), ('+', 2, 4), ('?', 2, 2)]), (8, [('+', 1, 1), ('+', 8, 2), ('?', 1, 8), ('?', 2, 7)]), (3, []), (5, [('?', 1, 5), ('+', 3, 6), ('?', 1, 2), ('?', 3, 3), ('?', 4, 5)]))
inputs('u22-n5-boss', _array('S', 'N', (0, 20)), ([5], [('S', 0, 7), ('N', 0, 0)]), ([1, 2, 3], [('S', 0, 9), ('N', 0, 2)]), ([4, 4, 4], [('S', 1, 4), ('N', 0, 2)]), ([3, 7, 6, 5, 4, 8], [('N', 1, 4), ('N', 1, 2), ('N', 0, 5), ('N', 5, 5)]), ([10, 9, 11], [('N', 0, 2)]), ([2, 4, 6], [('S', 2, 1), ('S', 2, 9), ('N', 0, 2), ('N', 2, 2)]))
inputs('b22-05', _numbers((0, 10), (0, 12)), ([5],), ([3, 2, 1],), ([2, 2],), ([10, 9],), ([4, 7, 7, 5, 3],), ([-3, 0, -5],))
inputs('b22-06', lambda r: _edges(r, 1, 7, 6), (1, []), (5, [(0, 1), (2, 3), (3, 4), (4, 2)]), (4, [(3, 2), (2, 1), (1, 0), (0, 3)]), (6, [(0, 1), (2, 3), (4, 5), (1, 2), (3, 4)]), (4, [(0, 1), (0, 2), (0, 3)]))
inputs('b22-12', _window((-9, 12)), ([5], 1), ([1, 2, 3], 3), ([5, 4, 3, 2], 2), ([9, 1, 1, 1, 8], 3), ([9, 10, 8], 2), ([1, 2, 3, 4], 2))
inputs('b22-13', _groups('G', 'H', False), (1, [('H', 0)]), (3, [('G', 0, 0), ('H', 0)]), (4, [('G', 0, 1), ('G', 2, 3), ('G', 1, 2), ('H', 3), ('H', 0)]), (5, [('G', 4, 3), ('G', 3, 2), ('G', 2, 4), ('H', 4), ('H', 0)]), (3, []))
inputs('b22-14', lambda r: (_words(r, 0, 7), _words(r, 0, 4)), (['an'], []), (['an', 'an'], ['an']), (['an'], ['anh']), (['ban', 'an'], ['an']), (['An', 'an'], ['a', 'A']))
inputs('b22-19', _numbers((0, 10), (0, 9)), ([5],), ([2, 2, 2],), ([1, 2, 3, 4],), ([4, 3, 2, 1],), ([5, 0, 5],), ([3, 5, 5, 3],), ([9, 10],))
inputs('b22-20', _numbers((0, 10), (-6, 12)), ([],), ([2, 1],), ([2, 2, 2],), ([2, 1, 2, 1],), ([10, 9, 100, 8],), ([-1, -5, -3],))
inputs('b22-21', _array('S', 'M', (-9, 12)), ([9, 1, 2], [('S', 0, 0), ('M', 0, 2)]), ([3, 7, 6, 5, 4, 8], [('M', 1, 4), ('M', 2, 4), ('M', 0, 5), ('M', 5, 5)]), ([1, 2, 3], [('S', 1, 9), ('S', 1, 0), ('M', 0, 2), ('M', 1, 1)]), ([9, 10], [('M', 0, 1)]), ([-7, -3, -8, -1], [('M', 0, 2), ('M', 2, 2)]))
inputs('b22-22', _dictionary('A', 'T', 'D'), ([],), ([('T', 'an'), ('D', 'a')],), ([('A', 'an'), ('D', 'an'), ('D', 'anh')],), ([('T', 'an'), ('A', 'an'), ('T', 'an')],), ([('A', 'an'), ('A', 'an'), ('T', 'an'), ('T', 'n')],), ([('A', 'An'), ('T', 'an'), ('D', 'a')],))
inputs('b22-32', _groups('G', '?', True), (1, [('?', 0, 0)]), (4, [('G', 0, 1), ('G', 2, 3), ('?', 0, 2), ('G', 1, 2), ('?', 0, 3)]), (3, [('G', 0, 1), ('G', 1, 0), ('?', 1, 0), ('?', 2, 0)]), (5, [('G', 4, 3), ('G', 3, 2), ('G', 2, 1), ('G', 1, 0), ('?', 4, 0)]), (3, []))
inputs('b22-35', _numbers((0, 9), (-6, 12)), ([5],), ([1, 2, 3, 4],), ([3, 1, 2],), ([-5, -2, -9],), ([2, 5, 5, 1],), ([9, 10, 8],))
inputs('b22-36', _spans, (1, [('+', 1, 1, 5), ('?', 1)]), (5, [('+', 2, 4, 3), ('?', 1), ('?', 2), ('?', 4), ('?', 5)]), (5, [('+', 1, 5, 2), ('?', 1), ('?', 5)]), (4, [('+', 1, 3, 5), ('+', 2, 4, -5), ('?', 1), ('?', 2), ('?', 4)]), (3, [('+', 3, 3, 7), ('?', 2), ('?', 3)]))
inputs('b22-37', _array('S', 'X', (0, 15)), ([7, 7], [('X', 0, 1)]), ([1, 2, 4, 8, 16], [('X', 0, 4), ('X', 1, 3), ('X', 0, 2), ('X', 2, 4)]), ([0, 0, 0], [('X', 0, 2)]), ([1, 2, 3], [('S', 2, 3), ('X', 2, 2), ('S', 2, 0), ('X', 0, 2)]))
inputs('b22-38', _static((-9, 12)), ([4, 9], [(0, 1), (1, 1)]), ([1, 2, 3, 4, 5, 6, 7, 8], [(0, 7), (0, 6), (1, 7), (3, 5)]), ([8, 7, 6, 5, 4, 3, 2, 1, 0], [(0, 8), (0, 4), (2, 4)]), ([2, 2, 2], [(0, 1), (0, 2)]), ([10, 9, 11], [(0, 2)]))
inputs('b22-39', _window((-9, 12)), ([5], 1), ([1, 2, 3], 3), ([9, 7, 5, 1], 2), ([1, 9, 1, 1, 1], 3), ([5, -4, 5, 5, 5], 3), ([9, 10, 8], 2))
inputs('b22-42', _breaks, (1, [], []), (2, [(0, 1)], [0]), (2, [(0, 1), (0, 1)], [0, 1]), (3, [(0, 1), (1, 2), (2, 0)], [0, 1, 2]), (5, [(0, 1), (1, 2), (3, 4)], [2, 0]), (4, [(0, 1), (1, 2), (2, 3)], []))
inputs('b22-43', lambda r: _edges(r, 1, 7, 9), (1, []), (2, [(0, 1), (1, 0)]), (5, [(0, 1), (1, 2), (2, 3), (3, 4), (4, 0)]), (6, [(0, 1), (2, 3), (3, 4), (4, 2), (0, 2), (0, 5)]), (4, [(0, 1), (2, 3), (0, 2), (1, 3), (0, 3)]), (3, [(0, 1), (1, 2), (2, 0), (0, 1)]))
inputs('b22-44', _numbers((0, 10), (-6, 12)), ([5],), ([1, 2, 3],), ([3, 2, 1],), ([2, 1, 2, 1],), ([-1, -2, 1000000000000000],), ([10, 9, 100, 8],))
inputs('b22-45', _bag, (1, [('+', 1), ('+', 1), ('-', 1), ('?', 1)]), (5, [('+', 5), ('+', 1), ('?', 1), ('?', 2)]), (7, [('+', 7), ('+', 7), ('+', 3), ('?', 2), ('?', 3), ('-', 7), ('?', 2)]), (6, [('+', 4), ('-', 4), ('+', 6), ('?', 1)]), (8, [('+', 8), ('+', 2), ('+', 5), ('?', 3), ('?', 2), ('?', 1)]))
inputs('b22-46', _static((1, 60)), ([4, 6, 9], [(0, 1), (1, 2), (0, 2)]), ([5, 5, 5], [(0, 2), (1, 1)]), ([8, 4, 2, 6, 2, 4, 8, 16], [(0, 7), (0, 2), (5, 7), (4, 7)]), ([1, 100], [(0, 1), (1, 1)]), ([12, 18, 24, 36, 48, 60, 72, 84, 90], [(0, 8), (4, 8), (1, 7)]))
inputs('b22-47', lambda r: (_words(r, 0, 8), _words(r, 0, 3), r.randint(0, 4)), ([], ['a'], 3), (['an'], [], 3), (['an', 'an'], ['a'], 5), (['an', 'anh', 'a'], ['a'], 2), (['anh'], ['anhem'], 2), (['xanh', 'an'], ['an'], 2), (['ba', 'ban', 'bang', 'bao'], ['ban', 'ba'], 3))
inputs('b22-48', _dictionary('A', 'A', 'X', 'D'), ([],), ([('X', 'an'), ('A', 'an'), ('D', 'a')],), ([('A', 'an'), ('X', 'anh'), ('D', 'an')],), ([('A', 'an'), ('A', 'an'), ('X', 'an'), ('D', 'an')],), ([('A', 'an'), ('X', 'an'), ('X', 'an'), ('A', 'an'), ('D', 'an')],), ([('A', 'ban'), ('D', 'an'), ('D', 'banh')],))
