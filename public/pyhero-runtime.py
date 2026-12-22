"""Bộ chạy code của học sinh.

Đây là bản DUY NHẤT: Web Worker (Pyodide), script kiểm định học liệu và bộ test
đều nạp file này, nên cách chấm trên trình duyệt và khi kiểm thử luôn giống nhau.
"""
import ast
import builtins
import codecs
import contextlib
import importlib
import io
import itertools
import math
import os
import stat
import sys
import time
import traceback

USER_FILE = 'main.py'
MAX_OUTPUT_CHARS = 20_000
MAX_OUTPUT_FILES = 8
MAX_TRACE_FRAMES = 6
MAX_TRACE_VARS = 20
MAX_TRACE_REPR = 120
MAX_VIRTUAL_FILES = 8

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
        if echo_prompt:
            out_buf.write(value + '\n')
        return value

    old_input, old_stdin, old_limit = builtins.input, sys.stdin, sys.getrecursionlimit()
    old_path, old_dir = sys.path[:], os.getcwd()
    builtins.input = fake_input
    sys.stdin = _keyboard(stdin_text)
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


def _serialize_val(val):
    tname = type(val).__name__
    kind = 'scalar'
    items = None
    try:
        rep = _short_repr(val)
        if isinstance(val, (list, tuple)):
            kind = 'seq'
            items = [_short_repr(x, 40)[:40] for x in val[:16]]
        elif isinstance(val, (set, frozenset)):
            kind = 'set'
            items = [_short_repr(x, 40)[:40] for x in itertools.islice(val, 16)]
        elif isinstance(val, dict):
            kind = 'dict'
            items = [[_short_repr(k, 30)[:30], _short_repr(v, 40)[:40]] for k, v in itertools.islice(val.items(), 14)]
    except Exception:
        rep = f'<{tname}>'
        kind = 'scalar'
    if len(rep) > MAX_TRACE_REPR:
        rep = rep[:MAX_TRACE_REPR - 3] + '...'
    out = {'repr': rep, 'type': tname}
    if kind != 'scalar':
        out['kind'] = kind
        out['items'] = items
        out['size'] = len(val)
    return out


def _snapshot_frames(frame):
    frames = []
    cur = frame
    while cur is not None and len(frames) < 8:
        if cur.f_code.co_filename == USER_FILE:
            fn_name = cur.f_code.co_name
            if fn_name == '<module>':
                fn_name = '<main>'
            local_map = {}
            for k, v in cur.f_locals.items():
                if k.startswith('__') and k.endswith('__'):
                    continue
                if callable(v) or isinstance(v, type(sys)):
                    continue
                if len(local_map) >= MAX_TRACE_VARS:
                    break
                local_map[k] = _serialize_val(v)
            frames.append({
                'name': fn_name,
                'line': cur.f_lineno,
                'locals': local_map,
            })
        cur = cur.f_back
    frames.reverse()
    return frames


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


def pyhero_trace(user_code, stdin_text='', max_steps=400, io_file=None, virtual_files=None, keep_files=False):
    """Ghi vết chạy từng bước (line, call, return, exception) cho Visual Debugger."""
    out_buf = LimitedOutput()
    steps = []
    truncated = False
    error_text = ''
    error_line = None
    duration_ms = 0
    limit = max(20, min(600, int(max_steps or 400)))
    stdin_text = stdin_text or ''
    tabs = _prepare_workdir(io_file, stdin_text, virtual_files, keep_files)
    before = _dir_state()

    def tracer(frame, event, arg):
        nonlocal truncated
        if frame.f_code.co_filename != USER_FILE:
            return None
        if event not in ('line', 'call', 'return', 'exception'):
            return tracer
        if len(steps) >= limit:
            truncated = True
            raise TraceLimitReached()
        entry = {
            'line': frame.f_lineno,
            'event': event,
            'func': '<main>' if frame.f_code.co_name == '<module>' else frame.f_code.co_name,
            'stdout': out_buf.getvalue(),
            'frames': _snapshot_frames(frame),
        }
        if event == 'return':
            entry['returnRepr'] = _serialize_val(arg)['repr']
        elif event == 'exception' and arg and arg[1] is not None:
            entry['exc'] = f'{type(arg[1]).__name__}: {arg[1]}'[:180]
        steps.append(entry)
        return tracer

    namespace = {'__name__': '__main__'}
    try:
        with _student_environment('' if io_file else stdin_text, out_buf, True, tabs):
            compiled = compile(user_code, USER_FILE, 'exec')
            t0 = time.perf_counter()
            sys.settrace(tracer)
            try:
                exec(compiled, namespace)
            except SystemExit:
                pass
            finally:
                sys.settrace(None)
                duration_ms = round((time.perf_counter() - t0) * 1000, 3)
    except TraceLimitReached:
        pass
    except BaseException as exc:
        if _stops_runtime(exc):
            raise
        error_text, error_line = describe_error(exc, user_code, tabs)

    namespace.clear()
    _collect_outputs(before)
    _remove_files(tabs)

    return {
        'ok': not error_text,
        'steps': steps,
        'truncated': truncated,
        'stdout': out_buf.getvalue(),
        'errorRaw': error_text,
        'errorLine': error_line,
        'durationMs': duration_ms,
    }
