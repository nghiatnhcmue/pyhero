"""Chạy hàng loạt đoạn code bằng đúng bộ chạy của trình duyệt (public/pyhero-runtime.py).

Nhận JSON từ stdin: {"runtime": "<đường dẫn>", "tasks": [{code, stdin, callExpr, mustUse}]}
In JSON ra stdout: danh sách kết quả cùng thứ tự.
"""
import json
import sys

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


def main():
    sys.stdin.reconfigure(encoding='utf-8')
    sys.stdout.reconfigure(encoding='utf-8')
    payload = json.load(sys.stdin)
    runtime = {'__name__': 'pyhero_runtime'}
    with open(payload['runtime'], encoding='utf-8') as f:
        exec(compile(f.read(), payload['runtime'], 'exec'), runtime)
    execute = runtime['pyhero_exec']

    results = [
        with_step_limit(lambda t=t: execute(
            t['code'], t.get('stdin') or '', t.get('callExpr'), t.get('echoPrompt', False), t.get('mustUse')))
        for t in payload['tasks']
    ]
    json.dump(results, sys.stdout, ensure_ascii=False)


main()
