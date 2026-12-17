import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank1: Exercise[] = [
  ...level<Exercise>(1, [
    out('b1-01', 'Viết lệnh print()', 'Chương trình in ra gì?', 'print("Xin chào")\nprint("Python")', ['Xin chào\nPython', 'Xin chào Python', '"Xin chào"\n"Python"', 'Python\nXin chào'], 'Mỗi lệnh print() in trên một dòng riêng, theo thứ tự từ trên xuống. Dấu nháy không được in ra.'),
    quiz('b1-02', 'Chương trình chạy tuần tự', 'Python thực hiện các câu lệnh của chương trình theo thứ tự nào?', ['Lần lượt từ trên xuống dưới', 'Từ dưới lên trên', 'Câu lệnh ngắn chạy trước', 'Tất cả cùng một lúc'], 'Python chạy từng dòng, từ dòng đầu tiên đến dòng cuối cùng.'),
    fill('b1-03', 'Khai báo biến rồi in', 'Điền vào chỗ trống để in ra chữ Lan:', 'ten = "Lan"\nprint({{0}})', ['ten', '"ten"', 'Ten', 'lan'], 'Muốn in giá trị của biến thì viết tên biến, không đặt trong dấu nháy và đúng chữ hoa, chữ thường.'),
    tokens('b1-04', 'Viết lệnh gán', 'Ghép câu lệnh lưu số 12 vào biến so_ban:', ['so_ban', '=', '12'], ['==', '"so_ban"', ':'], 'Tên biến đứng bên trái dấu =, giá trị đứng bên phải.'),
    prog('b1-05', 'Viết lệnh print()', 'Thời khóa biểu', 'In ra đúng ba dòng: Toán, Tin học, Ngữ văn.', 'Mỗi môn học dùng một lệnh print() với chữ đặt trong dấu nháy.', {
      io: [['', 'Toán\nTin học\nNgữ văn']],
      start: 'print("Toán")\n',
      sol: 'print("Toán")\nprint("Tin học")\nprint("Ngữ văn")',
      hints: ['Cần ba lệnh print(), mỗi lệnh một dòng.', 'Dòng thứ hai là print("Tin học").'],
    }),
    prog('b1-06', 'Khai báo biến rồi in', 'Giới thiệu món ăn', 'Biến mon và gia đã có sẵn. In tên món ở dòng đầu và giá ở dòng thứ hai.', 'print(mon) in giá trị đang lưu trong biến mon.', {
      io: [['', 'Phở bò\n45000']],
      start: 'mon = "Phở bò"\ngia = 45000\n# In hai biến trên hai dòng\n',
      sol: 'mon = "Phở bò"\ngia = 45000\nprint(mon)\nprint(gia)',
      hints: ['Viết tên biến trong ngoặc của print(), không có dấu nháy.', 'Dùng hai lệnh print() vì có hai dòng.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b1-07', 'Cập nhật biến', 'Sau các lệnh này, màn hình hiện số nào?', 'diem = 4\ndiem = diem + 3\ndiem = diem * 2\nprint(diem)', ['14', '10', '7', '22'], 'diem lần lượt là 4, 4 + 3 = 7, rồi 7 * 2 = 14.'),
    out('b1-08', 'Dấu nháy và phép tính', 'Chú ý dấu nháy ở dòng đầu. Kết quả in ra là gì?', 'print("5 + 2")\nprint(5 + 2)', ['5 + 2\n7', '7\n7', '5 + 2\n5 + 2', '"5 + 2"\n7'], 'Có dấu nháy thì Python in nguyên văn. Không có dấu nháy thì Python tính rồi mới in.'),
    bug('b1-09', 'Thiếu dấu ngoặc', 'Dòng 2 viết sai cú pháp. Chọn cách sửa:', 'mon = "Tin học"\nprint "Môn:", mon', 2, ['SyntaxError', 'print là một hàm nên phần cần in phải nằm trong cặp ngoặc tròn.'], ['print("Môn:", mon)', 'print["Môn:", mon]', 'print("Môn:" mon)', 'Print("Môn:", mon)'], 'Môn: Tin học', 'Gọi hàm luôn cần cặp ngoặc tròn ( ).'),
    fill('b1-10', 'Tham số sep của print()', 'Điền giá trị để in ra 20-11-2026:', 'print(20, 11, 2026, sep={{0}})', ['"-"', '"/"', '-', '" "'], 'sep là phần chen giữa các giá trị, viết trong dấu nháy vì nó là một đoạn chữ.'),
    quiz('b1-11', 'Quy tắc đặt tên biến', 'Tên nào dùng làm tên biến được?', ['lop_10a1', '10a1', 'lớp 10', 'ten-lop'], 'Tên biến gồm chữ, số, dấu gạch dưới và không bắt đầu bằng số. Dấu cách và dấu trừ không được dùng.'),
    prog('b1-12', 'Tham số sep của print()', 'In đường đi', 'In ra một dòng: Nhà -> Trường -> Thư viện. Chỉ dùng một lệnh print() với ba giá trị "Nhà", "Trường", "Thư viện" và tham số sep.', 'Đặt sep=" -> " thì mũi tên được chen vào giữa các giá trị.', {
      io: [['', 'Nhà -> Trường -> Thư viện']],
      start: 'print("Nhà", "Trường", "Thư viện")\n',
      sol: 'print("Nhà", "Trường", "Thư viện", sep=" -> ")',
      hints: ['Thêm sep vào cuối danh sách giá trị của print().', 'Trong sep có dấu cách ở hai bên mũi tên: " -> ".'],
    }),
    prog('b1-13', 'Tính toán với biến', 'Tiền mua vở', 'Mỗi quyển vở giá 8000 đồng, bạn An mua 6 quyển. Lưu hai số này vào biến, tính tổng tiền rồi in ra một dòng: Tổng tiền: 48000', 'Đặt số liệu vào biến thì khi giá thay đổi chỉ cần sửa một chỗ.', {
      io: [['', 'Tổng tiền: 48000']],
      start: 'gia = 8000\nso_quyen = 6\n# Tính tổng tiền rồi in\n',
      sol: 'gia = 8000\nso_quyen = 6\ntong = gia * so_quyen\nprint("Tổng tiền:", tong)',
      hints: ['Phép nhân trong Python là dấu *.', 'print("Tổng tiền:", tong) tự thêm một dấu cách ở giữa.'],
    }),
    prog('b1-14', 'Tham số end của print()', 'Đếm ngược một dòng', 'In ra một dòng: 3 2 1 Bắt đầu! Hãy dùng bốn lệnh print(), ba lệnh đầu có tham số end.', 'Mặc định print() kết thúc bằng xuống dòng. end=" " thay phần kết thúc đó bằng một dấu cách.', {
      io: [['', '3 2 1 Bắt đầu!']],
      start: 'print(3)\nprint(2)\nprint(1)\nprint("Bắt đầu!")\n',
      sol: 'print(3, end=" ")\nprint(2, end=" ")\nprint(1, end=" ")\nprint("Bắt đầu!")',
      hints: ['Viết print(3, end=" ") để không xuống dòng.', 'Lệnh cuối cùng không cần end.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b1-15', 'Đọc code bằng bảng theo dõi biến', 'Lập bảng theo dõi a và b qua từng dòng. Kết quả là gì?', 'a = 3\nb = a + 2\na = b * 2\nb = a - b\nprint(a, b)', ['10 5', '3 5', '10 8', '6 5'], 'b = 5, rồi a = 5 * 2 = 10, cuối cùng b = 10 - 5 = 5.'),
    bug('b1-16', 'Dùng biến trước khi gán', 'Chương trình dừng ngay ở dòng 1. Nên sửa dòng 1 thế nào để in ra 90000?', 'tong = gia * 3\ngia = 30000\nprint(tong)', 1, ["NameError: name 'gia' is not defined", 'Dòng 1 dùng biến gia nhưng tới dòng 2 biến này mới được tạo.'], ['tong = 30000 * 3', 'tong = "gia" * 3', 'tong = Gia * 3', 'tong = 30000 + 3'], '90000', 'Biến phải được gán trước khi dùng. Ở đây dùng thẳng số 30000, hoặc đưa dòng gán gia lên đầu.'),
    order('b1-17', 'Hoán đổi hai biến', 'Đề cho sẵn x = 1 và y = 9. Sắp xếp để đổi chỗ hai giá trị rồi in ra 9 1:', 'tam = x\nx = y\ny = tam\nprint(x, y)', '9 1', 'Cất x vào biến tạm trước, sau đó mới ghi đè x.', { verify: { before: 'x = 1\ny = 9' } }),
    fill('b1-18', 'Tham số sep và end', 'Điền hai chỗ trống để in ra đúng một dòng: A.B.C!', 'print("A", "B", "C", {{0}}=".", {{1}}="!")', ['sep', 'end', 'join', 'stop'], 'sep chen giữa các giá trị, end đứng sau giá trị cuối cùng.'),
    prog('b1-19', 'Cập nhật biến', 'Ví tiền cuối tuần', 'Bạn Minh có 200000 đồng. Minh mua sách hết 65000, được mẹ cho thêm 50000, rồi mua trà sữa hết 35000. Cập nhật biến vi sau mỗi việc và in giá trị của vi sau từng việc, mỗi số một dòng.', 'Mỗi lệnh gán vi = vi - ... lấy giá trị cũ để tính giá trị mới.', {
      io: [['', '135000\n185000\n150000']],
      start: 'vi = 200000\n# Mua sách\nvi = vi - 65000\nprint(vi)\n',
      sol: 'vi = 200000\nvi = vi - 65000\nprint(vi)\nvi = vi + 50000\nprint(vi)\nvi = vi - 35000\nprint(vi)',
      hints: ['Được cho thêm tiền thì cộng, mua đồ thì trừ.', 'Sau mỗi lần cập nhật, gọi print(vi) một lần.'],
    }),
    prog('b1-20', 'Viết lệnh print()', 'Khung tên', 'In ra hình khung gồm ba dòng. Dòng đầu và dòng cuối có 12 dấu #. Dòng giữa là: #  PyHero  # (hai dấu cách ở mỗi bên chữ PyHero).', 'Dấu cách trong xâu được in đúng như khi viết.', {
      io: [['', '############\n#  PyHero  #\n############']],
      sol: 'print("############")\nprint("#  PyHero  #")\nprint("############")',
      hints: ['Cần ba lệnh print().', 'Cả ba dòng đều dài đúng 12 ký tự, hãy đếm lại dấu cách.'],
    }),
    prog('b1-21', 'Tính toán với biến', 'Sân bóng hình chữ nhật', 'Sân bóng dài 40 m, rộng 20 m. Tạo hai biến dai và rong, rồi in hai dòng: Chu vi: 120 và Diện tích: 800. Các kết quả phải được tính từ biến.', 'Chu vi là (dai + rong) * 2, cần ngoặc để cộng trước rồi mới nhân.', {
      io: [['', 'Chu vi: 120\nDiện tích: 800']],
      sol: 'dai = 40\nrong = 20\nchu_vi = (dai + rong) * 2\ndien_tich = dai * rong\nprint("Chu vi:", chu_vi)\nprint("Diện tích:", dien_tich)',
      hints: ['Chu vi hình chữ nhật: (dài + rộng) * 2.', 'Đừng quên cặp ngoặc, vì phép nhân được làm trước phép cộng.'],
    }),
    prog('b1-22', 'Tham số sep và end', 'Biển số xe', 'Có sẵn ba biến tinh, ma, so. In ra đúng một dòng 29-B1 567.89 bằng hai lệnh print(): lệnh đầu nối tinh và ma bằng dấu gạch ngang, kết thúc bằng một dấu cách; lệnh sau in so.', 'Một lệnh print() có thể dùng cả sep và end cùng lúc.', {
      io: [['', '29-B1 567.89']],
      start: 'tinh = 29\nma = "B1"\nso = 567.89\n',
      sol: 'tinh = 29\nma = "B1"\nso = 567.89\nprint(tinh, ma, sep="-", end=" ")\nprint(so)',
      hints: ['Lệnh đầu cần hai tham số: sep="-" và end=" ".', 'Thứ tự viết sep và end không quan trọng.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b1-23', 'Hoán đổi hai biến', 'Đoạn code đổi chỗ không dùng biến tạm. Kết quả in ra là gì?', 'a = 12\nb = 5\na = a + b\nb = a - b\na = a - b\nprint(a, b)', ['5 12', '12 5', '17 12', '5 5'], 'a = 17, b = 17 - 5 = 12, a = 17 - 12 = 5. Hai giá trị đã đổi chỗ cho nhau.'),
    prog('b1-24', 'Hoán đổi hai biến', 'Xoay vòng ba chỗ ngồi', 'Ba bạn ngồi ở ba ghế a, b, c. Xoay vòng để bạn ở ghế a sang ghế b, bạn ở ghế b sang ghế c, bạn ở ghế c về ghế a. Sau khi đổi, in a, b, c trên một dòng. Không được gán trực tiếp tên bạn vào biến sau dòng 3.', 'Cần một biến tạm giữ giá trị sắp bị ghi đè đầu tiên, rồi chuyển lần lượt theo chiều ngược lại.', {
      io: [['', 'Cường An Bình']],
      start: 'a = "An"\nb = "Bình"\nc = "Cường"\n# Xoay vòng ba giá trị\n\nprint(a, b, c)\n',
      sol: 'a = "An"\nb = "Bình"\nc = "Cường"\ntam = c\nc = b\nb = a\na = tam\nprint(a, b, c)',
      hints: ['Cất giá trị của c vào một biến tạm trước.', 'Sau đó chuyển b sang c, a sang b, rồi lấy biến tạm đưa vào a.'],
    }),
    prog('b1-25', 'Tính toán với biến', 'Đổi ra giây', 'Một bộ phim dài 2 giờ 15 phút 40 giây. Lưu ba số vào biến gio, phut, giay rồi tính tổng số giây và in ra một dòng: Tổng số giây: 8140', 'Một giờ có 3600 giây, một phút có 60 giây.', {
      io: [['', 'Tổng số giây: 8140']],
      sol: 'gio = 2\nphut = 15\ngiay = 40\ntong = gio * 3600 + phut * 60 + giay\nprint("Tổng số giây:", tong)',
      hints: ['Đổi giờ ra giây bằng cách nhân với 3600.', 'Cộng ba phần: giờ đổi ra giây, phút đổi ra giây, và số giây lẻ.'],
    }),
    prog('b1-26', 'Tham số sep và end', 'Hóa đơn thẳng hàng', 'In hóa đơn gồm bốn dòng như ví dụ. Số tiền của mỗi món và tổng tiền phải được tính từ các biến cho sẵn. Dòng thứ ba có đúng 20 dấu =.', 'Tính trước từng khoản vào biến thì các lệnh print() ngắn và dễ kiểm tra.', {
      io: [['', 'Bút: 3 x 5000 = 15000\nVở: 4 x 8000 = 32000\n====================\nTổng cộng: 47000']],
      start: 'gia_but = 5000\nso_but = 3\ngia_vo = 8000\nso_vo = 4\n',
      sol: 'gia_but = 5000\nso_but = 3\ngia_vo = 8000\nso_vo = 4\ntien_but = gia_but * so_but\ntien_vo = gia_vo * so_vo\nprint("Bút:", so_but, "x", gia_but, "=", tien_but)\nprint("Vở:", so_vo, "x", gia_vo, "=", tien_vo)\nprint("====================")\nprint("Tổng cộng:", tien_but + tien_vo)',
      hints: ['Một lệnh print() nhận được nhiều giá trị cách nhau bởi dấu phẩy, gồm cả chữ và biến.', 'Dòng đầu: print("Bút:", so_but, "x", gia_but, "=", tien_but).'],
    }),
    prog('b1-27', 'Cập nhật biến', 'Gấp đôi mỗi ngày', 'Ngày 1 có 3 lá bèo trong hồ. Mỗi ngày sau, số lá tăng gấp đôi. In số lá của ngày 1 đến ngày 5 trên một dòng, cách nhau bởi dấu cách. Chỉ được viết số 3 một lần trong chương trình.', 'Lệnh la = la * 2 được lặp lại, mỗi lần lấy kết quả của ngày hôm trước.', {
      io: [['', '3 6 12 24 48']],
      start: 'la = 3\nprint(la, end=" ")\n',
      sol: 'la = 3\nprint(la, end=" ")\nla = la * 2\nprint(la, end=" ")\nla = la * 2\nprint(la, end=" ")\nla = la * 2\nprint(la, end=" ")\nla = la * 2\nprint(la)',
      hints: ['Sau mỗi lần in, cập nhật la = la * 2.', 'Bốn lệnh in đầu dùng end=" " để cùng nằm trên một dòng.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b1-28', 'Hoán đổi hai biến', 'Đổi chỗ không dùng biến thứ ba', 'Có sẵn x = 250 và y = 75. Chỉ dùng phép cộng và phép trừ trên hai biến này để đổi giá trị của chúng, không tạo thêm biến mới. Sau mỗi bước, in x và y trên một dòng để thấy quá trình. Ba bước lần lượt là: x giữ tổng hai số, y nhận giá trị cũ của x, x nhận giá trị cũ của y.', 'Khi x giữ tổng, lấy tổng trừ số này sẽ ra số kia.', {
      io: [['', '325 75\n325 250\n75 250']],
      start: 'x = 250\ny = 75\n',
      sol: 'x = 250\ny = 75\nx = x + y\nprint(x, y)\ny = x - y\nprint(x, y)\nx = x - y\nprint(x, y)',
      hints: ['Bước 1: x = x + y.', 'Bước 2: tổng trừ y cho ra giá trị cũ của x, nên y = x - y. Bước 3 làm tương tự với x.'],
    }),
    prog('b1-29', 'Tính toán với biến', 'Dãy có quy luật', 'Dãy số bắt đầu bằng 1, 1. Từ số thứ ba, mỗi số bằng tổng của hai số đứng ngay trước nó. In 8 số đầu tiên trên một dòng, cách nhau bởi dấu cách. Chỉ dùng hai biến a và b để tính, không viết sẵn kết quả.', 'Chỉ cần nhớ hai số gần nhất. Sau khi cộng dồn luân phiên a = a + b rồi b = a + b, hai biến luôn giữ hai số mới nhất.', {
      io: [['', '1 1 2 3 5 8 13 21']],
      start: 'a = 1\nb = 1\nprint(a, b, end=" ")\n',
      sol: 'a = 1\nb = 1\nprint(a, b, end=" ")\na = a + b\nb = a + b\nprint(a, b, end=" ")\na = a + b\nb = a + b\nprint(a, b, end=" ")\na = a + b\nb = a + b\nprint(a, b)',
      hints: ['a = a + b cho ra số tiếp theo, và b vẫn giữ số ngay trước nó.', 'Tiếp tục b = a + b để có thêm một số nữa. Lặp lại cặp lệnh này ba lần.'],
    }),
    prog('b1-30', 'Viết lệnh print()', 'Tranh ký tự', 'In hình mũi tên gồm 5 dòng như ví dụ. Các dòng có số dấu * lần lượt là 1, 3, 7, 3, 1. Riêng dòng giữa dùng dấu * liền nhau, các dòng khác có dấu cách ở đầu để hình cân đối theo cột giữa.', 'Vẽ ra giấy có ô li rồi đếm dấu cách của từng dòng là cách làm nhanh và chắc.', {
      io: [['', '   *\n  ***\n*******\n  ***\n   *']],
      sol: 'print("   *")\nprint("  ***")\nprint("*******")\nprint("  ***")\nprint("   *")',
      hints: ['Dòng giữa có 7 dấu *, nên cột giữa là cột thứ 4.', 'Dòng có 1 dấu * cần 3 dấu cách ở đầu, dòng có 3 dấu * cần 2 dấu cách.'],
    }),
  ]),
];
