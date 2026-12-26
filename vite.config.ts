import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { handleApi } from './server/api.ts';
import type { Env } from './server/d1Types.ts';
import { createSqliteD1 } from './server/sqliteAdapter.ts';

function readDevVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  const filePath = path.resolve(process.cwd(), '.dev.vars');
  if (!fs.existsSync(filePath)) return vars;
  const raw = fs.readFileSync(filePath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    vars[k] = v;
  }
  return vars;
}

function readIncomingBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/** Thay cho binding ASSETS của Cloudflare khi chạy trên máy: máy chủ đọc danh mục đề thi từ thư mục public */
const localAssets: NonNullable<Env['ASSETS']> = {
  async fetch(request) {
    const file = path.join(process.cwd(), 'public', path.basename(new URL(request.url).pathname));
    return fs.existsSync(file) ? new Response(fs.readFileSync(file)) : new Response('Not Found', { status: 404 });
  },
};

function pyheroLocalApiPlugin(envOverrides: Omit<Env, 'DB' | 'ASSETS'>): Plugin {
  let devDb: ReturnType<typeof createSqliteD1> | null = null;

  const attachApi = (middlewares: Connect.Server) => {
    if (!devDb) {
      devDb = createSqliteD1(process.env.PYHERO_DB_PATH || '.wrangler/local-pyhero.sqlite');
    }
    middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
      if (!req.url || !req.url.startsWith('/api/')) {
        return next();
      }
      try {
        const host = req.headers.host || 'localhost:5173';
        const fullUrl = new URL(req.url, `http://${host}`);
        const method = req.method || 'GET';
        const headers = new Headers();
        for (const [key, val] of Object.entries(req.headers)) {
          if (Array.isArray(val)) {
            for (const item of val) headers.append(key, item);
          } else if (val !== undefined) {
            headers.set(key, val);
          }
        }
        const bodyBuf = method === 'GET' || method === 'HEAD' ? undefined : await readIncomingBody(req);
        const webReq = new Request(fullUrl.toString(), {
          method,
          headers,
          body: bodyBuf && bodyBuf.length > 0 ? new Uint8Array(bodyBuf) : undefined,
        });
        const webRes = await handleApi(webReq, { ...envOverrides, DB: devDb!, ASSETS: localAssets });
        res.statusCode = webRes.status;
        webRes.headers.forEach((v, k) => res.setHeader(k, v));
        const buf = Buffer.from(await webRes.arrayBuffer());
        res.end(buf);
      } catch (err) {
        console.error('Local API bridge error:', err);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ success: false, error: 'Lỗi cầu nối API local.' }));
      }
    });
  };

  return {
    name: 'pyhero-local-api',
    configureServer: (server) => {
      // Vitest cũng dựng máy chủ Vite nhưng test tự tạo cơ sở dữ liệu riêng, không được mở dữ liệu trên máy
      if (!process.env.VITEST) attachApi(server.middlewares);
    },
    // `npm run preview` cũng cần API, vì ứng dụng bắt đăng nhập
    configurePreviewServer: (server) => attachApi(server.middlewares),
  };
}

export default defineConfig(({ mode }) => {
  const fileEnv = { ...loadEnv(mode, process.cwd(), ''), ...readDevVars() };
  const apiEnv: Omit<Env, 'DB' | 'ASSETS'> = {
    GOOGLE_CLIENT_ID: fileEnv.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || fileEnv.VITE_GOOGLE_CLIENT_ID,
    FIREBASE_API_KEY: fileEnv.FIREBASE_API_KEY || process.env.FIREBASE_API_KEY || fileEnv.VITE_FIREBASE_API_KEY,
    FIREBASE_PROJECT_ID:
      fileEnv.FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || fileEnv.VITE_FIREBASE_PROJECT_ID,
    FIREBASE_AUTH_DOMAIN:
      fileEnv.FIREBASE_AUTH_DOMAIN || process.env.FIREBASE_AUTH_DOMAIN || fileEnv.VITE_FIREBASE_AUTH_DOMAIN,
    ADMIN_EMAILS: fileEnv.ADMIN_EMAILS || process.env.ADMIN_EMAILS,
    TEACHER_INVITE_CODE: fileEnv.TEACHER_INVITE_CODE || process.env.TEACHER_INVITE_CODE,
    // Tài khoản mẫu chỉ có khi chạy thử trên máy. Đặt DEMO_ACCOUNTS=0 để thử đúng như trang thật.
    DEMO_ACCOUNTS: fileEnv.DEMO_ACCOUNTS || process.env.DEMO_ACCOUNTS || '1',
  };
  return {
    build: {
      rollupOptions: {
        output: {
          // Đổi tiền tố chunk để tránh đụng bản text/html cũ nếu CDN từng cache nhầm lúc chuyển phiên bản
          chunkFileNames: 'assets/[name]-r2-[hash].js',
          entryFileNames: 'assets/[name]-r2-[hash].js',
          manualChunks(id) {
            if (id.includes('node_modules')) return 'vendor';
            if (id.includes('/src/data/curriculum/') || id.includes('\\src\\data\\curriculum\\')) return 'curriculum';
            const bankMatch = id.match(/[/\\]src[/\\]data[/\\]bank[/\\]bank(\d+)[bc]?\.ts$/);
            if (bankMatch) return `bank-u${bankMatch[1]}`;
            if (/[/\\]src[/\\]data[/\\](?:contest[/\\](?:realGraded|originalSets\d*|originalBuild)|vnoi[/\\]graded)\.ts$/.test(id)) {
              return 'contest-items';
            }
            const examMatch = id.match(/[/\\]src[/\\]data[/\\]contest[/\\]items[/\\](\w+)\.json$/);
            if (examMatch) return `contest-${examMatch[1]}`;
            return undefined;
          },
        },
      },
    },
    plugins: [
      pyheroLocalApiPlugin(apiEnv),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'pyodide-worker.js', 'pyhero-runtime.py', 'pyhero-tips.py', 'brand/*.png', 'mascot/*.png'],
      manifest: {
        name: 'PyHero — Học Python từ Tân binh thành Anh hùng',
        short_name: 'PyHero',
        description: 'Ứng dụng học lập trình Python tương tác phong cách Duolingo, tích hợp Pyodide và Chế độ Lớp học.',
        lang: 'vi',
        start_url: '/',
        display: 'standalone',
        background_color: '#F8FAFC',
        theme_color: '#58CC02',
        icons: [
          { src: 'brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallback: null,
        importScripts: ['/sw-guard.js'],
        globPatterns: ['**/*.{js,css,svg,woff2,png,py}'],
        globIgnores: ['**/bank-u*.js', '**/contest-*.js'],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: { cacheName: 'pyhero-html', networkTimeoutSeconds: 3 },
          },
          {
            urlPattern: ({ url }) => /\/assets\/bank-u\d+-.*\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pyhero-bank-chunks-v1',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
          {
            urlPattern: ({ url }) => /\/assets\/contest-.*\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pyhero-contest-chunks-v1',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
          {
            urlPattern: ({ url }) =>
              url.hostname === 'cdn.jsdelivr.net' || url.hostname === 'unpkg.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'pyodide-runtime-v1',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
        ],
      },
    }),
  ],
    test: {
      environment: 'node',
    },
  };
});
