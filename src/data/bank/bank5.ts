import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank5: Exercise[] = [
  ...level<Exercise>(1, [
    out('b5-01', 'while đếm tăng', 'Vòng lặp dừng khi điều kiện sai. Chương trình in gì?', 'i = 1\nwhile i <= 3:\n    print(i)\n    i = i + 1', ['1\n2\n3', '1\n2', '1\n2\n3\n4', '0\n1\n2\n3'], 'Khi i bằng 4, điều kiện i <= 3 sai nên vòng lặp dừng và 4 không được in.'),
    quiz('b5-02', 'Vòng lặp while', 'Vòng lặp while tiếp tục chạy khi nào?', ['Khi điều kiện còn đúng', 'Khi điều kiện sai', 'Đúng 10 lần', 'Đến khi biến đếm bằng 0'], 'Trước mỗi lượt, Python kiểm tra điều kiện. Còn đúng thì chạy tiếp, sai thì dừng.'),
    fill('b5-03', 'Điều kiện lặp tiếp', 'Điền phép so sánh để in ra 5 4 3 2 1:', 'n = 5\nwhile n {{0}} 0:\n    print(n, end=" ")\n    n -= 1', ['>', '>=', '<', '=='], 'Vòng lặp chạy khi n còn lớn hơn 0. Dùng >= thì số 0 cũng được in.'),
    tokens('b5-04', 'Lệnh break', 'Ghép dòng lệnh tạo vòng lặp chạy mãi cho tới khi gặp break:', ['while', 'True', ':'], ['true', 'for', '('], 'True viết hoa chữ T. Vòng lặp này chỉ dừng khi gặp break ở bên trong.'),
    prog('b5-05', 'while đếm tăng', 'Nhân đôi đến khi vượt mốc', 'Đọc số nguyên dương n. Bắt đầu từ 1, nhân đôi liên tục và in mỗi số trên một dòng khi số đó còn không vượt quá n.', 'Không biết trước số lượt lặp nên dùng while.', {
      io: [['10', '1\n2\n4\n8'], ['1', '1'], ['16', '1\n2\n4\n8\n16', 'n đúng bằng một số trong dãy.'], ['2', '1\n2', 'n đúng bằng 2.'], ['3', '1\n2', 'n nằm giữa hai lũy thừa của 2.'], ['15', '1\n2\n4\n8', 'n nhỏ hơn lũy thừa của 2 một đơn vị.']],
      start: 'n = int(input())\nx = 1\nwhile x <= n:\n    print(x)\n    # Nhân đôi x\n    x = n + 1\n',
      sol: 'n = int(input())\nx = 1\nwhile x <= n:\n    print(x)\n    x = x * 2',
      hints: ['Sửa dòng cuối thành phép nhân đôi x.', 'x = x * 2 cập nhật x cho lượt sau.'],
    }),
    prog('b5-06', 'Lệnh break', 'Dừng khi gặp số âm', 'Người dùng nhập các số nguyên, mỗi số một dòng. In lại từng số, dừng ngay khi gặp số âm (không in số âm đó).', 'while True kết hợp với break dùng khi không biết trước có bao nhiêu số.', {
      io: [['4\n7\n-1', '4\n7'], ['0\n-5', '0'], ['3\n2\n1\n0\n-9', '3\n2\n1\n0', 'Số 0 không phải số âm.'], ['-1', '', 'Gặp số âm ngay từ đầu.'], ['0\n5\n-8', '0\n5', 'Số 0 không phải số âm.'], ['3\n-2\n9', '3', 'Sau số âm còn dữ liệu nhưng không đọc nữa.']],
      start: 'while True:\n    x = int(input())\n    if x < 0:\n        break\n    # In x\n',
      sol: 'while True:\n    x = int(input())\n    if x < 0:\n        break\n    print(x)',
      hints: ['break đưa chương trình ra khỏi vòng lặp ngay lập tức.', 'Lệnh print(x) đặt sau if, cùng mức thụt lề với if.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b5-07', 'Lệnh continue', 'continue bỏ qua phần còn lại của lượt hiện tại. Kết quả là gì?', 'for i in range(1, 10):\n    if i % 3 != 0:\n        continue\n    print(i, end=" ")', ['3 6 9 ', '1 2 4 5 7 8 ', '1 2 ', '3 '], 'Số không chia hết cho 3 thì continue bỏ qua lệnh in và chuyển sang số tiếp theo.'),
    out('b5-08', 'Theo dõi while', 'Lập bảng theo dõi a và b. Kết quả là gì?', 'a = 20\nb = 0\nwhile a > 5:\n    a = a - 6\n    b = b + 1\nprint(a, b)', ['2 3', '8 2', '5 3', '2 4'], 'a lần lượt là 14, 8, 2. Sau 3 lượt thì a = 2 không còn lớn hơn 5.'),
    bug('b5-09', 'Vòng lặp không dừng', 'Vòng lặp này chạy mãi. Sửa dòng 4:', 'n = 3\nwhile n > 0:\n    print(n)\n    n + 1', 4, ['TimeoutError', 'Dòng 4 chỉ tính n + 1 rồi bỏ đi, n không hề thay đổi.'], ['    n -= 1', '    n += 1', '    n == 1', '    n = n'], '3\n2\n1', 'Mỗi lượt phải đưa n tiến gần tới lúc điều kiện sai.'),
    fill('b5-10', 'Bỏ chữ số cuối', 'Điền phép toán để vòng lặp đếm đúng 4 chữ số của n:', 'n = 2026\ndem = 0\nwhile n > 0:\n    n = n {{0}} 10\n    dem += 1\nprint(dem)', ['//', '%', '-', '/'], 'n // 10 bỏ chữ số cuối cùng. Khi n về 0 thì đã đếm hết các chữ số.'),
    quiz('b5-11', 'Chọn for hay while', 'Trường hợp nào nên dùng while thay vì for?', ['Hỏi lại mật khẩu cho đến khi nhập đúng', 'In bảng cửu chương từ 1 đến 10', 'Tính tổng 100 số đầu tiên', 'In 5 dòng chữ giống nhau'], 'Không biết trước phải hỏi bao nhiêu lần thì dùng while. Ba trường hợp kia biết trước số lượt.'),
    prog('b5-12', 'Đọc đến khi gặp số 0', 'Trung bình các số đã nhập', 'Nhập các số nguyên, mỗi số một dòng, kết thúc bằng số 0 (không tính số 0). In trung bình cộng làm tròn 2 chữ số thập phân. Nếu không có số nào thì in Không có dữ liệu.', 'Cần hai biến: tổng và số lượng. Kiểm tra số lượng trước khi chia để không chia cho 0.', {
      io: [['4\n8\n0', '6.0'], ['0', 'Không có dữ liệu'], ['1\n2\n2\n0', '1.67', 'Trung bình bị lẻ.'], ['-3\n3\n0', '0.0', 'Tổng bằng 0 nhưng vẫn có dữ liệu.'], ['5\n0', '5.0', 'Chỉ có một số.'], ['-4\n-7\n0', '-5.5', 'Trung bình là số âm.'], ['1\n1\n2\n0', '1.33', 'Trung bình là số lẻ vô hạn, cần làm tròn.']],
      sol: 'tong = 0\ndem = 0\nx = int(input())\nwhile x != 0:\n    tong += x\n    dem += 1\n    x = int(input())\nif dem == 0:\n    print("Không có dữ liệu")\nelse:\n    print(round(tong / dem, 2))',
      hints: ['Đọc số đầu tiên trước vòng lặp, đọc số tiếp theo ở cuối mỗi lượt.', 'Điều kiện kiểm tra cuối cùng là dem == 0, không phải tong == 0.'],
    }),
    prog('b5-13', 'Tách chữ số bằng // và %', 'Chữ số lớn nhất', 'Đọc số nguyên dương n. Dùng vòng lặp while để tìm và in chữ số lớn nhất của n.', 'Lấy chữ số cuối bằng % 10, so với giá trị lớn nhất rồi bỏ chữ số đó đi.', {
      io: [['2719', '9'], ['5', '5'], ['1000', '1', 'Có nhiều chữ số 0.'], ['33333', '3', 'Các chữ số bằng nhau.'], ['9000', '9', 'Chữ số lớn nhất đứng đầu.'], ['1234', '4', 'Các chữ số tăng dần.'], ['4321', '4', 'Các chữ số giảm dần.'], ['1', '1', 'Số có một chữ số.'], ['10', '1', 'Có chữ số 0.']],
      sol: 'n = int(input())\nlon = 0\nwhile n > 0:\n    d = n % 10\n    if d > lon:\n        lon = d\n    n //= 10\nprint(lon)',
      hints: ['Chữ số cuối là n % 10.', 'Cuối mỗi lượt: n //= 10.'],
      mustUse: ['while'],
    }),
    prog('b5-14', 'Lặp cho đến khi hợp lệ', 'Nhập điểm hợp lệ', 'Chương trình đọc các số nguyên, mỗi số một dòng. Gặp số ngoài khoảng 0 đến 10 thì in Nhập lại và đọc tiếp. Gặp số hợp lệ đầu tiên thì in Đã lưu kèm số đó rồi dừng. Ví dụ: Đã lưu 8', 'Vòng lặp chạy khi dữ liệu còn sai, nên điều kiện là x < 0 or x > 10.', {
      io: [['12\n-1\n8', 'Nhập lại\nNhập lại\nĐã lưu 8'], ['5', 'Đã lưu 5'], ['11\n10', 'Nhập lại\nĐã lưu 10', 'Đúng mốc 10.'], ['0', 'Đã lưu 0', 'Đúng mốc 0.'], ['-1\n0', 'Nhập lại\nĐã lưu 0', 'Sát dưới mốc 0 rồi tới đúng mốc 0.'], ['11\n-5\n25\n10', 'Nhập lại\nNhập lại\nNhập lại\nĐã lưu 10', 'Nhập sai nhiều lần liên tiếp.'], ['3', 'Đã lưu 3', 'Nhập đúng ngay lần đầu.']],
      sol: 'x = int(input())\nwhile x < 0 or x > 10:\n    print("Nhập lại")\n    x = int(input())\nprint("Đã lưu", x)',
      hints: ['Số không hợp lệ khi nhỏ hơn 0 hoặc lớn hơn 10.', 'Trong vòng lặp phải đọc lại x, nếu không vòng lặp sẽ chạy mãi.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b5-15', 'break trong vòng lặp', 'Vòng lặp dừng ở đâu? Kết quả là gì?', 'tong = 0\nfor i in range(1, 100):\n    tong += i\n    if tong > 10:\n        break\nprint(i, tong)', ['5 15', '4 10', '99 4950', '5 10'], 'Tổng lần lượt là 1, 3, 6, 10, 15. Khi i = 5, tổng 15 vượt 10 nên dừng.'),
    out('b5-16', 'break và vòng lặp lồng nhau', 'break chỉ thoát khỏi vòng lặp trong cùng chứa nó. Kết quả là gì?', 'for i in range(1, 4):\n    for j in range(1, 4):\n        if j == i:\n            break\n        print(i, j)', ['2 1\n3 1\n3 2', '1 1\n2 2\n3 3', '1 1\n2 1\n3 1', '2 1'], 'Khi i = 1, vòng trong dừng ngay. Khi i = 2 in được j = 1. Khi i = 3 in được j = 1 và 2.'),
    bug('b5-17', 'continue bỏ qua lệnh cập nhật', 'Chương trình cần in các số từ 1 đến 5 trừ số 3 nhưng lại chạy mãi không dừng. Sửa dòng 4:', 'i = 0\nwhile i < 5:\n    i += 1\n    if i == 3: i = 2\n    else: print(i)', 4, ['TimeoutError', 'Mỗi lần i lên 3 lại bị kéo về 2, nên vòng lặp không bao giờ tới 5.'], ['    if i == 3: continue', '    if i == 3: break', '    if i == 3: i = 5', '    if i != 3: continue'], '1\n2\n4\n5', 'continue bỏ qua số 3 mà không thay đổi i. break sẽ bỏ luôn cả 4 và 5.'),
    order('b5-18', 'Viết ngược một số', 'Đề cho sẵn n = 472. Sắp xếp để in ra số viết ngược 274:', 'nguoc = 0\nwhile n > 0:\n    nguoc = nguoc * 10 + n % 10\n    n //= 10\nprint(nguoc)', '274', 'Mỗi lượt lấy chữ số cuối của n gắn vào cuối của nguoc, rồi mới bỏ chữ số đó khỏi n.', { verify: { before: 'n = 472' } }),
    prog('b5-19', 'Theo dõi while', 'Dãy Collatz', 'Đọc số nguyên dương n. Lặp lại: nếu n chẵn thì chia đôi, nếu n lẻ thì nhân 3 cộng 1, cho đến khi n bằng 1. In số bước đã thực hiện.', 'Không biết trước số bước nên dùng while n != 1.', {
      io: [['6', '8'], ['1', '0'], ['27', '111', 'Số nhỏ nhưng nhiều bước.'], ['1024', '10', 'Lũy thừa của 2.'], ['2', '1', 'Chỉ cần một bước.'], ['3', '7', 'Số lẻ nhỏ nhất lớn hơn 1.'], ['7', '16', 'Có cả bước tăng và bước giảm.'], ['97', '118', 'Số nhỏ nhưng đi hơn 100 bước.']],
      sol: 'n = int(input())\nbuoc = 0\nwhile n != 1:\n    if n % 2 == 0:\n        n //= 2\n    else:\n        n = 3 * n + 1\n    buoc += 1\nprint(buoc)',
      hints: ['Dùng n //= 2 để n vẫn là số nguyên.', 'Tăng biến đếm một lần ở mỗi lượt, dù n chẵn hay lẻ.'],
    }),
    prog('b5-20', 'Lũy kế theo năm', 'Gửi tiết kiệm', 'Ban đầu có a đồng, mỗi năm số tiền tăng thêm r phần trăm (làm tròn xuống đến đồng). Đọc a, r và mục tiêu b trên một dòng (a < b, số nguyên dương, a * r >= 100). In số năm ít nhất để số tiền đạt từ b trở lên.', 'Mỗi năm cập nhật a = a + a * r // 100 và đếm số năm.', {
      io: [['1000000 10 1200000', '2'], ['100 100 800', '3'], ['5000000 6 10000000', '12', 'Gấp đôi số tiền.'], ['1000 1 1001', '1', 'Chỉ thiếu 1 đồng.'], ['100 100 200', '1', 'Vừa đúng mục tiêu sau một năm.'], ['100 100 201', '2', 'Thiếu một đồng nên phải thêm một năm.'], ['10 10 15', '5', 'Tiền lãi phải làm tròn xuống từng năm.'], ['50 2 60', '10', 'Tiền lãi mỗi năm chỉ vài đồng.'], ['117 5 668', '38', 'Tiền lãi có phần lẻ ở nhiều năm liên tiếp.']],
      sol: 'a, r, b = map(int, input().split())\nnam = 0\nwhile a < b:\n    a = a + a * r // 100\n    nam += 1\nprint(nam)',
      hints: ['Vòng lặp chạy khi a còn nhỏ hơn b.', 'Tiền lãi một năm là a * r // 100.'],
    }),
    prog('b5-21', 'Điều kiện dừng sớm', 'Kiểm tra số nguyên tố', 'Đọc số nguyên dương n (n <= 10 mũ 9). In Có nếu n là số nguyên tố (lớn hơn 1 và chỉ chia hết cho 1 và chính nó), ngược lại in Không.', 'Nếu n có ước lớn hơn 1 thì chắc chắn có một ước không vượt quá căn bậc hai của n, nên chỉ cần thử khi i * i <= n.', {
      io: [['7', 'Có'], ['12', 'Không'], ['1', 'Không', 'Số 1 không phải số nguyên tố.'], ['2', 'Có', 'Số nguyên tố chẵn duy nhất.'], ['49', 'Không', 'Bình phương của một số nguyên tố.'], ['999999937', 'Có', 'Số rất lớn, thử hết mọi số sẽ quá chậm.'], ['3', 'Có', 'Số nguyên tố lẻ nhỏ nhất.'], ['4', 'Không', 'Hợp số nhỏ nhất.'], ['9', 'Không', 'Bình phương của 3.'], ['25', 'Không', 'Bình phương của 5.'], ['15', 'Không', 'Hợp số lẻ.'], ['91', 'Không', 'Hợp số trông giống số nguyên tố.'], ['97', 'Có', 'Số nguyên tố có hai chữ số.'], ['999002449', 'Không', 'Bình phương của một số nguyên tố lớn.'], ['1000000000', 'Không', 'n lớn nhất.']],
      sol: 'n = int(input())\ni = 2\nwhile i * i <= n and n % i != 0:\n    i += 1\nif n > 1 and i * i > n:\n    print("Có")\nelse:\n    print("Không")',
      hints: ['Cho i chạy từ 2 khi i * i <= n, gặp ước thì dừng.', 'Nhớ xử lí riêng số 1.'],
    }),
    prog('b5-22', 'Trò chơi đoán số', 'Cao hơn hay thấp hơn', 'Dòng đầu là số bí mật. Các dòng sau là những lần đoán, lần đoán cuối cùng chắc chắn đúng. Với mỗi lần đoán sai, in Cao quá nếu số đoán lớn hơn số bí mật, in Thấp quá nếu nhỏ hơn. Khi đoán đúng, in Đúng sau k lần rồi dừng.', 'Đếm số lần đoán ngay khi đọc, trước khi so sánh.', {
      io: [['50\n80\n30\n50', 'Cao quá\nThấp quá\nĐúng sau 3 lần'], ['7\n7', 'Đúng sau 1 lần'], ['5\n1\n2\n3\n4\n5', 'Thấp quá\nThấp quá\nThấp quá\nThấp quá\nĐúng sau 5 lần', 'Đoán thấp nhiều lần.'], ['5\n4\n5', 'Thấp quá\nĐúng sau 2 lần', 'Đoán thấp hơn đúng 1 đơn vị.'], ['5\n6\n5', 'Cao quá\nĐúng sau 2 lần', 'Đoán cao hơn đúng 1 đơn vị.'], ['10\n1\n2\n20\n3\n10', 'Thấp quá\nThấp quá\nCao quá\nThấp quá\nĐúng sau 5 lần', 'Đoán sai nhiều lần.']],
      sol: 'bi_mat = int(input())\nlan = 0\nwhile True:\n    doan = int(input())\n    lan += 1\n    if doan > bi_mat:\n        print("Cao quá")\n    elif doan < bi_mat:\n        print("Thấp quá")\n    else:\n        print("Đúng sau", lan, "lần")\n        break',
      hints: ['Dùng while True và break khi đoán đúng.', 'print("Đúng sau", lan, "lần") in đúng câu thông báo.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b5-23', 'Theo dõi while hai biến', 'Hai biến cùng thay đổi. Kết quả là gì?', 'x = 13\ny = 5\nz = 0\nwhile x > 0:\n    if x % 2 == 1:\n        z += y\n    x //= 2\n    y *= 2\nprint(z)', ['65', '60', '45', '80'], 'Đây là cách nhân bằng gấp đôi và chia đôi: 13 * 5 = 5 + 20 + 40 = 65.'),
    prog('b5-24', 'Phân tích thừa số', 'Thừa số nguyên tố', 'Đọc số nguyên n (2 <= n <= 10 mũ 9). In các thừa số nguyên tố của n theo thứ tự tăng dần trên một dòng, cách nhau bởi dấu x. Ví dụ 60 = 2 x 2 x 3 x 5 thì in 2 x 2 x 3 x 5', 'Chia n cho p khi còn chia hết, rồi mới tăng p. Khi p * p > n thì phần còn lại của n là số nguyên tố.', {
      io: [['60', '2 x 2 x 3 x 5'], ['13', '13'], ['1024', '2 x 2 x 2 x 2 x 2 x 2 x 2 x 2 x 2 x 2', 'Lũy thừa của 2.'], ['49', '7 x 7', 'Bình phương của một số nguyên tố.'], ['999999937', '999999937', 'Số nguyên tố rất lớn.'], ['1000000000', '2 x 2 x 2 x 2 x 2 x 2 x 2 x 2 x 2 x 5 x 5 x 5 x 5 x 5 x 5 x 5 x 5 x 5', 'n lớn nhất: chỉ gồm thừa số 2 và 5.'], ['2', '2', 'n nhỏ nhất.']],
      sol: 'n = int(input())\nkq = ""\np = 2\nwhile p * p <= n:\n    while n % p == 0:\n        if kq != "":\n            kq += " x "\n        kq += str(p)\n        n //= p\n    p += 1\nif n > 1:\n    if kq != "":\n        kq += " x "\n    kq += str(n)\nprint(kq)',
      hints: ['Dùng hai vòng while lồng nhau: vòng trong chia hết cho p bao nhiêu lần thì ghi p bấy nhiêu lần.', 'Sau vòng lặp, nếu n còn lớn hơn 1 thì đó là thừa số cuối cùng.'],
    }),
    prog('b5-25', 'Hệ nhị phân', 'Đổi sang hệ nhị phân', 'Đọc số nguyên không âm n. In dạng nhị phân của n mà không dùng hàm bin(). Ví dụ 13 in ra 1101.', 'Chia liên tiếp cho 2, các số dư đọc ngược từ dưới lên chính là dạng nhị phân.', {
      io: [['13', '1101'], ['8', '1000'], ['0', '0', 'Số 0 cũng có dạng nhị phân là 0.'], ['1', '1', 'Số nhỏ nhất có chữ số 1.'], ['1000000', '11110100001001000000', 'Số lớn.']],
      sol: 'n = int(input())\nif n == 0:\n    print(0)\nelse:\n    kq = ""\n    while n > 0:\n        kq = str(n % 2) + kq\n        n //= 2\n    print(kq)',
      rules: [["not mentions('bin')", 'Đề yêu cầu không dùng hàm bin().']],
      hints: ['Số dư n % 2 là chữ số cuối cùng của dạng nhị phân.', 'Ghép số dư vào phía trước kết quả: kq = str(n % 2) + kq. Nhớ xử lí riêng n = 0.'],
      mustUse: ['while'],
    }),
    prog('b5-26', 'Ước chung và rút gọn', 'Cắt giấy thành hình vuông', 'Tờ giấy hình chữ nhật kích thước a x b (số nguyên dương, đến 10 mũ 9). Mỗi lần cắt ra một hình vuông lớn nhất có thể, cho tới khi hết giấy. Đọc a và b trên một dòng, in tổng số hình vuông thu được.', 'Từ tờ a x b (a >= b) cắt được a // b hình vuông cạnh b, còn lại tờ b x (a % b). Đây chính là thuật toán Ơ-clit.', {
      io: [['5 3', '4'], ['4 4', '1'], ['10 2', '5', 'Chia hết ngay lần đầu.'], ['1 1000000000', '1000000000', 'Tờ giấy rất dài, không thể cắt từng hình một.'], ['1071 462', '12', 'Cần nhiều bước.']],
      sol: 'a, b = map(int, input().split())\ndem = 0\nwhile b > 0:\n    dem += a // b\n    a, b = b, a % b\nprint(dem)',
      hints: ['Mỗi bước cắt một loạt hình vuông cạnh b, số lượng là a // b.', 'Sau đó phần còn lại có kích thước b và a % b. Nếu a < b thì a // b bằng 0 và hai cạnh tự đổi chỗ.'],
    }),
    prog('b5-27', 'Mô phỏng theo từng bước', 'Ốc sên leo cột', 'Cột cao h mét. Ban ngày ốc sên leo lên được a mét, ban đêm tụt xuống b mét (b < a). Đọc h, a, b trên một dòng (đến 10 mũ 15). In ốc sên lên tới đỉnh vào ngày thứ mấy. Không được mô phỏng từng ngày vì số ngày có thể rất lớn.', 'Ngày cuối ốc sên lên tới đỉnh nên không tụt nữa. Trước đó phải vượt quãng h - a với mỗi ngày thực tiến a - b, làm tròn lên.', {
      io: [['10 3 2', '8'], ['5 5 1', '1'], ['7 10 9', '1', 'Lên đỉnh ngay ngày đầu.'], ['1000000000000000 2 1', '999999999999999', 'Cột rất cao, không thể lặp từng ngày.'], ['11 4 1', '4', 'Quãng còn lại không chia hết.']],
      sol: 'h, a, b = map(int, input().split())\nif h <= a:\n    print(1)\nelse:\n    tien = a - b\n    print((h - a + tien - 1) // tien + 1)',
      hints: ['Vẽ ra giấy với h = 10, a = 3, b = 2: cuối mỗi đêm ốc sên ở độ cao nào?', 'Số ngày trước ngày cuối là (h - a) chia cho (a - b), làm tròn lên.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b5-28', 'Tìm nhanh bằng chia đôi', 'Căn bậc hai nguyên', 'Đọc số nguyên không âm n (n <= 10 mũ 30). In số nguyên lớn nhất x sao cho x * x <= n. Không dùng số thực và không dùng thư viện.', 'Giữ hai mốc trai và phai sao cho đáp án nằm giữa, mỗi lần thử số ở giữa rồi bỏ đi một nửa. 10 mũ 30 chỉ cần khoảng 100 bước.', {
      io: [['10', '3'], ['16', '4'], ['0', '0'], ['1', '1', 'Số nhỏ.'], ['999999999999999999999999999999', '999999999999999', 'Số có 30 chữ số, số thực sẽ bị sai.'], ['1000000000000000000000000000000', '1000000000000000', 'Đúng 10 mũ 30.']],
      sol: 'n = int(input())\ntrai = 0\nphai = n + 1\nwhile phai - trai > 1:\n    giua = (trai + phai) // 2\n    if giua * giua <= n:\n        trai = giua\n    else:\n        phai = giua\nprint(trai)',
      rules: [['not imports()', 'Đề yêu cầu không dùng thư viện.'], ["not operators('/') and not mentions('float') and not decimals()", 'Đề yêu cầu không dùng số thực.']],
      hints: ['Giữ trai là số chắc chắn thỏa mãn, phai là số chắc chắn quá lớn.', 'Mỗi lượt xét giua = (trai + phai) // 2 rồi cập nhật một trong hai mốc, dừng khi phai - trai bằng 1.'],
    }),
    prog('b5-29', 'Chu trình trong phép chia', 'Phần thập phân tuần hoàn', 'Đọc hai số nguyên dương a và b trên một dòng (a < b <= 1000). Khi chia a cho b, phần thập phân hoặc dừng lại, hoặc lặp theo chu kì. In độ dài chu kì, hoặc 0 nếu phép chia dừng. Ví dụ 1 / 7 = 0.142857142857... có chu kì 6.', 'Mỗi bước chia, số dư r trở thành r * 10 % b. Sau b bước chắc chắn số dư đã nằm trong chu trình, nên chỉ cần đếm xem mất bao nhiêu bước để gặp lại nó.', {
      io: [['1 7', '6'], ['1 4', '0'], ['1 3', '1'], ['5 6', '1', 'Có phần không lặp đứng trước chu kì.'], ['1 983', '982', 'Chu kì rất dài.'], ['1 1000', '0', 'Mẫu số lớn nhất, phép chia dừng.'], ['999 1000', '0', 'Mẫu số lớn nhất, tử số ngay dưới mẫu số.']],
      sol: 'a, b = map(int, input().split())\nr = a\nfor i in range(b):\n    r = r * 10 % b\nif r == 0:\n    print(0)\nelse:\n    dau = r\n    dem = 1\n    r = r * 10 % b\n    while r != dau:\n        r = r * 10 % b\n        dem += 1\n    print(dem)',
      hints: ['Làm như chia tay: nhân số dư với 10 rồi lấy dư cho b. Chỉ có b số dư khác nhau.', 'Chạy trước b bước để chắc chắn đã vào chu trình, ghi lại số dư đó, rồi đếm đến khi gặp lại.'],
    }),
    prog('b5-30', 'Nhận ra quy luật', 'Chữ số thứ k của dãy số viết liền', 'Viết liền các số nguyên dương: 123456789101112131415... Đọc k (1 <= k <= 10 mũ 15) và in chữ số ở vị trí thứ k.', 'Có 9 số một chữ số, 90 số hai chữ số, 900 số ba chữ số... Trừ dần từng nhóm để biết vị trí k rơi vào số nào và chữ số thứ mấy của số đó.', {
      io: [['5', '5'], ['11', '0'], ['15', '2'], ['189', '9', 'Chữ số cuối của số 99.'], ['190', '1', 'Chữ số đầu của số 100.'], ['1000000000000000', '2', 'k rất lớn.'], ['801', '3', 'Chữ số nằm giữa một số có ba chữ số.'], ['1', '1', 'k nhỏ nhất.']],
      sol: 'k = int(input())\ndo_dai = 1\nso_luong = 9\ndau = 1\nwhile k > do_dai * so_luong:\n    k -= do_dai * so_luong\n    do_dai += 1\n    so_luong *= 10\n    dau *= 10\nso = dau + (k - 1) // do_dai\nvi_tri = (k - 1) % do_dai\nfor i in range(do_dai - 1 - vi_tri):\n    so //= 10\nprint(so % 10)',
      hints: ['Nhóm các số có d chữ số gồm 9 * 10 mũ (d - 1) số. Trừ k đi tổng số chữ số của từng nhóm khi k còn lớn hơn.', 'Sau đó số cần tìm là số đầu nhóm cộng (k - 1) // d, và vị trí trong số đó là (k - 1) % d.'],
    }),
  ]),
];
