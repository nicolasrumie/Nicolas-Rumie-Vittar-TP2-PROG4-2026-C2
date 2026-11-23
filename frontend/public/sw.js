/**
 * Service Worker — Tastor PWA
 * Red Social Vikinga
 * 
 * Estrategia de Cache:
 * - Cache-first con stale-while-revalidate para recursos estáticos (HTML, JS, CSS, imágenes, fuentes, iconos).
 * - Network-first con fallback a caché para navegación entre páginas.
 * - Network-only (sin interceptar) para endpoints de la API REST backend (/api, /posts, /auth, etc.).
 */

const CACHE_NAME = 'tastor-pwa-v1';

const STATIC_PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/favicon.ico',
  '/bg-pattern.svg',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-192x192.svg',
  '/icons/icon-512x512.svg',
  '/icons/icon-maskable.svg',
  '/tastor-saludo.png',
  '/tastor-alerta.png',
  '/tastor-exito.png',
  '/tastor-forjando.png',
  '/tastor-vacio.png'
];

// 1. Instalación: Cachear shell estático de la app
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(STATIC_PRECACHE_URLS).catch((err) => {
          console.warn('[SW] Aviso de precacheo de recursos:', err);
        });
      })
      .then(() => self.skipWaiting())
  );
});

// 2. Activación: Limpieza de versiones obsoletas de caché
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            console.log('[SW] Purgando caché obsoleta:', name);
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Intercepción de peticiones (Fetch)
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Ignorar métodos no GET
  if (request.method !== 'GET') {
    return;
  }

  // Ignorar llamadas a la API backend o dominios externos como Render o localhost:3000
  if (
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/auth') ||
    url.pathname.startsWith('/posts') ||
    url.pathname.startsWith('/users') ||
    url.pathname.startsWith('/stats') ||
    url.pathname.startsWith('/comments') ||
    url.hostname.includes('render.com') ||
    url.port === '3000'
  ) {
    return;
  }

  // A. Peticiones de navegación (cargar una página o recargar)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return caches.match('/index.html');
        })
    );
    return;
  }

  // B. Peticiones de assets (scripts, estilos, fuentes, imágenes locales)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // En segundo plano revalidamos para la próxima visita (Stale-While-Revalidate)
        fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      // Si no estaba en caché, buscar en red y guardar una copia
      return fetch(request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache);
        });
        return networkResponse;
      });
    })
  );
});
