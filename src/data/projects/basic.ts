import type { Project } from './types.ts';

/** Dự án dùng kiến thức từ Unit 2 tới Unit 6 */
export const BASIC_PROJECTS: Project[] = [
  {
    id: 'trip',
    unit: 2,
    title: 'Chuyến đi chơi',
    about: 'Nhập quãng đường và vận tốc, chương trình tính thời gian đi, tiền xăng và số tiền mỗi bạn góp.',
    steps: [
      {
        title: 'Đi mất bao nhiêu phút',
        task: 'Đọc quãng đường (km) và vận tốc (km/giờ), mỗi số trên một dòng. In số phút đi đường, bỏ phần lẻ.',
        hints: ['Đi mất quãng đường chia vận tốc giờ, mỗi giờ có 60 phút.', 'Nhân với 60 trước rồi mới chia bằng // thì không bị mất phần lẻ của giờ.'],
        why: 'Nhân 60 trước rồi mới chia lấy phần nguyên. Nếu chia trước, 50 // 40 chỉ còn 1 giờ và mất hẳn 15 phút.',
        code: `quang_duong = int(input())
van_toc = int(input())
phut = quang_duong * 60 // van_toc
print("Số phút:", phut)`,
        tests: [
          { in: '100\n40', out: 'Số phút: 150' },
          { in: '50\n40', out: 'Số phút: 75' },
          { in: '10\n45', out: 'Số phút: 13', hint: 'Phần lẻ của phút thì bỏ đi, không làm tròn lên.' },
          { in: '0\n30', out: 'Số phút: 0', hint: 'Thử với quãng đường 0 km.' },
          { in: '7\n60', out: 'Số phút: 7', hint: 'Quãng đường ngắn hơn vận tốc thì vẫn phải ra số phút đúng.' },
        ],
      },
      {
        title: 'Đổi ra giờ và phút',
        task: 'Thay vì in tổng số phút, in số giờ và số phút còn lại. Ví dụ 150 phút là 2 giờ 30 phút.',
        hints: ['Số giờ là phút // 60.', 'Số phút còn lại là phút % 60.'],
        why: 'Chia lấy nguyên cho biết có mấy giờ tròn, chia lấy dư cho biết còn thừa mấy phút.',
        code: `quang_duong = int(input())
van_toc = int(input())
phut = quang_duong * 60 // van_toc
print("Đi mất", phut // 60, "giờ", phut % 60, "phút")`,
        tests: [
          { in: '100\n40', out: 'Đi mất 2 giờ 30 phút' },
          { in: '20\n40', out: 'Đi mất 0 giờ 30 phút' },
          { in: '120\n40', out: 'Đi mất 3 giờ 0 phút', hint: 'Đi tròn giờ thì số phút là 0, vẫn in ra.' },
          { in: '10\n45', out: 'Đi mất 0 giờ 13 phút', hint: 'Phần lẻ của phút thì bỏ đi.' },
          { in: '1700\n50', out: 'Đi mất 34 giờ 0 phút', hint: 'Chuyến đi có thể dài hơn một ngày.' },
          { in: '59\n60', out: 'Đi mất 0 giờ 59 phút', hint: '59 phút thì chưa tròn một giờ.' },
        ],
      },
      {
        title: 'Tiền xăng',
        task: 'Xe đi 100 km hết 2 lít xăng. Đọc thêm giá một lít xăng ở dòng thứ ba, in thêm một dòng tiền xăng của cả chuyến, bỏ phần lẻ.',
        hints: ['Số lít xăng là quãng đường nhân 2 rồi chia 100.', 'Nhân hết rồi mới chia: quang_duong * 2 * gia_xang // 100.'],
        why: 'Để phép chia ở cuối cùng nên không mất phần lẻ của số lít.',
        code: `quang_duong = int(input())
van_toc = int(input())
gia_xang = int(input())
phut = quang_duong * 60 // van_toc
tien_xang = quang_duong * 2 * gia_xang // 100
print("Đi mất", phut // 60, "giờ", phut % 60, "phút")
print("Tiền xăng:", tien_xang)`,
        tests: [
          { in: '100\n40\n23000', out: 'Đi mất 2 giờ 30 phút\nTiền xăng: 46000' },
          { in: '30\n40\n23000', out: 'Đi mất 0 giờ 45 phút\nTiền xăng: 13800' },
          { in: '7\n30\n22510', out: 'Đi mất 0 giờ 14 phút\nTiền xăng: 3151', hint: 'Chỉ bỏ phần lẻ ở bước chia cuối cùng.' },
          { in: '49\n49\n20000', out: 'Đi mất 1 giờ 0 phút\nTiền xăng: 19600', hint: 'Đi chưa tới 100 km thì vẫn tốn xăng.' },
          { in: '59\n60\n20000', out: 'Đi mất 0 giờ 59 phút\nTiền xăng: 23600', hint: '59 phút thì chưa tròn một giờ.' },
        ],
      },
      {
        title: 'Chia đều cho cả nhóm',
        task: 'Đọc thêm số bạn trong nhóm ở dòng thứ tư. In thêm hai dòng: mỗi bạn góp bao nhiêu đồng (bỏ phần lẻ) và còn thiếu bao nhiêu đồng để đủ tiền xăng.',
        hints: ['Mỗi bạn góp tien_xang // so_ban đồng.', 'Phần còn thiếu chính là số dư của phép chia đó.'],
        why: 'Thương cho biết phần của mỗi bạn, số dư là phần không chia đều được nên vẫn còn thiếu.',
        code: `quang_duong = int(input())
van_toc = int(input())
gia_xang = int(input())
so_ban = int(input())
phut = quang_duong * 60 // van_toc
tien_xang = quang_duong * 2 * gia_xang // 100
print("Đi mất", phut // 60, "giờ", phut % 60, "phút")
print("Tiền xăng:", tien_xang)
print("Mỗi bạn góp:", tien_xang // so_ban)
print("Còn thiếu:", tien_xang % so_ban)`,
        tests: [
          { in: '100\n40\n23000\n4', out: 'Đi mất 2 giờ 30 phút\nTiền xăng: 46000\nMỗi bạn góp: 11500\nCòn thiếu: 0' },
          { in: '100\n40\n23000\n3', out: 'Đi mất 2 giờ 30 phút\nTiền xăng: 46000\nMỗi bạn góp: 15333\nCòn thiếu: 1' },
          { in: '30\n40\n23000\n1', out: 'Đi mất 0 giờ 45 phút\nTiền xăng: 13800\nMỗi bạn góp: 13800\nCòn thiếu: 0', hint: 'Đi một mình thì trả hết tiền xăng.' },
          { in: '7\n30\n22510\n9', out: 'Đi mất 0 giờ 14 phút\nTiền xăng: 3151\nMỗi bạn góp: 350\nCòn thiếu: 1', hint: 'Nhóm đông thì phần còn thiếu vẫn phải nhỏ hơn số bạn.' },
          { in: '10\n10\n10000\n3', out: 'Đi mất 1 giờ 0 phút\nTiền xăng: 2000\nMỗi bạn góp: 666\nCòn thiếu: 2', hint: 'Đi tròn một giờ thì số phút là 0.' },
          { in: '59\n60\n20000\n2', out: 'Đi mất 0 giờ 59 phút\nTiền xăng: 23600\nMỗi bạn góp: 11800\nCòn thiếu: 0', hint: '59 phút thì chưa tròn một giờ.' },
        ],
      },
    ],
    ideas: [
      'Đọc thêm giờ xuất phát rồi tính giờ tới nơi.',
      'Cộng tiền ăn và tiền vé vào phần góp của mỗi bạn.',
      'Làm tròn số tiền góp lên tới nghìn đồng cho dễ đưa.',
    ],
  },
  {
    id: 'milk-tea',
    unit: 3,
    title: 'Quán trà sữa',
    about: 'Tính tiền cho quán trà sữa: ly lớn giá cao hơn, mua nhiều được giảm, tính tiền thối và báo lỗi khi gõ sai cỡ ly.',
    steps: [
      {
        title: 'Tính tiền',
        task: 'Đọc số ly và giá một ly, mỗi số trên một dòng. In tổng tiền.',
        hints: ['input() trả về chữ, muốn tính toán thì đổi sang số bằng int().'],
        why: 'Hai số đọc vào phải đổi sang int trước khi nhân.',
        code: `so_ly = int(input())
gia = int(input())
tong = so_ly * gia
print("Tổng:", tong)`,
        tests: [
          { in: '3\n25000', out: 'Tổng: 75000' },
          { in: '1\n30000', out: 'Tổng: 30000' },
          { in: '0\n25000', out: 'Tổng: 0', hint: 'Thử khi khách không mua ly nào.' },
          { in: '12\n18500', out: 'Tổng: 222000', hint: 'Thử với nhiều ly hơn.' },
        ],
      },
      {
        title: 'Cỡ ly',
        task: 'Đọc thêm cỡ ly ở dòng thứ ba: M hoặc L. Mỗi ly cỡ L đắt hơn 6000 đồng.',
        hints: ['Cỡ ly là chữ nên không cần int().', 'Nếu cỡ là "L" thì cộng 6000 vào giá trước khi nhân.'],
        why: 'Cộng vào giá một ly trước khi nhân, nhờ vậy ly nào cũng được cộng thêm.',
        code: `so_ly = int(input())
gia = int(input())
co = input()
if co == "L":
    gia += 6000
tong = so_ly * gia
print("Tổng:", tong)`,
        tests: [
          { in: '3\n25000\nL', out: 'Tổng: 93000' },
          { in: '3\n25000\nM', out: 'Tổng: 75000' },
          { in: '1\n30000\nL', out: 'Tổng: 36000', hint: 'Cỡ L cộng thêm 6000 cho từng ly.' },
          { in: '10\n20000\nL', out: 'Tổng: 260000', hint: 'Mua 10 ly cỡ L thì cộng thêm mấy lần 6000?' },
        ],
      },
      {
        title: 'Giảm giá',
        task: 'Tổng tiền từ 200000 đồng trở lên thì được giảm 10%. In ba dòng: tổng, số tiền giảm (không được giảm thì ghi 0) và số tiền phải trả.',
        hints: ['Cho giam = 0 trước, đủ điều kiện thì tính lại.', '10% của tong là tong // 10.'],
        why: 'Gán sẵn giam = 0 nên khi không được giảm, hai dòng in phía dưới vẫn chạy đúng.',
        code: `so_ly = int(input())
gia = int(input())
co = input()
if co == "L":
    gia += 6000
tong = so_ly * gia
giam = 0
if tong >= 200000:
    giam = tong // 10
print("Tổng:", tong)
print("Giảm:", giam)
print("Phải trả:", tong - giam)`,
        tests: [
          { in: '10\n25000\nM', out: 'Tổng: 250000\nGiảm: 25000\nPhải trả: 225000' },
          { in: '3\n25000\nM', out: 'Tổng: 75000\nGiảm: 0\nPhải trả: 75000' },
          { in: '8\n25000\nM', out: 'Tổng: 200000\nGiảm: 20000\nPhải trả: 180000', hint: 'Vừa đúng 200000 đồng cũng được giảm.' },
          { in: '7\n28500\nM', out: 'Tổng: 199500\nGiảm: 0\nPhải trả: 199500', hint: 'Gần tới 200000 đồng thì vẫn chưa được giảm.' },
          { in: '7\n25000\nL', out: 'Tổng: 217000\nGiảm: 21700\nPhải trả: 195300', hint: 'Xét giảm giá sau khi đã cộng tiền cỡ L.' },
        ],
      },
      {
        title: 'Thối tiền',
        task: 'Đọc thêm số tiền khách đưa ở dòng thứ tư. Đủ thì in thêm dòng "Thối lại", chưa đủ thì in thêm dòng "Còn thiếu", kèm số tiền.',
        hints: ['So sánh tiền khách đưa với số tiền phải trả.', 'Lấy số lớn trừ số nhỏ để không in ra số âm.'],
        why: 'Hai trường hợp ngược nhau nên dùng if và else, mỗi bên lấy số lớn trừ số nhỏ.',
        code: `so_ly = int(input())
gia = int(input())
co = input()
khach_dua = int(input())
if co == "L":
    gia += 6000
tong = so_ly * gia
giam = 0
if tong >= 200000:
    giam = tong // 10
phai_tra = tong - giam
print("Tổng:", tong)
print("Giảm:", giam)
print("Phải trả:", phai_tra)
if khach_dua >= phai_tra:
    print("Thối lại:", khach_dua - phai_tra)
else:
    print("Còn thiếu:", phai_tra - khach_dua)`,
        tests: [
          { in: '3\n25000\nM\n100000', out: 'Tổng: 75000\nGiảm: 0\nPhải trả: 75000\nThối lại: 25000' },
          { in: '10\n25000\nM\n200000', out: 'Tổng: 250000\nGiảm: 25000\nPhải trả: 225000\nCòn thiếu: 25000' },
          { in: '2\n20000\nL\n52000', out: 'Tổng: 52000\nGiảm: 0\nPhải trả: 52000\nThối lại: 0', hint: 'Khách đưa vừa đủ thì in Thối lại: 0.' },
          { in: '8\n25000\nM\n185000', out: 'Tổng: 200000\nGiảm: 20000\nPhải trả: 180000\nThối lại: 5000', hint: 'So với số tiền sau khi giảm, không phải tổng ban đầu.' },
        ],
      },
      {
        title: 'Gõ sai cỡ ly',
        task: 'Nếu cỡ ly không phải M hay L, chỉ in dòng "Quán chỉ có cỡ M và L", không tính tiền nữa.',
        hints: ['Sai cỡ nghĩa là khác "M" và cũng khác "L".', 'Đưa cả phần tính tiền vào nhánh else, nhớ thụt lề.'],
        why: 'Kiểm tra dữ liệu ngay sau khi đọc. Sai thì báo và dừng ở đó, đúng mới tính tiếp.',
        code: `so_ly = int(input())
gia = int(input())
co = input()
khach_dua = int(input())
if co != "M" and co != "L":
    print("Quán chỉ có cỡ M và L")
else:
    if co == "L":
        gia += 6000
    tong = so_ly * gia
    giam = 0
    if tong >= 200000:
        giam = tong // 10
    phai_tra = tong - giam
    print("Tổng:", tong)
    print("Giảm:", giam)
    print("Phải trả:", phai_tra)
    if khach_dua >= phai_tra:
        print("Thối lại:", khach_dua - phai_tra)
    else:
        print("Còn thiếu:", phai_tra - khach_dua)`,
        tests: [
          { in: '10\n25000\nL\n300000', out: 'Tổng: 310000\nGiảm: 31000\nPhải trả: 279000\nThối lại: 21000' },
          { in: '2\n20000\nS\n50000', out: 'Quán chỉ có cỡ M và L' },
          { in: '1\n20000\nl\n50000', out: 'Quán chỉ có cỡ M và L', hint: 'Chữ l thường khác chữ L hoa.' },
          { in: '3\n25000\nM\n70000', out: 'Tổng: 75000\nGiảm: 0\nPhải trả: 75000\nCòn thiếu: 5000', hint: 'Cỡ M vẫn phải tính tiền như trước.' },
          { in: '16\n12500\nM\n163500', out: 'Tổng: 200000\nGiảm: 20000\nPhải trả: 180000\nCòn thiếu: 16500', hint: 'Vừa đúng 200000 đồng vẫn được giảm như trước.' },
          { in: '1\n18500\nL\n24500', out: 'Tổng: 24500\nGiảm: 0\nPhải trả: 24500\nThối lại: 0', hint: 'Khách đưa vừa đủ thì vẫn là Thối lại: 0.' },
          { in: '3\n15000\nLM\n16000', out: 'Quán chỉ có cỡ M và L', hint: 'Cỡ ly phải đúng là M hoặc L, gõ LM cũng là sai.' },
        ],
      },
    ],
    ideas: [
      'Thêm trân châu, mỗi phần 5000 đồng.',
      'Cho khách gọi nhiều loại trà trong cùng một hóa đơn.',
      'Mua 4 ly thì được tặng 1 ly.',
    ],
  },
  {
    id: 'pine-tree',
    unit: 4,
    title: 'Hàng cây thông',
    about: 'Vẽ cây thông bằng chữ với chiều cao tùy chọn: có thân, có đèn, rồi trồng cả hàng cây cạnh nhau.',
    steps: [
      {
        title: 'Các tầng lá',
        task: 'Đọc n rồi in n dòng dấu sao. Dòng đầu có 1 dấu, mỗi dòng sau nhiều hơn dòng trước 2 dấu.',
        hints: ['Cho i chạy từ 1 tới n.', 'Dòng thứ i có 2 * i - 1 dấu sao. "*" * 5 cho ra 5 dấu sao liền nhau.'],
        why: 'Số dấu sao tăng đều 2 sau mỗi dòng nên tính được ngay từ số thứ tự của dòng.',
        code: `n = int(input())
for i in range(1, n + 1):
    print("*" * (2 * i - 1))`,
        tests: [
          { in: '3', out: '*\n***\n*****' },
          { in: '1', out: '*' },
          { in: '5', out: '*\n***\n*****\n*******\n*********', hint: 'Dòng cuối của cây 5 tầng có 9 dấu sao.' },
          { in: '2', out: '*\n***', hint: 'Đếm lại số dòng: đúng bằng n.' },
        ],
      },
      {
        title: 'Đưa cây vào giữa',
        task: 'Thêm dấu cách ở đầu mỗi dòng để cây cân hai bên. Dòng cuối cùng sát lề trái.',
        hints: ['Dòng cuối không có dấu cách nào, dòng ngay trên nó có 1.', 'Dòng thứ i cần n - i dấu cách.'],
        why: 'Mỗi dòng rộng thêm 2 dấu sao thì lùi vào ít hơn 1 dấu cách, nhờ vậy các dòng thẳng tâm với nhau.',
        code: `n = int(input())
for i in range(1, n + 1):
    print(" " * (n - i) + "*" * (2 * i - 1))`,
        tests: [
          { in: '3', out: '  *\n ***\n*****' },
          { in: '1', out: '*' },
          { in: '5', out: '    *\n   ***\n  *****\n *******\n*********', hint: 'Đếm số dấu cách ở dòng đầu: cây 5 tầng cần 4 dấu cách.' },
          { in: '2', out: ' *\n***', hint: 'Dòng cuối phải sát lề trái.' },
        ],
      },
      {
        title: 'Thân cây',
        task: 'In thêm 2 dòng thân cây ngay dưới tán lá, mỗi dòng một dấu | nằm đúng giữa.',
        hints: ['Giữa cây là chỗ dấu sao của dòng đầu tiên.', 'Dấu | cần n - 1 dấu cách phía trước.'],
        why: 'Thân cây thẳng hàng với ngọn cây nên lùi vào đúng bằng dòng đầu: n - 1 dấu cách.',
        code: `n = int(input())
for i in range(1, n + 1):
    print(" " * (n - i) + "*" * (2 * i - 1))
for i in range(2):
    print(" " * (n - 1) + "|")`,
        tests: [
          { in: '3', out: '  *\n ***\n*****\n  |\n  |' },
          { in: '1', out: '*\n|\n|' },
          { in: '4', out: '   *\n  ***\n *****\n*******\n   |\n   |', hint: 'Dấu | phải thẳng hàng với ngọn cây.' },
          { in: '2', out: ' *\n***\n |\n |', hint: 'Thân cây luôn có 2 dòng, không phụ thuộc n.' },
        ],
      },
      {
        title: 'Treo đèn',
        task: 'Xen đèn vào giữa các dấu sao, mỗi đèn là một chữ o. Dòng 5 dấu sao cũ thành *o*o*.',
        hints: ['Tầng thứ i có i dấu sao và i - 1 đèn.', 'Sau dấu sao đầu tiên là "o*" lặp lại i - 1 lần.'],
        why: 'Tìm phần lặp lại: sau dấu sao đầu tiên, tầng nào cũng là "o*" lặp i - 1 lần.',
        code: `n = int(input())
for i in range(1, n + 1):
    print(" " * (n - i) + "*" + "o*" * (i - 1))
for i in range(2):
    print(" " * (n - 1) + "|")`,
        tests: [
          { in: '3', out: '  *\n *o*\n*o*o*\n  |\n  |' },
          { in: '1', out: '*\n|\n|' },
          { in: '5', out: '    *\n   *o*\n  *o*o*\n *o*o*o*\n*o*o*o*o*\n    |\n    |', hint: 'Dòng nào cũng bắt đầu và kết thúc bằng dấu sao.' },
          { in: '2', out: ' *\n*o*\n |\n |', hint: 'Ngọn cây không có đèn.' },
        ],
      },
      {
        title: 'Trồng cả hàng cây',
        task: 'Đọc thêm số cây k ở dòng thứ hai. In k cây giống nhau đứng cạnh nhau, hai cây cách nhau 1 dấu cách ở chỗ rộng nhất. Thừa dấu cách ở cuối dòng không sao.',
        hints: [
          'Mỗi dòng của cả hàng cây là dòng đó của một cây, lặp lại k lần.',
          'Muốn lặp cho thẳng hàng thì mỗi dòng của một cây phải rộng bằng nhau: thêm dấu cách ở bên phải bằng bên trái.',
        ],
        why: 'print chỉ in từ trên xuống nên phải ghép đủ k cây trong một dòng. Thêm lề phải bằng lề trái thì dòng nào cũng rộng 2n - 1, lặp lại là thẳng hàng.',
        code: `n = int(input())
k = int(input())
for i in range(1, n + 1):
    le = " " * (n - i)
    print((le + "*" + "o*" * (i - 1) + le + " ") * k)
for i in range(2):
    le = " " * (n - 1)
    print((le + "|" + le + " ") * k)`,
        tests: [
          { in: '3\n2', out: '  *     *\n *o*   *o*\n*o*o* *o*o*\n  |     |\n  |     |' },
          { in: '2\n4', out: ' *   *   *   *\n*o* *o* *o* *o*\n |   |   |   |\n |   |   |   |' },
          { in: '4\n1', out: '   *\n  *o*\n *o*o*\n*o*o*o*\n   |\n   |', hint: 'Chỉ trồng một cây thì giống hệt bước trước.' },
          { in: '1\n3', out: '* * *\n| | |\n| | |', hint: 'Cây chỉ có 1 tầng cũng phải thẳng hàng.' },
        ],
      },
    ],
    ideas: [
      'Đặt một ngôi sao trên đỉnh cây.',
      'Xếp nhiều tán lá chồng lên nhau cho cây cao hơn.',
      'Vẽ thêm mặt đất hay vài gói quà dưới gốc.',
    ],
  },
  {
    id: 'guess',
    unit: 5,
    title: 'Trò chơi đoán số',
    about: 'Máy giữ một số bí mật từ 1 đến 100, báo lớn quá hay nhỏ quá sau mỗi lần đoán. Bạn có 7 lần để tìm ra.',
    steps: [
      {
        title: 'So một lần đoán',
        task: 'Dòng đầu là số bí mật, dòng sau là số người chơi đoán. In "Lớn quá", "Nhỏ quá" hoặc "Đúng rồi".',
        hints: ['Có ba trường hợp nên dùng if, elif và else.', 'Đoán 50 mà số bí mật là 42 thì in "Lớn quá".'],
        why: 'Ba trường hợp không trùng nhau: lớn hơn, nhỏ hơn, còn lại là bằng.',
        code: `bi_mat = int(input())
doan = int(input())
if doan > bi_mat:
    print("Lớn quá")
elif doan < bi_mat:
    print("Nhỏ quá")
else:
    print("Đúng rồi")`,
        tests: [
          { in: '42\n50', out: 'Lớn quá' },
          { in: '42\n30', out: 'Nhỏ quá' },
          { in: '42\n42', out: 'Đúng rồi' },
          { in: '9\n10', out: 'Lớn quá', hint: 'Nhớ đổi sang số trước khi so sánh, vì chữ "10" lại đứng trước chữ "9".' },
          { in: '100\n99', out: 'Nhỏ quá', hint: 'Chỉ lệch 1 đơn vị vẫn là chưa đúng.' },
        ],
      },
      {
        title: 'Đoán tới khi đúng',
        task: 'Sau mỗi lần đoán sai, đọc tiếp số đoán ở dòng kế. Đoán đúng thì in "Đúng rồi" và dừng.',
        hints: ['Chưa biết đoán mấy lần thì đúng nên dùng while.', 'Cuối thân vòng lặp phải đọc số đoán mới, nếu không sẽ lặp mãi.'],
        why: 'Vòng while chạy chừng nào còn đoán sai. Đọc số mới ở cuối thân vòng lặp để điều kiện có dịp thay đổi.',
        code: `bi_mat = int(input())
doan = int(input())
while doan != bi_mat:
    if doan > bi_mat:
        print("Lớn quá")
    else:
        print("Nhỏ quá")
    doan = int(input())
print("Đúng rồi")`,
        tests: [
          { in: '42\n50\n25\n42', out: 'Lớn quá\nNhỏ quá\nĐúng rồi' },
          { in: '7\n7', out: 'Đúng rồi' },
          { in: '60\n50\n75\n62\n56\n59\n61\n60', out: 'Nhỏ quá\nLớn quá\nLớn quá\nNhỏ quá\nNhỏ quá\nLớn quá\nĐúng rồi', hint: 'Đoán nhiều lần thì lần nào cũng phải có câu trả lời.' },
          { in: '1\n2\n1', out: 'Lớn quá\nĐúng rồi', hint: 'Đoán đúng thì dừng ngay, không đọc thêm.' },
        ],
      },
      {
        title: 'Đếm số lần đoán',
        task: 'Khi đoán đúng, in kèm số lần đã đoán, ví dụ "Đúng rồi, bạn đoán 3 lần". Lần đoán đúng cũng được tính.',
        hints: ['Thêm một biến đếm.', 'Lần đoán đầu nằm ngoài vòng lặp nên biến đếm bắt đầu từ 1.'],
        why: 'Mỗi lần gọi input() để đọc số đoán thì biến đếm phải tăng 1. Lần đầu đọc trước vòng lặp nên bắt đầu từ 1.',
        code: `bi_mat = int(input())
doan = int(input())
dem = 1
while doan != bi_mat:
    if doan > bi_mat:
        print("Lớn quá")
    else:
        print("Nhỏ quá")
    doan = int(input())
    dem += 1
print("Đúng rồi, bạn đoán", dem, "lần")`,
        tests: [
          { in: '42\n50\n25\n42', out: 'Lớn quá\nNhỏ quá\nĐúng rồi, bạn đoán 3 lần' },
          { in: '7\n7', out: 'Đúng rồi, bạn đoán 1 lần' },
          { in: '10\n11\n9\n12\n8\n10', out: 'Lớn quá\nNhỏ quá\nLớn quá\nNhỏ quá\nĐúng rồi, bạn đoán 5 lần', hint: 'Đếm cả lần đoán đúng cuối cùng.' },
          { in: '100\n1\n100', out: 'Nhỏ quá\nĐúng rồi, bạn đoán 2 lần', hint: 'Mỗi lần đoán chỉ tăng biến đếm 1 đơn vị.' },
        ],
      },
      {
        title: 'Chỉ được 7 lần',
        task: 'Đoán sai 7 lần thì dừng và in "Hết lượt, số bí mật là 42" (thay 42 bằng số bí mật).',
        hints: [
          'Cho dem = 0, đọc số đoán ở đầu thân vòng lặp rồi tăng dem.',
          'Dùng thêm một biến đúng sai, ví dụ dung = False, để biết vì sao vòng lặp dừng.',
        ],
        why: 'Vòng lặp có thể dừng vì đoán đúng hoặc vì hết lượt. Biến dung cho biết là trường hợp nào để in đúng câu.',
        code: `bi_mat = int(input())
dem = 0
dung = False
while dem < 7 and not dung:
    doan = int(input())
    dem += 1
    if doan == bi_mat:
        dung = True
    elif doan > bi_mat:
        print("Lớn quá")
    else:
        print("Nhỏ quá")
if dung:
    print("Đúng rồi, bạn đoán", dem, "lần")
else:
    print("Hết lượt, số bí mật là", bi_mat)`,
        tests: [
          { in: '42\n50\n42', out: 'Lớn quá\nĐúng rồi, bạn đoán 2 lần' },
          { in: '42\n1\n2\n3\n4\n5\n6\n7', out: 'Nhỏ quá\nNhỏ quá\nNhỏ quá\nNhỏ quá\nNhỏ quá\nNhỏ quá\nNhỏ quá\nHết lượt, số bí mật là 42' },
          { in: '42\n1\n2\n3\n99\n98\n97\n42', out: 'Nhỏ quá\nNhỏ quá\nNhỏ quá\nLớn quá\nLớn quá\nLớn quá\nĐúng rồi, bạn đoán 7 lần', hint: 'Đoán đúng ở lần thứ 7 vẫn là thắng.' },
          { in: '5\n5', out: 'Đúng rồi, bạn đoán 1 lần', hint: 'Đoán đúng ngay lần đầu thì không đọc thêm số nào.' },
        ],
      },
      {
        title: 'Bỏ qua số ngoài khoảng',
        task: 'Số đoán nhỏ hơn 1 hoặc lớn hơn 100 thì in "Chỉ đoán từ 1 đến 100" và không tính là một lần đoán.',
        hints: ['Kiểm tra ngay sau khi đọc số, trước khi tăng dem.', 'continue bỏ qua phần còn lại của lần lặp này.'],
        why: 'Gặp số ngoài khoảng thì continue quay lại đầu vòng lặp trước khi tăng dem, nên không mất lượt.',
        code: `bi_mat = int(input())
dem = 0
dung = False
while dem < 7 and not dung:
    doan = int(input())
    if doan < 1 or doan > 100:
        print("Chỉ đoán từ 1 đến 100")
        continue
    dem += 1
    if doan == bi_mat:
        dung = True
    elif doan > bi_mat:
        print("Lớn quá")
    else:
        print("Nhỏ quá")
if dung:
    print("Đúng rồi, bạn đoán", dem, "lần")
else:
    print("Hết lượt, số bí mật là", bi_mat)`,
        tests: [
          { in: '42\n50\n500\n30\n0\n42', out: 'Lớn quá\nChỉ đoán từ 1 đến 100\nNhỏ quá\nChỉ đoán từ 1 đến 100\nĐúng rồi, bạn đoán 3 lần' },
          { in: '99\n100\n1\n99', out: 'Lớn quá\nNhỏ quá\nĐúng rồi, bạn đoán 3 lần' },
          { in: '42\n-5\n1\n2\n3\n101\n4\n5\n6\n7', out: 'Chỉ đoán từ 1 đến 100\nNhỏ quá\nNhỏ quá\nNhỏ quá\nChỉ đoán từ 1 đến 100\nNhỏ quá\nNhỏ quá\nNhỏ quá\nNhỏ quá\nHết lượt, số bí mật là 42', hint: 'Số ngoài khoảng không được tính vào 7 lần đoán.' },
          { in: '100\n100', out: 'Đúng rồi, bạn đoán 1 lần', hint: 'Số 100 vẫn nằm trong khoảng cho phép.' },
          { in: '1\n1', out: 'Đúng rồi, bạn đoán 1 lần', hint: 'Số 1 vẫn nằm trong khoảng cho phép.' },
        ],
      },
    ],
    ideas: [
      'Để máy tự nghĩ số: thay dòng đầu bằng random.randint(1, 100), học ở Unit 9.',
      'Đổi vai: bạn nghĩ số, máy đoán. Máy luôn đoán số ở giữa thì 7 lần là đủ.',
      'Chơi xong thì hỏi người chơi có muốn chơi tiếp không.',
    ],
  },
  {
    id: 'gradebook',
    unit: 6,
    title: 'Sổ điểm của lớp',
    about: 'Nhập điểm cả lớp trên một dòng, chương trình tính trung bình, vẽ biểu đồ xếp loại và chỉ ra bạn nào cần giúp.',
    steps: [
      {
        title: 'Điểm trung bình',
        task: 'Đọc một dòng các điểm (số nguyên từ 0 đến 10). In số bài và điểm trung bình làm tròn tới 1 chữ số sau dấu phẩy.',
        hints: ['Đọc cả dòng vào danh sách: list(map(int, input().split())).', 'Trung bình là sum(diem) / len(diem), làm tròn bằng round(..., 1).'],
        why: 'sum() và len() cho ngay tổng điểm và số bài, không cần vòng lặp.',
        code: `diem = list(map(int, input().split()))
print("Số bài:", len(diem))
print("Trung bình:", round(sum(diem) / len(diem), 1))`,
        tests: [
          { in: '8 5 9 7 7', out: 'Số bài: 5\nTrung bình: 7.2' },
          { in: '10', out: 'Số bài: 1\nTrung bình: 10.0' },
          { in: '3 4 4', out: 'Số bài: 3\nTrung bình: 3.7', hint: 'Trung bình lẻ thì làm tròn tới 1 chữ số sau dấu phẩy.' },
          { in: '0 0', out: 'Số bài: 2\nTrung bình: 0.0', hint: 'Điểm 0 vẫn là một bài.' },
        ],
      },
      {
        title: 'Cao nhất và thấp nhất',
        task: 'In thêm hai dòng: điểm cao nhất và điểm thấp nhất.',
        hints: ['Dùng max() và min() với danh sách điểm.'],
        why: 'max() và min() tự duyệt cả danh sách giúp bạn.',
        code: `diem = list(map(int, input().split()))
print("Số bài:", len(diem))
print("Trung bình:", round(sum(diem) / len(diem), 1))
print("Cao nhất:", max(diem))
print("Thấp nhất:", min(diem))`,
        tests: [
          { in: '8 5 9 7 7', out: 'Số bài: 5\nTrung bình: 7.2\nCao nhất: 9\nThấp nhất: 5' },
          { in: '6', out: 'Số bài: 1\nTrung bình: 6.0\nCao nhất: 6\nThấp nhất: 6' },
          { in: '10 0 10', out: 'Số bài: 3\nTrung bình: 6.7\nCao nhất: 10\nThấp nhất: 0', hint: 'Điểm thấp nhất có thể là 0.' },
          { in: '9 10 8', out: 'Số bài: 3\nTrung bình: 9.0\nCao nhất: 10\nThấp nhất: 8', hint: 'So sánh theo số, không phải theo chữ: 10 lớn hơn 9.' },
        ],
      },
      {
        title: 'Đếm từng loại',
        task: 'In thêm bốn dòng đếm số bài mỗi loại. Giỏi: từ 8 điểm. Khá: 7 điểm. Đạt: 5 hoặc 6 điểm. Chưa đạt: dưới 5.',
        hints: ['Mỗi loại một biến đếm, tất cả bắt đầu từ 0.', 'Duyệt từng điểm, xét từ loại cao xuống thấp bằng if, elif, else.'],
        why: 'Xét từ loại cao xuống nên nhánh sau không phải kiểm tra lại cận trên: đã qua được nhánh trước thì chắc chắn nhỏ hơn.',
        code: `diem = list(map(int, input().split()))
print("Số bài:", len(diem))
print("Trung bình:", round(sum(diem) / len(diem), 1))
print("Cao nhất:", max(diem))
print("Thấp nhất:", min(diem))
gioi = 0
kha = 0
dat = 0
chua_dat = 0
for d in diem:
    if d >= 8:
        gioi += 1
    elif d >= 7:
        kha += 1
    elif d >= 5:
        dat += 1
    else:
        chua_dat += 1
print("Giỏi:", gioi)
print("Khá:", kha)
print("Đạt:", dat)
print("Chưa đạt:", chua_dat)`,
        tests: [
          { in: '8 5 9 7 3', out: 'Số bài: 5\nTrung bình: 6.4\nCao nhất: 9\nThấp nhất: 3\nGiỏi: 2\nKhá: 1\nĐạt: 1\nChưa đạt: 1' },
          { in: '10 10', out: 'Số bài: 2\nTrung bình: 10.0\nCao nhất: 10\nThấp nhất: 10\nGiỏi: 2\nKhá: 0\nĐạt: 0\nChưa đạt: 0' },
          { in: '4 5 6 7 8', out: 'Số bài: 5\nTrung bình: 6.0\nCao nhất: 8\nThấp nhất: 4\nGiỏi: 1\nKhá: 1\nĐạt: 2\nChưa đạt: 1', hint: 'Kiểm tra các điểm nằm ngay ranh giới: 4, 5, 6, 7 và 8.' },
          { in: '0 1 4 4 4', out: 'Số bài: 5\nTrung bình: 2.6\nCao nhất: 4\nThấp nhất: 0\nGiỏi: 0\nKhá: 0\nĐạt: 0\nChưa đạt: 5', hint: 'Cả lớp cùng một loại thì các loại khác là 0.' },
          { in: '9 8 9', out: 'Số bài: 3\nTrung bình: 8.7\nCao nhất: 9\nThấp nhất: 8\nGiỏi: 3\nKhá: 0\nĐạt: 0\nChưa đạt: 0', hint: 'Điểm trung bình vẫn phải làm tròn tới 1 chữ số.' },
        ],
      },
      {
        title: 'Vẽ biểu đồ',
        task: 'Thay số đếm của mỗi loại bằng từng ấy dấu #. Loại không có bài nào thì chỉ in tên loại và dấu hai chấm.',
        hints: ['"#" * 3 cho ra ###.', '"#" * 0 cho ra xâu rỗng nên không cần xét riêng loại có 0 bài.'],
        why: 'Nhân xâu với số đếm là ra thanh biểu đồ, kể cả khi số đếm bằng 0.',
        code: `diem = list(map(int, input().split()))
print("Số bài:", len(diem))
print("Trung bình:", round(sum(diem) / len(diem), 1))
print("Cao nhất:", max(diem))
print("Thấp nhất:", min(diem))
gioi = 0
kha = 0
dat = 0
chua_dat = 0
for d in diem:
    if d >= 8:
        gioi += 1
    elif d >= 7:
        kha += 1
    elif d >= 5:
        dat += 1
    else:
        chua_dat += 1
print("Giỏi:", "#" * gioi)
print("Khá:", "#" * kha)
print("Đạt:", "#" * dat)
print("Chưa đạt:", "#" * chua_dat)`,
        tests: [
          { in: '8 5 9 7 3 6 6', out: 'Số bài: 7\nTrung bình: 6.3\nCao nhất: 9\nThấp nhất: 3\nGiỏi: ##\nKhá: #\nĐạt: ###\nChưa đạt: #' },
          { in: '9 8 10', out: 'Số bài: 3\nTrung bình: 9.0\nCao nhất: 10\nThấp nhất: 8\nGiỏi: ###\nKhá:\nĐạt:\nChưa đạt:' },
          { in: '7 7 7 4 4 5', out: 'Số bài: 6\nTrung bình: 5.7\nCao nhất: 7\nThấp nhất: 4\nGiỏi:\nKhá: ###\nĐạt: #\nChưa đạt: ##', hint: 'Mỗi loại có số dấu # khác nhau, đừng dùng nhầm biến đếm.' },
          { in: '6', out: 'Số bài: 1\nTrung bình: 6.0\nCao nhất: 6\nThấp nhất: 6\nGiỏi:\nKhá:\nĐạt: #\nChưa đạt:', hint: 'Thử với lớp chỉ có một bài.' },
        ],
      },
      {
        title: 'Bạn nào cần giúp',
        task: 'Các điểm được nhập theo số thứ tự của lớp, bắt đầu từ 1. In thêm một dòng "Cần giúp bạn số ..." cho từng bạn dưới 5 điểm. Không có ai thì in "Không bạn nào dưới 5".',
        hints: ['Cần biết vị trí nên duyệt bằng range(len(diem)).', 'Vị trí trong danh sách bắt đầu từ 0, số thứ tự bắt đầu từ 1 nên phải cộng 1.', 'Muốn biết có ai hay không, xem lại biến chua_dat.'],
        why: 'Duyệt theo vị trí vì cần cả điểm lẫn số thứ tự. Số bạn dưới 5 đã đếm ở trên nên dùng lại, không phải đếm lần nữa.',
        code: `diem = list(map(int, input().split()))
print("Số bài:", len(diem))
print("Trung bình:", round(sum(diem) / len(diem), 1))
print("Cao nhất:", max(diem))
print("Thấp nhất:", min(diem))
gioi = 0
kha = 0
dat = 0
chua_dat = 0
for d in diem:
    if d >= 8:
        gioi += 1
    elif d >= 7:
        kha += 1
    elif d >= 5:
        dat += 1
    else:
        chua_dat += 1
print("Giỏi:", "#" * gioi)
print("Khá:", "#" * kha)
print("Đạt:", "#" * dat)
print("Chưa đạt:", "#" * chua_dat)
for i in range(len(diem)):
    if diem[i] < 5:
        print("Cần giúp bạn số", i + 1)
if chua_dat == 0:
    print("Không bạn nào dưới 5")`,
        tests: [
          { in: '8 4 9 7 3', out: 'Số bài: 5\nTrung bình: 6.2\nCao nhất: 9\nThấp nhất: 3\nGiỏi: ##\nKhá: #\nĐạt:\nChưa đạt: ##\nCần giúp bạn số 2\nCần giúp bạn số 5' },
          { in: '5 6', out: 'Số bài: 2\nTrung bình: 5.5\nCao nhất: 6\nThấp nhất: 5\nGiỏi:\nKhá:\nĐạt: ##\nChưa đạt:\nKhông bạn nào dưới 5' },
          { in: '4 10 4', out: 'Số bài: 3\nTrung bình: 6.0\nCao nhất: 10\nThấp nhất: 4\nGiỏi: #\nKhá:\nĐạt:\nChưa đạt: ##\nCần giúp bạn số 1\nCần giúp bạn số 3', hint: 'Bạn đầu tiên có số thứ tự 1. Hai bạn cùng điểm thì in cả hai.' },
          { in: '9', out: 'Số bài: 1\nTrung bình: 9.0\nCao nhất: 9\nThấp nhất: 9\nGiỏi: #\nKhá:\nĐạt:\nChưa đạt:\nKhông bạn nào dưới 5', hint: 'Câu "Không bạn nào dưới 5" chỉ in một lần, sau vòng lặp.' },
          { in: '2 6 3', out: 'Số bài: 3\nTrung bình: 3.7\nCao nhất: 6\nThấp nhất: 2\nGiỏi:\nKhá:\nĐạt: #\nChưa đạt: ##\nCần giúp bạn số 1\nCần giúp bạn số 3', hint: 'Các phần của bước trước vẫn phải in đúng.' },
        ],
      },
    ],
    ideas: [
      'Đọc thêm tên từng bạn, in tên thay cho số thứ tự (dùng split() ở Unit 7).',
      'Tính trung bình có hệ số: bài thi nhân 2.',
      'Hỏi một mức điểm rồi đếm xem bao nhiêu bạn đạt từ mức đó.',
    ],
  },
];
