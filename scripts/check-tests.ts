// Dò trường hợp chưa được test của các bài viết code: npm run check-tests [-- mẫu mã bài, ví dụ ^b13-]
import { findTestGaps, loadCodeItems } from './testCoverage.ts';

const pattern = new RegExp(process.argv[2] ?? '');
const items = (await loadCodeItems()).filter((item) => pattern.test(item.id));
if (items.length === 0) {
  console.error(`Không có bài viết code nào khớp "${pattern.source}".`);
  process.exit(1);
}
const gaps = await findTestGaps(items);
if (gaps.length > 0) {
  console.error(`❌ ${gaps.length} chỗ cần bổ sung:`);
  for (const gap of gaps) console.error(' -', gap);
  process.exit(1);
}
const tests = items.reduce((sum, item) => sum + item.testCases.length, 0);
console.log(`✅ ${items.length} bài với ${tests} test đã bao hết điều kiện của đề.`);
