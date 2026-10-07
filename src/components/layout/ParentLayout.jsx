import React, { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useParent } from '@/lib/transit/ParentContext';
import { buildAlerts } from '@/lib/transit/alerts';
import useAnnouncements from '@/hooks/useAnnouncements';
import AppHeader from './AppHeader';
import BottomNav from './BottomNav';
import Home from '@/pages/Home';
import LiveMap from '@/pages/LiveMap';
import Alerts from '@/pages/Alerts';
import Settings from '@/pages/Settings';

// Which parent tab a path belongs to (null = none of the four tabs)
const tabOf = (p) => {
  if (p === '/') return 'home';
  if (p.startsWith('/map')) return 'map';
  if (p.startsWith('/alerts')) return 'alerts';
  if (p.startsWith('/settings')) return 'settings';
  return null;
};

export default function ParentLayout() {
  const { profile, tracks, data } = useParent();
  const announcements = useAnnouncements();
  const location = useLocation();
  const tab = tabOf(location.pathname);

  // Per-tab scroll memory: all tabs render in one document, so save each tab's
  // scroll offset while it is active and restore it when the user returns.
  const scrollPos = useRef({});
  useEffect(() => {
    if (!tab) return undefined;
    const save = () => { scrollPos.current[tab] = window.scrollY; };
    window.addEventListener('scroll', save, { passive: true });
    return () => { save(); window.removeEventListener('scroll', save); };
  }, [tab]);
  useEffect(() => {
    if (!tab) return;
    window.scrollTo({ top: scrollPos.current[tab] ?? 0 });
  }, [tab]);

  if (!profile?.children?.length) return <Navigate to="/setup" replace />;
  const alertCount = buildAlerts(tracks, undefined, announcements).filter((a) => a.severity !== 'info').length;
  const demo = data.buses.some((b) => b.is_demo);

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppHeader demo={demo} alertCount={alertCount} />
      <main className="px-4 md:px-6">
        {/* All four tabs stay mounted; display toggling keeps scroll, map and form state alive */}
        <div className={tab === 'home' ? 'block' : 'hidden'}><Home /></div>
        <div className={tab === 'map' ? 'block' : 'hidden'}><LiveMap /></div>
        <div className={tab === 'alerts' ? 'block' : 'hidden'}><Alerts /></div>
        <div className={tab === 'settings' ? 'block' : 'hidden'}><Settings /></div>
        <Outlet />
      </main>
      <BottomNav alertCount={alertCount} />
    </div>
  );
}