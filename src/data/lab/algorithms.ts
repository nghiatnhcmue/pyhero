import type { MemoryLook } from '../../components/trace/MemoryView.tsx';
import { edgesOf, py } from '../../lib/lab/input.ts';
import type { LabAlgorithm, LabData, LabGroup } from './types.ts';

/** Mỗi thuật toán có kiểu dữ liệu riêng, danh sách chung thì không cần biết */
const algorithm = <V extends LabData>(a: LabAlgorithm<V>): LabAlgorithm => a as unknown as LabAlgorithm;

type Pick = (min: number, max: number) => number;
const numbers = (pick: Pick, count: number, min = 1, max = 50): number[] => Array.from({ length: count }, () => pick(min, max));
const ascending = (list: number[]): number[] => [...list].sort((x, y) => x - y);
const isSorted = (list: number[]): boolean => list.every((x, i) => i === 0 || list[i - 1] <= x);

const LIST = { key: 'a', label: 'Dãy số', kind: 'list', min: 0, max: 99, size: [2, 9] } as const;
const SORTED = { ...LIST, label: 'Dãy số (máy tự xếp tăng dần)', sorted: true, size: [2, 10] } as const;

/** Lấy đồng to nhất trước, cho tới khi đủ tiền. Không trả được thì là Infinity. */
export function greedyCoins(coins: number[], amount: number): number {
  let left = amount;
  let used = 0;
  for (const coin of [...coins].sort((x, y) => y - x)) {
    used += Math.floor(left / coin);
    left %= coin;
  }
  return left === 0 ? used : Infinity;
}

/** Xếp các đỉnh thành vòng tròn, đỉnh đầu tiên ở trên cùng */
function circle(names: string[]): Record<string, readonly [number, number]> {
  return Object.fromEntries(
    names.map((name, i) => {
      const angle = (2 * Math.PI * i) / names.length - Math.PI / 2;
      return [name, [Math.round(50 + 36 * Math.cos(angle)), Math.round(30 + 22 * Math.sin(angle))] as const];
    }),
  );
}

const nodesOf = (edges: string): string[] => [...new Set(['A', ...edgesOf(edges).flat()])].sort();

export const LAB_GROUPS: LabGroup[] = [
  {
    title: 'Duyệt và tìm kiếm',
    algorithms: [
      algorithm<{ a: number[] }>({
        id: 'max',
        unit: 6,
        video: 'v4-2',
        title: 'Tìm số lớn nhất',
        idea: 'Coi số đầu tiên là lớn nhất. Đi qua từng số còn lại, gặp số lớn hơn thì ghi lại số đó.',
        fields: [LIST],
        start: { a: [12, 7, 25, 18, 31, 9] },
        random: (pick) => ({ a: numbers(pick, 7) }),
        code: ({ a }) => `a = ${py(a)}
lon_nhat = a[0]
for i in range(1, len(a)):
    if a[i] > lon_nhat:
        lon_nhat = a[i]
print(lon_nhat)`,
        look: { bars: ['a'], pointers: { a: ['i'] } },
        counters: [
          { label: 'So sánh', line: 'if a[i] > lon_nhat' },
          { label: 'Ghi lại số lớn hơn', line: 'lon_nhat = a[i]' },
        ],
        challenge: {
          ask: 'Nhập 6 số sao cho lon_nhat phải ghi lại đúng 5 lần.',
          done: ({ a }, [, updates]) => a.length === 6 && updates === 5,
          learn: 'Dãy tăng dần làm lon_nhat đổi nhiều nhất. Số lần so sánh thì lúc nào cũng là 5, vì số nào cũng phải xem qua.',
        },
      }),
      algorithm<{ s: string }>({
        id: 'palindrome',
        unit: 7,
        title: 'Kiểm tra chuỗi đối xứng',
        idea: 'So ký tự đầu với ký tự cuối, rồi hai bên cùng tiến vào giữa. Gặp một cặp khác nhau là biết ngay không đối xứng.',
        fields: [{ key: 's', label: 'Chuỗi', kind: 'text', size: [1, 12], allowed: /^[a-z0-9]+$/i, allowedNote: 'chữ cái không dấu và chữ số' }],
        start: { s: 'level' },
        random: (pick) => {
          const half = Array.from({ length: 3 }, () => 'abcde'[pick(0, 4)]);
          const back = [...half].reverse();
          if (pick(0, 1) === 1) back[pick(0, 2)] = 'x';
          return { s: [...half, 'm', ...back].join('') };
        },
        code: ({ s }) => `s = ${py(s)}
i, j = 0, len(s) - 1
doi_xung = True
while i < j:
    if s[i] != s[j]:
        doi_xung = False
        break
    i, j = i + 1, j - 1
print(doi_xung)`,
        look: { pointers: { s: ['i', 'j'] } },
        counters: [{ label: 'So sánh', line: 'if s[i] != s[j]' }],
        challenge: {
          ask: 'Nhập chuỗi 7 ký tự không đối xứng, nhưng phải so sánh tới 3 lần mới biết.',
          done: ({ s }, [compares], out) => s.length === 7 && compares === 3 && out.trim() === 'False',
          learn: 'Cặp khác nhau càng gần giữa thì càng lâu mới phát hiện ra. Ký tự chính giữa không cần so với ai.',
        },
      }),
      algorithm<{ a: number[]; x: number }>({
        id: 'linear',
        unit: 13,
        title: 'Tìm kiếm tuần tự',
        idea: 'Xem lần lượt từng số từ đầu dãy, gặp đúng số cần tìm thì dừng.',
        fields: [LIST, { key: 'x', label: 'Số cần tìm', kind: 'int', min: 0, max: 99 }],
        start: { a: [14, 3, 27, 8, 41, 19], x: 8 },
        random: (pick) => {
          const a = numbers(pick, 8);
          return { a, x: a[pick(0, 7)] };
        },
        code: ({ a, x }) => `a = ${py(a)}
x = ${x}
vi_tri = -1
for i in range(len(a)):
    if a[i] == x:
        vi_tri = i
        break
print(vi_tri)`,
        look: { pointers: { a: ['i'] } },
        counters: [{ label: 'So sánh', line: 'if a[i] == x' }],
        challenge: {
          ask: 'Nhập 8 số và số cần tìm sao cho phải so sánh đủ 8 lần.',
          done: ({ a }, [compares]) => a.length === 8 && compares === 8,
          learn: 'Tốn nhiều lần nhất là khi số cần tìm nằm cuối dãy hoặc không có trong dãy. Dãy dài gấp đôi thì tìm lâu gấp đôi.',
        },
      }),
      algorithm<{ a: number[]; x: number }>({
        id: 'binary',
        unit: 13,
        video: 'v13-1',
        title: 'Tìm kiếm nhị phân',
        idea: 'Dãy đã xếp tăng dần nên chỉ cần xem số ở giữa: nhỏ hơn số cần tìm thì bỏ nửa trái, lớn hơn thì bỏ nửa phải.',
        fields: [SORTED, { key: 'x', label: 'Số cần tìm', kind: 'int', min: 0, max: 99 }],
        start: { a: [3, 8, 14, 19, 27, 33, 41, 56], x: 41 },
        random: (pick) => {
          const a = ascending(numbers(pick, 10, 1, 99));
          return { a, x: a[pick(0, 9)] };
        },
        code: ({ a, x }) => `a = ${py(a)}
x = ${x}
trai, phai = 0, len(a) - 1
vi_tri = -1
while trai <= phai:
    giua = (trai + phai) // 2
    if a[giua] == x:
        vi_tri = giua
        break
    if a[giua] < x:
        trai = giua + 1
    else:
        phai = giua - 1
print(vi_tri)`,
        look: { pointers: { a: ['trai', 'giua', 'phai'] } },
        counters: [{ label: 'Số lần xem số ở giữa', line: 'giua = (trai' }],
        challenge: {
          ask: 'Nhập dãy 10 số và chọn số cần tìm sao cho chỉ xem số ở giữa đúng 1 lần đã thấy.',
          done: ({ a }, [looks], out) => a.length === 10 && looks === 1 && out.trim() !== '-1',
          learn: 'Số nằm ngay giữa dãy được tìm thấy đầu tiên. Còn trường hợp lâu nhất cũng chỉ mất 4 lần với 10 số, 10 lần với 1000 số.',
        },
      }),
      algorithm<{ a: number[]; x: number }>({
        id: 'two-pointers',
        unit: 14,
        video: 'v14-2',
        title: 'Hai con trỏ: tìm cặp có tổng bằng x',
        idea: 'Dãy đã xếp tăng dần. Lấy số đầu và số cuối: tổng còn nhỏ thì nhích con trỏ trái, tổng đã lớn thì lùi con trỏ phải.',
        fields: [SORTED, { key: 'x', label: 'Tổng cần tìm', kind: 'int', min: 0, max: 198 }],
        start: { a: [2, 5, 9, 14, 20, 26, 33], x: 34 },
        random: (pick) => {
          const a = ascending(numbers(pick, 8));
          return { a, x: a[pick(0, 3)] + a[pick(4, 7)] };
        },
        code: ({ a, x }) => `a = ${py(a)}
x = ${x}
i, j = 0, len(a) - 1
cap = None
while i < j:
    tong = a[i] + a[j]
    if tong == x:
        cap = (a[i], a[j])
        break
    if tong < x:
        i = i + 1
    else:
        j = j - 1
print(cap)`,
        look: { pointers: { a: ['i', 'j'] } },
        counters: [{ label: 'Số cặp đã thử', line: 'tong = a[i] + a[j]' }],
        challenge: {
          ask: 'Nhập 8 số và một tổng mà không cặp nào có. Xem phải thử bao nhiêu cặp.',
          done: ({ a }, _counts, out) => a.length === 8 && out.trim() === 'None',
          learn: 'Chỉ thử 7 cặp là biết chắc không có, trong khi 8 số ghép được tới 28 cặp. Mỗi lần so đã loại hẳn một số.',
        },
      }),
      algorithm<{ a: number[]; l: number; r: number }>({
        id: 'prefix-sum',
        unit: 14,
        video: 'v14-1',
        title: 'Mảng cộng dồn',
        idea: 'Tính trước s[i] là tổng i số đầu tiên. Sau đó tổng của đoạn nào cũng chỉ cần một phép trừ.',
        fields: [
          LIST,
          { key: 'l', label: 'Đoạn từ vị trí', kind: 'int', min: 0, max: 8 },
          { key: 'r', label: 'đến vị trí', kind: 'int', min: 0, max: 8 },
        ],
        start: { a: [4, 1, 7, 3, 9, 2], l: 1, r: 4 },
        random: (pick) => ({ a: numbers(pick, 7, 1, 20), l: pick(0, 3), r: pick(3, 6) }),
        check: ({ a, l, r }) => {
          if (r >= a.length) return `Dãy có ${a.length} số nên vị trí cuối cùng là ${a.length - 1}.`;
          return l > r ? 'Vị trí đầu phải nhỏ hơn hoặc bằng vị trí cuối.' : null;
        },
        code: ({ a, l, r }) => `a = ${py(a)}
s = [0]
for i in range(len(a)):
    s.append(s[i] + a[i])

trai, phai = ${l}, ${r}
tong = s[phai + 1] - s[trai]
print(tong)`,
        look: { pointers: { a: ['i', 'trai', 'phai'] } },
        counters: [{ label: 'Phép cộng', line: 's.append' }],
        challenge: {
          ask: 'Nhập ít nhất 5 số và chọn đoạn để kết quả đúng bằng tổng của cả dãy.',
          done: ({ a, l, r }) => a.length >= 5 && l === 0 && r === a.length - 1,
          learn: 'Tổng cả dãy là s[n] - s[0], cũng chỉ một phép trừ. Khi phải trả lời hàng nghìn đoạn, cách này nhanh hơn cộng lại từ đầu rất nhiều.',
        },
      }),
    ],
  },
  {
    title: 'Sắp xếp',
    algorithms: [
      algorithm<{ a: number[] }>({
        id: 'bubble',
        unit: 13,
        video: 'v13-2',
        title: 'Sắp xếp nổi bọt',
        idea: 'So từng cặp đứng cạnh nhau, sai thứ tự thì đổi chỗ. Sau mỗi lượt, số lớn nhất còn lại trôi về cuối.',
        fields: [LIST],
        start: { a: [29, 10, 14, 37, 5] },
        random: (pick) => ({ a: numbers(pick, 6) }),
        presets: [
          { label: 'Đã xếp sẵn', data: { a: [5, 12, 20, 28, 35, 44] } },
          { label: 'Xếp ngược', data: { a: [44, 35, 28, 20, 12, 5] } },
        ],
        code: ({ a }) => `a = ${py(a)}
n = len(a)
for i in range(n - 1):
    for j in range(n - 1 - i):
        if a[j] > a[j + 1]:
            a[j], a[j + 1] = a[j + 1], a[j]
print(a)`,
        look: { bars: ['a'], pointers: { a: ['j'] } },
        counters: [
          { label: 'So sánh', line: 'if a[j] > a[j + 1]' },
          { label: 'Đổi chỗ', line: 'a[j], a[j + 1] =' },
        ],
        challenge: {
          ask: 'Nhập 5 số sao cho phải đổi chỗ nhiều nhất có thể.',
          done: ({ a }, [, swaps]) => a.length === 5 && swaps === 10,
          learn: 'Dãy giảm dần cần 10 lần đổi chỗ, vì cặp nào cũng đang sai thứ tự. Dãy đã xếp sẵn thì không đổi lần nào nhưng vẫn so sánh đủ 10 lần.',
        },
      }),
      algorithm<{ a: number[] }>({
        id: 'selection',
        unit: 13,
        video: 'v13-2',
        title: 'Sắp xếp chọn',
        idea: 'Tìm số nhỏ nhất trong phần chưa xếp rồi đưa về đầu phần đó. Làm lại với phần còn lại.',
        fields: [LIST],
        start: { a: [29, 10, 14, 37, 5] },
        random: (pick) => ({ a: numbers(pick, 6) }),
        presets: [
          { label: 'Đã xếp sẵn', data: { a: [5, 12, 20, 28, 35] } },
          { label: 'Xếp ngược', data: { a: [44, 35, 28, 20, 12, 5] } },
        ],
        code: ({ a }) => `a = ${py(a)}
n = len(a)
for i in range(n - 1):
    nho = i
    for j in range(i + 1, n):
        if a[j] < a[nho]:
            nho = j
    a[i], a[nho] = a[nho], a[i]
print(a)`,
        look: { bars: ['a'], pointers: { a: ['i', 'j', 'nho'] } },
        counters: [
          { label: 'So sánh', line: 'if a[j] < a[nho]' },
          { label: 'Đổi chỗ', line: 'a[i], a[nho] =' },
        ],
        challenge: {
          ask: 'Nhập 6 số đã xếp sẵn từ bé đến lớn. Xem số lần so sánh có ít đi không.',
          done: ({ a }) => a.length === 6 && isSorted(a),
          learn: 'Vẫn đủ 15 lần: sắp xếp chọn không nhận ra dãy đã đúng thứ tự. Đổi lại, nó đổi chỗ rất ít, mỗi lượt đúng một lần.',
        },
      }),
      algorithm<{ a: number[] }>({
        id: 'insertion',
        unit: 13,
        video: 'v13-2',
        title: 'Sắp xếp chèn',
        idea: 'Giống xếp bài trên tay: lấy từng số, dời các số lớn hơn sang phải rồi chèn số đó vào chỗ trống.',
        fields: [LIST],
        start: { a: [29, 10, 14, 37, 5] },
        random: (pick) => ({ a: numbers(pick, 6) }),
        presets: [
          { label: 'Gần đúng thứ tự', data: { a: [5, 12, 28, 20, 35, 44] } },
          { label: 'Xếp ngược', data: { a: [44, 35, 28, 20, 12, 5] } },
        ],
        code: ({ a }) => `a = ${py(a)}
for i in range(1, len(a)):
    so = a[i]
    j = i - 1
    while j >= 0 and a[j] > so:
        a[j + 1] = a[j]
        j = j - 1
    a[j + 1] = so
print(a)`,
        look: { bars: ['a'], pointers: { a: ['i', 'j'] } },
        counters: [{ label: 'Dời sang phải', line: 'a[j + 1] = a[j]' }],
        challenge: {
          ask: 'Nhập 6 số khác nhau sao cho không phải dời số nào.',
          done: ({ a }, [moves]) => a.length === 6 && new Set(a).size === 6 && moves === 0,
          learn: 'Dãy đã xếp sẵn thì chỉ đi qua một lượt là xong. Vì vậy sắp xếp chèn rất nhanh khi dãy gần đúng thứ tự.',
        },
      }),
      algorithm<{ a: number[] }>({
        id: 'merge',
        unit: 15,
        title: 'Sắp xếp trộn',
        idea: 'Chia dãy làm đôi cho tới khi mỗi phần còn một số, rồi trộn hai phần đã xếp thành một phần lớn hơn.',
        fields: [{ ...LIST, size: [2, 8] }],
        start: { a: [29, 10, 14, 37] },
        random: (pick) => ({ a: numbers(pick, 6) }),
        presets: [
          { label: '8 số ngẫu nhiên', data: { a: [31, 8, 22, 45, 3, 17, 39, 12] } },
          { label: 'Xếp ngược', data: { a: [44, 35, 20, 5] } },
        ],
        code: ({ a }) => `def sap_xep(a):
    if len(a) <= 1:
        return a
    giua = len(a) // 2
    trai = sap_xep(a[:giua])
    phai = sap_xep(a[giua:])
    kq = []
    while trai and phai:
        if trai[0] <= phai[0]:
            kq.append(trai.pop(0))
        else:
            kq.append(phai.pop(0))
    return kq + trai + phai

print(sap_xep(${py(a)}))`,
        look: {},
        counters: [{ label: 'So sánh', line: 'if trai[0] <= phai[0]' }],
        challenge: {
          ask: 'Nhập 8 số sao cho chỉ phải so sánh 12 lần, ít nhất có thể.',
          done: ({ a }, [compares]) => a.length === 8 && compares === 12,
          learn: 'Ít nhất khi hai phần đem trộn không xen kẽ nhau, ví dụ dãy đã xếp sẵn. Nhiều nhất cũng chỉ 17 lần, còn nổi bọt luôn cần 28 lần cho 8 số.',
        },
      }),
    ],
  },
  {
    title: 'Số học',
    algorithms: [
      algorithm<{ n: number }>({
        id: 'to-binary',
        unit: 7,
        title: 'Đổi số sang nhị phân',
        idea: 'Chia n cho 2 liên tiếp, mỗi lần lấy số dư viết vào bên trái kết quả.',
        fields: [{ key: 'n', label: 'Số n', kind: 'int', min: 1, max: 9999 }],
        start: { n: 13 },
        random: (pick) => ({ n: pick(10, 200) }),
        code: ({ n }) => `n = ${n}
bit = ""
while n > 0:
    bit = str(n % 2) + bit
    n = n // 2
print(bit)`,
        look: { pointers: { bit: [] } },
        counters: [{ label: 'Số lần chia đôi', line: 'n = n // 2' }],
        challenge: {
          ask: 'Tìm số n có dạng nhị phân là sáu chữ số 1 liền nhau.',
          done: ({ n }) => n === 63,
          learn: '111111 là 63, tức 64 - 1. Số nhỏ hơn 64 luôn viết được bằng không quá 6 chữ số nhị phân, vì 64 là 2 mũ 6.',
        },
      }),
      algorithm<{ a: number; b: number }>({
        id: 'euclid',
        unit: 5,
        title: 'Thuật toán Euclid: ước chung lớn nhất',
        idea: 'Thay cặp (a, b) bằng (b, a chia dư b) cho tới khi b bằng 0. Số còn lại là ước chung lớn nhất.',
        fields: [
          { key: 'a', label: 'Số a', kind: 'int', min: 1, max: 999999 },
          { key: 'b', label: 'Số b', kind: 'int', min: 1, max: 999999 },
        ],
        start: { a: 84, b: 30 },
        random: (pick) => {
          const common = pick(2, 12);
          return { a: common * pick(5, 40), b: common * pick(5, 40) };
        },
        presets: [{ label: 'Hai số lớn', data: { a: 987654, b: 123456 } }],
        code: ({ a, b }) => `a = ${a}
b = ${b}
while b != 0:
    a, b = b, a % b
print(a)`,
        look: {},
        counters: [{ label: 'Số lần chia', line: 'a, b = b' }],
        challenge: {
          ask: 'Tìm hai số nhỏ hơn 100 mà phải chia ít nhất 8 lần.',
          done: ({ a, b }, [divisions]) => a < 100 && b < 100 && divisions >= 8,
          learn: 'Những cặp như 55 và 34 trong dãy Fibonacci tốn nhiều lần chia nhất. Vậy mà hai số cỡ triệu cũng không quá 30 lần chia.',
        },
      }),
      algorithm<{ n: number }>({
        id: 'sieve',
        unit: 14,
        title: 'Sàng số nguyên tố',
        idea: 'Bắt đầu với mọi số đều được giữ (1). Gặp số còn giữ thì gạch hết bội của nó (0). Số không bị gạch là số nguyên tố.',
        fields: [{ key: 'n', label: 'Tìm tới số n', kind: 'int', min: 2, max: 40 }],
        start: { n: 20 },
        random: (pick) => ({ n: pick(12, 36) }),
        code: ({ n }) => `n = ${n}
giu = [1] * (n + 1)
giu[0] = giu[1] = 0
i = 2
while i * i <= n:
    if giu[i] == 1:
        for j in range(i * i, n + 1, i):
            giu[j] = 0
    i = i + 1

for k in range(n + 1):
    if giu[k] == 1:
        print(k, end=" ")`,
        look: { pointers: { giu: ['i', 'j', 'k'] } },
        counters: [{ label: 'Số lần gạch', line: 'giu[j] = 0' }],
        challenge: {
          ask: 'Tìm n nhỏ nhất để máy phải đi gạch bội của 5.',
          done: ({ n }) => n === 25,
          learn: 'Bội của 5 nhỏ hơn 25 là 10, 15, 20 đều đã bị gạch bởi 2 và 3. Vì vậy mỗi số i chỉ cần gạch từ i × i trở đi.',
        },
      }),
    ],
  },
  {
    title: 'Đệ quy và cấu trúc dữ liệu',
    algorithms: [
      algorithm<{ n: number }>({
        id: 'fib',
        unit: 15,
        video: 'v15-1',
        title: 'Fibonacci bằng đệ quy',
        idea: 'Muốn có fib(n) thì gọi fib(n - 1) và fib(n - 2). Hàm gọi chính nó cho tới khi gặp n nhỏ hơn 2.',
        fields: [{ key: 'n', label: 'Tính fib(n), n là', kind: 'int', min: 0, max: 7 }],
        start: { n: 4 },
        random: (pick) => ({ n: pick(3, 7) }),
        code: ({ n }) => `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(${n}))`,
        look: {},
        counters: [{ label: 'Số lần gọi hàm', line: 'if n < 2' }],
        challenge: {
          ask: 'Tìm n để hàm fib được gọi đúng 25 lần.',
          done: (_data, [calls]) => calls === 25,
          learn: 'fib(6) gọi 25 lần, fib(7) gọi tới 41 lần: cùng một giá trị bị tính đi tính lại. Ghi nhớ kết quả cũ thì mỗi giá trị chỉ tính một lần.',
        },
      }),
      algorithm<{ n: number }>({
        id: 'hanoi',
        unit: 15,
        title: 'Tháp Hà Nội',
        idea: 'Muốn chuyển n đĩa từ A sang C: chuyển n - 1 đĩa sang B, chuyển đĩa lớn nhất sang C, rồi chuyển n - 1 đĩa kia lên trên.',
        fields: [{ key: 'n', label: 'Số đĩa', kind: 'int', min: 1, max: 4 }],
        start: { n: 3 },
        random: (pick) => ({ n: pick(1, 4) }),
        code: ({ n }) => `A = ${py(Array.from({ length: n }, (_, i) => n - i))}
B = []
C = []

def chuyen(n, tu, sang, tam):
    if n > 0:
        chuyen(n - 1, tu, tam, sang)
        sang.append(tu.pop())
        chuyen(n - 1, tam, sang, tu)

chuyen(${n}, A, C, B)
print(C)`,
        look: { stacks: ['A', 'B', 'C'], hide: ['tu', 'sang', 'tam'] },
        counters: [{ label: 'Số lần chuyển đĩa', line: 'sang.append' }],
        challenge: {
          ask: 'Cần mấy đĩa để phải chuyển đúng 15 lần?',
          done: (_data, [moves]) => moves === 15,
          learn: 'Thêm một đĩa thì số lần chuyển gấp đôi rồi cộng thêm 1: 1, 3, 7, 15. Với 20 đĩa đã hơn một triệu lần.',
        },
      }),
      algorithm<{ s: string }>({
        id: 'brackets',
        unit: 16,
        video: 'v16-1',
        title: 'Ngăn xếp: kiểm tra dấu ngoặc',
        idea: 'Gặp ngoặc mở thì xếp vào ngăn. Gặp ngoặc đóng thì ngoặc trên đỉnh ngăn phải cùng loại, lấy nó ra. Cuối cùng ngăn phải trống.',
        fields: [{ key: 's', label: 'Dãy ngoặc', kind: 'text', size: [1, 12], allowed: /^[()[\]{}]+$/, allowedNote: 'các dấu ( ) [ ] { }' }],
        start: { s: '([]{})' },
        random: (pick) => {
          const pairs = ['()', '[]', '{}'];
          let s = pairs[pick(0, 2)];
          for (let i = 0; i < 3; i += 1) {
            const pair = pairs[pick(0, 2)];
            const at = pick(0, s.length);
            s = pick(0, 1) === 0 ? pair[0] + s + pair[1] : s.slice(0, at) + pair + s.slice(at);
          }
          return { s: pick(0, 2) === 0 ? s.slice(0, -1) : s };
        },
        code: ({ s }) => `s = ${py(s)}
cap = {")": "(", "]": "[", "}": "{"}
ngan = []
dung = True
for i in range(len(s)):
    if s[i] in "([{":
        ngan.append(s[i])
    elif ngan and ngan[-1] == cap[s[i]]:
        ngan.pop()
    else:
        dung = False
        break
print(dung and len(ngan) == 0)`,
        look: { stacks: ['ngan'], pointers: { s: ['i'] }, hide: ['cap'] },
        counters: [
          { label: 'Xếp vào', line: 'ngan.append' },
          { label: 'Lấy ra', line: 'ngan.pop' },
        ],
        challenge: {
          ask: 'Nhập dãy có số ngoặc mở bằng số ngoặc đóng mà kết quả vẫn là False.',
          done: ({ s }, _counts, out) => out.trim() === 'False' && s.replace(/[^([{]/g, '').length * 2 === s.length,
          learn: 'Đếm đủ số lượng chưa chắc đã đúng, còn phải đúng thứ tự và đúng loại. Ngăn xếp nhớ được ngoặc nào mở sau cùng.',
        },
      }),
      algorithm<{ canh: string }>({
        id: 'bfs',
        unit: 16,
        video: 'v16-2',
        title: 'Loang trên đồ thị (BFS)',
        idea: 'Đi từ A ra các đỉnh kề, rồi từ các đỉnh đó ra tiếp. Hàng đợi giữ thứ tự: đỉnh nào thấy trước thì xét trước.',
        fields: [
          {
            key: 'canh',
            label: 'Các cạnh, mỗi cạnh hai chữ cái',
            kind: 'text',
            size: [2, 40],
            allowed: /^[A-H]{2}( [A-H]{2})*$/i,
            allowedNote: 'các cặp chữ từ A đến H, ví dụ AB AC BD',
          },
        ],
        start: { canh: 'AB AC BD CD DE' },
        random: (pick) => {
          const names = 'ABCDEFG';
          const edges = [1, 2, 3, 4, 5, 6].map((i) => names[pick(Math.max(0, i - 2), i - 1)] + names[i]);
          const more = names[pick(0, 2)] + names[pick(3, 6)];
          return { canh: [...new Set([...edges, more])].join(' ') };
        },
        presets: [{ label: 'Một đường thẳng', data: { canh: 'AB BC CD DE' } }],
        check: ({ canh }) =>
          edgesOf(canh).some(([u, v]) => u === v)
            ? 'Mỗi cạnh phải nối hai đỉnh khác nhau.'
            : edgesOf(canh).flat().includes('A')
              ? null
              : 'Loang bắt đầu từ A nên phải có ít nhất một cạnh chứa A.',
        code: ({ canh }) => {
          const edges = edgesOf(canh);
          const next = (u: string) => edges.flatMap(([x, y]) => (x === u ? [y] : y === u ? [x] : [])).sort();
          return `from collections import deque

ke = {
${nodesOf(canh)
  .map((u) => `    "${u}": [${next(u).map((v) => `"${v}"`).join(', ')}],`)
  .join('\n')}
}
kc = {"A": 0}
hang = deque(["A"])
while hang:
    u = hang.popleft()
    for v in ke[u]:
        if v not in kc:
            kc[v] = kc[u] + 1
            hang.append(v)
print(kc)`;
        },
        look: ({ canh }): MemoryLook => ({
          hide: ['ke'],
          graph: {
            nodes: circle(nodesOf(canh)),
            edges: edgesOf(canh),
            current: 'u',
            visited: 'kc',
            waiting: 'hang',
            labels: 'kc',
          },
        }),
        counters: [
          { label: 'Đỉnh đã xét', line: 'u = hang.popleft' },
          { label: 'Đỉnh mới tìm thấy', line: 'kc[v] = kc[u] + 1' },
        ],
        challenge: {
          ask: 'Vẽ một đồ thị có đỉnh cách A đúng 4 cạnh.',
          done: (_data, _counts, out) => /: 4\b/.test(out),
          learn: 'Loang đi theo từng lớp: hết các đỉnh cách A 1 cạnh mới tới 2 cạnh. Nhờ vậy số ghi cho mỗi đỉnh luôn là đường ngắn nhất.',
        },
      }),
      algorithm<{ xu: number[]; x: number }>({
        id: 'coins',
        unit: 17,
        video: 'v17-2',
        title: 'Đổi tiền bằng quy hoạch động',
        idea: 'it[t] là số đồng xu ít nhất để trả số tiền t, 99 nghĩa là chưa trả được. Tính từ số tiền nhỏ lên, thử từng loại xu làm đồng cuối cùng.',
        fields: [
          { key: 'xu', label: 'Các loại xu', kind: 'list', min: 1, max: 20, size: [1, 4] },
          { key: 'x', label: 'Số tiền cần trả', kind: 'int', min: 1, max: 15 },
        ],
        start: { xu: [1, 2, 5], x: 9 },
        random: (pick) => ({ xu: [1, pick(2, 4), pick(5, 7)], x: pick(7, 13) }),
        code: ({ xu, x }) => `xu = ${py(xu)}
x = ${x}
it = [0] + [99] * x
for t in range(1, x + 1):
    for c in xu:
        if c <= t:
            it[t] = min(it[t], it[t - c] + 1)
print(it[x])`,
        look: { pointers: { it: ['t'] } },
        counters: [{ label: 'Số lần thử một đồng xu', line: 'it[t] = min' }],
        challenge: {
          ask: 'Tìm bộ xu và số tiền mà cách "luôn lấy đồng to nhất trước" không ra được kết quả này.',
          done: ({ xu, x }, _counts, out) => {
            const best = Number(out);
            return best < 99 && greedyCoins(xu, x) > best;
          },
          learn: 'Lấy đồng to nhất trước không phải lúc nào cũng tốt nhất. Quy hoạch động xét mọi khả năng nên luôn cho kết quả đúng.',
        },
      }),
    ],
  },
];

export const LAB_ALGORITHMS: LabAlgorithm[] = LAB_GROUPS.flatMap((g) => g.algorithms);
