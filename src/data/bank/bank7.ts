import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank7: Exercise[] = [
  ...level<Exercise>(1, [
    out('b7-01', 'Chỉ số trong xâu', 'Ký tự nào được in ra?', 's = "Python"\nprint(s[0], s[-1])', ['P n', 'P o', 'y n', 'Python'], 's[0] là ký tự đầu tiên, s[-1] là ký tự cuối cùng.'),
    quiz('b7-02', 'Độ dài của xâu', 'len("Tin học 10") cho kết quả bao nhiêu?', ['10', '8', '9', '3'], 'Dấu cách cũng được tính: Tin (3) + cách (1) + học (3) + cách (1) + 10 (2) = 10.'),
    fill('b7-03', 'Chuỗi f-string', 'Điền ký tự để in ra Xin chào Lan:', 'ten = "Lan"\nprint({{0}}"Xin chào {ten}")', ['f', 's', 'r', 'b'], 'Chữ f đứng trước dấu nháy cho phép chèn giá trị biến bằng cặp ngoặc { }.'),
    tokens('b7-04', 'Đổi sang chữ hoa', 'Ghép lệnh in xâu s ở dạng chữ hoa:', ['print', '(', 's', '.', 'upper', '(', ')', ')'], ['upper(s)', 'lower'], 'upper() là phương thức của xâu nên viết sau dấu chấm: s.upper().'),
    prog('b7-05', 'Chuỗi f-string', 'Lời chào kèm tuổi', 'Dòng đầu là tên, dòng sau là tuổi. In ra câu theo mẫu: Chào Lan, bạn 15 tuổi.', 'f-string chèn được nhiều biến trong cùng một câu, giữ nguyên dấu câu.', {
      io: [['Lan\n15', 'Chào Lan, bạn 15 tuổi.'], ['Minh Anh\n9', 'Chào Minh Anh, bạn 9 tuổi.'], ['Tú\n100', 'Chào Tú, bạn 100 tuổi.', 'Tuổi có ba chữ số.'], ['Nguyễn Văn An\n9', 'Chào Nguyễn Văn An, bạn 9 tuổi.', 'Tên có nhiều từ.'], ['Bi\n100', 'Chào Bi, bạn 100 tuổi.', 'Tuổi có ba chữ số.']],
      start: 'ten = input()\ntuoi = input()\n',
      sol: 'ten = input()\ntuoi = input()\nprint(f"Chào {ten}, bạn {tuoi} tuổi.")',
      hints: ['Viết f"..." và đặt tên biến trong ngoặc nhọn.', 'Chú ý dấu phẩy và dấu chấm trong câu mẫu.'],
    }),
    prog('b7-06', 'Duyệt ký tự', 'Viết dọc', 'Đọc một từ. In từng ký tự của từ đó trên một dòng.', 'for lần lượt lấy từng ký tự của xâu.', {
      io: [['mưa', 'm\nư\na'], ['A', 'A'], ['Python', 'P\ny\nt\nh\no\nn', 'Từ dài hơn.'], ['a', 'a', 'Từ chỉ có một chữ.'], ['aa', 'a\na', 'Hai chữ giống nhau.']],
      start: 's = input()\n',
      sol: 's = input()\nfor c in s:\n    print(c)',
      hints: ['Viết for c in s: rồi in c.', 'Không cần dùng chỉ số.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b7-07', 'Cắt lát xâu', 'Lát cắt không lấy ký tự ở chỉ số kết thúc. Kết quả là gì?', 's = "lập trình"\nprint(s[:3])\nprint(s[4:])', ['lập\ntrình', 'lập \ntrình', 'lậ\n trình', 'lập\nrình'], 's[:3] lấy chỉ số 0, 1, 2. Chỉ số 3 là dấu cách, nên s[4:] bắt đầu từ chữ t.'),
    out('b7-08', 'Thay thế trong xâu', 'replace() tạo ra xâu mới. Kết quả là gì?', 's = "ba ba"\nt = s.replace("a", "o")\nprint(s, t)', ['ba ba bo bo', 'bo bo bo bo', 'ba ba bo ba', 'bo bo ba ba'], 's không thay đổi. t là xâu mới, trong đó mọi chữ a đều được thay.'),
    bug('b7-09', 'Xâu không sửa được tại chỗ', 'Cần đổi chữ cái đầu thành T. Chương trình dừng ở dòng 2. Sửa thế nào?', 's = "tin học"\ns[0] = "T"\nprint(s)', 2, ["TypeError: 'str' object does not support item assignment", 'Không thể gán lại từng ký tự của xâu.'], ['s = "T" + s[1:]', 's[1:] = "T"', 's = "T" + s', 's.replace("t", "T")'], 'Tin học', 'Tạo xâu mới bằng cách ghép chữ T với phần còn lại. Gọi replace() mà không gán lại thì s vẫn như cũ.'),
    fill('b7-10', 'Ghép danh sách thành xâu', 'Điền tên phương thức để in ra 2026-11-20:', 'a = ["2026", "11", "20"]\nprint("-".{{0}}(a))', ['join', 'split', 'replace', 'append'], 'join() ghép các xâu trong danh sách, chen dấu gạch vào giữa.'),
    quiz('b7-11', 'Kiểm tra xâu toàn chữ số', 'Xâu s nhận từ input(). Biểu thức nào cho biết s chỉ gồm các chữ số?', ['s.isdigit()', 's.isalpha()', 's == int', 'len(s) == 0'], 'isdigit() đúng khi mọi ký tự đều là chữ số. isalpha() kiểm tra chữ cái.'),
    prog('b7-12', 'Tìm và đếm trong xâu', 'Đếm từ trong câu', 'Dòng đầu là một câu, dòng sau là một từ. In số lần từ đó xuất hiện trong câu, không phân biệt chữ hoa và chữ thường. Các từ cách nhau bởi dấu cách.', 'Tách câu thành danh sách từ trước khi đếm. Đếm trực tiếp trên xâu sẽ tính cả khi từ nằm bên trong một từ khác.', {
      io: [['An và Lan đi học an toàn\nan', '2'], ['mưa rơi\nnắng', '0'], ['Con mèo con\ncon', '2', 'Có chữ viết hoa.'], ['ba bà ba\nBA', '2', 'Từ cần tìm viết hoa.'], ['toan ban an\nan', '1', 'Chỉ đếm khi cả từ trùng khớp, không đếm một phần của từ.'], ['hoc vui\nmeo', '0', 'Từ cần đếm không có trong câu.'], ['an An AN aN\nAn', '4', 'Chữ hoa và chữ thường lẫn lộn.'], ['Vui\nvui', '1', 'Câu chỉ có một từ.']],
      sol: 'cau = input().lower().split()\ntu = input().lower()\nprint(cau.count(tu))',
      hints: ['Đổi cả câu và từ sang chữ thường bằng lower().', 'Danh sách cũng có phương thức count().'],
    }),
    prog('b7-13', 'Chuẩn hóa dữ liệu', 'Che số điện thoại', 'Đọc số điện thoại gồm 10 chữ số. In ra số đó với 4 chữ số ở giữa (từ chữ số thứ 4 đến thứ 7) được thay bằng dấu *. Ví dụ 0912345678 thành 091****678.', 'Ghép ba phần: 3 ký tự đầu, bốn dấu sao, 3 ký tự cuối.', {
      io: [['0912345678', '091****678'], ['0380000111', '038****111'], ['0999999999', '099****999', 'Các chữ số giống nhau.'], ['0000000000', '000****000', 'Số toàn chữ số 0.'], ['0987654321', '098****321', 'Số điện thoại khác ví dụ.']],
      sol: 's = input()\nprint(s[:3] + "****" + s[-3:])',
      hints: ['Giữ nguyên dạng xâu, đừng đổi sang số vì sẽ mất chữ số 0 ở đầu.', 's[-3:] lấy 3 ký tự cuối.'],
    }),
    prog('b7-14', 'Tách xâu', 'Đổi dạng ngày tháng', 'Đọc ngày tháng có dạng 20/11/2026. In lại theo dạng năm-tháng-ngày: 2026-11-20. Giữ nguyên các chữ số 0 ở đầu nếu có.', 'split("/") tách thành ba phần vẫn ở dạng xâu nên không mất số 0.', {
      io: [['20/11/2026', '2026-11-20'], ['01/02/2025', '2025-02-01'], ['9/5/2024', '2024-5-9', 'Ngày có một chữ số.'], ['01/02/2003', '2003-02-01', 'Ngày và tháng có chữ số 0 ở đầu.'], ['31/12/1999', '1999-12-31', 'Ngày cuối năm.'], ['09/10/2000', '2000-10-09', 'Tháng không có chữ số 0 ở đầu.']],
      sol: 'ngay, thang, nam = input().split("/")\nprint(f"{nam}-{thang}-{ngay}")',
      hints: ['split("/") tách theo dấu gạch chéo.', 'Ghép lại theo thứ tự năm, tháng, ngày.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b7-15', 'ord() và chr()', 'Mã của các chữ cái tiếng Anh tăng dần theo bảng chữ cái. Kết quả là gì?', 'c = "d"\nprint(chr(ord(c) + 2), ord("c") - ord("a"))', ['f 2', 'f 3', 'b 2', 'e 2'], 'Sau d hai chữ là f. Chữ c cách chữ a 2 vị trí.'),
    out('b7-16', 'Phương thức gọi nối tiếp', 'Các phương thức được thực hiện từ trái sang phải. Kết quả là gì?', 's = "  Xin  Chào "\nprint(len(s.strip()), s.split())', ["9 ['Xin', 'Chào']", "12 ['Xin', 'Chào']", "9 ['Xin', '', 'Chào']", "8 ['Xin', 'Chào']"], 'strip() chỉ bỏ dấu cách hai đầu, còn lại Xin, hai dấu cách, Chào là 9 ký tự. split() bỏ qua mọi dấu cách thừa.'),
    bug('b7-17', 'So sánh xâu số', 'Chương trình phải in số lớn hơn là 10 nhưng lại in 9. Sửa dòng 2:', 'a, b = "9", "10"\nif a > b:\n    print(a)\nelse:\n    print(b)', 2, ['Không có thông báo lỗi, nhưng in ra 9 thay vì 10', 'Hai xâu được so sánh từng ký tự: "9" đứng sau "1" nên "9" > "10".'], ['if int(a) > int(b):', 'if str(a) > str(b):', 'if a >= b:', 'if a != b:'], '10', 'Đổi sang số bằng int() trước khi so sánh độ lớn.'),
    order('b7-18', 'Dựng xâu mới', 'Đề cho sẵn s = "a1b22c". Sắp xếp để in ra xâu chỉ gồm các chữ số 122:', 'kq = ""\nfor c in s:\n    if c.isdigit():\n        kq += c\nprint(kq)', '122', 'Bắt đầu từ xâu rỗng, gặp chữ số thì nối thêm vào cuối.', { verify: { before: 's = "a1b22c"' } }),
    prog('b7-19', 'Xâu đối xứng', 'Đọc xuôi ngược như nhau', 'Đọc một câu. In Có nếu câu đó đọc xuôi và đọc ngược giống nhau khi bỏ hết dấu cách và không phân biệt chữ hoa, chữ thường; ngược lại in Không.', 'Chuẩn hóa xâu trước, sau đó so sánh với xâu đảo ngược s[::-1].', {
      io: [['Nurses run', 'Có'], ['Python', 'Không'], ['a', 'Có', 'Chỉ có một ký tự.'], ['Was it a car or a cat I saw', 'Có', 'Câu có nhiều dấu cách.'], ['ab', 'Không', 'Hai chữ khác nhau.'], ['Aba', 'Có', 'Chữ hoa và chữ thường vẫn tính là giống nhau.'], ['A man a plan a canal Panama', 'Có', 'Câu dài có nhiều dấu cách.'], ['abca', 'Không', 'Chỉ có chữ đầu và chữ cuối giống nhau.']],
      sol: 's = input().lower().replace(" ", "")\nif s == s[::-1]:\n    print("Có")\nelse:\n    print("Không")',
      hints: ['Dùng lower() và replace(" ", "").', 's[::-1] là xâu đảo ngược.'],
    }),
    prog('b7-20', 'Tách xâu', 'Tên tệp và phần mở rộng', 'Đọc tên một tệp, ví dụ bai.tap.py. In phần tên và phần mở rộng trên hai dòng. Phần mở rộng là phần sau dấu chấm cuối cùng. Nếu không có dấu chấm, dòng thứ hai in Không có.', 'Tìm dấu chấm cuối cùng bằng rfind(), cách này đúng cả khi tên có nhiều dấu chấm.', {
      io: [['bai.tap.py', 'bai.tap\npy'], ['ghichu', 'ghichu\nKhông có'], ['anh.png', 'anh\npng', 'Tên thông thường.'], ['a.b.c.d', 'a.b.c\nd', 'Nhiều dấu chấm.'], ['baitap', 'baitap\nKhông có', 'Không có dấu chấm.'], ['anh.jpg', 'anh\njpg', 'Có đúng một dấu chấm.'], ['v1.2.zip', 'v1.2\nzip', 'Tên có số phiên bản.']],
      sol: 's = input()\nvt = s.rfind(".")\nif vt == -1:\n    print(s)\n    print("Không có")\nelse:\n    print(s[:vt])\n    print(s[vt + 1:])',
      hints: ['rfind(".") cho vị trí dấu chấm cuối cùng, hoặc -1 nếu không có.', 'Phần mở rộng là s[vt + 1:].'],
    }),
    prog('b7-21', 'Kiểm tra từng ký tự', 'Mật khẩu mạnh', 'Đọc một mật khẩu. In Mạnh nếu mật khẩu dài từ 8 ký tự trở lên, có ít nhất một chữ hoa, một chữ thường và một chữ số. Ngược lại in Yếu.', 'Duyệt một lượt và dùng ba biến để ghi nhận từng loại ký tự.', {
      io: [['PyHero2026', 'Mạnh'], ['python123', 'Yếu'], ['Ab1', 'Yếu', 'Đủ loại ký tự nhưng quá ngắn.'], ['ABCDEFG1', 'Yếu', 'Thiếu chữ thường.'], ['Abcdefgh', 'Yếu', 'Thiếu chữ số.'], ['Abcdefg1', 'Mạnh', 'Vừa đúng 8 ký tự.'], ['Abcdef1', 'Yếu', 'Thiếu một ký tự mới đủ 8.'], ['abcdefg1', 'Yếu', 'Thiếu chữ hoa.'], ['12345678', 'Yếu', 'Chỉ có chữ số.'], ['aB3$%^&*', 'Mạnh', 'Có thêm ký tự đặc biệt.'], ['Mk1!', 'Yếu', 'Đủ các loại ký tự nhưng quá ngắn.'], ['Abc@!@aa', 'Yếu', 'Có ký tự đặc biệt nhưng thiếu chữ số.']],
      sol: 's = input()\nhoa = thuong = so = False\nfor c in s:\n    if c.isupper():\n        hoa = True\n    elif c.islower():\n        thuong = True\n    elif c.isdigit():\n        so = True\nif len(s) >= 8 and hoa and thuong and so:\n    print("Mạnh")\nelse:\n    print("Yếu")',
      hints: ['Các phương thức isupper(), islower(), isdigit() kiểm tra một ký tự.', 'Đặt ba biến bằng False, gặp loại nào thì đổi biến đó thành True.'],
    }),
    prog('b7-22', 'Ghép danh sách thành xâu', 'Viết hoa xen kẽ', 'Đọc một từ chỉ gồm chữ cái. In lại từ đó với các ký tự ở vị trí lẻ (1, 3, 5...) viết hoa và các ký tự còn lại viết thường.', 'Vị trí đếm từ 1 nên vị trí lẻ ứng với chỉ số chẵn.', {
      io: [['python', 'PyThOn'], ['ABC', 'AbC'], ['x', 'X', 'Chỉ có một chữ.'], ['tinhoc', 'TiNhOc', 'Số ký tự chẵn.'], ['a', 'A', 'Từ chỉ có một chữ.'], ['Z', 'Z', 'Một chữ viết hoa sẵn.'], ['PYTHON', 'PyThOn', 'Từ viết hoa toàn bộ.'], ['ab', 'Ab', 'Từ có hai chữ.'], ['hello', 'HeLlO', 'Từ có số chữ cái lẻ.']],
      sol: 's = input()\nkq = ""\nfor i in range(len(s)):\n    if i % 2 == 0:\n        kq += s[i].upper()\n    else:\n        kq += s[i].lower()\nprint(kq)',
      hints: ['Duyệt theo chỉ số i từ 0 đến len(s) - 1.', 'Chỉ số chẵn thì upper(), chỉ số lẻ thì lower().'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b7-23', 'Dựng xâu mới', 'Ký tự mới được ghép vào phía trước hay phía sau? Kết quả là gì?', 's = "abcd"\nt = ""\nfor i in range(len(s)):\n    if i % 2 == 0:\n        t = t + s[i]\n    else:\n        t = s[i] + t\nprint(t)', ['dbac', 'acbd', 'bdac', 'dcba'], 't lần lượt là a, ba, bac, dbac.'),
    prog('b7-24', 'Nén xâu', 'Nén ký tự lặp', 'Đọc một xâu khác rỗng. Nén mỗi đoạn ký tự giống nhau liên tiếp thành ký tự đó kèm số lần lặp. Nếu chỉ có một ký tự thì không ghi số. Ví dụ aaabcc thành a3bc2.', 'Đếm độ dài đoạn hiện tại. Khi ký tự thay đổi hoặc hết xâu thì ghi đoạn đó vào kết quả.', {
      io: [['aaabcc', 'a3bc2'], ['abc', 'abc'], ['zzzzzzzzzzzz', 'z12', 'Đoạn dài hơn 9 ký tự.'], ['aabbaa', 'a2b2a2', 'Cùng một ký tự nằm ở hai đoạn khác nhau.']],
      sol: 's = input()\nkq = ""\ndem = 1\nfor i in range(1, len(s) + 1):\n    if i < len(s) and s[i] == s[i - 1]:\n        dem += 1\n    else:\n        kq += s[i - 1]\n        if dem > 1:\n            kq += str(dem)\n        dem = 1\nprint(kq)',
      hints: ['So sánh mỗi ký tự với ký tự đứng trước nó.', 'Đừng quên ghi đoạn cuối cùng: có thể cho i chạy đến len(s) rồi xử lí riêng trường hợp i == len(s).'],
    }),
    prog('b7-25', 'Giải nén xâu', 'Mở rộng xâu đã nén', 'Đọc một xâu gồm các chữ cái, sau mỗi chữ cái có thể có một số nguyên dương cho biết số lần lặp (không có thì lặp 1 lần). In xâu ban đầu. Ví dụ a3bc12 thành aaabcccccccccccc.', 'Số có thể gồm nhiều chữ số, nên phải ghép dần: so = so * 10 + chữ số mới.', {
      io: [['a3bc2', 'aaabcc'], ['x', 'x'], ['z12', 'zzzzzzzzzzzz', 'Số lần lặp có hai chữ số.'], ['ab10c', 'abbbbbbbbbbc', 'Số nằm ở giữa.']],
      sol: 's = input()\nkq = ""\ni = 0\nwhile i < len(s):\n    c = s[i]\n    i += 1\n    so = ""\n    while i < len(s) and s[i].isdigit():\n        so += s[i]\n        i += 1\n    if so == "":\n        kq += c\n    else:\n        kq += c * int(so)\nprint(kq)',
      hints: ['Dùng while với biến i để tự điều khiển vị trí đang đọc.', 'Sau khi đọc một chữ cái, gom hết các chữ số đứng liền sau nó rồi mới đổi sang int.'],
    }),
    prog('b7-26', 'Mã hóa', 'Giải mã mật thư', 'Mật thư được tạo bằng cách dịch mỗi chữ cái tiếng Anh đi k vị trí về phía sau, sau z quay lại a, giữ nguyên chữ hoa, chữ thường và các ký tự khác. Dòng đầu là k (1 <= k <= 25), dòng sau là mật thư. In nội dung ban đầu.', 'Giải mã là dịch ngược lại k vị trí. Phép % 26 giúp quay vòng từ a về z.', {
      io: [['3\nSbwkrq 10!', 'Python 10!'], ['1\nbcd', 'abc'], ['25\nabc XYZ', 'bcd YZA', 'Dịch gần hết một vòng.'], ['13\nUryyb, Jbeyq', 'Hello, World', 'Có dấu phẩy và chữ hoa.'], ['24\nxn7uAzRa', 'zp7wCbTc', 'Mật thư có các chữ a, z, A và chữ số.'], ['1\nA Z a z!', 'Z Y z y!', 'Chữ đầu bảng chữ cái phải quay về cuối.'], ['3\nFkàr [eạq] {1}_~', 'Chào [bạn] {1}_~', 'Chữ có dấu và các ký tự [ ] { } _ ~ được giữ nguyên.']],
      sol: 'k = int(input())\ns = input()\nkq = ""\nfor c in s:\n    if "a" <= c <= "z":\n        kq += chr((ord(c) - ord("a") - k) % 26 + ord("a"))\n    elif "A" <= c <= "Z":\n        kq += chr((ord(c) - ord("A") - k) % 26 + ord("A"))\n    else:\n        kq += c\nprint(kq)',
      hints: ['Đổi chữ cái ra số từ 0 đến 25 bằng ord(c) - ord("a").', 'Trừ k rồi lấy % 26, cộng lại ord("a") và đổi về ký tự bằng chr().'],
    }),
    prog('b7-27', 'Xử lí văn bản', 'Viết tắt tên đơn vị', 'Đọc một cụm từ. In phần viết tắt: lấy chữ cái đầu của mỗi từ viết hoa, bỏ qua các từ nối: và, của, cho, các. Ví dụ Trung học phổ thông thành THPT.', 'Tách từ, bỏ các từ nằm trong danh sách từ nối, rồi ghép chữ cái đầu.', {
      io: [['Trung học phổ thông', 'THPT'], ['bộ giáo dục và đào tạo', 'BGDĐT'], ['  hội   của những người yêu sách ', 'HNNYS', 'Có dấu cách thừa.'], ['Cho các em', 'E', 'Từ nối viết hoa.']],
      sol: 'tu_noi = ["và", "của", "cho", "các"]\nkq = ""\nfor tu in input().split():\n    if tu.lower() not in tu_noi:\n        kq += tu[0].upper()\nprint(kq)',
      hints: ['split() tự bỏ dấu cách thừa.', 'So sánh tu.lower() với danh sách từ nối để xử lí cả chữ hoa.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b7-28', 'Số lớn dạng xâu', 'Cộng hai số rất dài', 'Đọc hai số nguyên không âm, mỗi số một dòng, có thể dài hàng trăm chữ số. In tổng của chúng bằng cách cộng từng cột như khi đặt tính, không đổi cả xâu sang int. Số không có chữ số 0 thừa ở đầu.', 'Đi từ phải sang trái, mỗi cột cộng hai chữ số và số nhớ, ghi chữ số hàng đơn vị và nhớ sang cột sau.', {
      io: [['95\n7', '102'], ['0\n0', '0'], ['999999999999999999999999\n1', '1000000000000000000000000', 'Nhớ liên tiếp qua mọi cột.'], ['12345678901234567890\n987654321', '12345678902222222211', 'Hai số có độ dài khác nhau.'], ['8\n28', '36', 'Hai số có số chữ số khác nhau.'], ['999\n1', '1000', 'Nhớ qua nhiều cột.']],
      sol: 'a = input()\nb = input()\nn = max(len(a), len(b))\na = "0" * (n - len(a)) + a\nb = "0" * (n - len(b)) + b\nkq = ""\nnho = 0\nfor i in range(n - 1, -1, -1):\n    t = int(a[i]) + int(b[i]) + nho\n    kq = str(t % 10) + kq\n    nho = t // 10\nif nho > 0:\n    kq = str(nho) + kq\nprint(kq)',
      rules: [["uses('loop')", 'Hãy cộng từng cột bằng vòng lặp, không đổi cả xâu sang int.']],
      hints: ['Thêm các chữ số 0 vào đầu số ngắn hơn để hai xâu dài bằng nhau.', 'Ở mỗi cột, chữ số ghi lại là tổng % 10, số nhớ là tổng // 10. Đừng quên số nhớ cuối cùng.'],
    }),
    prog('b7-29', 'Xâu con đối xứng', 'Đoạn đối xứng dài nhất', 'Đọc một xâu khác rỗng dài không quá 300 ký tự. In đoạn liên tiếp dài nhất đọc xuôi và đọc ngược giống nhau. Nếu có nhiều đoạn dài nhất thì in đoạn xuất hiện trước.', 'Mọi đoạn đối xứng đều có tâm là một ký tự hoặc khe giữa hai ký tự. Từ mỗi tâm, mở rộng sang hai bên khi hai đầu còn giống nhau.', {
      io: [['xabcbay', 'abcba'], ['abba', 'abba'], ['abcd', 'a', 'Không có đoạn dài hơn 1.'], ['aaaaaa', 'aaaaaa', 'Các ký tự giống nhau.'], ['bananas', 'anana', 'Tâm nằm ở giữa từ.'], ['ccb', 'cc', 'Đoạn đối xứng nằm ở đầu xâu.'], ['abcc', 'cc', 'Đoạn đối xứng nằm ở cuối xâu.'], ['a', 'a', 'Xâu chỉ có một ký tự.']],
      large: [[() => `${'abcde'.repeat(30)}xyx${'abcde'.repeat(29)}ab`, 'xyx', 'Xâu dài đúng 300 ký tự.']],
      sol: 's = input()\ntot = s[0]\nfor tam in range(len(s)):\n    for phai in (tam, tam + 1):\n        i = tam\n        j = phai\n        while i >= 0 and j < len(s) and s[i] == s[j]:\n            i -= 1\n            j += 1\n        if j - i - 1 > len(tot):\n            tot = s[i + 1:j]\nprint(tot)',
      hints: ['Với mỗi vị trí, thử hai loại tâm: tâm là chính ký tự đó, và tâm nằm giữa nó với ký tự bên phải.', 'Khi vòng while dừng, đoạn đối xứng là s[i + 1:j], có độ dài j - i - 1.'],
    }),
    prog('b7-30', 'Đọc biểu thức', 'Tính biểu thức cộng trừ', 'Đọc một biểu thức chỉ gồm số nguyên không âm, dấu + và dấu -, có thể có dấu cách ở bất kì đâu giữa các phần, và có thể bắt đầu bằng dấu -. In giá trị biểu thức. Không dùng eval().', 'Duyệt từng ký tự: chữ số thì ghép vào số đang đọc, gặp dấu thì cộng số vừa đọc vào kết quả theo dấu đứng trước nó.', {
      io: [['12 + 5 - 3', '14'], ['-4+10', '6'], ['7', '7', 'Chỉ có một số.'], ['100-200 - 300+ 5', '-395', 'Kết quả âm, dấu cách không đều.'], ['0-0+0', '0', 'Toàn số 0.']],
      sol: 's = input().replace(" ", "") + "+"\ntong = 0\ndau = 1\nso = 0\nfor c in s:\n    if c.isdigit():\n        so = so * 10 + int(c)\n    else:\n        tong += dau * so\n        so = 0\n        if c == "+":\n            dau = 1\n        else:\n            dau = -1\nprint(tong)',
      rules: [["not mentions('eval', 'exec')", 'Đề yêu cầu không dùng eval().']],
      hints: ['Bỏ dấu cách trước, rồi thêm một dấu + ở cuối để số cuối cùng cũng được cộng vào.', 'Giữ ba biến: tổng hiện tại, dấu của số đang đọc (1 hoặc -1), và số đang đọc.'],
    }),
  ]),
];
