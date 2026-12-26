"""Đối chiếu từng điều kiện ghi trong đề với dữ liệu của các test.

Ví dụ đề ghi "1 <= k <= n <= 1000" thì phải có test k = 1, test k = n và test n = 1000;
đề ghi "danh sách tối đa 300 số" thì phải có test đủ 300 số.
"""
import ast
import inspect
import io
import itertools
import re
import sys

from sandbox import OutputFile

MATH = {'len': len, 'abs': abs, 'min': min, 'max': max, 'sum': sum}
# Số giá trị nhiều nhất của mỗi biến đem đi ghép cặp khi so hai biến có số lượng giá trị khác nhau
MAX_PAIRED = 300


# ---------------------------------------------------------------- giá trị của các biến trong từng test

def _reads(node, raw):
    """Biểu thức có lấy trực tiếp từ dữ liệu nhập hay không. raw là tên các biến giữ dữ liệu chưa tách."""
    for n in ast.walk(node):
        if isinstance(n, ast.Name) and (n.id in raw or n.id in ('input', 'open', 'next')):
            return True
        if isinstance(n, ast.Attribute) and n.attr in ('read', 'readline', 'readlines', 'split'):
            return True
    return False


def _raw_names(tree):
    """Biến giữ dữ liệu chưa tách: data = sys.stdin.read().split(), it = iter(...), dong = input().split(), doc = sys.stdin.readline."""
    raw = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name):
            text = ast.unparse(n.value)
            if re.search(r'\bread\(\)|readlines\(\)|\biter\(|\bopen\(|\.readline$', text) or (
                    ('.split(' in text or '.strip(' in text) and not re.search(r'\b(int|float|map)\b', text)):
                raw.add(n.targets[0].id)
        elif isinstance(n, ast.withitem) and isinstance(n.optional_vars, ast.Name):
            raw.add(n.optional_vars.id)
    return raw


class _Record(ast.NodeTransformer):
    """Chèn __see__(tên, giá trị) ngay sau mỗi chỗ một biến nhận giá trị từ dữ liệu nhập."""

    def __init__(self, tree):
        self.raw = _raw_names(tree)

    @staticmethod
    def _calls(targets):
        names = [t.id for target in targets for t in ast.walk(target)
                 if isinstance(t, ast.Name) and isinstance(t.ctx, ast.Store)]
        return [ast.Expr(ast.Call(ast.Name('__see__', ast.Load()), [ast.Constant(n), ast.Name(n, ast.Load())], []))
                for n in names]

    def visit_Assign(self, node):
        return [node, *self._calls(node.targets)] if _reads(node.value, self.raw) else node

    def visit_For(self, node):
        self.generic_visit(node)
        if _reads(node.iter, self.raw):
            node.body = self._calls([node.target]) + node.body
        return node


def values_from_program(item, stdin):
    """Các biến đọc từ bàn phím hoặc từ tệp: {tên: [mọi giá trị đã nhận]}."""
    tree = ast.parse(item['solutionCode'])
    tree = ast.fix_missing_locations(_Record(tree).visit(tree))
    seen = {}
    io_file = item.get('ioFile')
    files = {f'{io_file}.INP': stdin} if io_file else {}

    def fake_open(name, mode='r', *_, **__):
        return io.StringIO(files[str(name)]) if 'r' in mode else OutputFile(files, str(name))

    def fake_input(prompt=''):
        line = sys.stdin.readline()
        if not line:
            raise EOFError
        return line.rstrip('\n')

    env = {'__name__': '__main__', 'input': fake_input, 'open': fake_open,
           '__see__': lambda name, value: seen.setdefault(name, []).append(value)}
    saved = sys.stdin, sys.stdout, sys.getrecursionlimit()
    sys.stdin = io.TextIOWrapper(io.BytesIO(('' if io_file else stdin).encode()), encoding='utf-8')
    sys.stdout = io.StringIO()
    try:
        exec(compile(tree, 'bai.py', 'exec'), env)
    except SystemExit:
        pass
    finally:
        sys.stdin, sys.stdout = saved[:2]
        sys.setrecursionlimit(saved[2])
    return seen


class _Enough(BaseException):
    """Đã lấy được tham số, không cần chạy lời giải."""


def values_from_call(name, expression, env):
    """Các tham số trong lời gọi hàm của test: {tên: [giá trị]}."""
    signature = inspect.signature(env[name])

    def spy(*args, **kwargs):
        bound = signature.bind(*args, **kwargs)
        bound.apply_defaults()
        raise _Enough({k: [v] for k, v in bound.arguments.items()})

    try:
        eval(expression, {**env, name: spy})
    except _Enough as call:
        return call.args[0]
    return {}


def _tuple_fields(text, seen):
    """Đề ghi "gồm các bộ (u, v, w)" thì u, v, w là từng cột của danh sách đó."""
    for m in re.finditer(r'[(\[]([^\W\d]\w*(?:, ?[^\W\d]\w*)+)[)\]]', text):
        names = [x.strip() for x in m[1].split(',')]
        if len(set(names)) < len(names) or any(n in seen for n in names):
            continue
        rows = [r for values in list(seen.values()) for value in values if isinstance(value, (list, tuple))
                for r in ([value] if _is_row(value, len(names)) and isinstance(value, tuple) else value)
                if _is_row(r, len(names))]
        for i, n in enumerate(names if rows else []):
            seen[n] = [r[i] for r in rows]


def _is_row(value, size):
    return isinstance(value, (list, tuple)) and len(value) == size and not any(isinstance(x, (list, tuple)) for x in value)


def _sizes(text, seen):
    """n, m không phải tham số thì là số phần tử, số hàng, số cột của danh sách đầu tiên."""
    big = next((v[0] for v in seen.values() if v and isinstance(v[0], (list, str))), None)
    if big is None:
        return
    table = bool(big) and isinstance(big, list) and isinstance(big[0], (list, str))
    order = re.search(r'\b([mn]) ?[x×] ?([mn])\b', text)
    rows, columns = order.groups() if order and order[1] != order[2] else ('n', 'm')
    if not any(k in seen for k in (rows, rows.upper())):
        seen[rows] = [len(big)]
    if table and not any(k in seen for k in (columns, columns.upper())):
        seen[columns] = [len(big[0])]


def _table(stdin):
    """Dữ liệu vào thành bảng: mỗi dòng là danh sách các số và chữ."""
    return [[_as_number(x) for x in re.split(r'[\s,]+', line.strip())] for line in stdin.strip().split('\n')]


def values_of(item, name, test, env, text, extra):
    """Giá trị mọi biến mà đề nhắc tới trong một test. extra là biến phải tính thêm: {tên: biểu thức}."""
    seen = values_from_call(name, test['callExpr'], env) if name else values_from_program(item, test.get('stdin') or '')
    _tuple_fields(text, seen)
    _sizes(text, seen)
    if extra:
        known = {**MATH, **{k: v[0] for k, v in seen.items() if v}, 'dong': None if name else _table(test['stdin'])}
        seen |= {key: [eval(expression, known)] for key, expression in extra.items()}
    return seen


# ---------------------------------------------------------------- điều kiện dạng so sánh

TOKEN = re.compile(r'\s*(?:(\d+(?:\.\d+)?)|([^\W\d]\w*(?:\[[^\]\n]*\])*)|(<=|>=|!=|==|<|>|≤|≥|≠)|(\*\*|//|[-+*/%^()|,²³]))')
SIGNS = {'≤': '<=', '≥': '>=', '≠': '!='}
POWERS = {'^': '**', '²': '** 2', '³': '** 3'}


def resolve(word, seen):
    """Tên trong đề ứng với biến nào: a[i], a_i, a_ij là một phần tử của a; N là n."""
    base = re.split(r'\[', word)[0]
    for name in (base, base.lower(), base.upper()):
        if name in seen or name in MATH:
            return f'{name}__phan_tu' if '[' in word else name
    short = re.fullmatch(r'([^\W\d]+?)_?(?:i|ij|j|\{\w+\})', base) if '_' in base else None
    for name in (short[1], short[1].lower(), short[1].upper()) if short else ():
        if name in seen:
            return f'{name}__phan_tu'
    return None


def _runs(text, seen):
    """Cắt đề thành các đoạn chỉ gồm số, tên biến của bài và phép toán; chữ của câu văn là ranh giới."""
    runs, run, at, unknown = [], [], 0, set()
    while at < len(text):
        m = TOKEN.match(text, at)
        if not m:
            runs.append(run)
            run, at = [], at + 1
            continue
        at = m.end()
        number, word, sign, op = m.groups()
        name = word and resolve(word, seen)
        if number:
            run.append(('num', number))
        elif word == 'mũ':
            run.append(('op', '**'))
        elif name:
            run.append(('name', name))
        elif word:
            run.append(('?', word))
            runs.append(run)
            run = [('?', word)]
        elif sign:
            run.append(('cmp', SIGNS.get(sign, sign)))
        else:
            run.append(('op', POWERS.get(op, op)))
    runs.append(run)
    kept = []
    for r in runs:
        # Một vế là chữ lạ thì bỏ vế đó, nhưng chữ lạ so với một con số thì ghi lại vì có thể là giới hạn
        for i, (kind, value) in enumerate(r):
            beside = r[i + 1:i + 3], r[max(i - 2, 0):i][::-1]
            if kind == '?' and any([t[0] for t in two] == ['cmp', 'num'] for two in beside):
                unknown.add(value)
        r = [t for t in r if t[0] != '?']
        if any(kind == 'cmp' for kind, _ in r):
            kept.append(r)
    return kept, unknown


def _cut_at_prose_brackets(tokens):
    """Cắt tại dấu ngoặc của câu văn như n (1 <= n <= 10), giữ dấu ngoặc của biểu thức như (n - 1) // 2."""
    stack, bad = [], set()
    for i, (_, text) in enumerate(tokens):
        if text == '(':
            stack.append(i)
        elif text == ')':
            j = stack.pop() if stack else None
            if j is None:
                bad.add(i)
            elif j and tokens[j - 1][1] in MATH:
                continue  # lời gọi hàm như min(m, n)
            elif any(kind == 'cmp' or value == ',' for kind, value in tokens[j:i]):
                bad |= {i, j}
    bad |= set(stack)
    parts = [[]]
    for i, token in enumerate(tokens):
        if i in bad:
            parts.append([])
        else:
            parts[-1].append(token)
    return [p for p in parts if any(kind == 'cmp' for kind, _ in p)]


def _split(tokens, is_mark):
    parts, marks, depth = [[]], [], 0
    for token in tokens:
        depth += (token[1] == '(') - (token[1] == ')')
        if depth == 0 and is_mark(token):
            marks.append(token[1])
            parts.append([])
        else:
            parts[-1].append(token)
    return parts, marks


def _expression(tokens):
    """Biểu thức Python của một vế, |x| thành abs(x). None nếu không phải biểu thức."""
    text, inside = '', False
    for _, t in tokens:
        text += (' )' if inside else ' abs(') if t == '|' else f' {t}'
        inside ^= t == '|'
    text = text.strip()
    try:
        return ast.unparse(ast.parse(text, mode='eval')) if text else None
    except SyntaxError:
        return None


def relations(text, seen):
    """Mọi quan hệ so sánh ghi trong đề [(vế trái, dấu, vế phải)] và các tên không ứng với biến nào."""
    found = []
    runs, unknown = _runs(re.sub(r'(\d+) [x×] (?=10 ?(?:\^|\*\*|mũ))', r'\1 * ', text), seen)
    is_name = lambda term: [kind for kind, value in term if value != '|'] == ['name']
    for run in (part for r in runs for part in _cut_at_prose_brackets(r)):
        pieces = [_split(p, lambda t: t[0] == 'cmp') for p in _split(run, lambda t: t[1] == ',')[0]]
        i = 0
        while i < len(pieces):
            # "1 <= a, b <= 9" là một chuỗi có vế giữa gồm hai tên, còn "k >= 0, m <= 5" là hai điều kiện
            terms, signs = [[t] for t in pieces[i][0]], list(pieces[i][1])
            while i + 1 < len(pieces):
                next_terms, next_signs = pieces[i + 1]
                joins = is_name(terms[-1][-1]) and is_name(next_terms[0])
                if not joins or (signs and next_signs and any(kind == 'name' for kind, _ in terms[0][0])):
                    break
                terms[-1].append(next_terms[0])
                terms += [[t] for t in next_terms[1:]]
                signs += next_signs
                i += 1
            i += 1
            for left, sign, right in zip(terms, signs, terms[1:]):
                for x, y in itertools.product(map(_expression, left), map(_expression, right)):
                    # Dấu != chỉ loại trừ một trường hợp, không phải mốc
                    if x and y and sign != '!=' and re.search(r'[^\W\d]', x + y) and (x, sign, y) not in found:
                        found.append((x, sign, y))
    return found, unknown


def _elements(value):
    """Mọi giá trị đơn nằm trong danh sách, kể cả danh sách lồng nhau."""
    if isinstance(value, (list, tuple, set)):
        for x in value:
            yield from _elements(x)
    elif isinstance(value, dict):
        yield from _elements(list(value.values()))
    else:
        yield value


def _as_number(value):
    """Lời giải giữ số ở dạng chữ, ví dụ n = input() rồi duyệt từng chữ số."""
    if isinstance(value, str) and len(value) <= 40 and re.fullmatch(r'-?\d+(\.\d+)?', value):
        return float(value) if '.' in value else int(value)
    return value


def _column(name, seen, sized):
    """Các giá trị của một biến. Đề viết "gia >= 1" với gia là danh sách thì hiểu là mọi phần tử của gia."""
    if name in sized:
        return seen.get(name, [])
    base = name.removesuffix('__phan_tu')
    values = seen.get(base, [])
    is_list = values and isinstance(values[0], (list, tuple, set, dict))
    return [_as_number(v) for v in (_elements(values) if base != name or is_list else values)]


def _few(column):
    """Vài trăm giá trị tiêu biểu, luôn có giá trị nhỏ nhất và lớn nhất."""
    values = list(dict.fromkeys(v for v in column if isinstance(v, (int, float, str))))
    if len(values) <= MAX_PAIRED:
        return values
    try:
        values.sort()
    except TypeError:
        return values[:MAX_PAIRED]
    return values[:MAX_PAIRED // 2] + values[-MAX_PAIRED // 2:]


def _cases(names, seen, sized=()):
    """Các bộ giá trị của những biến này trong một test. sized là các biến được lấy len()."""
    columns = [_column(n, seen, sized) for n in names]
    if not all(columns):
        return []
    sizes = {len(c) for c in columns if len(c) > 1}
    if len(names) == 1 and columns[0] and isinstance(columns[0][0], (int, float)):
        return [(v,) for v in _few(columns[0])]
    if len(sizes) <= 1:
        size = max(sizes, default=1)
        return zip(*(c * size if len(c) == 1 else c for c in columns))
    return itertools.product(*map(_few, columns))


def closest(relation, tests):
    """Test nào gần mốc của điều kiện nhất: (đã chạm mốc, vế trái, vế phải), None nếu không tính được."""
    left, sign, right = relation
    code = compile(f'({left}, {right})', 'điều kiện', 'eval')
    names = [n for n in code.co_names if n not in MATH]
    sized = re.findall(r'len\((\w+)\)', left + right)
    best = None
    for seen in tests:
        for case in _cases(names, seen, sized):
            try:
                a, b = eval(code, MATH, dict(zip(names, case)))
                gap = abs(a - b)
            except (TypeError, ValueError, ArithmeticError):
                continue
            if best is None or gap < best[0]:
                best = (gap, a, b)
            # Với dấu < thì hai số nguyên liền nhau cũng là sát mốc
            if gap == 0 or (sign in ('<', '>') and gap <= 1):
                return True, a, b
    return best and (False, *best[1:])


# ---------------------------------------------------------------- điều kiện viết bằng chữ

NUMBER = r'\d+(?!\d)(?:\s*(?:\*\*|\^|mũ)\s*\d+|(?! ?(?:mũ|\^|\*\*)))'
AT_MOST = re.compile(rf'(?:tối đa|không quá|nhiều nhất|dài tới|có thể tới|lên tới|cỡ|tới)\s+({NUMBER})(?:\s*[x×]\s*({NUMBER}))?'
                     r'(?:\s+[^\W\d]+){0,2}', re.IGNORECASE)


def number(text):
    base, *power = re.split(r'\*\*|\^|mũ', text)
    return int(base) ** int(power[0]) if power else int(base)


def lengths(value):
    """Số phần tử, số ký tự của giá trị và của mọi giá trị nằm bên trong."""
    if isinstance(value, str):
        yield len(value)
    elif isinstance(value, (list, tuple, set, dict)):
        yield len(value)
        for x in (value.values() if isinstance(value, dict) else value):
            yield from lengths(x)


def said_sizes(text):
    """Số lượng lớn nhất ghi bằng chữ: [(đoạn trong đề, số, số thứ hai nếu là bảng)]."""
    found = []
    for m in AT_MOST.finditer(text):
        first, second = number(m[1]), m[2] and number(m[2])
        # "2 x 10^5" là một số, còn "300 x 300" là kích thước bảng
        is_product = bool(second) and not m[2].strip().isdigit()
        found.append((m[0], first * second, None) if is_product else (m[0], first, second))
    return found


# "từ 10000 đến 99999", "(0–23)", "trong đoạn [0, 100]"; nói về chữ số, ký tự thì là độ dài của từng phần trong xâu
RANGE = re.compile(rf'(?:(?:từ|khoảng|đoạn|\()\s*(-?{NUMBER})\s*(?:đến|tới|–|\.\.)|(?:đoạn|khoảng) \[(-?{NUMBER}),)\s*({NUMBER})'
                   r'(\s+(?:chữ số|ký tự|chữ cái))?', re.IGNORECASE)


def said_ranges(text):
    """Khoảng giá trị ghi bằng chữ: [(đoạn trong đề, số đầu, số cuối, nói về độ dài)]."""
    return [(m[0], number(m[1] or m[2]), number(m[3]), bool(m[4])) for m in RANGE.finditer(text)]


def shows(value, test, seen, is_length):
    """Số này có trong dữ liệu vào (giá trị, độ dài, một phần của xâu) hoặc trong kết quả của test không."""
    data = test.get('callExpr') or test['stdin']
    if is_length:
        # Dữ liệu nhập có thể gồm cả ký hiệu, như "AT??G", hoặc là cả một dòng có dấu cách
        typed = test.get('stdin') or ''
        return value in map(len, re.findall(r'\w+', data) + typed.split() + typed.split('\n'))
    shown = f"{data} {test.get('expectedStdout') or test.get('expectedReturnRepr')}"
    return bool(re.search(rf'(?<![\d.]){value}(?:\.0+)?(?![\d.])', shown)) or value >= 0 and reaches(value, None, seen) == value


def _totals(value):
    """Tổng của mỗi danh sách số, cho đề ghi "tổng không quá ..."."""
    if isinstance(value, (list, tuple)):
        if value and all(isinstance(x, int) for x in value):
            yield sum(value)
        elif value and all(isinstance(x, str) for x in value):
            yield sum(map(len, value))
        for x in value:
            yield from _totals(x)


def reaches(size, second, seen, lines=()):
    """Trong test có danh sách, xâu, tổng hay số nào đạt đúng mức lớn nhất không. Trả về số gần nhất."""
    found = {n for values in seen.values() for v in values for n in lengths(v)}
    found |= {v for name in seen for v in _column(name, seen, ()) if isinstance(v, int)}
    found |= {n for values in seen.values() for v in [values, *values] for n in _totals(v)}
    found |= set(map(len, lines))
    if second and not {size, second} <= found:
        found.discard(size)
    return max((n for n in found if n <= size), default=0)


# ---------------------------------------------------------------- điều kiện nói bằng lời

MAY = re.compile(r'(?:có thể|kể cả|cho phép|chưa sắp xếp)[^.;)\n]{0,60}', re.IGNORECASE)


KEEPS_INPUT = re.compile(r'(?:danh sách|bảng|từ điển) mới|không (?:được )?(?:sửa|làm thay đổi) (?:danh sách|bảng|từ điển|\w+\b)',
                         re.IGNORECASE)


def looks_back(expression):
    """Lời gọi dạng (lambda a: (ham(a), a))([3, 1, 2]) xem lại dữ liệu sau khi gọi hàm."""
    call = ast.parse(expression, mode='eval').body
    if not (isinstance(call, ast.Call) and isinstance(call.func, ast.Lambda) and isinstance(call.func.body, ast.Tuple)):
        return False
    given = {a.arg for a in call.func.args.args}
    return any(isinstance(part, ast.Name) and part.id in given for part in call.func.body.elts)


def _parts(value):
    """value và mọi thứ nằm trong nó."""
    yield value
    if isinstance(value, dict):
        value = list(value.items())
    if isinstance(value, (list, tuple, set, frozenset)):
        for x in value:
            yield from _parts(x)


def _is_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _is_negative(value):
    return _is_number(value) and value < 0 or isinstance(value, str) and re.search(r'(?:^|[^\w)])-\s?\d', value)


def _repeats(value):
    """Danh sách có phần tử trùng. Hai cạnh (u, v) và (v, u) cũng là trùng."""
    if not isinstance(value, (list, tuple)) or len(value) < 2:
        return False
    keys = [repr(sorted(x[:2], key=str)) if isinstance(x, (list, tuple)) and len(x) > 1 else repr(x) for x in value]
    return len(set(keys)) < len(keys)


def _is_unsorted(value):
    try:
        return isinstance(value, (list, tuple)) and len(value) > 1 and list(value) != sorted(value)
    except TypeError:
        return False


# Đề nói dữ liệu có thể có gì: {tên gọi: (cách viết trong đề, cách nhận ra trong dữ liệu)}
KINDS = {
    'số âm': (r'âm\b', _is_negative),
    'số 0': (r'(?<![\d.])0\b', lambda v: _is_number(v) and v == 0),
    'giá trị trùng nhau': (r'^(?!.*(?:\bđể\b|số lần|không có)).*(?:trùng|lặp|song song)', _repeats),
    'khuyên': (r'khuyên', lambda v: isinstance(v, (list, tuple)) and len(v) in (2, 3) and v[0] == v[1]),
    'phần dữ liệu rỗng': (r'(?<!tập )rỗng|trống', lambda v: not _is_number(v) and v in ('', [], (), {})),
    'dấu cách thừa': (r'(?:khoảng trắng|dấu cách) thừa|thừa dấu cách',
                      lambda v: isinstance(v, str) and ('  ' in v or v != v.strip())),
    'thứ tự lộn xộn': (r'chưa sắp xếp', _is_unsorted),
}


def worded_kinds(text):
    """Các kiểu dữ liệu đề báo trước bằng lời: [(nguyên văn, tên gọi)]."""
    return [(m[0].strip(), kind) for m in MAY.finditer(text) for kind, (wording, _) in KINDS.items()
            if re.search(wording, m[0], re.IGNORECASE)]


def has_kind(kind, test, seen):
    """Một test có kiểu dữ liệu đó không. "Có thể âm" đôi khi nói về kết quả nên xem cả kết quả."""
    fits = KINDS[kind][1]
    if test.get('callExpr'):
        values = [v for same_name in seen.values() for v in same_name]
    else:
        values = [*test['stdin'].removesuffix('\n').split('\n'), _table(test['stdin'])]
    return any(fits(p) for v in values for p in _parts(v)) or (
        kind == 'số âm' and bool(_is_negative(test.get('expectedStdout') or test.get('expectedReturnRepr') or '')))
