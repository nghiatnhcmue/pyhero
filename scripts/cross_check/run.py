"""Đối chiếu lời giải mẫu của bài mức 4, 5 trong kho với lời giải thứ hai.

Mỗi tệp uNN.py khai báo lời giải thứ hai bằng @check(mã bài, hàm sinh dữ liệu).
Bài viết hàm: hàm sinh trả về bộ tham số. Bài đọc input(): hàm sinh trả về nội dung nhập.
Nhận danh sách bài qua stdin, in ra danh sách điểm sai khác dạng JSON.
"""
import copy
import importlib
import io
import json
import os
import random
import sys
import tempfile
from contextlib import redirect_stdout
from pathlib import Path

ROUNDS = 150
sys.path.insert(0, str(Path(__file__).parent))
sys.setrecursionlimit(5000)

from registry import CHECKS  # noqa: E402

for file in sorted(Path(__file__).parent.glob("u[0-9]*.py")):
    importlib.import_module(file.stem)


def lines(text):
    return [line.rstrip() for line in str(text).rstrip().splitlines()]


def run_program(code, text, io_file=None):
    if io_file:
        old_cwd = os.getcwd()
        with tempfile.TemporaryDirectory() as tmp:
            os.chdir(tmp)
            try:
                Path(f"{io_file}.INP").write_text(text, encoding="utf-8")
                with redirect_stdout(io.StringIO()):
                    exec(compile(code, "bai.py", "exec"), {"__name__": "__main__"})
                out_path = Path(f"{io_file}.OUT")
                return out_path.read_text(encoding="utf-8") if out_path.exists() else ""
            finally:
                os.chdir(old_cwd)
    old, sys.stdin = sys.stdin, io.StringIO(text)
    buffer = io.StringIO()
    try:
        with redirect_stdout(buffer):
            exec(compile(code, "bai.py", "exec"), {"__name__": "__main__"})
    finally:
        sys.stdin = old
    return buffer.getvalue()


def compare(task):
    generate, second = CHECKS[task["id"]]
    rng = random.Random(task["id"])
    env = {"__name__": "bai"}
    if task["fn"]:
        exec(compile(task["solution"], "bai.py", "exec"), env)
    for _ in range(ROUNDS):
        data = generate(rng)
        if task["fn"]:
            got = env[task["fn"]](*copy.deepcopy(data))
            want = second(*copy.deepcopy(data))
            same = got == want and type(got) is type(want)
        else:
            got, want = run_program(task["solution"], data, task.get("ioFile")), second(data)
            same = lines(got) == lines(want)
        if not same:
            return f"{task['id']}: với {data!r:.300} lời giải mẫu cho {got!r:.200}, lời giải thứ hai cho {want!r:.200}"
    return None


problems = []
for task in json.load(sys.stdin):
    if task["id"] not in CHECKS:
        problems.append(f"{task['id']}: chưa có lời giải thứ hai trong scripts/cross_check")
        continue
    try:
        problem = compare(task)
    except Exception as error:
        problem = f"{task['id']}: đối chiếu bị lỗi {type(error).__name__}: {error}"
    if problem:
        problems.append(problem)
sys.stdout.write(json.dumps(problems, ensure_ascii=False))
