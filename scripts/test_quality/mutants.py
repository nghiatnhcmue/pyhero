"""Tạo các bài làm sai từ lời giải mẫu, theo những lỗi học sinh hay mắc.

Mỗi bài sai chỉ khác lời giải mẫu một chỗ: nhầm < với <=, quên một điều kiện, lệch một đơn vị,
khởi tạo giá trị lớn nhất bằng 0, coi kết quả 0 là không tìm thấy... Bộ test tốt phải bắt được
mọi bài sai cho kết quả khác lời giải mẫu trên ít nhất một dữ liệu hợp lệ.
"""
import ast

TICK = '__tick__'

COMPARE = {
    ast.Lt: (ast.LtE, ast.Gt), ast.LtE: (ast.Lt, ast.GtE), ast.Gt: (ast.GtE, ast.Lt), ast.GtE: (ast.Gt, ast.LtE),
    ast.Eq: (ast.NotEq, ast.GtE, ast.LtE), ast.NotEq: (ast.Eq, ast.Gt, ast.Lt),
    ast.In: (ast.NotIn,), ast.NotIn: (ast.In,), ast.Is: (ast.IsNot,), ast.IsNot: (ast.Is,),
}
BINARY = {
    ast.Add: (ast.Sub,), ast.Sub: (ast.Add,), ast.Mult: (ast.Add,), ast.FloorDiv: (ast.Mod, ast.Div),
    ast.Div: (ast.FloorDiv, ast.Mult), ast.Mod: (ast.FloorDiv,), ast.Pow: (ast.Mult,),
    ast.BitAnd: (ast.BitOr,), ast.BitOr: (ast.BitAnd, ast.BitXor), ast.BitXor: (ast.BitOr,),
    ast.LShift: (ast.RShift,), ast.RShift: (ast.LShift,),
}
SIGN = {
    ast.Lt: '<', ast.LtE: '<=', ast.Gt: '>', ast.GtE: '>=', ast.Eq: '==', ast.NotEq: '!=', ast.In: 'in',
    ast.NotIn: 'not in', ast.Is: 'is', ast.IsNot: 'is not', ast.Add: '+', ast.Sub: '-', ast.Mult: '*',
    ast.FloorDiv: '//', ast.Div: '/', ast.Mod: '%', ast.Pow: '**', ast.BitAnd: '&', ast.BitOr: '|',
    ast.BitXor: '^', ast.LShift: '<<', ast.RShift: '>>', ast.And: 'and', ast.Or: 'or',
}
# Gọi nhầm hàm gần giống
SWAP_NAME = {'min': 'max', 'max': 'min', 'any': 'all', 'all': 'any', 'ceil': 'floor', 'floor': 'ceil',
             'bisect_left': 'bisect_right', 'bisect_right': 'bisect_left', 'gcd': 'lcm', 'lcm': 'gcd'}
SWAP_METHOD = {'startswith': 'endswith', 'endswith': 'startswith', 'find': 'rfind', 'rfind': 'find',
               'isdigit': 'isalnum', 'isalpha': 'isalnum', 'isalnum': 'isalpha', 'isupper': 'isalpha',
               'islower': 'isalpha', 'title': 'capitalize', 'capitalize': 'title', 'upper': 'lower',
               'lower': 'upper', 'lstrip': 'strip', 'rstrip': 'strip', 'popleft': 'pop'}
# Quên bước xử lí: bỏ hẳn lời gọi, chỉ giữ lại dữ liệu
UNWRAP = {'sorted', 'set', 'abs', 'int', 'reversed', 'round', 'str', 'list'}
UNWRAP_METHOD = {'strip', 'lstrip', 'rstrip', 'lower', 'upper', 'casefold', 'replace', 'title', 'capitalize', 'copy'}


def num(value):
    return ast.Constant(value) if value >= 0 else ast.UnaryOp(ast.USub(), ast.Constant(-value))


def call(name, *args):
    return ast.Call(ast.Name(name, ast.Load()), list(args), [])


def like(node, **changes):
    fields = {**dict(ast.iter_fields(node)), **changes}
    return type(node)(**fields)


def without(items, i):
    return items[:i] + items[i + 1:]


def is_none(node):
    return isinstance(node, ast.Constant) and node.value is None


def is_power(node):
    """Số rất lớn dùng làm vô cùng: 10 ** 18"""
    return isinstance(node, ast.BinOp) and isinstance(node.op, ast.Pow) and all(
        isinstance(x, ast.Constant) for x in (node.left, node.right))


def is_start_value(node):
    """Giá trị ban đầu khi tìm lớn nhất, nhỏ nhất: a[0], float("-inf"), -10 ** 18"""
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        node = node.operand
    return (isinstance(node, ast.Subscript) and not isinstance(node.slice, ast.Slice)) or is_power(node) or (
        isinstance(node, ast.Call) and getattr(node.func, 'id', '') == 'float' and isinstance(node.args[0], ast.Constant))


def means_not_found(node):
    """Hằng số báo không tìm thấy: -1, None, "Không có". Bỏ các hằng bằng 0 hoặc rỗng và True, False."""
    try:
        value = ast.literal_eval(node)
    except ValueError:
        return False
    return value is None or (bool(value) and not isinstance(value, bool))


def zero_as_missing(value, fallback):
    return ast.BoolOp(ast.Or(), [value, fallback])


def constant_variants(node):
    v = node.value
    if isinstance(v, bool):
        return [(f'{v}→{not v}', ast.Constant(not v))]
    if isinstance(v, int):
        values = {v + 1, v - 1} | ({0} if abs(v) > 1 else set()) | ({100} if v >= 1000 else set())
        return [(f'{v}→{x}', num(x)) for x in sorted(values)]
    if isinstance(v, float):
        return [(f'{v}→{x:g}', num(x)) for x in (v + 0.1, v - 0.1, v + 1)]
    if isinstance(v, str) and v:
        return [(f'{v!r:.20}→rỗng', ast.Constant(''))]
    return []


def call_variants(node):
    out = []
    f, args = node.func, node.args
    if isinstance(f, ast.Name):
        if f.id in SWAP_NAME:
            out.append((f'{f.id}→{SWAP_NAME[f.id]}', like(node, func=ast.Name(SWAP_NAME[f.id], ast.Load()))))
        if f.id in UNWRAP and len(args) >= 1:
            out.append((f'bỏ {f.id}()', args[0]))
        if f.id == 'float' and args:
            out.append(('float→int', like(node, func=ast.Name('int', ast.Load()))))
        if f.id == 'round' and args:
            out.append(('round→int', call('int', args[0])))
        if f.id == 'sorted' and args and not any(k.arg == 'key' for k in node.keywords):
            out.append(('sắp như chữ', like(node, keywords=node.keywords + [ast.keyword('key', ast.Name('str', ast.Load()))])))
        if f.id in ('max', 'min') and len(args) == 1:
            for start in (0, 100, -100):
                out.append((f'{f.id} khởi tạo {start}', call(f.id, num(start), node)))
        if f.id == 'map' and len(args) == 2 and isinstance(args[0], ast.Name) and args[0].id == 'int':
            out.append(('quên đổi sang số', args[1]))
            out.append(('int→float', like(node, args=[ast.Name('float', ast.Load()), args[1]])))
        if f.id == 'range':
            if len(args) == 1:
                out.append(('range bắt đầu từ 1', like(node, args=[ast.Constant(1), args[0]])))
            for i, a in enumerate(args[:2]):
                for d, op in ((-1, ast.Sub()), (1, ast.Add())):
                    if not isinstance(a, ast.Constant):
                        out.append((f'range đầu mút {i} {d:+d}', like(node, args=args[:i] + [ast.BinOp(a, op, ast.Constant(1))] + args[i + 1:])))
            if len(args) == 3:
                out.append(('bỏ bước nhảy', like(node, args=args[:2])))
        if f.id == 'len':
            out.append(('len-1', ast.BinOp(node, ast.Sub(), ast.Constant(1))))
    if isinstance(f, ast.Attribute):
        if f.attr in SWAP_METHOD:
            out.append((f'.{f.attr}→.{SWAP_METHOD[f.attr]}', like(node, func=like(f, attr=SWAP_METHOD[f.attr]))))
        if f.attr in SWAP_NAME:
            out.append((f'{f.attr}→{SWAP_NAME[f.attr]}', like(node, func=like(f, attr=SWAP_NAME[f.attr]))))
        if f.attr in UNWRAP_METHOD:
            out.append((f'bỏ .{f.attr}()', f.value))
        if f.attr == 'split' and not args:
            out.append(('split(" ")', like(node, args=[ast.Constant(' ')])))
        if f.attr == 'replace' and len(args) == 2:
            out.append(('thay một lần', like(node, args=args + [ast.Constant(1)])))
        if f.attr == 'isqrt':
            out.append(('căn số thực', call('int', ast.BinOp(args[0], ast.Pow(), ast.Constant(0.5)))))
        if f.attr == 'get' and len(args) == 2:
            out.append(('get không mặc định', like(node, args=args[:1])))
        if f.attr == 'sort' and not any(k.arg == 'key' for k in node.keywords):
            out.append(('sắp như chữ', like(node, keywords=node.keywords + [ast.keyword('key', ast.Name('str', ast.Load()))])))
    for i, k in enumerate(node.keywords):
        if k.arg in ('key', 'reverse', 'default'):
            out.append((f'bỏ {k.arg}=', like(node, keywords=without(node.keywords, i))))
    return out


def format_variants(node):
    """f"{x:.2f}": hay viết nhầm thành round(x, 2) (mất số 0 ở cuối) hoặc cắt bớt thay vì làm tròn."""
    spec = node.format_spec
    if not (isinstance(spec, ast.JoinedStr) and len(spec.values) == 1 and isinstance(spec.values[0], ast.Constant)):
        return []
    text = str(spec.values[0].value)
    if not (text.endswith('f') and '.' in text and text.split('.')[1][:-1].isdigit()):
        return [('bỏ định dạng', like(node, format_spec=None))]
    digits = int(text.split('.')[1][:-1])
    scale = ast.Constant(10 ** digits)
    cut = ast.BinOp(call('int', ast.BinOp(node.value, ast.Mult(), scale)), ast.Div(), scale)
    other = text.split('.')[0] + f'.{digits + 1}f'
    return [
        ('định dạng→round', like(node, value=call('round', node.value, ast.Constant(digits)), format_spec=None)),
        ('cắt thay vì làm tròn', like(node, value=cut)),
        ('sai số chữ số', like(node, format_spec=ast.JoinedStr([ast.Constant(other)]))),
    ]


def expression_variants(node):
    out = []
    if isinstance(node, ast.Compare):
        for i, op in enumerate(node.ops):
            for new in COMPARE[type(op)]:
                out.append((f'{SIGN[type(op)]}→{SIGN[new]}', like(node, ops=node.ops[:i] + [new()] + node.ops[i + 1:])))
        if len(node.ops) > 1:
            out.append(('bỏ vế cuối', like(node, ops=node.ops[:-1], comparators=node.comparators[:-1])))
            out.append(('bỏ vế đầu', like(node, left=node.comparators[0], ops=node.ops[1:], comparators=node.comparators[1:])))
        elif is_none(node.comparators[0]) and isinstance(node.ops[0], (ast.Is, ast.IsNot)):
            out.append(('coi 0 là None', node.left if isinstance(node.ops[0], ast.IsNot) else ast.UnaryOp(ast.Not(), node.left)))
    elif isinstance(node, ast.BoolOp):
        other = ast.Or if isinstance(node.op, ast.And) else ast.And
        out.append((f'{SIGN[type(node.op)]}→{SIGN[other]}', like(node, op=other())))
        for i in range(len(node.values)):
            rest = without(node.values, i)
            out.append((f'bỏ điều kiện {i + 1}', rest[0] if len(rest) == 1 else like(node, values=rest)))
    elif isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.Not, ast.USub)):
        out.append(('bỏ not' if isinstance(node.op, ast.Not) else 'bỏ dấu trừ', node.operand))
    elif isinstance(node, ast.BinOp):
        for new in BINARY.get(type(node.op), ()):
            out.append((f'{SIGN[type(node.op)]}→{SIGN[new]}', like(node, op=new())))
        if isinstance(node.op, ast.FloorDiv):
            out.append(('int(a/b)', call('int', like(node, op=ast.Div()))))
        if isinstance(node.op, (ast.Add, ast.Sub)):
            out.append(('bỏ vế phải', node.left))
        if isinstance(node.op, (ast.Sub, ast.FloorDiv, ast.Div, ast.Mod)):
            out.append(('đổi chỗ hai vế', like(node, left=node.right, right=node.left)))
    elif isinstance(node, ast.Constant):
        out += constant_variants(node)
    elif isinstance(node, ast.IfExp):
        out += [('luôn đúng', node.body), ('luôn sai', node.orelse)]
        if means_not_found(node.orelse):
            out.append(('coi 0 là không tìm thấy', like(node, body=zero_as_missing(node.body, node.orelse))))
        if means_not_found(node.body):
            out.append(('coi 0 là không tìm thấy', like(node, orelse=zero_as_missing(node.orelse, node.body))))
    elif isinstance(node, ast.Call):
        out += call_variants(node)
    elif isinstance(node, ast.FormattedValue):
        out += format_variants(node)
    elif isinstance(node, ast.Subscript) and isinstance(node.slice, ast.Slice):
        s = node.slice
        if s.step is not None:
            out.append(('bỏ bước lát cắt', like(node, slice=like(s, step=None))))
        if s.lower is not None:
            out.append(('bỏ đầu lát cắt', like(node, slice=like(s, lower=None))))
        if s.upper is not None:
            out.append(('bỏ cuối lát cắt', like(node, slice=like(s, upper=None))))
            out.append(('lát cắt dài thêm 1', like(node, slice=like(s, upper=ast.BinOp(s.upper, ast.Add(), ast.Constant(1))))))
    elif isinstance(node, ast.Lambda) and isinstance(node.body, ast.Tuple) and len(node.body.elts) > 1:
        for i in range(len(node.body.elts)):
            out.append((f'bỏ tiêu chí {i + 1}', like(node, body=like(node.body, elts=without(node.body.elts, i)))))
    elif isinstance(node, (ast.ListComp, ast.SetComp, ast.GeneratorExp, ast.DictComp)):
        for i, g in enumerate(node.generators):
            for j in range(len(g.ifs)):
                gens = node.generators[:i] + [like(g, ifs=without(g.ifs, j))] + node.generators[i + 1:]
                out.append(('bỏ if trong comprehension', like(node, generators=gens)))
        if isinstance(node, ast.SetComp):
            out.append(('set→list', ast.ListComp(node.elt, node.generators)))
    return out


def is_simple(stmt):
    return isinstance(stmt, (ast.Assign, ast.AugAssign, ast.Expr, ast.AnnAssign))


def is_tick(stmt):
    return isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call) and getattr(stmt.value.func, 'id', '') == TICK


def flag_name(stmt):
    """Câu lệnh dạng `ok = True`: hay bị học sinh ghi đè ở lượt lặp sau."""
    if isinstance(stmt, ast.Assign) and len(stmt.targets) == 1 and isinstance(stmt.targets[0], ast.Name):
        if isinstance(stmt.value, ast.Constant):
            return stmt.targets[0].id
    return None


def answer(stmt):
    """(cách trả lời, giá trị) của câu lệnh return hoặc print một giá trị."""
    if isinstance(stmt, ast.Return) and stmt.value is not None:
        return 'return', stmt.value
    if isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call) and getattr(stmt.value.func, 'id', '') == 'print':
        if len(stmt.value.args) == 1 and not isinstance(stmt.value.args[0], ast.Starred):
            return 'print', stmt.value.args[0]
    return None, None


def statement_variants(body, i, in_loop, first_values, not_found):
    """Các cách viết sai của body[i], trả về danh sách câu lệnh thay cho nó."""
    s = body[i]
    out = []
    if is_tick(s) or isinstance(s, (ast.Import, ast.ImportFrom, ast.FunctionDef, ast.ClassDef)):
        return out
    line = getattr(s, 'lineno', 0)
    if is_simple(s):
        out.append((f'xóa dòng {line}', [ast.Pass()]))
        if i + 1 < len(body) and is_simple(body[i + 1]):
            out.append((f'đổi chỗ dòng {line} và dòng sau', None))
    way, value = answer(s)
    if way and not means_not_found(value):
        for fallback in not_found[way]:
            new = zero_as_missing(value, fallback)
            out.append(('coi 0 là không tìm thấy', [like(s, value=new if way == 'return' else like(s.value, args=[new]))]))
    if isinstance(s, ast.Assign) and is_start_value(s.value):
        for v in (0, 1000, -1000):
            out.append((f'khởi tạo {v} ở dòng {line}', [like(s, value=num(v))]))
    if isinstance(s, ast.Break):
        out.append(('bỏ break', [ast.Pass()]))
    if isinstance(s, ast.Continue):
        out += [('bỏ continue', [ast.Pass()]), ('continue→break', [ast.Break()])]
    if isinstance(s, ast.Return) and s.value is not None and i + 1 < len(body):
        out.append((f'bỏ return dòng {line}', [ast.Pass()]))
    if isinstance(s, ast.If):
        yes, no = ast.Constant(True), ast.Constant(False)
        out.append((f'if dòng {line} luôn đúng', [like(s, test=yes)]))
        out.append((f'if dòng {line} luôn sai', [like(s, test=no)]))
        if s.orelse:
            out.append((f'bỏ else dòng {line}', [like(s, orelse=[])]))
        if len(s.orelse) == 1 and isinstance(s.orelse[0], ast.If):
            nxt = s.orelse[0]
            out.append((f'elif→if dòng {nxt.lineno}', [like(s, orelse=[]), nxt]))
            out.append((f'đảo thứ tự elif dòng {line}', [like(nxt, orelse=[like(s, orelse=nxt.orelse)])]))
        if in_loop and not s.orelse:
            name = next((flag_name(x) for x in s.body if flag_name(x)), None)
            if name in first_values:
                reset = ast.Assign([ast.Name(name, ast.Store())], first_values[name])
                out.append((f'cờ {name} bị ghi đè ở lượt sau', [like(s, orelse=[reset])]))
    if isinstance(s, (ast.For, ast.While)):
        if s.orelse:
            out.append(('bỏ else của vòng lặp', [like(s, orelse=[])]))
        nxt = body[i + 1] if i + 1 < len(body) else None
        if isinstance(nxt, ast.Return) and any(isinstance(x, ast.Return) for x in ast.walk(s)):
            out.append(('return quá sớm trong vòng lặp', [like(s, body=s.body + [nxt])]))
    return out


def add_ticks(tree):
    """Chèn bộ đếm vào đầu mỗi vòng lặp và mỗi hàm để dừng được bài lặp vô hạn."""
    for node in ast.walk(tree):
        if isinstance(node, (ast.For, ast.While, ast.FunctionDef)):
            node.body.insert(0, ast.Expr(call(TICK)))
    return tree


def with_ticks(source):
    """Mã nguồn đã gắn bộ đếm."""
    return ast.unparse(ast.fix_missing_locations(add_ticks(ast.parse(source))))


def mutants(source):
    """Sinh lần lượt (mô tả lỗi, mã nguồn đã gắn bộ đếm). Cây được sửa tại chỗ rồi trả lại nguyên trạng."""
    tree = add_ticks(ast.parse(source))
    seen = {ast.unparse(tree)}
    not_found = {'return': [], 'print': []}
    for node in ast.walk(tree):
        way, value = answer(node)
        if way and means_not_found(value) and ast.dump(value) not in map(ast.dump, not_found[way]):
            not_found[way].append(value)

    def emit(label, line):
        text = ast.unparse(ast.fix_missing_locations(tree))
        if text in seen:
            return None
        seen.add(text)
        return f'dòng {line}: {label}', text

    def visit(node, in_loop, line):
        line = getattr(node, 'lineno', line)
        for field, value in ast.iter_fields(node):
            if isinstance(value, list):
                is_body = field in ('body', 'orelse', 'finalbody') and value and isinstance(value[0], ast.stmt)
                loop = in_loop or (isinstance(node, (ast.For, ast.While)) and field == 'body')
                if is_body:
                    first = {}
                    for s in body_constants(tree):
                        first.setdefault(*s)
                    for i in range(len(value)):
                        for label, new in statement_variants(value, i, loop, first, not_found):
                            old = value[:]
                            if new is None:
                                value[i], value[i + 1] = value[i + 1], value[i]
                            else:
                                value[i:i + 1] = new
                            found = emit(label, getattr(old[i], 'lineno', line))
                            value[:] = old
                            if found:
                                yield found
                for i, child in enumerate(list(value)):
                    if isinstance(child, ast.AST):
                        yield from at(value, i, child, loop, line)
            elif isinstance(value, ast.AST):
                yield from at(node, field, value, in_loop, line)

    def at(holder, key, child, in_loop, line):
        if isinstance(child, ast.expr) and not is_docstring(holder, key, child):
            for label, new in expression_variants(child):
                put(holder, key, new)
                found = emit(label, getattr(child, 'lineno', line))
                put(holder, key, child)
                if found:
                    yield found
        yield from visit(child, in_loop, line)

    yield from visit(tree, False, 0)


def put(holder, key, value):
    if isinstance(holder, list):
        holder[key] = value
    else:
        setattr(holder, key, value)


def is_docstring(holder, key, child):
    return isinstance(holder, ast.Expr) and isinstance(child, ast.Constant)


def body_constants(tree):
    for node in ast.walk(tree):
        if flag_name(node) if isinstance(node, ast.stmt) else None:
            yield flag_name(node), node.value
