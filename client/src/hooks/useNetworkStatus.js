import { useState, useEffect, useContext, useRef } from 'react';
import { ToastContext } from '../context/ToastContext.jsx';

/**
 * Custom hook to monitor device network connectivity status.
 *
 * NOTE: navigator.onLine is treated as an advisory connectivity indicator,
 * not proof of backend availability. True availability is confirmed on API response.
 *
 * Automatically displays a success toast when recovering from an offline state.
 *
 * @returns {{ isOnline: boolean, wasOffline: boolean }}
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
      ? navigator.onLine
      : true
  );
  const [wasOffline, setWasOffline] = useState(false);
  const wasOfflineRef = useRef(false);
  const toastContext = useContext(ToastContext);
  const toastRef = useRef(toastContext);
  toastRef.current = toastContext;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      const previouslyOffline = wasOfflineRef.current;
      wasOfflineRef.current = false;
      setIsOnline(true);
      setWasOffline(false);

      if (previouslyOffline && toastRef.current?.showToast) {
        toastRef.current.showToast({
          type: 'success',
          eyebrow: 'RECONNECTED',
          message: 'You are back online. Syncing with GymForge servers...',
        });
      }
    };

    const handleOffline = () => {
      wasOfflineRef.current = true;
      setIsOnline(false);
      setWasOffline(true);

      if (toastRef.current?.showToast) {
        toastRef.current.showToast({
          type: 'warning',
          offline: true,
          eyebrow: 'OFFLINE QUEUE',
          message: 'Offline mode — action queued and will auto-sync once reconnected.',
        });
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, wasOffline };
}

export default useNetworkStatus;

