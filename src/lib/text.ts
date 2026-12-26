/** Bỏ dấu tiếng Việt: "Đồ thị" thành "Do thi" */
export const withoutMarks = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');

/** Dạng dùng để so khi tìm kiếm: không phân biệt dấu và chữ hoa */
export const fold = (text: string): string => withoutMarks(text).toLowerCase();

/** Tên lớp khi viết trong câu. Có lớp đặt tên sẵn là "Lớp 10A1", có lớp chỉ ghi "10A1". */
export const classLabel = (name: string): string => (/^lớp /i.test(name) ? name : `Lớp ${name}`);
