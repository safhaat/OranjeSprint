import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { AppProvider } from './state/AppContext';
import { warmUpSpeech } from './ai/speech';
import { feedback } from './engines/feedback';
import './index.css';

// PWA: register the Workbox service worker (auto-update)
registerSW({ immediate: true });

// Block pinch-zoom gestures (iOS Safari ignores user-scalable=no). Double-tap zoom is handled by touch-action in CSS.
function blockZoom(): void {
  const stop = (e: Event) => e.preventDefault();
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('gesturechange', stop, { passive: false });
  document.addEventListener('gestureend', stop, { passive: false });
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault();
    },
    { passive: false },
  );
}
blockZoom();

// Warm up speech synthesis voices and unlock Web Audio on the first user gesture.
warmUpSpeech();
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    () => {
      feedback.unlock();
      warmUpSpeech();
    },
    { once: true },
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
);
