/** Bài giảng của các kênh khác. Chỉ ghi video cho phép nhúng; tên bài do PyHero tự đặt cho ngắn gọn. */
export interface YoutubeVideo {
  id: string;
  unitId: string;
  title: string;
  channel: string;
  minutes: number;
}

export const YOUTUBE_VIDEOS: YoutubeVideo[] = [
  { id: 'xBgTpgwaZ-I', unitId: 'unit-1', title: 'Biến và lệnh gán', channel: 'Tìm ở đây kiến thức công nghệ thông tin', minutes: 31 },
  { id: 'sCfOsyLDt9E', unitId: 'unit-2', title: 'Nhập, xuất và tính toán với số', channel: 'Nguyễn Hoàng Phú', minutes: 41 },
  { id: 'W0kMn7dYNGo', unitId: 'unit-3', title: 'Câu lệnh if - else', channel: 'Nguyễn Thanh Dương', minutes: 7 },
  { id: 'CpvtcMScbZw', unitId: 'unit-4', title: 'Câu lệnh lặp for', channel: 'Nguyễn Thanh Dương', minutes: 12 },
  { id: 'ebM_mYDhK1U', unitId: 'unit-5', title: 'Câu lệnh lặp while', channel: 'Nguyễn Thanh Dương', minutes: 10 },
  { id: '7OMZwM_7eps', unitId: 'unit-6', title: 'Kiểu dữ liệu danh sách', channel: 'IT-Master', minutes: 31 },
  { id: 'pWiWqDtfGZo', unitId: 'unit-7', title: 'Xâu kí tự', channel: '365dha', minutes: 22 },
  { id: 'ZLir_3BLbYQ', unitId: 'unit-8', title: 'Tham số của hàm', channel: 'Lop hoc binh dan', minutes: 24 },
  { id: 'ZL1vlYub8nI', unitId: 'unit-10', title: 'Kiểm tra và gỡ lỗi', channel: 'JMaster IO', minutes: 6 },
  { id: 'xjwHUvmSMFg', unitId: 'unit-11', title: 'Từ điển trong Python', channel: 'AI Coding', minutes: 11 },
  { id: 'wjBweI6gAnA', unitId: 'unit-12', title: 'Mảng hai chiều', channel: 'PySleep', minutes: 20 },
  { id: 'VUg_wI5M5VY', unitId: 'unit-13', title: 'Tìm kiếm nhị phân', channel: 'Học Lập Trình - Hoàng Thương', minutes: 12 },
  { id: 'eA6KF-oYEC0', unitId: 'unit-15', title: 'Hàm đệ quy', channel: 'Tìm ở đây kiến thức công nghệ thông tin', minutes: 15 },
  { id: 'NOAuIaSsQXs', unitId: 'unit-23', title: 'Đọc dữ liệu từ tệp vào danh sách', channel: 'Tin học văn phòng THT', minutes: 17 },
];
