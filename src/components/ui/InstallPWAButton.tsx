import React, { useEffect, useState } from "react";

const isIos = () => {
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua);
};

const isInStandaloneMode = () => {
  // @ts-ignore
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || (window.navigator as any).standalone === true;
};

const InstallPWAButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const beforeInstallHandler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    const appInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", beforeInstallHandler as EventListener);
    window.addEventListener("appinstalled", appInstalled as EventListener);

    // show install button on iOS if not already installed
    if (isIos() && !isInStandaloneMode()) {
      setVisible(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", beforeInstallHandler as EventListener);
      window.removeEventListener("appinstalled", appInstalled as EventListener);
    };
  }, []);

  const handleClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        setDeferredPrompt(null);
        setVisible(false);
      } catch (err) {
        setDeferredPrompt(null);
        setVisible(false);
      }
    } else if (isIos()) {
      alert("To install this app on iOS: tap Share → Add to Home Screen, then confirm.");
    } else {
      alert("Install is not available in this browser. Use the browser menu to install/add to home screen.");
    }
  };

  if (!visible) return null;

  return (
    <button
      onClick={handleClick}
      aria-label="Install app"
      title="Install app"
      className="fixed top-4 right-4 z-50 flex items-center justify-center w-12 h-12 rounded-full bg-yellow-400 text-black shadow-lg hover:scale-105 transition-transform"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v12m0 0l4-4m-4 4-4-4M21 21H3" />
      </svg>
    </button>
  );
};

export default InstallPWAButton;
