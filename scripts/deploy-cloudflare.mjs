import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const WRANGLER_PATH = path.join(ROOT, 'wrangler.toml');
const DB_NAME = 'pyhero-db';
const PLACEHOLDER_ID = '00000000-0000-0000-0000-000000000000';

function run(cmd, capture = false) {
  console.log(`\n> ${cmd}`);
  return execSync(cmd, {
    cwd: ROOT,
    stdio: capture ? 'pipe' : 'inherit',
    encoding: 'utf8',
  });
}

function ensureWranglerAuth() {
  try {
    run('npx wrangler whoami', true);
  } catch {
    console.error('\n❌ Chưa đăng nhập Cloudflare Wrangler. Hãy chạy: npx wrangler login');
    process.exit(1);
  }
}

function resolveD1DatabaseId() {
  const listRaw = run('npx wrangler d1 list --json', true);
  let databases = [];
  try {
    databases = JSON.parse(listRaw);
  } catch {
    databases = [];
  }
  const existing = databases.find((d) => d.name === DB_NAME);
  if (existing?.uuid) {
    console.log(`✅ Đã tìm thấy D1 database "${DB_NAME}" (uuid=${existing.uuid})`);
    return existing.uuid;
  }

  console.log(`📦 Đang tạo D1 database "${DB_NAME}"...`);
  const createdOut = run(`npx wrangler d1 create ${DB_NAME}`, true);
  console.log(createdOut);
  const match = createdOut.match(/database_id\s*=\s*"([0-9a-f-]+)"/i);
  if (match?.[1]) return match[1];

  const retryRaw = run('npx wrangler d1 list --json', true);
  const retryList = JSON.parse(retryRaw);
  const found = retryList.find((d) => d.name === DB_NAME);
  if (!found?.uuid) {
    throw new Error(`Không lấy được database_id của ${DB_NAME}`);
  }
  return found.uuid;
}

function updateWranglerToml(dbId) {
  const raw = fs.readFileSync(WRANGLER_PATH, 'utf8');
  if (raw.includes(dbId)) return;
  const updated = raw.replace(
    /database_id\s*=\s*"[^"]+"/,
    `database_id = "${dbId}"`,
  );
  if (updated === raw && raw.includes(PLACEHOLDER_ID)) {
    throw new Error('Không thay thế được database_id trong wrangler.toml');
  }
  fs.writeFileSync(WRANGLER_PATH, updated, 'utf8');
  console.log(`✅ Đã cập nhật database_id trong wrangler.toml -> ${dbId}`);
}

function main() {
  ensureWranglerAuth();

  console.log('🧪 Dò bài viết code còn thiếu test (npm run check-tests)...');
  run('npm run check-tests');

  const dbId = resolveD1DatabaseId();
  updateWranglerToml(dbId);

  console.log('🗃️  Áp dụng schema D1 (migrations/0001_init.sql)...');
  run(`npx wrangler d1 execute ${DB_NAME} --remote --file=migrations/0001_init.sql --yes`);

  console.log('🏗️  Build ứng dụng (npm run build)...');
  run('npm run build');

  console.log('🚀 Triển khai lên Cloudflare Workers...');
  run('npx wrangler deploy');
  console.log('\n🎉 Hoàn tất triển khai PyHero lên Cloudflare Workers!');
}

main();
