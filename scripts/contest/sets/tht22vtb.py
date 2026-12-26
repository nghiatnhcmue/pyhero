"""Tin học trẻ 2022 Bà Rịa - Vũng Tàu, bảng B. Tóm tắt đề: hackmd.io/@algitect/thtbbrvt2022. PyHero viết lại đề, lời giải và test."""
from itertools import combinations

from kit import L, X, bai, bo_de, dong

bo_de('tht22vtb', 'Tin học trẻ 2022 Bà Rịa - Vũng Tàu, bảng B', 'tre', 2022, 90, [('Tích nguyên tố', 40), ('Giao lưu', 30), ('Đội tuyển Tin học', 30)])


def _tnt2(t):
    n = int(t)
    p = [x for x in range(2, n) if all(x % d for d in range(2, x))]
    return ' '.join(map(str, max(((a * b, a, b) for a, b in combinations(p, 2) if a * b <= n))[1:]))


bai('tht22vtb-a', 5, 'Sàng nguyên tố, tìm kiếm nhị phân', '''
Một mảnh vườn hình chữ nhật được lát bằng các viên gạch vuông bằng nhau. Số viên gạch theo chiều rộng và số viên gạch theo chiều dài là hai số nguyên tố khác nhau.
Bác Hai có N viên gạch, dùng không hết cũng được. Bác muốn lát mảnh vườn có nhiều viên gạch nhất.
Hãy cho biết số viên gạch theo chiều rộng và theo chiều dài của mảnh vườn đó.
Vào: một dòng là số N.
Ra: một dòng gồm hai số cần tìm, số nhỏ viết trước.
Giới hạn: 6 ≤ N ≤ 10^6.
''', '''
from bisect import bisect_right

def nguyen_to_den(cao):
    la = [True] * (cao + 1)
    for p in range(2, int(cao ** 0.5) + 1):
        if la[p]:
            la[p * p::p] = [False] * len(range(p * p, cao + 1, p))
    return [x for x in range(2, cao + 1) if la[x]]

n = int(input())
ds = nguyen_to_den(n // 2)
tot = (0, 0, 0)
for rong in ds:
    if rong * rong > n:
        break
    # Chiều dài là số nguyên tố lớn nhất không vượt quá n // rong
    dai = ds[bisect_right(ds, n // rong) - 1]
    if dai > rong:
        tot = max(tot, (rong * dai, rong, dai))
print(tot[1], tot[2])
''', '''
Chiều dài nhiều nhất là N // 2, vì chiều rộng ít nhất là 2. Hãy lập danh sách các số nguyên tố tới N // 2 bằng cách sàng.
Thử từng chiều rộng là số nguyên tố P. Khi đã chọn P thì chiều dài nên là số nguyên tố lớn nhất không vượt quá N // P.
Danh sách số nguyên tố đã xếp tăng dần nên tìm số này rất nhanh bằng bisect_right.
Chiều rộng nhỏ hơn chiều dài nên P x P phải nhỏ hơn N, chỉ có vài trăm số P cần thử. Nhớ bỏ trường hợp số tìm được không lớn hơn P.
''', ['20', '6', '25'], lambda r: str(r.randint(6, 90)), _tnt2,
    an=[('9', 'Hai số nguyên tố phải khác nhau.'), ('49', 'N là bình phương của một số nguyên tố.')],
    lon=[('1000000', 'N lớn nhất.'), ('994009', 'N là bình phương của một số nguyên tố lớn.')],
    ngoai=('P',))

bai('tht22vtb-b', 4, 'Đếm số người đang có mặt', '''
Trường em mời học sinh các trường bạn tới giao lưu. Bảo vệ ghi lại N lượt ra vào cổng theo thứ tự thời gian: ghi số 1 nếu có một học sinh trường bạn đi vào, ghi số 0 nếu có một học sinh trường bạn đi ra.
Lúc đầu chưa có học sinh trường bạn nào ở trong trường. Hỏi lúc đông nhất có bao nhiêu học sinh trường bạn ở trong trường?
Vào: dòng đầu là số N; dòng hai gồm N số A_i là các lượt ra vào.
Ra: số học sinh trường bạn vào lúc đông nhất.
Giới hạn: 1 ≤ N ≤ 100000, 0 ≤ A_i ≤ 1. Người đi ra luôn là người đã đi vào trước đó.
''', '''
n = int(input())
a = list(map(int, input().split()))
dang_co = 0
dong_nhat = 0
for x in a:
    if x == 1:
        dang_co += 1
        dong_nhat = max(dong_nhat, dang_co)
    else:
        dang_co -= 1
print(dong_nhat)
''', '''
Dùng một biến để giữ số học sinh đang ở trong trường, lúc đầu bằng 0.
Đọc lần lượt từng lượt: gặp số 1 thì tăng biến lên, gặp số 0 thì giảm biến đi.
Dùng thêm một biến nữa để nhớ giá trị lớn nhất từng có. Chỉ cần cập nhật khi vừa có người đi vào, vì lúc có người đi ra thì số người giảm.
Đừng in ra số người ở thời điểm cuối cùng, vì lúc đông nhất có thể đã qua từ trước.
''', ['8\n1 1 0 1 1 0 0 0', '1\n1', '4\n1 0 1 0'], lambda r: _ravao(r, r.randint(1, 12)), lambda t: max(sum(1 if x else -1 for x in dong(t)[1][:i]) for i in range(1, dong(t)[0][0] + 1)),
    an=[('6\n1 1 1 0 0 0', 'Đông nhất ở giữa buổi.')],
    lon=[(['100000\n', X(50000, '1', ' '), ' ', X(50000, '0', ' ')], 'Tất cả vào rồi mới ra.'), (['100000\n', X(25000, '1 1 1 0', ' ')], 'Lúc cuối cùng là lúc đông nhất.')],
    ten={'A': 'dong[1]'})


def _ravao(r, n):
    ra, co = [], 0
    for _ in range(n):
        x = 1 if co == 0 else r.randint(0, 1)
        co += 1 if x else -1
        ra.append(x)
    return f"{n}\n{' '.join(map(str, ra))}"


def _doi2(t):
    _, *q = dong(t)
    cao = max(r for _, r in q)
    return max(sum(sum(l <= x < r for l, r in c) == 1 for x in range(cao)) for k in range(1, len(q) + 1) for c in combinations(q, k))


bai('tht22vtb-c', 5, 'Quy hoạch động trên các đoạn thời gian', '''
Đội tuyển Tin học chỉ có một máy tính. Có N bạn đăng ký lịch tập, bạn thứ i muốn ngồi trong phòng máy từ phút L_i đến phút R_i, tức là R_i - L_i phút.
Phút nào có đúng một bạn trong phòng thì phút đó được tính là hiệu quả. Phút nào có từ hai bạn trở lên thì các bạn nói chuyện nên không hiệu quả, phút không có ai cũng không tính.
Thầy giáo sẽ chọn một số bạn trong danh sách, các bạn được chọn phải theo đúng lịch đã đăng ký. Hỏi tổng số phút hiệu quả nhiều nhất là bao nhiêu?
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng gồm hai số L_i và R_i.
Ra: tổng số phút hiệu quả nhiều nhất.
Giới hạn: 1 ≤ N ≤ 1000, 0 ≤ L_i < R_i ≤ 10^9.
''', '''
def nhieu_nhat(lich):
    lich.sort(key=lambda x: x[1])
    # tot[i]: số phút hiệu quả nhiều nhất khi bạn thứ i là người về muộn nhất trong các bạn được chọn
    tot = []
    for l, r in lich:
        hay = r - l
        for truoc, (_, ve) in zip(tot, lich):
            if ve > l:
                # Từ phút l đến phút ve có hai bạn: bớt phần của bạn trước, chỉ thêm phần sau phút ve
                truoc += l + r - 2 * ve
            else:
                truoc += r - l
            if truoc > hay:
                hay = truoc
        tot.append(hay)
    return max(tot)

n = int(input())
print(nhieu_nhat([tuple(map(int, input().split())) for _ in range(n)]))
''', '''
Trong cách chọn tốt nhất không cần có lúc nào ba bạn cùng ngồi: khi đó bạn ở giữa không đem lại phút hiệu quả nào, bỏ bạn đó đi cũng không thiệt. Vì vậy chỉ cần để ý hai bạn liền nhau.
Sắp xếp các bạn theo giờ về. Gọi TOT[i] là số phút hiệu quả nhiều nhất khi bạn i là người về muộn nhất trong các bạn được chọn.
Nếu bạn được chọn ngay trước là bạn j đã về trước khi bạn i tới thì được thêm cả R_i - L_i phút.
Nếu bạn j còn ngồi khi bạn i tới thì khoảng từ L_i đến R_j có hai bạn: phải bớt đi khoảng này ở phần của bạn j, và bạn i chỉ có thêm R_i - R_j phút. Thử mọi bạn j rồi lấy kết quả tốt nhất.
''', ['3\n0 6\n5 11\n10 15', '2\n1 9\n2 4', '4\n3 8\n0 4\n7 12\n20 21'], lambda r: '\n'.join([str(n := r.randint(1, 6)), *(f'{(l := r.randint(0, 12))} {l + r.randint(1, 9)}' for _ in range(n))]), _doi2,
    an=[('1\n0 1', 'Chỉ có một bạn.'), ('2\n0 5\n5 9', 'Bạn sau tới đúng lúc bạn trước về.')],
    lon=[(['1000\n0 1000000000\n', L(3, 999, [0, 499999999], [500000000, 1000000000])], 'N lớn nhất.'), (['1000\n', '\n'.join(f'{i * 900} {i * 900 + 1000}' for i in range(1000))], 'Hai bạn liền nhau chung một ít thời gian.')],
    ten={'L': '[x[0] for x in dong[1:]]', 'R': '[x[1] for x in dong[1:]]'})
