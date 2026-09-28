import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useParent } from '@/lib/transit/ParentContext';
import { buildAlerts } from '@/lib/transit/alerts';
import useAnnouncements from '@/hooks/useAnnouncements';
import AppHeader from './AppHeader';
import BottomNav from './BottomNav';

export default function ParentLayout() {
  const { profile, tracks, data } = useParent();
  const announcements = useAnnouncements();
  if (!profile?.children?.length) return <Navigate to="/setup" replace />;
  const alertCount = buildAlerts(tracks, undefined, announcements).filter((a) => a.severity !== 'info').length;
  const demo = data.buses.some((b) => b.is_demo);

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <AppHeader demo={demo} alertCount={alertCount} />
      <main className="px-4 md:px-6">
        <Outlet />
      </main>
      <BottomNav alertCount={alertCount} />
    </div>
  );
}