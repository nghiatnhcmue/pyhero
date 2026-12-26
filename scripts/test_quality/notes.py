"""Những chỗ trong đề mà người soạn phải chỉ thêm cho bước đối chiếu test (check.py)."""

# Đề gọi dữ liệu bằng tên khác với lời giải mẫu: {tên trong đề: cách lấy ra}.
# Dùng được các biến của lời giải, tham số của hàm và dong (từng dòng dữ liệu vào, đã tách thành các số).
NAMES = {
    'u6-n5-boss': {'điểm': 'ds_diem', 'nào': 'ds_diem'},
    'b9-51': {'dương': '[von, muc_tieu]'},
    'b9-62': {'n': '[d[0] for d in dong[1:]]'},
    'b14-52': {'x': 'a'},
    'b17-59': {'x': 'moc'},
    'b18-46': {'k': 'len(lo)'},
    'b20-32': {'w': '[d[2] for d in dong[1:-1]]'},
    'b21-22': {'n': 'len(p) - 1'},
    'b22-45': {'k': "[x for loai, x in lenh if loai == '?']"},
    'b23-29': {'w': '[d[2] for d in dong[1:]]'},
    'b23-35': {'so_luong': '[d[1] for d in dong[1:] if len(d) > 2]', 'don_gia': '[d[2] for d in dong[1:] if len(d) > 2]'},
    'b23-36': {'diem': 'dong[1:]'},
    'b23-52': {'s': '[d[0] for d in dong[1:]]', 'e': '[d[1] for d in dong[1:]]', 'w': '[d[2] for d in dong[1:]]'},
    'b23-57': {'a': 'dong[1]'},
    'b23-59': {'a': 'dong[1:]'},
    'dt-tl02-c': {'s': '[d[0] for d in dong[1:]]', 'e': '[d[1] for d in dong[1:]]'},
    'dt-tl03-d': {'c': '[d[2] for d in dong[1:]]'},
    'dt-tl04-d': {'h': 'dong[1]'},
    'dt-tl05-a': {'y': '[d[2] for d in dong[1:]]'},
    'dt-tl05-c': {'điểm': '[d[1] for d in dong[1:]]', 'thời': '[d[2] for d in dong[1:]]', 'gian': '[d[2] for d in dong[1:]]'},
    'dt-tl06-b': {'a': 'dong[1]'},
    'dt-tl07-b': {'k': 'dong[0]'},
    'dt-tl07-d': {'l': '[d[0] for d in dong[1:]]', 'r': '[d[1] for d in dong[1:]]'},
    'dt-tl08-c': {'l': 'dong[1]'},
    'dt-tl09-a': {'s': 'dong[1]'},
    'dt-tl09-d': {'a': 'dong[1]'},
    'dt-tl10-e': {'s': '[d[0] for d in dong[1:]]', 'e': '[d[1] for d in dong[1:]]', 'p': '[d[2] for d in dong[1:]]'},
}

# Tên đứng cạnh một con số trong đề nhưng không phải dữ liệu vào: kết quả, số trung gian hoặc lời văn
NOT_INPUT = {
    'u9-n5-boss': ['delta'],
    'b4-53': ['k'],
    'b8-52': ['nguyên'],
    'b8-59': ['mau'],
    'b9-28': ['a'],
    'b9-29': ['x'],
    'b9-48': ['y²'],
    'b9-58': ['a'],
    'b9-60': ['a', 'b'],
    'b9-63': ['q'],
    'b10-47': ['sâu'],
    'b10-50': ['n'],
    'b10-58': ['a', 'b'],
    'b14-57': ['x'],
    'b19-52': ['tích'],
    'b19-53': ['tích'],
    'b22-24': ['l'],
    'b22-50': ['l'],
    'dt-tl04-b': ['k'],
    'dt-tl05-b': ['k'],
}

# Mốc trong đề mà không dữ liệu hợp lệ nào chạm đúng được: {mã bài: {mốc: lý do}}
UNREACHABLE = {
    'u12-n6-c3': {'tối đa 8 ô xung': 'số ô kề, đã có test ô giữa đủ 8 ô kề'},
    'b5-50': {'p <= 10 ** 9': 'số nguyên tố lớn nhất không vượt 10^9 là 999999937'},
    'b5-52': {
        '0 <= n': '0 có bốn chữ số giống nhau nên đề đã loại',
        'n <= 9999': '9999 có bốn chữ số giống nhau nên đề đã loại',
    },
    'b10-29': {'tối đa 4 số': 'phạm vi mà hàm kiểm định tự duyệt, không phải dữ liệu vào'},
    'b12-26': {'tối đa 8 ô kề': 'số ô kề, đã có test ô giữa đủ 8 ô kề'},
    'b12-42': {'tối đa 8 ô kề': 'số ô kề, đã có test ô giữa đủ 8 ô kề'},
    'b18-50': {'p <= 5000': 'số nguyên tố lớn nhất không vượt 5000 là 4999'},
    'dt-hcm21-a': {'n <= 10000': 'không quyển sách nào dùng đúng 10000 chữ số, gần nhất là 9998'},
}

# Câu trong đề là quy ước xếp loại hoặc quy ước riêng, nên dữ liệu được phép vượt qua: {mã bài: {mốc: lý do}}
NOT_A_CAP = {
    'b23-58': {'1 <= t__phan_tu': 'phần tử 0 của danh sách t là chỗ trống do lời giải thêm vào'},
}

# Đề nói "không làm thay đổi danh sách" về thứ khác chứ không phải dữ liệu truyền vào: {mã bài: lý do}
NOT_ABOUT_INPUT = {
    'b10-29': 'nói về hàm f cần kiểm định, đã có test với hàm f làm hỏng danh sách',
}

# Hàm mà đề chỉ cấm trong một cách dùng nên không cấm hẳn được: {mã bài: {hàm: lý do}}
FAIR_USES = {
    'b15-13': {'max': 'đề chỉ cấm gọi trên cả danh sách, max của hai số trong lời giải đệ quy vẫn hợp lệ'},
}

# Bài tự đặt giá trị cho biến theo đề nên không chạy lại được với giá trị khác: {mã bài: lý do}
FIXED_VALUES = {
    'u1-n5-boss': 'đề yêu cầu khai báo đúng hai giá trị này',
    'b1-58': 'hình vẽ cố định, ba biến chỉ để học sinh dùng lại ký tự',
}

# Điều kiện của lời giải mẫu chỉ nhận được một giá trị với mọi dữ liệu hợp lệ: {mã bài: {điều kiện: lý do}}
ONE_SIDED = {
    'pj-contacts-1': {"viec == 'tim'": 'tới bước 5 mới có lệnh lạ'},
    'pj-contacts-2': {"viec == 'sua'": 'tới bước 5 mới có lệnh lạ'},
    'pj-contacts-3': {"viec == 'dem'": 'tới bước 5 mới có lệnh lạ'},
    'pj-contacts-4': {"viec == 'in'": 'tới bước 5 mới có lệnh lạ'},
    'u20-n5-boss': {
        'h': 'luôn tới được ô đích nên hàm trả về trước khi hàng đợi rỗng',
        'd > kc[i, j]': 'giá tính theo ô bước vào nên lần đầu tới mỗi ô đã là rẻ nhất',
    },
    'b4-54': {'1 <= r2': 'r2 = k - r với r từ 1 tới k - 1 nên luôn dương'},
    'b4-57': {
        '(y + 1) * (y + 1) <= y2': 'sửa sai số của căn số thực, trong giới hạn của đề căn luôn đúng',
        'y * y > y2': 'sửa sai số của căn số thực, trong giới hạn của đề căn luôn đúng',
    },
    'b4-59': {
        '(can + 1) * (can + 1) <= n': 'sửa sai số của căn số thực, trong giới hạn của đề căn luôn đúng',
        'can * can > n': 'sửa sai số của căn số thực, trong giới hạn của đề căn luôn đúng',
    },
    'b6-53': {'c2 != c1': 'cách bỏ phiếu không bao giờ giữ hai ứng viên giống nhau'},
    'b7-48': {
        'len(t) > 0': 'chỉ gọi với phần đã biết độ dài',
        'int(dau[:2]) <= 99': 'số có hai chữ số không vượt quá 99',
    },
    'b7-55': {'dong': 'câu có ít nhất một từ nên dòng cuối không bao giờ rỗng'},
    'b7-60': {
        "c <= '9'": 'các ký tự đề cho phép đều đứng trước hoặc là chữ số trong bảng mã',
        "s[i] <= '9'": 'các ký tự đề cho phép đều đứng trước hoặc là chữ số trong bảng mã',
    },
    'b8-45': {'thang == 2': 'mọi tháng khác đã xét ở các nhánh trước'},
    'b8-54': {'isinstance(bieu_thuc, str)': 'đề nói tham số là xâu'},
    'b8-57': {'isinstance(s, str)': 'đề nói tham số là xâu'},
    'b8-58': {'tok': 'các phần lấy từ split() không bao giờ rỗng'},
    'b8-60': {
        'tong < 1': 'xâu khác rỗng chỉ gồm chữ số La Mã luôn có tổng dương',
        'tong > 3999': 'đã trả về ngay trong vòng lặp',
    },
    'b9-22': {
        'k > 0': 'sửa sai số của log10, a mũ b luôn có ít nhất một chữ số',
        '10 ** (k - 1) > n': 'sửa sai số của log10, trong giới hạn của đề log10 không lệch lên',
    },
    'b9-50': {'m < 0': 'đề cho m >= 0'},
    'b9-61': {'b >= 1': 'đề cho 1 ≤ A ≤ B'},
    'b9-63': {'x < 2': 'nơi gọi đã kiểm tra c >= 2'},
    'b10-50': {'x < 2': 'chỉ gọi với số từ d + 1 >= 2'},
    'b12-52': {'n == 0': 'bảng luôn có ít nhất một hàng'},
    'b13-53': {'l <= r': 'k hợp lệ nên hàm trả về trước khi hết đoạn'},
    'b13-57': {'trai <= phai': 'luôn tìm được chỗ cắt nên hàm trả về trong vòng lặp'},
    'b13-60': {'lo > hi': 'đoạn [lo, hi] luôn có lo <= hi'},
    'b15-52': {'u != v': 'đề cho u != v'},
    'b15-62': {'(x - 1) ** k >= l': 'sửa sai số của căn số thực, làm tròn không bao giờ dư hẳn 1 đơn vị'},
    'b15-63': {'i >= 0': 'luôn có tập rỗng với tổng 0 để ghép'},
    'b16-61': {'q': 'luôn có đường về chuồng nên vòng lặp dừng trước khi hàng đợi rỗng'},
    'b17-29': {
        '0 <= t - i': 'hàng của mỗi lượt không vượt quá số bước đã đi',
        '0 <= t - j': 'hàng của mỗi lượt không vượt quá số bước đã đi',
    },
    'b18-28': {'h < 0': 'các ô cấm đã sắp theo hàng nên hiệu hàng không âm'},
    'b18-50': {
        'k < 0': 'đề cho 0 <= k <= n',
        'k > n': 'đề cho 0 <= k <= n',
        'k > 0': 'k <= n nên k về 0 trước hoặc cùng lúc với n',
    },
    'b18-52': {'k < 0': 'đề cho 0 <= k <= n', 'k > n': 'đề cho 0 <= k <= n'},
    'b19-20': {
        'tren_doan(c, d, a)': 'đầu đoạn nằm trên cạnh thì đã trả về True từ bước kiểm tra đầu mút',
        'tren_doan(c, d, b)': 'đầu đoạn nằm trên cạnh thì đã trả về True từ bước kiểm tra đầu mút',
    },
    'b19-24': {'huong(a, b, p) == 0': 'chỉ gọi tren_doan khi ba điểm đã thẳng hàng'},
    'b19-35': {'y < 0': 'các góc phần tư khác đã xét ở nhánh trước'},
    'b19-38': {
        'len(ds) != 4': 'đề cho đúng 4 điểm',
        'd[5] == 2 * d[0]': 'với tọa độ nguyên, bốn cạnh bằng nhau và hai đường chéo bằng nhau thì chắc chắn là hình vuông',
    },
    'b19-42': {'n < 3': 'đề cho n >= 3'},
    'b19-59': {
        'poly': 'đã dừng ngay khi phần giao còn ít hơn 3 đỉnh',
        'in_e': 'trường hợp cả hai đầu ở trong đã xét ở nhánh trước',
        'in_s': 'hai trường hợp có đầu s ở trong đã xét ở nhánh trước',
    },
    'b19-60': {'lo <= hi': 'k âm đã trả về từ đầu nên đoạn [v - k, v + k] luôn chứa v'},
    'b20-21': {'d > kc[u]': 'giá tính theo đỉnh bước vào nên lần đầu tới mỗi đỉnh đã là rẻ nhất'},
    'b20-39': {'kc[s] > 0': 'mỗi thành phố chỉ có một kho nên không lặp lại trong danh sách'},
    'b20-54': {'pq': 'luôn tới được ô đích nên hàm trả về trước khi hàng đợi rỗng'},
    'b20-57': {'tien + gia[u - 1] < kc[u][xang + 1]': 'thêm một lít luôn tốn thêm tiền nên lúc này mức xăng cao hơn chưa có giá nào rẻ bằng'},
    'b20-59': {"ch <= 'f'": 'đề chỉ dùng chữ thường từ a tới f'},
    'b21-39': {'S < 0': 'đề cho 0 <= S', 'S == 0': 'n bằng 0 mà S dương thì đã trả về ở điều kiện S > n * k'},
    'b21-42': {'w <= 0': 'đề cho trong_luong > 0'},
    'b21-47': {'n == 0': 'không có đỉnh thì cũng không có cạnh, kết quả vẫn là 0'},
    'b21-54': {'S < 0': 'đề cho 0 <= S'},
    'b21-60': {'k < 0': 'đề cho 0 <= k'},
    'b22-25': {'n > 0': 'không có đỉnh thì không có cạnh nào để thêm'},
    'b22-57': {'x < res': 'res đang là vô cùng nên kết quả nhánh trái luôn nhỏ hơn'},
    'b22-59': {'l > r': 'lệnh xóa luôn đứng sau lệnh thêm cạnh đó'},
    'b23-39': {'mx >= 1': 'đề cho r >= 1'},
    'dt-nd2223-b': {'s.strip()': 'mỗi dòng là một xâu chữ in hoa nên không có dòng trống'},
    'dt-th21-d': {'m >= 1': 'R là số nguyên dương'},
}
