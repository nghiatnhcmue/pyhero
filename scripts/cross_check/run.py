"""Đối chiếu lời giải mẫu với lời giải thứ hai: bài mức 4, 5 trong Kho, mọi bài Đội tuyển và bài VNOI.

Mỗi tệp uNN.py khai báo lời giải thứ hai bằng @check(mã bài, hàm sinh dữ liệu). Đề thi thật khai báo trong scripts/contest/sets.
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
from concurrent.futures import ProcessPoolExecutor
from contextlib import redirect_stdout
from pathlib import Path

ROUNDS = 150
sys.path.insert(0, str(Path(__file__).parent))
sys.setrecursionlimit(5000)

sys.path.insert(1, str(Path(__file__).parents[1] / "contest"))

import kit  # noqa: E402
from registry import CHECKS  # noqa: E402

for file in sorted(Path(__file__).parent.glob("u[0-9]*.py")):
    importlib.import_module(file.stem)
kit.load()


def lines(text):
    return [line.rstrip() for line in str(text).rstrip().splitlines()]


def run_program(program, text, io_file=None):
    """Nội dung chương trình ghi ra tệp .OUT, hoặc in ra màn hình nếu bài không dùng tệp."""
    if io_file:
        output = Path(f"{io_file}.OUT")
        output.unlink(missing_ok=True)
        Path(f"{io_file}.INP").write_text(text, encoding="utf-8")
    old, sys.stdin = sys.stdin, io.StringIO(text)
    buffer = io.StringIO()
    try:
        with redirect_stdout(buffer):
            exec(program, {"__name__": "__main__"})
    finally:
        sys.stdin = old
    if io_file:
        return output.read_text(encoding="utf-8") if output.exists() else ""
    return buffer.getvalue()


def compare(task):
    generate, second = CHECKS[task["id"]]
    rng = random.Random(task["id"])
    solution = compile(task["solution"], "bai.py", "exec")
    env = {"__name__": "bai"}
    if task["fn"]:
        exec(solution, env)
    tried = set()
    for _ in range(ROUNDS):
        data = generate(rng)
        key = repr(data)
        if key in tried:
            continue
        tried.add(key)
        if task["fn"]:
            got = env[task["fn"]](*copy.deepcopy(data))
            want = second(*copy.deepcopy(data))
            same = got == want and type(got) is type(want)
        else:
            got, want = run_program(solution, data, task.get("ioFile")), second(data)
            same = lines(got) == lines(want)
        if not same:
            return f"{task['id']}: với {data!r:.300} lời giải mẫu cho {got!r:.200}, lời giải thứ hai cho {want!r:.200}"
    return None


def check(task):
    if task["id"] not in CHECKS:
        return f"{task['id']}: chưa có lời giải thứ hai trong scripts/cross_check"
    start = os.getcwd()
    with tempfile.TemporaryDirectory() as folder:
        os.chdir(folder)
        try:
            return compare(task)
        except Exception as error:
            return f"{task['id']}: đối chiếu bị lỗi {type(error).__name__}: {error}"
        finally:
            os.chdir(start)


if __name__ == "__main__":
    tasks = json.load(sys.stdin)
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) - 2)) as pool:
        problems = [p for p in pool.map(check, tasks) if p]
    sys.stdout.write(json.dumps(problems, ensure_ascii=False))
