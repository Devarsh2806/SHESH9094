// SHESH9094 Service Worker — PWA Offline Support
// Implements: cache-first for static assets, network-first for API calls
const CACHE_NAME = 'shesh9094-v1.0.0';
const STATIC_CACHE = 'shesh9094-static-v1.0.0';
const API_CACHE = 'shesh9094-api-v1.0.0';

// Assets to pre-cache on install
const PRECACHE_URLS = [
  '/',
  '/dashboard',
  '/today',
  '/offline.html',
];

// Install event — pre-cache critical assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing SHESH9094 Service Worker v1.0.0');
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch((err) => {
        console.warn('[SW] Pre-cache failed for some URLs:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate event — clean old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating SHESH9094 Service Worker');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name !== STATIC_CACHE && name !== API_CACHE)
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event — strategy: cache-first for static, network-first for API
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip Chrome extensions, dev tools
  if (!url.protocol.startsWith('http')) return;

  // API calls — Network first with cache fallback
  if (url.pathname.startsWith('/api/') || url.hostname.includes('railway.app') || url.hostname.includes('127.0.0.1:8000')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const cloned = response.clone();
            caches.open(API_CACHE).then((cache) => {
              cache.put(request, cloned);
            });
          }
          return response;
        })
        .catch(() => {
          return caches.match(request).then((cached) => {
            if (cached) {
              return cached;
            }
            // Return offline JSON for API calls
            return new Response(JSON.stringify({
              success: false,
              error: 'You are offline. Please reconnect to access live intelligence.',
              offline: true
            }), {
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            });
          });
        })
    );
    return;
  }

  // Static assets — Cache first with network fallback
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        // Revalidate in background (stale-while-revalidate)
        fetch(request).then((response) => {
          if (response.ok) {
            caches.open(STATIC_CACHE).then((cache) => {
              cache.put(request, response);
            });
          }
        }).catch(() => {});
        return cached;
      }

      return fetch(request).then((response) => {
        if (response.ok && !url.pathname.includes('hot-update')) {
          const cloned = response.clone();
          caches.open(STATIC_CACHE).then((cache) => {
            cache.put(request, cloned);
          });
        }
        return response;
      }).catch(() => {
        // Serve offline page for navigation requests
        if (request.mode === 'navigate') {
          return caches.match('/offline.html') || caches.match('/');
        }
        return new Response('Offline', { status: 503 });
      });
    })
  );
});

// Background sync — sync offline actions when back online
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-workspace') {
    console.log('[SW] Background sync: workspace data');
    event.waitUntil(syncWorkspaceData());
  }
});

async function syncWorkspaceData() {
  // Read pending writes from IndexedDB and submit them
  console.log('[SW] Syncing workspace data to server...');
}

// Push notifications — breaking news alerts
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'SHESH9094 Alert';
  const options = {
    body: data.body || 'New intelligence update available.',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    tag: data.tag || 'general',
    data: { url: data.url || '/dashboard' },
    actions: [
      { action: 'open', title: 'Read Now' },
      { action: 'dismiss', title: 'Dismiss' }
    ]
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

// Notification click — open app
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/dashboard';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        const existingClient = clientList.find((c) => c.url.includes(self.location.origin));
        if (existingClient) {
          existingClient.focus();
          existingClient.navigate(url);
        } else {
          clients.openWindow(url);
        }
      })
  );
});

console.log('[SW] SHESH9094 Service Worker loaded');
