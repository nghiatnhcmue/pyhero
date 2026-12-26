"""Dựng dữ liệu chấm của các bộ đề trong scripts/contest/sets: python scripts/contest/build.py [--thu] [mã bộ đề hoặc mã bài...]

Với mỗi bài: tính kết quả bằng lời giải mẫu, đối chiếu với lời giải thứ hai trên dữ liệu ngẫu nhiên, thêm test cho tới khi
bắt được mọi bài làm sai mà bước check-tests biết, đo thời gian với dữ liệu lớn. Bài nào còn vấn đề thì in ra.
Sau đó ghi src/data/contest/items/*.json, thêm đề thi mới và gắn mã bài vào danh mục bộ đề. --thu: chỉ kiểm tra, không ghi gì.
"""
import ast
import io
import json
import random
import re
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / 'scripts' / 'contest'), str(ROOT / 'scripts' / 'test_quality')]
sys.stdout.reconfigure(encoding='utf-8')

import kit  # noqa: E402

ITEMS = ROOT / 'src' / 'data' / 'contest' / 'items'
CATALOG_TS = ROOT / 'src' / 'data' / 'contest' / 'realCatalog.ts'
CATALOG_JSON = ROOT / 'public' / 'contest-catalog.json'
KINDS = ('tinh', 'tre', 'khu-vuc', 'quoc-gia', 'icpc', 'sinh-vien', 'truc-tuyen')
WORKERS = 6
ROUNDS = 200
# Số dữ liệu ngẫu nhiên được chọn sẵn làm test, chưa kể ví dụ, test viết tay và test dữ liệu lớn
SAMPLE_TESTS = 5
MAX_MS = 350
MAX_OUTPUT = 3000
UNWANTED = re.compile(r'\bHSG\b|học sinh giỏi|chưa biết gì|mất gốc|từ con số 0', re.IGNORECASE)
AUTO_HINT = 'Test nhỏ: tính tay kết quả rồi dò từng bước của bài làm để tìm chỗ khác.'


def start(names):
    kit.load(names)
    import check
    import notes
    kit.add_notes(notes)
    check.GENERATORS.update({item_id: (kit.CHECKS[item_id][0], ()) for item_id in kit.SPECS})


def file_note(file):
    return f'\nChương trình đọc tệp {file}.INP và ghi kết quả ra tệp {file}.OUT.' if file else ''


def points_of(spec, tests, large):
    """Điểm của từng test khi đề chia điểm theo mức dữ liệu. None nếu các test bằng điểm nhau."""
    if not spec['part']:
        return None
    limits, checks = zip(*spec['part'], (100, lambda data: True))
    group = [next(i for i, belongs in enumerate(checks) if belongs(t[0])) for t in (*tests, *large)]
    empty = [i for i in range(len(limits)) if i not in group]
    if empty:
        raise ValueError(f'mức điểm {limits[empty[0]]}% chưa có test nào')
    return [(limits[i] - (limits[i - 1] if i else 0)) / group.count(i) for i in group]


def as_item(spec, tests, large):
    """Bài ở dạng mà bước check-tests đọc, giống kết quả của prog() trong build.ts."""
    cases = [{'stdin': d, 'expectedStdout': o, **({'isHidden': True, 'hintVi': h} if h else {})} for d, o, h in tests]
    cases += [{'stdin': d, 'expectedStdout': o, 'isHidden': True, 'hintVi': h, 'isLarge': True} for d, o, h in large]
    for case, points in zip(cases, points_of(spec, tests, large) or []):
        case['points'] = points
    return {'id': spec['id'], 'prompt': spec['prompt'] + file_note(spec['file']), 'requirements': spec['reqs'],
            'solutionCode': spec['sol'], 'starterCode': '# Viết chương trình ở đây\n', 'testCases': cases, 'ioFile': spec['file']}


def missing_sides(item, samples, answer):
    """Dữ liệu làm mỗi điều kiện của lời giải mẫu đúng và sai, khi các test hiện có mới chạm một phía."""
    import conditions
    from sandbox import Program, run
    marker = conditions.Marker()
    tree = marker.visit(ast.parse(item['solutionCode']))
    program = Program(conditions.with_ticks(ast.unparse(ast.fix_missing_locations(tree))))

    def sides(data):
        seen = set()

        def note(place, value):
            seen.update([(place, True), (place, False)] if value is None else [(place, bool(value))])
            return value
        run(program, 'io', data, item['ioFile'], 3_000_000, {conditions.MARK: note})
        return seen

    covered = set().union(*(sides(t['stdin']) for t in item['testCases'] if not t.get('isLarge')))
    found = []
    for data in sorted(samples, key=len):
        if len(covered) == 2 * len(marker.places):
            break
        new = sides(data) - covered
        if new:
            covered |= new
            found.append((data, answer(data), AUTO_HINT))
    return found


def real_time(spec, data):
    """Thời gian chạy thật của lời giải mẫu, tính bằng ms."""
    files = {}

    def fake_open(name, mode='r', *_, **__):
        return io.StringIO(data if 'r' in mode else '')
    code = compile(spec['sol'], 'bai.py', 'exec')
    best = float('inf')
    for _ in range(2):
        saved = sys.stdin, sys.stdout, sys.getrecursionlimit()
        sys.stdin = io.TextIOWrapper(io.BytesIO((data if not spec['file'] else '').encode()), encoding='utf-8')
        sys.stdout = io.StringIO()
        begin = time.perf_counter()
        try:
            exec(code, {'__name__': '__main__', **({'open': fake_open} if spec['file'] else {}), **files})
        except SystemExit:
            pass
        finally:
            best = min(best, time.perf_counter() - begin)
            sys.stdin, sys.stdout = saved[:2]
            sys.setrecursionlimit(saved[2])
        if best < 0.1:
            break
    return best * 1000


def build_item(item_id):
    import analyse
    import check
    from sandbox import Program, normalize, run
    spec, (generate, second) = kit.SPECS[item_id], kit.CHECKS[item_id]
    problems, program = [], Program(spec['sol'])
    # Lời giải mẫu chạy không đếm nhịp để nhanh, dữ liệu do mình soạn nên không lặp mãi
    known = {}

    def answer(data):
        if data not in known:
            out, _ = run(program, 'io', data, spec['file'], 10 ** 12)
            if not isinstance(out, str):
                raise ValueError(f'lời giải mẫu lỗi {out[1]} với {data!r:.200}')
            known[data] = out
        return known[data]

    def agree(data):
        want = normalize(second(data))
        if answer(data) != want:
            raise ValueError(f'hai lời giải khác nhau với {data!r:.400}\n    mẫu: {answer(data)!r:.200}\n    hai: {want!r:.200}')

    try:
        rng = random.Random(item_id)
        samples = list(dict.fromkeys(str(generate(rng)) for _ in range(ROUNDS)))
        for data in samples:
            agree(data)
        tests = []
        for data, hint in [(d, None) for d in spec['examples']] + [(d, h or AUTO_HINT) for d, h in spec['hidden']]:
            agree(data)
            tests.append((data, answer(data), hint))
        # Dữ liệu ngẫu nhiên dài nhất có nhiều tình huống nhất. Ưu tiên các kết quả khác nhau.
        picked, outs = [], {o for _, o, _ in tests}
        for fresh in (True, False):
            for data in sorted(samples, key=len, reverse=True):
                if len(picked) < SAMPLE_TESTS and data not in picked and (not fresh or answer(data) not in outs):
                    picked.append(data)
                    outs.add(answer(data))
        tests += [(d, answer(d), AUTO_HINT) for d in picked if all(d != t[0] for t in tests)]
        large, slowest = [], 0
        for parts, hint in spec['large']:
            data = kit.make_input(parts)
            out = answer(data)
            slowest = max(slowest, real_time(spec, data))
            if len(out) > MAX_OUTPUT:
                problems.append(f'kết quả của test lớn dài {len(out)} ký tự')
            large.append((data, out, hint))
        if slowest > MAX_MS:
            problems.append(f'lời giải mẫu chạy {slowest:.0f} ms với dữ liệu lớn')
        for _ in range(5):
            item = as_item(spec, tests, large)
            more = [(s['data'], s['out'], AUTO_HINT) for s in analyse.analyse(item, check.GENERATORS)['suggest']]
            more += [] if more else missing_sides(item, samples, answer)
            if not more:
                break
            tests += more
        for data, out, _ in tests:
            agree(data)
        text = '\n'.join([spec['prompt'], *spec['reqs'], *spec['hints'], spec['why']])
        if UNWANTED.search(text):
            problems.append('chứa cụm từ không dùng trên web')
        if len(spec['hints']) < 2:
            problems.append('cần ít nhất 2 gợi ý')
        if len(spec['reqs']) != (4 if spec['part'] else 3):
            problems.append('đề cần đủ ba dòng Vào:, Ra:, Giới hạn:')
        problems += [p.removeprefix(f'{item_id}: ') for p in check.check(as_item(spec, tests, large))]
    except Exception as error:
        return item_id, None, [f'{type(error).__name__}: {error}'], 0
    raw = {k: spec[k] for k in ('id', 'level', 'concept', 'prompt', 'reqs', 'sol', 'hints', 'why')}
    if spec['file']:
        raw['file'] = spec['file']
    raw['io'] = [[d, o, h] if h else [d, o] for d, o, h in tests]
    if spec['part']:
        raw['points'] = points_of(spec, tests, large)
    if large:
        raw['large'] = [[parts, out, hint] for (parts, hint), (_, out, _) in zip(spec['large'], large)]
    return item_id, raw, problems, slowest


def write(path, text):
    if not path.exists() or path.read_text(encoding='utf-8') != text:
        path.write_text(text, encoding='utf-8', newline='\n')


def ts_value(value):
    return "'" + value.replace('\\', '\\\\').replace("'", "\\'") + "'" if isinstance(value, str) else str(value)


def catalog_source(catalog):
    """Danh mục đề thi thật viết thành mảng TypeScript."""
    rows = []
    for contest in catalog:
        rows += ['  {', *(f'    {k}: {ts_value(v)},' for k, v in contest.items() if k != 'problems'), '    problems: [']
        rows += ['      { ' + ', '.join(f'{k}: {ts_value(v)}' for k, v in p.items()) + ' },' for p in contest['problems']]
        rows += ['    ],', '  },']
    return 'export const REAL_CONTEST_SETS: ContestSet[] = [\n' + '\n'.join(rows) + '\n];\n'


def problem_code(contest, i):
    """Mã nhận ra một bài: mã VNOI (một bài có thể nằm ở nhiều bộ đề), không có thì là mã chấm của PyHero."""
    return contest['problems'][i].get('vnoiCode') or f"dt-{contest['id']}-{chr(97 + i)}"


def catalog_order(contest):
    """Xếp theo loại đề, năm mới trước. Cùng loại, cùng năm thì đề có mã VNOI đứng trước."""
    outside = 'vnoiCode' not in contest['problems'][0]
    return KINDS.index(contest['kind']), -contest['year'], outside, contest['id'] if outside else ''


def save_catalog():
    """Thêm đề thi mới vào danh mục, gắn mã bài và ghi lại bảng các tệp dữ liệu chấm."""
    catalog = {contest['id']: contest for contest in json.loads(CATALOG_JSON.read_text(encoding='utf-8'))}
    catalog |= kit.EXAMS
    letters, codes = {}, {}
    for path in sorted(ITEMS.glob('*.json')):
        ids = [item['id'] for item in json.loads(path.read_text(encoding='utf-8'))]
        letters[path.stem] = ''.join(i[-1] for i in ids)
        # Bộ đề PyHero soạn có danh mục riêng trong originalCatalog.ts
        if path.stem in catalog:
            codes |= {problem_code(catalog[path.stem], ord(i[-1]) - 97): i for i in ids}
    for contest in catalog.values():
        for i, p in enumerate(contest['problems']):
            if problem_code(contest, i) in codes:
                points = p.pop('points')
                p |= {'itemId': codes[problem_code(contest, i)], 'points': points}
    catalog = sorted(catalog.values(), key=catalog_order)
    write(CATALOG_JSON, json.dumps(catalog, ensure_ascii=False, separators=(',', ':')))
    head = CATALOG_TS.read_text(encoding='utf-8').split('export const REAL_CONTEST_SETS')[0]
    write(CATALOG_TS, head + catalog_source(catalog))
    rows = ''.join(f"  {name}: ['{ids}', () => import('./{name}.json')],\n" for name, ids in letters.items())
    write(ITEMS / 'index.ts', '// Tạo tự động bằng scripts/contest/build.py, đừng sửa tay.\n'
          '/** Mã bộ đề: [chữ cái của các bài có test, cách tải tệp dữ liệu chấm] */\n'
          f'export const ITEM_FILES: Record<string, [string, () => Promise<{{ default: unknown }}>]> = {{\n{rows}}};\n')


def main():
    wanted = [a for a in sys.argv[1:] if a != '--thu']
    trial = '--thu' in sys.argv or any('-' in a for a in wanted)
    names = list(dict.fromkeys(a.split('-')[0] for a in wanted)) or None
    begin = time.time()
    start(names)
    ids = [i for i in kit.SPECS if not wanted or i.split('-')[1] in wanted or i.removeprefix('dt-') in wanted]
    done, bad = {}, 0
    with ProcessPoolExecutor(min(WORKERS, len(ids)), initializer=start, initargs=(names,)) as pool:
        for item_id, raw, problems, ms in pool.map(build_item, ids):
            count = len(raw['io']) + len(raw.get('large', [])) if raw else 0
            print(f"{'✅' if not problems else '❌'} {item_id}: {count} test, {ms:.0f} ms")
            for p in problems:
                print('   -', p)
            bad += bool(problems)
            if raw and not problems:
                done.setdefault(item_id.split('-')[1], []).append(raw)
    for name, items in ({} if trial else done).items():
        items.sort(key=lambda item: item['id'])
        write(ITEMS / f'{name}.json', json.dumps(items, ensure_ascii=False, separators=(',', ':')) + '\n')
    if not trial:
        save_catalog()
    print(f'{len(ids) - bad}/{len(ids)} bài đạt, {time.time() - begin:.0f} giây')
    sys.exit(bool(bad))


if __name__ == '__main__':
    main()
