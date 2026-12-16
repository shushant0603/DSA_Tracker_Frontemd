let deferredPrompt = null;
const listeners = new Set();
let isListening = false;

export function listenForInstallPrompt() {
  if (typeof window === 'undefined' || isListening) return;
  isListening = true;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    listeners.forEach((listener) => listener(deferredPrompt));
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    listeners.forEach((listener) => listener(null));
  });
}

export function subscribeToInstallPrompt(listener) {
  listeners.add(listener);
  listener(deferredPrompt);

  return () => listeners.delete(listener);
}

export function clearInstallPrompt(prompt) {
  if (deferredPrompt === prompt) {
    deferredPrompt = null;
    listeners.forEach((listener) => listener(null));
  }
}
