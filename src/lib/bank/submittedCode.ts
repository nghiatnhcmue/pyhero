import { apiClient } from '../apiClient.ts';
import type { ItemResultRecord } from '../engine/learningState.ts';

/** Code của lần nộp được giữ lại: vừa nộp trên máy này thì có sẵn, không thì lấy từ đám mây */
export async function submittedCode(
  itemId: string,
  result: Pick<ItemResultRecord, 'code'> | undefined,
  token: string | undefined,
): Promise<string> {
  if (result?.code) return result.code;
  if (!token) throw new Error('Chưa có code nào được lưu cho bài này.');
  return (await apiClient.studentItemCode(token, itemId)).code;
}
