"""VOI 2008. Bài 1 (Trò chơi với dãy số) trùng bài b13-61 trong Kho."""
from kit import A, R, bai, so


# ---------------------------------------------------------------- Lò cò
def _nhay(r):
    n = r.randint(1, 9)
    return f"{n}\n{' '.join(str(r.randint(1, r.choice([8, 20]))) for _ in range(n))}"


def _nhay2(t):
    n, *a = so(t)
    ke = {i: {k for k in range(n) for j in range(n) if j != i and a[k] == a[i] + a[j]} for i in range(n)}

    def dai(i):
        return 1 + max(map(dai, ke[i]), default=0)
    return max(map(dai, range(n)))


bai('voi08-b', 5, 'Quy hoạch động trên dãy đã sắp xếp', '''
Trên sân có N vòng tròn, vòng tròn thứ i ghi số nguyên dương A_i. Người chơi đang đứng ở vòng tròn i thì được nhảy sang vòng tròn k nếu có một vòng tròn j khác i sao cho A_k = A_i + A_j.
Người chơi được chọn vòng tròn bắt đầu tùy ý rồi nhảy liên tiếp cho tới khi muốn dừng. Hãy tìm hành trình đi qua nhiều vòng tròn nhất.
Vào: dòng đầu là N; dòng hai là N số của dãy A.
Ra: số vòng tròn nhiều nhất trên một hành trình, tính cả vòng tròn bắt đầu.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ A_i ≤ 10^9.
''', '''
n = int(input())
a = sorted(map(int, input().split()))
so_lan = {}
for x in a:
    so_lan[x] = so_lan.get(x, 0) + 1
# dai[k]: số vòng tròn nhiều nhất của hành trình kết thúc ở vòng tròn k
dai = [1] * n
for k in range(n):
    for i in range(k):
        # Cần một vòng tròn khác i ghi đúng số này
        can = a[k] - a[i]
        if can in so_lan and dai[i] >= dai[k]:
            if can != a[i] or so_lan[can] > 1:
                dai[k] = dai[i] + 1
print(max(dai))
''', '''
Các số đều dương nên mỗi lần nhảy, số ở vòng tròn mới luôn lớn hơn số ở vòng tròn cũ. Hãy sắp xếp các số tăng dần.
Gọi dai[k] là số vòng tròn nhiều nhất của một hành trình kết thúc ở vòng tròn k. Vòng tròn đứng trước k trên hành trình là một vòng tròn i có số nhỏ hơn.
Nhảy được từ i sang k khi có vòng tròn khác i ghi số A_k - A_i. Dùng từ điển đếm số lần xuất hiện để kiểm tra ngay. Nếu A_k - A_i bằng chính A_i thì phải có ít nhất hai vòng tròn ghi số đó.
''', ['6\n1 2 3 4 7 20', '3\n5 10 40'], _nhay, _nhay2,
    an=[('1\n1000000000', 'Chỉ có một vòng tròn.'), ('3\n4 4 8', 'Có hai vòng tròn ghi số 4 nên nhảy được tới số 8.')],
    lon=[(['1000\n', A(1000, 1, 1)], 'Các số từ 1 tới 1000.'), (['1000\n', A(1000, 1000000, 999000)], 'Các số cách đều nhau.'), (['1000\n', R(3, 1000, 1, 5000)], 'N = 1000.')])


# ---------------------------------------------------------------- Quà tết
def _banh(r):
    k = r.randint(1, 4)
    o = r.sample([(i, j) for i in range(2 ** k) for j in range(2 ** k)], 2)
    return f'{k}\n{o[0][0]} {o[0][1]}\n{o[1][0]} {o[1][1]}'


def _banh2(t):
    k, p, q, u, v = so(t)
    canh = 2 ** k
    chong = [[[(i, j)] for j in range(canh)] for i in range(canh)]
    while canh > 1:
        canh //= 2
        chong = [[chong[2 * canh - 1 - i][j][::-1] + chong[i][j] for j in range(2 * canh)] for i in range(canh)]
        chong = [[hang[canh - 1 - j][::-1] + hang[canh + j] for j in range(canh)] for hang in chong]
    return f'{chong[0][0].index((p, q)) + 1} {chong[0][0].index((u, v)) + 1}'


bai('voi08-c', 5, 'Mô phỏng gấp giấy, theo dõi vị trí', '''
Một tấm bánh mỏng hình vuông được chia thành 2^K hàng và 2^K cột ô vuông, hàng đánh số từ 0 từ trên xuống, cột đánh số từ 0 từ trái sang. Hai đồng xu được giấu trong hai ô khác nhau.
Đầu bếp gấp bánh K lượt. Mỗi lượt gồm hai lần gấp: gấp nửa dưới lên úp lên trên nửa trên, sau đó gấp nửa bên trái sang úp lên trên nửa bên phải. Sau K lượt, các ô chồng khít lên nhau thành một chồng. Đầu bếp phát từng ô cho khách theo thứ tự từ trên xuống dưới, khách thứ nhất nhận ô trên cùng.
Hai đồng xu sẽ tới tay khách thứ mấy?
Vào: dòng đầu là K; dòng hai gồm hai số là hàng và cột của ô chứa đồng xu thứ nhất; dòng ba gồm hai số là hàng và cột của ô chứa đồng xu thứ hai.
Ra: hai số trên một dòng: số thứ tự của khách nhận đồng xu thứ nhất và của khách nhận đồng xu thứ hai.
Giới hạn: 1 ≤ K ≤ 40.
''', '''
def khach(k, hang, cot):
    canh = 2 ** k
    day = 1
    # tren: số lớp bánh nằm phía trên ô chứa đồng xu, day: số lớp của cả chồng
    tren = 0
    for _ in range(k):
        canh //= 2
        # Gấp nửa dưới lên: nửa dưới bị lật ngược và nằm trên
        if hang >= canh:
            hang = 2 * canh - 1 - hang
            tren = day - 1 - tren
        else:
            tren += day
        day *= 2
        # Gấp nửa trái sang phải: nửa trái bị lật ngược và nằm trên
        if cot < canh:
            cot = canh - 1 - cot
            tren = day - 1 - tren
        else:
            cot -= canh
            tren += day
        day *= 2
    return tren + 1


k = int(input())
p, q = map(int, input().split())
u, v = map(int, input().split())
print(khach(k, p, q), khach(k, u, v))
''', '''
Bánh có tới 4^40 ô nên không thể gấp cả tấm. Chỉ cần theo dõi từng ô chứa đồng xu.
Với mỗi đồng xu, nhớ ba điều: hàng, cột của nó trên chồng bánh hiện tại và có bao nhiêu lớp bánh nằm phía trên.
Mỗi lần gấp, phần bị gấp lật ngược lại rồi nằm lên trên: vị trí lấy đối xứng qua nếp gấp, số lớp phía trên đổi từ x thành (số lớp - 1 - x). Phần còn lại giữ nguyên chỗ nhưng có thêm cả một chồng đè lên. Gấp xong thì số lớp tăng gấp đôi. Đáp án là số lớp phía trên cộng 1.
''', ['1\n0 0\n1 1', '2\n0 3\n2 1'], _banh, _banh2,
    an=[('1\n0 1\n1 0', 'Bánh chỉ có 4 ô.'), ('3\n7 0\n0 7', 'Hai góc đối diện của tấm bánh.')],
    lon=[('40\n0 0\n1099511627775 1099511627775', 'K = 40: không thể gấp cả tấm bánh.'), ('40\n549755813888 549755813887\n123456789012 987654321098', 'Hai ô nằm sát nếp gấp và nằm ở giữa.')])
