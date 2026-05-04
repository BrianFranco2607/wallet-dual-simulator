import { useEffect, useState } from 'react';

export const UpdateNotification = () => {
  const [showUpdate, setShowUpdate] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      // Registrar el service worker
      navigator.serviceWorker.register('/sw.js').then((registration) => {
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setShowUpdate(true);
                setWaitingWorker(newWorker);
              }
            });
          }
        });
      });
    }
  }, []);

  const handleUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      setShowUpdate(false);
      window.location.reload();
    }
  };

  if (!showUpdate) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black p-4 rounded-lg shadow-xl z-50 animate-slide-up">
      <p className="font-bold mb-2">✨ ¡Nueva versión disponible!</p>
      <div className="flex gap-2">
        <button
          onClick={handleUpdate}
          className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
        >
          Actualizar ahora
        </button>
        <button
          onClick={() => setShowUpdate(false)}
          className="bg-white/20 backdrop-blur-sm text-black px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
};