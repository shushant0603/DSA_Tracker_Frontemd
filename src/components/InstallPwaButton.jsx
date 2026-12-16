import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { clearInstallPrompt, subscribeToInstallPrompt } from '../services/pwa';

const INSTALLED_DISPLAY_MODES = ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'];

const isRunningInstalled = () => {
  if (typeof window === 'undefined') return false;
  const hasInstalledDisplayMode = typeof window.matchMedia === 'function'
    && INSTALLED_DISPLAY_MODES.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches);

  return hasInstalledDisplayMode || window.navigator.standalone === true;
};

const isChromeBrowser = () => {
  if (typeof window === 'undefined') return false;
  const userAgent = window.navigator.userAgent;
  if (/Electron\//.test(userAgent)) return false;

  const brands = window.navigator.userAgentData?.brands;
  if (brands?.some(({ brand }) => brand === 'Google Chrome')) return true;

  return /(?:Chrome|CriOS)\//.test(userAgent)
    && !/(Edg|OPR|Brave|Vivaldi|SamsungBrowser)/.test(userAgent);
};

const getInstallInstructions = () => {
  if (typeof window === 'undefined') {
    return 'Open your browser menu and choose Install app or Add to Home Screen.';
  }
  const userAgent = window.navigator.userAgent;
  const isMac = /Macintosh|Mac OS X/.test(userAgent);
  const isSafari = /Safari/.test(userAgent) && !/Chrome|Chromium|CriOS|Edg/.test(userAgent);

  if (isMac && isSafari) {
    return 'In Safari, select Share → Add to Dock to install DSA Tracker.';
  }
  if (/iPhone|iPad|iPod/.test(userAgent) && isSafari) {
    return 'In Safari, tap Share → Add to Home Screen to install DSA Tracker.';
  }
  if (isChromeBrowser()) {
    return 'Look for the install icon at the right of the Chrome address bar, or open the ⋮ menu and choose Install DSA Tracker (or Save and share → Install page as app). On Android, choose Install app or Add to Home screen.';
  }
  return 'Open your browser menu and choose Install app or Add to Home Screen.';
};

const InstallPwaButton = ({ className, compact = false }) => {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(isRunningInstalled);
  const [showHelp, setShowHelp] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToInstallPrompt((prompt) => {
      setInstallPrompt(prompt);
      if (prompt) setInstalled(false);
    });

    const displayModes = typeof window.matchMedia === 'function'
      ? INSTALLED_DISPLAY_MODES.map((mode) => window.matchMedia(`(display-mode: ${mode})`))
      : [];
    const updateInstalledState = () => setInstalled(isRunningInstalled());
    const markInstalled = () => setInstalled(true);

    displayModes.forEach((displayMode) => {
      if (displayMode.addEventListener) {
        displayMode.addEventListener('change', updateInstalledState);
      } else if (displayMode.addListener) {
        displayMode.addListener(updateInstalledState);
      }
    });
    window.addEventListener('appinstalled', markInstalled);

    return () => {
      unsubscribe();
      displayModes.forEach((displayMode) => {
        if (displayMode.removeEventListener) {
          displayMode.removeEventListener('change', updateInstalledState);
        } else if (displayMode.removeListener) {
          displayMode.removeListener(updateInstalledState);
        }
      });
      window.removeEventListener('appinstalled', markInstalled);
    };
  }, []);

  if (installed) return null;

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowHelp((visible) => !visible);
      setStatus('');
      return;
    }

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      clearInstallPrompt(installPrompt);
      if (outcome === 'accepted') {
        setInstalled(true);
      }
      setStatus(outcome === 'accepted' ? 'Installation started.' : 'Install was dismissed.');
    } catch (error) {
      console.error('Unable to start PWA installation:', error);
      setStatus('The install prompt could not be opened. Use your browser menu to install.');
      setShowHelp(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        aria-expanded={showHelp}
        aria-haspopup="dialog"
        className={
          className
          || (compact
            ? 'inline-flex items-center gap-1.5 rounded-xl border border-primary-200 px-2.5 py-2 text-xs sm:text-sm font-medium text-primary-700 transition-colors hover:bg-primary-50 dark:border-gray-700 dark:text-primary-300 dark:hover:bg-gray-800'
            : 'inline-flex items-center gap-2 rounded-xl border border-primary-200 px-3 py-2 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-50 dark:border-gray-700 dark:text-primary-300 dark:hover:bg-gray-800')
        }
        aria-label="Install DSA Tracker"
        title="Install DSA Tracker"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>Install app</span>
        {compact && <span className="sm:hidden">Install</span>}
      </button>

      {showHelp && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/60 p-4"
          onClick={() => setShowHelp(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-help-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 text-left text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-white"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="install-help-title" className="text-lg font-semibold">Install DSA Tracker</h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  {getInstallInstructions()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                aria-label="Close install instructions"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </section>
        </div>
      )}

      {status && <span role="status" className="sr-only">{status}</span>}
    </>
  );
};

export default InstallPwaButton;
