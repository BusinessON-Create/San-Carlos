// =========================================================
// SERVICE WORKER — Catálogo Digital PWA
// Sube CACHE_VERSION cada vez que publiques cambios importantes
// para forzar a los usuarios instalados a actualizar.
// =========================================================
const CACHE_VERSION = "v1.0.0";
const APP_SHELL_CACHE = `catalogo-app-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `catalogo-runtime-${CACHE_VERSION}`;

// Archivos que forman el "esqueleto" de la app: deben quedar
// disponibles sí o sí para que la PWA abra sin internet.
const APP_SHELL_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./offline.html",
  "./icons/icon-72.png",
  "./icons/icon-96.png",
  "./icons/icon-128.png",
  "./icons/icon-144.png",
  "./icons/icon-152.png",
  "./icons/icon-192.png",
  "./icons/icon-384.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

// Orígenes externos que sí queremos cachear en segundo plano
// (fuentes de Google e imágenes de producto/logo típicas).
const RUNTIME_CACHEABLE_HOSTS = [
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "images.unsplash.com",
  "drive.google.com",
  "via.placeholder.com"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_SHELL_CACHE).then((cache) => cache.addAll(APP_SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== APP_SHELL_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Permite que la página fuerce la activación inmediata del SW
// nuevo cuando el usuario presiona "Actualizar".
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

function isRuntimeCacheable(url) {
  try {
    const u = new URL(url);
    return RUNTIME_CACHEABLE_HOSTS.some((host) => u.hostname.includes(host));
  } catch (e) {
    return false;
  }
}

// Navegación (abrir la app / recargar): cache-first con fallback offline.
async function handleNavigation(request) {
  try {
    const network = await fetch(request);
    const cache = await caches.open(APP_SHELL_CACHE);
    cache.put("./index.html", network.clone());
    return network;
  } catch (err) {
    const cache = await caches.open(APP_SHELL_CACHE);
    const cached = await cache.match("./index.html");
    return cached || cache.match("./offline.html");
  }
}

// Recursos propios del sitio (CSS/JS/imagenes locales): cache-first.
async function handleAppShellAsset(request) {
  const cache = await caches.open(APP_SHELL_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const network = await fetch(request);
    cache.put(request, network.clone());
    return network;
  } catch (err) {
    return cached;
  }
}

// Recursos externos (fuentes, imágenes de producto/logo desde Drive/Unsplash):
// stale-while-revalidate, para que carguen rápido pero se mantengan frescos.
async function handleRuntimeAsset(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const networkFetch = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || networkFetch;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }

  const sameOrigin = new URL(request.url).origin === self.location.origin;

  if (sameOrigin) {
    event.respondWith(handleAppShellAsset(request));
  } else if (isRuntimeCacheable(request.url)) {
    event.respondWith(handleRuntimeAsset(request));
  }
  // Otros recursos externos no listados: se dejan pasar directo a la red.
});
