import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz } from '../curriculum/build.ts';

export const bank4b: Exercise[] = [
  ...level<Exercise>(1, [
    out(
      'b4-31',
      'Bước nhảy của range()',
      'Đoạn code sau in ra những số nào, mỗi số một dòng?',
      'for i in range(0, 7, 2):\n    print(i)',
      ['0\n2\n4\n6', '0\n2\n4', '2\n4\n6', '0\n2\n4\n6\n8'],
      'Bắt đầu từ 0, mỗi bước cộng thêm 2 và dừng trước số 7 nên được 0, 2, 4, 6.',
    ),
    prog(
      'b4-32',
      'Lặp và in',
      'Đếm ngược phóng tên lửa',
      'Đọc số nguyên dương n (n >= 1). In các số đếm lùi từ n về 1, mỗi số một dòng. Dòng cuối cùng in: Phóng!',
      'Dùng range(n, 0, -1) để đếm ngược từ n về 1, còn lệnh in "Phóng!" đặt sau vòng lặp.',
      {
        io: [
          ['3', '3\n2\n1\nPhóng!'],
          ['1', '1\nPhóng!'],
          ['5', '5\n4\n3\n2\n1\nPhóng!', 'Kiểm tra số cuối cùng trước chữ Phóng! phải là 1.'],
        ],
        start: 'n = int(input())\n# Đếm ngược từ n về 1\n',
        sol: 'n = int(input())\nfor i in range(n, 0, -1):\n    print(i)\nprint("Phóng!")',
        hints: [
          'Bước nhảy âm -1 giúp range(n, 0, -1) chạy từ n về 1.',
          'Đặt print("Phóng!") ngoài vòng lặp để chỉ in một lần ở cuối.',
        ],
        mustUse: ['for'],
      },
    ),
  ]),
  ...level<Exercise>(2, [
    out(
      'b4-33',
      'Cộng dồn',
      'Theo dõi biến tien bị trừ dần qua từng lượt. Kết quả là gì?',
      'tien = 50\nfor i in range(1, 5):\n    tien -= i * 2\nprint(tien)',
      ['30', '40', '20', '38'],
      'i lần lượt là 1, 2, 3, 4 nên tien bị trừ 2 + 4 + 6 + 8 = 20, còn lại 30.',
    ),
    fill(
      'b4-34',
      'Đếm ngược với range()',
      'Điền hai ô để in ra các số 9 6 3 0 trên một dòng:',
      'for i in range(9, {{0}}, {{1}}):\n    print(i, end=" ")',
      ['-1', '-3', '0', '3'],
      'Đếm lùi mỗi bước 3 nên step = -3. Muốn lấy cả số 0 thì cận dừng phải nhỏ hơn 0, ví dụ -1.',
    ),
    prog(
      'b4-35',
      'Lặp và in',
      'Bảng bình phương',
      'Đọc số nguyên dương n. In n dòng, dòng thứ i có dạng: i -> i*i (ví dụ 3 -> 9).',
      'Với mỗi i từ 1 đến n, dùng print(i, "->", i * i) để Python tự chèn dấu cách.',
      {
        io: [
          ['3', '1 -> 1\n2 -> 4\n3 -> 9'],
          ['1', '1 -> 1'],
          ['5', '1 -> 1\n2 -> 4\n3 -> 9\n4 -> 16\n5 -> 25', 'Thử với n lớn hơn.'],
        ],
        sol: 'n = int(input())\nfor i in range(1, n + 1):\n    print(i, "->", i * i)',
        hints: [
          'Cho i chạy bằng range(1, n + 1).',
          'Trong vòng lặp gọi print(i, "->", i * i).',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-36',
      'Đếm theo điều kiện',
      'Đếm dương, âm và số 0',
      'Dòng đầu là số nguyên dương n, sau đó là n dòng, mỗi dòng một số nguyên. In ba số trên một dòng cách nhau một dấu cách: số lượng số dương, số lượng số âm, và số lượng số 0.',
      'Dùng ba biến đếm khởi tạo bằng 0 trước vòng lặp và phân loại mỗi số bằng if / elif / else.',
      {
        io: [
          ['5\n3\n-2\n0\n7\n-1', '2 2 1'],
          ['3\n0\n0\n0', '0 0 3'],
          ['4\n-5\n-4\n-3\n-2', '0 4 0', 'Toàn số âm.'],
          ['1\n9', '1 0 0', 'Chỉ có một số.'],
        ],
        sol: 'n = int(input())\nduong = 0\nam = 0\nkhong = 0\nfor i in range(n):\n    x = int(input())\n    if x > 0:\n        duong += 1\n    elif x < 0:\n        am += 1\n    else:\n        khong += 1\nprint(duong, am, khong)',
        hints: [
          'Tạo ba biến duong, am, khong đều bằng 0 trước vòng lặp.',
          'Đọc x = int(input()) bên trong vòng lặp rồi tăng đúng biến tương ứng.',
        ],
        mustUse: ['for', 'if'],
      },
    ),
    prog(
      'b4-37',
      'Cộng dồn',
      'Tổng bình phương',
      'Đọc số nguyên dương n (n <= 1000). Tính và in tổng 1² + 2² + ... + n².',
      'Ở mỗi lượt lặp, cộng thêm i * i vào biến tổng.',
      {
        io: [
          ['3', '14'],
          ['1', '1'],
          ['10', '385', 'Mười số đầu tiên.'],
          ['100', '338350', 'Giá trị n lớn hơn.'],
        ],
        sol: 'n = int(input())\ntong = 0\nfor i in range(1, n + 1):\n    tong += i * i\nprint(tong)',
        hints: [
          'Khởi tạo tong = 0 trước vòng lặp.',
          'Dùng range(1, n + 1) và cộng dồn tong += i * i.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-38',
      'Cộng dồn có điều kiện',
      'Xâu FizzBuzz',
      'Viết hàm fizz_buzz(n) nhận số nguyên dương n và trả về một xâu gồm các phần tử từ 1 đến n cách nhau một dấu cách: chia hết cho cả 3 và 5 ghi FizzBuzz, chỉ chia hết cho 3 ghi Fizz, chỉ chia hết cho 5 ghi Buzz, ngược lại ghi chính số đó.',
      'Phải kiểm tra chia hết cho cả 3 và 5 (tức 15) trước khi kiểm tra riêng 3 hoặc 5.',
      {
        fn: [
          ['fizz_buzz(5)', "'1 2 Fizz 4 Buzz'"],
          ['fizz_buzz(1)', "'1'"],
          ['fizz_buzz(15)', "'1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz'", 'Kiểm tra trường hợp chia hết cho cả 3 và 5.'],
        ],
        sol: 'def fizz_buzz(n):\n    kq = ""\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            tu = "FizzBuzz"\n        elif i % 3 == 0:\n            tu = "Fizz"\n        elif i % 5 == 0:\n            tu = "Buzz"\n        else:\n            tu = str(i)\n        if i == 1:\n            kq = tu\n        else:\n            kq = kq + " " + tu\n    return kq',
        hints: [
          'Kiểm tra i % 15 == 0 trước tiên để không bị nhánh % 3 hay % 5 bắt nhầm.',
          'Chỉ thêm dấu cách giữa hai phần tử (từ i = 2 trở đi) để không thừa dấu cách ở đầu hoặc cuối.',
        ],
        mustUse: ['for', 'return'],
      },
    ),
    prog(
      'b4-39',
      'Cộng dồn',
      'Tổng đan dấu',
      'Đọc số nguyên dương n (n <= 10000). Tính và in tổng đan dấu S = 1 - 2 + 3 - 4 + ... (cộng số lẻ, trừ số chẵn) đến n.',
      'Kiểm tra i lẻ thì cộng vào tổng, i chẵn thì trừ khỏi tổng.',
      {
        io: [
          ['4', '-2'],
          ['5', '3'],
          ['1', '1', 'Chỉ có một số lẻ.'],
          ['100', '-50', 'Số chẵn lớn hơn.'],
        ],
        sol: 'n = int(input())\ntong = 0\nfor i in range(1, n + 1):\n    if i % 2 == 1:\n        tong += i\n    else:\n        tong -= i\nprint(tong)',
        hints: [
          'Duyệt i từ 1 đến n bằng range(1, n + 1).',
          'Nếu i % 2 == 1 thì tong += i, ngược lại tong -= i.',
        ],
        mustUse: ['for'],
      },
    ),
  ]),
  ...level<Exercise>(3, [
    bug(
      'b4-40',
      'Bước nhảy của range()',
      'Cần in đếm ngược từ 5 về 1 nhưng chương trình không in gì cả. Sửa dòng 1:',
      'for i in range(5, 0):\n    print(i)',
      1,
      ['Không có thông báo lỗi, nhưng không in ra gì', 'Mặc định bước nhảy của range() là +1 nên range(5, 0) là dãy rỗng.'],
      ['for i in range(5, 0, -1):', 'for i in range(0, 5):', 'for i in range(5, 1, -1):', 'for i in range(5, 0, 1):'],
      '5\n4\n3\n2\n1',
      'Muốn đếm lùi phải truyền thêm tham số bước nhảy âm -1.',
    ),
    order(
      'b4-41',
      'Cộng dồn',
      'Sắp xếp và thụt lề để tính tích các số lẻ từ 1 đến 7 (1 * 3 * 5 * 7 = 105):',
      'tich = 1\nfor i in range(1, 8, 2):\n    tich *= i\nprint(tich)',
      '105',
      'Biến tích khởi tạo bằng 1 trước vòng lặp, nhân dần các số 1, 3, 5, 7 rồi in sau vòng lặp.',
    ),
    prog(
      'b4-42',
      'Lặp lồng nhau',
      'Hình bình hành sao',
      'Đọc hai số nguyên dương h (số hàng) và w (độ rộng) trên một dòng. In h dòng tạo thành hình bình hành nghiêng sang phải: dòng thứ i (tính từ 0) bắt đầu bằng i dấu cách, theo sau là w dấu *.',
      'Dùng phép nhân xâu " " * i và "*" * w cho mỗi dòng.',
      {
        io: [
          ['3 4', '****\n ****\n  ****'],
          ['1 5', '*****'],
          ['4 2', '**\n **\n  **\n   **', 'Nhiều hàng nhưng độ rộng nhỏ.'],
        ],
        sol: 'h, w = map(int, input().split())\nfor i in range(h):\n    print(" " * i + "*" * w)',
        hints: [
          'Cho i chạy từ 0 đến h - 1 bằng range(h).',
          'Mỗi dòng in " " * i + "*" * w.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-43',
      'In hình bằng vòng lặp',
      'Tam giác số Floyd',
      'Đọc số nguyên dương n (1 <= n <= 20). In tam giác n dòng: dòng 1 là "1", dòng 2 là "2 3", dòng 3 là "4 5 6", ... Các số liên tiếp tăng dần bắt đầu từ 1, cách nhau một dấu cách và không có dấu cách thừa cuối dòng.',
      'Dùng một biến so tăng dần bên trong hai vòng lặp lồng nhau.',
      {
        io: [
          ['3', '1\n2 3\n4 5 6'],
          ['1', '1'],
          ['4', '1\n2 3\n4 5 6\n7 8 9 10', 'Số có hai chữ số xuất hiện ở dòng 4.'],
        ],
        sol: 'n = int(input())\nso = 1\nfor i in range(1, n + 1):\n    dong = ""\n    for j in range(i):\n        if j > 0:\n            dong += " "\n        dong += str(so)\n        so += 1\n    print(dong)',
        hints: [
          'Vòng ngoài i chạy từ 1 đến n, vòng trong j chạy i lượt.',
          'Ghép từng số vào xâu dong (thêm dấu cách khi j > 0) để tránh dấu cách thừa cuối dòng.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-44',
      'Dãy số lặp',
      'Số Fibonacci thứ n',
      'Dãy Fibonacci bắt đầu bằng F(0) = 0, F(1) = 1 và mỗi số tiếp theo bằng tổng hai số liền trước: F(k) = F(k - 1) + F(k - 2). Đọc số nguyên n (0 <= n <= 1000) và in F(n).',
      'Chỉ cần giữ hai số liền kề a, b và cập nhật đồng thời a, b = b, a + b trong vòng lặp.',
      {
        io: [
          ['0', '0'],
          ['1', '1'],
          ['7', '13'],
          ['10', '55', 'Số Fibonacci thứ 10.'],
        ],
        large: [
          ['100', '354224848179261915075', 'Số Fibonacci rất lớn, cần lặp tuyến tính thay vì đệ quy.'],
        ],
        sol: 'n = int(input())\na = 0\nb = 1\nfor i in range(n):\n    a, b = b, a + b\nprint(a)',
        hints: [
          'Bắt đầu với a = 0, b = 1 đại diện cho F(0) và F(1).',
          'Sau đúng n lượt cập nhật a, b = b, a + b thì biến a giữ giá trị F(n).',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-45',
      'Ước số và chia hết',
      'Đếm và tính tổng các ước',
      'Đọc số nguyên dương n (1 <= n <= 1000000). In hai số trên một dòng cách nhau một dấu cách: số lượng ước dương của n và tổng các ước dương của n (tính cả 1 và n).',
      'Các ước đi theo cặp (i, n // i) với i <= sqrt(n), nên chỉ cần duyệt đến căn bậc hai của n.',
      {
        io: [
          ['6', '4 12'],
          ['1', '1 1'],
          ['9', '3 13', 'Số chính phương: ước 3 chỉ được tính một lần.'],
        ],
        large: [
          ['1000000', '49 2480437', 'n lớn: duyệt đến n sẽ quá chậm, hãy duyệt đến căn bậc hai.'],
        ],
        sol: 'n = int(input())\ndem = 0\ntong = 0\nfor i in range(1, int(n ** 0.5) + 2):\n    if i * i > n:\n        break\n    if n % i == 0:\n        dem += 1\n        tong += i\n        if i != n // i:\n            dem += 1\n            tong += n // i\nprint(dem, tong)',
        hints: [
          'Khi i là ước của n thì n // i cũng là ước của n.',
          'Kiểm tra i != n // i để không đếm trùng căn bậc hai khi n là số chính phương.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-46',
      'Cộng dồn có điều kiện',
      'Tổng chữ số trên đoạn [a, b]',
      'Viết hàm tong_chu_so_doan(a, b) nhận hai số nguyên dương a, b (1 <= a <= b <= 20000) và trả về tổng tất cả chữ số của mọi số nguyên từ a đến b.',
      'Duyệt x từ a đến b, rồi duyệt từng ký tự ch trong str(x) để cộng int(ch).',
      {
        fn: [
          ['tong_chu_so_doan(1, 10)', '46'],
          ['tong_chu_so_doan(12, 14)', '12'],
          ['tong_chu_so_doan(99, 101)', '21', 'Đoạn vắt qua mốc 100.'],
        ],
        large: [
          ['tong_chu_so_doan(1, 20000)', '370002', 'Đoạn dữ liệu lớn.'],
        ],
        sol: 'def tong_chu_so_doan(a, b):\n    tong = 0\n    for x in range(a, b + 1):\n        for ch in str(x):\n            tong += int(ch)\n    return tong',
        hints: [
          'Chuyển số x thành xâu bằng str(x) rồi dùng vòng for duyệt từng chữ số.',
          'Cộng int(ch) vào biến tổng và trả về bằng return sau hai vòng lặp.',
        ],
        mustUse: ['for', 'return'],
      },
    ),
    prog(
      'b4-47',
      'Lặp lồng nhau',
      'Bảng nhân căn lề',
      'Đọc số nguyên dương n (1 <= n <= 9). In bảng nhân n hàng, n cột với ô hàng i cột j bằng i * j. Mỗi ô rộng đúng 2 ký tự (số có 1 chữ số thì thêm 1 dấu cách ở trước), giữa hai ô cách nhau 1 dấu cách, không có dấu cách thừa cuối dòng.',
      'Chuẩn hóa từng ô thành xâu 2 ký tự trước khi nối vào dòng.',
      {
        io: [
          ['3', ' 1  2  3\n 2  4  6\n 3  6  9'],
          ['1', ' 1'],
          ['4', ' 1  2  3  4\n 2  4  6  8\n 3  6  9 12\n 4  8 12 16', 'Có cả số 1 chữ số và 2 chữ số.'],
        ],
        sol: 'n = int(input())\nfor i in range(1, n + 1):\n    dong = ""\n    for j in range(1, n + 1):\n        if j > 1:\n            dong += " "\n        so = str(i * j)\n        if len(so) == 1:\n            so = " " + so\n        dong += so\n    print(dong)',
        hints: [
          'Dùng hai vòng lặp lồng nhau cho hàng i và cột j từ 1 đến n.',
          'Nếu len(str(i * j)) == 1 thì thêm một dấu cách phía trước; chỉ nối dấu cách ngăn cách giữa các ô khi j > 1.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-48',
      'Cộng dồn',
      'Tổng phân số xen kẽ',
      'Đọc số nguyên dương n (1 <= n <= 100000). Tính S = 1 - 1/2 + 1/3 - 1/4 + ... + (-1)^(n-1)/n và in ra làm tròn đúng 4 chữ số thập phân (dùng f"{s:.4f}").',
      'Dùng biến dấu dau = 1 rồi đảo dấu dau = -dau ở mỗi lượt lặp.',
      {
        io: [
          ['1', '1.0000'],
          ['2', '0.5000'],
          ['4', '0.5833'],
          ['10', '0.6456', 'Nhiều số hạng hơn.'],
        ],
        large: [
          ['100000', '0.6931', 'Khi n lớn, tổng tiến gần tới ln(2).'],
        ],
        sol: 'n = int(input())\ns = 0.0\ndau = 1\nfor i in range(1, n + 1):\n    s += dau / i\n    dau = -dau\nprint(f"{s:.4f}")',
        hints: [
          'Giữ biến dau bắt đầu bằng 1 và đổi dau = -dau sau mỗi lượt.',
          'In bằng print(f"{s:.4f}") để luôn hiện đủ 4 chữ số thập phân.',
        ],
        mustUse: ['for'],
      },
    ),
  ]),
  ...level<Exercise>(4, [
    out(
      'b4-49',
      'Lặp lồng nhau có điều kiện',
      'Chỉ cộng tích i * j khi i + j là số chẵn. Kết quả là gì?',
      's = 0\nfor i in range(1, 5):\n    for j in range(1, i + 1):\n        if (i + j) % 2 == 0:\n            s += i * j\nprint(s)',
      ['41', '36', '25', '50'],
      'Các cặp (i, j) có i + j chẵn là: (1,1)=1, (2,2)=4, (3,1)=3, (3,3)=9, (4,2)=8, (4,4)=16. Tổng bằng 41.',
    ),
    prog(
      'b4-50',
      'In hình bằng vòng lặp',
      'Hình thoi sao rỗng',
      'Đọc số nguyên dương lẻ n (3 <= n <= 19). In hình thoi rỗng bằng dấu * cao n dòng, không có dấu cách thừa ở cuối mỗi dòng. Dòng đầu và dòng cuối có đúng 1 dấu * ở giữa; các dòng khác có đúng 2 dấu * tạo viền.',
      'Khoảng cách từ dòng i tới dòng giữa giua = n // 2 là kc = abs(i - giua). Khi kc == giua chỉ có 1 dấu *, còn lại hai dấu * cách nhau n - 2 * kc - 2 dấu cách.',
      {
        io: [
          ['3', ' *\n* *\n *'],
          ['5', '  *\n * *\n*   *\n * *\n  *'],
          ['7', '   *\n  * *\n *   *\n*     *\n *   *\n  * *\n   *', 'Hình thoi lớn hơn.'],
        ],
        sol: 'n = int(input())\ngiua = n // 2\nfor i in range(n):\n    kc = abs(i - giua)\n    if kc == giua:\n        print(" " * kc + "*")\n    else:\n        print(" " * kc + "*" + " " * (n - 2 * kc - 2) + "*")',
        hints: [
          'Tính giua = n // 2 và độ lệch kc = abs(i - giua) cho mỗi dòng i.',
          'Số dấu cách bên trái luôn là kc; với các dòng giữa, số dấu cách bên trong là n - 2 * kc - 2.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-51',
      'In hình bằng vòng lặp',
      'Tam giác Pascal',
      'Đọc số nguyên dương n (1 <= n <= 20). In n dòng đầu của tam giác Pascal (dòng 0 là "1", dòng 1 là "1 1", dòng 2 là "1 2 1", ...), các số trên cùng dòng cách nhau một dấu cách, không dấu cách thừa cuối dòng.',
      'Trên dòng thứ i (bắt đầu từ 0), phần tử đầu val = 1, sau đó cập nhật val = val * (i - j) // (j + 1).',
      {
        io: [
          ['1', '1'],
          ['4', '1\n1 1\n1 2 1\n1 3 3 1'],
          ['6', '1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1\n1 5 10 10 5 1', 'Kiểm tra các hệ số hai chữ số.'],
        ],
        sol: 'n = int(input())\nfor i in range(n):\n    val = 1\n    dong = ""\n    for j in range(i + 1):\n        if j > 0:\n            dong += " "\n        dong += str(val)\n        val = val * (i - j) // (j + 1)\n    print(dong)',
        hints: [
          'Dùng tính chất C(i, j + 1) = C(i, j) * (i - j) // (j + 1) để tính trực tiếp mà không cần danh sách.',
          'Nối các số bằng dấu cách (chỉ thêm dấu cách khi j > 0).',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-52',
      'Ước số và chia hết',
      'Cặp số thân thiết',
      'Hai số nguyên dương khác nhau a và b gọi là cặp số thân thiết nếu tổng các ước thực sự (nhỏ hơn chính nó) của a bằng b, đồng thời tổng các ước thực sự của b bằng a. Viết hàm la_than_thiet(a, b) (1 <= a, b <= 1000000) trả về True hoặc False. Lưu ý nếu a == b thì trả về False.',
      'Duyệt ước từ 2 đến căn bậc hai của mỗi số (khởi tạo tổng từ 1 vì 1 luôn là ước thực sự của mọi số > 1).',
      {
        fn: [
          ['la_than_thiet(220, 284)', 'True'],
          ['la_than_thiet(6, 6)', 'False'],
          ['la_than_thiet(10, 12)', 'False'],
          ['la_than_thiet(1184, 1210)', 'True', 'Cặp số thân thiết thứ hai.'],
        ],
        large: [
          ['la_than_thiet(63020, 76084)', 'True', 'Cặp số lớn, cần duyệt ước đến căn bậc hai.'],
        ],
        sol: 'def la_than_thiet(a, b):\n    if a == b or a <= 1 or b <= 1:\n        return False\n    tong_a = 1\n    for i in range(2, int(a ** 0.5) + 2):\n        if i * i > a:\n            break\n        if a % i == 0:\n            tong_a += i\n            if i != a // i:\n                tong_a += a // i\n    if tong_a != b:\n        return False\n    tong_b = 1\n    for i in range(2, int(b ** 0.5) + 2):\n        if i * i > b:\n            break\n        if b % i == 0:\n            tong_b += i\n            if i != b // i:\n                tong_b += b // i\n    return tong_b == a',
        hints: [
          'Loại sớm trường hợp a == b hoặc a <= 1 hoặc b <= 1.',
          'Tính tổng ước thực sự của a trước; nếu khác b thì trả về False ngay, ngược lại mới tính tiếp cho b.',
        ],
        mustUse: ['for', 'return'],
      },
    ),
    prog(
      'b4-53',
      'Dãy số lặp',
      'Số Tribonacci theo modulo',
      'Dãy Tribonacci có T(0) = 0, T(1) = 0, T(2) = 1 và T(k) = T(k - 1) + T(k - 2) + T(k - 3) với k >= 3. Đọc n và m trên một dòng (0 <= n <= 100000, 1 <= m <= 10^9). In phần dư của T(n) khi chia cho m.',
      'Lấy % m ngay trong mỗi phép cộng để số không phình to khi n lên tới 100000.',
      {
        io: [
          ['6 100', '7'],
          ['0 10', '0'],
          ['10 1000', '81'],
          ['2 1', '0', 'Trường hợp đặc biệt m = 1.'],
        ],
        large: [
          ['100000 1000000007', '640602611', 'Nếu không lấy dư từng bước, số sẽ cực lớn và chạy chậm.'],
        ],
        sol: 'n, m = map(int, input().split())\na, b, c = 0, 0, 1 % m\nfor i in range(n):\n    a, b, c = b, c, (a + b + c) % m\nprint(a)',
        hints: [
          'Khởi tạo a, b, c = 0, 0, 1 % m để đúng cả khi m = 1.',
          'Sau đúng n bước cập nhật a, b, c = b, c, (a + b + c) % m, kết quả nằm trong biến a.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-54',
      'Giảm số vòng lặp',
      'Đếm cặp có tổng chia hết cho k',
      'Đọc hai số nguyên dương n và k trên một dòng (1 <= n <= 200000, 1 <= k <= 1000). Đếm số cặp số nguyên (i, j) thỏa mãn 1 <= i < j <= n và (i + j) chia hết cho k.',
      'Thay vì duyệt mọi cặp (i, j), nhóm các số từ 1 đến n theo số dư khi chia cho k rồi ghép các cặp số dư bù nhau.',
      {
        io: [
          ['5 3', '4'],
          ['10 4', '10'],
          ['1 5', '0', 'Không có cặp nào khi n = 1.'],
        ],
        large: [
          ['200000 1000', '19999800', 'n lớn: hai vòng lặp duyệt cặp (i, j) sẽ quá thời gian.'],
        ],
        sol: 'n, k = map(int, input().split())\ndem = 0\nfor r in range(k):\n    if r > (k - r) % k:\n        continue\n    so_r = n // k + (1 if 1 <= r <= n % k else 0)\n    if r == 0 or r * 2 == k:\n        dem += so_r * (so_r - 1) // 2\n    else:\n        r2 = k - r\n        so_r2 = n // k + (1 if 1 <= r2 <= n % k else 0)\n        dem += so_r * so_r2\nprint(dem)',
        hints: [
          'Trong đoạn 1..n, số dư r = 0 xuất hiện n // k lần; số dư r từ 1 đến k - 1 xuất hiện n // k lần, cộng thêm 1 nếu r <= n % k.',
          'Ghép cặp cùng nhóm khi r = 0 hoặc 2 * r = k (số cách là so_r * (so_r - 1) // 2); các cặp khác thì nhân so_r * so_r2.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-55',
      'Tính tổng chuỗi',
      'Tổng lũy thừa theo modulo',
      'Đọc ba số nguyên dương n, k, m trên một dòng (1 <= n <= 10000, 1 <= k <= 30, 1 <= m <= 10^9). Tính và in (1^k + 2^k + ... + n^k) % m.',
      'Dùng pow(i, k, m) để tính i^k % m nhanh và giữ tổng luôn nhỏ hơn m.',
      {
        io: [
          ['3 2 100', '14'],
          ['5 3 1000', '225'],
          ['1 10 7', '1', 'Chỉ có một số hạng.'],
        ],
        large: [
          ['10000 30 1000000007', '522014671', 'Tính lũy thừa kèm lấy dư từng bước.'],
        ],
        sol: 'n, k, m = map(int, input().split())\ntong = 0\nfor i in range(1, n + 1):\n    tong = (tong + pow(i, k, m)) % m\nprint(tong)',
        hints: [
          'Python có hàm dựng sẵn pow(i, k, m) trả về (i ** k) % m rất nhanh.',
          'Cộng dồn và lấy % m ngay trong mỗi lượt lặp.',
        ],
        mustUse: ['for'],
      },
    ),
  ]),
  ...level<Exercise>(5, [
    quiz(
      'b4-56',
      'Nhận ra quy luật',
      'Đoạn code dưới đây chạy với n = 1000. Biến dem cuối cùng xấp xỉ giá trị nào?',
      [
        'Khoảng 7 nghìn lượt (xấp xỉ n * ln n)',
        'Khoảng 500 nghìn lượt (xấp xỉ n * n / 2)',
        'Đúng 1 triệu lượt (bằng n * n)',
        'Đúng 1 nghìn lượt (bằng n)',
      ],
      'Vòng trong với bước nhảy i chạy n // i lượt. Tổng n * (1 + 1/2 + ... + 1/n) xấp xỉ n * ln n; với n = 1000 giá trị chính xác là 7069.',
      'n = 1000\ndem = 0\nfor i in range(1, n + 1):\n    for j in range(i, n + 1, i):\n        dem += 1',
    ),
    prog(
      'b4-57',
      'Giảm số vòng lặp',
      'Đếm nghiệm x² + y² = n',
      'Đọc số nguyên dương n (1 <= n <= 10^10). Đếm số cặp số nguyên không âm (x, y) thỏa mãn x <= y và x² + y² = n.',
      'Vì x <= y nên x² <= n // 2. Chỉ cần duyệt x đến căn bậc hai của n // 2 và kiểm tra n - x² có phải số chính phương không.',
      {
        io: [
          ['25', '2'],
          ['50', '2'],
          ['3', '0', 'Không biểu diễn được thành tổng hai bình phương.'],
          ['2', '1', 'Trường hợp x = y = 1.'],
        ],
        large: [
          ['10000000000', '6', 'n tới 10^10, chỉ cần duyệt x đến căn bậc hai của n // 2.'],
        ],
        sol: 'n = int(input())\ndem = 0\ngioi_han = int((n // 2) ** 0.5) + 2\nfor x in range(gioi_han):\n    y2 = n - x * x\n    if y2 < x * x:\n        break\n    y = int(y2 ** 0.5)\n    if (y + 1) * (y + 1) <= y2:\n        y += 1\n    elif y * y > y2:\n        y -= 1\n    if y * y == y2:\n        dem += 1\nprint(dem)',
        hints: [
          'Nhớ rằng x có thể bằng 0 (ví dụ 25 = 0² + 5²).',
          'Sau khi tính y = int(y2 ** 0.5), chỉnh lại y ± 1 rồi kiểm tra y * y == y2 để tránh sai số số thực.',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-58',
      'Nhận ra quy luật',
      'Tổng chữ số từ 1 đến n',
      'Đọc số nguyên dương n (1 <= n <= 10^12). Tính và in tổng tất cả chữ số của mọi số nguyên từ 1 đến n.',
      'Đếm đóng góp của từng hàng (đơn vị, chục, trăm, ...) thay vì duyệt từng số từ 1 đến n.',
      {
        io: [
          ['9', '45'],
          ['15', '66'],
          ['100', '901', 'Qua mốc 100.'],
        ],
        large: [
          ['1000000000000', '54000000000001', 'n tới 10^12, chỉ được lặp theo số lượng chữ số.'],
        ],
        sol: 'n = int(input())\ntong = 0\np = 1\nfor _ in range(len(str(n))):\n    cao = n // (p * 10)\n    hien = (n // p) % 10\n    thap = n % p\n    tong += cao * 45 * p\n    tong += (hien * (hien - 1) // 2) * p\n    tong += hien * (thap + 1)\n    p *= 10\nprint(tong)',
        hints: [
          'Ở hàng p (1, 10, 100, ...), tách n thành phần cao cao = n // (p * 10), chữ số hiện tại hien = (n // p) % 10 và phần thấp thap = n % p.',
          'Mỗi chu kỳ đầy đủ 10 * p đóng góp 45 * p; phần dở đóng góp (hien * (hien - 1) // 2) * p + hien * (thap + 1).',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-59',
      'Nhận ra quy luật',
      'Tổng số lượng ước từ 1 đến n',
      'Đọc số nguyên dương n (1 <= n <= 10^10). Tính và in tổng d(1) + d(2) + ... + d(n), trong đó d(k) là số lượng ước dương của k.',
      'Tổng d(k) chính là tổng floor(n / i) với i từ 1 đến n. Theo tính đối xứng quanh căn bậc hai của n, giá trị bằng 2 * sum(n // i với i = 1..c) - c * c, trong đó c = floor(sqrt(n)).',
      {
        io: [
          ['1', '1'],
          ['4', '8'],
          ['10', '27'],
          ['100', '482', 'Kiểm tra với n = 100.'],
        ],
        large: [
          ['10000000000', '231802823220', 'n tới 10^10, dùng đối xứng hyperbola quanh căn bậc hai.'],
        ],
        sol: 'n = int(input())\ncan = int(n ** 0.5)\nif (can + 1) * (can + 1) <= n:\n    can += 1\nelif can * can > n:\n    can -= 1\ntong = 0\nfor i in range(1, can + 1):\n    tong += n // i\nprint(2 * tong - can * can)',
        hints: [
          'Đếm cặp số nguyên dương (a, b) thỏa mãn a * b <= n.',
          'Dùng đối xứng: đếm các cặp có a <= sqrt(n) rồi nhân 2 và trừ phần bị đếm trùng (cả a và b đều <= sqrt(n), tức can * can).',
        ],
        mustUse: ['for'],
      },
    ),
    prog(
      'b4-60',
      'Nhận ra quy luật',
      'Số chữ số 0 cuối của siêu giai thừa',
      'Đọc số nguyên dương n (1 <= n <= 10^12). Tính số lượng chữ số 0 ở tận cùng của tích siêu giai thừa 1! * 2! * ... * n!.',
      'Số chữ số 0 tận cùng bằng tổng số thừa số 5 trong 1!, 2!, ..., n!. Với mỗi lũy thừa p = 5^j, cộng tổng floor(k / p) khi k chạy từ 1 đến n bằng công thức cấp số cộng.',
      {
        io: [
          ['4', '0'],
          ['5', '1'],
          ['10', '7'],
          ['25', '56', 'Tại k = 25 có thêm hai thừa số 5.'],
        ],
        large: [
          ['1000000000000', '124999999991689941406247', 'n tới 10^12, chỉ lặp qua các lũy thừa của 5.'],
        ],
        sol: 'n = int(input())\ntong = 0\np = 5\nfor _ in range(30):\n    if p > n:\n        break\n    q = n // p\n    r = n % p\n    tong += p * q * (q - 1) // 2 + q * (r + 1)\n    p *= 5\nprint(tong)',
        hints: [
          'Đổi thứ tự lấy tổng: thay vì cộng theo từng k!, hãy cộng theo từng lũy thừa p = 5, 25, 125, ...',
          'Với q = n // p và r = n % p, tổng floor(k / p) từ k = 1 đến n là p * q * (q - 1) // 2 + q * (r + 1).',
        ],
        mustUse: ['for'],
      },
    ),
  ]),
];
