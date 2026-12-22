import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank11: Exercise[] = [
  ...level<Exercise>(1, [
    out('b11-01', 'Tra giá trị theo khóa', 'Kết quả in ra là gì?', 'gia = {"bút": 5000, "vở": 8000}\nprint(gia["vở"])', ['8000', '5000', 'vở', '1'], 'Từ điển tra theo khóa, không tra theo vị trí. Khóa "vở" ứng với 8000.'),
    quiz('b11-02', 'Chọn dict hay list', 'Cần lưu số điện thoại theo tên từng người để tra nhanh. Nên dùng kiểu nào?', ['dict, với khóa là tên', 'list các số điện thoại', 'set các tên', 'str nối mọi thứ lại'], 'Từ điển gắn mỗi tên với một số, tra thẳng bằng tên.'),
    fill('b11-03', 'Kiểm tra khóa có tồn tại', 'Điền từ để kiểm tra "Lan" có trong danh bạ:', 'danh_ba = {"An": "0912", "Lan": "0988"}\nif "Lan" {{0}} danh_ba:\n    print("Có số")\nelse:\n    print("Chưa có số")', ['in', 'not in', 'is', '=='], 'Toán tử in với từ điển kiểm tra khóa, không kiểm tra giá trị.'),
    tokens('b11-04', 'Thêm mục vào từ điển', 'Ghép lệnh thêm mục có khóa "Hoa" và giá trị 9 vào từ điển diem:', ['diem', '[', '"Hoa"', ']', '=', '9'], ['(', ')', 'append'], 'Gán cho một khóa chưa có thì từ điển tự thêm mục mới.'),
    prog('b11-05', 'Tra từ điển', 'Giờ mở cửa', 'Đọc tên một thứ (hai, ba, bảy hoặc cn). In giờ mở cửa tương ứng trong từ điển có sẵn.', 'Dùng giá trị vừa đọc làm khóa.', {
      io: [['hai', '7:30'], ['bảy', '9:00'], ['cn', 'Nghỉ', 'Ngày nghỉ.'], ['ba', '8:00', 'Thứ ba.']],
      start: 'gio = {"hai": "7:30", "ba": "8:00", "bảy": "9:00", "cn": "Nghỉ"}\nngay = input()\n',
      sol: 'gio = {"hai": "7:30", "ba": "8:00", "bảy": "9:00", "cn": "Nghỉ"}\nngay = input()\nprint(gio[ngay])',
      hints: ['Giá trị của khóa ngay là gio[ngay].', 'Không đặt ngay trong dấu nháy.'],
    }),
    prog('b11-06', 'Loại phần tử trùng', 'Bao nhiêu loại hoa', 'Đọc một dòng gồm tên các bông hoa, cách nhau dấu cách. In số loại hoa khác nhau.', 'set() tự bỏ các phần tử trùng nhau.', {
      io: [['hồng lan hồng cúc', '3'], ['mai mai mai', '1'], ['đào', '1', 'Chỉ có một bông.'], ['hồng', '1', 'Chỉ có một bông.'], ['lan lan lan', '1', 'Tất cả cùng một loại.'], ['hồng lan cúc mai đào', '5', 'Không có loại nào trùng nhau.']],
      start: 'hoa = input().split()\n',
      sol: 'hoa = input().split()\nprint(len(set(hoa)))',
      hints: ['set(hoa) tạo tập hợp các loại hoa khác nhau.', 'len() cho biết số phần tử của tập hợp.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b11-07', 'get() với giá trị mặc định', 'get() trả về giá trị thay thế khi không có khóa. Kết quả là gì?', 'kho = {"táo": 4}\nprint(kho.get("táo", 0), kho.get("cam", 0), len(kho))', ['4 0 1', '4 0 2', '0 0 1', '4 None 1'], 'get() chỉ tra cứu, không thêm khóa mới nên từ điển vẫn có một mục.'),
    out('b11-08', 'Hợp, giao, hiệu', 'Kết quả của hai phép toán tập hợp là gì?', 'a = {1, 2, 3}\nb = {3, 4}\nprint(len(a | b), a & b)', ['4 {3}', '5 {3}', '4 {1, 2}', '1 {3}'], 'a | b gồm 1, 2, 3, 4 nên có 4 phần tử. a & b chỉ có phần chung là 3.'),
    bug('b11-09', 'Thiếu khóa', 'Chương trình dừng ở dòng 2. Cần in 0 khi chưa có món đó, sửa thế nào?', 'ton = {"bút": 12}\nprint(ton["thước"])', 2, ["KeyError: 'thước'", 'Từ điển không có khóa "thước".'], ['print(ton.get("thước", 0))', 'print(ton.get(0, "thước"))', 'print(ton("thước"))', 'print(ton["bút"])'], '0', 'get(khóa, giá trị mặc định) an toàn khi không chắc khóa có tồn tại.'),
    fill('b11-10', 'Duyệt cả khóa và giá trị', 'Điền tên phương thức để in mỗi môn kèm điểm:', 'diem = {"Toán": 8, "Tin": 9}\nfor mon, d in diem.{{0}}():\n    print(mon, d)', ['items', 'keys', 'values', 'split'], 'items() cho từng cặp khóa và giá trị.'),
    quiz('b11-11', 'Kiểu dữ liệu làm khóa được', 'Giá trị nào không dùng làm khóa của từ điển được?', ['[1, 2]', '"abc"', '2026', '(1, 2)'], 'Khóa phải là giá trị không thay đổi được. Danh sách sửa được nên không làm khóa được.'),
    prog('b11-12', 'Đếm bằng từ điển', 'Đếm học sinh theo lớp', 'Đọc một dòng gồm tên lớp của từng học sinh trong hàng. In tên lớp và số học sinh, mỗi lớp một dòng, theo thứ tự xuất hiện đầu tiên.', 'Từ điển giữ thứ tự thêm vào, nên duyệt lại sẽ đúng thứ tự xuất hiện.', {
      io: [['10A 10B 10A', '10A 2\n10B 1'], ['11C', '11C 1'], ['a b c a b a', 'a 3\nb 2\nc 1', 'Nhiều lớp xen kẽ.'], ['10A', '10A 1', 'Chỉ có một học sinh.'], ['12C 10A 11B', '12C 1\n10A 1\n11B 1', 'Giữ thứ tự xuất hiện, không sắp xếp lại.'], ['9A 9A 9A', '9A 3', 'Cả hàng cùng một lớp.'], ['11A 10A 11A 10A', '11A 2\n10A 2', 'Hai lớp xen kẽ nhau.']],
      sol: 'dem = {}\nfor lop in input().split():\n    dem[lop] = dem.get(lop, 0) + 1\nfor lop, so in dem.items():\n    print(lop, so)',
      hints: ['dem[lop] = dem.get(lop, 0) + 1 vừa khởi tạo vừa đếm.', 'Dùng items() để in tên lớp kèm số lượng.'],
    }),
    prog('b11-13', 'Hợp, giao, hiệu', 'Ai chưa nộp bài', 'Dòng đầu là tên các bạn trong lớp, dòng sau là tên các bạn đã nộp bài (có thể trống). In tên những bạn chưa nộp theo thứ tự bảng chữ cái, cách nhau dấu cách. Nếu ai cũng nộp thì in Đủ.', 'Hiệu của hai tập hợp là những bạn có trong lớp nhưng không có trong danh sách đã nộp.', {
      io: [['An Chi Bao\nChi', 'An Bao'], ['An Chi\nChi An', 'Đủ'], ['Tam Hai\n\n', 'Hai Tam', 'Chưa ai nộp bài.'], ['X Y\nX Z Y', 'Đủ', 'Có tên lạ trong danh sách nộp.'], ['An Binh\nBinh An', 'Đủ', 'Ai cũng đã nộp.'], ['Lan\n\n', 'Lan', 'Chưa ai nộp, dòng thứ hai trống.'], ['Minh Lan Hoa Chi\nLan', 'Chi Hoa Minh', 'Phải in theo thứ tự bảng chữ cái.'], ['An\nAn', 'Đủ', 'Lớp chỉ có một bạn và đã nộp.'], ['Dung Chi\nChi Lan', 'Dung', 'Có tên đã nộp nhưng không thuộc lớp.']],
      sol: 'lop = set(input().split())\nnop = set(input().split())\nthieu = sorted(lop - nop)\nif thieu:\n    print(*thieu)\nelse:\n    print("Đủ")',
      hints: ['lop - nop là tập hợp các bạn chưa nộp.', 'sorted() trả về danh sách đã sắp xếp.'],
    }),
    prog('b11-14', 'Cập nhật giá trị tại chỗ', 'Nhập và xuất kho', 'Dòng đầu là số lệnh n. Mỗi dòng sau có dạng: nhap tên số, hoặc xuat tên số. Kho ban đầu trống. In số lượng còn lại của từng món theo thứ tự tên tăng dần, mỗi dòng gồm tên và số lượng. Dữ liệu bảo đảm không xuất quá số đang có.', 'Từ điển lưu số lượng theo tên. Nhập thì cộng, xuất thì trừ.', {
      io: [['3\nnhap gao 10\nnhap duong 5\nxuat gao 4', 'duong 5\ngao 6'], ['1\nnhap muoi 2', 'muoi 2'], ['4\nnhap a 1\nnhap a 2\nxuat a 3\nnhap b 7', 'a 0\nb 7', 'Có món hết hàng, vẫn in số 0.'], ['1\nnhap gao 5', 'gao 5', 'Chỉ có một lệnh nhập.'], ['2\nnhap tra 3\nxuat tra 3', 'tra 0', 'Xuất hết thì còn lại 0.'], ['4\nnhap gao 5\nxuat gao 2\nnhap gao 4\nxuat gao 6', 'gao 1', 'Nhập và xuất cùng một món nhiều lần.'], ['3\nnhap muoi 1\nnhap gao 2\nnhap duong 3', 'duong 3\ngao 2\nmuoi 1', 'Phải in theo thứ tự tên.']],
      sol: 'n = int(input())\nkho = {}\nfor i in range(n):\n    lenh, ten, so = input().split()\n    so = int(so)\n    if lenh == "xuat":\n        so = -so\n    kho[ten] = kho.get(ten, 0) + so\nfor ten in sorted(kho):\n    print(ten, kho[ten])',
      hints: ['Tách mỗi dòng thành ba phần bằng split().', 'sorted(kho) cho danh sách khóa đã sắp xếp.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b11-15', 'Gán giá trị cho một khóa', 'Khóa trùng thì giá trị cũ bị thay. Kết quả là gì?', 'd = {}\nfor tu in ["an", "bé", "cá", "bò"]:\n    d[tu[0]] = tu\nprint(len(d), d["b"])', ['3 bò', '4 bé', '3 bé', '4 bò'], 'Khóa là chữ cái đầu. "bò" ghi đè "bé" vì cùng khóa "b".'),
    bug('b11-16', 'Xóa khi đang duyệt từ điển', 'Cần xóa các món có số lượng 0. Chương trình báo lỗi khi đang chạy. Sửa dòng 2:', 'kho = {"a": 0, "b": 3}\nfor ten in kho:\n    if kho[ten] == 0:\n        del kho[ten]\nprint(kho)', 2, ['RuntimeError: dictionary changed size during iteration', 'Không được thêm hoặc xóa khóa trong lúc duyệt trực tiếp từ điển.'], ['for ten in list(kho):', 'for ten in kho.keys():', 'for ten in set():', 'for ten in kho.items():'], "{'b': 3}", 'list(kho) tạo bản sao danh sách khóa, nên xóa trong từ điển không ảnh hưởng vòng lặp.'),
    order('b11-17', 'Tìm khóa có giá trị lớn nhất', 'Đề cho sẵn từ điển phieu. Sắp xếp để in tên người có nhiều phiếu nhất:', 'tot = ""\nfor ten in phieu:\n    if tot == "" or phieu[ten] > phieu[tot]:\n        tot = ten\nprint(tot)', 'Bình', 'Lưu tên của người đang dẫn đầu, so phiếu của từng người với người đó.', { verify: { before: 'phieu = {"An": 3, "Bình": 8, "Chi": 5}' } }),
    quiz('b11-18', 'Tốc độ tra cứu', 'Cần kiểm tra 100000 lần xem một số có trong bộ 100000 số hay không. Nên lưu bộ số ở kiểu nào?', ['set', 'list', 'str', 'Kiểu nào cũng nhanh như nhau'], 'Tra trong set gần như tức thì. Tra trong list phải dò từng phần tử, tổng cộng có thể tới 10 tỉ bước.'),
    prog('b11-19', 'Tìm số bị lặp lại', 'Số đầu tiên lặp lại', 'Đọc một dòng số nguyên. In ra số đầu tiên đã từng xuất hiện trước đó khi đọc từ trái sang phải. Nếu không có thì in Không.', 'Giữ tập hợp các số đã gặp. Số nào đã có trong tập hợp thì đó là đáp án.', {
      io: [['5 3 8 3 5', '3'], ['1 2 3', 'Không'], ['7 7', '7', 'Lặp lại ngay.'], ['1 2 3 4 1', '1', 'Lặp lại ở cuối dãy.'], ['5', 'Không', 'Chỉ có một số.'], ['4 4', '4', 'Hai số liền nhau giống nhau.'], ['1 2 2 1', '2', 'Có hai số lặp lại, lấy số gặp lại sớm hơn.'], ['7 8 9 7', '7', 'Số lặp lại nằm ở hai đầu.'], ['-1 1 -1', '-1', 'Có số âm.']],
      sol: 'da_gap = set()\nkq = "Không"\nfor x in input().split():\n    if x in da_gap:\n        kq = x\n        break\n    da_gap.add(x)\nprint(kq)',
      hints: ['Dùng da_gap = set() và phương thức add().', 'Kiểm tra trước, thêm vào tập hợp sau.'],
    }),
    prog('b11-20', 'Gom nhóm bằng từ điển', 'Xếp nhóm theo điểm', 'Mỗi dòng sau dòng đầu tiên gồm tên và điểm (số nguyên). Dòng đầu là số học sinh n. In các mức điểm từ cao xuống thấp, mỗi dòng có dạng: điểm: các tên theo thứ tự nhập, cách nhau dấu cách.', 'Mỗi khóa là một mức điểm, giá trị là danh sách tên. Khóa mới thì tạo danh sách rỗng trước.', {
      io: [['4\nAn 8\nBình 9\nChi 8\nDung 5', '9: Bình\n8: An Chi\n5: Dung'], ['1\nLan 10', '10: Lan'], ['3\nA 0\nB 0\nC 0', '0: A B C', 'Mọi bạn cùng điểm.'], ['1\nAn 10', '10: An', 'Chỉ có một học sinh.'], ['3\nAn 9\nBinh 10\nChi 8', '10: Binh\n9: An\n8: Chi', 'Điểm 10 phải đứng trước điểm 9.'], ['3\nMinh 7\nAn 7\nLan 7', '7: Minh An Lan', 'Cả lớp cùng một mức điểm.'], ['4\nLan 5\nAn 10\nHoa 5\nChi 10', '10: An Chi\n5: Lan Hoa', 'Mỗi mức điểm có hai bạn.']],
      sol: 'n = int(input())\nnhom = {}\nfor i in range(n):\n    ten, d = input().split()\n    d = int(d)\n    if d not in nhom:\n        nhom[d] = []\n    nhom[d].append(ten)\nfor d in sorted(nhom, reverse=True):\n    print(f"{d}:", *nhom[d])',
      hints: ['nhom[d] là danh sách tên của mức điểm d.', 'sorted(nhom, reverse=True) duyệt các mức điểm từ cao xuống thấp.'],
    }),
    prog('b11-21', 'Đếm ký tự bằng từ điển', 'Hai từ cùng bộ chữ', 'Đọc hai từ, mỗi từ một dòng. In Có nếu đổi chỗ các chữ cái của từ này thì được từ kia (không phân biệt chữ hoa, chữ thường), ngược lại in Không.', 'Hai từ dùng cùng bộ chữ khi số lần xuất hiện của mọi chữ cái bằng nhau.', {
      io: [['listen\nSilent', 'Có'], ['aab\nabb', 'Không'], ['abc\nab', 'Không', 'Độ dài khác nhau.'], ['Python\nPython', 'Có', 'Hai từ giống hệt nhau.'], ['a\na', 'Có', 'Hai từ có một chữ giống nhau.'], ['a\nb', 'Không', 'Hai từ có một chữ khác nhau.'], ['ab\nabb', 'Không', 'Từ thứ hai dư chữ.'], ['Tam\nMat', 'Có', 'Chữ hoa nằm ở vị trí khác nhau.'], ['level\nlevel', 'Có', 'Hai từ giống hệt nhau.']],
      sol: 'def dem(tu):\n    d = {}\n    for c in tu.lower():\n        d[c] = d.get(c, 0) + 1\n    return d\n\nif dem(input()) == dem(input()):\n    print("Có")\nelse:\n    print("Không")',
      hints: ['Viết hàm đếm chữ cái của một từ rồi so sánh hai từ điển.', 'Cách khác: so sánh sorted() của hai từ.'],
    }),
    prog('b11-22', 'Từ điển lồng nhau', 'Điểm trung bình theo môn', 'Dòng đầu là n, sau đó n dòng, mỗi dòng gồm tên học sinh, môn và điểm (số thực). In điểm trung bình của từng môn, làm tròn 2 chữ số, theo thứ tự tên môn tăng dần, mỗi dòng gồm môn và điểm trung bình.', 'Lưu tổng và số lượng theo môn bằng hai từ điển cùng khóa.', {
      io: [['3\nAn Toan 8\nChi Toan 9\nAn Van 7', 'Toan 8.5\nVan 7.0'], ['1\nA Su 10', 'Su 10.0'], ['4\nA Ly 5\nB Ly 6\nC Ly 6\nA Hoa 9.5', 'Hoa 9.5\nLy 5.67', 'Điểm trung bình bị lẻ.'], ['1\nAn Toan 6.5', 'Toan 6.5', 'Chỉ có một điểm.'], ['3\nAn Van 8\nBinh Anh 9\nChi Toan 7', 'Anh 9.0\nToan 7.0\nVan 8.0', 'Mỗi môn chỉ có một điểm.'], ['3\nAn Toan 8\nBinh Toan 8\nChi Toan 9', 'Toan 8.33', 'Trung bình phải làm tròn 2 chữ số.'], ['2\nAn Toan 0\nChi Toan 10', 'Toan 5.0', 'Có điểm 0.']],
      sol: 'n = int(input())\ntong = {}\nso = {}\nfor i in range(n):\n    ten, mon, d = input().split()\n    tong[mon] = tong.get(mon, 0) + float(d)\n    so[mon] = so.get(mon, 0) + 1\nfor mon in sorted(tong):\n    print(mon, round(tong[mon] / so[mon], 2))',
      hints: ['Cần hai từ điển: tổng điểm và số bài của từng môn.', 'Tên học sinh không dùng tới, nhưng vẫn phải đọc để tách đúng ba phần.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b11-23', 'Duyệt và cập nhật từ điển', 'Đảo vai trò khóa và giá trị, đồng thời gom nhóm. Kết quả là gì?', 'a = {"x": 1, "y": 2, "z": 1}\nb = {}\nfor k, v in a.items():\n    b[v] = b.get(v, "") + k\nprint(b)', ["{1: 'xz', 2: 'y'}", "{1: 'z', 2: 'y'}", "{'xz': 1, 'y': 2}", "{1: 'x', 2: 'y'}"], 'Khóa của b là giá trị của a. Hai khóa x và z cùng giá trị 1 nên được nối lại.'),
    prog('b11-24', 'Tra cứu nhanh bằng tập hợp', 'Cặp số có hiệu cho trước', 'Viết hàm dem_cap(a, k) nhận danh sách các số nguyên đôi một khác nhau và số k > 0. Trả về số cặp có hiệu đúng bằng k. Danh sách có thể dài 100000 số.', 'Với mỗi x, chỉ cần hỏi x + k có trong tập hợp không. Mỗi cặp được đếm đúng một lần, từ phía số nhỏ hơn.', {
      fn: [['dem_cap([1, 5, 3, 4, 2], 2)', '3'], ['dem_cap([10, 20], 5)', '0'], ['dem_cap([], 1)', '0', 'Danh sách rỗng.'], ['dem_cap([-3, 0, 3], 3)', '2', 'Có số âm.']],
      large: [['dem_cap(list(range(0, 200000, 2)), 4)', '99998', 'Danh sách 100000 số.']],
      sol: 'def dem_cap(a, k):\n    co = set(a)\n    dem = 0\n    for x in a:\n        if x + k in co:\n            dem += 1\n    return dem',
      hints: ['Thay vì thử mọi cặp, với mỗi x hãy tìm đúng một số: x + k.', 'Đưa danh sách vào set trước để phép kiểm tra in chạy nhanh.'],
    }),
    prog('b11-25', 'Từ điển ghi nhớ vị trí', 'Đoạn không lặp dài nhất', 'Viết hàm dai_nhat(a) trả về độ dài đoạn liên tiếp dài nhất của danh sách a mà trong đó không có giá trị nào xuất hiện hai lần. Danh sách có thể dài 100000 phần tử.', 'Nhớ vị trí gần nhất của từng giá trị. Gặp lại giá trị nằm trong đoạn hiện tại thì dời đầu đoạn tới ngay sau vị trí cũ.', {
      fn: [['dai_nhat([1, 2, 3, 1, 2])', '3'], ['dai_nhat([5, 5, 5])', '1'], ['dai_nhat([])', '0', 'Danh sách rỗng.'], ['dai_nhat([1, 2, 2, 1, 3, 4])', '4', 'Giá trị lặp nằm ngoài đoạn hiện tại.'], ['dai_nhat(list("abcabcbb"))', '3', 'Phần tử là ký tự.'], ['dai_nhat([3])', '1', 'Chỉ có một phần tử.'], ['dai_nhat([1, 2, 1, 3, 4])', '4', 'Giá trị lặp lại nằm ở đầu dãy.'], ['dai_nhat([7, 7, 7])', '1', 'Tất cả bằng nhau.'], ['dai_nhat([0, 1, 0, 2])', '3', 'Số 0 ở đầu dãy xuất hiện lại.']],
      large: [['dai_nhat([i % 5000 for i in range(100000)])', '5000', 'Danh sách dài, có chu kì.']],
      sol: 'def dai_nhat(a):\n    vi_tri = {}\n    dau = 0\n    tot = 0\n    for i in range(len(a)):\n        x = a[i]\n        if x in vi_tri and vi_tri[x] >= dau:\n            dau = vi_tri[x] + 1\n        vi_tri[x] = i\n        tot = max(tot, i - dau + 1)\n    return tot',
      hints: ['Giữ biến dau là vị trí bắt đầu của đoạn đang xét, và từ điển vi_tri ghi vị trí cuối cùng của mỗi giá trị.', 'Chỉ dời dau khi vị trí cũ nằm trong đoạn hiện tại, tức là vi_tri[x] >= dau.'],
    }),
    prog('b11-26', 'Gom nhóm bằng từ điển', 'Các từ cùng bộ chữ', 'Viết hàm gom(ds) nhận danh sách các từ viết thường. Trả về danh sách các nhóm từ dùng cùng bộ chữ cái (đổi chỗ chữ cái thì được nhau). Trong mỗi nhóm giữ thứ tự ban đầu, các nhóm xếp theo thứ tự từ đầu tiên của nhóm xuất hiện.', 'Sắp xếp các chữ cái của từ sẽ cho cùng một xâu với mọi từ trong nhóm. Dùng xâu đó làm khóa.', {
      fn: [['gom(["tea", "ate", "dog", "eat"])', "[['tea', 'ate', 'eat'], ['dog']]"], ['gom([])', '[]'], ['gom(["a", "a"])', '[[\'a\', \'a\']]', 'Hai từ giống hệt nhau.'], ['gom(["ab", "ba", "abc", "cab", "b"])', '[[\'ab\', \'ba\'], [\'abc\', \'cab\'], [\'b\']]', 'Nhiều nhóm có độ dài khác nhau.']],
      sol: 'def gom(ds):\n    nhom = {}\n    for tu in ds:\n        khoa = "".join(sorted(tu))\n        if khoa not in nhom:\n            nhom[khoa] = []\n        nhom[khoa].append(tu)\n    return list(nhom.values())',
      hints: ['sorted("tea") và sorted("eat") cho cùng kết quả.', 'Khóa phải là xâu: "".join(sorted(tu)), vì danh sách không làm khóa được.'],
    }),
    prog('b11-27', 'Đếm bằng từ điển', 'Chọn k món bán chạy', 'Viết hàm ban_chay(ds, k) nhận danh sách tên món đã bán và số k. Trả về danh sách k món bán được nhiều nhất, từ nhiều đến ít. Các món bán bằng nhau thì xếp theo tên tăng dần. Nếu có ít hơn k món thì trả về tất cả.', 'Sắp theo hai tiêu chí: số lượng giảm dần rồi tên tăng dần, dùng khóa (-số lượng, tên).', {
      fn: [['ban_chay(["trà", "bánh", "trà", "kem"], 2)', "['trà', 'bánh']"], ['ban_chay(["a"], 5)', "['a']"], ['ban_chay([], 3)', '[]', 'Chưa bán món nào.'], ['ban_chay(["b", "a", "c", "a", "b", "c"], 2)', '[\'a\', \'b\']', 'Các món bán bằng nhau.']],
      sol: 'def ban_chay(ds, k):\n    dem = {}\n    for mon in ds:\n        dem[mon] = dem.get(mon, 0) + 1\n    xep = sorted(dem, key=lambda mon: (-dem[mon], mon))\n    return xep[:k]',
      hints: ['Đếm số lần bán của từng món bằng từ điển.', 'sorted(dem, key=lambda mon: (-dem[mon], mon)) rồi lấy k phần tử đầu.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b11-28', 'Tổng dồn và từ điển', 'Số đoạn có tổng bằng s', 'Viết hàm dem_doan(a, s) trả về số đoạn liên tiếp (khác rỗng) của danh sách số nguyên a có tổng đúng bằng s. Các số có thể âm. Danh sách có thể dài 100000 số.', 'Tổng đoạn từ i đến j bằng hiệu hai tổng dồn. Khi đang có tổng dồn t, cần biết trước đó có bao nhiêu tổng dồn bằng t - s, từ điển trả lời ngay.', {
      fn: [['dem_doan([1, 2, 3, -3, 3], 3)', '5'], ['dem_doan([1, 1, 1], 2)', '2'], ['dem_doan([], 0)', '0', 'Danh sách rỗng không có đoạn nào.'], ['dem_doan([0, 0, 0], 0)', '6', 'Toàn số 0.'], ['dem_doan([5], 4)', '0', 'Không có đoạn nào.'], ['dem_doan([-1, -1, 1], -1)', '3', 's là số âm.']],
      large: [['dem_doan([1, -1] * 50000, 0)', '2500000000', 'Danh sách dài, có rất nhiều đoạn.']],
      sol: 'def dem_doan(a, s):\n    so_lan = {0: 1}\n    t = 0\n    kq = 0\n    for x in a:\n        t += x\n        kq += so_lan.get(t - s, 0)\n        so_lan[t] = so_lan.get(t, 0) + 1\n    return kq',
      hints: ['Gọi t là tổng từ đầu đến vị trí hiện tại. Đoạn kết thúc ở đây có tổng s khi tổng dồn ở đầu đoạn bằng t - s.', 'Khởi tạo so_lan = {0: 1} để tính cả các đoạn bắt đầu từ phần tử đầu tiên.'],
    }),
    prog('b11-29', 'Tập hợp và đoạn liên tiếp', 'Chuỗi số liên tiếp dài nhất', 'Viết hàm chuoi(a) trả về độ dài dài nhất của một dãy số nguyên liên tiếp (như 4, 5, 6, 7) mà mọi số đều có trong a, không cần đứng cạnh nhau. Danh sách có thể dài 100000 số, chưa sắp xếp, có thể trùng. Hãy giải mà không sắp xếp.', 'Chỉ bắt đầu đếm từ số x khi x - 1 không có trong tập hợp. Nhờ vậy mỗi số chỉ được đi qua khoảng hai lần.', {
      fn: [['chuoi([100, 4, 200, 1, 3, 2])', '4'], ['chuoi([7])', '1'], ['chuoi([])', '0', 'Danh sách rỗng.'], ['chuoi([1, 2, 2, 3, 3, 3])', '3', 'Có số trùng nhau.'], ['chuoi([-2, 0, -1, 5, 6])', '3', 'Có số âm.'], ['chuoi([1, 0, -2, -7])', '2', 'Có số âm và chỗ bị đứt đoạn.'], ['chuoi([3, 1, 2, 2])', '3', 'Có số trùng nhau.'], ['chuoi([5])', '1', 'Chỉ có một số.']],
      large: [['chuoi(list(range(100000, 0, -1)))', '100000', 'Cả 100000 số tạo thành một chuỗi.']],
      sol: 'def chuoi(a):\n    co = set(a)\n    tot = 0\n    for x in co:\n        if x - 1 not in co:\n            y = x\n            while y in co:\n                y += 1\n            tot = max(tot, y - x)\n    return tot',
      hints: ['Đưa a vào tập hợp để hỏi "số này có không" thật nhanh.', 'Nếu đếm từ mọi số thì rất chậm. Chỉ đếm từ số nhỏ nhất của mỗi chuỗi, tức là khi x - 1 không có mặt.'],
    }),
    prog('b11-30', 'Đếm cặp bằng từ điển', 'Bốn danh sách', 'Viết hàm dem_bo(a, b, c, d, s) nhận bốn danh sách số nguyên, mỗi danh sách tối đa 300 số. Trả về số cách chọn mỗi danh sách một phần tử (theo vị trí) sao cho tổng bốn số bằng s.', 'Chia làm hai nửa: đếm mọi tổng a + b vào từ điển, rồi với mỗi tổng c + d tra số lượng tổng a + b còn thiếu. Số phép tính giảm từ 300 mũ 4 xuống 2 * 300 mũ 2.', {
      fn: [['dem_bo([1, 2], [-2, -1], [-1, 2], [0, 2], 0)', '2'], ['dem_bo([1], [1], [1], [1], 4)', '1'], ['dem_bo([0, 0], [0, 0], [0, 0], [0, 0], 0)', '16', 'Các phần tử giống nhau vẫn tính là khác vị trí.'], ['dem_bo([], [1], [2], [3], 6)', '0', 'Có danh sách rỗng.'], ['dem_bo([-1, -4, 4, 3, 1], [-2, -1], [-2], [-1, 2], -4)', '1', 'Bốn danh sách dài ngắn khác nhau, có số âm.'], ['dem_bo([1, 1], [2], [3], [4], 10)', '2', 'Hai phần tử bằng nhau ở hai vị trí được tính là hai cách.']],
      large: [['dem_bo(list(range(300)), list(range(300)), list(range(300)), list(range(300)), 600)', '17998903', 'Mỗi danh sách 300 số.']],
      sol: 'def dem_bo(a, b, c, d, s):\n    tong = {}\n    for x in a:\n        for y in b:\n            tong[x + y] = tong.get(x + y, 0) + 1\n    kq = 0\n    for x in c:\n        for y in d:\n            kq += tong.get(s - x - y, 0)\n    return kq',
      hints: ['Bốn vòng lặp lồng nhau với 300 số là 8 tỉ bước, quá chậm.', 'Đếm số lần mỗi tổng x + y (x trong a, y trong b) xuất hiện, rồi duyệt các cặp của c và d.'],
    }),
  ]),
];
