import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank17: Exercise[] = [
  ...level<Exercise>(1, [
    out('b17-01', 'Đổi tiền tham lam', 'Luôn lấy tờ lớn nhất còn vừa. Kết quả là gì?', 'con = 80\nso_to = 0\nfor to in [50, 20, 10]:\n    so_to += con // to\n    con %= to\nprint(so_to)', ['3', '2', '4', '8'], 'Lấy 1 tờ 50 còn 30, 1 tờ 20 còn 10, 1 tờ 10. Tổng cộng 3 tờ.'),
    quiz('b17-02', 'Tiêu chí tham lam', 'Có nhiều việc, mỗi việc tốn số phút khác nhau. Muốn làm xong nhiều việc nhất trong 60 phút thì nên chọn việc nào trước?', ['Việc tốn ít phút nhất', 'Việc tốn nhiều phút nhất', 'Việc có tên đứng trước', 'Việc nào cũng như nhau'], 'Việc ngắn để lại nhiều thời gian nhất cho các việc còn lại.'),
    fill('b17-03', 'Điền bảng từ nhỏ đến lớn', 'f[i] là số cách lên bậc i khi mỗi bước lên 1 hoặc 2 bậc. Điền để in 8:', 'f = [1, 1]\nfor i in range(2, 6):\n    f.append(f[i - 1] + f[{{0}}])\nprint(f[5])', ['i - 2', 'i', '0', 'i - 1'], 'Bước cuối đi từ bậc i - 1 hoặc bậc i - 2 nên cộng hai số cách đó.'),
    tokens('b17-04', 'Cập nhật giá trị tốt nhất', 'Ghép lệnh đặt tot bằng số nhỏ hơn giữa tot và x:', ['tot', '=', 'min', '(', 'tot', ',', 'x', ')'], ['max', '=='], 'min(tot, x) giữ lại giá trị nhỏ hơn.'),
    prog('b17-05', 'Tham lam cơ bản', 'Làm được bao nhiêu việc', 'Dòng đầu là số phút đang có. Dòng sau là thời gian của từng việc. In số việc nhiều nhất làm xong được.', 'Sắp xếp tăng dần rồi làm lần lượt cho đến khi hết giờ.', {
      io: [['60\n30 20 25 10', '3'], ['5\n10 20', '0'], ['100\n50 50', '2', 'Vừa đủ giờ.']],
      sol: 'phut = int(input())\ndem = 0\nfor x in sorted(map(int, input().split())):\n    if x <= phut:\n        phut -= x\n        dem += 1\nprint(dem)',
      hints: ['Sắp xếp thời gian các việc tăng dần.', 'Việc nào còn đủ thời gian thì làm và trừ số phút.'],
    }),
    prog('b17-06', 'Điền bảng từ nhỏ đến lớn', 'Số cách lên cầu thang', 'Viết hàm cau_thang(n) trả về số cách lên n bậc khi mỗi bước lên 1, 2 hoặc 3 bậc (0 <= n <= 100). Với n = 0 có 1 cách.', 'Số cách lên bậc i bằng tổng số cách lên ba bậc ngay trước đó.', {
      fn: [['cau_thang(3)', '4'], ['cau_thang(0)', '1'], ['cau_thang(1)', '1', 'Chỉ có một cách.'], ['cau_thang(100)', '180396380815100901214157639', 'Số rất lớn.']],
      sol: 'def cau_thang(n):\n    f = [1]\n    for i in range(1, n + 1):\n        f.append(sum(f[max(0, i - 3):i]))\n    return f[n]',
      hints: ['Đặt f[0] = 1 rồi tính dần f[1], f[2], ...', 'Với i nhỏ hơn 3 thì không có đủ ba bậc phía trước, cần lát cắt hoặc if.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b17-07', 'So sánh tham lam và tối ưu', 'Các tờ tiền là 1, 5, 7. Tham lam đổi 10 đồng hết mấy tờ, còn cách tốt nhất hết mấy tờ?', 'con, dem = 10, 0\nfor to in [7, 5, 1]:\n    dem += con // to\n    con %= to\nprint(dem, 2)', ['4 2', '2 2', '3 2', '10 2'], 'Tham lam lấy 7 + 1 + 1 + 1 là 4 tờ, trong khi 5 + 5 chỉ cần 2 tờ.'),
    out('b17-08', 'Theo dõi bảng quy hoạch động', 'f[i] là tổng tốt nhất khi không chọn hai số kề nhau. Kết quả là gì?', 'a = [3, 2, 5, 10]\nf = [0, 3]\nfor i in range(2, 5):\n    f.append(max(f[i - 1], f[i - 2] + a[i - 1]))\nprint(f)', ['[0, 3, 3, 8, 13]', '[0, 3, 5, 10, 20]', '[0, 3, 3, 8, 10]', '[0, 3, 2, 8, 12]'], 'f[2] = max(3, 2) = 3, f[3] = max(3, 3 + 5) = 8, f[4] = max(8, 3 + 10) = 13.'),
    bug('b17-09', 'Giá trị khởi đầu sai', 'Tìm số tờ ít nhất để đổi 6 đồng với tờ 3 và 4. Kết quả ra 0 thay vì 2. Sửa dòng 2:', 's = 6\nf = [0] * (s + 1)\nfor i in range(1, s + 1):\n    for to in (3, 4):\n        if i >= to:\n            f[i] = min(f[i], f[i - to] + 1)\nprint(f[s])', 2, ['Không có thông báo lỗi, nhưng in ra 0 thay vì 2', 'Mọi ô đều bằng 0 nên min luôn giữ lại 0.'], ["f = [0] + [10 ** 9] * s", 'f = [1] * (s + 1)', 'f = [10 ** 9] * (s + 1)', 'f = [0] * s + [10 ** 9]'], '2', 'Chỉ f[0] bằng 0. Các ô khác bắt đầu bằng một số rất lớn, nghĩa là chưa đổi được.'),
    fill('b17-10', 'Đếm đường đi trên lưới', 'Chỉ đi sang phải hoặc xuống dưới. Điền để đếm số đường đi trên lưới 3 x 3 (kết quả 6):', 'f = [[1] * 3 for i in range(3)]\nfor i in range(1, 3):\n    for j in range(1, 3):\n        f[i][j] = f[i - 1][j] + {{0}}\nprint(f[2][2])', ['f[i][j - 1]', 'f[i - 1][j - 1]', '1', 'f[i][j]'], 'Tới ô (i, j) chỉ có thể từ ô phía trên hoặc ô bên trái.'),
    quiz('b17-11', 'Khi nào cần quy hoạch động', 'Dấu hiệu nào cho thấy nên dùng quy hoạch động?', ['Cùng một bài toán nhỏ được dùng lại nhiều lần', 'Dữ liệu đã được sắp xếp', 'Bài toán chỉ có một cách làm', 'Cần in kết quả theo thứ tự ngược'], 'Lưu kết quả của các bài toán nhỏ giúp không phải tính lại chúng.'),
    prog('b17-12', 'Tham lam với sắp xếp', 'Ghép cặp qua cầu', 'Xe chở tối đa 2 người và tổng cân nặng không quá w. Mọi người đều nhẹ hơn hoặc bằng w. Viết hàm so_xe(a, w) trả về số chuyến ít nhất để chở hết. Có thể có 50000 người.', 'Ghép người nặng nhất với người nhẹ nhất. Nếu không vừa thì người nặng nhất phải đi một mình.', {
      fn: [['so_xe([50, 70, 80, 40], 120)', '2'], ['so_xe([60, 60, 60], 100)', '3'], ['so_xe([], 10)', '0', 'Không có ai.'], ['so_xe([5], 5)', '1', 'Chỉ có một người.']],
      large: [['so_xe([i * 7919 % 10007 for i in range(50000)], 10007)', '25000', 'Rất nhiều người.']],
      sol: 'def so_xe(a, w):\n    a = sorted(a)\n    i, j = 0, len(a) - 1\n    dem = 0\n    while i <= j:\n        if a[i] + a[j] <= w:\n            i += 1\n        j -= 1\n        dem += 1\n    return dem',
      hints: ['Sắp xếp, đặt hai con trỏ ở người nhẹ nhất và người nặng nhất.', 'Mỗi chuyến luôn chở người nặng nhất, và chở thêm người nhẹ nhất nếu vừa.'],
    }),
    prog('b17-13', 'Đoạn liên tiếp có tổng lớn nhất', 'Chuỗi ngày lãi nhất', 'Viết hàm lai_nhat(a) trả về tổng lớn nhất của một đoạn liên tiếp khác rỗng trong danh sách số nguyên a. Danh sách có thể dài 100000 số.', 'Tổng tốt nhất kết thúc tại vị trí i là a[i], cộng thêm tổng tốt nhất kết thúc tại i - 1 nếu tổng đó dương.', {
      fn: [['lai_nhat([4, -1, 5, -9, 6])', '8'], ['lai_nhat([-3, -1, -2])', '-1'], ['lai_nhat([7])', '7', 'Chỉ có một ngày.'], ['lai_nhat([1, 2, 3])', '6', 'Lấy cả danh sách.']],
      large: [['lai_nhat([i % 7 - 3 for i in range(100000)])', '6', 'Danh sách dài.']],
      sol: 'def lai_nhat(a):\n    ket_thuc = tot = a[0]\n    for x in a[1:]:\n        ket_thuc = max(x, ket_thuc + x)\n        tot = max(tot, ket_thuc)\n    return tot',
      hints: ['Giữ hai biến: tổng tốt nhất kết thúc ở ngày hiện tại, và tổng tốt nhất từ trước tới giờ.', 'Khởi tạo cả hai bằng a[0] để đúng khi mọi số đều âm.'],
    }),
    prog('b17-14', 'Đổi tiền ít tờ nhất', 'Dây ruy băng', 'Dây dài n cm cần cắt thành các đoạn, mỗi đoạn có độ dài a, b hoặc c. Viết hàm nhieu_doan(n, a, b, c) trả về số đoạn nhiều nhất khi cắt vừa hết dây, hoặc -1 nếu không cắt được (n <= 10000).', 'f[i] là số đoạn nhiều nhất của dây dài i. Dây không cắt được thì đánh dấu bằng số âm.', {
      fn: [['nhieu_doan(7, 5, 2, 3)', '3'], ['nhieu_doan(1, 2, 3, 4)', '-1'], ['nhieu_doan(4, 4, 4, 4)', '1', 'Ba độ dài giống nhau.'], ['nhieu_doan(10000, 7, 11, 13)', '1428', 'Dây rất dài.']],
      sol: 'def nhieu_doan(n, a, b, c):\n    f = [0] + [-1] * n\n    for i in range(1, n + 1):\n        for x in (a, b, c):\n            if i >= x and f[i - x] >= 0:\n                f[i] = max(f[i], f[i - x] + 1)\n    return f[n]',
      hints: ['Đoạn cuối cùng có độ dài x thì phần còn lại dài i - x.', 'Chỉ dùng f[i - x] khi phần còn lại cắt được, tức là f[i - x] >= 0.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b17-15', 'Theo dõi bài toán cái túi', 'Duyệt sức chứa từ lớn đến nhỏ. Kết quả là gì?', 'f = [0] * 6\nfor nang, gia in [(2, 3), (3, 4)]:\n    for w in range(5, nang - 1, -1):\n        f[w] = max(f[w], f[w - nang] + gia)\nprint(f)', ['[0, 0, 3, 4, 4, 7]', '[0, 0, 3, 4, 6, 7]', '[0, 0, 3, 4, 7, 7]', '[0, 0, 3, 3, 3, 3]'], 'Túi 5 kg chứa được cả hai món, giá trị 7. Túi 4 kg chỉ chứa được một món, tốt nhất là 4.'),
    bug('b17-16', 'Một món bị lấy nhiều lần', 'Mỗi món chỉ có một cái, túi 4 kg. Kết quả phải là 5 nhưng ra 10 vì lấy món đầu hai lần. Sửa dòng 3:', 'f = [0] * 5\nfor nang, gia in [(2, 5), (3, 4)]:\n    for w in range(nang, 5):\n        f[w] = max(f[w], f[w - nang] + gia)\nprint(f[4])', 3, ['Không có thông báo lỗi, nhưng in ra 10 thay vì 5', 'Duyệt w tăng dần thì f[w - nang] có thể đã chứa chính món đang xét.'], ['    for w in range(4, nang - 1, -1):', '    for w in range(4, nang, 1):', '    for w in range(nang, 4):', '    for w in range(5, nang, -1):'], '5', 'Duyệt w giảm dần để f[w - nang] vẫn là kết quả khi chưa xét món này.'),
    order('b17-17', 'Viết hàm quy hoạch động', 'Đề cho sẵn a là số tiền ở từng ô, đi từ trái sang phải, mỗi bước nhảy 1 hoặc 2 ô. Sắp xếp để tính tổng lớn nhất khi tới ô cuối cùng, bắt đầu từ ô 0:', 'f = [a[0], a[0] + a[1]]\nfor x in a[2:]:\n    f.append(max(f[-1], f[-2]) + x)\nprint(f[-1])', '7', 'Tới một ô từ ô ngay trước hoặc ô trước đó nữa, chọn bên có tổng lớn hơn.', { verify: { before: 'a = [1, -5, 2, -3, 4]' } }),
    quiz('b17-18', 'Ý nghĩa của trạng thái', 'Bài cái túi: f[i][w] là giá trị lớn nhất khi xét i món đầu và sức chứa w. Món thứ i nặng p, giá g. Công thức nào đúng khi w >= p?', ['max(f[i - 1][w], f[i - 1][w - p] + g)', 'max(f[i][w], f[i][w - p] + g)', 'f[i - 1][w] + g', 'max(f[i - 1][w], g)'], 'Hoặc bỏ món i (giữ f[i - 1][w]), hoặc lấy món i và phần còn lại chỉ dùng i - 1 món đầu.'),
    prog('b17-19', 'Tham lam chọn hoạt động', 'Bắn bóng bay', 'Mỗi quả bóng phủ một đoạn [trái, phải] trên trục ngang. Một mũi tên bắn thẳng lên tại x làm vỡ mọi bóng có trái <= x <= phải. Viết hàm mui_ten(bong) trả về số mũi tên ít nhất để vỡ hết bóng.', 'Sắp theo đầu phải. Bắn tại đầu phải của quả bóng chưa vỡ đầu tiên, mũi tên này làm vỡ nhiều bóng phía sau nhất có thể.', {
      fn: [['mui_ten([(10, 16), (2, 8), (1, 6), (7, 12)])', '2'], ['mui_ten([(1, 2), (3, 4)])', '2'], ['mui_ten([])', '0', 'Không có bóng.'], ['mui_ten([(1, 5), (5, 9)])', '1', 'Hai bóng chạm nhau ở một điểm.']],
      sol: 'def mui_ten(bong):\n    dem = 0\n    x = None\n    for trai, phai in sorted(bong, key=lambda b: b[1]):\n        if x is None or trai > x:\n            dem += 1\n            x = phai\n    return dem',
      hints: ['Sắp xếp các đoạn theo đầu phải tăng dần.', 'Chỉ bắn mũi tên mới khi bóng hiện tại bắt đầu sau vị trí mũi tên gần nhất.'],
    }),
    prog('b17-20', 'Đường đi có chi phí nhỏ nhất', 'Đi trên lưới ít tốn nhất', 'Viết hàm it_ton(a) nhận bảng phí từng ô. Đi từ góc trên trái tới góc dưới phải, mỗi bước sang phải hoặc xuống dưới, trả phí của mọi ô đi qua. Trả về tổng phí nhỏ nhất.', 'Ô ở hàng đầu chỉ tới được từ bên trái, ô ở cột đầu chỉ tới được từ phía trên, các ô khác chọn bên rẻ hơn.', {
      fn: [['it_ton([[1, 3, 1], [1, 5, 1], [4, 2, 1]])', '7'], ['it_ton([[5]])', '5'], ['it_ton([[1, 2, 3]])', '6', 'Chỉ có một hàng.'], ['it_ton([[1], [9], [2]])', '12', 'Chỉ có một cột.']],
      large: [['it_ton([[(i * j) % 10 for j in range(200)] for i in range(200)])', '33', 'Lưới 200 x 200.']],
      sol: 'def it_ton(a):\n    n, m = len(a), len(a[0])\n    f = [hang[:] for hang in a]\n    for i in range(n):\n        for j in range(m):\n            if i > 0 and j > 0:\n                f[i][j] += min(f[i - 1][j], f[i][j - 1])\n            elif i > 0:\n                f[i][j] += f[i - 1][j]\n            elif j > 0:\n                f[i][j] += f[i][j - 1]\n    return f[n - 1][m - 1]',
      hints: ['f[i][j] là phí nhỏ nhất để tới ô (i, j).', 'Xử lí riêng hàng đầu và cột đầu vì chỉ có một hướng tới.'],
    }),
    prog('b17-21', 'Đếm số cách đổi tiền', 'Bao nhiêu cách trả tiền', 'Viết hàm so_cach(s, to) trả về số cách trả đúng s đồng bằng các loại tờ trong danh sách to (các mệnh giá khác nhau, số lượng không hạn chế). Hai cách chỉ khác thứ tự thì tính là một. Biết 0 <= s <= 10000.', 'Xét từng loại tờ ở vòng ngoài để mỗi cách được đếm đúng một lần theo thứ tự loại tờ.', {
      fn: [['so_cach(5, [1, 2, 5])', '4'], ['so_cach(3, [2])', '0'], ['so_cach(0, [1, 2])', '1', 'Có đúng một cách: không dùng tờ nào.'], ['so_cach(10000, [1, 5, 10, 25, 50])', '6794128501', 'Số tiền lớn.']],
      sol: 'def so_cach(s, to):\n    f = [1] + [0] * s\n    for t in to:\n        for i in range(t, s + 1):\n            f[i] += f[i - t]\n    return f[s]',
      hints: ['f[0] = 1 vì có một cách trả 0 đồng.', 'Vòng ngoài duyệt loại tờ, vòng trong duyệt số tiền tăng dần vì mỗi loại dùng được nhiều lần.'],
    }),
    prog('b17-22', 'Dãy con tăng', 'Xếp tháp hộp', 'Mỗi hộp có kích thước (rộng, dài). Hộp A đặt được lên hộp B khi cả rộng và dài của A đều nhỏ hơn hẳn của B. Viết hàm thap(hop) trả về số hộp nhiều nhất của một chồng. Không được xoay hộp, có tối đa 300 hộp.', 'Sắp xếp hộp tăng dần, rồi f[i] là chiều cao lớn nhất của chồng có hộp i ở dưới cùng.', {
      fn: [['thap([(5, 4), (6, 4), (6, 7), (2, 3)])', '3'], ['thap([(1, 1), (1, 1)])', '1'], ['thap([])', '0', 'Không có hộp nào.'], ['thap([(1, 9), (2, 8), (3, 7)])', '1', 'Không hộp nào đặt được lên hộp nào.']],
      large: [['thap([(i * 37 % 301, i * 53 % 307) for i in range(300)])', '22', '300 hộp.']],
      sol: 'def thap(hop):\n    hop = sorted(hop)\n    f = []\n    for i in range(len(hop)):\n        tot = 0\n        for j in range(i):\n            if hop[j][0] < hop[i][0] and hop[j][1] < hop[i][1]:\n                tot = max(tot, f[j])\n        f.append(tot + 1)\n    return max(f, default=0)',
      hints: ['Sau khi sắp xếp, hộp đặt lên trên luôn đứng trước trong danh sách.', 'Với mỗi hộp i, tìm hộp j < i nhỏ hơn ở cả hai chiều và có f[j] lớn nhất.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b17-23', 'Ước lượng số thao tác', 'Biến dem đếm số lần tính của hai cách. Kết quả là gì?', 'dem = 0\ndef f(n):\n    global dem\n    dem += 1\n    return 1 if n < 2 else f(n - 1) + f(n - 2)\nf(6)\nprint(dem, 6 + 1)', ['25 7', '13 7', '64 7', '21 7'], 'Số lời gọi c(n) = c(n - 1) + c(n - 2) + 1: 1, 1, 3, 5, 9, 15, 25. Nếu ghi nhớ thì chỉ có 7 giá trị cần tính.'),
    prog('b17-24', 'Truy vết quy hoạch động', 'Chọn những món nào', 'Có danh sách mon gồm các bộ (nặng, giá trị), mỗi món có một cái, và túi chứa tối đa w kg (w <= 1000, tối đa 50 món). Viết hàm chon(mon, w) trả về danh sách chỉ số (từ 0, tăng dần) các món được chọn để tổng giá trị lớn nhất. Khi truy vết từ món cuối về món đầu, nếu không lấy món đó mà vẫn đạt giá trị tốt nhất thì không lấy.', 'Giữ cả bảng f[i][w]. Đi ngược từ món cuối: nếu f[i][w] khác f[i - 1][w] thì chắc chắn đã lấy món i.', {
      fn: [['chon([(2, 3), (3, 4), (4, 5)], 5)', '[0, 1]'], ['chon([(10, 100)], 5)', '[]'], ['chon([(1, 1), (1, 1), (1, 1)], 2)', '[0, 1]', 'Các món giống hệt nhau.'], ['chon([(5, 10), (4, 40), (6, 30), (3, 50)], 10)', '[1, 3]', 'Không lấy hết được.']],
      large: [['chon([(i % 17 + 5, i * 31 % 97 + 1) for i in range(50)], 300)', '[1, 2, 3, 5, 6, 8, 9, 12, 15, 17, 18, 20, 21, 24, 25, 27, 28, 31, 34, 35, 36, 37, 39, 40, 42, 43, 46]', '50 món.']],
      sol: 'def chon(mon, w):\n    f = [[0] * (w + 1)]\n    for nang, gia in mon:\n        truoc = f[-1]\n        moi = truoc[:]\n        for k in range(nang, w + 1):\n            moi[k] = max(truoc[k], truoc[k - nang] + gia)\n        f.append(moi)\n    kq = []\n    for i in range(len(mon), 0, -1):\n        if f[i][w] != f[i - 1][w]:\n            kq.append(i - 1)\n            w -= mon[i - 1][0]\n    return kq[::-1]',
      hints: ['Muốn truy vết thì phải giữ lại mọi hàng của bảng, không dùng bảng một chiều.', 'Khi lấy món i, giảm w đi đúng khối lượng của món đó rồi xét tiếp món i - 1.'],
    }),
    prog('b17-25', 'Tham lam với nhảy ô', 'Nhảy ít lần nhất', 'Ở ô i bạn nhảy được tối đa a[i] ô về phía trước. Viết hàm it_nhay(a) trả về số lần nhảy ít nhất để đi từ ô đầu tới ô cuối, hoặc -1 nếu không tới được. Danh sách có thể dài 100000 ô.', 'Giữ mốc xa nhất tới được với số lần nhảy hiện tại. Đi hết mốc đó mới phải nhảy thêm, và mốc mới là điểm xa nhất tới được từ các ô vừa đi qua.', {
      fn: [['it_nhay([2, 3, 1, 1, 4])', '2'], ['it_nhay([1, 0, 5])', '-1'], ['it_nhay([0])', '0', 'Đã ở ô cuối.'], ['it_nhay([5, 1, 1, 1, 1, 1])', '1', 'Nhảy một lần là tới.']],
      large: [['it_nhay([3] * 100000)', '33333', 'Danh sách dài.']],
      sol: 'def it_nhay(a):\n    lan = 0\n    moc = 0\n    xa = 0\n    for i in range(len(a) - 1):\n        xa = max(xa, i + a[i])\n        if i == moc:\n            if xa == i:\n                return -1\n            lan += 1\n            moc = xa\n    return lan',
      hints: ['Với 100000 ô, công thức f[i] = min(f[j]) + 1 xét mọi j sẽ quá chậm.', 'Coi các ô tới được sau k lần nhảy là một lớp. Đi hết lớp hiện tại thì tăng số lần nhảy.'],
    }),
    prog('b17-26', 'Quy hoạch động với trạng thái phụ', 'Mua bán có nghỉ', 'Biết giá một món hàng trong nhiều ngày. Mỗi ngày chỉ làm một việc: mua một món, bán món đang có, hoặc nghỉ. Mỗi lúc giữ tối đa một món, và ngày ngay sau khi bán phải nghỉ. Viết hàm lai(gia) trả về tiền lãi lớn nhất. Có thể có 50000 ngày.', 'Mỗi ngày kết thúc ở một trong ba tình trạng: đang giữ hàng, vừa bán xong, hoặc rảnh tay. Tính lãi tốt nhất cho từng tình trạng từ ngày hôm trước.', {
      fn: [['lai([1, 2, 3, 0, 2])', '3'], ['lai([5, 4, 3])', '0'], ['lai([])', '0', 'Không có ngày nào.'], ['lai([1, 4, 2, 9])', '8', 'Nghỉ sau khi bán có thể làm lỡ dịp mua rẻ.']],
      large: [['lai([i * 7919 % 1009 for i in range(50000)])', '6490192', 'Nhiều ngày.']],
      sol: 'def lai(gia):\n    giu = -10 ** 18\n    vua_ban = -10 ** 18\n    ranh = 0\n    for g in gia:\n        giu, vua_ban, ranh = max(giu, ranh - g), giu + g, max(ranh, vua_ban)\n    return max(vua_ban, ranh)',
      hints: ['Chỉ được mua khi hôm trước ở tình trạng rảnh tay.', 'Cập nhật ba biến cùng lúc bằng phép gán nhiều biến, để biến nào cũng dùng giá trị của ngày hôm trước.'],
    }),
    prog('b17-27', 'Dãy con có tổng lớn nhất', 'Hái quả theo hàng', 'Viết hàm hai(a) với a[i] là số quả trên cây i, các cây xếp thành vòng tròn (cây đầu kề cây cuối). Không được hái hai cây kề nhau. Trả về tổng số quả nhiều nhất. Có thể có 100000 cây.', 'Cây đầu và cây cuối không cùng được hái, nên giải hai bài trên hàng thẳng: bỏ cây đầu, hoặc bỏ cây cuối.', {
      fn: [['hai([2, 3, 2])', '3'], ['hai([1, 2, 3, 1])', '4'], ['hai([5])', '5', 'Chỉ có một cây.'], ['hai([4, 9])', '9', 'Hai cây kề nhau.'], ['hai([5, 1, 1, 5])', '6', 'Cây đầu và cây cuối kề nhau.']],
      large: [['hai([i * 7919 % 1009 for i in range(100000)])', '28477873', 'Nhiều cây.']],
      sol: 'def hai(a):\n    def hang_thang(b):\n        truoc = nay = 0\n        for x in b:\n            truoc, nay = nay, max(nay, truoc + x)\n        return nay\n\n    if len(a) == 1:\n        return a[0]\n    return max(hang_thang(a[1:]), hang_thang(a[:-1]))',
      hints: ['Giải bài trên hàng thẳng trước: f[i] = max(f[i - 1], f[i - 2] + a[i]).', 'Gọi lời giải đó hai lần, với danh sách bỏ phần tử đầu và danh sách bỏ phần tử cuối. Nhớ trường hợp chỉ có một cây.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b17-28', 'Quy hoạch động và tìm nhị phân', 'Lịch làm thêm tốt nhất', 'Mỗi việc là bộ (bắt đầu, kết thúc, tiền công). Hai việc không được trùng giờ, việc này kết thúc đúng lúc việc kia bắt đầu thì được. Viết hàm nhieu_tien(viec) trả về tổng tiền công lớn nhất. Có thể có 20000 việc.', 'Sắp theo giờ kết thúc. Với mỗi việc, hoặc bỏ qua, hoặc nhận và cộng với kết quả tốt nhất của các việc kết thúc không muộn hơn lúc nó bắt đầu, tìm bằng bisect.', {
      fn: [['nhieu_tien([(1, 3, 50), (2, 4, 10), (3, 5, 40), (3, 6, 70)])', '120'], ['nhieu_tien([(1, 10, 100), (2, 3, 20), (4, 6, 70)])', '100'], ['nhieu_tien([])', '0', 'Không có việc nào.'], ['nhieu_tien([(1, 2, 5), (2, 3, 6), (3, 4, 7)])', '18', 'Các việc nối tiếp nhau.']],
      large: [['nhieu_tien([(i * 7919 % 50000, i * 7919 % 50000 + i % 50 + 1, i % 97 + 1) for i in range(20000)])', '235687', '20000 việc.']],
      sol: 'from bisect import bisect_right\n\ndef nhieu_tien(viec):\n    viec = sorted(viec, key=lambda v: v[1])\n    ket = [v[1] for v in viec]\n    f = [0]\n    for i, (dau, cuoi, tien) in enumerate(viec):\n        k = bisect_right(ket, dau, 0, i)\n        f.append(max(f[-1], f[k] + tien))\n    return f[-1]',
      hints: ['Gọi f[i] là tiền công lớn nhất khi chỉ xét i việc kết thúc sớm nhất.', 'Số việc kết thúc trước hoặc đúng lúc việc i bắt đầu là k = bisect_right(ket, dau). Khi đó f[i + 1] = max(f[i], f[k] + tien).'],
    }),
    prog('b17-29', 'Hai người đi cùng lúc', 'Hai lượt nhặt hoa', 'Vườn hoa là bảng số, mỗi ô có số hoa không âm. Bạn đi từ góc trên trái tới góc dưới phải (chỉ sang phải hoặc xuống dưới) hai lượt. Hoa ở ô đã nhặt thì lượt sau không còn. Viết hàm hai_luot(a) trả về tổng số hoa nhiều nhất nhặt được sau hai lượt. Bảng tối đa 30 x 30.', 'Đi lượt một thật tốt rồi đi lượt hai là cách tham lam và có thể sai. Hãy cho hai người đi cùng lúc: sau t bước, vị trí của mỗi người xác định bởi số hàng.', {
      fn: [['hai_luot([[1, 2], [3, 4]])', '10'], ['hai_luot([[5]])', '5'], ['hai_luot([[1, 1, 1]])', '3', 'Hai lượt phải đi trùng đường.'], ['hai_luot([[0, 7, 0, 0], [0, 7, 0, 0], [0, 7, 7, 7], [0, 0, 0, 0]])', '35', 'Một lượt nhặt gần hết.'], ['hai_luot([[1, 0, 3, 3], [0, 0, 3, 0], [3, 3, 0, 0], [3, 0, 0, 1]])', '14', 'Hai lượt đi hai phía.']],
      large: [['hai_luot([[(i * 7 + j * 13) % 10 for j in range(30)] for i in range(30)])', '810', 'Bảng 30 x 30.']],
      sol: 'def hai_luot(a):\n    n, m = len(a), len(a[0])\n    f = {(0, 0): a[0][0]}\n    for t in range(1, n + m - 1):\n        g = {}\n        for (x, y), tong in f.items():\n            for i in (x, x + 1):\n                for j in (y, y + 1):\n                    if i < n and j < n and 0 <= t - i < m and 0 <= t - j < m:\n                        s = tong + a[i][t - i]\n                        if i != j:\n                            s += a[j][t - j]\n                        if s > g.get((i, j), -1):\n                            g[i, j] = s\n        f = g\n    return f[n - 1, n - 1]',
      hints: ['Sau t bước, người ở hàng i thì đang ở cột t - i. Trạng thái là (t, hàng của người một, hàng của người hai).', 'Hai người ở cùng một ô thì chỉ được cộng hoa một lần. Từ mỗi trạng thái có 4 cách đi tiếp.'],
    }),
    prog('b17-30', 'Quy hoạch động tối ưu phân đoạn', 'Chia đoạn cân bằng', 'Cho danh sách a gồm tối đa 200 số không âm và số k. Viết hàm chia_doan(a, k) chia a thành đúng k đoạn liên tiếp khác rỗng sao cho tổng bình phương của tổng từng đoạn là nhỏ nhất, trả về giá trị đó. Biết 1 <= k <= min(len(a), 20).', 'f[j] là kết quả tốt nhất khi chia j số đầu thành một số đoạn cho trước. Tăng dần số đoạn, thử mọi vị trí bắt đầu của đoạn cuối và dùng tổng dồn để tính nhanh tổng đoạn.', {
      fn: [['chia_doan([1, 2, 3, 4], 2)', '52'], ['chia_doan([5, 5], 1)', '100'], ['chia_doan([3, 1, 2], 3)', '14', 'Mỗi số là một đoạn.'], ['chia_doan([0, 0, 0, 9], 2)', '81', 'Có nhiều số 0.']],
      large: [['chia_doan([i * 37 % 101 for i in range(120)], 12)', '2933285', 'Danh sách dài hơn.']],
      sol: 'def chia_doan(a, k):\n    n = len(a)\n    s = [0]\n    for x in a:\n        s.append(s[-1] + x)\n    f = [t * t for t in s]\n    for so in range(2, k + 1):\n        g = [10 ** 18] * (n + 1)\n        for j in range(so, n + 1):\n            tot = 10 ** 18\n            for i in range(j - 1, so - 2, -1):\n                t = s[j] - s[i]\n                if t * t >= tot:\n                    break\n                if f[i] + t * t < tot:\n                    tot = f[i] + t * t\n            g[j] = tot\n        f = g\n    return f[n]',
      hints: ['Đoạn cuối gồm các số từ vị trí i đến j - 1 có tổng s[j] - s[i]. Phần trước là bài toán với ít hơn một đoạn.', 'Khi i giảm, tổng đoạn cuối chỉ tăng. Nếu riêng bình phương của nó đã không tốt hơn kết quả hiện có thì dừng được.'],
    }),
  ]),
];
