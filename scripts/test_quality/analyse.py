"""Tìm trường hợp chưa được test của từng bài lập trình.

Với mỗi bài: tạo các bài làm sai (mutants.py), giữ lại bài sai vượt qua được toàn bộ test,
rồi chạy chúng trên nhiều dữ liệu hợp lệ khác. Dữ liệu nào làm lộ bài sai là trường hợp đề cho phép
mà bộ test đang bỏ sót.
"""
import importlib
import json
import random
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent / 'cross_check'), str(HERE.parent / 'contest')]

import kit  # noqa: E402
import notes  # noqa: E402
from mutants import mutants, with_ticks  # noqa: E402
from registry import CHECKS  # noqa: E402
from sandbox import Program, run, same_answer  # noqa: E402

SAMPLES = 400
# Mỗi bài sai chỉ cần tìm ra chừng này dữ liệu làm lộ lỗi là đủ để chọn test
ENOUGH_KILLS = 40
# Bài có lời giải tự chạy rất nhiều vòng thì bớt số dữ liệu thử. Tính bằng nhịp để lần nào chạy cũng ra kết quả giống nhau.
POOL_TICKS = 10_000_000
SEARCH_TICKS = 40_000_000


def load_inputs():
    """Bộ sinh dữ liệu của mọi bài: bài mức 4, 5 nằm cùng lời giải thứ hai, các bài khác ở thư mục inputs."""
    for file in sorted((HERE.parent / 'cross_check').glob('u[0-9]*.py')):
        importlib.import_module(file.stem)
    kit.load()
    kit.add_notes(notes)
    sys.path.insert(0, str(HERE / 'inputs'))
    generators = {item_id: (generate, ()) for item_id, (generate, _) in CHECKS.items()}
    from inputs_registry import INPUTS
    for file in sorted((HERE / 'inputs').glob('g[0-9]*.py')):
        importlib.import_module(file.stem)
    for item_id, (generate, edges) in INPUTS.items():
        generators[item_id] = (generate or generators[item_id][0], edges)
    return generators


def function_name(item):
    """Tên hàm hoặc lớp mà đề yêu cầu viết, None nếu bài đọc dữ liệu từ bàn phím."""
    calls = [t['callExpr'] for t in item['testCases'] if t.get('callExpr')]
    defined = re.findall(r'^(?:def|class) (\w+)', item['solutionCode'], re.MULTILINE)
    direct = [m[1] for m in (re.match(r'(\w+)\(', c) for c in calls) if m and m[1] in defined]
    inside = [w for c in calls for w in re.findall(r'\w+', c) if w in defined]
    return next(iter(direct + inside), None)


def as_data(item, name, value):
    """Bộ tham số thành lời gọi hàm, từ điển thành giá trị mới của biến đề cho; nội dung nhập thì giữ nguyên."""
    if isinstance(value, dict):
        return json.dumps({k: json.dumps(v, ensure_ascii=False) for k, v in value.items()}, ensure_ascii=False)
    if name and isinstance(value, tuple):
        return f"{name}({', '.join(map(repr, value))})"
    return str(value)


def pool_for(item, name, generators):
    entry = generators.get(item['id'])
    if entry is None:
        return [], []
    generate, edges = entry
    rng = random.Random(item['id'])
    edge_data = list(dict.fromkeys(as_data(item, name, e) for e in edges))
    samples = dict.fromkeys(as_data(item, name, generate(rng)) for _ in range(SAMPLES))
    return edge_data, [s for s in samples if s not in edge_data]


def kind_of(item):
    if function_name(item):
        return 'fn'
    return 'io' if item.get('ioFile') or any(t.get('stdin') for t in item['testCases']) else 'given'


def data_of(test):
    if test.get('given'):
        return json.dumps(test['given'], ensure_ascii=False)
    return test.get('callExpr') or test.get('stdin') or ''


def analyse(item, generators):
    name = function_name(item)
    kind = kind_of(item)
    io_file = item.get('ioFile')
    solution = Program(with_ticks(item['solutionCode']))
    tests = [data_of(t) for t in item['testCases']]
    result = {'id': item['id'], 'tests': len(tests), 'problems': [], 'missed': [], 'silent': [], 'suggest': []}

    def answer(data):
        return run(solution, kind, data, io_file, 3_000_000)

    # Test dữ liệu lớn chỉ để bắt cách làm chậm, trường hợp đặc biệt phải có trong các test nhỏ
    known = [(data_of(t), *answer(data_of(t))) for t in item['testCases'] if not t.get('isLarge')]
    for d, out, _ in known:
        if not isinstance(out, str):
            result['problems'].append(f'lời giải mẫu lỗi {out[1]} với test có sẵn {d!r:.80}')
    known = [k for k in known if isinstance(k[1], str)]
    edges, samples = pool_for(item, name, generators)
    pool = []
    spent = 0
    for d in edges + samples:
        if spent > POOL_TICKS and len(pool) >= len(edges):
            break
        out, ticks = answer(d)
        spent += ticks
        if not isinstance(out, str):
            result['problems'].append(f'dữ liệu sinh ra làm lời giải mẫu lỗi {out[1]}: {d!r:.120}')
            if len(result['problems']) > 3:
                break
        else:
            pool.append((d, out, ticks))
    pool[len(edges):] = sorted(pool[len(edges):], key=lambda case: len(case[0]))
    result['pool'] = len(pool)

    def differs(program, case):
        nonlocal spent
        data, want, ticks = case
        out, used = run(program, kind, data, io_file, ticks * 10 + 5_000)
        spent += used
        return not same_answer(kind, out, want)

    survivors, total = [], 0
    # Test chạy nhanh trước để loại sớm bài sai
    known.sort(key=lambda k: k[2])
    for label, source in mutants(item['solutionCode']):
        try:
            program = Program(source)
        except SyntaxError:
            continue
        total += 1
        if not any(differs(program, k) for k in known):
            survivors.append((label, program))
    result['mutants'] = total

    spent = 0
    kills = {}
    for i, (label, program) in enumerate(survivors):
        found = set()
        for j, case in enumerate(pool):
            if len(found) >= ENOUGH_KILLS or spent > SEARCH_TICKS:
                break
            if differs(program, case):
                found.add(j)
        kills[i] = found
        (result['missed'] if found else result['silent']).append(label)

    # Chọn ít dữ liệu nhất mà vẫn bắt hết bài sai, ưu tiên mốc biên viết tay rồi tới dữ liệu ngắn
    left = {i for i, found in kills.items() if found}
    while left:
        score = {}
        for i in left:
            for j in kills[i]:
                score[j] = score.get(j, 0) + 1
        best = max(score, key=lambda j: (score[j] * (3 if j < len(edges) else 1) / (1 + len(pool[j][0]) / 60), -j))
        caught = [i for i in left if best in kills[i]]
        result['suggest'].append({'data': pool[best][0], 'out': pool[best][1], 'why': [survivors[i][0] for i in caught]})
        left -= set(caught)
    return result
