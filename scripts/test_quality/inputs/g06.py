from inputs_registry import arr, inputs, lst, no_tie, numbers, one_of


def line(low, high, least=1, most=8):
    return lst((least, most), (low, high), head=False)


def quarters(r, least=1, most=8):
    return ' '.join(f'{r.randint(0, 40) / 4:g}' for _ in range(r.randint(least, most)))


def _jury(d):
    a = sorted(numbers(d))[1:-1]
    return sum(a) / len(a)


def _votes(r):
    k = r.randint(1, 6)
    return f"{k}\n{' '.join(str(r.randint(1, k)) for _ in range(r.randint(1, 10)))}"


def _two_queues(r):
    one, two = (sorted(r.randint(140, 175) for _ in range(r.randint(1, 6))) for _ in range(2))
    return ' '.join(map(str, one)) + '\n' + ' '.join(map(str, two))


def _segment(r):
    a = [r.randint(-9, 9) for _ in range(r.randint(1, 8))]
    left = r.randint(1, len(a))
    return a, left, r.randint(left, len(a))


def _mountain(r):
    if r.random() < .3:
        return line(1, 6)(r)
    up = sorted(r.sample(range(-6, 9), r.randint(1, 4)))
    down = sorted(r.sample(range(-6, 9), r.randint(1, 4)), reverse=True)
    return ' '.join(map(str, up + down))


inputs('u6-n6-c1', line(-20, 20), '7', '-5 -2 -9', '0 0', '4 1 9')
inputs('u6-n6-c2', quarters, '8', '7 7 7', '0 10', '6 7 8 7')
inputs('u6-n6-c3', line(-9, 9), '5', '-4 -1 -7', '2 8 8 8', '9 1 2', '1 2 9')
inputs('u6-n5-boss', lambda r: ([r.randint(0, 40) / 4 for _ in range(r.randint(0, 8))],), ([],), ([8],), ([7.9, 7.99],), ([10, 9, 8],), ([8.0, 8.0],))
inputs('b6-05', line(-30, 30), '6', '1 2', '-3 0 -8')
inputs('b6-06', lambda r: ' '.join(r.sample(['cá', 'thịt', 'rau', 'đậu', 'muối', 'gạo'], r.randint(1, 6))), 'gạo', 'cá rau muối đậu', 'trứng trứng')
inputs('b6-12', lambda r: f'{quarters(r)}\n{r.randint(0, 40) / 4:g}', '5\n5', '1 2 3\n9', '6 7 8\n0', '7.5 7.25\n7.5')
inputs('b6-13', no_tie(line(0, 10, 3, 9), _jury, 2), '5 9 1', '7 7 7 7', '10 10 9 8 8', '1 9 5 5 6', '0 10 0 10 3')
inputs('b6-14', line(0, 60000), '0', '999', '1000', '1999 2000 2001')
inputs('b6-19', line(1, 9), '5', '9 7 4', '3 3 3', '1 2 3 4', '1 2')
inputs('b6-20', _votes, '1\n1 1', '3\n3 3 3', '2\n2', '4\n4 1')
inputs('b6-21', lambda r: f'{line(-9, 9)(r)}\n{r.randint(0, 20)}', '1 2 3\n0', '1 2 3\n3', '7\n5', '1 2 3\n7', '4 5 6\n2')
inputs('b6-22', _two_queues, '150\n140', '150 160\n150 160', '140 141\n150 151', '170 171\n150 151', '160\n150 155 165 170')
inputs('b6-32', line(-9, 20), '5', '1 2', '3 4 3', '-1 0 7')
inputs('b6-35', lambda r: ([r.randint(-9, 9) for _ in range(r.randint(0, 9))], r.randint(1, 5)), ([], 3), ([1, 2, 3, 4], 2), ([1, 2], 5), ([1, 2, 3], 1), ([1, 2, 3], 3))
inputs('b6-36', line(-9, 9), '1 3 5', '2 4', '7', '-3 -2 0 -1', '2 1 2 1')
inputs('b6-37', lambda r: ([r.randint(-2, 4) for _ in range(r.randint(0, 6))], [r.randint(-2, 4) for _ in range(r.randint(0, 6))]), ([], []), ([1, 2], []), ([], [3, 4]), ([1], [2, 3, 4]), ([1, 2, 3, 4], [5]))
inputs('b6-38', line(-2, 3), '0', '0 0 0', '1 2 3', '4 0', '0 -5 0 -6')
inputs('b6-39', line(-20, 20, 2), '5 5', '3 1', '-2 -5 4', '0 0 0', '1 2')
inputs('b6-42', _segment, ([7], 1, 1), ([1, 2, 3], 1, 3), ([1, 2, 3], 2, 2), ([1, 2, 3, 4], 3, 4), ([1, 2, 3, 4], 1, 2))
inputs('b6-43', arr((0, 9), (0, 2)), ([],), ([5],), ([4, 4, 4],), ([1, 2, 3],), ([0, 0, 1],), ([1, 2, 1, 2],))
inputs('b6-44', arr((0, 9), (-3, 4)), ([],), ([5],), ([1, 2],), ([1, 2, 1],), ([1, 3, 3, 1],), ([1, 2, 3],), ([3, 2, 1],), ([-5, -1, -5],), ([2, 1, 2],))
inputs('b6-45', arr((0, 9), (-5, 9)), ([],), ([4],), ([1, 2, 3],), ([3, 2, 1],), ([5, 5, 5],), ([-1, -2, -3],), ([3, 5, 5, 1],))
inputs('b6-46', _mountain, '1', '1 2', '1 2 3', '3 2 1', '1 2 1', '1 3 3 1', '1 2 1 2', '5 5 5', '1 3 2 4 1', '2 1 2')
inputs('b6-47', arr((0, 10), (0, 2)), ([],), ([8],), ([1, 2, 3],), ([5, 5, 5, 5],), ([1, 2, 2, 2],), ([2, 2, 2, 1],), ([1, 1, 2, 1, 1, 1],))
inputs('b6-48', arr((2, 9), (-9, 9)), ([5, 5],), ([1, 9],), ([-3, -4],), ([10, -10],), ([1, 1, 1, 9],), ([9, 1, 1, 1],), ([0, 0, 0],))
