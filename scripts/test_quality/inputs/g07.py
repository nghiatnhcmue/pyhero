import string

from inputs_registry import inputs, one_of, pick, word

NAMES = ['nguyễn', 'VĂN', 'an', 'Trần', 'thị', 'BÌNH', 'lê', 'Đức', 'ánh']
WORDS = ['toi', 'hoc', 'lap', 'trinh', 'Python', 'vui', 'la', 'mot', 'ngay', 'An', 'an']
LOWER, UPPER, DIGITS = string.ascii_lowercase, string.ascii_uppercase, string.digits


def words(r, bank, least=1, most=6, gaps=(1, 1), ends=0):
    """Các từ cách nhau một hoặc nhiều dấu cách, có thể thừa dấu cách ở hai đầu."""
    a = [r.choice(bank) for _ in range(r.randint(least, most))]
    text = a[0]
    for w in a[1:]:
        text += ' ' * r.randint(*gaps) + w
    return ' ' * r.randint(0, ends) + text + ' ' * r.randint(0, ends)


def _mirror(r):
    s = word(r, 'abcAB ', 1, 5).strip() or 'a'
    return r.choice([s + s[::-1], s + s[-2::-1], s + word(r, 'ab', 1, 2)])


def _shuffled(r):
    s = word(r, 'abcABC ', 1, 7).strip() or 'a'
    t = list(s.replace(' ', '').swapcase())
    r.shuffle(t)
    if r.random() < .5:
        t[r.randrange(len(t))] = r.choice('abc')
    return s + '\n' + ''.join(t)


def _slug(r):
    return words(r, ['Hello', 'PyHero', '2026!', '-', 'a-b', '--', 'C++', '!!!', 'x9', '{v2}', '[sua]', 'a_b', '~'], 1, 5, (1, 3), 2)


def _camel(r):
    return ''.join(word(r, LOWER + DIGITS, 1, 3) + r.choice(UPPER + ' ').strip() for _ in range(r.randint(1, 4)))


def _alphabet(r):
    a = list(LOWER)
    r.shuffle(a)
    if r.random() < .5:
        a.pop()
        a.append(r.choice(['', 'đ', '{', '`']))
    return ''.join(c.upper() if r.random() < .3 else c for c in a) + r.choice(['', '!', ' abc', '123'])


def _prefixed(r):
    head = word(r, 'ab', 0, 3)
    return ([head + word(r, 'abc', 0, 3) for _ in range(r.randint(1, 4))],)


def _ip(r):
    parts = [str(r.choice([0, 1, 9, 10, 99, 100, 192, 249, 255, r.randint(0, 255)])) for _ in range(4)]
    k = r.randrange(4)
    if r.random() < .55:
        parts[k] = r.choice(['', '256', '01', '00', 'a', '1a', '-1', '1000', '999', ' 1'])
    if r.random() < .15:
        parts = parts[:r.randint(1, 3)] if r.random() < .5 else parts + ['7']
    return '.'.join(parts)


def _plate(r):
    head = [str(r.randint(10, 99)), r.choice(UPPER)]
    tail = r.choice([word(r, DIGITS, 4, 4), word(r, DIGITS, 3, 3) + '.' + word(r, DIGITS, 2, 2)])
    s = ''.join(head) + '-' + tail
    if r.random() < .55:
        k = r.randrange(len(s))
        s = r.choice([s[:k] + s[k + 1:], s[:k] + r.choice('aZ9.- ') + s[k + 1:], s + r.choice('0A.')])
    return s


inputs('u7-n6-c1', lambda r: word(r, 'aAbB xyz', 1, 10).strip() or 'a', 'Python', 'AAA', 'aAa bA')
inputs('u7-n6-c2', lambda r: words(r, WORDS), 'mot', 'xanh vang cam', 'python la vui', 'di hoc Python', 'a bb cc dd')
inputs('u7-n6-c3', lambda r: f'{word(r, LOWER, 1, 7)}\n{r.randint(0, 25)}', 'xyz\n3', 'abc\n0', 'z\n1', 'az\n25', 'hello\n13')
inputs('u7-n5-boss', lambda r: (words(r, NAMES, 1, 4, (1, 3), 2),), ('',), ('   ',), ('an',), ('TRẦN THỊ BÌNH',), ('lê đức anh',), (' võ ',))
inputs('b7-05', lambda r: f"{r.choice(['Lan', 'Minh', 'Thu Hà'])}\n{r.randint(5, 80)}", 'Nguyễn Văn An\n9', 'Bi\n100')
inputs('b7-06', lambda r: word(r, 'abcxyzưă', 1, 7), 'a', 'Python', 'aa')
inputs('b7-12', lambda r: f"{words(r, ['an', 'An', 'AN', 'toan', 'vui', 'ban'], 1, 8)}\n{r.choice(['an', 'AN', 'vui', 'Ban'])}", 'toan ban an\nan', 'hoc vui\nmeo', 'an An AN aN\nAn', 'Vui\nvui')
inputs('b7-13', lambda r: '0' + word(r, DIGITS, 9, 9), '0000000000', '0987654321')
inputs('b7-14', lambda r: f'{r.randint(1, 28):02d}/{r.randint(1, 12):02d}/{r.randint(1990, 2030)}', '01/02/2003', '31/12/1999', '09/10/2000')
inputs('b7-19', _mirror, 'a', 'ab', 'Aba', 'A man a plan a canal Panama', 'abca')
inputs('b7-20', pick('a.py', 'b', 'anh.nen.png', 'x.y.z.txt', 'tep', 'du.lieu', 'bai1.cpp'), 'baitap', 'anh.jpg', 'a.b.c.d', 'v1.2.zip')
inputs('b7-21', lambda r: word(r, 'abcABC123!@', 5, 11), 'Abcdefg1', 'Abcdef1', 'abcdefg1', 'ABCDEFG1', 'Abcdefgh', '12345678', 'aB3$%^&*', 'Mk1!')
inputs('b7-22', lambda r: word(r, LOWER + UPPER, 1, 9), 'a', 'Z', 'PYTHON', 'ab', 'hello')
inputs('b7-32', lambda r: f"{words(r, WORDS, 1, 3)}\n{r.choice('*#=+-')}", 'A\n#', 'Lop 10A1\n=')
inputs('b7-35', lambda r: f"{words(r, ['Nguyen', 'van', 'AN', 'Tran', 'Thi', 'Binh', 'le', 'Hoa'], 2, 5, (1, 3), 2)}\n{r.randint(1, 12)}{r.choice('ABab')}{r.randint(1, 9)}",
       'Le Minh\n9A', 'TRAN THI THU HA\n12B3', 'pham  hoang   long\n11c2')
inputs('b7-36', _slug, 'PyHero', '  Bai  tap  so 1  ', 'a - b', '--Python--3--', 'C++ & Java!', 'x-y-z')
inputs('b7-37', lambda r: words(r, WORDS, 1, 5, (1, 3), 2), 'a', '  abc  ', 'ab cd', 'level')
inputs('b7-38', lambda r: ('_'.join(word(r, LOWER + DIGITS, 1, 4) for _ in range(r.randint(1, 4))),), ('diem',), ('a_b_c',), ('bai_1_a',), ('x1_y2',), ('ten',))
inputs('b7-39', lambda r: word(r, LOWER + UPPER + ' 0123.,![]{}_~áđ', 1, 12).strip() or 'm', 'mnMN', 'a', 'Zz Aa', 'Lop 10A1, nam 2026!', '123')
inputs('b7-42', lambda r: (_camel(r) or 'a',), ('ten',), ('HocSinh',), ('A',), ('aB',), ('diem10A',), ('docJSON',), ('x1Y2',))
inputs('b7-43', _shuffled, 'a\na', 'a\nb', 'aab\nabb', 'abc\nab', 'Dormitory\nDirty room', 'ab\nabb', 'aabb\nbbaa')
inputs('b7-44', lambda r: (word(r, 'abcdeABCDE -', 0, 6),), ('',), ('a',), ('Aa',), ('abca',), ('six-year-old',), ('a b c d',), ('- - -',), ('hello',))
inputs('b7-45', _alphabet, 'abcdefghijklmnopqrstuvwxyz', 'abcdefghijklmnopqrstuvwxy', 'bcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyy', 'hello')
inputs('b7-46', _prefixed, (['abc'],), (['abc', 'abc'],), (['abc', 'xyz'],), (['ab', 'abc', 'abcd'],), (['abcd', 'abc', 'ab'],), (['', 'abc'],), (['abc', ''],), (['abd', 'abc', 'xbc'],))
inputs('b7-47', _ip, '0.0.0.0', '255.255.255.255', '256.1.1.1', '1.1.1.256', '1.2.3', '1.2.3.4.5', '1..2.3', '01.2.3.4', '1.2.3.00', '1.2.3.a', '1.2.3.', '1000.1.1.1', '-1.2.3.4', '1.2.3.4a')
inputs('b7-48', _plate, '51A-1234', '11A-0000', '10A-1234', '99Z-999.99', '30e-1234', '30E-12345', '30E-123.4', '30E-1234.5', '30E1234', '3AE-1234', '30E-12a4', '30EE-1234', '30E-12.345', '30E--1234', '30E-123')
