from inputs_registry import inputs, lst, no_tie, numbers, one_of, row, word

NAMES = ['An', 'Binh', 'Chi', 'Dung', 'an']


def _lines(r, values):
    """Các số viết trên nhiều dòng, xuống dòng ở chỗ bất kì."""
    return ''.join(str(x) + ('' if i == len(values) - 1 else r.choice('  \n')) for i, x in enumerate(values))


def _loose(value):
    def generate(r):
        a = [r.randint(*value) for _ in range(r.randint(1, 9))]
        return f'{len(a)}\n{_lines(r, a)}'
    return generate


def _best_days(r):
    a = [r.randint(-9, 12) for _ in range(r.randint(1, 9))]
    return f'{len(a)} {r.randint(1, len(a))}\n{_lines(r, a)}'


def _with_limit(limit, value, size=8):
    """Dòng đầu là n và một số nữa, dòng sau là n số."""
    def generate(r):
        a = [r.randint(*value) for _ in range(r.randint(1, size))]
        return f"{len(a)} {r.randint(*limit)}\n{' '.join(map(str, a))}"
    return generate


def _robot(r):
    n, m = r.randint(1, 4), r.randint(1, 4)
    a = [[r.choice('...#') for _ in range(m)] for _ in range(n)]
    a[r.randrange(n)][r.randrange(m)] = 'S'
    return f'{n} {m}\n' + '\n'.join(map(''.join, a)) + '\n' + word(r, 'UDLR', 1, 9)


def _maze(r):
    n, m = r.choice([(1, 2), (2, 1), (2, 3), (3, 3), (3, 4), (4, 4), (5, 3)])
    a = [[r.choice('...#') for _ in range(m)] for _ in range(n)]
    start, end = r.sample([(i, j) for i in range(n) for j in range(m)], 2)
    a[start[0]][start[1]], a[end[0]][end[1]] = 'S', 'E'
    return f'{n} {m}\n' + '\n'.join(map(''.join, a))


def _one_best_route(r):
    """Bản đồ xã có đúng một đường ngắn nhất từ s đến t, hoặc không có đường nào."""
    while True:
        n = r.randint(1, 7)
        roads = [(*r.sample(range(1, n + 1), 2), r.randint(1, 15)) for _ in range(r.randint(0, 9))] if n > 1 else []
        s, t = r.randint(1, n), r.randint(1, n)
        best = {s: (0, 1)}
        for _ in range(n):
            new = {s: (0, 1)}
            for v in range(1, n + 1):
                if v != s:
                    ways = [(best[a][0] + w, best[a][1]) for x, y, w in roads for a, b in ((x, y), (y, x)) if b == v and a in best]
                    if ways:
                        short = min(d for d, _ in ways)
                        new[v] = short, sum(c for d, c in ways if d == short)
            best = new
        if t not in best or best[t][1] == 1:
            return f'{n} {len(roads)} {s} {t}' + ''.join(f'\n{u} {v} {w}' for u, v, w in roads)


def _text(r):
    return ''.join(word(r, 'aAbB', 1, 3) + r.choice([' ', '  ', '\n']) for _ in range(r.randint(0, 7))) + '\n'


def _queries(r):
    n, q = r.randint(1, 8), r.randint(1, 4)
    spans = [sorted((r.randint(1, n), r.randint(1, n))) for _ in range(q)]
    return f"{n} {q}\n{' '.join(str(r.randint(-9, 12)) for _ in range(n))}\n" + '\n'.join(f'{a} {b}' for a, b in spans)


def _intervals(low):
    """low = 1: đầu trái nhỏ hơn hẳn đầu phải."""
    def generate(r):
        rows = [sorted(r.sample(range(-4, 16), 2)) if low or r.random() < .8 else [r.randint(-4, 15)] * 2 for _ in range(r.randint(1, 6))]
        return f'{len(rows)}\n' + '\n'.join(f'{a} {b}' for a, b in rows)
    return generate


def _trees(r):
    a = [r.randint(0, 15) for _ in range(r.randint(1, 7))]
    return f"{len(a)} {r.randint(0, sum(a))}\n{' '.join(map(str, a))}"


def _scores(r):
    n = r.randint(1, 8)
    return f'{n} {r.randint(1, 4)}\n' + '\n'.join(f'{r.choice(NAMES)} {r.randint(-5, 12)}' for _ in range(n))


def _states(r):
    n = r.randint(1, 8)
    return f'{n}\n' + '\n'.join(f"{r.choice(['TB1', 'TB2', 'TB9', 'TB10', 'tb1'])} {r.randint(-5, 12)}" for _ in range(n))


def _bill(r):
    goods = r.sample(['But', 'Vo', 'Thuoc', 'Bang', 'Sach', 'Bi'], r.randint(1, 5))
    return f'{len(goods)}\n' + '\n'.join(f'{x},{r.randint(1, 6)},{r.choice([0, 1, 2, 3, 6, 10, 12])}' for x in goods)


def _marks(r):
    a = [r.choice([0, 1, 50, 60, 99, 100, r.randint(0, 100)]) for _ in range(r.randint(1, 7))]
    return f"{len(a)} {r.choice(a + [0, 50, 100])}\n{_lines(r, a)}"


def _average(data):
    d = numbers(data)
    return sum(d[2:]) / d[0]


def _sentences(r):
    return ([''.join(word(r, 'abA', 1, 2) + r.choice([' ', ', ', '.', '!', '?', ';', ':', ' ']) for _ in range(r.randint(0, 5))) for _ in range(r.randint(0, 3))],)


def _primes(r):
    q = r.randint(1, 3)
    return f'{q}\n' + '\n'.join('{} {}'.format(*sorted((r.randint(1, 60), r.randint(1, 60)))) for _ in range(q))


def _changes(r):
    n, q = r.randint(1, 7), r.randint(1, 4)
    rows = [(*sorted((r.randint(1, n), r.randint(1, n))), r.randint(-6, 9)) for _ in range(q)]
    return f"{n} {q}\n{' '.join(str(r.randint(-9, 12)) for _ in range(n))}\n" + '\n'.join('{} {} {}'.format(*x) for x in rows)


def _budgets(r):
    n, q = r.randint(1, 6), r.randint(1, 4)
    return f"{n} {q}\n{' '.join(str(r.randint(1, 12)) for _ in range(n))}\n" + '\n'.join(str(r.randint(0, 45)) for _ in range(q))

inputs('u23-n6-c1', one_of(row((1, 60), (1, 60)), row((1, 10 ** 18), (1, 10 ** 18))), '1 1', '4 12', '12 4', '1000000000000000000 999999999999999998')
inputs('u23-n6-c2', _best_days, '4 1\n3 9 2 5', '6 3\n9 9 9 1 1 1', '6 3\n1 1 1 9 9 9', '4 2\n-5 -1 -9 -3', '3 2\n10 9 100', '5 2\n1 2\n3\n9 5')
inputs('u23-n6-c3', _robot, '1 1\nS\nUDLR', '2 3\nS#.\n...\nRDRRU', '3 3\n...\n.S.\n...\nUDLR', '1 5\nS....\nRRRRRRL', '4 2\n..\n..\n..\nS.\nUUUURD')
inputs('u23-n5-boss', _one_best_route, '2 1 2 1\n1 2 7', '4 0 1 4', '3 3 1 3\n1 2 10\n2 3 9\n1 3 20', '11 2 10 9\n10 11 1\n9 11 2', '5 6 5 1\n1 2 4\n2 3 1\n3 5 1\n1 4 9\n4 5 9\n2 5 7', '4 3 2 2\n1 2 3\n2 3 4\n3 4 5')
inputs('b23-05', row((-99, 99), (-99, 99)), '0 0', '-4 6', '5 5', '1000000000000 1')
inputs('b23-06', lst((1, 7), (-9, 12), head=False), '0', '-1 1', '5 5 5', '10 -9 100')
inputs('b23-12', _loose((-9, 12)), '2\n1 2', '3\n1 2 3', '3\n-5 -5 1', '4\n0 0 0 1', '5\n10 9\n100\n8 7')
inputs('b23-13', _text, 'a', 'A a', 'an\nAn\nAN\nba', 'a\n\nb', 'ab a b')
inputs('b23-14', _queries, '1 1\n5\n1 1', '3 3\n1 2 3\n1 3\n1 1\n3 3', '4 1\n-1 -2 3 4\n2 3', '3 1\n0 0 0\n1 3')
inputs('b23-19', _intervals(0), '1\n3 7', '2\n1 2\n2 3', '2\n1 2\n3 4', '3\n1 10\n2 3\n4 5', '2\n5 5\n5 5', '3\n100 200\n9 12\n10 11', '4\n1 4\n2 3\n3 9\n11 12')
inputs('b23-20', _trees, '1 5\n5', '1 1\n5', '3 0\n0 0 0', '3 2\n5 5 5', '3 6\n1 2 3', '3 1\n9 100 10')
inputs('b23-21', _with_limit((-6, 24), (-6, 12)), '2 5\n2 3', '2 4\n2 3', '3 100\n1 2 3', '4 4\n2 2 2 2', '4 19\n10 9 100 8', '4 -3\n-1 -2 -3 5')
inputs('b23-22', _scores, '1 1\nAn 5', '3 2\nB 5\nA 5\nC 5', '3 3\nAn -5\nBinh 0\nChi -1', '4 1\nAn 5\nBinh 9\nAn 5\nBinh 0', '3 3\nA 9\nB 10\nC 100', '2 2\nan 3\nAn 3')
inputs('b23-32', _loose((-15, 40)), '1\n-5', '3\n5 5 5', '4\n1\n2\n3\n4', '3\n9 10 100', '3\n0 -1 -2')
inputs('b23-35', _bill, '1\nBut,2,5', '2\nVo,1,6\nBut,2,3', '3\nA,2,9\nB,1,10\nC,1,100', '2\nB,3,0\nA,2,0', '3\nMay,2,60\nBut,1,100\nVo,100,1')
inputs('b23-36', no_tie(_marks, _average, 2), '1 100\n100', '3 50\n50 49 51', '3 0\n0 0 1', '3 5\n1 2\n2', '3 9\n9 10 100')
inputs('b23-37', _states, '2\nA 1\nA 1', '3\nB 1\nA 2\nB 0', '3\nTB9 2\nTB10 1\nTB1 3', '2\na 1\nB 2', '4\nA 9\nB 1\nA 3\nB 2')
inputs('b23-38', _sentences, ([],), (['a'],), (['A a, a.'],), (['b a'],), (['a,b'],), (['xin chao', 'xin'],), (['...', 'a'],), (['a:b;c?d!b'],))
inputs('b23-39', _primes, '1\n1 1', '1\n2 3', '1\n4 4', '1\n9 25', '2\n99991 100000\n99992 100000', '1\n1 100000')
inputs('b23-42', _intervals(1), '1\n3 7', '2\n1 3\n5 6', '3\n1 10\n2 3\n4 5', '2\n1 5\n1 5', '1\n-1000000000 1000000000', '3\n5 9\n1 3\n2 6', '3\n100 200\n9 12\n10 11')
inputs('b23-43', _changes, '1 1\n5\n1 1 3', '3 1\n5 1 1\n1 1 -10', '3 2\n1 2 3\n1 2 5\n3 3 -1', '4 1\n-5 -6 -7 -8\n4 4 1', '3 1\n7 3 7\n2 2 4', '3 1\n9 100 10\n3 3 1')
inputs('b23-44', _budgets, '1 2\n5\n5\n4', '3 2\n1 2 3\n6\n0', '3 2\n10 9 1\n10\n19', '4 2\n2 2 2 2\n5\n1000000000000')
inputs('b23-45', _with_limit((1, 30), (1, 12)), '1 5\n5', '1 6\n5', '4 7\n1 1 1 7', '4 7\n7 1 1 1', '5 10\n1 9 2 8 3', '4 100\n9 10 80 20')
inputs('b23-46', _maze, '1 2\nSE', '3 1\nE\n.\nS', '1 3\nS#E', '3 3\nS#E\n.#.\n...', '3 5\n...#E\n.#.#.\nS#...', '2 2\nE.\n.S')
inputs('b23-47', lambda r: ([word(r, 'ab', 0, 3) for _ in range(r.randint(0, 7))],), (['a'],), (['ab', 'ba', 'ab'],), (['abc', 'ab'],), (['aab', 'abb'],), (['c', 'b', 'a'],), (['tan', 'ant', 'nat', 'tann'],))
inputs('b23-48', _with_limit((0, 9), (-6, 9)), '1 0\n5', '3 0\n5 5 5', '2 3\n4 1', '4 1\n1 1 2 2', '3 5\n-5 0 5', '3 1\n10 9 100')
