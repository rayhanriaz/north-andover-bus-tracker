import { useCallback, useEffect, useState } from 'react';

// A correctly entered driver/admin code unlocks the console for 10 minutes.
// Coming back to the app within that window skips the code gate; after 10+
// minutes away, the code is requested again. The clock only runs while the
// app is left (hidden), not while the console is open on screen.
const GATE_TTL_MS = 10 * 60 * 1000;

const readUnlockTime = (key) => Number(localStorage.getItem(key) || 0);

export default function useConsoleGate(storageKey) {
  const [unlocked, setUnlocked] = useState(() => Date.now() - readUnlockTime(storageKey) < GATE_TTL_MS);

  useEffect(() => {
    if (!unlocked) return undefined;
    // Keep the unlock fresh while the console is open and visible on screen
    const mark = () => {
      if (document.visibilityState !== 'hidden') {
        localStorage.setItem(storageKey, String(Date.now()));
      }
    };
    mark();
    const keepAlive = setInterval(mark, 30 * 1000);
    // Returning to the app after more than 10 minutes away relocks the console
    const onVisibility = () => {
      if (document.visibilityState !== 'hidden' && Date.now() - readUnlockTime(storageKey) >= GATE_TTL_MS) {
        setUnlocked(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(keepAlive);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [unlocked, storageKey]);

  const unlock = useCallback(() => {
    localStorage.setItem(storageKey, String(Date.now()));
    setUnlocked(true);
  }, [storageKey]);

  return [unlocked, unlock];
}