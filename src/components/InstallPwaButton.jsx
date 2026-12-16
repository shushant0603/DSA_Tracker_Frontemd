import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { promptPwaInstall } from '../services/pwa';

const installedDisplayModes = ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'];

const isRunningInstalled = () => {
  const hasInstalledDisplayMode = typeof window.matchMedia === 'function'
    && installedDisplayModes.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches);

  return hasInstalledDisplayMode || window.navigator.standalone === true;
};

const InstallPwaButton = ({ className }) => {
  const [installed, setInstalled] = useState(isRunningInstalled);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const displayModes = typeof window.matchMedia === 'function'
      ? installedDisplayModes.map((mode) => window.matchMedia(`(display-mode: ${mode})`))
      : [];
    const updateInstalledState = () => setInstalled(isRunningInstalled());
    const handleAppInstalled = () => setInstalled(true);

    displayModes.forEach((displayMode) => {
      if (displayMode.addEventListener) {
        displayMode.addEventListener('change', updateInstalledState);
      } else if (displayMode.addListener) {
        displayMode.addListener(updateInstalledState);
      }
    });
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      displayModes.forEach((displayMode) => {
        if (displayMode.removeEventListener) {
          displayMode.removeEventListener('change', updateInstalledState);
        } else if (displayMode.removeListener) {
          displayMode.removeListener(updateInstalledState);
        }
      });
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    try {
      const outcome = await promptPwaInstall();
      if (outcome === 'accepted') setInstalled(true);
      if (outcome === 'unavailable') setShowHelp(true);
    } catch (error) {
      console.error('Unable to start PWA installation:', error);
      setShowHelp(true);
    }
  };

  if (installed) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        className={className || 'inline-flex items-center gap-2 rounded-xl border border-primary-200 px-3 py-2 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-50 dark:border-gray-700 dark:text-primary-300 dark:hover:bg-gray-800'}
        aria-label="Install DSA Tracker"
        title="Install DSA Tracker"
      >
        <Download className="h-4 w-4" />
        <span>Install app</span>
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
            className="w-full max-w-md rounded-2xl bg-white p-6 text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-white"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="install-help-title" className="text-lg font-semibold">Install DSA Tracker</h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  Your browser does not have an install prompt available right now. Open its menu and choose
                  {' '}<strong>Install app</strong> or <strong>Add to Home Screen</strong>.
                </p>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                  On iPhone or iPad, open this page in Safari, tap Share, then choose
                  {' '}<strong>Add to Home Screen</strong>.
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
    </>
  );
};

export default InstallPwaButton;
