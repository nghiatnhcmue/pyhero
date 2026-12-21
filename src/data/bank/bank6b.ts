import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';

export const bank6b: Exercise[] = [
  ...level<Exercise>(1, [
    quiz(
      'b6-31',
      'Chỉ số âm',
      'Với danh sách a = [10, 20, 30, 40, 50], biểu thức nào lấy ra phần tử 40?',
      ['a[-2]', 'a[-1]', 'a[4]', 'a[-4]'],
      'Chỉ số âm đếm ngược từ cuối: a[-1] là 50, a[-2] là 40, a[-4] là 20. Còn a[4] là phần tử cuối (50).',
      'a = [10, 20, 30, 40, 50]',
    ),
    prog(
      'b6-32',
      'Hoán đổi phần tử',
      'Đổi chỗ đầu và cuối',
      'Đọc một dòng gồm các số nguyên cách nhau dấu cách (ít nhất một số). Đổi chỗ phần tử đầu tiên và phần tử cuối cùng rồi in danh sách trên một dòng, cách nhau dấu cách.',
      'Dùng phép gán đồng thời a[0], a[-1] = a[-1], a[0] để đổi chỗ hai phần tử mà không cần biến tạm.',
      {
        io: [
          ['10 20 30 40', '40 20 30 10'],
          ['1 2', '2 1'],
          ['5', '5', 'Danh sách chỉ có một phần tử.'],
          ['-3 7 0 9', '9 7 0 -3', 'Có số âm và số 0.'],
        ],
        start: 'a = list(map(int, input().split()))\n# Đổi chỗ phần tử đầu và phần tử cuối\nprint(*a)\n',
        sol: 'a = list(map(int, input().split()))\na[0], a[-1] = a[-1], a[0]\nprint(*a)',
        hints: [
          'Chỉ số đầu là 0, chỉ số cuối là -1.',
          'Gán đồng thời: a[0], a[-1] = a[-1], a[0].',
        ],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b6-33',
      'append() với danh sách con',
      'Phương thức append() thêm cả đối tượng vào cuối như một phần tử duy nhất. Kết quả in ra là gì?',
      'a = [1, 2]\nb = [3, 4]\na.append(b)\nprint(len(a))',
      ['3', '4', '2', 'Lỗi TypeError'],
      'a.append(b) đưa cả danh sách [3, 4] vào làm một phần tử nên a thành [1, 2, [3, 4]], độ dài là 3. Muốn nối từng phần tử hãy dùng extend().',
    ),
    fill(
      'b6-34',
      'Đánh số với enumerate()',
      'Điền hàm dựng sẵn để duyệt kèm số thứ tự bắt đầu từ 1:',
      'ds = ["Cam", "Táo", "Lê"]\nfor i, ten in {{0}}(ds, start=1):\n    print(i, ten)',
      ['enumerate', 'range', 'zip', 'len'],
      'enumerate(ds, start=1) lần lượt tạo các cặp (1, "Cam"), (2, "Táo"), (3, "Lê").',
    ),
    prog(
      'b6-35',
      'Chia danh sách theo cụm',
      'Chia nhóm kích thước k',
      'Viết hàm chia_nhom(a, k) nhận danh sách a và số nguyên dương k. Trả về danh sách mới gồm các danh sách con liên tiếp độ dài k (nhóm cuối có thể ít hơn k phần tử). Không làm thay đổi danh sách a.',
      'Duyệt chỉ số bắt đầu i bằng range(0, len(a), k) và cắt lát a[i:i + k].',
      {
        fn: [
          ['chia_nhom([1, 2, 3, 4, 5], 2)', '[[1, 2], [3, 4], [5]]'],
          ['chia_nhom([1, 2, 3, 4], 2)', '[[1, 2], [3, 4]]'],
          ['chia_nhom([], 3)', '[]', 'Danh sách rỗng.'],
          ['chia_nhom([7, 8], 5)', '[[7, 8]]', 'Kích thước nhóm lớn hơn độ dài danh sách.'],
          ['(lambda g: (chia_nhom(g, 2), g))([1, 2, 3])', '([[1, 2], [3]], [1, 2, 3])', 'Phải giữ nguyên danh sách gốc.'],
        ],
        sol: 'def chia_nhom(a, k):\n    kq = []\n    for i in range(0, len(a), k):\n        kq.append(a[i:i + k])\n    return kq',
        hints: [
          'range(0, len(a), k) sinh ra vị trí bắt đầu của từng nhóm.',
          'Phép cắt lát a[i:i + k] tự động dừng ở cuối danh sách nên không bao giờ bị lỗi chỉ số.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-36',
      'Phân loại phần tử',
      'Chẵn đứng trước lẻ',
      'Đọc một dòng gồm các số nguyên. In tất cả các số chẵn trước rồi đến các số lẻ trên một dòng, cách nhau dấu cách, giữ nguyên thứ tự ban đầu trong mỗi nhóm.',
      'Tạo hai danh sách chan và le, duyệt một lượt để phân loại rồi nối chan + le.',
      {
        io: [
          ['3 2 5 4 8 1', '2 4 8 3 5 1'],
          ['2 4 6', '2 4 6'],
          ['-3 0 -2 7', '0 -2 -3 7', 'Số 0 và số âm chẵn vẫn là số chẵn.'],
          ['9 7 5', '9 7 5', 'Không có số chẵn nào.'],
        ],
        sol: 'a = list(map(int, input().split()))\nchan = []\nle = []\nfor x in a:\n    if x % 2 == 0:\n        chan.append(x)\n    else:\n        le.append(x)\nprint(*(chan + le))',
        hints: [
          'Trong Python, x % 2 == 0 đúng với mọi số chẵn kể cả 0 và số âm chẵn.',
          'Ghép hai nhóm bằng chan + le rồi in với print(*(chan + le)).',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-37',
      'Đan xen hai danh sách',
      'Ghép xen kẽ hai hàng',
      'Viết hàm dan_xen(a, b) nhận hai danh sách a và b. Trả về danh sách mới lấy xen kẽ [a[0], b[0], a[1], b[1], ...]. Khi một danh sách hết thì nối phần còn lại của danh sách kia. Không làm thay đổi a và b.',
      'Lặp theo chỉ số i từ 0 đến min(len(a), len(b)) - 1 để thêm lần lượt a[i], b[i], sau đó nối thêm a[m:] + b[m:].',
      {
        fn: [
          ['dan_xen([1, 3, 5], [2, 4, 6])', '[1, 2, 3, 4, 5, 6]'],
          ['dan_xen([1, 2, 3, 4], [9, 8])', '[1, 9, 2, 8, 3, 4]'],
          ['dan_xen([], [5, 6])', '[5, 6]', 'Danh sách đầu rỗng.'],
          ['dan_xen([7], [1, 2, 3])', '[7, 1, 2, 3]', 'Danh sách thứ hai dài hơn.'],
          ['(lambda g1, g2: (dan_xen(g1, g2), g1, g2))([1, 2], [3])', '([1, 3, 2], [1, 2], [3])', 'Không được sửa hai danh sách gốc.'],
        ],
        sol: 'def dan_xen(a, b):\n    kq = []\n    m = min(len(a), len(b))\n    for i in range(m):\n        kq.append(a[i])\n        kq.append(b[i])\n    return kq + a[m:] + b[m:]',
        hints: [
          'Tính m = min(len(a), len(b)) để vòng lặp không bao giờ vượt chỉ số.',
          'Sau vòng lặp, một trong hai lát a[m:] và b[m:] rỗng nên nối cả hai vào kq là đủ.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-38',
      'Sắp xếp lại có điều kiện',
      'Dồn số 0 về cuối',
      'Đọc một dòng gồm các số nguyên. Đưa toàn bộ các số 0 về cuối danh sách, giữ nguyên thứ tự tương đối của các số khác 0. In kết quả trên một dòng cách nhau dấu cách.',
      'Gom các số khác 0 vào danh sách mới, đếm số lượng số 0 rồi nối [0] * dem vào cuối.',
      {
        io: [
          ['0 1 0 3 12', '1 3 12 0 0'],
          ['0 0 0', '0 0 0', 'Toàn số 0.'],
          ['4 -2 7', '4 -2 7', 'Không có số 0 nào.'],
          ['5 0 0 -1 2 0', '5 -1 2 0 0 0', 'Có số âm và nhiều số 0 liền nhau.'],
        ],
        sol: 'a = list(map(int, input().split()))\nkhac_khong = []\ndem_khong = 0\nfor x in a:\n    if x != 0:\n        khac_khong.append(x)\n    else:\n        dem_khong += 1\nprint(*(khac_khong + [0] * dem_khong))',
        hints: [
          'Đếm xem có bao nhiêu số 0 (hoặc tính len(a) - len(khac_khong)).',
          'Biểu thức [0] * dem_khong tạo nhanh danh sách gồm dem_khong số 0.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-39',
      'Dãy sai phân',
      'Mức chênh lệch liên tiếp',
      'Đọc một dòng gồm các số nguyên (ít nhất 2 số). In ra mức thay đổi a[i] - a[i - 1] giữa mỗi số và số đứng ngay trước nó trên một dòng, cách nhau dấu cách.',
      'Duyệt chỉ số i từ 1 đến len(a) - 1 rồi đưa a[i] - a[i - 1] vào danh sách kết quả.',
      {
        io: [
          ['10 13 11 18', '3 -2 7'],
          ['5 5 5', '0 0', 'Các phần tử bằng nhau.'],
          ['-4 2', '6', 'Chỉ có đúng hai số.'],
          ['9 6 2 10', '-3 -4 8', 'Có cả hiệu âm và dương.'],
        ],
        sol: 'a = list(map(int, input().split()))\nhieu = []\nfor i in range(1, len(a)):\n    hieu.append(a[i] - a[i - 1])\nprint(*hieu)',
        hints: [
          'Dãy có n số thì có n - 1 hiệu liên tiếp.',
          'Bắt đầu từ i = 1 để a[i - 1] luôn hợp lệ.',
        ],
        mustUse: ['for'],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b6-40',
      'Bẫy nhân bản danh sách con',
      'Cần đổi duy nhất một ô ở hàng 0 cột 1 thành 5, nhưng cả hai hàng đều bị đổi. Sửa dòng 1:',
      'bang = [[0] * 3] * 2\nbang[0][1] = 5\nprint(bang)',
      1,
      [
        'Không có thông báo lỗi, nhưng in ra [[0, 5, 0], [0, 5, 0]] thay vì [[0, 5, 0], [0, 0, 0]]',
        'Phép nhân * 2 sao chép cùng một tham chiếu danh sách con nên hai hàng thực chất là một.',
      ],
      [
        'bang = [[0] * 3 for _ in range(2)]',
        'bang = [[0] * 2] * 3',
        'bang = [0] * 6',
        'bang = [[0, 0] * 3]',
      ],
      '[[0, 5, 0], [0, 0, 0]]',
      'Dùng list comprehension [[0] * 3 for _ in range(2)] để mỗi hàng là một danh sách độc lập.',
    ),
    order(
      'b6-41',
      'Trải phẳng một cấp',
      'Đề cho sẵn ds = [[1, 2], [3], [4, 5]]. Sắp xếp và thụt lề để tạo danh sách phẳng kq:',
      'kq = []\nfor nhom in ds:\n    for x in nhom:\n        kq.append(x)\nprint(kq)',
      '[1, 2, 3, 4, 5]',
      'Vòng ngoài duyệt từng danh sách con nhom, vòng trong duyệt từng phần tử x của nhom để thêm vào kq.',
      { verify: { before: 'ds = [[1, 2], [3], [4, 5]]' } },
    ),
    prog(
      'b6-42',
      'Đảo ngược một đoạn',
      'Đảo đoạn con [l, r]',
      'Viết hàm dao_doan(a, l, r) trả về danh sách mới thu được bằng cách đảo ngược đoạn phần tử từ vị trí l đến r (đếm từ 1, bao gồm cả l và r, biết 1 <= l <= r <= len(a)). Không làm thay đổi a. Danh sách có thể dài 100000 số.',
      'Ghép ba lát cắt: phần trước đoạn a[:l - 1], đoạn cần đảo a[l - 1:r][::-1] và phần sau đoạn a[r:].',
      {
        fn: [
          ['dao_doan([1, 2, 3, 4, 5], 2, 4)', '[1, 4, 3, 2, 5]'],
          ['dao_doan([10, 20, 30], 1, 3)', '[30, 20, 10]'],
          ['dao_doan([7, 8, 9], 2, 2)', '[7, 8, 9]', 'Đoạn chỉ có một phần tử.'],
          ['(lambda g: (dao_doan(g, 2, 4), g))([1, 2, 3, 4, 5])', '([1, 4, 3, 2, 5], [1, 2, 3, 4, 5])', 'Phải giữ nguyên danh sách gốc.'],
        ],
        large: [
          ['sum(i * v for i, v in enumerate(dao_doan(list(range(100000)), 10000, 90000)))', '247991799990000', 'Đảo đoạn rất dài trong 100000 phần tử.'],
        ],
        sol: 'def dao_doan(a, l, r):\n    return a[:l - 1] + a[l - 1:r][::-1] + a[r:]',
        hints: [
          'Chuyển sang chỉ số từ 0: đoạn [l, r] tương ứng lát cắt a[l - 1:r].',
          'Đảo ngược lát cắt bằng [::-1] rồi nối với phần đầu a[:l - 1] và phần cuối a[r:].',
        ],
      },
    ),
    prog(
      'b6-43',
      'Loại bỏ trùng liền kề',
      'Gộp phần tử trùng kề nhau',
      'Viết hàm gop_ke_nhau(a) trả về danh sách mới sau khi gộp mỗi nhóm phần tử bằng nhau đứng liền kề thành đúng một phần tử (giữ nguyên thứ tự các nhóm). Danh sách có thể dài 100000 phần tử.',
      'Duyệt từ trái sang phải, chỉ thêm x vào kq khi kq rỗng hoặc x khác phần tử cuối kq[-1].',
      {
        fn: [
          ['gop_ke_nhau([1, 1, 2, 2, 2, 3, 1, 1])', '[1, 2, 3, 1]'],
          ['gop_ke_nhau([5, 5, 5])', '[5]'],
          ['gop_ke_nhau([])', '[]', 'Danh sách rỗng.'],
          ['gop_ke_nhau([4, 3, 2, 1])', '[4, 3, 2, 1]', 'Không có phần tử nào trùng kề nhau.'],
        ],
        large: [
          ['len(gop_ke_nhau([i // 3 % 5 for i in range(100000)]))', '33334', 'Danh sách dài 100000 phần tử.'],
        ],
        sol: 'def gop_ke_nhau(a):\n    kq = []\n    for x in a:\n        if not kq or x != kq[-1]:\n            kq.append(x)\n    return kq',
        hints: [
          'Không giống loại trùng toàn bộ: số 1 xuất hiện lại ở cuối vẫn phải giữ lại.',
          'So sánh x với kq[-1] (kiểm tra kq rỗng trước bằng not kq).',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-44',
      'So sánh hai phía',
      'Đếm đỉnh cục đại',
      'Viết hàm dem_dinh(a) đếm số vị trí đỉnh cục đại trong danh sách số nguyên a. Vị trí i được gọi là đỉnh cục đại nếu nằm giữa hai phần tử khác và lớn hơn hẳn cả phần tử ngay trước lẫn ngay sau (a[i] > a[i - 1] và a[i] > a[i + 1]). Danh sách có thể dài 100000 số.',
      'Hai đầu mút không thể là đỉnh, nên chỉ duyệt i từ 1 đến len(a) - 2.',
      {
        fn: [
          ['dem_dinh([1, 3, 2, 5, 4])', '2'],
          ['dem_dinh([1, 2, 3, 4])', '0'],
          ['dem_dinh([5, 5, 5])', '0', 'Bằng hai bên không tính là đỉnh.'],
          ['dem_dinh([4, 1])', '0', 'Ít hơn 3 phần tử nên không có đỉnh nào.'],
        ],
        large: [
          ['dem_dinh([i * 37 % 11 for i in range(100000)])', '36363', 'Danh sách 100000 số.'],
        ],
        sol: 'def dem_dinh(a):\n    dem = 0\n    for i in range(1, len(a) - 1):\n        if a[i] > a[i - 1] and a[i] > a[i + 1]:\n            dem += 1\n    return dem',
        hints: [
          'range(1, len(a) - 1) tự động trả về rỗng khi len(a) < 3.',
          'Kiểm tra đồng thời a[i] > a[i - 1] and a[i] > a[i + 1].',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-45',
      'Duyệt ngược giữ kỷ lục',
      'Phần tử dẫn đầu',
      'Một phần tử gọi là dẫn đầu nếu nó lớn hơn hẳn mọi phần tử đứng bên phải nó (phần tử cuối cùng luôn dẫn đầu). Viết hàm dan_dau(a) trả về danh sách các phần tử dẫn đầu theo thứ tự từ trái sang phải. Danh sách có thể dài 100000 số.',
      'Duyệt từ phải sang trái và giữ kỷ lục lớn nhất đã gặp. Mỗi khi gặp phần tử vượt kỷ lục thì lưu lại và cập nhật kỷ lục; cuối cùng đảo ngược kết quả.',
      {
        fn: [
          ['dan_dau([16, 17, 4, 3, 5, 2])', '[17, 5, 2]'],
          ['dan_dau([5, 4, 3, 2, 1])', '[5, 4, 3, 2, 1]'],
          ['dan_dau([])', '[]', 'Danh sách rỗng.'],
          ['dan_dau([3, 3, 3])', '[3]', 'Phải lớn hơn hẳn nên hai số 3 đầu không được tính.'],
        ],
        large: [
          ['len(dan_dau([100000 - i if i % 2 == 0 else i % 7 for i in range(100000)]))', '49999', 'Danh sách dài 100000 phần tử.'],
        ],
        sol: 'def dan_dau(a):\n    if not a:\n        return []\n    kq = [a[-1]]\n    lon = a[-1]\n    for i in range(len(a) - 2, -1, -1):\n        if a[i] > lon:\n            lon = a[i]\n            kq.append(a[i])\n    kq.reverse()\n    return kq',
        hints: [
          'Nếu so sánh từng cặp thì quá chậm. Hãy duyệt ngược từ len(a) - 2 về 0.',
          'Kết quả thu được đang xếp từ phải sang trái, gọi kq.reverse() trước khi trả về.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-46',
      'Duyệt hai giai đoạn',
      'Kiểm tra dãy dạng núi',
      'Đọc một dòng gồm các số nguyên. In Có nếu dãy có dạng một ngọn núi: gồm ít nhất 3 số, tăng ngặt lên một đỉnh duy nhất (đỉnh không nằm ở đầu hay cuối dãy) rồi giảm ngặt xuống đến hết dãy. Ngược lại in Không.',
      'Dùng con trỏ i đi lên chừng nào a[i] < a[i + 1]. Kiểm tra đỉnh không ở 0 hay cuối, sau đó đi xuống chừng nào a[i] > a[i + 1] và kiểm tra đã chạm cuối dãy chưa.',
      {
        io: [
          ['1 3 5 4 2', 'Có'],
          ['1 2 3 4', 'Không'],
          ['4 3 2 1', 'Không', 'Chỉ giảm, không có phần đi lên.'],
          ['1 3 3 2', 'Không', 'Có đoạn bằng nhau ở đỉnh.'],
          ['1 4 2 5 1', 'Không', 'Có hai đỉnh khác nhau.'],
          ['7', 'Không', 'Chỉ có một số.'],
        ],
        sol: 'a = list(map(int, input().split()))\nn = len(a)\ni = 0\nwhile i + 1 < n and a[i] < a[i + 1]:\n    i += 1\nif i == 0 or i == n - 1:\n    print("Không")\nelse:\n    while i + 1 < n and a[i] > a[i + 1]:\n        i += 1\n    if i == n - 1:\n        print("Có")\n    else:\n        print("Không")',
        hints: [
          'Nếu sau khi leo lên mà i == 0 hoặc i == n - 1 thì không phải dãy dạng núi.',
          'Sau khi đi xuống hết mức có thể, dãy hợp lệ khi và chỉ khi i == n - 1.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b6-47',
      'Đoạn đồng nhất',
      'Đoạn bằng nhau dài nhất',
      'Viết hàm doan_bang_nhau(a) trả về độ dài của đoạn liên tiếp dài nhất mà mọi phần tử đều bằng nhau (trả về 0 nếu danh sách rỗng). Danh sách có thể dài 100000 phần tử.',
      'Duyệt từ chỉ số 1: nếu a[i] == a[i - 1] thì tăng độ dài hiện tại, ngược lại đặt lại về 1 và luôn cập nhật kỷ lục.',
      {
        fn: [
          ['doan_bang_nhau([2, 2, 1, 1, 1, 3, 3])', '3'],
          ['doan_bang_nhau([4, 5, 6])', '1'],
          ['doan_bang_nhau([])', '0', 'Danh sách rỗng.'],
          ['doan_bang_nhau([7])', '1', 'Chỉ có một phần tử.'],
          ['doan_bang_nhau([9, 1, 1, 1, 1])', '4', 'Đoạn dài nhất nằm ở cuối.'],
        ],
        large: [
          ['doan_bang_nhau([i // 17 % 5 for i in range(100000)])', '17', 'Danh sách dài 100000 phần tử.'],
        ],
        sol: 'def doan_bang_nhau(a):\n    if not a:\n        return 0\n    dai = 1\n    tot = 1\n    for i in range(1, len(a)):\n        if a[i] == a[i - 1]:\n            dai += 1\n        else:\n            dai = 1\n        if dai > tot:\n            tot = dai\n    return tot',
        hints: [
          'Nhớ xử lí riêng danh sách rỗng trước khi khởi tạo dai = tot = 1.',
          'Mỗi bước cập nhật tot nếu dai > tot.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-48',
      'Tổng cộng dồn khi cắt đôi',
      'Chênh lệch nhỏ nhất khi chia đôi',
      'Viết hàm chia_doi_lech(a) nhận danh sách a có ít nhất 2 số nguyên (có thể âm). Tìm cách cắt a thành hai đoạn liên tiếp khác rỗng a[:i] và a[i:] sao cho |tổng trái - tổng phải| nhỏ nhất, rồi trả về độ chênh lệch đó. Danh sách có thể dài 100000 số.',
      'Tính trước tổng cả dãy một lần. Khi duyệt vết cắt i từ 0 đến len(a) - 2, cộng dồn trai += a[i] thì tổng phải chính là tong - trai.',
      {
        fn: [
          ['chia_doi_lech([3, 1, 2, 4, 3])', '1'],
          ['chia_doi_lech([5, 5])', '0'],
          ['chia_doi_lech([-10, 5, -5])', '0', 'Có số âm.'],
          ['chia_doi_lech([10, -20])', '30', 'Chỉ có đúng một cách cắt.'],
        ],
        large: [
          ['chia_doi_lech([i * 13 % 97 - 48 for i in range(100000)])', '21', '100000 số nguyên âm và dương.'],
        ],
        sol: 'def chia_doi_lech(a):\n    tong = sum(a)\n    trai = 0\n    tot = abs(a[0] - (tong - a[0]))\n    for i in range(len(a) - 1):\n        trai += a[i]\n        lech = abs(trai - (tong - trai))\n        if lech < tot:\n            tot = lech\n    return tot',
        hints: [
          'Không gọi sum() bên trong vòng lặp. Giữ biến trai cộng dồn qua từng bước.',
          'Dừng vòng lặp ở len(a) - 1 để đoạn bên phải luôn có ít nhất một phần tử.',
        ],
        mustUse: ['for'],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b6-49',
      'Gán lát cắt đổi độ dài',
      'Gán giá trị vào một lát cắt có thể làm danh sách ngắn đi hoặc dài thêm. Kết quả là gì?',
      'a = [1, 2, 3, 4, 5]\na[1:4] = [9]\na[2:2] = [7, 8]\nprint(a)',
      ['[1, 9, 7, 8, 5]', '[1, 9, 5, 7, 8]', '[1, 7, 8, 9, 5]', '[1, 9, 7, 8, 4, 5]'],
      'a[1:4] = [9] thay các phần tử [2, 3, 4] bằng [9] thành [1, 9, 5]. Sau đó a[2:2] = [7, 8] chèn [7, 8] ngay trước chỉ số 2 (số 5).',
    ),
    prog(
      'b6-50',
      'Tích tiền tố và hậu tố',
      'Tích mọi phần tử trừ chính nó',
      'Viết hàm tich_tru_minh(a) nhận danh sách a gồm ít nhất 2 số nguyên (có thể chứa 0 hoặc số âm). Trả về danh sách mới mà phần tử thứ i bằng tích của tất cả các phần tử trong a trừ a[i]. Không dùng phép chia (/ hoặc //).',
      'Đi lượt xuôi để lưu tích các phần tử bên trái vào kq[i], sau đó đi lượt ngược để nhân thêm tích các phần tử bên phải.',
      {
        fn: [
          ['tich_tru_minh([1, 2, 3, 4])', '[24, 12, 8, 6]'],
          ['tich_tru_minh([-1, 1, 0, -3, 3])', '[0, 0, 9, 0, 0]'],
          ['tich_tru_minh([0, 2, 0, 4])', '[0, 0, 0, 0]', 'Có nhiều số 0.'],
          ['tich_tru_minh([5, -2])', '[-2, 5]', 'Chỉ có hai phần tử.'],
        ],
        large: [
          ['sum((i + 1) * v for i, v in enumerate(tich_tru_minh([1 if i % 3 != 0 else -1 for i in range(50000)])))', '-416675000', '50000 phần tử.'],
        ],
        sol: 'def tich_tru_minh(a):\n    n = len(a)\n    kq = [1] * n\n    trai = 1\n    for i in range(n):\n        kq[i] = trai\n        trai *= a[i]\n    phai = 1\n    for i in range(n - 1, -1, -1):\n        kq[i] *= phai\n        phai *= a[i]\n    return kq',
        hints: [
          'Dùng tích tiền tố (bên trái i) và tích hậu tố (bên phải i) thì không bao giờ cần chia cho 0.',
          'Gán kq[i] = trai trước rồi mới nhân trai *= a[i] để không tính nhầm chính a[i].',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-51',
      'Ngăn xếp đơn điệu bằng list',
      'Nhịp giá cổ phiếu',
      'Cho danh sách giá theo từng ngày a. Với mỗi ngày i, nhịp giá là số ngày liên tiếp tính lùi từ ngày i (kể cả ngày i) có giá nhỏ hơn hoặc bằng a[i]. Viết hàm nhip_gia(a) trả về danh sách nhịp giá của mọi ngày. Danh sách có thể dài 100000 ngày.',
      'Dùng danh sách st như một ngăn xếp lưu chỉ số các ngày có giá giảm ngặt. Khi xét ngày i, loại bỏ mọi ngày ở đỉnh ngăn xếp có giá <= a[i].',
      {
        fn: [
          ['nhip_gia([100, 80, 60, 70, 60, 75, 85])', '[1, 1, 1, 2, 1, 4, 6]'],
          ['nhip_gia([10, 20, 30])', '[1, 2, 3]'],
          ['nhip_gia([30, 20, 10])', '[1, 1, 1]', 'Giá giảm dần.'],
          ['nhip_gia([5, 5, 5])', '[1, 2, 3]', 'Giá bằng nhau vẫn được tính.'],
          ['nhip_gia([])', '[]', 'Danh sách rỗng.'],
        ],
        large: [
          ['sum(nhip_gia([i * 7919 % 10007 for i in range(100000)]))', '941878', '100000 ngày.'],
        ],
        sol: 'def nhip_gia(a):\n    st = []\n    kq = [0] * len(a)\n    for i in range(len(a)):\n        while st and a[st[-1]] <= a[i]:\n            st.pop()\n        kq[i] = i + 1 if not st else i - st[-1]\n        st.append(i)\n    return kq',
        hints: [
          'Mỗi chỉ số chỉ được push vào st một lần và pop ra tối đa một lần nên toàn bộ chỉ mất O(n).',
          'Nếu sau khi pop mà st rỗng thì mọi ngày từ 0 đến i đều <= a[i], nhịp giá là i + 1.',
        ],
        mustUse: ['for', 'while'],
      },
    ),
    prog(
      'b6-52',
      'Công thức xoay vòng',
      'Tổng trọng số xoay vòng lớn nhất',
      'Cho danh sách a khác rỗng gồm n số nguyên (có thể âm). Với mỗi cách xoay vòng b của a, ta tính giá trị 0 * b[0] + 1 * b[1] + ... + (n - 1) * b[n - 1]. Viết hàm xoay_trong_so(a) trả về giá trị lớn nhất trong tất cả n phép xoay vòng. Danh sách có thể dài 100000 số.',
      'Khi xoay phải 1 vị trí, mọi phần tử trừ phần tử cuối đều tăng hệ số thêm 1 (cộng thêm tổng cả dãy), còn phần tử cuối a[n - k] chuyển từ hệ số n - 1 về 0 (trừ đi n * a[n - k]).',
      {
        fn: [
          ['xoay_trong_so([4, 3, 2, 6])', '26'],
          ['xoay_trong_so([10])', '0'],
          ['xoay_trong_so([-1, -2, -3])', '-5', 'Mọi phần tử đều âm.'],
          ['xoay_trong_so([1, 2, 3])', '8', 'Không xoay đã là lớn nhất.'],
        ],
        large: [
          ['xoay_trong_so([i * 31 % 101 - 50 for i in range(100000)])', '7199874', '100000 số nguyên.'],
        ],
        sol: 'def xoay_trong_so(a):\n    n = len(a)\n    tong = sum(a)\n    cur = 0\n    for i in range(n):\n        cur += i * a[i]\n    tot = cur\n    for k in range(1, n):\n        cur += tong - n * a[n - k]\n        if cur > tot:\n            tot = cur\n    return tot',
        hints: [
          'Tính trực tiếp F(0) và tong = sum(a) trước vòng lặp.',
          'Ở bước xoay phải thứ k, công thức chuyển là cur += tong - n * a[n - k].',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-53',
      'Bỏ phiếu đa số mở rộng',
      'Phần tử chiếm quá một phần ba',
      'Viết hàm da_so_mot_phan_ba(a) trả về danh sách tăng dần gồm tất cả các giá trị xuất hiện nhiều hơn len(a) // 3 lần trong danh sách số nguyên a (tức số lần xuất hiện nhân 3 lớn hơn len(a)). Có thể có 0, 1 hoặc 2 giá trị thỏa mãn. Danh sách có thể dài 100000 số.',
      'Mở rộng thuật toán loại cặp thành loại bộ ba: giữ tối đa 2 ứng viên c1, c2 cùng 2 biến đếm d1, d2. Cuối cùng đếm lại từng ứng viên bằng a.count() để xác nhận.',
      {
        fn: [
          ['da_so_mot_phan_ba([3, 2, 3])', '[3]'],
          ['da_so_mot_phan_ba([1, 2, 3])', '[]'],
          ['da_so_mot_phan_ba([1, 2])', '[1, 2]', 'Cả hai đều chiếm hơn 2 // 3 = 0 lần.'],
          ['da_so_mot_phan_ba([])', '[]', 'Danh sách rỗng.'],
          ['da_so_mot_phan_ba([0, 0, -1, -1, 5])', '[-1, 0]', 'Có số 0 và số âm, phải xếp tăng dần.'],
        ],
        large: [
          ['da_so_mot_phan_ba([7 if i % 5 < 2 else (9 if i % 5 < 4 else i) for i in range(100000)])', '[7, 9]', '100000 phần tử.'],
        ],
        sol: 'def da_so_mot_phan_ba(a):\n    c1 = c2 = None\n    d1 = d2 = 0\n    for x in a:\n        if x == c1:\n            d1 += 1\n        elif x == c2:\n            d2 += 1\n        elif d1 == 0:\n            c1, d1 = x, 1\n        elif d2 == 0:\n            c2, d2 = x, 1\n        else:\n            d1 -= 1\n            d2 -= 1\n    kq = []\n    n = len(a)\n    if c1 is not None and a.count(c1) * 3 > n:\n        kq.append(c1)\n    if c2 is not None and c2 != c1 and a.count(c2) * 3 > n:\n        kq.append(c2)\n    kq.sort()\n    return kq',
        hints: [
          'Khởi tạo c1 = c2 = None để tránh nhầm với giá trị số 0 trong danh sách.',
          'Phải kiểm tra x == c1 và x == c2 trước khi thay ứng viên có bộ đếm bằng 0.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-54',
      'Hai con trỏ gộp phần tử',
      'Ít phép gộp nhất tạo dãy đối xứng',
      'Cho danh sách a gồm các số nguyên dương (ít nhất 1 số). Mỗi phép biến đổi được chọn hai phần tử kề nhau và gộp chúng thành một phần tử bằng tổng của hai số đó. Viết hàm gop_doi_xung(a) trả về số phép gộp ít nhất để danh sách trở thành đối xứng. Không làm thay đổi a. Danh sách có thể dài 100000 số.',
      'Dùng hai con trỏ i, j ở hai đầu và giữ tổng nhóm trái, nhóm phải. Bên nào nhỏ hơn thì bắt buộc phải gộp thêm phần tử bên cạnh vào bên đó.',
      {
        fn: [
          ['gop_doi_xung([1, 4, 5, 1])', '1'],
          ['gop_doi_xung([1, 2, 2, 1])', '0'],
          ['gop_doi_xung([1, 3, 1, 3])', '2'],
          ['gop_doi_xung([9])', '0', 'Một phần tử luôn đối xứng.'],
          ['gop_doi_xung([1, 2, 3])', '1', 'Gộp 1 và 2 thành 3 được [3, 3].'],
        ],
        large: [
          ['gop_doi_xung([i % 7 + 1 for i in range(100000)])', '71429', '100000 phần tử.'],
        ],
        sol: 'def gop_doi_xung(a):\n    i, j = 0, len(a) - 1\n    trai, phai = a[i], a[j]\n    buoc = 0\n    while i < j:\n        if trai == phai:\n            i += 1\n            j -= 1\n            if i < j:\n                trai = a[i]\n                phai = a[j]\n        elif trai < phai:\n            i += 1\n            trai += a[i]\n            buoc += 1\n        else:\n            j -= 1\n            phai += a[j]\n            buoc += 1\n    return buoc',
        hints: [
          'Không cần sửa danh sách gốc: chỉ cần cộng dồn vào hai biến trai và phai.',
          'Khi trai == phai thì cả hai đầu đã khớp, thu hẹp cả i lẫn j mà không tốn thêm phép gộp.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b6-55',
      'Quét một lượt qua các đỉnh',
      'Đoạn đồi núi dài nhất',
      'Một đoạn con liên tiếp gọi là đồi núi nếu dài ít nhất 3 phần tử, tăng ngặt tới một đỉnh rồi giảm ngặt từ đỉnh xuống cuối đoạn. Viết hàm dinh_nui_dai_nhat(a) trả về độ dài đoạn đồi núi dài nhất trong danh sách số nguyên a, hoặc 0 nếu không có. Danh sách có thể dài 100000 số.',
      'Duyệt bằng con trỏ i: hễ gặp chỗ bắt đầu đi lên (a[i] < a[i + 1]) thì leo hết dốc lên, ghi nhận đỉnh, rồi trượt hết dốc xuống. Sau đó tiếp tục ngay từ chân núi.',
      {
        fn: [
          ['dinh_nui_dai_nhat([2, 1, 4, 7, 3, 2, 5])', '5'],
          ['dinh_nui_dai_nhat([2, 2, 2])', '0'],
          ['dinh_nui_dai_nhat([1, 2, 3])', '0', 'Không có dốc xuống.'],
          ['dinh_nui_dai_nhat([1, 3, 1, 2, 5, 4, 2, 1])', '6', 'Hai ngọn núi liền nhau dùng chung chân núi.'],
          ['dinh_nui_dai_nhat([5])', '0', 'Ít hơn 3 phần tử.'],
        ],
        large: [
          ['dinh_nui_dai_nhat([100 - abs(i % 200 - 100) for i in range(100000)])', '201', 'Rất nhiều ngọn núi dài 201 phần tử.'],
        ],
        sol: 'def dinh_nui_dai_nhat(a):\n    n = len(a)\n    i = 0\n    tot = 0\n    while i < n - 1:\n        if a[i] < a[i + 1]:\n            dau = i\n            while i < n - 1 and a[i] < a[i + 1]:\n                i += 1\n            dinh = i\n            while i < n - 1 and a[i] > a[i + 1]:\n                i += 1\n            if i > dinh and i - dau + 1 > tot:\n                tot = i - dau + 1\n        else:\n            i += 1\n    return tot',
        hints: [
          'Chỉ cập nhật tot khi có cả phần đi xuống (i > dinh).',
          'Không tăng i sau khi đi xuống vì chân núi hiện tại có thể là điểm bắt đầu của ngọn núi tiếp theo.',
        ],
        mustUse: ['while'],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b6-56',
      'Chi phí thao tác trên list',
      'Với một danh sách Python a có độ dài n rất lớn, thao tác nào dưới đây có chi phí trung bình không phụ thuộc vào n (O(1))?',
      ['a.append(x)', 'a.insert(0, x)', 'a.pop(0)', 'x in a'],
      'insert(0, x) và pop(0) phải dịch chuyển toàn bộ n phần tử trong mảng nên mất O(n); phép kiểm tra x in a cũng phải duyệt lần lượt tới O(n). Riêng append(x) chỉ thêm vào cuối nên trung bình mất O(1).',
    ),
    prog(
      'b6-57',
      'Hai con trỏ giữ cực đại hai phía',
      'Lượng nước mưa đọng lại',
      'Cho danh sách h gồm chiều cao (số nguyên không âm) của các cột liền kề rộng 1 đơn vị. Sau cơn mưa, nước đọng lại giữa các cột cao hơn. Viết hàm nuoc_mua(h) trả về tổng lượng nước đọng lại. Danh sách có thể dài 100000 cột.',
      'Giữ hai con trỏ i, j ở hai đầu cùng hai mức cao lớn nhất max_trai, max_phai. Bên nào có cột thấp hơn thì mực nước ở đó chắc chắn bị giới hạn bởi cực đại cùng phía.',
      {
        fn: [
          ['nuoc_mua([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])', '6'],
          ['nuoc_mua([4, 2, 0, 3, 2, 5])', '9'],
          ['nuoc_mua([1, 2, 3, 4])', '0', 'Dốc tăng dần không giữ được nước.'],
          ['nuoc_mua([5])', '0', 'Ít hơn 3 cột.'],
          ['nuoc_mua([])', '0', 'Danh sách rỗng.'],
        ],
        large: [
          ['nuoc_mua([i * 7919 % 10007 for i in range(100000)])', '500168692', '100000 cột.'],
        ],
        sol: 'def nuoc_mua(h):\n    i, j = 0, len(h) - 1\n    max_trai = max_phai = 0\n    nuoc = 0\n    while i < j:\n        if h[i] <= h[j]:\n            if h[i] >= max_trai:\n                max_trai = h[i]\n            else:\n                nuoc += max_trai - h[i]\n            i += 1\n        else:\n            if h[j] >= max_phai:\n                max_phai = h[j]\n            else:\n                nuoc += max_phai - h[j]\n            j -= 1\n    return nuoc',
        hints: [
          'Tại cột i bất kỳ, lượng nước đọng là max(0, min(cao_max_trai, cao_max_phai) - h[i]).',
          'Khi h[i] <= h[j], phía phải chắc chắn đã có cột ít nhất bằng h[i] và max_trai <= h[j], nên chỉ cần xét max_trai - h[i].',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b6-58',
      'Tham lam hai lượt',
      'Phát kẹo ít nhất theo hàng',
      'Có n học sinh xếp hàng ngang với điểm số cho bởi danh sách diem (số nguyên không âm, n >= 1). Mỗi em được ít nhất 1 viên kẹo, và em nào có điểm cao hơn hẳn bạn đứng sát bên trái hoặc bên phải thì phải được nhiều kẹo hơn bạn đó. Viết hàm phat_keo(diem) trả về tổng số kẹo ít nhất cần dùng. Danh sách có thể dài 100000 em.',
      'Khởi tạo keo = [1] * n. Lượt 1 đi trái sang phải để thỏa mãn ràng buộc với bạn bên trái; lượt 2 đi phải sang trái để thỏa mãn ràng buộc với bạn bên phải mà không làm hỏng lượt 1.',
      {
        fn: [
          ['phat_keo([1, 0, 2])', '5'],
          ['phat_keo([1, 2, 2])', '4'],
          ['phat_keo([5, 4, 3, 2, 1])', '15', 'Điểm giảm ngặt.'],
          ['phat_keo([7])', '1', 'Chỉ có một học sinh.'],
          ['phat_keo([1, 3, 4, 5, 2])', '11', 'Đỉnh cao nằm lệch về bên phải.'],
        ],
        large: [
          ['phat_keo([i * 37 % 101 for i in range(100000)])', '190099', '100000 học sinh.'],
        ],
        sol: 'def phat_keo(diem):\n    n = len(diem)\n    keo = [1] * n\n    for i in range(1, n):\n        if diem[i] > diem[i - 1]:\n            keo[i] = keo[i - 1] + 1\n    for i in range(n - 2, -1, -1):\n        if diem[i] > diem[i + 1] and keo[i] <= keo[i + 1]:\n            keo[i] = keo[i + 1] + 1\n    return sum(keo)',
        hints: [
          'Hai bạn bằng điểm đứng cạnh nhau không bắt buộc có cùng số kẹo.',
          'Ở lượt đi ngược, chỉ tăng keo[i] lên keo[i + 1] + 1 nếu keo[i] đang <= keo[i + 1].',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-59',
      'Tham lam trên vòng tròn',
      'Trạm xăng xuất phát',
      'Có n trạm xăng đặt thành vòng tròn (đánh số từ 0 đến n - 1, n >= 1). Tại trạm i bạn nhận được xang[i] lít xăng và cần tốn chi_phi[i] lít để đi tới trạm tiếp theo (i + 1) % n (các số đều không âm). Bắt đầu với bình rỗng, viết hàm tram_xang(xang, chi_phi) trả về chỉ số trạm xuất phát nhỏ nhất để đi hết đúng một vòng, hoặc -1 nếu không thể. Danh sách có thể dài 100000 trạm.',
      'Nếu tổng xăng nhỏ hơn tổng chi phí thì chắc chắn trả về -1. Ngược lại luôn có đáp án: duyệt từ 0, hễ bình xăng tụt xuống âm tại trạm i thì không trạm nào từ dau tới i xuất phát được, nên đặt lại dau = i + 1 và binh = 0.',
      {
        fn: [
          ['tram_xang([1, 2, 3, 4, 5], [3, 4, 5, 1, 2])', '3'],
          ['tram_xang([2, 3, 4], [3, 4, 3])', '-1'],
          ['tram_xang([5], [5])', '0', 'Một trạm vừa đủ xăng.'],
          ['tram_xang([3, 1, 2, 4], [3, 2, 1, 4])', '2', 'Có nhiều trạm hợp lệ thì chọn chỉ số nhỏ nhất.'],
        ],
        large: [
          ['tram_xang([1 if i == 99999 else 0 for i in range(100000)], [0 if i == 99999 else (1 if i == 99998 else 0) for i in range(100000)])', '99999', 'Trạm hợp lệ duy nhất nằm ở cuối vòng.'],
        ],
        sol: 'def tram_xang(xang, chi_phi):\n    if sum(xang) < sum(chi_phi):\n        return -1\n    binh = 0\n    dau = 0\n    for i in range(len(xang)):\n        binh += xang[i] - chi_phi[i]\n        if binh < 0:\n            binh = 0\n            dau = i + 1\n    return dau',
        hints: [
          'Kiểm tra trước điều kiện tổng: nếu sum(xang) < sum(chi_phi) thì trả về -1 ngay.',
          'Đặt lại dau = i + 1 khi binh < 0 (không đặt lại khi binh == 0) để luôn thu được chỉ số nhỏ nhất.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b6-60',
      'Ngăn xếp giảm dần và quét ngược',
      'Khoảng cách lớn nhất tăng không ngặt',
      'Cho danh sách số nguyên a khác rỗng. Tìm cặp chỉ số (i, j) với 0 <= i <= j < len(a) sao cho a[i] <= a[j] và khoảng cách j - i là lớn nhất. Viết hàm do_rong_max(a) trả về khoảng cách lớn nhất đó. Danh sách có thể dài 100000 phần tử.',
      'Dựng danh sách st lưu các chỉ số có giá trị giảm ngặt từ trái sang phải (một ứng viên lớn hơn bên phải sẽ không bao giờ tốt hơn ứng viên nhỏ hơn bên trái). Sau đó duyệt j từ phải sang trái và liên tục pop khi a[st[-1]] <= a[j].',
      {
        fn: [
          ['do_rong_max([6, 0, 8, 2, 1, 5])', '4'],
          ['do_rong_max([9, 8, 1, 0, 1, 9, 4, 0, 4, 1])', '7'],
          ['do_rong_max([5, 4, 3, 2, 1])', '0', 'Dãy giảm ngặt nên chỉ chọn được i == j.'],
          ['do_rong_max([42])', '0', 'Chỉ có một phần tử.'],
          ['do_rong_max([3, 1, 2, 3])', '3', 'Lấy trọn từ đầu tới cuối.'],
        ],
        large: [
          ['do_rong_max([100000 - i + (500 if i % 1000 == 0 else 0) for i in range(100000)])', '500', '100000 phần tử gần giảm dần.'],
        ],
        sol: 'def do_rong_max(a):\n    st = []\n    for i in range(len(a)):\n        if not st or a[i] < a[st[-1]]:\n            st.append(i)\n    tot = 0\n    j = len(a) - 1\n    while j >= 0 and st:\n        while st and a[st[-1]] <= a[j]:\n            if j - st[-1] > tot:\n                tot = j - st[-1]\n            st.pop()\n        j -= 1\n    return tot',
        hints: [
          'Nếu i1 < i2 và a[i1] <= a[i2] thì i2 không bao giờ cho khoảng cách tốt hơn i1, nên không cần đưa i2 vào st.',
          'Khi duyệt j từ phải sang trái, một khi chỉ số i ở đỉnh st đã ghép được với j thì mọi j nhỏ hơn đều cho khoảng cách ngắn hơn, nên pop luôn.',
        ],
        mustUse: ['for', 'while'],
      },
    ),
  ]),
];
