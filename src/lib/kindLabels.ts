import type { Exercise } from '../types/curriculum.ts';

export const KIND_LABEL: Record<Exercise['type'], string> = {
  fill_blank_choice: 'Điền vào chỗ trống',
  predict_output: 'Dự đoán kết quả',
  multiple_choice: 'Trắc nghiệm',
  parsons_order: 'Sắp xếp & Thụt lề code',
  fix_bug: 'Bắt lỗi Python',
  token_build: 'Ghép câu lệnh',
  code_boss: 'Viết code',
};
