import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';

export const bank16b: Exercise[] = [
  ...level<Exercise>(1, [
    quiz(
      'b16-31',
      'Hàng đợi hai đầu (deque)',
      'Khi hàng đợi có 100000 phần tử và cần liên tục lấy phần tử ở đầu hàng, vì sao nên dùng deque.popleft() thay vì list.pop(0)?',
      [
        'deque.popleft() tốn thời gian không đổi, còn list.pop(0) phải dồn toàn bộ các phần tử còn lại',
        'list.pop(0) không xóa được phần tử là chuỗi',
        'deque tự động sắp xếp tăng dần mỗi lần lấy phần tử',
        'deque.popleft() luôn lấy phần tử lớn nhất trong hàng',
      ],
      'list lưu liền nhau trong bộ nhớ nên bỏ phần tử đầu phải dịch n - 1 phần tử sang trái (O(n)), còn deque liên kết hai đầu nên popleft() chỉ mất O(1).',
    ),
    prog(
      'b16-32',
      'Hàng đợi',
      'Quầy phục vụ theo thứ tự',
      'Dòng đầu là số thao tác n. Mỗi dòng tiếp theo là "den ten" (khách có tên không chứa dấu cách vào cuối hàng) hoặc "goi" (phục vụ người đứng đầu hàng và in tên họ; nếu hàng đang rỗng thì in "Trống"). Hãy dùng deque để mô phỏng quầy phục vụ.',
      'Thêm khách vào cuối bằng append(), gọi khách ở đầu bằng popleft(), luôn kiểm tra hàng không rỗng trước khi lấy.',
      {
        io: [
          ['5\nden An\nden Binh\ngoi\nden Chi\ngoi', 'An\nBinh'],
          ['2\ngoi\nden Ha', 'Trống'],
          ['4\nden Lan\ngoi\ngoi\nden Minh', 'Lan\nTrống', 'Hàng hết khách rồi có khách mới.'],
          ['6\nden A\nden B\ngoi\ngoi\nden C\ngoi', 'A\nB\nC', 'Phục vụ đúng thứ tự vào trước ra trước.'],
        ],
        sol: 'from collections import deque\n\nn = int(input())\nq = deque()\nfor _ in range(n):\n    lenh = input().split()\n    if lenh[0] == "den":\n        q.append(lenh[1])\n    elif q:\n        print(q.popleft())\n    else:\n        print("Trống")',
        hints: [
          'Tách dòng lệnh bằng input().split(): lenh[0] là loại thao tác, lenh[1] là tên khách nếu lenh[0] == "den".',
          'Dùng elif q: để tránh lỗi lấy phần tử từ hàng đợi rỗng.',
        ],
        mustUse: ['import', 'for', 'if'],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b16-33',
      'Mô phỏng deque hai đầu',
      'deque cho phép thêm và lấy ở cả hai đầu. Kết quả in ra là gì?',
      'from collections import deque\nq = deque([2, 3])\nq.appendleft(1)\nq.append(4)\nprint(q.pop(), q.popleft(), list(q))',
      ['4 1 [2, 3]', '1 4 [2, 3]', '4 2 [1, 3]', '3 1 [2, 4]'],
      'Sau appendleft(1) và append(4), q là [1, 2, 3, 4]. pop() lấy 4 ở cuối, popleft() lấy 1 ở đầu, còn lại [2, 3].',
    ),
    fill(
      'b16-34',
      'Bậc vào của đỉnh',
      'Mỗi cặp (u, v) là một cạnh có hướng từ u đến v. Điền chỉ số để đếm bậc vào của đỉnh 2 (in ra 2):',
      'vao = [0] * 4\nfor u, v in [(1, 2), (1, 3), (3, 2)]:\n    vao[{{0}}] += 1\nprint(vao[2])',
      ['v', 'u', 'u - 1', '0'],
      'Cạnh có hướng (u, v) đi vào đỉnh v nên phải tăng bộ đếm vao[v].',
    ),
    prog(
      'b16-35',
      'Ngăn xếp',
      'Độ sâu ngoặc tối đa',
      'Cho xâu s có các cặp ngoặc tròn "(" và ")" hợp lệ (có thể kèm chữ số, chữ cái hoặc phép toán). Viết hàm do_sau_ngoac(s) trả về số lớp ngoặc lồng nhau sâu nhất. Nếu s không có ngoặc nào thì trả về 0. Độ dài xâu tối đa 100000.',
      'Dùng ngăn xếp (hoặc bộ đếm): gặp "(" thì đẩy vào và cập nhật độ sâu lớn nhất, gặp ")" thì lấy ra.',
      {
        fn: [
          ['do_sau_ngoac("(1+(2*3)+((8)/4))+1")', '3'],
          ['do_sau_ngoac("1+2+3")', '0'],
          ['do_sau_ngoac("")', '0', 'Xâu rỗng.'],
          ['do_sau_ngoac("((()))()")', '3', 'Nhiều cụm ngoặc nối tiếp nhau.'],
        ],
        sol: 'def do_sau_ngoac(s):\n    chong = []\n    sau_nhat = 0\n    for c in s:\n        if c == "(":\n            chong.append(c)\n            if len(chong) > sau_nhat:\n                sau_nhat = len(chong)\n        elif c == ")":\n            chong.pop()\n    return sau_nhat',
        hints: [
          'Bỏ qua mọi ký tự khác "(" và ")".',
          'Mỗi khi gặp "(", kích thước ngăn xếp tăng lên; cập nhật sau_nhat nếu vượt giá trị cũ.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b16-36',
      'Ngăn xếp',
      'So sánh hai xâu sau phím xóa',
      'Trong bộ gõ, ký tự "#" đóng vai trò phím xóa lùi (xóa ký tự ngay trước đó nếu có, nếu xâu đang rỗng thì không làm gì). Viết hàm cung_xau(a, b) trả về True nếu gõ a và gõ b cho ra cùng một xâu kết quả, ngược lại trả về False.',
      'Viết hàm phụ dùng ngăn xếp để dựng xâu sau khi gõ, rồi so sánh hai kết quả.',
      {
        fn: [
          ['cung_xau("ab#c", "ad#c")', 'True'],
          ['cung_xau("a#c", "b")', 'False'],
          ['cung_xau("a##", "#a#")', 'True', 'Phím "#" khi ngăn xếp đang rỗng không gây lỗi.'],
          ['cung_xau("xy##", "")', 'True', 'Xóa hết ký tự về xâu rỗng.'],
        ],
        sol: 'def cung_xau(a, b):\n    def xu_ly(s):\n        chong = []\n        for c in s:\n            if c == "#":\n                if chong:\n                    chong.pop()\n            else:\n                chong.append(c)\n        return "".join(chong)\n\n    return xu_ly(a) == xu_ly(b)',
        hints: [
          'Viết hàm con xu_ly(s) duyệt từng ký tự, gặp "#" và ngăn xếp không rỗng thì pop().',
          'Cuối cùng so sánh xu_ly(a) == xu_ly(b).',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b16-37',
      'Bậc vào và bậc ra',
      'Tìm người nổi tiếng',
      'Có n người đánh số từ 1 đến n (n >= 1) và danh sách biet gồm các cặp có hướng (a, b) nghĩa là người a biết người b (không có cặp trùng nhau hay tự biết mình). Một người được gọi là nổi tiếng nếu được tất cả n - 1 người còn lại biết đến (bậc vào bằng n - 1) và không biết ai (bậc ra bằng 0). Viết hàm nguoi_noi_tieng(n, biet) trả về số hiệu người nổi tiếng, hoặc -1 nếu không có ai.',
      'Dùng hai mảng vao và ra. Mỗi cặp (a, b) tăng ra[a] và vao[b]. Sau đó tìm người i có vao[i] == n - 1 và ra[i] == 0.',
      {
        fn: [
          ['nguoi_noi_tieng(3, [(1, 3), (2, 3)])', '3'],
          ['nguoi_noi_tieng(3, [(1, 3), (2, 3), (3, 1)])', '-1'],
          ['nguoi_noi_tieng(1, [])', '1', 'Chỉ có một người thì chính người đó thỏa mãn.'],
          ['nguoi_noi_tieng(4, [(1, 2), (3, 2), (4, 2), (1, 3)])', '2', 'Có thêm cạnh giữa những người còn lại.'],
        ],
        sol: 'def nguoi_noi_tieng(n, biet):\n    vao = [0] * (n + 1)\n    ra = [0] * (n + 1)\n    for a, b in biet:\n        ra[a] += 1\n        vao[b] += 1\n    for i in range(1, n + 1):\n        if vao[i] == n - 1 and ra[i] == 0:\n            return i\n    return -1',
        hints: [
          'Nếu người i nổi tiếng thì không ai có cạnh đi ra từ i, và có đúng n - 1 cạnh đi vào i.',
          'Với n = 1 và danh sách rỗng, vao[1] = 0 = n - 1 và ra[1] = 0 nên trả về 1.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b16-38',
      'Hàng đợi trượt theo thời gian',
      'Đếm yêu cầu trong cửa sổ 3000 ms',
      'Cho danh sách thoi_diem chứa các mốc thời gian (tính bằng mili-giây) không giảm. Viết hàm dem_gan_nhat(thoi_diem) trả về danh sách cùng độ dài, trong đó phần tử thứ i là số yêu cầu có thời điểm nằm trong đoạn [thoi_diem[i] - 3000, thoi_diem[i]]. Có thể có 50000 yêu cầu.',
      'Dùng deque giữ các yêu cầu còn hạn: với mỗi t, đẩy t vào cuối, loại các mốc nhỏ hơn t - 3000 ở đầu, rồi ghi nhận len(q).',
      {
        fn: [
          ['dem_gan_nhat([1, 100, 3001, 3002])', '[1, 2, 3, 3]'],
          ['dem_gan_nhat([])', '[]'],
          ['dem_gan_nhat([500, 500, 3500])', '[1, 2, 3]', 'Biên t - 3000 vẫn được tính.'],
          ['dem_gan_nhat([100, 4000, 9000])', '[1, 1, 1]', 'Mỗi yêu cầu cách xa nhau quá 3000 ms.'],
        ],
        sol: 'from collections import deque\n\ndef dem_gan_nhat(thoi_diem):\n    q = deque()\n    kq = []\n    for t in thoi_diem:\n        q.append(t)\n        while q[0] < t - 3000:\n            q.popleft()\n        kq.append(len(q))\n    return kq',
        hints: [
          'Vì thoi_diem không giảm, các mốc hết hạn luôn nằm ở đầu hàng đợi.',
          'Dùng điều kiện q[0] < t - 3000 (không phải <=) để giữ lại đúng biên t - 3000.',
        ],
        mustUse: ['import', 'for', 'while', 'return'],
      },
    ),
    prog(
      'b16-39',
      'Biểu diễn đồ thị',
      'Kiểm tra ma trận kề đơn vô hướng',
      'Cho bảng vuông a kích thước n × n (n >= 1). Viết hàm ma_tran_hop_le(a) trả về True nếu a là ma trận kề hợp lệ của một đồ thị vô hướng đơn (không có cạnh nối một đỉnh với chính nó): mọi phần tử chỉ nhận giá trị 0 hoặc 1, đường chéo chính toàn 0, và ma trận đối xứng (a[i][j] == a[j][i]). Ngược lại trả về False.',
      'Duyệt mọi cặp chỉ số (i, j): kiểm tra giá trị thuộc (0, 1), nếu i == j thì phải bằng 0, và nếu j > i thì kiểm tra đối xứng.',
      {
        fn: [
          ['ma_tran_hop_le([[0, 1, 0], [1, 0, 1], [0, 1, 0]])', 'True'],
          ['ma_tran_hop_le([[0, 1], [0, 0]])', 'False'],
          ['ma_tran_hop_le([[1, 0], [0, 0]])', 'False', 'Có phần tử 1 trên đường chéo chính.'],
          ['ma_tran_hop_le([[0, 2], [2, 0]])', 'False', 'Có giá trị khác 0 và 1.'],
        ],
        sol: 'def ma_tran_hop_le(a):\n    n = len(a)\n    for i in range(n):\n        if a[i][i] != 0:\n            return False\n        for j in range(n):\n            if a[i][j] not in (0, 1):\n                return False\n            if j > i and a[i][j] != a[j][i]:\n                return False\n    return True',
        hints: [
          'Kiểm tra đường chéo chính a[i][i] == 0 để đảm bảo không có khuyên.',
          'Với đồ thị vô hướng, a[i][j] phải bằng a[j][i] với mọi cặp i, j.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b16-40',
      'Kiểm tra đồ thị hai phía',
      'Vòng 4 đỉnh chia được hai phía (kết quả đúng là True), nhưng chương trình in False. Sửa dòng 9:',
      'ke = {1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3]}\nmau = {1: 0}\nq = [1]\nok = True\nwhile q:\n    u = q.pop(0)\n    for v in ke[u]:\n        if v not in mau:\n            mau[v] = mau[u]\n            q.append(v)\n        elif mau[v] == mau[u]:\n            ok = False\nprint(ok)',
      9,
      [
        'Không có thông báo lỗi, nhưng in ra False thay vì True',
        'Đỉnh kề v được gán cùng màu với đỉnh u nên hai đỉnh kề nhau luôn bị trùng màu.',
      ],
      [
        '            mau[v] = 1 - mau[u]',
        '            mau[v] = 1',
        '            mau[v] = 0',
        '            mau[v] = mau[u] * 2',
      ],
      'True',
      'Đỉnh kề phải mang màu đối ngược: dùng 1 - mau[u] để đổi giữa 0 và 1.',
    ),
    order(
      'b16-41',
      'Ngăn xếp đơn điệu',
      'Đề đã cho sẵn st = []. Sắp xếp và thụt lề để giữ dãy giảm trong ngăn xếp và in ra [4, 3]:',
      'for x in [2, 1, 4, 3]:\n    while st and st[-1] < x:\n        st.pop()\n    st.append(x)\nprint(st)',
      '[4, 3]',
      'Trước khi đẩy x vào, loại hết các phần tử nhỏ hơn x ở đỉnh ngăn xếp rồi mới append(x). Lệnh print(st) đặt ngoài vòng for.',
      { verify: { before: 'st = []' } },
    ),
    prog(
      'b16-42',
      'Ngăn xếp nhỏ nhất (Min Stack)',
      'Ngăn xếp truy vấn giá trị nhỏ nhất',
      'Cho danh sách lenh gồm các chuỗi thao tác: "them x" (đẩy số nguyên x vào ngăn xếp, có thể âm), "lay" (bỏ phần tử trên cùng nếu ngăn xếp không rỗng), và "min" (ghi lại giá trị nhỏ nhất hiện có, nếu ngăn xếp rỗng thì ghi None). Viết hàm min_stack(lenh) trả về danh sách kết quả của tất cả các lệnh "min". Có thể có 20000 thao tác.',
      'Duy trì thêm một ngăn xếp phụ nho cùng độ dài: nho[-1] luôn lưu giá trị nhỏ nhất từ đáy đến đỉnh hiện tại.',
      {
        fn: [
          ['min_stack(["them 3", "them 1", "min", "lay", "min"])', '[1, 3]'],
          ['min_stack(["min", "lay", "min"])', '[None, None]'],
          ['min_stack(["them -2", "them 0", "them -3", "min", "lay", "min"])', '[-3, -2]', 'Có số âm và phần tử nhỏ nhất bị lấy ra.'],
          ['min_stack(["them 5", "them 5", "lay", "min"])', '[5]', 'Nhiều phần tử bằng giá trị nhỏ nhất.'],
        ],
        large: [
          ['min_stack(["them " + str(20000 - i) for i in range(10000)] + ["lay"] * 5000 + ["min"])', '[15001]', 'Nhiều thao tác liên tiếp, mỗi thao tác cần chạy O(1).'],
        ],
        sol: 'def min_stack(lenh):\n    chong = []\n    nho = []\n    kq = []\n    for s in lenh:\n        if s.startswith("them"):\n            x = int(s.split()[1])\n            chong.append(x)\n            nho.append(x if not nho or x < nho[-1] else nho[-1])\n        elif s == "lay":\n            if chong:\n                chong.pop()\n                nho.pop()\n        else:\n            kq.append(nho[-1] if nho else None)\n    return kq',
        hints: [
          'Mỗi khi đẩy x vào chong, đẩy min(x, nho[-1]) (hoặc x nếu nho rỗng) vào nho.',
          'Khi lấy ra, pop() đồng thời cả chong lẫn nho.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
    prog(
      'b16-43',
      'Ngăn xếp đơn điệu',
      'Số ngày chờ trời ấm hơn',
      'Cho danh sách nhiet_do ghi nhiệt độ từng ngày. Viết hàm cho_am(nhiet_do) trả về danh sách kq cùng độ dài, trong đó kq[i] là số ngày ít nhất sau ngày i có nhiệt độ cao hơn hẳn nhiet_do[i]; nếu không có ngày nào ấm hơn thì kq[i] = 0. Có thể có 20000 ngày.',
      'Giữ ngăn xếp các chỉ số ngày chưa tìm được ngày ấm hơn (nhiệt độ giảm dần). Khi gặp ngày i nóng hơn đỉnh ngăn xếp, lần lượt lấy đỉnh ra và gán kq[j] = i - j.',
      {
        fn: [
          ['cho_am([73, 74, 75, 71, 69, 72, 76, 73])', '[1, 1, 4, 2, 1, 1, 0, 0]'],
          ['cho_am([30, 30, 30])', '[0, 0, 0]'],
          ['cho_am([])', '[]', 'Danh sách rỗng.'],
          ['cho_am([40, 35, 30, 45])', '[3, 2, 1, 0]', 'Một ngày cuối nóng hơn tất cả ngày trước.'],
        ],
        large: [
          ['sum(cho_am([30000 - i for i in range(19999)] + [40000]))', '199990000', 'Dãy giảm dài rồi tăng vọt ở cuối, cách duyệt hai vòng lồng sẽ rất chậm.'],
        ],
        sol: 'def cho_am(nhiet_do):\n    n = len(nhiet_do)\n    kq = [0] * n\n    chong = []\n    for i in range(n):\n        while chong and nhiet_do[i] > nhiet_do[chong[-1]]:\n            j = chong.pop()\n            kq[j] = i - j\n        chong.append(i)\n    return kq',
        hints: [
          'Lưu chỉ số ngày (không chỉ nhiệt độ) trong ngăn xếp để tính khoảng cách i - j.',
          'Phải so sánh > (ấm hơn hẳn), không dùng >=.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b16-44',
      'Mô phỏng ngăn xếp',
      'Va chạm thiên thạch',
      'Cho danh sách a gồm các số nguyên khác 0 mô tả các thiên thạch trên cùng một đường thẳng: trị tuyệt đối là kích thước, dấu cho biết hướng bay (dương bay sang phải, âm bay sang trái). Khi một thiên thạch bay sang phải gặp thiên thạch bay sang trái, viên nhỏ hơn nổ tung; bằng nhau thì cả hai cùng nổ. Viết hàm thien_thach(a) trả về danh sách các thiên thạch còn sống sót theo đúng thứ tự. Có thể có 20000 viên.',
      'Duyệt từ trái sang phải, chỉ xảy ra va chạm khi đỉnh ngăn xếp > 0 và viên mới x < 0. Dùng vòng while xử lý va chạm dây chuyền.',
      {
        fn: [
          ['thien_thach([5, 10, -5])', '[5, 10]'],
          ['thien_thach([8, -8])', '[]'],
          ['thien_thach([-2, -1, 1, 2])', '[-2, -1, 1, 2]', 'Bay ngược chiều ra xa nhau nên không va chạm.'],
          ['thien_thach([10, 2, -5])', '[10]', 'Viên -5 thắng viên 2 nhưng thua viên 10.'],
        ],
        large: [
          ['thien_thach([i for i in range(1, 10001)] + [-10001])', '[-10001]', 'Một viên lớn bay ngược chiều phá hủy cả 10000 viên trước đó.'],
        ],
        sol: 'def thien_thach(a):\n    chong = []\n    for x in a:\n        song = True\n        while song and x < 0 and chong and chong[-1] > 0:\n            if chong[-1] < -x:\n                chong.pop()\n            elif chong[-1] == -x:\n                chong.pop()\n                song = False\n            else:\n                song = False\n        if song:\n            chong.append(x)\n    return chong',
        hints: [
          'Hai viên chỉ gặp nhau khi viên đứng trước bay sang phải (chong[-1] > 0) và viên mới bay sang trái (x < 0).',
          'Dùng biến song để biết viên x còn tồn tại sau vòng while va chạm hay không.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
    prog(
      'b16-45',
      'Hàng đợi bằng hai ngăn xếp',
      'Cài hàng đợi bằng hai ngăn xếp',
      'Không dùng deque hay pop(0), hãy cài đặt hàng đợi bằng hai ngăn xếp vao và ra. Cho danh sách thao_tac gồm các chuỗi: "them x" (thêm số nguyên x vào cuối hàng), "lay" (lấy phần tử đầu hàng và ghi vào kết quả; hàng rỗng thì ghi -1), và "dau" (xem phần tử đầu hàng không xóa và ghi vào kết quả; hàng rỗng thì ghi -1). Viết hàm hang_doi_hai_ngan(thao_tac) trả về danh sách kết quả của mọi lệnh "lay" và "dau". Có thể có 20000 thao tác.',
      'Mỗi khi cần "lay" hoặc "dau" mà ngăn ra rỗng, đổ toàn bộ phần tử từ vao sang ra bằng pop() và append(). Nhờ vậy mỗi phần tử chỉ chuyển đúng một lần.',
      {
        fn: [
          ['hang_doi_hai_ngan(["them 1", "them 2", "dau", "lay", "lay", "lay"])', '[1, 1, 2, -1]'],
          ['hang_doi_hai_ngan(["dau", "lay"])', '[-1, -1]'],
          ['hang_doi_hai_ngan(["them 5", "lay", "them 6", "them 7", "lay", "dau"])', '[5, 6, 7]', 'Đan xen thêm và lấy.'],
          ['hang_doi_hai_ngan(["them -3", "dau", "lay"])', '[-3, -3]', 'Giá trị âm vẫn hợp lệ.'],
        ],
        large: [
          ['sum(hang_doi_hai_ngan(["them " + str(i) for i in range(1, 10001)] + ["lay"] * 10000))', '50005000', '10000 phần tử vào rồi ra theo đúng thứ tự.'],
        ],
        sol: 'def hang_doi_hai_ngan(thao_tac):\n    vao = []\n    ra = []\n    kq = []\n    for s in thao_tac:\n        if s.startswith("them"):\n            vao.append(int(s.split()[1]))\n        else:\n            if not ra:\n                while vao:\n                    ra.append(vao.pop())\n            if not ra:\n                kq.append(-1)\n            elif s == "lay":\n                kq.append(ra.pop())\n            else:\n                kq.append(ra[-1])\n    return kq',
        hints: [
          'Chỉ đổ từ vao sang ra khi ra đang rỗng, nếu không sẽ làm sai thứ tự FIFO.',
          'Dùng ra[-1] cho lệnh "dau" và ra.pop() cho lệnh "lay".',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b16-46',
      'DFS lặp bằng ngăn xếp',
      'Thành phần liên thông lớn nhất',
      'Cho đồ thị vô hướng có n đỉnh đánh số từ 1 đến n (1 <= n <= 20000) và danh sách cạnh canh (có thể có cạnh trùng hoặc khuyên). Viết hàm nhom_lon_nhat(n, canh) trả về số lượng đỉnh của thành phần liên thông lớn nhất. Hãy dùng ngăn xếp hoặc hàng đợi thay cho đệ quy để không gặp lỗi tràn ngăn xếp khi đồ thị rất dài.',
      'Duyệt từng đỉnh từ 1 đến n; nếu chưa thăm thì bắt đầu DFS/BFS bằng ngăn xếp hoặc deque, đếm số đỉnh trong nhóm và cập nhật giá trị lớn nhất.',
      {
        fn: [
          ['nhom_lon_nhat(6, [(1, 2), (2, 3), (4, 5)])', '3'],
          ['nhom_lon_nhat(4, [])', '1'],
          ['nhom_lon_nhat(5, [(1, 1), (2, 3), (3, 2), (4, 5)])', '2', 'Có khuyên và cạnh trùng lặp.'],
          ['nhom_lon_nhat(1, [])', '1', 'Đồ thị chỉ có một đỉnh.'],
        ],
        large: [
          ['nhom_lon_nhat(15000, [(i, i + 1) for i in range(1, 15000)])', '15000', 'Đường thẳng dài 15000 đỉnh: DFS đệ quy sẽ gây RecursionError.'],
        ],
        sol: 'def nhom_lon_nhat(n, canh):\n    ke = [[] for _ in range(n + 1)]\n    for a, b in canh:\n        ke[a].append(b)\n        ke[b].append(a)\n    tham = [False] * (n + 1)\n    lon_nhat = 0\n    for goc in range(1, n + 1):\n        if tham[goc]:\n            continue\n        tham[goc] = True\n        chong = [goc]\n        dem = 0\n        while chong:\n            u = chong.pop()\n            dem += 1\n            for v in ke[u]:\n                if not tham[v]:\n                    tham[v] = True\n                    chong.append(v)\n        if dem > lon_nhat:\n            lon_nhat = dem\n    return lon_nhat',
        hints: [
          'Đánh dấu tham[v] = True ngay khi đẩy v vào ngăn xếp để mỗi đỉnh chỉ được đếm đúng một lần.',
          'Dùng danh sách tham = [False] * (n + 1) thay vì set để chạy nhanh hơn với đồ thị lớn.',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b16-47',
      'BFS trên bàn cờ',
      'Số bước ít nhất của quân mã',
      'Trên bàn cờ vua kích thước n × n (1 <= n <= 120, hàng và cột đánh số từ 0 đến n - 1), quân mã mỗi nước đi theo hình chữ L (lệch 2 ô một chiều và 1 ô chiều kia). Viết hàm buoc_ma(n, sr, sc, tr, tc) trả về số nước đi ít nhất để quân mã đi từ (sr, sc) đến (tr, tc), hoặc -1 nếu không thể tới được.',
      'Mỗi ô là một đỉnh có tối đa 8 cạnh tới các ô mã nhảy tới được. Dùng BFS với deque để tìm số bước ít nhất.',
      {
        fn: [
          ['buoc_ma(8, 0, 0, 1, 2)', '1'],
          ['buoc_ma(8, 0, 0, 7, 7)', '6'],
          ['buoc_ma(2, 0, 0, 0, 1)', '-1', 'Bàn 2 × 2 quân mã không di chuyển được.'],
          ['buoc_ma(3, 0, 0, 1, 1)', '-1', 'Ô chính giữa bàn 3 × 3 bị cô lập.'],
          ['buoc_ma(5, 2, 2, 2, 2)', '0', 'Điểm đi trùng điểm đến.'],
        ],
        large: [
          ['buoc_ma(120, 0, 0, 119, 119)', '80', 'Bàn cờ lớn 120 × 120, cần đánh dấu ngay khi đưa vào hàng đợi.'],
        ],
        sol: 'from collections import deque\n\ndef buoc_ma(n, sr, sc, tr, tc):\n    if sr == tr and sc == tc:\n        return 0\n    buoc = ((2, 1), (2, -1), (-2, 1), (-2, -1), (1, 2), (1, -2), (-1, 2), (-1, -2))\n    kc = [[-1] * n for _ in range(n)]\n    kc[sr][sc] = 0\n    q = deque([(sr, sc)])\n    while q:\n        r, c = q.popleft()\n        d = kc[r][c] + 1\n        for dr, dc in buoc:\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < n and 0 <= nc < n and kc[nr][nc] == -1:\n                if nr == tr and nc == tc:\n                    return d\n                kc[nr][nc] = d\n                q.append((nr, nc))\n    return -1',
        hints: [
          'Khai báo sẵn 8 cặp độ lệch (dr, dc) của nước đi quân mã.',
          'Dùng mảng 2 chiều kc khởi tạo -1 để vừa kiểm tra đã thăm vừa lưu khoảng cách.',
        ],
        mustUse: ['import', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b16-48',
      'Mô phỏng ngăn xếp',
      'Kiểm tra dãy lấy ra từ ngăn xếp',
      'Cho hai danh sách vao và ra có cùng độ dài chứa các số nguyên đôi một khác nhau. Viết hàm hop_le_ngan(vao, ra) trả về True nếu ta có thể đẩy lần lượt từng phần tử của vao vào ngăn xếp và lấy ra ở những thời điểm thích hợp để thu được đúng thứ tự ra; ngược lại trả về False. Độ dài có thể lên tới 20000.',
      'Đẩy lần lượt từng x trong vao vào ngăn xếp; chừng nào đỉnh ngăn xếp khớp với ra[i] thì pop() và tăng i. Cuối cùng kiểm tra ngăn xếp có rỗng không.',
      {
        fn: [
          ['hop_le_ngan([1, 2, 3, 4, 5], [4, 5, 3, 2, 1])', 'True'],
          ['hop_le_ngan([1, 2, 3, 4, 5], [4, 3, 5, 1, 2])', 'False'],
          ['hop_le_ngan([], [])', 'True', 'Hai dãy rỗng.'],
          ['hop_le_ngan([1, 2, 3], [2, 3, 1])', 'True', 'Xen kẽ đẩy và lấy.'],
        ],
        large: [
          ['hop_le_ngan(list(range(20000)), list(range(19999, -1, -1)))', 'True', 'Đẩy hết 20000 số rồi lấy ngược lại.'],
        ],
        sol: 'def hop_le_ngan(vao, ra):\n    chong = []\n    i = 0\n    for x in vao:\n        chong.append(x)\n        while chong and chong[-1] == ra[i]:\n            chong.pop()\n            i += 1\n    return not chong',
        hints: [
          'Vì các phần tử đôi một khác nhau, cứ mỗi khi đỉnh ngăn xếp bằng ra[i] thì có thể lấy ra ngay.',
          'Kết thúc vòng lặp, nếu mọi phần tử đều đã lấy ra đúng thứ tự thì chong rỗng.',
        ],
        mustUse: ['for', 'while', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b16-49',
      'Sắp xếp tô-pô (Kahn)',
      'Thuật toán Kahn dùng hàng đợi FIFO deque. Kết quả in ra là gì?',
      'from collections import deque\nke = {1: [2], 2: [4], 3: [2], 4: []}\nvao = {1: 0, 2: 2, 3: 0, 4: 1}\nq = deque([1, 3])\nkq = []\nwhile q:\n    u = q.popleft()\n    kq.append(u)\n    for v in ke[u]:\n        vao[v] -= 1\n        if vao[v] == 0:\n            q.append(v)\nprint(kq)',
      ['[1, 3, 2, 4]', '[1, 2, 3, 4]', '[3, 1, 2, 4]', '[1, 2, 4, 3]'],
      'Lấy 1: vao[2] giảm còn 1 (chưa vào hàng đợi). Lấy 3: vao[2] giảm về 0 nên đẩy 2 vào. Tiếp theo lấy 2 đẩy 4, cuối cùng lấy 4.',
    ),
    prog(
      'b16-50',
      'Chu trình trên đồ thị có hướng',
      'Phát hiện chu trình có hướng',
      'Cho đồ thị có hướng gồm n đỉnh đánh số từ 1 đến n (1 <= n <= 10000) và danh sách cạnh có hướng canh (mỗi cạnh là cặp (u, v) đi từ u tới v; có thể có khuyên (u, u) hoặc cạnh trùng). Viết hàm co_chu_trinh_co_huong(n, canh) trả về True nếu đồ thị chứa ít nhất một chu trình có hướng, ngược lại trả về False.',
      'Dùng thuật toán Kahn (loại dần đỉnh bậc vào 0 bằng hàng đợi). Đồ thị không có chu trình khi và chỉ khi lấy ra được đủ n đỉnh.',
      {
        fn: [
          ['co_chu_trinh_co_huong(3, [(1, 2), (2, 3), (3, 1)])', 'True'],
          ['co_chu_trinh_co_huong(4, [(1, 2), (1, 3), (2, 4), (3, 4)])', 'False'],
          ['co_chu_trinh_co_huong(2, [(1, 1)])', 'True', 'Khuyên tự nối vào chính nó là một chu trình.'],
          ['co_chu_trinh_co_huong(4, [(1, 2), (3, 4), (4, 3)])', 'True', 'Chu trình nằm ở thành phần không chứa đỉnh 1.'],
        ],
        large: [
          ['co_chu_trinh_co_huong(10000, [(i, i + 1) for i in range(1, 10000)] + [(10000, 1)])', 'True', 'Chu trình dài 10000 đỉnh: không nên dùng đệ quy.'],
        ],
        sol: 'from collections import deque\n\ndef co_chu_trinh_co_huong(n, canh):\n    ke = [[] for _ in range(n + 1)]\n    vao = [0] * (n + 1)\n    for u, v in canh:\n        ke[u].append(v)\n        vao[v] += 1\n    q = deque(i for i in range(1, n + 1) if vao[i] == 0)\n    da_xet = 0\n    while q:\n        u = q.popleft()\n        da_xet += 1\n        for v in ke[u]:\n            vao[v] -= 1\n            if vao[v] == 0:\n                q.append(v)\n    return da_xet < n',
        hints: [
          'Đồ thị có cạnh lặp vẫn đúng với thuật toán Kahn vì mỗi cạnh được cộng 1 vào vao[v] và trừ 1 khi xét u.',
          'Khuyên (u, u) giữ vao[u] >= 1 nên u không bao giờ vào hàng đợi, da_xet < n sẽ trả về True.',
        ],
        mustUse: ['import', 'for', 'while', 'return'],
      },
    ),
    prog(
      'b16-51',
      'Kiểm tra tính chất cây',
      'Kiểm tra đồ thị có phải là cây',
      'Cho n đỉnh đánh số từ 1 đến n (1 <= n <= 10000) và danh sách cạnh vô hướng canh (có thể có cạnh trùng hoặc khuyên). Viết hàm la_cay(n, canh) trả về True nếu đồ thị tạo thành một cây hợp lệ (liên thông, không chu trình, không khuyên, không cạnh lặp), ngược lại trả về False.',
      'Một đồ thị vô hướng n đỉnh là cây khi và chỉ khi có đúng n - 1 cạnh và mọi đỉnh đều đi tới được từ đỉnh 1.',
      {
        fn: [
          ['la_cay(4, [(1, 2), (2, 3), (3, 4)])', 'True'],
          ['la_cay(4, [(1, 2), (2, 3), (3, 1)])', 'False'],
          ['la_cay(1, [])', 'True', 'Một đỉnh và 0 cạnh là cây.'],
          ['la_cay(3, [(1, 2), (2, 1)])', 'False', 'Cạnh lặp khiến số cạnh bằng n - 1 nhưng không liên thông.'],
          ['la_cay(2, [(1, 1)])', 'False', 'Có khuyên tự nối.'],
        ],
        large: [
          ['la_cay(10000, [(i, i + 1) for i in range(1, 10000)])', 'True', 'Cây dạng đường thẳng dài 10000 đỉnh: dùng BFS/DFS lặp.'],
        ],
        sol: 'def la_cay(n, canh):\n    if len(canh) != n - 1:\n        return False\n    ke = [[] for _ in range(n + 1)]\n    for a, b in canh:\n        ke[a].append(b)\n        ke[b].append(a)\n    tham = [False] * (n + 1)\n    tham[1] = True\n    chong = [1]\n    dem = 0\n    while chong:\n        u = chong.pop()\n        dem += 1\n        for v in ke[u]:\n            if not tham[v]:\n                tham[v] = True\n                chong.append(v)\n    return dem == n',
        hints: [
          'Nếu len(canh) != n - 1 thì chắc chắn không phải cây, trả về False ngay.',
          'Nếu đã đủ n - 1 cạnh mà vẫn đi được từ đỉnh 1 tới đủ n đỉnh thì không thể tồn tại khuyên, cạnh lặp hay chu trình.',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b16-52',
      'Đường kính của cây',
      'Đường kính của cây',
      'Cho một cây gồm n đỉnh đánh số từ 1 đến n (1 <= n <= 10000) và danh sách n - 1 cạnh vô hướng canh. Đường kính của cây là số cạnh của đường đi đơn dài nhất giữa hai đỉnh bất kỳ. Viết hàm duong_kinh_cay(n, canh) trả về đường kính của cây (với n = 1 trả về 0).',
      'Dùng hai lần BFS lặp: lần 1 từ đỉnh 1 tìm đỉnh xa nhất x; lần 2 từ x tìm khoảng cách lớn nhất, đó chính là đường kính.',
      {
        fn: [
          ['duong_kinh_cay(5, [(1, 2), (2, 3), (3, 4), (4, 5)])', '4'],
          ['duong_kinh_cay(5, [(1, 2), (1, 3), (1, 4), (1, 5)])', '2'],
          ['duong_kinh_cay(1, [])', '0', 'Cây chỉ có một đỉnh.'],
          ['duong_kinh_cay(6, [(1, 2), (2, 3), (2, 4), (4, 5), (5, 6)])', '4', 'Đường dài nhất không nhất thiết đi qua đỉnh 1.'],
        ],
        large: [
          ['duong_kinh_cay(10000, [(i, i + 1) for i in range(1, 10000)])', '9999', 'Cây dạng đường thẳng dài 10000 đỉnh: không dùng đệ quy.'],
        ],
        sol: 'from collections import deque\n\ndef duong_kinh_cay(n, canh):\n    if n <= 1:\n        return 0\n    ke = [[] for _ in range(n + 1)]\n    for a, b in canh:\n        ke[a].append(b)\n        ke[b].append(a)\n\n    def bfs_xa(bd):\n        kc = [-1] * (n + 1)\n        kc[bd] = 0\n        q = deque([bd])\n        xa = bd\n        while q:\n            u = q.popleft()\n            if kc[u] > kc[xa]:\n                xa = u\n            for v in ke[u]:\n                if kc[v] == -1:\n                    kc[v] = kc[u] + 1\n                    q.append(v)\n        return xa, kc[xa]\n\n    dinh_xa, _ = bfs_xa(1)\n    _, ket_qua = bfs_xa(dinh_xa)\n    return ket_qua',
        hints: [
          'Viết hàm phụ bfs_xa(bd) trả về cặp (đỉnh xa nhất từ bd, khoảng cách tới đỉnh đó).',
          'Chạy bfs_xa hai lần liên tiếp để tránh tốn O(n^2) thời gian.',
        ],
        mustUse: ['import', 'for', 'while', 'return'],
      },
    ),
    prog(
      'b16-53',
      'Cây có gốc',
      'Kích thước cây con của mỗi đỉnh',
      'Cho một cây gồm n đỉnh đánh số từ 1 đến n (1 <= n <= 10000), danh sách n - 1 cạnh vô hướng canh, và đỉnh gốc goc. Viết hàm kich_thuoc_cay_con(n, canh, goc) trả về danh sách độ dài n, trong đó phần tử ở chỉ số i - 1 là số đỉnh thuộc cây con gốc i (tính cả chính đỉnh i).',
      'Duyệt BFS/DFS lặp từ goc để ghi cha của từng đỉnh và lưu thứ tự duyệt thu_tu. Duyệt ngược thu_tu, cộng dồn kích thước mỗi đỉnh vào cha của nó.',
      {
        fn: [
          ['kich_thuoc_cay_con(5, [(1, 2), (1, 3), (3, 4), (3, 5)], 1)', '[5, 1, 3, 1, 1]'],
          ['kich_thuoc_cay_con(1, [], 1)', '[1]'],
          ['kich_thuoc_cay_con(4, [(1, 2), (2, 3), (3, 4)], 2)', '[1, 4, 2, 1]', 'Gốc không phải đỉnh 1.'],
          ['kich_thuoc_cay_con(4, [(1, 2), (1, 3), (1, 4)], 4)', '[3, 1, 1, 4]', 'Chọn lá làm gốc mới.'],
        ],
        large: [
          ['sum(kich_thuoc_cay_con(10000, [(i, i + 1) for i in range(1, 10000)], 1))', '50005000', 'Cây sâu 10000 đỉnh: DFS đệ quy sẽ tràn ngăn xếp.'],
        ],
        sol: 'def kich_thuoc_cay_con(n, canh, goc):\n    ke = [[] for _ in range(n + 1)]\n    for a, b in canh:\n        ke[a].append(b)\n        ke[b].append(a)\n    cha = [0] * (n + 1)\n    cha[goc] = -1\n    thu_tu = [goc]\n    idx = 0\n    while idx < len(thu_tu):\n        u = thu_tu[idx]\n        idx += 1\n        for v in ke[u]:\n            if cha[v] == 0:\n                cha[v] = u\n                thu_tu.append(v)\n    co = [1] * (n + 1)\n    for u in reversed(thu_tu):\n        p = cha[u]\n        if p > 0:\n            co[p] += co[u]\n    return co[1:]',
        hints: [
          'Dùng mảng thu_tu duyệt dần bằng chỉ số idx để vừa là hàng đợi vừa giữ thứ tự từ gốc xuống lá.',
          'Duyệt reversed(thu_tu) bảo đảm mọi con đều đã tính xong kích thước trước khi cộng vào cha.',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b16-54',
      'BFS nhiều nguồn trên lưới',
      'Khoảng cách gần nhất tới ô số 0',
      'Cho ma trận nhị phân a gồm 0 và 1 (kích thước tối đa 100 × 100, luôn có ít nhất một ô 0). Viết hàm kc_toi_0(a) trả về ma trận cùng kích thước, trong đó ô (i, j) ghi khoảng cách ít nhất theo 4 hướng (lên, xuống, trái, phải) từ (i, j) tới ô có giá trị 0 gần nhất.',
      'Đưa đồng thời mọi ô 0 vào hàng đợi với khoảng cách 0, sau đó loang BFS để điền khoảng cách cho các ô 1.',
      {
        fn: [
          ['kc_toi_0([[0, 0, 0], [0, 1, 0], [0, 0, 0]])', '[[0, 0, 0], [0, 1, 0], [0, 0, 0]]'],
          ['kc_toi_0([[0, 0, 0], [0, 1, 0], [1, 1, 1]])', '[[0, 0, 0], [0, 1, 0], [1, 2, 1]]'],
          ['kc_toi_0([[0]])', '[[0]]', 'Ma trận chỉ có một ô 0.'],
          ['kc_toi_0([[1, 1, 1], [1, 1, 0]])', '[[3, 2, 1], [2, 1, 0]]', 'Chỉ có một ô 0 ở góc dưới phải.'],
        ],
        large: [
          ['kc_toi_0([[0 if i == 0 and j == 0 else 1 for j in range(100)] for i in range(100)])[99][99]', '198', 'Lưới 100 × 100 chỉ có một ô 0 ở góc.'],
        ],
        sol: 'from collections import deque\n\ndef kc_toi_0(a):\n    m, n = len(a), len(a[0])\n    kq = [[-1] * n for _ in range(m)]\n    q = deque()\n    for i in range(m):\n        for j in range(n):\n            if a[i][j] == 0:\n                kq[i][j] = 0\n                q.append((i, j))\n    while q:\n        i, j = q.popleft()\n        d = kq[i][j] + 1\n        for x, y in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):\n            if 0 <= x < m and 0 <= y < n and kq[x][y] == -1:\n                kq[x][y] = d\n                q.append((x, y))\n    return kq',
        hints: [
          'BFS từ từng ô 1 riêng lẻ sẽ rất chậm trên lưới 100 × 100; hãy xuất phát đồng loạt từ mọi ô 0.',
          'Khởi tạo bảng kq toàn -1 để đánh dấu các ô chưa thăm.',
        ],
        mustUse: ['import', 'for', 'while', 'return'],
      },
    ),
    prog(
      'b16-55',
      'Ngăn xếp giải mã cấu trúc lồng',
      'Giải mã xâu lồng nhau',
      'Cho xâu mã hóa s hợp lệ tuân theo quy tắc k[chuoi]: chuỗi bên trong dấu ngoặc vuông được lặp lại đúng k lần (k là số nguyên dương có thể nhiều chữ số; bên trong có thể lồng thêm các cụm khác hoặc là chữ cái thường). Viết hàm giai_ma(s) trả về xâu sau khi giải mã.',
      'Duyệt từ trái sang phải, tích lũy số k và xâu hiện tại cur. Gặp "[" thì cất (cur, k) vào ngăn xếp rồi đặt lại; gặp "]" thì lấy (truoc, m) ra và ghép truoc + cur * m.',
      {
        fn: [
          ['giai_ma("3[a]2[bc]")', "'aaabcbc'"],
          ['giai_ma("3[a2[c]]")', "'accaccacc'"],
          ['giai_ma("2[abc]3[cd]ef")', "'abcabccdcdcdef'", 'Có phần chữ thường đứng sau ngoặc.'],
          ['giai_ma("10[z]")', "'zzzzzzzzzz'", 'Hệ số lặp có nhiều chữ số.'],
        ],
        large: [
          ['len(giai_ma("20[a10[b5[cd]]]"))', '2220', 'Nhiều lớp ngoặc lồng nhau với hệ số hai chữ số.'],
        ],
        sol: 'def giai_ma(s):\n    chong = []\n    cur = ""\n    k = 0\n    for c in s:\n        if c.isdigit():\n            k = k * 10 + int(c)\n        elif c == "[":\n            chong.append((cur, k))\n            cur = ""\n            k = 0\n        elif c == "]":\n            truoc, m = chong.pop()\n            cur = truoc + cur * m\n        else:\n            cur += c\n    return cur',
        hints: [
          'Cập nhật k = k * 10 + int(c) để đọc đúng số có nhiều chữ số như 12[a].',
          'Nhớ đặt lại cur = "" và k = 0 ngay sau khi cất (cur, k) vào ngăn xếp.',
        ],
        mustUse: ['for', 'if', 'return'],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b16-56',
      'BFS 0-1 bằng deque',
      'Trong đồ thị có trọng số mỗi cạnh chỉ là 0 hoặc 1, khi dùng deque chạy BFS 0-1 và đi qua cạnh (u, v) làm giảm khoảng cách tới v, ta nên đẩy v vào đâu?',
      [
        'Trọng số 0 đẩy vào đầu hàng (appendleft), trọng số 1 đẩy vào cuối hàng (append)',
        'Cả hai trường hợp đều đẩy vào cuối hàng (append)',
        'Trọng số 0 đẩy vào cuối hàng (append), trọng số 1 đẩy vào đầu hàng (appendleft)',
        'Trọng số 0 không cần đẩy vào hàng đợi',
      ],
      'Đẩy cạnh 0 vào đầu giúp duy trì các đỉnh trong hàng đợi luôn có khoảng cách không giảm (chênh nhau tối đa 1), nhờ đó tìm được đường ngắn nhất trong O(V + E).',
    ),
    prog(
      'b16-57',
      'BFS 0-1 trên lưới',
      'Sửa ít mũi tên nhất để tới đích',
      'Cho lưới luoi kích thước m × n (1 <= m, n <= 60), mỗi ô chứa một ký tự "R", "L", "D" hoặc "U" chỉ hướng mũi tên (phải, trái, xuống, lên). Từ một ô, đi sang ô kề theo đúng hướng mũi tên sẵn có tốn chi phí 0; đổi hướng mũi tên để sang một ô kề khác tốn chi phí 1. Viết hàm it_sua_nhat(luoi) trả về chi phí nhỏ nhất để đi từ (0, 0) đến (m - 1, n - 1).',
      'Mỗi ô có 4 cạnh sang ô kề với trọng số 0 (trùng mũi tên) hoặc 1 (khác mũi tên). Chạy BFS 0-1 bằng deque: chi phí 0 dùng appendleft, chi phí 1 dùng append.',
      {
        fn: [
          ['it_sua_nhat(["RRRD", "LLLD", "RRRR"])', '0'],
          ['it_sua_nhat(["RL", "DU"])', '1'],
          ['it_sua_nhat(["U"])', '0', 'Lưới chỉ có một ô.'],
          ['it_sua_nhat(["RRD", "LDR", "UUU"])', '1', 'Cần sửa đúng một mũi tên để rẽ về đích.'],
        ],
        large: [
          ['it_sua_nhat(["L" * 60 for _ in range(60)])', '118', 'Lưới 60 × 60 phải đổi hướng mọi bước đi.'],
        ],
        sol: 'from collections import deque\n\ndef it_sua_nhat(luoi):\n    m, n = len(luoi), len(luoi[0])\n    huong = (("R", 0, 1), ("L", 0, -1), ("D", 1, 0), ("U", -1, 0))\n    vc = 10 ** 9\n    kc = [[vc] * n for _ in range(m)]\n    kc[0][0] = 0\n    q = deque([(0, 0)])\n    while q:\n        i, j = q.popleft()\n        d = kc[i][j]\n        for ky_tu, di, dj in huong:\n            x, y = i + di, j + dj\n            if 0 <= x < m and 0 <= y < n:\n                cp = 0 if luoi[i][j] == ky_tu else 1\n                nd = d + cp\n                if nd < kc[x][y]:\n                    kc[x][y] = nd\n                    if cp == 0:\n                        q.appendleft((x, y))\n                    else:\n                        q.append((x, y))\n    return kc[m - 1][n - 1]',
        hints: [
          'BFS thông thường sai vì có bước tốn 0 và bước tốn 1; dùng appendleft() cho bước tốn 0 và append() cho bước tốn 1.',
          'Chỉ cập nhật và đẩy lại (x, y) khi tìm được chi phí nd thực sự nhỏ hơn kc[x][y].',
        ],
        mustUse: ['import', 'for', 'while', 'return'],
      },
    ),
    prog(
      'b16-58',
      'Đỉnh khớp (Tarjan lặp)',
      'Đỉnh khớp trong mạng',
      'Cho đồ thị vô hướng gồm n đỉnh đánh số từ 1 đến n (1 <= n <= 500) và danh sách cạnh canh (đồ thị có thể không liên thông, có thể chứa cạnh trùng hoặc khuyên). Một đỉnh là đỉnh khớp nếu khi xóa đỉnh đó (và mọi cạnh nối với nó), số thành phần liên thông của đồ thị tăng lên. Viết hàm dinh_khop(n, canh) trả về danh sách các đỉnh khớp theo thứ tự tăng dần.',
      'Khử cạnh trùng và khuyên rồi chạy thuật toán Tarjan bằng ngăn xếp (lặp) trên từng thành phần liên thông: lưu thời điểm thăm tin[u] và mốc sớm nhất low[u].',
      {
        fn: [
          ['dinh_khop(5, [(1, 2), (2, 3), (3, 1), (3, 4), (4, 5)])', '[3, 4]'],
          ['dinh_khop(3, [(1, 2), (2, 3), (3, 1)])', '[]'],
          ['dinh_khop(6, [(1, 2), (4, 5), (5, 6)])', '[5]', 'Đồ thị không liên thông, đỉnh 5 tách nhóm thứ hai.'],
          ['dinh_khop(4, [(1, 2), (1, 3), (1, 4), (2, 2), (1, 2)])', '[1]', 'Gốc cây DFS có nhiều hơn 1 nhánh con, kèm khuyên và cạnh lặp.'],
        ],
        large: [
          ['len(dinh_khop(500, [(i, i + 1) for i in range(1, 500)]))', '498', 'Đường thẳng dài 500 đỉnh: có 498 đỉnh khớp và cần cài lặp để an toàn bộ nhớ ngăn xếp.'],
        ],
        sol: 'def dinh_khop(n, canh):\n    ke = [set() for _ in range(n + 1)]\n    for a, b in canh:\n        if a != b:\n            ke[a].add(b)\n            ke[b].add(a)\n    adj = [list(s) for s in ke]\n    tin = [0] * (n + 1)\n    low = [0] * (n + 1)\n    cha = [0] * (n + 1)\n    so_con = [0] * (n + 1)\n    khop = [False] * (n + 1)\n    dong_ho = 0\n    for goc in range(1, n + 1):\n        if tin[goc] != 0:\n            continue\n        dong_ho += 1\n        tin[goc] = low[goc] = dong_ho\n        ngan = [(goc, 0)]\n        while ngan:\n            u, idx = ngan[-1]\n            if idx < len(adj[u]):\n                ngan[-1] = (u, idx + 1)\n                v = adj[u][idx]\n                if v == cha[u]:\n                    continue\n                if tin[v] == 0:\n                    cha[v] = u\n                    so_con[u] += 1\n                    dong_ho += 1\n                    tin[v] = low[v] = dong_ho\n                    ngan.append((v, 0))\n                elif tin[v] < low[u]:\n                    low[u] = tin[v]\n            else:\n                ngan.pop()\n                p = cha[u]\n                if p != 0:\n                    if low[u] < low[p]:\n                        low[p] = low[u]\n                    if cha[p] != 0 and low[u] >= tin[p]:\n                        khop[p] = True\n        if so_con[goc] >= 2:\n            khop[goc] = True\n    return [u for u in range(1, n + 1) if khop[u]]',
        hints: [
          'Khác với cầu, điều kiện đỉnh khớp với đỉnh p không phải gốc là tồn tại con u có low[u] >= tin[p] (lớn hơn hoặc bằng).',
          'Đỉnh gốc của cây DFS là đỉnh khớp khi và chỉ khi nó có ít nhất 2 nhánh con trong cây DFS.',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b16-59',
      'Ngăn xếp đơn điệu nâng cao',
      'Hình chữ nhật lớn nhất trên biểu đồ cột',
      'Cho danh sách cot gồm các số nguyên không âm là chiều cao các cột liền nhau (mỗi cột có bề rộng 1, độ dài tối đa 30000). Viết hàm dien_tich_lon_nhat(cot) trả về diện tích hình chữ nhật lớn nhất nằm gọn trong biểu đồ. Nếu danh sách rỗng thì trả về 0.',
      'Dùng ngăn xếp lưu chỉ số các cột có chiều cao tăng dần. Khi gặp cột thấp hơn (hoặc mốc 0 ảo ở cuối), lấy cột trên đỉnh ra làm chiều cao và tính bề rộng giữa hai cột thấp hơn gần nhất ở hai phía.',
      {
        fn: [
          ['dien_tich_lon_nhat([2, 1, 5, 6, 2, 3])', '10'],
          ['dien_tich_lon_nhat([2, 4])', '4'],
          ['dien_tich_lon_nhat([])', '0', 'Biểu đồ không có cột nào.'],
          ['dien_tich_lon_nhat([0, 3, 3, 0, 5])', '6', 'Có cột cao 0 chặn ngang.'],
        ],
        large: [
          ['dien_tich_lon_nhat(list(range(1, 30001)))', '225015000', '30000 cột tăng dần: thuật toán O(n^2) sẽ quá thời gian.'],
        ],
        sol: 'def dien_tich_lon_nhat(cot):\n    chong = []\n    lon_nhat = 0\n    n = len(cot)\n    for i in range(n + 1):\n        h = cot[i] if i < n else 0\n        while chong and cot[chong[-1]] >= h:\n            cao = cot[chong.pop()]\n            rong = i if not chong else i - chong[-1] - 1\n            dt = cao * rong\n            if dt > lon_nhat:\n                lon_nhat = dt\n        chong.append(i)\n    return lon_nhat',
        hints: [
          'Thêm một bước ảo i = n với chiều cao h = 0 để tự động xả sạch mọi cột còn lại trong ngăn xếp.',
          'Sau khi pop cột cao nhất, nếu ngăn xếp rỗng thì hình chữ nhật trải rộng từ 0 đến i - 1 (bề rộng i).',
        ],
        mustUse: ['for', 'while', 'if', 'return'],
      },
    ),
    prog(
      'b16-60',
      'BFS đếm đường đi ngắn nhất',
      'Số đường đi ngắn nhất',
      'Cho đồ thị vô hướng đơn (không cạnh lặp, không khuyên) gồm n đỉnh đánh số từ 1 đến n (1 <= n <= 10000), danh sách cạnh canh, và hai đỉnh s, t (1 <= s, t <= n). Viết hàm dem_duong_ngan_nhat(n, canh, s, t) trả về số lượng đường đi ít cạnh nhất khác nhau từ s đến t, lấy dư cho 1000000007. Nếu không có đường đi thì trả về 0; nếu s == t thì trả về 1.',
      'Chạy BFS từ s và duy trì thêm mảng dem[v]. Khi gặp v lần đầu (kc[v] == -1) gán dem[v] = dem[u]; khi gặp lại v với kc[v] == kc[u] + 1 thì cộng thêm dem[u] vào dem[v] theo modulo.',
      {
        fn: [
          ['dem_duong_ngan_nhat(4, [(1, 2), (1, 3), (2, 4), (3, 4)], 1, 4)', '2'],
          ['dem_duong_ngan_nhat(4, [(1, 2), (3, 4)], 1, 4)', '0'],
          ['dem_duong_ngan_nhat(3, [(1, 2)], 2, 2)', '1', 'Điểm đi trùng điểm đến.'],
          ['dem_duong_ngan_nhat(5, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5), (1, 5)], 1, 5)', '1', 'Có cạnh đi thẳng ngắn hơn các đường vòng.'],
        ],
        large: [
          ['dem_duong_ngan_nhat(3001, [(1 + 3 * k, 2 + 3 * k) for k in range(1000)] + [(1 + 3 * k, 3 + 3 * k) for k in range(1000)] + [(2 + 3 * k, 4 + 3 * k) for k in range(1000)] + [(3 + 3 * k, 4 + 3 * k) for k in range(1000)], 1, 3001)', '688423210', 'Chuỗi 1000 hình thoi nối tiếp: có 2^1000 đường ngắn nhất, phải cộng dồn theo modulo trong BFS.'],
        ],
        sol: 'from collections import deque\n\ndef dem_duong_ngan_nhat(n, canh, s, t):\n    mod = 1000000007\n    ke = [[] for _ in range(n + 1)]\n    for a, b in canh:\n        ke[a].append(b)\n        ke[b].append(a)\n    kc = [-1] * (n + 1)\n    dem = [0] * (n + 1)\n    kc[s] = 0\n    dem[s] = 1\n    q = deque([s])\n    while q:\n        u = q.popleft()\n        d = kc[u]\n        for v in ke[u]:\n            if kc[v] == -1:\n                kc[v] = d + 1\n                dem[v] = dem[u]\n                q.append(v)\n            elif kc[v] == d + 1:\n                dem[v] = (dem[v] + dem[u]) % mod\n    return dem[t]',
        hints: [
          'Nhờ BFS duyệt theo từng lớp khoảng cách tăng dần, khi lấy u khỏi hàng đợi thì dem[u] đã tính xong hoàn toàn.',
          'Đừng đẩy v vào hàng đợi lần nữa ở nhánh elif kc[v] == d + 1.',
        ],
        mustUse: ['import', 'for', 'while', 'return'],
      },
    ),
  ]),
];
