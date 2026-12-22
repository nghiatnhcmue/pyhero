import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';
import { seq } from '../curriculum/bigData.ts';

export const bank6: Exercise[] = [
  ...level<Exercise>(1, [
    out('b6-01', 'Chỉ số bắt đầu từ 0', 'Phần tử nào được in ra?', 'mau = ["đỏ", "xanh", "vàng"]\nprint(mau[0], mau[2])', ['đỏ vàng', 'đỏ xanh', 'xanh vàng', 'vàng đỏ'], 'Chỉ số bắt đầu từ 0 nên mau[0] là đỏ và mau[2] là vàng.'),
    quiz('b6-02', 'Số phần tử của danh sách', 'Danh sách a có 8 phần tử. Chỉ số của phần tử cuối cùng là bao nhiêu?', ['7', '8', '9', '0'], 'Các chỉ số chạy từ 0 đến len(a) - 1, tức là từ 0 đến 7.'),
    fill('b6-03', 'Thêm phần tử', 'Điền tên phương thức để thêm số 4 vào cuối danh sách:', 'a = [1, 2, 3]\na.{{0}}(4)\nprint(a)', ['append', 'add', 'push', 'remove'], 'append() thêm một phần tử vào cuối danh sách.'),
    tokens('b6-04', 'Khai báo danh sách', 'Ghép câu lệnh tạo danh sách diem gồm hai số 8 và 9:', ['diem', '=', '[', '8', ',', '9', ']'], ['(', ')'], 'Danh sách đặt trong ngoặc vuông, các phần tử cách nhau bởi dấu phẩy.'),
    prog('b6-05', 'Đọc dãy số', 'In phần tử đầu và cuối', 'Đọc một dòng gồm các số nguyên cách nhau dấu cách (ít nhất một số). In số đầu tiên và số cuối cùng trên một dòng.', 'a[0] là phần tử đầu, a[-1] là phần tử cuối.', {
      io: [['4 9 2 7', '4 7'], ['1 2', '1 2'], ['5', '5 5', 'Danh sách chỉ có một phần tử.'], ['6', '6 6', 'Dãy chỉ có một số: số đầu cũng là số cuối.'], ['-3 0 -8', '-3 -8', 'Có số âm và số 0.']],
      start: 'a = list(map(int, input().split()))\n# In phần tử đầu và phần tử cuối\n',
      sol: 'a = list(map(int, input().split()))\nprint(a[0], a[-1])',
      hints: ['Phần tử đầu có chỉ số 0.', 'Chỉ số -1 luôn chỉ phần tử cuối cùng.'],
    }),
    prog('b6-06', 'Duyệt danh sách', 'Danh sách đi chợ', 'Đọc một dòng gồm tên các món cách nhau dấu cách. In mỗi món trên một dòng, phía trước có dấu gạch và một dấu cách. Ví dụ: - trứng', 'for mon in ds cho lần lượt từng phần tử.', {
      io: [['trứng sữa', '- trứng\n- sữa'], ['rau', '- rau'], ['gạo mắm muối', '- gạo\n- mắm\n- muối', 'Ba món.'], ['gạo', '- gạo', 'Chỉ có một món.'], ['cá rau muối đậu', '- cá\n- rau\n- muối\n- đậu', 'Có nhiều món.'], ['trứng trứng', '- trứng\n- trứng', 'Món trùng tên vẫn in đủ.']],
      start: 'ds = input().split()\nfor mon in ds:\n    print(mon)\n',
      sol: 'ds = input().split()\nfor mon in ds:\n    print("-", mon)',
      hints: ['print() nhận được nhiều giá trị cách nhau bởi dấu phẩy.', 'Viết print("-", mon).'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b6-07', 'Cắt lát danh sách', 'Lát cắt không lấy phần tử ở chỉ số kết thúc. Kết quả là gì?', 'a = [10, 20, 30, 40, 50]\nprint(a[1:4])', ['[20, 30, 40]', '[10, 20, 30, 40]', '[20, 30, 40, 50]', '[20, 30]'], 'a[1:4] lấy các chỉ số 1, 2, 3.'),
    out('b6-08', 'Xóa phần tử', 'remove() xóa theo giá trị, pop() xóa theo chỉ số. Kết quả là gì?', 'a = [5, 3, 5, 8]\na.remove(5)\na.pop(0)\nprint(a)', ['[5, 8]', '[3, 8]', '[5, 3]', '[8]'], 'remove(5) xóa số 5 đầu tiên còn [3, 5, 8]. pop(0) xóa phần tử đầu còn [5, 8].'),
    bug('b6-09', 'Chỉ số vượt phạm vi', 'Chương trình dừng ở dòng 2. Cần in phần tử cuối cùng, sửa thế nào?', 'a = [7, 8, 9]\nprint(a[len(a)])', 2, ['IndexError: list index out of range', 'len(a) bằng 3 nhưng chỉ số lớn nhất là 2.'], ['print(a[len(a) - 1])', 'print(a[len(a) + 1])', 'print(a(len(a) - 1))', 'print(len(a) - 1)'], '9', 'Phần tử cuối có chỉ số len(a) - 1, hoặc viết gọn là a[-1].'),
    fill('b6-10', 'Kiểm tra có trong danh sách', 'Điền từ để in True vì lớp có bạn Lan:', 'lop = ["An", "Lan", "Minh"]\nprint("Lan" {{0}} lop)', ['in', 'on', 'not in', '=='], 'Toán tử in cho biết một giá trị có nằm trong danh sách hay không.'),
    quiz('b6-11', 'Thay đổi danh sách', 'Sau lệnh a = [1, 2, 3], lệnh nào đổi phần tử ở giữa thành 9?', ['a[1] = 9', 'a[2] = 9', 'a.append(9)', 'a = 9'], 'Phần tử ở giữa có chỉ số 1. Danh sách cho phép gán lại từng phần tử.'),
    prog('b6-12', 'Đếm theo điều kiện', 'Số bạn đạt điểm', 'Dòng đầu là các điểm (số thực) cách nhau dấu cách, dòng sau là điểm chuẩn. In số bạn có điểm từ điểm chuẩn trở lên.', 'Duyệt từng điểm, gặp điểm đạt thì tăng biến đếm.', {
      io: [['8 5.5 9 4\n5.5', '3'], ['1 2 3\n10', '0'], ['7 7 7\n7', '3', 'Mọi điểm đúng bằng điểm chuẩn.'], ['5\n5', '1', 'Một bạn, điểm đúng bằng điểm chuẩn.'], ['1 2 3\n9', '0', 'Không bạn nào đạt.'], ['6 7 8\n0', '3', 'Điểm chuẩn bằng 0 thì ai cũng đạt.'], ['7.5 7.25\n7.5', '1', 'Điểm lẻ sát dưới điểm chuẩn.']],
      sol: 'diem = list(map(float, input().split()))\nchuan = float(input())\ndem = 0\nfor d in diem:\n    if d >= chuan:\n        dem += 1\nprint(dem)',
      hints: ['Đọc dòng đầu bằng map(float, input().split()).', 'Điều kiện là d >= chuan.'],
    }),
    prog('b6-13', 'Các hàm sum(), max(), min()', 'Chấm điểm thi hát', 'Đọc điểm của các giám khảo (số nguyên, ít nhất 3 điểm) trên một dòng. Bỏ một điểm cao nhất và một điểm thấp nhất, in trung bình các điểm còn lại, làm tròn 2 chữ số thập phân.', 'Lấy tổng trừ đi max và min, rồi chia cho số điểm trừ 2.', {
      io: [['8 9 7 10 6', '8.0'], ['5 5 5', '5.0'], ['10 0 10 10', '10.0', 'Có nhiều điểm cao nhất, chỉ bỏ một điểm.'], ['7 8 8 9 10 6 7', '7.8', 'Nhiều giám khảo.'], ['5 9 1', '5.0', 'Vừa đúng 3 điểm thì còn lại một điểm.'], ['7 7 7 7', '7.0', 'Các điểm bằng nhau: chỉ bỏ một điểm cao nhất và một điểm thấp nhất.'], ['10 10 9 8 8', '9.0', 'Có hai điểm cao nhất thì chỉ bỏ một.'], ['1 9 5 5 6', '5.33', 'Trung bình là số lẻ vô hạn, cần làm tròn.'], ['0 10 0 10 3', '4.33', 'Có điểm 0 và điểm 10.']],
      sol: 'a = list(map(int, input().split()))\ntong = sum(a) - max(a) - min(a)\nprint(round(tong / (len(a) - 2), 2))',
      hints: ['sum(a), max(a), min(a) cho tổng, số lớn nhất, số nhỏ nhất.', 'Sau khi bỏ hai điểm, còn len(a) - 2 điểm.'],
    }),
    prog('b6-14', 'Tạo danh sách mới', 'Làm tròn giá tiền', 'Đọc một dòng gồm các giá tiền (số nguyên). Tạo danh sách mới, trong đó mỗi giá được làm tròn xuống bội của 1000. In các giá mới trên một dòng, cách nhau dấu cách.', 'x // 1000 * 1000 bỏ phần lẻ dưới 1000.', {
      io: [['12500 8000 999', '12000 8000 0'], ['1000', '1000'], ['55555 4321 70001', '55000 4000 70000', 'Các giá đều bị lẻ.'], ['0', '0', 'Giá 0 đồng.'], ['999', '0', 'Giá nhỏ hơn 1000.'], ['1999 2000 2001', '1000 2000 2000', 'Các giá sát mốc 2000.']],
      sol: 'a = list(map(int, input().split()))\nb = []\nfor x in a:\n    b.append(x // 1000 * 1000)\nprint(*b)',
      hints: ['Tạo danh sách rỗng b = [] rồi dùng append().', 'print(*b) in các phần tử cách nhau dấu cách.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b6-15', 'Gán danh sách không tạo bản sao', 'b và c khác nhau ở chỗ nào? Kết quả là gì?', 'a = [1, 2]\nb = a\nc = a[:]\na.append(3)\nprint(len(b), len(c))', ['3 2', '2 2', '3 3', '2 3'], 'b là cùng một danh sách với a nên cũng có 3 phần tử. c là bản sao được tạo trước khi thêm.'),
    out('b6-16', 'Duyệt theo vị trí', 'Danh sách được sửa ngay khi duyệt. Kết quả là gì?', 'a = [1, 2, 3, 4]\nfor i in range(1, len(a)):\n    a[i] = a[i] + a[i - 1]\nprint(a)', ['[1, 3, 6, 10]', '[1, 3, 5, 7]', '[3, 5, 7, 4]', '[1, 2, 3, 4]'], 'Mỗi phần tử cộng thêm phần tử đứng trước (đã được cập nhật), nên thu được tổng dồn từ đầu.'),
    bug('b6-17', 'Xóa khi đang duyệt', 'Cần xóa hết các số 0 nhưng vẫn còn sót một số 0. Sửa dòng 2:', 'a = [0, 0, 5, 0, 7]\nfor x in a:\n    if x == 0:\n        a.remove(x)\nprint(a)', 2, ['Không có thông báo lỗi, nhưng in ra [5, 0, 7] thay vì [5, 7]', 'Khi xóa một phần tử, các phần tử sau dồn lên và bị bỏ qua một phần tử.'], ['for x in a[:]:', 'for x in range(a):', 'for a in x:', 'for x in a[1:]:'], '[5, 7]', 'a[:] là bản sao, nên việc xóa trong a không ảnh hưởng tới vòng lặp.'),
    order('b6-18', 'Loại phần tử trùng', 'Sắp xếp để tạo danh sách b gồm các phần tử của a, mỗi giá trị chỉ lấy một lần và giữ thứ tự xuất hiện:', 'b = []\nfor x in a:\n    if x not in b:\n        b.append(x)\nprint(b)', '[4, 1, 9]', 'Trước khi thêm, kiểm tra x đã có trong b chưa.', { verify: { before: 'a = [4, 1, 4, 9, 1]' } }),
    prog('b6-19', 'So sánh hai phần tử kề nhau', 'Số ngày giá tăng', 'Đọc giá của một mặt hàng qua từng ngày trên một dòng. In số ngày mà giá cao hơn ngày ngay trước đó.', 'Bắt đầu từ chỉ số 1 để luôn có phần tử đứng trước.', {
      io: [['10 12 11 15 15 18', '3'], ['5 4 3', '0'], ['7', '0', 'Chỉ có một ngày.'], ['1 2 3 4 5', '4', 'Ngày nào cũng tăng.'], ['5', '0', 'Chỉ có một ngày.'], ['9 7 4', '0', 'Giá giảm liên tục.'], ['3 3 3', '0', 'Giá không đổi.'], ['1 2 3 4', '3', 'Giá tăng liên tục.'], ['1 2', '1', 'Chỉ có hai ngày.'], ['9 10 100', '2', 'Giá sau có nhiều chữ số hơn giá trước.']],
      sol: 'a = list(map(int, input().split()))\ndem = 0\nfor i in range(1, len(a)):\n    if a[i] > a[i - 1]:\n        dem += 1\nprint(dem)',
      hints: ['Duyệt i từ 1 đến len(a) - 1.', 'So sánh a[i] với a[i - 1].'],
    }),
    prog('b6-20', 'Danh sách đếm', 'Thống kê phiếu bầu', 'Dòng đầu là số ứng viên k (đánh số từ 1 đến k). Dòng sau là các phiếu bầu, mỗi phiếu là số của một ứng viên. In số phiếu của từng ứng viên, mỗi số một dòng, theo thứ tự từ 1 đến k.', 'Dùng danh sách dem có k + 1 phần tử, gặp phiếu p thì tăng dem[p].', {
      io: [['3\n1 2 1 3 1', '3\n1\n1'], ['2\n2 2', '0\n2'], ['4\n4 1 4 1 4', '2\n0\n0\n3', 'Có ứng viên không được phiếu nào.'], ['1\n1 1', '2', 'Chỉ có một ứng viên.'], ['3\n3 3 3', '0\n0\n3', 'Có ứng viên không được phiếu nào.'], ['2\n2', '0\n1', 'Chỉ có một phiếu.'], ['4\n4 1', '1\n0\n0\n1', 'Ứng viên đầu và cuối đều có phiếu, ở giữa không có.']],
      sol: 'k = int(input())\nphieu = list(map(int, input().split()))\ndem = [0] * (k + 1)\nfor p in phieu:\n    dem[p] += 1\nfor i in range(1, k + 1):\n    print(dem[i])',
      hints: ['[0] * (k + 1) tạo danh sách toàn số 0, chỉ số lớn nhất là k.', 'dem[p] += 1 cộng một phiếu cho ứng viên p.'],
    }),
    prog('b6-21', 'Dịch phần tử', 'Xoay danh sách', 'Dòng đầu là các số nguyên, dòng sau là k (k >= 0, có thể lớn hơn số phần tử). In danh sách sau khi chuyển k phần tử đầu lần lượt về cuối.', 'Xoay đủ một vòng thì danh sách trở lại như cũ, nên chỉ cần xoay k % len(a) lần. Dùng lát cắt để ghép hai phần.', {
      io: [['1 2 3 4 5\n2', '3 4 5 1 2'], ['7 8\n0', '7 8'], ['1 2 3\n7', '2 3 1', 'k lớn hơn số phần tử.'], ['9\n100', '9', 'Chỉ có một phần tử.'], ['1 2 3\n0', '1 2 3', 'k bằng 0 thì giữ nguyên.'], ['1 2 3\n3', '1 2 3', 'k bằng đúng số phần tử.'], ['7\n5', '7', 'Danh sách chỉ có một số.'], ['4 5 6\n2', '6 4 5', 'Chuyển hai phần tử về cuối.']],
      sol: 'a = list(map(int, input().split()))\nk = int(input()) % len(a)\nprint(*(a[k:] + a[:k]))',
      hints: ['Phần từ chỉ số k trở đi đứng trước, k phần tử đầu đứng sau.', 'Lấy k % len(a) để xử lí k lớn.'],
    }),
    prog('b6-22', 'Trộn hai danh sách', 'Ghép hai hàng người', 'Hai hàng người đã xếp theo chiều cao tăng dần. Mỗi hàng là một dòng số nguyên. Ghép thành một hàng vẫn tăng dần rồi in ra. Hãy so sánh hai người đứng đầu mỗi hàng và lấy người thấp hơn, không dùng sort() hay sorted().', 'Mỗi bước chỉ so sánh hai người đứng đầu. Khi một hàng hết người thì nối phần còn lại của hàng kia.', {
      io: [['150 160 170\n155 165', '150 155 160 165 170'], ['1\n2', '1 2'], ['5 6 7\n1 2', '1 2 5 6 7', 'Cả hàng thứ hai đứng trước.'], ['3 3 3\n3 3', '3 3 3 3 3', 'Các chiều cao bằng nhau.'], ['150\n140', '140 150', 'Mỗi hàng chỉ có một người.'], ['150 160\n150 160', '150 150 160 160', 'Hai hàng giống nhau.'], ['140 141\n150 151', '140 141 150 151', 'Cả hàng một thấp hơn hàng hai.'], ['170 171\n150 151', '150 151 170 171', 'Cả hàng hai thấp hơn hàng một.'], ['160\n150 155 165 170', '150 155 160 165 170', 'Hai hàng không bằng nhau về số người.']],
      sol: 'a = list(map(int, input().split()))\nb = list(map(int, input().split()))\nc = []\ni = 0\nj = 0\nwhile i < len(a) and j < len(b):\n    if a[i] <= b[j]:\n        c.append(a[i])\n        i += 1\n    else:\n        c.append(b[j])\n        j += 1\nprint(*(c + a[i:] + b[j:]))',
      rules: [["not mentions('sort', 'sorted')", 'Đề yêu cầu không dùng sort() hay sorted().']],
      hints: ['Dùng hai biến i, j chỉ người đứng đầu còn lại của mỗi hàng.', 'Khi vòng lặp dừng, một trong hai lát a[i:] và b[j:] là rỗng, nối cả hai vào kết quả.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b6-23', 'Sửa danh sách khi duyệt', 'Hai phần tử được đổi chỗ ở mỗi lượt. Kết quả là gì?', 'a = [4, 1, 3, 2]\nfor i in range(len(a) - 1):\n    if a[i] > a[i + 1]:\n        a[i], a[i + 1] = a[i + 1], a[i]\nprint(a)', ['[1, 3, 2, 4]', '[1, 2, 3, 4]', '[1, 4, 3, 2]', '[4, 3, 2, 1]'], 'Số 4 được đẩy dần về cuối. Một lượt chỉ đưa số lớn nhất về đúng chỗ, chưa sắp xếp xong cả dãy.'),
    prog('b6-24', 'Số lớn thứ nhì', 'Huy chương bạc', 'Đọc một dòng số nguyên là điểm của các thí sinh. In điểm cao thứ nhì, tức là điểm lớn nhất trong các điểm khác điểm cao nhất. Nếu mọi điểm bằng nhau thì in Không có.', 'Giữ hai biến: số lớn nhất và số lớn thứ nhì khác nó, cập nhật khi duyệt một lượt.', {
      io: [['7 9 8 9', '8'], ['5 5 5', 'Không có'], ['1 2', '1', 'Chỉ có hai thí sinh.'], ['-5 -1 -9 -1', '-5', 'Các điểm đều âm.'], ['10 3 7 8 2', '8', 'Điểm cao nhất đứng đầu.'], ['-500 -300 -400', '-400', 'Mọi điểm đều dưới -200.'], ['0 4', '0', 'Điểm cao thứ nhì là 0.']],
      sol: 'a = list(map(int, input().split()))\nlon = max(a)\ncon_lai = []\nfor x in a:\n    if x != lon:\n        con_lai.append(x)\nif len(con_lai) == 0:\n    print("Không có")\nelse:\n    print(max(con_lai))',
      hints: ['Tìm số lớn nhất trước, rồi bỏ hết các phần tử bằng số đó.', 'Nếu không còn phần tử nào thì mọi điểm bằng nhau.'],
    }),
    prog('b6-25', 'Đoạn liên tiếp', 'Dãy tăng dài nhất liên tiếp', 'Đọc một dòng số nguyên. In độ dài đoạn liên tiếp dài nhất mà mỗi số lớn hơn số đứng ngay trước nó.', 'Đang tăng thì kéo dài đoạn hiện tại, hết tăng thì bắt đầu đoạn mới có độ dài 1.', {
      io: [['1 2 3 2 5 6 7 8 1', '5'], ['9 8 7', '1'], ['4', '1', 'Chỉ có một số.'], ['1 1 1 2', '2', 'Hai số bằng nhau không tính là tăng.'], ['3 5', '2', 'Dãy chỉ có hai số và đang tăng.'], ['8 9 10 11', '4', 'Số có một chữ số đứng trước số có hai chữ số.'], ['-3 -2 0 5 -1', '4', 'Có số âm và số 0.'], ['-9 -5 -1', '3', 'Mọi số đều âm và tăng dần.']],
      sol: 'a = list(map(int, input().split()))\ndai = 1\ntot = 1\nfor i in range(1, len(a)):\n    if a[i] > a[i - 1]:\n        dai += 1\n    else:\n        dai = 1\n    if dai > tot:\n        tot = dai\nprint(tot)',
      hints: ['Đoạn ngắn nhất có độ dài 1 nên khởi tạo cả hai biến bằng 1.', 'Cập nhật kết quả tốt nhất ở cuối mỗi lượt.'],
    }),
    prog('b6-26', 'Đánh dấu bằng danh sách', 'Số còn thiếu nhỏ nhất', 'Đọc một dòng gồm các số nguyên (có thể âm hoặc trùng nhau, tối đa 100000 số). In ra số nguyên dương nhỏ nhất không xuất hiện trong dòng đó.', 'Với n số thì đáp án không vượt quá n + 1. Đánh dấu các số từ 1 đến n đã xuất hiện rồi tìm số đầu tiên chưa đánh dấu.', {
      io: [['3 1 2 5', '4'], ['2 3', '1'], ['1 2 3', '4', 'Không thiếu số nào ở giữa.'], ['-1 0 -7', '1', 'Không có số dương nào.'], ['1 1 2 2 4 4', '3', 'Có số trùng nhau.'], ['7', '1', 'Chỉ có một số lớn hơn 1.']],
      large: [[() => seq(100000, (i) => 100000 - i), '100001', 'Đủ 100000 số từ 1 tới 100000: tìm lại từng số trong danh sách sẽ quá chậm.']],
      sol: 'a = list(map(int, input().split()))\nn = len(a)\nco = [False] * (n + 2)\nfor x in a:\n    if 1 <= x <= n:\n        co[x] = True\ni = 1\nwhile co[i]:\n    i += 1\nprint(i)',
      hints: ['Tạo danh sách co gồm n + 2 giá trị False, gặp x trong khoảng 1 đến n thì đặt co[x] = True.', 'Tìm i nhỏ nhất từ 1 mà co[i] là False.'],
    }),
    prog('b6-27', 'Hai danh sách song song', 'Bạn tiến bộ nhất', 'Dòng 1 là tên các bạn, dòng 2 là điểm học kì 1, dòng 3 là điểm học kì 2 (số nguyên), các dòng có cùng số phần tử và theo cùng thứ tự. In tên bạn tăng nhiều điểm nhất kèm số điểm tăng. Nếu bằng nhau thì chọn bạn đứng trước. Số điểm tăng có thể âm.', 'Cùng một chỉ số i dùng cho cả ba danh sách.', {
      io: [['An Bình Chi\n5 8 6\n7 9 9', 'Chi 3'], ['Hà Nam\n9 9\n8 7', 'Hà -1'], ['Lan\n10\n10', 'Lan 0', 'Chỉ có một bạn.'], ['A B C\n1 2 3\n4 5 6', 'A 3', 'Các bạn tăng điểm như nhau.'], ['B F\n5 2\n6 5', 'F 3', 'Bạn tăng nhiều nhất đứng cuối.']],
      sol: 'ten = input().split()\nk1 = list(map(int, input().split()))\nk2 = list(map(int, input().split()))\ntot = 0\nfor i in range(1, len(ten)):\n    if k2[i] - k1[i] > k2[tot] - k1[tot]:\n        tot = i\nprint(ten[tot], k2[tot] - k1[tot])',
      hints: ['Lưu chỉ số của bạn tốt nhất thay vì lưu tên.', 'Khởi tạo bằng bạn đầu tiên để đúng cả khi mọi bạn đều giảm điểm.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b6-28', 'Trải đều giá trị', 'Trồng cây hai bên', 'Một hàng có n vị trí trồng cây, cho bằng dãy số 0 và 1 trên một dòng (1 là đã có cây). Không được có hai cây ở hai vị trí kề nhau, và dãy ban đầu đã thỏa mãn điều này. In số cây nhiều nhất có thể trồng thêm.', 'Đi từ trái sang phải, gặp chỗ trống mà hai bên đều trống thì trồng ngay. Trồng sớm nhất có thể không bao giờ thiệt.', {
      io: [['1 0 0 0 1', '1'], ['0 0 0 0 0', '3'], ['0', '1', 'Chỉ có một vị trí.'], ['1 0 1', '0', 'Không trồng thêm được.'], ['0 0 1 0 0 0 0 1 0 0', '3', 'Có chỗ trống ở cả hai đầu.'], ['0 0', '1', 'Chỉ có hai vị trí, đều trống.']],
      sol: 'a = [0] + list(map(int, input().split())) + [0]\ndem = 0\nfor i in range(1, len(a) - 1):\n    if a[i - 1] == 0 and a[i] == 0 and a[i + 1] == 0:\n        a[i] = 1\n        dem += 1\nprint(dem)',
      hints: ['Thêm số 0 vào hai đầu danh sách để vị trí đầu và cuối không phải trường hợp riêng.', 'Khi trồng cây ở vị trí i, nhớ gán a[i] = 1 để vị trí tiếp theo biết.'],
    }),
    prog('b6-29', 'Cân bằng hai phía', 'Điểm cân bằng', 'Đọc một dòng số nguyên (tối đa 100000 số). Tìm vị trí nhỏ nhất (đếm từ 1) sao cho tổng các số bên trái bằng tổng các số bên phải vị trí đó. Bên không có số nào thì tổng bằng 0. Nếu không có vị trí nào, in -1.', 'Tính tổng cả dãy một lần. Khi duyệt, tổng bên phải bằng tổng cả dãy trừ tổng bên trái trừ phần tử đang xét, nên không phải cộng lại từ đầu.', {
      io: [['1 7 3 6 5 6', '4'], ['1 2 3', '-1'], ['2 1 -1', '1', 'Bên trái không có số nào.'], ['5', '1', 'Cả hai bên đều rỗng.'], ['0 0 0', '1', 'Nhiều vị trí thỏa mãn, lấy vị trí nhỏ nhất.']],
      large: [[() => `${seq(49999, () => 1)} 7 ${seq(49999, () => 1)} 0`, '50000', 'Có 100000 số: tính lại tổng hai bên cho từng vị trí sẽ quá chậm.']],
      sol: 'a = list(map(int, input().split()))\ntong = sum(a)\ntrai = 0\nkq = -1\nfor i in range(len(a)):\n    if trai == tong - trai - a[i]:\n        kq = i + 1\n        break\n    trai += a[i]\nprint(kq)',
      hints: ['Gọi sum() trong vòng lặp sẽ rất chậm. Hãy giữ tổng bên trái trong một biến.', 'Tổng bên phải = tong - trai - a[i].'],
    }),
    prog('b6-30', 'Tìm phần tử chiếm đa số', 'Phần tử chiếm quá nửa', 'Đọc một dòng số nguyên (tối đa 200000 số). In ra số xuất hiện nhiều hơn một nửa số lần, hoặc in Không có. Cách đếm lại từ đầu cho từng số sẽ quá chậm.', 'Giữ một ứng viên và một biến đếm: gặp số giống ứng viên thì cộng 1, khác thì trừ 1, về 0 thì đổi ứng viên. Số chiếm quá nửa không thể bị loại hết. Cuối cùng đếm lại để xác nhận.', {
      io: [['3 3 4 2 3 3', '3'], ['1 2 3', 'Không có'], ['5 5 6 6', 'Không có', 'Đúng một nửa thì chưa đủ.'], ['8', '8', 'Chỉ có một số.'], ['1 2 1 2 1', '1', 'Các số xen kẽ nhau.'], ['2 1 1 2 1 1 2', '1', 'Số chiếm quá nửa nằm xen kẽ, không đứng liền nhau.'], ['1 3 3', '3', 'Số chiếm quá nửa không đứng đầu dãy.'], ['-1 -1 2', '-1', 'Số xuất hiện nhiều hơn một nửa là số âm.'], ['0 0 1', '0', 'Số xuất hiện nhiều hơn một nửa là số 0.']],
      large: [[() => seq(200000, (i) => (i % 2 ? 7 : i)), 'Không có', 'Có 200000 số, số 7 chiếm đúng một nửa: chưa phải quá nửa.']],
      sol: 'a = list(map(int, input().split()))\nung_vien = a[0]\ndem = 0\nfor x in a:\n    if dem == 0:\n        ung_vien = x\n    if x == ung_vien:\n        dem += 1\n    else:\n        dem -= 1\nif a.count(ung_vien) * 2 > len(a):\n    print(ung_vien)\nelse:\n    print("Không có")',
      hints: ['Cứ ghép một số với một số khác nó rồi bỏ cả hai. Số chiếm quá nửa luôn còn lại sau cùng.', 'Ứng viên tìm được chưa chắc đúng, hãy đếm lại bằng a.count() một lần.'],
    }),
  ]),
];
