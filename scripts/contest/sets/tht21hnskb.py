"""Tin học trẻ Hà Nội 2020-2021, vòng sơ khảo, bảng B. Tóm tắt đề: github.com/vietthanh30/hsg-tin."""
from kit import D, R, W, X, bai, bo_de, dong

bo_de('tht21hnskb', 'Tin học trẻ 2021 Hà Nội, vòng sơ khảo, bảng B', 'tre', 2021, 60, [('Đếm trứng', 100), ('Đoạn cân bằng', 100)])


bai('tht21hnskb-a', 4, 'Phép nhân với số lớn', '''
Trang trại xếp trứng vào khay, mỗi khay đúng 12 quả. Hôm nay trang trại xếp đầy N khay, không còn quả nào lẻ.
Hỏi trang trại có bao nhiêu quả trứng?
Vào: một dòng là số N.
Ra: số quả trứng.
Giới hạn: 1 ≤ N ≤ 10^9.
''', '''
n = int(input())
print(n * 12)
''', '''
Mỗi khay có 12 quả, có N khay giống nhau.
Hãy nhớ đổi dữ liệu nhập sang số nguyên. Nếu để nguyên chuỗi rồi nhân với 12 thì chuỗi bị lặp lại 12 lần.
Đáp án là N × 12.
''', ['3', '10'], lambda r: str(r.randint(1, 500)), lambda t: sum(int(t) for _ in range(12)),
    an=[('1', 'Chỉ có một khay.'), ('1000000000', 'Nhiều khay nhất.')])


# ---------------------------------------------------------------- Đoạn cân bằng
def _cb(r):
    n = r.randint(1, 8)
    q = r.randint(1, n)
    return f"{n} {q}\n{' '.join(str(r.randint(-2, 2)) for _ in range(n))}\n{' '.join(map(str, r.sample(range(1, n + 1), q)))}"


def _cb2(t):
    (n, _), a, p = dong(t)
    doan = [(i, j) for i in range(n) for j in range(i, n) if sum(a[i:j + 1]) == 0]
    return [sum(i < x <= j + 1 for i, j in doan) for x in p]


bai('tht21hnskb-b', 5, 'Tổng cộng dồn và cập nhật khi dịch một bước', '''
Cho dãy gồm N số nguyên A_1, A_2, ..., A_N. Một đoạn gồm các số đứng liền nhau được gọi là đoạn cân bằng nếu tổng các số trong đoạn bằng 0.
Có Q câu hỏi. Mỗi câu hỏi cho vị trí P, hãy đếm số đoạn cân bằng có chứa vị trí P.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; dòng ba gồm Q số P.
Ra: Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 50000, 1 ≤ Q ≤ 250, -10^9 ≤ A_i ≤ 10^9, 1 ≤ P ≤ N.
''', '''
n, q = map(int, input().split())
a = list(map(int, input().split()))
p = list(map(int, input().split()))
cong = [0]
for x in a:
    cong.append(cong[-1] + x)
# Số lần mỗi tổng cộng dồn xuất hiện ở bên trái và bên phải vị trí đang xét
trai, phai = {}, {}
for x in cong:
    phai[x] = phai.get(x, 0) + 1
dem = [0]
for x in cong[:n]:
    # Tổng cộng dồn x chuyển từ bên phải sang bên trái
    phai[x] -= 1
    dem.append(dem[-1] + phai[x] - trai.get(x, 0))
    trai[x] = trai.get(x, 0) + 1
for i in p:
    print(dem[i])
''', '''
Gọi C_i là tổng của i số đầu tiên. Đoạn từ vị trí l + 1 tới vị trí r có tổng bằng 0 đúng khi C_l = C_r.
Đoạn này chứa vị trí P khi l < P ≤ r. Vậy cần đếm số cặp l, r có C_l = C_r, với l nằm bên trái và r nằm từ P trở đi.
Tính lại từ đầu cho từng vị trí thì chậm. Khi chuyển từ vị trí P - 1 sang vị trí P, chỉ có một chỉ số là P - 1 chuyển từ bên phải sang bên trái.
Gọi v = C_{P-1}. Trước khi chuyển, bên trái có a tổng bằng v, bên phải có b tổng bằng v (tính cả nó). Số cặp ứng với v đổi từ a × b thành (a + 1) × (b - 1), tức là tăng thêm b - 1 - a. Các giá trị khác giữ nguyên, nên mỗi bước chỉ cần một phép cộng.
''', ['5 3\n1 -1 2 -2 0\n1 3 5', '3 1\n4 5 6\n2'], _cb, _cb2,
    an=[('1 1\n0\n1', 'Một số 0 cũng là đoạn cân bằng.'), ('2 2\n1000000000 -1000000000\n1 2', 'Hai số rất lớn có tổng bằng 0.')],
    lon=[(['50000 250\n', X(50000, '0', ' '), '\n1 50000 ', D(3, 248, 2, 49999)], 'Mọi đoạn đều cân bằng.'), (['50000 250\n', W(4, 50000, '1|-1'), '\n', D(5, 250, 1, 50000)], 'Các số 1 và -1 xen kẽ ngẫu nhiên.'), (['50000 250\n', R(6, 50000, -1000000000, 1000000000), '\n', D(7, 250, 1, 50000)], 'Các số rất lớn, hầu như không có đoạn cân bằng.')],
    ngoai=('C', 'l', 'r', 'v', 'a', 'b'))
