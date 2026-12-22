from fractions import Fraction

from inputs_registry import args, inputs, one_of, pick, word

CELLS = ["3", "x", "5", "-7", "4.5", "", " 8 ", "0", "a1", "12"]


def texts(r, bank=CELLS, most=7):
    return [r.choice(bank) for _ in range(r.randint(0, most))]


def _number(r):
    return r.randint(-40, 40) / 4


def _mean_of_mixed(r):
    while True:
        a = [r.choice([4, "6", "x", None, 2.5, "-3", "", 7, "1.5", [1]]) for _ in range(r.randint(0, 6))]
        good = [Fraction(str(x)) for x in a if x is not None and x not in ("x", "") and not isinstance(x, list)]
        mean = sum(good) / len(good) * 100 if good else 0
        if abs(mean - int(mean)) != Fraction(1, 2):
            return (a,)


def _student(r):
    parts = [r.choice(['An', ' Bình ', '', 'Lê Hoa']), str(r.randint(-1, 11)), r.choice(['8.5', ' 9 ', 'x', '10', '0', '10.5'])]
    return (','.join(parts[:r.choice([3, 3, 3, 3, 2])] + r.choice([[], [], [], ['7']])),)


def _date(r):
    return (r.choice([f'{r.randint(0, 32):02d}/{r.randint(0, 13):02d}/{r.randint(1890, 2110)}',
                      f'29/02/{r.choice([1900, 2000, 2023, 2024, 2100, 2400])}', f'{r.randint(28, 31)}/{r.randint(1, 12):02d}/2025',
                      f'{r.randint(1, 28):02d}/{r.randint(1, 12):02d}/{r.choice(["0000", "0001", "9999", "10000"])}']),)


def _call(name, *parts):
    return f"{name}({', '.join(parts)})"


STEPS = ['lambda n: n + 1', 'lambda n: 12 // n', 'lambda n: n - 3', 'lambda n: [5, 6][n]', 'lambda n: {2: 9}[n]', 'int', 'str', 'lambda n: n * 2']

inputs('u8-n6-c1', args((1, 20), (1, 20), (1, 15)), (2, 3, 3), (4, 4, 5), (7, 1, 1), (5, 3, 4), (2.5, 1.5, 3))
inputs('u8-n6-c2', lambda r: (word(r, 'abcXYZ019!', 5, 11),), ('abcdefg1',), ('abcdef1',), ('abcdefgh',), ('12345678',), ('1abcdefgh',), ('',), ('mật khẩu 9',))
inputs('u8-n6-c3', lambda r: (texts(r),), ([],), (['x', 'y'],), (['-3', '10'],), (['4.5', '2'],), (['', '7'],), (['0'],))
inputs('u8-n5-boss', lambda r: (r.choice([_number(r), str(r.randint(-9, 9)), 'abc', '', None]), r.choice([r.randint(1, 5) * 2, '4', '0', 0, 'x', None])),
       ('0', 5), (5, '0'), ('0', '0'), ('abc', 0), (3, 'x'), (None, 2), (2, None), (-7, 2), (1, 3), ('', 1), (' 9 ', '2'), ([1], 2), ('2.5', 0.5))
inputs('b8-05', one_of(args((-50, 50)), lambda r: (_number(r),)), (0,), (-3,), (2.5,))
inputs('b8-06', lambda r: (r.choice(['An', 'Bình', 'Lê Hoa', 'x']),), ('Nguyễn Văn An',), ('B',))
inputs('b8-12', one_of(args((1890, 2110)), lambda r: (r.randint(4, 24) * 100,)), (2023,), (2100,), (1600,), (2028,), (4,), (1,))
inputs('b8-13', args((0, 90000)), (0,), (59,), (60,), (3599,), (3600,), (86399,), (100000,))
inputs('b8-14', lambda r: (r.choice(CELLS),), ('-7',), ('',), ('3.5',), ('0',), (' 12 ',), ('12a',))
inputs('b8-19', lambda r: r.choice([f'dao_nguoc({r.randint(0, 99999)})', f'la_doi_xung({r.randint(0, 200)})', f'la_doi_xung({r.randint(1, 99) * 101})']),
       'dao_nguoc(123)', 'dao_nguoc(120)', 'dao_nguoc(0)', 'dao_nguoc(7)', 'la_doi_xung(12321)', 'la_doi_xung(10)', 'la_doi_xung(0)', 'la_doi_xung(1231)')
inputs('b8-20', one_of(args((0, 300)), args((0, 100000))), (0,), (1,), (2,), (7,), (13,), (24,), (113,), (100000,))
inputs('b8-21', lambda r: ([r.randint(1, 9) for _ in range(r.randint(0, 5))], r.choice(['0', '1', '2', '5', 'x', '1.5', ''])),
       ([5, 6, 7], '0'), ([5, 6, 7], '2'), ([5, 6, 7], '3'), ([], '0'), ([5], 'abc'), ([5, 6], '1.0'), ([5, 6], ''), ([5, 6], '100'))
inputs('b8-22', lambda r: ([r.choice([r.randint(-3, 13), r.randint(-6, 24) / 2]) for _ in range(r.randint(0, 7))],), ([],), ([0, 10],), ([-1, 11],), ([-0.5, 10.5],), ([7.5, 3],))
inputs('b8-32', one_of(args((1, 60), (1, 60)), lambda r: (r.randint(2, 40) / 4, r.randint(1, 40) / 4)), (7, 7), (1, 1), (2.5, 1.5), (100, 1))
inputs('b8-35', lambda r: (r.randint(0, 50) * 1000, r.randint(0, 20) * 5, r.randint(0, 30) * 1000)[:r.randint(1, 3)], (0,), (100000, 0), (100000, 8), (50000, 10, 5000), (10000, 10, 11000), (10000, 10, 20000), (19990, 5, 90))
inputs('b8-36', lambda r: tuple(r.choice([r.randint(-20, 20), _number(r)]) for _ in range(r.randint(0, 6))), (), (5,), (-3, -8, -1), (0, 0), (1.5, 2), (9, 4, 7))
inputs('b8-37', lambda r: ({k: r.choice([0, 1, None, 'x', '']) for k in r.sample('abcd', r.randint(0, 3))}, r.choice('abcd'), r.choice(['?', None, 0]))[:r.randint(2, 3)],
       ({}, 'a'), ({'a': None}, 'a'), ({'a': 0}, 'a', 5), ({'a': 1}, 'b', 0), ({1: 'x'}, 1), ({1: 'x'}, '1'), ({'a': 1}, 'z', None))
inputs('b8-38', lambda r: _call('tao_chuoi_cau_hinh', repr(r.choice(['App', 'Game', 'x'])), *[f'{k}={r.randint(0, 99)}' for k in r.sample(['port', 'debug', 'a', 'mode', 'z'], r.randint(0, 4))]),
       "tao_chuoi_cau_hinh('Web')", "tao_chuoi_cau_hinh('Web', a=1)", "tao_chuoi_cau_hinh('Web', z=1, m=2, a=3)", "tao_chuoi_cau_hinh('Web', ten_mien='vn', co=None)")
inputs('b8-39', _mean_of_mixed, ([],), (['x', None],), ([0],), (['0', 0],), ([1, 1, 2],), ([-4, '-7'],), ([[1], 3],), (['4.5'],))
inputs('b8-42', lambda r: ([r.randint(-2, 5) for _ in range(r.randint(0, 9))], r.randint(-1, 5)), ([], 2), ([1, 2], 0), ([1, 2], -1), ([1, 2, 3, 4], 2), ([1, 2], 5), ([1, 2, 3], 1), ([1, 2, 3], 3))
inputs('b8-43', lambda r: _call('tach_doi', repr([r.randint(-5, 9) for _ in range(r.randint(0, 7))]), r.choice(['lambda x: x > 0', 'lambda x: x % 2 == 0', 'lambda x: x % 3'])),
       'tach_doi([], lambda x: x > 0)', 'tach_doi([1, 2], lambda x: x > 0)', 'tach_doi([-1, -2], lambda x: x > 0)', 'tach_doi([3, 4, 6, 7], lambda x: x % 3)', "tach_doi(['a', '', 'b'], len)")
inputs('b8-44', _student, ('An,8',), ('An,8,9,10',), (' ,8,9',), ('An,x,9',), ('An,9,x',), ('An,0,10',), ('An,-1,5',), ('An,5,-1',), ('An,11,5',), ('An,5,10.5',), ('  Lê Hoa ,7.5, 8 ',), ('',), ('An,,9',))
inputs('b8-45', _date, ('31/04/2025',), ('30/04/2025',), ('31/12/9999',), ('01/01/0001',), ('01/01/0000',), ('29/02/2023',), ('29/02/1900',), ('29/02/2000',), ('30/02/2024',), ('00/01/2025',), ('32/01/2025',), ('15/00/2025',), ('15/13/2025',), ('aa/bb/cccc',), ('01-01-2025',), ('01/01',), ('01/01/2025/1',), ('',), ('31/08/2025',), ('31/09/2025',), ('31/06/2025',), ('31/11/2025',))
inputs('b8-46', lambda r: _call('chay_co_du_phong', '[' + ', '.join(r.choice(STEPS) for _ in range(r.randint(0, 4))) + ']', str(r.randint(0, 4))),
       'chay_co_du_phong([], 5)', "chay_co_du_phong([int], 'x')", "chay_co_du_phong([int, float], '2.5')", 'chay_co_du_phong([lambda n: 1 / n, lambda n: n + 1], 0)', 'chay_co_du_phong([lambda n: [][n], lambda n: {}[n], len, lambda n: n], 3)', 'chay_co_du_phong([lambda n: None, lambda n: n], 3)')
inputs('b8-47', lambda r: (texts(r),), ([],), (['x'],), (['5'],), (['-3', '3'],), (['', ' 7 '],), (['1.0', '2'],), (['0', '0'],))
inputs('b8-48', lambda r: _call('nhom_theo', repr([r.randint(-5, 9) for _ in range(r.randint(0, 8))]), r.choice(['lambda x: x % 3', 'lambda x: x > 0', 'abs'])),
       'nhom_theo([], len)', "nhom_theo(['an', 'binh', 'ba'], len)", 'nhom_theo([1, 1, 1], lambda x: x)', "nhom_theo(['An', 'Bình', 'Anh'], lambda s: s[0])", 'nhom_theo([3, -3, 2], abs)')
inputs('b8-27', lambda r: _call('lap_lai', r.choice(['lambda t: t + 3', 'lambda t: t * 2 - 1', 'lambda t: t // 2']), str(r.randint(-5, 50)), str(r.randint(0, 6))),
       'lap_lai(lambda t: t - 1, 10, 1)', 'lap_lai(lambda t: t * t, 2, 3)', "lap_lai(lambda s: s + s, 'ab', 2)")
inputs('b8-50', lambda r: _call('gap_gon', repr([r.randint(-5, 9) for _ in range(r.randint(0, 6))]), r.choice(['lambda a, b: a - b', 'lambda a, b: a * 2 + b', 'max']), *([str(r.randint(0, 5))] if r.random() < .5 else [])),
       'gap_gon([7], lambda a, b: a + b)', 'gap_gon([7], lambda a, b: a + b, 1)', 'gap_gon([1, 2, 3], lambda a, b: a - b, 0)', "gap_gon(['a', 'b', 'c'], lambda a, b: a + b)", 'gap_gon([5, 6], lambda a, b: b, None)')
inputs('b8-51', lambda r: _call('chay_pipeline', str(r.randint(0, 5)), '[' + ', '.join(r.choice(STEPS) for _ in range(r.randint(0, 4))) + ']', *(["'lỗi'"] if r.random() < .5 else [])),
       'chay_pipeline(2, [lambda n: n * 5])', 'chay_pipeline(2, [lambda n: n + 1, lambda n: n * 10])', "chay_pipeline([1, 2], [lambda a: a[5], len], 'lỗi')", "chay_pipeline('k', [lambda k: {}[k]], 0)", "chay_pipeline(5, [lambda n: 0, lambda n: 1 / n, lambda n: n], 'lỗi')", "chay_pipeline(5, [], 'lỗi')")
