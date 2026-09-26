import { useCallback, useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function useLocationShare(busNumber) {
  const [sharing, setSharing] = useState(false);
  const [lastFix, setLastFix] = useState(null);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const watchId = useRef(null);
  const busRef = useRef(busNumber);

  useEffect(() => { busRef.current = busNumber; }, [busNumber]);

  const handlePosition = useCallback(async (pos) => {
    const bn = busRef.current;
    if (!bn) return;
    const fix = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      heading: pos.coords.heading,
      accuracy: pos.coords.accuracy,
      time: pos.timestamp,
    };
    setLastFix(fix);
    setSending(true);
    setError(null);
    try {
      await base44.functions.invoke('reportBusLocation', {
        bus_number: bn,
        lat: fix.lat,
        lng: fix.lng,
        heading: Number.isFinite(fix.heading) ? fix.heading : null,
      });
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Failed to send location');
    } finally {
      setSending(false);
    }
  }, []);

  const start = useCallback(() => {
    if (!navigator.geolocation) { setError('Geolocation is not supported on this device.'); return; }
    if (!busRef.current) { setError('Select your bus first.'); return; }
    setError(null);
    setSharing(true);
    watchId.current = navigator.geolocation.watchPosition(handlePosition, (err) => {
      setError(err.message);
      setSharing(false);
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 });
  }, [handlePosition]);

  const stop = useCallback(() => {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    setSharing(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { sharing, lastFix, error, sending, start, stop };
}