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
import time
import traceback

USER_FILE = 'main.py'
MAX_OUTPUT_CHARS = 20_000
MAX_TRACE_FRAMES = 6
MAX_TRACE_VARS = 20
MAX_TRACE_REPR = 120
MAX_VIRTUAL_FILES = 8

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


def _safe_filename(name):
    if not isinstance(name, str):
        return None
    cleaned = name.strip()
    if not cleaned or '/' in cleaned or '\\' in cleaned or '..' in cleaned or len(cleaned) > 64:
        return None
    return cleaned


def _write_virtual_files(virtual_files):
    written = set()
    if not virtual_files or not isinstance(virtual_files, dict):
        return written
    cwd = os.path.abspath('.')
    for raw_name, content in list(virtual_files.items())[:MAX_VIRTUAL_FILES]:
        fname = _safe_filename(raw_name)
        if not fname:
            continue
        with open(fname, 'w', encoding='utf-8') as f:
            f.write(str(content or ''))
        written.add(fname)
        # Cho phép chỉnh sửa và import lại các tab .py khác mà không dính cache sys.modules
        if fname.endswith('.py') and fname != USER_FILE:
            mod_name = fname[:-3]
            mod = sys.modules.get(mod_name)
            mod_file = getattr(mod, '__file__', None) if mod is not None else None
            if mod is not None and (not mod_file or os.path.abspath(mod_file).startswith(cwd)):
                sys.modules.pop(mod_name, None)
    return written


def _serialize_val(val):
    tname = type(val).__name__
    kind = 'scalar'
    items = None
    try:
        if isinstance(val, bool):
            rep = 'True' if val else 'False'
        elif isinstance(val, (int, float, type(None))):
            rep = repr(val)
        elif isinstance(val, str):
            rep = repr(val)
        elif isinstance(val, (list, tuple)):
            kind = 'seq'
            items = [repr(x)[:40] for x in val[:16]]
            rep = repr(val)
        elif isinstance(val, (set, frozenset)):
            kind = 'set'
            items = [repr(x)[:40] for x in list(val)[:16]]
            rep = repr(val)
        elif isinstance(val, dict):
            kind = 'dict'
            items = [[repr(k)[:30], repr(v)[:40]] for k, v in list(val.items())[:14]]
            rep = repr(val)
        else:
            rep = repr(val)
    except Exception:
        rep = f'<{tname}>'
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


def pyhero_exec(user_code, stdin_text='', call_expr=None, echo_prompt=False, must_use=None, io_file=None, virtual_files=None):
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

    written = _write_virtual_files(virtual_files)
    if io_file:
        with open(io_file + '.INP', 'w', encoding='utf-8') as f:
            f.write(stdin_text or '')
        if os.path.exists(io_file + '.OUT'):
            os.remove(io_file + '.OUT')
        written.add(io_file + '.INP')

    before_files = set()
    try:
        before_files = set(os.listdir('.'))
    except Exception:
        pass

    namespace = {'__name__': '__main__'}
    return_repr = None
    error_text = ''
    error_line = None
    file_output = None
    output_files = {}
    old_input, old_stdin, old_limit = builtins.input, sys.stdin, sys.getrecursionlimit()
    old_path = sys.path[:]
    builtins.input = fake_input
    sys.stdin = io.StringIO('' if io_file else (stdin_text or ''), newline=None)
    if virtual_files and '' not in sys.path and '.' not in sys.path:
        sys.path.insert(0, '.')
    t0 = time.perf_counter()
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
            output_files[io_file + '.OUT'] = file_output
    except (Exception, SystemExit, OutputLimitReached) as exc:
        error_text, error_line = describe_error(exc, user_code)
    finally:
        duration_ms = round((time.perf_counter() - t0) * 1000, 3)
        builtins.input = old_input
        sys.stdin = old_stdin
        sys.path = old_path
        sys.setrecursionlimit(old_limit)

    if virtual_files or io_file:
        try:
            after_files = set(os.listdir('.'))
            for fname in sorted(after_files - before_files):
                if fname.endswith(('.OUT', '.out', '.txt', '.csv')) and fname not in written and len(output_files) < MAX_VIRTUAL_FILES:
                    if os.path.isfile(fname):
                        with open(fname, encoding='utf-8', errors='replace') as f:
                            output_files[fname] = f.read(MAX_OUTPUT_CHARS)
        except Exception:
            pass

    return {
        'ok': not error_text,
        'stdout': out_buf.getvalue() if file_output is None else file_output,
        'stderr': err_buf.getvalue(),
        'returnRepr': return_repr,
        'errorRaw': error_text,
        'errorLine': error_line,
        'missingConstructs': find_missing_constructs(user_code, must_use),
        'durationMs': duration_ms,
        'outputFiles': output_files,
    }


def pyhero_trace(user_code, stdin_text='', max_steps=400, io_file=None, virtual_files=None):
    """Ghi vết chạy từng bước (line, call, return, exception) cho Visual Debugger."""
    out_buf = LimitedOutput()
    err_buf = io.StringIO()
    steps = []
    truncated = False
    error_text = ''
    error_line = None
    limit = max(20, min(600, int(max_steps or 400)))

    def fake_input(prompt=''):
        out_buf.write(str(prompt))
        line = sys.stdin.readline()
        if not line:
            raise EOFError('EOF when reading a line')
        value = line.rstrip('\n')
        out_buf.write(value + '\n')
        return value

    _write_virtual_files(virtual_files)
    if io_file:
        with open(io_file + '.INP', 'w', encoding='utf-8') as f:
            f.write(stdin_text or '')
        if os.path.exists(io_file + '.OUT'):
            os.remove(io_file + '.OUT')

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
    old_input, old_stdin, old_limit = builtins.input, sys.stdin, sys.getrecursionlimit()
    old_path = sys.path[:]
    builtins.input = fake_input
    sys.stdin = io.StringIO('' if io_file else (stdin_text or ''), newline=None)
    if virtual_files and '' not in sys.path and '.' not in sys.path:
        sys.path.insert(0, '.')
    t0 = time.perf_counter()
    try:
        compiled = compile(user_code, USER_FILE, 'exec')
        with contextlib.redirect_stdout(out_buf), contextlib.redirect_stderr(err_buf):
            sys.settrace(tracer)
            try:
                exec(compiled, namespace)
            except SystemExit:
                pass
            finally:
                sys.settrace(None)
    except TraceLimitReached:
        pass
    except (Exception, OutputLimitReached) as exc:
        error_text, error_line = describe_error(exc, user_code)
    finally:
        duration_ms = round((time.perf_counter() - t0) * 1000, 3)
        sys.settrace(None)
        builtins.input = old_input
        sys.stdin = old_stdin
        sys.path = old_path
        sys.setrecursionlimit(old_limit)

    return {
        'ok': not error_text,
        'steps': steps,
        'truncated': truncated,
        'stdout': out_buf.getvalue(),
        'errorRaw': error_text,
        'errorLine': error_line,
        'durationMs': duration_ms,
    }
