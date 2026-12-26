"""Tuyển sinh lớp 10 chuyên Tin Vĩnh Phúc 2025. Tóm tắt đề: hackmd.io/@8ZQzNxH3SBuqL4NnTjO-iQ/S1hXXGfCJe."""
from itertools import combinations, permutations

from kit import A, P, R, X, bai, bo_de, dong, so

bo_de('ts10vp25', 'Vào lớp 10 chuyên Tin Vĩnh Phúc 2025', 'khu-vuc', 2025, 150, [('Quà', 2.5), ('Tàu điện', 2.5), ('Trò chơi', 2.5), ('Chọn', 2.5)])


bai('ts10vp25-a', 4, 'Tính phần còn thiếu', '''
Ba túi quà đang có A, B, C cái kẹo. Muốn tặng được thì mỗi túi phải có ít nhất K cái kẹo.
Hỏi cần mua thêm ít nhất bao nhiêu cái kẹo? Không được lấy kẹo từ túi này bỏ sang túi khác.
Vào: một dòng gồm bốn số A, B, C, K.
Ra: số kẹo ít nhất phải mua thêm.
Giới hạn: 1 ≤ A, B, C, K ≤ 10^9.
''', '''
*tui, k = map(int, input().split())
print(sum(max(0, k - x) for x in tui))
''', '''
Tính riêng cho từng túi rồi cộng lại, vì các túi không ảnh hưởng tới nhau.
Túi có X cái kẹo mà X nhỏ hơn K thì cần thêm K - X cái. Túi đã đủ thì không cần thêm.
Hai trường hợp này viết gọn được bằng max(0, K - X). Đừng quên số 0, nếu không thì túi thừa kẹo sẽ làm giảm tổng.
''', ['3 8 5 6', '9 9 9 4'], lambda r: ' '.join(str(r.randint(1, 12)) for _ in range(4)), lambda t: (lambda a: sum(len(range(x, a[3])) for x in a[:3]))(so(t)),
    an=[('1 1 1 1', 'Các số nhỏ nhất.'), ('5 5 4 5', 'Chỉ thiếu một cái kẹo.')],
    lon=[('1 1 1 1000000000', 'Phải mua thêm rất nhiều.'), ('1000000000 1000000000 1000000000 999999999', 'Mọi túi đều đã đủ.')],
    ten={'A': 'dong[0][0]', 'B': 'dong[0][1]', 'C': 'dong[0][2]'}, ngoai=('X',))


def _td(r):
    n = r.randint(1, 6)
    return f"{n} {r.randint(1, 10)} {r.randint(1, 7)}\n{' '.join(str(r.randint(1, 40)) for _ in range(n))}"


def _td2(t):
    (_, dau, cach), s = dong(t)
    ra = []
    for x in s:
        so_hieu, gio = 1, dau
        while gio < x:
            so_hieu, gio = so_hieu + 1, gio + cach
        ra.append(so_hieu)
    return ra


bai('ts10vp25-b', 4, 'Phép chia làm tròn lên', '''
Ở ga, chuyến tàu số 1 chạy vào phút thứ T. Sau đó cứ D phút lại có một chuyến: chuyến số 2 chạy vào phút thứ T + D, chuyến số 3 chạy vào phút thứ T + 2 × D, và cứ thế tiếp tục mãi.
Có N hành khách, người thứ i tới ga vào phút thứ S_i và lên chuyến tàu đầu tiên chạy vào đúng phút đó hoặc sau đó.
Hãy cho biết mỗi hành khách đi chuyến tàu số mấy.
Vào: dòng đầu là N, T, D; dòng hai gồm N số S_i.
Ra: N dòng, dòng thứ i là số của chuyến tàu mà người thứ i đi.
Giới hạn: 1 ≤ N ≤ 250, 1 ≤ T, D, S_i ≤ 10^9.
''', '''
n, t, d = map(int, input().split())
s = list(map(int, input().split()))
for x in s:
    if x <= t:
        print(1)
    else:
        # Số khoảng D phút phải chờ thêm, làm tròn lên
        print((x - t + d - 1) // d + 1)
''', '''
Hành khách tới trước hoặc đúng lúc chuyến số 1 chạy thì đi chuyến số 1.
Người tới sau thì tính xem đã qua bao nhiêu phút kể từ chuyến số 1: đó là S - T phút. Cứ D phút có thêm một chuyến, nên lấy S - T chia cho D rồi làm tròn lên thì biết phải chờ thêm mấy chuyến.
Làm tròn lên bằng số nguyên: cộng thêm D - 1 rồi chia lấy phần nguyên.
Đi qua từng chuyến một để tìm thì quá chậm, vì số chuyến tàu có thể tới một tỉ.
''', ['5 10 15\n3 10 11 25 26', '1 7 1\n9'], _td, _td2,
    an=[('1 1 1\n1', 'Các số nhỏ nhất.'), ('2 1000000000 1000000000\n1000000000 1', 'Chuyến đầu tiên chạy rất muộn.')],
    lon=[(['250 1 1\n1000000000 ', R(3, 249, 1, 1000000000)], 'Nhiều hành khách nhất, mỗi phút một chuyến.'), (['250 12345 600\n', R(4, 250, 1, 1000000000)], 'Các chuyến cách nhau 600 phút.')])


def _dc(r):
    n = r.randint(1, 4)
    a = list(range(1, 2 * n + 1))
    r.shuffle(a)
    return f"{n}\n{' '.join(map(str, a))}"


def _dc2(t):
    (n,), a = dong(t)
    return max(sum(x > y for x, y in zip(p, a[n:])) for p in permutations(a[:n]))


bai('ts10vp25-c', 5, 'Tham lam: thắng bằng lá vừa đủ lớn', '''
Có 2 × N tấm thẻ ghi các số từ 1 tới 2 × N, mỗi số đúng một tấm. Bờm giữ N tấm đầu tiên, Cuội giữ N tấm còn lại.
Hai bạn chơi N ván. Mỗi ván, mỗi bạn đưa ra một tấm thẻ chưa dùng, ai có số lớn hơn thì thắng ván đó.
Nếu gặp may nhất, Bờm thắng được nhiều nhất bao nhiêu ván?
Vào: dòng đầu là N; dòng hai gồm 2 × N số ghi trên các tấm thẻ, N số đầu là thẻ của Bờm.
Ra: số ván Bờm thắng nhiều nhất.
Giới hạn: 1 ≤ N ≤ 50000.
''', '''
n = int(input())
the = list(map(int, input().split()))
cua_bom = set(the[:n])
thang = 0
# cho: số thẻ nhỏ hơn của Cuội chưa bị tấm thẻ nào của Bờm thắng
cho = 0
for x in range(1, 2 * n + 1):
    if x not in cua_bom:
        cho += 1
    elif cho > 0:
        cho -= 1
        thang += 1
print(thang)
''', '''
Muốn thắng nhiều ván thì đừng dùng thẻ lớn để thắng một thẻ quá nhỏ. Mỗi tấm thẻ của Bờm nên thắng một tấm thẻ của Cuội nhỏ hơn nó.
Hãy đi qua các số từ nhỏ tới lớn. Gặp thẻ của Cuội thì ghi thêm một thẻ đang chờ bị thắng. Gặp thẻ của Bờm mà đang có thẻ chờ thì Bờm thắng một ván và bớt đi một thẻ chờ.
Thẻ của Bờm gặp lúc không có thẻ nào chờ thì nhỏ hơn mọi thẻ còn lại của Cuội, không thể thắng ván nào.
Để biết nhanh một số là thẻ của ai, hãy đưa thẻ của Bờm vào một tập hợp (set).
''', ['3\n2 4 5 1 3 6', '2\n3 4 1 2', '2\n1 2 3 4'], _dc, _dc2,
    an=[('1\n1 2', 'Một ván, Bờm thua.'), ('1\n2 1', 'Một ván, Bờm thắng.')],
    lon=[(['50000\n', P(3, 100000)], 'N lớn nhất.'), (['50000\n', A(50000, 2, 2), ' ', A(50000, 1, 2)], 'Bờm giữ các số chẵn nên thắng hết.'), (['50000\n', A(50000, 1, 2), ' ', A(50000, 2, 2)], 'Bờm giữ các số lẻ.')],
    ten={'N': 'dong[0][0]'})


def _ch(r):
    n = r.randint(1, 10)
    toi_da = (n + 1) // 2
    q = r.randint(1, 3)
    return f"{n} {q}\n{' '.join(str(r.randint(1, 20)) for _ in range(n))}\n{' '.join(str(r.randint(1, toi_da)) for _ in range(q))}"


def _ch2(t):
    (n, _), a, hoi = dong(t)
    return [max(sum(a[i] for i in c) for c in combinations(range(n), k) if all(y - x > 1 for x, y in zip(c, c[1:]))) for k in hoi]


bai('ts10vp25-d', 5, 'Tham lam có thể đổi ý, dùng hàng đợi ưu tiên', '''
Trong vườn có N cây ăn quả trồng thành một hàng, cây thứ i cho A_i quả. Để cây còn sức, không được hái quả ở hai cây đứng cạnh nhau.
Có Q câu hỏi. Mỗi câu hỏi cho số K: nếu hái quả ở đúng K cây thì được nhiều nhất bao nhiêu quả?
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; dòng ba gồm Q số K.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 20000, 1 ≤ Q ≤ 150, 1 ≤ A_i ≤ 10^9. Mọi số K đều từ 1 tới (N + 1) // 2 nên luôn có cách hái.
''', '''
import heapq


def tong_lon_nhat(a, nhieu):
    """tong[k]: tổng lớn nhất khi chọn đúng k cây, với k không vượt quá nhieu."""
    n = len(a)
    # Thêm hai cây ảo ở hai đầu, không bao giờ được chọn
    am = -10 ** 15
    gia = [am, *a, am]
    trai = [max(0, i - 1) for i in range(n + 2)]
    phai = [min(n + 1, i + 1) for i in range(n + 2)]
    xoa = [False] * (n + 2)
    cho = [(-gia[i], i) for i in range(1, n + 1)]
    heapq.heapify(cho)
    tong = [0]
    while len(tong) <= nhieu:
        g, i = heapq.heappop(cho)
        if xoa[i]:
            continue
        tong.append(tong[-1] - g)
        # Gộp cây i với hai cây bên cạnh: chọn lại lần nữa nghĩa là bỏ i, lấy hai cây kia
        t, p = trai[i], phai[i]
        gia[i] = gia[t] + gia[p] - gia[i]
        xoa[t] = xoa[p] = True
        trai[i], phai[i] = trai[t], phai[p]
        phai[trai[i]] = i
        trai[phai[i]] = i
        heapq.heappush(cho, (-gia[i], i))
    return tong


n, q = map(int, input().split())
a = list(map(int, input().split()))
k = list(map(int, input().split()))
tong = tong_lon_nhat(a, max(k))
for x in k:
    print(tong[x])
''', '''
Cứ chọn cây nhiều quả nhất rồi bỏ hai cây bên cạnh thì có thể sai. Ví dụ dãy 8, 9, 8: chọn 1 cây thì lấy 9, nhưng chọn 2 cây thì phải bỏ 9 để lấy hai số 8.
Cần một cách để đổi ý. Sau khi chọn cây i, gộp nó với hai cây bên cạnh thành một cây mới, số quả bằng tổng hai cây bên cạnh trừ đi số quả của cây i.
Nếu sau này chọn cây gộp này thì tổng tăng thêm đúng bằng: bỏ cây i, lấy hai cây bên cạnh. Số cây được chọn vẫn tăng thêm 1.
Dùng hàng đợi ưu tiên để luôn lấy ra cây có số quả lớn nhất, và hai danh sách ghi cây đứng bên trái, bên phải của mỗi cây để gộp nhanh.
Mỗi bước cho kết quả của thêm một giá trị K, nên tính một lần là trả lời được mọi câu hỏi.
''', ['5 3\n8 9 8 1 2\n1 2 3', '4 2\n5 1 1 5\n2 1'], _ch, _ch2,
    an=[('1 1\n1\n1', 'Chỉ có một cây.'), ('2 1\n3 7\n1', 'Hai cây, chỉ được hái một.')],
    lon=[(['20000 150\n', R(3, 20000, 1, 1000000000), '\n10000 1 ', R(4, 148, 1, 10000)], 'N và Q lớn nhất.'), (['19999 3\n', X(19999, '1000000000', ' '), '\n10000 9999 5000'], 'Mọi cây đều cho nhiều quả nhất.'), (['20000 4\n', A(20000, 1, 7), '\n1 10000 9999 300'], 'Số quả tăng dần.')],
    ten={'Q': 'dong[0][1]'})
