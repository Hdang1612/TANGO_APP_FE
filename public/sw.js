// Service worker của Tango: xem lại được trang và bài đã mở khi mất mạng.
// Đổi cách lưu thì tăng VERSION để bỏ bộ nhớ đệm cũ.
const VERSION = 'v1';
const PAGES = `tango-pages-${VERSION}`;
const ASSETS = `tango-assets-${VERSION}`;
const DATA = `tango-data-${VERSION}`;
const MAX_ASSETS = 600;

// Địa chỉ BE do trang truyền vào lúc đăng ký
const API = (new URL(self.location.href).searchParams.get('api') || '').replace(
  /\/$/,
  '',
);

// Chỉ lưu dữ liệu để đọc; đề kiểm tra ngẫu nhiên và đăng nhập thì không
const CACHED_DATA =
  /^\/(lessons(\/(?!test-)[^/]+)?|grammar-groups(\/[^/]+)?|grammars(\/[^/]+)?)$/;

const LESSON_PATH =
  /^\/(lessons|kanji-lessons)\/(?!create$)([^/]+)(\/(study|quiz|typing-quiz|listening|match))?$/;
const LESSON_MODES = {
  lessons: ['', '/study', '/quiz', '/typing-quiz', '/listening', '/match'],
  'kanji-lessons': ['', '/study', '/quiz'],
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all(['/offline', '/'].map(savePage)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  const keep = [PAGES, ASSETS, DATA];
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => !keep.includes(name))
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (API && request.url.startsWith(`${API}/`)) {
    const path = url.pathname.slice(
      new URL(API).pathname.replace(/\/$/, '').length,
    );
    if (CACHED_DATA.test(path)) event.respondWith(dataFromNetwork(request));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (/^\/(_next\/static|icons)\//.test(url.pathname)) {
    event.respondWith(assetFromCache(request));
  } else if (request.mode === 'navigate') {
    event.respondWith(pageFromNetwork(request));
  }
});

// Trang báo vừa được mở, kể cả khi chuyển trang không tải lại
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'visit') return;
  event.waitUntil(remember(event.data.path));
});

async function remember(path) {
  const lesson = path.match(LESSON_PATH);
  if (!lesson) {
    if (!/\/(create|edit)$|^\/login$/.test(path)) await savePage(path);
  } else {
    // Mở một bài thì lưu luôn mọi kiểu học của bài đó
    const [, section, id] = lesson;
    await Promise.all([
      ...LESSON_MODES[section].map((mode) =>
        savePage(`/${section}/${id}${mode}`),
      ),
      API && dataFromNetwork(new Request(`${API}/lessons/${id}`)),
    ]).catch(() => {});
  }
  await trimAssets();
}

/** Lưu HTML của trang cùng các file JS, CSS mà nó cần */
async function savePage(path) {
  try {
    const response = await fetch(path);
    if (!response.ok) return;
    const pages = await caches.open(PAGES);
    await pages.put(path, response.clone());

    const html = await response.text();
    const files = new Set(html.match(/\/_next\/static\/[^"'\\\s)<>]+/g));
    await Promise.all(
      [...files].map((file) =>
        assetFromCache(new Request(file)).catch(() => {}),
      ),
    );
  } catch {
    // Đang mất mạng thì giữ bản đã lưu
  }
}

async function assetFromCache(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function pageFromNetwork(request) {
  const { pathname } = new URL(request.url);
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(pathname, response.clone());
    return response;
  } catch {
    return (
      (await cache.match(pathname)) ||
      (await cache.match('/offline')) ||
      Response.error()
    );
  }
}

async function dataFromNetwork(request) {
  const cache = await caches.open(DATA);
  const cached = () => cache.match(request.url, { ignoreVary: true });
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request.url, response.clone());
    else if (response.status === 404) await cache.delete(request.url);
    // Server đang lỗi thì dùng bản đã lưu
    else if (response.status >= 500) return (await cached()) || response;
    return response;
  } catch (error) {
    const saved = await cached();
    if (saved) return saved;
    throw error;
  }
}

/** Bỏ bớt file cũ nhất, mỗi lần deploy lại sinh thêm file mới */
async function trimAssets() {
  const cache = await caches.open(ASSETS);
  const keys = await cache.keys();
  const extra = keys.slice(0, Math.max(0, keys.length - MAX_ASSETS));
  await Promise.all(extra.map((key) => cache.delete(key)));
}
