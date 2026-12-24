"""VOI 2012, ngày 1."""
from itertools import permutations

from kit import E, L, S, T, bai, dong


# ---------------------------------------------------------------- Khoảng cách Hamming
def _gen(r):
    n = r.randint(1, 9)
    m, k, abc = r.randint(1, n), r.randint(1, 3), r.choice(['AC', 'ACGT'])
    return '\n'.join([f'{n} {m} {k}', *(''.join(r.choice(abc) for _ in range(x)) for x in [n] + [m] * k)])


def _gen2(t):
    n, m, k, vong, *mau = t.split()
    vong, m = vong * 2, int(m)
    return min(sum(x != y for x, y in zip(vong[i:], g)) for g in mau for i in range(int(n)))


bai('voi12n1-a', 4, 'So khớp trên xâu vòng', '''
Phân tử ADN của một loài vi khuẩn là một vòng tròn gồm N ký tự A, C, G, T. Vòng được ghi lại thành một xâu bằng cách bắt đầu từ một ký tự nào đó rồi đọc theo chiều kim đồng hồ, vì vậy sau ký tự cuối lại tới ký tự đầu.
Có K gen mẫu, mỗi gen là một xâu gồm M ký tự. Độ lệch giữa hai xâu cùng độ dài là số vị trí mà hai ký tự khác nhau.
Hãy tìm độ lệch nhỏ nhất giữa một gen mẫu và một đoạn M ký tự liên tiếp đọc theo chiều kim đồng hồ trên vòng.
Vào: dòng đầu là N, M, K; dòng hai là xâu N ký tự ghi lại vòng ADN; K dòng sau, mỗi dòng là một gen mẫu.
Ra: độ lệch nhỏ nhất.
Giới hạn: 1 ≤ M ≤ N ≤ 300, 1 ≤ K ≤ 10.
''', '''
def lech(x, y):
    """Số vị trí khác nhau của hai xâu cùng độ dài."""
    dem = 0
    for a, b in zip(x, y):
        if a != b:
            dem += 1
    return dem


n, m, k = map(int, input().split())
vong = input().strip()
# Viết xâu hai lần để đoạn nào vắt qua chỗ nối cũng nằm gọn trong xâu
dai = vong + vong
it_nhat = m
for _ in range(k):
    gen = input().strip()
    for i in range(n):
        it_nhat = min(it_nhat, lech(dai[i:i + m], gen))
print(it_nhat)
''', '''
Đoạn M ký tự có thể bắt đầu ở cuối xâu rồi vòng về đầu xâu. Hãy viết xâu ADN hai lần liền nhau, khi đó đoạn nào cũng là một xâu con bình thường.
Có N chỗ bắt đầu và K gen mẫu. Với mỗi cặp, đếm số vị trí khác nhau.
Tổng số phép so sánh không quá K × N × M = 900 nghìn nên cứ thử hết rồi lấy số nhỏ nhất.
''', ['8 3 2\nACGTTGCA\nCAA\nTTT', '4 4 1\nACGT\nGTAC'], _gen, _gen2,
    an=[('1 1 1\nA\nT', 'Vòng chỉ có một ký tự và khác gen mẫu.'), ('5 2 1\nCGGGA\nAC', 'Đoạn giống gen mẫu nằm vắt qua chỗ nối.')],
    lon=[(['300 300 10\n', S(3, 300, 'ACGT'), *(x for i in range(10) for x in ('\n', S(i + 4, 300, 'ACGT')))], 'N, M, K lớn nhất.'),
         (['300 100 10\n', S(14, 300, 'ACGT'), *(x for i in range(10) for x in ('\n', S(i + 15, 100, 'AAAC')))], 'Gen mẫu có nhiều ký tự A.')])


# ---------------------------------------------------------------- Hành trình du lịch
def _tour(r):
    n = r.randint(2, 7)
    cap = [(i, j) if r.random() < 0.5 else (j, i) for i in range(1, n + 1) for j in range(1, i)]
    canh = r.sample(cap, r.randint(1, min(len(cap), n + 3)))
    return '\n'.join([f'{n} {len(canh)}', *(f'{u} {v}' for u, v in canh)])


def _tour2(t):
    (n, _), *canh = dong(t)
    noi = {(u, v) for u, v in canh} | {(v, u) for u, v in canh}
    tim = [(a, b, c, d) for a, b, c, d in permutations(range(1, n + 1), 4) if {(a, b), (b, c), (c, d), (d, a)} <= noi]
    return [min(tim)] if tim else -1


bai('voi12n1-b', 5, 'Tìm chu trình bốn đỉnh', '''
Có N thành phố và M tuyến đường hai chiều, mỗi tuyến nối hai thành phố khác nhau, giữa hai thành phố có nhiều nhất một tuyến.
Một du khách muốn đi từ thành phố a qua b, qua c, qua d rồi trở về a bằng bốn tuyến đường, trong đó a, b, c, d là bốn thành phố khác nhau.
Trong các hành trình như vậy, hãy chọn hành trình có a nhỏ nhất. Nếu còn nhiều cách thì chọn b nhỏ nhất, rồi tới c nhỏ nhất, rồi tới d nhỏ nhất.
Vào: dòng đầu là N và M; M dòng sau, mỗi dòng là hai thành phố được nối với nhau.
Ra: bốn số a, b, c, d trên một dòng, hoặc -1 nếu không có hành trình nào.
Giới hạn: 2 ≤ N ≤ 500, 1 ≤ M ≤ 10000. Các thành phố đánh số từ 1 tới N.
''', '''
def tim(n, ke):
    for a in range(1, n + 1):
        for b in sorted(ke[a]):
            for c in sorted(ke[b]):
                # Thành phố d phải nối với cả c và a
                chung = ke[a] & ke[c]
                if c != a and len(chung) > 1:
                    chung.remove(b)
                    return a, b, c, min(chung)
    return (-1,)


n, m = map(int, input().split())
ke = [set() for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, input().split())
    ke[u].add(v)
    ke[v].add(u)
print(*tim(n, ke))
''', '''
Thử lần lượt a, rồi b trong các thành phố nối với a, rồi c trong các thành phố nối với b, luôn theo thứ tự tăng dần.
Khi đã có a, b, c thì d phải là thành phố nối với cả a và c, và khác b. Lưu các thành phố kề nhau trong tập hợp để lấy phần chung thật nhanh.
Bộ ba a, b, c đầu tiên có d thì in ra luôn. Nếu không có hành trình nào thì hai thành phố bất kỳ có nhiều nhất một thành phố kề chung, nên số bộ ba phải thử không quá N × N.
''', ['5 6\n1 2\n2 3\n3 4\n4 1\n4 5\n1 5', '4 4\n1 2\n2 3\n3 1\n3 4'], _tour, _tour2,
    an=[('2 1\n2 1', 'Chỉ có hai thành phố.'), ('5 6\n1 4\n4 2\n2 5\n5 1\n3 1\n3 2', 'Có nhiều hành trình, phải chọn đúng thứ tự.')],
    lon=[(['500 10000\n', E(3, 500, 10000)], 'M lớn nhất.'), (['500 499\n', T(4, 500, 0)], 'Mạng đường không có vòng nào.'),
         (['500 499\n', *(x for x in (T(5, 499, 1), '\n499 500'))], 'Các thành phố nối thành một hàng dài.'), (['400 399\n', '\n'.join(f'{i} 400' for i in range(1, 400))], 'Mọi tuyến đường đều nối với thành phố 400.')])


# ---------------------------------------------------------------- Điều động
def _dieu(r):
    n = r.randint(1, 6)
    return '\n'.join([str(n), *(f'{r.randint(1, n)} {r.randint(1, 6)}' for _ in range(n))])


def _dieu2(t):
    nguoi = dong(t)[1:]
    return min(max(abs(c - x) * g for (c, g), x in zip(nguoi, vt)) for vt in permutations(range(1, len(nguoi) + 1)))


bai('voi12n1-c', 5, 'Tìm kiếm nhị phân theo đáp án, xếp lịch tham lam', '''
Trên một con phố thẳng có N ngã tư đánh số từ 1 tới N, hai ngã tư liền nhau cách nhau đúng một dãy nhà. N cảnh sát đang đứng ở các ngã tư, có thể có nhiều người ở cùng một chỗ. Người thứ i đang ở ngã tư C_i và đi hết một dãy nhà trong T_i giây.
Tất cả xuất phát cùng lúc để cuối cùng mỗi ngã tư có đúng một cảnh sát. Tìm thời gian ít nhất để mọi người đều tới vị trí.
Vào: dòng đầu là N; N dòng sau, mỗi dòng gồm hai số C_i và T_i.
Ra: số giây ít nhất.
Giới hạn: 1 ≤ N ≤ 2000, 1 ≤ C_i ≤ N, 1 ≤ T_i ≤ 10^4.
''', '''
import heapq

n = int(input())
nguoi = [tuple(map(int, input().split())) for _ in range(n)]


def kip(gio):
    """Sau gio giây, có thể xếp mỗi ngã tư một người không."""
    # tu[x]: những người tới được ngã tư x mà không tới được ngã tư x - 1, ghi lại nơi xa nhất họ tới được
    tu = [[] for _ in range(n + 1)]
    for c, t in nguoi:
        xa = gio // t
        tu[max(1, c - xa)].append(c + xa)
    ranh = []
    for x in range(1, n + 1):
        for den in tu[x]:
            heapq.heappush(ranh, den)
        # Chọn người sắp hết khả năng đi tiếp nhất
        if not ranh or heapq.heappop(ranh) < x:
            return False
    return True


thap = 0
cao = 10 ** 4 * n
while thap < cao:
    giua = (thap + cao) // 2
    if kip(giua):
        cao = giua
    else:
        thap = giua + 1
print(thap)
''', '''
Có nhiều thời gian hơn thì càng dễ xếp, nên tìm kiếm nhị phân số giây ít nhất.
Với một số giây cho trước, người thứ i tới được mọi ngã tư cách C_i không quá (số giây chia nguyên cho T_i). Vậy mỗi người ứng với một đoạn ngã tư.
Cần chọn cho mỗi ngã tư một người có đoạn chứa nó. Xét các ngã tư từ trái sang phải, trong những người tới được thì chọn người có đầu phải nhỏ nhất, vì người đó ít lựa chọn về sau nhất. Dùng hàng đợi ưu tiên để lấy ra người này. Nếu không còn ai tới được thì số giây chưa đủ.
''', ['3\n1 2\n1 5\n2 3', '2\n1 4\n2 9'], _dieu, _dieu2,
    an=[('1\n1 10000', 'Chỉ có một người và đã đứng đúng chỗ.'), ('4\n4 1\n4 1\n4 1\n4 1', 'Mọi người cùng đứng ở ngã tư cuối.')],
    lon=[(['2000\n', L(3, 2000, [1, 2000], [1, 10000])], 'N lớn nhất.'), (['2000\n', L(4, 2000, [1, 1], [9999, 10000])], 'Mọi người cùng ở ngã tư đầu, phải đi rất xa.')],
    ten={'C': '[d[0] for d in dong[1:]]', 'T': '[d[1] for d in dong[1:]]'})
