import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';

export const bank22b: Exercise[] = [
  ...level<Exercise>(1, [
    quiz(
      'b22-31',
      'Tính lũy đẳng trong bảng thưa',
      'Vì sao bảng thưa (Sparse Table) trả lời truy vấn min/max/gcd trên đoạn [l, r] trong thời gian O(1) bằng hai đoạn chồng lấn nhau, nhưng không làm được như vậy với phép tính tổng?',
      [
        'Vì min/max/gcd có tính lũy đẳng (gộp phần tử trùng không đổi kết quả), còn phép cộng sẽ đếm gấp đôi phần giao nhau',
        'Vì bảng thưa không thể lưu số lớn hơn 100',
        'Vì phép cộng không có tính giao hoán',
        'Vì độ dài hai đoạn phủ [l, r] luôn là số lẻ',
      ],
      'Với hai khối dài 2^k phủ [l, r], phần giao ở giữa được xét hai lần: min(x, x) = x và gcd(x, x) = x nên kết quả không đổi, nhưng x + x = 2x làm sai tổng.',
    ),
    prog(
      'b22-32',
      'Kiểm tra liên thông bằng nhóm rời nhau',
      'Hai đỉnh có cùng nhóm không',
      'Có n đỉnh đánh số từ 0 đến n - 1, ban đầu tách rời nhau. Danh sách lenh gồm hai loại: ("G", u, v) gộp hai nhóm chứa u và v, và ("?", u, v) hỏi u và v hiện có thuộc cùng một nhóm hay không. Viết hàm hoi_lien_thong(n, lenh) trả về danh sách các giá trị bool cho các lệnh "?". Có thể có tới 5000 đỉnh và 5000 lệnh.',
      'Dùng mảng cha kết hợp rút ngắn đường đi trong hàm tim(x). Hai đỉnh cùng nhóm khi và chỉ khi tim(u) == tim(v).',
      {
        fn: [
          ['hoi_lien_thong(4, [("G", 0, 1), ("?", 0, 1), ("?", 1, 2), ("G", 1, 2), ("?", 0, 2)])', '[True, False, True]'],
          ['hoi_lien_thong(3, [("?", 0, 0), ("?", 0, 2)])', '[True, False]', 'Một đỉnh luôn cùng nhóm với chính nó.'],
          ['hoi_lien_thong(4, [("G", 0, 1), ("G", 2, 3)])', '[]', 'Không có lệnh hỏi nào.'],
          ['hoi_lien_thong(5, [("G", 0, 2), ("G", 2, 4), ("G", 1, 3), ("?", 0, 4), ("?", 0, 3)])', '[True, False]'],
        ],
        large: [
          [
            'sum(hoi_lien_thong(5000, [("G", i, i + 1) for i in range(0, 4998, 2)] + [("?", i, i + 1) for i in range(4999)]))',
            '2499',
            '5000 đỉnh và gần 7500 lệnh: cần rút ngắn đường đi khi tìm đại diện.',
          ],
        ],
        sol: 'def hoi_lien_thong(n, lenh):\n    cha = list(range(n))\n\n    def tim(x):\n        while cha[x] != x:\n            cha[x] = cha[cha[x]]\n            x = cha[x]\n        return x\n\n    kq = []\n    for loai, u, v in lenh:\n        a, b = tim(u), tim(v)\n        if loai == "G":\n            if a != b:\n                cha[a] = b\n        else:\n            kq.append(a == b)\n    return kq',
        hints: [
          'Khởi tạo cha = list(range(n)) và rút ngắn đường đi bằng cha[x] = cha[cha[x]].',
          'Chỉ gộp khi a != b; lệnh "?" đưa biểu thức a == b vào danh sách kết quả.',
        ],
        mustUse: ['while', 'if', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b22-33',
      'Truy vấn min bằng bảng thưa',
      'Bảng thưa st[k][i] lưu giá trị nhỏ nhất của 2^k phần tử liên tiếp bắt đầu từ i. Kết quả in ra là gì?',
      'a = [6, 2, 7, 1, 5, 4]\nn = len(a)\nst = [a[:]]\nbuoc = 1\nwhile buoc * 2 <= n:\n    truoc = st[-1]\n    st.append([min(truoc[i], truoc[i + buoc]) for i in range(n - buoc * 2 + 1)])\n    buoc *= 2\n\ndef rmq(l, r):\n    j = (r - l + 1).bit_length() - 1\n    return min(st[j][l], st[j][r - (1 << j) + 1])\n\nprint(rmq(0, 2), rmq(1, 4), rmq(4, 5))',
      ['2 1 4', '2 2 4', '6 1 5', '2 1 5'],
      'min(a[0..2]) = min(6, 2, 7) = 2; min(a[1..4]) = min(2, 7, 1, 5) = 1; min(a[4..5]) = min(5, 4) = 4.',
    ),
    fill(
      'b22-34',
      'Tìm vị trí thứ k bằng nhảy nhị phân trên Fenwick',
      'Cây Fenwick bit lưu tần suất của các số 1..5 (ứng với dãy [2, 1, 2, 1, 2]). Ta muốn tìm chỉ số nhỏ nhất có tổng tiền tố >= k = 3 (kết quả 2). Điền phép so sánh đúng:',
      'bit = [0, 2, 3, 2, 6, 2]\nn, k, pos = 5, 3, 0\nfor step in (4, 2, 1):\n    if pos + step <= n and bit[pos + step] {{0}} k:\n        pos += step\n        k -= bit[pos]\nprint(pos + 1)',
      ['<', '<=', '>', '=='],
      'Dùng dấu < để chỉ tiến tới các khối có tổng nhỏ hơn hẳn k; khi dừng lại, pos giữ tổng tiền tố lớn nhất < k nên vị trí thứ k là pos + 1.',
    ),
    prog(
      'b22-35',
      'Ngăn xếp đơn điệu trên mảng vòng tròn',
      'Số lớn hơn kế tiếp trên vòng tròn',
      'Cho danh sách số nguyên a xếp thành vòng tròn (sau phần tử cuối quay lại phần tử đầu). Viết hàm lon_hon_vong_tron(a) trả về danh sách cùng độ dài: với mỗi vị trí, ghi giá trị phần tử đầu tiên lớn hơn hẳn nó khi đi thuận chiều từ trái sang phải và được vòng lại tối đa một lượt; nếu không có thì ghi -1. Có thể có tới 20000 phần tử.',
      'Duyệt chỉ số i từ 0 đến 2*n - 1, lấy giá trị a[i % n] để mô phỏng mảng nhân đôi. Chỉ đưa i vào ngăn xếp trong lượt đầu (i < n).',
      {
        fn: [
          ['lon_hon_vong_tron([1, 2, 1])', '[2, -1, 2]'],
          ['lon_hon_vong_tron([3, 2, 1])', '[-1, 3, 3]'],
          ['lon_hon_vong_tron([4, 4, 4])', '[-1, -1, -1]', 'Bằng nhau chưa phải là lớn hơn hẳn.'],
          ['lon_hon_vong_tron([])', '[]', 'Danh sách rỗng.'],
          ['lon_hon_vong_tron([5, 4, 3, 6, 1])', '[6, 6, 6, -1, 5]'],
        ],
        large: [
          [
            'sum(lon_hon_vong_tron([(i * 37) % 10000 for i in range(20000)]))',
            '100708312',
            '20000 phần tử: cần duyệt tuyến tính bằng ngăn xếp đơn điệu.',
          ],
        ],
        sol: 'def lon_hon_vong_tron(a):\n    n = len(a)\n    kq = [-1] * n\n    st = []\n    for i in range(2 * n):\n        x = a[i % n]\n        while st and a[st[-1]] < x:\n            kq[st.pop()] = x\n        if i < n:\n            st.append(i)\n    return kq',
        hints: [
          'Lặp i trong range(2 * n) và dùng x = a[i % n].',
          'Chỉ gọi st.append(i) khi i < n để mỗi vị trí được tìm đáp án đúng một lần.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b22-36',
      'Cây Fenwick cộng đoạn và hỏi điểm',
      'Cộng lên đoạn, hỏi một vị trí',
      'Một dãy gồm n số (đánh số từ 1 đến n), ban đầu mọi số đều bằng 0. Danh sách lenh gồm hai loại: ("+", l, r, v) cộng v vào mọi vị trí từ l đến r (v có thể âm), và ("?", i) hỏi giá trị hiện tại tại vị trí i. Viết hàm cong_doan_hoi_diem(n, lenh) trả về danh sách các câu trả lời. Có thể có n tới 20000 và 10000 lệnh.',
      'Duy trì mảng hiệu bằng cây Fenwick: cộng v vào [l, r] tương ứng them(l, v) và them(r + 1, -v). Giá trị tại i chính là tổng tiền tố hoi(i).',
      {
        fn: [
          ['cong_doan_hoi_diem(5, [("+", 1, 3, 4), ("+", 2, 5, 2), ("?", 1), ("?", 2), ("?", 4)])', '[4, 6, 2]'],
          ['cong_doan_hoi_diem(4, [("?", 2), ("+", 1, 4, -5), ("?", 4)])', '[0, -5]', 'v có thể âm.'],
          ['cong_doan_hoi_diem(3, [("+", 1, 2, 7)])', '[]', 'Không có câu hỏi nào.'],
          ['cong_doan_hoi_diem(6, [("+", 3, 3, 9), ("?", 2), ("?", 3), ("?", 4)])', '[0, 9, 0]', 'Đoạn chỉ gồm một vị trí.'],
        ],
        large: [
          [
            'sum(cong_doan_hoi_diem(20000, [(("+", (i % 10000) + 1, (i % 10000) + 5000, (i % 7) - 3) if i % 2 == 0 else ("?", (i * 3) % 20000 + 1)) for i in range(10000)]))',
            '-3339',
            '20000 phần tử và 10000 lệnh: cộng trực tiếp từng phần tử sẽ quá chậm.',
          ],
        ],
        sol: 'def cong_doan_hoi_diem(n, lenh):\n    c = [0] * (n + 2)\n\n    def them(i, v):\n        while i <= n:\n            c[i] += v\n            i += i & -i\n\n    def hoi(i):\n        s = 0\n        while i > 0:\n            s += c[i]\n            i -= i & -i\n        return s\n\n    kq = []\n    for op in lenh:\n        if op[0] == "+":\n            _, l, r, v = op\n            them(l, v)\n            them(r + 1, -v)\n        else:\n            kq.append(hoi(op[1]))\n    return kq',
        hints: [
          'Cấp phát c = [0] * (n + 2) để cập nhật r + 1 an toàn khi r == n.',
          'Với lệnh "+", gọi them(l, v) và them(r + 1, -v); với lệnh "?", gọi hoi(i).',
        ],
        mustUse: ['while', 'if', 'return'],
      },
    ),
    prog(
      'b22-37',
      'Cây phân đoạn tính XOR trên đoạn',
      'Cập nhật điểm và hỏi XOR',
      'Cho danh sách số nguyên không âm a (đánh số từ 0) và danh sách lenh gồm hai loại: ("S", i, x) gán a[i] = x, và ("X", l, r) hỏi kết quả phép XOR (^) của toàn bộ các phần tử từ l đến r (kể cả hai đầu). Viết hàm truy_van_xor(a, lenh) trả về danh sách kết quả các lệnh "X". Có thể có tới 10000 phần tử và 6000 lệnh.',
      'Dùng cây phân đoạn lặp với phép toán ^ (giá trị trung hòa là 0 vì 0 ^ x = x).',
      {
        fn: [
          ['truy_van_xor([1, 2, 3, 4], [("X", 0, 2), ("S", 1, 5), ("X", 0, 2), ("X", 3, 3)])', '[0, 7, 4]'],
          ['truy_van_xor([7], [("X", 0, 0), ("S", 0, 12), ("X", 0, 0)])', '[7, 12]'],
          ['truy_van_xor([3, 5], [("S", 0, 9)])', '[]', 'Không có lệnh hỏi.'],
          ['truy_van_xor([8, 8, 8, 8], [("X", 0, 3), ("X", 0, 2)])', '[0, 8]', 'Chẵn số giống nhau XOR bằng 0.'],
        ],
        large: [
          [
            'sum(truy_van_xor([(i * 19) % 1024 for i in range(10000)], [(("S", (i * 13) % 10000, (i * 29) % 1024) if i % 2 == 0 else ("X", (i * 7) % 5000, (i * 7) % 5000 + 2500)) for i in range(6000)]))',
            '1554116',
            '10000 phần tử và 6000 lệnh.',
          ],
        ],
        sol: 'def truy_van_xor(a, lenh):\n    n = len(a)\n    t = [0] * n + list(a)\n    for i in range(n - 1, 0, -1):\n        t[i] = t[2 * i] ^ t[2 * i + 1]\n    kq = []\n    for loai, x, y in lenh:\n        if loai == "S":\n            i = x + n\n            t[i] = y\n            while i > 1:\n                i //= 2\n                t[i] = t[2 * i] ^ t[2 * i + 1]\n        else:\n            l, r = x + n, y + n + 1\n            res = 0\n            while l < r:\n                if l % 2:\n                    res ^= t[l]\n                    l += 1\n                if r % 2:\n                    r -= 1\n                    res ^= t[r]\n                l //= 2\n                r //= 2\n            kq.append(res)\n    return kq',
        hints: [
          'Dựng mảng t kích thước 2 * n, đặt lá từ chỉ số n trở đi.',
          'Khởi tạo res = 0 khi hỏi đoạn [l, r] đóng hai đầu (r = y + n + 1).',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b22-38',
      'Bảng thưa hỏi giá trị nhỏ nhất tĩnh',
      'RMQ tĩnh trong O(1)',
      'Cho danh sách số nguyên tĩnh a (không thay đổi, có thể chứa số âm, đánh số từ 0) và danh sách truy_van gồm các cặp (l, r) với 0 <= l <= r < len(a). Viết hàm rmq_tinh(a, truy_van) trả về danh sách giá trị nhỏ nhất trên từng đoạn [l, r] bằng bảng thưa (Sparse Table). Có thể có 8000 phần tử và 15000 truy vấn.',
      'Tiền xử lí st[k][i] = min trên đoạn dài 2^k bắt đầu tại i. Mỗi truy vấn chọn k = (r - l + 1).bit_length() - 1 và lấy min của hai khối dài 2^k phủ kín [l, r].',
      {
        fn: [
          ['rmq_tinh([6, 2, 7, 1, 5, 4], [(0, 2), (1, 4), (4, 5), (2, 2)])', '[2, 1, 4, 7]'],
          ['rmq_tinh([-5, -2, -9, -1], [(0, 1), (0, 3), (3, 3)])', '[-5, -9, -1]', 'Tất cả phần tử đều âm.'],
          ['rmq_tinh([42], [(0, 0)])', '[42]', 'Dãy chỉ có một phần tử.'],
          ['rmq_tinh([1, 2, 3], [])', '[]', 'Không có truy vấn nào.'],
        ],
        large: [
          [
            'sum(rmq_tinh([(i * 97 + 13) % 10000 - 5000 for i in range(8000)], [((i * 17) % 6000, (i * 17) % 6000 + (i % 1500)) for i in range(15000)]))',
            '-73050715',
            '8000 phần tử và 15000 truy vấn: quét từng đoạn sẽ quá chậm.',
          ],
        ],
        sol: 'def rmq_tinh(a, truy_van):\n    n = len(a)\n    st = [list(a)]\n    buoc = 1\n    while buoc * 2 <= n:\n        truoc = st[-1]\n        st.append([min(truoc[i], truoc[i + buoc]) for i in range(n - buoc * 2 + 1)])\n        buoc *= 2\n    kq = []\n    for l, r in truy_van:\n        k = (r - l + 1).bit_length() - 1\n        kq.append(min(st[k][l], st[k][r - (1 << k) + 1]))\n    return kq',
        hints: [
          'Tầng k được dựng từ tầng k - 1 bằng min(truoc[i], truoc[i + buoc]) với buoc = 2^(k-1).',
          'Với đoạn [l, r], k = (r - l + 1).bit_length() - 1 đảm bảo 2^k <= r - l + 1 < 2^(k+1).',
        ],
        mustUse: ['while', 'for', 'return'],
      },
    ),
    prog(
      'b22-39',
      'Hai hàng đợi đơn điệu trên cửa sổ trượt',
      'Biên độ dao động của cửa sổ',
      'Cho danh sách số nguyên a và số nguyên k (1 <= k <= len(a)). Biên độ của một cửa sổ là hiệu giữa giá trị lớn nhất và giá trị nhỏ nhất trong cửa sổ đó. Viết hàm bien_do_cua_so(a, k) trả về danh sách biên độ của mọi cửa sổ k phần tử liên tiếp từ trái sang phải. Có thể có tới 20000 phần tử.',
      'Dùng đồng thời hai hàng đợi hai đầu: q_lon giảm dần để giữ vị trí lớn nhất, q_nho tăng dần để giữ vị trí nhỏ nhất. Biên độ là a[q_lon[0]] - a[q_nho[0]].',
      {
        fn: [
          ['bien_do_cua_so([1, 3, -1, -3, 5, 3, 6, 7], 3)', '[4, 6, 8, 8, 3, 4]'],
          ['bien_do_cua_so([5, 5, 5, 5], 2)', '[0, 0, 0]', 'Các số bằng nhau có biên độ 0.'],
          ['bien_do_cua_so([4, -2, 9], 1)', '[0, 0, 0]', 'Cửa sổ độ dài 1 luôn có biên độ 0.'],
          ['bien_do_cua_so([-10, -3, -7, -1], 2)', '[7, 4, 6]', 'Mọi phần tử đều âm.'],
        ],
        large: [
          [
            'sum(bien_do_cua_so([(i * 53) % 1000 - 500 for i in range(20000)], 500))',
            '19453319',
            '20000 phần tử với k = 500.',
          ],
        ],
        sol: 'from collections import deque\n\ndef bien_do_cua_so(a, k):\n    q_lon = deque()\n    q_nho = deque()\n    kq = []\n    for i, x in enumerate(a):\n        while q_lon and a[q_lon[-1]] <= x:\n            q_lon.pop()\n        q_lon.append(i)\n        if q_lon[0] <= i - k:\n            q_lon.popleft()\n        while q_nho and a[q_nho[-1]] >= x:\n            q_nho.pop()\n        q_nho.append(i)\n        if q_nho[0] <= i - k:\n            q_nho.popleft()\n        if i >= k - 1:\n            kq.append(a[q_lon[0]] - a[q_nho[0]])\n    return kq',
        hints: [
          'Hàng đợi q_lon bỏ cuối khi a[q_lon[-1]] <= x; hàng đợi q_nho bỏ cuối khi a[q_nho[-1]] >= x.',
          'Loại phần tử hết hạn khi chỉ số ở đầu <= i - k ở cả hai hàng đợi.',
        ],
        mustUse: ['import', 'while', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b22-40',
      'Quên nhân độ dài đoạn khi đẩy nhãn lười',
      'Hàm day(i, dai) đẩy nhãn cộng lười lz[i] = 3 từ nút cha (phủ 4 phần tử) xuống hai nút con (mỗi con phủ 2 phần tử). Tổng hai nút con phải là 8 8 nhưng lại in 5 5. Sửa dòng 4:',
      't = [0, 4, 2, 2, 1, 1, 1, 1]\nlz = [0, 3, 0, 0, 0, 0, 0, 0]\ndef day(i, dai):\n    if lz[i]:\n        for c in (2 * i, 2 * i + 1):\n            t[c] += lz[i]\n            lz[c] += lz[i]\n        lz[i] = 0\nday(1, 4)\nprint(t[2], t[3])',
      6,
      ['Không có thông báo lỗi, nhưng in ra 5 5 thay vì 8 8', 'Mỗi nút con quản lí dai // 2 phần tử nên tổng của nó tăng thêm lz[i] * (dai // 2).'],
      [
        '            t[c] += lz[i] * (dai // 2)',
        '            t[c] += lz[i]',
        '            t[c] += lz[i] * dai',
        '            t[c] = lz[i] * (dai // 2)',
      ],
      '8 8',
      'Khi cộng lz[i] vào mọi phần tử thuộc nút con độ dài dai // 2, tổng nút con phải cộng thêm lz[i] * (dai // 2), trong khi nhãn lười lz[c] vẫn chỉ cộng lz[i].',
    ),
    order(
      'b22-41',
      'Nhảy nhị phân tìm vị trí thứ k trên Fenwick',
      'Đề cho sẵn bit = [0, 1, 2, 1, 4, 1, 2, 1], n = 7, k = 6 (mảng gốc gồm bảy số 1). Sắp xếp và thụt lề để tìm chỉ số 1-based của phần tử thứ k:',
      'pos = 0\nfor step in (4, 2, 1):\n    if pos + step <= n and bit[pos + step] < k:\n        pos += step\n        k -= bit[pos]\nprint(pos + 1)',
      '6',
      'Duyệt bước nhảy giảm dần theo lũy thừa của 2. Nếu nhảy thêm step vẫn có tổng nhỏ hơn k thì cập nhật pos trước rồi trừ đi bit[pos] khỏi k.',
      { verify: { before: 'bit = [0, 1, 2, 1, 4, 1, 2, 1]\nn = 7\nk = 6' } },
    ),
    prog(
      'b22-42',
      'DSU ngoại tuyến khi xóa cạnh dần',
      'Đếm thành phần khi phá cầu',
      'Đồ thị vô hướng có n đỉnh (0..n-1) và danh sách canh gồm các cạnh (u, v) đánh số từ 0. Danh sách xoa gồm các chỉ số cạnh phân biệt bị phá lần lượt từng cạnh một. Viết hàm lien_thong_sau_xoa(n, canh, xoa) trả về danh sách cùng độ dài với xoa: phần tử thứ i là số thành phần liên thông ngay SAU khi phá cạnh thứ xoa[i]. Có thể có tới 5000 đỉnh.',
      'DSU không xóa cạnh trực tiếp được nên ta xử lí ngược thời gian: bắt đầu từ trạng thái sau khi đã phá hết mọi cạnh trong xoa, rồi lần lượt thêm ngược lại các cạnh bị phá.',
      {
        fn: [
          ['lien_thong_sau_xoa(4, [(0, 1), (1, 2), (2, 3)], [1, 0])', '[2, 3]'],
          ['lien_thong_sau_xoa(3, [(0, 1), (1, 2), (0, 2)], [2, 1])', '[1, 2]', 'Phá cạnh trên chu trình không làm tăng số nhóm.'],
          ['lien_thong_sau_xoa(3, [(0, 1)], [])', '[]', 'Không phá cạnh nào.'],
          ['lien_thong_sau_xoa(5, [(0, 1), (2, 3), (3, 4)], [0, 1, 2])', '[3, 4, 5]'],
        ],
        large: [
          [
            'sum(lien_thong_sau_xoa(5000, [(i, i + 1) for i in range(4999)] + [(0, 4999)], list(range(0, 5000, 2))))',
            '3126250',
            '5000 đỉnh với 2500 lần xóa cạnh.',
          ],
        ],
        sol: 'def lien_thong_sau_xoa(n, canh, xoa):\n    cha = list(range(n))\n    sl = [1] * n\n\n    def tim(x):\n        while cha[x] != x:\n            cha[x] = cha[cha[x]]\n            x = cha[x]\n        return x\n\n    nhom = n\n\n    def gop(u, v):\n        nonlocal nhom\n        a, b = tim(u), tim(v)\n        if a != b:\n            if sl[a] < sl[b]:\n                a, b = b, a\n            cha[b] = a\n            sl[a] += sl[b]\n            nhom -= 1\n\n    bi_xoa = set(xoa)\n    for i, (u, v) in enumerate(canh):\n        if i not in bi_xoa:\n            gop(u, v)\n    kq = []\n    for idx in reversed(xoa):\n        kq.append(nhom)\n        u, v = canh[idx]\n        gop(u, v)\n    kq.reverse()\n    return kq',
        hints: [
          'Đưa các chỉ số trong xoa vào set để nhanh chóng gộp tất cả các cạnh không bị xóa trước.',
          'Duyệt reversed(xoa): ghi nhận nhom trước, rồi mới gọi gop(u, v) để khôi phục cạnh; cuối cùng đảo ngược kq.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b22-43',
      'DSU chẵn lẻ kiểm tra đồ thị hai phía',
      'Cạnh đầu tiên phá vỡ tính hai phía',
      'Có n đỉnh đánh số từ 0 đến n - 1 và danh sách canh gồm các cạnh vô hướng (u, v) được thêm lần lượt. Viết hàm kiem_tra_hai_phia(n, canh) trả về chỉ số (từ 0) của cạnh ĐẦU TIÊN làm đồ thị không còn là đồ thị hai phía (xuất hiện chu trình độ dài lẻ), hoặc -1 nếu toàn bộ đồ thị vẫn là hai phía. Có thể có tới 5000 đỉnh.',
      'Dùng DSU có trọng số chẵn lẻ: mau[x] lưu XOR giữa màu của x và cha[x] (không nén đường để công thức ngắn gọn, gộp theo kích thước giữ độ cao O(log n)). Nếu hai đỉnh cùng gốc và cùng độ chẵn lẻ thì cạnh nối tạo chu trình lẻ.',
      {
        fn: [
          ['kiem_tra_hai_phia(3, [(0, 1), (1, 2), (0, 2)])', '2'],
          ['kiem_tra_hai_phia(4, [(0, 1), (1, 2), (2, 3), (3, 0)])', '-1', 'Chu trình độ dài chẵn vẫn là hai phía.'],
          ['kiem_tra_hai_phia(2, [(0, 0)])', '0', 'Cạnh tự nối là chu trình độ dài 1 (lẻ).'],
          ['kiem_tra_hai_phia(4, [(0, 1), (2, 3), (1, 2), (0, 3)])', '-1'],
        ],
        large: [
          [
            'kiem_tra_hai_phia(5000, [(i, i + 1) for i in range(4999)] + [(0, 4998)])',
            '4999',
            '5000 đỉnh nối thành chuỗi dài rồi khép chu trình lẻ ở cạnh cuối.',
          ],
        ],
        sol: 'def kiem_tra_hai_phia(n, canh):\n    cha = list(range(n))\n    sl = [1] * n\n    mau = [0] * n\n\n    def tim(x):\n        p = 0\n        while cha[x] != x:\n            p ^= mau[x]\n            x = cha[x]\n        return x, p\n\n    for idx, (u, v) in enumerate(canh):\n        ru, pu = tim(u)\n        rv, pv = tim(v)\n        if ru == rv:\n            if pu == pv:\n                return idx\n        else:\n            if sl[ru] < sl[rv]:\n                ru, rv = rv, ru\n                pu, pv = pv, pu\n            cha[rv] = ru\n            mau[rv] = pu ^ pv ^ 1\n            sl[ru] += sl[rv]\n    return -1',
        hints: [
          'Hàm tim(x) đi lên gốc và XOR dồn mau[x] để thu được độ chẵn lẻ p giữa x và gốc.',
          'Khi gộp rv dưới ru để u và v khác màu nhau, đặt mau[rv] = pu ^ pv ^ 1.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b22-44',
      'Đếm số nhỏ hơn ở bên phải bằng Fenwick',
      'Số phần tử nhỏ hơn phía sau',
      'Cho danh sách số nguyên a (có thể chứa số âm hoặc rất lớn, độ dài tối đa 10000). Viết hàm dem_nho_hon_sau(a) trả về danh sách cùng độ dài: tại mỗi vị trí i, đếm số vị trí j > i sao cho a[j] < a[i].',
      'Nén giá trị trong a về thứ hạng 1..m, rồi duyệt ngược từ phải sang trái kết hợp cây Fenwick: tại mỗi phần tử, hỏi tổng tiền tố tong(r - 1) rồi cộng 1 vào vị trí r.',
      {
        fn: [
          ['dem_nho_hon_sau([5, 2, 6, 1])', '[2, 1, 1, 0]'],
          ['dem_nho_hon_sau([2, 2, 2])', '[0, 0, 0]', 'Bằng nhau không tính là nhỏ hơn hẳn.'],
          ['dem_nho_hon_sau([-1000000000, 1000000000, -5])', '[0, 1, 0]', 'Giá trị âm và rất lớn cần nén hạng.'],
          ['dem_nho_hon_sau([])', '[]', 'Danh sách rỗng.'],
        ],
        large: [
          [
            'sum(dem_nho_hon_sau([(i * 97) % 10000 - 5000 for i in range(10000)]))',
            '24766368',
            '10000 phần tử: duyệt hai vòng lặp lồng nhau sẽ quá chậm.',
          ],
        ],
        sol: 'def dem_nho_hon_sau(a):\n    hang = {v: i + 1 for i, v in enumerate(sorted(set(a)))}\n    m = len(hang)\n    c = [0] * (m + 1)\n\n    def them(i):\n        while i <= m:\n            c[i] += 1\n            i += i & -i\n\n    def tong(i):\n        s = 0\n        while i > 0:\n            s += c[i]\n            i -= i & -i\n        return s\n\n    kq = [0] * len(a)\n    for i in range(len(a) - 1, -1, -1):\n        r = hang[a[i]]\n        kq[i] = tong(r - 1)\n        them(r)\n    return kq',
        hints: [
          'Tạo từ điển nén hạng hang = {v: i + 1 for i, v in enumerate(sorted(set(a)))}.',
          'Duyệt i từ len(a) - 1 về 0: kq[i] = tong(hang[a[i]] - 1) rồi gọi them(hang[a[i]]).',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b22-45',
      'Tìm phần tử nhỏ thứ k bằng Fenwick',
      'Tập đa hợp động hỏi số nhỏ thứ k',
      'Duy trì một tập đa hợp (cho phép trùng lặp) gồm các số nguyên từ 1 đến m (m >= 1). Danh sách lenh gồm ba loại: ("+", x) thêm một bản sao của x, ("-", x) xóa một bản sao của x (đảm bảo x đang có trong tập), và ("?", k) hỏi giá trị nhỏ thứ k trong tập (1 <= k <= số phần tử hiện có). Viết hàm thu_k_dong(m, lenh) trả về danh sách các câu trả lời. Có thể có m tới 10000 và 10000 lệnh.',
      'Lưu tần suất mỗi giá trị trong cây Fenwick. Để tìm số nhỏ thứ k trong O(log m), dùng nhảy nhị phân từ lũy thừa lớn nhất của 2 không vượt quá m xuống 1.',
      {
        fn: [
          ['thu_k_dong(5, [("+", 3), ("+", 1), ("+", 3), ("?", 1), ("?", 2), ("?", 3), ("-", 1), ("?", 1)])', '[1, 3, 3, 3]'],
          ['thu_k_dong(1, [("+", 1), ("?", 1), ("-", 1), ("+", 1), ("?", 1)])', '[1, 1]', 'Miền giá trị chỉ gồm số 1.'],
          ['thu_k_dong(10, [("+", 5), ("+", 2)])', '[]', 'Không có truy vấn hỏi.'],
          ['thu_k_dong(8, [("+", 8), ("+", 4), ("+", 4), ("?", 2), ("-", 4), ("?", 2)])', '[4, 8]'],
        ],
        large: [
          [
            'sum(thu_k_dong(10000, [("+", (i * 37) % 10000 + 1) for i in range(5000)] + [("?", i % 5000 + 1) for i in range(5000)]))',
            '24662500',
            '10000 lệnh trên miền giá trị 1..10000.',
          ],
        ],
        sol: 'def thu_k_dong(m, lenh):\n    c = [0] * (m + 1)\n    buoc_dau = 1 << (m.bit_length() - 1)\n\n    def them(i, v):\n        while i <= m:\n            c[i] += v\n            i += i & -i\n\n    def tim_k(k):\n        pos = 0\n        buoc = buoc_dau\n        while buoc > 0:\n            if pos + buoc <= m and c[pos + buoc] < k:\n                pos += buoc\n                k -= c[pos]\n            buoc >>= 1\n        return pos + 1\n\n    kq = []\n    for loai, x in lenh:\n        if loai == "+":\n            them(x, 1)\n        elif loai == "-":\n            them(x, -1)\n        else:\n            kq.append(tim_k(x))\n    return kq',
        hints: [
          'Khởi tạo bước nhảy đầu buoc_dau = 1 << (m.bit_length() - 1).',
          'Khi c[pos + buoc] < k, dịch pos += buoc rồi trừ k -= c[pos]. Cuối cùng trả về pos + 1.',
        ],
        mustUse: ['while', 'if', 'return'],
      },
    ),
    prog(
      'b22-46',
      'Bảng thưa hỏi ước chung lớn nhất tĩnh',
      'GCD trên đoạn tĩnh trong O(1)',
      'Cho danh sách số nguyên dương tĩnh a (đánh số từ 0) và danh sách truy_van gồm các cặp (l, r) với 0 <= l <= r < len(a). Viết hàm gcd_tinh(a, truy_van) trả về danh sách ước chung lớn nhất của từng đoạn [l, r] bằng bảng thưa (Sparse Table). Có thể có tới 8000 phần tử và 15000 truy vấn.',
      'Phép gcd có tính lũy đẳng (gcd(x, x) = x) nên bảng thưa trả lời mỗi đoạn trong O(1) sau bước tiền xử lí O(n log n).',
      {
        fn: [
          ['gcd_tinh([6, 12, 18, 9, 15], [(0, 2), (1, 3), (2, 4), (3, 3)])', '[6, 3, 3, 9]'],
          ['gcd_tinh([7, 13, 19], [(0, 2), (0, 1)])', '[1, 1]', 'Các số nguyên tố cùng nhau.'],
          ['gcd_tinh([24], [(0, 0)])', '[24]', 'Chỉ có một phần tử.'],
          ['gcd_tinh([10, 20], [])', '[]', 'Không có truy vấn.'],
        ],
        large: [
          [
            'sum(gcd_tinh([((i * 13) % 50 + 1) * 6 for i in range(8000)], [((i * 19) % 6000, (i * 19) % 6000 + (i % 40) + 1) for i in range(15000)]))',
            '90000',
            '8000 phần tử và 15000 truy vấn GCD.',
          ],
        ],
        sol: 'import math\n\ndef gcd_tinh(a, truy_van):\n    n = len(a)\n    st = [list(a)]\n    buoc = 1\n    gcd = math.gcd\n    while buoc * 2 <= n:\n        truoc = st[-1]\n        st.append([gcd(truoc[i], truoc[i + buoc]) for i in range(n - buoc * 2 + 1)])\n        buoc *= 2\n    kq = []\n    for l, r in truy_van:\n        k = (r - l + 1).bit_length() - 1\n        kq.append(gcd(st[k][l], st[k][r - (1 << k) + 1]))\n    return kq',
        hints: [
          'Dùng math.gcd để ghép hai nửa ở tầng trước khi dựng bảng thưa.',
          'Truy vấn [l, r] lấy gcd của st[k][l] và st[k][r - (1 << k) + 1] với k = (r - l + 1).bit_length() - 1.',
        ],
        mustUse: ['import', 'while', 'return'],
      },
    ),
    prog(
      'b22-47',
      'Gợi ý tự động trên cây tiền tố',
      'Top k từ theo thứ tự từ điển',
      'Cho danh sách từ tu_dien (chỉ gồm chữ cái thường, có thể trùng nhau), danh sách tiền tố tien_to, và số nguyên không âm k. Viết hàm goi_y_tu(tu_dien, tien_to, k) trả về danh sách kết quả cho từng tiền tố p: tối đa k từ PHÂN BIỆT trong tu_dien bắt đầu bằng p, sắp xếp theo thứ tự từ điển tăng dần. Nếu không có từ nào khớp thì trả về [].',
      'Dựng cây tiền tố với khóa "#" đánh dấu hết từ. Với mỗi tiền tố p, đi xuống nút tương ứng rồi duyệt DFS các nhánh con theo thứ tự chữ cái tăng dần, dừng ngay khi thu đủ k từ.',
      {
        fn: [
          ['goi_y_tu(["xe", "xanh", "xay", "xa", "ban", "xanh"], ["xa", "x", "z"], 2)', "[['xa', 'xanh'], ['xa', 'xanh'], []]"],
          ['goi_y_tu(["b", "a", "ab"], [""], 2)', "[['a', 'ab']]", 'Tiền tố rỗng khớp với toàn bộ từ điển.'],
          ['goi_y_tu(["an", "anh"], ["an"], 0)', '[[]]', 'k = 0 trả về danh sách rỗng.'],
          ['goi_y_tu(["an", "anh"], ["an"], 5)', "[['an', 'anh']]", 'Ít hơn k từ khớp.'],
        ],
        large: [
          [
            'sum(len(x) for x in goi_y_tu(["tu" + str(i).zfill(4) for i in range(3000)], ["tu" + str(i % 30).zfill(2) for i in range(1000)], 5))',
            '5000',
            '3000 từ và 1000 tiền tố.',
          ],
        ],
        sol: 'def goi_y_tu(tu_dien, tien_to, k):\n    goc = {}\n    for tu in tu_dien:\n        nut = goc\n        for ch in tu:\n            nut = nut.setdefault(ch, {})\n        nut["#"] = True\n\n    def dfs(nut, tien, ket_qua):\n        if len(ket_qua) == k:\n            return\n        if "#" in nut:\n            ket_qua.append("".join(tien))\n        for ch in sorted(nut):\n            if ch != "#":\n                tien.append(ch)\n                dfs(nut[ch], tien, ket_qua)\n                tien.pop()\n                if len(ket_qua) == k:\n                    return\n\n    kq = []\n    for p in tien_to:\n        nut = goc\n        for ch in p:\n            if ch not in nut:\n                nut = None\n                break\n            nut = nut[ch]\n        if nut is None or k <= 0:\n            kq.append([])\n        else:\n            ds = []\n            dfs(nut, list(p), ds)\n            kq.append(ds)\n    return kq',
        hints: [
          'Dùng từ điển làm nút nên các từ trùng nhau tự động gộp vào cùng một dấu "#".',
          'Trong DFS, kiểm tra "#" trước (tiền tố ngắn đứng trước theo thứ tự từ điển), sau đó duyệt sorted(nut) và dừng khi đủ k từ.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b22-48',
      'Xóa từ và đếm tiền tố trên cây tiền tố',
      'Từ điển hỗ trợ thêm, xóa và đếm',
      'Quản lí một từ điển ban đầu rỗng (cho phép lưu nhiều bản sao của cùng một từ). Danh sách lenh gồm ba loại: ("A", w) thêm một bản sao của từ w, ("X", w) xóa đúng một bản sao của từ w nếu đang có trong từ điển (không có thì bỏ qua), và ("D", p) hỏi hiện có bao nhiêu từ (tính cả bản sao) bắt đầu bằng tiền tố p. Viết hàm tu_dien_xoa(lenh) trả về danh sách câu trả lời cho các lệnh "D".',
      'Mỗi nút lưu bộ đếm "#" (số từ đi qua nút) và "$" (số từ kết thúc đúng tại nút). Khi xóa từ w, đi hết đường dẫn để kiểm tra nut["$"] > 0 rồi mới giảm "$" ở cuối và giảm "#" dọc đường.',
      {
        fn: [
          ['tu_dien_xoa([("A", "an"), ("A", "an"), ("A", "anh"), ("D", "an"), ("X", "an"), ("D", "an"), ("X", "an"), ("D", "an")])', '[3, 2, 1]'],
          ['tu_dien_xoa([("A", "anh"), ("X", "an"), ("D", "an")])', '[1]', 'Không được xóa tiền tố khi từ "an" chưa từng được thêm.'],
          ['tu_dien_xoa([("D", ""), ("A", "a"), ("D", ""), ("X", "a"), ("D", "")])', '[0, 1, 0]', 'Tiền tố rỗng đếm tổng số từ đang có.'],
          ['tu_dien_xoa([("X", "khong")])', '[]', 'Xóa từ không tồn tại và không có truy vấn.'],
        ],
        large: [
          [
            'sum(tu_dien_xoa([("A", "ab" + str(i % 100)) for i in range(2000)] + [("X", "ab" + str(i % 100)) for i in range(1000)] + [("D", "ab" + str(i % 10)) for i in range(1000)]))',
            '100000',
            '4000 lệnh thêm, xóa, đếm trên cây tiền tố.',
          ],
        ],
        sol: 'def tu_dien_xoa(lenh):\n    goc = {"#": 0, "$": 0}\n    kq = []\n    for loai, s in lenh:\n        if loai == "A":\n            nut = goc\n            nut["#"] += 1\n            for c in s:\n                if c not in nut:\n                    nut[c] = {"#": 0, "$": 0}\n                nut = nut[c]\n                nut["#"] += 1\n            nut["$"] += 1\n        elif loai == "X":\n            nut = goc\n            duong = [goc]\n            for c in s:\n                if c not in nut or nut[c]["#"] == 0:\n                    nut = None\n                    break\n                nut = nut[c]\n                duong.append(nut)\n            if nut is not None and nut["$"] > 0:\n                nut["$"] -= 1\n                for x in duong:\n                    x["#"] -= 1\n        else:\n            nut = goc\n            for c in s:\n                if c not in nut or nut[c]["#"] == 0:\n                    nut = None\n                    break\n                nut = nut[c]\n            kq.append(nut["#"] if nut is not None else 0)\n    return kq',
        hints: [
          'Cần phân biệt hai bộ đếm: "#" cho số từ đi qua nút, "$" cho số từ kết thúc đúng tại nút.',
          'Chỉ giảm bộ đếm khi xác nhận nút cuối tồn tại và có nut["$"] > 0.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b22-49',
      'DSU có trọng số hiệu tiềm năng',
      'Mảng d[x] lưu hiệu val[x] - val[cha[x]]. Lệnh gan(u, v, w) kiểm tra hoặc áp đặt ràng buộc val[u] - val[v] = w. Kết quả in ra là gì?',
      'cha = [0, 1, 2, 3]\nd = [0, 0, 0, 0]\n\ndef tim(x):\n    if cha[x] != x:\n        goc = tim(cha[x])\n        d[x] += d[cha[x]]\n        cha[x] = goc\n    return cha[x]\n\ndef gan(u, v, w):\n    ru, rv = tim(u), tim(v)\n    if ru == rv:\n        return d[u] - d[v] == w\n    cha[ru] = rv\n    d[ru] = w + d[v] - d[u]\n    return True\n\nok1 = gan(0, 1, 5)\nok2 = gan(1, 2, -2)\nok3 = gan(0, 2, 4)\ntim(0)\ntim(2)\nprint(ok1, ok2, ok3, d[0] - d[2])',
      ['True True False 3', 'True True True 4', 'True True False 7', 'True True False -3'],
      'Từ val[0] - val[1] = 5 và val[1] - val[2] = -2 suy ra val[0] - val[2] = 3. Do đó ràng buộc thứ ba (bằng 4) bị mâu thuẫn và trả về False.',
    ),
    prog(
      'b22-50',
      'Tổng biên độ mọi đoạn con',
      'Tổng (max - min) của mọi đoạn con',
      'Cho danh sách số nguyên a (có thể chứa số âm, độ dài tối đa 20000). Biên độ của một đoạn con liên tiếp a[l..r] là max(a[l..r]) - min(a[l..r]). Viết hàm tong_bien_do_doan(a) trả về tổng biên độ của tất cả các đoạn con 0 <= l <= r < len(a), lấy dư cho 1000000007.',
      'Tách thành tổng(max mọi đoạn con) - tổng(min mọi đoạn con). Dùng ngăn xếp đơn điệu đếm số đoạn con nhận a[i] làm max (và làm min) duy nhất bằng cách một phía so sánh chặt, một phía không chặt.',
      {
        fn: [
          ['tong_bien_do_doan([1, 2, 3])', '4'],
          ['tong_bien_do_doan([1, 3, 3])', '4', 'Có phần tử trùng nhau cần tránh đếm lặp đoạn.'],
          ['tong_bien_do_doan([-2, 0, -4, 3])', '31', 'Có số âm.'],
          ['tong_bien_do_doan([])', '0', 'Danh sách rỗng.'],
        ],
        large: [
          [
            'tong_bien_do_doan([(i * 41) % 2000 - 1000 for i in range(20000)])',
            '995944820',
            '20000 phần tử: duyệt từng cặp đoạn con sẽ quá chậm.',
          ],
        ],
        sol: 'M = 1000000007\n\ndef tong_bien_do_doan(a):\n    n = len(a)\n\n    def tinh(la_max):\n        trai = [0] * n\n        st = []\n        for i in range(n):\n            while st and (a[st[-1]] <= a[i] if la_max else a[st[-1]] >= a[i]):\n                st.pop()\n            trai[i] = i - st[-1] if st else i + 1\n            st.append(i)\n        phai = [0] * n\n        st = []\n        for i in range(n - 1, -1, -1):\n            while st and (a[st[-1]] < a[i] if la_max else a[st[-1]] > a[i]):\n                st.pop()\n            phai[i] = st[-1] - i if st else n - i\n            st.append(i)\n        return sum(a[i] * trai[i] * phai[i] for i in range(n))\n\n    return (tinh(True) - tinh(False)) % M',
        hints: [
          'Tổng biên độ bằng tổng giá trị lớn nhất trừ tổng giá trị nhỏ nhất trên mọi đoạn con.',
          'Với phép max: bên trái bỏ <=, bên phải bỏ < (tương tự phép min: >= và >) để mỗi đoạn được tính đúng một lần.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b22-51',
      'DSU có trọng số kiểm tra hệ hiệu',
      'Hệ ràng buộc hiệu giữa các biến',
      'Có n biến số x[0]..x[n - 1] chưa biết giá trị. Danh sách lenh gồm hai loại: ("=", u, v, d) thêm ràng buộc x[u] - x[v] = d (nếu tương thích với các ràng buộc trước thì chấp nhận và trả về True; nếu mâu thuẫn thì bỏ qua và trả về False), và ("?", u, v) hỏi giá trị x[u] - x[v] nếu suy ra được, ngược lại trả về None. Viết hàm kiem_tra_hieu(n, lenh) trả về danh sách kết quả tương ứng cho mọi lệnh.',
      'Dùng DSU có trọng số: w[x] = x[x] - x[cha[x]]. Khi gộp hai cây, cập nhật w của gốc con theo hiệu của hai nút u, v và d. Nén đường đi cộng dồn w[x] += w[cha[x]].',
      {
        fn: [
          ['kiem_tra_hieu(3, [("=", 0, 1, 5), ("=", 1, 2, -2), ("?", 0, 2), ("=", 0, 2, 4), ("?", 0, 2)])', '[True, True, 3, False, 3]'],
          ['kiem_tra_hieu(3, [("?", 0, 1), ("?", 1, 1), ("=", 1, 1, 0), ("=", 1, 1, 3)])', '[None, 0, True, False]', 'Hiệu của một biến với chính nó luôn bằng 0.'],
          ['kiem_tra_hieu(4, [("=", 0, 1, 2), ("=", 2, 3, 4), ("?", 0, 3)])', '[True, True, None]', 'Hai thành phần chưa liên kết.'],
          ['kiem_tra_hieu(2, [])', '[]', 'Không có lệnh nào.'],
        ],
        large: [
          [
            'sum(0 if x is None else int(x) for x in kiem_tra_hieu(5000, [("=", i, i + 1, (i % 7) - 3) for i in range(4999)] + [("?", 0, 4999), ("=", 0, 4999, 0)]))',
            '4996',
            'Chuỗi 5000 biến và 5001 lệnh.',
          ],
        ],
        sol: 'def kiem_tra_hieu(n, lenh):\n    cha = list(range(n))\n    sl = [1] * n\n    w = [0] * n\n\n    def tim(x):\n        if cha[x] != x:\n            goc = tim(cha[x])\n            w[x] += w[cha[x]]\n            cha[x] = goc\n        return cha[x]\n\n    kq = []\n    for op in lenh:\n        if op[0] == "=":\n            _, u, v, d = op\n            ru, rv = tim(u), tim(v)\n            if ru == rv:\n                kq.append(w[u] - w[v] == d)\n            else:\n                if sl[ru] < sl[rv]:\n                    cha[ru] = rv\n                    w[ru] = d + w[v] - w[u]\n                    sl[rv] += sl[ru]\n                else:\n                    cha[rv] = ru\n                    w[rv] = w[u] - w[v] - d\n                    sl[ru] += sl[rv]\n                kq.append(True)\n        else:\n            _, u, v = op\n            ru, rv = tim(u), tim(v)\n            kq.append(w[u] - w[v] if ru == rv else None)\n    return kq',
        hints: [
          'Sau khi gọi tim(u) và tim(v), nếu ru == rv thì hiệu x[u] - x[v] chính bằng w[u] - w[v].',
          'Nếu gắn ru dưới rv để x[u] - x[v] = d, đặt w[ru] = d + w[v] - w[u]; ngược lại đặt w[rv] = w[u] - w[v] - d.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b22-52',
      'Cây Fenwick hai chiều',
      'Cộng ô và hỏi tổng hình chữ nhật',
      'Cho lưới số nguyên kích thước r x c (hàng 1..r, cột 1..c), ban đầu mọi ô đều bằng 0. Danh sách lenh gồm hai loại: ("+", x, y, v) cộng thêm v vào ô (x, y) (v có thể âm), và ("?", x1, y1, x2, y2) hỏi tổng các ô trong hình chữ nhật từ (x1, y1) đến (x2, y2). Viết hàm truy_van_luoi(r, c, lenh) trả về danh sách kết quả cho các lệnh "?". Có thể có lưới 150 x 150 và 5000 lệnh.',
      'Mở rộng cây Fenwick lên hai chiều với hai vòng lặp lồng nhau theo x và y. Tổng hình chữ nhật dùng công thức bù trừ bốn góc tiền tố.',
      {
        fn: [
          ['truy_van_luoi(3, 3, [("+", 1, 1, 5), ("+", 2, 3, 4), ("?", 1, 1, 2, 3), ("?", 2, 2, 3, 3)])', '[9, 4]'],
          ['truy_van_luoi(2, 2, [("?", 1, 1, 2, 2), ("+", 2, 2, -7), ("?", 2, 2, 2, 2)])', '[0, -7]', 'Giá trị cộng có thể âm.'],
          ['truy_van_luoi(4, 4, [("+", 2, 2, 10)])', '[]', 'Không có câu hỏi nào.'],
          ['truy_van_luoi(3, 4, [("+", 1, 4, 2), ("+", 3, 1, 3), ("+", 2, 2, 5), ("?", 1, 1, 3, 4), ("?", 2, 2, 2, 2)])', '[10, 5]'],
        ],
        large: [
          [
            'sum(truy_van_luoi(150, 150, [(("+", (i * 11) % 150 + 1, (i * 17) % 150 + 1, (i % 9) - 4) if i % 2 == 0 else ("?", 1, 1, (i * 7) % 150 + 1, (i * 13) % 150 + 1)) for i in range(5000)]))',
            '-28918',
            'Lưới 150 x 150 và 5000 lệnh.',
          ],
        ],
        sol: 'def truy_van_luoi(r, c, lenh):\n    bit = [[0] * (c + 1) for _ in range(r + 1)]\n\n    def them(x, y, v):\n        i = x\n        while i <= r:\n            hang = bit[i]\n            j = y\n            while j <= c:\n                hang[j] += v\n                j += j & -j\n            i += i & -i\n\n    def tong(x, y):\n        s = 0\n        i = x\n        while i > 0:\n            hang = bit[i]\n            j = y\n            while j > 0:\n                s += hang[j]\n                j -= j & -j\n            i -= i & -i\n        return s\n\n    kq = []\n    for op in lenh:\n        if op[0] == "+":\n            _, x, y, v = op\n            them(x, y, v)\n        else:\n            _, x1, y1, x2, y2 = op\n            kq.append(tong(x2, y2) - tong(x1 - 1, y2) - tong(x2, y1 - 1) + tong(x1 - 1, y1 - 1))\n    return kq',
        hints: [
          'Trong them và tong, giữ lại biến j = y bên trong vòng lặp i để không làm mất giá trị y.',
          'Tổng hình chữ nhật: tong(x2, y2) - tong(x1 - 1, y2) - tong(x2, y1 - 1) + tong(x1 - 1, y1 - 1).',
        ],
        mustUse: ['while', 'for', 'return'],
      },
    ),
    prog(
      'b22-53',
      'Đi bộ trên cây phân đoạn tìm vị trí >= x',
      'Vị trí đầu tiên đạt ngưỡng',
      'Cho danh sách số nguyên a không rỗng (đánh số từ 0). Danh sách lenh gồm hai loại: ("S", i, v) gán a[i] = v, và ("F", l, r, x) tìm chỉ số NHỎ NHẤT i trong đoạn [l, r] sao cho a[i] >= x (trả về -1 nếu không tồn tại). Viết hàm vi_tri_dau_tien(a, lenh) trả về danh sách kết quả các lệnh "F". Có thể có tới 10000 phần tử và 5000 lệnh.',
      'Dựng cây phân đoạn max với kích thước lũy thừa của 2. Khi tìm trong [l, r], đi xuống nút con trái trước, bỏ qua mọi nút không giao [l, r] hoặc có max < x.',
      {
        fn: [
          ['vi_tri_dau_tien([2, 7, 4, 9, 1], [("F", 0, 4, 5), ("F", 2, 4, 8), ("S", 3, 3), ("F", 2, 4, 8)])', '[1, 3, -1]'],
          ['vi_tri_dau_tien([-5, -2, -8], [("F", 0, 2, -3), ("F", 0, 2, 0)])', '[1, -1]', 'Có số âm và ngưỡng âm.'],
          ['vi_tri_dau_tien([10], [("F", 0, 0, 10), ("F", 0, 0, 11)])', '[0, -1]', 'Mảng chỉ có một phần tử.'],
          ['vi_tri_dau_tien([3, 3, 3], [("S", 1, 5)])', '[]', 'Không có câu hỏi nào.'],
        ],
        large: [
          [
            'sum(vi_tri_dau_tien([(i * 31) % 1000 for i in range(10000)], [(("S", (i * 19) % 10000, (i * 43) % 1000) if i % 2 == 0 else ("F", (i * 7) % 8000, 9999, 950 + (i % 60))) for i in range(5000)]))',
            '7971278',
            '10000 phần tử và 5000 lệnh.',
          ],
        ],
        sol: 'def vi_tri_dau_tien(a, lenh):\n    n = len(a)\n    sz = 1\n    while sz < n:\n        sz <<= 1\n    NEG = -10 ** 18\n    t = [NEG] * (2 * sz)\n    t[sz : sz + n] = a\n    for i in range(sz - 1, 0, -1):\n        t[i] = t[2 * i] if t[2 * i] >= t[2 * i + 1] else t[2 * i + 1]\n\n    def cap_nhat(i, v):\n        p = sz + i\n        t[p] = v\n        p >>= 1\n        while p:\n            t[p] = t[2 * p] if t[2 * p] >= t[2 * p + 1] else t[2 * p + 1]\n            p >>= 1\n\n    def tim(ql, qr, x):\n        stack = [(1, 0, sz - 1)]\n        while stack:\n            p, nl, nr = stack.pop()\n            if nr < ql or nl > qr or t[p] < x:\n                continue\n            if nl == nr:\n                return nl\n            mid = (nl + nr) >> 1\n            stack.append((2 * p + 1, mid + 1, nr))\n            stack.append((2 * p, nl, mid))\n        return -1\n\n    kq = []\n    for op in lenh:\n        if op[0] == "S":\n            cap_nhat(op[1], op[2])\n        else:\n            kq.append(tim(op[1], op[2], op[3]))\n    return kq',
        hints: [
          'Cắt nhánh ngay khi nr < ql or nl > qr or t[p] < x để đạt độ phức tạp O(log n).',
          'Nếu dùng ngăn xếp, đẩy nút con phải vào trước rồi nút con trái sau để luôn thăm trái trước.',
        ],
        mustUse: ['while', 'if', 'return'],
      },
    ),
    prog(
      'b22-54',
      'Cây tiền tố nhị phân tìm XOR lớn nhất',
      'Cặp số có XOR lớn nhất',
      'Cho danh sách số nguyên không âm a (0 <= a[i] < 2^30). Viết hàm max_xor_cap(a) trả về giá trị lớn nhất của a[i] ^ a[j] với i != j. Nếu danh sách có ít hơn 2 phần tử thì trả về 0. Có thể có tới 5000 phần tử.',
      'Chèn lần lượt các số theo từng bit từ cao xuống thấp vào cây tiền tố nhị phân. Trước khi chèn x, đi xuống nhánh bit ngược lại nếu tồn tại để tối đa hóa kết quả XOR.',
      {
        fn: [
          ['max_xor_cap([3, 10, 5, 25, 2, 8])', '28'],
          ['max_xor_cap([0, 0, 0])', '0', 'Tất cả phần tử đều bằng 0.'],
          ['max_xor_cap([7])', '0', 'Chỉ có một phần tử.'],
          ['max_xor_cap([1, 2, 4, 8, 16])', '24', 'Các lũy thừa của 2.'],
        ],
        large: [
          [
            'max_xor_cap([((i * 1103515245 + 12345) & 0x3FFFFFFF) for i in range(5000)])',
            '1073634265',
            '5000 số 30-bit: xét mọi cặp sẽ cần hơn 12 triệu phép tính.',
          ],
        ],
        sol: 'def max_xor_cap(a):\n    if len(a) < 2:\n        return 0\n    max_val = max(a)\n    if max_val == 0:\n        return 0\n    top = max_val.bit_length() - 1\n    c0 = [-1]\n    c1 = [-1]\n\n    def chen(x):\n        nut = 0\n        for b in range(top, -1, -1):\n            if (x >> b) & 1:\n                nxt = c1[nut]\n                if nxt == -1:\n                    nxt = len(c0)\n                    c1[nut] = nxt\n                    c0.append(-1)\n                    c1.append(-1)\n                nut = nxt\n            else:\n                nxt = c0[nut]\n                if nxt == -1:\n                    nxt = len(c0)\n                    c0[nut] = nxt\n                    c0.append(-1)\n                    c1.append(-1)\n                nut = nxt\n\n    chen(a[0])\n    tot = 0\n    for x in a[1:]:\n        nut = 0\n        cur = 0\n        for b in range(top, -1, -1):\n            if (x >> b) & 1:\n                if c0[nut] != -1:\n                    cur |= 1 << b\n                    nut = c0[nut]\n                else:\n                    nut = c1[nut]\n            else:\n                if c1[nut] != -1:\n                    cur |= 1 << b\n                    nut = c1[nut]\n                else:\n                    nut = c0[nut]\n        if cur > tot:\n            tot = cur\n        chen(x)\n    return tot',
        hints: [
          'Dùng hai mảng phẳng c0, c1 thay cho từ điển lồng nhau giúp cây tiền tố nhị phân rất nhanh và gọn.',
          'Chỉ cần duyệt từ bit cao nhất của max(a) xuống bit 0.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b22-55',
      'Hàng đợi đơn điệu trên tổng tiền tố',
      'Đoạn con ngắn nhất có tổng >= k',
      'Cho danh sách số nguyên a (có thể chứa số âm và số 0) và số nguyên dương k. Viết hàm doan_ngan_nhat_tong(a, k) trả về độ dài ngắn nhất của một đoạn con liên tiếp khác rỗng có tổng >= k, hoặc -1 nếu không có đoạn nào thỏa mãn. Có thể có tới 20000 phần tử.',
      'Tính mảng tổng tiền tố ps và giữ hàng đợi hai đầu các chỉ số có ps tăng dần. Với mỗi i, rút đầu hàng đợi khi ps[i] - ps[q[0]] >= k để cập nhật đáp án, rồi bỏ cuối khi ps[q[-1]] >= ps[i].',
      {
        fn: [
          ['doan_ngan_nhat_tong([2, -1, 2], 3)', '3'],
          ['doan_ngan_nhat_tong([1, 2], 4)', '-1'],
          ['doan_ngan_nhat_tong([84, -37, 32, 40, 95], 167)', '3', 'Số âm ở giữa làm hai cửa sổ trượt thông thường thất bại.'],
          ['doan_ngan_nhat_tong([-5, -2, -1], 1)', '-1', 'Toàn bộ phần tử âm.'],
        ],
        large: [
          [
            'doan_ngan_nhat_tong([(i % 10) - 4 for i in range(20000)], 50)',
            '75',
            '20000 phần tử có cả số âm và số dương.',
          ],
        ],
        sol: 'from collections import deque\n\ndef doan_ngan_nhat_tong(a, k):\n    n = len(a)\n    ps = [0] * (n + 1)\n    for i, x in enumerate(a):\n        ps[i + 1] = ps[i] + x\n    q = deque()\n    tot = n + 1\n    for i, s in enumerate(ps):\n        while q and s - ps[q[0]] >= k:\n            d = i - q.popleft()\n            if d < tot:\n                tot = d\n        while q and ps[q[-1]] >= s:\n            q.pop()\n        q.append(i)\n    return tot if tot <= n else -1',
        hints: [
          'Nếu i1 < i2 mà ps[i1] >= ps[i2], thì i1 không bao giờ tốt hơn i2 cho các vị trí j phía sau (vừa xa hơn vừa cho tổng nhỏ hơn).',
          'Mỗi khi s - ps[q[0]] >= k, popleft() khỏi q vì mọi j > i dù ghép được với q[0] cũng chỉ tạo đoạn dài hơn.',
        ],
        mustUse: ['import', 'while', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b22-56',
      'Vì sao DSU hoàn tác không nén đường đi',
      'Trong DSU có hoàn tác (rollback) kết hợp cây phân đoạn theo thời gian, vì sao thường dùng gộp theo kích thước/hạng và KHÔNG dùng nén đường đi?',
      [
        'Vì nén đường đi sửa nhiều con trỏ cha trong một lần tìm nên khó hoàn tác nhanh, trong khi gộp theo kích thước vẫn đảm bảo độ sâu O(log n)',
        'Vì nén đường đi không giữ đúng các đại diện của đồ thị',
        'Vì gộp theo kích thước giúp hàm tìm chạy trong thời gian O(1)',
        'Vì Python không hỗ trợ lưu ngăn xếp khi dùng nén đường đi',
      ],
      'Khi không nén đường đi, mỗi lần gộp chỉ thay đổi đúng một cha[b] và một sl[a], nên hoàn tác tốn O(1) mỗi bước trong khi tìm đại diện vẫn chỉ O(log n).',
    ),
    prog(
      'b22-57',
      'Cây phân đoạn lười cộng đoạn và hỏi min',
      'Cộng đoạn, hỏi giá trị nhỏ nhất',
      'Cho danh sách số nguyên a không rỗng (đánh số từ 0, có thể âm). Danh sách lenh gồm hai loại: ("+", l, r, v) cộng thêm v vào mọi phần tử trong đoạn [l, r], và ("?", l, r) hỏi giá trị NHỎ NHẤT trong đoạn [l, r]. Viết hàm cay_luoi_min(a, lenh) trả về danh sách câu trả lời cho các lệnh "?". Có thể có tới 5000 phần tử và 3000 lệnh.',
      'Dùng cây phân đoạn cập nhật lười: mỗi nút giữ giá trị min của đoạn và nhãn cộng lười lz. Khi cộng v vào cả một nút, cả t[p] và lz[p] đều cộng thêm v.',
      {
        fn: [
          ['cay_luoi_min([5, 2, 8, 3, 6], [("?", 0, 4), ("+", 1, 3, 4), ("?", 0, 4), ("+", 0, 4, -10), ("?", 2, 4)])', '[2, 5, -4]'],
          ['cay_luoi_min([-4, -1, -9], [("+", 2, 2, 10), ("?", 0, 2)])', '[-4]', 'Mảng có số âm và cộng lên một điểm.'],
          ['cay_luoi_min([7], [("+", 0, 0, -2), ("?", 0, 0)])', '[5]', 'Mảng một phần tử.'],
          ['cay_luoi_min([1, 2, 3], [("+", 0, 1, 5)])', '[]', 'Không có câu hỏi nào.'],
        ],
        large: [
          [
            'sum(cay_luoi_min([(i * 23) % 1000 - 500 for i in range(5000)], [(("+", (i * 7) % 4000, (i * 7) % 4000 + 900, (i % 11) - 5) if i % 2 == 0 else ("?", (i * 13) % 4000, (i * 13) % 4000 + 900)) for i in range(3000)]))',
            '-763307',
            '5000 phần tử và 3000 lệnh cộng đoạn/hỏi min.',
          ],
        ],
        sol: 'def cay_luoi_min(a, lenh):\n    n = len(a)\n    sz = 1\n    while sz < n:\n        sz <<= 1\n    INF = 10 ** 18\n    t = [INF] * (2 * sz)\n    lz = [0] * (2 * sz)\n    t[sz : sz + n] = a\n    for i in range(sz - 1, 0, -1):\n        t[i] = t[2 * i] if t[2 * i] < t[2 * i + 1] else t[2 * i + 1]\n\n    def day(p):\n        val = lz[p]\n        if val:\n            l = 2 * p\n            r = l + 1\n            t[l] += val\n            lz[l] += val\n            t[r] += val\n            lz[r] += val\n            lz[p] = 0\n\n    def cong(ql, qr, v):\n        def dfs(p, nl, nr):\n            if ql <= nl and nr <= qr:\n                t[p] += v\n                lz[p] += v\n                return\n            day(p)\n            mid = (nl + nr) >> 1\n            if ql <= mid:\n                dfs(2 * p, nl, mid)\n            if qr > mid:\n                dfs(2 * p + 1, mid + 1, nr)\n            t[p] = t[2 * p] if t[2 * p] < t[2 * p + 1] else t[2 * p + 1]\n        dfs(1, 0, sz - 1)\n\n    def hoi(ql, qr):\n        def dfs(p, nl, nr):\n            if ql <= nl and nr <= qr:\n                return t[p]\n            day(p)\n            mid = (nl + nr) >> 1\n            res = INF\n            if ql <= mid:\n                x = dfs(2 * p, nl, mid)\n                if x < res:\n                    res = x\n            if qr > mid:\n                x = dfs(2 * p + 1, mid + 1, nr)\n                if x < res:\n                    res = x\n            return res\n        return dfs(1, 0, sz - 1)\n\n    kq = []\n    for op in lenh:\n        if op[0] == "+":\n            cong(op[1], op[2], op[3])\n        else:\n            kq.append(hoi(op[1], op[2]))\n    return kq',
        hints: [
          'Cộng v cho toàn bộ một đoạn làm min của đoạn đó tăng đúng v (không nhân độ dài đoạn).',
          'Nhớ gọi day(p) trước khi đi xuống con và xóa lz[p] = 0 sau khi đẩy.',
        ],
        mustUse: ['while', 'if', 'return'],
      },
    ),
    prog(
      'b22-58',
      'Cây phân đoạn lười gán đoạn và hỏi tổng',
      'Gán cả đoạn, hỏi tổng đoạn',
      'Cho danh sách số nguyên a không rỗng (đánh số từ 0, có thể âm). Danh sách lenh gồm hai loại: ("=", l, r, v) gán TẤT CẢ phần tử trong đoạn [l, r] thành giá trị v, và ("?", l, r) hỏi tổng các phần tử trong đoạn [l, r]. Viết hàm gan_doan_hoi_tong(a, lenh) trả về danh sách câu trả lời cho các lệnh "?". Có thể có tới 5000 phần tử và 3000 lệnh.',
      'Dùng cây phân đoạn cập nhật lười với giá trị đánh dấu None cho nhãn lz[p] (vì v có thể là 0 hoặc số âm). Khi đẩy nhãn gán xuống con dài nua, ghi đè t[con] = val * nua và lz[con] = val.',
      {
        fn: [
          ['gan_doan_hoi_tong([1, 2, 3, 4, 5], [("?", 0, 4), ("=", 1, 3, 10), ("?", 0, 4), ("=", 2, 4, 0), ("?", 0, 4)])', '[15, 36, 11]'],
          ['gan_doan_hoi_tong([5, -3, 2], [("=", 0, 2, -4), ("?", 0, 1), ("?", 2, 2)])', '[-8, -4]', 'Gán giá trị âm cho cả đoạn.'],
          ['gan_doan_hoi_tong([8], [("=", 0, 0, 0), ("?", 0, 0)])', '[0]', 'Gán về 0 cần phân biệt với chưa có nhãn lười.'],
          ['gan_doan_hoi_tong([1, 2], [("=", 0, 1, 7)])', '[]', 'Không có câu hỏi nào.'],
        ],
        large: [
          [
            'sum(gan_doan_hoi_tong([(i * 19) % 100 - 50 for i in range(5000)], [(("=", (i * 7) % 4000, (i * 7) % 4000 + 800, (i % 21) - 10) if i % 2 == 0 else ("?", (i * 13) % 4000, (i * 13) % 4000 + 800)) for i in range(3000)]))',
            '-68305',
            '5000 phần tử và 3000 lệnh gán đoạn/hỏi tổng.',
          ],
        ],
        sol: 'def gan_doan_hoi_tong(a, lenh):\n    n = len(a)\n    sz = 1\n    while sz < n:\n        sz <<= 1\n    t = [0] * (2 * sz)\n    lz = [None] * (2 * sz)\n    t[sz : sz + n] = a\n    for i in range(sz - 1, 0, -1):\n        t[i] = t[2 * i] + t[2 * i + 1]\n\n    def day(p, dai):\n        val = lz[p]\n        if val is not None:\n            nua = dai >> 1\n            l = 2 * p\n            r = l + 1\n            t[l] = val * nua\n            lz[l] = val\n            t[r] = val * nua\n            lz[r] = val\n            lz[p] = None\n\n    def gan(ql, qr, v):\n        def dfs(p, nl, nr):\n            if ql <= nl and nr <= qr:\n                t[p] = v * (nr - nl + 1)\n                lz[p] = v\n                return\n            day(p, nr - nl + 1)\n            mid = (nl + nr) >> 1\n            if ql <= mid:\n                dfs(2 * p, nl, mid)\n            if qr > mid:\n                dfs(2 * p + 1, mid + 1, nr)\n            t[p] = t[2 * p] + t[2 * p + 1]\n        dfs(1, 0, sz - 1)\n\n    def hoi(ql, qr):\n        def dfs(p, nl, nr):\n            if ql <= nl and nr <= qr:\n                return t[p]\n            day(p, nr - nl + 1)\n            mid = (nl + nr) >> 1\n            s = 0\n            if ql <= mid:\n                s += dfs(2 * p, nl, mid)\n            if qr > mid:\n                s += dfs(2 * p + 1, mid + 1, nr)\n            return s\n        return dfs(1, 0, sz - 1)\n\n    kq = []\n    for op in lenh:\n        if op[0] == "=":\n            gan(op[1], op[2], op[3])\n        else:\n            kq.append(hoi(op[1], op[2]))\n    return kq',
        hints: [
          'Khởi tạo mảng lười lz bằng None và luôn kiểm tra val is not None (đừng dùng if val: vì v có thể bằng 0).',
          'Nhãn gán mới ghi đè hoàn toàn nhãn cũ ở nút con: lz[c] = val và t[c] = val * (dai // 2).',
        ],
        mustUse: ['while', 'if', 'return'],
      },
    ),
    prog(
      'b22-59',
      'Kết nối động bằng DSU hoàn tác',
      'Đếm thành phần khi thêm và xóa cạnh',
      'Có n đỉnh đánh số từ 0 đến n - 1, ban đầu không có cạnh nào. Danh sách lenh gồm ba loại: ("+", u, v) thêm một bản sao của cạnh vô hướng (u, v), ("-", u, v) xóa đúng một bản sao của cạnh (u, v) nếu đang tồn tại (nếu chưa có thì bỏ qua), và ("?",) hỏi số thành phần liên thông hiện tại. Viết hàm dem_nhom_dong(n, lenh) trả về danh sách câu trả lời cho các lệnh "?". Có thể có n tới 2000 và 3000 lệnh.',
      'Chuyển mỗi khoảng thời gian tồn tại [l, r] của từng cạnh lên một cây phân đoạn theo thời gian. Duyệt DFS cây thời gian kết hợp DSU gộp theo kích thước (không nén đường) và hoàn tác khi rời nút.',
      {
        fn: [
          ['dem_nhom_dong(4, [("+", 0, 1), ("?",), ("+", 1, 2), ("?",), ("-", 0, 1), ("?",)])', '[3, 2, 3]'],
          ['dem_nhom_dong(3, [("+", 0, 1), ("+", 1, 0), ("-", 0, 1), ("?",)])', '[2]', 'Có cạnh song song, xóa một bản sao vẫn còn một cạnh.'],
          ['dem_nhom_dong(2, [("-", 0, 1), ("+", 0, 0), ("?",)])', '[2]', 'Xóa cạnh chưa có và thêm cạnh tự nối.'],
          ['dem_nhom_dong(3, [("+", 0, 1)])', '[]', 'Không có truy vấn hỏi.'],
        ],
        large: [
          [
            'sum(dem_nhom_dong(2000, [("+", i, i + 1) for i in range(1500)] + [("?",) for _ in range(200)] + [("-", i, i + 1) for i in range(0, 1500, 2)] + [("?",) for _ in range(200)]))',
            '350000',
            '2000 đỉnh và 2650 lệnh thêm/xóa/hỏi.',
          ],
        ],
        sol: 'def dem_nhom_dong(n, lenh):\n    m = len(lenh)\n    if m == 0:\n        return []\n    hoat_dong = {}\n    cap_canh = []\n    vi_tri_hoi = []\n    for t, op in enumerate(lenh):\n        if op[0] == "+":\n            u, v = op[1], op[2]\n            if u > v:\n                u, v = v, u\n            hoat_dong.setdefault((u, v), []).append(t)\n        elif op[0] == "-":\n            u, v = op[1], op[2]\n            if u > v:\n                u, v = v, u\n            ds = hoat_dong.get((u, v))\n            if ds:\n                cap_canh.append((ds.pop(), t - 1, u, v))\n        else:\n            vi_tri_hoi.append(t)\n    for (u, v), ds in hoat_dong.items():\n        for s in ds:\n            cap_canh.append((s, m - 1, u, v))\n    if not vi_tri_hoi:\n        return []\n    sz = 1\n    while sz < m:\n        sz <<= 1\n    cay = [[] for _ in range(2 * sz)]\n    for l, r, u, v in cap_canh:\n        if l > r:\n            continue\n        lp, rp = l + sz, r + sz + 1\n        while lp < rp:\n            if lp & 1:\n                cay[lp].append((u, v))\n                lp += 1\n            if rp & 1:\n                rp -= 1\n                cay[rp].append((u, v))\n            lp >>= 1\n            rp >>= 1\n    cha = list(range(n))\n    sl = [1] * n\n    nhom = n\n    lich_su = []\n\n    def tim(x):\n        while cha[x] != x:\n            x = cha[x]\n        return x\n\n    def gop(u, v):\n        nonlocal nhom\n        a, b = tim(u), tim(v)\n        if a == b:\n            return\n        if sl[a] < sl[b]:\n            a, b = b, a\n        lich_su.append((b, a, sl[a]))\n        cha[b] = a\n        sl[a] += sl[b]\n        nhom -= 1\n\n    def hoan_tac(moc):\n        nonlocal nhom\n        while len(lich_su) > moc:\n            b, a, sl_cu = lich_su.pop()\n            cha[b] = b\n            sl[a] = sl_cu\n            nhom += 1\n\n    kq = [0] * m\n    stack = [(1, 0, sz - 1, 0)]\n    while stack:\n        p, nl, nr, state = stack.pop()\n        if state == 0:\n            moc = len(lich_su)\n            for u, v in cay[p]:\n                gop(u, v)\n            if nl == nr:\n                if nl < m:\n                    kq[nl] = nhom\n                hoan_tac(moc)\n            else:\n                stack.append((p, nl, nr, moc + 1))\n                mid = (nl + nr) >> 1\n                stack.append((2 * p + 1, mid + 1, nr, 0))\n                stack.append((2 * p, nl, mid, 0))\n        else:\n            hoan_tac(state - 1)\n    return [kq[t] for t in vi_tri_hoi]',
        hints: [
          'Chuẩn hóa (u, v) sao cho u <= v và dùng danh sách thời điểm bắt đầu trong từ điển để xử lí đúng cạnh song song.',
          'Ghi nhận moc = len(lich_su) trước khi gộp các cạnh tại nút p, và hoàn tác về đúng moc khi rời nút p.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b22-60',
      'Kruskal ngoại tuyến theo ngưỡng trọng số',
      'Số đỉnh tới được với giới hạn trọng số',
      'Có n đỉnh đánh số từ 0 đến n - 1 và danh sách canh gồm các cạnh vô hướng có trọng số (u, v, w). Danh sách truy_van gồm các cặp (u, gioi_han): hỏi có bao nhiêu đỉnh (tính cả u) đi tới được từ u nếu chỉ được đi qua các cạnh có trọng số <= gioi_han. Viết hàm dem_den_duoc(n, canh, truy_van) trả về danh sách kết quả theo đúng thứ tự truy vấn ban đầu. Có thể có 5000 đỉnh, 10000 cạnh và 5000 truy vấn.',
      'Sắp xếp danh sách cạnh theo w tăng dần và sắp xếp truy vấn (kèm chỉ số gốc) theo gioi_han tăng dần. Duyệt lần lượt truy vấn, gộp thêm mọi cạnh có w <= gioi_han vào DSU rồi lấy kích thước nhóm chứa u.',
      {
        fn: [
          ['dem_den_duoc(5, [(0, 1, 2), (1, 2, 5), (2, 3, 1), (3, 4, 10)], [(0, 1), (0, 2), (0, 5), (2, 1)])', '[1, 2, 4, 2]'],
          ['dem_den_duoc(3, [(0, 1, 3), (1, 2, 3)], [(0, 2), (0, 3)])', '[1, 3]', 'Ngưỡng bằng đúng trọng số cạnh thì được đi qua.'],
          ['dem_den_duoc(4, [], [(0, 100), (3, 0)])', '[1, 1]', 'Không có cạnh nào.'],
          ['dem_den_duoc(3, [(0, 1, 4)], [])', '[]', 'Không có truy vấn nào.'],
        ],
        large: [
          [
            'sum(dem_den_duoc(5000, [(i, i + 1, (i * 37) % 1000) for i in range(4999)] + [(i, (i + 7) % 5000, (i * 19) % 1000) for i in range(5000)], [(i % 5000, (i * 13) % 1100) for i in range(5000)]))',
            '5517910',
            '5000 đỉnh, 9999 cạnh và 5000 truy vấn.',
          ],
        ],
        sol: 'def dem_den_duoc(n, canh, truy_van):\n    cha = list(range(n))\n    sl = [1] * n\n\n    def tim(x):\n        while cha[x] != x:\n            cha[x] = cha[cha[x]]\n            x = cha[x]\n        return x\n\n    canh_sx = sorted(canh, key=lambda c: c[2])\n    tv_sx = sorted(enumerate(truy_van), key=lambda x: x[1][1])\n    kq = [0] * len(truy_van)\n    i = 0\n    m = len(canh_sx)\n    for idx, (u, gioi_han) in tv_sx:\n        while i < m and canh_sx[i][2] <= gioi_han:\n            a, b = tim(canh_sx[i][0]), tim(canh_sx[i][1])\n            if a != b:\n                if sl[a] < sl[b]:\n                    a, b = b, a\n                cha[b] = a\n                sl[a] += sl[b]\n            i += 1\n        kq[idx] = sl[tim(u)]\n    return kq',
        hints: [
          'Giữ lại chỉ số ban đầu idx bằng sorted(enumerate(truy_van), key=lambda x: x[1][1]) để ghi kq[idx] đúng thứ tự.',
          'Dùng con trỏ i duyệt canh_sx đúng một lượt trong suốt quá trình trả lời toàn bộ truy vấn.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
  ]),
];
