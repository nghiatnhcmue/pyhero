import math
from fractions import Fraction

from inputs_registry import arr, inputs, pick, word

PEOPLE = ['An', 'Binh', 'Chi', 'Dung', 'Hoa', 'Lan', 'Minh']


def several(r, bank, least=0, most=7):
    return ' '.join(r.choice(bank) for _ in range(r.randint(least, most)))


def _two_rows(low, high, least=1):
    def generate(r):
        return '\n'.join(' '.join(str(r.randint(low, high)) for _ in range(r.randint(least, 7))) for _ in range(2)) + ('\n' if not least else '')
    return generate


def _stock(r):
    have, lines = {}, []
    for _ in range(r.randint(1, 8)):
        name = r.choice(['gao', 'duong', 'muoi', 'tra'])
        if have.get(name) and r.random() < .5:
            n = r.randint(1, have[name])
            have[name] -= n
            lines.append(f'xuat {name} {n}')
        else:
            n = r.randint(1, 12)
            have[name] = have.get(name, 0) + n
            lines.append(f'nhap {name} {n}')
    return f'{len(lines)}\n' + '\n'.join(lines)


def _scores(r):
    n = r.randint(1, 7)
    return f'{n}\n' + '\n'.join(f'{x} {r.randint(4, 12)}' for x in r.sample(PEOPLE, n))


def _subjects(r):
    while True:
        rows = [(r.choice(PEOPLE), r.choice(['Toan', 'Van', 'Anh', 'Li']), Fraction(r.randint(0, 20), 2)) for _ in range(r.randint(1, 8))]
        marks = {}
        for _, subject, mark in rows:
            marks.setdefault(subject, []).append(mark)
        means = [sum(v) / len(v) * 100 for v in marks.values()]
        if all(abs(m - math.floor(m) - Fraction(1, 2)) > Fraction(1, 1000) for m in means):
            return f'{len(rows)}\n' + '\n'.join(f'{a} {b} {float(c):g}' for a, b, c in rows)


def _anagram(r):
    a = word(r, 'abcABC', 1, 6)
    b = list(a.swapcase())
    r.shuffle(b)
    if r.random() < .5:
        b[r.randrange(len(b))] = r.choice('abc')
    return a + '\n' + ''.join(b) + r.choice(['', '', '', 'a'])


def _lookup(r):
    n = r.randint(1, 5)
    codes = r.sample(['S01', 'S02', 'S1', 'A9', '007', '7', 'B2'], n)
    asked = [r.choice(codes + ['X1', 'S3']) for _ in range(r.randint(1, 5))]
    return f'{n}\n' + '\n'.join(f'{p} {c}' for p, c in zip(r.sample(PEOPLE, n), codes)) + f'\n{len(asked)}\n' + '\n'.join(asked)


def _amounts(r, bank='abc'):
    return {k: r.randint(1, 5) for k in r.sample(bank, r.randint(0, len(bank)))}


def _isomorphic(r):
    s = word(r, 'abc', 0, 6)
    to = dict(zip('abc', r.choice(['xyz', 'bca', 'xxy', 'abc'])))
    t = ''.join(to[c] for c in s)
    if t and r.random() < .3:
        k = r.randrange(len(t))
        t = t[:k] + r.choice('xyz') + t[k + 1:]
    return s, t + r.choice(['', '', '', 'x'])


def _pattern(r):
    s = word(r, 'abc', 0, 5)
    to = dict(zip('abc', r.choice([['cho', 'meo', 'ga'], ['cho', 'cho', 'ga'], ['a', 'b', 'c']])))
    tail = [to[c] for c in s]
    if tail and r.random() < .3:
        tail[r.randrange(len(tail))] = 'vit'
    return s, ' '.join(tail + r.choice([[], [], [], ['cho']]))


def _pair_sum(r):
    a = [r.randint(-6, 9) for _ in range(r.randint(0, 9))]
    return a, r.choice([r.randint(-8, 14), sum(r.sample(a, 2)) if len(a) > 1 else 0])


inputs('u11-n6-c1', pick('phở', 'bún chả', 'trà đá', 'bánh mì', 'cơm'), 'bún chả', 'trà đá', 'bún')
inputs('u11-n6-c2', lambda r: word(r, 'abcAB 12', 1, 10).strip() or 'a', 'a', 'aA Aa', 'c b a', '1a1 !', 'zzz')
inputs('u11-n6-c3', _two_rows(-6, 12), '1 2\n3 4', '10 9 2\n9 10', '5\n5', '-3 -1 2\n-1 -3', '7 7 7\n7 7')
inputs('u11-n5-boss', lambda r: (several(r, ['con', 'Con', 'meo', 'Meo', 'va', 'an']),), ('',), ('   ',), ('Xin',), ('b a c',), ('An an AN binh binh',), ('meo cho cho meo',), ('ga ga meo',))
inputs('b11-05', pick('hai', 'ba', 'bảy', 'cn'), 'ba', 'bảy', 'cn')
inputs('b11-06', lambda r: several(r, ['hồng', 'lan', 'cúc', 'mai'], 1), 'hồng', 'lan lan lan', 'hồng lan cúc mai đào')
inputs('b11-12', lambda r: several(r, ['10A', '10B', '11A', '9C'], 1), '10A', '12C 10A 11B', '9A 9A 9A', '11A 10A 11A 10A')
inputs('b11-13', lambda r: ' '.join(r.sample(PEOPLE, r.randint(1, 7))) + '\n' + ' '.join(r.sample(PEOPLE, r.randint(0, 7))) + '\n', 'An Binh\nBinh An', 'Lan\n\n', 'Minh Lan Hoa Chi\nLan', 'An\nAn', 'Dung Chi\nChi Lan')
inputs('b11-14', _stock, '1\nnhap gao 5', '2\nnhap tra 3\nxuat tra 3', '4\nnhap gao 5\nxuat gao 2\nnhap gao 4\nxuat gao 6', '3\nnhap muoi 1\nnhap gao 2\nnhap duong 3')
inputs('b11-19', lambda r: ' '.join(str(r.randint(-3, 9)) for _ in range(r.randint(1, 7))), '5', '1 2 3', '4 4', '1 2 2 1', '7 8 9 7', '-1 1 -1')
inputs('b11-20', _scores, '1\nAn 10', '3\nAn 9\nBinh 10\nChi 8', '3\nMinh 7\nAn 7\nLan 7', '4\nLan 5\nAn 10\nHoa 5\nChi 10')
inputs('b11-21', _anagram, 'a\na', 'a\nb', 'aab\nabb', 'abc\nab', 'ab\nabb', 'Tam\nMat', 'level\nlevel')
inputs('b11-22', _subjects, '1\nAn Toan 6.5', '3\nAn Van 8\nBinh Anh 9\nChi Toan 7', '3\nAn Toan 8\nBinh Toan 8\nChi Toan 9', '2\nAn Toan 0\nChi Toan 10')
inputs('b11-32', lambda r: f'{several(r, PEOPLE)}\n{several(r, PEOPLE)}\n', 'An\nAn', 'An Binh\nChi Hoa', 'An An\nBinh', 'An Binh Chi\n\n')
inputs('b11-35', _two_rows(-3, 12, 0), '1 2\n2 1', '10 9\n2', '5\n5 6', '3 3\n\n', '-1 4\n4', '1\n2')
inputs('b11-36', lambda r: word(r, 'ab 0123459-', 1, 12), '7', 'abc', '9 8 7 0', '111', 'Lop 10A1, nam 2026')
inputs('b11-37', lambda r: ([[r.randint(0, 2), r.randint(0, 2)] for _ in range(r.randint(0, 7))],), ([],), ([[1, 2]],), ([[1, 2], [2, 1]],), ([[0, 0], [0, 0], [0, 0]],), ([[5, 1], [1, 5], [-5, 1], [5, 1]],), ([[1, 2], [1, 3], [2, 2]],))
inputs('b11-38', _lookup, '1\nAn S01\n1\nS01', '1\nAn S01\n1\nS02', '2\nAn 007\nChi 7\n3\n7\n007\n07', '2\nAn S01\nChi S02\n2\nS01\nS01')
inputs('b11-39', lambda r: (_amounts(r), _amounts(r)), ({}, {}), ({'a': 1}, {}), ({}, {'a': 1}), ({'a': 2}, {'a': 2}), ({'a': 1}, {'a': 2}), ({'a': 5, 'b': 1}, {'a': 1, 'b': 2}), ({'a': 5}, {'a': 1, 'b': 1}), ({'a': 1, 'b': 9}, {'b': 3}))
inputs('b11-42', _pair_sum, ([], 5), ([4], 8), ([3, 3], 6), ([3, 5], 6), ([1, 2, 3, 4], 5), ([1, 1, 4], 5), ([-2, 5, 2], 0), ([1, 2, 3], 100), ([0, 0], 0), ([5, 1, 4, 2], 6))
inputs('b11-43', _isomorphic, ('', ''), ('a', 'b'), ('ab', 'aa'), ('aa', 'ab'), ('foo', 'bar'), ('paper', 'title'), ('ab', 'abc'), ('abc', 'ab'), ('ab', 'ba'))
inputs('b11-44', _pattern, ('', ''), ('a', 'cho'), ('a', ''), ('', 'cho'), ('ab', 'cho cho'), ('aa', 'cho meo'), ('abc', 'cho meo'), ('ab', 'cho meo ga'), ('abab', 'a b a b'), ('ab', '  b   a '))
inputs('b11-45', lambda r: tuple({r.randint(0, 6): r.choice([-3, -1, 1, 2, 5]) for _ in range(r.randint(0, 5))} for _ in range(2)), ({}, {}), ({}, {1: 2}), ({1: 2}, {}), ({1: 2}, {2: 3}), ({0: 3}, {0: 4}), ({1: 2, 3: -1, 7: 5}, {7: 2, 1: 1}), ({5: 1}, {1: 1, 5: 9, 6: 2}))
inputs('b11-46', lambda r: ([r.sample(range(1, 6), 2) for _ in range(r.randint(0, 8))], r.randint(1, 6)), ([], 1), ([[1, 2]], 3), ([[1, 2]], 1), ([[1, 2]], 2), ([[5, 1], [4, 1], [1, 3]], 1), ([[1, 2], [1, 2], [2, 1]], 1), ([[2, 11], [2, 9]], 2))
inputs('b11-47', arr((0, 9), (0, 2)), ([5],), ([1, 2],), ([0, 0, 1],), ([1, 1, 2, 2],), ([3, 3, 3, 1],), ([1, 2, 3],), ([2, 1, 2, 1, 2],), ([-1, -1, 4],))
inputs('b11-48', lambda r: (word(r, 'abcAB 1', 0, 9),), ('',), ('a',), ('cab',), ('aA',), ('zzaab',), ('a b b',), ('1122',))
