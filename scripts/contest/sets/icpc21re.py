"""ICPC Hà Nội 2021, vòng Regional. PyHero viết lại đề, lời giải và test.

Đề gốc nhận mọi đáp án đúng ở các bài B, E, I, bài G là bài hỏi đáp với máy chấm. Bản này hỏi một con số hoặc cho sẵn
cách làm để chỉ có một đáp án.
"""
from itertools import combinations, permutations, product
from math import comb

from kit import G, R, S, T, X, bai, dong, so


def _mst(r):
    n, q = r.randint(2, 6), r.randint(1, 4)
    canh = [(r.randint(1, v - 1), v) for v in range(2, n + 1)]
    con = [(u, v) for u in range(1, n + 1) for v in range(u + 1, n + 1) if (u, v) not in canh]
    r.shuffle(con)
    q = min(q, len(con))
    if q == 0:
        return '3 2 1\n1 2 1\n2 3 1\n3 1 0'
    them = r.randint(0, len(con) - q)
    canh += con[:them]
    r.shuffle(canh)
    return '\n'.join([f'{n} {len(canh)} {q}', *(f'{u} {v} {r.randint(0, 4)}' for u, v in canh + con[them:them + q])])


def _mst2(t):
    (n, m, q), *canh = dong(t)

    def noi(ds, u, v):
        vung = {u}
        for _ in range(n):
            vung |= {b if a in vung else a for a, b, _ in ds if a in vung or b in vung}
        return v in vung
    return [sum(not noi([e for e in canh[:k] if e[2] < w], u, v) for u, v, w in canh[:k]) for k in range(m + 1, m + q + 1)]


bai('icpc21re-a', 5, 'Cây khung nhỏ nhất', '''
Mạng máy tính có N trạm và M đường cáp hai chiều. Đường cáp thứ i nối trạm U_i với trạm V_i, chi phí bảo trì là W_i. Giữa hai trạm có nhiều nhất một đường cáp, và từ một trạm bất kỳ luôn đi được tới mọi trạm khác.
Một cây khung gồm N - 1 đường cáp sao cho chỉ dùng chúng thì mọi trạm vẫn nối được với nhau. Cây khung nhỏ nhất là cây khung có tổng chi phí nhỏ nhất, có thể có nhiều cây khung nhỏ nhất. Đường cáp gọi là tuyệt vời nếu nó nằm trong ít nhất một cây khung nhỏ nhất.
Người ta lần lượt lắp thêm Q đường cáp, đường cáp đã lắp thì được giữ lại mãi. Sau mỗi lần lắp, hãy đếm số đường cáp tuyệt vời.
Vào: dòng đầu là N, M và Q; M dòng tiếp theo, mỗi dòng gồm U_i, V_i và W_i của một đường cáp có sẵn; Q dòng cuối, mỗi dòng gồm hai trạm và chi phí của một đường cáp lắp thêm.
Ra: gồm Q dòng, mỗi dòng là số đường cáp tuyệt vời sau một lần lắp.
Giới hạn: 2 ≤ N ≤ 300, 1 ≤ M ≤ 1000, 1 ≤ Q ≤ 100, 1 ≤ U_i, V_i ≤ N, 0 ≤ W_i ≤ 10^9.
''', '''
from bisect import insort
from itertools import groupby

n, m, q = map(int, input().split())

def doc_cap():
    u, v, w = map(int, input().split())
    return w, u, v

def chon(cap):
    """Giữ lại các đường cáp tuyệt vời. cap đã xếp theo chi phí tăng dần."""
    cha = list(range(n + 1))

    def cum(x):
        while cha[x] != x:
            cha[x] = cha[cha[x]]
            x = cha[x]
        return x
    tuyet_voi = []
    for _, nhom in groupby(cap, key=lambda c: c[0]):
        # Các đường cáp cùng chi phí phải được xét cùng lúc rồi mới nối
        tot = [c for c in nhom if cum(c[1]) != cum(c[2])]
        for _, u, v in tot:
            cha[cum(u)] = cum(v)
        tuyet_voi += tot
    return tuyet_voi

cap = chon(sorted(doc_cap() for _ in range(m)))
for _ in range(q):
    # Đường cáp đã không tuyệt vời thì sau này cũng không, nên không cần giữ lại
    insort(cap, doc_cap())
    cap = chon(cap)
    print(len(cap))
''', '''
Nhớ lại cách dựng cây khung nhỏ nhất của Kruskal: xét các đường cáp theo chi phí tăng dần, đường nào nối hai cụm khác nhau thì lấy.
Đường cáp chi phí w nằm trong một cây khung nhỏ nhất nào đó đúng khi các đường rẻ hơn hẳn w chưa nối được hai đầu của nó với nhau.
Vì vậy xét từng nhóm đường cáp cùng chi phí. Đếm những đường nối hai cụm khác nhau trước khi nối, đếm xong cả nhóm rồi mới nối các cụm lại.
Lắp thêm cáp chỉ làm cho hai trạm dễ nối với nhau bằng cáp rẻ hơn. Đường cáp đã không tuyệt vời thì về sau cũng không, bỏ hẳn nó đi thì lần sau chạy nhanh hơn.
''', ['4 4 2\n1 2 3\n2 3 5\n3 4 3\n4 1 5\n1 3 4\n2 4 6', '3 2 1\n1 2 7\n2 3 7\n1 3 7'], _mst, _mst2,
    an=[('2 1 1\n1 2 0\n2 1 0', 'Hai đường cáp cùng nối hai trạm, chi phí bằng 0.'), ('4 3 2\n1 2 9\n2 3 9\n3 4 9\n1 4 1\n1 3 9', 'Đường cáp mới rẻ hơn mọi đường cũ.')],
    lon=[(['300 1000 100\n', T(3, 300, 0, [0, 1000000000]), '\n', '\n'.join(f'{i % 299 + 1} {(i * 7 + 2 + i // 299) % 300 + 1 if (i * 7 + 2 + i // 299) % 300 != i % 299 else 300} {i * 1000003 % 1000000001 if i else 1000000000}' for i in range(701)), '\n', '\n'.join(f'{i + 1} {i + 150} {1000 * i}' for i in range(100))], 'N, M và Q lớn nhất.'), (['300 1000 100\n', T(4, 300, 0, [5, 5]), '\n', '\n'.join(f'{i % 299 + 1} {(i * 7 + 2 + i // 299) % 300 + 1 if (i * 7 + 2 + i // 299) % 300 != i % 299 else 300} 5' for i in range(701)), '\n', '\n'.join(f'{i + 1} {i + 150} {5 + i // 90}' for i in range(100))], 'Hầu hết các đường cáp có chi phí bằng nhau.')],
    ten={'U': '[x[0] for x in dong[1:]]', 'V': '[x[1] for x in dong[1:]]', 'W': '[x[2] for x in dong[1:]]'})


def _tk2(t):
    (n,), *canh = dong(t)

    def tong(ds):
        kq = 0
        for i in range(len(ds)):
            vung = {1}
            for _ in range(n):
                vung |= {b if a in vung else a for a, b in ds[:i] + ds[i + 1:] if a in vung or b in vung}
            kq += comb(len(vung), 2) + comb(n - len(vung), 2)
        return kq
    # Thử mọi cây có n trạm: trạm v nối với một trạm có số nhỏ hơn
    return f'{tong(canh)} {max(tong(list(zip(x, range(2, n + 1)))) for x in product(*(range(1, v) for v in range(2, n + 1))))}'


bai('icpc21re-b', 4, 'Đếm trên cây', '''
Mạng trục của một công ty viễn thông có N trạm và N - 1 đường truyền hai chiều. Qua các đường truyền này, hai trạm bất kỳ luôn liên lạc được với nhau.
Khi một đường truyền bị hỏng, mạng tách thành hai phần. Hai trạm ở cùng một phần vẫn liên lạc được với nhau, hai trạm ở hai phần khác nhau thì không.
Điểm tin cậy của mạng được tính như sau: với mỗi đường truyền, giả sử chỉ có nó bị hỏng, đếm số cặp trạm vẫn liên lạc được. Cộng tất cả các số đếm được lại.
Hãy tính điểm tin cậy của mạng đã cho, và điểm tin cậy lớn nhất của một mạng có N trạm.
Đề gốc yêu cầu tự thiết kế một mạng có điểm lớn nhất. Bản này chỉ hỏi số điểm.
Vào: dòng đầu là số N; N - 1 dòng tiếp theo, mỗi dòng gồm hai trạm U_i và V_i có đường truyền nối với nhau.
Ra: hai số trên một dòng: điểm của mạng đã cho và điểm lớn nhất có thể.
Giới hạn: 2 ≤ N ≤ 20000, 1 ≤ U_i, V_i ≤ N.
''', '''
n = int(input())
ke = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = map(int, input().split())
    ke[u].append(v)
    ke[v].append(u)

def so_cap(s):
    return s * (s - 1) // 2

# Xếp các trạm để trạm cha đứng trước trạm con
cha = [0] * (n + 1)
thu_tu = [1]
for u in thu_tu:
    for v in ke[u]:
        if v != cha[u]:
            cha[v] = u
            thu_tu.append(v)

diem = 0
nhanh = [1] * (n + 1)
for v in reversed(thu_tu[1:]):
    # Hỏng đường truyền từ v lên cha thì nhánh của v tách ra
    diem += so_cap(nhanh[v]) + so_cap(n - nhanh[v])
    nhanh[cha[v]] += nhanh[v]
print(diem, (n - 1) * so_cap(n - 1))
''', '''
Hỏng một đường truyền thì mạng tách thành hai phần có s trạm và N - s trạm. Phần có s trạm có s x (s - 1) / 2 cặp vẫn liên lạc được.
Chọn trạm 1 làm gốc. Đường truyền nối một trạm với cha của nó tách ra đúng nhánh của trạm đó, nên chỉ cần biết số trạm trong mỗi nhánh.
Xếp các trạm theo thứ tự cha trước con sau rồi đi ngược lại: mỗi trạm cộng số trạm trong nhánh của mình vào cha.
Số cặp mất liên lạc khi hỏng một đường là s x (N - s), nhỏ nhất khi s = 1. Nếu mọi trạm đều nối thẳng với một trạm trung tâm thì đường nào cũng có s = 1. Vậy điểm lớn nhất là (N - 1) lần số cặp của N - 1 trạm.
''', ['5\n1 2\n2 3\n3 4\n4 5', '4\n3 1\n3 2\n3 4'], lambda r: f"{(n := r.randint(2, 7))}" + ''.join(f'\n{r.randint(1, v - 1)} {v}' for v in range(2, n + 1)), _tk2,
    an=[('2\n2 1', 'Chỉ có một đường truyền.'), ('6\n1 2\n1 3\n2 4\n2 5\n3 6', 'Mạng có nhiều nhánh.')],
    lon=[(['20000\n', T(3, 20000, 0)], 'N lớn nhất.'), (['20000\n', T(4, 20000, 1)], 'Các trạm nối thành một hàng.'), (['20000\n', '\n'.join(f'20000 {i}' for i in range(1, 20000))], 'Mọi trạm nối với một trạm trung tâm.')],
    ten={'U': '[x[0] for x in dong[1:]]', 'V': '[x[1] for x in dong[1:]]'})


def _dg(r):
    n = r.randint(3, 8)
    cheo = [(u, v) for u in range(1, n + 1) for v in range(u + 2, n + 1) if (u, v) != (1, n)]
    r.shuffle(cheo)
    chon = []
    for u, v in cheo[:r.randint(0, 6)]:
        if all(not (a < u < b < v or u < a < v < b) for a, b in chon):
            chon.append((u, v))
    return '\n'.join([f'{n} {len(chon)} {r.randint(1, 4)}', *('{} {}'.format(*r.sample(x, 2)) for x in chon)])


def _dg2(t):
    (n, _, m), *d = dong(t)
    can = {tuple(sorted(x)) for x in d}

    def chia(a, b):
        """Mọi cách chia phần đa giác nằm giữa cạnh a b."""
        if b - a < 2:
            return [[]]
        return [x + y + [(a, c, b)] for c in range(a + 1, b) for x in chia(a, c) for y in chia(c, b)]
    dem = {}
    for ds in chia(1, n):
        if can <= {c for a, b, d in ds for c in ((a, b), (b, d), (a, d))}:
            ke = [(i, j) for i, j in combinations(range(len(ds)), 2) if len(set(ds[i]) & set(ds[j])) == 2]
            f = sum(all(mau[i] != mau[j] for i, j in ke) for mau in product(range(m), repeat=n - 2)) if m ** (n - 2) < 300 else m * (m - 1) ** len(ke)
            dem[f] = dem.get(f, 0) + 1
    return f'{min(dem)} {dem[min(dem)]}'


bai('icpc21re-c', 5, 'Số Catalan, đa giác lồi', '''
Một đa giác lồi có N đỉnh, đánh số từ 1 đến N theo chiều kim đồng hồ. Đường chéo là đoạn thẳng nối hai đỉnh không kề nhau. Người ta trang trí đa giác qua hai bước:
Bước một: chia đa giác thành N - 2 tam giác bằng N - 3 đường chéo không cắt nhau, hai đường chéo có thể chung một đầu. Có K đường chéo cho trước bắt buộc phải có mặt trong cách chia.
Bước hai: tô mỗi tam giác bằng một trong M màu, hai tam giác chung một cạnh phải khác màu.
Với mỗi cách chia ở bước một, đếm số cách tô màu ở bước hai. Gọi P là số nhỏ nhất đếm được, Q là số cách chia cho ra đúng P cách tô màu. Hãy tính P và Q.
Vào: dòng đầu là N, K và M; K dòng tiếp theo, mỗi dòng gồm hai đỉnh U_i và V_i của một đường chéo cho trước. Các đường chéo này khác nhau và không cắt nhau.
Ra: số dư khi chia P và Q cho 998244353, ghi trên một dòng.
Giới hạn: 3 ≤ N ≤ 20000, 0 ≤ K ≤ N - 3, 1 ≤ M ≤ 100000, 1 ≤ U_i, V_i ≤ N.
''', '''
MOD = 998244353
n, k, m = map(int, input().split())
cheo = [sorted(map(int, input().split())) for _ in range(k)]

giai_thua = [1]
for i in range(1, 2 * n):
    giai_thua.append(giai_thua[-1] * i % MOD)

def cach_chia(dinh):
    """Số cách chia một đa giác lồi thành các tam giác (số Catalan)."""
    x = dinh - 2
    return giai_thua[2 * x] * pow(giai_thua[x] * giai_thua[x + 1], -1, MOD) % MOD

# sau[u]: đỉnh đứng ngay sau u trên phần đa giác còn lại
sau = list(range(1, n + 2))

def cat(u, v):
    """Cắt phần nằm giữa u và v ra, trả về số đỉnh của phần này."""
    dinh, x = 1, u
    while x != v:
        x = sau[x]
        dinh += 1
    sau[u] = v
    return dinh

q = 1
# Đường chéo ngắn nằm bên trong nên phải cắt trước
for u, v in sorted(cheo, key=lambda c: c[1] - c[0]):
    q = q * cach_chia(cat(u, v)) % MOD
q = q * cach_chia(cat(1, n)) % MOD
# Tô tam giác đầu tiên tùy ý, mỗi tam giác tiếp theo chỉ phải khác một tam giác đã tô
p = m * pow(m - 1, n - 3, MOD) % MOD
print(p, q)
''', '''
Hãy thử với một đa giác nhỏ rồi đếm số cách tô màu của vài cách chia khác nhau. Có điều gì đặc biệt?
Trong mọi cách chia, các tam giác luôn nối với nhau thành một cây: tô xong tam giác đầu, mỗi tam giác tiếp theo chỉ kề đúng một tam giác đã tô. Vì vậy số cách tô luôn là M x (M - 1) mũ N - 3, cách chia nào cũng như nhau.
Vậy Q chỉ là số cách chia có đủ K đường chéo cho trước. Các đường chéo này cắt đa giác thành nhiều phần, mỗi phần được chia độc lập nên nhân các số cách lại. Đa giác có x + 2 đỉnh có số cách chia là số Catalan thứ x.
Để biết mỗi phần có mấy đỉnh, cắt các đường chéo từ ngắn tới dài. Mỗi đỉnh nhớ đỉnh đứng ngay sau nó, cắt xong một phần thì nối thẳng hai đầu đường chéo nên các đỉnh bên trong không bao giờ bị đi qua lần nữa.
''', ['5 1 3\n2 4', '6 0 2'], _dg, _dg2,
    an=[('3 0 1', 'Đa giác là tam giác, chỉ có một màu.'), ('4 0 1', 'Một màu thì không tô được hai tam giác kề nhau.'), ('7 4 5\n1 3\n3 5\n5 7\n3 7', 'Các đường chéo đã chia xong đa giác.'), ('8 2 2\n8 4\n1 3', 'Đường chéo viết ngược thứ tự hai đỉnh.')],
    lon=[('20000 0 100000', 'N và M lớn nhất, chưa có đường chéo nào.'), (['20000 19997 99999\n', '\n'.join(f'1 {i}' for i in range(3, 20000))], 'Mọi đường chéo đều xuất phát từ đỉnh 1.'), (['20000 5000 7\n', '\n'.join(f'{20000 - 3 * i} {20000 - 3 * i - 3}' for i in range(5000))], 'Nhiều đường chéo ngắn nằm dọc theo cạnh.')],
    ten={'U': '[x[0] for x in dong[1:]] or [1, dong[0][0]]', 'V': '[x[1] for x in dong[1:]] or [1, dong[0][0]]'}, ngoai=('P', 'Q'))


def _dn2(t):
    (n, k), a = dong(t)
    kq = []
    for i in range(k, n + 1, k):
        mot = [x for x in a[:i] if a[:i].count(x) == 1]
        kq.append(min(mot) if mot else -1)
    return kq


bai('icpc21re-d', 4, 'Hàng đợi ưu tiên', '''
Ban tổ chức bày một trò chơi: mỗi sinh viên gửi về một số nguyên dương. Số thắng cuộc là số nhỏ nhất trong các số chỉ có đúng một người chọn. Ví dụ các lựa chọn là 1, 1, 2, 2, 2, 3, 4, 5, 5, 7 thì số thắng cuộc là 3.
Có N lựa chọn được gửi về lần lượt. Cứ nhận thêm đủ K lựa chọn thì ban tổ chức công bố số thắng cuộc tính tới lúc đó. Hãy tính các số được công bố.
Vào: dòng đầu là N và K; dòng hai gồm N số A_i theo thứ tự gửi về.
Ra: mỗi lần công bố in một dòng là số thắng cuộc, hoặc -1 nếu không có số nào chỉ có một người chọn.
Giới hạn: 1 ≤ K ≤ N ≤ 20000, 1 ≤ A_i ≤ 10^9.
''', '''
from collections import Counter
from heapq import heappop, heappush

n, k = map(int, input().split())
a = list(map(int, input().split()))
dem = Counter()
# Các số đã từng có đúng một người chọn, số nhỏ nhất đứng đầu
hang = []
for i, x in enumerate(a, 1):
    dem[x] += 1
    if dem[x] == 1:
        heappush(hang, x)
    if i % k == 0:
        # Bỏ những số nay đã có thêm người chọn
        while hang and dem[hang[0]] > 1:
            heappop(hang)
        print(hang[0] if hang else -1)
''', '''
Dùng một bảng đếm để biết mỗi số đã có bao nhiêu người chọn.
Mỗi lần công bố mà duyệt lại hết các số thì chậm. Cần một cấu trúc cho ngay số nhỏ nhất: hàng đợi ưu tiên heapq.
Số nào lần đầu xuất hiện thì đưa vào hàng đợi. Khi nó có thêm người chọn, không cần tìm để xóa ngay.
Tới lúc công bố, nhìn số đứng đầu hàng đợi: nếu số đó đã có từ hai người chọn thì bỏ đi và nhìn số kế tiếp. Một số đã bị bỏ thì không bao giờ thắng lại, nên mỗi số chỉ bị bỏ một lần.
''', ['8 2\n6 3 3 9 6 2 2 9', '3 1\n4 4 4'], lambda r: f"{(n := r.randint(1, 10))} {r.randint(1, n)}\n{' '.join(str(r.randint(1, 5)) for _ in range(n))}", _dn2,
    an=[('1 1\n1', 'Chỉ có một lựa chọn.'), ('5 2\n7 7 7 1 1', 'Lựa chọn cuối không đủ K nên không công bố.'), ('4 1\n1000000000 5 5 1000000000', 'Số thắng cuộc thay đổi rồi biến mất.')],
    lon=[(['20000 100\n', ' '.join(str(20000 - i // 2 if i % 4 < 2 else i * 49999) for i in range(20000))], 'N lớn nhất, các số nhỏ dần rồi bị trùng.'), (['20000 200\n', R(3, 20000, 1, 9000)], 'Nhiều số bị chọn trùng.'), (['20000 200\n', ' '.join(str(i % 10000 + 1) for i in range(20000))], 'Nửa sau lặp lại nửa đầu.')])


def _dc(r):
    ra = [str(t := r.randint(1, 3))]
    for _ in range(t):
        a, b = r.choice([(1, 1), (1, 4), (2, 2), (2, 3), (3, 2), (3, 3), (2, 4), (4, 2)])
        ra += [f'{a} {b}', *(''.join(r.choice('.XX#') for _ in range(b)) for _ in range(a))]
    return '\n'.join(ra)


def _dc2(t):
    d = t.split('\n')
    kq, i = [], 1
    for _ in range(int(d[0])):
        r, c = so(d[i])
        bang = ''.join(d[i + 1:i + 1 + r])
        i += r + 1
        duong = set()

        def chay(x, da):
            if len(da) % 2 == 0:
                duong.add(sum(1 << y for y in da))
            for y, ok in ((x - c, x >= c), (x + c, x + c < r * c), (x - 1, x % c), (x + 1, x % c < c - 1)):
                if ok and bang[y] != '#' and y not in da:
                    chay(y, (*da, y))
        for x in range(r * c):
            if bang[x] != '#':
                chay(x, (x,))
        dau = sum(1 << x for x in range(r * c) if bang[x] == 'X')
        thay, hang = {dau}, [dau]
        for s in hang:
            for m in duong:
                if s ^ m not in thay:
                    thay.add(s ^ m)
                    hang.append(s ^ m)
        kq.append(min(bin(s).count('1') for s in thay))
    return kq


bai('icpc21re-e', 5, 'Tính chẵn lẻ, loang trên bảng', '''
Sân thi đấu là bảng ô vuông có R hàng và C cột. Mỗi ô có một ngọn đèn hoặc một hòn đá. Rô-bốt được chạy bao nhiêu lượt tùy ý. Mỗi lượt chạy theo các luật sau:
Bắt đầu ở một ô bất kỳ, mỗi bước đi sang một ô chung cạnh. Không được ra ngoài bảng, không được vào ô có đá.
Trong một lượt, không ô nào được đi qua hai lần. Số ô đi qua trong một lượt, tính cả ô bắt đầu, phải là số chẵn.
Rô-bốt đi qua ô nào thì đèn ở ô đó đổi trạng thái: đang sáng thành tắt, đang tắt thành sáng.
Rô-bốt muốn tắt càng nhiều đèn càng tốt. Hãy tính số đèn còn sáng ít nhất có thể đạt được.
Đề gốc yêu cầu in ra các lượt chạy. Bản này chỉ hỏi số đèn.
Vào: dòng đầu là số T của các sân; mỗi sân gồm một dòng ghi R và C, sau đó là R dòng, mỗi dòng gồm C ký tự: dấu chấm là đèn đang tắt, X là đèn đang sáng, # là đá.
Ra: gồm T dòng, mỗi dòng là số đèn còn sáng ít nhất của một sân.
Giới hạn: 1 ≤ T ≤ 5, 1 ≤ R, C ≤ 60.
''', '''
t = int(input())
for _ in range(t):
    r, c = map(int, input().split())
    # Viền thêm đá xung quanh để không phải kiểm tra ra ngoài bảng
    bang = ['#' * (c + 2)] + ['#' + input() + '#' for _ in range(r)] + ['#' * (c + 2)]
    da_qua = set()
    con_sang = 0
    for i in range(1, r + 1):
        for j in range(1, c + 1):
            if bang[i][j] == '#' or (i, j) in da_qua:
                continue
            # Loang để tìm vùng liền nhau chứa ô này
            vung = [(i, j)]
            da_qua.add((i, j))
            for x, y in vung:
                for o in (x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1):
                    if bang[o[0]][o[1]] != '#' and o not in da_qua:
                        da_qua.add(o)
                        vung.append(o)
            con_sang += sum(bang[x][y] == 'X' for x, y in vung) % 2
    print(con_sang)
''', '''
Một lượt chạy đổi trạng thái của một số chẵn ngọn đèn. Vì vậy số đèn đang sáng là chẵn thì mãi là chẵn, là lẻ thì mãi là lẻ.
Đá chia sân thành nhiều vùng rời nhau, rô-bốt không đi từ vùng này sang vùng kia được. Xét riêng từng vùng.
Trong một vùng, chỉ cần các lượt chạy qua đúng hai ô kề nhau: mỗi lượt như vậy đẩy một ngọn đèn sáng sang ô bên cạnh. Đẩy hai đèn sáng lại gần nhau rồi tắt cả hai cùng lúc.
Như vậy vùng có số đèn sáng chẵn thì tắt được hết, vùng có số đèn sáng lẻ thì còn lại đúng một đèn. Đáp số là số vùng có số đèn sáng lẻ, tìm các vùng bằng cách loang.
''', ['2\n2 5\nXX#.X\n.X#..\n1 3\nX.X', '1\n3 3\nX#X\n###\n.#X'], _dc, _dc2,
    an=[('1\n1 1\nX', 'Sân chỉ có một ô, không chạy được lượt nào.'), ('1\n1 1\n#', 'Sân chỉ có một hòn đá.'), ('1\n4 4\nXXXX\nX##X\nX##X\nXXX#', 'Vùng đi vòng quanh các hòn đá.')],
    lon=[(['5\n60 60\n', G(3, 60, 60, '.X#'), '\n60 60\n', G(4, 60, 60, '.XX.#'), '\n60 1\n', G(5, 60, 1, 'X#'), '\n1 60\n', G(6, 1, 60, '.X#'), '\n60 60\n', X(60, 'X' * 60, '\n')], 'T, R và C lớn nhất.')],
    ten={'T': 'int(dong[0][0])', 'R': '[int(x[0]) for x in dong[1:] if len(x) == 2]', 'C': '[int(x[1]) for x in dong[1:] if len(x) == 2]'}, ngoai=('X',))


def _hc2(t):
    n, k = so(t)
    if n > 7:
        # Chọn từng nhóm đồng hạng, chỉ quan tâm các nhóm bắt đầu trong k vị trí đầu
        cach = [0] * (n + 2)
        cach[1] = 1
        for i in range(1, k + 1):
            for j in range(i + 1, n + 2):
                cach[j] += cach[i]
        return sum(cach[k + 1:]) % 1000000007
    hang = {tuple(sorted(1 + sum(y > x for y in d) for x in d)) for d in product(range(n), repeat=n)}
    return len({tuple(h.count(i) for i in range(1, k + 1)) for h in hang})


bai('icpc21re-f', 5, 'Đếm, lũy thừa nhanh', '''
Kỳ thi có N đội và K loại huy chương, loại 1 là cao quý nhất. Thứ hạng của một đội bằng số đội có điểm cao hơn hẳn đội đó cộng 1. Đội có thứ hạng r không quá K thì được nhận huy chương loại r.
Có thể có nhiều đội cùng nhận một loại huy chương, cũng có thể có loại huy chương không trao cho đội nào. Ví dụ bốn đội có thứ hạng 1, 1, 3, 4 và có 3 loại huy chương thì số đội nhận mỗi loại lần lượt là 2, 0, 1.
Hãy đếm xem có bao nhiêu kết quả trao huy chương khác nhau. Mỗi kết quả là dãy K số, số thứ i là số đội nhận huy chương loại i.
Vào: một dòng gồm N và K.
Ra: số dư khi chia số kết quả cho 1000000007.
Giới hạn: 1 ≤ K ≤ N ≤ 10^6.
''', '''
MOD = 1000000007
n, k = map(int, input().split())
print(pow(2, k - 1, MOD) * (n - k + 1) % MOD)
''', '''
Xếp các đội theo thứ hạng. Các đội đồng hạng đứng liền nhau thành một nhóm, thứ hạng của nhóm chính là vị trí của đội đầu tiên trong nhóm.
Kết quả trao huy chương được xác định bởi hai điều: trong các vị trí từ 1 đến K, vị trí nào bắt đầu một nhóm mới, và nhóm cuối cùng được trao huy chương kết thúc ở đâu.
Vị trí 1 luôn bắt đầu một nhóm. Mỗi vị trí từ 2 đến K có thể bắt đầu nhóm mới hoặc không, nên có 2 mũ K - 1 khả năng.
Nhóm cuối cùng được trao huy chương phải chứa vị trí K, nó có thể kết thúc ở bất kỳ vị trí nào từ K đến N, tức là N - K + 1 khả năng. Nhân hai số lại, tính lũy thừa bằng pow có lấy số dư.
''', ['3 2', '5 5'], lambda r: f"{(n := r.randint(1, 6))} {r.randint(1, n)}", _hc2,
    an=[('1 1', 'Chỉ có một đội.'), ('6 1', 'Chỉ có một loại huy chương.'), ('60 40', 'Kết quả vượt quá 1000000007 nên phải lấy số dư.')],
    lon=[('1000000 1000000', 'K bằng N.'), ('1000000 499999', 'N lớn nhất.'), ('1000000 1', 'Một loại huy chương, rất nhiều đội.')], ngoai=('r', 'i'))


def _xn(r):
    ra = [str(t := r.randint(1, 5))]
    for _ in range(t):
        n = r.choice([1, 2, 5, 12, 40])
        z = r.randint(1, n)
        nhiem = r.choice([[], [z], [z, z + 1] if z < n else [z]])
        ra.append(f"{n} {''.join(str(int(any((i ^ i // 2) >> j & 1 for i in nhiem))) for j in range(10))}")
    return '\n'.join(ra)


def _xn2(t):
    kq = []
    for x in t.split('\n')[1:]:
        n, ket_qua = x.split()
        n = int(n)
        hop = []
        for nhiem in [set(), *({i} for i in range(1, n + 1)), *({i, i + 1} for i in range(1, n))]:
            if all((ket_qua[j] == '1') == any((i ^ i // 2) // 2 ** j % 2 for i in nhiem) for j in range(10)):
                hop.append(nhiem)
        chac = set.intersection(*hop)
        kq.append(chac.pop() if chac else -1)
    return kq


bai('icpc21re-g', 5, 'Mã Gray, phép toán bit', '''
Có N người xếp hàng, đánh số từ 1 đến N. Có nhiều nhất hai người nhiễm vi-rút, và nếu có đúng hai người thì họ đứng cạnh nhau. Phòng xét nghiệm chỉ còn 10 bộ xét nghiệm, đánh số từ 0 đến 9. Mỗi bộ xét nghiệm gộp mẫu của nhiều người, kết quả là 1 nếu trong đó có ít nhất một người nhiễm, là 0 nếu không có ai.
Cách gộp mẫu như sau. Người thứ i có mã C_i = i ^ (i // 2), dấu ^ là phép XOR trong Python. Mẫu của người thứ i được cho vào bộ xét nghiệm thứ j khi bit thứ j của C_i bằng 1, tức là khi C_i >> j & 1 bằng 1.
Biết kết quả của 10 bộ xét nghiệm, hãy tìm một người chắc chắn nhiễm vi-rút.
Trong đề gốc, thí sinh tự nghĩ cách gộp mẫu rồi hỏi máy chấm. Bản này cho sẵn cách gộp.
Vào: dòng đầu là số T của các tình huống; T dòng tiếp theo, mỗi dòng gồm số N và 10 chữ số 0 hoặc 1 viết liền, chữ số đầu là kết quả của bộ xét nghiệm số 0, chữ số cuối là của bộ số 9. Kết quả luôn đúng với một tình huống có thật.
Ra: gồm T dòng, mỗi dòng là số thứ tự của người chắc chắn nhiễm vi-rút, hoặc -1 nếu không có ai nhiễm.
Giới hạn: 1 ≤ T ≤ 200, 1 ≤ N ≤ 1000.
''', '''
# nguoi[mã]: số thứ tự của người có mã đó
nguoi = {i ^ (i // 2): i for i in range(1, 1001)}

t = int(input())
for _ in range(t):
    n, ket_qua = input().split()
    # Chữ số đầu ứng với bit 0 nên phải đảo ngược trước khi đổi sang số
    ma = int(ket_qua[::-1], 2)
    print(nguoi.get(ma, -1))
''', '''
Hãy viết mã của những người từ 1 tới 8 dưới dạng nhị phân rồi so sánh mã của hai người đứng cạnh nhau.
Mã của hai người đứng cạnh nhau chỉ khác nhau đúng một bit. Đây gọi là mã Gray.
Nếu chỉ có một người nhiễm thì 10 kết quả chính là mã của người đó. Nếu có hai người đứng cạnh nhau, bộ xét nghiệm nào có một trong hai người thì ra 1, nên kết quả bằng mã có nhiều bit 1 hơn, tức là mã của một trong hai người.
Vì vậy chỉ cần ghép 10 kết quả thành một mã rồi tìm xem mã đó của ai. Lập sẵn bảng tra từ mã ra số thứ tự. Không ai có mã 0 nên khi mọi kết quả đều là 0 thì không có người nhiễm.
''', ['3\n10 1100000000\n10 0000000000\n7 1110000000', '2\n1000 0000000011\n5 0110000000'], _xn, _xn2,
    an=[('1\n1 1000000000', 'Chỉ có một người và người đó nhiễm.'), ('1\n1 0000000000', 'Chỉ có một người và không ai nhiễm.'), ('2\n1000 0001110001\n1000 0011110001', 'Người đứng gần cuối hàng.')],
    lon=[(['200\n', '\n'.join(f"1000 {''.join(str((i * 5 + 1 ^ (i * 5 + 1) // 2) >> j & 1) for j in range(10))}" for i in range(199)), '\n1000 0000000000'], 'T và N lớn nhất.')],
    ten={'T': 'int(dong[0][0])', 'N': '[int(x[0]) for x in dong[1:]]'}, ngoai=('C', 'i', 'j'))


def _hv(r):
    ra = [str(t := r.randint(1, 2))]
    for _ in range(t):
        n = r.choice([2, 3, 4, 4, 5])
        while True:
            d = r.sample([(x, y) for x in range(-3, 4) for y in range(-3, 4)], n)
            if all((c - a) * (g - b) != (f - a) * (e - b) for (a, b), (c, e), (f, g) in combinations(d, 3)):
                break
        ra += [str(n), *(f'{x} {y}' for x, y in d)]
    return '\n'.join(ra)


def _hv2(t):
    d = dong(t)
    kq, i = [], 1
    for _ in range(d[0][0]):
        n = d[i][0]
        diem = d[i + 1:i + 1 + n]
        i += n + 1
        so_canh = {c: 1 << k for k, c in enumerate(combinations(range(n), 2))}
        loi = []
        for k in range(3, n + 1):
            for p in permutations(range(n), k):
                if p[0] == min(p):
                    quay = [(diem[p[j - 1]][0] - diem[p[j - 2]][0]) * (diem[p[j]][1] - diem[p[j - 1]][1]) - (diem[p[j - 1]][1] - diem[p[j - 2]][1]) * (diem[p[j]][0] - diem[p[j - 1]][0]) for j in range(k)]
                    # Luôn rẽ trái và chỉ quay một vòng thì là đa giác lồi
                    if min(quay) > 0 and all((diem[p[j]][0] - diem[p[0]][0]) * (diem[p[j + 1]][1] - diem[p[0]][1]) > (diem[p[j]][1] - diem[p[0]][1]) * (diem[p[j + 1]][0] - diem[p[0]][0]) for j in range(1, k - 1)):
                        loi.append(sum(so_canh[tuple(sorted((p[j], p[j - 1])))] for j in range(k)))
        nho = {}

        def thang(ve):
            if ve not in nho:
                nho[ve] = any(not ve & c and (any((ve | c) & x == x for x in loi) or not thang(ve | c)) for c in so_canh.values())
            return nho[ve]
        kq.append('Hoang' if thang(0) else 'Vuong')
    return kq


bai('icpc21re-h', 4, 'Trò chơi, suy luận', '''
Trên mặt phẳng có N điểm, không có ba điểm nào thẳng hàng. Hoàng và Vương lần lượt chơi, Hoàng đi trước. Ở mỗi lượt, người chơi chọn hai điểm chưa được nối với nhau rồi vẽ đoạn thẳng nối hai điểm đó.
Ai vẽ xong mà tạo ra một đa giác lồi thì thắng ngay. Mọi đỉnh của đa giác phải là điểm trong N điểm đã cho, mọi cạnh phải là đoạn thẳng đã vẽ.
Ai tới lượt mà không còn cách vẽ nào thì thua.
Cả hai đều chơi thật giỏi. Hãy cho biết ai thắng.
Vào: dòng đầu là số ván chơi T; mỗi ván gồm một dòng ghi số N, sau đó là N dòng, mỗi dòng gồm tọa độ X_i và Y_i của một điểm.
Ra: gồm T dòng, mỗi dòng ghi Hoang hoặc Vuong là người thắng.
Giới hạn: 1 ≤ T ≤ 20, 2 ≤ N ≤ 64, -10^6 ≤ X_i, Y_i ≤ 10^6.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    # Vị trí các điểm không ảnh hưởng tới kết quả nhưng vẫn phải đọc
    diem = [input() for _ in range(n)]
    print('Hoang' if n // 2 % 2 == 1 else 'Vuong')
''', '''
Tam giác cũng là đa giác lồi. Khi nào thì người chơi tạo được một tam giác?
Nếu đang có hai đoạn thẳng chung một đầu thì người tới lượt nối hai đầu còn lại là được một tam giác và thắng ngay. Vì vậy ai cũng tránh vẽ đoạn thẳng chung đầu với một đoạn đã có.
Nước đi an toàn là nối hai điểm chưa có đoạn nào đi qua. Mỗi nước như vậy dùng hết hai điểm, nên luôn có đúng N // 2 nước an toàn, dù hai bên chơi thế nào.
Người phải đi sau khi hết nước an toàn sẽ thua. Vậy Hoàng thắng khi N // 2 là số lẻ. Tọa độ các điểm không ảnh hưởng gì tới kết quả.
''', ['2\n3\n0 0\n4 1\n2 5\n4\n0 0\n5 0\n5 5\n0 5', '1\n2\n-3 7\n8 8'], _hv, _hv2,
    an=[('1\n5\n0 0\n10 0\n10 10\n0 10\n4 3', 'Một điểm nằm trong bốn điểm kia.'), ('3\n2\n1000000 -1000000\n-1000000 1000000\n2\n0 0\n1 1\n2\n5 5\n6 7', 'Chỉ có hai điểm, vẽ xong một đoạn là hết nước đi.')],
    lon=[(['20\n', '\n'.join('\n'.join([str(n), *(f'{x} {x * x}' for x in range(-(n // 2), n - n // 2))]) for n in range(45, 65))], 'T và N lớn nhất.')],
    ten={'T': 'dong[0][0]', 'N': '[x[0] for x in dong[1:] if len(x) == 1]', 'X': '[x[0] for x in dong if len(x) == 2]', 'Y': '[x[1] for x in dong if len(x) == 2]'})


def _bp2(t):
    dai = 2 * len(t.strip()) + 2
    return next(m for m in range(10 ** (dai // 2 - 1), 10 ** (dai // 2)) if str(m * m).startswith(t.strip()) and len(str(m * m)) == dai)


bai('icpc21re-i', 5, 'Căn bậc hai của số nguyên rất lớn', '''
Cho số nguyên dương N có L chữ số. Hãy tìm số nguyên dương M nhỏ nhất thỏa cả hai điều kiện:
M x M có đúng 2 x L + 2 chữ số.
Các chữ số đầu tiên của M x M tạo thành số N.
Ví dụ với N = 7 thì M x M phải có 4 chữ số và bắt đầu bằng chữ số 7. Số nhỏ nhất như vậy là 7056 = 84 x 84, nên M = 84.
Đề gốc nhận mọi số M mà N xuất hiện ở đâu đó trong M x M. Bản này thêm điều kiện để chỉ có một đáp số.
Vào: một dòng là số N.
Ra: số M.
Giới hạn: 1 ≤ L ≤ 1000.
''', '''
from math import isqrt

s = input()
# M x M phải lớn hơn hoặc bằng số gồm N rồi tới L + 2 chữ số 0
nho_nhat = int(s) * 10 ** (len(s) + 2)
print(isqrt(nho_nhat - 1) + 1)
''', '''
M x M có 2 x L + 2 chữ số và bắt đầu bằng N, nên nó gồm N rồi tới L + 2 chữ số tùy ý. Số nhỏ nhất có dạng này là N x 10 mũ L + 2.
Vì cần M nhỏ nhất, hãy lấy căn bậc hai của số đó rồi làm tròn lên.
Có chắc M x M vẫn bắt đầu bằng N không? Hai số chính phương liền nhau ở gần đó cách nhau 2 x M + 1, nhỏ hơn 10 mũ L + 2, nên luôn có một số chính phương rơi vào khoảng cần tìm.
Số có hàng nghìn chữ số thì không dùng được căn bậc hai của số thực. Hàm isqrt trong thư viện math tính đúng phần nguyên của căn bậc hai với số nguyên lớn tùy ý. Làm tròn lên bằng isqrt(x - 1) + 1.
''', ['7', '25'], lambda r: str(r.choice([r.randint(1, 9), r.randint(10, 99), r.randint(100, 999)])), _bp2,
    an=[('1', 'Căn bậc hai là số nguyên.'), ('99', 'M x M rất gần số nhỏ nhất có nhiều chữ số hơn.'), ('100', 'N có chữ số 0 ở cuối.')],
    lon=[(['3', S(3, 999, '0123456789')], 'N có 1000 chữ số.'), ([X(1000, '9')], 'N gồm toàn chữ số 9.'), (['1', X(999, '0')], 'N là lũy thừa của 10.')],
    ten={'L': 'len(str(dong[0][0]))'}, ngoai=('N', 'M'))


def _gx(r):
    ra, n = [''.join(r.choice('abc') for _ in range(r.randint(1, 3)))], r.randint(1, 6)
    for i in range(1, n + 1):
        k = 5 if i == n else r.choice([1, 2, 3, 3, 4, 5])
        u, v = r.randrange(i), r.randrange(i)
        ra.append(f"{k} {u} {r.choice('abc')}" if k < 3 else f'4 {u}' if k == 4 else f'{k} {u} {v}')
    return '\n'.join([ra[0], str(n), *ra[1:]])


def _gx2(t):
    d = t.split('\n')
    f, kq = [d[0]], []
    for x in d[2:]:
        k, u, *v = x.split()
        a = f[int(u)]
        if k == '1':
            f.append(a + v[0])
        elif k == '2':
            f.append(v[0] + a)
        elif k == '3':
            f.append(a + f[int(v[0])])
        elif k == '4':
            f.append(a[::-1])
        else:
            b = f[int(v[0])]
            kq.append(len({a[:i] + b[j:] for i in range(1, len(a) + 1) for j in range(len(b))}))
            f.append(f[-1])
    return kq


bai('icpc21re-j', 5, 'Đếm xâu khác nhau', '''
Lúc đầu có xâu số 0 gồm các chữ cái thường. Có Q thao tác, đánh số từ 1 đến Q. Thao tác thứ i luôn tạo ra xâu số i, các xâu cũ vẫn giữ nguyên. Có năm loại thao tác:
1 U C: xâu mới là xâu số U viết thêm chữ cái C vào cuối.
2 U C: xâu mới là xâu số U viết thêm chữ cái C vào đầu.
3 U V: xâu mới là xâu số U viết liền với xâu số V.
4 U: xâu mới là xâu số U viết ngược lại.
5 U V: xâu mới giống hệt xâu vừa tạo ở thao tác trước. Ngoài ra, xét mọi cách ghép một phần đầu khác rỗng của xâu số U với một phần cuối khác rỗng của xâu số V, hãy đếm số xâu khác nhau nhận được.
Phần đầu của xâu gồm một số chữ cái đầu tiên, phần cuối gồm một số chữ cái cuối cùng, có thể lấy cả xâu.
Vào: dòng đầu là xâu số 0; dòng hai là số Q; Q dòng tiếp theo, mỗi dòng là một thao tác. Các xâu được nhắc tới trong thao tác luôn đã có.
Ra: với mỗi thao tác loại 5, in số dư khi chia kết quả cho 1000000007. Có ít nhất một thao tác loại 5.
Giới hạn: xâu số 0 có từ 1 đến 1000 chữ cái, 1 ≤ Q ≤ 2000.
''', '''
from collections import Counter

MOD = 1000000007

def ghep(a, b):
    """Mỗi xâu chỉ cần nhớ: độ dài, số lần xuất hiện mỗi chữ cái, chữ đầu, chữ cuối."""
    dem = a[1] + b[1]
    for c in dem:
        dem[c] %= MOD
    return (a[0] + b[0]) % MOD, dem, a[2], b[3]

def mot_chu(c):
    return 1, Counter(c), c, c

dau = input()
xau = [(len(dau), Counter(dau), dau[0], dau[-1])]
q = int(input())
for _ in range(q):
    loai, u, *con_lai = input().split()
    a = xau[int(u)]
    if loai == '1':
        xau.append(ghep(a, mot_chu(con_lai[0])))
    elif loai == '2':
        xau.append(ghep(mot_chu(con_lai[0]), a))
    elif loai == '3':
        xau.append(ghep(a, xau[int(con_lai[0])]))
    elif loai == '4':
        xau.append((a[0], a[1], a[3], a[2]))
    else:
        b = xau[int(con_lai[0])]
        # Cặp chữ giống nhau: một chữ của a không ở đầu, một chữ của b không ở cuối
        trung = sum((a[1][c] - (c == a[2])) * (b[1][c] - (c == b[3])) for c in a[1])
        print((a[0] * b[0] - trung) % MOD)
        xau.append(xau[-1])
''', '''
Nếu xâu U có x chữ và xâu V có y chữ thì có x nhân y cách ghép. Cần trừ đi số lần bị trùng.
Hai cách ghép cho cùng một xâu khi chữ cuối của phần đầu có thể chuyển sang làm chữ đầu của phần cuối. Ví dụ abc ghép với de và ab ghép với cde cho cùng một xâu.
Một lần trùng ứng với một cặp chữ giống nhau: một chữ của U không phải chữ đầu tiên, và một chữ của V không phải chữ cuối cùng. Các cách ghép cho cùng một xâu tạo thành một dãy liền nhau, nên số xâu khác nhau bằng số cách ghép trừ số cặp chữ như vậy.
Vì vậy không cần lưu cả xâu, vốn có thể dài tới hàng tỉ tỉ chữ. Chỉ cần nhớ độ dài, số lần xuất hiện của mỗi chữ cái, chữ đầu và chữ cuối. Mọi thao tác đều tính được các số này từ xâu cũ.
''', ['ba\n4\n1 0 a\n4 1\n5 1 2\n5 0 1', 'x\n3\n3 0 0\n3 1 1\n5 2 2'], _gx, _gx2,
    an=[('a\n1\n5 0 0', 'Xâu chỉ có một chữ cái.'), ('ab\n4\n2 0 b\n5 1 0\n5 0 1\n4 3', 'Loại 5 cũng tạo ra xâu mới.'), ('abc\n2\n5 0 0\n1 1 z', 'Mọi chữ cái đều khác nhau.')],
    lon=[([S(3, 1000, 'abcdefghijklmnopqrstuvwxyz'), '\n2000\n', '\n'.join(f'3 {i - 1} {max(i - 2, 0)}' if i % 4 == 1 else f"{i % 4 or 1} {i - 1} {'xyz'[i % 3]}" if i % 4 in (0, 2) else f'4 {i - 1}' if i % 40 != 3 else f'5 {i - 1} {i // 2}' for i in range(1, 2000)), '\n5 1999 1998'], 'Q lớn nhất, xâu dài gấp đôi sau vài thao tác.'), ([X(1000, 'a'), '\n60\n', '\n'.join(f'3 {i - 1} {i - 1}' for i in range(1, 60)), '\n5 59 59'], 'Xâu chỉ có một loại chữ cái, dài tới hàng tỉ tỉ.')],
    ten={'Q': 'int(dong[1][0])'}, ngoai=('U', 'C', 'V'))


def _kq2(t):
    d = dong(t)
    a, kq = d[1], []
    for x, y, k in d[2:]:
        kq.append(sum(sum(abs(p - q) for p, q in combinations(a[i:j + 1], 2)) <= k for i in range(x - 1, y) for j in range(i, y)))
    return kq


bai('icpc21re-k', 5, 'Bảng cộng dồn hai chiều, hai con trỏ', '''
Cho dãy A gồm N số nguyên. Độ lệch của đoạn từ vị trí i đến vị trí j được tính như sau: với mỗi cặp phần tử trong đoạn, lấy hiệu của số lớn trừ số nhỏ, rồi cộng tất cả các hiệu lại. Đoạn chỉ có một phần tử thì độ lệch bằng 0.
Có Q câu hỏi, mỗi câu hỏi gồm ba số L, R và K. Hãy đếm số đoạn nằm trọn trong các vị trí từ L đến R và có độ lệch không quá K.
Vào: dòng đầu là N và Q; dòng hai gồm N số A_i; Q dòng tiếp theo, mỗi dòng gồm L, R và K.
Ra: gồm Q dòng, mỗi dòng là câu trả lời cho một câu hỏi.
Giới hạn: 1 ≤ N ≤ 400, 1 ≤ Q ≤ 200, -10^9 ≤ A_i ≤ 10^9, 1 ≤ L ≤ R ≤ N, 0 ≤ K ≤ 10^18.
''', '''
n, q = map(int, input().split())
a = list(map(int, input().split()))

# lech[i][j]: độ lệch của đoạn từ i đến j, bằng 0 khi j < i
lech = [[0] * n for _ in range(n + 1)]
for i in range(n - 1, -1, -1):
    for j in range(i + 1, n):
        lech[i][j] = lech[i + 1][j] + lech[i][j - 1] - lech[i + 1][j - 1] + abs(a[i] - a[j])

for _ in range(q):
    l, r, k = map(int, input().split())
    dem = 0
    # j là vị trí đầu tiên mà đoạn từ i đến j có độ lệch vượt quá K
    j = l - 1
    for i in range(l - 1, r):
        while j < r and lech[i][j] <= k:
            j += 1
        dem += j - i
    print(dem)
''', '''
Trước hết cần tính nhanh độ lệch của mọi đoạn. Gọi F(i, j) là độ lệch của đoạn từ i đến j.
Các cặp trong đoạn i..j gồm: các cặp trong i+1..j, các cặp trong i..j-1, và cặp gồm hai đầu i, j. Các cặp trong i+1..j-1 bị tính hai lần nên phải trừ đi một lần. Vậy mỗi F(i, j) tính được ngay từ ba số đã có.
Với một câu hỏi, cố định đầu trái i. Đầu phải j càng xa thì độ lệch càng lớn, nên các j thỏa điều kiện đứng liền nhau bắt đầu từ i.
Khi i tăng lên, độ lệch của đoạn i..j chỉ giảm đi nên vị trí xa nhất của j không bao giờ lùi lại. Dùng hai con trỏ cùng tiến về phía phải, mỗi câu hỏi chỉ mất khoảng 2 x N bước.
''', ['5 3\n3 1 4 4 2\n1 5 3\n3 4 0\n1 5 100', '1 1\n7\n1 1 0'], lambda r: f"{(n := r.randint(1, 7))} {(q := r.randint(1, 4))}\n{' '.join(str(r.randint(-3, 4)) for _ in range(n))}\n" + '\n'.join('{} {} {}'.format(*sorted((r.randint(1, n), r.randint(1, n))), r.randint(0, 20)) for _ in range(q)), _kq2,
    an=[('4 2\n5 5 5 5\n1 4 0\n2 3 0', 'Các số bằng nhau nên độ lệch luôn bằng 0.'), ('3 2\n-1000000000 0 1000000000\n1 3 3999999999\n1 3 4000000000', 'Độ lệch vừa đúng bằng K.')],
    lon=[(['400 200\n', R(3, 400, -1000000000, 1000000000), '\n', '\n'.join(f'{i % 50 + 1} {400 - i % 37} {10 ** (i % 14 + 5)}' for i in range(199)), '\n1 400 1000000000000000000'], 'N, Q và K lớn nhất.'), (['400 200\n', X(200, '-1000000000 1000000000', ' '), '\n', '\n'.join(f'{i + 1} 400 {i * i * 1000000000}' for i in range(200))], 'Số lớn và số nhỏ xen kẽ nhau.')],
    ten={'K': '[x[2] for x in dong[2:]]', 'L': '[x[0] for x in dong[2:]]', 'R': '[x[1] for x in dong[2:]]'}, ngoai=('F', 'i', 'j'))


def _tp2(t):
    kq = []
    for x in so(t)[1:]:
        duong = ''
        while x > 1:
            duong, x = 'LR'[x % 2] + duong, x // 2
        kq.append(duong)
    return kq


bai('icpc21re-l', 4, 'Cây nhị phân, hệ nhị phân', '''
Một cây nhị phân đầy đủ có các đỉnh được đánh số từ 1. Đỉnh 1 là gốc. Mỗi đỉnh i có con trái là đỉnh 2 x i và con phải là đỉnh 2 x i + 1.
Đường đi từ gốc xuống một đỉnh được viết bằng dãy chữ cái: L là đi xuống con trái, R là đi xuống con phải.
Có T câu hỏi. Mỗi câu hỏi cho số N, hãy viết đường đi từ gốc tới đỉnh N.
Vào: dòng đầu là số T; T dòng tiếp theo, mỗi dòng là một số N.
Ra: gồm T dòng, mỗi dòng là một đường đi.
Giới hạn: 1 ≤ T ≤ 50, 2 ≤ N ≤ 2^30 - 1.
''', '''
t = int(input())
for _ in range(t):
    n = int(input())
    # Bỏ "0b" và chữ số 1 đầu tiên (gốc), mỗi chữ số còn lại là một bước đi
    print(bin(n)[3:].replace('0', 'L').replace('1', 'R'))
''', '''
Đi ngược từ đỉnh N lên gốc: đỉnh cha của N là N // 2. N chẵn thì N là con trái, N lẻ thì N là con phải.
Ghi lại các bước khi đi ngược lên rồi đảo ngược thứ tự là được đường đi từ gốc xuống.
Có cách nhìn khác: đi xuống con trái là viết thêm chữ số 0 vào cuối số nhị phân, đi xuống con phải là viết thêm chữ số 1.
Vì vậy đường đi nằm sẵn trong cách viết nhị phân của N. Bỏ chữ số 1 đầu tiên, đổi 0 thành L và 1 thành R.
''', ['3\n5\n12\n3', '1\n2'], lambda r: '\n'.join(map(str, [t := r.randint(1, 5), *(r.randint(2, r.choice([7, 60, 2 ** 30 - 1])) for _ in range(t))])), _tp2,
    an=[('2\n1023\n1024', 'Đi hết về bên phải, đi hết về bên trái.')],
    lon=[(['50\n', R(3, 48, 2, 1073741823, '\n'), '\n1073741823\n536870912'], 'T và N lớn nhất.')],
    ten={'N': '[x[0] for x in dong[1:]]'}, ngoai=('L', 'R', 'i'))


bai('icpc21re-m', 5, 'Cộng dồn theo từng chữ số', '''
Số con của một số là số tạo bởi một hoặc nhiều chữ số đứng liền nhau của nó. Ví dụ số 207 có các số con là 207, 20, 07, 2, 0 và 7. Số con bắt đầu bằng chữ số 0 vẫn được tính, 07 là số 7. Hai số con ở vị trí khác nhau được tính riêng dù có giá trị bằng nhau.
Cho số nguyên dương N. Hãy tính tổng bình phương của mọi số con của N.
Vào: một dòng là số N.
Ra: số dư khi chia tổng cho 1000000007.
Giới hạn: N có từ 1 đến 50000 chữ số.
''', '''
MOD = 1000000007
kq = 0
# Xét các số con kết thúc ở chữ số hiện tại: có bao nhiêu số, tổng, tổng bình phương
so_luong = tong = binh_phuong = 0
for c in input():
    d = int(c)
    # Mỗi số con cũ x thành 10x + d, thêm một số con mới bắt đầu từ chữ số này
    so_luong += 1
    binh_phuong = (100 * binh_phuong + 20 * d * tong + d * d * so_luong) % MOD
    tong = (10 * tong + d * so_luong) % MOD
    kq += binh_phuong
print(kq % MOD)
''', '''
N có tới 50000 chữ số nên có hơn một tỉ số con, không thể xét từng số. Hãy gom các số con theo chữ số cuối cùng của chúng.
Giả sử đã biết các số con kết thúc ở chữ số trước. Viết thêm chữ số d thì mỗi số x trong đó thành 10 x + d, và có thêm một số con mới là d.
Bình phương của 10 x + d bằng 100 lần x bình phương, cộng 20 d x, cộng d bình phương. Vậy muốn có tổng bình phương mới thì chỉ cần biết tổng bình phương cũ, tổng cũ và số lượng.
Số con mới gồm một mình chữ số d cũng có dạng 10 x + d với x = 0, nên chỉ cần tăng số lượng lên 1 trước khi tính. Mỗi chữ số chỉ cần vài phép tính.
''', ['207', '11'], lambda r: ''.join([r.choice('123456789'), *(r.choice('0123456789') for _ in range(r.randint(0, 9)))]),
    lambda t: sum(int(t[i:j]) ** 2 for i in range(len(t)) for j in range(i + 1, len(t) + 1)) % 1000000007 if len(t) < 100 else None,
    an=[('9', 'N chỉ có một chữ số.'), ('100000', 'Rất nhiều chữ số 0.'), ('9999999999', 'Tổng vượt quá 1000000007 nên phải lấy số dư.')],
    lon=[(['4', S(3, 49999, '0123456789')], 'N có nhiều chữ số nhất.'), ([X(50000, '9')], 'N gồm toàn chữ số 9.')],
    ten={'N': 'str(dong[0][0])'}, ngoai=('d', 'x'))
