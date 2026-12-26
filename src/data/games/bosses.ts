export interface MonsterLook {
  body: 'blob' | 'ghost' | 'box' | 'spike' | 'egg' | 'cloud';
  eyes: 1 | 2 | 3;
  top: 'horns' | 'antenna' | 'ears' | 'crown' | 'leaf' | 'none';
  mouth: 'teeth' | 'smile' | 'fang' | 'zig';
  /** Màu chính, màu viền, màu sáng */
  colors: [string, string, string];
}

export interface Boss {
  unitId: string;
  name: string;
  taunt: string;
  look: MonsterLook;
}

const GREEN: MonsterLook['colors'] = ['#4ADE80', '#15803D', '#BBF7D0'];
const BLUE: MonsterLook['colors'] = ['#38BDF8', '#0369A1', '#BAE6FD'];
const RED: MonsterLook['colors'] = ['#FB7185', '#9F1239', '#FECDD3'];
const PURPLE: MonsterLook['colors'] = ['#A78BFA', '#5B21B6', '#DDD6FE'];
const ORANGE: MonsterLook['colors'] = ['#FB923C', '#9A3412', '#FED7AA'];
const TEAL: MonsterLook['colors'] = ['#2DD4BF', '#115E59', '#99F6E4'];
const YELLOW: MonsterLook['colors'] = ['#FACC15', '#A16207', '#FEF08A'];
const SLATE: MonsterLook['colors'] = ['#94A3B8', '#334155', '#E2E8F0'];

/** Mỗi Unit một con trùm, theo thứ tự Unit */
export const BOSSES: Boss[] = [
  {
    unitId: 'unit-1',
    name: 'Nhớt Nhãn Dán',
    taunt: 'Hộp nào đựng số nào, ta dán nhãn lộn hết rồi!',
    look: { body: 'blob', eyes: 1, top: 'none', mouth: 'smile', colors: GREEN },
  },
  {
    unitId: 'unit-2',
    name: 'Yêu Tinh Đổi Kiểu',
    taunt: 'Số 5 hay chữ "5"? Đố ngươi biết!',
    look: { body: 'egg', eyes: 2, top: 'ears', mouth: 'fang', colors: TEAL },
  },
  {
    unitId: 'unit-3',
    name: 'Rồng Ba Ngả',
    taunt: 'Ba đường, chỉ một đường đúng!',
    look: { body: 'box', eyes: 3, top: 'horns', mouth: 'teeth', colors: RED },
  },
  {
    unitId: 'unit-4',
    name: 'Ốc Vòng Lặp',
    taunt: 'Ta sẽ làm ngươi đếm lệch một!',
    look: { body: 'cloud', eyes: 2, top: 'antenna', mouth: 'smile', colors: ORANGE },
  },
  {
    unitId: 'unit-5',
    name: 'Quái Quay Mãi',
    taunt: 'Vào đây rồi thì đừng mong tìm được break!',
    look: { body: 'spike', eyes: 1, top: 'none', mouth: 'zig', colors: PURPLE },
  },
  {
    unitId: 'unit-6',
    name: 'Rết Trăm Ô',
    taunt: 'Ta đếm chân bắt đầu từ số 0 đấy!',
    look: { body: 'blob', eyes: 3, top: 'antenna', mouth: 'teeth', colors: BLUE },
  },
  {
    unitId: 'unit-7',
    name: 'Nhện Dệt Chữ',
    taunt: 'Ngươi cắt được tơ của ta không?',
    look: { body: 'egg', eyes: 3, top: 'none', mouth: 'fang', colors: SLATE },
  },
  {
    unitId: 'unit-8',
    name: 'Phù Thủy Gọi Hàm',
    taunt: 'Gọi ta đi, chưa chắc ta đã return đâu!',
    look: { body: 'ghost', eyes: 2, top: 'crown', mouth: 'smile', colors: PURPLE },
  },
  {
    unitId: 'unit-9',
    name: 'Khổng Lồ Xúc Xắc',
    taunt: 'Hôm nay gieo ra mấy đây?',
    look: { body: 'box', eyes: 1, top: 'none', mouth: 'teeth', colors: YELLOW },
  },
  {
    unitId: 'unit-10',
    name: 'Chúa Tể Bọ',
    taunt: 'Bọ của ta nấp ở khắp nơi!',
    look: { body: 'egg', eyes: 2, top: 'antenna', mouth: 'fang', colors: RED },
  },
  {
    unitId: 'unit-11',
    name: 'Cú Giữ Khóa',
    taunt: 'Không có khóa thì đừng hòng tra được gì!',
    look: { body: 'egg', eyes: 2, top: 'ears', mouth: 'smile', colors: ORANGE },
  },
  {
    unitId: 'unit-12',
    name: 'Cua Bàn Cờ',
    taunt: 'Hàng trước hay cột trước nào?',
    look: { body: 'box', eyes: 2, top: 'horns', mouth: 'zig', colors: TEAL },
  },
  {
    unitId: 'unit-13',
    name: 'Khỉ Xáo Bài',
    taunt: 'Ta vừa xáo xong, xếp lại cho ta xem!',
    look: { body: 'blob', eyes: 2, top: 'ears', mouth: 'teeth', colors: YELLOW },
  },
  {
    unitId: 'unit-14',
    name: 'Cá Mập Số Học',
    taunt: 'Số nào chia hết là ta nuốt hết!',
    look: { body: 'ghost', eyes: 1, top: 'horns', mouth: 'teeth', colors: BLUE },
  },
  {
    unitId: 'unit-15',
    name: 'Quỷ Gương Lồng Gương',
    taunt: 'Trong gương có ta, trong ta lại có gương!',
    look: { body: 'cloud', eyes: 1, top: 'horns', mouth: 'fang', colors: SLATE },
  },
  {
    unitId: 'unit-16',
    name: 'Bạch Tuộc Nối Đỉnh',
    taunt: 'Tám cánh tay, tám cạnh nối!',
    look: { body: 'ghost', eyes: 3, top: 'none', mouth: 'smile', colors: RED },
  },
  {
    unitId: 'unit-17',
    name: 'Rồng Ôm Vàng',
    taunt: 'Thấy cái nào lớn là lấy ngay, ngươi cũng vậy thôi!',
    look: { body: 'spike', eyes: 2, top: 'crown', mouth: 'fang', colors: YELLOW },
  },
  {
    unitId: 'unit-18',
    name: 'Sứa Đếm Cách',
    taunt: 'Có bao nhiêu cách để thua ta nhỉ?',
    look: { body: 'cloud', eyes: 3, top: 'none', mouth: 'zig', colors: PURPLE },
  },
  {
    unitId: 'unit-19',
    name: 'Nhím Tọa Độ',
    taunt: 'Gai của ta chĩa trúng từng điểm!',
    look: { body: 'spike', eyes: 2, top: 'none', mouth: 'smile', colors: GREEN },
  },
  {
    unitId: 'unit-20',
    name: 'Dơi Dò Đường',
    taunt: 'Đường ngắn nhất là đường quay về nhà!',
    look: { body: 'ghost', eyes: 2, top: 'ears', mouth: 'fang', colors: SLATE },
  },
  {
    unitId: 'unit-21',
    name: 'Tháp Bảng Nhớ',
    taunt: 'Ô nào chưa tính thì đừng bước lên!',
    look: { body: 'box', eyes: 3, top: 'antenna', mouth: 'smile', colors: ORANGE },
  },
  {
    unitId: 'unit-22',
    name: 'Thần Cây Nhiều Nhánh',
    taunt: 'Đi hết cành của ta rồi hãy nói chuyện!',
    look: { body: 'cloud', eyes: 2, top: 'leaf', mouth: 'teeth', colors: GREEN },
  },
  {
    unitId: 'unit-23',
    name: 'Cỗ Máy INP',
    taunt: 'Dữ liệu vào, kết quả ra, lệch một dấu là rớt!',
    look: { body: 'box', eyes: 2, top: 'crown', mouth: 'zig', colors: BLUE },
  },
];
