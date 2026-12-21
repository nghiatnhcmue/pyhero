/* Tự dọn mọi mục /assets/* bị cache nhầm thành text/html (do SPA fallback khi vừa deploy) */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) =>
          caches.open(key).then((cache) =>
            cache.keys().then((reqs) =>
              Promise.all(
                reqs.map(async (req) => {
                  try {
                    const url = new URL(req.url);
                    if (!url.pathname.startsWith('/assets/')) return;
                    const res = await cache.match(req);
                    const ct = (res && res.headers.get('content-type')) || '';
                    if (ct.includes('text/html')) {
                      await cache.delete(req);
                    }
                  } catch {
                    // Bỏ qua lỗi đọc cache đơn lẻ
                  }
                }),
              ),
            ),
          ),
        ),
      ),
    ),
  );
});
