/*
 * Service worker: makes the app installable and usable offline.
 * - App pages: network first, cached copy when offline.
 * - The SQL engines (/mariadb/, /postgres/): cache first, each in its own cache.
 * - Build assets (/_next/static) and icons: cache first (file names are hashed).
 * - Pyodide runtime from the CDN: cache first (versioned URL), so the Python
 *   runner works offline after it has loaded once.
 * Progress lives in localStorage; the sync API (/api/*) is never cached.
 */
const VERSION = "cgg-v16";
const PAGES = `${VERSION}-pages`;
const ASSETS = `${VERSION}-assets`;
// The 13 MB SQL engine: kept across site versions. Bump when public/mariadb changes.
const ENGINE = "cgg-mariadb-0.1.2";
// The 16 MB PostgreSQL engine, same idea. Bump when public/postgres changes.
const ENGINE_PG = "cgg-pglite-0.6.4";
const PRECACHE = ["/", "/algo", "/games/gomoku", "/games/gomoku/play", "/sql", "/py-runner.mjs", "/py-tracer.py", "/sql-runner.mjs", "/sql_compat.py", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => Promise.all(PRECACHE.map((url) => cache.add(url).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION) && k !== ENGINE && k !== ENGINE_PG).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const cacheable = (res) => res && (res.ok || res.type === "opaque");

async function cacheFirst(request, name = ASSETS) {
  const cache = await caches.open(name);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (cacheable(res)) cache.put(request, res.clone());
  return res;
}

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch (err) {
    const hit = (await cache.match(request)) || (fallbackUrl && (await cache.match(fallbackUrl)));
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.hostname === "cdn.jsdelivr.net" && url.pathname.startsWith("/pyodide/")) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (url.origin !== self.location.origin) return;
  // 기기 동기화 API: always live, never cached (it carries the learner's progress).
  if (url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/mariadb/")) {
    event.respondWith(cacheFirst(request, ENGINE));
    return;
  }
  if (url.pathname.startsWith("/postgres/")) {
    event.respondWith(cacheFirst(request, ENGINE_PG));
    return;
  }
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, "/"));
    return;
  }
  event.respondWith(networkFirst(request));
});
