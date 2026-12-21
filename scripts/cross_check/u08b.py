import csv
import functools
import io
import operator
import re
from fractions import Fraction

from registry import check, ints


def _reduce_gen(r):
    op = r.choice(
        (
            lambda a, b: a + b,
            lambda a, b: a - b,
            lambda a, b: a * b,
            lambda a, b: a if a > b else b,
        )
    )
    arr = ints(r, r.randint(0, 12), -20, 20)
    if r.random() < 0.4:
        return arr, op, None
    return arr, op, r.randint(-15, 15)


@check("b8-50", _reduce_gen)
def _(ds, ham, khoi_tao=None):
    if khoi_tao is None:
        return None if not ds else functools.reduce(ham, ds)
    return functools.reduce(ham, ds, khoi_tao)


def _pipeline_gen(r):
    funcs = [
        lambda v: v + 3,
        lambda v: v * 2,
        lambda v: 100 // (v - 4),
        lambda v: int(v),
        lambda v: None if v == 5 else v - 1,
        lambda v: v["k"],
        lambda v: v[0],
    ]
    x = r.choice((0, 1, 2, 4, 5, "7", "bad", [9], {"k": 6}, None))
    chosen = [r.choice(funcs) for _ in range(r.randint(0, 5))]
    fallback = r.choice((None, -1, "LOI"))
    return x, chosen, fallback


@check("b8-51", _pipeline_gen)
def _(x, ds_ham, du_phong=None):
    def run_rec(val, idx):
        if idx == len(ds_ham):
            return val
        try:
            nxt = ds_ham[idx](val)
        except (ValueError, ZeroDivisionError, TypeError, KeyError, IndexError):
            return du_phong
        return run_rec(nxt, idx + 1)

    return run_rec(x, 0)


def _sales_gen(r):
    lines = []
    for _ in range(r.randint(0, 15)):
        kind = r.random()
        if kind < 0.55:
            code = r.choice(("SP1", " A2 ", "B03", "C"))
            qty = r.randint(1, 20)
            price = r.choice((0, r.randint(1, 50000)))
            lines.append(f"{code},{r.choice(('', ' '))}{qty},{price}{r.choice(('', ' '))}")
        elif kind < 0.7:
            lines.append(f"{r.choice((' ', '', 'SP'))},{r.randint(-3, 5)},{r.randint(-10, 100)}")
        elif kind < 0.85:
            lines.append(r.choice(("SP1,1.5,100", "SP1,2,abc", "SP1,2", "SP1,2,3,4", "badline")))
        else:
            lines.append(f"X,{r.randint(0, 2)},{r.randint(-5, 5)}")
    return (lines,)


@check("b8-52", _sales_gen)
def _(lines):
    total = 0
    ok = 0
    bad = 0
    pat = re.compile(r"^-?[0-9]+$")
    for raw in lines:
        row = next(csv.reader(io.StringIO(raw)), []) if "," in raw else [raw]
        if len(row) != 3:
            bad += 1
            continue
        code, qty_s, price_s = (part.strip() for part in row)
        if not code or not pat.match(qty_s) or not pat.match(price_s):
            bad += 1
            continue
        qty, price = int(qty_s), int(price_s)
        if qty <= 0 or price < 0:
            bad += 1
            continue
        total += qty * price
        ok += 1
    return total, ok, bad


@check("b8-53", lambda r: (r.choice((1, 2, 3, 20, r.randint(1, 800))),))
def _(n):
    best_num, best_len = 1, 1
    for start in range(1, n + 1):
        val = start
        length = 1
        while val != 1:
            val = val // 2 if val % 2 == 0 else 3 * val + 1
            length += 1
        if length > best_len:
            best_num, best_len = start, length
    return best_num, best_len


def _rpn_gen(r):
    toks = []
    if r.random() < 0.1:
        return (r.choice(("", "   ", None)),)
    count = r.randint(1, 12)
    for _ in range(count):
        kind = r.random()
        if kind < 0.52:
            toks.append(str(r.randint(-12, 12)))
        elif kind < 0.9:
            toks.append(r.choice(("+", "-", "*", "//")))
        else:
            toks.append(r.choice(("/", "?", "abc", "2.5")))
    return (" ".join(toks),)


@check("b8-54", _rpn_gen)
def _(expr):
    if not isinstance(expr, str):
        return "Không hợp lệ"
    tokens = expr.split()
    if not tokens:
        return "Không hợp lệ"
    ops = {"+": operator.add, "-": operator.sub, "*": operator.mul, "//": operator.floordiv}
    num_re = re.compile(r"^[+-]?[0-9]+$")
    stack = []
    for tok in tokens:
        if tok in ops:
            if len(stack) < 2:
                return "Không hợp lệ"
            right = stack.pop()
            left = stack.pop()
            if tok == "//" and right == 0:
                return "Chia cho 0"
            stack.append(ops[tok](left, right))
        elif num_re.fullmatch(tok):
            stack.append(int(tok))
        else:
            return "Không hợp lệ"
    return stack[0] if len(stack) == 1 else "Không hợp lệ"


def _path_gen(r):
    sample = {
        "a": {"b": [10, {"c": None}, (7, 8)]},
        "s": "hello",
        "empty": [],
        "n": 0,
        "flag": False,
        "top": None,
    }
    paths = (
        "",
        "a.b.0",
        "a.b.1.c",
        "a.b.2.1",
        "a.b.2.9",
        "a.b.-1",
        "a.b.x",
        "s.0",
        "empty.0",
        "n",
        "flag",
        "top",
        "missing.k",
        "a.b.1.c.d",
        123,
    )
    fallback = r.choice((None, -1, "ERR"))
    return sample, r.choice(paths), fallback


@check("b8-55", _path_gen)
def _(data, path, default=None):
    if not isinstance(path, str):
        return default
    if path == "":
        return data

    def walk(node, parts):
        if not parts:
            return node
        head, *rest = parts
        if isinstance(node, dict):
            return walk(node[head], rest) if head in node else default
        if isinstance(node, (list, tuple)):
            try:
                idx = int(head)
            except ValueError:
                return default
            if 0 <= idx < len(node):
                return walk(node[idx], rest)
            return default
        return default

    return walk(data, path.split("."))


def _rand_infix(r, depth=0):
    if depth >= 2 or (depth > 0 and r.random() < 0.55):
        return str(r.randint(0, 15))
    op = r.choice(("+", "-", "*", "//"))
    left = _rand_infix(r, depth + 1)
    right = _rand_infix(r, depth + 1)
    if r.random() < 0.45:
        left = f"({left})"
    if r.random() < 0.45:
        right = f"({right})"
    space = r.choice(("", " ", "  "))
    return f"{left}{space}{op}{space}{right}"


def _infix_gen(r):
    roll = r.random()
    if roll < 0.65:
        return (_rand_infix(r),)
    if roll < 0.8:
        return (r.choice(("1 // 0 + )", "(1 + 2", "1 + 2)", "()", "-5 + 2", "2 3", "4 / 2", "1 +", "+ 1", "", "   ", None)),)
    expr = _rand_infix(r)
    pos = r.randint(0, max(0, len(expr) - 1))
    return (expr[:pos] + r.choice((")", "(", "+", "a", "/")) + expr[pos:],)


@check("b8-57", _infix_gen)
def _(s):
    if not isinstance(s, str):
        return "Không hợp lệ"
    toks = []
    i = 0
    while i < len(s):
        if s[i].isspace():
            i += 1
        elif s[i].isascii() and s[i].isdigit():
            j = i
            while j < len(s) and s[j].isascii() and s[j].isdigit():
                j += 1
            toks.append(int(s[i:j]))
            i = j
        elif s[i:i + 2] == "//":
            toks.append("//")
            i += 2
        elif s[i] in "+-*()":
            toks.append(s[i])
            i += 1
        else:
            return "Không hợp lệ"
    if not toks:
        return "Không hợp lệ"

    prec = {"+": 1, "-": 1, "*": 2, "//": 2}
    rpn = []
    ops = []
    expect_operand = True
    for t in toks:
        if isinstance(t, int):
            if not expect_operand:
                return "Không hợp lệ"
            rpn.append(t)
            expect_operand = False
        elif t == "(":
            if not expect_operand:
                return "Không hợp lệ"
            ops.append(t)
        elif t == ")":
            if expect_operand:
                return "Không hợp lệ"
            while ops and ops[-1] != "(":
                rpn.append(ops.pop())
            if not ops:
                return "Không hợp lệ"
            ops.pop()
            expect_operand = False
        else:
            if expect_operand:
                return "Không hợp lệ"
            while ops and ops[-1] != "(" and prec[ops[-1]] >= prec[t]:
                rpn.append(ops.pop())
            ops.append(t)
            expect_operand = True
    if expect_operand:
        return "Không hợp lệ"
    while ops:
        if ops[-1] == "(":
            return "Không hợp lệ"
        rpn.append(ops.pop())

    stack = []
    for t in rpn:
        if isinstance(t, int):
            stack.append(t)
        else:
            b = stack.pop()
            a = stack.pop()
            if t == "+":
                stack.append(a + b)
            elif t == "-":
                stack.append(a - b)
            elif t == "*":
                stack.append(a * b)
            else:
                if b == 0:
                    return "Chia cho 0"
                stack.append(a // b)
    return stack[0]


def _assign_gen(r):
    names = ("x", "y", "z", "_tmp", "a1")
    lines = []
    for _ in range(r.randint(0, 14)):
        roll = r.random()
        if roll < 0.08:
            lines.append("   ")
        elif roll < 0.35:
            lhs = r.choice(names)
            rhs = r.choice((str(r.randint(-10, 10)), r.choice(names), "bad!"))
            lines.append(f"{lhs} = {rhs}")
        elif roll < 0.8:
            lhs = r.choice(names)
            a = r.choice((str(r.randint(-8, 8)), r.choice(names)))
            b = r.choice((str(r.randint(-2, 5)), r.choice(names)))
            op = r.choice(("+", "-", "*", "//", "/"))
            lines.append(f"{lhs} = {a} {op} {b}")
        else:
            lines.append(r.choice(("1x = 5", "a = b = 2", "x = 1 + 2 + 3", "x", "x = ", "x = -", "đ = 1", "x = +3")))
    return (lines,)


@check("b8-58", _assign_gen)
def _(lines):
    ident = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")
    num = re.compile(r"^-?[0-9]+$")
    ops = {"+": operator.add, "-": operator.sub, "*": operator.mul, "//": operator.floordiv}
    env = {}
    errors = 0

    def resolve(tok):
        if num.fullmatch(tok):
            return int(tok)
        if ident.fullmatch(tok) and tok in env:
            return env[tok]
        raise ValueError

    for raw in lines:
        s = raw.strip()
        if not s:
            continue
        m1 = re.fullmatch(r"([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(\S+)", s)
        m3 = re.fullmatch(r"([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(\S+)\s+(\S+)\s+(\S+)", s)
        try:
            if m1:
                env[m1.group(1)] = resolve(m1.group(2))
            elif m3 and m3.group(3) in ops:
                a = resolve(m3.group(2))
                b = resolve(m3.group(4))
                env[m3.group(1)] = ops[m3.group(3)](a, b)
            else:
                errors += 1
        except (ValueError, ZeroDivisionError):
            errors += 1
    return env, errors


def _frac_arg(r):
    return r.choice(
        (
            r.randint(-20, 20),
            str(r.randint(-20, 20)),
            f" {r.randint(-5, 5)} ",
            0,
            r.randint(-10**12, 10**12),
            True,
            False,
            1.5,
            "abc",
            None,
        )
    )


def _frac_gen(r):
    if r.random() < 0.5:
        a = r.choice((r.randint(-50, 50), str(r.randint(-50, 50))))
        b = r.choice((0, r.randint(-50, 50), str(r.randint(-50, 50))))
        c = r.choice((0, r.randint(-50, 50), str(r.randint(-50, 50))))
        d = r.choice((0, r.randint(-50, 50), str(r.randint(-50, 50))))
        op = r.choice(("+", "-", "*", "/"))
        return a, b, op, c, d
    return _frac_arg(r), _frac_arg(r), r.choice(("+", "-", "*", "/", "%", "?")), _frac_arg(r), _frac_arg(r)


@check("b8-59", _frac_gen)
def _(a, b, op, c, d):
    parsed = []
    for item in (a, b, c, d):
        if type(item) is int:
            parsed.append(item)
        elif isinstance(item, str):
            try:
                parsed.append(int(item))
            except ValueError:
                return "Không hợp lệ"
        else:
            return "Không hợp lệ"
    a, b, c, d = parsed
    if op not in ("+", "-", "*", "/"):
        return "Không hợp lệ"
    if b == 0 or d == 0 or (op == "/" and c == 0):
        return "Chia cho 0"
    f1, f2 = Fraction(a, b), Fraction(c, d)
    if op == "+":
        res = f1 + f2
    elif op == "-":
        res = f1 - f2
    elif op == "*":
        res = f1 * f2
    else:
        res = f1 / f2
    return res.numerator, res.denominator


def _to_roman_table(n):
    tables = (
        ("", "M", "MM", "MMM"),
        ("", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"),
        ("", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"),
        ("", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"),
    )
    return "".join(table[int(d)] for table, d in zip(tables, f"{n:04d}"))


ROMAN_MAP = {_to_roman_table(i): i for i in range(1, 4000)}


def _roman_gen(r):
    roll = r.random()
    if roll < 0.5:
        return (_to_roman_table(r.randint(1, 3999)),)
    if roll < 0.75:
        return (
            r.choice(
                (
                    "",
                    "IIII",
                    "VV",
                    "IC",
                    "IL",
                    "XM",
                    "IIV",
                    "IVI",
                    "XCX",
                    "MMMM",
                    "iv",
                    " IX",
                    "IX ",
                    "ABC",
                    "M" * 4000,
                    123,
                    None,
                )
            ),
        )
    base = _to_roman_table(r.randint(1, 3999))
    extra = r.choice(("I", "V", "X", "C", "M", "a"))
    pos = r.randint(0, len(base))
    return (base[:pos] + extra + base[pos:],)


@check("b8-60", _roman_gen)
def _(s):
    if not isinstance(s, str):
        return "Không hợp lệ"
    return ROMAN_MAP.get(s, "Không hợp lệ")
