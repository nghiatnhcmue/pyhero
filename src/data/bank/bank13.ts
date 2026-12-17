import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank13: Exercise[] = [
  ...level<Exercise>(1, [
    out('b13-01', 'Hai cách sắp xếp', 'sorted() có làm thay đổi danh sách a không? Kết quả là gì?', 'a = [3, 1, 2]\nb = sorted(a)\nprint(a, b)', ['[3, 1, 2] [1, 2, 3]', '[1, 2, 3] [1, 2, 3]', '[3, 1, 2] [3, 2, 1]', '[1, 2, 3] [3, 1, 2]'], 'sorted() trả về danh sách mới, a giữ nguyên.'),
    quiz('b13-02', 'Tìm kiếm tuần tự', 'Danh sách chưa sắp xếp có 100 số. Tìm tuần tự một số không có trong danh sách cần bao nhiêu lần so sánh?', ['100', '50', '7', '1'], 'Phải so với tất cả 100 số mới chắc chắn là không có.'),
    fill('b13-03', 'Sắp xếp giảm dần', 'Điền tham số để in [9, 5, 2]:', 'a = [5, 9, 2]\na.sort({{0}}=True)\nprint(a)', ['reverse', 'down', 'key', 'desc'], 'reverse=True sắp xếp từ lớn đến nhỏ.'),
    tokens('b13-04', 'Điều kiện của tìm nhị phân', 'Tìm nhị phân cần danh sách đã sắp xếp. Ghép lệnh sắp xếp tại chỗ danh sách a:', ['a', '.', 'sort', '(', ')'], ['sorted', '=', 'a'], 'sort() sửa ngay trên danh sách và không trả về gì.'),
    prog('b13-05', 'Tìm kiếm tuần tự', 'Vị trí đầu tiên', 'Viết hàm vi_tri(a, x) trả về chỉ số đầu tiên (từ 0) mà a có giá trị bằng x, hoặc -1 nếu không có. Dùng vòng lặp, không dùng index().', 'Gặp giá trị cần tìm thì return ngay, duyệt hết mới trả về -1.', {
      fn: [['vi_tri([4, 7, 9], 7)', '1'], ['vi_tri([4, 7, 9], 5)', '-1'], ['vi_tri([3, 3, 3], 3)', '0', 'Nhiều số giống nhau, lấy số đầu tiên.'], ['vi_tri([], 1)', '-1', 'Danh sách rỗng.']],
      sol: 'def vi_tri(a, x):\n    for i in range(len(a)):\n        if a[i] == x:\n            return i\n    return -1',
      hints: ['Duyệt theo chỉ số: for i in range(len(a)).', 'return -1 đặt sau vòng lặp.'],
    }),
    prog('b13-06', 'Sắp xếp dãy số', 'Xếp hàng theo chiều cao', 'Đọc một dòng chiều cao của các bạn (số nguyên). In các chiều cao theo thứ tự tăng dần trên dòng đầu và giảm dần trên dòng sau.', 'Sắp xếp một lần, dòng thứ hai dùng reverse=True hoặc lát cắt [::-1].', {
      io: [['160 155 170', '155 160 170\n170 160 155'], ['150', '150\n150'], ['9 10 8 10', '8 9 10 10\n10 10 9 8', 'Có hai bạn cao bằng nhau.']],
      sol: 'a = sorted(map(int, input().split()))\nprint(*a)\nprint(*a[::-1])',
      hints: ['Đổi sang số nguyên trước khi sắp xếp, nếu không "10" sẽ đứng trước "9".', 'a[::-1] là danh sách đảo ngược.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b13-07', 'Chọn phần tử làm tiêu chí', 'key cho biết so sánh theo phần nào. Kết quả là gì?', 'ds = [("An", 7), ("Bi", 9), ("Cô", 8)]\nds.sort(key=lambda x: -x[1])\nprint(ds[0][0], ds[2][0])', ['Bi An', 'An Cô', 'Cô An', 'Bi Cô'], 'Sắp theo điểm giảm dần: Bi 9, Cô 8, An 7.'),
    out('b13-08', 'Sắp xếp số đang ở dạng xâu', 'Các phần tử là xâu, không phải số. Kết quả là gì?', 'a = ["10", "9", "2"]\nprint(sorted(a), sorted(a, key=int))', ["['10', '2', '9'] ['2', '9', '10']", "['2', '9', '10'] ['2', '9', '10']", "['10', '2', '9'] [2, 9, 10]", "['9', '2', '10'] ['10', '9', '2']"], 'Xâu được so từng ký tự nên "10" đứng đầu. key=int so theo giá trị số, nhưng phần tử vẫn là xâu.'),
    bug('b13-09', 'Gán kết quả của sort()', 'Chương trình in ra None. Cần in [1, 2, 3], sửa dòng 2:', 'a = [3, 1, 2]\nb = a.sort()\nprint(b)', 2, ['Không có thông báo lỗi, nhưng in ra None thay vì [1, 2, 3]', 'sort() sửa trực tiếp a và trả về None.'], ['b = sorted(a)', 'b = sort(a)', 'b = a.sorted()', 'b = a[:]'], '[1, 2, 3]', 'Cần danh sách mới thì dùng sorted().'),
    fill('b13-10', 'Biên của tìm nhị phân', 'Số ở giữa nhỏ hơn x. Điền để tiếp tục tìm ở nửa bên phải:', 'a = [2, 5, 8, 11, 14]\nx = 11\ntrai, phai = 0, 4\nwhile trai < phai:\n    giua = (trai + phai) // 2\n    if a[giua] < x:\n        trai = {{0}}\n    else:\n        phai = giua\nprint(trai)', ['giua + 1', 'giua', 'giua - 1', 'phai'], 'a[giua] đã nhỏ hơn x nên loại luôn vị trí giua. Để trai = giua thì vòng lặp có thể chạy mãi.'),
    quiz('b13-11', 'Số bước của tìm nhị phân', 'Danh sách đã sắp xếp có 1000000 số. Tìm nhị phân cần khoảng bao nhiêu bước?', ['20', '1000', '500000', '1000000'], 'Mỗi bước loại đi một nửa. 2 mũ 20 lớn hơn 1000000 một chút nên khoảng 20 bước là đủ.'),
    prog('b13-12', 'Sắp xếp theo tiêu chí', 'Từ ngắn đứng trước', 'Đọc một dòng gồm nhiều từ. In các từ theo độ dài tăng dần, các từ dài bằng nhau giữ nguyên thứ tự ban đầu.', 'sorted() giữ nguyên thứ tự cũ của các phần tử có tiêu chí bằng nhau.', {
      io: [['ba con voi to lớn', 'ba to con voi lớn'], ['một', 'một'], ['dd c bb a', 'c a dd bb', 'Các từ dài bằng nhau giữ thứ tự cũ.']],
      sol: 'ds = input().split()\nprint(*sorted(ds, key=len))',
      hints: ['key=len dùng độ dài làm tiêu chí so sánh.', 'Không cần thêm tiêu chí thứ hai.'],
    }),
    prog('b13-13', 'Sắp xếp dãy số', 'Trung vị', 'Viết hàm trung_vi(a) trả về trung vị của danh sách số a khác rỗng: số đứng giữa khi sắp xếp, hoặc trung bình cộng hai số đứng giữa nếu số phần tử chẵn. Không sửa danh sách a.', 'Sắp xếp bản sao rồi lấy phần tử ở giữa.', {
      fn: [['trung_vi([5, 1, 3])', '3'], ['trung_vi([4, 1, 3, 2])', '2.5'], ['trung_vi([7])', '7', 'Chỉ có một số.'], ['trung_vi([1, 1, 1, 9])', '1.0', 'Số rất lớn không ảnh hưởng trung vị.']],
      sol: 'def trung_vi(a):\n    b = sorted(a)\n    n = len(b)\n    if n % 2 == 1:\n        return b[n // 2]\n    return (b[n // 2 - 1] + b[n // 2]) / 2',
      hints: ['Với n lẻ, chỉ số ở giữa là n // 2.', 'Với n chẵn, hai số ở giữa có chỉ số n // 2 - 1 và n // 2.'],
    }),
    prog('b13-14', 'Một lượt nổi bọt', 'Đếm số lần đổi chỗ', 'Viết hàm dem_doi(a) sắp xếp nổi bọt một bản sao của a và trả về tổng số lần đổi chỗ hai số kề nhau. Mỗi lần gặp a[j] > a[j + 1] thì đổi chỗ.', 'Số lần đổi chỗ của nổi bọt đúng bằng số cặp đứng sai thứ tự.', {
      fn: [['dem_doi([3, 2, 1])', '3'], ['dem_doi([1, 2, 3])', '0'], ['dem_doi([2, 2, 1])', '2', 'Hai số bằng nhau không đổi chỗ.'], ['dem_doi([5, 1, 4, 2, 8])', '4', 'Dãy lộn xộn.']],
      sol: 'def dem_doi(a):\n    b = a[:]\n    dem = 0\n    for i in range(len(b) - 1):\n        for j in range(len(b) - 1 - i):\n            if b[j] > b[j + 1]:\n                b[j], b[j + 1] = b[j + 1], b[j]\n                dem += 1\n    return dem',
      hints: ['Hai vòng lặp lồng nhau, vòng trong so sánh hai số kề nhau.', 'Tăng biến đếm mỗi khi đổi chỗ.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b13-15', 'Sắp theo hai tiêu chí', 'Khóa là một bộ hai giá trị. Kết quả là gì?', 'ds = [("An", 8), ("Chi", 9), ("Bo", 9)]\nds.sort(key=lambda x: (-x[1], x[0]))\nprint([t for t, d in ds])', ["['Bo', 'Chi', 'An']", "['Chi', 'Bo', 'An']", "['An', 'Bo', 'Chi']", "['An', 'Chi', 'Bo']"], 'Điểm giảm dần trước, hai bạn cùng 9 điểm thì xếp theo tên.'),
    bug('b13-16', 'Biên không thu hẹp', 'Vòng lặp tìm nhị phân chạy mãi. Sửa dòng 6:', 'a, x = [1, 3, 5, 7], 7\ntrai, phai = 0, 3\nwhile trai < phai:\n    giua = (trai + phai) // 2\n    if a[giua] < x:\n        trai = giua\n    else:\n        phai = giua\nprint(trai)', 6, ['TimeoutError', 'Khi trai = 2 và phai = 3 thì giua = 2, trai không thay đổi nữa.'], ['        trai = giua + 1', '        trai = giua - 1', '        trai = phai - 1', '        giua = trai + 1'], '3', 'Vị trí giữa đã bị loại nên phải bỏ nó ra khỏi khoảng tìm kiếm.'),
    order('b13-17', 'Sắp xếp chọn', 'Đề cho sẵn a = [3, 2, 1, 5]. Sắp xếp để đưa số nhỏ nhất về đầu danh sách:', 'nho = 0\nfor i in range(1, len(a)):\n    if a[i] < a[nho]:\n        nho = i\na[0], a[nho] = a[nho], a[0]\nprint(a)', '[1, 2, 3, 5]', 'Tìm vị trí số nhỏ nhất trước, duyệt hết mới đổi chỗ một lần.', { verify: { before: 'a = [3, 2, 1, 5]' } }),
    quiz('b13-18', 'Sắp xếp để giảm thao tác', 'Cần trả lời 100000 câu hỏi "có bao nhiêu số nhỏ hơn x" trên dãy 100000 số. Cách nào đủ nhanh?', ['Sắp xếp một lần rồi tìm nhị phân cho mỗi câu hỏi', 'Duyệt lại cả dãy cho mỗi câu hỏi', 'Sắp xếp lại dãy ở mỗi câu hỏi', 'Dùng a.count(x) cho mỗi câu hỏi'], 'Sắp xếp một lần rồi mỗi câu hỏi chỉ cần khoảng 17 bước.'),
    prog('b13-19', 'Sắp xếp theo tiêu chí', 'Bảng xếp hạng bóng đá', 'Dòng đầu là số đội n. Mỗi dòng sau gồm tên đội, điểm, hiệu số bàn thắng. In tên các đội theo thứ hạng: điểm cao xếp trước, bằng điểm thì hiệu số cao hơn xếp trước, vẫn bằng thì theo tên tăng dần. Mỗi đội một dòng.', 'Khóa sắp xếp là bộ (-điểm, -hiệu số, tên).', {
      io: [['3\nSao 7 2\nGió 9 1\nNúi 7 5', 'Gió\nNúi\nSao'], ['1\nA 0 0', 'A'], ['4\nD 3 -1\nC 3 -1\nB 3 0\nA 1 9', 'B\nC\nD\nA', 'Có đội bằng cả điểm lẫn hiệu số.']],
      sol: 'n = int(input())\nds = []\nfor i in range(n):\n    ten, diem, hieu = input().split()\n    ds.append((-int(diem), -int(hieu), ten))\nfor diem, hieu, ten in sorted(ds):\n    print(ten)',
      hints: ['Đổi điểm và hiệu số sang số nguyên.', 'Dùng dấu trừ trước giá trị cần sắp giảm dần.'],
    }),
    prog('b13-20', 'Tìm nhị phân', 'Số đầu tiên không nhỏ hơn x', 'Viết hàm vi_tri_dau(a, x) với a đã sắp tăng dần. Trả về chỉ số nhỏ nhất i sao cho a[i] >= x, hoặc len(a) nếu không có. Không dùng thư viện bisect, danh sách có thể dài 100000 số và hàm được gọi nhiều lần.', 'Giữ khoảng [trai, phai] chắc chắn chứa đáp án và chia đôi cho đến khi còn một vị trí.', {
      fn: [['vi_tri_dau([1, 3, 3, 8], 3)', '1'], ['vi_tri_dau([1, 3, 3, 8], 9)', '4'], ['vi_tri_dau([], 5)', '0', 'Danh sách rỗng.'], ['vi_tri_dau([2, 4, 6], 5)', '2', 'x không có trong danh sách.'], ['vi_tri_dau([2, 4, 6], 1)', '0', 'x nhỏ hơn mọi số.']],
      large: [['sum(vi_tri_dau(A, x) for A in [list(range(0, 200000, 2))] for x in range(0, 200000, 50))', '199950000', 'Gọi 4000 lần trên danh sách dài.']],
      sol: 'def vi_tri_dau(a, x):\n    trai, phai = 0, len(a)\n    while trai < phai:\n        giua = (trai + phai) // 2\n        if a[giua] < x:\n            trai = giua + 1\n        else:\n            phai = giua\n    return trai',
      hints: ['Đáp án nằm từ 0 đến len(a), nên khởi tạo phai = len(a).', 'Nếu a[giua] < x thì đáp án ở bên phải giua, ngược lại giua vẫn có thể là đáp án.'],
    }),
    prog('b13-21', 'Sắp xếp để giảm thao tác', 'Phát quà đủ dùng', 'Có danh sách số kẹo từng em nhỏ muốn và danh sách số kẹo trong từng gói. Mỗi em nhận nhiều nhất một gói, và hài lòng khi gói có số kẹo không ít hơn số em muốn. Viết hàm hai_long(muon, goi) trả về số em hài lòng nhiều nhất.', 'Sắp xếp cả hai danh sách. Dùng gói nhỏ nhất đủ cho em muốn ít nhất còn lại.', {
      fn: [['hai_long([1, 2, 3], [1, 1])', '1'], ['hai_long([1, 2], [1, 2, 3])', '2'], ['hai_long([], [5])', '0', 'Không có em nào.'], ['hai_long([10, 9, 8], [5, 6, 7])', '0', 'Mọi gói đều quá ít.'], ['hai_long([3, 3, 5], [5, 3, 4, 1])', '3', 'Danh sách chưa sắp xếp.']],
      sol: 'def hai_long(muon, goi):\n    muon = sorted(muon)\n    i = 0\n    for g in sorted(goi):\n        if i < len(muon) and g >= muon[i]:\n            i += 1\n    return i',
      hints: ['Duyệt các gói từ nhỏ đến lớn, giữ chỉ số i của em đang chờ.', 'Gói không đủ cho em đang chờ thì cũng không đủ cho các em sau, bỏ qua gói đó.'],
    }),
    prog('b13-22', 'Chia đôi để tìm số nhỏ nhất', 'Phần tử nhỏ nhất của dãy xoay', 'Một danh sách gồm các số khác nhau đã sắp tăng dần, sau đó bị xoay: một đoạn đầu được chuyển về cuối, ví dụ [4, 5, 1, 2, 3]. Viết hàm nho_nhat(a) trả về số nhỏ nhất bằng cách chia đôi, không dùng min() hay sắp xếp.', 'So sánh số ở giữa với số cuối: lớn hơn thì số nhỏ nhất nằm bên phải, nếu không thì nằm từ giữa trở về trái.', {
      fn: [['nho_nhat([4, 5, 1, 2, 3])', '1'], ['nho_nhat([1, 2, 3])', '1'], ['nho_nhat([2, 1])', '1', 'Chỉ có hai số.'], ['nho_nhat([9])', '9', 'Chỉ có một số.'], ['nho_nhat([2, 3, 4, 5, 1])', '1', 'Số nhỏ nhất ở cuối.']],
      sol: 'def nho_nhat(a):\n    trai, phai = 0, len(a) - 1\n    while trai < phai:\n        giua = (trai + phai) // 2\n        if a[giua] > a[phai]:\n            trai = giua + 1\n        else:\n            phai = giua\n    return a[trai]',
      hints: ['Vẽ các số thành cột: dãy gồm hai đoạn tăng, đoạn sau thấp hơn đoạn trước.', 'a[giua] > a[phai] nghĩa là giua còn ở đoạn cao, số nhỏ nhất ở bên phải nó.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b13-23', 'Đếm số thao tác', 'Biến dem đếm số lần so sánh của vòng lặp trong. Kết quả là gì?', 'a = [1, 2, 3, 4, 5]\ndem = 0\nfor i in range(4):\n    doi = False\n    for j in range(4 - i):\n        dem += 1\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]\n            doi = True\n    if not doi:\n        break\nprint(dem)', ['4', '10', '16', '5'], 'Dãy đã sắp xếp nên lượt đầu không đổi chỗ lần nào, vòng lặp dừng sau 4 lần so sánh.'),
    prog('b13-24', 'Tìm nhị phân trên đáp án', 'Tốc độ đọc sách', 'Có nhiều chương sách, chương i dài a[i] trang. Mỗi ngày bạn chọn một chương và đọc tối đa k trang của chương đó, đọc xong chương thì nghỉ, không đọc chương khác trong ngày. Viết hàm toc_do(a, h) trả về k nhỏ nhất để đọc hết mọi chương trong h ngày (h không nhỏ hơn số chương). Có thể có 10000 chương, mỗi chương tới 10 mũ 9 trang.', 'k càng lớn thì số ngày càng ít, nên tìm nhị phân trên k. Với mỗi k, số ngày là tổng các phép chia làm tròn lên.', {
      fn: [['toc_do([3, 6, 7, 11], 8)', '4'], ['toc_do([5], 1)', '5'], ['toc_do([30, 11, 23, 4, 20], 5)', '30', 'Số ngày đúng bằng số chương.'], ['toc_do([1, 1, 1], 100)', '1', 'Dư rất nhiều ngày.']],
      large: [['toc_do([10 ** 9 - i for i in range(5000)], 12345)', '499998828', 'Nhiều chương rất dài.']],
      sol: 'def toc_do(a, h):\n    trai, phai = 1, max(a)\n    while trai < phai:\n        k = (trai + phai) // 2\n        ngay = sum((x + k - 1) // k for x in a)\n        if ngay <= h:\n            phai = k\n        else:\n            trai = k + 1\n    return trai',
      hints: ['Với một k cho trước, tính được ngay số ngày cần: cộng (x + k - 1) // k của từng chương.', 'Nếu k đủ nhanh thì mọi số lớn hơn k cũng đủ nhanh. Chia đôi khoảng từ 1 đến max(a).'],
    }),
    prog('b13-25', 'Sắp xếp và tổng dồn', 'Phục vụ ai trước', 'Có n khách, khách i cần t[i] phút. Chỉ có một quầy, phục vụ lần lượt. Thời gian chờ của một khách là tổng thời gian phục vụ những người trước đó. Viết hàm cho_it_nhat(t) trả về tổng thời gian chờ nhỏ nhất khi được chọn thứ tự phục vụ.', 'Phục vụ người nhanh trước, vì thời gian của người đứng đầu được cộng vào mọi người phía sau.', {
      fn: [['cho_it_nhat([3, 1, 2])', '4'], ['cho_it_nhat([5])', '0'], ['cho_it_nhat([])', '0', 'Không có khách.'], ['cho_it_nhat([4, 4, 4])', '12', 'Mọi khách như nhau.']],
      large: [['cho_it_nhat([i * 7919 % 10007 for i in range(100000)])', '16675751621247', 'Rất nhiều khách.']],
      sol: 'def cho_it_nhat(t):\n    tong = 0\n    da_qua = 0\n    for x in sorted(t):\n        tong += da_qua\n        da_qua += x\n    return tong',
      hints: ['Thử mọi thứ tự với ba khách 1, 2, 3 phút để thấy quy luật.', 'Giữ tổng thời gian đã phục vụ. Trước khi phục vụ mỗi người, cộng tổng đó vào kết quả.'],
    }),
    prog('b13-26', 'Sắp xếp rồi dùng hai con trỏ', 'Ba số có tổng gần s nhất', 'Viết hàm gan_nhat(a, s) trả về tổng của ba phần tử (ở ba vị trí khác nhau) gần s nhất. Nếu có hai tổng cách s bằng nhau thì trả về tổng nhỏ hơn. Danh sách có từ 3 đến 400 số.', 'Cố định số nhỏ nhất, hai số còn lại tìm bằng hai con trỏ đi từ hai đầu của phần đã sắp xếp.', {
      fn: [['gan_nhat([-1, 2, 1, -4], 1)', '2'], ['gan_nhat([1, 1, 1], 10)', '3'], ['gan_nhat([0, 0, 1, 3], 2)', '1', 'Hai tổng cách s bằng nhau.'], ['gan_nhat([5, -5, 10, -10, 0], 0)', '0', 'Có tổng đúng bằng s.']],
      large: [['gan_nhat([i * 37 % 1009 for i in range(400)], 1500)', '1500', '400 số, ba vòng lặp sẽ quá chậm.']],
      sol: 'def gan_nhat(a, s):\n    a = sorted(a)\n    tot = a[0] + a[1] + a[2]\n    for i in range(len(a) - 2):\n        j, k = i + 1, len(a) - 1\n        while j < k:\n            t = a[i] + a[j] + a[k]\n            if (abs(t - s), t) < (abs(tot - s), tot):\n                tot = t\n            if t < s:\n                j += 1\n            else:\n                k -= 1\n    return tot',
      hints: ['Sắp xếp trước. Với mỗi i, đặt j = i + 1 và k ở cuối.', 'Tổng nhỏ hơn s thì tăng j, ngược lại giảm k. So sánh cặp (khoảng cách, tổng) để xử lí trường hợp bằng nhau.'],
    }),
    prog('b13-27', 'Trộn và sắp xếp', 'Sắp xếp trộn', 'Viết hàm sap_tron(a) trả về danh sách mới chứa các số của a theo thứ tự tăng dần, dùng thuật toán sắp xếp trộn: chia đôi, sắp xếp từng nửa, rồi trộn hai nửa. Không dùng sort() hay sorted().', 'Trộn hai nửa đã sắp xếp chỉ cần duyệt mỗi nửa một lần, tổng cộng khoảng n * log2(n) bước.', {
      fn: [['sap_tron([5, 2, 9, 1])', '[1, 2, 5, 9]'], ['sap_tron([])', '[]'], ['sap_tron([3, 3, 1, 1])', '[1, 1, 3, 3]', 'Có số trùng nhau.'], ['sap_tron([-1, -5, 0])', '[-5, -1, 0]', 'Có số âm.']],
      large: [['sum(i * x for i, x in enumerate(sap_tron([i * 7919 % 10007 for i in range(10007)])))', '333983755091', 'Danh sách 10007 số.']],
      sol: 'def sap_tron(a):\n    if len(a) <= 1:\n        return a[:]\n    giua = len(a) // 2\n    b = sap_tron(a[:giua])\n    c = sap_tron(a[giua:])\n    kq = []\n    i = j = 0\n    while i < len(b) and j < len(c):\n        if b[i] <= c[j]:\n            kq.append(b[i])\n            i += 1\n        else:\n            kq.append(c[j])\n            j += 1\n    return kq + b[i:] + c[j:]',
      hints: ['Danh sách có 0 hoặc 1 phần tử thì đã sắp xếp sẵn.', 'Hàm gọi lại chính nó cho nửa trái và nửa phải, sau đó trộn hai kết quả bằng hai chỉ số.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b13-28', 'Tìm nhị phân trên đáp án', 'Đặt trạm phát sóng', 'Có các vị trí đặt trạm trên một đường thẳng (số nguyên khác nhau, chưa sắp xếp). Viết hàm xa_nhat(a, k) chọn k vị trí (k từ 2 đến số vị trí) sao cho khoảng cách nhỏ nhất giữa hai trạm bất kì là lớn nhất, trả về khoảng cách đó. Có thể có 20000 vị trí, tọa độ tới 10 mũ 9.', 'Với khoảng cách d cho trước, đặt trạm tham lam từ trái sang phải sẽ biết đặt được bao nhiêu trạm. d càng lớn càng ít trạm, nên tìm nhị phân trên d.', {
      fn: [['xa_nhat([1, 2, 8, 4, 9], 3)', '3'], ['xa_nhat([5, 100], 2)', '95'], ['xa_nhat([1, 2, 3, 4], 4)', '1', 'Phải dùng mọi vị trí.'], ['xa_nhat([0, 10, 20, 30, 1000000000], 2)', '1000000000', 'Chọn hai vị trí xa nhất.']],
      large: [['xa_nhat([i * i for i in range(20000)], 500)', '788416', '20000 vị trí.']],
      sol: 'def xa_nhat(a, k):\n    a = sorted(a)\n\n    def dat_duoc(d):\n        dem = 1\n        cuoi = a[0]\n        for x in a:\n            if x - cuoi >= d:\n                dem += 1\n                cuoi = x\n        return dem >= k\n\n    trai, phai = 1, a[-1] - a[0]\n    while trai < phai:\n        giua = (trai + phai + 1) // 2\n        if dat_duoc(giua):\n            trai = giua\n        else:\n            phai = giua - 1\n    return trai',
      hints: ['Viết hàm kiểm tra: với khoảng cách tối thiểu d, có đặt được k trạm không? Luôn đặt trạm đầu ở vị trí nhỏ nhất.', 'Tìm d lớn nhất còn đặt được. Khi gán trai = giua, phải lấy giua = (trai + phai + 1) // 2 để vòng lặp không bị kẹt.'],
    }),
    prog('b13-29', 'Trộn và đếm', 'Số cặp sai thứ tự', 'Viết hàm nghich_the(a) trả về số cặp vị trí i < j mà a[i] > a[j]. Danh sách có thể dài 20000 số nên không thể thử mọi cặp.', 'Khi trộn hai nửa đã sắp xếp, mỗi lần lấy một số từ nửa phải thì mọi số còn lại ở nửa trái đều lớn hơn nó, cộng một lần cho tất cả.', {
      fn: [['nghich_the([2, 4, 1, 3, 5])', '3'], ['nghich_the([1, 2, 3])', '0'], ['nghich_the([3, 3, 3])', '0', 'Hai số bằng nhau không tính.'], ['nghich_the([])', '0', 'Danh sách rỗng.'], ['nghich_the([5, 4, 3, 2, 1])', '10', 'Mọi cặp đều sai thứ tự.']],
      large: [['nghich_the([i * 7919 % 20011 for i in range(20000)])', '99930366', '20000 số.']],
      sol: 'def nghich_the(a):\n    def xu_li(a):\n        if len(a) <= 1:\n            return a, 0\n        giua = len(a) // 2\n        b, x = xu_li(a[:giua])\n        c, y = xu_li(a[giua:])\n        dem = x + y\n        kq = []\n        i = j = 0\n        while i < len(b) and j < len(c):\n            if b[i] <= c[j]:\n                kq.append(b[i])\n                i += 1\n            else:\n                dem += len(b) - i\n                kq.append(c[j])\n                j += 1\n        return kq + b[i:] + c[j:], dem\n\n    return xu_li(a)[1]',
      hints: ['Viết sắp xếp trộn trả về cả danh sách đã sắp và số cặp sai thứ tự.', 'Khi c[j] < b[i], mọi phần tử b[i], b[i + 1], ... đều lớn hơn c[j], nên cộng thêm len(b) - i.'],
    }),
    prog('b13-30', 'Sắp xếp theo tiêu chí tự nghĩ', 'Ghép thành số lớn nhất', 'Viết hàm so_lon_nhat(a) nhận danh sách số nguyên không âm khác rỗng, viết các số liền nhau theo thứ tự tùy chọn để được số lớn nhất. Trả về kết quả dưới dạng xâu, không có số 0 thừa ở đầu. Ví dụ [3, 30, 34] cho "34330".', 'Số x nên đứng trước y khi xâu xy lớn hơn yx. Nhân xâu lên cho dài bằng nhau rồi so sánh cũng cho cùng thứ tự.', {
      fn: [['so_lon_nhat([3, 30, 34])', "'34330'"], ['so_lon_nhat([10, 2])', "'210'"], ['so_lon_nhat([0, 0])', '\'0\'', 'Toàn số 0 chỉ viết một số 0.'], ['so_lon_nhat([9, 98, 989])', '\'998998\'', 'Các số có phần đầu giống nhau.'], ['so_lon_nhat([12, 121])', '\'12121\'', 'Số này là phần đầu của số kia.'], ['so_lon_nhat([7])', '\'7\'', 'Chỉ có một số.']],
      sol: 'from functools import cmp_to_key\n\ndef so_lon_nhat(a):\n    def so_sanh(x, y):\n        if x + y > y + x:\n            return -1\n        if x + y < y + x:\n            return 1\n        return 0\n\n    kq = "".join(sorted(map(str, a), key=cmp_to_key(so_sanh)))\n    if kq[0] == "0":\n        return "0"\n    return kq',
      hints: ['So sánh theo độ lớn hay theo xâu thông thường đều sai: thử với 3 và 30.', 'So sánh hai cách ghép: x + y và y + x. Có thể dùng cmp_to_key trong functools, hoặc tự viết sắp xếp nổi bọt với phép so sánh này.'],
    }),
  ]),
];
