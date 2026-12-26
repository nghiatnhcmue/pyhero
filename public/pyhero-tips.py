"""Góp ý cách viết cho một đoạn code đã chạy được: chỗ dễ gây lỗi về sau, chỗ thừa, chỗ viết gọn hơn được.

Chỉ đọc cây cú pháp, không chạy code. Mỗi góp ý phải đúng trong mọi trường hợp nó được đưa ra,
nên chỗ nào không chắc thì bỏ qua. pyhero_tips ở cuối tệp là hàm được gọi từ ngoài.
"""
import ast
import builtins
import io
import re
import tokenize

MAX_TIPS = 3
MAX_LINE = 79

_checks = []


def _tip(name, since, weight):
    """Ghi tên một phép kiểm tra. since: Unit bắt đầu góp ý. weight: số nhỏ được nói trước."""
    def register(check):
        _checks.append((name, since, weight, check))
        return check
    return register


BUILTIN_RENAMES = {
    'abs': 'tri_tuyet_doi', 'dict': 'bang', 'float': 'so_thuc', 'input': 'du_lieu', 'int': 'so', 'len': 'do_dai',
    'list': 'ds', 'map': 'anh_xa', 'max': 'lon_nhat', 'min': 'nho_nhat', 'print': 'ket_qua', 'range': 'day_so',
    'round': 'lam_tron', 'set': 'tap', 'sorted': 'da_xep', 'str': 'chu', 'sum': 'tong', 'tuple': 'bo',
}
SIGNS = {
    ast.Eq: '==', ast.NotEq: '!=', ast.Lt: '<', ast.LtE: '<=', ast.Gt: '>', ast.GtE: '>=',
    ast.In: 'in', ast.NotIn: 'not in', ast.Is: 'is', ast.IsNot: 'is not',
}
OPPOSITE = {
    ast.Eq: ast.NotEq, ast.NotEq: ast.Eq, ast.Lt: ast.GtE, ast.GtE: ast.Lt, ast.Gt: ast.LtE, ast.LtE: ast.Gt,
    ast.In: ast.NotIn, ast.NotIn: ast.In, ast.Is: ast.IsNot, ast.IsNot: ast.Is,
}
SHORT_ASSIGN = {ast.Add: '+=', ast.Sub: '-=', ast.Mult: '*=', ast.Div: '/=', ast.FloorDiv: '//=', ast.Mod: '%=', ast.Pow: '**='}
CHANGES_LIST = {'append', 'clear', 'extend', 'insert', 'pop', 'remove', 'reverse', 'sort'}
GIVES_ONE_VALUE = {'abs', 'float', 'int', 'len', 'max', 'min', 'ord', 'round', 'str', 'sum'}
NO_SIDE_EFFECT = {'abs', 'float', 'int', 'len', 'list', 'max', 'min', 'round', 'set', 'sorted', 'str', 'sum', 'tuple'}
SCOPES = (ast.FunctionDef, ast.Lambda)


def _same(a, b):
    return ast.dump(a) == ast.dump(b)


def _called(node):
    """Tên hàm khi node là lời gọi hàm trực tiếp như len(a)."""
    return node.func.id if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) else None


def _method(node):
    """Tên phương thức khi node là lời gọi như a.append(x)."""
    return node.func.attr if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) else None


def _has(node, kinds):
    return any(isinstance(n, kinds) for n in ast.walk(node))


def _is_number(node, value):
    return isinstance(node, ast.Constant) and type(node.value) is int and node.value == value


def _single_compare(node, *ops):
    """node là đúng một phép so sánh, ví dụ x > 3 (không phải 1 < x < 3)."""
    return isinstance(node, ast.Compare) and len(node.ops) == 1 and (not ops or isinstance(node.ops[0], ops))


def _gives_bool(node):
    if isinstance(node, ast.BoolOp):
        return all(map(_gives_bool, node.values))
    return isinstance(node, ast.Compare) or (isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.Not))


class _Code:
    """Đoạn code đang xem, kèm vài cách tra cứu hay dùng."""

    def __init__(self, source):
        self.source = source
        self.lines = source.split('\n')
        self.tree = ast.parse(source)
        self.nodes = list(ast.walk(self.tree))
        self.parent = {child: node for node in self.nodes for child in ast.iter_child_nodes(node)}
        self.blocks = [
            block for node in self.nodes for field in ('body', 'orelse', 'finalbody')
            if isinstance(block := getattr(node, field, None), list) and block]
        self.tokens = list(tokenize.generate_tokens(io.StringIO(source).readline))

    def of(self, *kinds):
        return (n for n in self.nodes if isinstance(n, kinds))

    def text(self, node):
        return ast.get_source_segment(self.source, node) or ast.unparse(node)

    def swapped(self, node, new):
        """Dòng chứa node, trong đó node được thay bằng đoạn khác. Node dài nhiều dòng thì không viết lại được."""
        if node.lineno != node.end_lineno:
            return None
        # Vị trí trong cây cú pháp tính theo byte, chữ có dấu chiếm nhiều byte
        raw = self.lines[node.lineno - 1].encode()
        return (raw[:node.col_offset] + new.encode() + raw[node.end_col_offset:]).decode().strip()

    def is_elif(self, node):
        """node là một nhánh elif chứ không phải lệnh if đứng riêng."""
        return self.lines[node.lineno - 1].encode()[node.col_offset:].startswith(b'elif')

    def above(self, node):
        """Các nút bao ngoài, từ gần tới xa."""
        while node in self.parent:
            node = self.parent[node]
            yield node

    def scope(self, node):
        return next((n for n in self.above(node) if isinstance(n, SCOPES)), self.tree)

    def names(self, name, ctx=ast.Load, inside=None):
        nodes = ast.walk(inside) if inside is not None else self.nodes
        return [n for n in nodes if isinstance(n, ast.Name) and n.id == name and isinstance(n.ctx, ctx)]

    def changed_in(self, nodes):
        """Tên các biến bị gán lại hoặc bị thêm bớt phần tử trong những câu lệnh này."""
        found = set()
        for n in (n for stmt in nodes for n in ast.walk(stmt)):
            if isinstance(n, ast.Name) and not isinstance(n.ctx, ast.Load):
                found.add(n.id)
            elif isinstance(n, ast.Subscript) and not isinstance(n.ctx, ast.Load) and isinstance(n.value, ast.Name):
                found.add(n.value.id)
            elif _method(n) and isinstance(n.func.value, ast.Name):
                found.add(n.func.value.id)
        return found

    def opposite(self, test):
        """Điều kiện ngược lại, viết sao cho dễ đọc nhất."""
        if _single_compare(test):
            sign = SIGNS[OPPOSITE[type(test.ops[0])]]
            return f'{self.text(test.left)} {sign} {self.text(test.comparators[0])}'
        if isinstance(test, ast.UnaryOp) and isinstance(test.op, ast.Not):
            return self.text(test.operand)
        simple = isinstance(test, (ast.Name, ast.Call, ast.Attribute, ast.Subscript))
        return f'not {self.text(test)}' if simple else f'not ({self.text(test)})'

    def joined(self, *tests):
        """Nối các điều kiện bằng and, thêm ngoặc cho vế có or."""
        return ' and '.join(
            f'({self.text(t)})' if isinstance(t, ast.IfExp) or (isinstance(t, ast.BoolOp) and isinstance(t.op, ast.Or))
            else self.text(t) for t in tests)

    def pairs(self):
        """Mọi cặp câu lệnh đứng liền nhau trong cùng một khối."""
        return (pair for block in self.blocks for pair in zip(block, block[1:]))


def _names_in(node):
    return {n.id for n in ast.walk(node) if isinstance(n, ast.Name)}


def _plain_assign(node):
    """x = ... với đúng một tên biến ở bên trái. Trả về tên biến."""
    if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
        return node.targets[0].id
    return None


# ---------------------------------------------------------------------------
# Chỗ dễ gây lỗi

@_tip('luon-dung', since=3, weight=0)
def _always_true(code):
    for n in code.of(ast.BoolOp):
        if not isinstance(n.op, ast.Or) or not _single_compare(n.values[0], ast.Eq):
            continue
        first = n.values[0]
        alone = [v for v in n.values[1:] if isinstance(v, ast.Constant) and v.value and v.value is not True]
        if alone:
            left = code.text(first.left)
            better = ' or '.join(f'{left} == {code.text(v)}' if v in alone else code.text(v) for v in n.values)
            yield n, f'{code.text(alone[0])} đứng một mình thì luôn được coi là đúng, nên cả điều kiện này lúc nào cũng đúng.', \
                code.swapped(n, better)


@_tip('is-voi-gia-tri', since=1, weight=0)
def _is_with_value(code):
    for n in code.of(ast.Compare):
        if _single_compare(n, ast.Is, ast.IsNot):
            sides = (n.left, n.comparators[0])
            if any(isinstance(s, ast.Constant) and isinstance(s.value, (int, float, str)) and not isinstance(s.value, bool)
                   for s in sides):
                sign = '==' if isinstance(n.ops[0], ast.Is) else '!='
                yield n, 'is hỏi hai bên có phải cùng một đối tượng không, chứ không so giá trị. Muốn so giá trị thì dùng ' + sign + '.', \
                    code.swapped(n, f'{code.text(n.left)} {sign} {code.text(n.comparators[0])}')


@_tip('mac-dinh-dung-chung', since=8, weight=0)
def _shared_default(code):
    for n in code.of(ast.FunctionDef):
        for default in [*n.args.defaults, *filter(None, n.args.kw_defaults)]:
            if isinstance(default, (ast.List, ast.Dict, ast.Set)) or _called(default) in ('list', 'dict', 'set'):
                yield default, 'Giá trị mặc định này chỉ được tạo một lần rồi dùng chung cho mọi lần gọi hàm, nên lần gọi sau thấy cả ' \
                    'phần tử của lần gọi trước. Hãy đặt None rồi tạo mới ở trong hàm.', code.swapped(default, 'None')


@_tip('trung-ten', since=1, weight=1)
def _shadowed(code):
    own = [(n, n.name) for n in code.of(ast.FunctionDef)] + [(n, n.arg) for n in code.of(ast.arg)] + [
        (n, n.id) for n in code.of(ast.Name) if isinstance(n.ctx, ast.Store)]
    for n, name in own:
        if name in BUILTIN_RENAMES:
            new = BUILTIN_RENAMES[name]
            better = code.swapped(n, new) if isinstance(n, ast.Name) else None
            yield n, f'{name} là tên hàm có sẵn của Python. Đặt trùng thì về sau không gọi {name}(...) được nữa, nên chọn tên khác, ' \
                f'ví dụ {new}.', better


@_tip('khong-toi-duoc', since=5, weight=1)
def _unreachable(code):
    words = {ast.Return: 'return', ast.Break: 'break', ast.Continue: 'continue', ast.Raise: 'raise'}
    for before, after in code.pairs():
        word = words.get(type(before))
        if word:
            yield after, f'Dòng này nằm sau {word} trong cùng một khối nên không bao giờ được chạy.', None


@_tip('khong-tac-dung', since=1, weight=1)
def _no_effect(code):
    own = {n.name for n in code.of(ast.FunctionDef)}
    for n in code.of(ast.Expr):
        v = n.value
        if isinstance(v, ast.Attribute) or (isinstance(v, ast.Name) and (v.id in own or hasattr(builtins, v.id))):
            yield n, 'Viết tên hàm mà thiếu cặp ngoặc () thì hàm không được gọi, dòng này không làm gì cả.', code.text(v) + '()'
        elif isinstance(v, (ast.Compare, ast.Name, ast.BinOp, ast.Subscript)):
            yield n, 'Dòng này tính xong rồi bỏ đi, không in ra và cũng không lưu lại.', None


@_tip('gan-chinh-no', since=1, weight=1)
def _self_assign(code):
    for n in code.of(ast.Assign):
        if _plain_assign(n) and isinstance(n.value, ast.Name) and n.value.id == _plain_assign(n):
            yield n, 'Gán một biến cho chính nó thì không thay đổi gì, bỏ dòng này đi được.', None


@_tip('except-trong', since=8, weight=1)
def _bare_except(code):
    for n in code.of(ast.Try):
        for handler in n.handlers:
            if handler.type is None:
                inside = [c for stmt in n.body for c in ast.walk(stmt)]
                errors = []
                if any(_called(c) in ('int', 'float') for c in inside):
                    errors.append('ValueError')
                if any(isinstance(c, ast.BinOp) and isinstance(c.op, (ast.Div, ast.FloorDiv, ast.Mod))
                       and not isinstance(c.left, ast.Constant) for c in inside):
                    errors.append('ZeroDivisionError')
                names = errors[0] if len(errors) == 1 else f"({', '.join(errors)})"
                yield handler, 'except: bắt mọi loại lỗi, kể cả lỗi do gõ nhầm tên biến, nên lúc sai rất khó tìm. Hãy ghi rõ loại lỗi ' \
                    'cần bắt.', f'except {names}:' if errors else None


@_tip('quen-dong-tep', since=23, weight=1)
def _file_left_open(code):
    managed = {id(item.context_expr) for n in code.of(ast.With) for item in n.items}
    closed = {n.func.value.id for n in code.of(ast.Call) if _method(n) == 'close' and isinstance(n.func.value, ast.Name)}
    for n in code.of(ast.Assign):
        name = _plain_assign(n)
        if name and _called(n.value) == 'open' and id(n.value) not in managed and name not in closed:
            yield n, f'Tệp {name} mở ra mà chưa đóng thì có khi nội dung chưa kịp ghi xuống đĩa. Dùng with thì Python tự đóng.', \
                f'with {code.text(n.value)} as {name}:'


# ---------------------------------------------------------------------------
# Chỗ thừa

@_tip('bien-thua', since=1, weight=2)
def _unused_variable(code):
    declared = {name for n in code.of(ast.Global, ast.Nonlocal) for name in n.names}
    seen = set()
    for n in code.of(ast.Assign):
        name = _plain_assign(n)
        if not name or name in seen or name in declared or name.startswith('_') or code.names(name):
            continue
        calls = [c for c in ast.walk(n.value) if isinstance(c, ast.Call)]
        # Lệnh đọc dữ liệu thì vẫn cần, dù giá trị đọc được không dùng tới
        if all(_called(c) in NO_SIDE_EFFECT for c in calls) and not _has(n.value, ast.Lambda):
            seen.add(name)
            yield n, f'Biến {name} được gán giá trị nhưng không dùng ở đâu. Xem lại có thiếu bước nào không, nếu không thì bỏ đi.', None


@_tip('import-thua', since=9, weight=2)
def _unused_import(code):
    for n in code.of(ast.Import, ast.ImportFrom):
        for alias in n.names:
            name = (alias.asname or alias.name).split('.')[0]
            if name != '*' and not code.names(name):
                yield n, f'{name} được import nhưng không dùng tới, bỏ đi được.', None


@_tip('cham-phay', since=1, weight=2)
def _semicolon(code):
    for i, token in enumerate(code.tokens):
        if token.type == tokenize.OP and token.string == ';':
            line = token.line.rstrip('\n')
            at_end = code.tokens[i + 1].type in (tokenize.NEWLINE, tokenize.COMMENT, tokenize.ENDMARKER)
            note = 'Python không cần dấu ; ở cuối dòng.' if at_end else 'Mỗi lệnh nằm trên một dòng riêng thì dễ đọc và dễ dò lỗi hơn.'
            cut = token.start[1]
            better = f'{line[:cut].rstrip()}{line[cut + 1:].rstrip()}' if at_end else f'{line[:cut].rstrip()}\n{line[cut + 1:].strip()}'
            yield token.start[0], note, None if ';' in better or not at_end and ':' in line[:cut] else better.strip()


@_tip('so-voi-true', since=3, weight=2)
def _compare_with_bool(code):
    for n in code.of(ast.Compare):
        value = n.comparators[0]
        if _single_compare(n, ast.Eq, ast.NotEq, ast.Is, ast.IsNot) and isinstance(value, ast.Constant) and isinstance(value.value, bool):
            wants_true = value.value == isinstance(n.ops[0], (ast.Eq, ast.Is))
            better = code.text(n.left) if wants_true else code.opposite(n.left)
            yield n, f'{code.text(n.left)} đã là True hoặc False rồi, không cần so sánh thêm lần nữa.', code.swapped(n, better)


@_tip('ngoac-thua', since=3, weight=3)
def _extra_parens(code):
    for i, token in enumerate(code.tokens):
        if token.string not in ('if', 'elif', 'while') or token.type != tokenize.NAME or code.tokens[i + 1].string != '(':
            continue
        depth = 0
        for end in range(i + 1, len(code.tokens)):
            part = code.tokens[end]
            depth += part.string in '([{' and part.type == tokenize.OP
            depth -= part.string in ')]}' and part.type == tokenize.OP
            if depth == 0 or part.type == tokenize.NL or (depth == 1 and part.string in (',', 'for', ':=')):
                break
        if depth == 0 and end > i + 2 and code.tokens[end + 1].string == ':':
            start, stop = code.tokens[i + 1].start[1], code.tokens[end].start[1]
            line = token.line.rstrip('\n')
            better = f'{line[:start].rstrip()} {line[start + 1:stop].strip()}{line[stop + 1:]}'
            yield token.start[0], f'Điều kiện sau {token.string} không cần cặp ngoặc tròn bao ngoài.', better.strip()


@_tip('ep-kieu-thua', since=2, weight=2)
def _useless_cast(code):
    for n in code.of(ast.Call):
        if len(n.args) != 1 or n.keywords:
            continue
        inner = n.args[0]
        if _called(n) == 'str' and _called(inner) == 'input':
            yield n, 'input() luôn trả về chuỗi, không cần đổi bằng str().', code.swapped(n, code.text(inner))
        elif _called(n) == 'int' and _called(inner) in ('int', 'len'):
            yield n, f'{_called(inner)}() đã trả về số nguyên, không cần đổi bằng int() lần nữa.', code.swapped(n, code.text(inner))


@_tip('nhanh-rong', since=3, weight=2)
def _empty_branch(code):
    for n in code.of(ast.If):
        if all(isinstance(s, ast.Pass) for s in n.orelse) and n.orelse:
            yield n.orelse[0], 'Nhánh else không làm gì thì bỏ cả nhánh đi được.', None
        elif all(isinstance(s, ast.Pass) for s in n.body) and n.orelse and not code.is_elif(n):
            yield n, 'Nhánh if không làm gì, chỉ có else làm việc. Đảo điều kiện lại thì bỏ được một nhánh.', f'if {code.opposite(n.test)}:'


@_tip('f-thua', since=7, weight=3)
def _useless_fstring(code):
    inside_spec = {id(p) for n in code.of(ast.FormattedValue) if n.format_spec for p in ast.walk(n.format_spec)}
    for n in code.of(ast.JoinedStr):
        if id(n) in inside_spec:
            continue
        values = [v for v in n.values if isinstance(v, ast.FormattedValue)]
        if not values:
            yield n, 'Chuỗi này không có chỗ nào điền giá trị nên không cần chữ f ở đầu.', None
        elif len(n.values) == 1 and values[0].conversion == -1 and values[0].format_spec is None \
                and _called(code.parent.get(n)) == 'print':
            yield n, 'print tự đổi giá trị ra chữ, không cần f-string khi chỉ in một giá trị.', code.swapped(n, code.text(values[0].value))


# ---------------------------------------------------------------------------
# Cách viết gọn hơn

@_tip('tra-ve-dieu-kien', since=8, weight=3)
def _return_condition(code):
    def answer(block):
        only = block[0] if len(block) == 1 else None
        value = getattr(only, 'value', None) if isinstance(only, ast.Return) else None
        return value.value if isinstance(value, ast.Constant) and isinstance(value.value, bool) else None

    for block in code.blocks:
        for i, n in enumerate(block):
            if not isinstance(n, ast.If) or not _gives_bool(n.test) or answer(n.body) is None:
                continue
            other = answer(n.orelse) if n.orelse else answer(block[i + 1:i + 2])
            # Nhiều lệnh if ... return nối tiếp nhau thì để vậy dễ đọc hơn
            if other is None or other == answer(n.body) or (i > 0 and isinstance(block[i - 1], ast.If)) or code.is_elif(n):
                continue
            result = code.text(n.test) if answer(n.body) else code.opposite(n.test)
            yield n, 'Điều kiện này vốn đã là True hoặc False, trả về luôn là đủ.', f'return {result}'


@_tip('hai-dieu-kien-nguoc', since=3, weight=3)
def _opposite_ifs(code):
    def is_opposite(a, b):
        if not (_single_compare(a) and _single_compare(b) and _same(a.left, b.left)):
            return False
        x, y = a.comparators[0], b.comparators[0]
        if _same(x, y):
            return OPPOSITE[type(a.ops[0])] is type(b.ops[0])
        halves = isinstance(a.left, ast.BinOp) and isinstance(a.left.op, ast.Mod) and _is_number(a.left.right, 2)
        return halves and isinstance(a.ops[0], ast.Eq) and isinstance(b.ops[0], ast.Eq) and (
            (_is_number(x, 0) and _is_number(y, 1)) or (_is_number(x, 1) and _is_number(y, 0)))

    for a, b in code.pairs():
        if isinstance(a, ast.If) and isinstance(b, ast.If) and not a.orelse and not b.orelse and is_opposite(a.test, b.test) \
                and not _has(a.test, ast.Call) and not _names_in(a.test) & code.changed_in(a.body) \
                and not isinstance(a.body[-1], (ast.Return, ast.Break, ast.Continue)):
            yield b, 'Điều kiện này luôn ngược với điều kiện ở lệnh if ngay trên, dùng else là đủ, khỏi kiểm tra lại.', 'else:'


@_tip('dung-elif', since=3, weight=3)
def _else_if(code):
    for n in code.of(ast.If):
        inner = n.orelse[0] if len(n.orelse) == 1 else None
        if isinstance(inner, ast.If) and inner.col_offset > n.col_offset:
            yield inner, 'else rồi tới if thì viết thành elif, đỡ phải thụt thêm một lần.', f'elif {code.text(inner.test)}:'


@_tip('gop-if', since=3, weight=3)
def _nested_if(code):
    for n in code.of(ast.If):
        inner = n.body[0] if len(n.body) == 1 else None
        if isinstance(inner, ast.If) and not n.orelse and not inner.orelse and not code.is_elif(n):
            better = f'if {code.joined(n.test, inner.test)}:'
            if len(better) <= MAX_LINE and '\n' not in better:
                yield n, 'Hai lệnh if lồng nhau, không có else, thì gộp thành một bằng and.', better


@_tip('khoang', since=3, weight=3)
def _chained(code):
    def ordered(n):
        """Đưa về dạng (bé, dấu, lớn)."""
        if not _single_compare(n, ast.Lt, ast.LtE, ast.Gt, ast.GtE):
            return None
        small, big = (n.left, n.comparators[0])
        if isinstance(n.ops[0], (ast.Gt, ast.GtE)):
            small, big = big, small
        return small, '<' if isinstance(n.ops[0], (ast.Lt, ast.Gt)) else '<=', big

    for n in code.of(ast.BoolOp):
        if not isinstance(n.op, ast.And):
            continue
        for i in range(len(n.values) - 1):
            first, second = n.values[i:i + 2]
            a, b = ordered(first), ordered(second)
            if not a or not b:
                continue
            if _same(b[2], a[0]):
                a, b = b, a
            if not _same(a[2], b[0]) or _has(a[2], (ast.Call, ast.Constant)):
                continue
            # n > 1 and i * i > n: viết liền thành 1 < n < i * i thì khó đọc hơn
            if _same(first.left, a[2]) and not _same(second.left, a[2]):
                continue
            chain = f'{code.text(a[0])} {a[1]} {code.text(a[2])} {b[1]} {code.text(b[2])}'
            parts = [code.text(v) for v in n.values]
            yield n, 'Python cho viết liền hai phép so sánh như trong toán.', code.swapped(n, ' and '.join([*parts[:i], chain, *parts[i + 2:]]))
            break


@_tip('phu-dinh', since=3, weight=3)
def _not_compare(code):
    for n in code.of(ast.UnaryOp):
        if isinstance(n.op, ast.Not) and _single_compare(n.operand):
            better = code.opposite(n.operand)
            yield n, f'Đổi thẳng dấu so sánh thành {SIGNS[OPPOSITE[type(n.operand.ops[0])]]} thì đọc xuôi hơn.', code.swapped(n, better)


@_tip('so-voi-none', since=6, weight=3)
def _compare_with_none(code):
    for n in code.of(ast.Compare):
        value = n.comparators[0]
        if _single_compare(n, ast.Eq, ast.NotEq) and isinstance(value, ast.Constant) and value.value is None:
            sign = 'is' if isinstance(n.ops[0], ast.Eq) else 'is not'
            yield n, f'Kiểm tra None thì dùng {sign}.', code.swapped(n, f'{code.text(n.left)} {sign} None')


@_tip('nhieu-or', since=6, weight=3)
def _many_or(code):
    for n in code.of(ast.BoolOp):
        if isinstance(n.op, ast.Or) and len(n.values) >= 3 and all(_single_compare(v, ast.Eq) for v in n.values) \
                and all(_same(v.left, n.values[0].left) for v in n.values) and not _has(n.values[0].left, ast.Call):
            options = ', '.join(code.text(v.comparators[0]) for v in n.values)
            yield n, 'So cùng một biến với nhiều giá trị thì dùng in cho gọn.', code.swapped(n, f'{code.text(n.values[0].left)} in ({options})')


@_tip('gan-gon', since=4, weight=4)
def _short_assign(code):
    for n in code.of(ast.Assign):
        name, v = _plain_assign(n), n.value
        if name and isinstance(v, ast.BinOp) and type(v.op) in SHORT_ASSIGN and isinstance(v.left, ast.Name) and v.left.id == name:
            # Với danh sách, tập hợp thì += sửa ngay trên bản cũ, không giống hẳn việc gán lại
            if not isinstance(v.right, (ast.Constant, ast.Name, ast.BinOp, ast.Subscript)) and _called(v.right) not in GIVES_ONE_VALUE:
                continue
            sign = SHORT_ASSIGN[type(v.op)]
            yield n, f'Cập nhật biến bằng chính nó thì viết gọn bằng {sign}.', f'{name} {sign} {code.text(v.right)}'


@_tip('them-phan-tu', since=6, weight=2)
def _append_one(code):
    for n in code.of(ast.Assign, ast.AugAssign):
        name = _plain_assign(n) or (isinstance(n, ast.AugAssign) and isinstance(n.op, ast.Add) and getattr(n.target, 'id', None))
        v = n.value
        if isinstance(n, ast.Assign):
            if not (isinstance(v, ast.BinOp) and isinstance(v.op, ast.Add) and isinstance(v.left, ast.Name) and v.left.id == name):
                continue
            v = v.right
        if name and isinstance(v, ast.List) and len(v.elts) == 1 and not isinstance(v.elts[0], ast.Starred):
            note = 'Thêm một phần tử thì dùng append.'
            if isinstance(n, ast.Assign):
                note = f'{name} = {name} + [...] chép lại cả danh sách mỗi lần thêm, dữ liệu lớn sẽ rất chậm. Dùng append.'
            yield n, note, f'{name}.append({code.text(v.elts[0])})'


@_tip('range-gon', since=4, weight=4)
def _short_range(code):
    for n in code.of(ast.Call):
        if _called(n) != 'range':
            continue
        if len(n.args) == 3 and _is_number(n.args[2], 1):
            yield n, 'Bước 1 là mặc định của range, không cần ghi.', code.swapped(n, f'range({code.text(n.args[0])}, {code.text(n.args[1])})')
        elif len(n.args) == 2 and _is_number(n.args[0], 0):
            yield n, 'range bắt đầu từ 0 sẵn rồi, không cần ghi số 0.', code.swapped(n, f'range({code.text(n.args[1])})')


@_tip('duyet-thang', since=6, weight=3)
def _loop_over_items(code):
    for n in code.of(ast.For):
        it = n.iter
        if not (isinstance(n.target, ast.Name) and _called(it) == 'range' and len(it.args) == 1 and _called(it.args[0]) == 'len'
                and len(it.args[0].args) == 1 and isinstance(it.args[0].args[0], ast.Name)) or n.orelse:
            continue
        i, seq = n.target.id, it.args[0].args[0].id
        uses = [u for stmt in n.body for u in code.names(i, inside=stmt)]
        spots = [code.parent[u] for u in uses]
        reads_only = all(isinstance(s, ast.Subscript) and isinstance(s.ctx, ast.Load) and s.slice is u
                         and isinstance(s.value, ast.Name) and s.value.id == seq for s, u in zip(spots, uses))
        inside = {id(u) for u in uses}
        elsewhere = [u for u in code.names(i) if id(u) not in inside and code.scope(u) is code.scope(n)
                     and not any(isinstance(p, (ast.For, ast.comprehension)) and i in _names_in(p.target) for p in code.above(u))]
        if not uses or not reads_only or elsewhere or {i, seq} & code.changed_in(n.body):
            continue
        item = next((name for name in ('x', 'gia_tri', 'phan_tu') if not code.names(name, (ast.Load, ast.Store))), None)
        if item:
            first = code.swapped(spots[0], item)
            yield n, f'Vòng lặp này chỉ cần từng phần tử của {seq}, không cần chỉ số {i}, nên duyệt thẳng danh sách.', \
                f'for {item} in {seq}:' + (f'\n    {first}' if first and spots[0].lineno > n.lineno else '')


@_tip('phan-tu-cuoi', since=6, weight=3)
def _last_item(code):
    for n in code.of(ast.Subscript):
        s = n.slice
        if isinstance(n.value, ast.Name) and isinstance(s, ast.BinOp) and isinstance(s.op, ast.Sub) and _called(s.left) == 'len' \
                and len(s.left.args) == 1 and _same(s.left.args[0], n.value) and isinstance(s.right, ast.Constant) \
                and type(s.right.value) is int and s.right.value > 0:
            yield n, 'Đếm từ cuối danh sách thì dùng chỉ số âm.', code.swapped(n, f'{n.value.id}[-{s.right.value}]')


@_tip('noi-chuoi', since=7, weight=3)
def _fstring(code):
    def parts(n):
        return parts(n.left) + parts(n.right) if isinstance(n, ast.BinOp) and isinstance(n.op, ast.Add) else [n]

    for n in code.of(ast.BinOp):
        if not isinstance(n.op, ast.Add) or isinstance(code.parent.get(n), ast.BinOp):
            continue
        pieces, out = parts(n), ''
        casts = sum(_called(p) == 'str' and len(p.args) == 1 for p in pieces)
        texts = sum(isinstance(p, ast.Constant) and isinstance(p.value, str) for p in pieces)
        if not casts or not texts:
            continue
        for p in pieces:
            if isinstance(p, ast.Constant) and isinstance(p.value, str):
                piece = p.value
                ok = not re.search(r'[{}"\\\n\t]', piece)
            else:
                piece = code.text(p.args[0]) if _called(p) == 'str' else code.text(p)
                ok = not re.search(r'[{}"\'\\!:\n]', piece) and (_called(p) == 'str' or isinstance(p, ast.Name))
                piece = f'{{{piece}}}'
            if not ok:
                break
            out += piece
        else:
            yield n, 'Dùng f-string thì khỏi phải nối từng đoạn và gọi str().', code.swapped(n, f'f"{out}"')


@_tip('for-thay-while', since=6, weight=3)
def _while_to_for(code):
    for before, n in code.pairs():
        i = _plain_assign(before)
        if not i or not isinstance(n, ast.While) or n.orelse or len(n.body) < 2 or not _single_compare(n.test, ast.Lt, ast.LtE):
            continue
        end, step = n.test.comparators[0], n.body[-1]
        if not (isinstance(n.test.left, ast.Name) and n.test.left.id == i and isinstance(step, ast.AugAssign)
                and isinstance(step.op, ast.Add) and _is_number(step.value, 1) and getattr(step.target, 'id', None) == i):
            continue
        start = before.value
        whole_start = isinstance(start, (ast.Name, ast.BinOp)) or (isinstance(start, ast.Constant) and type(start.value) is int)
        whole_end = _called(end) == 'len' or isinstance(end, ast.Name) or (isinstance(end, ast.Constant) and type(end.value) is int)
        changed = code.changed_in(n.body[:-1])
        later = [u for u in code.names(i) if u.lineno > n.end_lineno]
        if not whole_start or not whole_end or i in changed or _names_in(end) & changed or later or _has(n, ast.Continue):
            continue
        if isinstance(n.test.ops[0], ast.LtE):
            stop = str(end.value + 1) if isinstance(end, ast.Constant) else f'{code.text(end)} + 1'
        else:
            stop = code.text(end)
        args = stop if _is_number(start, 0) else f'{code.text(start)}, {stop}'
        yield n, f'Biết trước số lần lặp thì dùng for: khỏi phải tự gán {i} lúc đầu và tự tăng {i} ở cuối.', f'for {i} in range({args}):'


@_tip('while-true', since=6, weight=3)
def _while_true(code):
    for n in code.of(ast.While):
        first = n.body[0]
        if isinstance(n.test, ast.Constant) and n.test.value and isinstance(first, ast.If) and not first.orelse and not n.orelse \
                and len(first.body) == 1 and isinstance(first.body[0], ast.Break) and len(n.body) > 1:
            yield n, 'Điều kiện dừng nằm ngay đầu vòng lặp thì đưa thẳng lên while.', f'while {code.opposite(first.test)}:'


@_tip('lap-lai', since=4, weight=3)
def _repeated(code):
    for block in code.blocks:
        i = 0
        while i < len(block):
            j = i
            while j < len(block) and isinstance(block[i], (ast.Expr, ast.AugAssign)) and _same(block[i], block[j]):
                j += 1
            if j - i >= 3:
                yield block[i], f'Lệnh này được viết lại {j - i} lần, để vòng lặp làm giúp.', \
                    f'for i in range({j - i}):\n    {code.text(block[i])}'
            i = max(j, i + 1)


@_tip('tinh-tong', since=6, weight=3)
def _use_sum(code):
    for before, n in code.pairs():
        name = _plain_assign(before)
        if not name or not isinstance(n, ast.For) or n.orelse or len(n.body) != 1 or not isinstance(n.target, ast.Name) \
                or not isinstance(n.iter, ast.Name):
            continue
        step, x, seq = n.body[0], n.target.id, n.iter.id
        if isinstance(step, ast.AugAssign) and isinstance(step.op, ast.Add) and getattr(step.target, 'id', None) == name \
                and isinstance(step.value, ast.Name) and step.value.id == x and _is_number(before.value, 0):
            yield n, f'Cộng mọi phần tử của {seq} thì có sẵn hàm sum.', f'{name} = sum({seq})'
        elif isinstance(step, ast.If) and not step.orelse and len(step.body) == 1 and _plain_assign(step.body[0]) == name \
                and isinstance(step.body[0].value, ast.Name) and step.body[0].value.id == x \
                and isinstance(before.value, ast.Subscript) and isinstance(before.value.value, ast.Name) \
                and before.value.value.id == seq and _is_number(before.value.slice, 0) and _single_compare(step.test, ast.Lt, ast.Gt):
            test = step.test
            sides = [getattr(test.left, 'id', None), getattr(test.comparators[0], 'id', None)]
            if sorted(map(str, sides)) == sorted([name, x]):
                takes_bigger = (sides[0] == x) == isinstance(test.ops[0], ast.Gt)
                word, func = ('lớn', 'max') if takes_bigger else ('nhỏ', 'min')
                yield n, f'Tìm phần tử {word} nhất của {seq} thì có sẵn hàm {func}.', f'{name} = {func}({seq})'


@_tip('sap-xep-thua', since=6, weight=2)
def _sorted_for_extreme(code):
    for n in code.of(ast.Subscript):
        if _called(n.value) == 'sorted' and len(n.value.args) == 1 and not n.value.keywords:
            minus_one = isinstance(n.slice, ast.UnaryOp) and isinstance(n.slice.op, ast.USub) and _is_number(n.slice.operand, 1)
            if _is_number(n.slice, 0) or minus_one:
                func = 'max' if minus_one else 'min'
                yield n, f'Chỉ cần một phần tử thì khỏi sắp xếp cả danh sách, {func} nhanh hơn.', \
                    code.swapped(n, f'{func}({code.text(n.value.args[0])})')


@_tip('tao-danh-sach', since=12, weight=4)
def _comprehension(code):
    for before, n in code.pairs():
        name = _plain_assign(before)
        if not name or not isinstance(before.value, ast.List) or before.value.elts or not isinstance(n, ast.For) or n.orelse \
                or len(n.body) != 1:
            continue
        step, condition = n.body[0], ''
        if isinstance(step, ast.If) and not step.orelse and len(step.body) == 1:
            condition, step = f' if {code.text(step.test)}', step.body[0]
        call = getattr(step, 'value', None) if isinstance(step, ast.Expr) else None
        if _method(call) != 'append' or getattr(call.func.value, 'id', None) != name or name in _names_in(call.args[0]) | _names_in(n.iter):
            continue
        better = f'{name} = [{code.text(call.args[0])} for {code.text(n.target)} in {code.text(n.iter)}{condition}]'
        if len(better) <= MAX_LINE and '\n' not in better and name not in condition:
            yield n, 'Tạo danh sách bằng một vòng lặp ngắn thì viết gọn được trong một dòng.', better


@_tip('doc-nhieu-so', since=7, weight=3)
def _unpack_input(code):
    for block in code.blocks:
        for i, n in enumerate(block):
            name = _plain_assign(n)
            if not name or _method(n.value) != 'split' or n.value.args or _called(n.value.func.value) != 'input':
                continue
            taken = []
            for step in block[i + 1:]:
                v = step.value if _plain_assign(step) else None
                item = v.args[0] if _called(v) in ('int', 'float') and len(v.args) == 1 else None
                if not (isinstance(item, ast.Subscript) and getattr(item.value, 'id', None) == name and _is_number(item.slice, len(taken))):
                    break
                taken.append((_plain_assign(step), _called(v)))
            if len(taken) >= 2 and len(taken) == len(code.names(name)) and len({kind for _, kind in taken}) == 1:
                names = ', '.join(var for var, _ in taken)
                yield n, f'Đọc nhiều số trên một dòng thì gán thẳng vào các biến, không cần danh sách {name}.', \
                    f'{names} = map({taken[0][1]}, {code.text(n.value)})'


def _find(source, unit):
    """Mỗi loại góp ý chỉ nêu ở chỗ đầu tiên, vì sửa được một chỗ thì học sinh tự thấy những chỗ còn lại."""
    code = _Code(source)
    tips = []
    for name, since, weight, check in _checks:
        found = [(n if isinstance(n, int) else n.lineno, note, better) for n, note, better in check(code)] if unit >= since else []
        if found:
            line, note, better = min(found, key=lambda tip: tip[0])
            tips.append({'id': name, 'line': line, 'note': note, 'better': better, 'weight': weight})
    return tips


def pyhero_tips(source, unit=99, sample=None):
    """Tối đa MAX_TIPS góp ý, điều quan trọng nói trước. Lời giải mẫu cũng viết như vậy thì không góp ý."""
    try:
        tips = _find(source, unit)
        skip = {tip['id'] for tip in _find(sample, unit)} if sample else set()
        if sample and _has(ast.parse(sample), ast.While):
            skip.add('for-thay-while')
    except (SyntaxError, ValueError, tokenize.TokenError, RecursionError):
        return []
    tips = sorted((tip for tip in tips if tip['id'] not in skip), key=lambda tip: (tip['weight'], tip['line']))
    return [{key: tip[key] for key in ('id', 'line', 'note', 'better')} for tip in tips[:MAX_TIPS]]
