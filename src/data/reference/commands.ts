import type { CommandEntry } from './types.ts';

/** Từ điển lệnh Python. Kết quả của mọi ví dụ được kiểm tra bằng Python thật. */
export const COMMANDS: CommandEntry[] = [
  // ===== Nhập và in =====
  {
    id: 'print',
    group: 'io',
    name: 'print()',
    form: 'print(giá_trị_1, giá_trị_2, ...)',
    meaning: 'In ra màn hình. Các giá trị cách nhau một dấu cách, in xong thì xuống dòng.',
    code: `ten = "An"
tuoi = 16
print("Chào", ten)
print(ten, tuoi, tuoi + 1)`,
    output: 'Chào An\nAn 16 17',
    note: 'Chữ muốn in nguyên văn phải nằm trong dấu nháy, tên biến thì không.',
    unit: 1,
    also: 'in ra màn hình xuất hiển thị',
  },
  {
    id: 'print-end',
    group: 'io',
    name: 'print(..., end="")',
    meaning: 'Đổi thứ được in ở cuối. Bình thường là xuống dòng.',
    code: `for i in range(5):
    print(i, end=" ")
print("hết")`,
    output: '0 1 2 3 4 hết',
    unit: 1,
    also: 'in trên cùng một dòng không xuống dòng',
  },
  {
    id: 'print-sep',
    group: 'io',
    name: 'print(..., sep="")',
    meaning: 'Đổi thứ chen vào giữa các giá trị. Bình thường là dấu cách.',
    code: `print(25, 12, 2026, sep="/")
print("a", "b", "c", sep="")`,
    output: '25/12/2026\nabc',
    unit: 1,
    also: 'dấu phân cách ngăn cách',
  },
  {
    id: 'comment',
    group: 'io',
    name: '# ghi chú',
    meaning: 'Phần sau dấu # chỉ để người đọc, máy bỏ qua.',
    code: `# Tính chu vi hình vuông
canh = 5
print(canh * 4)  # 4 cạnh bằng nhau`,
    output: '20',
    unit: 1,
    also: 'chú thích comment',
  },
  {
    id: 'escape',
    group: 'io',
    name: '"\\n" và "\\t"',
    meaning: 'Ký tự đặc biệt trong xâu: \\n là xuống dòng, \\t là lùi vào một khoảng.',
    code: `print("Dòng 1\\nDòng 2")
print("Tên\\tĐiểm")`,
    output: 'Dòng 1\nDòng 2\nTên\tĐiểm',
    also: 'xuống dòng tab ký tự đặc biệt',
  },
  {
    id: 'input',
    group: 'io',
    name: 'input()',
    meaning: 'Đọc một dòng người dùng gõ vào. Kết quả luôn là xâu ký tự.',
    code: `ten = input()
print("Chào", ten)`,
    stdin: 'Lan',
    output: 'Chào Lan',
    note: 'Muốn tính toán thì đổi sang số trước: int(input()).',
    unit: 2,
    also: 'nhập từ bàn phím đọc',
  },
  {
    id: 'input-int',
    group: 'io',
    name: 'int(input())',
    meaning: 'Đọc một số nguyên.',
    code: `n = int(input())
print(n * 2)`,
    stdin: '21',
    output: '42',
    note: 'Số có phần thập phân thì dùng float(input()).',
    unit: 2,
    also: 'nhập số nguyên từ bàn phím',
  },
  {
    id: 'input-many',
    group: 'io',
    name: 'map(int, input().split())',
    meaning: 'Đọc nhiều số nguyên trên cùng một dòng.',
    code: `a, b = map(int, input().split())
print(a + b)`,
    stdin: '3 4',
    output: '7',
    note: 'Số biến ở bên trái phải bằng số lượng số trên dòng.',
    unit: 2,
    also: 'nhập hai số trên một dòng',
  },
  {
    id: 'input-list',
    group: 'io',
    name: 'list(map(int, input().split()))',
    meaning: 'Đọc cả dòng số thành một danh sách, không cần biết trước có bao nhiêu số.',
    code: `a = list(map(int, input().split()))
print(a)
print(len(a), sum(a))`,
    stdin: '5 2 8',
    output: '[5, 2, 8]\n3 15',
    unit: 6,
    also: 'nhập dãy số mảng',
  },
  {
    id: 'fstring',
    group: 'io',
    name: 'f"...{biến}..."',
    meaning: 'Chèn giá trị của biến hoặc phép tính vào giữa xâu.',
    code: `ten = "Bình"
diem = 8.5
print(f"{ten} được {diem} điểm")
print(f"Gấp đôi là {diem * 2}")`,
    output: 'Bình được 8.5 điểm\nGấp đôi là 17.0',
    note: 'Quên chữ f ở đầu thì máy in luôn cả dấu ngoặc nhọn.',
    unit: 7,
    also: 'f-string fstring chèn biến định dạng format',
  },
  {
    id: 'fstring-format',
    group: 'io',
    name: 'f"{x:.2f}"',
    meaning: 'Định dạng khi in: số chữ số sau dấu chấm, thêm số 0 ở đầu, độ rộng, dấu ngăn hàng nghìn.',
    code: `x = 3.14159
n = 7
print(f"{x:.2f}")
print(f"{n:03d}")
print(f"[{n:>5}]")
print(f"{1234567:,}")`,
    output: '3.14\n007\n[    7]\n1,234,567',
    unit: 7,
    also: 'làm tròn 2 chữ số thập phân căn lề phải định dạng số',
  },

  // ===== Số và phép tính =====
  {
    id: 'assign',
    group: 'num',
    name: 'biến = giá trị',
    form: 'tên_biến = giá_trị',
    meaning: 'Cất giá trị vào biến. Vế phải được tính trước, rồi mới cất vào biến bên trái.',
    code: `a = 5
a = a + 1
print(a)`,
    output: '6',
    note: 'Một dấu = là gán, hai dấu == mới là so sánh.',
    unit: 1,
    also: 'phép gán khai báo tạo biến',
  },
  {
    id: 'arith',
    group: 'num',
    name: '+  -  *  /',
    meaning: 'Cộng, trừ, nhân, chia. Phép chia / luôn cho số thực.',
    code: `print(7 + 2, 7 - 2, 7 * 2)
print(7 / 2)
print(6 / 2)`,
    output: '9 5 14\n3.5\n3.0',
    unit: 2,
    also: 'cộng trừ nhân chia phép toán',
  },
  {
    id: 'floordiv',
    group: 'num',
    name: '//',
    meaning: 'Chia lấy phần nguyên, bỏ phần dư.',
    code: `print(17 // 5)
print(200 // 60)
print(-7 // 2)`,
    output: '3\n3\n-4',
    note: 'Với số âm, // làm tròn xuống nên -7 // 2 là -4.',
    unit: 2,
    also: 'chia nguyên thương',
  },
  {
    id: 'mod',
    group: 'num',
    name: '%',
    meaning: 'Chia lấy phần dư.',
    code: `print(17 % 5)
n = 24
print(n % 2 == 0)
print(n % 10)`,
    output: '2\nTrue\n4',
    note: 'n % 2 == 0 nghĩa là n chẵn, n % 10 là chữ số cuối của n.',
    unit: 2,
    also: 'chia dư mod chẵn lẻ chia hết',
  },
  {
    id: 'power',
    group: 'num',
    name: '**',
    meaning: 'Lũy thừa.',
    code: `print(2 ** 10)
print(9 ** 0.5)`,
    output: '1024\n3.0',
    note: 'Mũ 0.5 chính là căn bậc hai.',
    unit: 2,
    also: 'mũ bình phương lập phương',
  },
  {
    id: 'aug',
    group: 'num',
    name: '+=  -=  *=  //=',
    meaning: 'Viết gọn cho phép gán có dùng lại chính biến đó: tong += 5 nghĩa là tong = tong + 5.',
    code: `tong = 10
tong += 5
tong *= 2
print(tong)`,
    output: '30',
    unit: 2,
    also: 'cộng thêm tăng giảm biến đếm',
  },
  {
    id: 'int',
    group: 'num',
    name: 'int()',
    meaning: 'Đổi sang số nguyên. Với số thực thì bỏ phần sau dấu chấm.',
    code: `print(int("25") + 1)
print(int(7.9))`,
    output: '26\n7',
    note: 'int("abc") và int("3.5") đều báo lỗi ValueError.',
    unit: 2,
    also: 'ép kiểu số nguyên',
  },
  {
    id: 'float',
    group: 'num',
    name: 'float()',
    meaning: 'Đổi sang số thực.',
    code: `print(float("3.5") * 2)
print(float(4))`,
    output: '7.0\n4.0',
    unit: 2,
    also: 'ép kiểu số thực thập phân',
  },
  {
    id: 'str',
    group: 'num',
    name: 'str()',
    meaning: 'Đổi sang xâu ký tự.',
    code: `n = 2026
print("Năm " + str(n))
print(len(str(n)))`,
    output: 'Năm 2026\n4',
    note: 'len(str(n)) là số chữ số của n.',
    unit: 2,
    also: 'ép kiểu xâu chuỗi đếm chữ số',
  },
  {
    id: 'type',
    group: 'num',
    name: 'type()',
    meaning: 'Cho biết kiểu dữ liệu của một giá trị.',
    code: `print(type(5))
print(type("5"))
print(type(5.0))`,
    output: "<class 'int'>\n<class 'str'>\n<class 'float'>",
    unit: 2,
    also: 'kiểm tra kiểu dữ liệu',
  },
  {
    id: 'bool',
    group: 'num',
    name: 'True, False',
    meaning: 'Hai giá trị đúng và sai, là kết quả của phép so sánh.',
    code: `lon_hon = 5 > 3
print(lon_hon)
print(10 == 3)`,
    output: 'True\nFalse',
    note: 'Phải viết hoa chữ đầu: True, không phải true.',
    unit: 2,
    also: 'bool logic đúng sai',
  },
  {
    id: 'round',
    group: 'num',
    name: 'round()',
    form: 'round(x, số_chữ_số)',
    meaning: 'Làm tròn số.',
    code: `print(round(3.14159, 2))
print(round(7.6))
print(round(2.5))`,
    output: '3.14\n8\n2',
    note: 'Số nằm đúng giữa thì round lấy về số chẵn: round(2.5) là 2, round(3.5) là 4.',
    unit: 2,
    also: 'làm tròn',
  },
  {
    id: 'abs',
    group: 'num',
    name: 'abs()',
    meaning: 'Giá trị tuyệt đối. Hay dùng để tính khoảng cách giữa hai số.',
    code: `print(abs(-7))
print(abs(3 - 10))`,
    output: '7\n7',
    unit: 9,
    also: 'trị tuyệt đối khoảng cách',
  },
  {
    id: 'minmax',
    group: 'num',
    name: 'min(), max()',
    meaning: 'Số nhỏ nhất, số lớn nhất.',
    code: `print(max(3, 9, 5))
a = [4, 8, 1]
print(min(a), max(a))`,
    output: '9\n1 8',
    note: 'Danh sách rỗng thì báo lỗi ValueError.',
    unit: 6,
    also: 'lớn nhất nhỏ nhất',
  },
  {
    id: 'sum',
    group: 'num',
    name: 'sum()',
    meaning: 'Tổng các số trong danh sách.',
    code: `a = [4, 8, 6]
print(sum(a))
print(sum(a) / len(a))`,
    output: '18\n6.0',
    note: 'sum(a) / len(a) là trung bình cộng.',
    unit: 6,
    also: 'tổng trung bình cộng',
  },
  {
    id: 'divmod',
    group: 'num',
    name: 'divmod()',
    meaning: 'Trả về cùng lúc thương và số dư.',
    code: `phut, giay = divmod(200, 60)
print(phut, giay)`,
    output: '3 20',
    also: 'thương và dư',
  },
  {
    id: 'bin',
    group: 'num',
    name: 'bin(), int(s, 2)',
    meaning: 'Đổi qua lại giữa hệ thập phân và hệ nhị phân.',
    code: `print(bin(10))
print(f"{10:b}")
print(int("1010", 2))`,
    output: '0b1010\n1010\n10',
    note: 'hex() và int(s, 16) làm tương tự với hệ thập lục phân.',
    also: 'hệ nhị phân cơ số 2 đổi cơ số hex',
  },
  {
    id: 'chr-ord',
    group: 'num',
    name: 'ord(), chr()',
    meaning: 'ord cho mã số của một ký tự, chr cho ký tự ứng với mã số.',
    code: `print(ord("A"))
print(chr(66))
print(chr(ord("a") + 3))`,
    output: '65\nB\nd',
    unit: 7,
    also: 'mã ascii unicode mã hóa caesar',
  },

  // ===== So sánh và rẽ nhánh =====
  {
    id: 'compare',
    group: 'if',
    name: '==  !=  <  >  <=  >=',
    meaning: 'So sánh hai giá trị, kết quả là True hoặc False.',
    code: `a = 5
print(a == 5)
print(a != 5)
print(a >= 3)`,
    output: 'True\nFalse\nTrue',
    note: 'So sánh bằng phải viết hai dấu ==. Khác nhau là !=.',
    unit: 3,
    also: 'bằng khác lớn hơn nhỏ hơn',
  },
  {
    id: 'if',
    group: 'if',
    name: 'if',
    form: 'if điều_kiện:\n    việc_cần_làm',
    meaning: 'Chỉ làm khối lệnh bên trong khi điều kiện đúng.',
    code: `diem = 9
if diem >= 8:
    print("Giỏi")
print("Xong")`,
    output: 'Giỏi\nXong',
    note: 'Cuối dòng if phải có dấu hai chấm, khối bên trong thụt vào 4 dấu cách.',
    unit: 3,
    also: 'nếu rẽ nhánh điều kiện',
  },
  {
    id: 'else',
    group: 'if',
    name: 'if ... else',
    meaning: 'Chọn một trong hai việc.',
    code: `n = 7
if n % 2 == 0:
    print("chẵn")
else:
    print("lẻ")`,
    output: 'lẻ',
    unit: 3,
    also: 'nếu không thì ngược lại chẵn lẻ',
  },
  {
    id: 'elif',
    group: 'if',
    name: 'if ... elif ... else',
    meaning: 'Xét lần lượt nhiều điều kiện, gặp cái đúng đầu tiên thì làm rồi bỏ qua phần còn lại.',
    code: `diem = 7
if diem >= 8:
    print("Giỏi")
elif diem >= 6.5:
    print("Khá")
else:
    print("Cố lên")`,
    output: 'Khá',
    note: 'Xếp điều kiện từ chặt tới lỏng, nếu không nhánh đầu sẽ giành hết.',
    unit: 3,
    also: 'nhiều điều kiện xếp loại',
  },
  {
    id: 'and-or',
    group: 'if',
    name: 'and, or, not',
    meaning: 'and: cả hai cùng đúng. or: ít nhất một cái đúng. not: đảo lại.',
    code: `tuoi = 16
co_ve = True
print(tuoi >= 15 and co_ve)
print(tuoi < 10 or co_ve)
print(not co_ve)`,
    output: 'True\nTrue\nFalse',
    unit: 3,
    also: 'và hoặc không phép logic',
  },
  {
    id: 'chain',
    group: 'if',
    name: 'a <= x <= b',
    meaning: 'Kiểm tra x có nằm trong khoảng từ a tới b không.',
    code: `x = 7
print(1 <= x <= 10)
print(1 <= x <= 5)`,
    output: 'True\nFalse',
    unit: 3,
    also: 'trong khoảng đoạn',
  },
  {
    id: 'in',
    group: 'if',
    name: 'in, not in',
    meaning: 'Kiểm tra một giá trị có nằm trong danh sách, xâu, tập hợp hay không.',
    code: `mon = ["Toán", "Tin"]
print("Tin" in mon)
print("Sử" not in mon)
print("chào" in "xin chào")`,
    output: 'True\nTrue\nTrue',
    unit: 6,
    also: 'có chứa nằm trong thuộc',
  },
  {
    id: 'ternary',
    group: 'if',
    name: 'a if điều kiện else b',
    meaning: 'Chọn một trong hai giá trị, viết gọn trên một dòng.',
    code: `n = 5
loai = "chẵn" if n % 2 == 0 else "lẻ"
print(loai)`,
    output: 'lẻ',
    unit: 3,
    also: 'if else một dòng rút gọn',
  },
  {
    id: 'pass',
    group: 'if',
    name: 'pass',
    meaning: 'Không làm gì cả. Dùng giữ chỗ khi khối lệnh chưa viết xong.',
    code: `n = 5
if n > 3:
    pass
print("Xong")`,
    output: 'Xong',
    also: 'bỏ trống khối lệnh rỗng',
  },

  // ===== Vòng lặp =====
  {
    id: 'for-range',
    group: 'loop',
    name: 'for i in range(n)',
    meaning: 'Lặp n lần, i chạy từ 0 tới n - 1.',
    code: `for i in range(3):
    print("Lượt", i)`,
    output: 'Lượt 0\nLượt 1\nLượt 2',
    unit: 4,
    also: 'lặp n lần vòng lặp for',
  },
  {
    id: 'range2',
    group: 'loop',
    name: 'range(a, b)',
    meaning: 'Các số từ a tới b - 1.',
    code: `print(list(range(3, 7)))
for i in range(1, 4):
    print(i)`,
    output: '[3, 4, 5, 6]\n1\n2\n3',
    note: 'Muốn có cả số b thì viết range(a, b + 1).',
    unit: 4,
    also: 'dãy số từ a đến b',
  },
  {
    id: 'range3',
    group: 'loop',
    name: 'range(a, b, bước)',
    meaning: 'Các số từ a, mỗi lần thêm một bước, dừng trước b.',
    code: `print(list(range(0, 10, 3)))
print(list(range(5, 0, -1)))`,
    output: '[0, 3, 6, 9]\n[5, 4, 3, 2, 1]',
    note: 'Bước âm thì đếm lùi.',
    unit: 4,
    also: 'bước nhảy đếm ngược đếm lùi',
  },
  {
    id: 'for-each',
    group: 'loop',
    name: 'for x in danh_sách',
    meaning: 'Lấy lần lượt từng phần tử của danh sách hoặc từng ký tự của xâu.',
    code: `for mon in ["Toán", "Tin"]:
    print("Học", mon)`,
    output: 'Học Toán\nHọc Tin',
    unit: 6,
    also: 'duyệt danh sách từng phần tử',
  },
  {
    id: 'nested-for',
    group: 'loop',
    name: 'for lồng nhau',
    meaning: 'Vòng trong chạy hết rồi vòng ngoài mới sang lượt sau.',
    code: `for i in range(1, 3):
    for j in range(1, 4):
        print(i, j)`,
    output: '1 1\n1 2\n1 3\n2 1\n2 2\n2 3',
    unit: 4,
    also: 'hai vòng lặp bảng cửu chương',
  },
  {
    id: 'while',
    group: 'loop',
    name: 'while',
    form: 'while điều_kiện:\n    việc_cần_làm',
    meaning: 'Lặp chừng nào điều kiện còn đúng.',
    code: `n = 20
while n > 3:
    n = n // 2
    print(n)`,
    output: '10\n5\n2',
    note: 'Trong vòng lặp phải có lệnh làm điều kiện dần trở thành sai, nếu không sẽ lặp mãi.',
    unit: 5,
    also: 'trong khi lặp chưa biết trước số lần',
  },
  {
    id: 'while-true',
    group: 'loop',
    name: 'while True ... break',
    meaning: 'Lặp cho tới khi gặp break. Hợp với bài nhập tới khi gặp một số cho trước thì dừng.',
    code: `tong = 0
while True:
    n = int(input())
    if n == 0:
        break
    tong += n
print(tong)`,
    stdin: '5\n7\n0',
    output: '12',
    unit: 5,
    also: 'nhập đến khi gặp số 0 lặp vô hạn',
  },
  {
    id: 'break',
    group: 'loop',
    name: 'break',
    meaning: 'Thoát ngay khỏi vòng lặp.',
    code: `for n in range(10, 20):
    if n % 7 == 0:
        print("Thấy", n)
        break`,
    output: 'Thấy 14',
    note: 'Có hai vòng lồng nhau thì break chỉ thoát vòng đang chứa nó.',
    unit: 5,
    also: 'dừng vòng lặp thoát',
  },
  {
    id: 'continue',
    group: 'loop',
    name: 'continue',
    meaning: 'Bỏ phần còn lại của lượt này, sang luôn lượt sau.',
    code: `for i in range(1, 6):
    if i == 3:
        continue
    print(i)`,
    output: '1\n2\n4\n5',
    unit: 5,
    also: 'bỏ qua lượt',
  },
  {
    id: 'enumerate',
    group: 'loop',
    name: 'enumerate()',
    meaning: 'Duyệt danh sách có kèm số thứ tự.',
    code: `ban = ["An", "Bình"]
for i, ten in enumerate(ban, 1):
    print(i, ten)`,
    output: '1 An\n2 Bình',
    note: 'Không ghi số 1 thì đếm từ 0.',
    unit: 22,
    also: 'số thứ tự vị trí và giá trị',
  },
  {
    id: 'zip',
    group: 'loop',
    name: 'zip()',
    meaning: 'Duyệt hai danh sách song song, mỗi lượt lấy một phần tử ở mỗi bên.',
    code: `ten = ["An", "Bình"]
diem = [8, 9]
for t, d in zip(ten, diem):
    print(t, d)`,
    output: 'An 8\nBình 9',
    also: 'ghép hai danh sách song song',
  },

  // ===== Danh sách =====
  {
    id: 'list',
    group: 'list',
    name: '[ ]',
    meaning: 'Tạo danh sách. [] là danh sách rỗng.',
    code: `a = [3, 1, 2]
rong = []
print(a, len(a))
print(rong)`,
    output: '[3, 1, 2] 3\n[]',
    unit: 6,
    also: 'list mảng tạo danh sách rỗng',
  },
  {
    id: 'index',
    group: 'list',
    name: 'a[i]',
    meaning: 'Phần tử ở vị trí i, đếm từ 0. Số âm là đếm từ cuối.',
    code: `a = [10, 20, 30]
print(a[0], a[2], a[-1])
a[1] = 99
print(a)`,
    output: '10 30 30\n[10, 99, 30]',
    note: 'Vị trí cuối cùng là len(a) - 1, quá thì báo lỗi IndexError.',
    unit: 6,
    also: 'chỉ số phần tử cuối sửa phần tử',
  },
  {
    id: 'slice',
    group: 'list',
    name: 'a[i:j]',
    meaning: 'Cắt từ vị trí i tới trước vị trí j.',
    code: `a = [1, 2, 3, 4, 5]
print(a[1:3])
print(a[:2], a[3:])
print(a[::-1])`,
    output: '[2, 3]\n[1, 2] [4, 5]\n[5, 4, 3, 2, 1]',
    unit: 6,
    also: 'cắt lát slicing đảo ngược',
  },
  {
    id: 'len',
    group: 'list',
    name: 'len()',
    meaning: 'Số phần tử của danh sách, số ký tự của xâu.',
    code: `print(len([4, 5, 6]))
print(len("Python"))`,
    output: '3\n6',
    unit: 6,
    also: 'độ dài đếm số phần tử',
  },
  {
    id: 'append',
    group: 'list',
    name: 'a.append(x)',
    meaning: 'Thêm x vào cuối danh sách.',
    code: `a = [1, 2]
a.append(5)
print(a)`,
    output: '[1, 2, 5]',
    note: 'Đừng viết a = a.append(5), khi đó a sẽ thành None.',
    unit: 6,
    also: 'thêm phần tử vào cuối',
  },
  {
    id: 'insert',
    group: 'list',
    name: 'a.insert(i, x)',
    meaning: 'Chèn x vào vị trí i, các phần tử phía sau lùi lại.',
    code: `a = [1, 3]
a.insert(1, 2)
print(a)`,
    output: '[1, 2, 3]',
    unit: 6,
    also: 'chèn vào giữa vào đầu',
  },
  {
    id: 'pop',
    group: 'list',
    name: 'a.pop()',
    meaning: 'Lấy phần tử cuối ra khỏi danh sách. a.pop(i) lấy phần tử ở vị trí i.',
    code: `a = [5, 6, 7]
x = a.pop()
print(x, a)
a.pop(0)
print(a)`,
    output: '7 [5, 6]\n[6]',
    unit: 6,
    also: 'xóa phần tử cuối lấy ra',
  },
  {
    id: 'remove',
    group: 'list',
    name: 'a.remove(x)',
    meaning: 'Xóa phần tử đầu tiên có giá trị x.',
    code: `a = [4, 9, 4]
a.remove(4)
print(a)`,
    output: '[9, 4]',
    note: 'Không có x thì báo lỗi ValueError, nên hỏi x in a trước.',
    unit: 6,
    also: 'xóa theo giá trị',
  },
  {
    id: 'del',
    group: 'list',
    name: 'del a[i]',
    meaning: 'Xóa phần tử ở vị trí i.',
    code: `a = [5, 6, 7]
del a[1]
print(a)`,
    output: '[5, 7]',
    unit: 6,
    also: 'xóa theo vị trí',
  },
  {
    id: 'extend',
    group: 'list',
    name: 'a + b, a.extend(b)',
    meaning: 'Nối hai danh sách. Dấu + tạo danh sách mới, extend thêm thẳng vào a.',
    code: `a = [1, 2]
b = [3]
print(a + b)
a.extend(b)
print(a)`,
    output: '[1, 2, 3]\n[1, 2, 3]',
    unit: 6,
    also: 'nối ghép gộp danh sách',
  },
  {
    id: 'sort',
    group: 'list',
    name: 'a.sort()',
    meaning: 'Sắp xếp ngay trong danh sách đó. Thêm reverse=True để xếp giảm dần.',
    code: `a = [3, 1, 2]
a.sort()
print(a)
a.sort(reverse=True)
print(a)`,
    output: '[1, 2, 3]\n[3, 2, 1]',
    note: 'a.sort() không trả về gì, nên đừng viết b = a.sort().',
    unit: 6,
    also: 'sắp xếp tăng dần giảm dần',
  },
  {
    id: 'sorted',
    group: 'list',
    name: 'sorted(a)',
    meaning: 'Trả về danh sách mới đã sắp xếp, danh sách cũ giữ nguyên.',
    code: `a = [3, 1, 2]
print(sorted(a))
print(a)`,
    output: '[1, 2, 3]\n[3, 1, 2]',
    unit: 6,
    also: 'sắp xếp không đổi danh sách gốc',
  },
  {
    id: 'sort-key',
    group: 'list',
    name: 'sorted(a, key=...)',
    meaning: 'Sắp xếp theo tiêu chí riêng.',
    code: `diem = [("An", 7), ("Bình", 9), ("Chi", 7)]
print(sorted(["xoài", "ổi", "cam"], key=len))
print(sorted(diem, key=lambda x: (-x[1], x[0])))`,
    output: "['ổi', 'cam', 'xoài']\n[('Bình', 9), ('An', 7), ('Chi', 7)]",
    note: 'Hai tiêu chí thì đặt trong ngoặc: xét cái đầu trước, bằng nhau mới xét cái sau. Dấu trừ là giảm dần.',
    unit: 13,
    also: 'sắp xếp theo điểm nhiều tiêu chí key lambda',
  },
  {
    id: 'reverse',
    group: 'list',
    name: 'a.reverse()',
    meaning: 'Đảo ngược thứ tự ngay trong danh sách.',
    code: `a = [1, 5, 3]
a.reverse()
print(a)`,
    output: '[3, 5, 1]',
    unit: 7,
    also: 'đảo ngược',
  },
  {
    id: 'count',
    group: 'list',
    name: 'a.count(x)',
    meaning: 'Đếm số lần x xuất hiện. Dùng được cả với xâu.',
    code: `a = [5, 7, 5]
print(a.count(5))
print("banana".count("a"))`,
    output: '2\n3',
    unit: 7,
    also: 'đếm số lần xuất hiện',
  },
  {
    id: 'list-index',
    group: 'list',
    name: 'a.index(x)',
    meaning: 'Vị trí đầu tiên của x trong danh sách.',
    code: `a = [5, 7, 9]
print(a.index(9))`,
    output: '2',
    note: 'Không có x thì báo lỗi ValueError.',
    unit: 16,
    also: 'tìm vị trí',
  },
  {
    id: 'copy',
    group: 'list',
    name: 'a[:], a.copy()',
    meaning: 'Tạo một bản sao riêng của danh sách.',
    code: `a = [1, 2]
b = a.copy()
b.append(3)
print(a, b)`,
    output: '[1, 2] [1, 2, 3]',
    note: 'Viết b = a thì hai tên cùng chỉ một danh sách, sửa b là a cũng đổi.',
    unit: 6,
    also: 'sao chép danh sách',
  },
  {
    id: 'repeat-list',
    group: 'list',
    name: '[0] * n',
    meaning: 'Tạo danh sách có n phần tử giống nhau.',
    code: `dem = [0] * 5
dem[2] += 1
print(dem)`,
    output: '[0, 0, 1, 0, 0]',
    unit: 6,
    also: 'mảng đếm khởi tạo toàn số 0',
  },
  {
    id: 'comprehension',
    group: 'list',
    name: '[... for x in a]',
    meaning: 'Tạo danh sách mới từ danh sách cũ trên một dòng. Thêm if ở cuối để lọc.',
    code: `a = [1, 2, 3, 4]
print([x * x for x in a])
print([x for x in a if x % 2 == 0])`,
    output: '[1, 4, 9, 16]\n[2, 4]',
    unit: 12,
    also: 'list comprehension lọc danh sách biến đổi',
  },
  {
    id: 'table',
    group: 'list',
    name: '[[0] * m for _ in range(n)]',
    meaning: 'Tạo bảng n hàng, m cột. b[i][j] là ô ở hàng i, cột j.',
    code: `b = [[0] * 3 for _ in range(2)]
b[0][1] = 5
print(b)
for hang in b:
    print(*hang)`,
    output: '[[0, 5, 0], [0, 0, 0]]\n0 5 0\n0 0 0',
    note: 'Đừng viết [[0] * m] * n: mọi hàng sẽ là cùng một danh sách.',
    unit: 12,
    also: 'bảng hai chiều ma trận mảng 2 chiều',
  },
  {
    id: 'any-all',
    group: 'list',
    name: 'any(), all()',
    meaning: 'any: có ít nhất một cái đúng. all: tất cả đều đúng.',
    code: `a = [4, 7, 10]
print(any(x % 2 == 1 for x in a))
print(all(x > 5 for x in a))`,
    output: 'True\nFalse',
    unit: 19,
    also: 'tồn tại mọi phần tử',
  },
  {
    id: 'tuple',
    group: 'list',
    name: '(a, b)',
    meaning: 'Bộ giá trị (tuple) không sửa được, hay dùng để ghép cặp.',
    code: `diem = (3, 4)
x, y = diem
print(x, y)
print(diem[0])`,
    output: '3 4\n3',
    unit: 13,
    also: 'tuple cặp bộ giá trị tọa độ',
  },
  {
    id: 'swap',
    group: 'list',
    name: 'a, b = b, a',
    meaning: 'Đổi chỗ hai biến, không cần biến tạm.',
    code: `a = 1
b = 2
a, b = b, a
print(a, b)`,
    output: '2 1',
    unit: 10,
    also: 'hoán đổi đổi chỗ hai biến',
  },
  {
    id: 'print-star',
    group: 'list',
    name: 'print(*a)',
    meaning: 'In các phần tử cách nhau dấu cách, không có ngoặc vuông và dấu phẩy.',
    code: `a = [1, 2, 3]
print(*a)
print(*a, sep=", ")`,
    output: '1 2 3\n1, 2, 3',
    unit: 12,
    also: 'in danh sách trên một dòng không có ngoặc',
  },

  // ===== Xâu ký tự =====
  {
    id: 'quotes',
    group: 'str',
    name: '"..." hoặc \'...\'',
    meaning: 'Xâu ký tự nằm trong một cặp dấu nháy cùng loại.',
    code: `a = "xin chào"
b = 'Python'
print(a, b)
print("Cô nói: 'Tốt lắm'")`,
    output: "xin chào Python\nCô nói: 'Tốt lắm'",
    unit: 1,
    also: 'chuỗi string dấu nháy',
  },
  {
    id: 'str-index',
    group: 'str',
    name: 's[i], s[i:j]',
    meaning: 'Lấy một ký tự hoặc cắt một đoạn, giống như với danh sách.',
    code: `s = "Python"
print(s[0], s[-1])
print(s[0:3])
print(s[::-1])`,
    output: 'P n\nPyt\nnohtyP',
    note: 'Không sửa được từng ký tự trong xâu, muốn đổi thì tạo xâu mới.',
    unit: 7,
    also: 'cắt xâu đảo ngược xâu ký tự đầu cuối',
  },
  {
    id: 'str-plus',
    group: 'str',
    name: 's + t, s * n',
    meaning: 'Nối hai xâu, lặp lại xâu n lần.',
    code: `print("Xin" + " " + "chào")
print("-" * 10)`,
    output: 'Xin chào\n----------',
    note: 'Không cộng được xâu với số, phải đổi số bằng str() trước.',
    unit: 2,
    also: 'ghép xâu nối chuỗi lặp ký tự',
  },
  {
    id: 'upper',
    group: 'str',
    name: 's.upper(), s.lower()',
    meaning: 'Đổi thành chữ hoa, đổi thành chữ thường.',
    code: `s = "Python 3"
print(s.upper())
print(s.lower())`,
    output: 'PYTHON 3\npython 3',
    note: 'Xâu cũ không đổi. Muốn giữ kết quả thì gán lại: s = s.upper().',
    unit: 7,
    also: 'viết hoa viết thường in hoa',
  },
  {
    id: 'title',
    group: 'str',
    name: 's.title(), s.capitalize()',
    meaning: 'Viết hoa chữ đầu mỗi từ, hoặc chỉ chữ đầu tiên của xâu.',
    code: `print("nguyễn văn an".title())
print("xin chào".capitalize())`,
    output: 'Nguyễn Văn An\nXin chào',
    unit: 7,
    also: 'viết hoa chữ đầu chuẩn hóa họ tên',
  },
  {
    id: 'strip',
    group: 'str',
    name: 's.strip()',
    meaning: 'Bỏ dấu cách và dấu xuống dòng thừa ở hai đầu.',
    code: `s = "  an  "
print("[" + s + "]")
print("[" + s.strip() + "]")`,
    output: '[  an  ]\n[an]',
    unit: 7,
    also: 'xóa khoảng trắng thừa',
  },
  {
    id: 'split',
    group: 'str',
    name: 's.split()',
    meaning: 'Tách xâu thành danh sách. Không ghi gì thì tách theo dấu cách.',
    code: `print("hoa hồng đỏ".split())
print("25/12/2026".split("/"))`,
    output: "['hoa', 'hồng', 'đỏ']\n['25', '12', '2026']",
    unit: 7,
    also: 'tách từ cắt xâu',
  },
  {
    id: 'join',
    group: 'str',
    name: '" ".join(a)',
    meaning: 'Nối các xâu trong danh sách, chen xâu đứng trước vào giữa.',
    code: `a = ["hoa", "hồng"]
print(" ".join(a))
print("-".join(["1", "2", "3"]))`,
    output: 'hoa hồng\n1-2-3',
    note: 'Danh sách phải toàn xâu. Nếu là số thì đổi trước: " ".join(map(str, a)).',
    unit: 7,
    also: 'ghép danh sách thành xâu',
  },
  {
    id: 'replace',
    group: 'str',
    name: 's.replace(cũ, mới)',
    meaning: 'Trả về xâu mới, trong đó mọi chỗ có xâu cũ được thay bằng xâu mới.',
    code: `print("2026-12-25".replace("-", "/"))
print("a b c".replace(" ", ""))`,
    output: '2026/12/25\nabc',
    unit: 7,
    also: 'thay thế xóa ký tự',
  },
  {
    id: 'find',
    group: 'str',
    name: 's.find(t)',
    meaning: 'Vị trí đầu tiên thấy t trong s. Không thấy thì trả về -1.',
    code: `s = "lập trình"
print(s.find("trình"))
print(s.find("x"))`,
    output: '4\n-1',
    unit: 7,
    also: 'tìm vị trí xâu con',
  },
  {
    id: 'startswith',
    group: 'str',
    name: 's.startswith(), s.endswith()',
    meaning: 'Kiểm tra xâu bắt đầu, kết thúc bằng một đoạn nào đó.',
    code: `ten = "bai1.py"
print(ten.endswith(".py"))
print(ten.startswith("b"))
print(ten.startswith("a"))`,
    output: 'True\nTrue\nFalse',
    unit: 7,
    also: 'bắt đầu kết thúc bằng tiền tố hậu tố',
  },
  {
    id: 'isdigit',
    group: 'str',
    name: 's.isdigit(), s.isalpha()',
    meaning: 'Xâu có toàn chữ số không, có toàn chữ cái không.',
    code: `print("123".isdigit())
print("12a".isdigit())
print("abc".isalpha())`,
    output: 'True\nFalse\nTrue',
    note: '"-5".isdigit() là False vì có dấu trừ.',
    unit: 7,
    also: 'kiểm tra có phải số chữ cái',
  },
  {
    id: 'for-char',
    group: 'str',
    name: 'for c in s',
    meaning: 'Duyệt từng ký tự của xâu.',
    code: `dem = 0
for c in "banana":
    if c in "aeiou":
        dem += 1
print(dem)`,
    output: '3',
    unit: 7,
    also: 'duyệt ký tự đếm nguyên âm',
  },
  {
    id: 'str-align',
    group: 'str',
    name: 's.rjust(), s.ljust(), s.center()',
    meaning: 'Thêm ký tự cho đủ độ dài: vào bên trái, bên phải, hoặc cả hai bên.',
    code: `print("7".rjust(3, "0"))
print("an".ljust(5, ".") + "9")
print("an".center(6, "*"))`,
    output: '007\nan...9\n**an**',
    also: 'căn lề căn giữa thêm số 0',
  },
  {
    id: 'str-list',
    group: 'str',
    name: 'list(s)',
    meaning: 'Tách xâu thành danh sách từng ký tự để sửa, sửa xong thì nối lại.',
    code: `a = list("lan")
a[0] = "L"
print(a)
print("".join(a))`,
    output: "['L', 'a', 'n']\nLan",
    unit: 7,
    also: 'sửa ký tự trong xâu tách ký tự',
  },
  {
    id: 'str-compare',
    group: 'str',
    name: 'So sánh hai xâu',
    meaning: 'So từng ký tự từ trái sang, giống xếp từ trong từ điển. Chữ hoa đứng trước chữ thường.',
    code: `print("an" < "binh")
print("Z" < "a")
print("10" < "9")`,
    output: 'True\nTrue\nTrue',
    note: '"10" < "9" là True vì chỉ so ký tự "1" với "9". Muốn so như số thì đổi sang int trước.',
    unit: 7,
    also: 'thứ tự từ điển so sánh chuỗi',
  },

  // ===== Từ điển và tập hợp =====
  {
    id: 'dict',
    group: 'dict',
    name: '{khóa: giá trị}',
    meaning: 'Từ điển (dict): cất giá trị theo khóa, cần thì tra lại bằng khóa.',
    code: `diem = {"An": 8, "Bình": 9}
print(diem["An"])
print(len(diem))`,
    output: '8\n2',
    note: 'Tra khóa không có thì báo lỗi KeyError.',
    unit: 11,
    also: 'dict dictionary tra cứu',
  },
  {
    id: 'dict-set',
    group: 'dict',
    name: 'd[khóa] = giá trị',
    meaning: 'Thêm khóa mới, hoặc sửa giá trị nếu khóa đã có.',
    code: `gia = {"bút": 5}
gia["vở"] = 12
gia["bút"] = 6
print(gia)`,
    output: "{'bút': 6, 'vở': 12}",
    unit: 11,
    also: 'thêm sửa phần tử từ điển',
  },
  {
    id: 'dict-get',
    group: 'dict',
    name: 'd.get(khóa, mặc định)',
    meaning: 'Tra khóa, không có thì nhận giá trị mặc định thay vì báo lỗi.',
    code: `gia = {"bút": 5}
print(gia.get("bút", 0))
print(gia.get("tẩy", 0))`,
    output: '5\n0',
    unit: 11,
    also: 'tra an toàn khóa không có',
  },
  {
    id: 'dict-count',
    group: 'dict',
    name: 'd[x] = d.get(x, 0) + 1',
    meaning: 'Đếm mỗi thứ xuất hiện bao nhiêu lần.',
    code: `dem = {}
for c in "banana":
    dem[c] = dem.get(c, 0) + 1
print(dem)`,
    output: "{'b': 1, 'a': 3, 'n': 2}",
    unit: 11,
    also: 'đếm tần suất đếm số lần xuất hiện',
  },
  {
    id: 'dict-in',
    group: 'dict',
    name: 'khóa in d',
    meaning: 'Kiểm tra từ điển có khóa đó không.',
    code: `d = {"An": 8}
print("An" in d)
print(8 in d)`,
    output: 'True\nFalse',
    note: 'in chỉ xét khóa, không xét giá trị.',
    unit: 11,
    also: 'kiểm tra khóa có trong từ điển',
  },
  {
    id: 'dict-items',
    group: 'dict',
    name: 'd.items()',
    meaning: 'Duyệt từng cặp khóa và giá trị.',
    code: `diem = {"An": 8, "Bình": 9}
for ten, d in diem.items():
    print(ten, d)`,
    output: 'An 8\nBình 9',
    unit: 11,
    also: 'duyệt từ điển',
  },
  {
    id: 'dict-keys',
    group: 'dict',
    name: 'd.keys(), d.values()',
    meaning: 'Tất cả các khóa, tất cả các giá trị.',
    code: `diem = {"An": 8, "Bình": 9}
print(list(diem.keys()))
print(sum(diem.values()))`,
    output: "['An', 'Bình']\n17",
    unit: 11,
    also: 'danh sách khóa giá trị',
  },
  {
    id: 'dict-del',
    group: 'dict',
    name: 'del d[khóa]',
    meaning: 'Xóa một khóa cùng giá trị của nó.',
    code: `d = {"a": 1, "b": 2}
del d["a"]
print(d)`,
    output: "{'b': 2}",
    unit: 11,
    also: 'xóa khóa trong từ điển',
  },
  {
    id: 'dict-sort',
    group: 'dict',
    name: 'sorted(d.items(), key=...)',
    meaning: 'Xếp các cặp của từ điển theo giá trị.',
    code: `dem = {"a": 3, "b": 1, "c": 5}
xep = sorted(dem.items(), key=lambda x: -x[1])
print(xep)
print(xep[0][0])`,
    output: "[('c', 5), ('a', 3), ('b', 1)]\nc",
    unit: 13,
    also: 'sắp xếp từ điển theo giá trị nhiều nhất',
  },
  {
    id: 'set',
    group: 'dict',
    name: 'set()',
    meaning: 'Tập hợp: mỗi giá trị chỉ có một lần, không có thứ tự.',
    code: `a = [3, 1, 3, 2, 1]
s = set(a)
print(len(s))
print(sorted(s))`,
    output: '3\n[1, 2, 3]',
    note: 'Tập rỗng phải viết set(), còn {} là từ điển rỗng.',
    unit: 11,
    also: 'bỏ trùng lặp số giá trị khác nhau tập hợp',
  },
  {
    id: 'set-add',
    group: 'dict',
    name: 's.add(x), s.discard(x)',
    meaning: 'Thêm vào, bỏ ra khỏi tập hợp. Thêm thứ đã có thì tập không đổi.',
    code: `s = {1, 2}
s.add(5)
s.add(1)
s.discard(2)
print(sorted(s))`,
    output: '[1, 5]',
    unit: 11,
    also: 'thêm xóa phần tử tập hợp',
  },
  {
    id: 'set-ops',
    group: 'dict',
    name: 'a & b, a | b, a - b',
    meaning: 'Phần chung của hai tập, gộp hai tập, phần có ở a mà không có ở b.',
    code: `a = {1, 2, 3}
b = {2, 3, 4}
print(sorted(a & b))
print(sorted(a | b))
print(sorted(a - b))`,
    output: '[2, 3]\n[1, 2, 3, 4]\n[1]',
    unit: 11,
    also: 'giao hợp hiệu của tập hợp',
  },

  // ===== Hàm và bắt lỗi =====
  {
    id: 'def',
    group: 'def',
    name: 'def',
    form: 'def tên_hàm(tham_số):\n    việc_cần_làm',
    meaning: 'Đặt tên cho một đoạn lệnh để gọi lại nhiều lần.',
    code: `def chao(ten):
    print("Chào", ten)

chao("An")
chao("Bình")`,
    output: 'Chào An\nChào Bình',
    note: 'Viết def xong mà không gọi thì hàm không chạy.',
    unit: 8,
    also: 'tạo hàm định nghĩa hàm chương trình con',
  },
  {
    id: 'return',
    group: 'def',
    name: 'return',
    meaning: 'Trả kết quả về nơi gọi hàm và kết thúc hàm.',
    code: `def dien_tich(d, r):
    return d * r

s = dien_tich(4, 5)
print(s)`,
    output: '20',
    note: 'print chỉ in ra chứ không trả về gì. Hàm không có return thì trả về None.',
    unit: 8,
    also: 'trả về kết quả của hàm',
  },
  {
    id: 'return-many',
    group: 'def',
    name: 'return a, b',
    meaning: 'Trả về nhiều giá trị cùng lúc.',
    code: `def chia(a, b):
    return a // b, a % b

thuong, du = chia(17, 5)
print(thuong, du)`,
    output: '3 2',
    unit: 8,
    also: 'trả về nhiều giá trị',
  },
  {
    id: 'default-arg',
    group: 'def',
    name: 'def f(a, n=2)',
    meaning: 'Tham số có sẵn giá trị, khi gọi hàm có thể bỏ qua.',
    code: `def luy_thua(a, n=2):
    return a ** n

print(luy_thua(5))
print(luy_thua(2, 3))`,
    output: '25\n8',
    unit: 8,
    also: 'tham số mặc định',
  },
  {
    id: 'global',
    group: 'def',
    name: 'global',
    meaning: 'Cho phép hàm sửa một biến nằm ngoài hàm.',
    code: `dem = 0

def them():
    global dem
    dem += 1

them()
them()
print(dem)`,
    output: '2',
    note: 'Nên truyền tham số và dùng return, chỉ dùng global khi thật cần.',
    unit: 8,
    also: 'biến toàn cục biến ngoài hàm',
  },
  {
    id: 'lambda',
    group: 'def',
    name: 'lambda',
    meaning: 'Hàm ngắn viết trên một dòng, hay dùng làm tiêu chí sắp xếp.',
    code: `gap_doi = lambda x: x * 2
print(gap_doi(5))
print(sorted([-3, 1, -2], key=lambda x: abs(x)))`,
    output: '10\n[1, -2, -3]',
    unit: 13,
    also: 'hàm vô danh hàm một dòng',
  },
  {
    id: 'none',
    group: 'def',
    name: 'None',
    meaning: 'Giá trị đặc biệt, nghĩa là chưa có gì.',
    code: `ket_qua = None
if ket_qua is None:
    print("Chưa có")`,
    output: 'Chưa có',
    unit: 8,
    also: 'rỗng không có giá trị',
  },
  {
    id: 'try',
    group: 'def',
    name: 'try ... except',
    form: 'try:\n    việc_có_thể_lỗi\nexcept TênLỗi:\n    việc_làm_khi_lỗi',
    meaning: 'Chạy thử, gặp lỗi thì làm phần except thay vì dừng chương trình.',
    code: `try:
    n = int("abc")
    print(n)
except ValueError:
    print("Không phải số")`,
    output: 'Không phải số',
    note: 'Nên ghi rõ tên lỗi, để không che mất lỗi khác.',
    unit: 8,
    also: 'bắt lỗi ngoại lệ xử lý lỗi',
  },
  {
    id: 'assert',
    group: 'def',
    name: 'assert',
    meaning: 'Kiểm tra một điều phải đúng. Đúng thì chạy tiếp, sai thì dừng và báo AssertionError.',
    code: `def gap_doi(x):
    return x * 2

assert gap_doi(3) == 6
assert gap_doi(0) == 0
print("Đạt mọi test")`,
    output: 'Đạt mọi test',
    unit: 10,
    also: 'kiểm thử test hàm',
  },
  {
    id: 'recursion',
    group: 'def',
    name: 'Đệ quy',
    meaning: 'Hàm tự gọi lại chính nó với bài toán nhỏ hơn.',
    code: `def giai_thua(n):
    if n <= 1:
        return 1
    return n * giai_thua(n - 1)

print(giai_thua(5))`,
    output: '120',
    note: 'Phải có trường hợp dừng, nếu không sẽ báo lỗi RecursionError.',
    unit: 15,
    also: 'hàm gọi chính nó giai thừa',
  },

  // ===== Thư viện =====
  {
    id: 'import',
    group: 'lib',
    name: 'import',
    form: 'import tên_thư_viện\nfrom tên_thư_viện import tên_hàm',
    meaning: 'Nạp thư viện để dùng các hàm có sẵn trong đó.',
    code: `import math
from math import sqrt

print(math.floor(3.7))
print(sqrt(16))`,
    output: '3\n4.0',
    note: 'Dùng import math thì phải ghi math. ở trước tên hàm.',
    unit: 9,
    also: 'nạp thư viện module',
  },
  {
    id: 'sqrt',
    group: 'lib',
    name: 'math.sqrt(), math.isqrt()',
    meaning: 'Căn bậc hai. isqrt cho phần nguyên của căn, luôn chính xác.',
    code: `import math
print(math.sqrt(25))
print(math.isqrt(30))`,
    output: '5.0\n5',
    unit: 9,
    also: 'căn bậc hai số chính phương',
  },
  {
    id: 'ceil',
    group: 'lib',
    name: 'math.floor(), math.ceil()',
    meaning: 'Làm tròn xuống, làm tròn lên.',
    code: `import math
print(math.floor(3.7))
print(math.ceil(3.2))`,
    output: '3\n4',
    note: 'Chia số nguyên rồi làm tròn lên có thể viết (a + b - 1) // b.',
    unit: 9,
    also: 'làm tròn lên làm tròn xuống',
  },
  {
    id: 'pi',
    group: 'lib',
    name: 'math.pi',
    meaning: 'Số pi, khoảng 3.14159.',
    code: `import math
r = 2
print(round(math.pi * r * r, 2))`,
    output: '12.57',
    unit: 9,
    also: 'số pi diện tích hình tròn',
  },
  {
    id: 'gcd',
    group: 'lib',
    name: 'math.gcd(), math.lcm()',
    meaning: 'Ước chung lớn nhất, bội chung nhỏ nhất.',
    code: `import math
print(math.gcd(12, 18))
print(math.lcm(4, 6))`,
    output: '6\n12',
    unit: 9,
    also: 'ƯCLN BCNN ước chung bội chung',
  },
  {
    id: 'comb',
    group: 'lib',
    name: 'math.factorial(), math.comb()',
    meaning: 'Giai thừa, số cách chọn k trong n vật.',
    code: `import math
print(math.factorial(5))
print(math.comb(5, 2))`,
    output: '120\n10',
    unit: 18,
    also: 'giai thừa tổ hợp chập k',
  },
  {
    id: 'randint',
    group: 'lib',
    name: 'random.randint(a, b)',
    meaning: 'Một số nguyên ngẫu nhiên từ a tới b, tính cả a và b.',
    code: `import random
x = random.randint(1, 6)
print(1 <= x <= 6)`,
    output: 'True',
    unit: 9,
    also: 'số ngẫu nhiên tung xúc xắc',
  },
  {
    id: 'choice',
    group: 'lib',
    name: 'random.choice(), random.shuffle()',
    meaning: 'Chọn ngẫu nhiên một phần tử, xáo trộn cả danh sách.',
    code: `import random
a = [1, 2, 3]
print(random.choice(a) in a)
random.shuffle(a)
print(sorted(a))`,
    output: 'True\n[1, 2, 3]',
    unit: 9,
    also: 'bốc thăm xáo trộn ngẫu nhiên',
  },
  {
    id: 'counter',
    group: 'lib',
    name: 'Counter()',
    meaning: 'Đếm nhanh số lần xuất hiện của từng thứ.',
    code: `from collections import Counter
dem = Counter("banana")
print(dem["a"])
print(dem.most_common(1))`,
    output: "3\n[('a', 3)]",
    unit: 22,
    also: 'đếm tần suất xuất hiện nhiều nhất',
  },
  {
    id: 'defaultdict',
    group: 'lib',
    name: 'defaultdict()',
    meaning: 'Từ điển tự tạo giá trị ban đầu khi gặp khóa mới.',
    code: `from collections import defaultdict
nhom = defaultdict(list)
nhom["10A"].append("An")
nhom["10A"].append("Chi")
print(nhom["10A"])
print(nhom["10B"])`,
    output: "['An', 'Chi']\n[]",
    also: 'gom nhóm từ điển danh sách kề',
  },
  {
    id: 'deque',
    group: 'lib',
    name: 'deque()',
    meaning: 'Hàng đợi hai đầu: thêm và lấy ở cả hai đầu đều rất nhanh.',
    code: `from collections import deque
q = deque([1, 2])
q.append(3)
print(q.popleft())
print(len(q))`,
    output: '1\n2',
    unit: 16,
    also: 'hàng đợi queue bfs',
  },
  {
    id: 'heapq',
    group: 'lib',
    name: 'heapq',
    meaning: 'Hàng đợi ưu tiên: lúc nào cũng lấy ra số nhỏ nhất.',
    code: `import heapq
h = []
for x in [5, 2, 8]:
    heapq.heappush(h, x)
print(heapq.heappop(h))
print(heapq.heappop(h))`,
    output: '2\n5',
    note: 'Cần lấy số lớn nhất thì đẩy số đối vào: heappush(h, -x).',
    unit: 20,
    also: 'hàng đợi ưu tiên heap đống dijkstra',
  },
  {
    id: 'bisect',
    group: 'lib',
    name: 'bisect_left(), bisect_right()',
    meaning: 'Tìm nhị phân trong danh sách đã sắp xếp: có bao nhiêu số nhỏ hơn x, bao nhiêu số không lớn hơn x.',
    code: `from bisect import bisect_left, bisect_right
a = [1, 3, 3, 7]
print(bisect_left(a, 3))
print(bisect_right(a, 3))`,
    output: '1\n3',
    unit: 13,
    also: 'tìm kiếm nhị phân đếm số nhỏ hơn',
  },
  {
    id: 'permutations',
    group: 'lib',
    name: 'permutations(), combinations()',
    meaning: 'Mọi cách xếp thứ tự, mọi cách chọn không kể thứ tự.',
    code: `from itertools import combinations, permutations
print(len(list(permutations([1, 2, 3]))))
print(list(combinations("abc", 2)))`,
    output: "6\n[('a', 'b'), ('a', 'c'), ('b', 'c')]",
    unit: 18,
    also: 'hoán vị tổ hợp liệt kê',
  },
  {
    id: 'lru-cache',
    group: 'lib',
    name: '@lru_cache',
    meaning: 'Ghi nhớ kết quả của hàm, lần sau gọi với cùng tham số thì không tính lại.',
    code: `from functools import lru_cache

@lru_cache(None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))`,
    output: '12586269025',
    unit: 15,
    also: 'đệ quy có nhớ fibonacci',
  },
  {
    id: 'date',
    group: 'lib',
    name: 'date()',
    meaning: 'Ngày tháng, trừ được cho nhau để biết cách nhau bao nhiêu ngày.',
    code: `from datetime import date
tet = date(2027, 2, 6)
hom_nay = date(2026, 12, 25)
print((tet - hom_nay).days)`,
    output: '43',
    also: 'datetime ngày tháng đếm ngày',
  },
  {
    id: 'sys-stdin',
    group: 'lib',
    name: 'sys.stdin.read()',
    meaning: 'Đọc toàn bộ dữ liệu một lần, nhanh hơn hẳn input() khi có rất nhiều dòng.',
    code: `import sys
a = list(map(int, sys.stdin.read().split()))
print(len(a), sum(a))`,
    stdin: '1 2\n3 4',
    output: '4 10',
    unit: 23,
    also: 'đọc nhanh dữ liệu lớn',
  },
  {
    id: 'recursionlimit',
    group: 'lib',
    name: 'sys.setrecursionlimit()',
    meaning: 'Cho phép đệ quy sâu hơn mức mặc định khoảng 1000 lần gọi.',
    code: `import sys
sys.setrecursionlimit(10000)

def tong(n):
    if n == 0:
        return 0
    return n + tong(n - 1)

print(tong(2000))`,
    output: '2001000',
    unit: 15,
    also: 'đệ quy sâu RecursionError',
  },

  // ===== Đọc ghi tệp =====
  {
    id: 'open-write',
    group: 'file',
    name: 'open(tên, "w")',
    meaning: 'Mở tệp để ghi. Nội dung cũ trong tệp bị xóa.',
    code: `with open("ketqua.txt", "w") as f:
    print(42, file=f)
    f.write("xong")

with open("ketqua.txt") as f:
    print(f.read())`,
    output: '42\nxong',
    note: 'Muốn ghi thêm vào cuối tệp thì dùng "a". Tệp có tiếng Việt thì thêm encoding="utf-8".',
    unit: 23,
    also: 'ghi tệp file xuất ra tệp out',
  },
  {
    id: 'open-read',
    group: 'file',
    name: 'open(tên)',
    meaning: 'Mở tệp để đọc. f.read() đọc hết cả tệp thành một xâu.',
    code: `with open("so.txt", "w") as f:
    f.write("3 4\\n5")

with open("so.txt") as f:
    a = list(map(int, f.read().split()))
print(a)`,
    output: '[3, 4, 5]',
    note: 'Dùng with thì tệp tự đóng khi xong việc.',
    unit: 23,
    also: 'đọc tệp file inp',
  },
  {
    id: 'readline',
    group: 'file',
    name: 'for dòng in f',
    meaning: 'Đọc tệp từng dòng. f.readline() đọc đúng một dòng.',
    code: `with open("ds.txt", "w") as f:
    f.write("An\\nBinh\\n")

with open("ds.txt") as f:
    for dong in f:
        print("Chào", dong.strip())`,
    output: 'Chào An\nChào Binh',
    note: 'Mỗi dòng đọc lên còn kèm dấu xuống dòng, dùng strip() để bỏ.',
    unit: 23,
    also: 'đọc từng dòng trong tệp',
  },

  // ===== Mẫu code hay dùng =====
  {
    id: 'p-sum',
    group: 'pattern',
    name: 'Cộng dồn',
    meaning: 'Biến tổng bắt đầu từ 0, mỗi lượt cộng thêm một số.',
    code: `n = 5
tong = 0
for i in range(1, n + 1):
    tong += i
print(tong)`,
    output: '15',
    note: 'Dòng tong = 0 phải nằm trước vòng lặp. Tính tích thì bắt đầu từ 1.',
    unit: 4,
    also: 'tính tổng từ 1 đến n',
  },
  {
    id: 'p-count',
    group: 'pattern',
    name: 'Đếm theo điều kiện',
    meaning: 'Gặp phần tử thỏa điều kiện thì tăng biến đếm thêm 1.',
    code: `a = [4, 7, 6, 9]
dem = 0
for x in a:
    if x % 2 == 0:
        dem += 1
print(dem)`,
    output: '2',
    unit: 4,
    also: 'đếm số chẵn đếm phần tử',
  },
  {
    id: 'p-max',
    group: 'pattern',
    name: 'Tìm số lớn nhất',
    meaning: 'Giữ số lớn nhất từng gặp, thấy số lớn hơn thì thay.',
    code: `a = [4, 9, 6]
lon = a[0]
for x in a:
    if x > lon:
        lon = x
print(lon)`,
    output: '9',
    note: 'Bắt đầu bằng phần tử đầu tiên, đừng bắt đầu bằng 0 vì cả dãy có thể là số âm.',
    unit: 6,
    also: 'tìm max giá trị lớn nhất',
  },
  {
    id: 'p-max2',
    group: 'pattern',
    name: 'Tìm hai số lớn nhất',
    meaning: 'Gặp số lớn hơn số nhất thì số nhất cũ tụt xuống nhì.',
    code: `a = [4, 9, 6, 9]
nhat = nhi = -10**18
for x in a:
    if x > nhat:
        nhat, nhi = x, nhat
    elif x > nhi:
        nhi = x
print(nhat, nhi)`,
    output: '9 9',
    note: 'Đề hỏi số lớn nhì khác số lớn nhất thì thêm điều kiện x < nhat ở elif.',
    unit: 6,
    also: 'số lớn thứ hai lớn nhì',
  },
  {
    id: 'p-digits',
    group: 'pattern',
    name: 'Tách từng chữ số',
    meaning: 'n % 10 là chữ số cuối, n // 10 là phần còn lại.',
    code: `n = 2026
tong = 0
while n > 0:
    tong += n % 10
    n //= 10
print(tong)`,
    output: '10',
    note: 'Số 0 thì vòng lặp không chạy lần nào, nhớ xét riêng nếu cần đếm chữ số.',
    unit: 5,
    also: 'tổng chữ số đếm chữ số',
  },
  {
    id: 'p-reverse-number',
    group: 'pattern',
    name: 'Đảo ngược một số',
    meaning: 'Mỗi lượt lấy chữ số cuối ghép vào sau số mới.',
    code: `n = 1234
dao = 0
while n > 0:
    dao = dao * 10 + n % 10
    n //= 10
print(dao)`,
    output: '4321',
    unit: 5,
    also: 'số đối xứng palindrome viết ngược',
  },
  {
    id: 'p-divisors',
    group: 'pattern',
    name: 'Liệt kê các ước',
    meaning: 'Thử từng số từ 1 tới n, số nào chia hết thì lấy.',
    code: `n = 12
uoc = []
for i in range(1, n + 1):
    if n % i == 0:
        uoc.append(i)
print(uoc)`,
    output: '[1, 2, 3, 4, 6, 12]',
    note: 'n lớn thì chỉ thử tới căn bậc hai của n, mỗi ước i cho thêm ước n // i.',
    unit: 6,
    also: 'ước số chia hết',
  },
  {
    id: 'p-prime',
    group: 'pattern',
    name: 'Kiểm tra số nguyên tố',
    meaning: 'Thử chia từ 2 tới căn bậc hai của n, chia hết là không phải số nguyên tố.',
    code: `def la_nguyen_to(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True

print(la_nguyen_to(17), la_nguyen_to(21))`,
    output: 'True False',
    note: 'Số 0 và 1 không phải số nguyên tố.',
    unit: 8,
    also: 'snt nguyên tố',
  },
  {
    id: 'p-sieve',
    group: 'pattern',
    name: 'Sàng số nguyên tố',
    meaning: 'Tìm mọi số nguyên tố tới n: giữ lại số nhỏ nhất chưa bị gạch rồi gạch các bội của nó.',
    code: `n = 20
la_nt = [True] * (n + 1)
la_nt[0] = la_nt[1] = False
for i in range(2, n + 1):
    if la_nt[i]:
        for j in range(i * i, n + 1, i):
            la_nt[j] = False
print([i for i in range(n + 1) if la_nt[i]])`,
    output: '[2, 3, 5, 7, 11, 13, 17, 19]',
    unit: 14,
    also: 'eratosthenes sàng',
  },
  {
    id: 'p-euclid',
    group: 'pattern',
    name: 'Thuật toán Euclid',
    meaning: 'Tìm ước chung lớn nhất: thay cặp (a, b) bằng (b, a % b) cho tới khi b bằng 0.',
    code: `a, b = 48, 18
while b > 0:
    a, b = b, a % b
print(a)`,
    output: '6',
    unit: 5,
    also: 'ƯCLN ước chung lớn nhất',
  },
  {
    id: 'p-read-table',
    group: 'pattern',
    name: 'Đọc bảng n hàng',
    meaning: 'Dòng đầu là số hàng, mỗi dòng sau là một hàng của bảng.',
    code: `n = int(input())
b = []
for _ in range(n):
    b.append(list(map(int, input().split())))
print(b)`,
    stdin: '2\n1 2 3\n4 5 6',
    output: '[[1, 2, 3], [4, 5, 6]]',
    unit: 12,
    also: 'nhập ma trận mảng hai chiều',
  },
  {
    id: 'p-binary',
    group: 'pattern',
    name: 'Tìm kiếm nhị phân',
    meaning: 'Danh sách đã sắp xếp: mỗi lần so với số ở giữa rồi bỏ đi một nửa.',
    code: `a = [1, 4, 6, 9, 12]
x = 9
trai, phai = 0, len(a) - 1
vi_tri = -1
while trai <= phai:
    giua = (trai + phai) // 2
    if a[giua] == x:
        vi_tri = giua
        break
    if a[giua] < x:
        trai = giua + 1
    else:
        phai = giua - 1
print(vi_tri)`,
    output: '3',
    unit: 13,
    also: 'binary search chia đôi',
  },
  {
    id: 'p-prefix',
    group: 'pattern',
    name: 'Mảng cộng dồn',
    meaning: 'p[i] là tổng i số đầu tiên. Tổng từ vị trí l tới r bằng p[r + 1] - p[l].',
    code: `a = [3, 1, 4, 1, 5]
p = [0]
for x in a:
    p.append(p[-1] + x)
print(p)
print(p[4] - p[1])`,
    output: '[0, 3, 4, 8, 9, 14]\n6',
    unit: 14,
    also: 'prefix sum tổng đoạn con',
  },
  {
    id: 'p-two-pointers',
    group: 'pattern',
    name: 'Hai con trỏ',
    meaning: 'Dãy đã sắp xếp, tìm hai số có tổng cho trước: tổng nhỏ quá thì dời đầu trái, lớn quá thì dời đầu phải.',
    code: `a = [1, 3, 4, 7, 9]
can = 11
i, j = 0, len(a) - 1
while i < j:
    tong = a[i] + a[j]
    if tong == can:
        print(a[i], a[j])
        break
    if tong < can:
        i += 1
    else:
        j -= 1`,
    output: '4 7',
    unit: 14,
    also: 'two pointers cặp số có tổng',
  },
  {
    id: 'p-bfs',
    group: 'pattern',
    name: 'Duyệt đồ thị BFS',
    meaning: 'Đi theo từng lớp từ điểm xuất phát, được luôn số bước ít nhất tới mỗi đỉnh.',
    code: `from collections import deque
ke = {1: [2, 3], 2: [4], 3: [4], 4: []}
xa = {1: 0}
q = deque([1])
while q:
    u = q.popleft()
    for v in ke[u]:
        if v not in xa:
            xa[v] = xa[u] + 1
            q.append(v)
print(xa)`,
    output: '{1: 0, 2: 1, 3: 1, 4: 2}',
    unit: 16,
    also: 'duyệt theo chiều rộng đường đi ít bước nhất đồ thị',
  },
  {
    id: 'p-dp',
    group: 'pattern',
    name: 'Quy hoạch động',
    meaning: 'Tính bài nhỏ trước, cất vào bảng, bài lớn lấy lại dùng. Ví dụ: số cách lên n bậc thang, mỗi bước 1 hoặc 2 bậc.',
    code: `n = 6
cach = [1, 1] + [0] * (n - 1)
for i in range(2, n + 1):
    cach[i] = cach[i - 1] + cach[i - 2]
print(cach[n])`,
    output: '13',
    unit: 17,
    also: 'dp dynamic programming leo cầu thang',
  },
];
