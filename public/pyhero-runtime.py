"""Bộ chạy code của học sinh.

Đây là bản DUY NHẤT: Web Worker (Pyodide), script kiểm định học liệu và bộ test
đều nạp file này, nên cách chấm trên trình duyệt và khi kiểm thử luôn giống nhau.
"""
import ast
import builtins
import codecs
import collections
import contextlib
import importlib
import io
import math
import os
import re
import stat
import sys
import time
import traceback
import types

USER_FILE = 'main.py'
MAX_OUTPUT_CHARS = 20_000
MAX_OUTPUT_FILES = 8
MAX_TRACE_FRAMES = 6
MAX_TRACE_REPR = 120
MAX_VIRTUAL_FILES = 8
MAX_STEPS = 400
# Số phần tử được vẽ của một biến; bảng lớn hơn thì phần còn lại ghi dấu …
MAX_DRAWN_ITEMS = 200

# Không tạo __pycache__: sửa một tab .py rồi chạy lại trong cùng một giây sẽ bị dùng nhầm bản cũ
sys.dont_write_bytecode = True

CONSTRUCT_NODES = {
    'for': (ast.For, ast.comprehension),
    'while': (ast.While,),
    'if': (ast.If, ast.IfExp),
    'try': (ast.Try,),
    'return': (ast.Return,),
    'import': (ast.Import, ast.ImportFrom),
}


class OutputLimitReached(BaseException):
    """Kế thừa BaseException để 'except Exception' trong bài làm không nuốt mất."""


class TraceLimitReached(BaseException):
    """Dừng ghi vết khi vượt số bước tối đa để tránh treo trình duyệt."""


class BinaryOutput(io.BufferedIOBase):
    """sys.stdout.buffer: nhiều bài in nhanh bằng cách ghi thẳng bytes."""

    def __init__(self, target):
        self._target = target
        self._decode = codecs.getincrementaldecoder('utf-8')('replace').decode

    def writable(self):
        return True

    def write(self, data):
        raw = bytes(data)
        self._target.write(self._decode(raw))
        return len(raw)


class LimitedOutput(io.StringIO):
    """Màn hình giả có giới hạn. strict=False thì bỏ phần thừa chứ không dừng chương trình."""

    def __init__(self, strict=True, limit=MAX_OUTPUT_CHARS):
        super().__init__()
        self._room = limit
        self._strict = strict
        self.buffer = BinaryOutput(self)

    def reconfigure(self, **_):
        """Bài làm trên Windows hay gọi sys.stdout.reconfigure(encoding='utf-8')."""

    def write(self, text):
        if not isinstance(text, str):
            raise TypeError(f'write() argument must be str, not {type(text).__name__}')
        if len(text) > self._room:
            super().write(text[:self._room])
            self._room = 0
            if self._strict:
                raise OutputLimitReached()
            return len(text)
        self._room -= len(text)
        return super().write(text)

    def show_typed(self, text):
        """Hiện lại những gì người dùng gõ vào bàn phím."""
        self.write(text)


class MeasuredOutput(LimitedOutput):
    """Màn hình nhớ độ dài và những đoạn do người dùng gõ vào. Đếm như JavaScript, nơi mỗi emoji dài 2."""

    def __init__(self):
        super().__init__()
        self.length = 0
        self.typed = []

    def write(self, text):
        kept = text[:self._room] if isinstance(text, str) else ''
        try:
            return super().write(text)
        finally:
            self.length += len(kept) + sum(ch > '\uffff' for ch in kept)

    def show_typed(self, text):
        start = self.length
        self.write(text)
        self.typed.append([start, self.length - start])


def _keyboard(text):
    """Bàn phím giả. Dùng TextIOWrapper để có cả sys.stdin.buffer như Python thật."""
    return io.TextIOWrapper(io.BytesIO(text.encode('utf-8', 'replace')), encoding='utf-8')


def _parse(user_code):
    try:
        return ast.parse(user_code)
    except (SyntaxError, ValueError):
        return None


def find_missing_constructs(user_code, must_use):
    tree = _parse(user_code) if must_use else None
    if tree is None:
        return []
    nodes = list(ast.walk(tree))
    return [name for name in must_use if not any(isinstance(n, CONSTRUCT_NODES[name]) for n in nodes)]


class CodeFacts:
    """Những điều đọc được từ cây cú pháp của bài làm.

    Điều kiện về cách viết trong đề (không dùng if, chỉ một lệnh print...) không lộ ra ở kết quả in,
    nên được ghi thành biểu thức gọi các hàm dưới đây, ví dụ: calls('print') == 1
    """

    KINDS = {
        **CONSTRUCT_NODES,
        'loop': (ast.For, ast.While, ast.comprehension),
        'lambda': (ast.Lambda,),
        'slice': (ast.Slice,),
        'fstring': (ast.JoinedStr,),
    }
    OPERATORS = {
        ast.Add: '+', ast.Sub: '-', ast.Mult: '*', ast.Div: '/', ast.FloorDiv: '//', ast.Mod: '%', ast.Pow: '**',
    }

    def __init__(self, tree):
        self._nodes = list(ast.walk(tree))
        self._functions = {n.name: n for n in self._nodes if isinstance(n, ast.FunctionDef)}
        for n in self._nodes:
            if isinstance(n, ast.Assign) and isinstance(n.value, ast.Lambda):
                self._functions.update({t.id: n.value for t in n.targets if isinstance(t, ast.Name)})

    @staticmethod
    def _called(node):
        if isinstance(node, ast.Call):
            return getattr(node.func, 'id', None) or getattr(node.func, 'attr', None)
        return None

    def calls(self, *names):
        """Số chỗ gọi các hàm hoặc phương thức có tên này."""
        return sum(self._called(n) in names for n in self._nodes)

    def mentions(self, *names):
        """Có nhắc tới tên này ở bất kỳ đâu, kể cả khi truyền hàm làm tham số như map(abs, a)."""
        return any(getattr(n, 'id', None) in names or getattr(n, 'attr', None) in names for n in self._nodes)

    def options(self, name):
        """Các tham số có tên đã dùng khi gọi hàm này, ví dụ sep và end của print."""
        return {k.arg for n in self._nodes if self._called(n) == name for k in n.keywords}

    def uses(self, *kinds):
        return any(isinstance(n, self.KINDS[kind]) for kind in kinds for n in self._nodes)

    def operators(self, *signs):
        """Số phép tính dùng các dấu này, kể cả dạng viết gọn như +=."""
        return sum(
            isinstance(n, (ast.BinOp, ast.AugAssign)) and self.OPERATORS.get(type(n.op)) in signs for n in self._nodes)

    def imports(self, *modules):
        used = {a.name.split('.')[0] for n in self._nodes if isinstance(n, ast.Import) for a in n.names}
        used |= {(n.module or '').split('.')[0] for n in self._nodes if isinstance(n, ast.ImportFrom)}
        return bool(used & set(modules)) if modules else bool(used)

    def variables(self):
        """Tên các biến được gán giá trị."""
        return {n.id for n in self._nodes if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}

    def literals(self, value):
        """Số lần viết thẳng giá trị này trong code."""
        return sum(isinstance(n, ast.Constant) and type(n.value) is type(value) and n.value == value for n in self._nodes)

    def decimals(self):
        """Có viết số thập phân như 0.5 hay 1e9 trong code."""
        return any(isinstance(n, ast.Constant) and isinstance(n.value, float) for n in self._nodes)

    def group_assigns(self, size):
        """Số lệnh gán cùng lúc từ size biến trở lên, ví dụ a, b = b, a."""
        return sum(
            isinstance(n, ast.Assign) and any(len(getattr(t, 'elts', ())) >= size for t in n.targets) for n in self._nodes)

    def pops_front(self):
        """Có lấy phần tử đầu danh sách bằng pop(0)."""
        return any(
            self._called(n) == 'pop' and n.args and getattr(n.args[0], 'value', None) == 0 for n in self._nodes)

    def multiline_text(self):
        """Có chuỗi viết trên nhiều dòng bằng ba dấu nháy."""
        return any(
            isinstance(n, ast.Constant) and isinstance(n.value, str) and n.end_lineno > n.lineno for n in self._nodes)

    def reaches(self, caller, target):
        """Hàm caller có gọi tới hàm target, trực tiếp hoặc qua hàm khác trong bài."""
        seen, queue = set(), [caller]
        while queue:
            body = self._functions.get(queue.pop())
            called = {self._called(n) for n in ast.walk(body)} - {None} if body else set()
            if target in called:
                return True
            queue += called - seen
            seen |= called
        return False

    def recursive(self):
        """Có hàm nào gọi lại chính nó."""
        return any(self.reaches(name, name) for name in self._functions)


def find_broken_rules(user_code, code_rules):
    """Vị trí các điều kiện về cách viết mà bài làm chưa đáp ứng."""
    tree = _parse(user_code) if code_rules else None
    if tree is None:
        return []
    facts = CodeFacts(tree)
    names = {name: getattr(facts, name) for name in dir(facts) if not name.startswith('_')}
    return [i for i, rule in enumerate(code_rules) if not eval(rule, {'__builtins__': {}}, names)]


def replace_given_values(user_code, given):
    """Đổi giá trị ban đầu của các biến đề cho, để bài gõ sẵn kết quả không qua được.

    Chèn thêm một phép gán ngay sau lần đầu biến được tạo ở ngoài cùng chương trình, giữ nguyên số dòng.
    """
    tree = ast.parse(user_code, USER_FILE)
    waiting = dict(given)
    body = []
    for stmt in tree.body:
        body.append(stmt)
        if not isinstance(stmt, (ast.Assign, ast.AnnAssign)):
            continue
        made = {n.id for n in ast.walk(stmt) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
        for name in [n for n in waiting if n in made]:
            again = ast.parse(f'{name} = {waiting.pop(name)}').body[0]
            for node in ast.walk(again):
                ast.copy_location(node, stmt)
            body.append(again)
    tree.body = body
    return tree


def same_value(actual, expected):
    """So kết quả trả về của hàm theo giá trị.

    Sai số cực nhỏ của số thực và thứ tự khóa của từ điển là do cách viết, không làm sai bài.
    Kiểu dữ liệu vẫn phải đúng như đề: True khác 1, danh sách khác bộ, số nguyên thì không trả về số thực.
    """
    if isinstance(expected, bool) or isinstance(actual, bool):
        return actual is expected
    if isinstance(expected, float):
        return isinstance(actual, (int, float)) and math.isclose(actual, expected, rel_tol=1e-9, abs_tol=1e-9)
    if isinstance(expected, dict):
        return (isinstance(actual, dict) and len(actual) == len(expected)
                and all(key in actual and same_value(actual[key], value) for key, value in expected.items()))
    if isinstance(expected, (list, tuple)):
        kind = list if isinstance(expected, list) else tuple
        return isinstance(actual, kind) and len(actual) == len(expected) and all(map(same_value, actual, expected))
    if isinstance(expected, set):
        return isinstance(actual, (set, frozenset)) and actual == expected
    return type(actual) is type(expected) and actual == expected


def _return_matches(actual, actual_repr, expected_repr):
    if actual_repr == expected_repr:
        return True
    try:
        return bool(same_value(actual, ast.literal_eval(expected_repr)))
    except Exception:
        # Đáp án không phải giá trị viết thẳng được, hoặc lớp do học sinh tự tạo so sánh bị lỗi
        return False


def describe_error(exc, user_code, tabs=None):
    """Trả về (traceback gọn chỉ gồm code của học sinh, số dòng lỗi trong main.py).

    tabs là nội dung các tab .py khác theo đường dẫn, để lỗi nằm trong tab nào thì chỉ đúng tab đó.
    """
    if isinstance(exc, OutputLimitReached):
        return 'OutputLimitError: Chương trình in ra quá nhiều dữ liệu', None
    if isinstance(exc, MissingOutputFile):
        return f'OutputFileError: {exc}', None

    summary = ''.join(traceback.TracebackException.from_exception(exc).format_exception_only()).rstrip()
    if isinstance(exc, SyntaxError) and exc.filename == USER_FILE:
        return summary, exc.lineno

    sources = {USER_FILE: user_code, **(tabs or {})}
    for path in tabs or {}:
        summary = summary.replace(path, os.path.basename(path))
    frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename in sources]
    if not frames:
        return summary, None

    shown = frames
    if len(frames) > MAX_TRACE_FRAMES:
        shown = frames[:2] + [None] + frames[-2:]
    parts = ['Traceback (most recent call last):']
    for frame in shown:
        if frame is None:
            parts.append('  ...')
            continue
        parts.append(f'  File "{os.path.basename(frame.filename)}", line {frame.lineno}, in {frame.name}')
        source = sources[frame.filename].splitlines()
        if 1 <= frame.lineno <= len(source):
            parts.append('    ' + source[frame.lineno - 1].strip())
    parts.append(summary)
    main_lines = [f.lineno for f in frames if f.filename == USER_FILE]
    return '\n'.join(parts), main_lines[-1] if main_lines else None


class MissingOutputFile(Exception):
    """Đề yêu cầu ghi ra tệp nhưng chương trình không tạo tệp đó."""


def _safe_filename(name):
    if not isinstance(name, str):
        return None
    cleaned = name.strip()
    if not cleaned or '/' in cleaned or '\\' in cleaned or '..' in cleaned or len(cleaned) > 64:
        return None
    return cleaned


# Đường dẫn các tệp do những lần chạy trước để lại. Chỉ đụng tới các tệp này,
# không bao giờ xóa tệp có sẵn trong thư mục làm việc
_leftovers = set()


def _remove_files(paths):
    for path in paths:
        with contextlib.suppress(OSError):
            os.remove(path)


def _write_text(path, text):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def _write_input_file(io_file, text):
    """Tạo tệp .INP. Máy chấm thi chạy Windows không phân biệt hoa thường, nên open('bai1.inp') cũng phải mở được."""
    exact = os.path.abspath(f'{io_file}.INP')
    _write_text(exact, text)
    written = [exact]
    for name in (f'{io_file}.inp', f'{io_file.lower()}.inp', f'{io_file.capitalize()}.inp'):
        alias = os.path.abspath(name)
        if not (os.path.exists(alias) and os.path.samefile(alias, exact)):
            _write_text(alias, text)
            written.append(alias)
    return written


def _output_file_names(io_file):
    """Các tệp trong thư mục trùng tên với tệp .OUT của bài, không phân biệt hoa thường, tên đúng hẳn đứng đầu."""
    wanted = f'{io_file}.OUT'
    return sorted((n for n in os.listdir('.') if n.upper() == wanted.upper()), key=lambda n: n != wanted)


def _prepare_workdir(io_file, stdin_text, virtual_files, keep_files):
    """Dọn tệp của lần chạy trước, ghi sẵn tệp .INP và các tab khác. Trả về {đường dẫn: nội dung} của các tab.

    Mỗi lần chạy bắt đầu với thư mục sạch như khi kiểm định học liệu; riêng Sân chơi (keep_files)
    giữ lại tệp cũ để chạy chương trình ghi tệp xong thì chạy tiếp chương trình đọc tệp đó.
    """
    if not keep_files:
        _remove_files(_leftovers)
    _leftovers.difference_update([p for p in _leftovers if not os.path.exists(p)])

    if io_file:
        _remove_files(_output_file_names(io_file))
        _leftovers.update(_write_input_file(io_file, stdin_text))

    tabs = {}
    if isinstance(virtual_files, dict):
        for raw_name, content in list(virtual_files.items())[:MAX_VIRTUAL_FILES]:
            name = _safe_filename(raw_name)
            if name:
                path = os.path.join(os.getcwd(), name)
                tabs[path] = str(content or '')
                _write_text(path, tabs[path])

    # Lùi giờ sửa của các tệp có sẵn: lát nữa tệp nào đổi giờ là do chương trình vừa ghi
    for path in {*_leftovers, *tabs}:
        with contextlib.suppress(OSError):
            os.utime(path, (0, 0))
    return tabs


def _dir_state():
    state = {}
    for name in os.listdir('.'):
        with contextlib.suppress(OSError):
            info = os.stat(name)
            if stat.S_ISREG(info.st_mode):
                state[name] = (info.st_mtime_ns, info.st_size)
    return state


def _collect_outputs(before):
    """Đọc các tệp mà chương trình vừa tạo hoặc vừa ghi lại."""
    found = {}
    for name, state in sorted(_dir_state().items()):
        if before.get(name) == state:
            continue
        _leftovers.add(os.path.abspath(name))
        if name.endswith('.py') or len(found) >= MAX_OUTPUT_FILES:
            continue
        with contextlib.suppress(OSError), open(name, encoding='utf-8', errors='replace') as f:
            found[name] = f.read(MAX_OUTPUT_CHARS)
    return found


@contextlib.contextmanager
def _tab_modules(tabs):
    """Cho phép import các tab .py, chạy xong thì trả sys.modules về như cũ.

    Nếu không trả lại, một tab tên random.py sẽ bị dùng thay thư viện random ở mọi bài sau đó.
    """
    names = [os.path.basename(p)[:-3] for p in tabs if p.endswith('.py')]
    if not names:
        yield
        return
    before = dict(sys.modules)
    for name in names:
        # Giá trị None là mô-đun đã bị khóa trong Worker, không được mở lại
        if name != '__main__' and name not in sys.builtin_module_names and before.get(name) is not None:
            del sys.modules[name]
    sys.path.insert(0, os.getcwd())
    importlib.invalidate_caches()
    try:
        yield
    finally:
        for name, mod in list(sys.modules.items()):
            if name not in before and getattr(mod, '__file__', None):
                del sys.modules[name]
        for name in names:
            if name in before:
                sys.modules[name] = before[name]
        importlib.invalidate_caches()


@contextlib.contextmanager
def _student_environment(stdin_text, out_buf, echo_prompt, tabs):
    """Thay bàn phím, màn hình; chạy xong trả lại mọi thứ bài làm có thể đã đổi."""

    def fake_input(prompt=''):
        if echo_prompt:
            out_buf.write(str(prompt))
        # Đọc qua sys.stdin để dùng được cả khi bài làm gán sys.stdin = open('BAI1.INP')
        line = sys.stdin.readline()
        if not line:
            raise EOFError('EOF when reading a line')
        value = line.rstrip('\n')
        # Đọc từ tệp thì không có ai gõ gì, màn hình không hiện
        if echo_prompt and sys.stdin is keyboard:
            out_buf.show_typed(value + '\n')
        return value

    # Thông báo lỗi phải nhắc đúng tên học sinh đã viết
    fake_input.__name__ = fake_input.__qualname__ = 'input'
    old_input, old_stdin, old_limit = builtins.input, sys.stdin, sys.getrecursionlimit()
    old_path, old_dir = sys.path[:], os.getcwd()
    builtins.input = fake_input
    keyboard = sys.stdin = _keyboard(stdin_text)
    try:
        with _tab_modules(tabs), contextlib.redirect_stdout(out_buf), \
                contextlib.redirect_stderr(LimitedOutput(strict=False)) as err_buf:
            yield err_buf
    finally:
        builtins.input = old_input
        sys.stdin = old_stdin
        sys.path = old_path
        sys.setrecursionlimit(old_limit)
        os.chdir(old_dir)


def _stops_runtime(exc):
    """Tín hiệu dừng của công cụ kiểm định, không phải lỗi của bài làm."""
    return getattr(exc, 'stops_runtime', False)


def _short_repr(val, room=MAX_TRACE_REPR):
    """repr() cắt ngắn: chỉ đọc phần đầu, vì in cả danh sách triệu phần tử ở mỗi bước sẽ rất chậm."""
    kind = type(val)
    if kind is str:
        return repr(val) if len(val) <= room else repr(val[:max(room, 1)])
    if kind in (list, tuple, set, frozenset, dict) and val:
        if room <= 0:
            return '...'
        parts, used = [], 1
        for item in val.items() if kind is dict else val:
            if used >= room:
                parts.append('...')
                break
            if kind is dict:
                text = f'{_short_repr(item[0], room - used)}: {_short_repr(item[1], room - used)}'
            else:
                text = _short_repr(item, room - used)
            parts.append(text)
            used += len(text) + 2
        body = ', '.join(parts)
        if kind is list:
            return f'[{body}]'
        if kind is tuple:
            return f'({body},)' if len(val) == 1 else f'({body})'
        return f'frozenset({{{body}}})' if kind is frozenset else f'{{{body}}}'
    if kind.__module__ in ('collections', 'array') and len(val) > MAX_TRACE_REPR:
        return f'{kind.__name__} gồm {len(val)} phần tử'
    return repr(val)


def pyhero_exec(user_code, stdin_text='', call_expr=None, echo_prompt=False, must_use=None, io_file=None,
                virtual_files=None, keep_files=False, given=None, code_rules=None, expected_return=None, max_output=0):
    """Chạy code của học sinh.

    io_file là tên bài (ví dụ 'BAI1') khi đề yêu cầu vào ra bằng tệp: dữ liệu vào nằm trong
    BAI1.INP, kết quả lấy từ BAI1.OUT. Nếu không có thì dùng bàn phím và màn hình.
    virtual_files là nội dung các tab khác của Sân chơi, keep_files giữ tệp giữa các lần chạy.
    given là giá trị khác cho các biến đề cho sẵn, code_rules là các điều kiện về cách viết (xem CodeFacts).
    expected_return là giá trị mà call_expr phải trả về, viết dưới dạng code Python.
    max_output nới giới hạn độ dài kết quả cho test có đáp án dài.
    """
    max_output = max(MAX_OUTPUT_CHARS, max_output)
    out_buf = LimitedOutput(limit=max_output)
    stdin_text = stdin_text or ''
    tabs = _prepare_workdir(io_file, stdin_text, virtual_files, keep_files)
    before = _dir_state()

    namespace = {'__name__': '__main__'}
    return_repr = None
    return_matches = None
    error_text = ''
    error_line = None
    file_output = None
    duration_ms = 0
    err_buf = None
    try:
        with _student_environment('' if io_file else stdin_text, out_buf, echo_prompt, tabs) as err_buf:
            t0 = time.perf_counter()
            try:
                try:
                    program = replace_given_values(user_code, given) if given else user_code
                    exec(compile(program, USER_FILE, 'exec'), namespace)
                except SystemExit:
                    # exit(), quit(), sys.exit() là cách kết thúc hợp lệ
                    pass
                if call_expr:
                    returned = eval(call_expr, namespace)
                    return_repr = repr(returned)
            finally:
                duration_ms = round((time.perf_counter() - t0) * 1000, 3)
            if call_expr and expected_return is not None:
                return_matches = _return_matches(returned, return_repr, expected_return)
    except BaseException as exc:
        # Bắt cả KeyboardInterrupt và các lớp BaseException tự tạo, để bộ chạy không bị hỏng theo
        if _stops_runtime(exc):
            raise
        error_text, error_line = describe_error(exc, user_code, tabs)

    # Giải phóng biến để tệp quên đóng vẫn được ghi xong, giống khi chương trình kết thúc
    namespace.clear()
    output_files = _collect_outputs(before)
    if io_file and not error_text:
        result_files = _output_file_names(io_file)
        if result_files:
            with open(result_files[0], encoding='utf-8', errors='replace') as f:
                file_output = f.read(max_output)
            # Tệp kết quả của bài luôn đứng đầu danh sách
            output_files = {result_files[0]: file_output, **output_files}
        else:
            error_text, error_line = describe_error(MissingOutputFile(f'Chưa tạo tệp {io_file}.OUT'), user_code)
    _remove_files(tabs)

    return {
        'ok': not error_text,
        'stdout': out_buf.getvalue() if file_output is None else file_output,
        'stderr': err_buf.getvalue() if err_buf else '',
        'returnRepr': return_repr,
        'returnMatches': return_matches,
        'errorRaw': error_text,
        'errorLine': error_line,
        'missingConstructs': find_missing_constructs(user_code, must_use),
        'brokenRules': find_broken_rules(user_code, code_rules),
        'durationMs': duration_ms,
        'outputFiles': output_files,
    }


# ---- Xem lại từng bước: trạng thái SAU mỗi dòng, định dạng ở src/lib/trace.ts ----

CO_OPTIMIZED = 1
NOT_DRAWN = (types.FunctionType, types.BuiltinFunctionType, types.ModuleType, type)
COMPREHENSION = re.compile(r'[\[({].* for .* in ')


def _text_of(value):
    try:
        text = _short_repr(value)
    except Exception:
        # __repr__ do học sinh tự viết cũng có thể bị lỗi
        return f'<{type(value).__name__}>'
    if isinstance(value, str) and len(value) > MAX_TRACE_REPR:
        return text + '…'
    return text if len(text) <= 2 * MAX_TRACE_REPR else text[:2 * MAX_TRACE_REPR] + '…'


def _drawn(value, room, depth=0):
    """Giá trị để vẽ ra màn hình: chuỗi repr, hoặc {kiểu: các phần tử} với dữ liệu nhiều phần tử.

    room là danh sách một số: số phần tử còn được vẽ, dùng chung cho cả bảng nhiều hàng.
    """
    if depth > 3:
        return _text_of(value)

    def items(source, draw):
        out = []
        for item in source:
            if room[0] <= 0:
                out.append(None)
                break
            room[0] -= 1
            out.append(draw(item))
        return out

    def cell(item):
        return _drawn(item, room, depth + 1)

    if isinstance(value, dict):
        pairs = items(value.items(), lambda pair: [cell(pair[0]), cell(pair[1])])
        return {'dict': [['…', '…'] if pair is None else pair for pair in pairs]}
    if isinstance(value, (set, frozenset)):
        if len(value) <= MAX_DRAWN_ITEMS:
            try:
                value = sorted(value)
            except TypeError:
                value = sorted(value, key=repr)
        return {'set': ['…' if v is None else v for v in items(value, cell)]}
    for kind in (list, tuple, collections.deque):
        if isinstance(value, kind):
            return {kind.__name__: ['…' if v is None else v for v in items(value, cell)]}
    if isinstance(value, io.IOBase):
        return f'tệp {os.path.basename(str(getattr(value, "name", "")))}'
    if getattr(type(value), '__module__', '') == '__main__' and hasattr(value, '__dict__'):
        return {'object': [[k, cell(v)] for k, v in vars(value).items()], 'name': type(value).__name__}
    return _text_of(value)


def _is_own_function(frame):
    """Bỏ qua thư viện, thân class, biểu thức sinh và lambda: người học không coi đó là một lần gọi hàm."""
    code = frame.f_code
    if code.co_filename != USER_FILE:
        return False
    if code.co_name == '<module>':
        return True
    return not code.co_name.startswith('<') and bool(code.co_flags & CO_OPTIMIZED)


def _drawn_frames(frame):
    frames = []
    while frame is not None:
        if _is_own_function(frame):
            frames.append({
                'name': '' if frame.f_code.co_name == '<module>' else frame.f_code.co_name,
                'line': frame.f_lineno,
                'vars': {
                    name: _drawn(value, [MAX_DRAWN_ITEMS])
                    for name, value in list(frame.f_locals.items())
                    if not name.startswith('__') and not isinstance(value, NOT_DRAWN)
                },
            })
        frame = frame.f_back
    return frames[::-1]


def _finished_lines(events, source):
    """Ghép mỗi dòng với trạng thái ngay sau khi dòng đó chạy xong."""
    for i, event in enumerate(events):
        after = events[i + 1] if i + 1 < len(events) else event
        depth = len(event['frames'])
        if event['kind'] == 'line':
            line = event['line']
        elif event['kind'] == 'return' and depth > 1:
            # Hàm chạy xong, dòng gọi hàm nhận kết quả rồi làm nốt phần còn lại
            depth -= 1
            line = event['frames'][-2]['line']
            if after['kind'] == 'call':
                yield {'l': line}, event['frames'][:-1], event['out']
        else:
            continue
        step = {'l': line}
        if after['kind'] == 'return' and len(after['frames']) == depth:
            text = source[line - 1].strip()
            # return trong khối with hay finally: máy còn làm nốt khối đó rồi mới rời khỏi hàm
            if text.startswith('return') or (after['arg'] != 'None' and 'yield' not in text):
                step['r'] = after['arg']
        if after['kind'] == 'exception' and after['arg'] != 'StopIteration':
            step['e'] = after['arg']
        yield step, after['frames'], after['out']


def _changes_only(events, source):
    """Mỗi bước chỉ ghi phần thay đổi so với bước trước."""
    steps = []
    before = [{'name': '', 'vars': {}}]
    printed = 0
    for step, frames, out in _finished_lines(events, source):
        if len(frames) != len(before):
            step['d'] = len(frames)
        if len(frames) > len(before):
            step['n'] = frames[-1]['name']
        changes, removed = [], []
        for depth, frame in enumerate(frames):
            old = before[depth]['vars'] if depth < len(before) else {}
            changes += [[depth, name, value] for name, value in frame['vars'].items() if old.get(name) != value]
            removed += [[depth, name] for name in old if name not in frame['vars']]
        if changes:
            step['s'] = changes
        if removed:
            step['x'] = removed
        if out != printed:
            step['o'] = out
            printed = out
        steps.append(step)
        before = frames
    return steps


def pyhero_steps(user_code, stdin_text='', max_steps=MAX_STEPS, io_file=None, given=None, virtual_files=None,
                 keep_files=False):
    """Chạy code và ghi lại biến, màn hình sau mỗi dòng. Quá max_steps dòng thì dừng và báo truncated.

    Chỉ đi từng bước trong user_code; hàm nằm ở các tab khác (virtual_files) thì chạy một mạch như thư viện.
    """
    out_buf = MeasuredOutput()
    source = user_code.split('\n')
    events = []
    lines_run = 0
    error = None
    truncated = False
    stdin_text = stdin_text or ''
    tabs = _prepare_workdir(io_file, stdin_text, virtual_files, keep_files)
    before = _dir_state()

    def tracer(frame, event, arg):
        nonlocal lines_run
        if frame.f_code.co_filename != USER_FILE:
            return None
        if not _is_own_function(frame):
            return tracer
        # [x * 2 for x in a] báo lại cùng một dòng ở mỗi phần tử, nhưng người học chỉ thấy một bước
        if (event == 'line' and events and events[-1]['kind'] == 'line' and events[-1]['line'] == frame.f_lineno
                and COMPREHENSION.search(source[frame.f_lineno - 1])):
            return tracer
        if event == 'line':
            lines_run += 1
            if lines_run > max_steps:
                raise TraceLimitReached()
        events.append({
            'kind': event,
            'line': frame.f_lineno,
            'frames': _drawn_frames(frame),
            'out': out_buf.length,
            'arg': _drawn(arg, [MAX_DRAWN_ITEMS]) if event == 'return' else arg[0].__name__ if event == 'exception' else None,
        })
        return tracer

    namespace = {'__name__': '__main__'}
    try:
        with _student_environment('' if io_file else stdin_text, out_buf, True, tabs):
            compiled = compile(replace_given_values(user_code, given) if given else user_code, USER_FILE, 'exec')
            sys.settrace(tracer)
            try:
                exec(compiled, namespace)
            except SystemExit:
                pass
            finally:
                sys.settrace(None)
    except TraceLimitReached:
        truncated = True
    except BaseException as exc:
        if _stops_runtime(exc):
            raise
        text, line = describe_error(exc, user_code, tabs)
        error = {'line': line, 'text': text.strip().split('\n')[-1]}

    namespace.clear()
    files = _collect_outputs(before)
    _remove_files(tabs)
    result = {'steps': _changes_only(events, source), 'out': out_buf.getvalue()}
    if out_buf.typed:
        result['typed'] = out_buf.typed
    if truncated:
        result['truncated'] = True
    if error:
        result['error'] = error
    if io_file:
        names = [n for n in _output_file_names(io_file) if n in files]
        if names:
            result['file'] = files[names[0]]
    return result
