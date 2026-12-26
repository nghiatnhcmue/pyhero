import { readLocal, removeLocal, writeLocal } from '../localStore.ts';

/** Nơi trang Viết code lưu trên máy, tách theo tài khoản vì máy phòng học dùng chung */
const BASE = {
  workspace: 'pyhero_playground_ws_v1',
  /** Code đang làm dở, cất đi khi mở liên kết chia sẻ để còn quay lại được */
  beforeShare: 'pyhero_playground_ws_before_share_v1',
  history: 'pyhero_playground_history_v1',
};
export type PlaygroundKeys = typeof BASE;

/** Trước đây mọi người dùng chung một chỗ lưu: phần cũ thuộc về người mở trang đầu tiên */
export function playgroundKeys(accountId: string): PlaygroundKeys {
  const own = { ...BASE };
  for (const name of Object.keys(BASE) as Array<keyof PlaygroundKeys>) {
    own[name] = `${BASE[name]}:${accountId}`;
    const shared = readLocal(BASE[name]);
    if (shared === null) continue;
    if (readLocal(own[name]) === null) writeLocal(own[name], shared);
    removeLocal(BASE[name]);
  }
  return own;
}
