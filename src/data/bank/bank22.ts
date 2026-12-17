import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank22: Exercise[] = [
  ...level<Exercise>(1, [
    out(
      'b22-01',
      'Số nhỏ hơn gần nhất',
      'Tìm số đầu tiên bên phải nhỏ hơn hẳn phần tử đang xét (không có thì để -1). Kết quả là gì?',
      'a = [4, 2, 5, 1, 3]\nkq = [-1] * 5\nst = []\nfor i in range(5):\n    while st and a[st[-1]] > a[i]:\n        kq[st.pop()] = a[i]\n    st.append(i)\nprint(kq)',
      ['[2, 1, 1, -1, -1]', '[2, 1, 3, -1, -1]', '[1, 1, 1, -1, -1]', '[2, -1, 1, -1, -1]'],
      'Số 2 nhỏ hơn 4. Số 1 nhỏ hơn cả 5 và 2. Bên phải 1 và 3 không có số nào nhỏ hơn.',
    ),
    quiz(
      'b22-02',
      'Chỉ số trong hàng đợi đơn điệu',
      'Khi tìm số lớn nhất trên từng cửa sổ trượt bằng hàng đợi hai đầu, vì sao thường lưu VỊ TRÍ (chỉ số) thay vì chỉ lưu giá trị?',
      [
        'Để biết phần tử ở đầu hàng đợi đã trượt ra khỏi cửa sổ hiện tại chưa',
        'Vì hàng đợi hai đầu chỉ lưu được số nguyên không âm',
        'Để tự động sắp xếp các phần tử trong cửa sổ tăng dần',
        'Để cộng tổng các phần tử trong cửa sổ nhanh hơn',
      ],
      'Khi vị trí ở đầu hàng đợi nhỏ hơn hoặc bằng i - k thì phần tử đó đã ra khỏi cửa sổ và cần bỏ đi.',
    ),
    fill(
      'b22-03',
      'Cập nhật kích thước nhóm',
      'sl[i] lưu số phần tử của nhóm có đại diện i. Khi gộp nhóm ra vào nhóm rb, điền phép gán đúng để in [2, 5, 1]:',
      'sl = [2, 3, 1]\nra, rb = 0, 1\nsl[rb] {{0}} sl[ra]\nprint(sl)',
      ['+=', '-=', '*=', '='],
      'Nhóm rb nhận toàn bộ phần tử của nhóm ra nên kích thước mới bằng sl[rb] + sl[ra].',
    ),
    tokens(
      'b22-04',
      'Đi xuống trong cây tiền tố',
      'Ghép câu lệnh đi tới nút con ứng với ký tự c từ nút hiện tại nut (tạo mới nếu chưa có):',
      ['nut', '=', 'nut', '.', 'setdefault', '(', 'c', ',', '{}', ')'],
      ['get', '[]'],
      'setdefault(c, {}) trả về từ điển con của khóa c, hoặc tạo một từ điển rỗng mới rồi trả về.',
    ),
    prog(
      'b22-05',
      'Ngăn xếp đơn điệu tìm số nhỏ hơn',
      'Số nhỏ hơn đầu tiên bên phải',
      'Viết hàm nho_hon_gan_nhat(a) nhận danh sách số nguyên a và trả về danh sách cùng độ dài: tại mỗi vị trí là giá trị phần tử đầu tiên bên phải nhỏ hơn hẳn nó, không có thì ghi -1. Danh sách có thể dài 20000 số.',
      'Duyệt từ trái sang, ngăn xếp giữ các vị trí đang tăng dần giá trị. Gặp số nhỏ hơn đỉnh thì lấy đỉnh ra và gán đáp án.',
      {
        fn: [
          ['nho_hon_gan_nhat([4, 2, 5, 1, 3])', '[2, 1, 1, -1, -1]'],
          ['nho_hon_gan_nhat([1, 2, 3])', '[-1, -1, -1]'],
          ['nho_hon_gan_nhat([])', '[]', 'Danh sách rỗng.'],
          ['nho_hon_gan_nhat([3, 3, 2])', '[2, 2, -1]', 'Bằng nhau chưa phải là nhỏ hơn hẳn.'],
          ['nho_hon_gan_nhat([5, 6, 7, 2])', '[2, 2, 2, -1]', 'Một số nhỏ trả lời cho nhiều số trước đó.'],
        ],
        large: [
          [
            'sum(nho_hon_gan_nhat(list(range(1, 20001)) + [0]))',
            '-1',
            'Dãy tăng dài 20000 số kết thúc bằng 0: dùng hai vòng lặp lồng nhau sẽ quá chậm.',
          ],
        ],
        sol: 'def nho_hon_gan_nhat(a):\n    kq = [-1] * len(a)\n    st = []\n    for i, x in enumerate(a):\n        while st and a[st[-1]] > x:\n            kq[st.pop()] = x\n        st.append(i)\n    return kq',
        hints: [
          'Ngăn xếp lưu chỉ số các phần tử chưa tìm được số nhỏ hơn bên phải.',
          'Khi a[st[-1]] > x, lấy chỉ số j = st.pop() và đặt kq[j] = x.',
        ],
      },
    ),
    prog(
      'b22-06',
      'Kiểm tra chu trình bằng nhóm rời nhau',
      'Phát hiện vòng kín',
      'Đồ thị vô hướng có n đỉnh đánh số từ 0 đến n - 1 và danh sách cạnh canh gồm các cặp (u, v). Viết hàm co_chu_trinh(n, canh) trả về True nếu đồ thị có ít nhất một chu trình (kể cả khuyên nối đỉnh với chính nó hoặc cạnh lặp), ngược lại trả về False. Có thể có tới 5000 đỉnh.',
      'Duyệt từng cạnh (u, v): nếu u và v đã cùng một nhóm thì thêm cạnh này tạo thành chu trình.',
      {
        fn: [
          ['co_chu_trinh(3, [(0, 1), (1, 2), (0, 2)])', 'True'],
          ['co_chu_trinh(4, [(0, 1), (1, 2), (2, 3)])', 'False'],
          ['co_chu_trinh(3, [])', 'False', 'Không có cạnh nào.'],
          ['co_chu_trinh(3, [(0, 1), (1, 0)])', 'True', 'Hai cạnh cùng nối một cặp đỉnh tạo thành vòng.'],
          ['co_chu_trinh(2, [(0, 0)])', 'True', 'Cạnh nối một đỉnh với chính nó là chu trình.'],
        ],
        large: [
          [
            '(co_chu_trinh(5000, [(i, i + 1) for i in range(4999)]), co_chu_trinh(5000, [(i, i + 1) for i in range(4999)] + [(0, 4999)]))',
            '(False, True)',
            '5000 đỉnh: hàm tìm đại diện cần rút ngắn đường đi.',
          ],
        ],
        sol: 'def co_chu_trinh(n, canh):\n    cha = list(range(n))\n\n    def tim(x):\n        while cha[x] != x:\n            cha[x] = cha[cha[x]]\n            x = cha[x]\n        return x\n\n    for u, v in canh:\n        a, b = tim(u), tim(v)\n        if a == b:\n            return True\n        cha[a] = b\n    return False',
        hints: [
          'Khởi tạo cha = list(range(n)) và hàm tim(x) có rút ngắn đường đi.',
          'Nếu tim(u) == tim(v) thì trả về True ngay; ngược lại gộp hai đại diện.',
        ],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b22-07',
      'Cây phân đoạn tính tổng',
      'Cây phân đoạn lưu tổng trên nửa khoảng [l, r). Kết quả in ra là gì?',
      'a = [3, 1, 4, 2, 5]\nn = len(a)\nt = [0] * n + a\nfor i in range(n - 1, 0, -1):\n    t[i] = t[2 * i] + t[2 * i + 1]\n\ndef tong(l, r):\n    s = 0\n    l, r = l + n, r + n\n    while l < r:\n        if l % 2:\n            s += t[l]\n            l += 1\n        if r % 2:\n            r -= 1\n            s += t[r]\n        l, r = l // 2, r // 2\n    return s\n\nprint(t[1], tong(1, 4))',
      ['15 7', '15 9', '10 7', '12 7'],
      't[1] giữ tổng toàn mảng (3 + 1 + 4 + 2 + 5 = 15), tong(1, 4) cộng a[1] + a[2] + a[3] = 1 + 4 + 2 = 7.',
    ),
    bug(
      'b22-08',
      'Loại bỏ phần tử hết hạn khỏi cửa sổ',
      'Tìm số lớn nhất trong từng cửa sổ độ dài 2 của [9, 1, 2, 3]. Đáp án phải là [9, 2, 3] nhưng lại in [9, 9, 3]. Sửa dòng 8:',
      'from collections import deque\na = [9, 1, 2, 3]\nk, q, kq = 2, deque(), []\nfor i in range(len(a)):\n    while q and a[q[-1]] <= a[i]:\n        q.pop()\n    q.append(i)\n    if q[0] < i - k:\n        q.popleft()\n    if i >= k - 1:\n        kq.append(a[q[0]])\nprint(kq)',
      8,
      ['Không có thông báo lỗi, nhưng in ra [9, 9, 3] thay vì [9, 2, 3]', 'Ở i = 2, chỉ số 0 đã nằm ngoài cửa sổ [1, 2] nhưng điều kiện < 0 không loại nó.'],
      ['    if q[0] <= i - k:', '    if q[0] > i - k:', '    if q[0] == i:', '    if q[0] < 0:'],
      '[9, 2, 3]',
      'Phần tử ở vị trí i - k vừa trượt ra khỏi cửa sổ độ dài k kết thúc tại i, nên phải dùng <=.',
    ),
    quiz(
      'b22-09',
      'Phân biệt cây Fenwick và cây phân đoạn',
      'Khi cần sửa một phần tử và liên tục hỏi giá trị LỚN NHẤT trên đoạn [l, r], vì sao không dùng cây Fenwick chuẩn mà nên dùng cây phân đoạn?',
      [
        'Phép max không có phép trừ ngược để tách đoạn [l, r] từ [1, r] và [1, l - 1]',
        'Cây Fenwick không cho phép sửa giá trị phần tử',
        'Cây Fenwick chỉ hoạt động khi n là lũy thừa của 2',
        'Cây phân đoạn không cần bộ nhớ phụ',
      ],
      'Fenwick tính được tổng [l, r] nhờ tong(r) - tong(l - 1), nhưng từ max(1..r) và max(1..l-1) không suy ra được max(l..r).',
    ),
    fill(
      'b22-10',
      'Đếm tiền tố trên cây tiền tố',
      'Mỗi nút lưu số từ đi qua nó ở khóa "$". Điền đường dẫn để in ra số từ bắt đầu bằng "an" (kết quả 2):',
      'goc = {}\nfor tu in ["an", "anh", "ao", "ba", "bo", "ban", "be"]:\n    nut = goc\n    for c in tu:\n        nut = nut.setdefault(c, {})\n        nut["$"] = nut.get("$", 0) + 1\nprint(goc{{0}}["$"])',
      ['["a"]["n"]', '["a"]', '["b"]', '["a"]["o"]'],
      'Đi qua khóa "a" rồi khóa "n" tới nút đại diện tiền tố "an", có 2 từ là "an" và "anh".',
    ),
    order(
      'b22-11',
      'Cập nhật điểm trên cây phân đoạn',
      'Đề cho sẵn t = [0, 8, 5, 3, 2, 3, 1, 2], n = 4, i = 1, x = 7 (cây tổng). Sắp xếp và thụt lề để cập nhật vị trí i thành x và in t[1]:',
      'i += n\nt[i] = x\nwhile i > 1:\n    i //= 2\n    t[i] = t[2 * i] + t[2 * i + 1]\nprint(t[1])',
      '12',
      'Nhảy xuống lá i + n, gán giá trị mới x, rồi đi ngược lên cha i // 2 và cộng lại hai con.',
      { verify: { before: 't = [0, 8, 5, 3, 2, 3, 1, 2]\nn = 4\ni = 1\nx = 7' } },
    ),
    prog(
      'b22-12',
      'Hàng đợi đơn điệu trên cửa sổ trượt',
      'Số lớn nhất trong cửa sổ trượt',
      'Cho danh sách số nguyên a và số nguyên k (1 <= k <= len(a)). Viết hàm max_cua_so(a, k) trả về danh sách chứa số lớn nhất của mỗi đoạn k phần tử liên tiếp từ trái sang phải. Danh sách a có thể dài tới 20000 phần tử.',
      'Giữ hàng đợi hai đầu chứa các chỉ số có giá trị giảm dần. Đầu hàng đợi luôn là vị trí lớn nhất của cửa sổ hiện tại.',
      {
        fn: [
          ['max_cua_so([1, 3, -1, -3, 5, 3, 6, 7], 3)', '[3, 3, 5, 5, 6, 7]'],
          ['max_cua_so([4, 2, 1], 1)', '[4, 2, 1]'],
          ['max_cua_so([5, 5, 5], 2)', '[5, 5]', 'Các số bằng nhau.'],
          ['max_cua_so([-5, -2, -8, -1], 2)', '[-2, -2, -1]', 'Mọi số đều âm.'],
        ],
        large: [
          [
            'sum(max_cua_so(list(range(20000, 0, -1)), 5000))',
            '187512500',
            '20000 phần tử với k = 5000: tính max từng cửa sổ sẽ quá chậm.',
          ],
        ],
        sol: 'from collections import deque\n\ndef max_cua_so(a, k):\n    q = deque()\n    kq = []\n    for i, x in enumerate(a):\n        while q and a[q[-1]] <= x:\n            q.pop()\n        q.append(i)\n        if q[0] <= i - k:\n            q.popleft()\n        if i >= k - 1:\n            kq.append(a[q[0]])\n    return kq',
        hints: [
          'Trước khi thêm i vào cuối deque, bỏ hết các chỉ số j ở cuối mà a[j] <= a[i].',
          'Nếu q[0] <= i - k thì bỏ đầu deque vì đã ra khỏi cửa sổ.',
        ],
      },
    ),
    prog(
      'b22-13',
      'Kích thước nhóm rời nhau',
      'Hỏi kích thước nhóm bạn',
      'Có n học sinh đánh số từ 0 đến n - 1, ban đầu mỗi em ở một nhóm riêng. Danh sách lenh gồm hai loại: ("G", u, v) gộp hai nhóm chứa u và v, và ("H", x) hỏi số lượng học sinh hiện có trong nhóm của x. Viết hàm kich_thuoc_nhom(n, lenh) trả về danh sách câu trả lời cho các lệnh "H". Có thể có tới 10000 lệnh.',
      'Lưu thêm mảng kích thước sl cho từng đại diện. Khi gộp hai đại diện khác nhau, cộng sl của nhóm bị gộp vào nhóm kia.',
      {
        fn: [
          ['kich_thuoc_nhom(4, [("G", 0, 1), ("H", 0), ("G", 2, 3), ("G", 1, 2), ("H", 3)])', '[2, 4]'],
          ['kich_thuoc_nhom(3, [("G", 0, 1), ("G", 0, 1), ("H", 0)])', '[2]', 'Gộp hai bạn đã cùng nhóm không làm tăng kích thước.'],
          ['kich_thuoc_nhom(2, [("H", 1)])', '[1]', 'Chưa gộp thì nhóm có 1 người.'],
          ['kich_thuoc_nhom(3, [("G", 0, 2)])', '[]', 'Không có lệnh hỏi nào.'],
        ],
        large: [
          [
            'sum(kich_thuoc_nhom(5000, [("G", i, i + 1) for i in range(4999)] + [("H", 0), ("H", 4999)]))',
            '10000',
            '5000 đỉnh nối thành chuỗi dài.',
          ],
        ],
        sol: 'def kich_thuoc_nhom(n, lenh):\n    cha = list(range(n))\n    sl = [1] * n\n\n    def tim(x):\n        while cha[x] != x:\n            cha[x] = cha[cha[x]]\n            x = cha[x]\n        return x\n\n    kq = []\n    for bo in lenh:\n        if bo[0] == "G":\n            a, b = tim(bo[1]), tim(bo[2])\n            if a != b:\n                if sl[a] < sl[b]:\n                    a, b = b, a\n                cha[b] = a\n                sl[a] += sl[b]\n        else:\n            kq.append(sl[tim(bo[1])])\n    return kq',
        hints: [
          'Chỉ cộng sl[a] += sl[b] khi a != b.',
          'Với lệnh ("H", x), cần lấy sl[tim(x)] chứ không phải sl[x].',
        ],
      },
    ),
    prog(
      'b22-14',
      'Đếm tiền tố bằng cây tiền tố',
      'Đếm số từ cùng phần đầu',
      'Cho danh sách các từ tu_dien (có thể có từ trùng nhau) và danh sách các tiền tố truy_van. Viết hàm dem_tien_to(tu_dien, truy_van) trả về danh sách số từ trong tu_dien bắt đầu bằng mỗi tiền tố tương ứng. Có thể có tới 5000 từ và 5000 truy vấn.',
      'Dựng cây tiền tố với bộ đếm số từ đi qua mỗi nút. Khi tra tiền tố p, đi theo từng ký tự rồi trả về bộ đếm ở nút cuối (hoặc 0 nếu rẽ nhánh không tồn tại).',
      {
        fn: [
          ['dem_tien_to(["an", "anh", "em", "an"], ["an", "anh", "e", "ba"])', '[3, 1, 1, 0]'],
          ['dem_tien_to(["a", "ab", "abc"], ["", "a", "abcd"])', '[3, 3, 0]', 'Tiền tố rỗng khớp với mọi từ.'],
          ['dem_tien_to([], ["a", ""])', '[0, 0]', 'Từ điển rỗng.'],
          ['dem_tien_to(["cat", "car", "dog"], ["ca", "do", "z"])', '[2, 1, 0]'],
        ],
        large: [
          [
            'sum(dem_tien_to(["ab" + str(i % 50) for i in range(5000)], ["ab" + str(i % 50) for i in range(5000)]))',
            '900000',
            '5000 từ và 5000 truy vấn.',
          ],
        ],
        sol: 'def dem_tien_to(tu_dien, truy_van):\n    goc = {"#": len(tu_dien)}\n    for tu in tu_dien:\n        nut = goc\n        for c in tu:\n            if c not in nut:\n                nut[c] = {"#": 0}\n            nut = nut[c]\n            nut["#"] += 1\n    kq = []\n    for p in truy_van:\n        nut = goc\n        for c in p:\n            if c not in nut:\n                nut = None\n                break\n            nut = nut[c]\n        kq.append(nut["#"] if nut else 0)\n    return kq',
        hints: [
          'Đặt sẵn goc["#"] = len(tu_dien) để xử lí gọn tiền tố rỗng "".',
          'Mỗi khi đi vào nút con cho ký tự c, tăng nut["#"] thêm 1.',
        ],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    out(
      'b22-15',
      'Đếm nghịch thế với Fenwick',
      'Duyệt từ phải sang trái để đếm số cặp (i < j) mà a[i] > a[j]. Kết quả là gì?',
      'n = 4\nc = [0] * (n + 1)\ndef them(i, v):\n    while i <= n:\n        c[i] += v\n        i += i & -i\ndef tong(i):\n    s = 0\n    while i > 0:\n        s += c[i]\n        i -= i & -i\n    return s\nkq = 0\nfor x in reversed([3, 1, 4, 2]):\n    kq += tong(x - 1)\n    them(x, 1)\nprint(kq)',
      ['3', '2', '4', '1'],
      'Các cặp nghịch thế của [3, 1, 4, 2] là (3, 1), (3, 2) và (4, 2): tổng cộng 3 cặp.',
    ),
    bug(
      'b22-16',
      'Lỗi gộp đỉnh thay vì đại diện trong Kruskal',
      'Kruskal nối 4 đỉnh cần tổng chi phí 6 nhưng in ra 10. Sửa dòng 11:',
      'canh = [(1, 0, 1), (2, 1, 2), (3, 0, 3), (4, 2, 3)]\ncha = [0, 1, 2, 3]\ndef tim(x):\n    while cha[x] != x:\n        x = cha[x]\n    return x\ntong = 0\nfor w, u, v in sorted(canh):\n    a, b = tim(u), tim(v)\n    if a != b:\n        cha[u] = v\n        tong += w\nprint(tong)',
      11,
      ['Không có thông báo lỗi, nhưng in ra 10 thay vì 6', 'Gán cha[u] = v ghi đè liên kết cũ của u làm nhóm bị đứt.'],
      ['        cha[a] = b', '        cha[a] = u', '        cha[u] = a', '        cha[b] = b'],
      '6',
      'Phải nối đại diện a với đại diện b (cha[a] = b), không nối trực tiếp u với v.',
    ),
    fill(
      'b22-17',
      'Bước nhảy lên cha trong cây phân đoạn',
      'Tìm giá trị lớn nhất trên đoạn [0, 7) bằng cây phân đoạn. Điền phép toán để thu được 9:',
      'a = [2, 5, 9, 4, 7, 1, 6, 3]\nn = 8\nt = [0] * n + a\nfor i in range(n - 1, 0, -1):\n    t[i] = max(t[2 * i], t[2 * i + 1])\nl, r = 0 + n, 7 + n\nkq = 0\nwhile l < r:\n    if l % 2:\n        kq = max(kq, t[l])\n        l += 1\n    if r % 2:\n        r -= 1\n        kq = max(kq, t[r])\n    l {{0}} 2\n    r {{0}} 2\nprint(kq)',
      ['//=', '%=', '/=', '-='],
      'Sau khi xử lí hai đầu lẻ, chia nguyên l và r cho 2 (//=) để lên tầng cha.',
    ),
    quiz(
      'b22-18',
      'Chiều rộng hình chữ nhật trên biểu đồ cột',
      'Khi tìm hình chữ nhật lớn nhất trong biểu đồ cột bằng ngăn xếp tăng dần, nếu gặp cột i thấp hơn cột ở đỉnh j = st.pop() và ngăn xếp vẫn còn phần tử, chiều rộng lớn nhất ứng với chiều cao h[j] là gì?',
      ['i - st[-1] - 1', 'i - j', 'i - st[-1] + 1', 'j - st[-1]'],
      'Cột ở st[-1] là cột gần nhất bên trái thấp hơn h[j], còn i là cột đầu tiên bên phải thấp hơn hoặc bằng h[j], nên đoạn hợp lệ là từ st[-1] + 1 đến i - 1.',
    ),
    prog(
      'b22-19',
      'Hình chữ nhật lớn nhất trong biểu đồ',
      'Diện tích hình chữ nhật lớn nhất',
      'Cho danh sách h gồm chiều cao không âm của các cột liền kề nhau (mỗi cột rộng 1). Viết hàm hinh_chu_nhat(h) trả về diện tích hình chữ nhật lớn nhất nằm hoàn toàn trong biểu đồ. Có thể có tới 20000 cột.',
      'Duyệt từng cột và giữ ngăn xếp các vị trí có chiều cao tăng dần. Thêm một cột cao 0 ở cuối để đẩy hết các cột còn lại ra.',
      {
        fn: [
          ['hinh_chu_nhat([2, 1, 5, 6, 2, 3])', '10'],
          ['hinh_chu_nhat([2, 4])', '4'],
          ['hinh_chu_nhat([])', '0', 'Không có cột nào.'],
          ['hinh_chu_nhat([0, 0, 0])', '0', 'Mọi cột đều cao 0.'],
          ['hinh_chu_nhat([2, 1, 2])', '3', 'Hình chữ nhật cao 1 kéo dài cả 3 cột.'],
        ],
        large: [
          ['hinh_chu_nhat([i % 100 + 1 for i in range(20000)])', '20000', '20000 cột: duyệt hai vòng lặp sẽ quá chậm.'],
        ],
        sol: 'def hinh_chu_nhat(h):\n    st = [-1]\n    tot = 0\n    for i in range(len(h) + 1):\n        cao = h[i] if i < len(h) else 0\n        while st[-1] != -1 and h[st[-1]] > cao:\n            c = h[st.pop()]\n            tot = max(tot, c * (i - st[-1] - 1))\n        st.append(i)\n    return tot',
        hints: [
          'Đặt sẵn -1 làm lính canh ở đáy ngăn xếp để không phải rẽ nhánh khi ngăn xếp rỗng.',
          'Với mỗi cột c = h[st.pop()], chiều rộng là i - st[-1] - 1.',
        ],
      },
    ),
    prog(
      'b22-20',
      'Đếm nghịch thế bằng cây Fenwick',
      'Đếm cặp nghịch thế',
      'Một cặp chỉ số (i, j) với i < j được gọi là nghịch thế nếu a[i] > a[j]. Viết hàm dem_nghich_the(a) trả về số cặp nghịch thế trong danh sách số nguyên a (độ dài tối đa 10000, giá trị có thể lớn hoặc âm).',
      'Nén giá trị các số trong a về hạng từ 1 đến m bằng từ điển xếp hạng, rồi duyệt từ phải sang trái kết hợp cây Fenwick.',
      {
        fn: [
          ['dem_nghich_the([3, 1, 4, 2])', '3'],
          ['dem_nghich_the([1, 2, 3, 4])', '0'],
          ['dem_nghich_the([5, 4, 3, 2, 1])', '10', 'Dãy giảm hoàn toàn có n*(n-1)//2 cặp.'],
          ['dem_nghich_the([2, 2, 1])', '2', 'Các số bằng nhau không tính là nghịch thế.'],
          ['dem_nghich_the([1000000000, -5, 100])', '2', 'Giá trị lớn và âm cần nén hạng trước.'],
        ],
        large: [
          [
            'dem_nghich_the(list(range(10000, 0, -1)))',
            '49995000',
            '10000 phần tử: đếm từng cặp sẽ quá chậm.',
          ],
        ],
        sol: 'def dem_nghich_the(a):\n    hang = {v: i + 1 for i, v in enumerate(sorted(set(a)))}\n    n = len(hang)\n    c = [0] * (n + 1)\n\n    def them(i):\n        while i <= n:\n            c[i] += 1\n            i += i & -i\n\n    def tong(i):\n        s = 0\n        while i > 0:\n            s += c[i]\n            i -= i & -i\n        return s\n\n    kq = 0\n    for x in reversed(a):\n        r = hang[x]\n        kq += tong(r - 1)\n        them(r)\n    return kq',
        hints: [
          'Dùng sorted(set(a)) để ánh xạ mỗi giá trị về thứ hạng 1..k.',
          'Duyệt ngược từ phải sang: cộng tong(r - 1) (số phần tử bên phải nhỏ hơn hẳn), rồi tăng vị trí r thêm 1.',
        ],
      },
    ),
    prog(
      'b22-21',
      'Cây phân đoạn tìm lớn nhất',
      'Cập nhật và hỏi lớn nhất trên đoạn',
      'Cho danh sách số nguyên a (có thể chứa số âm, đánh số từ 0) và danh sách lenh gồm hai loại: ("S", i, x) gán a[i] = x, và ("M", l, r) hỏi giá trị LỚN NHẤT trong đoạn từ l đến r (kể cả hai đầu). Viết hàm truy_van_max(a, lenh) trả về danh sách kết quả cho các lệnh "M". Có thể có tới 10000 phần tử và 5000 lệnh.',
      'Dùng cây phân đoạn lặp với phép toán max. Nhớ khởi tạo giá trị nhỏ vô cùng (-10 ** 18) thay vì 0 để đúng khi dãy toàn số âm.',
      {
        fn: [
          ['truy_van_max([1, 5, 2, 4], [("M", 0, 3), ("S", 1, -2), ("M", 0, 2)])', '[5, 2]'],
          ['truy_van_max([-5, -2, -9], [("M", 0, 2), ("S", 1, -10), ("M", 0, 2)])', '[-2, -5]', 'Mọi phần tử đều âm.'],
          ['truy_van_max([7], [("M", 0, 0)])', '[7]', 'Chỉ có một phần tử.'],
          ['truy_van_max([3, 1, 2], [("S", 0, 9)])', '[]', 'Không có lệnh hỏi.'],
        ],
        large: [
          [
            'sum(truy_van_max([(i * 37) % 1000 - 500 for i in range(10000)], [(("S", (i * 13) % 10000, (i * 7) % 2000 - 1000) if i % 2 == 0 else ("M", (i * 3) % 10000, 9999)) for i in range(5000)]))',
            '2400472',
            '10000 phần tử và 5000 lệnh.',
          ],
        ],
        sol: 'def truy_van_max(a, lenh):\n    n = len(a)\n    t = [0] * n + list(a)\n    for i in range(n - 1, 0, -1):\n        t[i] = max(t[2 * i], t[2 * i + 1])\n    kq = []\n    for loai, x, y in lenh:\n        if loai == "S":\n            i = x + n\n            t[i] = y\n            while i > 1:\n                i //= 2\n                t[i] = max(t[2 * i], t[2 * i + 1])\n        else:\n            l, r = x + n, y + n + 1\n            lon = -10 ** 18\n            while l < r:\n                if l % 2:\n                    lon = max(lon, t[l])\n                    l += 1\n                if r % 2:\n                    r -= 1\n                    lon = max(lon, t[r])\n                l //= 2\n                r //= 2\n            kq.append(lon)\n    return kq',
        hints: [
          'Cây phân đoạn lặp đặt lá từ n đến 2*n - 1, sửa lá thì cập nhật ngược về 1.',
          'Khi hỏi đoạn [l, r] đóng hai đầu, đặt l = x + n và r = y + n + 1.',
        ],
      },
    ),
    prog(
      'b22-22',
      'Tra cứu từ và tiền tố trên cây tiền tố',
      'Từ điển động',
      'Viết hàm tra_cuu_tu(lenh) xử lí lần lượt các lệnh trên một từ điển ban đầu rỗng: ("A", w) thêm từ w vào từ điển, ("T", w) trả về True nếu từ w đúng nguyên vẹn có trong từ điển, ("D", p) trả về True nếu có ít nhất một từ bắt đầu bằng p. Trả về danh sách các giá trị bool cho các lệnh "T" và "D".',
      'Dùng cây tiền tố: mỗi nút là một từ điển, đánh dấu hết từ bằng khóa "#". Tiền tố p tồn tại nếu đi hết các ký tự của p mà không bị đứt (và cây không rỗng).',
      {
        fn: [
          [
            'tra_cuu_tu([("A", "anh"), ("T", "an"), ("D", "an"), ("A", "an"), ("T", "an")])',
            '[False, True, True]',
          ],
          ['tra_cuu_tu([("D", ""), ("A", "a"), ("D", "")])', '[False, True]', 'Tiền tố rỗng khi từ điển trống.'],
          ['tra_cuu_tu([("A", "cat"), ("T", "cat"), ("T", "ca"), ("T", "cats")])', '[True, False, False]'],
          ['tra_cuu_tu([("A", "x")])', '[]', 'Không có lệnh truy vấn.'],
        ],
        large: [
          [
            'sum(tra_cuu_tu([("A", "tu" + str(i)) for i in range(2000)] + [("D", "tu1") for _ in range(1000)] + [("T", "tu999") for _ in range(1000)]))',
            '2000',
            'Nhiều thao tác thêm và tra cứu.',
          ],
        ],
        sol: 'def tra_cuu_tu(lenh):\n    goc = {}\n    kq = []\n    for loai, s in lenh:\n        if loai == "A":\n            nut = goc\n            for c in s:\n                nut = nut.setdefault(c, {})\n            nut["#"] = True\n        else:\n            nut = goc\n            ok = bool(goc)\n            for c in s:\n                if c not in nut:\n                    ok = False\n                    break\n                nut = nut[c]\n            if loai == "T":\n                kq.append(ok and "#" in nut)\n            else:\n                kq.append(ok)\n    return kq',
        hints: [
          'Lệnh "T" cần đi hết s và nút cuối phải có khóa "#".',
          'Lệnh "D" chỉ cần đi hết s trên cây (nhớ kiểm tra từ điển chưa rỗng nếu p là xâu rỗng).',
        ],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b22-23',
      'Cộng đoạn và hỏi điểm bằng Fenwick',
      'Dùng mảng hiệu trên cây Fenwick để cộng v vào cả đoạn [l, r] rồi hỏi giá trị tại một điểm. Kết quả là gì?',
      'n = 5\nc = [0] * (n + 2)\ndef them(i, v):\n    while i <= n:\n        c[i] += v\n        i += i & -i\ndef hoi(i):\n    s = 0\n    while i > 0:\n        s += c[i]\n        i -= i & -i\n    return s\nfor l, r, v in [(1, 3, 4), (2, 5, 2)]:\n    them(l, v)\n    them(r + 1, -v)\nprint(hoi(1), hoi(2), hoi(4))',
      ['4 6 2', '4 2 2', '4 6 0', '4 4 2'],
      'Sau hai lệnh cộng đoạn, mảng là [4, 6, 6, 2, 2] nên tại các vị trí 1, 2, 4 lần lượt là 4, 6, 2.',
    ),
    prog(
      'b22-24',
      'Tổng nhỏ nhất mọi đoạn con',
      'Tổng giá trị nhỏ nhất của mọi đoạn',
      'Cho danh sách số nguyên a (có tối đa 20000 phần tử). Viết hàm tong_min_doan(a) trả về tổng của min(a[l..r]) qua mọi đoạn liên tiếp 0 <= l <= r < len(a), lấy dư cho 1000000007.',
      'Với mỗi phần tử a[i], đếm số đoạn con nhận a[i] làm giá trị nhỏ nhất đầu tiên từ trái sang bằng cách tìm phần tử nhỏ hơn hẳn gần nhất bên trái và nhỏ hơn hoặc bằng gần nhất bên phải.',
      {
        fn: [
          ['tong_min_doan([3, 1, 2, 4])', '17'],
          ['tong_min_doan([2, 2, 2])', '12', 'Các số bằng nhau cần tránh đếm trùng đoạn.'],
          ['tong_min_doan([5])', '5'],
          ['tong_min_doan([])', '0', 'Danh sách rỗng.'],
        ],
        large: [
          [
            'tong_min_doan([(i * 37) % 1000 + 1 for i in range(20000)])',
            '418018440',
            '20000 phần tử: duyệt mọi cặp l, r sẽ quá chậm.',
          ],
        ],
        sol: 'M = 1000000007\n\ndef tong_min_doan(a):\n    n = len(a)\n    trai = [0] * n\n    st = []\n    for i in range(n):\n        while st and a[st[-1]] >= a[i]:\n            st.pop()\n        trai[i] = i - st[-1] if st else i + 1\n        st.append(i)\n    phai = [0] * n\n    st = []\n    for i in range(n - 1, -1, -1):\n        while st and a[st[-1]] > a[i]:\n            st.pop()\n        phai[i] = st[-1] - i if st else n - i\n        st.append(i)\n    return sum(a[i] * trai[i] * phai[i] for i in range(n)) % M',
        hints: [
          'Một bên dùng >=, bên kia dùng > để mỗi đoạn con có đúng một phần tử nhỏ nhất đại diện.',
          'Số đoạn nhận a[i] làm nhỏ nhất là trai[i] * phai[i].',
        ],
      },
    ),
    prog(
      'b22-25',
      'Theo dõi số thành phần và nhóm lớn nhất',
      'Thống kê nhóm sau từng lần nối',
      'Có n đỉnh đánh số từ 0 đến n - 1, ban đầu tách rời nhau. Cho danh sách cạnh canh gồm các cặp (u, v) được thêm lần lượt. Viết hàm thong_ke_nhom(n, canh) trả về danh sách các cặp (so_nhom, lon_nhat) sau mỗi lần thêm một cạnh: so_nhom là số thành phần liên thông hiện tại, lon_nhat là kích thước nhóm lớn nhất.',
      'Duy trì biến đếm số nhóm và biến kích thước lớn nhất. Mỗi khi gộp hai đại diện khác nhau, giảm số nhóm đi 1 và cập nhật kích thước lớn nhất.',
      {
        fn: [
          ['thong_ke_nhom(4, [(0, 1), (2, 3), (0, 1), (1, 2)])', '[(3, 2), (2, 2), (2, 2), (1, 4)]'],
          ['thong_ke_nhom(1, [(0, 0)])', '[(1, 1)]', 'Một đỉnh tự nối chính nó.'],
          ['thong_ke_nhom(5, [])', '[]', 'Không có cạnh nào được thêm.'],
          ['thong_ke_nhom(5, [(0, 1), (1, 2), (3, 4)])', '[(4, 2), (3, 3), (2, 3)]'],
        ],
        large: [
          [
            'thong_ke_nhom(5000, [(i, i + 1) for i in range(4999)])[-1]',
            '(1, 5000)',
            '5000 đỉnh và 4999 cạnh.',
          ],
        ],
        sol: 'def thong_ke_nhom(n, canh):\n    cha = list(range(n))\n    sl = [1] * n\n    so_nhom = n\n    lon_nhat = 1 if n > 0 else 0\n\n    def tim(x):\n        while cha[x] != x:\n            cha[x] = cha[cha[x]]\n            x = cha[x]\n        return x\n\n    kq = []\n    for u, v in canh:\n        a, b = tim(u), tim(v)\n        if a != b:\n            if sl[a] < sl[b]:\n                a, b = b, a\n            cha[b] = a\n            sl[a] += sl[b]\n            so_nhom -= 1\n            if sl[a] > lon_nhat:\n                lon_nhat = sl[a]\n        kq.append((so_nhom, lon_nhat))\n    return kq',
        hints: [
          'Ban đầu so_nhom = n và lon_nhat = 1 (nếu n > 0).',
          'Nếu a == b (hai đỉnh đã cùng nhóm), giữ nguyên so_nhom và lon_nhat rồi vẫn ghi nhận vào kết quả.',
        ],
      },
    ),
    prog(
      'b22-26',
      'Cây phân đoạn tính ước chung lớn nhất',
      'Truy vấn GCD trên đoạn',
      'Cho danh sách số nguyên dương a (đánh số từ 0) và danh sách lenh gồm hai loại: ("S", i, x) gán a[i] = x, và ("G", l, r) hỏi ước chung lớn nhất của các phần tử từ l đến r (kể cả hai đầu). Viết hàm truy_van_gcd(a, lenh) trả về danh sách các câu trả lời. Có thể có tới 10000 phần tử và 5000 lệnh.',
      'Dùng cây phân đoạn lặp với math.gcd. Giá trị trung hòa của phép gcd là 0 vì gcd(0, x) = x.',
      {
        fn: [
          ['truy_van_gcd([6, 12, 18, 9], [("G", 0, 2), ("G", 1, 3), ("S", 2, 15), ("G", 1, 3)])', '[6, 3, 3]'],
          ['truy_van_gcd([14], [("G", 0, 0), ("S", 0, 21), ("G", 0, 0)])', '[14, 21]'],
          ['truy_van_gcd([4, 8], [("S", 0, 12)])', '[]', 'Không có lệnh hỏi.'],
          ['truy_van_gcd([10, 15, 25, 35], [("G", 0, 3), ("G", 2, 3)])', '[5, 5]'],
        ],
        large: [
          [
            'sum(truy_van_gcd([((i * 17) % 100 + 1) * 6 for i in range(10000)], [(("S", (i * 11) % 10000, ((i * 23) % 100 + 1) * 4) if i % 2 == 0 else ("G", (i * 5) % 5000, (i * 5) % 5000 + 49)) for i in range(5000)]))',
            '5308',
            '10000 phần tử và 5000 lệnh.',
          ],
        ],
        sol: 'from math import gcd\n\ndef truy_van_gcd(a, lenh):\n    n = len(a)\n    t = [0] * n + list(a)\n    for i in range(n - 1, 0, -1):\n        t[i] = gcd(t[2 * i], t[2 * i + 1])\n    kq = []\n    for loai, x, y in lenh:\n        if loai == "S":\n            i = x + n\n            t[i] = y\n            while i > 1:\n                i //= 2\n                t[i] = gcd(t[2 * i], t[2 * i + 1])\n        else:\n            l, r = x + n, y + n + 1\n            g = 0\n            while l < r:\n                if l % 2:\n                    g = gcd(g, t[l])\n                    l += 1\n                if r % 2:\n                    r -= 1\n                    g = gcd(g, t[r])\n                l //= 2\n                r //= 2\n            kq.append(g)\n    return kq',
        hints: [
          'math.gcd(0, x) luôn bằng x nên khởi tạo đáp án tạm g = 0 khi hỏi đoạn.',
          'Phép gcd có tính kết hợp và giao hoán nên dùng cây phân đoạn lặp rất gọn.',
        ],
      },
    ),
    prog(
      'b22-27',
      'Đếm xâu con phân biệt bằng cây tiền tố',
      'Số xâu con khác nhau',
      'Cho xâu ký tự s (độ dài tối đa 250). Viết hàm dem_xau_con(s) trả về số lượng xâu con liên tiếp khác rỗng và khác nhau đôi một của s bằng cách đưa các hậu tố vào cây tiền tố.',
      'Mỗi nút mới được tạo ra khi chèn lần lượt từng hậu tố s[i:] vào cây tiền tố tương ứng với đúng một xâu con khác nhau chưa từng xuất hiện.',
      {
        fn: [
          ['dem_xau_con("aba")', '5'],
          ['dem_xau_con("aaaa")', '4', 'Chỉ có a, aa, aaa, aaaa.'],
          ['dem_xau_con("")', '0', 'Xâu rỗng không có xâu con khác rỗng.'],
          ['dem_xau_con("abc")', '6'],
        ],
        large: [
          ['dem_xau_con(("abacaba" * 35)[:240])', '1652', 'Xâu dài 240 ký tự.'],
        ],
        sol: 'def dem_xau_con(s):\n    goc = {}\n    dem = 0\n    for i in range(len(s)):\n        nut = goc\n        for j in range(i, len(s)):\n            c = s[j]\n            if c not in nut:\n                nut[c] = {}\n                dem += 1\n            nut = nut[c]\n    return dem',
        hints: [
          'Với mỗi điểm bắt đầu i, đi dọc theo s[i], s[i + 1], ... trên cây tiền tố.',
          'Mỗi lần phải tạo nút con mới, tăng biến đếm thêm 1.',
        ],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    prog(
      'b22-28',
      'Kruskal với các cạnh có sẵn',
      'Nối thêm cáp ít tốn nhất',
      'Có n hòn đảo đánh số từ 0 đến n - 1. Một số cặp đảo đã có sẵn cầu miễn phí trong danh sách da_co (gồm các cặp (u, v)). Danh sách de_xuat gồm các tuyến cáp dự kiến (u, v, phi). Viết hàm noi_bo_sung(n, da_co, de_xuat) trả về chi phí nhỏ nhất để mọi đảo đều thông nhau, hoặc -1 nếu không thể nối hết. Có thể có tới 5000 đảo.',
      'Dùng DSU gộp trước toàn bộ các cặp trong da_co, sau đó chạy Kruskal trên de_xuat được sắp xếp theo chi phí tăng dần.',
      {
        fn: [
          ['noi_bo_sung(4, [(0, 1)], [(1, 2, 5), (2, 3, 2), (0, 2, 3), (1, 3, 10)])', '5'],
          ['noi_bo_sung(3, [(0, 1), (1, 2)], [(0, 2, 10)])', '0', 'Tất cả đã thông nhau từ trước.'],
          ['noi_bo_sung(4, [(0, 1)], [(2, 3, 4)])', '-1', 'Không thể nối thông toàn bộ.'],
          ['noi_bo_sung(1, [], [])', '0', 'Chỉ có một đảo.'],
        ],
        large: [
          [
            'noi_bo_sung(5000, [(i, i + 1) for i in range(0, 4998, 2)], [(i, i + 1, 3) for i in range(1, 4999, 2)] + [(0, 4999, 1)])',
            '7498',
            '5000 đảo với nhiều cạnh có sẵn.',
          ],
        ],
        sol: 'def noi_bo_sung(n, da_co, de_xuat):\n    cha = list(range(n))\n\n    def tim(x):\n        while cha[x] != x:\n            cha[x] = cha[cha[x]]\n            x = cha[x]\n        return x\n\n    nhom = n\n    for u, v in da_co:\n        a, b = tim(u), tim(v)\n        if a != b:\n            cha[a] = b\n            nhom -= 1\n    tong = 0\n    for u, v, phi in sorted(de_xuat, key=lambda c: c[2]):\n        if nhom == 1:\n            break\n        a, b = tim(u), tim(v)\n        if a != b:\n            cha[a] = b\n            tong += phi\n            nhom -= 1\n    return tong if nhom == 1 else -1',
        hints: [
          'Đếm biến nhom bắt đầu từ n; mỗi lần gộp thành công hai đại diện khác nhau thì giảm nhom đi 1.',
          'Gộp hết da_co trước (có thể có chu trình trong da_co nên vẫn phải kiểm tra a != b), rồi mới xét de_xuat.',
        ],
      },
    ),
    prog(
      'b22-29',
      'Hai cây Fenwick cộng đoạn và hỏi tổng đoạn',
      'Cộng đoạn, hỏi tổng đoạn',
      'Một dãy gồm n số (đánh số từ 1 đến n), ban đầu mọi số đều bằng 0. Danh sách lenh gồm hai loại: ("+", l, r, v) cộng thêm v vào tất cả các số từ vị trí l đến r, và ("?", l, r) hỏi tổng các số từ vị trí l đến r. Viết hàm cong_doan_hoi_tong(n, lenh) trả về danh sách các câu trả lời. Có thể có n tới 20000 và 5000 lệnh.',
      'Dùng hai cây Fenwick b1 và b2: tổng các phần tử từ 1 đến x bằng x * tong(b1, x) - tong(b2, x).',
      {
        fn: [
          ['cong_doan_hoi_tong(5, [("+", 1, 3, 2), ("+", 2, 5, 3), ("?", 1, 5), ("?", 2, 4)])', '[18, 13]'],
          ['cong_doan_hoi_tong(4, [("?", 1, 4)])', '[0]'],
          ['cong_doan_hoi_tong(3, [("+", 1, 3, 5), ("+", 2, 2, -4), ("?", 1, 3)])', '[11]', 'v có thể âm.'],
          ['cong_doan_hoi_tong(3, [("+", 1, 2, 7)])', '[]', 'Không có câu hỏi nào.'],
        ],
        large: [
          [
            'sum(cong_doan_hoi_tong(20000, [(("+", 1, 20000, 1) if i % 2 == 0 else ("?", 1, i + 1)) for i in range(5000)]))',
            '10422917500',
            '20000 phần tử và 5000 lệnh.',
          ],
        ],
        sol: 'def cong_doan_hoi_tong(n, lenh):\n    b1 = [0] * (n + 2)\n    b2 = [0] * (n + 2)\n\n    def them(b, i, v):\n        while i <= n:\n            b[i] += v\n            i += i & -i\n\n    def tong(b, i):\n        s = 0\n        while i > 0:\n            s += b[i]\n            i -= i & -i\n        return s\n\n    def tien_to(x):\n        return x * tong(b1, x) - tong(b2, x)\n\n    kq = []\n    for loai, l, r, *du in lenh:\n        if loai == "+":\n            v = du[0]\n            them(b1, l, v)\n            them(b1, r + 1, -v)\n            them(b2, l, v * (l - 1))\n            them(b2, r + 1, -v * r)\n        else:\n            kq.append(tien_to(r) - tien_to(l - 1))\n    return kq',
        hints: [
          'Khi cộng v vào [l, r]: cập nhật b1 tại l (+v) và r + 1 (-v); cập nhật b2 tại l (+v * (l - 1)) và r + 1 (-v * r).',
          'Tổng tiền tố [1..x] là x * tong(b1, x) - tong(b2, x).',
        ],
      },
    ),
    prog(
      'b22-30',
      'Cây phân đoạn tổng đoạn con lớn nhất',
      'Đoạn con có tổng lớn nhất khi có cập nhật',
      'Cho danh sách số nguyên a (có thể chứa số âm, đánh số từ 0) và danh sách lenh gồm hai loại: ("S", i, x) gán a[i] = x, và ("Q", l, r) hỏi tổng lớn nhất của một đoạn con liên tiếp KHÁC RỖNG nằm hoàn toàn trong [l, r]. Viết hàm doan_con_max(a, lenh) trả về danh sách các câu trả lời. Có thể có tới 5000 phần tử và 3000 lệnh.',
      'Mỗi nút của cây phân đoạn lưu 4 giá trị: (tổng cả đoạn, tiền tố lớn nhất, hậu tố lớn nhất, đoạn con lớn nhất). Khi gộp hai nửa cần giữ đúng thứ tự trái trước, phải sau.',
      {
        fn: [
          ['doan_con_max([-2, 3, -1, 4, -5], [("Q", 0, 4), ("S", 2, 2), ("Q", 0, 4), ("Q", 3, 4)])', '[6, 9, 4]'],
          ['doan_con_max([-5, -2, -8], [("Q", 0, 2), ("Q", 0, 0)])', '[-2, -5]', 'Mọi số đều âm, đoạn con phải khác rỗng.'],
          ['doan_con_max([1, 2], [("S", 0, 5)])', '[]', 'Không có câu hỏi nào.'],
          ['doan_con_max([4, -1, 2, 1], [("Q", 1, 3), ("S", 1, -10), ("Q", 0, 3)])', '[3, 4]'],
        ],
        large: [
          [
            'sum(doan_con_max([(i * 73) % 201 - 100 for i in range(5000)], [(("S", (i * 19) % 5000, (i * 31) % 201 - 100) if i % 2 == 0 else ("Q", (i * 7) % 4900, (i * 7) % 4900 + 100)) for i in range(3000)]))',
            '745216',
            '5000 phần tử và 3000 lệnh.',
          ],
        ],
        sol: 'def doan_con_max(a, lenh):\n    n = len(a)\n\n    def gop(x, y):\n        if x is None:\n            return y\n        if y is None:\n            return x\n        return (\n            x[0] + y[0],\n            max(x[1], x[0] + y[1]),\n            max(y[2], y[0] + x[2]),\n            max(x[3], y[3], x[2] + y[1]),\n        )\n\n    t = [None] * n + [(v, v, v, v) for v in a]\n    for i in range(n - 1, 0, -1):\n        t[i] = gop(t[2 * i], t[2 * i + 1])\n\n    kq = []\n    for loai, x, y in lenh:\n        if loai == "S":\n            i = x + n\n            t[i] = (y, y, y, y)\n            while i > 1:\n                i //= 2\n                t[i] = gop(t[2 * i], t[2 * i + 1])\n        else:\n            l, r = x + n, y + n + 1\n            trai = phai = None\n            while l < r:\n                if l % 2:\n                    trai = gop(trai, t[l])\n                    l += 1\n                if r % 2:\n                    r -= 1\n                    phai = gop(t[r], phai)\n                l //= 2\n                r //= 2\n            kq.append(gop(trai, phai)[3])\n    return kq',
        hints: [
          'Phép gộp không giao hoán: khi hỏi đoạn bằng cây lặp, gom phần bên trái vào trai = gop(trai, t[l]) và phần bên phải vào phai = gop(t[r], phai), rồi cuối cùng lấy gop(trai, phai)[3].',
          'Mỗi lá có giá trị v tương ứng với bộ (v, v, v, v).',
        ],
      },
    ),
  ]),
];
