"""Các bước của dự án nhỏ (src/data/projects)."""
from collections import deque
from fractions import Fraction

from inputs_registry import col, inputs, no_tie, one_of, word

UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
NAMES = ['An', 'Ba', 'Binh', 'Chi', 'Dung', 'Ha', 'Hoa', 'Hoang', 'Lan', 'Minh', 'Tu']


def lines(*parts):
    return '\n'.join(map(str, parts))


# Chuyến đi chơi
TRIP = [(0, 1500), (1, 120), (10000, 40000), (1, 45)]
inputs('pj-trip-1', col(*TRIP[:2]), '0\n1', '59\n60', '1\n120')
inputs('pj-trip-2', col(*TRIP[:2]), '60\n60', '59\n60', '1440\n30')
inputs('pj-trip-3', col(*TRIP[:3]), '1\n60\n10010')
inputs('pj-trip-4', col(*TRIP), '10\n10\n10000\n3', '0\n50\n20000\n4')


# Quán trà sữa
def _order(r, size='ML'):
    cups = r.randint(0, 20)
    price = r.choice([r.randint(20, 120) * 500, 200000 // max(1, cups) // 500 * 500 or 20000])
    return [cups, price, r.choice(size)]


def _paid(r, size='ML'):
    cups, price, size = _order(r, size)
    total = cups * (price + 6000 * (size == 'L'))
    due = total - (total // 10 if total >= 200000 else 0)
    return lines(cups, price, size, r.choice([due, max(0, due - r.randint(1, 60) * 500), due + r.randint(1, 60) * 500, total]))


inputs('pj-milk-tea-1', lambda r: lines(*_order(r)[:2]))
inputs('pj-milk-tea-2', lambda r: lines(*_order(r)))
inputs('pj-milk-tea-3', lambda r: lines(*_order(r)), '10\n20000\nM', '1\n199500\nM', '1\n194000\nL')
inputs('pj-milk-tea-4', _paid)
inputs('pj-milk-tea-5', lambda r: _paid(r, ['M', 'L', 'M', 'L', 'S', 'XL', 'm', 'l', 'LM']))

# Hàng cây thông
for step in range(1, 5):
    inputs(f'pj-pine-tree-{step}', col((1, 12)), '1', '2')
inputs('pj-pine-tree-5', col((1, 8), (1, 6)), '1\n1', '1\n2', '2\n1')


# Đoán số
def _wrong(r, secret):
    return r.choice([x for x in {max(1, secret - 1), min(100, secret + 1), r.randint(1, 100), 1, 100} if x != secret])


def _guesses(r, limit=None, outside=False):
    secret = r.randint(1, 100)
    wrong = r.randint(0, limit or 9)
    guesses = [_wrong(r, secret) for _ in range(wrong)]
    if wrong != limit:
        guesses.append(secret)
    if outside:
        for _ in range(r.randint(0, 3)):
            guesses.insert(r.randint(0, len(guesses) - 1), r.choice([0, 101, -4, 250]))
    return lines(secret, *guesses)


inputs('pj-guess-1', one_of(col((1, 100), (1, 100)), lambda r: (lambda x: lines(x, x))(r.randint(1, 100))))
inputs('pj-guess-2', _guesses)
inputs('pj-guess-3', _guesses)
inputs('pj-guess-4', lambda r: _guesses(r, 7))
inputs('pj-guess-5', lambda r: _guesses(r, 7, True))


# Sổ điểm của lớp: bỏ những lớp có điểm trung bình nằm đúng giữa hai số làm tròn
def _mean(data):
    marks = [int(x) for x in data.split()]
    return Fraction(sum(marks), len(marks))


def _marks(r):
    low = r.choice([0, 0, 5, 7])
    return ' '.join(str(r.randint(low, 10)) for _ in range(r.randint(1, 12)))


for step in range(1, 6):
    inputs(f'pj-gradebook-{step}', no_tie(_marks, _mean, 1), '5', '4', '10 9', '0')


# Mật mã dịch chữ
def _shift(r):
    return r.choice([r.randint(0, 25), r.randint(0, 80)])


def _text(r, alphabet):
    return ' '.join(word(r, alphabet, 1, 6) for _ in range(r.randint(1, 4)))


MARKS = '0189@[,.!-'
LETTERS = UPPER + UPPER.lower() + 'azAZ`{' + MARKS + 'đọĐê'
inputs('pj-cipher-1', lambda r: lines(r.choice(UPPER + 'AZ'), _shift(r)))
inputs('pj-cipher-2', lambda r: lines(word(r, UPPER + 'AZ', 1, 10), _shift(r)))
inputs('pj-cipher-3', lambda r: lines(_text(r, UPPER + MARKS), _shift(r)))
inputs('pj-cipher-4', lambda r: lines(_text(r, LETTERS), _shift(r)))
inputs('pj-cipher-5', lambda r: lines(r.choice(['MA', 'GIAI']), _text(r, LETTERS), _shift(r)))


# Chấm độ mạnh mật khẩu
def _password(r):
    alphabet = r.choice(['abcxyz', 'abc019', 'abcXYZ', 'abc09XYZ', '0189', 'ABZ', 'aB1!# '])
    return word(r, alphabet, 1, r.choice([4, 7, 8, 12])).strip() or 'a'


def _strong(r):
    chars = list(word(r, 'abcz', 5, 8) + r.choice('0189') + r.choice('ABZ') + r.choice('abc'))
    r.shuffle(chars)
    return ''.join(chars)


def _call(*names):
    return lambda r: f'{r.choice(names)}({r.choice([_password(r), _strong(r), ""])!r})'


inputs('pj-password-1', _call('du_dai'), 'du_dai("1234567")', 'du_dai("12345678")')
inputs('pj-password-2', _call('co_so', 'co_hoa', 'du_dai'))
inputs('pj-password-3', _call('cham'))
inputs('pj-password-4', one_of(_password, _strong))
inputs('pj-password-5', lambda r: lines(
    *[p for p in (_password(r) for _ in range(r.randint(0, 3)))
      if len(p) < 8 or not any(c.isdigit() for c in p) or not any(c.isupper() for c in p)], _strong(r)))


# Danh bạ điện thoại
def _commands(kinds):
    def generate(r):
        names, phones = r.sample(NAMES, 3), ['0901', '0902', '0333']
        out = []
        for _ in range(r.randint(1, 12)):
            kind, name, phone = r.choice(kinds), r.choice(names), r.choice(phones)
            out.append({'them': f'them {name} {phone}', 'sua': f'sua {name} {phone}', 'tim': f'tim {name}', 'xoa': f'xoa {name}',
                        'ai': f'ai {phone}', 'lạ': r.choice(['goi', f'goi {name}', 'Them', 'THOAT'])}.get(kind, kind))
        return lines(*out, 'thoat')
    return generate


KINDS = ['them', 'tim', 'them', 'sua', 'xoa', 'dem', 'in', 'ai', 'lạ']
for step, count in enumerate([2, 4, 6, 7, 9], 1):
    inputs(f'pj-contacts-{step}', _commands(KINDS[:count]), 'thoat')


# Cờ ca rô 3 × 3
def _moves(r, repeat=0, longest=9):
    cells = [(h, c) for h in range(1, 4) for c in range(1, 4)]
    r.shuffle(cells)
    moves = cells[:r.randint(1, longest)]
    for _ in range(r.randint(0, repeat)):
        at = r.randint(1, len(moves))
        moves.insert(at, r.choice(moves[:at]))
    return lines(len(moves), *(f'{h} {c}' for h, c in moves))


inputs('pj-tic-tac-toe-1', lambda r: f'{r.randint(1, 3)} {r.randint(1, 3)}')
inputs('pj-tic-tac-toe-2', _moves, '0')
inputs('pj-tic-tac-toe-3', lambda r: _moves(r, 3))
inputs('pj-tic-tac-toe-4', one_of(_moves, lambda r: _moves(r, 2)))
inputs('pj-tic-tac-toe-5', one_of(_moves, lambda r: _moves(r, 2)))


# Bảng xếp hạng
def _board(r, distinct=False, ask=False):
    names = r.sample(NAMES, r.randint(1, 8))
    scores = r.sample(range(0, 121), len(names)) if distinct else [r.randint(5, 11) for _ in names]
    query = [r.choice(names + NAMES)] if ask else []
    return lines(len(names), *(f'{n} {s}' for n, s in zip(names, scores)), *query)


inputs('pj-ranking-1', lambda r: _board(r, True))
inputs('pj-ranking-2', _board)
inputs('pj-ranking-3', _board)
inputs('pj-ranking-4', lambda r: _board(r, ask=True))


# Tìm đường trong mê cung
def _shortest_ways(grid):
    """Số đường ngắn nhất từ S tới E."""
    cells = {(i, j): ch for i, line in enumerate(grid) for j, ch in enumerate(line) if ch != '#'}
    start = next(p for p, ch in cells.items() if ch == 'S')
    far, ways, queue = {start: 0}, {start: 1}, deque([start])
    while queue:
        i, j = p = queue.popleft()
        for q in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
            if q in cells and q not in far:
                far[q], ways[q] = far[p] + 1, 0
                queue.append(q)
            if q in cells and far[q] == far[p] + 1:
                ways[q] += ways[p]
    return ways.get(next(p for p, ch in cells.items() if ch == 'E'), 0)


def _maze(single=False):
    def generate(r):
        while True:
            h, w = r.randint(1, 6), r.randint(2, 7)
            walls = r.choice([.2, .35, .5])
            grid = [['#' if r.random() < walls else '.' for _ in range(w)] for _ in range(h)]
            (a, b), (c, d) = r.sample([(i, j) for i in range(h) for j in range(w)], 2)
            grid[a][b], grid[c][d] = 'S', 'E'
            grid = [''.join(line) for line in grid]
            if not single or _shortest_ways(grid) <= 1:
                return lines(f'{h} {w}', *grid)
    return generate


for step in range(1, 5):
    inputs(f'pj-maze-{step}', _maze(step == 4), '1 2\nES', '2 1\nE\nS')
