"""Chạy nhiều đoạn code và ghi lại từng bước, dùng để dựng bảng theo dõi biến và video (scripts/build-traces.ts)
và để kiểm tra phần xem code chạy từng dòng (scripts/stepChecks.ts).

Nhận JSON từ stdin: {"runtime": "<đường dẫn>", "programs": [{"code": "...", "stdin": "...", "ioFile": "BAI1", "given": {}}]}
Có ioFile thì stdin là nội dung tệp vào, kết quả đọc từ tệp ra.
Thêm "whole": true thì chương trình nào không chạy trọn vẹn sẽ bị báo hỏng.
In JSON ra stdout: danh sách vết chạy cùng thứ tự, định dạng xem src/lib/trace.ts.
"""
import importlib.util
import json
import os
import sys
import tempfile


def load_runtime(path):
    spec = importlib.util.spec_from_file_location('pyhero_runtime', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def record(runtime, program, whole):
    trace = runtime.pyhero_steps(program['code'], program.get('stdin'), io_file=program.get('ioFile'), given=program.get('given'))
    if whole and trace.get('truncated'):
        return {'failed': f'chạy quá {runtime.MAX_STEPS} bước'}
    if whole and not trace['steps']:
        return {'failed': f"không chạy được: {trace.get('error')}"}
    return trace


def main():
    job = json.load(sys.stdin)
    runtime = load_runtime(job['runtime'])
    home = os.getcwd()
    with tempfile.TemporaryDirectory() as folder:
        os.chdir(folder)
        try:
            results = [record(runtime, program, job.get('whole', False)) for program in job['programs']]
        finally:
            os.chdir(home)
    json.dump(results, sys.stdout, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
