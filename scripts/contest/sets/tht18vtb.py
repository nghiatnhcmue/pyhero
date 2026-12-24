"""Tin học trẻ 2018 Bà Rịa - Vũng Tàu, bảng B. Tóm tắt đề: hackmd.io/@algitect/thtbbrvt2018. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import bai, bo_de, so

bo_de('tht18vtb', 'Tin học trẻ 2018 Bà Rịa - Vũng Tàu, bảng B (2 bài)', 'tre', 2018, 60, [('Đếm số tam giác', 8), ('Hình vuông số', 7)])


def _tamgiac(t):
    n = int(t)
    # Mỗi đường thẳng ghi các đỉnh B, C mà nó đi qua. Ba đường tạo thành tam giác khi không cùng đi qua một đỉnh
    duong = ['BC'] + ['B'] * n + ['C'] * n
    return sum(not any(all(d in x for x in bo) for d in 'BC') for bo in combinations(duong, 3)) % 2018


bai('tht18vtb-a', 5, 'Đếm hình, quy luật', '''
Vẽ tam giác ABC. Trên cạnh AB lấy N - 1 điểm khác nhau nằm giữa A và B, rồi nối mỗi điểm này với đỉnh C. Trên cạnh AC cũng lấy N - 1 điểm khác nhau nằm giữa A và C, rồi nối mỗi điểm này với đỉnh B.
Hãy đếm số tam giác có trong hình vẽ, kể cả tam giác ABC và những tam giác có đỉnh là giao điểm của các đoạn thẳng ở bên trong. Mỗi tam giác có ba cạnh nằm trên các đoạn thẳng đã vẽ.
Ví dụ khi N = 2, mỗi cạnh có một điểm, hình vẽ có 8 tam giác.
Vào: một dòng là số N.
Ra: số dư khi chia số tam giác cho 2018.
Giới hạn: 1 ≤ N ≤ 10^9.
''', '''
n = int(input())
print(n * n * n % 2018)
''', '''
Hình vẽ gồm ba nhóm đường: cạnh BC, N đường đi qua B (tính cả cạnh BA) và N đường đi qua C (tính cả cạnh CA).
Ba đường tạo thành một tam giác khi chúng cắt nhau tại ba điểm khác nhau, tức là không cùng đi qua B và không cùng đi qua C.
Dùng cạnh BC cùng một đường qua B và một đường qua C: có N x N cách. Dùng hai đường qua B và một đường qua C: có N x (N - 1) / 2 x N cách. Hai đường qua C và một đường qua B cũng có số cách như vậy.
Cộng lại được N x N + N x N x (N - 1) = N x N x N.
''', ['2', '1', '15'], lambda r: str(r.randint(1, 14)), _tamgiac,
    an=[('3', 'Mỗi cạnh có hai điểm.')],
    lon=[('1000000000', 'N lớn nhất.'), ('2018', 'Số tam giác chia hết cho 2018.')],
    ngoai=('A', 'B', 'C'))


def _xoan2(t):
    n, i, j = so(t)
    # Đi từng bước theo đường xoắn ốc
    x, y, dx, dy, so_ghi, da = 1, 1, 0, 1, 1, {(1, 1)}
    while (x, y) != (i, j):
        if not (1 <= x + dx <= n and 1 <= y + dy <= n and (x + dx, y + dy) not in da):
            dx, dy = dy, -dx
        x, y, so_ghi = x + dx, y + dy, so_ghi + 1
        da.add((x, y))
    return so_ghi


bai('tht18vtb-b', 5, 'Bảng số xoắn ốc, chia thành từng vòng', '''
Một bảng ô vuông có N hàng và N cột. Người ta viết các số 1, 2, 3, ... vào bảng theo đường xoắn ốc: bắt đầu từ ô góc trên bên trái, đi sang phải hết hàng thứ nhất, đi xuống hết cột cuối cùng, đi sang trái hết hàng cuối cùng, đi lên theo cột thứ nhất, rồi tiếp tục xoắn dần vào trong cho tới khi kín bảng.
Ví dụ với N = 3 thì ba hàng của bảng lần lượt là 1 2 3, rồi 8 9 4, rồi 7 6 5.
Hỏi ô ở hàng I, cột J ghi số mấy?
Vào: một dòng gồm ba số N, I, J.
Ra: số ghi trong ô đó.
Giới hạn: 1 ≤ N ≤ 10^9, 1 ≤ I, J ≤ N.
''', '''
n, i, j = map(int, input().split())
# vong: số vòng nằm bên ngoài ô cần tìm
vong = min(i, j, n + 1 - i, n + 1 - j) - 1
# Bỏ các vòng bên ngoài, còn lại một bảng có cạnh nhỏ hơn
canh = n - 2 * vong
da_viet = n * n - canh * canh
i -= vong
j -= vong
if i == 1:
    print(da_viet + j)
elif j == canh:
    print(da_viet + canh + i - 1)
elif i == canh:
    print(da_viet + 3 * canh - j - 1)
else:
    print(da_viet + 4 * canh - i - 2)
''', '''
Bảng có tới một tỉ hàng nên không thể viết ra từng số. Hãy chia bảng thành từng vòng, từ ngoài vào trong.
Ô ở hàng I, cột J cách mép gần nhất bao nhiêu ô thì có bấy nhiêu vòng nằm bên ngoài nó.
Bỏ đi các vòng bên ngoài thì còn một bảng vuông nhỏ hơn có cạnh C. Số lượng số đã viết ở các vòng ngoài bằng N x N - C x C.
Bây giờ ô cần tìm nằm trên vòng ngoài cùng của bảng nhỏ. Xét bốn trường hợp: hàng đầu, cột cuối, hàng cuối, cột đầu, rồi đếm xem phải đi bao nhiêu ô từ góc trên bên trái.
''', ['3 2 2', '4 3 1', '5 2 4'], lambda r: f'{(n := r.randint(1, 8))} {r.randint(1, n)} {r.randint(1, n)}', _xoan2,
    an=[('1 1 1', 'Bảng chỉ có một ô.'), ('4 4 4', 'Ô góc dưới bên phải.'), ('4 4 1', 'Ô góc dưới bên trái.')],
    lon=[('1000000000 1000000000 1', 'Bảng lớn nhất, ô ở góc dưới bên trái.'), ('1000000000 500000001 500000000', 'Ô được viết cuối cùng.'), ('1000000000 1 1000000000', 'Ô góc trên bên phải.')])
