"""Siêu cúp Olympic Tin học Sinh viên 2022. PyHero viết lại đề, lời giải và test. Bài 2 và bài 3 trong đề gốc là bài hỏi đáp với máy chấm."""
from functools import lru_cache

from kit import R, S, bai, dong


def _xd(r):
    def chu(d=5):
        return ''.join(r.choice('ab') for _ in range(r.randint(1, d)))
    co = [chu() for _ in range(r.randint(1, 4))]
    ra, thao_tac = [str(len(co)), *co], []
    for _ in range(r.randint(1, 7)):
        k = r.choice('iqqe' if co else 'iq')
        if k == 'e':
            x = r.choice(co)
            co.remove(x)
        else:
            x = chu(5 if k == 'i' else 3)
            if k == 'i':
                co.append(x)
        thao_tac.append(f'{k} {x}')
    thao_tac.append(f'q {chu(2)}')
    return '\n'.join([*ra, str(len(thao_tac)), *thao_tac])


def _xd2(t):
    d = t.split('\n')
    n = int(d[0])
    ds, kq = d[1:n + 1], []
    for x in d[n + 2:]:
        k, y = x.split()
        if k == 'i':
            ds.append(y)
        elif k == 'e':
            ds.remove(y)
        else:
            kq.append(sum(y in z for z in ds))
    return kq


bai('osv22sc-a', 5, 'Bảng đếm xâu con, xử lý sau khi đọc hết', '''
Có một danh sách gồm N từ, mỗi từ chỉ có chữ cái thường. Sau đó có Q thao tác, mỗi thao tác thuộc một trong ba loại:
i S: thêm từ S vào danh sách. Từ đã có vẫn được thêm một lần nữa.
e S: xóa một từ S khỏi danh sách. Từ này luôn có trong danh sách, nếu có nhiều thì chỉ xóa một.
q S: đếm xem có bao nhiêu từ trong danh sách chứa S. Từ T chứa S nếu S gồm các chữ cái đứng liền nhau trong T. Mỗi từ chỉ đếm một lần dù S xuất hiện nhiều lần trong từ đó.
Vào: dòng đầu là số N; N dòng tiếp theo, mỗi dòng là một từ; dòng tiếp theo là số Q; Q dòng cuối, mỗi dòng là một thao tác.
Ra: với mỗi thao tác loại q, in kết quả trên một dòng. Có ít nhất một thao tác loại q.
Giới hạn: 1 ≤ N ≤ 1000, 1 ≤ Q ≤ 1000. Tổng độ dài của N từ lúc đầu không quá 5000. Tổng độ dài của các từ trong Q thao tác cũng không quá 5000.
''', '''
from collections import defaultdict

n = int(input())
ban_dau = [input() for _ in range(n)]
q = int(input())
thao_tac = [input().split() for _ in range(q)]

# Chỉ quan tâm các xâu con có độ dài bằng một từ được hỏi
cac_do_dai = {len(s) for loai, s in thao_tac if loai == 'q'}
# dem[x]: số từ trong danh sách chứa x
dem = defaultdict(int)

def cap_nhat(s, them):
    for d in cac_do_dai:
        for x in {s[i:i + d] for i in range(len(s) - d + 1)}:
            dem[x] += them

for s in ban_dau:
    cap_nhat(s, 1)
for loai, s in thao_tac:
    if loai == 'i':
        cap_nhat(s, 1)
    elif loai == 'e':
        cap_nhat(s, -1)
    else:
        print(dem[s])
''', '''
Nếu mỗi câu hỏi lại dò qua cả danh sách thì chậm. Hãy dùng một bảng đếm: với mỗi xâu x, có bao nhiêu từ trong danh sách chứa x.
Khi thêm một từ, tăng bảng đếm cho mọi xâu con khác nhau của từ đó. Khi xóa thì giảm. Dùng tập hợp để mỗi xâu con của một từ chỉ được tính một lần.
Một từ dài có rất nhiều xâu con, nhưng chỉ những xâu con có độ dài bằng độ dài của một từ được hỏi mới có ích. Hãy đọc hết các thao tác trước để biết những độ dài này.
Tổng độ dài các từ được hỏi có hạn nên chỉ có khoảng một trăm độ dài khác nhau. Vì vậy số xâu con phải xử lý không quá lớn.
''', ['3\nbanana\nana\nbob\n5\nq an\ni nana\nq ana\ne ana\nq ana', '1\nabc\n2\nq abcd\nq c'], _xd, _xd2,
    an=[('1\na\n1\nq a', 'Chỉ có một từ và một câu hỏi.'), ('2\naaaa\naaaa\n4\nq aa\ne aaaa\nq aa\nq aaaaa', 'Có hai từ giống nhau, chỉ xóa một.'), ('1\nab\n4\ne ab\nq a\ni b\nq b', 'Danh sách có lúc không còn từ nào.')],
    lon=[(['1000\n', '\n'.join('abcab'[i % 3:i % 3 + 1 + i % 3] + 'xy'[i % 2] for i in range(1000)), '\n1000\n', '\n'.join(f"{'iqeq'[i % 4]} {'abcab'[(i - i % 4) % 5:(i - i % 4) % 5 + 2] if i % 2 == 0 else 'abxyc'[i % 5]}" for i in range(1000))], 'N và Q lớn nhất.'), (['1\n', S(3, 5000, 'ab'), '\n', '100\n', '\n'.join('q ' + ('ab' * i)[:i] for i in [*range(1, 100), 50])], 'Một từ rất dài, câu hỏi có nhiều độ dài khác nhau.')],
    ten={'N': 'int(dong[0][0])', 'Q': 'next(int(x[0]) for x in dong[1:] if str(x[0]).isdigit())'})


def _kg2(t):
    (_, k, _), x, *hoi = dong(t)
    return [sum(sorted(abs(a - y) for a in x)[:k]) for y, in hoi]


bai('osv22sc-b', 5, 'Tìm kiếm nhị phân, tổng cộng dồn', '''
Trên một con đường thẳng có N cây rút tiền, cây thứ i cách đầu đường X_i mét. Không có hai cây nào ở cùng một chỗ.
Có Q khách hàng. Khách hàng đứng cách đầu đường Y mét muốn xem K cây rút tiền gần mình nhất. Hãy tính tổng khoảng cách từ khách hàng tới K cây đó.
Trong đề gốc, thí sinh phải đặt câu hỏi cho phần mềm bản đồ để tìm vị trí các cây rút tiền. Bản này đổi lại: vị trí đã cho sẵn, chương trình phải trả lời câu hỏi.
Vào: dòng đầu là N, K và Q; dòng hai gồm N số X_i, không xếp theo thứ tự nào; Q dòng tiếp theo, mỗi dòng là số Y của một khách hàng.
Ra: gồm Q dòng, mỗi dòng là tổng khoảng cách cần tính.
Giới hạn: 1 ≤ K ≤ N ≤ 20000, 1 ≤ Q ≤ 200, 0 ≤ X_i, Y ≤ 10^9.
''', '''
from bisect import bisect_left
from itertools import accumulate

n, k, q = map(int, input().split())
x = sorted(map(int, input().split()))
tong = [0, *accumulate(x)]

for _ in range(q):
    y = int(input())
    # K cây gần nhất là K cây liền nhau, tìm chỗ bắt đầu nhỏ nhất mà dời sang phải không tốt hơn
    trai, phai = 0, n - k
    while trai < phai:
        giua = (trai + phai) // 2
        if y - x[giua] > x[giua + k] - y:
            trai = giua + 1
        else:
            phai = giua
    cuoi = trai + k
    # Các cây trước chỗ chia nằm bên trái khách hàng, các cây còn lại nằm bên phải
    chia = min(max(bisect_left(x, y), trai), cuoi)
    ben_trai = y * (chia - trai) - (tong[chia] - tong[trai])
    ben_phai = tong[cuoi] - tong[chia] - y * (cuoi - chia)
    print(ben_trai + ben_phai)
''', '''
Xếp các cây rút tiền theo thứ tự trên đường. Khi đó K cây gần khách hàng nhất luôn đứng liền nhau.
Vậy chỉ cần tìm chỗ bắt đầu của K cây này. So sánh cây đầu tiên của nhóm với cây đứng ngay sau nhóm: nếu cây đứng sau gần hơn thì phải dời nhóm sang phải.
Càng dời sang phải thì cây đầu nhóm càng gần khách hàng, tới lúc không nên dời nữa. Vì vậy dùng chia đôi để tìm chỗ bắt đầu.
Để cộng nhanh các khoảng cách, chia nhóm thành phần bên trái và phần bên phải khách hàng, mỗi phần tính bằng tổng cộng dồn. Đi qua từng cây trong nhóm thì có thể phải cộng tới hàng triệu lần.
''', ['5 3 3\n10 2 30 7 18\n8\n40\n0', '4 2 1\n1 2 9 10\n5'], lambda r: f"{(n := r.randint(1, 8))} {r.randint(1, n)} {(q := r.randint(1, 4))}\n{' '.join(map(str, r.sample(range(21), n)))}\n" + '\n'.join(str(r.randint(0, 20)) for _ in range(q)), _kg2,
    an=[('1 1 1\n0\n0', 'Khách hàng đứng ngay tại cây duy nhất.'), ('4 4 2\n3 1 8 5\n4\n9', 'Lấy hết các cây.'), ('5 2 2\n1 3 5 7 9\n4\n6', 'Hai cây ở hai bên cách đều nhau.')],
    lon=[(['20000 10000 200\n', ' '.join(str(i * 104729 % 20011 * 49970) for i in range(20000)), '\n', R(4, 198, 0, 1000000000, '\n'), '\n0\n1000000000'], 'N và Q lớn nhất.'), (['20000 20000 100\n', ' '.join(map(str, range(999980001, 1000000001))), '\n', R(5, 100, 0, 1000000000, '\n')], 'K lớn nhất, các cây đứng dồn một chỗ.')],
    ten={'X': 'dong[1]', 'Y': '[x[0] for x in dong[2:]]'})


def _tr2(t):
    n, s = t.split('\n')
    n = int(n)

    @lru_cache(None)
    def thang(da):
        x = da[-1]
        for i in range(n):
            y = list(x)
            if y[i] == '0':
                y[i] = '1'
            else:
                y[i] = '0'
                for huong in (range(i - 1, -1, -1), range(i + 1, n)):
                    j = next((j for j in huong if x[j] == '0'), None)
                    if j is not None:
                        y[j] = '1'
            y = ''.join(y)
            if y not in da and not thang((*sorted(da), y)):
                return True
        return False
    return int(thang((s,)))


bai('osv22sc-c', 5, 'Trò chơi, trạng thái thắng thua', '''
Quang và máy chơi một trò chơi trên xâu S gồm N ký tự 0 và 1. Hai bên lần lượt đi. Ở mỗi lượt, chọn một vị trí rồi làm như sau:
Nếu vị trí đó đang là 0 thì đổi nó thành 1.
Nếu vị trí đó đang là 1 thì đổi nó thành 0. Sau đó tìm ký tự 0 gần nhất ở bên trái và ký tự 0 gần nhất ở bên phải vị trí vừa chọn, tìm thấy ký tự nào thì đổi ký tự đó thành 1.
Xâu nhận được phải khác mọi xâu đã xuất hiện từ đầu trò chơi, kể cả xâu ban đầu. Ai không còn nước đi hợp lệ thì thua.
Quang được chọn đi trước hoặc đi sau. Nếu cả hai bên đều chơi thật giỏi thì Quang nên chọn thế nào để thắng? Trong đề gốc, thí sinh phải chơi thật với máy chấm. Ở bản này chỉ cần cho biết nên chọn gì.
Vào: dòng đầu là số N; dòng hai là xâu S.
Ra: 1 nếu nên đi trước, 0 nếu nên đi sau.
Giới hạn: 1 ≤ N ≤ 12.
''', '''
from functools import lru_cache

n = int(input())
s = input()

@lru_cache(None)
def nen_di_truoc(khong):
    """Người sắp đi có thắng không. khong: vị trí các ký tự 0, xếp tăng dần."""
    if len(khong) <= 1:
        # Từ đây chỉ còn N + 1 xâu có không quá một ký tự 0, xâu nào cũng đi thẳng sang xâu khác được
        # Còn đúng N nước đi nữa, N lẻ thì người sắp đi đi nước cuối cùng
        return n % 2 == 1
    for i in range(n):
        if i in khong:
            moi = tuple(j for j in khong if j != i)
        else:
            trai = [j for j in khong if j < i]
            phai = [j for j in khong if j > i]
            moi = (*trai[:-1], i, *phai[1:])
        # Đi được sang trạng thái mà đối thủ thua thì mình thắng
        if not nen_di_truoc(moi):
            return True
    return False

print(int(nen_di_truoc(tuple(i for i in range(n) if s[i] == '0'))))
''', '''
Chỉ cần nhớ vị trí của các ký tự 0. Một trạng thái là thắng nếu đi được sang ít nhất một trạng thái mà đối thủ thua.
Xem số ký tự 0 thay đổi thế nào. Từ hai ký tự 0 trở lên, mỗi nước đi làm giảm số ký tự 0, hoặc đẩy ký tự 0 ngoài cùng ra xa hơn. Vì vậy xâu cũ không bao giờ lặp lại, không cần nhớ các xâu đã qua.
Khi còn không quá một ký tự 0 thì khác: có N + 1 xâu như vậy, và từ một xâu bất kỳ đi được sang mọi xâu còn lại.
Lúc đó hai bên cứ đi cho tới khi hết xâu mới, tổng cộng đúng N nước nữa. N lẻ thì người sắp đi được đi nước cuối cùng nên thắng, N chẵn thì thua. Các trạng thái còn lại tính bằng hàm đệ quy có nhớ kết quả.
''', ['3\n000', '4\n1101', '5\n01010'], lambda r: f"{(n := r.randint(1, 5))}\n{''.join(r.choice('01') for _ in range(n))}", _tr2,
    an=[('1\n0', 'Chỉ có một ký tự 0.'), ('1\n1', 'Chỉ có một ký tự 1.'), ('2\n10', 'Người đi trước thua.'), ('4\n0110', 'Hai ký tự 0 ở hai đầu.')],
    lon=[('12\n000000000000', 'N lớn nhất, toàn ký tự 0.'), ('12\n010110010110', 'N lớn nhất.'), ('11\n10101010101', 'N lẻ.'), ('12\n111011101111', 'Có hai ký tự 0.'), ('12\n101101110111', 'Có ba ký tự 0.')])


def _csd(r):
    n = r.randint(1, 4)
    a, b = sorted((r.randint(1, 3000), r.randint(1, 3000)))
    return f"{n} {r.randint(1, 4)} {a} {b}\n{' '.join(map(str, r.sample(range(1, 6), n)))}"


def _csd2(t):
    (_, k, l, r), s = dong(t)
    dem = 0
    for x in map(str, range(l, r + 1)):
        dem += all(x.count(c) in s for c in x) and all(x[i] != x[j] for j in range(len(x)) for i in range(max(0, j - k + 1), j))
    return dem


bai('osv22sc-d', 5, 'Quy hoạch động theo chữ số', '''
Cho tập S gồm N số nguyên dương và một số nguyên dương K. Số nguyên dương X gọi là số đẹp nếu thỏa cả hai điều kiện:
Mỗi chữ số có mặt trong X xuất hiện đúng một số lần thuộc tập S.
Hai chữ số giống nhau bất kỳ của X nằm cách nhau ít nhất K vị trí. Ví dụ trong số 1510, hai chữ số 1 cách nhau 2 vị trí.
Hãy đếm số lượng số đẹp từ Lo đến Hi.
Vào: dòng đầu là N, K, Lo và Hi; dòng hai gồm N số khác nhau là các phần tử của S, số thứ i là S_i.
Ra: số lượng số đẹp.
Giới hạn: 1 ≤ N ≤ 10, 1 ≤ K ≤ 10, 1 ≤ S_i ≤ 10, 1 ≤ Lo ≤ Hi ≤ 10^10.
''', '''
from functools import lru_cache

n, k, lo, hi = map(int, input().split())
s = set(map(int, input().split()))

def dat(trang_thai, i):
    """Viết thêm chữ số thứ i. Mỗi chữ số được nhớ bằng (số lần đã dùng, số vị trí còn phải chờ mới được dùng lại)."""
    moi = [(lan, max(cho - 1, 0)) for lan, cho in trang_thai]
    moi[i] = (trang_thai[i][0] + 1, k - 1)
    return moi

@lru_cache(None)
def dem(con_lai, trang_thai):
    """Số cách viết nốt con_lai chữ số. trang_thai đã xếp thứ tự vì mười chữ số có vai trò như nhau."""
    if con_lai == 0:
        return int(all(lan == 0 or lan in s for lan, cho in trang_thai))
    tong = 0
    for i, (lan, cho) in enumerate(trang_thai):
        if cho == 0:
            tong += dem(con_lai - 1, tuple(sorted(dat(trang_thai, i))))
    return tong

def tu_dau(x):
    """Số lượng số đẹp nhỏ hơn x."""
    x = list(map(int, str(x)))
    trong = [(0, 0)] * 10
    # Các số có ít chữ số hơn: chữ số đầu có 9 cách chọn
    kq = sum(9 * dem(d - 1, tuple(sorted(dat(trong, 1)))) for d in range(1, len(x)))
    # Các số có cùng số chữ số: giống x ở phần đầu rồi nhỏ hơn ở một vị trí
    dang = trong
    for i, c in enumerate(x):
        for nho in range(i == 0, c):
            if dang[nho][1] == 0:
                kq += dem(len(x) - i - 1, tuple(sorted(dat(dang, nho))))
        if dang[c][1] > 0:
            break
        dang = dat(dang, c)
    return kq

print(tu_dau(hi + 1) - tu_dau(lo))
''', '''
Số các số đẹp từ Lo đến Hi bằng số các số đẹp nhỏ hơn Hi + 1 trừ đi số các số đẹp nhỏ hơn Lo. Vậy chỉ cần viết một hàm đếm các số đẹp nhỏ hơn x.
Viết từng chữ số từ trái sang phải. Với mỗi chữ số từ 0 tới 9, chỉ cần nhớ nó đã dùng mấy lần và còn phải chờ mấy vị trí nữa mới được dùng lại.
Một số nhỏ hơn x thì có ít chữ số hơn x, hoặc giống x ở phần đầu rồi có một chữ số nhỏ hơn. Sau chữ số nhỏ hơn đó, các chữ số còn lại được viết tự do.
Phần viết tự do lặp lại rất nhiều nên cần nhớ kết quả. Mười chữ số có vai trò như nhau, nên xếp thứ tự các trạng thái của chúng lại thì nhiều trường hợp khác nhau trở thành một.
''', ['2 2 1 5000\n1 3', '3 1 100 999\n2 3 4'], _csd, _csd2,
    an=[('1 1 1 1\n1', 'Chỉ xét số 1.'), ('1 10 10 99\n2', 'Hai chữ số giống nhau không thể cách nhau 10 vị trí.'), ('10 1 1 2000\n1 2 3 4 5 6 7 8 9 10', 'Số lần xuất hiện nào cũng được.'), ('1 3 900 1100\n10', 'Không có số đẹp nào.')],
    lon=[('10 1 1 10000000000\n1 2 3 4 5 6 7 8 9 10', 'Mọi số đều đẹp.'), ('4 2 1 10000000000\n1 2 3 5', 'Đoạn dài nhất.'), ('2 4 123456789 9876543210\n1 2', 'Hai đầu đoạn là số bất kỳ.'), ('10 10 10000000000 10000000000\n10 9 8 7 6 5 4 3 2 1', 'K lớn nhất, đoạn chỉ có một số.')],
    ten={'S': 'dong[1]'}, ngoai=('X',))
