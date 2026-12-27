import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from './App';
import { AppProvider } from './state/AppContext';
import { warmUpSpeech } from './ai/speech';
import { feedback } from './engines/feedback';
import './index.css';

// The PWA service worker is for the web only. On Android the app's assets already live in the APK,
// so a precached service worker can keep serving an old JS bundle after an APK update.
// Remove any service worker left by an earlier version, then reload once without it.
const isNativeApp = Capacitor.isNativePlatform();

async function clearNativeServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    if (regs.length === 0) return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    await Promise.all(regs.map((r) => r.unregister()));
    if ('caches' in window) {
      await Promise.all((await caches.keys()).map((name) => caches.delete(name)));
    }
    const key = 'oranje.sw.cleanup.v1';
    let reloaded = false;
    try {
      reloaded = sessionStorage.getItem(key) === '1';
    } catch {
      // Ignore blocked session storage.
    }
    if (hadController && !reloaded) {
      try {
        sessionStorage.setItem(key, '1');
      } catch {
        // Ignore blocked session storage.
      }
      window.location.reload();
    }
  } catch {
    // If cleanup fails, the app still runs from the WebView cache.
  }
}

if (isNativeApp) {
  void clearNativeServiceWorker();
} else if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Offline web caching is optional; the app still runs online.
    });
  });
}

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
