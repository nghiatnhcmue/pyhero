"""Chạy nhanh một bài làm với một dữ liệu vào, không cần tạo tiến trình hay tệp thật.

Nhanh hơn bộ chạy của trình duyệt nhiều lần nên dùng được cho hàng triệu lượt chạy.
Kết quả của lời giải mẫu vẫn được kiểm lại bằng đúng bộ chạy của trình duyệt trong curriculumChecks.ts.
Bài làm lặp mãi bị dừng theo số nhịp chứ không theo đồng hồ, để máy nhanh hay chậm, rảnh hay bận đều cho cùng kết quả.
"""
import ast
import importlib.util
import io
import json
import sys
from pathlib import Path

_spec = importlib.util.spec_from_file_location(
    'pyhero_runtime', Path(__file__).resolve().parents[2] / 'public' / 'pyhero-runtime.py')
_runtime = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_runtime)

MAX_TICKS = 60_000


class Stop(BaseException):
    """Bài làm lặp quá nhiều. Kế thừa BaseException để except trong bài làm không nuốt mất."""


class OutputFile(io.StringIO):
    """Tệp ghi trong bộ nhớ, giữ lại nội dung sau khi đóng."""

    def __init__(self, files, name, text=''):
        super().__init__()
        self.write(text)
        self._files, self._name = files, name
        files[name] = text

    def flush(self):
        if not self.closed:
            self._files[self._name] = self.getvalue()

    def close(self):
        self.flush()
        super().close()


def normalize(text):
    """Giống normalizeOutput trong pythonRunner.ts."""
    return '\n'.join(line.rstrip() for line in text.split('\n')).rstrip()


def same_answer(kind, got, want):
    """So kết quả giống bộ chấm thật: kết quả của hàm so theo giá trị, phần in ra so từng chữ."""
    if got == want or kind != 'fn' or not isinstance(got, str):
        return got == want
    try:
        return _runtime.same_value(ast.literal_eval(got), ast.literal_eval(want))
    except (ValueError, SyntaxError, TypeError, MemoryError, RecursionError):
        return False


class Program:
    """Một bài làm: mã nguồn đã gắn bộ đếm nhịp và bản biên dịch."""

    def __init__(self, source):
        self.source = source
        self.code = compile(source, 'bai.py', 'exec')

    def for_data(self, kind, data):
        if kind != 'given' or not data:
            return self.code
        return compile(_runtime.replace_given_values(self.source, json.loads(data)), 'bai.py', 'exec')


def run(program, kind, data, io_file=None, max_ticks=MAX_TICKS, extra=None):
    """Trả về (kết quả, số nhịp).

    kind là 'fn' (data là biểu thức gọi hàm), 'io' (data là nội dung nhập) hoặc 'given' (data là JSON
    các giá trị khác cho biến đề cho). Bài làm bị lỗi thì kết quả là ('lỗi', tên lỗi),
    khác mọi kết quả đúng vốn là chuỗi. extra là các tên thêm sẵn cho mã nguồn đã gắn dấu.
    """
    try:
        code = program.for_data(kind, data)
    except SyntaxError:
        return ('lỗi', 'SyntaxError'), 0
    ticks = 0

    def tick():
        nonlocal ticks
        ticks += 1
        if ticks > max_ticks:
            raise Stop

    files = {f'{io_file}.INP': data} if io_file else {}

    def fake_open(name, mode='r', *_, **__):
        name = str(name)
        if 'r' in mode:
            if name not in files:
                raise FileNotFoundError(name)
            return io.StringIO(files[name])
        return OutputFile(files, name, files.get(name, '') if 'a' in mode else '')

    def fake_input(prompt=''):
        line = sys.stdin.readline()
        if not line:
            raise EOFError('EOF when reading a line')
        return line.rstrip('\n')

    env = {'__name__': '__main__', '__tick__': tick, 'input': fake_input, 'open': fake_open, **(extra or {})}
    saved = sys.stdin, sys.stdout, sys.setrecursionlimit
    sys.stdin = io.TextIOWrapper(io.BytesIO((data if kind == 'io' and not io_file else '').encode()), encoding='utf-8')
    sys.stdout = screen = io.StringIO()
    # Bài làm có thể xin đệ quy rất sâu, bài sai sẽ đệ quy vô hạn
    sys.setrecursionlimit = lambda n: saved[2](max(1000, min(n, 12_000)))
    try:
        exec(code, env)
        if kind == 'fn':
            return repr(eval(data, env)), ticks
        return normalize(files.get(f'{io_file}.OUT', '') if io_file else screen.getvalue()), ticks
    except Stop:
        return ('lỗi', 'lặp quá lâu'), ticks
    except (Exception, SystemExit, RecursionError, MemoryError) as error:
        if isinstance(error, SystemExit) and kind != 'fn':
            return normalize(files.get(f'{io_file}.OUT', '') if io_file else screen.getvalue()), ticks
        return ('lỗi', type(error).__name__), ticks
    finally:
        sys.stdin, sys.stdout, sys.setrecursionlimit = saved
        saved[2](3000)
