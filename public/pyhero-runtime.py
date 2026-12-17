"""Bộ chạy code của học sinh.

Đây là bản DUY NHẤT: Web Worker (Pyodide), script kiểm định học liệu và bộ test
đều nạp file này, nên cách chấm trên trình duyệt và khi kiểm thử luôn giống nhau.
"""
import ast
import builtins
import contextlib
import io
import os
import sys
import traceback

USER_FILE = 'main.py'
MAX_OUTPUT_CHARS = 20_000
MAX_TRACE_FRAMES = 6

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


class LimitedOutput(io.StringIO):
    def __init__(self):
        super().__init__()
        self._used = 0

    def write(self, text):
        room = MAX_OUTPUT_CHARS - self._used
        if len(text) > room:
            super().write(text[:room])
            self._used = MAX_OUTPUT_CHARS
            raise OutputLimitReached()
        self._used += len(text)
        return super().write(text)


def find_missing_constructs(user_code, must_use):
    if not must_use:
        return []
    try:
        nodes = list(ast.walk(ast.parse(user_code)))
    except SyntaxError:
        return []
    return [name for name in must_use if not any(isinstance(n, CONSTRUCT_NODES[name]) for n in nodes)]


def describe_error(exc, user_code):
    """Trả về (traceback gọn chỉ gồm code của học sinh, số dòng lỗi)."""
    if isinstance(exc, OutputLimitReached):
        return 'OutputLimitError: Chương trình in ra quá nhiều dữ liệu', None
    if isinstance(exc, MissingOutputFile):
        return f'OutputFileError: {exc}', None

    summary = ''.join(traceback.TracebackException.from_exception(exc).format_exception_only()).rstrip()
    if isinstance(exc, SyntaxError) and exc.filename == USER_FILE:
        return summary, exc.lineno

    source = user_code.splitlines()
    frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename == USER_FILE]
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
        parts.append(f'  File "{USER_FILE}", line {frame.lineno}, in {frame.name}')
        if 1 <= frame.lineno <= len(source):
            parts.append('    ' + source[frame.lineno - 1].strip())
    parts.append(summary)
    return '\n'.join(parts), frames[-1].lineno


class MissingOutputFile(Exception):
    """Đề yêu cầu ghi ra tệp nhưng chương trình không tạo tệp đó."""


def pyhero_exec(user_code, stdin_text='', call_expr=None, echo_prompt=False, must_use=None, io_file=None):
    """Chạy code của học sinh.

    io_file là tên bài (ví dụ 'BAI1') khi đề yêu cầu vào ra bằng tệp: dữ liệu vào nằm trong
    BAI1.INP, kết quả lấy từ BAI1.OUT. Nếu không có thì dùng bàn phím và màn hình.
    """
    out_buf = LimitedOutput()
    err_buf = io.StringIO()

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

    if io_file:
        with open(io_file + '.INP', 'w', encoding='utf-8') as f:
            f.write(stdin_text or '')
        if os.path.exists(io_file + '.OUT'):
            os.remove(io_file + '.OUT')

    namespace = {'__name__': '__main__'}
    return_repr = None
    error_text = ''
    error_line = None
    file_output = None
    old_input, old_stdin, old_limit = builtins.input, sys.stdin, sys.getrecursionlimit()
    old_path = sys.path[:]
    builtins.input = fake_input
    sys.stdin = io.StringIO('' if io_file else (stdin_text or ''), newline=None)
    try:
        with contextlib.redirect_stdout(out_buf), contextlib.redirect_stderr(err_buf):
            try:
                exec(compile(user_code, USER_FILE, 'exec'), namespace)
            except SystemExit:
                # exit(), quit(), sys.exit() là cách kết thúc hợp lệ
                pass
            if call_expr:
                return_repr = repr(eval(call_expr, namespace))
        if io_file:
            # Giải phóng biến để tệp quên đóng vẫn được ghi xong, giống khi chương trình kết thúc
            namespace.clear()
            if not os.path.exists(io_file + '.OUT'):
                raise MissingOutputFile(f'Chưa tạo tệp {io_file}.OUT')
            with open(io_file + '.OUT', encoding='utf-8') as f:
                file_output = f.read(MAX_OUTPUT_CHARS)
    except (Exception, SystemExit, OutputLimitReached) as exc:
        error_text, error_line = describe_error(exc, user_code)
    finally:
        builtins.input = old_input
        sys.stdin = old_stdin
        sys.path = old_path
        sys.setrecursionlimit(old_limit)

    return {
        'ok': not error_text,
        'stdout': out_buf.getvalue() if file_output is None else file_output,
        'stderr': err_buf.getvalue(),
        'returnRepr': return_repr,
        'errorRaw': error_text,
        'errorLine': error_line,
        'missingConstructs': find_missing_constructs(user_code, must_use),
    }
