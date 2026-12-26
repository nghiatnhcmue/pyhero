import type { Project } from './types.ts';

/** Dự án dùng kiến thức từ Unit 7 tới Unit 11 */
export const MIDDLE_PROJECTS: Project[] = [
  {
    id: 'cipher',
    unit: 7,
    title: 'Mật mã dịch chữ',
    about: 'Giấu một câu bằng cách dịch mỗi chữ cái đi vài chỗ trong bảng chữ cái, rồi dịch ngược lại để đọc.',
    steps: [
      {
        title: 'Dịch một chữ',
        task: 'Đọc một chữ cái in hoa và số k. In chữ cái đứng sau nó k chỗ trong bảng chữ cái, qua chữ Z thì quay lại A.',
        hints: [
          'ord(chu) - ord("A") cho vị trí của chữ, tính từ 0.',
          'Cộng k rồi lấy dư cho 26 để quay vòng, sau đó dùng chr() đổi lại thành chữ.',
        ],
        why: 'Đổi chữ thành vị trí từ 0 tới 25 thì phép chia lấy dư cho 26 tự đưa Z quay về A.',
        code: `chu = input()
k = int(input())
vi_tri = (ord(chu) - ord("A") + k) % 26
print(chr(ord("A") + vi_tri))`,
        tests: [
          { in: 'A\n3', out: 'D' },
          { in: 'Y\n3', out: 'B' },
          { in: 'Z\n1', out: 'A', hint: 'Ngay sau chữ Z là chữ A.' },
          { in: 'M\n0', out: 'M', hint: 'k bằng 0 thì chữ giữ nguyên.' },
          { in: 'C\n30', out: 'G', hint: 'k có thể lớn hơn 26, khi đó quay hơn một vòng.' },
        ],
      },
      {
        title: 'Dịch cả từ',
        task: 'Bây giờ dòng đầu là một từ viết hoa, không dấu. Dịch mọi chữ cái của từ đó đi k chỗ.',
        hints: ['Cho ket_qua = "" rồi duyệt từng chữ của từ.', 'Mỗi lần lặp, nối thêm một chữ đã dịch vào ket_qua.'],
        why: 'Không sửa được từng chữ trong một xâu có sẵn, nên ghép dần thành một xâu mới.',
        code: `cau = input()
k = int(input())
ket_qua = ""
for chu in cau:
    vi_tri = (ord(chu) - ord("A") + k) % 26
    ket_qua += chr(ord("A") + vi_tri)
print(ket_qua)`,
        tests: [
          { in: 'PYTHON\n3', out: 'SBWKRQ' },
          { in: 'XYZ\n3', out: 'ABC' },
          { in: 'A\n26', out: 'A', hint: 'Dịch 26 chỗ là vừa đúng một vòng.' },
          { in: 'BANANA\n1', out: 'CBOBOB', hint: 'Chữ lặp lại thì lần nào cũng phải dịch.' },
        ],
      },
      {
        title: 'Câu có dấu cách và chữ số',
        task: 'Dòng đầu là một câu viết hoa, có thể có dấu cách, chữ số và dấu câu. Chỉ dịch các chữ từ A tới Z, còn lại giữ nguyên.',
        hints: ['Kiểm tra bằng "A" <= chu <= "Z".', 'Ký tự không phải chữ cái thì nối thẳng vào ket_qua.'],
        why: 'Dấu cách và chữ số không nằm trong 26 chữ cái, dịch chúng sẽ ra ký tự sai.',
        code: `cau = input()
k = int(input())
ket_qua = ""
for chu in cau:
    if "A" <= chu <= "Z":
        vi_tri = (ord(chu) - ord("A") + k) % 26
        ket_qua += chr(ord("A") + vi_tri)
    else:
        ket_qua += chu
print(ket_qua)`,
        tests: [
          { in: 'HEN 5 GIO, O CONG TRUONG!\n3', out: 'KHQ 5 JLR, R FRQJ WUXRQJ!' },
          { in: 'A-Z\n1', out: 'B-A' },
          { in: '2026\n5', out: '2026', hint: 'Câu chỉ có chữ số thì in ra y như cũ.' },
          { in: 'AZ@[\n2', out: 'CB@[', hint: 'Ký tự đứng ngay trước A và ngay sau Z cũng không phải chữ cái.' },
        ],
      },
      {
        title: 'Cả chữ thường',
        task: 'Dịch cả chữ thường: chữ thường vẫn ra chữ thường, chữ hoa vẫn ra chữ hoa. Chữ có dấu như đ, ọ thì giữ nguyên.',
        hints: [
          'Chữ thường cũng làm như chữ hoa, chỉ khác mốc: ord("a") thay cho ord("A").',
          'Đặt mốc vào một biến, ví dụ moc, để không phải viết phép tính hai lần.',
        ],
        why: 'Hai loại chữ chỉ khác nhau ở mốc bắt đầu. Chọn mốc trước rồi dùng chung một phép tính.',
        code: `cau = input()
k = int(input())
ket_qua = ""
for chu in cau:
    if "A" <= chu <= "Z":
        moc = ord("A")
    elif "a" <= chu <= "z":
        moc = ord("a")
    else:
        ket_qua += chu
        continue
    ket_qua += chr(moc + (ord(chu) - moc + k) % 26)
print(ket_qua)`,
        tests: [
          { in: 'Hen gap o Thu vien\n5', out: 'Mjs lfu t Ymz anjs' },
          { in: 'xyz XYZ\n3', out: 'abc ABC' },
          { in: 'Đi học!\n2', out: 'Đk jọe!', hint: 'Chữ có dấu không nằm trong 26 chữ cái nên giữ nguyên.' },
          { in: 'a{Z`\n1', out: 'b{A`', hint: 'Ký tự đứng ngay trước a và ngay sau z cũng không phải chữ cái.' },
          { in: 'AZ.\n41', out: 'PO.', hint: 'Chữ A và chữ Z cũng nằm trong bảng chữ cái.' },
        ],
      },
      {
        title: 'Giải mã',
        task: 'Thêm một dòng vào đầu dữ liệu: MA để giấu câu, GIAI để đọc lại câu đã giấu. Các dòng sau như cũ: câu rồi tới k.',
        hints: ['Giải mã là dịch lùi k chỗ.', 'Đổi k thành -k, phần còn lại giữ nguyên. Trong Python, -1 % 26 bằng 25.'],
        why: 'Dịch lùi k chỗ cũng là dịch tới -k chỗ. Phép % của Python luôn cho số từ 0 tới 25 nên không phải sửa gì thêm.',
        code: `viec = input()
cau = input()
k = int(input())
if viec == "GIAI":
    k = -k
ket_qua = ""
for chu in cau:
    if "A" <= chu <= "Z":
        moc = ord("A")
    elif "a" <= chu <= "z":
        moc = ord("a")
    else:
        ket_qua += chu
        continue
    ket_qua += chr(moc + (ord(chu) - moc + k) % 26)
print(ket_qua)`,
        tests: [
          { in: 'MA\nHen gap o Thu vien\n5', out: 'Mjs lfu t Ymz anjs' },
          { in: 'GIAI\nMjs lfu t Ymz anjs\n5', out: 'Hen gap o Thu vien' },
          { in: 'GIAI\nabc ABC\n3', out: 'xyz XYZ', hint: 'Lùi qua chữ a thì quay về z.' },
          { in: 'MA\nPython 3\n13', out: 'Clguba 3', hint: 'Việc MA vẫn phải dịch tới như trước.' },
          { in: 'GIAI\nBan be, 30\n27', out: 'Azm ad, 30', hint: 'k lớn hơn 26 thì giải mã cũng quay hơn một vòng.' },
          { in: 'MA\nc9Zê1\n49', out: 'z9Wê1', hint: 'Chữ số và chữ có dấu vẫn giữ nguyên.' },
        ],
      },
    ],
    ideas: [
      'Không biết k thì thử cả 25 cách dịch rồi in hết ra, câu nào đọc được là đúng.',
      'Mật mã khó đoán hơn: chữ thứ nhất dịch 1 chỗ, chữ thứ hai dịch 2 chỗ, cứ thế tăng dần.',
      'Gửi một câu đã giấu cho bạn cùng lớp, xem bạn có giải được không.',
    ],
  },
  {
    id: 'password',
    unit: 8,
    title: 'Chấm độ mạnh mật khẩu',
    about: 'Chấm một mật khẩu là mạnh, vừa hay yếu, chỉ ra còn thiếu gì và hỏi lại tới khi đủ mạnh. Khi thử, hãy bịa ra mật khẩu, đừng gõ mật khẩu thật.',
    steps: [
      {
        title: 'Đủ dài chưa',
        task: 'Viết hàm du_dai(mk) trả về True nếu mk có từ 8 ký tự trở lên, ngược lại trả về False.',
        hints: ['len(mk) cho số ký tự.', 'So sánh đã cho ra True hoặc False, có thể return thẳng.'],
        why: 'len(mk) >= 8 đã là True hoặc False nên trả về luôn, không cần if.',
        code: `def du_dai(mk):
    return len(mk) >= 8`,
        tests: [
          { call: 'du_dai("matkhau1")', returns: 'True' },
          { call: 'du_dai("matkhau")', returns: 'False' },
          { call: 'du_dai("")', returns: 'False', hint: 'Mật khẩu trống thì chắc chắn chưa đủ dài.' },
          { call: 'du_dai("mot mat khau rat dai")', returns: 'True', hint: 'Dấu cách cũng là một ký tự.' },
        ],
      },
      {
        title: 'Có chữ số, có chữ hoa',
        task: 'Viết thêm hai hàm: co_so(mk) cho biết mk có ít nhất một chữ số, co_hoa(mk) cho biết mk có ít nhất một chữ in hoa.',
        hints: [
          'Duyệt từng ký tự, gặp cái cần tìm thì return True ngay.',
          'return False phải nằm sau vòng lặp, thẳng hàng với for.',
          'Dùng c.isdigit() và c.isupper().',
        ],
        why: 'Gặp một cái là đủ nên return True ngay trong vòng lặp. Chỉ khi xem hết mà không gặp mới được trả về False.',
        code: `def du_dai(mk):
    return len(mk) >= 8

def co_so(mk):
    for c in mk:
        if c.isdigit():
            return True
    return False

def co_hoa(mk):
    for c in mk:
        if c.isupper():
            return True
    return False`,
        tests: [
          { call: 'co_so("lop10")', returns: 'True' },
          { call: 'co_so("lop muoi")', returns: 'False' },
          { call: 'co_hoa("xin Chao")', returns: 'True' },
          { call: 'co_hoa("xin chao")', returns: 'False' },
          { call: 'co_so("7sac")', returns: 'True', hint: 'Chữ số có thể nằm ở đầu.' },
          { call: 'co_hoa("chaO")', returns: 'True', hint: 'Chữ hoa có thể nằm ở cuối.' },
          { call: 'co_so("")', returns: 'False', hint: 'Xâu rỗng thì không có chữ số nào.' },
          { call: 'co_hoa("123!")', returns: 'False', hint: 'Chữ số và dấu câu không phải chữ hoa.' },
          { call: 'du_dai("12345678")', returns: 'True', hint: 'Giữ lại hàm du_dai của bước trước.' },
          { call: 'du_dai("1234567")', returns: 'False', hint: 'Hàm du_dai của bước trước vẫn phải đúng ở mốc 8 ký tự.' },
        ],
      },
      {
        title: 'Chấm điểm',
        task: 'Viết thêm hàm cham(mk): đủ dài được 1 điểm, có chữ số được 1 điểm, có chữ hoa được 1 điểm. Trả về tổng điểm.',
        hints: ['Cho diem = 0 rồi xét ba điều kiện riêng nhau bằng ba lệnh if.', 'Gọi lại ba hàm đã viết, không cần viết lại vòng lặp.'],
        why: 'Ba điều kiện không loại trừ nhau nên dùng ba lệnh if riêng. Dùng elif thì chỉ được cộng nhiều nhất 1 điểm.',
        code: `def du_dai(mk):
    return len(mk) >= 8

def co_so(mk):
    for c in mk:
        if c.isdigit():
            return True
    return False

def co_hoa(mk):
    for c in mk:
        if c.isupper():
            return True
    return False

def cham(mk):
    diem = 0
    if du_dai(mk):
        diem += 1
    if co_so(mk):
        diem += 1
    if co_hoa(mk):
        diem += 1
    return diem`,
        tests: [
          { call: 'cham("Matkhau2026")', returns: '3' },
          { call: 'cham("matkhau2026")', returns: '2' },
          { call: 'cham("abc")', returns: '0' },
          { call: 'cham("A1")', returns: '2', hint: 'Ngắn nhưng vẫn có chữ hoa và chữ số.' },
          { call: 'cham("rat dai nhung chi co the")', returns: '1', hint: 'Chỉ đủ dài thì được mấy điểm?' },
          { call: 'cham("5")', returns: '1', hint: 'Chỉ có chữ số thì được 1 điểm.' },
          { call: 'cham("Q")', returns: '1', hint: 'Chỉ có chữ hoa thì được 1 điểm.' },
          { call: 'cham("hoaSen20")', returns: '3', hint: 'Có đúng 8 ký tự là đủ dài.' },
          { call: 'cham("HOASENA")', returns: '1', hint: 'Có 7 ký tự thì chưa đủ dài.' },
        ],
      },
      {
        title: 'Nhận xét',
        task: 'Giờ mới viết phần chính: đọc một mật khẩu, 3 điểm in "Mạnh", 2 điểm in "Vừa", còn lại in "Yếu". Sau đó in từng điều còn thiếu, mỗi điều một dòng, theo thứ tự: "Cần ít nhất 8 ký tự", "Thêm chữ số", "Thêm chữ hoa".',
        hints: ['Gọi cham(mk) một lần, cất vào biến rồi xét bằng if, elif, else.', 'Còn thiếu nghĩa là hàm trả về False: if not co_so(mk).'],
        why: 'Phần chính chỉ còn vài dòng vì việc khó đã nằm trong các hàm. Tên hàm rõ nghĩa nên đọc như đọc câu.',
        code: `def du_dai(mk):
    return len(mk) >= 8

def co_so(mk):
    for c in mk:
        if c.isdigit():
            return True
    return False

def co_hoa(mk):
    for c in mk:
        if c.isupper():
            return True
    return False

def cham(mk):
    diem = 0
    if du_dai(mk):
        diem += 1
    if co_so(mk):
        diem += 1
    if co_hoa(mk):
        diem += 1
    return diem

mk = input()
diem = cham(mk)
if diem == 3:
    print("Mạnh")
elif diem == 2:
    print("Vừa")
else:
    print("Yếu")
if not du_dai(mk):
    print("Cần ít nhất 8 ký tự")
if not co_so(mk):
    print("Thêm chữ số")
if not co_hoa(mk):
    print("Thêm chữ hoa")`,
        tests: [
          { in: 'matkhau2026', out: 'Vừa\nThêm chữ hoa' },
          { in: 'abc', out: 'Yếu\nCần ít nhất 8 ký tự\nThêm chữ số\nThêm chữ hoa' },
          { in: 'Matkhau2026', out: 'Mạnh' },
          { in: 'Abc1', out: 'Vừa\nCần ít nhất 8 ký tự', hint: 'Được 2 điểm thì chỉ còn thiếu đúng một điều.' },
          { in: 'MatKhauDai', out: 'Vừa\nThêm chữ số', hint: 'Đủ dài và có chữ hoa thì chỉ còn thiếu chữ số.' },
          { in: 'chi co the thoi', out: 'Yếu\nThêm chữ số\nThêm chữ hoa', hint: 'Được 1 điểm vẫn là Yếu.' },
          { in: 'hoaSen20', out: 'Mạnh', hint: 'Có đúng 8 ký tự là đủ dài.' },
          { in: 'HOASENA', out: 'Yếu\nCần ít nhất 8 ký tự\nThêm chữ số', hint: 'Có 7 ký tự thì chưa đủ dài.' },
        ],
      },
      {
        title: 'Hỏi lại tới khi mạnh',
        task: 'Nếu mật khẩu chưa mạnh thì sau khi nhận xét, đọc tiếp mật khẩu mới ở dòng kế và nhận xét lại. Gặp mật khẩu mạnh thì dừng.',
        hints: ['Đưa phần nhận xét vào một hàm để gọi được nhiều lần.', 'Lặp chừng nào cham(mk) còn nhỏ hơn 3.'],
        why: 'Phần nhận xét chạy nhiều lần nên đưa vào hàm nhan_xet. Vòng while chỉ còn hai việc: đọc và nhận xét.',
        code: `def du_dai(mk):
    return len(mk) >= 8

def co_so(mk):
    for c in mk:
        if c.isdigit():
            return True
    return False

def co_hoa(mk):
    for c in mk:
        if c.isupper():
            return True
    return False

def cham(mk):
    diem = 0
    if du_dai(mk):
        diem += 1
    if co_so(mk):
        diem += 1
    if co_hoa(mk):
        diem += 1
    return diem

def nhan_xet(mk):
    diem = cham(mk)
    if diem == 3:
        print("Mạnh")
    elif diem == 2:
        print("Vừa")
    else:
        print("Yếu")
    if not du_dai(mk):
        print("Cần ít nhất 8 ký tự")
    if not co_so(mk):
        print("Thêm chữ số")
    if not co_hoa(mk):
        print("Thêm chữ hoa")

mk = input()
nhan_xet(mk)
while cham(mk) < 3:
    mk = input()
    nhan_xet(mk)`,
        tests: [
          { in: 'abc\nabcdefgh1\nAbcdefgh1', out: 'Yếu\nCần ít nhất 8 ký tự\nThêm chữ số\nThêm chữ hoa\nVừa\nThêm chữ hoa\nMạnh' },
          { in: 'HoaSen2026', out: 'Mạnh' },
          { in: 'Sen1\nSEN\nSen12026', out: 'Vừa\nCần ít nhất 8 ký tự\nYếu\nCần ít nhất 8 ký tự\nThêm chữ số\nMạnh', hint: 'Mật khẩu sau có thể còn yếu hơn mật khẩu trước.' },
          { in: 'a\na\nAaaaaaa1\nabc', out: 'Yếu\nCần ít nhất 8 ký tự\nThêm chữ số\nThêm chữ hoa\nYếu\nCần ít nhất 8 ký tự\nThêm chữ số\nThêm chữ hoa\nMạnh', hint: 'Gặp mật khẩu mạnh thì dừng ngay, không đọc thêm.' },
          { in: 'hoaSen20', out: 'Mạnh', hint: 'Có đúng 8 ký tự là đủ dài.' },
          { in: 'HOASENA\nhoaSen20', out: 'Yếu\nCần ít nhất 8 ký tự\nThêm chữ số\nMạnh', hint: 'Có 7 ký tự thì chưa đủ dài.' },
        ],
      },
    ],
    ideas: [
      'Thêm điều kiện có ký tự đặc biệt như ! hay #.',
      'Mật khẩu nằm trong danh sách dễ đoán như 12345678 thì luôn là Yếu.',
      'Tự tạo một mật khẩu mạnh bằng random, học ở Unit 9.',
    ],
  },
  {
    id: 'contacts',
    unit: 11,
    title: 'Danh bạ điện thoại',
    about: 'Danh bạ nhận lệnh như một ứng dụng thật: thêm, tìm, sửa, xóa, in cả danh bạ và tra ngược từ số ra tên.',
    steps: [
      {
        title: 'Thêm và tìm',
        task: 'Đọc từng dòng lệnh tới khi gặp thoat. "them Lan 0901234567" cất số của Lan rồi in "Đã thêm Lan". "tim Lan" in số của Lan, không có thì in "Không có Lan".',
        hints: [
          'input().split() tách dòng lệnh thành danh sách: phần tử đầu là việc, các phần tử sau là tên và số.',
          'Dùng while True, gặp thoat thì break.',
          'Để số điện thoại là chữ, đổi sang int sẽ mất số 0 ở đầu.',
        ],
        why: 'Từ điển tìm theo tên rất nhanh. Tách mỗi việc thành một hàm thì thêm lệnh mới chỉ cần thêm một nhánh elif.',
        code: `danh_ba = {}

def them(ten, so):
    danh_ba[ten] = so
    print("Đã thêm", ten)

def tim(ten):
    print(danh_ba.get(ten, "Không có " + ten))

while True:
    lenh = input().split()
    viec = lenh[0]
    if viec == "thoat":
        break
    if viec == "them":
        them(lenh[1], lenh[2])
    elif viec == "tim":
        tim(lenh[1])`,
        tests: [
          { in: 'them Lan 0901234567\ntim Lan\ntim An\nthoat', out: 'Đã thêm Lan\n0901234567\nKhông có An' },
          { in: 'tim Lan\nthem Lan 0911\ntim Lan\nthoat', out: 'Không có Lan\nĐã thêm Lan\n0911' },
          { in: 'thoat', out: '', hint: 'Gặp thoat ngay dòng đầu thì không in gì.' },
          { in: 'them An 0901\nthem Binh 0902\ntim Binh\ntim An\nthoat\ntim An', out: 'Đã thêm An\nĐã thêm Binh\n0902\n0901', hint: 'Sau lệnh thoat thì không làm gì nữa.' },
        ],
      },
      {
        title: 'Không ghi đè nhầm',
        task: 'them một tên đã có thì in "Lan đã có" và giữ số cũ. Thêm lệnh sua: "sua Lan 0999" đổi số rồi in "Đã sửa Lan", chưa có tên đó thì in "Không có Lan".',
        hints: ['Dùng in để biết tên đã có trong từ điển chưa.', 'danh_ba[ten] = so vừa để thêm vừa để sửa, khác nhau ở điều kiện phía trước.'],
        why: 'Gán vào từ điển luôn đè lên giá trị cũ mà không báo gì, nên phải tự kiểm tra tên trước khi gán.',
        code: `danh_ba = {}

def them(ten, so):
    if ten in danh_ba:
        print(ten, "đã có")
    else:
        danh_ba[ten] = so
        print("Đã thêm", ten)

def tim(ten):
    print(danh_ba.get(ten, "Không có " + ten))

def sua(ten, so):
    if ten in danh_ba:
        danh_ba[ten] = so
        print("Đã sửa", ten)
    else:
        print("Không có", ten)

while True:
    lenh = input().split()
    viec = lenh[0]
    if viec == "thoat":
        break
    if viec == "them":
        them(lenh[1], lenh[2])
    elif viec == "tim":
        tim(lenh[1])
    elif viec == "sua":
        sua(lenh[1], lenh[2])`,
        tests: [
          { in: 'them Lan 0901\nthem Lan 0999\ntim Lan\nthoat', out: 'Đã thêm Lan\nLan đã có\n0901' },
          { in: 'sua An 0912\nthem An 0901\nsua An 0912\ntim An\nthoat', out: 'Không có An\nĐã thêm An\nĐã sửa An\n0912' },
          { in: 'sua Hoa 0933\ntim Hoa\nthoat', out: 'Không có Hoa\nKhông có Hoa', hint: 'Sửa một tên chưa có thì không được tự thêm tên đó vào.' },
          { in: 'them An 0901\nthem Binh 0901\nthem An 0905\nsua Binh 0908\ntim An\ntim Binh\nthoat', out: 'Đã thêm An\nĐã thêm Binh\nAn đã có\nĐã sửa Binh\n0901\n0908', hint: 'Hai người được phép dùng chung một số.' },
        ],
      },
      {
        title: 'Xóa và đếm',
        task: 'Thêm hai lệnh. "xoa Lan" xóa Lan rồi in "Đã xóa Lan", chưa có tên đó thì in "Không có Lan". "dem" in số người, ví dụ "Có 2 người".',
        hints: ['del danh_ba[ten] sẽ báo lỗi nếu tên không có, nên kiểm tra trước.', 'Lệnh dem chỉ có một từ, đừng đọc lenh[1].'],
        why: 'Mỗi lệnh chỉ lấy đúng những phần nó cần. Lệnh dem không có tên đi kèm nên đọc lenh[1] sẽ lỗi.',
        code: `danh_ba = {}

def them(ten, so):
    if ten in danh_ba:
        print(ten, "đã có")
    else:
        danh_ba[ten] = so
        print("Đã thêm", ten)

def tim(ten):
    print(danh_ba.get(ten, "Không có " + ten))

def sua(ten, so):
    if ten in danh_ba:
        danh_ba[ten] = so
        print("Đã sửa", ten)
    else:
        print("Không có", ten)

def xoa(ten):
    if ten in danh_ba:
        del danh_ba[ten]
        print("Đã xóa", ten)
    else:
        print("Không có", ten)

while True:
    lenh = input().split()
    viec = lenh[0]
    if viec == "thoat":
        break
    if viec == "them":
        them(lenh[1], lenh[2])
    elif viec == "tim":
        tim(lenh[1])
    elif viec == "sua":
        sua(lenh[1], lenh[2])
    elif viec == "xoa":
        xoa(lenh[1])
    elif viec == "dem":
        print("Có", len(danh_ba), "người")`,
        tests: [
          { in: 'them Lan 0901\nthem An 0902\ndem\nxoa Lan\ndem\nthoat', out: 'Đã thêm Lan\nĐã thêm An\nCó 2 người\nĐã xóa Lan\nCó 1 người' },
          { in: 'xoa Lan\ndem\nthoat', out: 'Không có Lan\nCó 0 người' },
          { in: 'them Lan 0901\nxoa Lan\nxoa Lan\ntim Lan\nthem Lan 0905\ntim Lan\nthoat', out: 'Đã thêm Lan\nĐã xóa Lan\nKhông có Lan\nKhông có Lan\nĐã thêm Lan\n0905', hint: 'Xóa rồi thì thêm lại được, và phải nhận số mới.' },
          { in: 'them An 0901\nthem An 0902\nsua An 0903\ndem\nthoat', out: 'Đã thêm An\nAn đã có\nĐã sửa An\nCó 1 người', hint: 'Thêm trùng và sửa không làm tăng số người.' },
          { in: 'sua Lan 0333\nthem Lan 0901\nsua Lan 0444\ntim Lan\ndem\nthoat', out: 'Không có Lan\nĐã thêm Lan\nĐã sửa Lan\n0444\nCó 1 người', hint: 'Lệnh sua vẫn phải chạy như bước trước.' },
        ],
      },
      {
        title: 'In cả danh bạ',
        task: 'Thêm lệnh "in": in mỗi người một dòng dạng "An: 0902", xếp theo tên từ A tới Z. Chưa có ai thì in "Danh bạ trống".',
        hints: ['sorted(danh_ba) cho danh sách tên đã xếp thứ tự.', 'Dùng f"{ten}: {danh_ba[ten]}" để không bị thừa dấu cách trước dấu hai chấm.'],
        why: 'Từ điển giữ thứ tự lúc thêm vào. Muốn in theo tên thì sắp xếp các khóa bằng sorted().',
        code: `danh_ba = {}

def them(ten, so):
    if ten in danh_ba:
        print(ten, "đã có")
    else:
        danh_ba[ten] = so
        print("Đã thêm", ten)

def tim(ten):
    print(danh_ba.get(ten, "Không có " + ten))

def sua(ten, so):
    if ten in danh_ba:
        danh_ba[ten] = so
        print("Đã sửa", ten)
    else:
        print("Không có", ten)

def xoa(ten):
    if ten in danh_ba:
        del danh_ba[ten]
        print("Đã xóa", ten)
    else:
        print("Không có", ten)

def in_het():
    if len(danh_ba) == 0:
        print("Danh bạ trống")
    for ten in sorted(danh_ba):
        print(f"{ten}: {danh_ba[ten]}")

while True:
    lenh = input().split()
    viec = lenh[0]
    if viec == "thoat":
        break
    if viec == "them":
        them(lenh[1], lenh[2])
    elif viec == "tim":
        tim(lenh[1])
    elif viec == "sua":
        sua(lenh[1], lenh[2])
    elif viec == "xoa":
        xoa(lenh[1])
    elif viec == "dem":
        print("Có", len(danh_ba), "người")
    elif viec == "in":
        in_het()`,
        tests: [
          { in: 'them Lan 0901\nthem An 0902\nthem Binh 0903\nin\nthoat', out: 'Đã thêm Lan\nĐã thêm An\nĐã thêm Binh\nAn: 0902\nBinh: 0903\nLan: 0901' },
          { in: 'in\nthoat', out: 'Danh bạ trống' },
          { in: 'them Lan 0901\nin\nxoa Lan\nin\ndem\nthoat', out: 'Đã thêm Lan\nLan: 0901\nĐã xóa Lan\nDanh bạ trống\nCó 0 người', hint: 'Xóa hết thì danh bạ lại trống.' },
          { in: 'them Chi 0903\nthem An 0902\nsua Chi 0909\nin\nthem Ba 0901\nin\nthoat', out: 'Đã thêm Chi\nĐã thêm An\nĐã sửa Chi\nAn: 0902\nChi: 0909\nĐã thêm Ba\nAn: 0902\nBa: 0901\nChi: 0909', hint: 'In nhiều lần thì lần nào cũng phải theo dữ liệu mới nhất.' },
          { in: 'tim Lan\nsua Lan 0902\nxoa Lan\nthem Lan 0901\nthem Lan 0903\ntim Lan\nin\nthoat', out: 'Không có Lan\nKhông có Lan\nKhông có Lan\nĐã thêm Lan\nLan đã có\n0901\nLan: 0901', hint: 'Các lệnh cũ vẫn phải chạy đúng như trước.' },
        ],
      },
      {
        title: 'Tra ngược từ số',
        task: 'Thêm lệnh "ai 0901": in tên những người dùng số đó, mỗi tên một dòng, từ A tới Z. Không có ai thì in "Không ai dùng số này". Lệnh lạ thì in "Không hiểu lệnh này".',
        hints: ['Từ điển chỉ tra nhanh theo tên. Tra theo số thì phải duyệt hết.', 'Dùng một biến đúng sai để biết có tìm thấy ai không.', 'Lệnh lạ rơi vào nhánh else cuối cùng.'],
        why: 'Từ điển đi một chiều từ tên ra số, nên muốn đi ngược phải xem từng người. Có thể nhiều người chung một số nên không dừng ở người đầu tiên.',
        code: `danh_ba = {}

def them(ten, so):
    if ten in danh_ba:
        print(ten, "đã có")
    else:
        danh_ba[ten] = so
        print("Đã thêm", ten)

def tim(ten):
    print(danh_ba.get(ten, "Không có " + ten))

def sua(ten, so):
    if ten in danh_ba:
        danh_ba[ten] = so
        print("Đã sửa", ten)
    else:
        print("Không có", ten)

def xoa(ten):
    if ten in danh_ba:
        del danh_ba[ten]
        print("Đã xóa", ten)
    else:
        print("Không có", ten)

def in_het():
    if len(danh_ba) == 0:
        print("Danh bạ trống")
    for ten in sorted(danh_ba):
        print(f"{ten}: {danh_ba[ten]}")

def ai_dung(so):
    thay = False
    for ten in sorted(danh_ba):
        if danh_ba[ten] == so:
            print(ten)
            thay = True
    if not thay:
        print("Không ai dùng số này")

while True:
    lenh = input().split()
    viec = lenh[0]
    if viec == "thoat":
        break
    if viec == "them":
        them(lenh[1], lenh[2])
    elif viec == "tim":
        tim(lenh[1])
    elif viec == "sua":
        sua(lenh[1], lenh[2])
    elif viec == "xoa":
        xoa(lenh[1])
    elif viec == "dem":
        print("Có", len(danh_ba), "người")
    elif viec == "in":
        in_het()
    elif viec == "ai":
        ai_dung(lenh[1])
    else:
        print("Không hiểu lệnh này")`,
        tests: [
          { in: 'them Lan 0901\nthem An 0901\nthem Ba 0903\nai 0901\nai 0999\nin\nthoat', out: 'Đã thêm Lan\nĐã thêm An\nĐã thêm Ba\nAn\nLan\nKhông ai dùng số này\nAn: 0901\nBa: 0903\nLan: 0901' },
          { in: 'goi Lan\nthoat', out: 'Không hiểu lệnh này' },
          { in: 'chao\ndem\nai 0901\nthoat', out: 'Không hiểu lệnh này\nCó 0 người\nKhông ai dùng số này', hint: 'Lệnh lạ có thể chỉ có một từ. Danh bạ trống thì không ai dùng số nào.' },
          { in: 'them An 0901\nsua An 0902\nai 0901\nai 0902\nxoa An\nai 0902\nthoat', out: 'Đã thêm An\nĐã sửa An\nKhông ai dùng số này\nAn\nĐã xóa An\nKhông ai dùng số này', hint: 'Sửa hay xóa rồi thì số cũ không còn ai dùng.' },
          { in: 'tim An\nsua An 0902\nxoa An\nin\nthem An 0901\nthem An 0903\ntim An\nthoat', out: 'Không có An\nKhông có An\nKhông có An\nDanh bạ trống\nĐã thêm An\nAn đã có\n0901', hint: 'Các lệnh cũ vẫn phải chạy đúng như trước.' },
          { in: 'them Hoang 0902\nthem Hoa 0901\nai 0901\nai 0902\nTHOAT\nthoat', out: 'Đã thêm Hoang\nĐã thêm Hoa\nHoa\nHoang\nKhông hiểu lệnh này', hint: 'Tìm thấy một người rồi thì không được in "Không ai dùng số này".' },
        ],
      },
    ],
    ideas: [
      'Cho mỗi người thêm ngày sinh, rồi thêm lệnh xem tháng này sinh nhật ai.',
      'Ghi danh bạ ra tệp khi thoát và đọc lại khi mở (Unit 23).',
      'Thêm lệnh tìm gần đúng: gõ vài chữ đầu của tên là ra.',
    ],
  },
];
