export interface PlaygroundSample {
  id: string;
  unitLabel: string;
  title: string;
  stdin: string;
  code: string;
}

export const PLAYGROUND_SAMPLES: PlaygroundSample[] = [
  {
    id: 'sample-u1',
    unitLabel: 'Unit 1',
    title: 'Thẻ chào mừng PyHero',
    stdin: '',
    code: `ten = "Bibi"
cap_do = 5
print("=== THẺ ANH HÙNG ===")
print("Tên:", ten)
print("Cấp độ:", cap_do)
print("Khẩu hiệu:", "Học", "Python", "Mỗi", "Ngày", sep=" • ")`,
  },
  {
    id: 'sample-u2',
    unitLabel: 'Unit 2',
    title: 'Đổi giây sang Giờ:Phút:Giây',
    stdin: '3665',
    code: `tong_giay = int(input())
gio = tong_giay // 3600
phut = (tong_giay % 3600) // 60
giay = tong_giay % 60
print(f"{tong_giay} giây = {gio}:{phut}:{giay}")`,
  },
  {
    id: 'sample-u3',
    unitLabel: 'Unit 3',
    title: 'Xếp loại học lực',
    stdin: '8.2',
    code: `diem = float(input())
if diem >= 8.0:
    print("Học lực: Giỏi")
elif diem >= 6.5:
    print("Học lực: Khá")
elif diem >= 5.0:
    print("Học lực: Đạt")
else:
    print("Học lực: Chưa đạt")`,
  },
  {
    id: 'sample-u4',
    unitLabel: 'Unit 4',
    title: 'Vẽ tam giác sao & bảng cửu chương',
    stdin: '',
    code: `for dong in range(1, 6):
    print("*" * dong)

tong = 0
for i in range(1, 11):
    if i % 3 == 0:
        tong += i
print("Tổng bội số của 3 (1..10):", tong)`,
  },
  {
    id: 'sample-u5',
    unitLabel: 'Unit 5',
    title: 'Tìm ƯCLN (Thuật toán Euclid)',
    stdin: '48\n18',
    code: `a = int(input())
b = int(input())
x, y = a, b
while y != 0:
    x, y = y, x % y
print(f"ƯCLN({a}, {b}) = {x}")`,
  },
  {
    id: 'sample-u6',
    unitLabel: 'Unit 6',
    title: 'Thống kê danh sách điểm',
    stdin: '',
    code: `diem_lop = [7.5, 8.5, 9.0, 6.0, 8.0, 9.5]
diem_gioi = [d for d in diem_lop if d >= 8.0]
print("Điểm giỏi:", diem_gioi)
print("Trung bình:", round(sum(diem_lop) / len(diem_lop), 2))
print("Cao nhất:", max(diem_lop))`,
  },
  {
    id: 'sample-u7',
    unitLabel: 'Unit 7',
    title: 'Chuẩn hóa họ tên tiếng Việt',
    stdin: '  nguyễn   thị MINH  anh ',
    code: `ho_ten = input()
sach = " ".join(ho_ten.split()).title()
print("Trước:", repr(ho_ten))
print("Sau  :", sach)`,
  },
  {
    id: 'sample-u8',
    unitLabel: 'Unit 8',
    title: 'Máy tính chia an toàn try-except',
    stdin: '',
    code: `def chia_an_toan(a, b):
    try:
        return round(float(a) / float(b), 2)
    except ZeroDivisionError:
        return "Lỗi: Không thể chia cho 0!"
    except (ValueError, TypeError):
        return "Lỗi: Dữ liệu không phải số!"

print(chia_an_toan(10, 3))
print(chia_an_toan(10, 0))
print(chia_an_toan("abc", 2))`,
  },
  {
    id: 'sample-u9',
    unitLabel: 'Unit 9',
    title: 'Trò chơi đoán xúc xắc',
    stdin: '4',
    code: `import random

doan = int(input("Bạn đoán mấy (1-6)? "))
xuc_xac = random.randint(1, 6)
print("Xúc xắc ra:", xuc_xac)
if doan == xuc_xac:
    print("Đoán đúng rồi!")
else:
    print("Lệch", abs(doan - xuc_xac), "đơn vị. Chạy lại để thử tiếp nhé!")`,
  },
  {
    id: 'sample-u10',
    unitLabel: 'Unit 10',
    title: 'Dò lỗi bằng print()',
    stdin: '',
    code: `# Cần tính trung bình của 6, 8, 10 (đúng là 8.0)
# nhưng kết quả in ra lại sai. Bạn tìm được lỗi không?
diem = [6, 8, 10]
tong = 0
for d in diem:
    tong = d
    print("d =", d, "tong =", tong)  # dòng dò lỗi
print("Trung bình:", round(tong / len(diem), 2))`,
  },
];
