// Service Worker para SUPERWALLET - VERSIÓN DE PRODUCCIÓN SOLAMENTE

// Solo activar en producción (no en localhost)
const isProduction = !self.location.href.includes('localhost') && 
                     !self.location.href.includes('192.168.');

if (isProduction) {
  const CACHE_NAME = 'superwallet-v1';
  const urlsToCache = [
    '/',
    '/index.html',
    '/manifest.webmanifest'
  ];

  self.addEventListener('install', event => {
    console.log('✅ Service Worker instalado (producción)');
    self.skipWaiting();
    
    event.waitUntil(
      caches.open(CACHE_NAME)
        .then(cache => {
          return cache.addAll(urlsToCache).catch(error => {
            console.log('⚠️ Error cacheando archivos:', error);
          });
        })
    );
  });

  self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    
    // Solo cachear archivos estáticos, nunca la API
    if (url.pathname.startsWith('/api') || url.port === '3000') {
      return;
    }

    event.respondWith(
      caches.match(event.request)
        .then(response => {
          if (response) {
            return response;
          }
          return fetch(event.request);
        })
    );
  });

  self.addEventListener('activate', event => {
    console.log('✅ Service Worker activado (producción)');
    event.waitUntil(clients.claim());
  });
} else {
  // En desarrollo, no hacer nada
  console.log('📱 Service Worker desactivado en desarrollo');
  
  // Auto-desregistrarse si estamos en desarrollo
  self.addEventListener('install', () => {
    self.skipWaiting();
  });
  
  self.addEventListener('activate', () => {
    self.registration.unregister().then(() => {
      console.log('🧹 Service Worker auto-desregistrado en desarrollo');
    });
  });
}