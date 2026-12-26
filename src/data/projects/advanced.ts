import type { Project } from './types.ts';

/** Dự án dùng kiến thức từ Unit 12 trở đi */
export const ADVANCED_PROJECTS: Project[] = [
  {
    id: 'tic-tac-toe',
    unit: 12,
    title: 'Cờ ca rô 3 × 3',
    about: 'Bàn cờ cho hai người chơi: thay phiên đặt X và O, không cho đánh vào ô đã có quân, tự biết ai thắng hay hòa.',
    steps: [
      {
        title: 'Đặt quân đầu tiên',
        task: 'Bàn cờ 3 × 3, ô trống là dấu chấm. Đọc hàng và cột (từ 1 tới 3) trên một dòng, đặt X vào ô đó rồi in bàn cờ, các ô cách nhau 1 dấu cách.',
        hints: [
          'Tạo bảng bằng [["."] * 3 for _ in range(3)].',
          'Hàng và cột trong Python bắt đầu từ 0 nên phải trừ 1.',
          'print(*hang) in các ô của một hàng cách nhau 1 dấu cách.',
        ],
        why: 'Người chơi đếm từ 1, Python đếm từ 0, nên trừ 1 khi đặt vào bảng.',
        code: `ban = [["."] * 3 for _ in range(3)]
h, c = map(int, input().split())
ban[h - 1][c - 1] = "X"
for hang in ban:
    print(*hang)`,
        tests: [
          { in: '2 2', out: '. . .\n. X .\n. . .' },
          { in: '1 3', out: '. . X\n. . .\n. . .' },
          { in: '3 1', out: '. . .\n. . .\nX . .', hint: 'Số thứ nhất là hàng, số thứ hai là cột.' },
          { in: '1 1', out: 'X . .\n. . .\n. . .', hint: 'Thử ô ở góc trên bên trái.' },
        ],
      },
      {
        title: 'Hai người thay phiên',
        task: 'Dòng đầu là số nước đi n, sau đó mỗi dòng một nước đi. X đi trước, rồi tới O, cứ thế thay phiên. In bàn cờ sau nước cuối cùng.',
        hints: ['Dùng một biến quan để nhớ tới lượt ai.', 'Sau mỗi nước đi, đổi lượt: quan = "O" if quan == "X" else "X".'],
        why: 'Biến quan nhớ lượt hiện tại và được đổi sau mỗi nước đi, nên cùng một dòng code đặt được cả X lẫn O.',
        code: `ban = [["."] * 3 for _ in range(3)]
n = int(input())
quan = "X"
for i in range(n):
    h, c = map(int, input().split())
    ban[h - 1][c - 1] = quan
    quan = "O" if quan == "X" else "X"
for hang in ban:
    print(*hang)`,
        tests: [
          { in: '3\n2 2\n1 1\n3 3', out: 'O . .\n. X .\n. . X' },
          { in: '0', out: '. . .\n. . .\n. . .' },
          { in: '4\n1 1\n1 2\n1 3\n2 2', out: 'X O X\n. O .\n. . .', hint: 'X đi trước, nước thứ hai và thứ tư là của O.' },
          { in: '1\n3 2', out: '. . .\n. . .\n. X .', hint: 'Thử với đúng một nước đi.' },
        ],
      },
      {
        title: 'Ô đã có quân',
        task: 'Nếu ô được chọn đã có quân thì in "Ô này có quân rồi", giữ nguyên bàn cờ và người đó đi lại ở dòng tiếp theo.',
        hints: ['Xét ô đó có khác "." không trước khi đặt quân.', 'Không đổi lượt khi nước đi không hợp lệ: continue trước dòng đổi quan.'],
        why: 'Gặp ô đã có quân thì continue bỏ qua cả việc đặt quân lẫn việc đổi lượt.',
        code: `ban = [["."] * 3 for _ in range(3)]
n = int(input())
quan = "X"
for i in range(n):
    h, c = map(int, input().split())
    if ban[h - 1][c - 1] != ".":
        print("Ô này có quân rồi")
        continue
    ban[h - 1][c - 1] = quan
    quan = "O" if quan == "X" else "X"
for hang in ban:
    print(*hang)`,
        tests: [
          { in: '4\n2 2\n2 2\n1 1\n3 3', out: 'Ô này có quân rồi\nO . .\n. X .\n. . X' },
          { in: '2\n1 1\n1 2', out: 'X O .\n. . .\n. . .' },
          { in: '5\n1 1\n1 1\n1 1\n1 2\n1 2', out: 'Ô này có quân rồi\nÔ này có quân rồi\nÔ này có quân rồi\nX O .\n. . .\n. . .', hint: 'Chọn nhầm nhiều lần liền thì vẫn là lượt của người đó.' },
          { in: '4\n1 1\n2 1\n1 1\n3 3', out: 'Ô này có quân rồi\nX . .\nO . .\n. . X', hint: 'Ô do chính mình đặt cũng là ô đã có quân.' },
        ],
      },
      {
        title: 'Ai thắng',
        task: 'Ba quân giống nhau trên một hàng, một cột hoặc một đường chéo là thắng. Có người thắng thì dừng, bỏ qua các nước đi sau. In bàn cờ rồi in "X thắng", "O thắng" hoặc "Chưa ai thắng".',
        hints: [
          'Viết hàm thang(q) kiểm tra 3 hàng, 3 cột và 2 đường chéo.',
          'Python cho so sánh nối tiếp: ban[i][0] == ban[i][1] == ban[i][2] == q.',
          'Đường chéo thứ hai gồm các ô [0][2], [1][1], [2][0].',
        ],
        why: 'Chỉ người vừa đi mới có thể vừa thắng, nên sau mỗi nước đi chỉ cần xét quân đó.',
        code: `ban = [["."] * 3 for _ in range(3)]

def thang(q):
    for i in range(3):
        if ban[i][0] == ban[i][1] == ban[i][2] == q:
            return True
        if ban[0][i] == ban[1][i] == ban[2][i] == q:
            return True
    if ban[0][0] == ban[1][1] == ban[2][2] == q:
        return True
    return ban[0][2] == ban[1][1] == ban[2][0] == q

n = int(input())
quan = "X"
ket_qua = "Chưa ai thắng"
for i in range(n):
    h, c = map(int, input().split())
    if ban[h - 1][c - 1] != ".":
        print("Ô này có quân rồi")
        continue
    ban[h - 1][c - 1] = quan
    if thang(quan):
        ket_qua = quan + " thắng"
        break
    quan = "O" if quan == "X" else "X"
for hang in ban:
    print(*hang)
print(ket_qua)`,
        tests: [
          { in: '5\n1 1\n2 1\n1 2\n2 2\n1 3', out: 'X X X\nO O .\n. . .\nX thắng' },
          { in: '3\n2 2\n1 1\n3 3', out: 'O . .\n. X .\n. . X\nChưa ai thắng' },
          { in: '6\n1 1\n1 2\n2 1\n2 2\n3 3\n3 2', out: 'X O .\nX O .\n. O X\nO thắng', hint: 'Ba quân trên một cột cũng là thắng, và O cũng có thể thắng.' },
          { in: '5\n1 1\n1 2\n2 2\n1 3\n3 3', out: 'X O O\n. X .\n. . X\nX thắng', hint: 'Xét đường chéo từ góc trên trái xuống góc dưới phải.' },
          { in: '5\n1 3\n1 1\n2 2\n1 2\n3 1', out: 'O O X\n. X .\nX . .\nX thắng', hint: 'Xét đường chéo từ góc trên phải xuống góc dưới trái.' },
          { in: '7\n3 1\n2 1\n3 2\n2 2\n3 3\n2 3\n1 1', out: '. . .\nO O .\nX X X\nX thắng', hint: 'Có người thắng thì dừng, các nước đi sau không được đặt nữa.' },
          { in: '6\n1 1\n2 1\n1 2\n2 2\n3 3\n2 3', out: 'X X .\nO O O\n. . X\nO thắng', hint: 'Hàng ở giữa cũng phải được xét.' },
          { in: '5\n1 3\n1 1\n2 3\n1 2\n3 3', out: 'O O X\n. . X\n. . X\nX thắng', hint: 'Cột cuối cùng cũng phải được xét.' },
          { in: '5\n1 1\n1 2\n2 1\n1 3\n3 1', out: 'X O O\nX . .\nX . .\nX thắng', hint: 'Cột đầu tiên cũng phải được xét.' },
          { in: '7\n1 1\n2 3\n2 3\n3 2\n2 1\n2 2\n1 1', out: 'Ô này có quân rồi\nÔ này có quân rồi\nX . .\nO X O\n. X .\nChưa ai thắng', hint: 'Hai đầu của một hàng giống nhau mà ô giữa khác thì chưa thắng.' },
          { in: '9\n1 2\n2 3\n2 1\n3 1\n3 2\n1 1\n1 3\n2 2\n3 3', out: 'O X X\nX O O\nO X X\nChưa ai thắng', hint: 'Bàn cờ đầy mà không có ba quân liền nhau thì chưa ai thắng.' },
          { in: '7\n2 2\n1 2\n2 1\n3 2\n3 3\n2 3\n3 1', out: '. O .\nX X O\nX O X\nChưa ai thắng', hint: 'Hai đầu của một cột giống nhau mà ô giữa khác thì chưa thắng.' },
          { in: '9\n3 2\n3 3\n1 1\n3 1\n2 2\n2 1\n1 2\n1 3\n2 3', out: 'X X .\nO X .\nO X O\nX thắng', hint: 'Cột giữa cũng phải được xét.' },
          { in: '6\n2 2\n1 1\n1 3\n3 3\n2 1\n3 1', out: 'O . X\nX X .\nO . O\nChưa ai thắng', hint: 'Đường chéo có hai X và một O thì chưa thắng.' },
          { in: '6\n2 1\n3 2\n1 3\n3 3\n1 1\n2 2', out: 'X . X\nX O .\n. O O\nChưa ai thắng', hint: 'Đường chéo có hai O và một X thì chưa thắng.' },
          { in: '6\n2 2\n1 1\n2 1\n3 2\n1 2\n1 3', out: 'O X O\nX X .\n. O .\nChưa ai thắng', hint: 'Một cột có hai X và một O thì chưa thắng.' },
        ],
      },
      {
        title: 'Hòa',
        task: 'Nếu đủ 9 quân mà không ai thắng thì in "Hòa" thay cho "Chưa ai thắng".',
        hints: ['Đếm số quân đã đặt, đừng đếm nước đi vào ô có quân rồi.', 'Nước thứ 9 vẫn có thể là nước thắng, nên xét thắng trước.'],
        why: 'Xét thắng trước rồi mới xét hòa, vì quân thứ 9 vừa làm đầy bàn vừa có thể tạo thành ba quân liền nhau.',
        code: `ban = [["."] * 3 for _ in range(3)]

def thang(q):
    for i in range(3):
        if ban[i][0] == ban[i][1] == ban[i][2] == q:
            return True
        if ban[0][i] == ban[1][i] == ban[2][i] == q:
            return True
    if ban[0][0] == ban[1][1] == ban[2][2] == q:
        return True
    return ban[0][2] == ban[1][1] == ban[2][0] == q

n = int(input())
quan = "X"
so_quan = 0
ket_qua = "Chưa ai thắng"
for i in range(n):
    h, c = map(int, input().split())
    if ban[h - 1][c - 1] != ".":
        print("Ô này có quân rồi")
        continue
    ban[h - 1][c - 1] = quan
    so_quan += 1
    if thang(quan):
        ket_qua = quan + " thắng"
        break
    if so_quan == 9:
        ket_qua = "Hòa"
    quan = "O" if quan == "X" else "X"
for hang in ban:
    print(*hang)
print(ket_qua)`,
        tests: [
          { in: '9\n1 1\n1 2\n1 3\n2 2\n2 1\n2 3\n3 2\n3 1\n3 3', out: 'X O X\nX O O\nO X X\nHòa' },
          { in: '5\n1 1\n2 1\n1 2\n2 2\n1 3', out: 'X X X\nO O .\n. . .\nX thắng' },
          { in: '9\n1 1\n1 3\n2 2\n2 1\n1 2\n3 2\n2 3\n3 1\n3 3', out: 'X X O\nO X X\nO O X\nX thắng', hint: 'Quân thứ 9 có thể là quân thắng, xét thắng trước rồi mới xét hòa.' },
          { in: '9\n1 1\n1 2\n1 3\n2 2\n2 1\n2 3\n3 2\n3 1\n3 1', out: 'Ô này có quân rồi\nX O X\nX O O\nO X .\nChưa ai thắng', hint: 'Đi 9 lần nhưng có lần chọn nhầm ô thì bàn cờ vẫn chưa đầy.' },
          { in: '8\n1 1\n1 2\n1 3\n2 2\n2 1\n2 3\n3 2\n3 1', out: 'X O X\nX O O\nO X .\nChưa ai thắng', hint: 'Mới có 8 quân thì chưa phải là hòa.' },
          { in: '6\n3 2\n2 2\n2 1\n1 3\n1 1\n3 1', out: 'X . O\nX O .\nO X .\nO thắng', hint: 'O cũng có thể thắng bằng đường chéo.' },
          { in: '7\n3 3\n1 2\n2 1\n3 1\n2 2\n1 3\n1 1', out: 'X O O\nX X .\nO . X\nX thắng', hint: 'Cả hai đường chéo vẫn phải được xét.' },
          { in: '10\n3 1\n3 2\n1 1\n3 3\n2 2\n1 3\n1 1\n1 2\n1 3\n2 3', out: 'Ô này có quân rồi\nÔ này có quân rồi\nX X O\n. X O\nX O O\nO thắng', hint: 'Thắng bằng cột cuối vẫn phải nhận ra, dù trước đó có lần chọn nhầm ô.' },
          { in: '4\n2 3\n1 3\n3 3\n3 2', out: '. . O\n. . X\n. O X\nChưa ai thắng', hint: 'Hai quân liền nhau thì chưa đủ để thắng.' },
          { in: '4\n1 3\n1 1\n2 2\n3 1', out: 'O . X\n. X .\nO . .\nChưa ai thắng', hint: 'Đường chéo có hai X và một O thì chưa thắng.' },
          { in: '5\n1 1\n2 2\n1 3\n3 3\n2 1', out: 'X . X\nX O .\n. . O\nChưa ai thắng', hint: 'Đường chéo có hai O và một X thì chưa thắng.' },
        ],
      },
    ],
    ideas: [
      'Cho máy chơi cùng bạn: máy chọn một ô trống bất kì bằng random.choice().',
      'Bàn cờ 10 × 10, năm quân liền nhau mới thắng.',
      'Chơi nhiều ván liền và ghi tỉ số.',
    ],
  },
  {
    id: 'ranking',
    unit: 13,
    title: 'Bảng xếp hạng',
    about: 'Nhập tên và điểm của mọi người, chương trình xếp hạng từ cao xuống thấp, bằng điểm thì đồng hạng, rồi tra hạng theo tên.',
    steps: [
      {
        title: 'Xếp theo điểm',
        task: 'Dòng đầu là số người n, sau đó mỗi dòng gồm tên (không có dấu cách) và điểm. In mỗi người một dòng, điểm cao đứng trước.',
        hints: [
          'Cất mỗi người thành một cặp (tên, điểm) trong danh sách, nhớ đổi điểm sang số.',
          'sort nhận key: cho mỗi người một số để so sánh. Muốn điểm cao đứng trước thì dùng số đối của điểm.',
        ],
        why: 'Sắp xếp từ nhỏ tới lớn theo số đối của điểm thì điểm cao nhất đứng đầu.',
        code: `n = int(input())
ds = []
for i in range(n):
    ten, diem = input().split()
    ds.append((ten, int(diem)))
ds.sort(key=lambda x: -x[1])
for ten, diem in ds:
    print(ten, diem)`,
        tests: [
          { in: '3\nLan 80\nMinh 95\nAn 70', out: 'Minh 95\nLan 80\nAn 70' },
          { in: '1\nHoa 10', out: 'Hoa 10' },
          { in: '4\nBinh 9\nChi 10\nDung 100\nAn 99', out: 'Dung 100\nAn 99\nChi 10\nBinh 9', hint: 'Điểm phải so theo số. So theo chữ thì 9 lại lớn hơn 100.' },
          { in: '2\nAn 0\nTu 1', out: 'Tu 1\nAn 0', hint: 'Điểm 0 cũng phải có mặt trong bảng.' },
        ],
      },
      {
        title: 'Bằng điểm thì xếp theo tên',
        task: 'Những người bằng điểm nhau thì xếp theo tên từ A tới Z.',
        hints: ['key có thể trả về một cặp: Python so phần đầu trước, bằng nhau mới so phần sau.', 'Dùng key=lambda x: (-x[1], x[0]).'],
        why: 'Python so sánh hai cặp theo từng phần: điểm khác nhau thì xong, bằng nhau mới xét tới tên.',
        code: `n = int(input())
ds = []
for i in range(n):
    ten, diem = input().split()
    ds.append((ten, int(diem)))
ds.sort(key=lambda x: (-x[1], x[0]))
for ten, diem in ds:
    print(ten, diem)`,
        tests: [
          { in: '4\nLan 80\nAn 80\nMinh 95\nBinh 80', out: 'Minh 95\nAn 80\nBinh 80\nLan 80' },
          { in: '2\nTu 50\nAn 40', out: 'Tu 50\nAn 40' },
          { in: '5\nE 1\nD 1\nC 2\nB 1\nA 2', out: 'A 2\nC 2\nB 1\nD 1\nE 1', hint: 'Có thể có nhiều nhóm bằng điểm nhau.' },
          { in: '3\nHoa 7\nHa 7\nHoang 7', out: 'Ha 7\nHoa 7\nHoang 7', hint: 'Tên ngắn hơn mà giống phần đầu thì đứng trước.' },
        ],
      },
      {
        title: 'Ghi hạng',
        task: 'Thêm hạng ở đầu mỗi dòng, ví dụ "1. Minh 95". Bằng điểm thì đồng hạng, người kế tiếp nhảy hạng: 1, 2, 2, 4.',
        hints: ['Duyệt theo vị trí i để so với người đứng ngay trên.', 'Điểm khác người đứng trên thì hạng là i + 1, bằng nhau thì giữ hạng cũ.'],
        why: 'Hạng chỉ đổi khi điểm khác người đứng trên. Khi đó hạng mới bằng số người đứng trên cộng 1, tức là i + 1.',
        code: `n = int(input())
ds = []
for i in range(n):
    ten, diem = input().split()
    ds.append((ten, int(diem)))
ds.sort(key=lambda x: (-x[1], x[0]))
hang = 1
for i in range(n):
    ten, diem = ds[i]
    if i > 0 and diem != ds[i - 1][1]:
        hang = i + 1
    print(f"{hang}. {ten} {diem}")`,
        tests: [
          { in: '4\nLan 80\nAn 80\nMinh 95\nHoa 60', out: '1. Minh 95\n2. An 80\n2. Lan 80\n4. Hoa 60' },
          { in: '2\nTu 50\nAn 40', out: '1. Tu 50\n2. An 40' },
          { in: '5\nA 9\nB 9\nC 9\nD 8\nE 8', out: '1. A 9\n1. B 9\n1. C 9\n4. D 8\n4. E 8', hint: 'Ba người đồng hạng nhất thì người kế tiếp là hạng 4.' },
          { in: '3\nC 5\nB 5\nA 5', out: '1. A 5\n1. B 5\n1. C 5', hint: 'Tất cả bằng điểm thì ai cũng hạng 1.' },
        ],
      },
      {
        title: 'Tra hạng theo tên',
        task: 'Sau danh sách có thêm một dòng ghi một cái tên. In bảng như trước, rồi in "An hạng 2", không có người đó thì in "Không có An trong bảng".',
        hints: ['Đọc tên cần tra trước khi in bảng, vì nó nằm ngay sau danh sách.', 'Khi in tới đúng người đó thì cất hạng lại, in câu trả lời sau cùng.'],
        why: 'Hạng của mỗi người đã được tính trong lúc in bảng, chỉ cần cất lại đúng lúc, không phải tìm thêm lần nữa.',
        code: `n = int(input())
ds = []
for i in range(n):
    ten, diem = input().split()
    ds.append((ten, int(diem)))
can_tim = input()
ds.sort(key=lambda x: (-x[1], x[0]))
hang = 1
tra_loi = f"Không có {can_tim} trong bảng"
for i in range(n):
    ten, diem = ds[i]
    if i > 0 and diem != ds[i - 1][1]:
        hang = i + 1
    print(f"{hang}. {ten} {diem}")
    if ten == can_tim:
        tra_loi = f"{ten} hạng {hang}"
print(tra_loi)`,
        tests: [
          { in: '4\nLan 80\nAn 80\nMinh 95\nHoa 60\nLan', out: '1. Minh 95\n2. An 80\n2. Lan 80\n4. Hoa 60\nLan hạng 2' },
          { in: '2\nTu 50\nAn 40\nBa', out: '1. Tu 50\n2. An 40\nKhông có Ba trong bảng' },
          { in: '3\nAn 1\nBa 2\nChi 3\nAn', out: '1. Chi 3\n2. Ba 2\n3. An 1\nAn hạng 3', hint: 'Người đứng cuối bảng cũng phải tra được.' },
          { in: '3\nAn 1\nBa 2\nChi 3\nChi', out: '1. Chi 3\n2. Ba 2\n3. An 1\nChi hạng 1', hint: 'Người đứng đầu bảng cũng phải tra được.' },
          { in: '1\nHoang 9\nHoa', out: '1. Hoang 9\nKhông có Hoa trong bảng', hint: 'Phải đúng cả tên, giống phần đầu thì chưa phải.' },
        ],
      },
    ],
    ideas: [
      'Chỉ in 3 người đầu bảng, kèm cả những người đồng hạng 3.',
      'Mỗi người có điểm nhiều vòng, xếp theo tổng.',
      'Cho nhập thêm một người mới rồi in lại bảng.',
    ],
  },
  {
    id: 'maze',
    unit: 16,
    title: 'Tìm đường trong mê cung',
    about: 'Nhập bản đồ mê cung bằng chữ, chương trình tìm đường ngắn nhất từ lối vào tới lối ra và vẽ đường đi lên bản đồ.',
    steps: [
      {
        title: 'Đọc bản đồ',
        task: 'Dòng đầu là số hàng và số cột, sau đó là bản đồ: # là tường, dấu chấm là lối đi, S là lối vào, E là lối ra. In hàng và cột của S và E, đếm từ 1.',
        hints: ['Cất bản đồ thành danh sách các hàng, mỗi hàng là một danh sách ký tự.', 'Duyệt mọi ô bằng hai vòng for, gặp S hay E thì nhớ vị trí.'],
        why: 'Để mỗi hàng là danh sách ký tự, vì ở bước cuối ta sẽ sửa từng ô để vẽ đường đi.',
        code: `r, c = map(int, input().split())
luoi = [list(input()) for _ in range(r)]
for i in range(r):
    for j in range(c):
        if luoi[i][j] == "S":
            vao = (i, j)
        elif luoi[i][j] == "E":
            ra = (i, j)
print("Vào:", vao[0] + 1, vao[1] + 1)
print("Ra:", ra[0] + 1, ra[1] + 1)`,
        tests: [
          { in: '4 5\nS.#..\n#.#.#\n#...E\n##...', out: 'Vào: 1 1\nRa: 3 5' },
          { in: '1 2\nSE', out: 'Vào: 1 1\nRa: 1 2' },
          { in: '3 3\nE..\n##.\nS..', out: 'Vào: 3 1\nRa: 1 1', hint: 'Lối ra có thể nằm phía trên lối vào.' },
          { in: '2 4\n#..E\nS..#', out: 'Vào: 2 1\nRa: 1 4', hint: 'In hàng trước, cột sau.' },
        ],
      },
      {
        title: 'Đi được tới đâu',
        task: 'Từ S, mỗi bước đi sang ô kề bên trên, dưới, trái, phải nếu không phải tường. In thêm một dòng số ô tới được, tính cả S.',
        hints: [
          'Dùng BFS: hàng đợi deque bắt đầu với S, lấy ra từng ô rồi thêm các ô kề chưa tới.',
          'Kiểm tra ô kề có nằm trong bản đồ không trước khi xem nó có phải tường không.',
          'Cất các ô đã tới vào một từ điển để không đi lại.',
        ],
        why: 'BFS loang ra từ S, ô nào cũng chỉ vào hàng đợi một lần. Khi hàng đợi rỗng, từ điển chứa đúng những ô tới được.',
        code: `from collections import deque

r, c = map(int, input().split())
luoi = [list(input()) for _ in range(r)]
for i in range(r):
    for j in range(c):
        if luoi[i][j] == "S":
            vao = (i, j)
        elif luoi[i][j] == "E":
            ra = (i, j)
print("Vào:", vao[0] + 1, vao[1] + 1)
print("Ra:", ra[0] + 1, ra[1] + 1)

buoc = {vao: 0}
doi = deque([vao])
while doi:
    i, j = doi.popleft()
    for x, y in [(i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)]:
        if 0 <= x < r and 0 <= y < c and luoi[x][y] != "#" and (x, y) not in buoc:
            buoc[(x, y)] = buoc[(i, j)] + 1
            doi.append((x, y))
print("Tới được:", len(buoc), "ô")`,
        tests: [
          { in: '4 5\nS.#..\n#.#.#\n#...E\n##...', out: 'Vào: 1 1\nRa: 3 5\nTới được: 13 ô' },
          { in: '3 4\nS.#E\n..#.\n..#.', out: 'Vào: 1 1\nRa: 1 4\nTới được: 6 ô' },
          { in: '2 3\nS#E\n#..', out: 'Vào: 1 1\nRa: 1 3\nTới được: 1 ô', hint: 'S bị vây kín thì chỉ tới được chính nó, không đi chéo được.' },
          { in: '3 3\nE..\n##.\nS..', out: 'Vào: 3 1\nRa: 1 1\nTới được: 7 ô', hint: 'Phải đi được cả bốn hướng, kể cả đi lên và sang trái.' },
          { in: '3 3\n.S.\n.#.\n.E.', out: 'Vào: 1 2\nRa: 3 2\nTới được: 8 ô', hint: 'Đừng để chỉ số âm: luoi[-1] trong Python là hàng cuối cùng.' },
          { in: '1 2\nES', out: 'Vào: 1 2\nRa: 1 1\nTới được: 2 ô', hint: 'Bản đồ chỉ có một hàng thì vẫn đi sang trái được.' },
          { in: '2 1\nE\nS', out: 'Vào: 2 1\nRa: 1 1\nTới được: 2 ô', hint: 'Bản đồ chỉ có một cột thì vẫn đi lên được.' },
          { in: '2 2\nS#\nE.', out: 'Vào: 1 1\nRa: 2 1\nTới được: 3 ô', hint: 'Ô ở hàng cuối và cột cuối cũng phải tới được.' },
        ],
      },
      {
        title: 'Đường ngắn nhất',
        task: 'In thêm số bước ít nhất để đi từ S tới E, dạng "Đường ngắn nhất: 6 bước". Không tới được thì in "Không có đường ra".',
        hints: ['Khi thêm một ô vào hàng đợi, số bước tới nó bằng số bước của ô hiện tại cộng 1.', 'E không có trong từ điển nghĩa là không tới được.'],
        why: 'BFS xét các ô theo thứ tự xa dần, nên lần đầu tới một ô cũng là lần tới bằng ít bước nhất.',
        code: `from collections import deque

r, c = map(int, input().split())
luoi = [list(input()) for _ in range(r)]
for i in range(r):
    for j in range(c):
        if luoi[i][j] == "S":
            vao = (i, j)
        elif luoi[i][j] == "E":
            ra = (i, j)
print("Vào:", vao[0] + 1, vao[1] + 1)
print("Ra:", ra[0] + 1, ra[1] + 1)

buoc = {vao: 0}
doi = deque([vao])
while doi:
    i, j = doi.popleft()
    for x, y in [(i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)]:
        if 0 <= x < r and 0 <= y < c and luoi[x][y] != "#" and (x, y) not in buoc:
            buoc[(x, y)] = buoc[(i, j)] + 1
            doi.append((x, y))
print("Tới được:", len(buoc), "ô")
if ra in buoc:
    print("Đường ngắn nhất:", buoc[ra], "bước")
else:
    print("Không có đường ra")`,
        tests: [
          { in: '4 5\nS.#..\n#.#.#\n#...E\n##...', out: 'Vào: 1 1\nRa: 3 5\nTới được: 13 ô\nĐường ngắn nhất: 6 bước' },
          { in: '3 4\nS.#E\n..#.\n..#.', out: 'Vào: 1 1\nRa: 1 4\nTới được: 6 ô\nKhông có đường ra' },
          { in: '1 2\nSE', out: 'Vào: 1 1\nRa: 1 2\nTới được: 2 ô\nĐường ngắn nhất: 1 bước', hint: 'S và E đứng cạnh nhau thì chỉ mất 1 bước.' },
          { in: '5 7\nS......\n.#####.\n.#...#.\n.#.#.#.\n...#..E', out: 'Vào: 1 1\nRa: 5 7\nTới được: 24 ô\nĐường ngắn nhất: 10 bước', hint: 'Có hai đường tới E, phải chọn đường ngắn hơn.' },
          { in: '3 3\nE..\n##.\nS..', out: 'Vào: 3 1\nRa: 1 1\nTới được: 7 ô\nĐường ngắn nhất: 6 bước', hint: 'Đường đi có thể phải vòng lên trên và sang trái.' },
          { in: '4 2\n#.\nE.\n..\nS.', out: 'Vào: 4 1\nRa: 2 1\nTới được: 7 ô\nĐường ngắn nhất: 2 bước', hint: 'Lấy ô ở đầu hàng đợi. Lấy ở cuối thì đường tìm thấy có thể dài hơn.' },
        ],
      },
      {
        title: 'Vẽ đường đi',
        task: 'Có đường ra thì in thêm bản đồ, các ô trên đường ngắn nhất đổi thành dấu *, S và E giữ nguyên. Bản đồ ở đây luôn chỉ có một đường ngắn nhất.',
        hints: [
          'Khi tới một ô mới, nhớ thêm nó được đi tới từ ô nào.',
          'Bắt đầu từ E, lần ngược theo các ô đã nhớ cho tới khi gặp S.',
          '"".join(hang) ghép một hàng thành xâu để in.',
        ],
        why: 'Mỗi ô nhớ ô đứng ngay trước nó, nên từ E lần ngược về S là ra cả đường đi.',
        code: `from collections import deque

r, c = map(int, input().split())
luoi = [list(input()) for _ in range(r)]
for i in range(r):
    for j in range(c):
        if luoi[i][j] == "S":
            vao = (i, j)
        elif luoi[i][j] == "E":
            ra = (i, j)
print("Vào:", vao[0] + 1, vao[1] + 1)
print("Ra:", ra[0] + 1, ra[1] + 1)

buoc = {vao: 0}
truoc = {}
doi = deque([vao])
while doi:
    i, j = doi.popleft()
    for x, y in [(i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)]:
        if 0 <= x < r and 0 <= y < c and luoi[x][y] != "#" and (x, y) not in buoc:
            buoc[(x, y)] = buoc[(i, j)] + 1
            truoc[(x, y)] = (i, j)
            doi.append((x, y))
print("Tới được:", len(buoc), "ô")
if ra in buoc:
    print("Đường ngắn nhất:", buoc[ra], "bước")
    i, j = truoc[ra]
    while (i, j) != vao:
        luoi[i][j] = "*"
        i, j = truoc[(i, j)]
    for hang in luoi:
        print("".join(hang))
else:
    print("Không có đường ra")`,
        tests: [
          { in: '4 5\nS.#..\n#.#.#\n#...E\n##...', out: 'Vào: 1 1\nRa: 3 5\nTới được: 13 ô\nĐường ngắn nhất: 6 bước\nS*#..\n#*#.#\n#***E\n##...' },
          { in: '3 4\nS.#E\n..#.\n..#.', out: 'Vào: 1 1\nRa: 1 4\nTới được: 6 ô\nKhông có đường ra' },
          { in: '1 2\nSE', out: 'Vào: 1 1\nRa: 1 2\nTới được: 2 ô\nĐường ngắn nhất: 1 bước\nSE', hint: 'S và E đứng cạnh nhau thì không có ô nào thành dấu *.' },
          { in: '5 7\nS......\n.#####.\n.#...#.\n.#.#.#.\n...#..E', out: 'Vào: 1 1\nRa: 5 7\nTới được: 24 ô\nĐường ngắn nhất: 10 bước\nS******\n.#####*\n.#...#*\n.#.#.#*\n...#..E', hint: 'Chỉ đánh dấu đường ngắn nhất, không đánh dấu mọi ô đã đi qua.' },
          { in: '3 3\nE..\n##.\nS..', out: 'Vào: 3 1\nRa: 1 1\nTới được: 7 ô\nĐường ngắn nhất: 6 bước\nE**\n##*\nS**', hint: 'Đường đi ngược lên trên cũng phải vẽ đúng.' },
          { in: '3 5\n....E\nS##.#\n....#', out: 'Vào: 2 1\nRa: 1 5\nTới được: 11 ô\nĐường ngắn nhất: 5 bước\n****E\nS##.#\n....#', hint: 'Lấy ô ở đầu hàng đợi. Lấy ở cuối thì đường tìm thấy có thể dài hơn.' },
        ],
      },
    ],
    ideas: [
      'Thêm ô nước, đi vào mất 3 bước. Khi đó cần thuật toán Dijkstra ở Unit 20.',
      'Cho người chơi tự đi bằng các chữ W, A, S, D rồi so với đường ngắn nhất.',
      'Tự tạo mê cung ngẫu nhiên và kiểm tra xem có đường ra không.',
    ],
  },
];
