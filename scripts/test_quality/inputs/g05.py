from inputs_registry import args, col, inputs, no_tie, numbers, one_of, pick, row


def until(end, low, high, least=0, most=8):
    """Dãy số nguyên khác end, mỗi số một dòng, kết thúc bằng end."""
    def generate(r):
        a = [x for x in (r.randint(low, high) for _ in range(r.randint(least, most))) if x != end]
        return '\n'.join(map(str, a + [end])) if len(a) >= least else generate(r)
    return generate


def _mean(d):
    a = numbers(d)[:-1]
    return sum(a) / len(a) if a else 0


def _scores(r):
    bad = [r.choice([r.randint(-9, -1), r.randint(11, 30)]) for _ in range(r.randint(0, 4))]
    return '\n'.join(map(str, bad + [r.randint(0, 10)]))


def _not_negative(r):
    return '\n'.join(map(str, [r.randint(0, 30) for _ in range(r.randint(0, 6))] + [-r.randint(1, 9)]))


def _saving(r):
    a, rate = r.randint(20, 5000), r.randint(5, 60)
    return f'{a} {rate} {a + r.randint(1, a * 5)}'


def _guess(r):
    x = r.randint(1, 30)
    return '\n'.join(map(str, [x] + [g for g in (r.randint(1, 30) for _ in range(r.randint(0, 5))) if g != x] + [x]))


def _palindrome(r):
    s = str(r.randint(1, 999))
    return r.choice([s + s[::-1], s + s[-2::-1], str(r.randint(0, 99999))])


def _runs(r):
    a = [r.randint(1, 9) for _ in range(r.randint(0, 10))]
    return '\n'.join(map(str, a + [0]))


def _shared(r):
    g = r.choice([1, 2, 6, 15, 1000])
    return '\n'.join(str(g * r.randint(1, 40)) for _ in range(r.randint(1, 5))) + '\n0'


inputs('u5-n6-c1', col((1, 20)), '1', '10')
inputs('u5-n6-c2', until(0, -20, 20), '0', '-4\n0', '5\n-5\n0')
inputs('u5-n6-c3', col((1, 10 ** 6)), '7', '100', '13579', '20')
inputs('u5-n5-boss', one_of(args((1, 60), (1, 60)), lambda r: (r.randint(1, 9) * 12, r.randint(1, 9) * 12)), (24, 18), (7, 7), (1, 9), (13, 5), (12, 4), (4, 12), (123456, 7890))
inputs('b5-05', one_of(col((1, 200)), pick('1', '2', '4', '16', '64')), '1', '2', '3', '16', '15')
inputs('b5-06', _not_negative, '-1', '0\n5\n-8', '3\n-2\n9')
inputs('b5-12', no_tie(until(0, -9, 20), _mean, 2), '5\n0', '-4\n-7\n0', '1\n1\n2\n0')
inputs('b5-13', col((1, 10 ** 7)), '9000', '1234', '4321', '1', '10')
inputs('b5-14', _scores, '-1\n0', '11\n-5\n25\n10', '3')
inputs('b5-19', col((1, 300)), '2', '3', '7', '97')
inputs('b5-20', _saving, '100 100 200', '100 100 201', '10 10 15', '50 2 60')
inputs('b5-21', one_of(col((1, 200)), pick('121', '169', '289', '361', '10403')), '3', '4', '9', '25', '15', '91', '97', '999999937', '999002449')
inputs('b5-22', _guess, '7\n7', '5\n4\n5', '5\n6\n5', '10\n1\n2\n20\n3\n10')
inputs('b5-32', col((1, 400)), '1', '2', '3', '4', '10', '11', '5050', '5051')
inputs('b5-35', col((0, 10 ** 7)), '0', '2468', '9', '1111', '10101')
inputs('b5-36', until(-1, -4, 12), '-1', '0\n-1', '-2\n-1', '4\n-1\n9', '-7\n5\n-1')
inputs('b5-37', _palindrome, '0', '10', '1001', '12', '123321', '1231')
inputs('b5-38', one_of(col((1, 9999)), lambda r: str(r.randint(1, 99) * 10 ** r.randint(0, 6))), '7', '10', '1001', '5000000')
inputs('b5-39', lambda r: f'{r.randint(1, 400)} {r.randint(1, 30)} {r.randint(0, 8)}', '1 5 2', '10 10 3', '11 10 0', '10 1 0', '6 1 1', '7 1 1', '100000 1 0')
inputs('b5-42', one_of(args((1, 60), (1, 60)), args((1, 10 ** 9), (1, 10 ** 9))), (5, 7), (6, 6), (4, 12), (12, 4), (1, 9), (999999999, 1000000000), (1000000000, 500000000))
inputs('b5-43', one_of(col((0, 999)), col((0, 10 ** 12))), '0', '9', '10', '19', '199', '999999999999')
inputs('b5-44', one_of(col((0, 1000)), pick('153', '370', '371', '407', '1634', '8208', '9474', '54748')), '0', '5', '10', '370', '154', '9474', '1000', '548834')
inputs('b5-45', one_of(row((0, 5000), (2, 16)), row((0, 10 ** 12), (2, 16))), '0 2', '1 2', '10 11', '15 16', '16 16', '7 8', '1000000000000 2', '3735928559 16')
inputs('b5-46', _runs, '0', '5\n0', '3\n3\n3\n0', '9\n7\n4\n0', '1\n2\n3\n4\n0', '5\n1\n2\n3\n0', '1\n2\n2\n3\n4\n0', '2\n5\n1\n3\n0')
inputs('b5-47', _shared, '7\n0', '4\n9\n0', '6\n6\n6\n0', '12\n8\n6\n9\n0', '1000000000\n500000000\n250000000\n0', '5\n25\n125\n0')
inputs('b5-48', one_of(col((1, 200)), col((1, 10 ** 18))), '1', '2', '3', '4', '5', '7', '12', '13', '1000000000000000000')
