import { useRef, useState } from 'react';

// Basic pull-to-refresh: track a downward touch drag at the top of the page and
// fire onRefresh once the pull passes the threshold. Returns the current pull
// distance, a busy flag, and touch handlers to spread onto the scroll container.
export default function usePullToRefresh(onRefresh, threshold = 70) {
  const startY = useRef(null);
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);

  const onTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
  };

  const onTouchMove = (e) => {
    if (startY.current == null || busy) return;
    const delta = e.touches[0].clientY - startY.current;
    if (window.scrollY <= 0 && delta > 0) {
      setPull(Math.min(delta / 2, threshold + 10));
    } else if (window.scrollY > 0) {
      setPull(0);
    }
  };

  const onTouchEnd = async () => {
    const shouldRefresh = pull >= threshold && !busy;
    startY.current = null;
    setPull(0);
    if (shouldRefresh) {
      setBusy(true);
      try { await onRefresh(); } finally { setBusy(false); }
    }
  };

  return { pull, busy, handlers: { onTouchStart, onTouchMove, onTouchEnd } };
}