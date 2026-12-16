import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { handleApi } from './server/api.ts';
import { createSqliteD1 } from './server/sqliteAdapter.ts';

function readIncomingBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function pyheroLocalApiPlugin(): Plugin {
  let devDb: ReturnType<typeof createSqliteD1> | null = null;

  return {
    name: 'pyhero-local-api',
    configureServer(server) {
      if (!devDb) {
        devDb = createSqliteD1('.wrangler/local-pyhero.sqlite');
      }
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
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
          const webRes = await handleApi(webReq, { DB: devDb! });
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
    },
  };
}

export default defineConfig({
  plugins: [
    pyheroLocalApiPlugin(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'pyodide-worker.js', 'mascot/*.png', 'mascots/*.png', 'mascots/*.svg'],
      manifest: {
        name: 'PyHero — Học Python từ Tân binh thành Anh hùng',
        short_name: 'PyHero',
        description: 'Ứng dụng học lập trình Python tương tác phong cách Duolingo, tích hợp Pyodide và Chế độ Lớp học.',
        lang: 'vi',
        start_url: '/',
        display: 'standalone',
        background_color: '#F8FAFC',
        theme_color: '#58CC02',
        icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallback: null,
        globPatterns: ['**/*.{js,css,svg,woff2,png}'],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: { cacheName: 'pyhero-html', networkTimeoutSeconds: 3 },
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
});
