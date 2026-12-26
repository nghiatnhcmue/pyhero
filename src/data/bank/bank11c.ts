import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, quiz } from '../curriculum/build.ts';

export const bank11c: Exercise[] = [
  ...level<Exercise>(1, [
    out('b11-61', 'Tra từ điển', 'Dùng khóa để lấy giá trị. Kết quả là gì?', 'tuoi = {"An": 16, "Chi": 15}\nprint(tuoi["Chi"])', ['15', '16', 'Chi', '1'], 'Khóa "Chi" ứng với giá trị 15.'),
    out('b11-62', 'Thêm khóa mới', 'Gán vào khóa chưa có thì sao? Kết quả là gì?', 'd = {"a": 1}\nd["b"] = 2\nprint(d)', ["{'a': 1, 'b': 2}", "{'b': 2}", "{'a': 2}", 'Lỗi KeyError'], 'Khóa chưa có thì được thêm vào cuối từ điển.'),
    quiz('b11-63', 'Đặc điểm của tập hợp', 'Tập hợp (set) khác danh sách ở điểm nào?', ['Không chứa phần tử trùng nhau', 'Luôn sắp xếp tăng dần', 'Chỉ chứa được số', 'Lấy phần tử bằng chỉ số nhanh hơn'], 'Tập hợp tự bỏ phần tử trùng và không có chỉ số.'),
    fill('b11-64', 'Bỏ phần tử trùng', 'Điền tên hàm để in ra số giá trị khác nhau (3):', 'a = [4, 7, 4, 9, 7]\nprint(len({{0}}(a)))', ['set', 'list', 'sorted', 'tuple'], 'set(a) là {4, 7, 9} nên có 3 phần tử.'),
    bug('b11-65', 'Khóa viết thiếu dấu nháy', 'Chương trình dừng ở dòng 2. Chọn cách sửa để in 5000:', 'gia = {"bút": 5000}\nprint(gia[bút])', 2, ["NameError: name 'bút' is not defined", 'Không có dấu nháy nên Python tìm biến tên bút.'], ['print(gia["bút"])', 'print(gia("bút"))', 'print(gia["but"])', 'print("gia[bút]")'], '5000', 'Khóa là xâu thì khi tra cũng phải viết trong dấu nháy.'),
  ]),
  ...level<Exercise>(2, [
    out('b11-66', 'Đếm số lần xuất hiện', 'get(x, 0) cho 0 khi chưa có khóa. Kết quả là gì?', 'dem = {}\nfor c in "abca":\n    dem[c] = dem.get(c, 0) + 1\nprint(dem["a"], dem["c"])', ['2 1', '1 1', '2 2', '3 1'], 'Chữ a gặp 2 lần, chữ c gặp 1 lần.'),
    out('b11-67', 'Duyệt giá trị', 'values() cho các giá trị. Kết quả là gì?', 'diem = {"Toán": 8, "Tin": 10, "Lý": 6}\nprint(sum(diem.values()) / len(diem))', ['8.0', '24', '8', '24.0'], 'Tổng 24 chia cho 3 môn. Phép chia / cho số thực.'),
    quiz('b11-68', 'Khóa không tồn tại', 'd = {"a": 1}. Biểu thức nào KHÔNG báo lỗi khi tra khóa "z"?', ['d.get("z")', 'd["z"]', 'd.pop("z")', 'd.z'], 'get() trả về None khi không có khóa, các cách còn lại báo lỗi.'),
    fill('b11-69', 'Kiểm tra trong tập hợp', 'Điền tên phương thức để thêm số 5 vào tập hợp, in ra [1, 5]:', 's = {1}\ns.{{0}}(5)\nprint(sorted(s))', ['add', 'append', 'insert', 'push'], 'Tập hợp dùng add(), danh sách mới dùng append().'),
    bug('b11-70', 'Tạo tập hợp rỗng', 'Chương trình dừng ở dòng 2 vì s là từ điển. Sửa dòng 1:', 's = {}\ns.add("An")\nprint(len(s))', 1, ["AttributeError: 'dict' object has no attribute 'add'", 'Cặp ngoặc {} trống tạo từ điển rỗng, không phải tập hợp.'], ['s = set()', 's = []', 's = {0}', 's = {""}'], '1', 'Tập hợp rỗng phải tạo bằng set().'),
  ]),
  ...level<Exercise>(3, [
    out('b11-71', 'Tìm khóa có giá trị lớn nhất', 'max với key=d.get so theo giá trị. Kết quả là gì?', 'phieu = {"An": 12, "Bình": 20, "Chi": 7}\nprint(max(phieu, key=phieu.get))', ['Bình', '20', 'Chi', "('Bình', 20)"], 'max duyệt qua các khóa và so theo giá trị nên trả về khóa Bình.'),
    out('b11-72', 'Phép toán tập hợp', 'Dấu - lấy phần chỉ có ở tập bên trái. Kết quả là gì?', 'tin = {"An", "Bi", "Chi"}\ntoan = {"Bi", "Dũng"}\nprint(sorted(tin - toan), sorted(tin & toan))', ["['An', 'Chi'] ['Bi']", "['Dũng'] ['Bi']", "['An', 'Bi', 'Chi'] ['Bi']", "['An', 'Chi'] ['Bi', 'Dũng']"], 'An và Chi chỉ học Tin, Bi học cả hai.'),
    order('b11-73', 'Tìm số đầu tiên bị lặp', 'Danh sách a đã có. Sắp xếp để in số đầu tiên xuất hiện lần thứ hai rồi dừng:', 'da_gap = set()\nfor x in a:\n    if x in da_gap: break\n    da_gap.add(x)\nprint(x)', '5', 'Phải kiểm tra trước rồi mới thêm. Thêm trước thì số nào cũng thành đã gặp.', { verify: { before: 'a = [3, 5, 8, 5, 3]' } }),
    bug('b11-74', 'Cộng vào khóa chưa có', 'Chương trình dừng ở dòng 3 ngay lượt đầu. Chọn cách sửa để in {5: 2, 7: 1}:', 'dem = {}\nfor x in [5, 5, 7]:\n    dem[x] += 1\nprint(dem)', 3, ['KeyError: 5', 'Lần đầu gặp số 5 thì từ điển chưa có khóa này để cộng.'], ['    dem[x] = dem.get(x, 0) + 1', '    dem[x] = 1', '    dem.get(x, 0) + 1', '    dem[x] = dem[x] + 1'], '{5: 2, 7: 1}', 'get(x, 0) cho 0 ở lần đầu nên cộng 1 được ngay.'),
    quiz('b11-75', 'Chọn cấu trúc dữ liệu', 'Cần nhớ tên của từng số báo danh để tra nhiều lần. Nên lưu thế nào?', ['Từ điển có khóa là số báo danh, giá trị là tên', 'Danh sách các tên, tìm lần lượt', 'Tập hợp các tên', 'Một xâu nối mọi tên'], 'Từ điển tra theo khóa gần như ngay lập tức, không cần duyệt cả danh sách.'),
  ]),
  ...level<Exercise>(4, [
    out('b11-76', 'Gom nhóm theo độ dài', 'setdefault() tạo danh sách rỗng khi chưa có khóa. Kết quả là gì?', 'nhom = {}\nfor tu in ["an", "hoa", "bé", "lan"]:\n    nhom.setdefault(len(tu), []).append(tu)\nprint(nhom)', ["{2: ['an', 'bé'], 3: ['hoa', 'lan']}", "{2: ['bé'], 3: ['lan']}", "{'an': 2, 'hoa': 3, 'bé': 2, 'lan': 3}", "{2: 2, 3: 2}"], 'Khóa là độ dài, giá trị là danh sách các từ có độ dài đó.'),
    bug('b11-77', 'Đổi khóa thành giá trị', 'Cần in tên người có số 113 nhưng chương trình dừng ở dòng 2. Chọn cách sửa:', 'so = {"công an": 113, "cấp cứu": 115}\nprint(so[113])', 2, ['KeyError: 113', '113 là giá trị, không phải khóa.'], ['print({v: k for k, v in so.items()}[113])', 'print(so.get(113))', 'print(so.keys()[113])', 'print(so["113"])'], 'công an', 'Từ điển chỉ tra được theo khóa. Muốn tra ngược thì tạo từ điển đảo khóa với giá trị.'),
    fill('b11-78', 'Sắp xếp theo giá trị', 'Điền chỉ số để các cặp được xếp theo số lượng tăng dần, in ra vở 4 trước:', 'kho = {"bút": 9, "vở": 4}\nfor ten, sl in sorted(kho.items(), key=lambda p: p[{{0}}]):\n    print(ten, sl)', ['1', '0', '2', '"sl"'], 'Mỗi cặp p là (khóa, giá trị) nên số lượng ở chỉ số 1. Chỉ số 0 sẽ xếp theo tên và in bút trước.'),
  ]),
  ...level<Exercise>(5, [
    out('b11-79', 'Hai số có tổng cho trước', 'Từ điển nhớ vị trí của số đã gặp. Kết quả là gì?', 'a, k = [2, 11, 7, 15], 9\nvt = {}\nfor i, x in enumerate(a):\n    if k - x in vt:\n        print(vt[k - x], i)\n        break\n    vt[x] = i', ['0 2', '2 7', '0 1', '1 2'], 'Khi xét số 7 thì 9 - 7 = 2 đã gặp ở vị trí 0, còn 7 ở vị trí 2.'),
    quiz('b11-80', 'Chi phí tra cứu', 'Vì sao kiểm tra x in s với tập hợp nhanh hơn nhiều so với danh sách dài?', ['Tập hợp tính ra ngay ô cần xem, danh sách phải dò từng phần tử', 'Tập hợp chỉ lưu một nửa số phần tử', 'Tập hợp luôn được sắp xếp tăng dần', 'Danh sách phải sắp xếp lại mỗi lần tìm'], 'Tập hợp dùng bảng băm nên thời gian tìm gần như không phụ thuộc số phần tử.'),
  ]),
];
