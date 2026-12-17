"""Chạy hàng loạt đoạn code bằng đúng bộ chạy của trình duyệt (public/pyhero-runtime.py).

Nhận JSON từ stdin: {"runtime": "<đường dẫn>", "tasks": [{code, stdin, callExpr, mustUse, ioFile, trusted}]}
In JSON ra stdout: danh sách kết quả cùng thứ tự, kèm thời gian chạy (ms).
Việc có trusted (lời giải mẫu) chạy không giới hạn số bước để đo đúng tốc độ.
"""
import contextlib
import gc
import json
import os
import sys
import tempfile
import time

MAX_STEPS = 20_000


class StepLimit(BaseException):
    """Dừng vòng lặp vô hạn mà không cần tạo tiến trình riêng cho từng đoạn code."""


def with_step_limit(run):
    steps = 0

    def tracer(frame, event, arg):
        nonlocal steps
        steps += 1
        if steps > MAX_STEPS:
            raise StepLimit()
        return tracer

    sys.settrace(tracer)
    try:
        return {**run(), 'halted': False}
    except StepLimit:
        return {'ok': False, 'stdout': '', 'returnRepr': None, 'errorRaw': '', 'errorLine': None,
                'missingConstructs': [], 'halted': True}
    finally:
        sys.settrace(None)


def timed(run, trusted):
    start = time.perf_counter()
    result = {**run(), 'halted': False} if trusted else with_step_limit(run)
    return {**result, 'ms': (time.perf_counter() - start) * 1000}


def main():
    sys.stdin.reconfigure(encoding='utf-8')
    sys.stdout.reconfigure(encoding='utf-8')
    payload = json.load(sys.stdin)
    runtime = {'__name__': 'pyhero_runtime'}
    with open(payload['runtime'], encoding='utf-8') as f:
        exec(compile(f.read(), payload['runtime'], 'exec'), runtime)
    execute = runtime['pyhero_exec']

    # Bài có đọc ghi tệp chỉ được tạo tệp trong thư mục tạm
    home = os.getcwd()
    # Đoạn code sai có thể bỏ quên tệp đang mở, Windows không cho xóa tệp đó ngay
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as workdir:
        os.chdir(workdir)
        try:
            results = run_all(execute, payload['tasks'])
        finally:
            os.chdir(home)
            gc.collect()
    json.dump(results, sys.stdout, ensure_ascii=False)


def run_one(execute, t):
    # Mỗi đoạn code bắt đầu với thư mục trống, không đọc nhầm tệp của đoạn trước
    for name in os.listdir():
        with contextlib.suppress(OSError):
            os.remove(name)
    return timed(lambda: execute(
        t['code'], t.get('stdin') or '', t.get('callExpr'), t.get('echoPrompt', False), t.get('mustUse'), t.get('ioFile')),
        t.get('trusted', False))


def run_all(execute, tasks):
    return [run_one(execute, t) for t in tasks]


main()
