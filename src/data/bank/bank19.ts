import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank19: Exercise[] = [
  ...level<Exercise>(1, [
    out('b19-01', 'Khoảng cách trên mặt phẳng', 'Tính bình phương khoảng cách thẳng và khoảng cách bàn cờ giữa hai điểm:', 'a, b = (2, 3), (5, 7)\ndx, dy = abs(b[0] - a[0]), abs(b[1] - a[1])\nprint(dx * dx + dy * dy, dx + dy)', ['25 7', '7 25', '5 7', '25 12'], 'Lệch ngang 3, lệch dọc 4: bình phương khoảng cách thẳng là 3 * 3 + 4 * 4 = 25, khoảng cách bàn cờ là 3 + 4 = 7.'),
    quiz('b19-02', 'So sánh bình phương khoảng cách', 'Có hai điểm A(x1, y1) và B(x2, y2). Muốn biết điểm nào gần gốc tọa độ (0, 0) hơn mà không cần tính căn bậc hai, ta so sánh giá trị nào?', ['x1 * x1 + y1 * y1 và x2 * x2 + y2 * y2', 'x1 + y1 và x2 + y2', 'abs(x1 - y1) và abs(x2 - y2)', 'x1 * y1 và x2 * y2'], 'Khoảng cách không âm nên thứ tự bình phương giống hệt thứ tự căn bậc hai, lại chỉ dùng phép tính số nguyên.'),
    fill('b19-03', 'Phần giao hai hình chữ nhật', 'Hình chữ nhật lưu dạng (x_trái, y_dưới, x_phải, y_trên). Điền hai hàm để tính chiều rộng phần giao nhau (bằng 2):', 'a = (1, 0, 6, 4)\nb = (4, 1, 9, 5)\nrong = max(0, {{0}}(a[2], b[2]) - {{1}}(a[0], b[0]))\nprint(rong)', ['min', 'max', 'abs', 'sum'], 'Mép phải của phần giao là min hai mép phải (6), mép trái là max hai mép trái (4), nên rộng 6 - 4 = 2.'),
    tokens('b19-04', 'Tích có hướng từ gốc tọa độ', 'Ghép biểu thức tính tích có hướng của hai vectơ (x1, y1) và (x2, y2):', ['x1', '*', 'y2', '-', 'y1', '*', 'x2'], ['+', 'x2'], 'Tích có hướng của (x1, y1) và (x2, y2) là x1 * y2 - y1 * x2.'),
    prog('b19-05', 'Khoảng cách bàn cờ', 'Đoạn đường của rô-bốt', 'Một rô-bốt đi lần lượt qua n điểm trên lưới, mỗi bước chỉ đi ngang hoặc dọc theo cạnh ô. Dòng đầu là số nguyên n (n >= 1), n dòng sau mỗi dòng gồm hai số nguyên x y là tọa độ một điểm. In tổng độ dài đường đi từ điểm đầu qua tất cả các điểm đến điểm cuối.', 'Cộng dồn |x - px| + |y - py| giữa hai điểm liên tiếp.', {
      io: [
        ['3\n0 0\n3 4\n3 1', '10'],
        ['1\n5 5', '0'],
        ['4\n-2 1\n1 1\n1 -3\n-2 -3', '10', 'Đi qua các điểm có tọa độ âm.'],
        ['2\n1000000 0\n0 1000000', '2000000', 'Tọa độ lớn.'],
      ],
      sol: 'n = int(input())\npx, py = map(int, input().split())\ntong = 0\nfor _ in range(n - 1):\n    x, y = map(int, input().split())\n    tong += abs(x - px) + abs(y - py)\n    px, py = x, y\nprint(tong)',
      hints: ['Đọc điểm đầu tiên làm điểm xuất phát (px, py).', 'Với mỗi điểm tiếp theo (x, y), cộng thêm abs(x - px) + abs(y - py) rồi cập nhật (px, py).'],
    }),
    prog('b19-06', 'So sánh bình phương khoảng cách', 'Ngọn hải đăng xa nhất', 'Viết hàm xa_nhat(tam, ds) nhận tọa độ tâm tam = (tx, ty) và danh sách không rỗng ds các điểm (x, y) số nguyên. Trả về tọa độ điểm có khoảng cách thẳng tới tam lớn nhất. Nếu có nhiều điểm cùng khoảng cách lớn nhất, trả về điểm xuất hiện đầu tiên trong ds.', 'Dùng max với khóa là bình phương khoảng cách (x - tx) ** 2 + (y - ty) ** 2 để không sai số với số lớn.', {
      fn: [
        ['xa_nhat((0, 0), [(3, 4), (1, 1), (4, 3)])', '(3, 4)'],
        ['xa_nhat((2, 2), [(2, 2)])', '(2, 2)'],
        ['xa_nhat((-1, 3), [(2, 7), (-6, 0), (3, 3)])', '(-6, 0)', 'Tọa độ âm.'],
        ['xa_nhat((0, 0), [(10 ** 9, 1), (10 ** 9, 0)])', '(1000000000, 1)', 'Tọa độ rất lớn: số thực có thể không phân biệt được chênh lệch nhỏ.'],
      ],
      sol: 'def xa_nhat(tam, ds):\n    tx, ty = tam\n    return max(ds, key=lambda p: (p[0] - tx) ** 2 + (p[1] - ty) ** 2)',
      hints: ['Tính bình phương khoảng cách (p[0] - tx) ** 2 + (p[1] - ty) ** 2 thay cho căn bậc hai.', 'max(ds, key=...) giữ lại phần tử đầu tiên nếu các giá trị bằng nhau.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b19-07', 'Tích có hướng', 'Kiểm tra hướng rẽ trái và thẳng hàng bằng tích có hướng:', 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\np = [(0, 0), (3, 1), (5, 3), (6, 2)]\nprint(huong(p[0], p[1], p[2]) > 0, huong(p[0], p[1], p[3]) == 0)', ['True True', 'True False', 'False True', 'False False'], 'Với (0, 0) -> (3, 1): điểm (5, 3) cho 3 * 3 - 1 * 5 = 4 > 0 (rẽ trái), còn (6, 2) cho 3 * 2 - 1 * 6 = 0 (thẳng hàng).'),
    out('b19-08', 'Điểm nguyên trên đoạn thẳng', 'Đoạn thẳng nối (2, 1) và (10, 13) đi qua bao nhiêu điểm nguyên (tính cả hai đầu mút)?', 'from math import gcd\n\na, b = (2, 1), (10, 13)\nprint(gcd(abs(b[0] - a[0]), abs(b[1] - a[1])) + 1)', ['5', '4', '9', '13'], 'Lệch ngang 8, lệch dọc 12, gcd(8, 12) = 4 đoạn bằng nhau nên có 4 + 1 = 5 điểm nguyên.'),
    bug('b19-09', 'Công thức dây giày', 'Diện tích tam giác với 3 đỉnh (1, 2), (4, 4), (2, 6) phải là 5.0 nhưng kết quả đang là 2.5. Sửa dòng 2:', 'a, b, c = (1, 2), (4, 4), (2, 6)\nt = (b[0] - a[0]) * (c[0] - a[0]) - (b[1] - a[1]) * (c[1] - a[1])\nprint(abs(t) / 2)', 2, ['Không có thông báo lỗi, nhưng in ra 2.5 thay vì 5.0', 'Công thức đã nhân hoành với hoành và tung với tung thay vì nhân chéo.'], [
      't = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])',
      't = (b[0] - a[0]) * (c[0] - a[0]) + (b[1] - a[1]) * (c[1] - a[1])',
      't = (b[0] - a[0]) * (c[1] - a[1]) + (b[1] - a[1]) * (c[0] - a[0])',
      't = (b[0] + a[0]) * (c[1] + a[1]) - (b[1] + a[1]) * (c[0] + a[0])',
    ], '5.0', 'Tích có hướng nhân chéo hoành độ vectơ này với tung độ vectơ kia rồi lấy hiệu.'),
    fill('b19-10', 'Phần hợp hai hình chữ nhật', 'Hai hình chữ nhật có diện tích s_a, s_b và diện tích phần giao là giao. Điền phép toán để tính diện tích phần hợp:', 's_a, s_b, giao = 20, 15, 6\nprint(s_a + s_b {{0}} giao)', ['-', '+', '*', '//'], 'Phần giao được tính hai lần trong s_a + s_b nên phải trừ đi một lần.'),
    quiz('b19-11', 'Định lí Pick', 'Một đa giác đơn có tất cả các đỉnh là điểm nguyên, chứa i điểm nguyên nằm hẳn bên trong và b điểm nguyên nằm trên biên. Diện tích S của đa giác bằng bao nhiêu?', ['i + b / 2 - 1', 'i + b - 1', 'i + b / 2 + 1', '2 * i + b - 2'], 'Định lí Pick cho liên hệ giữa diện tích và số điểm nguyên: S = i + b / 2 - 1.'),
    prog('b19-12', 'Phần hợp hai hình chữ nhật', 'Phủ bạt lên sân', 'Hai tấm bạt hình chữ nhật đặt thẳng theo hai trục, mỗi tấm cho bởi bộ (x_trái, y_dưới, x_phải, y_trên) với x_trái <= x_phải và y_dưới <= y_trên. Viết hàm dien_tich_hop(a, b) trả về tổng diện tích phần sân bị ít nhất một tấm bạt che phủ.', 'Tính tổng diện tích từng tấm rồi trừ đi diện tích phần giao nhau.', {
      fn: [
        ['dien_tich_hop((0, 0, 4, 3), (2, 1, 6, 5))', '24'],
        ['dien_tich_hop((0, 0, 2, 2), (5, 5, 8, 8))', '13'],
        ['dien_tich_hop((0, 0, 5, 5), (1, 1, 3, 3))', '25', 'Một hình nằm trọn trong hình kia.'],
        ['dien_tich_hop((-4, -2, 1, 3), (-1, -5, 4, 0))', '46', 'Tọa độ âm.'],
      ],
      sol: 'def dien_tich_hop(a, b):\n    sa = (a[2] - a[0]) * (a[3] - a[1])\n    sb = (b[2] - b[0]) * (b[3] - b[1])\n    rong = max(0, min(a[2], b[2]) - max(a[0], b[0]))\n    cao = max(0, min(a[3], b[3]) - max(a[1], b[1]))\n    return sa + sb - rong * cao',
      hints: ['Diện tích hình chữ nhật là (x_phải - x_trái) * (y_trên - y_dưới).', 'Chiều rộng và chiều cao phần giao phải lấy max(0, ...) trước khi nhân.'],
    }),
    prog('b19-13', 'Điểm nguyên trên đoạn thẳng', 'Cột đèn trên đường thẳng', 'Đoạn thẳng nối hai điểm nguyên a = (x1, y1) và b = (x2, y2). Viết hàm diem_nguyen(a, b) trả về số điểm có tọa độ nguyên nằm trên đoạn thẳng nối a và b, tính cả hai đầu mút.', 'Số bước chia nhỏ nhất có tọa độ nguyên dọc theo đoạn thẳng là gcd(|x2 - x1|, |y2 - y1|).', {
      fn: [
        ['diem_nguyen((0, 0), (6, 4))', '3'],
        ['diem_nguyen((2, 3), (2, 3))', '1'],
        ['diem_nguyen((1, 5), (1, -3))', '9', 'Đoạn thẳng đứng.'],
        ['diem_nguyen((-3, -6), (9, 3))', '4', 'Tọa độ âm và dương.'],
      ],
      sol: 'from math import gcd\n\ndef diem_nguyen(a, b):\n    return gcd(abs(a[0] - b[0]), abs(a[1] - b[1])) + 1',
      hints: ['Dùng math.gcd cho |a[0] - b[0]| và |a[1] - b[1]|.', 'Khi hai điểm trùng nhau, gcd(0, 0) bằng 0 nên cộng thêm 1 vẫn ra 1 điểm.'],
    }),
    prog('b19-14', 'Tích có hướng', 'Đếm số lần rẽ trái', 'Đường đi gồm danh sách các điểm nguyên p (ít nhất 3 điểm), đi lần lượt từ p[0] đến p[1], ..., đến p[-1]. Tại mỗi đỉnh giữa p[i], xét hướng từ đoạn p[i - 1] -> p[i] sang p[i] -> p[i + 1]. Viết hàm dem_re_trai(p) trả về số lần rẽ trái (không tính đi thẳng hoặc quay lại).', 'Tại mỗi đỉnh giữa p[i], rẽ trái khi tích có hướng (p[i - 1], p[i], p[i + 1]) lớn hơn 0.', {
      fn: [
        ['dem_re_trai([(0, 0), (2, 0), (2, 2), (0, 2)])', '2'],
        ['dem_re_trai([(0, 0), (1, 0), (2, 0), (2, -1)])', '0'],
        ['dem_re_trai([(0, 0), (2, 0), (1, 0), (1, -1)])', '1', 'Có lần quay ngược lại trên cùng đường thẳng rồi mới rẽ trái.'],
        ['dem_re_trai([(0, 0), (1, 1), (2, 0), (3, 1), (4, 0)])', '1', 'Đường dích dắc.'],
      ],
      sol: 'def dem_re_trai(p):\n    dem = 0\n    for i in range(1, len(p) - 1):\n        a, b, c = p[i - 1], p[i], p[i + 1]\n        t = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n        if t > 0:\n            dem += 1\n    return dem',
      hints: ['Duyệt i từ 1 đến len(p) - 2 để xét bộ ba điểm liên tiếp.', 'Rẽ trái tương ứng với tích có hướng dương nghiêm ngặt (> 0).'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b19-15', 'Định lí Pick', 'Đoạn code dùng công thức dây giày và định lí Pick để đếm điểm nguyên bên trong tam giác. Kết quả là gì?', 'from math import gcd\n\np = [(0, 0), (4, 0), (0, 4)]\ns2 = sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(3))\nb = sum(gcd(abs(p[i][0] - p[i - 1][0]), abs(p[i][1] - p[i - 1][1])) for i in range(3))\nprint((abs(s2) - b + 2) // 2)', ['3', '6', '12', '4'], '2S = 16, số điểm trên biên b = 4 + 4 + 4 = 12, nên số điểm bên trong là (16 - 12 + 2) // 2 = 3.'),
    bug('b19-16', 'Điểm nằm trên đoạn thẳng', 'Kiểm tra điểm có nằm trên đoạn thẳng từ (0, 0) đến (3, 0). Kết quả phải là True False nhưng lại ra True True. Sửa dòng 3:', 'def tren(a, b, p):\n    thang = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) == 0\n    trong = min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) or min(a[1], b[1]) <= p[1] <= max(a[1], b[1])\n    return thang and trong\n\nprint(tren((0, 0), (3, 0), (2, 0)), tren((0, 0), (3, 0), (5, 0)))', 3, ['Không có thông báo lỗi, nhưng in ra True True thay vì True False', 'Dùng or khiến điểm (5, 0) có tung độ bằng 0 được xem là nằm trong khung đoạn thẳng.'], [
      '    trong = min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])',
      '    trong = min(a[0], b[0]) < p[0] < max(a[0], b[0]) and min(a[1], b[1]) < p[1] < max(a[1], b[1])',
      '    trong = a[0] <= p[0] <= b[0] or a[1] <= p[1] <= b[1]',
      '    trong = p[0] <= max(a[0], b[0]) or p[1] <= max(a[1], b[1])',
    ], 'True False', 'Cả hoành độ và tung độ đều phải nằm trong đoạn giữa hai đầu mút nên phải dùng and và <=.'),
    order('b19-17', 'Bao lồi', 'Đề cho sẵn danh sách điểm p đã sắp xếp tăng dần và hàm huong(a, b, c). Sắp xếp và thụt lề để dựng nửa bao lồi dưới (luôn rẽ trái, bỏ điểm thẳng hàng trên cạnh):', 'duoi = []\nfor x in p:\n    while len(duoi) >= 2 and huong(duoi[-2], duoi[-1], x) <= 0:\n        duoi.pop()\n    duoi.append(x)\nprint(duoi)', '[(0, 0), (2, 0), (2, 2)]', 'Lặp qua từng điểm, khi còn từ 2 đỉnh trở lên mà không rẽ trái thì bỏ đỉnh cuối trước khi thêm điểm mới.', { verify: { before: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\np = [(0, 0), (1, 1), (2, 0), (2, 2)]' } }),
    quiz('b19-18', 'Bao lồi', 'Trong thuật toán Monotone Chain dựng bao lồi đi ngược chiều kim đồng hồ, khi thêm điểm mới X vào danh sách đang kết thúc bởi A, B (A trước B), trường hợp nào cần loại bỏ B khỏi bao lồi?', ['Khi từ A -> B -> X không rẽ trái (tích có hướng <= 0)', 'Khi từ A -> B -> X rẽ trái (tích có hướng > 0)', 'Khi đoạn BX ngắn hơn đoạn AB', 'Khi hoành độ của X lớn hơn của B'], 'Bao lồi đi ngược chiều kim đồng hồ luôn rẽ trái ở mỗi đỉnh. Nếu rẽ phải hoặc đi thẳng thì B bị lõm vào trong hoặc nằm trên cạnh.'),
    prog('b19-19', 'Định lí Pick', 'Cây cối trong vườn', 'Khu vườn là đa giác đơn có các đỉnh nguyên liệt kê lần lượt theo đường viền trong danh sách p (ít nhất 3 đỉnh). Viết hàm cay_trong(p) trả về số điểm có tọa độ nguyên nằm hẳn bên trong khu vườn (không tính trên cạnh).', 'Từ định lí Pick: 2S = 2i + b - 2 nên i = (2S - b + 2) // 2, trong đó 2S tính bằng công thức dây giày và b tính bằng gcd.', {
      fn: [
        ['cay_trong([(0, 0), (4, 0), (0, 4)])', '3'],
        ['cay_trong([(0, 0), (1, 0), (0, 1)])', '0'],
        ['cay_trong([(0, 0), (4, 0), (4, 3), (0, 3)])', '6', 'Hình chữ nhật 4 x 3.'],
        ['cay_trong([(0, 0), (4, 0), (4, 4), (2, 1), (0, 4)])', '4', 'Đa giác không lồi vẫn dùng được định lí Pick.'],
      ],
      sol: 'from math import gcd\n\ndef cay_trong(p):\n    s2 = 0\n    b = 0\n    for i in range(len(p)):\n        x1, y1 = p[i - 1]\n        x2, y2 = p[i]\n        s2 += x1 * y2 - x2 * y1\n        b += gcd(abs(x2 - x1), abs(y2 - y1))\n    return (abs(s2) - b + 2) // 2',
      hints: ['Cạnh nối (x1, y1) và (x2, y2) đóng góp gcd(|x2 - x1|, |y2 - y1|) điểm nguyên mới vào tổng số điểm trên biên b.', 'Lấy giá trị tuyệt đối của s2 trước khi trừ b rồi chia nguyên cho 2.'],
    }),
    prog('b19-20', 'Đoạn thẳng và hình chữ nhật', 'Đoạn thẳng cắt hình chữ nhật', 'Cho đoạn thẳng nối a = (ax, ay), b = (bx, by) và hình chữ nhật hcn = (x1, y1, x2, y2) với x1 <= x2 và y1 <= y2 (cạnh song song hai trục). Viết hàm cat_hinh(a, b, hcn) trả về True nếu đoạn thẳng và hình chữ nhật (tính cả biên và phần trong) có ít nhất một điểm chung, ngược lại False.', 'Đoạn thẳng giao với hình chữ nhật khi có ít nhất một đầu mút nằm trong hình chữ nhật, hoặc đoạn thẳng cắt ít nhất một trong bốn cạnh của hình chữ nhật.', {
      fn: [
        ['cat_hinh((0, 0), (5, 5), (1, 1, 4, 4))', 'True'],
        ['cat_hinh((0, 5), (5, 0), (0, 0, 2, 2))', 'False'],
        ['cat_hinh((2, 2), (3, 3), (1, 1, 5, 5))', 'True', 'Đoạn thẳng nằm hoàn toàn bên trong hình chữ nhật.'],
        ['cat_hinh((-2, 2), (6, 2), (1, 1, 4, 4))', 'True', 'Cả hai đầu mút đều ở ngoài nhưng đoạn thẳng đi xuyên qua.'],
        ['cat_hinh((0, 0), (2, 0), (2, 0, 5, 3))', 'True', 'Chạm đúng một góc của hình chữ nhật.'],
      ],
      sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef tren_doan(a, b, p):\n    return huong(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])\n\ndef giao(a, b, c, d):\n    t1, t2 = huong(a, b, c), huong(a, b, d)\n    t3, t4 = huong(c, d, a), huong(c, d, b)\n    if t1 * t2 < 0 and t3 * t4 < 0:\n        return True\n    return tren_doan(a, b, c) or tren_doan(a, b, d) or tren_doan(c, d, a) or tren_doan(c, d, b)\n\ndef cat_hinh(a, b, hcn):\n    x1, y1, x2, y2 = hcn\n    for px, py in (a, b):\n        if x1 <= px <= x2 and y1 <= py <= y2:\n            return True\n    goc = [(x1, y1), (x2, y1), (x2, y2), (x1, y2)]\n    return any(giao(a, b, goc[i - 1], goc[i]) for i in range(4))',
      hints: ['Kiểm tra xem a hoặc b có thỏa x1 <= x <= x2 và y1 <= y <= y2 không.', 'Nếu không, kiểm tra đoạn ab có cắt một trong bốn cạnh của hình chữ nhật bằng hàm giao hai đoạn thẳng.'],
    }),
    prog('b19-21', 'Điểm thẳng hàng', 'Đường thẳng qua nhiều điểm nhất', 'Cho danh sách ds gồm tối đa 80 điểm (x, y) nguyên phân biệt (ít nhất 1 điểm). Viết hàm thang_hang_nhat(ds) trả về số điểm nhiều nhất cùng nằm trên một đường thẳng.', 'Chọn một điểm gốc i, rút gọn vectơ nối tới từng điểm j > i bằng gcd và chuẩn hóa dấu để đếm các điểm cùng phương.', {
      fn: [
        ['thang_hang_nhat([(0, 0), (1, 1), (2, 2), (1, 0)])', '3'],
        ['thang_hang_nhat([(5, 7)])', '1'],
        ['thang_hang_nhat([(2, 0), (2, 3), (2, -5), (0, 1), (3, 1)])', '3', 'Đường thẳng đứng có dx = 0.'],
        ['thang_hang_nhat([(0, 0), (2, 4), (3, 6), (-1, -2), (1, 3)])', '4', 'Vectơ đi theo hai chiều ngược nhau vẫn cùng nằm trên một đường thẳng.'],
      ],
      sol: 'from math import gcd\n\ndef thang_hang_nhat(ds):\n    if len(ds) <= 2:\n        return len(ds)\n    tot = 1\n    for i, (x1, y1) in enumerate(ds):\n        dem = {}\n        for x2, y2 in ds[i + 1:]:\n            dx, dy = x2 - x1, y2 - y1\n            g = gcd(abs(dx), abs(dy))\n            dx //= g\n            dy //= g\n            if dx < 0 or (dx == 0 and dy < 0):\n                dx, dy = -dx, -dy\n            dem[(dx, dy)] = dem.get((dx, dy), 0) + 1\n        if dem:\n            tot = max(tot, max(dem.values()) + 1)\n    return tot',
      hints: ['Dùng cặp số nguyên (dx // g, dy // g) làm khóa từ điển thay cho hệ số góc số thực.', 'Đổi dấu cả (dx, dy) khi dx < 0 (hoặc dx == 0 và dy < 0) để hai hướng ngược nhau gộp vào một đường thẳng.'],
    }),
    prog('b19-22', 'Chu vi bao lồi', 'Hàng rào quanh vườn cây', 'Cho danh sách ds các điểm (x, y) nguyên (tối đa 5000 điểm, có thể có điểm trùng nhau). Viết hàm chu_vi_bao(ds) trả về chu vi của bao lồi nhỏ nhất chứa tất cả các điểm, làm tròn đến 4 chữ số thập phân bằng round(..., 4). Nếu tất cả các điểm trùng một chỗ thì chu vi bằng 0.0.', 'Dựng bao lồi bằng thuật toán Monotone Chain rồi cộng độ dài các cạnh của bao lồi (chú ý khi chỉ có 2 điểm phân biệt, hàng rào đi từ điểm này sang điểm kia rồi quay lại nên chu vi gấp đôi đoạn thẳng).', {
      fn: [
        ['chu_vi_bao([(0, 0), (4, 0), (4, 3), (0, 3), (2, 1)])', '14.0'],
        ['chu_vi_bao([(1, 1), (1, 1)])', '0.0'],
        ['chu_vi_bao([(0, 0), (3, 4)])', '10.0', 'Chỉ có 2 điểm phân biệt: chu vi bằng 2 lần khoảng cách.'],
        ['chu_vi_bao([(0, 0), (1, 0), (0, 1), (1, 1), (0, 0)])', '4.0', 'Có điểm trùng nhau.'],
        ['chu_vi_bao([(0, 0), (3, 0), (2, 2), (1, 1), (0, 2)])', '9.2361', 'Bao lồi bỏ qua điểm nằm bên trong.'],
      ],
      large: [
        ['chu_vi_bao([(i * 97 % 500, i * 193 % 500) for i in range(5000)])', '1928.2021', '5000 điểm.'],
      ],
      sol: 'import math\n\ndef huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef chu_vi_bao(ds):\n    pts = sorted(set(ds))\n    if len(pts) <= 1:\n        return 0.0\n    duoi = []\n    for p in pts:\n        while len(duoi) >= 2 and huong(duoi[-2], duoi[-1], p) <= 0:\n            duoi.pop()\n        duoi.append(p)\n    tren = []\n    for p in reversed(pts):\n        while len(tren) >= 2 and huong(tren[-2], tren[-1], p) <= 0:\n            tren.pop()\n        tren.append(p)\n    bao = duoi[:-1] + tren[:-1]\n    cv = sum(math.dist(bao[i - 1], bao[i]) for i in range(len(bao)))\n    return round(cv, 4)',
      hints: ['Loại điểm trùng và sắp xếp bằng sorted(set(ds)), rồi dựng nửa dưới và nửa trên.', 'Khi ghép bao = duoi[:-1] + tren[:-1], công thức vòng qua bao[i - 1] và bao[i] tự đúng cho cả trường hợp 2 điểm.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b19-23', 'Sắp xếp theo góc cực', 'Sắp xếp các điểm ở góc phần tư thứ nhất theo góc tăng dần bằng tích có hướng:', 'from functools import cmp_to_key\n\np = [(3, 1), (1, 3), (2, 2), (4, 1)]\np.sort(key=cmp_to_key(lambda a, b: b[0] * a[1] - a[0] * b[1]))\nprint(p)', ['[(4, 1), (3, 1), (2, 2), (1, 3)]', '[(1, 3), (2, 2), (3, 1), (4, 1)]', '[(1, 3), (3, 1), (2, 2), (4, 1)]', '[(3, 1), (1, 3), (2, 2), (4, 1)]'], 'Tỉ số y / x tăng dần từ 1/4, 1/3, 2/2 đến 3/1. Khi a có góc nhỏ hơn b thì b[0] * a[1] - a[0] * b[1] < 0 nên a đứng trước.'),
    prog('b19-24', 'Điểm trong đa giác lồi', 'Truy vấn điểm trong đa giác lồi', 'Cho đa giác lồi vung gồm các đỉnh nguyên liệt kê ngược chiều kim đồng hồ (không có 3 đỉnh liên tiếp thẳng hàng, tối đa 10000 đỉnh) và danh sách các điểm truy vấn diem (tối đa 20000 điểm). Viết hàm dem_trong(vung, diem) trả về số điểm trong diem nằm trong hoặc trên cạnh của vung.', 'Với mỗi điểm truy vấn, dùng tìm kiếm nhị phân theo góc từ đỉnh vung[0] để xác định tam giác (vung[0], vung[k], vung[k + 1]) chứa tia đi qua điểm đó, rồi kiểm tra điểm có nằm bên trong tam giác hay không.', {
      fn: [
        ['dem_trong([(0, 0), (4, 0), (4, 4), (0, 4)], [(2, 2), (0, 0), (5, 2)])', '2'],
        ['dem_trong([(0, 0), (3, 0), (0, 3)], [(1, 1), (2, 2), (0, 3)])', '2'],
        ['dem_trong([(0, 0), (4, 0), (4, 4), (0, 4)], [(6, 0), (-1, 0), (2, 4)])', '1', 'Điểm nằm trên đường thẳng chứa cạnh nhưng ngoài đoạn cạnh phải trả về ngoài.'],
      ],
      large: [
        ['dem_trong([(round(10000 * __import__("math").cos(2 * 3.141592653589793 * i / 360)), round(10000 * __import__("math").sin(2 * 3.141592653589793 * i / 360))) for i in range(360)], [(i * 97 % 25000 - 12500, i * 193 % 25000 - 12500) for i in range(20000)])', '9660', 'Đa giác 360 đỉnh và 20000 truy vấn.'],
      ],
      sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef tren_doan(a, b, p):\n    return huong(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])\n\ndef trong_loi(v, p):\n    n = len(v)\n    if huong(v[0], v[1], p) < 0 or huong(v[0], v[-1], p) > 0:\n        return False\n    if huong(v[0], v[1], p) == 0:\n        return tren_doan(v[0], v[1], p)\n    if huong(v[0], v[-1], p) == 0:\n        return tren_doan(v[0], v[-1], p)\n    lo, hi = 1, n - 1\n    while hi - lo > 1:\n        mid = (lo + hi) // 2\n        if huong(v[0], v[mid], p) >= 0:\n            lo = mid\n        else:\n            hi = mid\n    return huong(v[lo], v[lo + 1], p) >= 0\n\ndef dem_trong(vung, diem):\n    return sum(1 for p in diem if trong_loi(vung, p))',
      hints: ['Duyệt từng cạnh cho mỗi truy vấn mất O(N * Q), quá chậm khi cả hai đều lớn. Hãy cố định đỉnh gốc v[0] để chia đa giác thành hình quạt.', 'Kiểm tra hai cạnh kề v[0] -> v[1] và v[0] -> v[-1] trước, rồi tìm nhị phân vị trí lo sao cho p nằm giữa tia v[0] -> v[lo] và v[0] -> v[lo + 1].'],
    }),
    prog('b19-25', 'Bao lồi và cặp điểm xa nhất', 'Hai trạm xa nhau nhất', 'Cho danh sách ds gồm tối đa 10000 điểm (x, y) số nguyên (ít nhất 2 điểm). Viết hàm xa_nhau_nhat(ds) trả về bình phương khoảng cách thẳng lớn nhất giữa hai điểm bất kì trong ds.', 'Hai điểm xa nhau nhất luôn nằm trên bao lồi. Dựng bao lồi bằng Monotone Chain rồi dùng kĩ thuật hai con trỏ quay (rotating calipers) để tìm cặp xa nhất trong O(H).', {
      fn: [
        ['xa_nhau_nhat([(0, 0), (3, 0), (0, 4), (1, 1)])', '25'],
        ['xa_nhau_nhat([(5, 5), (5, 5)])', '0'],
        ['xa_nhau_nhat([(0, 0), (2, 0), (1, 1), (-1, 1)])', '10', 'Hình bình hành: kiểm tra cả hai đầu cạnh đối diện khi diện tích bằng nhau.'],
        ['xa_nhau_nhat([(0, 0), (3, 4), (6, 8)])', '100', 'Các điểm thẳng hàng.'],
      ],
      large: [
        ['xa_nhau_nhat([(i * 7919 % 10007, i * 104729 % 10007) for i in range(10000)])', '197259604', '10000 điểm.'],
      ],
      sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef d2(a, b):\n    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2\n\ndef xa_nhau_nhat(ds):\n    pts = sorted(set(ds))\n    if len(pts) <= 1:\n        return 0\n    if len(pts) == 2:\n        return d2(pts[0], pts[1])\n    duoi, tren = [], []\n    for p in pts:\n        while len(duoi) >= 2 and huong(duoi[-2], duoi[-1], p) <= 0:\n            duoi.pop()\n        duoi.append(p)\n    for p in reversed(pts):\n        while len(tren) >= 2 and huong(tren[-2], tren[-1], p) <= 0:\n            tren.pop()\n        tren.append(p)\n    bao = duoi[:-1] + tren[:-1]\n    m = len(bao)\n    if m == 2:\n        return d2(bao[0], bao[1])\n    j = 1\n    tot = 0\n    for i in range(m):\n        ni = (i + 1) % m\n        while abs(huong(bao[i], bao[ni], bao[(j + 1) % m])) > abs(huong(bao[i], bao[ni], bao[j])):\n            j = (j + 1) % m\n        nj = (j + 1) % m\n        tot = max(tot, d2(bao[i], bao[j]), d2(bao[ni], bao[j]), d2(bao[i], bao[nj]), d2(bao[ni], bao[nj]))\n    return tot',
      hints: ['Dựng bao lồi trước; trường hợp mọi điểm thẳng hàng thì bao lồi còn 2 đỉnh đầu mút.', 'Khi duyệt cạnh i -> ni của bao lồi, đỉnh j xa cạnh nhất di chuyển đơn điệu theo một chiều. Nhớ xét cả j và (j + 1) % m phòng trường hợp cạnh đối diện song song.'],
    }),
    prog('b19-26', 'Phần hợp nhiều hình chữ nhật', 'Tổng diện tích phủ sóng vuông', 'Cho danh sách ds gồm tối đa 200 hình chữ nhật, mỗi hình là bộ (x1, y1, x2, y2) với x1 < x2 và y1 < y2 (tọa độ nguyên). Viết hàm hop_hcn(ds) trả về tổng diện tích phần mặt phẳng bị ít nhất một hình chữ nhật che phủ.', 'Sắp xếp các hoành độ x khác nhau thành các dải đứng. Trong mỗi dải [xs[i], xs[i + 1]], gộp các đoạn [y1, y2] đang phủ dải đó để lấy tổng độ dài theo trục y rồi nhân với bề rộng dải.', {
      fn: [
        ['hop_hcn([(0, 0, 4, 3), (2, 1, 6, 5)])', '24'],
        ['hop_hcn([])', '0'],
        ['hop_hcn([(0, 0, 5, 5), (1, 1, 3, 3), (0, 0, 5, 5)])', '25', 'Có hình trùng nhau và hình nằm lọt bên trong.'],
        ['hop_hcn([(-3, -2, 2, 1), (-1, 0, 4, 3), (1, -2, 5, 0)])', '33', 'Tọa độ âm và dương giao nhau nhiều mảnh.'],
      ],
      large: [
        ['hop_hcn([(i * 13 % 1000, i * 29 % 1000, i * 13 % 1000 + i % 70 + 10, i * 29 % 1000 + i % 80 + 10) for i in range(200)])', '298118', '200 hình chữ nhật.'],
      ],
      sol: 'def hop_hcn(ds):\n    if not ds:\n        return 0\n    xs = sorted({x for x1, _, x2, _ in ds for x in (x1, x2)})\n    tong = 0\n    for i in range(len(xs) - 1):\n        x_trai, x_phai = xs[i], xs[i + 1]\n        doan_y = sorted((y1, y2) for x1, y1, x2, y2 in ds if x1 <= x_trai and x_phai <= x2)\n        if not doan_y:\n            continue\n        dai_y = 0\n        cur_l, cur_r = doan_y[0]\n        for l, r in doan_y[1:]:\n            if l <= cur_r:\n                if r > cur_r:\n                    cur_r = r\n            else:\n                dai_y += cur_r - cur_l\n                cur_l, cur_r = l, r\n        dai_y += cur_r - cur_l\n        tong += (x_phai - x_trai) * dai_y\n    return tong',
      hints: ['Lấy tập mọi hoành độ x1, x2 rồi sắp tăng dần để chia mặt phẳng thành các dải đứng.', 'Trong mỗi dải, các hình chữ nhật cắt qua nó phủ một tập các đoạn y; sắp xếp và gộp các đoạn giao nhau để tính tổng chiều cao phủ.'],
    }),
    prog('b19-27', 'Bao lồi', 'Đỉnh và diện tích bao lồi', 'Cho danh sách ds tối đa 10000 điểm nguyên (x, y), biết các điểm không cùng nằm trên một đường thẳng. Viết hàm bao_loi(ds) trả về bộ hai số (so_dinh, dien_tich), trong đó so_dinh là số đỉnh góc thực sự của bao lồi (không tính điểm nằm giữa trên cạnh) và dien_tich là diện tích bao lồi dạng số thực.', 'Dựng bao lồi bằng Monotone Chain với điều kiện loại đỉnh <= 0 để bỏ điểm nằm giữa cạnh, rồi áp dụng công thức dây giày.', {
      fn: [
        ['bao_loi([(0, 0), (4, 0), (2, 0), (4, 3), (0, 3), (2, 1)])', '(4, 12.0)'],
        ['bao_loi([(0, 0), (3, 0), (0, 4)])', '(3, 6.0)'],
        ['bao_loi([(-2, -1), (2, -1), (2, 2), (0, 2), (-2, 2), (-2, 0)])', '(4, 12.0)', 'Nhiều điểm nằm trên cạnh của hình chữ nhật.'],
      ],
      large: [
        ['bao_loi([(i * 7919 % 5003, i * 104729 % 5003) for i in range(10000)])', '(16, 24952462.5)', '10000 điểm.'],
      ],
      sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef bao_loi(ds):\n    pts = sorted(set(ds))\n    duoi, tren = [], []\n    for p in pts:\n        while len(duoi) >= 2 and huong(duoi[-2], duoi[-1], p) <= 0:\n            duoi.pop()\n        duoi.append(p)\n    for p in reversed(pts):\n        while len(tren) >= 2 and huong(tren[-2], tren[-1], p) <= 0:\n            tren.pop()\n        tren.append(p)\n    bao = duoi[:-1] + tren[:-1]\n    s = 0\n    for i in range(len(bao)):\n        x1, y1 = bao[i - 1]\n        x2, y2 = bao[i]\n        s += x1 * y2 - x2 * y1\n    return len(bao), abs(s) / 2',
      hints: ['Dùng sorted(set(ds)) để khử điểm trùng trước khi dựng nửa dưới và nửa trên.', 'Điều kiện <= 0 giúp bỏ mọi điểm nằm giữa cạnh, chỉ giữ lại các đỉnh góc.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b19-28', 'Cặp điểm gần nhất', 'Hai máy bay gần nhau nhất', 'Cho danh sách ds gồm n điểm (x, y) số nguyên (2 <= n <= 12000). Viết hàm gan_nhat(ds) trả về bình phương khoảng cách thẳng nhỏ nhất giữa hai điểm bất kì trong ds (bằng 0 nếu có hai điểm trùng nhau).', 'Dùng chia để trị O(n log n): sắp theo x, chia đôi tập điểm, tìm kết quả d tốt nhất mỗi nửa rồi xét các điểm trong dải dọc có |x - x_giữa|^2 < d được sắp theo y.', {
      fn: [
        ['gan_nhat([(0, 0), (3, 4), (1, 1), (10, 10)])', '2'],
        ['gan_nhat([(2, 5), (2, 5), (9, 9)])', '0'],
        ['gan_nhat([(0, 0), (0, 10), (0, 3), (0, 7)])', '9', 'Nhiều điểm có cùng hoành độ.'],
        ['gan_nhat([(-5, -5), (5, 5), (-4, -5)])', '1', 'Tọa độ âm.'],
      ],
      large: [
        ['gan_nhat([(i * 7919 % 100003, i * 104729 % 100003) for i in range(12000)])', '273290', '12000 điểm.'],
      ],
      sol: 'def gan_nhat(ds):\n    pts = sorted(ds)\n\n    def giai(a):\n        n = len(a)\n        if n <= 3:\n            d = 10 ** 30\n            for i in range(n):\n                for j in range(i + 1, n):\n                    dx, dy = a[i][0] - a[j][0], a[i][1] - a[j][1]\n                    if dx * dx + dy * dy < d:\n                        d = dx * dx + dy * dy\n            return d, sorted(a, key=lambda p: p[1])\n        mid = n // 2\n        mx = a[mid][0]\n        dl, ly = giai(a[:mid])\n        dr, ry = giai(a[mid:])\n        d = dl if dl < dr else dr\n        hop = []\n        i = j = 0\n        while i < len(ly) and j < len(ry):\n            if ly[i][1] <= ry[j][1]:\n                hop.append(ly[i])\n                i += 1\n            else:\n                hop.append(ry[j])\n                j += 1\n        if i < len(ly):\n            hop.extend(ly[i:])\n        if j < len(ry):\n            hop.extend(ry[j:])\n        if d > 0:\n            dai = [p for p in hop if (p[0] - mx) * (p[0] - mx) < d]\n            for i, (px, py) in enumerate(dai):\n                for j in range(i + 1, len(dai)):\n                    dy = dai[j][1] - py\n                    if dy * dy >= d:\n                        break\n                    dx = dai[j][0] - px\n                    if dx * dx + dy * dy < d:\n                        d = dx * dx + dy * dy\n        return d, hop\n\n    return giai(pts)[0]',
      hints: ['Duyệt từng cặp O(n^2) sẽ quá chậm khi n = 12000. Hãy sắp xếp theo x và chia đôi danh sách.', 'Khi xét dải giữa có (x - mx)^2 < d đã sắp theo y, nếu chênh lệch tung độ dy thỏa dy^2 >= d thì dừng vòng lặp trong ngay.'],
    }),
    prog('b19-29', 'Điểm trong đa giác bất kì', 'Khám phá mê cung đa giác', 'Cho đa giác đơn p (không tự cắt, không nhất thiết lồi) gồm các đỉnh nguyên liệt kê lần lượt theo đường viền (3 <= len(p) <= 200) và danh sách truy vấn q (tối đa 5000 điểm nguyên). Viết hàm trong_da_giac(p, q) trả về số điểm trong q nằm bên trong hoặc trên cạnh của p.', 'Kiểm tra điểm có nằm trên cạnh nào của p không; nếu không, bắn một tia ngang sang phải và đếm số lần tia cắt các cạnh của p (lẻ là bên trong, chẵn là bên ngoài).', {
      fn: [
        ['trong_da_giac([(0, 0), (4, 0), (4, 4), (2, 1), (0, 4)], [(1, 2), (2, 2), (2, 1), (3, 3)])', '2'],
        ['trong_da_giac([(0, 0), (4, 0), (2, 3)], [(5, 5), (-1, 0)])', '0'],
        ['trong_da_giac([(0, 0), (6, 0), (6, 6), (4, 6), (4, 2), (2, 2), (2, 6), (0, 6)], [(3, 4), (1, 4), (5, 4), (3, 1), (4, 2)])', '4', 'Đa giác hình chữ U: tia ngang đi qua các đỉnh.'],
      ],
      large: [
        ['trong_da_giac([(i * 2, 0 if i % 2 == 0 else 10) for i in range(100)] + [(200, 12), (0, 12)], [(i % 205 - 2, i * 7 % 14 - 1) for i in range(5000)])', '1827', 'Đa giác 102 đỉnh răng cưa và 5000 truy vấn.'],
      ],
      sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef tren_doan(a, b, p):\n    return huong(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])\n\ndef trong_mot(poly, pt):\n    px, py = pt\n    trong = False\n    for i in range(len(poly)):\n        a, b = poly[i - 1], poly[i]\n        if tren_doan(a, b, pt):\n            return True\n        x1, y1 = a\n        x2, y2 = b\n        if (y1 > py) != (y2 > py):\n            if y1 > y2:\n                x1, y1, x2, y2 = x2, y2, x1, y1\n            if (py - y1) * (x2 - x1) > (px - x1) * (y2 - y1):\n                trong = not trong\n    return trong\n\ndef trong_da_giac(p, q):\n    return sum(1 for pt in q if trong_mot(p, pt))',
      hints: ['Dùng điều kiện nửa mở (y1 > py) != (y2 > py) để mỗi đỉnh chung của hai cạnh chỉ được tính tối đa một lần khi tia ngang đi qua.', 'Biến đổi phép chia khi tìm giao điểm x thành phép nhân nguyên (py - y1) * (x2 - x1) > (px - x1) * (y2 - y1) với y1 < y2 để tránh sai số số thực.'],
    }),
    prog('b19-30', 'Đếm tam giác chứa gốc tọa độ', 'Tam giác bao quanh gốc', 'Cho danh sách ds gồm n điểm nguyên (3 <= n <= 10000, |x|, |y| <= 100000). Biết không có điểm nào nằm ở gốc (0, 0) và không có hai điểm nào cùng nằm trên một đường thẳng đi qua gốc tọa độ. Viết hàm tam_giac_chua_goc(ds) trả về số bộ ba điểm tạo thành tam giác chứa nghiêm ngặt điểm (0, 0) ở bên trong.', 'Một tam giác KHÔNG chứa gốc tọa độ khi cả ba đỉnh cùng nằm trong một nửa mặt phẳng mở góc nhỏ hơn 180 độ tính từ một đỉnh. Sắp xếp các điểm theo góc cực rồi dùng hai con trỏ đếm các bộ ba xấu và lấy tổng C(n, 3) trừ đi.', {
      fn: [
        ['tam_giac_chua_goc([(1, 0), (0, 1), (-1, -1)])', '1'],
        ['tam_giac_chua_goc([(1, 0), (1, 1), (0, 1)])', '0'],
        ['tam_giac_chua_goc([(2, 1), (-1, 3), (-3, -2), (1, -2)])', '2', 'Bốn điểm ở bốn góc phần tư.'],
        ['tam_giac_chua_goc([(1, 1), (2, 3), (-1, 2), (-2, -1), (3, -2)])', '3', 'Năm điểm quanh gốc.'],
      ],
      large: [
        ['tam_giac_chua_goc([(round(100000 * __import__("math").cos(2 * 3.141592653589793 * i / 8001 + 0.0001)), round(100000 * __import__("math").sin(2 * 3.141592653589793 * i / 8001 + 0.0001))) for i in range(8001)])', '21341334000', '8001 điểm quanh gốc tọa độ.'],
      ],
      sol: 'import math\n\ndef tam_giac_chua_goc(ds):\n    pts = sorted(ds, key=lambda p: math.atan2(p[1], p[0]))\n    n = len(pts)\n    q = pts + pts\n    xau = 0\n    j = 0\n    for i in range(n):\n        if j <= i:\n            j = i + 1\n        ax, ay = q[i]\n        while j < i + n and ax * q[j][1] - ay * q[j][0] > 0:\n            j += 1\n        k = j - i - 1\n        xau += k * (k - 1) // 2\n    return n * (n - 1) * (n - 2) // 6 - xau',
      hints: ['Sắp xếp các điểm ngược chiều kim đồng hồ bằng math.atan2(y, x), rồi nhân đôi danh sách để duyệt vòng tròn.', 'Với mỗi điểm i làm đỉnh bắt đầu, đếm k điểm tiếp theo tạo góc rẽ trái (< 180 độ) so với tia O -> i; số tam giác xấu bắt đầu từ i là k * (k - 1) // 2.'],
    }),
  ]),
];
