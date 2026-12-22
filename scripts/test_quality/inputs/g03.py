from inputs_registry import args, col, dec, inputs, no_tie, numbers, one_of, pick, row


def _calc(r):
    while True:
        a, op, b = r.randint(-60, 60), r.choice('+-*/'), r.choice([0, r.randint(-12, 12)])
        if op != '/' or b == 0 or a * 200 % b == 0 and (a * 200 // b) % 2 == 0 or a * 200 % b:
            return f'{a}\n{op}\n{b}'


def _day(r):
    year = r.choice([r.randint(1890, 2110), r.randint(5, 21) * 100, r.randint(480, 520) * 4])
    leap = year % 400 == 0 or year % 4 == 0 and year % 100 != 0
    month = r.choice([2, r.randint(1, 12)])
    last = [31, 28 + leap, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
    return f'{r.choice([last, last, 28, r.randint(1, last)])} {month} {year}'


def _queen(r):
    while True:
        h, c = r.randint(1, 8), r.randint(1, 8)
        dh, dc = r.choice([(0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1), (1, 2), (-2, 1)])
        # Hai quân kia cùng nằm trên một đường đi của hậu, thỉnh thoảng lệch ra ngoài
        cells = [(h, c), *((h + k * dh, c + k * dc) for k in r.sample(range(-3, 8), 2))]
        if r.random() < .3:
            cells[r.choice([1, 2])] = r.randint(1, 8), r.randint(1, 8)
        if len(set(cells)) == 3 and all(1 <= x <= 8 for cell in cells for x in cell):
            return '\n'.join(f'{x} {y}' for x, y in cells)


def _bishop(r):
    h1, c1, d = r.randint(1, 8), r.randint(1, 8), r.randint(-7, 7)
    e = r.choice([d, -d, r.randint(-7, 7)])
    h2, c2 = h1 + d, c1 + e
    return f'{h1} {c1}\n{h2} {c2}' if 1 <= h2 <= 8 and 1 <= c2 <= 8 else f'{h1} {c1}\n{r.randint(1, 8)} {r.randint(1, 8)}'


def _triangle(r):
    while True:
        s = sorted(r.randint(1, 25) for _ in range(3))
        if r.random() < .2:
            s = [x * r.randint(1, 4) for x in r.choice([[3, 4, 5], [5, 12, 13], [8, 15, 17]])]
            s = sorted(s)
        if s[0] + s[1] > s[2]:
            r.shuffle(s)
            return ' '.join(map(str, s))


def _isosceles(r):
    a, b = r.randint(1, 20), r.randint(1, 20)
    s = r.choice([[a, a, b], [a, b, a], [b, a, a], [a, a, a]])
    return ' '.join(map(str, s)) if 2 * a > b else _triangle(r)


def _box(r):
    x1, y1 = r.randint(-5, 3), r.randint(-5, 3)
    x2, y2 = x1 + r.randint(1, 7), y1 + r.randint(1, 7)
    return r.randint(x1 - 2, x2 + 2), r.randint(y1 - 2, y2 + 2), x1, y1, x2, y2


inputs('u3-n6-c1', col((-50, 50)), '-4', '1')
inputs('u3-n6-c2', col((0, 90)), '0', '7')
inputs('u3-n6-c3', col((1, 9), (1, 9), (1, 9)), '2\n3\n10', '1\n1\n2', '2\n4\n3')
inputs('u3-n5-boss', lambda r: (r.randint(0, 40) / 4,), (0,), (10,), (4.99,), (6.49,), (7.99,))
inputs('b3-05', lambda r: dec(r, 0, 10, 1), '0', '10')
inputs('b3-06', col((-50, 50), (-50, 50)), '0\n-3', '-7\n0')
inputs('b3-12', col((-9, 9)), '1', '-1')
inputs('b3-13', col((0, 30)), '0', '1', '6')
inputs('b3-14', lambda r: dec(r, 35, 41, 1), '36.1', '37.2', '36', '37.3', '37.9')
inputs('b3-19', col((1, 24)), '3', '7')
inputs('b3-20', _calc, '6\n-\n6', '-9\n*\n3', '0\n/\n5', '10\n/\n3', '-7\n/\n2')
inputs('b3-21', _isosceles, '3 5 4', '1 1 1')
inputs('b3-22', one_of(row((1, 12), (1890, 2110)), lambda r: f'2 {r.randint(4, 24) * 100}', lambda r: f'2 {r.randint(480, 520) * 4}'),
       '2 2023', '3 2026', '5 2026', '6 2026', '7 2026', '8 2026', '9 2026', '10 2026', '12 2026')
inputs('b3-28', _day, '31 12 2026', '28 2 2024', '28 2 2023', '28 2 2100', '28 2 2000', '29 2 2000')
inputs('b3-30', _queen, '1 1\n1 4\n1 8', '8 1\n4 1\n1 1', '1 1\n8 8\n4 4', '4 5\n6 3\n4 3')
inputs('b3-32', col((-200, 200)), '-1', '1')
inputs('b3-35', row((-60, 60), (1, 12)), '4 12', '9 1', '-7 2')
inputs('b3-36', lambda r: dec(r, -20, 130, 1), '-0.1', '0.1', '100.1')
inputs('b3-37', col((1, 12)), '1', '3', '5', '7', '8', '11', '12')
inputs('b3-38', lambda r: (r.choice([r.randint(0, 400) * 1000, r.randint(0, 400000)]),), (0,), (149999,), (300001,))
inputs('b3-39', row((-6, 6), (-6, 6)), '0 0', '5 -4', '0 -3', '6 0')
inputs('b3-42', col((-20, 200)), '1', '89', '91', '179', '181', '-30')
inputs('b3-43', _triangle, '5 3 4', '8 6 7', '5 9 6', '7 7 3')
inputs('b3-44', row((-4, 4), (-4, 4)), '0 7', '-5 0')
inputs('b3-45', col((1, 40)), '2')
inputs('b3-46', _bishop, '4 4\n7 4', '5 5\n4 4', '3 6\n4 7', '2 2\n4 5')
inputs('b3-47', row((1, 8), (1, 8)) and (lambda r: f'{r.randint(1, 8)} {r.randint(1, 8)}\n{r.randint(1, 8)} {r.randint(1, 8)}'),
       '5 5\n5 5', '1 2\n2 1', '1 1\n8 8', '2 3\n6 4')
inputs('b3-48', _box, (0, 0, 0, 0, 5, 5), (3, 5, 0, 0, 5, 5), (3, 0, 0, 0, 5, 5), (5, 2, 0, 0, 5, 5), (2, 6, 0, 0, 5, 5), (-1, 2, 0, 0, 5, 5), (5, 7, 0, 0, 5, 5), (1, 1, 0, 0, 2, 2))
