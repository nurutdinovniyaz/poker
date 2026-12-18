/* Сервис-воркер Poker Chip Manager: работа без интернета.
 * Список файлов и версия подставляются при сборке (vite.config.ts → плагин offline).
 * Стратегия: все файлы приложения (включая движок базы PGlite) сохраняются при установке
 * и отдаются из кэша; данные пользователя хранятся отдельно (IndexedDB) и не затрагиваются.
 * Новая версия ждёт, пока пользователь не нажмёт «Обновить» (сообщение skipWaiting). */
const VERSION = "0.1.0-20261218091853";
const ASSETS = ["./","./index.html","./assets/index-CEFbvwW1.js","./assets/__vite-browser-external-B-JRZWhH.js","./assets/memfs2opfs-Bc8ZfDng.js","./assets/nodefs-eml2_jEE.js","./assets/opfs-ahp-CWvxC31N.js","./assets/worker-CjX40kMC.js","./assets/geist-cyrillic-ext-wght-normal-DjL33-gN.woff2","./assets/geist-cyrillic-wght-normal-BEAKL7Jp.woff2","./assets/geist-latin-ext-wght-normal-DC-KSUi6.woff2","./assets/geist-latin-wght-normal-BgDaEnEv.woff2","./assets/geist-mono-cyrillic-ext-wght-normal-X_5orZeX.woff2","./assets/geist-mono-cyrillic-wght-normal-DiZS0aHC.woff2","./assets/geist-mono-latin-ext-wght-normal-Bwz-egvJ.woff2","./assets/geist-mono-latin-wght-normal-XN7g48iV.woff2","./assets/geist-mono-symbols2-wght-normal-CO5SzqOn.woff2","./assets/geist-mono-vietnamese-wght-normal-DadHysG0.woff2","./assets/geist-vietnamese-wght-normal-6IgcOCM7.woff2","./assets/index-B7cVX4S6.css","./assets/initdb-D0Jz49v4.wasm","./assets/pglite-BFNLEMlP.wasm","./assets/pglite-Nhgtrg8E.data","./assets/worker-CLdG4eAj.js","./assets/__vite-browser-external-DRjJDZYM.js","./assets/memfs2opfs-DIMzIXZU.js","./assets/nodefs-jXX-E_O5.js","./assets/opfs-ahp-DVs2A1C2.js","./manifest.webmanifest","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/favicon-32.png"];
const CACHE = `pcm-${VERSION}`;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key !== CACHE && key.startsWith("pcm-")) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    // Адреса приложения — вида …/#/игра, сервер видит только корень: всегда index.html из кэша.
    event.respondWith(caches.match("./index.html").then((r) => r || fetch(req)));
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (cached) =>
        cached ||
        fetch(req).then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            void caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
