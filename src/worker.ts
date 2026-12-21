import type { Env } from '../server/d1Types.ts';
import { handleApi } from '../server/api.ts';

const STATIC_EXT_RE = /\.(?:js|mjs|css|py|woff2?|png|svg|ico|webp|json|webmanifest|wasm)$/i;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env);
    }

    if (env.ASSETS) {
      const response = await env.ASSETS.fetch(request);
      const contentType = response.headers.get('content-type') || '';

      // Tuyệt đối không trả 200 text/html (SPA fallback) cho tệp JS/CSS/font/py bị thiếu,
      // tránh trình duyệt, CDN hoặc Workbox SW cache nhầm HTML vào tệp module.
      if (
        (url.pathname.startsWith('/assets/') || STATIC_EXT_RE.test(url.pathname)) &&
        !url.pathname.endsWith('.html') &&
        contentType.includes('text/html')
      ) {
        return new Response('Not Found', {
          status: 404,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
          },
        });
      }

      if (
        url.pathname === '/' ||
        url.pathname.endsWith('.html') ||
        url.pathname.endsWith('sw.js') ||
        url.pathname.endsWith('sw-guard.js') ||
        url.pathname.endsWith('registerSW.js') ||
        url.pathname.endsWith('.webmanifest') ||
        contentType.includes('text/html')
      ) {
        const headers = new Headers(response.headers);
        headers.set('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
        headers.set('X-Frame-Options', 'SAMEORIGIN');
        headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      }
      return response;
    }

    return new Response('Not Found', { status: 404 });
  },
};
