import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';

export const bank19b: Exercise[] = [
  ...level<Exercise>(1, [
    out(
      'b19-31',
      'Khoảng cách Chebyshev',
      'Tính khoảng cách theo nước đi quân vua (max(|dx|, |dy|)) và bình phương khoảng cách thẳng giữa hai điểm:',
      'a, b = (1, 8), (6, 4)\ndx, dy = abs(b[0] - a[0]), abs(b[1] - a[1])\nprint(max(dx, dy), dx * dx + dy * dy)',
      ['5 41', '9 41', '5 25', '4 41'],
      'Lệch ngang dx = 5, lệch dọc dy = 4: khoảng cách Chebyshev là max(5, 4) = 5, còn bình phương khoảng cách thẳng là 5 * 5 + 4 * 4 = 41.',
    ),
    prog(
      'b19-32',
      'Khoảng cách Chebyshev',
      'Hành trình của quân vua',
      'Trên bàn cờ vô hạn, quân vua mỗi bước đi được 1 ô ngang, dọc hoặc chéo. Viết hàm buoc_vua(ds) nhận danh sách không rỗng ds các tọa độ ô nguyên (x, y) và trả về số bước tối thiểu để quân vua đi lần lượt từ ds[0] qua mọi ô đến ds[-1].',
      'Để đi từ (x1, y1) đến (x2, y2), mỗi bước chéo giảm đồng thời cả |dx| lẫn |dy| đi 1, nên số bước tối thiểu chính là max(|dx|, |dy|).',
      {
        fn: [
          ['buoc_vua([(0, 0), (3, 5), (2, 1)])', '9'],
          ['buoc_vua([(4, 4)])', '0'],
          ['buoc_vua([(-2, -3), (1, 1), (-4, 2)])', '9', 'Đường đi qua các ô có tọa độ âm.'],
          ['buoc_vua([(0, 0), (10 ** 9, 10 ** 9 - 3)])', '1000000000', 'Tọa độ lớn: chỉ dùng phép trừ và max trên số nguyên.'],
        ],
        sol: 'def buoc_vua(ds):\n    tong = 0\n    for i in range(1, len(ds)):\n        dx = abs(ds[i][0] - ds[i - 1][0])\n        dy = abs(ds[i][1] - ds[i - 1][1])\n        tong += max(dx, dy)\n    return tong',
        hints: [
          'Khoảng cách giữa hai ô liên tiếp ds[i - 1] và ds[i] là max(|dx|, |dy|).',
          'Nếu ds chỉ có 1 ô thì vòng lặp không chạy và trả về 0.',
        ],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b19-33',
      'Tích vô hướng',
      'Dùng tích vô hướng u[0]*v[0] + u[1]*v[1] để nhận diện góc vuông và góc nhọn:',
      'a, b, c = (2, 1), (-1, 2), (3, 1)\nprint(a[0] * b[0] + a[1] * b[1], a[0] * c[0] + a[1] * c[1])',
      ['0 7', '5 1', '0 -1', '4 7'],
      'Với a = (2, 1): a·b = -2 + 2 = 0 (vuông góc), còn a·c = 6 + 1 = 7 > 0 (góc nhọn).',
    ),
    fill(
      'b19-34',
      'Tích vô hướng',
      'Điền phép toán và phép so sánh để in giá trị tích vô hướng và kiểm tra hai vectơ u, v tạo góc tù (tích vô hướng âm):',
      'u, v = (3, 1), (-2, 4)\ndot = u[0] * v[0] {{0}} u[1] * v[1]\nprint(dot, dot {{1}} 0)',
      ['+', '<', '-', '>'],
      'Tích vô hướng cộng hai tích tương ứng: 3*(-2) + 1*4 = -2. Giá trị âm (-2 < 0) cho biết góc giữa u và v là góc tù.',
    ),
    prog(
      'b19-35',
      'Góc phần tư trên mặt phẳng',
      'Thống kê điểm theo góc phần tư',
      'Dòng đầu chứa số nguyên n (n >= 0). n dòng tiếp theo mỗi dòng gồm hai số nguyên x y là tọa độ một điểm. Hãy in trên một dòng 5 số nguyên cách nhau bởi dấu cách: số điểm thuộc góc phần tư thứ I (x > 0, y > 0), thứ II (x < 0, y > 0), thứ III (x < 0, y < 0), thứ IV (x > 0, y < 0), và số điểm nằm trên trục tọa độ (x = 0 hoặc y = 0).',
      'Kiểm tra x == 0 or y == 0 trước (hoặc dùng chuỗi if/elif/else) để mỗi điểm được xếp vào đúng một trong năm nhóm.',
      {
        io: [
          ['5\n2 3\n-1 4\n-2 -2\n3 -1\n0 5', '1 1 1 1 1'],
          ['3\n0 0\n4 0\n0 -7', '0 0 0 0 3'],
          ['0', '0 0 0 0 0', 'Không có điểm nào.'],
          ['4\n10 -20\n-5 -9\n-1 1\n1000000000 1000000000', '1 1 1 1 0', 'Gồm tọa độ âm và tọa độ lớn.'],
        ],
        sol: 'n = int(input())\ng = [0, 0, 0, 0, 0]\nfor _ in range(n):\n    x, y = map(int, input().split())\n    if x == 0 or y == 0:\n        g[4] += 1\n    elif x > 0 and y > 0:\n        g[0] += 1\n    elif x < 0 and y > 0:\n        g[1] += 1\n    elif x < 0 and y < 0:\n        g[2] += 1\n    else:\n        g[3] += 1\nprint(*g)',
        hints: [
          'Dùng một danh sách 5 bộ đếm g = [0, 0, 0, 0, 0] để dễ in kết quả bằng print(*g).',
          'Nhớ kiểm tra điều kiện x == 0 or y == 0 trước khi phân loại 4 góc phần tư.',
        ],
      },
    ),
    prog(
      'b19-36',
      'Phân loại tam giác',
      'Nhận diện tam giác theo góc',
      'Cho ba điểm nguyên a, b, c dạng (x, y). Viết hàm loai_tam_giac(a, b, c) trả về "khong" nếu ba điểm thẳng hàng (không tạo thành tam giác), "vuong" nếu tạo tam giác vuông, "tu" nếu tam giác tù, và "nhon" nếu tam giác nhọn.',
      'Dùng tích có hướng để kiểm tra thẳng hàng. Sau đó sắp xếp bình phương ba cạnh d[0] <= d[1] <= d[2] và so sánh d[0] + d[1] với d[2] hoàn toàn bằng số nguyên.',
      {
        fn: [
          ['loai_tam_giac((0, 0), (3, 0), (0, 4))', "'vuong'"],
          ['loai_tam_giac((0, 0), (2, 0), (1, 2))', "'nhon'"],
          ['loai_tam_giac((0, 0), (4, 0), (1, 1))', "'tu'", 'Góc tại (1, 1) lớn hơn 90 độ.'],
          ['loai_tam_giac((0, 0), (2, 2), (5, 5))', "'khong'", 'Ba điểm thẳng hàng không tạo thành tam giác.'],
          ['loai_tam_giac((0, 0), (10 ** 9, 0), (0, 10 ** 9))', "'vuong'", 'Tọa độ rất lớn: không dùng căn bậc hai hay số thực.'],
        ],
        sol: 'def loai_tam_giac(a, b, c):\n    cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n    if cr == 0:\n        return "khong"\n    d = sorted([\n        (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2,\n        (b[0] - c[0]) ** 2 + (b[1] - c[1]) ** 2,\n        (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2,\n    ])\n    if d[0] + d[1] == d[2]:\n        return "vuong"\n    if d[0] + d[1] < d[2]:\n        return "tu"\n    return "nhon"',
        hints: [
          'Ba điểm thẳng hàng khi tích có hướng bằng 0.',
          'Với bình phương ba cạnh đã sắp tăng d[0] <= d[1] <= d[2]: bằng là vuông, nhỏ hơn là tù, lớn hơn là nhọn.',
        ],
      },
    ),
    prog(
      'b19-37',
      'Phần giao nhiều hình chữ nhật',
      'Vùng giao của nhiều tấm kính',
      'Cho danh sách ds các hình chữ nhật có cạnh song song hai trục, mỗi hình là bộ (x1, y1, x2, y2) với x1 < x2 và y1 < y2 (tọa độ nguyên). Viết hàm giao_nhieu_hcn(ds) trả về diện tích phần chung thuộc tất cả các hình chữ nhật trong ds (bằng 0 nếu ds rỗng hoặc không có phần chung có diện tích dương).',
      'Phần giao của nhiều hình chữ nhật có mép trái là max các x1, mép phải là min các x2, mép dưới là max các y1 và mép trên là min các y2.',
      {
        fn: [
          ['giao_nhieu_hcn([(0, 0, 6, 5), (2, 1, 8, 6), (3, 2, 5, 4)])', '4'],
          ['giao_nhieu_hcn([(0, 0, 2, 2), (3, 3, 5, 5)])', '0'],
          ['giao_nhieu_hcn([(0, 0, 4, 4), (4, 0, 8, 4)])', '0', 'Chỉ chạm nhau trên một cạnh nên diện tích giao bằng 0.'],
          ['giao_nhieu_hcn([(-5, -4, 3, 2), (-2, -6, 5, 0), (-1, -3, 2, 4)])', '9', 'Các hình có tọa độ âm và dương.'],
          ['giao_nhieu_hcn([])', '0', 'Danh sách rỗng.'],
        ],
        sol: 'def giao_nhieu_hcn(ds):\n    if not ds:\n        return 0\n    x1 = max(r[0] for r in ds)\n    y1 = max(r[1] for r in ds)\n    x2 = min(r[2] for r in ds)\n    y2 = min(r[3] for r in ds)\n    if x1 >= x2 or y1 >= y2:\n        return 0\n    return (x2 - x1) * (y2 - y1)',
        hints: [
          'Lấy x1 = max(r[0]), x2 = min(r[2]) và tương tự cho y1, y2.',
          'Nếu x1 >= x2 hoặc y1 >= y2 thì phần giao không có diện tích dương, trả về 0.',
        ],
      },
    ),
    prog(
      'b19-38',
      'Nhận diện hình vuông',
      'Bốn cọc có tạo thành hình vuông?',
      'Cho danh sách ds gồm 4 điểm nguyên (x, y) theo thứ tự bất kì. Viết hàm la_hinh_vuong(ds) trả về True nếu 4 điểm này là 4 đỉnh của một hình vuông (cạnh dương, có thể đặt nghiêng), ngược lại trả về False.',
      'Tính cả 6 bình phương khoảng cách giữa mọi cặp điểm rồi sắp tăng dần: 4 giá trị đầu phải bằng nhau và lớn hơn 0 (4 cạnh), 2 giá trị cuối bằng đúng 2 lần bình phương cạnh (2 đường chéo).',
      {
        fn: [
          ['la_hinh_vuong([(0, 0), (2, 2), (0, 2), (2, 0)])', 'True'],
          ['la_hinh_vuong([(0, 0), (3, 0), (3, 2), (0, 2)])', 'False'],
          ['la_hinh_vuong([(1, 1), (1, 1), (1, 1), (1, 1)])', 'False', 'Bốn điểm trùng nhau không phải hình vuông.'],
          ['la_hinh_vuong([(0, 0), (2, 1), (1, 3), (-1, 2)])', 'True', 'Hình vuông đặt nghiêng so với hai trục.'],
          ['la_hinh_vuong([(0, 0), (3, 4), (8, 4), (5, 0)])', 'False', 'Hình thoi không vuông góc.'],
        ],
        sol: 'def la_hinh_vuong(ds):\n    if len(ds) != 4:\n        return False\n    d = []\n    for i in range(4):\n        for j in range(i + 1, 4):\n            dx = ds[i][0] - ds[j][0]\n            dy = ds[i][1] - ds[j][1]\n            d.append(dx * dx + dy * dy)\n    d.sort()\n    return d[0] > 0 and d[0] == d[1] == d[2] == d[3] and d[4] == d[5] == 2 * d[0]',
        hints: [
          'Đừng giả sử các điểm đã được liệt kê theo vòng quanh; hãy tính 6 khoảng cách bình phương giữa 4 điểm.',
          'Hình vuông cần d[0] > 0, 4 cạnh bằng nhau và 2 đường chéo có bình phương bằng 2 * d[0].',
        ],
      },
    ),
    prog(
      'b19-39',
      'Trung điểm nguyên',
      'Cặp điểm có trung điểm nguyên',
      'Cho danh sách ds gồm các điểm nguyên phân biệt (x, y). Viết hàm cap_trung_diem_nguyen(ds) trả về số cặp điểm (i, j) với i < j sao cho trung điểm của chúng cũng có cả hoành độ lẫn tung độ nguyên.',
      'Trung điểm của (x1, y1) và (x2, y2) nguyên khi x1 cùng tính chẵn lẻ với x2 và y1 cùng tính chẵn lẻ với y2. Nhóm các điểm theo (x % 2, y % 2) rồi cộng c * (c - 1) // 2.',
      {
        fn: [
          ['cap_trung_diem_nguyen([(0, 0), (2, 4), (1, 3), (3, 1)])', '2'],
          ['cap_trung_diem_nguyen([(0, 0), (1, 0), (0, 1), (1, 1)])', '0'],
          ['cap_trung_diem_nguyen([(-2, 6), (4, 0), (0, -2)])', '3', 'Tọa độ âm vẫn xét chẵn lẻ đúng bằng x % 2.'],
          ['cap_trung_diem_nguyen([(5, 5)])', '0', 'Chỉ có 1 điểm thì không có cặp nào.'],
        ],
        sol: 'def cap_trung_diem_nguyen(ds):\n    dem = {}\n    for x, y in ds:\n        k = (x % 2, y % 2)\n        dem[k] = dem.get(k, 0) + 1\n    return sum(v * (v - 1) // 2 for v in dem.values())',
        hints: [
          '(x1 + x2) chia hết cho 2 khi x1 % 2 == x2 % 2; tương tự với y.',
          'Với v điểm trong cùng nhóm chẵn lẻ, có đúng v * (v - 1) // 2 cặp có trung điểm nguyên.',
        ],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b19-40',
      'Điểm trong tam giác',
      'Tam giác ABC liệt kê theo chiều kim đồng hồ nên điểm P = (1, 1) ở bên trong nhưng code đang in False. Sửa dòng 6 để đúng với cả hai chiều:',
      'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\nA, B, C, P = (0, 0), (0, 4), (4, 0), (1, 1)\nt = [huong(A, B, P), huong(B, C, P), huong(C, A, P)]\nprint(all(v >= 0 for v in t))',
      6,
      ['Không có thông báo lỗi, nhưng in ra False thay vì True', 'Các đỉnh đi thuận chiều kim đồng hồ nên cả ba tích có hướng đều âm.'],
      [
        'print(all(v >= 0 for v in t) or all(v <= 0 for v in t))',
        'print(all(v > 0 for v in t))',
        'print(any(v >= 0 for v in t))',
        'print(sum(t) >= 0)',
      ],
      'True',
      'Điểm nằm trong (hoặc trên cạnh) tam giác khi ba tích có hướng cùng không âm hoặc cùng không dương.',
    ),
    order(
      'b19-41',
      'So sánh bình phương khoảng cách',
      'Đề cho sẵn danh sách điểm ds khác rỗng. Sắp xếp và thụt lề để tìm điểm gần gốc tọa độ nhất (nếu hòa thì chọn tung độ y nhỏ hơn):',
      'best = ds[0]\nfor p in ds[1:]:\n    if (p[0] ** 2 + p[1] ** 2, p[1]) < (best[0] ** 2 + best[1] ** 2, best[1]):\n        best = p\nprint(best)',
      '(1, -2)',
      'Khởi tạo best = ds[0], duyệt các điểm còn lại và cập nhật khi cặp khóa (bình phương khoảng cách, y) nhỏ hơn.',
      { verify: { before: 'ds = [(3, 4), (-2, 1), (1, -2), (0, 5)]' } },
    ),
    prog(
      'b19-42',
      'Kiểm tra đa giác lồi',
      'Pháo đài có lồi không?',
      'Cho danh sách p gồm các đỉnh nguyên (n >= 3) của một đa giác đơn liệt kê lần lượt theo đường viền (có thể theo chiều ngược hoặc thuận kim đồng hồ, và có thể chứa 3 đỉnh liên tiếp thẳng hàng trên cạnh). Viết hàm la_da_giac_loi(p) trả về True nếu đa giác lồi (có diện tích khác 0 và mọi góc rẽ đều cùng chiều), ngược lại trả về False.',
      'Tại mỗi đỉnh, tính tích có hướng của ba đỉnh liên tiếp. Đa giác lồi khi không đồng thời xuất hiện cả tích dương lẫn tích âm, và diện tích dây giày phải khác 0.',
      {
        fn: [
          ['la_da_giac_loi([(0, 0), (4, 0), (4, 3), (0, 3)])', 'True'],
          ['la_da_giac_loi([(0, 0), (4, 0), (2, 1), (4, 4), (0, 4)])', 'False'],
          ['la_da_giac_loi([(0, 0), (0, 3), (4, 3), (4, 0)])', 'True', 'Đa giác đi theo chiều kim đồng hồ vẫn là đa giác lồi.'],
          ['la_da_giac_loi([(0, 0), (2, 0), (4, 0), (4, 2), (0, 2)])', 'True', 'Có 3 đỉnh thẳng hàng nằm trên cùng một cạnh.'],
          ['la_da_giac_loi([(0, 0), (1, 1), (2, 2)])', 'False', 'Tất cả đỉnh thẳng hàng nên diện tích bằng 0.'],
        ],
        sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef la_da_giac_loi(p):\n    n = len(p)\n    if n < 3:\n        return False\n    s2 = 0\n    co_duong = False\n    co_am = False\n    for i in range(n):\n        s2 += p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1]\n        t = huong(p[i - 2], p[i - 1], p[i])\n        if t > 0:\n            co_duong = True\n        elif t < 0:\n            co_am = True\n        if co_duong and co_am:\n            return False\n    return s2 != 0',
        hints: [
          'Dùng chỉ số âm p[i - 2], p[i - 1], p[i] để tự động xét cả các góc nối qua đỉnh đầu và đỉnh cuối.',
          'Đừng quên loại trường hợp mọi điểm thẳng hàng (s2 == 0).',
        ],
      },
    ),
    prog(
      'b19-43',
      'Diện tích tam giác',
      'Tam giác có diện tích lớn nhất',
      'Cho danh sách ds gồm n điểm nguyên (x, y) với 3 <= n <= 60. Viết hàm tam_giac_lon_nhat(ds) trả về số nguyên là 2 lần diện tích của tam giác lớn nhất tạo thành từ 3 điểm trong ds (bằng 0 nếu mọi điểm thẳng hàng).',
      'Với ba điểm i < j < k, hai lần diện tích tam giác là trị tuyệt đối của tích có hướng |(xj - xi)*(yk - yi) - (yj - yi)*(xk - xi)|.',
      {
        fn: [
          ['tam_giac_lon_nhat([(0, 0), (4, 0), (0, 3), (1, 1)])', '12'],
          ['tam_giac_lon_nhat([(0, 0), (2, 2), (5, 5)])', '0'],
          ['tam_giac_lon_nhat([(-2, -1), (3, 0), (1, 4), (-1, 3)])', '22', 'Tọa độ âm và dương.'],
        ],
        large: [
          ['tam_giac_lon_nhat([(i * 73 % 500 - 250, i * 137 % 500 - 250) for i in range(60)])', '225000', '60 điểm.'],
        ],
        sol: 'def tam_giac_lon_nhat(ds):\n    n = len(ds)\n    tot = 0\n    for i in range(n):\n        x1, y1 = ds[i]\n        for j in range(i + 1, n):\n            dx1, dy1 = ds[j][0] - x1, ds[j][1] - y1\n            for k in range(j + 1, n):\n                s = abs(dx1 * (ds[k][1] - y1) - dy1 * (ds[k][0] - x1))\n                if s > tot:\n                    tot = s\n    return tot',
        hints: [
          'Đề hỏi 2 lần diện tích nên giữ nguyên giá trị tuyệt đối của tích có hướng, không chia 2.',
          'Tính sẵn dx1, dy1 ở vòng lặp giữa để giảm phép trừ trong vòng lặp trong.',
        ],
      },
    ),
    prog(
      'b19-44',
      'Hai đoạn thẳng cắt nhau',
      'Đếm số cặp dây giao nhau',
      'Cho danh sách ds gồm tối đa 80 đoạn thẳng, mỗi đoạn là bộ (a, b) với a = (x1, y1), b = (x2, y2) là hai điểm nguyên. Viết hàm dem_doan_cat(ds) trả về số cặp đoạn thẳng (i, j) với i < j có ít nhất một điểm chung (tính cả chạm đầu mút hoặc chồng lên nhau).',
      'Duyệt mọi cặp đoạn thẳng (i, j) và dùng kiểm tra giao nhau bằng tích có hướng kết hợp kiểm tra điểm nằm trên đoạn khi thẳng hàng.',
      {
        fn: [
          ['dem_doan_cat([((0, 0), (4, 4)), ((0, 4), (4, 0)), ((2, 0), (2, 5))])', '3'],
          ['dem_doan_cat([((0, 0), (2, 0)), ((3, 0), (5, 0)), ((2, 0), (4, 0))])', '2'],
          ['dem_doan_cat([((0, 0), (3, 0)), ((0, 2), (3, 2))])', '0', 'Hai đoạn thẳng song song rời nhau.'],
        ],
        large: [
          ['dem_doan_cat([((i * 31 % 200, i * 47 % 200), (i * 53 % 200, i * 71 % 200)) for i in range(80)])', '759', '80 đoạn thẳng.'],
        ],
        sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef tren_doan(a, b, p):\n    return huong(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])\n\ndef giao_doan(a, b, c, d):\n    t1, t2 = huong(a, b, c), huong(a, b, d)\n    t3, t4 = huong(c, d, a), huong(c, d, b)\n    if t1 * t2 < 0 and t3 * t4 < 0:\n        return True\n    return tren_doan(a, b, c) or tren_doan(a, b, d) or tren_doan(c, d, a) or tren_doan(c, d, b)\n\ndef dem_doan_cat(ds):\n    n = len(ds)\n    dem = 0\n    for i in range(n):\n        a, b = ds[i]\n        for j in range(i + 1, n):\n            c, d = ds[j]\n            if giao_doan(a, b, c, d):\n                dem += 1\n    return dem',
        hints: [
          'Hai đoạn cắt nghiêm ngặt khi t1 * t2 < 0 và t3 * t4 < 0.',
          'Bổ sung kiểm tra 4 đầu mút bằng tren_doan để không bỏ sót trường hợp chạm nhau hoặc thẳng hàng chồng nhau.',
        ],
      },
    ),
    prog(
      'b19-45',
      'Đếm hình chữ nhật',
      'Bốn điểm tạo hình chữ nhật song song trục',
      'Cho danh sách ds gồm tối đa 250 điểm nguyên (x, y) (có thể trùng nhau). Viết hàm dem_hcn(ds) trả về số hình chữ nhật có diện tích dương và các cạnh song song hai trục mà cả 4 đỉnh đều xuất hiện trong ds.',
      'Khử điểm trùng, sắp xếp pts và đưa vào tập hợp tap. Mỗi hình chữ nhật được xác định duy nhất bởi cặp đỉnh đối diện (x1, y1) và (x2, y2) thỏa x1 < x2 và y1 < y2 khi (x1, y2) và (x2, y1) cùng có mặt trong tap.',
      {
        fn: [
          ['dem_hcn([(0, 0), (2, 0), (0, 3), (2, 3), (4, 0), (4, 3)])', '3'],
          ['dem_hcn([(0, 0), (1, 1), (2, 0), (1, -1)])', '0'],
          ['dem_hcn([(0, 0), (1, 0), (0, 1), (1, 1), (0, 2), (1, 2)])', '3', 'Các hình chữ nhật có chung cạnh ngang.'],
          ['dem_hcn([(0, 0), (1, 0), (0, 1)])', '0', 'Ít hơn 4 điểm.'],
        ],
        large: [
          ['dem_hcn([(i % 15, i // 15) for i in range(225) if i % 7 != 0])', '5586', 'Lưới điểm gần 200 phần tử.'],
        ],
        sol: 'def dem_hcn(ds):\n    pts = sorted(set(ds))\n    tap = set(pts)\n    n = len(pts)\n    dem = 0\n    for i in range(n):\n        x1, y1 = pts[i]\n        for j in range(i + 1, n):\n            x2, y2 = pts[j]\n            if x1 < x2 and y1 < y2 and (x1, y2) in tap and (x2, y1) in tap:\n                dem += 1\n    return dem',
        hints: [
          'Nhớ sắp xếp pts = sorted(set(ds)) để với mọi cặp thỏa x1 < x2, luôn chắc chắn i < j.',
          'Dùng set để kiểm tra sự tồn tại của hai đỉnh còn lại (x1, y2) và (x2, y1) trong O(1).',
        ],
      },
    ),
    prog(
      'b19-46',
      'Chu vi phần hợp hai hình chữ nhật',
      'Chu vi khu đất ghép',
      'Hai hình chữ nhật đặt thẳng theo hai trục, mỗi hình là bộ (x1, y1, x2, y2) với x1 < x2 và y1 < y2 (tọa độ nguyên). Viết hàm chu_vi_hop(a, b) trả về chu vi của phần mặt phẳng bị ít nhất một hình che phủ (nếu hai hình rời nhau thì là tổng hai chu vi; nếu chỉ chạm cạnh chung thì phần cạnh chung bị ẩn đi).',
      'Gọi rong và cao là chiều rộng, chiều cao phần giao (có thể bằng 0 khi chạm cạnh hoặc chạm góc). Nếu rong >= 0 và cao >= 0 thì phần chu vi bị triệt tiêu đúng bằng 2 * (rong + cao).',
      {
        fn: [
          ['chu_vi_hop((0, 0, 4, 3), (2, 1, 6, 5))', '22'],
          ['chu_vi_hop((0, 0, 2, 2), (5, 5, 8, 8))', '20'],
          ['chu_vi_hop((0, 0, 3, 4), (3, 1, 6, 3))', '20', 'Hai hình chạm nhau trên một đoạn cạnh dọc dài 2.'],
          ['chu_vi_hop((0, 0, 2, 2), (2, 2, 5, 5))', '20', 'Chỉ chạm đúng một góc.'],
          ['chu_vi_hop((0, 0, 6, 6), (1, 1, 4, 4))', '24', 'Một hình nằm hoàn toàn bên trong hình kia.'],
        ],
        sol: 'def chu_vi_hop(a, b):\n    pa = 2 * ((a[2] - a[0]) + (a[3] - a[1]))\n    pb = 2 * ((b[2] - b[0]) + (b[3] - b[1]))\n    rong = min(a[2], b[2]) - max(a[0], b[0])\n    cao = min(a[3], b[3]) - max(a[1], b[1])\n    if rong >= 0 and cao >= 0:\n        return pa + pb - 2 * (rong + cao)\n    return pa + pb',
        hints: [
          'Tính riêng chu vi pa, pb và hai đại lượng giao rong, cao.',
          'Nếu cả rong >= 0 và cao >= 0 thì trừ đi 2 * (rong + cao); công thức này đúng cho cả chồng nhau, lồng nhau lẫn chạm cạnh.',
        ],
      },
    ),
    prog(
      'b19-47',
      'Bao lồi',
      'Đếm mọi điểm nằm trên biên bao lồi',
      'Cho danh sách ds tối đa 5000 điểm nguyên (x, y) (có thể có điểm trùng nhau). Viết hàm diem_tren_bao(ds) trả về số điểm PHÂN BIỆT trong ds nằm trên đường biên của bao lồi (tính cả những điểm thẳng hàng nằm giữa các cạnh của bao lồi).',
      'Dựng bao lồi bằng Monotone Chain nhưng chỉ loại đỉnh khi tích có hướng < 0 (thay vì <= 0) để giữ lại mọi điểm thẳng hàng trên cạnh, rồi đếm số phần tử phân biệt.',
      {
        fn: [
          ['diem_tren_bao([(0, 0), (4, 0), (2, 0), (4, 3), (0, 3), (2, 1)])', '5'],
          ['diem_tren_bao([(0, 0), (1, 1), (2, 2), (1, 1)])', '3'],
          ['diem_tren_bao([(0, 0), (2, 0), (4, 0), (4, 2), (4, 4), (2, 4), (0, 4), (0, 2), (2, 2)])', '8', 'Lưới 3x3: chỉ điểm giữa (2, 2) nằm bên trong.'],
        ],
        large: [
          ['diem_tren_bao([(i * 97 % 500, i * 193 % 500) for i in range(5000)])', '50', '5000 điểm.'],
        ],
        sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef diem_tren_bao(ds):\n    pts = sorted(set(ds))\n    if len(pts) <= 2:\n        return len(pts)\n    duoi = []\n    for p in pts:\n        while len(duoi) >= 2 and huong(duoi[-2], duoi[-1], p) < 0:\n            duoi.pop()\n        duoi.append(p)\n    tren = []\n    for p in reversed(pts):\n        while len(tren) >= 2 and huong(tren[-2], tren[-1], p) < 0:\n            tren.pop()\n        tren.append(p)\n    return len(set(duoi[:-1] + tren[:-1]))',
        hints: [
          'Khác với bao lồi tối giản dùng <= 0, ở đây dùng < 0 để không loại bỏ các điểm thẳng hàng trên cạnh.',
          'Nếu mọi điểm thẳng hàng, một số điểm có thể xuất hiện ở cả nửa dưới và nửa trên nên cần lấy set(...) trước khi đếm.',
        ],
      },
    ),
    prog(
      'b19-48',
      'Khoảng cách Manhattan xa nhất',
      'Hai trạm xa nhất theo đường phố',
      'Cho danh sách ds gồm tối đa 20000 điểm nguyên (x, y) (ít nhất 1 điểm). Viết hàm manhattan_xa_nhat(ds) trả về khoảng cách Manhattan |x1 - x2| + |y1 - y2| lớn nhất giữa hai điểm bất kì trong ds.',
      'Chú ý |x1 - x2| + |y1 - y2| = max(|(x1 + y1) - (x2 + y2)|, |(x1 - y1) - (x2 - y2)|). Vì vậy chỉ cần lấy max - min của x + y và của x - y trong O(n).',
      {
        fn: [
          ['manhattan_xa_nhat([(0, 0), (3, 4), (1, 2)])', '7'],
          ['manhattan_xa_nhat([(-2, 5), (4, -3), (0, 0)])', '14'],
          ['manhattan_xa_nhat([(7, 7), (7, 7)])', '0', 'Tất cả điểm trùng nhau.'],
        ],
        large: [
          ['manhattan_xa_nhat([(i * 7919 % 100003 - 50000, i * 104729 % 100003 - 50000) for i in range(20000)])', '199033', '20000 điểm.'],
        ],
        sol: 'def manhattan_xa_nhat(ds):\n    cong = [x + y for x, y in ds]\n    tru = [x - y for x, y in ds]\n    return max(max(cong) - min(cong), max(tru) - min(tru))',
        hints: [
          'Duyệt mọi cặp điểm O(n^2) sẽ quá chậm khi n = 20000.',
          'Đặt u = x + y và v = x - y; khoảng cách Manhattan lớn nhất chính là max(max(u) - min(u), max(v) - min(v)).',
        ],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b19-49',
      'Công thức dây giày và phép xoay trục',
      'Đoạn code tính tổng x1*y2 - x2*y1 của tứ giác và hiệu max - min của x + y. Kết quả in ra là gì?',
      'p = [(0, 0), (3, 1), (4, 4), (1, 3)]\ns2 = sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p)))\nu = [x + y for x, y in p]\nprint(s2, max(u) - min(u))',
      ['16 8', '8 8', '16 4', '-16 8'],
      'Các đỉnh đi ngược chiều kim đồng hồ quanh hình thoi: 2S = 0 + 0 + 8 + 8 = 16. Các giá trị x + y là [0, 4, 8, 4] nên max - min = 8.',
    ),
    prog(
      'b19-50',
      'Quét đường thẳng trên hình chữ nhật',
      'Diện tích vùng phủ chồng lặp',
      'Cho danh sách ds gồm tối đa 200 hình chữ nhật song song hai trục, mỗi hình là bộ (x1, y1, x2, y2) với x1 < x2 và y1 < y2 (tọa độ nguyên). Viết hàm dien_tich_chong(ds) trả về tổng diện tích phần mặt phẳng bị ít nhất 2 hình chữ nhật che phủ.',
      'Chia mặt phẳng thành các dải đứng theo tập hoành độ x. Trong mỗi dải, quét các sự kiện +1 (tại y1) và -1 (tại y2) đã sắp xếp tăng theo y, cộng phần chiều dài có số lớp phủ >= 2 rồi nhân với bề rộng dải.',
      {
        fn: [
          ['dien_tich_chong([(0, 0, 4, 3), (2, 1, 6, 5)])', '4'],
          ['dien_tich_chong([(0, 0, 5, 5), (1, 1, 3, 3), (2, 2, 4, 4)])', '7'],
          ['dien_tich_chong([(0, 0, 2, 2), (3, 3, 5, 5)])', '0', 'Hai hình rời nhau.'],
          ['dien_tich_chong([(0, 0, 4, 4)])', '0', 'Chỉ có một hình nên không có vùng chồng lặp.'],
        ],
        large: [
          ['dien_tich_chong([(i * 13 % 1000, i * 29 % 1000, i * 13 % 1000 + i % 70 + 10, i * 29 % 1000 + i % 80 + 10) for i in range(200)])', '103086', '200 hình chữ nhật.'],
        ],
        sol: 'def dien_tich_chong(ds):\n    if len(ds) < 2:\n        return 0\n    xs = sorted({x for x1, _, x2, _ in ds for x in (x1, x2)})\n    tong = 0\n    for i in range(len(xs) - 1):\n        xl, xr = xs[i], xs[i + 1]\n        ev = []\n        for x1, y1, x2, y2 in ds:\n            if x1 <= xl and xr <= x2:\n                ev.append((y1, 1))\n                ev.append((y2, -1))\n        if len(ev) < 4:\n            continue\n        ev.sort()\n        cov = 0\n        dai = 0\n        prev_y = ev[0][0]\n        for y, d in ev:\n            if cov >= 2 and y > prev_y:\n                dai += y - prev_y\n            cov += d\n            prev_y = y\n        tong += (xr - xl) * dai\n    return tong',
        hints: [
          'Tách các hoành độ x1, x2 thành các dải [xs[i], xs[i + 1]] liên tiếp.',
          'Trong mỗi dải, thay vì gộp đoạn cho >= 1, hãy dùng biến đếm cov và cộng dồn y - prev_y mỗi khi cov >= 2.',
        ],
      },
    ),
    prog(
      'b19-51',
      'Bao lồi và định lí Pick',
      'Điểm nguyên bên trong bao lồi',
      'Cho danh sách ds gồm tối đa 5000 điểm nguyên (x, y) (có thể trùng nhau hoặc thẳng hàng). Viết hàm cay_trong_bao(ds) trả về số điểm có tọa độ nguyên nằm hẳn bên trong bao lồi của ds (không tính điểm trên biên; trả về 0 nếu bao lồi có diện tích bằng 0).',
      'Dựng bao lồi bằng Monotone Chain, sau đó áp dụng công thức dây giày để tính 2S, gcd để tính số điểm nguyên trên biên b, rồi trả về (2S - b + 2) // 2 theo định lí Pick.',
      {
        fn: [
          ['cay_trong_bao([(0, 0), (4, 0), (0, 4), (1, 1)])', '3'],
          ['cay_trong_bao([(0, 0), (1, 1), (2, 2)])', '0'],
          ['cay_trong_bao([(0, 0), (4, 0), (4, 3), (0, 3), (2, 2)])', '6', 'Hình chữ nhật 4x3 có 6 điểm nguyên bên trong.'],
          ['cay_trong_bao([(0, 0), (2, 0), (0, 2)])', '0', 'Tam giác có diện tích 2 nhưng không chứa điểm nguyên nào bên trong.'],
        ],
        large: [
          ['cay_trong_bao([(i * 7919 % 5003, i * 104729 % 5003) for i in range(5000)])', '24952449', '5000 điểm.'],
        ],
        sol: 'from math import gcd\n\ndef huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef cay_trong_bao(ds):\n    pts = sorted(set(ds))\n    if len(pts) < 3:\n        return 0\n    duoi, tren = [], []\n    for p in pts:\n        while len(duoi) >= 2 and huong(duoi[-2], duoi[-1], p) <= 0:\n            duoi.pop()\n        duoi.append(p)\n    for p in reversed(pts):\n        while len(tren) >= 2 and huong(tren[-2], tren[-1], p) <= 0:\n            tren.pop()\n        tren.append(p)\n    bao = duoi[:-1] + tren[:-1]\n    if len(bao) < 3:\n        return 0\n    s2 = 0\n    b = 0\n    for i in range(len(bao)):\n        x1, y1 = bao[i - 1]\n        x2, y2 = bao[i]\n        s2 += x1 * y2 - x2 * y1\n        b += gcd(abs(x2 - x1), abs(y2 - y1))\n    return (abs(s2) - b + 2) // 2',
        hints: [
          'Nếu sau khi dựng bao lồi mà len(bao) < 3 (tất cả điểm thẳng hàng), trả về 0 ngay.',
          'Kết hợp công thức dây giày tính abs(s2) và tổng gcd(|dx|, |dy|) trên các cạnh bao lồi để áp dụng định lí Pick.',
        ],
      },
    ),
    prog(
      'b19-52',
      'Đếm hình bình hành',
      'Xếp hình bình hành từ tập điểm',
      'Cho danh sách ds gồm tối đa 200 điểm nguyên phân biệt (x, y). Viết hàm dem_hinh_binh_hanh(ds) trả về số hình bình hành không suy biến (diện tích > 0) có cả 4 đỉnh thuộc ds.',
      'Hai đoạn thẳng là hai đường chéo của một hình bình hành khi chúng có cùng trung điểm (tức cùng tổng (x1 + x2, y1 + y2)) và không nằm trên cùng một đường thẳng. Gom nhóm theo tổng tọa độ rồi trừ đi các cặp đoạn cùng phương.',
      {
        fn: [
          ['dem_hinh_binh_hanh([(0, 0), (2, 0), (3, 2), (1, 2)])', '1'],
          ['dem_hinh_binh_hanh([(0, 0), (1, 0), (2, 0), (3, 0)])', '0'],
          ['dem_hinh_binh_hanh([(0, 0), (2, 0), (4, 0), (1, 2), (3, 2), (5, 2)])', '5', 'Có nhiều cặp đoạn thẳng hàng cùng trung điểm phải loại bỏ.'],
        ],
        large: [
          ['dem_hinh_binh_hanh([(i % 15, i // 15) for i in range(180)])', '309082', '180 điểm trên lưới.'],
        ],
        sol: 'from math import gcd\n\ndef dem_hinh_binh_hanh(ds):\n    n = len(ds)\n    if n < 4:\n        return 0\n    nhom = {}\n    for i in range(n):\n        x1, y1 = ds[i]\n        for j in range(i + 1, n):\n            x2, y2 = ds[j]\n            trung = (x1 + x2, y1 + y2)\n            dx, dy = x2 - x1, y2 - y1\n            g = gcd(abs(dx), abs(dy))\n            dx //= g\n            dy //= g\n            if dx < 0 or (dx == 0 and dy < 0):\n                dx, dy = -dx, -dy\n            d = nhom.setdefault(trung, {})\n            d[(dx, dy)] = d.get((dx, dy), 0) + 1\n    tong = 0\n    for d in nhom.values():\n        k = sum(d.values())\n        xau = sum(c * (c - 1) // 2 for c in d.values())\n        tong += k * (k - 1) // 2 - xau\n    return tong',
        hints: [
          'Hai cặp điểm tạo trung điểm trùng nhau khi (x1 + x2, y1 + y2) bằng nhau — không cần chia 2.',
          'Chuẩn hóa hướng vectơ (dx // g, dy // g) để loại trừ trường hợp cả 4 điểm cùng nằm trên một đường thẳng.',
        ],
      },
    ),
    prog(
      'b19-53',
      'Đếm tam giác vuông',
      'Số tam giác vuông trên lưới',
      'Cho danh sách ds gồm tối đa 200 điểm nguyên phân biệt (x, y). Viết hàm dem_tam_giac_vuong(ds) trả về số tam giác vuông (diện tích > 0) có 3 đỉnh đều thuộc ds.',
      'Cố định đỉnh góc vuông i, chuẩn hóa vectơ tới từng điểm j khác i bằng gcd rồi xoay bội 90 độ về góc phần tư thứ nhất (dx > 0, dy >= 0) kèm chỉ số góc gốc q ∈ {0, 1, 2, 3}. Hai tia vuông góc khi có cùng hướng cơ sở và góc gốc kề nhau.',
      {
        fn: [
          ['dem_tam_giac_vuong([(0, 0), (3, 0), (0, 4), (3, 4)])', '4'],
          ['dem_tam_giac_vuong([(0, 0), (1, 1), (2, 0), (1, -1)])', '4'],
          ['dem_tam_giac_vuong([(0, 0), (1, 0), (2, 0)])', '0', 'Ba điểm thẳng hàng không tạo thành tam giác vuông.'],
        ],
        large: [
          ['dem_tam_giac_vuong([(i % 15, i // 15) for i in range(180)])', '57056', '180 điểm trên lưới.'],
        ],
        sol: 'from math import gcd\n\ndef dem_tam_giac_vuong(ds):\n    n = len(ds)\n    if n < 3:\n        return 0\n    tong = 0\n    for i in range(n):\n        x0, y0 = ds[i]\n        nhom = {}\n        for j in range(n):\n            if i == j:\n                continue\n            dx, dy = ds[j][0] - x0, ds[j][1] - y0\n            g = gcd(abs(dx), abs(dy))\n            dx //= g\n            dy //= g\n            q = 0\n            while not (dx > 0 and dy >= 0):\n                dx, dy = dy, -dx\n                q += 1\n            cnt = nhom.get((dx, dy))\n            if cnt is None:\n                cnt = [0, 0, 0, 0]\n                nhom[(dx, dy)] = cnt\n            cnt[q] += 1\n        for c in nhom.values():\n            tong += c[0] * c[1] + c[1] * c[2] + c[2] * c[3] + c[3] * c[0]\n    return tong',
        hints: [
          'Duyệt mọi bộ ba O(n^3) sẽ chậm khi n = 200. Hãy cố định đỉnh góc vuông i và nhóm các tia trong O(n).',
          'Xoay vectơ đã rút gọn (dx, dy) thành (dy, -dx) lặp lại cho tới khi dx > 0 và dy >= 0; đếm số tia ở mỗi góc q rồi cộng c[0]*c[1] + c[1]*c[2] + c[2]*c[3] + c[3]*c[0].',
        ],
      },
    ),
    prog(
      'b19-54',
      'Giao hai bao lồi',
      'Hai nhóm điểm có tách rời được không?',
      'Cho hai danh sách không rỗng a và b chứa các điểm nguyên (x, y) (mỗi danh sách tối đa 200 điểm). Viết hàm hai_bao_giao_nhau(a, b) trả về True nếu bao lồi của a và bao lồi của b có ít nhất một điểm chung (tính cả biên, đỉnh, đoạn thẳng hoặc điểm nằm lọt bên trong), ngược lại trả về False.',
      'Dựng bao lồi tối giản ha và hb bằng Monotone Chain. Hai bao lồi giao nhau khi một đỉnh bao này nằm trong bao kia hoặc có một cặp cạnh của hai bao cắt nhau (xử lí gọn cả trường hợp bao suy biến thành 1 điểm hoặc 1 đoạn thẳng).',
      {
        fn: [
          ['hai_bao_giao_nhau([(0, 0), (4, 0), (0, 4)], [(1, 1), (2, 1), (1, 2)])', 'True'],
          ['hai_bao_giao_nhau([(0, 0), (2, 0), (0, 2)], [(3, 0), (5, 0), (4, 2)])', 'False'],
          ['hai_bao_giao_nhau([(0, 0), (4, 0)], [(2, -2), (2, 2)])', 'True', 'Hai tập điểm thẳng hàng tạo hai đoạn cắt nhau.'],
          ['hai_bao_giao_nhau([(0, 0)], [(0, 0)])', 'True', 'Mỗi bao chỉ gồm một điểm trùng nhau.'],
        ],
        large: [
          [
            'hai_bao_giao_nhau([(round(1000 * __import__("math").cos(2 * 3.141592653589793 * i / 120)), round(1000 * __import__("math").sin(2 * 3.141592653589793 * i / 120))) for i in range(120)], [(1420 + round(1000 * __import__("math").cos(2 * 3.141592653589793 * i / 120)), 1420 + round(1000 * __import__("math").sin(2 * 3.141592653589793 * i / 120))) for i in range(120)])',
            'False',
            'Hai đa giác 120 đỉnh có khung bao chồng lên nhau nhưng thực tế tách rời.',
          ],
        ],
        sol: 'def huong(a, b, c):\n    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\ndef tren_doan(a, b, p):\n    return huong(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])\n\ndef giao_doan(a, b, c, d):\n    t1, t2 = huong(a, b, c), huong(a, b, d)\n    t3, t4 = huong(c, d, a), huong(c, d, b)\n    if t1 * t2 < 0 and t3 * t4 < 0:\n        return True\n    return tren_doan(a, b, c) or tren_doan(a, b, d) or tren_doan(c, d, a) or tren_doan(c, d, b)\n\ndef bao_loi_gon(ds):\n    pts = sorted(set(ds))\n    if len(pts) <= 2:\n        return pts\n    duoi, tren = [], []\n    for p in pts:\n        while len(duoi) >= 2 and huong(duoi[-2], duoi[-1], p) <= 0:\n            duoi.pop()\n        duoi.append(p)\n    for p in reversed(pts):\n        while len(tren) >= 2 and huong(tren[-2], tren[-1], p) <= 0:\n            tren.pop()\n        tren.append(p)\n    return duoi[:-1] + tren[:-1]\n\ndef trong_bao(h, p):\n    if len(h) == 1:\n        return p == h[0]\n    if len(h) == 2:\n        return tren_doan(h[0], h[1], p)\n    return all(huong(h[i - 1], h[i], p) >= 0 for i in range(len(h)))\n\ndef hai_bao_giao_nhau(a, b):\n    ha = bao_loi_gon(a)\n    hb = bao_loi_gon(b)\n    if len(ha) == 1:\n        return trong_bao(hb, ha[0])\n    if len(hb) == 1:\n        return trong_bao(ha, hb[0])\n    for i in range(len(ha)):\n        for j in range(len(hb)):\n            if giao_doan(ha[i - 1], ha[i], hb[j - 1], hb[j]):\n                return True\n    return trong_bao(hb, ha[0]) or trong_bao(ha, hb[0])',
        hints: [
          'Viết riêng hàm trong_bao(h, p) xử lí đủ 3 kích thước: 1 điểm, 2 điểm (đoạn thẳng), và từ 3 đỉnh trở lên (đa giác lồi CCW).',
          'Đừng quên kiểm tra cả hai chiều ha[0] nằm trong hb và hb[0] nằm trong ha khi không có cặp cạnh nào cắt nhau.',
        ],
      },
    ),
    prog(
      'b19-55',
      'Quét đường thẳng tính chu vi',
      'Chu vi phần hợp nhiều hình chữ nhật',
      'Cho danh sách ds gồm tối đa 200 hình chữ nhật song song hai trục, mỗi hình là bộ (x1, y1, x2, y2) với x1 < x2 và y1 < y2 (tọa độ nguyên). Viết hàm chu_vi_hop_hcn(ds) trả về tổng chu vi phần biên của hợp tất cả các hình chữ nhật (bằng 0 nếu ds rỗng).',
      'Quét đường thẳng theo trục x để tính tổng độ dài các cạnh đứng và theo trục y cho các cạnh ngang. Tại mỗi sự kiện (cạnh mở +1 xử lí trước cạnh đóng -1 cùng tọa độ), cộng |độ dài mới - độ dài cũ|.',
      {
        fn: [
          ['chu_vi_hop_hcn([(0, 0, 4, 3), (2, 1, 6, 5)])', '22'],
          ['chu_vi_hop_hcn([(0, 0, 2, 2), (2, 0, 4, 2)])', '12'],
          ['chu_vi_hop_hcn([(0, 0, 2, 2), (2, 2, 4, 4)])', '16', 'Hai hình vuông chỉ chạm góc vẫn giữ nguyên tổng chu vi.'],
          ['chu_vi_hop_hcn([])', '0', 'Danh sách rỗng.'],
        ],
        large: [
          ['chu_vi_hop_hcn([(i * 13 % 1000, i * 29 % 1000, i * 13 % 1000 + i % 70 + 10, i * 29 % 1000 + i % 80 + 10) for i in range(200)])', '19270', '200 hình chữ nhật.'],
        ],
        sol: 'def quet_chieu(canh):\n    canh.sort(key=lambda e: (e[0], -e[1]))\n    ys = sorted({v for _, _, y1, y2 in canh for v in (y1, y2)})\n    pos = {y: i for i, y in enumerate(ys)}\n    cov = [0] * (len(ys) - 1)\n    dai = 0\n    cv = 0\n    for _, d, y1, y2 in canh:\n        cu = dai\n        l, r = pos[y1], pos[y2]\n        for i in range(l, r):\n            if d == 1:\n                if cov[i] == 0:\n                    dai += ys[i + 1] - ys[i]\n                cov[i] += 1\n            else:\n                cov[i] -= 1\n                if cov[i] == 0:\n                    dai -= ys[i + 1] - ys[i]\n        cv += abs(dai - cu)\n    return cv\n\ndef chu_vi_hop_hcn(ds):\n    if not ds:\n        return 0\n    doc = []\n    ngang = []\n    for x1, y1, x2, y2 in ds:\n        doc.append((x1, 1, y1, y2))\n        doc.append((x2, -1, y1, y2))\n        ngang.append((y1, 1, x1, x2))\n        ngang.append((y2, -1, x1, x2))\n    return quet_chieu(doc) + quet_chieu(ngang)',
        hints: [
          'Khi sắp xếp sự kiện tại cùng một tọa độ, cạnh mở (+1) phải đứng trước cạnh đóng (-1) để hai hình chạm cạnh không bị tính nhầm phần cạnh chung.',
          'Nén tọa độ theo trục vuông góc rồi theo dõi mảng đếm số lớp phủ cov trên từng khoảng sơ cấp.',
        ],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b19-56',
      'Thuật toán đường quét',
      'Trong thuật toán đếm giao điểm giữa các đoạn thẳng ngang và dọc bằng đường quét từ trái sang phải, khi có nhiều sự kiện cùng hoành độ x, thứ tự xử lí nào đảm bảo tính đúng cả giao điểm nằm ở đầu mút?',
      [
        'Mở đoạn ngang (+1), sau đó truy vấn đoạn dọc, cuối cùng đóng đoạn ngang (-1)',
        'Đóng đoạn ngang (-1), sau đó truy vấn đoạn dọc, cuối cùng mở đoạn ngang (+1)',
        'Truy vấn đoạn dọc trước, rồi mới mở và đóng đoạn ngang',
        'Thứ tự không ảnh hưởng vì mọi sự kiện cùng hoành độ đều được duyệt',
      ],
      'Khi đoạn dọc nằm đúng ở x1 hoặc x2 của đoạn ngang, phải mở (+1) trước khi truy vấn và chỉ đóng (-1) sau khi truy vấn xong thì đầu mút mới được tính là giao điểm.',
    ),
    prog(
      'b19-57',
      'Cây phân đoạn và đường quét',
      'Cửa sổ chứa nhiều điểm nhất',
      'Cho danh sách ds gồm tối đa 2500 điểm nguyên (x, y) (có thể trùng nhau) và hai số nguyên không âm w, h. Viết hàm max_trong_hcn(ds, w, h) trả về số lượng điểm tối đa có thể nằm trong (tính cả biên) một hình chữ nhật song song trục có chiều rộng w và chiều cao h.',
      'Mỗi điểm (x, y) đóng góp +1 cho góc dưới trái (x0, y0) thỏa x - w <= x0 <= x và y - h <= y0 <= y. Sắp theo x, dùng hai con trỏ kết hợp cây phân đoạn lười (lazy segment tree) trên trục y đã nén để tìm giá trị lớn nhất.',
      {
        fn: [
          ['max_trong_hcn([(0, 0), (2, 1), (2, 2), (5, 5), (6, 5)], 2, 2)', '3'],
          ['max_trong_hcn([(1, 1), (1, 1), (3, 3)], 0, 0)', '2'],
          ['max_trong_hcn([], 5, 5)', '0', 'Không có điểm nào.'],
          ['max_trong_hcn([(-4, -3), (-2, -1), (0, 0), (2, 2)], 2, 2)', '2', 'Tọa độ âm và dương.'],
        ],
        large: [
          ['max_trong_hcn([(i * 7919 % 10000, i * 104729 % 10000) for i in range(2500)], 1500, 1500)', '63', '2500 điểm với cửa sổ 1500x1500.'],
        ],
        sol: 'from bisect import bisect_left\n\ndef max_trong_hcn(ds, w, h):\n    if not ds:\n        return 0\n    pts = sorted(ds)\n    ys = sorted({y for _, y in pts})\n    m = len(ys)\n    size = 1\n    while size < m:\n        size *= 2\n    mx = [0] * (2 * size)\n    lz = [0] * (2 * size)\n\n    def apply(i, val):\n        mx[i] += val\n        if i < size:\n            lz[i] += val\n\n    def pull(i):\n        while i > 1:\n            i >>= 1\n            a, b = mx[i << 1], mx[i << 1 | 1]\n            mx[i] = (a if a > b else b) + lz[i]\n\n    def update(l, r, val):\n        l0 = l + size\n        r0 = r + size\n        li, ri = l0, r0\n        while li <= ri:\n            if li & 1:\n                apply(li, val)\n                li += 1\n            if not (ri & 1):\n                apply(ri, val)\n                ri -= 1\n            li >>= 1\n            ri >>= 1\n        pull(l0)\n        pull(r0)\n\n    ranges = [(bisect_left(ys, y - h), bisect_left(ys, y)) for _, y in pts]\n    ans = 0\n    left = 0\n    for i, (x, _) in enumerate(pts):\n        lo, hi = ranges[i]\n        update(lo, hi, 1)\n        while x - pts[left][0] > w:\n            ll, lh = ranges[left]\n            update(ll, lh, -1)\n            left += 1\n        if mx[1] > ans:\n            ans = mx[1]\n    return ans',
        hints: [
          'Dịch bài toán về góc dưới trái (x0, y0): một điểm được bao phủ khi x - w <= x0 <= x và y - h <= y0 <= y.',
          'Nén tập tung độ ys; khi trượt cửa sổ theo x, cập nhật +1 / -1 lên đoạn [bisect_left(ys, y - h), bisect_left(ys, y)] rồi đọc giá trị lớn nhất ở gốc cây phân đoạn.',
        ],
      },
    ),
    prog(
      'b19-58',
      'Đường quét và cây Fenwick',
      'Giao điểm đoạn ngang và đoạn dọc',
      'Cho danh sách ngang gồm các đoạn nằm ngang dạng (y, x1, x2) (x1 <= x2, đôi một không chồng nhau) và danh sách doc gồm các đoạn thẳng đứng dạng (x, y1, y2) (y1 <= y2, đôi một không chồng nhau), mỗi danh sách tối đa 4000 đoạn nguyên. Viết hàm dem_giao_truc(ngang, doc) trả về tổng số giao điểm giữa các đoạn ngang và đoạn dọc (tính cả đầu mút).',
      'Nén tung độ của các đoạn ngang và dùng đường quét theo x kết hợp cây Fenwick (BIT): thứ tự sự kiện cùng x là mở đoạn ngang (0), truy vấn đoạn dọc (1), đóng đoạn ngang (2).',
      {
        fn: [
          ['dem_giao_truc([(2, 0, 5), (4, 1, 6)], [(3, 0, 5), (5, 2, 3)])', '3'],
          ['dem_giao_truc([(0, 0, 2)], [(2, 0, 4), (3, -1, 1)])', '1'],
          ['dem_giao_truc([], [(0, 0, 5)])', '0', 'Không có đoạn ngang nào.'],
        ],
        large: [
          [
            'dem_giao_truc([(i * 3, i * 7 % 2000, i * 7 % 2000 + i % 800 + 50) for i in range(4000)], [(i * 3 + 1, i * 11 % 2000, i * 11 % 2000 + i % 700 + 50) for i in range(4000)])',
            '22625',
            '4000 đoạn ngang và 4000 đoạn dọc.',
          ],
        ],
        sol: 'from bisect import bisect_left, bisect_right\n\ndef dem_giao_truc(ngang, doc):\n    if not ngang or not doc:\n        return 0\n    ys = sorted({y for y, _, _ in ngang})\n    m = len(ys)\n    bit = [0] * (m + 1)\n\n    def add(i, v):\n        while i <= m:\n            bit[i] += v\n            i += i & -i\n\n    def query(i):\n        s = 0\n        while i > 0:\n            s += bit[i]\n            i -= i & -i\n        return s\n\n    su_kien = []\n    for y, x1, x2 in ngang:\n        su_kien.append((x1, 0, y, 0))\n        su_kien.append((x2, 2, y, 0))\n    for x, y1, y2 in doc:\n        su_kien.append((x, 1, y1, y2))\n    su_kien.sort()\n    ans = 0\n    for _, loai, a, b in su_kien:\n        if loai == 0:\n            add(bisect_left(ys, a) + 1, 1)\n        elif loai == 2:\n            add(bisect_left(ys, a) + 1, -1)\n        else:\n            lo = bisect_left(ys, a) + 1\n            hi = bisect_right(ys, b)\n            if lo <= hi:\n                ans += query(hi) - query(lo - 1)\n    return ans',
        hints: [
          'Mã hóa loại sự kiện bằng 0 (mở), 1 (truy vấn), 2 (đóng) để sort tự động đúng thứ tự tại cùng hoành độ x.',
          'Với truy vấn [y1, y2], tìm lo = bisect_left(ys, y1) + 1 và hi = bisect_right(ys, y2) rồi cộng query(hi) - query(lo - 1) khi lo <= hi.',
        ],
      },
    ),
    prog(
      'b19-59',
      'Cắt đa giác lồi chính xác',
      'Diện tích phần giao hai đa giác lồi',
      'Cho hai đa giác lồi p và q có các đỉnh nguyên liệt kê ngược chiều kim đồng hồ (tối đa 30 đỉnh mỗi đa giác). Viết hàm giao_da_giac_loi(p, q) trả về phân số tối giản (tu, mau) biểu diễn DIỆN TÍCH phần giao nhau của p và q (với mau > 0; trả về (0, 1) nếu hai đa giác rời nhau hoặc chỉ chạm điểm/cạnh).',
      'Dùng thuật toán Sutherland-Hodgman với kiểu fractions.Fraction để cắt dần đa giác p theo từng nửa mặt phẳng trái của các cạnh q, sau đó tính nửa diện tích tuyệt đối bằng công thức dây giày.',
      {
        fn: [
          ['giao_da_giac_loi([(0, 0), (4, 0), (4, 4), (0, 4)], [(2, 2), (6, 2), (6, 6), (2, 6)])', '(4, 1)'],
          ['giao_da_giac_loi([(0, 0), (3, 0), (0, 3)], [(1, 1), (4, 1), (1, 4)])', '(1, 2)'],
          ['giao_da_giac_loi([(0, 0), (2, 0), (2, 2), (0, 2)], [(2, 0), (4, 0), (4, 2), (2, 2)])', '(0, 1)', 'Chỉ chạm nhau trên một cạnh nên diện tích giao là 0.'],
        ],
        large: [
          [
            'giao_da_giac_loi([(round(1000 * __import__("math").cos(2 * 3.141592653589793 * i / 30)), round(1000 * __import__("math").sin(2 * 3.141592653589793 * i / 30))) for i in range(30)], [(500 + round(1000 * __import__("math").cos(2 * 3.141592653589793 * i / 30 + 0.1)), 200 + round(1000 * __import__("math").sin(2 * 3.141592653589793 * i / 30 + 0.1))) for i in range(30)])',
            '(2102566152772, 1020955)',
            'Hai đa giác lồi 30 đỉnh cắt nhau.',
          ],
        ],
        sol: 'from fractions import Fraction\n\ndef giao_da_giac_loi(p, q):\n    def cross_f(a, b, c):\n        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])\n\n    def cut(poly, a, b):\n        if not poly:\n            return []\n        res = []\n        for i in range(len(poly)):\n            s = poly[i - 1]\n            e = poly[i]\n            cs = cross_f(a, b, s)\n            ce = cross_f(a, b, e)\n            in_s = cs >= 0\n            in_e = ce >= 0\n            if in_s and in_e:\n                res.append(e)\n            elif in_s and not in_e:\n                t = cs / (cs - ce)\n                res.append((s[0] + t * (e[0] - s[0]), s[1] + t * (e[1] - s[1])))\n            elif not in_s and in_e:\n                t = cs / (cs - ce)\n                res.append((s[0] + t * (e[0] - s[0]), s[1] + t * (e[1] - s[1])))\n                res.append(e)\n        return res\n\n    poly = [(Fraction(x), Fraction(y)) for x, y in p]\n    clip = [(Fraction(x), Fraction(y)) for x, y in q]\n    for i in range(len(clip)):\n        poly = cut(poly, clip[i - 1], clip[i])\n        if len(poly) < 3:\n            return (0, 1)\n    s2 = Fraction(0)\n    for i in range(len(poly)):\n        x1, y1 = poly[i - 1]\n        x2, y2 = poly[i]\n        s2 += x1 * y2 - x2 * y1\n    area = abs(s2) / 2\n    return (area.numerator, area.denominator)',
        hints: [
          'Chuyển toàn bộ tọa độ sang fractions.Fraction để phép tính giao điểm và diện tích không có sai số số thực.',
          'Với mỗi cạnh s -> e đi qua đường cắt a -> b, tham số giao điểm là t = cs / (cs - ce), trong đó cs = cross(a, b, s) và ce = cross(a, b, e).',
        ],
      },
    ),
    prog(
      'b19-60',
      'Xoay hệ trục và cây Fenwick',
      'Cặp điểm có khoảng cách Manhattan gần',
      'Cho danh sách ds gồm tối đa 5000 điểm nguyên (x, y) (có thể trùng nhau) và số nguyên k. Viết hàm cap_manhattan_khong_qua(ds, k) trả về số cặp điểm (i, j) với i < j có khoảng cách Manhattan |xi - xj| + |yi - yj| <= k.',
      'Đổi tọa độ (x, y) -> (u, v) = (x + y, x - y). Khi đó |xi - xj| + |yi - yj| <= k tương đương max(|ui - uj|, |vi - vj|) <= k. Sắp xếp theo u, trượt hai con trỏ và đếm các điểm có v thuộc [v - k, v + k] bằng cây Fenwick.',
      {
        fn: [
          ['cap_manhattan_khong_qua([(0, 0), (1, 2), (3, 0), (4, 4)], 3)', '2'],
          ['cap_manhattan_khong_qua([(0, 0), (0, 0), (1, 0)], 1)', '3'],
          ['cap_manhattan_khong_qua([(0, 0), (10, 10)], 5)', '0', 'Không có cặp nào đủ gần.'],
          ['cap_manhattan_khong_qua([(1, 1), (1, 1)], -1)', '0', 'Ngưỡng k âm luôn trả về 0.'],
        ],
        large: [
          ['cap_manhattan_khong_qua([(i * 7919 % 10007, i * 104729 % 10007) for i in range(5000)], 800)', '149389', '5000 điểm với k = 800.'],
        ],
        sol: 'from bisect import bisect_left, bisect_right\n\ndef cap_manhattan_khong_qua(ds, k):\n    if len(ds) < 2 or k < 0:\n        return 0\n    pts = sorted((x + y, x - y) for x, y in ds)\n    vs = sorted({v for _, v in pts})\n    m = len(vs)\n    bit = [0] * (m + 1)\n\n    def add(i, val):\n        while i <= m:\n            bit[i] += val\n            i += i & -i\n\n    def query(i):\n        s = 0\n        while i > 0:\n            s += bit[i]\n            i -= i & -i\n        return s\n\n    ans = 0\n    left = 0\n    for u, v in pts:\n        while u - pts[left][0] > k:\n            add(bisect_left(vs, pts[left][1]) + 1, -1)\n            left += 1\n        lo = bisect_left(vs, v - k) + 1\n        hi = bisect_right(vs, v + k)\n        if lo <= hi:\n            ans += query(hi) - query(lo - 1)\n        add(bisect_left(vs, v) + 1, 1)\n    return ans',
        hints: [
          'Dùng phép biến đổi (u, v) = (x + y, x - y) để chuyển điều kiện Manhattan thành điều kiện độc lập trên u và v.',
          'Với mỗi điểm hiện tại (u, v), bỏ các điểm bên trái có u - u_left > k khỏi BIT, truy vấn đoạn [v - k, v + k], rồi mới thêm v vào BIT.',
        ],
      },
    ),
  ]),
];
