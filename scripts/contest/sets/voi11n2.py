"""VOI 2011, ngày 2. Bài 1 (Nối điểm đen trắng) nằm trong src/data/contest/realGraded.ts."""
from kit import B, L, T, bai, dong


# ---------------------------------------------------------------- Trò chơi chẵn lẻ
def _chan(r):
    van = []
    for _ in range(r.randint(1, 3)):
        n = r.randint(1, 5)
        van += [str(n), *(' '.join(str(r.randint(0, 3)) for _ in range(n)) for _ in range(n))]
    return _ghep(van)


def _ghep(van):
    """Đếm lại số ván rồi ghi lên đầu."""
    k, i = 0, 0
    while i < len(van):
        k, i = k + 1, i + 1 + int(van[i])
    return '\n'.join([str(k), *van])


def _chan2(t):
    d = dong(t)[1:]
    ra = []
    while d:
        n = d[0][0]
        a, d = d[1:n + 1], d[n + 1:]
        nho = {}

        def thang(r, c):
            if r == 0 or c == 0:
                return False
            if (r, c) not in nho:
                nho[r, c] = (sum(a[r - 1][:c]) % 2 == 0 and not thang(r - 1, c)) or (sum(h[c - 1] for h in a[:r]) % 2 == 0 and not thang(r, c - 1))
            return nho[r, c]
        ra.append('YES' if thang(n, n) else 'NO')
    return ra


bai('voi11n2-b', 5, 'Trò chơi thắng thua trên bảng con', '''
Hai người chơi trên một bảng số có N hàng và N cột, lần lượt thay phiên nhau. Mỗi lượt, người chơi được chọn một trong hai nước đi:
- Xóa hàng cuối cùng của bảng, nếu tổng các số trên hàng đó là số chẵn.
- Xóa cột cuối cùng của bảng, nếu tổng các số trên cột đó là số chẵn.
Hàng hay cột đã xóa không còn được tính ở các lượt sau. Ai tới lượt mà không còn nước đi, hoặc bảng đã bị xóa hết, thì thua. Cả hai đều chơi giỏi nhất có thể. Hỏi người đi trước có thắng không?
Vào: dòng đầu là K, số ván chơi. Mỗi ván gồm một dòng ghi N, rồi N dòng, mỗi dòng là N số của một hàng.
Ra: K dòng, mỗi dòng là YES nếu người đi trước thắng ván đó, NO nếu thua.
Giới hạn: 1 ≤ K ≤ 5, 1 ≤ N ≤ 100, các số trong bảng từ 0 tới 10^6.
''', '''
import sys


def di_truoc_thang(n, a):
    # cot[c]: tổng của cột c tính trên các hàng đã xét
    cot = [0] * n
    # truoc[c]: bảng con gồm các hàng trước đó và c cột đầu có thắng không
    truoc = [False] * (n + 1)
    for hang in a:
        nay = [False] * (n + 1)
        tong = 0
        for c in range(1, n + 1):
            tong += hang[c - 1]
            cot[c - 1] += hang[c - 1]
            if tong % 2 == 0 and not truoc[c]:
                nay[c] = True
            elif cot[c - 1] % 2 == 0 and not nay[c - 1]:
                nay[c] = True
        truoc = nay
    return truoc[n]


doc = sys.stdin.readline
k = int(doc())
for _ in range(k):
    n = int(doc())
    bang = [list(map(int, doc().split())) for _ in range(n)]
    print('YES' if di_truoc_thang(n, bang) else 'NO')
''', '''
Sau vài lượt chơi, bảng luôn còn lại r hàng đầu và c cột đầu. Chỉ có khoảng N × N trạng thái như vậy.
Một trạng thái là thắng nếu có nước đi đưa đối thủ vào một trạng thái thua. Bảng rỗng là trạng thái thua.
Tính các trạng thái theo r và c tăng dần. Từ (r, c) đi được tới (r - 1, c) khi tổng c số đầu của hàng r chẵn, đi được tới (r, c - 1) khi tổng r số đầu của cột c chẵn. Các tổng này được cộng dồn trong lúc tính nên mỗi trạng thái chỉ mất vài phép tính.
''', ['2\n2\n1 1\n3 5\n1\n4', '1\n3\n1 0 1\n2 2 0\n1 1 2'], _chan, _chan2,
    an=[('1\n1\n1000000', 'Bảng chỉ có một số.'), ('1\n2\n0 1\n1 1', 'Hàng cuối chẵn nhưng xóa rồi thì đối thủ còn nước đi hay không?')],
    lon=[(['5\n100\n', B(3, 100, 100, 0, 1000000), '\n100\n', B(4, 100, 100, 0, 1), '\n100\n', B(5, 100, 100, 2, 2), '\n99\n', B(6, 99, 99, 0, 9), '\n98\n', B(7, 98, 98, 0, 3)], 'K và N lớn nhất: thử mọi cách chơi không thể xong.')])


# ---------------------------------------------------------------- Nâng cấp mạng
def _nang(r):
    n = r.randint(2, 7)
    canh = [(r.randint(1, i - 1), i) for i in range(2, n + 1)] + [tuple(r.sample(range(1, n + 1), 2)) for _ in range(r.randint(0, 6))]
    r.shuffle(canh)
    return '\n'.join([f'{n} {len(canh)}', *(f'{u} {v} {r.randint(1, 9)}' for u, v in canh)])


def _nang2(t):
    (n, _), *canh = dong(t)
    d = [[0] * (n + 1) for _ in range(n + 1)]
    for u, v, w in canh:
        d[u][v] = d[v][u] = max(d[u][v], w)
    for k in range(n + 1):
        for i in range(n + 1):
            for j in range(n + 1):
                d[i][j] = max(d[i][j], min(d[i][k], d[k][j]))
    return sum(d[u][v] - w for u, v, w in canh)


bai('voi11n2-c', 5, 'Cây khung lớn nhất và truy vấn trên cây', '''
Mạng có N máy tính và M kênh truyền hai chiều, kênh thứ i nối máy u với máy v và có thông lượng W. Hai máy bất kỳ luôn truyền tin được cho nhau, trực tiếp hoặc qua các máy khác.
Thông lượng của một đường truyền tin là thông lượng nhỏ nhất trong các kênh mà nó đi qua. Kênh nối u với v gọi là lãng phí nếu có một đường truyền tin khác từ u tới v đạt thông lượng lớn hơn thông lượng của kênh đó.
Người ta tăng thông lượng của một số kênh để không còn kênh nào lãng phí. Tính tổng lượng tăng thêm ít nhất.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng gồm ba số u v W.
Ra: tổng lượng tăng thêm ít nhất.
Giới hạn: 2 ≤ N ≤ 10000, 1 ≤ M ≤ 30000, 1 ≤ W ≤ 10^6. Các máy đánh số từ 1 tới N.
''', '''
import sys

doc = sys.stdin.readline
n, m = map(int, doc().split())
kenh = [tuple(map(int, doc().split())) for _ in range(m)]
kenh.sort(key=lambda k: -k[2])
cha = list(range(n + 1))
so_may = [1] * (n + 1)
# noi[x]: thông lượng của kênh đã gắn x vào cha của nó
noi = [0] * (n + 1)
tong = 0
for u, v, w in kenh:
    # Đi ngược lên từ hai máy, tới khi gặp nhau hoặc tới hai gốc khác nhau
    a, b = u, v
    hep = w
    while a != b:
        if cha[a] == a and cha[b] == b:
            break
        if noi[a] < noi[b]:
            a, b = b, a
        # noi[a] lớn hơn nên a được gắn vào cha trước
        hep = noi[a]
        a = cha[a]
    if a == b:
        # Hai máy đã liên thông: phải tăng kênh này lên bằng chỗ hẹp nhất trên đường nối chúng
        tong += hep - w
    else:
        if so_may[a] > so_may[b]:
            a, b = b, a
        cha[a] = b
        so_may[b] += so_may[a]
        noi[a] = w
print(tong)
''', '''
Xét các kênh theo thông lượng giảm dần và nối dần các máy lại, giống thuật toán Kruskal nhưng lấy kênh lớn trước.
Khi một kênh nối hai nhóm máy chưa liên thông, đó là đường tốt nhất giữa hai nhóm nên kênh này không lãng phí. Ngược lại, u và v đã liên thông bằng các kênh lớn hơn hoặc bằng, thông lượng tốt nhất giữa u và v bằng thông lượng của kênh đầu tiên làm cho chúng liên thông.
Kênh lãng phí phải tăng lên đúng bằng thông lượng tốt nhất đó, và việc tăng không ảnh hưởng tới các cặp máy khác. Để tìm thông lượng tốt nhất thật nhanh: khi gộp hai nhóm, gắn gốc của nhóm ít máy vào gốc của nhóm nhiều máy và ghi lại thông lượng ở chỗ gắn, không nén đường đi. Khi đó đi ngược lên từ hai máy tới chỗ gặp nhau chỉ mất vài bước.
''', ['4 5\n1 2 6\n2 3 4\n1 3 1\n3 4 5\n2 4 2', '2 2\n1 2 3\n2 1 8'], _nang, _nang2,
    an=[('2 1\n1 2 1000000', 'Mạng chỉ có một kênh.'), ('4 4\n1 2 5\n2 3 5\n3 4 5\n4 1 5', 'Mọi kênh đều bằng nhau.')],
    lon=[(['10000 30000\n', T(3, 10000, 0, [1, 1000000]), '\n', L(4, 20001, [1, 5000], [5001, 10000], [1, 1000000])], 'N và M lớn nhất.'),
         (['10000 29999\n', T(5, 10000, 1, [500000, 1000000]), '\n', L(6, 20000, [1, 5000], [5001, 10000], [1, 400000])], 'Các máy nối thành một hàng dài.')],
    ten={'W': '[d[2] for d in dong[1:]]'})
