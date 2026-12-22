"""Kiểm tra public/pyhero-runtime.py qua nhiều lần chạy nối tiếp trong cùng một tiến trình,
đúng như Web Worker chạy hết bài này đến bài khác. tests/runtime.test.ts gọi tệp này;
chạy riêng: python tests/pyhero_runtime_checks.py
"""
import importlib.util
import os
import sys
import tempfile
import unittest
import warnings
from pathlib import Path

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location(
    'pyhero_runtime', Path(__file__).resolve().parents[1] / 'public' / 'pyhero-runtime.py')
runtime = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runtime)
run = runtime.pyhero_exec
trace = runtime.pyhero_trace


class RuntimeCase(unittest.TestCase):
    maxDiff = None

    def setUp(self):
        self.home = os.getcwd()
        folder = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(folder.cleanup)
        self.addCleanup(os.chdir, self.home)
        os.chdir(folder.name)

    def assertPrints(self, expected, result):
        self.assertEqual((result['errorRaw'], result['stdout']), ('', expected))


class Tep(RuntimeCase):
    """Đọc ghi tệp"""

    def test_moi_lan_chay_bat_dau_voi_thu_muc_sach(self):
        Path('co_san.txt').write_text('giữ lại', encoding='utf-8')
        code = 'open("nhat_ky.txt", "a").write("x")\nprint(open("nhat_ky.txt").read())'
        self.assertPrints('x\n', run(code))
        self.assertPrints('x\n', run(code))
        self.assertTrue(os.path.exists('co_san.txt'), 'không được xóa tệp có sẵn')

    def test_san_choi_giu_tep_giua_cac_lan_chay(self):
        write = 'open("so.txt", "w").write("12")'
        self.assertEqual(run(write, keep_files=True)['outputFiles'], {'so.txt': '12'})
        read = run('print(open("so.txt").read())', keep_files=True)
        self.assertPrints('12\n', read)
        self.assertEqual(read['outputFiles'], {}, 'chỉ đọc thì không báo là tệp vừa tạo')
        self.assertEqual(run(write, keep_files=True)['outputFiles'], {'so.txt': '12'}, 'ghi lại cùng nội dung vẫn phải báo')

    def test_tep_vao_ra_cua_bai_khong_lan_sang_bai_sau(self):
        code = 'n = int(open("A.INP").read())\nopen("A.OUT", "w").write(str(n * 2))'
        self.assertPrints('2', run(code, '1', io_file='A'))
        self.assertPrints('4', run(code, '2', io_file='A'))
        missing = run('print(1)', '3', io_file='A')
        self.assertIn('Chưa tạo tệp A.OUT', missing['errorRaw'])

    def test_ten_tep_khong_phan_biet_hoa_thuong(self):
        r = run('open("bai1.out", "w").write(open("bai1.inp").read())', '5', io_file='BAI1')
        self.assertPrints('5', r)

    def test_quen_dong_tep_van_ghi_du(self):
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', ResourceWarning)
            r = run('f = open("B.OUT", "w", encoding="utf-8")\nf.write("chưa đóng")', io_file='B')
        self.assertPrints('chưa đóng', r)


class VaoRa(RuntimeCase):
    """Bàn phím và màn hình"""

    def test_doc_ghi_nhanh_bang_buffer(self):
        self.assertPrints('6\n', run('import sys\nprint(sum(map(int, sys.stdin.buffer.read().split())))', '1 2 3'))
        self.assertPrints('chào', run('import sys\nsys.stdout.buffer.write("chào".encode())'))
        wrapped = 'import io, sys\nsys.stdout.reconfigure(encoding="utf-8")\n' \
                  'sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", newline="\\n")\nprint("chào")'
        self.assertPrints('chào\n', run(wrapped))

    def test_ghi_ra_stderr_nhieu_khong_lam_hong_bai(self):
        r = run('import sys\nfor i in range(10000):\n    print("log", file=sys.stderr)\nprint("xong")')
        self.assertPrints('xong\n', r)
        self.assertEqual(len(r['stderr']), runtime.MAX_OUTPUT_CHARS)

    def test_dap_an_dai_thi_duoc_in_nhieu_hon(self):
        to_screen, to_file = 'print("x" * 30000)', 'open("A.OUT", "w").write("x" * 30000)'
        self.assertIn('OutputLimitError', run(to_screen)['errorRaw'])
        self.assertPrints('x' * 30000 + '\n', run(to_screen, max_output=40000))
        self.assertEqual(len(run(to_file, io_file='A')['stdout']), runtime.MAX_OUTPUT_CHARS)
        self.assertPrints('x' * 30000, run(to_file, io_file='A', max_output=40000))

    def test_tra_lai_moi_truong_sau_khi_chay(self):
        limit = sys.getrecursionlimit()
        run('import os, sys\nsys.setrecursionlimit(5000)\nsys.stdin = None\nsys.path.clear()\nos.chdir("..")')
        self.assertEqual(sys.getrecursionlimit(), limit)
        self.assertPrints('7\n', run('import json\nprint(json.loads(input()))', '7'))
        self.assertPrints('A\n', run('open("a.txt", "w").write("A")\nprint(open("a.txt").read())'))


class Loi(RuntimeCase):
    """Bắt lỗi của bài làm"""

    def test_moi_loai_ngoai_le_deu_thanh_ket_qua(self):
        for code, text in [('raise KeyboardInterrupt', 'KeyboardInterrupt'),
                           ('class Dung(BaseException):\n    pass\nraise Dung("x")', 'Dung: x')]:
            for result in (run(code), trace(code)):
                self.assertFalse(result['ok'])
                self.assertIn(text, result['errorRaw'])

    def test_loi_nam_trong_tab_khac_thi_chi_dung_tab(self):
        r = run('import tinh\nprint(tinh.chia(0))', virtual_files={'tinh.py': 'def chia(x):\n    return 1 / x\n'})
        self.assertEqual(r['errorLine'], 2)
        self.assertIn('File "tinh.py", line 2, in chia', r['errorRaw'])
        self.assertNotIn(os.getcwd(), r['errorRaw'])


class CachViet(RuntimeCase):
    """Điều kiện về cách viết code mà đề yêu cầu"""

    def test_tung_dieu_kien(self):
        for rule, good, bad in [
            ("calls('print') == 1", 'print(1)  # print()', 'print(1)\nprint(2)'),
            ("not mentions('abs')", 'print(max(x, -x))', 'print(list(map(abs, a)))'),
            ("'sep' in options('print')", 'print(1, 2, sep="-")', 'print(1, 2)'),
            ("not uses('loop')", 'print(sum(a))', 'print([x for x in a])'),
            ("operators('+') == 2", 'x += 1\nprint(x + 1)', 'print(x + 1)'),
            ("not imports()", 'print("import math")', 'import math'),
            ("not imports('math')", 'import random', 'from math import sqrt'),
            ("'tong' in variables()", 'tong = 1', 'print(tong)'),
            ('literals(3) == 1', 'a = 3\nprint(a + a)', 'print(3 + 3)'),
            ('not decimals()', 'print(n // 2)', 'print(n * 0.5)'),
            ('group_assigns(3) >= 1', 'a, b, c = 1, 2, 3', 'a, b = 1, 2'),
            ('not pops_front()', 'a.pop()', 'a.pop(0)'),
            ('multiline_text()', 's = """a\nb"""', 's = "a\\nb"'),
            ("reaches('f', 'print')", 'def f():\n    g()\ndef g():\n    print(1)', 'def f():\n    return 1\nprint(f())'),
            ('recursive()', 'def f(n):\n    return n and f(n - 1)', 'def f(n):\n    return n'),
            ('recursive()', 'f = lambda n: n and f(n - 1)', 'f = lambda n: n'),
        ]:
            with self.subTest(rule):
                self.assertEqual(run(good, code_rules=[rule])['brokenRules'], [])
                self.assertEqual(run(bad, code_rules=[rule])['brokenRules'], [0])

    def test_bao_dung_dieu_kien_nao_chua_dat(self):
        r = run('for i in range(3):\n    print(i)', code_rules=["uses('loop')", "not uses('loop')", "calls('print') == 3"])
        self.assertEqual(r['brokenRules'], [1, 2])


class GiaTriKhac(RuntimeCase):
    """Chạy lại bài với giá trị khác cho các biến đề cho sẵn"""

    def test_bai_tinh_tu_bien_thi_ket_qua_doi_theo(self):
        code = 'gia = 5\nsl = 3\nprint(gia * sl)'
        self.assertPrints('15\n', run(code))
        self.assertPrints('20\n', run(code, given={'gia': '10', 'sl': '2'}))
        self.assertPrints('15\n', run('gia = 5\nsl = 3\nprint(15)', given={'gia': '10', 'sl': '2'}))

    def test_chi_doi_gia_tri_ban_dau(self):
        self.assertPrints('12\n', run('x = 1\nx = x + 2\nprint(x)', given={'x': '10'}))
        self.assertPrints('2 7\n', run('a, b = 1, 7\nprint(a, b)', given={'a': '2'}))

    def test_loi_van_chi_dung_dong_trong_bai(self):
        self.assertEqual(run('x = 1\ny = 2\nprint(x / y)', given={'y': '0'})['errorLine'], 3)


class SoKetQua(RuntimeCase):
    """So giá trị hàm trả về với đáp án"""

    def matches(self, returned, expected):
        return run(f'def f():\n    return {returned}', call_expr='f()', expected_return=expected)['returnMatches']

    def test_khac_cach_viet_van_dat(self):
        for returned, expected in [('0.1 + 0.2', '0.3'), ('3', '3.0'), ('[(0.1 + 0.2, "a")]', "[(0.3, 'a')]"),
                                   ('{"b": 1, "a": 2}', "{'a': 2, 'b': 1}"), ('set("ba")', "{'a', 'b'}")]:
            self.assertIs(self.matches(returned, expected), True, returned)

    def test_sai_gia_tri_hoac_sai_kieu_thi_khong_dat(self):
        for returned, expected in [('0.31', '0.3'), ('1', 'True'), ('True', '1'), ('2.0', '2'), ('"1"', '1'), ('None', '0'),
                                   ('(1, 2)', '[1, 2]'), ('[1, 2, 3]', '[1, 2]'), ('{"a": 1}', "{'a': 2}")]:
            self.assertIs(self.matches(returned, expected), False, returned)


class Tab(RuntimeCase):
    """Các tab .py của Sân chơi"""

    def test_tab_trung_ten_thu_vien_chi_co_tac_dung_trong_lan_chay_do(self):
        self.assertPrints('5\n', run('import random\nprint(random.x)', virtual_files={'random.py': 'x = 5\n'}))
        self.assertPrints('1\n', run('import random\nprint(random.randint(1, 1))'))

    def test_tab_da_xoa_thi_khong_import_duoc_nua(self):
        self.assertPrints('1\n', run('import phu_tro\nprint(phu_tro.y)', virtual_files={'phu_tro.py': 'y = 1\n'}))
        self.assertIn('ModuleNotFoundError', run('import phu_tro')['errorRaw'])

    def test_tab_khong_mo_lai_mo_dun_da_khoa(self):
        sys.modules['js'] = None
        self.addCleanup(sys.modules.pop, 'js', None)
        self.assertFalse(run('import js', virtual_files={'js.py': 'x = 1\n'})['ok'])


class GhiVet(RuntimeCase):
    """Chạy từng bước"""

    def test_bien_lon_va_bien_tu_chua_chinh_no(self):
        t = trace('a = [[0] * 1000] * 1000\nb = []\nb.append(b)\ns = "a" * 500\nt = (1,)\nprint(len(a))')
        self.assertTrue(t['ok'], t['errorRaw'])
        values = t['steps'][-1]['frames'][-1]['locals']
        self.assertEqual(values['t']['repr'], '(1,)')
        self.assertEqual(values['a']['size'], 1000)
        for name, value in values.items():
            self.assertLessEqual(len(value['repr']), runtime.MAX_TRACE_REPR, name)

    def test_vong_lap_vo_han_dung_o_gioi_han_buoc(self):
        t = trace('while True:\n    pass', max_steps=50)
        self.assertEqual((t['ok'], t['truncated'], len(t['steps'])), (True, True, 50))


if __name__ == '__main__':
    unittest.main()
