import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';

export const bank5b: Exercise[] = [
  ...level<Exercise>(1, [
    quiz(
      'b5-31',
      'Nhánh else của while',
      'Trong Python, khối lệnh else gắn với vòng lặp while được thực thi khi nào?',
      [
        'Khi vòng lặp kết thúc bình thường mà không gặp lệnh break',
        'Khi vòng lặp dừng do gặp lệnh break',
        'Chỉ khi bên trong vòng lặp có ít nhất một lệnh continue',
        'Chỉ khi vòng lặp chạy được ít nhất 10 lượt',
      ],
      'Khối else của while chạy khi điều kiện lặp trở thành sai một cách bình thường (kể cả khi sai ngay từ đầu). Nếu thoát sớm bằng break thì Python bỏ qua else.',
    ),
    prog(
      'b5-32',
      'while đếm tăng',
      'Tổng liên tiếp vừa đủ',
      'Đọc số nguyên dương s. Cộng lần lượt 1 + 2 + 3 + ... cho đến khi tổng lớn hơn hoặc bằng s. In số nguyên dương k nhỏ nhất sao cho 1 + 2 + ... + k >= s.',
      'Chưa biết trước cần cộng tới số nào nên lặp while tong < s, mỗi lượt tăng k lên 1 rồi cộng k vào tong.',
      {
        io: [
          ['6', '3'],
          ['1', '1'],
          ['10', '4', 'Tổng đúng bằng s.'],
          ['11', '5', 'Tổng vượt qua s một chút.'],
          ['55', '10'],
        ],
        start: 's = int(input())\ntong = 0\nk = 0\nwhile tong < s:\n    k += 1\n    # Cộng k vào tong\nprint(k)\n',
        sol: 's = int(input())\ntong = 0\nk = 0\nwhile tong < s:\n    k += 1\n    tong += k\nprint(k)',
        hints: [
          'Trong vòng lặp, sau khi tăng k += 1 thì cộng k vào tong.',
          'Khi tong đạt từ s trở lên, điều kiện tong < s sai và k chính là số cần in.',
        ],
        mustUse: ['while'],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b5-33',
      'while-else với continue',
      'Theo dõi vòng lặp có cả continue và else. Kết quả là gì?',
      'i = 0\nwhile i < 4:\n    i += 1\n    if i == 2:\n        continue\n    print(i, end=" ")\nelse:\n    print("Xong")',
      ['1 3 4 Xong', '1 3 4', '1', '1 2 3 4 Xong'],
      'continue chỉ bỏ qua số 2 rồi vẫn chạy tiếp đến khi i = 4. Vòng lặp không gặp break nên khối else vẫn chạy và in thêm Xong.',
    ),
    fill(
      'b5-34',
      'Rút gọn đến khi lẻ',
      'Điền phép toán để chia đôi liên tục cho đến khi n thành số lẻ (in ra 9):',
      'n = 72\nwhile n {{0}} 2 == 0:\n    n //= 2\nprint(n)',
      ['%', '//', '+', '*'],
      'n còn chia hết cho 2 khi số dư n % 2 bằng 0. 72 lần lượt giảm thành 36, 18, rồi 9.',
    ),
    prog(
      'b5-35',
      'Tách chữ số bằng // và %',
      'Tổng các chữ số lẻ',
      'Đọc số nguyên không âm n. Dùng vòng lặp while để tính và in tổng tất cả các chữ số lẻ (1, 3, 5, 7, 9) của n.',
      'Mỗi lượt tách chữ số cuối d = n % 10, kiểm tra d % 2 == 1 rồi cộng vào tổng, sau đó bỏ chữ số cuối bằng n //= 10.',
      {
        io: [
          ['13524', '9'],
          ['2468', '0'],
          ['0', '0', 'Số 0 không có chữ số lẻ nào.'],
          ['7091', '17', 'Có chữ số 0 xen giữa.'],
          ['999', '27'],
        ],
        sol: 'n = int(input())\ntong = 0\nwhile n > 0:\n    d = n % 10\n    if d % 2 == 1:\n        tong += d\n    n //= 10\nprint(tong)',
        hints: [
          'Lấy chữ số cuối bằng n % 10, kiểm tra số lẻ bằng d % 2 == 1.',
          'Đừng quên cập nhật n //= 10 ở cuối vòng lặp.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-36',
      'Lệnh break và continue',
      'Cộng số dương đến khi gặp -1',
      'Đọc lần lượt các số nguyên, mỗi số một dòng. Khi gặp -1 thì dừng ngay. Bỏ qua số 0 và các số âm khác -1 (không cộng vào tổng). In tổng các số dương đã nhập.',
      'Kết hợp while True với break để dừng khi x == -1 và continue để bỏ qua mọi giá trị x <= 0 khác.',
      {
        io: [
          ['5\n-3\n0\n7\n-1', '12'],
          ['-1', '0'],
          ['-2\n-5\n0\n-1', '0', 'Không có số dương nào.'],
          ['10\n20\n30\n-1', '60'],
        ],
        sol: 'tong = 0\nwhile True:\n    x = int(input())\n    if x == -1:\n        break\n    if x <= 0:\n        continue\n    tong += x\nprint(tong)',
        hints: [
          'Kiểm tra x == -1 trước để break đúng lúc, trước khi kiểm tra x <= 0.',
          'Nếu x <= 0 thì dùng continue để bỏ qua lượt hiện tại và đọc số tiếp theo.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-37',
      'Viết ngược một số',
      'Số đối xứng',
      'Đọc số nguyên không âm n. Dùng vòng lặp while (không đổi sang chuỗi) kiểm tra n đọc xuôi và đọc ngược có giống nhau không. In Có hoặc Không.',
      'Lưu bản sao gốc của n trước khi tách chữ số. Xây dựng số đảo ngược dao = dao * 10 + n % 10 rồi so sánh dao với bản sao gốc.',
      {
        io: [
          ['121', 'Có'],
          ['123', 'Không'],
          ['0', 'Có', 'Số có một chữ số luôn đối xứng.'],
          ['10', 'Không', 'Có chữ số 0 ở cuối.'],
          ['12321', 'Có'],
          ['12210', 'Không', 'Thử với số tận cùng là 0.'],
        ],
        sol: 'n = int(input())\ngoc = n\ndao = 0\nwhile n > 0:\n    dao = dao * 10 + n % 10\n    n //= 10\nif dao == goc:\n    print("Có")\nelse:\n    print("Không")',
        hints: [
          'Lưu goc = n trước vòng lặp vì sau vòng lặp biến n sẽ về 0.',
          'Mỗi lượt: dao = dao * 10 + n % 10 rồi n //= 10.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-38',
      'Điều kiện dừng sớm',
      'Đếm chữ số 0 tận cùng',
      'Đọc số nguyên dương n. Đếm xem n có bao nhiêu chữ số 0 liên tiếp ở tận cùng bên phải bằng vòng lặp while.',
      'Chừng nào chữ số cuối còn là 0 (n % 10 == 0), chia nguyên n cho 10 và tăng biến đếm.',
      {
        io: [
          ['1200', '2'],
          ['105', '0'],
          ['100000', '5', 'Nhiều số 0 liên tiếp.'],
          ['7', '0', 'Số có một chữ số khác 0.'],
          ['3020', '1', 'Chỉ tính các số 0 ở tận cùng bên phải.'],
        ],
        sol: 'n = int(input())\ndem = 0\nwhile n % 10 == 0:\n    dem += 1\n    n //= 10\nprint(dem)',
        hints: [
          'Điều kiện lặp tiếp là n % 10 == 0.',
          'Mỗi lượt tăng dem lên 1 và gán n //= 10. Vì n dương nên chắc chắn sẽ dừng.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-39',
      'Mô phỏng tăng dần',
      'Số ngày đọc hết sách',
      'Một quyển sách có n trang (1 <= n <= 100000). Ngày đầu bạn đọc được a trang (a >= 1), mỗi ngày sau đọc nhiều hơn ngày liền trước d trang (d >= 0). Đọc n, a, d trên một dòng, in số ngày ít nhất để đọc hết sách.',
      'Giữ tổng số trang đã đọc và số trang đọc được trong ngày hiện tại. Lặp khi tổng còn nhỏ hơn n.',
      {
        io: [
          ['10 3 1', '3'],
          ['5 5 2', '1'],
          ['100 10 0', '10', 'Mỗi ngày đọc đều như nhau.'],
          ['20 2 3', '4', 'Số trang tăng đều mỗi ngày.'],
          ['1 10 5', '1'],
        ],
        sol: 'n, a, d = map(int, input().split())\nda_doc = 0\nhom_nay = a\nngay = 0\nwhile da_doc < n:\n    da_doc += hom_nay\n    hom_nay += d\n    ngay += 1\nprint(ngay)',
        hints: [
          'Mỗi lượt cộng hom_nay vào da_doc trước, rồi mới tăng hom_nay += d.',
          'Dừng khi da_doc >= n và in số ngày.',
        ],
        mustUse: ['while'],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b5-40',
      'Mất giá trị ban đầu sau while',
      'Chương trình cần kiểm tra 121 có phải số đối xứng (phải in True) nhưng lại in False. Sửa dòng 7:',
      'n = 121\ngoc = n\ndao = 0\nwhile n > 0:\n    dao = dao * 10 + n % 10\n    n //= 10\nprint(dao == n)',
      7,
      [
        'Không báo lỗi cú pháp, nhưng in False thay vì True',
        'Sau khi kết thúc vòng lặp while, n đã giảm về 0 nên phép so sánh dao == n thành 121 == 0.',
      ],
      ['print(dao == goc)', 'print(dao == 0)', 'print(n == goc)', 'print(dao != goc)'],
      'True',
      'Phải so sánh dao với bản sao goc đã lưu trước vòng lặp vì n đã bị chia về 0.',
    ),
    order(
      'b5-41',
      'Rút gọn phân số',
      'Sắp xếp và thụt lề để rút gọn phân số 18/24 về tối giản và in 3 4:',
      'tu, mau = 18, 24\na, b = tu, mau\nwhile b != 0:\n    a, b = b, a % b\nprint(tu // a, mau // a)',
      '3 4',
      'Sao chép tu, mau sang a, b để tìm ƯCLN bằng thuật toán Euclid, sau đó mới chia tử và mẫu ban đầu cho a.',
    ),
    prog(
      'b5-42',
      'Ước chung và bội chung',
      'Bội chung nhỏ nhất',
      'Viết hàm bcnn(a, b) nhận hai số nguyên dương a và b (có thể tới 10 mũ 9) và trả về bội chung nhỏ nhất của chúng bằng vòng lặp while.',
      'Dùng thuật toán Euclid tìm ƯCLN rồi tính (a // ucln) * b để vừa nhanh vừa chính xác ngay cả với số rất lớn.',
      {
        fn: [
          ['bcnn(4, 6)', '12'],
          ['bcnn(7, 5)', '35'],
          ['bcnn(12, 12)', '12', 'Hai số bằng nhau.'],
          ['bcnn(15, 20)', '60'],
        ],
        large: [
          ['bcnn(1000000007, 1000000009)', '1000000016000000063', 'Hai số nguyên tố rất lớn, duyệt từng bội sẽ quá chậm.'],
          ['bcnn(1000000000, 999999998)', '499999999000000000', 'Dữ liệu lớn có ước chung.'],
        ],
        sol: 'def bcnn(a, b):\n    x, y = a, b\n    while y != 0:\n        x, y = y, x % y\n    return a // x * b',
        hints: [
          'Giữ nguyên a, b và sao chép sang x, y để chạy thuật toán Euclid.',
          'Bội chung nhỏ nhất bằng a // x * b (với x là ƯCLN).',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-43',
      'Vòng lặp while lồng nhau',
      'Căn số (tổng chữ số lặp lại)',
      'Đọc số nguyên không âm n. Liên tục thay n bằng tổng các chữ số của nó cho đến khi n chỉ còn một chữ số (n < 10). In kết quả cuối cùng.',
      'Dùng vòng while ngoài kiểm tra n >= 10, bên trong là vòng while tính tổng chữ số của n rồi gán ngược lại cho n.',
      {
        io: [
          ['9875', '2'],
          ['0', '0'],
          ['7', '7', 'Đã là số có một chữ số.'],
          ['99', '9', '99 thành 18 rồi thành 9.'],
        ],
        large: [
          ['99999999999999999999999999999999999999999', '9', 'Số có 41 chữ số 9.'],
        ],
        sol: 'n = int(input())\nwhile n >= 10:\n    tong = 0\n    while n > 0:\n        tong += n % 10\n        n //= 10\n    n = tong\nprint(n)',
        hints: [
          'Vòng ngoài chạy chừng nào n >= 10.',
          'Mỗi lượt vòng ngoài, đặt tong = 0, cộng hết các chữ số của n bằng vòng trong, rồi gán n = tong.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-44',
      'Tách chữ số nhiều lượt',
      'Số Armstrong',
      'Đọc số nguyên không âm n. Một số có k chữ số gọi là số Armstrong nếu nó bằng tổng lũy thừa bậc k của từng chữ số (ví dụ 153 = 1^3 + 5^3 + 3^3; số 0 được coi là số Armstrong). In Có hoặc Không.',
      'Dùng hai vòng while trên bản sao của n: vòng đầu đếm số chữ số k, vòng sau cộng d ** k rồi so với n ban đầu.',
      {
        io: [
          ['153', 'Có'],
          ['123', 'Không'],
          ['9474', 'Có', 'Số Armstrong có 4 chữ số.'],
          ['0', 'Có', 'Trường hợp đặc biệt n = 0.'],
          ['9', 'Có', 'Mọi số có 1 chữ số đều là Armstrong.'],
          ['1635', 'Không'],
        ],
        sol: 'n = int(input())\nif n == 0:\n    print("Có")\nelse:\n    tam = n\n    k = 0\n    while tam > 0:\n        k += 1\n        tam //= 10\n    tam = n\n    tong = 0\n    while tam > 0:\n        d = tam % 10\n        tong += d ** k\n        tam //= 10\n    if tong == n:\n        print("Có")\n    else:\n        print("Không")',
        hints: [
          'Không thay đổi trực tiếp biến n; hãy dùng biến tạm tam = n.',
          'Đếm k ở vòng đầu, gán lại tam = n, rồi tính tổng d ** k ở vòng sau.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-45',
      'Chuyển đổi hệ cơ số',
      'Đổi sang hệ cơ số b',
      'Đọc hai số nguyên n và b trên một dòng (0 <= n <= 10 mũ 12, 2 <= b <= 16). In biểu diễn của n trong hệ cơ số b (dùng các chữ cái in hoa A đến F cho các giá trị 10 đến 15). Không dùng hàm bin(), oct(), hex().',
      'Mỗi lần lấy dư n % b, tra ký tự tương ứng trong chuỗi "0123456789ABCDEF" và ghép lên đầu kết quả, sau đó gán n //= b.',
      {
        io: [
          ['255 16', 'FF'],
          ['10 2', '1010'],
          ['0 16', '0', 'Số 0 ở mọi cơ số đều là 0.'],
          ['100 8', '144', 'Hệ bát phân (cơ số 8).'],
          ['987654321 16', '3ADE68B1'],
        ],
        large: [
          ['1000000000000 16', 'E8D4A51000', 'Số rất lớn 10 mũ 12.'],
        ],
        sol: 'n, b = map(int, input().split())\nky_tu = "0123456789ABCDEF"\nif n == 0:\n    print("0")\nelse:\n    kq = ""\n    while n > 0:\n        kq = ky_tu[n % b] + kq\n        n //= b\n    print(kq)',
        hints: [
          'Tạo chuỗi tra cứu ky_tu = "0123456789ABCDEF".',
          'Nhớ xử lí riêng n == 0 và ghép ký tự mới vào phía trước chuỗi kq.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-46',
      'Theo dõi luồng dữ liệu',
      'Đoạn tăng ngặt dài nhất',
      'Đọc các số nguyên dương, mỗi số một dòng, kết thúc bằng số 0 (không tính số 0). In độ dài đoạn các số liên tiếp tăng ngặt (số sau lớn hơn hẳn số trước) dài nhất. Nếu chỉ nhập 0 thì in 0.',
      'Giữ số trước đó, độ dài đoạn tăng hiện tại và kỷ lục lớn nhất. Khi gặp số không lớn hơn số trước, đặt lại độ dài hiện tại về 1.',
      {
        io: [
          ['1\n3\n5\n2\n4\n6\n8\n1\n0', '4'],
          ['0', '0'],
          ['5\n5\n5\n0', '1', 'Các số bằng nhau không tính là tăng ngặt.'],
          ['9\n7\n5\n3\n0', '1', 'Dãy giảm hoàn toàn.'],
          ['10\n0', '1', 'Chỉ có một số dương.'],
        ],
        sol: 'truoc = int(input())\nif truoc == 0:\n    print(0)\nelse:\n    hien_tai = 1\n    tot_nhat = 1\n    while True:\n        x = int(input())\n        if x == 0:\n            break\n        if x > truoc:\n            hien_tai += 1\n        else:\n            hien_tai = 1\n        if hien_tai > tot_nhat:\n            tot_nhat = hien_tai\n        truoc = x\n    print(tot_nhat)',
        hints: [
          'Đọc số đầu tiên trước vòng lặp để xử lí trường hợp chỉ có số 0.',
          'Mỗi lượt so sánh x > truoc để tăng hoặc đặt lại hien_tai, cập nhật tot_nhat rồi gán truoc = x.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-47',
      'Kết hợp luồng nhập và Euclid',
      'ƯCLN của nhiều số',
      'Đọc lần lượt các số nguyên dương (tới 10 mũ 9), mỗi số một dòng, dừng khi gặp 0 (luôn có ít nhất 1 số dương trước số 0). In ƯCLN của tất cả các số đã nhập.',
      'Lấy số đầu tiên làm giá trị ƯCLN tạm thời. Với mỗi số tiếp theo khác 0, cập nhật ƯCLN bằng thuật toán Euclid.',
      {
        io: [
          ['12\n18\n30\n0', '6'],
          ['7\n14\n21\n0', '7'],
          ['15\n25\n12\n0', '1', 'Hai số đầu có ước chung 5 nhưng ghép với 12 còn 1.'],
          ['42\n0', '42', 'Chỉ có một số.'],
        ],
        large: [
          ['1000000000\n999999995\n1000000005\n0', '5', 'Các số rất lớn gần 10 mũ 9.'],
        ],
        sol: 'g = int(input())\nwhile True:\n    x = int(input())\n    if x == 0:\n        break\n    a, b = g, x\n    while b != 0:\n        a, b = b, a % b\n    g = a\nprint(g)',
        hints: [
          'Tính chất kết hợp: ƯCLN(a, b, c) = ƯCLN(ƯCLN(a, b), c).',
          'Có thể dừng sớm nếu g == 1 vì ƯCLN với số nào cũng vẫn là 1.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-48',
      'Sinh dãy bằng while',
      'Số Fibonacci lớn nhất không vượt quá n',
      'Dãy Fibonacci bắt đầu bằng 0, 1, 1, 2, 3, 5, 8, ... (mỗi số sau bằng tổng hai số liền trước). Đọc số nguyên dương n (1 <= n <= 10 mũ 18). In số Fibonacci lớn nhất không vượt quá n.',
      'Duy trì cặp hai số liên tiếp a, b với điều kiện dừng b > n. Khi vòng lặp kết thúc, a chính là số Fibonacci lớn nhất <= n.',
      {
        io: [
          ['10', '8'],
          ['13', '13', 'n đúng bằng một số Fibonacci.'],
          ['1', '1'],
          ['100', '89'],
        ],
        large: [
          ['1000000000000000000', '679891637638612258', 'n lên tới 10 mũ 18.'],
        ],
        sol: 'n = int(input())\na, b = 0, 1\nwhile b <= n:\n    a, b = b, a + b\nprint(a)',
        hints: [
          'Khởi tạo a, b = 0, 1 và lặp while b <= n.',
          'Gán đồng thời a, b = b, a + b. Khi b vượt n, a là số ngay trước đó.',
        ],
        mustUse: ['while'],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b5-49',
      'while lồng nhau và else',
      'Chú ý cách break và else hoạt động ở vòng trong. Kết quả là gì?',
      'n = 12\nwhile n > 1:\n    d = 2\n    while d * d <= n:\n        if n % d == 0:\n            n //= d\n            break\n        d += 1\n    else:\n        print(n)\n        break\n    print(d, end=" ")',
      ['2 2 3', '2 2 ', '2 3', '12'],
      'Khi n = 12 và n = 6, vòng trong tìm thấy ước 2 nên break (bỏ qua else) và in 2. Khi n = 3, không có ước d <= sqrt(3) nên nhánh else chạy, in 3 rồi thoát vòng ngoài.',
    ),
    prog(
      'b5-50',
      'Công thức Legendre',
      'Số mũ của p trong n!',
      'Đọc số nguyên n và số nguyên tố p trên một dòng (1 <= n <= 10 mũ 18, 2 <= p <= 10 mũ 9). Tìm số nguyên không âm k lớn nhất sao cho n! chia hết cho p mũ k.',
      'Theo công thức Legendre, k = floor(n / p) + floor(n / p^2) + floor(n / p^3) + ... Chỉ cần chia dần n cho p bằng while và cộng dồn.',
      {
        io: [
          ['10 2', '8'],
          ['25 5', '6'],
          ['100 3', '48', 'Đếm các bội của 3, 9, 27, 81.'],
        ],
        large: [
          ['1000000000000000000 5', '249999999999999995', 'n rất lớn 10 mũ 18, không thể tính giai thừa.'],
          ['1000000000000000000 2', '999999999999999976', 'p = 2 với n = 10 mũ 18.'],
        ],
        sol: 'n, p = map(int, input().split())\ndem = 0\nwhile n >= p:\n    n //= p\n    dem += n\nprint(dem)',
        hints: [
          'Đừng tính n! vì quá khổng lồ. Số bội của p trong 1..n là n // p.',
          'Tiếp tục chia n //= p trong while n >= p để cộng thêm số bội của p^2, p^3, ...',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-51',
      'Phát hiện chu trình',
      'Số hạnh phúc',
      'Đọc số nguyên dương n (1 <= n <= 10 mũ 9). Lặp lại việc thay n bằng tổng bình phương các chữ số của nó. Nếu cuối cùng tới được 1 thì in Có, nếu bị kẹt trong vòng lặp không bao giờ tới 1 thì in Không.',
      'Dùng thuật toán hai con trỏ nhanh và chậm (rùa và thỏ): chậm tiến 1 bước, nhanh tiến 2 bước. Chắc chắn chúng sẽ gặp nhau hoặc tới 1.',
      {
        io: [
          ['19', 'Có'],
          ['2', 'Không'],
          ['1', 'Có', 'Đã ở ngay đích.'],
          ['7', 'Có', '7 -> 49 -> 97 -> 130 -> 10 -> 1.'],
          ['20', 'Không', 'Đi vào chu trình chứa 4.'],
        ],
        large: [
          ['999999999', 'Không', 'Số lớn 9 chữ số 9.'],
          ['1000000000', 'Có', 'Lũy thừa của 10.'],
        ],
        sol: 'def tong_bp(x):\n    s = 0\n    while x > 0:\n        d = x % 10\n        s += d * d\n        x //= 10\n    return s\n\nn = int(input())\ncham = n\nnhanh = tong_bp(n)\nwhile nhanh != 1 and cham != nhanh:\n    cham = tong_bp(cham)\n    nhanh = tong_bp(tong_bp(nhanh))\nif nhanh == 1:\n    print("Có")\nelse:\n    print("Không")',
        hints: [
          'Viết hàm tong_bp(x) tính tổng bình phương các chữ số bằng while.',
          'Nếu nhanh chạm 1 thì là số hạnh phúc; nếu cham == nhanh trước khi chạm 1 thì đã vào chu trình.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-52',
      'Mô phỏng hằng số Kaprekar',
      'Số bước tới hằng số 6174',
      'Viết hàm buoc_kaprekar(n) nhận số nguyên n (0 <= n <= 9999) được viết đủ 4 chữ số (thêm 0 ở đầu nếu n < 1000) và không có cả 4 chữ số giống nhau. Mỗi bước ghép 4 chữ số theo thứ tự giảm dần (lớn) trừ đi thứ tự tăng dần (nhỏ). Trả về số bước để đạt tới 6174.',
      'Mọi số 4 chữ số có ít nhất 2 chữ số khác nhau đều hội tụ về hằng số Kaprekar 6174 sau tối đa 7 bước lặp.',
      {
        fn: [
          ['buoc_kaprekar(3524)', '3'],
          ['buoc_kaprekar(6174)', '0'],
          ['buoc_kaprekar(1000)', '5', 'Phải tính cả các chữ số 0 khi tạo số nhỏ nhất và lớn nhất.'],
          ['buoc_kaprekar(123)', '3', 'Số có ít hơn 4 chữ số phải đệm thêm 0 ở đầu thành 0123.'],
          ['buoc_kaprekar(9831)', '7', 'Cần đúng 7 bước (tối đa có thể).'],
        ],
        sol: 'def buoc_kaprekar(n):\n    dem = 0\n    while n != 6174:\n        cnt = [0] * 10\n        x = n\n        i = 0\n        while i < 4:\n            cnt[x % 10] += 1\n            x //= 10\n            i += 1\n        lon = 0\n        nho = 0\n        for d in range(9, -1, -1):\n            for _ in range(cnt[d]):\n                lon = lon * 10 + d\n        for d in range(10):\n            for _ in range(cnt[d]):\n                nho = nho * 10 + d\n        n = lon - nho\n        dem += 1\n    return dem',
        hints: [
          'Đảm bảo luôn xét đủ 4 chữ số kể cả số 0 ở đầu (ví dụ 495 trở thành 0495).',
          'Mỗi bước cập nhật n = lon - nho và tăng dem cho đến khi n == 6174.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-53',
      'Lũy thừa nhị phân',
      'Lũy thừa nhanh lấy dư',
      'Đọc ba số nguyên a, b, m trên một dòng (0 <= a <= 10 mũ 12, 0 <= b <= 10 mũ 18, 1 <= m <= 10 mũ 12). In (a mũ b) % m (quy ước 0 mũ 0 = 1). Hãy dùng thuật toán lũy thừa nhị phân với while, không tính trực tiếp a ** b hay dùng pow().',
      'Duyệt các bit nhị phân của b bằng while b > 0: nếu b lẻ thì nhân kq với a rồi lấy dư m; sau đó bình phương a (lấy dư m) và chia đôi b.',
      {
        io: [
          ['2 10 1000', '24'],
          ['0 0 7', '1', 'Quy ước 0 mũ 0 bằng 1.'],
          ['100 0 1', '0', 'Chia dư cho 1 luôn ra 0.'],
          ['5 3 13', '8'],
        ],
        large: [
          ['3 1000000000000000000 1000000007', '246336683', 'Số mũ tới 10 mũ 18.'],
          ['123456789 987654321012345 1000000007', '728012239', 'Cơ số và số mũ đều rất lớn.'],
        ],
        sol: 'a, b, m = map(int, input().split())\nkq = 1 % m\na %= m\nwhile b > 0:\n    if b % 2 == 1:\n        kq = kq * a % m\n    a = a * a % m\n    b //= 2\nprint(kq)',
        hints: [
          'Khởi tạo kq = 1 % m để đúng cả khi m = 1 và b = 0.',
          'Mỗi lượt: nếu b lẻ cập nhật kq, luôn bình phương a = a * a % m rồi giảm b //= 2.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-54',
      'Thuật toán lặp Josephus',
      'Người cuối cùng trong vòng tròn',
      'Có n người đánh số từ 1 đến n xếp thành vòng tròn (1 <= n <= 100000). Bắt đầu từ người 1, mỗi lượt đếm đến người thứ k thì loại người đó rồi đếm tiếp từ người ngay sau (1 <= k <= 100000). In số hiệu người cuối cùng còn lại.',
      'Dùng hệ thức truy hồi Josephus: với 1 người đáp án là 0; tăng dần quy mô vòng tròn i từ 2 đến n và cập nhật pos = (pos + k) % i. Đáp án cuối cùng là pos + 1.',
      {
        io: [
          ['7 3', '4'],
          ['5 2', '3'],
          ['1 10', '1', 'Chỉ có một người.'],
          ['10 1', '10', 'Loại lần lượt từ 1 đến 9.'],
        ],
        large: [
          ['100000 3', '92620', 'n rất lớn, mô phỏng từng bước loại sẽ quá chậm.'],
          ['100000 99999', '40912', 'Cả n và k đều rất lớn.'],
        ],
        sol: 'n, k = map(int, input().split())\npos = 0\ni = 2\nwhile i <= n:\n    pos = (pos + k) % i\n    i += 1\nprint(pos + 1)',
        hints: [
          'Đánh số lại từ 0..n-1 để phép chia dư hoạt động gọn gàng.',
          'Với vòng i người, vị trí người sống sót liên hệ với vòng i - 1 người theo công thức (pos + k) % i.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-55',
      'Phân tích thừa số và tổng ước',
      'Tổng các ước của n',
      'Đọc số nguyên dương n (1 <= n <= 10 mũ 10). Tính và in tổng tất cả các ước nguyên dương của n (bao gồm 1 và n).',
      'Nếu n = p1^e1 * p2^e2 * ... thì tổng các ước bằng (1 + p1 + ... + p1^e1) * (1 + p2 + ... + p2^e2) * ... Dùng hai vòng while để tách thừa số.',
      {
        io: [
          ['12', '28'],
          ['1', '1', 'Số 1 chỉ có ước là chính nó.'],
          ['6', '12'],
          ['36', '91', 'Số chính phương.'],
        ],
        large: [
          ['999999937', '999999938', 'Số nguyên tố lớn gần 10 mũ 9.'],
          ['9999999996', '26678400000', 'Số hợp số gần 10 mũ 10.'],
        ],
        sol: 'n = int(input())\ntong = 1\np = 2\nwhile p * p <= n:\n    if n % p == 0:\n        s = 1\n        pw = 1\n        while n % p == 0:\n            n //= p\n            pw *= p\n            s += pw\n        tong *= s\n    if p == 2:\n        p = 3\n    else:\n        p += 2\nif n > 1:\n    tong *= (n + 1)\nprint(tong)',
        hints: [
          'Với mỗi thừa số nguyên tố p tìm được, tính tổng cấp số nhân 1 + p + p^2 + ... + p^e rồi nhân vào kết quả.',
          'Sau vòng lặp, nếu n > 1 thì đó là thừa số nguyên tố cuối cùng có mũ 1, nhân thêm (n + 1).',
        ],
        mustUse: ['while'],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b5-56',
      'Số bước chia đôi',
      'Với đoạn tìm kiếm ban đầu trai = 0, phai = 10^18, vòng lặp chia đôi while phai - trai > 1: chạy tối đa khoảng bao nhiêu lượt?',
      ['Khoảng 60 lượt', 'Khoảng 18 lượt', 'Khoảng 360 lượt', 'Khoảng 10^9 lượt'],
      'Vì 2^10 = 1024 ≈ 10^3 nên 10^18 ≈ 2^60. Mỗi lượt giảm đôi độ dài đoạn tìm kiếm nên chỉ cần khoảng 60 bước.',
    ),
    prog(
      'b5-57',
      'Tìm kiếm nhị phân kết hợp Euclid',
      'Số thứ k chia hết cho a hoặc b',
      'Đọc ba số nguyên dương a, b, k trên một dòng (1 <= a, b <= 10 mũ 9, 1 <= k <= 10 mũ 15). Tìm số nguyên dương nhỏ thứ k chia hết cho ít nhất một trong hai số a hoặc b.',
      'Số lượng số nguyên dương <= x chia hết cho a hoặc b bằng x // a + x // b - x // bcnn(a, b). Tính bcnn bằng Euclid rồi tìm x nhỏ nhất bằng chia đôi.',
      {
        io: [
          ['2 3 5', '8'],
          ['4 6 10', '30'],
          ['3 5 1', '3', 'Số đầu tiên là min(a, b).'],
        ],
        large: [
          ['1000000000 999999999 1000000000000000', '500000000000000000000000', 'Giá trị k cực lớn tới 10 mũ 15.'],
          ['123456 789012 1000000000000', '106753931665773312', 'a và b có ước chung lớn.'],
        ],
        sol: 'a, b, k = map(int, input().split())\nx, y = a, b\nwhile y != 0:\n    x, y = y, x % y\nl = a // x * b\ntrai = 0\nphai = k * min(a, b)\nwhile phai - trai > 1:\n    giua = (trai + phai) // 2\n    if giua // a + giua // b - giua // l >= k:\n        phai = giua\n    else:\n        trai = giua\nprint(phai)',
        hints: [
          'Cận trên chắc chắn thỏa mãn là k * min(a, b).',
          'Giữ bất biến: trai luôn có ít hơn k bội, phai luôn có từ k bội trở lên. Đáp án cuối cùng là phai.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-58',
      'Chu kì Pisano',
      'Chu kì Fibonacci chia dư',
      'Với dãy Fibonacci F(0) = 0, F(1) = 1, F(i) = F(i - 1) + F(i - 2), dãy số dư F(i) % m luôn tuần hoàn ngay từ đầu. Đọc số nguyên m (2 <= m <= 5000). In độ dài chu kì p nhỏ nhất sao cho F(p) % m == 0 và F(p + 1) % m == 1.',
      'Chỉ cần lưu hai số dư liên tiếp (a, b). Dùng while True lặp tới khi cặp (a, b) quay về đúng (0, 1).',
      {
        io: [
          ['2', '3'],
          ['3', '8'],
          ['4', '6'],
          ['5', '20'],
          ['10', '60'],
        ],
        large: [
          ['4999', '4998', 'Số nguyên tố sát mốc 5000.'],
          ['5000', '7500', 'Chu kì dài 7500 bước.'],
        ],
        sol: 'm = int(input())\na, b = 0, 1\np = 0\nwhile True:\n    a, b = b, (a + b) % m\n    p += 1\n    if a == 0 and b == 1:\n        break\nprint(p)',
        hints: [
          'Lấy dư ngay ở mỗi bước: (a + b) % m để số luôn nhỏ và chạy nhanh.',
          'Kiểm tra a == 0 and b == 1 sau khi đã tăng p lên 1 để không dừng ngay ở p = 0.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-59',
      'Tìm kiếm nhị phân nghịch đảo',
      'Giai thừa có ít nhất k chữ số 0 cuối',
      'Đọc số nguyên không âm k (0 <= k <= 10 mũ 15). Tìm số nguyên không âm x nhỏ nhất sao cho x! có ít nhất k chữ số 0 liên tiếp ở tận cùng bên phải.',
      'Số chữ số 0 tận cùng của x! đúng bằng số mũ của thừa số 5 trong x! (hàm tăng không giảm theo x). Tìm x nhỏ nhất bằng tìm kiếm nhị phân trong [0, 5 * k].',
      {
        io: [
          ['0', '0', '0! = 1 có 0 chữ số 0 tận cùng.'],
          ['1', '5'],
          ['4', '20'],
          ['5', '25', '24! có 4 số 0 còn 25! nhảy thẳng lên 6 số 0.'],
          ['6', '25'],
        ],
        large: [
          ['1000000000000000', '4000000000000025', 'k rất lớn 10 mũ 15.'],
        ],
        sol: 'def dem_5(x):\n    s = 0\n    while x >= 5:\n        x //= 5\n        s += x\n    return s\n\nk = int(input())\nif k == 0:\n    print(0)\nelse:\n    trai = 0\n    phai = 5 * k\n    while phai - trai > 1:\n        giua = (trai + phai) // 2\n        if dem_5(giua) >= k:\n            phai = giua\n        else:\n            trai = giua\n    print(phai)',
        hints: [
          'Dùng công thức Legendre với p = 5 để đếm số chữ số 0 cuối của giua!.',
          'Với k > 0, x = 5 * k luôn có ít nhất k bội của 5 nên phai = 5 * k là cận trên an toàn.',
        ],
        mustUse: ['while'],
      },
    ),
    prog(
      'b5-60',
      'Vòng lặp nhân ba chiều',
      'Đếm số chỉ có ước nguyên tố 2, 3, 5',
      'Đọc số nguyên dương n (1 <= n <= 10 mũ 18). Đếm xem có bao nhiêu số nguyên dương từ 1 đến n (tính cả số 1) mà mọi ước nguyên tố của nó đều thuộc tập {2, 3, 5}.',
      'Không thể duyệt từng số từ 1 đến 10 mũ 18. Hãy sinh trực tiếp các số có dạng 2^x * 3^y * 5^z <= n bằng ba vòng while lồng nhau.',
      {
        io: [
          ['1', '1', 'Chỉ có số 1.'],
          ['10', '9', 'Chỉ thiếu số 7.'],
          ['15', '11'],
          ['100', '34'],
        ],
        large: [
          ['1000000000000000000', '10917', 'n lên tới 10 mũ 18 nhưng chỉ có khoảng 10 nghìn số thỏa mãn.'],
        ],
        sol: 'n = int(input())\ndem = 0\np2 = 1\nwhile p2 <= n:\n    p3 = p2\n    while p3 <= n:\n        p5 = p3\n        while p5 <= n:\n            dem += 1\n            p5 *= 5\n        p3 *= 3\n    p2 *= 2\nprint(dem)',
        hints: [
          'Mỗi số thỏa mãn biểu diễn duy nhất dưới dạng 2^x * 3^y * 5^z với x, y, z >= 0.',
          'Bắt đầu p2 = 1 (nhân 2), bên trong đặt p3 = p2 (nhân 3), trong cùng đặt p5 = p3 (nhân 5) và dừng ngay khi vượt n.',
        ],
        mustUse: ['while'],
      },
    ),
  ]),
];
