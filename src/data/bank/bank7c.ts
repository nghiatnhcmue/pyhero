import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank7c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b7-61', 'Độ dài xâu', 'Dấu cách có được tính không? Kết quả là gì?', 's = "a b c"\nprint(len(s))', ['5', '3', '6', '4'], 'Mỗi dấu cách cũng là một ký tự: 3 chữ cái và 2 dấu cách.'),
    out('b7-62', 'Lấy từng ký tự', 'Chỉ số bắt đầu từ 0. Kết quả là gì?', 's = "Bibi"\nprint(s[0] + s[3])', ['Bi', 'BB', 'Bb', 'ib'], 's[0] là B, s[3] là i.'),
    quiz('b7-63', 'Chữ hoa, chữ thường', 'Phương thức nào đổi cả xâu thành chữ in hoa?', ['s.upper()', 's.lower()', 's.title()', 's.isupper()'], 'upper() cho chữ hoa. isupper() chỉ kiểm tra và trả về True hoặc False.'),
    fill('b7-64', 'Cắt khoảng trắng hai đầu', 'Điền tên phương thức để in ra [Lan]:', 'ten = "  Lan "\nprint("[" + ten.{{0}}() + "]")', ['strip', 'lower', 'split', 'title'], 'strip() bỏ dấu cách ở hai đầu, không đụng tới khoảng trắng ở giữa.'),
    bug('b7-65', 'Chỉ số vượt quá xâu', 'Chương trình dừng ở dòng 2. Chọn cách sửa để in ký tự cuối (n):', 's = "Python"\nprint(s[6])', 2, ['IndexError: string index out of range', 'Xâu dài 6 nên chỉ số lớn nhất là 5.'], ['print(s[-1])', 'print(s[len(s)])', 'print(s[7])', 'print(s[-6])'], 'n', 'Ký tự cuối là s[-1] hoặc s[len(s) - 1].'),
  ]),
  ...level<Exercise>(2, [
    out('b7-66', 'Cắt lát xâu', 'Lấy từ vị trí 2 đến trước vị trí 5. Kết quả là gì?', 's = "PYHERO"\nprint(s[2:5])', ['HER', 'YHER', 'HERO', 'YHE'], 'Các vị trí 2, 3, 4 là H, E, R.'),
    out('b7-67', 'Đếm xâu con', 'count() đếm số lần xuất hiện. Kết quả là gì?', 's = "banana"\nprint(s.count("a"), s.count("an"))', ['3 2', '3 1', '2 2', '3 3'], 'Chữ a xuất hiện 3 lần, cụm an xuất hiện 2 lần.'),
    fill('b7-68', 'Kiểm tra đuôi tệp', 'Điền phương thức để kiểm tra tên tệp có kết thúc bằng .py không (in ra True):', 'ten = "bai1.py"\nprint(ten.{{0}}(".py"))', ['endswith', 'startswith', 'find', 'count'], 'endswith() xét phần cuối, startswith() xét phần đầu. find() trả về vị trí 4.'),
    quiz('b7-69', 'Tách xâu', '"3-5-7".split("-") cho kết quả nào?', ['["3", "5", "7"]', '[3, 5, 7]', '"357"', '["3-5-7"]'], 'split() luôn trả về danh sách các xâu. Muốn có số thì phải ép kiểu.'),
    bug('b7-70', 'Nối số vào xâu', 'Chương trình dừng ở dòng 2. Chọn cách sửa để in Lớp 10:', 'so = 10\nprint("Lớp " + so)', 2, ['TypeError: can only concatenate str (not "int") to str', 'Phép + không nối được xâu với số nguyên.'], ['print(f"Lớp {so}")', 'print("Lớp " + "so")', 'print("Lớp {so}")', 'print("Lớp " * so)'], 'Lớp 10', 'f-string đưa giá trị vào xâu. Có thể viết "Lớp " + str(so).'),
  ]),
  ...level<Exercise>(3, [
    out('b7-71', 'Chữ cái đầu của từng từ', 'Ghép ký tự đầu của mỗi từ. Kết quả là gì?', 'ten = "Trần Văn An"\nkq = ""\nfor tu in ten.split():\n    kq += tu[0]\nprint(kq)', ['TVA', 'T V A', 'Trần', 'nnn'], 'split() cho ba từ, lấy tu[0] của từng từ rồi nối liền.'),
    out('b7-72', 'Mã của ký tự', 'ord() cho mã số, chr() đổi mã thành ký tự. Kết quả là gì?', 's = "abc"\nkq = ""\nfor c in s:\n    kq += chr(ord(c) + 1)\nprint(kq)', ['bcd', 'abc1', 'zab', '98 99 100'], 'Tăng mã lên 1 thì được chữ cái kế tiếp.'),
    order('b7-73', 'Đếm số từ dài', 'Biến s chứa một câu. Sắp xếp để in số từ có từ 4 chữ cái trở lên:', 'dem = 0\nfor tu in s.split():\n    if len(tu) >= 4:\n        dem += 1\nprint(dem)', '2', 'Tách câu thành các từ rồi xét độ dài từng từ.', { verify: { before: 's = "hôm nay trời nắng to"' } }),
    bug('b7-74', 'Quên cất kết quả của replace', 'Cần in 2026/12/25 nhưng chương trình in 2026-12-25. Sửa dòng 2:', 's = "2026-12-25"\ns.replace("-", "/")\nprint(s)', 2, ['Không có thông báo lỗi, nhưng in ra 2026-12-25 thay vì 2026/12/25', 'replace() trả về xâu mới, xâu cũ giữ nguyên.'], ['s = s.replace("-", "/")', 's = s.replace("/", "-")', 'print(s.replace("-", "/"))', 's = s.replace("-", "/", 1)'], '2026/12/25', 'Xâu không sửa được tại chỗ, phải gán kết quả lại cho biến.'),
    quiz('b7-75', 'So sánh hai xâu', 'Phép so sánh nào giữa hai xâu là đúng?', ['"an" < "ba"', '"Z" > "a"', '"100" > "20"', '"An" == "an"'], 'Xâu được so từng ký tự theo mã. Chữ hoa có mã nhỏ hơn chữ thường, "1" nhỏ hơn "2".'),
  ]),
  ...level<Exercise>(4, [
    out('b7-76', 'Nén xâu', 'Đếm các ký tự giống nhau đứng liền. Kết quả là gì?', 's = "aaabcc"\nkq = ""\ni = 0\nwhile i < len(s):\n    j = i\n    while j < len(s) and s[j] == s[i]:\n        j += 1\n    kq += s[i] + str(j - i)\n    i = j\nprint(kq)', ['a3b1c2', 'a3bc2', '3a1b2c', 'a2b0c1'], 'Mỗi nhóm được viết thành ký tự và số lần: a 3 lần, b 1 lần, c 2 lần.'),
    out('b7-77', 'Căn lề trong f-string', 'Dấu < và > cho biết canh trái hay phải trong 5 ô. Kết quả là gì?', 'print(f"[{"ab":<5}][{7:>5}]")', ['[ab   ][    7]', '[   ab][7    ]', '[ab][7]', '[ab   ][7    ]'], '<5 canh trái, thêm dấu cách bên phải. >5 canh phải, thêm dấu cách bên trái.'),
    bug('b7-78', 'Kiểm tra xâu đối xứng', 'Chương trình phải in True với "Radar" (không phân biệt hoa thường) nhưng in False. Sửa dòng 2:', 's = "Radar"\nt = s\nprint(t == t[::-1])', 2, ['Không có thông báo lỗi, nhưng in ra False thay vì True', 'R và r là hai ký tự khác nhau.'], ['t = s.lower()', 't = s.strip()', 't = s[1:]', 't = s.title()'], 'True', 'Đưa cả xâu về chữ thường rồi mới so sánh.'),
  ]),
  ...level<Exercise>(5, [
    out('b7-79', 'Mã Caesar có vòng', 'Dịch 3 chữ cái, hết z thì quay lại a. Kết quả là gì?', 's = "xyz"\nkq = ""\nfor c in s:\n    kq += chr((ord(c) - 97 + 3) % 26 + 97)\nprint(kq)', ['abc', 'uvw', '{|}', 'bcd'], 'Vị trí của x, y, z là 23, 24, 25. Cộng 3 rồi lấy dư cho 26 được 0, 1, 2.'),
    quiz('b7-80', 'Hai xâu đảo chữ', 'Cách nào kiểm tra hai xâu a và b gồm cùng các chữ cái, chỉ khác thứ tự (ví dụ "listen" và "silent")?', ['sorted(a) == sorted(b)', 'set(a) == set(b)', 'len(a) == len(b)', 'a == b[::-1]'], 'Sắp xếp xong thì hai xâu phải giống hệt nhau. set() làm mất số lần lặp nên "aab" và "abb" bị coi là giống.'),
  ]),
];
