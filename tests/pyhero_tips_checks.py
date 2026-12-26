"""Kiểm tra phần góp ý cách viết code (public/pyhero-tips.py).

Chạy riêng: python tests/pyhero_tips_checks.py
"""
import ast
import importlib.util
import os
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('pyhero_tips', os.path.join(HERE, '..', 'public', 'pyhero-tips.py'))
tips = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tips)

# Mỗi dòng: loại góp ý, đoạn code, cách viết được gợi ý
FOUND = [
    ('luon-dung', 'x = int(input())\nif x == 1 or 2:\n    print(x)', 'if x == 1 or x == 2:'),
    ('is-voi-gia-tri', 'x = int(input())\nif x is 5:\n    print(x)', 'if x == 5:'),
    ('is-voi-gia-tri', 's = input()\nprint(s is not "a")', 'print(s != "a")'),
    ('mac-dinh-dung-chung', 'def them(x, ds=[]):\n    ds.append(x)\n    return ds', 'def them(x, ds=None):'),
    ('trung-ten', 'sum = 0\nfor i in range(3):\n    sum += i\nprint(sum)', 'tong = 0'),
    ('trung-ten', 'điểm = [1]; max = max(điểm)\nprint(max)', 'điểm = [1]; lon_nhat = max(điểm)'),
    ('trung-ten', 'điểm = [1, 5]\nif điểm: max = max(điểm)\nprint(max)', 'if điểm: lon_nhat = max(điểm)'),
    ('trung-ten', 'def f(list):\n    return list[0]\nprint(f([1]))', None),
    ('khong-toi-duoc', 'def f(x):\n    return x\n    print(x)\nf(1)', None),
    ('khong-toi-duoc', 'for i in range(3):\n    break\n    print(i)', None),
    ('khong-tac-dung', 'a = [3, 1]\na.sort\nprint(a)', 'a.sort()'),
    ('khong-tac-dung', 'def chao():\n    print(1)\nchao', 'chao()'),
    ('khong-tac-dung', 'print', 'print()'),
    ('khong-tac-dung', 'x = 1\nx == 5\nprint(x)', None),
    ('gan-chinh-no', 'x = 1\nx = x\nprint(x)', None),
    ('except-trong', 'try:\n    n = int(input())\nexcept:\n    n = 0\nprint(n)', 'except ValueError:'),
    ('except-trong', 'n = int(input())\ntry:\n    print(10 % n, n / int(input()))\nexcept:\n    print(0)', 'except (ValueError, ZeroDivisionError):'),
    ('except-trong', 'a = [1]\ntry:\n    print(a[3])\nexcept:\n    print(0)', None),
    ('quen-dong-tep', 'f = open("A.INP")\nprint(f.read())', 'with open("A.INP") as f:'),
    ('bien-thua', 'k = 5\nx = 1\nprint(x)', None),
    ('bien-thua', 'def f(x):\n    tam = x * 2\n    return x\nprint(f(1))', None),
    ('import-thua', 'import math\nprint(1)', None),
    ('import-thua', 'from math import sqrt, pi\nprint(sqrt(4))', None),
    ('cham-phay', 'x = 1;\nprint(x)', 'x = 1'),
    ('cham-phay', 'x = 1; y = 2\nprint(x, y)', 'x = 1\ny = 2'),
    ('so-voi-true', 'x = 3 > 2\nif x == True:\n    print(1)', 'if x:'),
    ('so-voi-true', 'x = 3 > 2\nif x == False:\n    print(1)', 'if not x:'),
    ('so-voi-true', 'x = 3 > 2\nprint(x != False)', 'print(x)'),
    ('ngoac-thua', 'x = 1\nif (x > 0):\n    print(x)', 'if x > 0:'),
    ('ngoac-thua', 'x = 1\nif x > 5:\n    print(x)\nelif(x > 0 and (x < 3)): # đúng\n    print(0)', 'elif x > 0 and (x < 3): # đúng'),
    ('ngoac-thua', 'x = 3\nwhile (x > 0):\n    x -= 1', 'while x > 0:'),
    ('ep-kieu-thua', 'ten = str(input("Tên: "))\nprint(ten)', 'ten = input("Tên: ")'),
    ('ep-kieu-thua', 'a = [1]\nprint(int(len(a)))', 'print(len(a))'),
    ('nhanh-rong', 'x = 1\nif x > 0:\n    print(x)\nelse:\n    pass', None),
    ('nhanh-rong', 'x = 1\nif x > 0:\n    pass\nelse:\n    print(x)', 'if x <= 0:'),
    ('f-thua', 'print(f"Xin chào")', None),
    ('f-thua', 'x = 1\nprint(f"{x + 1}")', 'print(x + 1)'),
    ('tra-ve-dieu-kien', 'def chan(n):\n    if n % 2 == 0:\n        return True\n    else:\n        return False\nprint(chan(2))', 'return n % 2 == 0'),
    ('tra-ve-dieu-kien', 'def chan(n):\n    if n % 2 == 1:\n        return False\n    return True\nprint(chan(2))', 'return n % 2 != 1'),
    ('tra-ve-dieu-kien', 'def f(a, b):\n    if a > 0 and b > 0:\n        return False\n    return True\nprint(f(2, 3))', 'return not (a > 0 and b > 0)'),
    ('hai-dieu-kien-nguoc', 'n = 3\nif n > 0:\n    print(1)\nif n <= 0:\n    print(2)', 'else:'),
    ('hai-dieu-kien-nguoc', 'n = 3\nif n % 2 == 0:\n    print(1)\nif n % 2 == 1:\n    print(2)', 'else:'),
    ('dung-elif', 'n = 3\nif n > 5:\n    print(1)\nelse:\n    if n > 2:\n        print(2)\n    else:\n        print(3)', 'elif n > 2:'),
    ('gop-if', 'n = 3\nif n > 0:\n    if n < 5 or n == 9:\n        print(1)', 'if n > 0 and (n < 5 or n == 9):'),
    ('khoang', 'n = 3\nif n >= 1 and n <= 5:\n    print(1)', 'if 1 <= n <= 5:'),
    ('khoang', 'n = 3\nb = 1\nif b == 1 and n < 5 and n > 0 and b > 0:\n    print(1)', 'if b == 1 and 0 < n < 5 and b > 0:'),
    ('khoang', 'a = [1]\nx = 0\nprint(0 <= x and x < len(a))', 'print(0 <= x < len(a))'),
    ('phu-dinh', 'a = [1]\nif not 3 in a:\n    print(1)', 'if 3 not in a:'),
    ('phu-dinh', 'a = 1\nwhile not a > 3:\n    a += 1', 'while a <= 3:'),
    ('so-voi-none', 'x = {}.get(1)\nif x == None:\n    print(1)', 'if x is None:'),
    ('nhieu-or', 'c = input()\nif c == "a" or c == "e" or c == "i":\n    print(1)', 'if c in ("a", "e", "i"):'),
    ('gan-gon', 'x = 1\nx = x + 2 * 3\nprint(x)', 'x += 2 * 3'),
    ('gan-gon', 'x = 100\nx = x // 10\nprint(x)', 'x //= 10'),
    ('them-phan-tu', 'a = []\nfor i in range(3):\n    a = a + [i]\nprint(a)', 'a.append(i)'),
    ('them-phan-tu', 'a = []\na += [5]\nprint(a)', 'a.append(5)'),
    ('range-gon', 'for i in range(0, 5):\n    print(i)', 'for i in range(5):'),
    ('range-gon', 'for i in range(2, 5, 1):\n    print(i)', 'for i in range(2, 5):'),
    ('duyet-thang', 'a = [1, 2]\ns = 0\nfor i in range(len(a)):\n    if a[i] > 1:\n        s += a[i]\nprint(s)', 'for x in a:\n    if x > 1:'),
    ('phan-tu-cuoi', 'a = [1, 2]\nprint(a[len(a) - 1])', 'print(a[-1])'),
    ('noi-chuoi', 'ten = "An"\ntuoi = 5\nprint("Bạn " + ten + " đã " + str(tuoi + 1) + " tuổi")', 'print(f"Bạn {ten} đã {tuoi + 1} tuổi")'),
    ('for-thay-while', 'n = 5\ni = 0\nwhile i < n:\n    print(i)\n    i += 1', 'for i in range(n):'),
    ('for-thay-while', 'i = 1\nwhile i <= 10:\n    print(i)\n    i += 1', 'for i in range(1, 11):'),
    ('while-true', 'n = 5\nwhile True:\n    if n == 0:\n        break\n    n -= 1', 'while n != 0:'),
    ('lap-lai', 'print("*")\nprint("*")\nprint("*")\nprint("*")', 'for i in range(4):\n    print("*")'),
    ('tinh-tong', 'a = [1]\ns = 0\nfor x in a:\n    s += x\nprint(s)', 's = sum(a)'),
    ('tinh-tong', 'a = [1]\nm = a[0]\nfor x in a:\n    if x > m:\n        m = x\nprint(m)', 'm = max(a)'),
    ('tinh-tong', 'a = [1]\nm = a[0]\nfor x in a:\n    if m > x:\n        m = x\nprint(m)', 'm = min(a)'),
    ('sap-xep-thua', 'a = [2, 1]\nprint(sorted(a)[0], 5)', 'print(min(a), 5)'),
    ('sap-xep-thua', 'a = [2, 1]\nprint(sorted(a)[-1])', 'print(max(a))'),
    ('tao-danh-sach', 'a = [1, 2]\nb = []\nfor x in a:\n    if x > 1:\n        b.append(x * 2)\nprint(b)', 'b = [x * 2 for x in a if x > 1]'),
    ('doc-nhieu-so', 'p = input().split()\na = int(p[0])\nb = int(p[1])\nprint(a + b)', 'a, b = map(int, input().split())'),
]

# Đoạn code không được góp ý về loại này
CLEAN = [
    ('luon-dung', 'x = 0\ny = x or 5\nprint(y, x == 1 or x == 2)'),
    ('is-voi-gia-tri', 'x = None\nprint(x is None, x is True)'),
    ('trung-ten', 'class A:\n    pass\ntong = sum([1])\nprint(tong, sorted([1], key=abs))'),
    ('khong-toi-duoc', 'for i in range(3):\n    if i == 1:\n        break\n    print(i)'),
    ('khong-tac-dung', '"""Chú thích nhiều dòng"""\nx = 1\nprint(x)\n"cũng là chú thích"'),
    ('except-trong', 'try:\n    print(1)\nexcept Exception:\n    print(2)'),
    ('quen-dong-tep', 'f = open("A.INP")\nprint(f.read())\nf.close()\nwith open("A.INP") as g:\n    print(g.read())'),
    # Dòng đọc dữ liệu phải giữ lại dù không dùng tới giá trị
    ('bien-thua', 'n = int(input())\na = list(map(int, input().split()))\nprint(sum(a))'),
    ('bien-thua', 'x = 1\nprint(f"{x}")\ndef f():\n    global dem\n    dem = 5\nf()'),
    ('import-thua', 'import sys\nfrom math import *\nprint(sys.maxsize)'),
    ('cham-phay', 'print("a; b")  # có ; ở đây'),
    ('so-voi-true', 'x = 1\nprint(x == 1, x is None)'),
    ('ngoac-thua', 'x = 1\nif (x > 0) and (x < 5):\n    print(x)\nif (x, 1) == (1, 1):\n    print(2)\nif (x + 1) * 2 > 3:\n    print(3)'),
    ('ngoac-thua', 'x = 1\nif (x > 0 and\n        x < 5):\n    print(x)\ny = 1 if (x) else 2\nif any((x, y)):\n    print([i for i in range(3) if (i > 1)])'),
    ('f-thua', 'x = 1.5\nprint(f"{x:.2f}", f"{x} m", f"{x:{3}}")\ny = f"{x}"\nprint(y)'),
    # Nhiều lệnh if trả về nối tiếp nhau dễ đọc hơn một biểu thức dài
    ('tra-ve-dieu-kien', 'def f(n):\n    if n < 2:\n        return False\n    if n % 2 == 0:\n        return False\n    return True\nprint(f(3))'),
    ('tra-ve-dieu-kien', 'def f(s):\n    if s:\n        return True\n    return False\nprint(f("a"))'),
    # Thân if đầu đổi giá trị n nên hai điều kiện không còn ngược nhau
    ('hai-dieu-kien-nguoc', 'n = 3\nif n > 0:\n    n -= 9\nif n <= 0:\n    print(2)'),
    ('hai-dieu-kien-nguoc', 'n = 3\nif n % 3 == 0:\n    print(1)\nif n % 3 == 1:\n    print(2)\nif n > 0:\n    print(3)\nif n < 0:\n    print(4)'),
    ('dung-elif', 'n = 3\nif n > 5:\n    print(1)\nelif n > 2:\n    print(2)\nelse:\n    if n > 1:\n        print(3)\n    print(4)'),
    ('gop-if', 'n = 3\nif n > 0:\n    if n < 5:\n        print(1)\nelse:\n    print(2)\nif n > 0:\n    if n < 5:\n        print(1)\n    else:\n        print(3)'),
    ('khoang', 'a = 1\nb = 2\nprint(a > 0 and b > 0, a < 5 and b > a, a <= 1 or a >= 3, b > 1 and a * a > b)'),
    ('phu-dinh', 'a = [1]\nif not a:\n    print(1)\nif not (len(a) > 1 and a[0] > 1):\n    print(2)'),
    ('nhieu-or', 'c = "a"\nprint(c == "a" or c == "b", c == "a" or c == "b" or c > "c")'),
    ('gan-gon', 'x = 1\ny = 2\nx = y + x\nx = 5 - x\nprint(x)\na = [1]\na = a + [2, 3]\nb = {1}\nb = b - set(a)'),
    ('range-gon', 'print(list(range(1, 5)), list(range(5)), list(range(0, 9, 2)))'),
    ('duyet-thang', 'a = [1, 2]\nfor i in range(len(a)):\n    a[i] = a[i] + 1\nfor i in range(len(a)):\n    print(i, a[i])'),
    ('duyet-thang', 'a = [1, 2]\nfor i in range(len(a)):\n    if a[i] == 2:\n        break\nprint(i)'),
    ('duyet-thang', 'a = [1, 2]\nfor i in range(len(a)):\n    print(a[i])\n    a.append(1) if len(a) < 5 else None'),
    ('phan-tu-cuoi', 'a = [1, 2]\nb = [1]\nprint(a[len(b) - 1], a[-1])'),
    ('noi-chuoi', 'ten = "An"\nprint("Bạn " + ten, str(5) + ten, "a{" + str(5), "x" + str("y"))'),
    ('for-thay-while', 'n = 20\ni = 2\nwhile i <= n:\n    while n % i == 0:\n        n //= i\n    i += 1'),
    ('for-thay-while', 'n = 5\ni = 0\nwhile i < n:\n    if i == 3:\n        i += 5\n    print(i)\n    i += 1\nj = 0\nwhile j < n:\n    print(j)\n    j += 1\nprint(j)'),
    ('while-true', 'while True:\n    n = int(input())\n    if n == 0:\n        break\n    print(n)'),
    ('lap-lai', 'print(1)\nprint(1)\nprint(2)\nx = int(input())\nx = int(input())\nx = int(input())\nprint(x)'),
    ('tinh-tong', 'a = [1]\ns = 5\nfor x in a:\n    s += x\nfor x in a:\n    s += x * x\nprint(s)'),
    ('tao-danh-sach', 'a = [1]\nb = []\nfor x in a:\n    if x not in b:\n        b.append(x)\nprint(b)'),
    ('doc-nhieu-so', 'p = input().split()\na = int(p[0])\nb = int(p[1])\nprint(a + b, p)'),
    ('except-trong', 'def f(a):\n    return a\nprint(f(1))'),
]


def ids(code, unit=99):
    return {tip['id'] for tip in tips._find(code, unit)}


class GopY(unittest.TestCase):
    def test_tim_dung_cho_va_goi_y_dung_cach_viet(self):
        for name, code, better in FOUND:
            with self.subTest(name=name, code=code):
                found = {tip['id']: tip for tip in tips._find(code, 99)}
                self.assertIn(name, found)
                self.assertEqual(found[name]['better'], better)
                self.assertTrue(1 <= found[name]['line'] <= code.count('\n') + 1)

    def test_khong_gop_y_nham(self):
        for name, code in CLEAN:
            with self.subTest(name=name, code=code):
                ast.parse(code)
                self.assertNotIn(name, ids(code))

    def test_loai_nao_cung_co_vi_du(self):
        names = [name for name, *_ in tips._checks]
        self.assertEqual(len(names), len(set(names)))
        self.assertEqual({name for name, *_ in FOUND}, set(names))

    def test_chua_hoc_toi_thi_chua_gop_y(self):
        code = 'a = [1, 2]\nfor i in range(len(a)):\n    print(a[i])'
        self.assertNotIn('duyet-thang', ids(code, 5))
        self.assertIn('duyet-thang', ids(code, 6))

    def test_loi_giai_mau_cung_viet_vay_thi_thoi(self):
        code = 'x = 1\nx = x + 1\nprint(x)'
        self.assertEqual([tip['id'] for tip in tips.pyhero_tips(code)], ['gan-gon'])
        self.assertEqual(tips.pyhero_tips(code, 99, 'y = 5\ny = y - 1\nprint(y)'), [])
        # Bài tập về while thì không khuyên đổi sang for
        loop = 'i = 0\nwhile i < 3:\n    print(i)\n    i += 1'
        self.assertEqual(tips.pyhero_tips(loop, 99, 'n = 3\nwhile n > 0:\n    n -= 1'), [])

    def test_nhieu_nhat_ba_gop_y_va_dieu_quan_trong_noi_truoc(self):
        code = 'import math\nsum = 0\nx = 1;\nx = x + 1\nif (x == 1 or 2):\n    print(x, sum)\nif x == True:\n    print(1)'
        found = tips.pyhero_tips(code)
        self.assertEqual([tip['id'] for tip in found], ['luon-dung', 'trung-ten', 'import-thua'])
        self.assertEqual(set(found[0]), {'id', 'line', 'note', 'better'})

    def test_code_khong_doc_duoc_thi_im_lang(self):
        for code in ['if x\n', 'print("a', '', '# chỉ có chú thích', 'x = 1\n  y = 2', '\0', '(' * 500]:
            self.assertEqual(tips.pyhero_tips(code), [], code[:20])


if __name__ == '__main__':
    unittest.main()
