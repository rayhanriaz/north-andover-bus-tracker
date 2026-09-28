import { useEffect, useRef } from 'react';
import { useParent } from '@/lib/transit/ParentContext';
import useWeather from '@/hooks/useWeather';
import useAnnouncements from '@/hooks/useAnnouncements';
import { buildAlerts } from '@/lib/transit/alerts';

export default function NotificationsManager() {
  const { tracks, profile } = useParent();
  const weather = useWeather(profile?.prefs?.demoWeather);
  const announcements = useAnnouncements();
  const shown = useRef(new Set());

  const enabled = !!profile?.prefs?.notifications
    && typeof Notification !== 'undefined'
    && Notification.permission === 'granted';

  useEffect(() => {
    if (!enabled) return;
    const alerts = buildAlerts(tracks, weather, announcements);
    const ids = new Set(alerts.map((a) => a.id));
    for (const id of [...shown.current]) if (!ids.has(id)) shown.current.delete(id);
    alerts.forEach((a) => {
      if (shown.current.has(a.id)) return;
      shown.current.add(a.id);
      try { new Notification('NORA · ' + a.title, { body: a.body }); } catch { /* ignore */ }
    });
  }, [enabled, tracks, weather, announcements]);

  return null;
}