import type { ErrorEntry } from './types.ts';

/** Các lỗi hay gặp. Code sai và code đã sửa đều được chạy thật để đối chiếu. */
export const COMMON_ERRORS: ErrorEntry[] = [
  // ===== Sai cách viết =====
  {
    id: 'missing-colon',
    type: 'SyntaxError',
    title: 'Quên dấu hai chấm',
    message: "expected ':'",
    why: 'Dòng if, elif, else, for, while, def, try, except đều phải kết thúc bằng dấu hai chấm.',
    bad: `diem = 9
if diem >= 8
    print("Giỏi")`,
    fixed: `diem = 9
if diem >= 8:
    print("Giỏi")`,
    output: 'Giỏi',
    unit: 3,
  },
  {
    id: 'single-equal',
    type: 'SyntaxError',
    title: 'Dùng = để so sánh',
    message: "invalid syntax. Maybe you meant '==' or ':=' instead of '='?",
    why: 'Một dấu = là gán giá trị. So sánh bằng phải viết hai dấu ==.',
    bad: `a = 5
if a = 5:
    print("Bằng 5")`,
    fixed: `a = 5
if a == 5:
    print("Bằng 5")`,
    output: 'Bằng 5',
    unit: 3,
    also: 'so sánh bằng',
  },
  {
    id: 'unclosed-paren',
    type: 'SyntaxError',
    title: 'Quên đóng ngoặc',
    message: "'(' was never closed",
    why: 'Mỗi dấu mở ngoặc cần một dấu đóng. Hay thiếu nhất là khi viết int(input()).',
    bad: `n = int("12"
print(n + 1)`,
    fixed: `n = int("12")
print(n + 1)`,
    output: '13',
    unit: 1,
    also: 'thiếu ngoặc',
  },
  {
    id: 'unclosed-quote',
    type: 'SyntaxError',
    title: 'Quên đóng dấu nháy',
    message: 'unterminated string literal',
    why: 'Xâu ký tự phải mở và đóng bằng cùng một loại nháy, trên cùng một dòng.',
    bad: `print("Xin chào)`,
    fixed: `print("Xin chào")`,
    output: 'Xin chào',
    unit: 1,
    also: 'thiếu nháy kép',
  },
  {
    id: 'missing-comma',
    type: 'SyntaxError',
    title: 'Quên dấu phẩy',
    message: 'invalid syntax. Perhaps you forgot a comma?',
    why: 'Các giá trị trong print hay trong danh sách phải cách nhau bằng dấu phẩy.',
    bad: `tong = 15
print("Tổng là" tong)`,
    fixed: `tong = 15
print("Tổng là", tong)`,
    output: 'Tổng là 15',
    unit: 1,
  },
  {
    id: 'bad-name',
    type: 'SyntaxError',
    title: 'Đặt tên biến sai quy tắc',
    message: 'invalid decimal literal',
    why: 'Tên biến không được bắt đầu bằng chữ số, không chứa dấu cách hay dấu trừ.',
    bad: `1_diem = 8
print(1_diem)`,
    fixed: `diem_1 = 8
print(diem_1)`,
    output: '8',
    unit: 1,
    also: 'tên biến không hợp lệ',
  },
  {
    id: 'else-condition',
    type: 'SyntaxError',
    title: 'Viết điều kiện sau else',
    message: "expected ':'",
    why: 'else nghĩa là mọi trường hợp còn lại nên không có điều kiện. Cần điều kiện thì dùng elif.',
    bad: `n = 3
if n > 5:
    print("Lớn")
else n > 0:
    print("Nhỏ")`,
    fixed: `n = 3
if n > 5:
    print("Lớn")
elif n > 0:
    print("Nhỏ")`,
    output: 'Nhỏ',
    unit: 3,
  },
  // ===== Thụt lề =====
  {
    id: 'no-indent',
    type: 'IndentationError',
    title: 'Quên thụt lề',
    message: 'expected an indented block',
    why: 'Các lệnh nằm trong if, for, while, def phải thụt vào 4 dấu cách.',
    bad: `for i in range(3):
print(i)`,
    fixed: `for i in range(3):
    print(i)`,
    output: '0\n1\n2',
    unit: 3,
    also: 'thụt đầu dòng',
  },
  {
    id: 'extra-indent',
    type: 'IndentationError',
    title: 'Thụt lề thừa',
    message: 'unexpected indent',
    why: 'Dòng này không nằm trong khối lệnh nào nên không được thụt vào.',
    bad: `a = 5
    print(a)`,
    fixed: `a = 5
print(a)`,
    output: '5',
    unit: 3,
  },
  {
    id: 'uneven-indent',
    type: 'IndentationError',
    title: 'Thụt lề không đều',
    message: 'unindent does not match any outer indentation level',
    why: 'Mức thụt của dòng này không khớp với khối nào phía trên. Hãy dùng đúng 4, 8, 12 dấu cách.',
    bad: `for i in range(2):
    print(i)
  print("Xong")`,
    fixed: `for i in range(2):
    print(i)
print("Xong")`,
    output: '0\n1\nXong',
    unit: 3,
  },
  // ===== Tên =====
  {
    id: 'typo-name',
    type: 'NameError',
    title: 'Gõ sai tên biến',
    message: "name 'Diem' is not defined",
    why: 'Python phân biệt chữ hoa và chữ thường, nên Diem và diem là hai tên khác nhau.',
    bad: `diem = 8
print(Diem)`,
    fixed: `diem = 8
print(diem)`,
    output: '8',
    unit: 1,
    also: 'biến chưa khai báo',
  },
  {
    id: 'missing-quotes',
    type: 'NameError',
    title: 'Quên đặt chữ trong dấu nháy',
    message: "name 'Python' is not defined",
    why: 'Chữ không có dấu nháy thì Python tưởng là tên biến.',
    bad: `print(Python)`,
    fixed: `print("Python")`,
    output: 'Python',
    unit: 1,
  },
  {
    id: 'missing-import',
    type: 'NameError',
    title: 'Dùng thư viện mà chưa import',
    message: "name 'math' is not defined",
    why: 'Phải nạp thư viện ở đầu chương trình rồi mới dùng được.',
    bad: `print(math.sqrt(9))`,
    fixed: `import math
print(math.sqrt(9))`,
    output: '3.0',
    unit: 9,
  },
  {
    id: 'unbound-local',
    type: 'UnboundLocalError',
    title: 'Sửa biến ở ngoài hàm',
    message: "cannot access local variable 'dem'",
    why: 'Gán cho dem trong hàm thì Python coi dem là biến riêng của hàm, mà biến riêng đó chưa có giá trị.',
    bad: `dem = 0

def them():
    dem += 1

them()
print(dem)`,
    fixed: `dem = 0

def them(x):
    return x + 1

dem = them(dem)
print(dem)`,
    output: '1',
    unit: 8,
    also: 'global biến toàn cục',
  },
  // ===== Kiểu dữ liệu =====
  {
    id: 'str-plus-int',
    type: 'TypeError',
    title: 'Cộng xâu với số',
    message: 'can only concatenate str (not "int") to str',
    why: 'Dấu + chỉ nối được xâu với xâu. Dùng dấu phẩy trong print, hoặc f-string.',
    bad: `tuoi = 16
print("Tuổi: " + tuoi)`,
    fixed: `tuoi = 16
print("Tuổi:", tuoi)`,
    output: 'Tuổi: 16',
    unit: 2,
  },
  {
    id: 'forgot-int',
    type: 'TypeError',
    title: 'Quên đổi input() sang số',
    message: "'>' not supported between instances of 'str' and 'int'",
    why: 'input() luôn cho xâu ký tự, kể cả khi người dùng gõ số.',
    bad: `n = input()
if n > 5:
    print("Lớn hơn 5")`,
    fixed: `n = int(input())
if n > 5:
    print("Lớn hơn 5")`,
    stdin: '8',
    output: 'Lớn hơn 5',
    unit: 2,
    also: 'so sánh xâu với số ép kiểu',
  },
  {
    id: 'range-float',
    type: 'TypeError',
    title: 'Đưa số thực vào range',
    message: "'float' object cannot be interpreted as an integer",
    why: 'Phép / luôn cho số thực, kể cả khi chia hết. range và chỉ số danh sách cần số nguyên nên phải dùng //.',
    bad: `n = 6
for i in range(n / 2):
    print(i)`,
    fixed: `n = 6
for i in range(n // 2):
    print(i)`,
    output: '0\n1\n2',
    unit: 4,
  },
  {
    id: 'loop-over-int',
    type: 'TypeError',
    title: 'Lặp trên một con số',
    message: "'int' object is not iterable",
    why: 'for cần một dãy để đi qua. Muốn lặp n lần thì viết range(n).',
    bad: `n = 3
for i in n:
    print(i)`,
    fixed: `n = 3
for i in range(n):
    print(i)`,
    output: '0\n1\n2',
    unit: 4,
  },
  {
    id: 'shadow-builtin',
    type: 'TypeError',
    title: 'Đặt tên biến trùng tên hàm',
    message: "'int' object is not callable",
    why: 'Sau dòng sum = 0, tên sum là một con số chứ không còn là hàm tính tổng nữa.',
    bad: `sum = 0
a = [4, 5]
print(sum(a))`,
    fixed: `tong = 0
a = [4, 5]
print(sum(a))`,
    output: '9',
    unit: 6,
    also: 'max min list str trùng tên',
  },
  {
    id: 'change-char',
    type: 'TypeError',
    title: 'Sửa một ký tự trong xâu',
    message: "'str' object does not support item assignment",
    why: 'Xâu không sửa được từng ký tự. Hãy ghép thành xâu mới.',
    bad: `s = "lan"
s[0] = "L"
print(s)`,
    fixed: `s = "lan"
s = "L" + s[1:]
print(s)`,
    output: 'Lan',
    unit: 7,
  },
  {
    id: 'missing-argument',
    type: 'TypeError',
    title: 'Gọi hàm thiếu tham số',
    message: "tong() missing 1 required positional argument: 'b'",
    why: 'Hàm khai báo mấy tham số thì khi gọi phải đưa đủ bấy nhiêu giá trị.',
    bad: `def tong(a, b):
    return a + b

print(tong(3))`,
    fixed: `def tong(a, b):
    return a + b

print(tong(3, 4))`,
    output: '7',
    unit: 8,
  },
  {
    id: 'sort-none',
    type: 'TypeError',
    title: 'Gán kết quả của sort() hay append()',
    message: "'NoneType' object is not subscriptable",
    why: 'a.sort() sửa thẳng danh sách rồi trả về None. Viết a = a.sort() là mất luôn danh sách.',
    bad: `a = [3, 1, 2]
a = a.sort()
print(a[0])`,
    fixed: `a = [3, 1, 2]
a.sort()
print(a[0])`,
    output: '1',
    unit: 6,
    also: 'none append',
  },
  {
    id: 'forgot-return',
    type: 'TypeError',
    title: 'Hàm quên return',
    message: "unsupported operand type(s) for +: 'NoneType' and 'int'",
    why: 'Hàm chỉ print mà không return thì kết quả nhận về là None, không tính tiếp được.',
    bad: `def gap_doi(x):
    print(x * 2)

print(gap_doi(5) + 1)`,
    fixed: `def gap_doi(x):
    return x * 2

print(gap_doi(5) + 1)`,
    output: '11',
    unit: 8,
  },
  // ===== Giá trị =====
  {
    id: 'int-of-text',
    type: 'ValueError',
    title: 'Đổi sang số nguyên không được',
    message: "invalid literal for int() with base 10: '3.5'",
    why: 'int() chỉ đọc được xâu toàn chữ số. Có dấu chấm thì dùng float(), có nhiều số thì phải split() trước.',
    bad: `x = int("3.5")
print(x)`,
    fixed: `x = float("3.5")
print(x)`,
    output: '3.5',
    unit: 2,
  },
  {
    id: 'unpack',
    type: 'ValueError',
    title: 'Số biến không khớp số giá trị',
    message: 'not enough values to unpack (expected 2, got 1)',
    why: 'Mỗi số nằm trên một dòng riêng thì phải đọc bằng hai lệnh input(), không đọc chung bằng split().',
    bad: `a, b = map(int, input().split())
print(a + b)`,
    fixed: `a = int(input())
b = int(input())
print(a + b)`,
    stdin: '3\n4',
    output: '7',
    unit: 2,
    also: 'too many values to unpack nhập hai số',
  },
  {
    id: 'remove-missing',
    type: 'ValueError',
    title: 'Xóa phần tử không có',
    message: 'x not in list',
    why: 'remove và index đều báo lỗi khi không tìm thấy. Hãy hỏi bằng in trước.',
    bad: `a = [4, 9]
a.remove(5)
print(a)`,
    fixed: `a = [4, 9]
if 5 in a:
    a.remove(5)
print(a)`,
    output: '[4, 9]',
    unit: 6,
  },
  // ===== Chỉ số, khóa =====
  {
    id: 'index-range',
    type: 'IndexError',
    title: 'Chỉ số vượt quá danh sách',
    message: 'list index out of range',
    why: 'Danh sách có 3 phần tử thì vị trí chỉ từ 0 tới 2.',
    bad: `a = [10, 20, 30]
print(a[3])`,
    fixed: `a = [10, 20, 30]
print(a[len(a) - 1])`,
    output: '30',
    unit: 6,
    also: 'ra ngoài danh sách',
  },
  {
    id: 'index-next',
    type: 'IndexError',
    title: 'Xét a[i + 1] ở phần tử cuối',
    message: 'list index out of range',
    why: 'Khi i là vị trí cuối thì i + 1 đã ra ngoài. Vòng lặp phải dừng sớm một bước.',
    bad: `a = [1, 5, 9]
for i in range(len(a)):
    print(a[i + 1] - a[i])`,
    fixed: `a = [1, 5, 9]
for i in range(len(a) - 1):
    print(a[i + 1] - a[i])`,
    output: '4\n4',
    unit: 6,
    also: 'hai phần tử liên tiếp cạnh nhau',
  },
  {
    id: 'key-missing',
    type: 'KeyError',
    title: 'Tra khóa không có trong từ điển',
    message: "'vở'",
    why: 'd[khóa] báo lỗi khi không có khóa. Dùng d.get(khóa, giá_trị_mặc_định).',
    bad: `gia = {"bút": 5}
print(gia["vở"])`,
    fixed: `gia = {"bút": 5}
print(gia.get("vở", 0))`,
    output: '0',
    unit: 11,
  },
  // ===== Còn lại =====
  {
    id: 'zero-division',
    type: 'ZeroDivisionError',
    title: 'Chia cho 0',
    message: 'division by zero',
    why: 'Hay gặp khi tính trung bình của danh sách rỗng. Xét riêng trường hợp đó trước khi chia.',
    bad: `a = []
print(sum(a) / len(a))`,
    fixed: `a = []
if len(a) > 0:
    print(sum(a) / len(a))
else:
    print("Chưa có điểm nào")`,
    output: 'Chưa có điểm nào',
    unit: 8,
    also: 'trung bình cộng',
  },
  {
    id: 'no-attribute',
    type: 'AttributeError',
    title: 'Gọi lệnh mà kiểu đó không có',
    message: "'list' object has no attribute 'add'",
    why: 'Danh sách thêm bằng append, tập hợp mới dùng add. Mỗi kiểu có bộ lệnh riêng.',
    bad: `a = [1, 2]
a.add(3)
print(a)`,
    fixed: `a = [1, 2]
a.append(3)
print(a)`,
    output: '[1, 2, 3]',
    unit: 6,
  },
  {
    id: 'module-missing',
    type: 'ModuleNotFoundError',
    title: 'Gõ sai tên thư viện',
    message: "No module named 'maths'",
    why: 'Tên thư viện phải đúng từng chữ: math, random, collections.',
    bad: `import maths
print(maths.pi > 3)`,
    fixed: `import math
print(math.pi > 3)`,
    output: 'True',
    unit: 9,
  },
  {
    id: 'recursion',
    type: 'RecursionError',
    title: 'Đệ quy không dừng',
    message: 'maximum recursion depth exceeded',
    why: 'Hàm gọi lại chính nó mãi vì thiếu trường hợp dừng.',
    bad: `def giai_thua(n):
    return n * giai_thua(n - 1)

print(giai_thua(5))`,
    fixed: `def giai_thua(n):
    if n <= 1:
        return 1
    return n * giai_thua(n - 1)

print(giai_thua(5))`,
    output: '120',
    unit: 15,
  },
  {
    id: 'eof',
    type: 'EOFError',
    title: 'Đọc nhiều hơn dữ liệu có',
    message: 'EOF when reading a line',
    why: 'Dữ liệu chỉ có 2 dòng mà chương trình gọi input() 3 lần. Đọc lại đề xem có bao nhiêu dòng, mỗi dòng có gì.',
    bad: `tong = 0
for i in range(3):
    tong += int(input())
print(tong)`,
    fixed: `tong = 0
for i in range(2):
    tong += int(input())
print(tong)`,
    stdin: '4\n6',
    output: '10',
    unit: 2,
    also: 'hết dữ liệu nhập',
  },
  {
    id: 'file-missing',
    type: 'FileNotFoundError',
    title: 'Không thấy tệp',
    message: '',
    why: 'Tên tệp sai, hoặc tệp không nằm cùng thư mục với chương trình.',
    bad: `with open("dulieu.txt") as f:
    print(f.read())`,
    fixed: `with open("dulieu.txt", "w") as f:
    f.write("3 4")

with open("dulieu.txt") as f:
    print(f.read())`,
    output: '3 4',
    unit: 23,
  },
  // ===== Chạy mãi =====
  {
    id: 'infinite-while',
    type: 'hang',
    title: 'Quên tăng biến đếm trong while',
    why: 'i không bao giờ đổi nên điều kiện i <= 3 đúng mãi.',
    bad: `i = 1
while i <= 3:
    print(i)`,
    fixed: `i = 1
while i <= 3:
    print(i)
    i += 1`,
    output: '1\n2\n3',
    unit: 5,
    also: 'vòng lặp vô hạn treo máy quá thời gian',
  },
  {
    id: 'infinite-continue',
    type: 'hang',
    title: 'continue nhảy qua dòng tăng biến',
    why: 'Khi i bằng 3, continue quay lại ngay nên i không được tăng và kẹt ở 3.',
    bad: `i = 1
while i <= 5:
    if i == 3:
        continue
    print(i)
    i += 1`,
    fixed: `for i in range(1, 6):
    if i == 3:
        continue
    print(i)`,
    output: '1\n2\n4\n5',
    unit: 5,
    also: 'vòng lặp vô hạn',
  },
  // ===== Không báo lỗi nhưng sai =====
  {
    id: 'text-plus-text',
    type: 'wrong',
    title: 'Cộng hai số mà ra nối chữ',
    why: 'input() cho xâu ký tự, nên dấu + nối hai xâu lại thay vì cộng.',
    bad: `a = input()
b = input()
print(a + b)`,
    badOutput: '34',
    fixed: `a = int(input())
b = int(input())
print(a + b)`,
    stdin: '3\n4',
    output: '7',
    unit: 2,
    also: 'quên int input',
  },
  {
    id: 'missing-paren',
    type: 'wrong',
    title: 'Thiếu ngoặc khi tính trung bình',
    why: 'Phép chia làm trước phép cộng, nên chỉ có b bị chia đôi.',
    bad: `a = 6
b = 8
print(a + b / 2)`,
    badOutput: '10.0',
    fixed: `a = 6
b = 8
print((a + b) / 2)`,
    output: '7.0',
    unit: 2,
    also: 'thứ tự phép tính',
  },
  {
    id: 'branch-order',
    type: 'wrong',
    title: 'Xếp nhánh elif ngược',
    why: 'Điểm 9 đã thỏa điều kiện đầu tiên nên máy không xét tới nhánh sau. Điều kiện chặt hơn phải đứng trước.',
    bad: `diem = 9
if diem >= 5:
    print("Đạt")
elif diem >= 8:
    print("Giỏi")`,
    badOutput: 'Đạt',
    fixed: `diem = 9
if diem >= 8:
    print("Giỏi")
elif diem >= 5:
    print("Đạt")`,
    output: 'Giỏi',
    unit: 3,
    also: 'thứ tự điều kiện',
  },
  {
    id: 'or-value',
    type: 'wrong',
    title: 'Viết if x == 1 or 2',
    why: 'Python hiểu là (x == 1) or (2), mà số 2 luôn tính là đúng. Phải ghi lại x == ở mỗi vế, hoặc dùng in.',
    bad: `x = 5
if x == 1 or 2:
    print("Một hoặc hai")
else:
    print("Số khác")`,
    badOutput: 'Một hoặc hai',
    fixed: `x = 5
if x in (1, 2):
    print("Một hoặc hai")
else:
    print("Số khác")`,
    output: 'Số khác',
    unit: 3,
    also: 'điều kiện hoặc',
  },
  {
    id: 'range-end',
    type: 'wrong',
    title: 'range thiếu số cuối',
    why: 'range(1, n) dừng ở n - 1. Muốn tính cả n thì viết range(1, n + 1).',
    bad: `n = 5
tong = 0
for i in range(1, n):
    tong += i
print(tong)`,
    badOutput: '10',
    fixed: `n = 5
tong = 0
for i in range(1, n + 1):
    tong += i
print(tong)`,
    output: '15',
    unit: 4,
    also: 'thiếu một lượt lặp',
  },
  {
    id: 'reset-in-loop',
    type: 'wrong',
    title: 'Đặt tong = 0 trong vòng lặp',
    why: 'Mỗi lượt tổng lại về 0, nên cuối cùng chỉ còn số của lượt cuối.',
    bad: `for i in range(1, 5):
    tong = 0
    tong += i
print(tong)`,
    badOutput: '4',
    fixed: `tong = 0
for i in range(1, 5):
    tong += i
print(tong)`,
    output: '10',
    unit: 4,
    also: 'cộng dồn sai',
  },
  {
    id: 'print-in-loop',
    type: 'wrong',
    title: 'print nằm trong vòng lặp',
    why: 'print thụt vào trong for nên mỗi lượt in một lần. Muốn in một lần sau cùng thì đưa ra ngoài.',
    bad: `tong = 0
for i in range(1, 4):
    tong += i
    print(tong)`,
    badOutput: '1\n3\n6',
    fixed: `tong = 0
for i in range(1, 4):
    tong += i
print(tong)`,
    output: '6',
    unit: 4,
    also: 'in nhiều lần thụt lề sai',
  },
  {
    id: 'early-else',
    type: 'wrong',
    title: 'Kết luận quá sớm trong vòng lặp',
    why: 'Mới xem phần tử đầu đã kết luận là không có. Phải xem hết rồi mới được nói không.',
    bad: `a = [4, 7, 9]
for x in a:
    if x == 7:
        print("Có")
        break
    else:
        print("Không")
        break`,
    badOutput: 'Không',
    fixed: `a = [4, 7, 9]
co = False
for x in a:
    if x == 7:
        co = True
        break
if co:
    print("Có")
else:
    print("Không")`,
    output: 'Có',
    unit: 6,
    also: 'tìm kiếm cờ hiệu kiểm tra',
  },
  {
    id: 'alias',
    type: 'wrong',
    title: 'Sửa b mà a cũng đổi',
    why: 'b = a không sao chép, chỉ đặt thêm một tên cho cùng danh sách. Muốn bản riêng thì dùng a.copy().',
    bad: `a = [1, 2]
b = a
b.append(3)
print(a)`,
    badOutput: '[1, 2, 3]',
    fixed: `a = [1, 2]
b = a.copy()
b.append(3)
print(a)`,
    output: '[1, 2]',
    unit: 6,
    also: 'sao chép danh sách',
  },
  {
    id: 'remove-in-loop',
    type: 'wrong',
    title: 'Vừa duyệt vừa xóa',
    why: 'Xóa một phần tử thì các phần tử sau dồn lên, vòng lặp bỏ sót phần tử kế tiếp. Hãy lọc ra danh sách mới.',
    bad: `a = [2, 4, 5, 6]
for x in a:
    if x % 2 == 0:
        a.remove(x)
print(a)`,
    badOutput: '[4, 5]',
    fixed: `a = [2, 4, 5, 6]
a = [x for x in a if x % 2 != 0]
print(a)`,
    output: '[5]',
    unit: 6,
    also: 'xóa phần tử trong vòng lặp',
  },
  {
    id: 'forgot-assign',
    type: 'wrong',
    title: 'Gọi upper() mà xâu không đổi',
    why: 'Các lệnh của xâu trả về xâu mới, xâu cũ giữ nguyên. Phải gán lại.',
    bad: `s = "python"
s.upper()
print(s)`,
    badOutput: 'python',
    fixed: `s = "python"
s = s.upper()
print(s)`,
    output: 'PYTHON',
    unit: 7,
    also: 'replace strip không có tác dụng',
  },
  {
    id: 'same-row',
    type: 'wrong',
    title: 'Sửa một ô mà cả cột đổi',
    why: '[[0] * 3] * 2 tạo hai hàng cùng là một danh sách. Phải tạo từng hàng riêng.',
    bad: `b = [[0] * 3] * 2
b[0][0] = 9
print(b)`,
    badOutput: '[[9, 0, 0], [9, 0, 0]]',
    fixed: `b = [[0] * 3 for _ in range(2)]
b[0][0] = 9
print(b)`,
    output: '[[9, 0, 0], [0, 0, 0]]',
    unit: 12,
    also: 'bảng hai chiều ma trận',
  },
  {
    id: 'float-equal',
    type: 'wrong',
    title: 'So sánh hai số thực bằng ==',
    why: 'Số thực được lưu gần đúng, 0.1 + 0.2 ra 0.30000000000000004. Hãy so khoảng cách với một số rất nhỏ.',
    bad: `x = 0.1 + 0.2
print(x == 0.3)`,
    badOutput: 'False',
    fixed: `x = 0.1 + 0.2
print(abs(x - 0.3) < 1e-9)`,
    output: 'True',
    unit: 9,
    also: 'sai số làm tròn 0.1 + 0.2',
  },
  {
    id: 'max-from-zero',
    type: 'wrong',
    title: 'Tìm số lớn nhất bắt đầu từ 0',
    why: 'Cả dãy là số âm thì không số nào lớn hơn 0. Hãy bắt đầu bằng phần tử đầu tiên.',
    bad: `a = [-5, -2, -9]
lon = 0
for x in a:
    if x > lon:
        lon = x
print(lon)`,
    badOutput: '0',
    fixed: `a = [-5, -2, -9]
lon = a[0]
for x in a:
    if x > lon:
        lon = x
print(lon)`,
    output: '-2',
    unit: 6,
    also: 'tìm max số âm',
  },
];
