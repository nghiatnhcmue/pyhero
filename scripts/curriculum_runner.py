"""Chạy hàng loạt đoạn code bằng đúng bộ chạy của trình duyệt (public/pyhero-runtime.py).

Nhận JSON từ stdin: {"runtime": "<đường dẫn>", "tasks": [PythonTask, xem curriculumChecks.ts]}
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
from concurrent.futures import ProcessPoolExecutor

MAX_STEPS = 20_000
# Ít việc hơn mức này thì mở thêm tiến trình chỉ tốn thời gian
MIN_TASKS_FOR_POOL = 300
# Nhiều tiến trình cùng chạy thì việc nào cũng chậm đi, nên lời giải mẫu nào lâu hơn mức này được đo lại một mình
REMEASURE_MS = 300
MAX_REMEASURES = 3
# Thời gian đếm xong vòng lặp trong slowness() trên máy đã dùng để đặt giới hạn thời gian cho lời giải mẫu
YARDSTICK_MS = 22

execute = None


class StepLimit(BaseException):
    """Dừng vòng lặp vô hạn mà không cần tạo tiến trình riêng cho từng đoạn code."""
    # Báo cho pyhero_exec biết đây là tín hiệu dừng, không phải lỗi của bài làm
    stops_runtime = True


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
                'missingConstructs': [], 'brokenRules': [], 'halted': True}
    finally:
        sys.settrace(None)


def timed(run, trusted):
    start = time.perf_counter()
    result = {**run(), 'halted': False} if trusted else with_step_limit(run)
    return {**result, 'ms': (time.perf_counter() - start) * 1000}


def slowness():
    """Lúc này máy chậm gấp mấy lần máy đã dùng để đặt giới hạn thời gian."""
    fastest = float('inf')
    for _ in range(3):
        start = time.perf_counter()
        total = 0
        for i in range(400_000):
            total += i * i % 7
        fastest = min(fastest, time.perf_counter() - start)
    return fastest * 1000 / YARDSTICK_MS


def steady_ms(task, ms):
    """Đo lại lời giải mẫu bị chậm. Máy yếu hay đang bận việc khác thì đoạn mẫu cũng chậm theo nên không tính vào."""
    for _ in range(MAX_REMEASURES):
        if ms <= REMEASURE_MS:
            break
        ms = min(ms, run_one(task)['ms'] / slowness())
    return ms


def start_worker(runtime_path, home):
    """Mỗi tiến trình có bộ chạy riêng và thư mục riêng để bài làm tạo tệp."""
    global execute
    runtime = {'__name__': 'pyhero_runtime'}
    with open(runtime_path, encoding='utf-8') as f:
        exec(compile(f.read(), runtime_path, 'exec'), runtime)
    execute = runtime['pyhero_exec']
    folder = os.path.join(home, str(os.getpid()))
    os.mkdir(folder)
    os.chdir(folder)


def run_one(t):
    # Mỗi đoạn code bắt đầu với thư mục trống, không đọc nhầm tệp của đoạn trước
    for name in os.listdir():
        with contextlib.suppress(OSError):
            os.remove(name)
    return timed(lambda: execute(
        t['code'], t.get('stdin') or '', t.get('callExpr'), t.get('echoPrompt', False), t.get('mustUse'), t.get('ioFile'),
        given=t.get('given'), code_rules=t.get('codeRules'), expected_return=t.get('expectedReturn'),
        max_output=t.get('maxOutput') or 0, virtual_files=t.get('virtualFiles')),
        t.get('trusted', False))


def run_all(runtime_path, home, tasks):
    slow = slowness()
    if len(tasks) < MIN_TASKS_FOR_POOL:
        results = [run_one(t) for t in tasks]
    else:
        workers = max(1, (os.cpu_count() or 2) - 2)
        with ProcessPoolExecutor(workers, initializer=start_worker, initargs=(runtime_path, home)) as pool:
            results = list(pool.map(run_one, tasks, chunksize=16))
    for task, result in zip(tasks, results):
        if task.get('trusted'):
            result['ms'] = steady_ms(task, result['ms'] / slow)
    return results


def main():
    sys.stdin.reconfigure(encoding='utf-8')
    sys.stdout.reconfigure(encoding='utf-8')
    payload = json.load(sys.stdin)
    start_folder = os.getcwd()
    # Đoạn code sai có thể bỏ quên tệp đang mở, Windows không cho xóa tệp đó ngay
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as home:
        try:
            start_worker(payload['runtime'], home)
            results = run_all(payload['runtime'], home, payload['tasks'])
        finally:
            os.chdir(start_folder)
            gc.collect()
    json.dump(results, sys.stdout, ensure_ascii=False)


if __name__ == '__main__':
    main()
