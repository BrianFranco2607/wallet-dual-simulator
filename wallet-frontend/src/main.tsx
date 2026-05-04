import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// LIMPIEZA INICIAL: Eliminar cualquier service worker existente
if ('serviceWorker' in navigator) {
  // Desregistrar todos los service workers
  navigator.serviceWorker.getRegistrations().then(registrations => {
    registrations.forEach(registration => {
      registration.unregister().then(success => {
        console.log('🧹 Service Worker desregistrado:', success);
      });
    });
  });
  
  // Limpiar toda la caché
  if ('caches' in window) {
    caches.keys().then(keys => {
      keys.forEach(key => {
        caches.delete(key).then(success => {
          console.log('🧹 Cache eliminado:', key, success);
        });
      });
    });
  }
}

// NO registrar service worker en desarrollo (SOLO PRODUCCIÓN)
if (import.meta.env.PROD) {
  window.addEventListener('load', () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(error => {
        console.log('❌ Error registrando Service Worker:', error);
      });
    }
  });
} else {
  console.log('📱 Modo desarrollo: Service Worker desactivado');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);