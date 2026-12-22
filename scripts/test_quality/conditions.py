"""Tìm điều kiện của lời giải mẫu mà bộ test mới chạm một phía.

Mỗi điều kiện đơn trong if, while, biểu thức logic, cùng mỗi khối except và else của vòng lặp, phải có test
làm nó đúng và test làm nó sai. Thiếu một phía nghĩa là cả một loại dữ liệu chưa test nào có, nên bài làm
quên xét loại đó vẫn đạt. mutants.py không thấy chỗ này khi hàm sinh dữ liệu cũng chưa bao giờ tạo ra loại đó.
"""
import ast

from analyse import data_of, kind_of
from mutants import with_ticks
from sandbox import Program, run

MARK = '__seen__'
SAFE_CALLS = {'len', 'abs', 'min', 'max', 'sum', 'ord', 'int', 'str'}


def runs_twice_safely(node):
    """Biểu thức đơn giản, tính hai lần cũng như một lần."""
    for part in ast.walk(node):
        if isinstance(part, ast.Call) and not (isinstance(part.func, ast.Name) and part.func.id in SAFE_CALLS):
            return False
        if isinstance(part, (ast.NamedExpr, ast.Yield, ast.Await, ast.GeneratorExp, ast.ListComp, ast.IfExp, ast.Compare, ast.BoolOp)):
            return False
    return True


class Marker(ast.NodeTransformer):
    """Bọc từng điều kiện đơn trong __seen__(số thứ tự, giá trị)."""

    def __init__(self):
        self.places = []

    def mark(self, line, text, value):
        self.places.append((line, text))
        return ast.Call(ast.Name(MARK, ast.Load()), [ast.Constant(len(self.places) - 1), value], [])

    def condition(self, node):
        if isinstance(node, ast.BoolOp):
            node.values = [self.condition(v) for v in node.values]
            return node
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.Not):
            node.operand = self.condition(node.operand)
            return node
        if isinstance(node, ast.Constant):
            return node
        if isinstance(node, ast.Compare) and len(node.ops) > 1 and all(map(runs_twice_safely, node.comparators[:-1])):
            # a <= b <= c là hai điều kiện
            ends = [node.left, *node.comparators]
            pairs = [ast.Compare(a, [op], [b]) for a, op, b in zip(ends, node.ops, ends[1:])]
            return ast.BoolOp(ast.And(), [self.condition(ast.copy_location(p, node)) for p in pairs])
        line, text = node.lineno, ast.unparse(node)
        return self.mark(line, text, self.generic_visit(node))

    visit_Compare = visit_BoolOp = condition

    def visit_UnaryOp(self, node):
        return self.condition(node) if isinstance(node.op, ast.Not) else self.generic_visit(node)

    def visit_If(self, node):
        test, node.test = self.condition(node.test), ast.Constant(None)
        self.generic_visit(node)
        node.test = test
        return node

    visit_IfExp = visit_If

    def visit_comprehension(self, node):
        tests, node.ifs = [self.condition(t) for t in node.ifs], []
        self.generic_visit(node)
        node.ifs = tests
        return node

    def reached(self, line, text):
        """Khối lệnh chỉ cần có test chạy tới."""
        call = self.mark(line, text, ast.Constant(None))
        return ast.Expr(call)

    def visit_ExceptHandler(self, node):
        self.generic_visit(node)
        node.body.insert(0, self.reached(node.lineno, f"except {ast.unparse(node.type) if node.type else ''}".strip()))
        return node

    def after_loop(self, node):
        if node.orelse:
            node.orelse.insert(0, self.reached(node.lineno, 'else của vòng lặp'))
        return node

    def visit_For(self, node):
        return self.after_loop(self.generic_visit(node))

    def visit_While(self, node):
        return self.after_loop(self.visit_If(node))


def one_sided(item):
    """Trả về [(dòng, điều kiện, thiếu gì)]. Chỉ tính các test nhỏ: test dữ liệu lớn dùng để bắt cách làm chậm."""
    marker = Marker()
    tree = marker.visit(ast.parse(item['solutionCode']))
    seen = [set() for _ in marker.places]

    def note(place, value):
        seen[place] |= {True, False} if value is None else {bool(value)}
        return value

    kind = kind_of(item)
    program = Program(with_ticks(ast.unparse(ast.fix_missing_locations(tree))))
    for test in item['testCases']:
        if not test.get('isLarge'):
            data = data_of(test) if kind != 'given' or test.get('given') else ''
            run(program, kind, data, item.get('ioFile'), 3_000_000, {MARK: note})
    return [(line, text, 'chưa test nào chạy tới' if not got else f"chưa test nào làm nó {'sai' if True in got else 'đúng'}")
            for (line, text), got in zip(marker.places, seen) if len(got) < 2]
