"""Bước tự chặn: bài lập trình nào có bộ test chưa bao hết điều kiện của đề thì báo ra.

Đọc danh sách bài (JSON) từ stdin, in ra JSON gồm các vấn đề. Chạy qua `npm run check-tests`.
Mỗi bài phải:
  1. có hàm sinh dữ liệu hợp lệ (thư mục inputs, hoặc scripts/cross_check với bài mức 4, 5);
  2. bắt được mọi bài làm sai do mutants.py tạo ra;
  3. có test chạm đúng từng mốc ghi trong đề, có đủ các kiểu dữ liệu đề nói bằng lời ("có thể âm",
     "có thể rỗng", "không sửa danh sách a"...), và không test nào vượt giới hạn của đề;
  4. nếu đề cho sẵn biến thì có test chạy lại với giá trị khác (given trong prog());
  5. nếu đề hứa "X% số điểm dành cho các test có ..." thì điểm của các test đúng như vậy;
  6. nếu đề cấm dùng một hàm thì có điều kiện chấm về cách viết code (rules trong prog());
  7. có test làm cho mỗi điều kiện trong lời giải mẫu đúng và test làm cho nó sai (conditions.py).
"""
import ast
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

import analyse
import conditions
import notes
import statement

# Thử ít dữ liệu hơn mặc định của analyse để cả nghìn bài xong trong chưa tới một phút
analyse.SAMPLES = 120
analyse.POOL_TICKS = 3_000_000
analyse.SEARCH_TICKS = 12_000_000
GENERATORS = {}
FORBIDS = re.compile(r'không (?:được )?(?:dùng|sử dụng|gọi)([^.;\n]*)', re.IGNORECASE)
PROMISE = re.compile(r'(\d+)% số điểm dành cho các test có ([^\n]+?)\.(?:\n|$)')


def start_worker():
    GENERATORS.update(analyse.load_inputs())


def shorten(value, limit=160):
    text = str(value).replace('\n', '⏎')
    return text if len(text) <= limit else f'{text[:limit]}… ({len(text)} ký tự)'


def sets_variables(code):
    """Code khởi đầu có gán sẵn giá trị cho biến."""
    try:
        return any(isinstance(n, ast.Assign) and isinstance(n.value, ast.Constant) for n in ast.parse(code).body)
    except SyntaxError:
        return False


def wrong_programs(item):
    """Bài làm sai mà vẫn qua hết test."""
    if item['id'] not in GENERATORS:
        if analyse.kind_of(item) != 'given':
            yield 'chưa có hàm sinh dữ liệu hợp lệ trong scripts/test_quality/inputs'
        elif sets_variables(item['starterCode']) and item['id'] not in notes.FIXED_VALUES and not any(
                t.get('given') for t in item['testCases']):
            yield 'đề cho sẵn biến nhưng chưa có test chạy lại với giá trị khác (given)'
        return
    found = analyse.analyse(item, GENERATORS)
    yield from found['problems']
    for case in found['suggest']:
        yield (f"bài làm sai ({'; '.join(case['why'][:3])}) vẫn qua hết test. "
               f"Thêm test {shorten(case['data'])!r}, kết quả {shorten(case['out'])!r}")


def is_number(term):
    return bool(re.fullmatch(r'[-\d*. ]+', term))


def is_cap(relation, relations):
    """Giới hạn của dữ liệu chứ không phải mốc xếp loại: có cả hai đầu là số, hoặc là mức tối đa cỡ lớn."""
    left, sign, right = relation
    if sign != '<=' or is_number(left) == is_number(right):
        return False
    if is_number(left):
        return any(a == right and s == '<=' and is_number(b) for a, s, b in relations)
    return eval(right) >= 50 or any(b == left and s == '<=' and is_number(a) for a, s, b in relations)


def beyond(relation, tests):
    """Dữ liệu vượt quá giới hạn, None nếu mọi test đều nằm trong giới hạn."""
    left, sign, right = relation
    code = compile(f'({left}, {right}, {left} {sign} {right})', 'điều kiện', 'eval')
    names = [n for n in code.co_names if n not in statement.MATH]
    sized = re.findall(r'len\((\w+)\)', left + right)
    for seen in tests:
        for case in statement._cases(names, seen, sized):
            try:
                a, b, fits = eval(code, statement.MATH, dict(zip(names, case)))
            except (TypeError, ValueError, ArithmeticError):
                continue
            if not fits:
                return a, b
    return None


def has_input(test):
    return not test.get('given') and '(' in (test.get('callExpr') or '(')


def missed_limits(item):
    """Mốc ghi trong đề chưa có test chạm tới, và test vượt giới hạn."""
    if analyse.kind_of(item) == 'given':
        return
    item_id, name, env = item['id'], analyse.function_name(item), {}
    if name:
        exec(item['solutionCode'], env)
        if isinstance(env.get(name), type):
            return
    text = '\n'.join([item['prompt'], *item['requirements']])
    cases = [t for t in item['testCases'] if has_input(t)]
    tests = [statement.values_of(item, name, t, env, text, notes.NAMES.get(item_id, {})) for t in cases]
    relations, unknown = statement.relations(text, {k for seen in tests for k in seen})
    # Điều kiện của phần điểm cho dữ liệu nhỏ là một mốc cần chạm, nhưng không phải giới hạn của cả bài
    caps, _ = statement.relations(PROMISE.sub('', text), {k for seen in tests for k in seen})
    skipped = notes.UNREACHABLE.get(item_id, {})

    for word in sorted(unknown - {'i', 'j'} - set(notes.NOT_INPUT.get(item_id, ()))):
        yield f'đề có giới hạn của "{word}" mà lời giải mẫu không dùng tên này. Khai báo thêm trong scripts/test_quality/notes.py'
    for relation in relations:
        words = ' '.join(relation)
        near = statement.closest(relation, tests)
        if words not in skipped and not (near and near[0]):
            yield f'đề ghi "{words}" nhưng chưa có test chạm đúng mốc' + (
                f' (gần nhất: {shorten(near[1], 30)} và {shorten(near[2], 30)})' if near else '')
        if relation in caps and is_cap(relation, caps) and words not in notes.NOT_A_CAP.get(item_id, {}):
            over = beyond(relation, tests)
            if over:
                yield f'có test vượt giới hạn "{words}" của đề: {shorten(over[0], 30)} và {shorten(over[1], 30)}'
    for phrase, size, second in statement.said_sizes(text):
        near = max((statement.reaches(size, second, seen, (t.get('stdin') or '').split('\n'))
                    for seen, t in zip(tests, cases)), default=0)
        if near != size and phrase.strip() not in skipped:
            yield f'đề ghi "{phrase.strip()}" nhưng test lớn nhất chỉ tới {near}'
    for phrase, low, high, is_length in statement.said_ranges(text):
        for end in (low, high):
            if phrase.strip() not in skipped and not any(statement.shows(end, t, seen, is_length) for seen, t in zip(tests, cases)):
                yield f'đề ghi "{phrase.strip()}" nhưng chưa có test nào có {end}'
    for phrase, kind in statement.worded_kinds(text):
        if not any(statement.has_kind(kind, t, seen) for t, seen in zip(cases, tests)):
            yield f'đề ghi "{phrase}" nhưng chưa test nào có {kind}'
    keeps = name and item_id not in notes.NOT_ABOUT_INPUT and statement.KEEPS_INPUT.search(text)
    if keeps and not any(statement.looks_back(t['callExpr']) for t in cases):
        yield f'đề ghi "{keeps[0]}" nhưng chưa có test xem lại dữ liệu sau khi gọi hàm, ví dụ (lambda a: ({name}(a), a))([...])'
    yield from broken_promises(text, cases, tests)


def missing_rules(item):
    """Hàm mà đề cấm dùng nhưng không điều kiện nào trong rules của prog() kiểm tra."""
    rules = ' '.join(rule['check'] for rule in item.get('codeRules') or [])
    allowed = notes.FAIR_USES.get(item['id'], {})
    for phrase in FORBIDS.finditer('\n'.join([item['prompt'], *item['requirements']])):
        for name in re.findall(r'(\w+)\(\)', phrase[1]):
            if name not in allowed and not re.search(rf'\b{name}\b', rules):
                yield f'đề cấm dùng {name}() nhưng bài làm dùng {name}() vẫn đạt. Thêm điều kiện vào rules'


def half_tested(item):
    """Điều kiện của lời giải mẫu mà mọi test đều cho cùng một kết quả đúng, sai."""
    known = notes.ONE_SIDED.get(item['id'], {})
    for line, condition, missing in conditions.one_sided(item):
        if condition not in known:
            yield f'{missing}: "{shorten(condition)}" ở dòng {line} của lời giải mẫu'


def broken_promises(text, cases, tests):
    """Phần trăm số điểm đề hứa cho dữ liệu nhỏ phải đúng với điểm của các test."""
    for m in PROMISE.finditer(text):
        relations, _ = statement.relations(m[2], {k for seen in tests for k in seen})
        words = statement.said_sizes(m[2])
        total = small = 0
        for test, seen in zip(cases, tests):
            fits = all(beyond(r, [seen]) is None for r in relations) and all(
                max(map(len, test['stdin'].split('\n'))) <= size for _, size, _ in words)
            total += test['points']
            small += test['points'] if fits else 0
        if not relations and not words:
            yield f'không đọc được điều kiện "{m[2]}" của phần điểm trong đề'
        elif abs(small - total * int(m[1]) / 100) > 1e-6:
            yield f'đề hứa {m[1]}% số điểm cho các test có {m[2]}, thực tế là {100 * small / total:.0f}%'


def check(item):
    problems = [*wrong_programs(item), *missing_rules(item), *half_tested(item)]
    try:
        problems += missed_limits(item)
    except Exception as error:  # đề hoặc lời giải viết theo cách công cụ chưa đọc được
        problems.append(f'không đối chiếu được đề với test: {type(error).__name__}: {error}')
    return [f"{item['id']}: {p}" for p in problems]


def main():
    items = json.load(sys.stdin)
    # Bài nhiều dữ liệu lớn chạy lâu nhất, làm trước để các tiến trình xong cùng lúc
    items.sort(key=lambda item: -sum(len(t.get('stdin') or t.get('callExpr') or '') for t in item['testCases']))
    workers = min(len(items), max(1, (os.cpu_count() or 2) - 2))
    with ProcessPoolExecutor(workers, initializer=start_worker) as pool:
        problems = [p for found in pool.map(check, items) for p in found]
    json.dump(problems, sys.stdout, ensure_ascii=False)


if __name__ == '__main__':
    main()
