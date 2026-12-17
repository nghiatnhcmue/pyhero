import type { Exercise } from '../../types/curriculum.ts';
import { bug, fill, level, order, out, prog, quiz, tokens } from '../curriculum/build.ts';

export const bank12: Exercise[] = [
  ...level<Exercise>(1, [
    out('b12-01', 'Chỉ số hàng và cột', 'Chỉ số đầu là hàng, chỉ số sau là cột. Kết quả là gì?', 'a = [[1, 2, 3], [4, 5, 6]]\nprint(a[1][2])', ['6', '2', '5', '3'], 'a[1] là hàng thứ hai [4, 5, 6], phần tử có chỉ số 2 là 6.'),
    quiz('b12-02', 'Kích thước của bảng', 'Bảng a là danh sách các hàng. Số cột của bảng được tính thế nào?', ['len(a[0])', 'len(a)', 'len(a[0][0])', 'len(a) * 2'], 'len(a) là số hàng, còn len(a[0]) là số phần tử của một hàng, tức số cột.'),
    fill('b12-03', 'Duyệt từng ô của hàng', 'Điền để in mọi số trong bảng:', 'a = [[1, 2], [3, 4]]\nfor hang in a:\n    for x in {{0}}:\n        print(x, end=" ")', ['hang', 'a', 'x', 'range(hang)'], 'Vòng ngoài lấy từng hàng, vòng trong lấy từng phần tử của hàng đó.'),
    tokens('b12-04', 'Viết lệnh gán cho một ô', 'Ghép lệnh đặt ô ở hàng 0, cột 3 của bảng a bằng 1:', ['a', '[', '0', ']', '[', '3', ']', '=', '1'], ['==', ','], 'Mỗi chỉ số nằm trong một cặp ngoặc vuông riêng.'),
    prog('b12-05', 'Tổng cả bảng', 'Tổng số ghế đã bán', 'Dòng đầu là số hàng n. Mỗi dòng sau là các số nguyên của một hàng. In tổng mọi số trong bảng.', 'Mỗi dòng đọc được là một hàng, dùng sum() cho từng hàng rồi cộng dồn.', {
      io: [['2\n1 2 3\n4 5 6', '21'], ['1\n7', '7'], ['3\n0 1\n1 0\n1 1', '4', 'Bảng chỉ gồm số 0 và 1.']],
      start: 'n = int(input())\ntong = 0\nfor i in range(n):\n    hang = list(map(int, input().split()))\n    # Cộng tổng của hàng vào tong\n',
      sol: 'n = int(input())\ntong = 0\nfor i in range(n):\n    hang = list(map(int, input().split()))\n    tong += sum(hang)\nprint(tong)',
      hints: ['sum(hang) là tổng các số của một hàng.', 'Nhớ in tong sau vòng lặp.'],
    }),
    prog('b12-06', 'Tạo bảng', 'Bảng toàn dấu chấm', 'Đọc số hàng và số cột trên một dòng. In bảng có kích thước đó, mọi ô là dấu chấm, các ô trong hàng viết liền nhau.', 'Mỗi hàng là một xâu gồm nhiều dấu chấm.', {
      io: [['2 3', '...\n...'], ['1 1', '.'], ['4 2', '..\n..\n..\n..', 'Nhiều hàng hơn cột.']],
      sol: 'n, m = map(int, input().split())\nfor i in range(n):\n    print("." * m)',
      hints: ['"." * m tạo xâu gồm m dấu chấm.', 'Lặp n lần, mỗi lần in một hàng.'],
    }),
  ]),
  ...level<Exercise>(2, [
    out('b12-07', 'Duyệt theo cột', 'Vòng lặp này đi theo hàng hay theo cột? Kết quả là gì?', 'a = [[1, 2], [3, 4], [5, 6]]\nfor i in range(3):\n    print(a[i][1], end=" ")', ['2 4 6 ', '1 3 5 ', '3 4 ', '2 3 4 '], 'Chỉ số cột giữ nguyên bằng 1, chỉ số hàng thay đổi, nên in ra cột thứ hai.'),
    out('b12-08', 'Tạo bảng viết gọn', 'Mỗi ô được tính từ vị trí của nó. Kết quả là gì?', 'a = [[i + j for j in range(3)] for i in range(2)]\nprint(a)', ['[[0, 1, 2], [1, 2, 3]]', '[[0, 1], [1, 2], [2, 3]]', '[[0, 1, 2], [0, 1, 2]]', '[[1, 2, 3], [2, 3, 4]]'], 'Có 2 hàng (i = 0, 1), mỗi hàng 3 cột (j = 0, 1, 2), ô chứa i + j.'),
    bug('b12-09', 'Nhầm số hàng với số cột', 'Bảng có 2 hàng, 3 cột. Chương trình dừng giữa chừng. Sửa dòng 3:', 'a = [[1, 2, 3], [4, 5, 6]]\ntong = 0\nfor i in range(3):\n    tong += a[i][0]\nprint(tong)', 3, ['IndexError: list index out of range', 'Bảng chỉ có hàng 0 và hàng 1, không có hàng 2.'], ['for i in range(len(a)):', 'for i in range(len(a[0])):', 'for i in range(1, 3):', 'for i in a:'], '5', 'Số hàng là len(a). Số 3 là số cột.'),
    fill('b12-10', 'Đường chéo chính', 'Điền chỉ số để in các ô trên đường chéo chính 1 5 9:', 'a = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nfor i in range(3):\n    print(a[i][{{0}}], end=" ")', ['i', '0', '2 - i', '2'], 'Trên đường chéo chính, chỉ số hàng bằng chỉ số cột.'),
    quiz('b12-11', 'Các hàng dùng chung một danh sách', 'Cách nào tạo bảng 3 hàng 4 cột toàn số 0 mà các hàng độc lập với nhau?', ['[[0] * 4 for i in range(3)]', '[[0] * 4] * 3', '[0] * 12', '[[0] * 3 for i in range(4)]'], 'Viết * 3 bên ngoài chỉ lặp lại cùng một hàng ba lần, sửa một hàng là đổi cả ba.'),
    prog('b12-12', 'Số lớn nhất mỗi hàng', 'Điểm cao nhất của từng tổ', 'Dòng đầu là số tổ n. Mỗi dòng sau là điểm các bạn trong một tổ. In điểm cao nhất của từng tổ, cách nhau dấu cách, trên một dòng.', 'Gom các giá trị max() vào một danh sách rồi in một lần.', {
      io: [['2\n7 9 8\n6 10 5', '9 10'], ['1\n4', '4'], ['3\n-1 -2\n0 0\n5 3', '-1 0 5', 'Có tổ toàn điểm âm.']],
      sol: 'n = int(input())\nkq = []\nfor i in range(n):\n    kq.append(max(map(int, input().split())))\nprint(*kq)',
      hints: ['max() dùng được trên kết quả của map().', 'print(*kq) in các phần tử trên một dòng.'],
    }),
    prog('b12-13', 'Đếm ô thỏa điều kiện', 'Đếm ghế trống', 'Dòng đầu là số hàng n. Mỗi dòng sau là một hàng ghế: dấu chấm là ghế trống, dấu x là ghế có người. In tổng số ghế trống và số hàng còn ít nhất một ghế trống, trên một dòng.', 'Mỗi hàng là một xâu nên dùng count(".") để đếm.', {
      io: [['3\nx.x\nxxx\n..x', '3 2'], ['1\nxx', '0 0'], ['2\n....\n....', '8 2', 'Mọi ghế đều trống.']],
      sol: 'n = int(input())\ntrong = 0\nhang = 0\nfor i in range(n):\n    so = input().count(".")\n    trong += so\n    if so > 0:\n        hang += 1\nprint(trong, hang)',
      hints: ['input().count(".") đếm số dấu chấm của một hàng.', 'Dùng hai biến: tổng ghế trống và số hàng có ghế trống.'],
    }),
    prog('b12-14', 'Tổng đường chéo', 'Hai đường chéo', 'Viết hàm hai_cheo(a) nhận bảng vuông a và trả về bộ hai số: tổng đường chéo chính và tổng đường chéo phụ.', 'Ô trên đường chéo chính là a[i][i], trên đường chéo phụ là a[i][n - 1 - i].', {
      fn: [['hai_cheo([[1, 2], [3, 4]])', '(5, 5)'], ['hai_cheo([[1, 2, 3], [4, 5, 6], [7, 8, 10]])', '(16, 15)'], ['hai_cheo([[7]])', '(7, 7)', 'Bảng có một ô.']],
      sol: 'def hai_cheo(a):\n    n = len(a)\n    chinh = 0\n    phu = 0\n    for i in range(n):\n        chinh += a[i][i]\n        phu += a[i][n - 1 - i]\n    return chinh, phu',
      hints: ['Chỉ cần một vòng lặp chạy qua các hàng.', 'Cột của đường chéo phụ ở hàng i là n - 1 - i.'],
    }),
  ]),
  ...level<Exercise>(3, [
    out('b12-15', 'Các hàng dùng chung một danh sách', 'Bảng được tạo bằng cách nhân danh sách. Kết quả là gì?', 'a = [[0] * 2] * 2\na[0][0] = 5\nb = [[0] * 2 for i in range(2)]\nb[0][0] = 5\nprint(a, b)', ['[[5, 0], [5, 0]] [[5, 0], [0, 0]]', '[[5, 0], [0, 0]] [[5, 0], [0, 0]]', '[[5, 0], [5, 0]] [[5, 0], [5, 0]]', '[[5, 5], [0, 0]] [[5, 0], [0, 0]]'], 'Hai hàng của a là cùng một danh sách. Hai hàng của b được tạo riêng.'),
    bug('b12-16', 'Đổi hàng thành cột', 'Cần chuyển bảng 2 hàng 3 cột thành 3 hàng 2 cột. Chương trình báo lỗi ở dòng 5. Sửa dòng 2:', 'a = [[1, 2, 3], [4, 5, 6]]\nb = [[0] * 3 for i in range(2)]\nfor i in range(2):\n    for j in range(3):\n        b[j][i] = a[i][j]\nprint(b)', 2, ['IndexError: list index out of range', 'Bảng b cần 3 hàng và 2 cột nhưng đang được tạo với 2 hàng, 3 cột.'], ['b = [[0] * 2 for i in range(3)]', 'b = [[0] * 2] * 3', 'b = [[0] * 3 for i in range(3)]', 'b = [0] * 6'], '[[1, 4], [2, 5], [3, 6]]', 'Sau khi đổi hàng thành cột, số hàng mới bằng số cột cũ.'),
    order('b12-17', 'Kiểm tra ô kề', 'Đề cho sẵn bảng a 3 x 3 và ô (h, c) = (0, 1). Sắp xếp để đếm số ô kề chung cạnh nằm trong bảng:', 'dem = 0\nfor dh, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):\n    if 0 <= h + dh < 3 and 0 <= c + dc < 3:\n        dem += 1\nprint(dem)', '3', 'Bốn hướng đi là bốn cặp (dh, dc). Ô kề phải còn nằm trong bảng.', { verify: { before: 'h, c = 0, 1' } }),
    fill('b12-18', 'Nửa trên của bảng', 'Điền điều kiện để chỉ in các ô nằm phía trên đường chéo chính (2 3 6):', 'a = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nfor i in range(3):\n    for j in range(3):\n        if {{0}}:\n            print(a[i][j], end=" ")', ['j > i', 'j < i', 'j == i', 'i + j > 2'], 'Phía trên đường chéo chính thì cột lớn hơn hàng.'),
    prog('b12-19', 'Kiểm tra tính chất của bảng', 'Bảng đối xứng', 'Viết hàm doi_xung(a) trả về True nếu bảng vuông a đối xứng qua đường chéo chính, tức là a[i][j] == a[j][i] với mọi i, j. Ngược lại trả về False.', 'Chỉ cần gặp một cặp ô khác nhau là kết luận được ngay.', {
      fn: [['doi_xung([[1, 2], [2, 3]])', 'True'], ['doi_xung([[1, 2], [3, 1]])', 'False'], ['doi_xung([[5]])', 'True', 'Bảng có một ô.'], ['doi_xung([[1, 2, 3], [2, 1, 4], [3, 5, 1]])', 'False', 'Chỉ sai ở một cặp ô.']],
      sol: 'def doi_xung(a):\n    n = len(a)\n    for i in range(n):\n        for j in range(i):\n            if a[i][j] != a[j][i]:\n                return False\n    return True',
      hints: ['Chỉ cần xét các ô có j < i rồi so với ô đối diện.', 'return True đặt sau khi hai vòng lặp kết thúc.'],
    }),
    prog('b12-20', 'Ghi vào bảng theo vị trí', 'Bàn cờ ca rô', 'Dòng đầu gồm kích thước n và số nước đi k. Mỗi dòng sau là hàng và cột (đếm từ 1) của một nước đi. Người X đi trước, hai người X và O luân phiên. In bàn cờ sau k nước, ô trống là dấu chấm, các ô viết liền nhau.', 'Nước thứ lẻ là của X, nước thứ chẵn là của O. Nhớ trừ 1 khi đổi sang chỉ số.', {
      io: [['3 3\n2 2\n1 1\n3 3', 'O..\n.X.\n..X'], ['2 0', '..\n..'], ['3 4\n1 1\n1 2\n1 3\n3 1', 'XOX\n...\nO..', 'Số nước chẵn.']],
      sol: 'n, k = map(int, input().split())\na = [["."] * n for i in range(n)]\nfor i in range(k):\n    h, c = map(int, input().split())\n    if i % 2 == 0:\n        a[h - 1][c - 1] = "X"\n    else:\n        a[h - 1][c - 1] = "O"\nfor hang in a:\n    print("".join(hang))',
      hints: ['Tạo bảng ký tự bằng [["."] * n for i in range(n)].', 'In mỗi hàng bằng "".join(hang).'],
    }),
    prog('b12-21', 'Duyệt theo cột', 'Cột tăng dần', 'Viết hàm cot_tang(a) trả về danh sách chỉ số (đếm từ 1) của các cột mà giá trị tăng nghiêm ngặt từ trên xuống dưới. Mọi hàng có cùng số cột.', 'Cố định cột, so sánh mỗi ô với ô ngay phía trên.', {
      fn: [['cot_tang([[1, 5, 2], [3, 4, 2], [7, 9, 8]])', '[1]'], ['cot_tang([[4, 1]])', '[1, 2]'], ['cot_tang([[3, 3], [2, 2]])', '[]', 'Không có cột nào.'], ['cot_tang([[1, 2], [2, 3], [3, 4]])', '[1, 2]', 'Mọi cột đều tăng.']],
      sol: 'def cot_tang(a):\n    kq = []\n    for j in range(len(a[0])):\n        tang = True\n        for i in range(1, len(a)):\n            if a[i][j] <= a[i - 1][j]:\n                tang = False\n        if tang:\n            kq.append(j + 1)\n    return kq',
      hints: ['Vòng lặp ngoài chạy theo cột j, vòng trong chạy theo hàng i từ 1.', 'Bảng chỉ có một hàng thì mọi cột đều thỏa mãn.'],
    }),
    prog('b12-22', 'Xử lí ảnh đơn giản', 'Lật ảnh', 'Viết hàm lat(a, kieu) nhận bảng a và kieu là "ngang" hoặc "doc". Kiểu "ngang" đổi trái thành phải, kiểu "doc" đổi trên thành dưới. Trả về bảng mới, không sửa bảng cũ.', 'Lật ngang là đảo từng hàng, lật dọc là đảo thứ tự các hàng.', {
      fn: [['lat([[1, 2], [3, 4]], "ngang")', '[[2, 1], [4, 3]]'], ['lat([[1, 2], [3, 4]], "doc")', '[[3, 4], [1, 2]]'], ['lat([[1, 2, 3]], "ngang")', '[[3, 2, 1]]', 'Ảnh có một hàng.'], ['(lambda a: (lat(a, "doc"), a))([[1], [2]])', '([[2], [1]], [[1], [2]])', 'Bảng ban đầu phải giữ nguyên.']],
      sol: 'def lat(a, kieu):\n    if kieu == "ngang":\n        return [hang[::-1] for hang in a]\n    return [hang[:] for hang in a[::-1]]',
      hints: ['hang[::-1] là hàng đã đảo ngược.', 'a[::-1] là danh sách các hàng theo thứ tự ngược lại.'],
    }),
  ]),
  ...level<Exercise>(4, [
    out('b12-23', 'Duyệt theo đường chéo', 'Các ô có cùng tổng chỉ số nằm trên một đường chéo. Kết quả là gì?', 'a = [["a", "b", "c"], ["d", "e", "f"], ["g", "h", "i"]]\ns = ""\nfor t in range(3):\n    for i in range(t + 1):\n        s += a[i][t - i]\nprint(s)', ['abdceg', 'adbgec', 'abcdef', 'abdcef'], 't = 0 lấy a; t = 1 lấy b, d; t = 2 lấy c, e, g.'),
    prog('b12-24', 'Duyệt bảng theo hình xoắn ốc', 'Đi xoắn ốc', 'Viết hàm xoan_oc(a) trả về danh sách các phần tử của bảng a khi đi từ góc trên bên trái, sang phải, xuống dưới, sang trái, lên trên, rồi xoắn dần vào trong.', 'Giữ bốn biên trên, dưới, trái, phải. Đi xong một cạnh thì thu biên đó lại.', {
      fn: [['xoan_oc([[1, 2, 3], [4, 5, 6], [7, 8, 9]])', '[1, 2, 3, 6, 9, 8, 7, 4, 5]'], ['xoan_oc([[1, 2], [3, 4]])', '[1, 2, 4, 3]'], ['xoan_oc([[1, 2, 3]])', '[1, 2, 3]', 'Bảng có một hàng.'], ['xoan_oc([[1], [2], [3]])', '[1, 2, 3]', 'Bảng có một cột.'], ['xoan_oc([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])', '[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]', 'Số hàng khác số cột.']],
      sol: 'def xoan_oc(a):\n    tren, duoi = 0, len(a) - 1\n    trai, phai = 0, len(a[0]) - 1\n    kq = []\n    while tren <= duoi and trai <= phai:\n        for j in range(trai, phai + 1):\n            kq.append(a[tren][j])\n        for i in range(tren + 1, duoi + 1):\n            kq.append(a[i][phai])\n        if tren < duoi and trai < phai:\n            for j in range(phai - 1, trai - 1, -1):\n                kq.append(a[duoi][j])\n            for i in range(duoi - 1, tren, -1):\n                kq.append(a[i][trai])\n        tren += 1\n        duoi -= 1\n        trai += 1\n        phai -= 1\n    return kq',
      hints: ['Mỗi vòng đi theo bốn cạnh của một khung, sau đó thu cả bốn biên vào trong một ô.', 'Khi khung chỉ còn một hàng hoặc một cột thì bỏ qua hai cạnh sau, nếu không các ô sẽ bị lấy hai lần.'],
    }),
    prog('b12-25', 'Các ô kề nhau', 'Điểm yên ngựa', 'Một ô là điểm yên ngựa nếu nó là số lớn nhất trên hàng của nó và nhỏ nhất trên cột của nó (có thể bằng các số khác). Viết hàm yen_ngua(a) trả về danh sách các cặp (hàng, cột) của điểm yên ngựa, chỉ số từ 1, theo thứ tự từ trên xuống dưới, từ trái sang phải.', 'Tính trước số lớn nhất của mỗi hàng và số nhỏ nhất của mỗi cột, sau đó mỗi ô chỉ cần hai phép so sánh.', {
      fn: [['yen_ngua([[1, 2], [4, 3]])', '[(1, 2)]'], ['yen_ngua([[5, 5], [5, 5]])', '[(1, 1), (1, 2), (2, 1), (2, 2)]'], ['yen_ngua([[1, 9], [8, 2]])', '[]', 'Không có điểm nào.'], ['yen_ngua([[7]])', '[(1, 1)]', 'Bảng có một ô.']],
      large: [['len(yen_ngua([[j for j in range(300)] for i in range(300)]))', '300', 'Bảng 300 x 300.']],
      sol: 'def yen_ngua(a):\n    n, m = len(a), len(a[0])\n    lon_hang = [max(hang) for hang in a]\n    nho_cot = [min(a[i][j] for i in range(n)) for j in range(m)]\n    kq = []\n    for i in range(n):\n        for j in range(m):\n            if a[i][j] == lon_hang[i] and a[i][j] == nho_cot[j]:\n                kq.append((i + 1, j + 1))\n    return kq',
      hints: ['Tạo danh sách số lớn nhất của từng hàng và số nhỏ nhất của từng cột trước.', 'Một ô là điểm yên ngựa khi nó bằng cả hai giá trị tương ứng.'],
    }),
    prog('b12-26', 'Mô phỏng trên bảng', 'Trò chơi sự sống', 'Mỗi ô của bảng là 1 (sống) hoặc 0 (chết), có tối đa 8 ô kề (cả chéo). Ở bước tiếp theo: ô sống có 2 hoặc 3 ô kề sống thì sống tiếp, ô chết có đúng 3 ô kề sống thì thành sống, các ô khác chết. Viết hàm buoc(a) trả về bảng ở bước tiếp theo.', 'Phải tính toàn bộ bảng mới từ bảng cũ. Sửa ngay trên bảng cũ sẽ làm sai số ô kề của các ô xét sau.', {
      fn: [['buoc([[0, 1, 0], [0, 1, 0], [0, 1, 0]])', '[[0, 0, 0], [1, 1, 1], [0, 0, 0]]'], ['buoc([[1, 1], [1, 1]])', '[[1, 1], [1, 1]]'], ['buoc([[1]])', '[[0]]', 'Chỉ có một ô.'], ['buoc([[1, 1, 1], [1, 1, 1], [1, 1, 1]])', '[[1, 0, 1], [0, 0, 0], [1, 0, 1]]', 'Bảng đầy ô sống.'], ['buoc([[0, 0, 1, 1], [0, 0, 1, 0]])', '[[0, 0, 1, 1], [0, 0, 1, 1]]', 'Bảng không vuông.']],
      sol: 'def buoc(a):\n    n, m = len(a), len(a[0])\n    b = [[0] * m for i in range(n)]\n    for i in range(n):\n        for j in range(m):\n            dem = -a[i][j]\n            for x in range(max(0, i - 1), min(n, i + 2)):\n                dem += sum(a[x][max(0, j - 1):j + 2])\n            if dem == 3 or (dem == 2 and a[i][j] == 1):\n                b[i][j] = 1\n    return b',
      hints: ['Tạo bảng mới b toàn số 0, mọi phép đếm đều đọc từ bảng cũ a.', 'Đếm cả khối 3 x 3 quanh ô rồi trừ đi chính ô đó.'],
    }),
    prog('b12-27', 'Tìm kiếm trên bảng', 'Tìm từ trong bảng chữ', 'Viết hàm tim(bang, tu) trong đó bang là danh sách các xâu cùng độ dài. Trả về số lần từ tu (độ dài từ 2 trở lên) xuất hiện trong bảng theo hàng ngang từ trái sang phải hoặc theo cột dọc từ trên xuống dưới.', 'Với mỗi ô, thử đọc độ dài của từ theo hai hướng, đọc ra ngoài bảng thì bỏ qua.', {
      fn: [['tim(["cat", "axx", "txx"], "cat")', '2'], ['tim(["aaa"], "aa")', '2'], ['tim(["ab", "cd"], "xy")', '0', 'Từ không có trong bảng.'], ['tim(["ab", "cd"], "abcd")', '0', 'Từ dài hơn bảng.'], ['tim(["aba", "bab", "aba"], "aba")', '4', 'Xuất hiện nhiều lần.']],
      sol: 'def tim(bang, tu):\n    n, m, k = len(bang), len(bang[0]), len(tu)\n    dem = 0\n    for i in range(n):\n        for j in range(m):\n            if bang[i][j:j + k] == tu:\n                dem += 1\n            if "".join(bang[x][j] for x in range(i, min(n, i + k))) == tu:\n                dem += 1\n    return dem',
      hints: ['Theo hàng ngang: so sánh bang[i][j:j + k] với tu. Lát cắt quá ngắn thì tự khác tu.', 'Theo cột dọc: ghép các ký tự bang[i][j], bang[i + 1][j]... thành xâu rồi so sánh.'],
    }),
  ]),
  ...level<Exercise>(5, [
    prog('b12-28', 'Cộng dồn hai chiều', 'Tổng hình chữ nhật con', 'Viết hàm tong_hcn(a, hoi) nhận bảng số a và danh sách câu hỏi, mỗi câu hỏi là bộ (h1, c1, h2, c2) cho hai góc trên trái và dưới phải (chỉ số từ 1, kể cả biên). Trả về danh sách tổng tương ứng. Bảng tối đa 200 x 200, số câu hỏi tối đa 20000.', 'Lập bảng s với s[i][j] là tổng của i hàng đầu và j cột đầu. Mỗi câu hỏi là phép cộng trừ bốn ô của s.', {
      fn: [['tong_hcn([[1, 2], [3, 4]], [(1, 1, 2, 2), (2, 1, 2, 2)])', '[10, 7]'], ['tong_hcn([[5]], [(1, 1, 1, 1)])', '[5]'], ['tong_hcn([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [(2, 2, 3, 3), (1, 3, 3, 3)])', '[28, 18]', 'Hình chữ nhật không bắt đầu từ góc bảng.'], ['tong_hcn([[1, -1], [-1, 1]], [])', '[]', 'Không có câu hỏi nào.']],
      large: [['sum(tong_hcn([[1] * 200 for i in range(200)], [(1, 1, 200, 200)] * 20000))', '800000000', 'Nhiều câu hỏi trên bảng lớn.']],
      sol: 'def tong_hcn(a, hoi):\n    n, m = len(a), len(a[0])\n    s = [[0] * (m + 1) for i in range(n + 1)]\n    for i in range(n):\n        for j in range(m):\n            s[i + 1][j + 1] = a[i][j] + s[i][j + 1] + s[i + 1][j] - s[i][j]\n    kq = []\n    for h1, c1, h2, c2 in hoi:\n        kq.append(s[h2][c2] - s[h1 - 1][c2] - s[h2][c1 - 1] + s[h1 - 1][c1 - 1])\n    return kq',
      hints: ['s[i][j] = a[i][j] + s[i - 1][j] + s[i][j - 1] - s[i - 1][j - 1], vì phần góc bị cộng hai lần.', 'Tổng cần tìm: lấy phần lớn trừ dải phía trên, trừ dải bên trái, rồi cộng lại góc bị trừ hai lần.'],
    }),
    prog('b12-29', 'Lập bảng theo quy tắc', 'Ma phương bậc lẻ', 'Ma phương bậc n là bảng n x n chứa các số từ 1 đến n * n sao cho tổng mỗi hàng, mỗi cột và hai đường chéo bằng nhau. Viết hàm ma_phuong(n) với n lẻ, theo cách sau: đặt số 1 ở giữa hàng đầu. Mỗi số tiếp theo đặt ở ô chéo lên bên phải, ra khỏi bảng thì vòng sang phía đối diện. Nếu ô đó đã có số thì đặt vào ô ngay bên dưới số vừa đặt.', 'Phép % n xử lí việc vòng sang phía đối diện ở cả hàng và cột.', {
      fn: [['ma_phuong(3)', '[[8, 1, 6], [3, 5, 7], [4, 9, 2]]'], ['ma_phuong(1)', '[[1]]'], ['ma_phuong(5)', '[[17, 24, 1, 8, 15], [23, 5, 7, 14, 16], [4, 6, 13, 20, 22], [10, 12, 19, 21, 3], [11, 18, 25, 2, 9]]', 'Bậc 5.'], ['[sum(h) for h in ma_phuong(7)]', '[175, 175, 175, 175, 175, 175, 175]', 'Tổng các hàng phải bằng nhau.']],
      sol: 'def ma_phuong(n):\n    a = [[0] * n for i in range(n)]\n    h, c = 0, n // 2\n    for so in range(1, n * n + 1):\n        a[h][c] = so\n        h2, c2 = (h - 1) % n, (c + 1) % n\n        if a[h2][c2] != 0:\n            h2, c2 = (h + 1) % n, c\n        h, c = h2, c2\n    return a',
      hints: ['Ô chéo lên bên phải của (h, c) là ((h - 1) % n, (c + 1) % n).', 'Nếu ô đó khác 0 thì chuyển sang ô ((h + 1) % n, c), tính từ vị trí của số vừa đặt.'],
    }),
    prog('b12-30', 'Tìm kiếm trên bảng có thứ tự', 'Đếm số trong bảng đã sắp xếp', 'Bảng a có mỗi hàng tăng dần từ trái sang phải và mỗi cột tăng dần từ trên xuống dưới. Viết hàm dem_khong_qua(a, x) trả về số ô có giá trị không vượt quá x. Bảng có thể có 1000 hàng và 1000 cột, cần số bước cỡ số hàng cộng số cột.', 'Đứng ở góc trên bên phải: nếu ô lớn hơn x thì sang trái, nếu không thì cả phần bên trái của hàng đều đạt, cộng vào rồi xuống hàng dưới.', {
      fn: [['dem_khong_qua([[1, 3, 5], [2, 4, 6], [7, 8, 9]], 5)', '5'], ['dem_khong_qua([[1]], 0)', '0'], ['dem_khong_qua([[1, 1], [1, 1]], 1)', '4', 'Mọi ô bằng nhau.'], ['dem_khong_qua([[1, 5], [2, 6], [3, 7]], 100)', '6', 'Mọi ô đều đạt.']],
      large: [['[dem_khong_qua(A, x) for A in [[[i + j for j in range(1000)] for i in range(1000)]] for x in range(0, 2000, 100)]', '[1, 5151, 20301, 45451, 80601, 125751, 180901, 246051, 321201, 406351, 501499, 596349, 681199, 756049, 820899, 875749, 920599, 955449, 980299, 995149]', 'Bảng 1000 x 1000, hỏi nhiều lần.']],
      sol: 'def dem_khong_qua(a, x):\n    j = len(a[0]) - 1\n    dem = 0\n    for hang in a:\n        while j >= 0 and hang[j] > x:\n            j -= 1\n        dem += j + 1\n    return dem',
      hints: ['Ở hàng đầu tiên, tìm cột xa nhất còn không vượt quá x.', 'Xuống hàng dưới các số chỉ lớn lên, nên cột đó chỉ có thể dịch sang trái, không bao giờ quay lại bên phải.'],
    }),
  ]),
];
