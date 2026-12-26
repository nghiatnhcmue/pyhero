import fs from 'node:fs';
import { buildAllTraces } from './traces.ts';

/** Chạy lại mọi đoạn code trong bảng theo dõi biến và video, ghi vết chạy vào các tệp JSON. */
for (const { file, content, count } of await buildAllTraces()) {
  fs.writeFileSync(file, content);
  console.log(`${count} đoạn code → ${file}`);
}
