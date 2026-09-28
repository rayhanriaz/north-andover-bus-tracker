import React from 'react';
import { BellOff } from 'lucide-react';
import { useParent } from '@/lib/transit/ParentContext';
import { buildAlerts } from '@/lib/transit/alerts';
import useWeather from '@/hooks/useWeather';
import useAnnouncements from '@/hooks/useAnnouncements';
import PageLoader from '@/components/transit/PageLoader';
import AlertCard from '@/components/alerts/AlertCard';

const ORDER = { high: 0, medium: 1, info: 2 };

export default function Alerts() {
  const { tracks, data, profile } = useParent();
  const weather = useWeather(profile?.prefs?.demoWeather);
  const announcements = useAnnouncements();
  if (!data.ready) return <PageLoader />;
  const alerts = buildAlerts(tracks, weather, announcements).sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);

  return (
    <div className="mx-auto max-w-2xl space-y-5 py-6">
      <div>
        <h1 className="font-display text-4xl font-black tracking-tight">Alerts</h1>
        <p className="mt-1 text-sm text-muted-foreground">Substitutions, delays, route changes and transportation notices.</p>
      </div>
      {alerts.length ? (
        <div className="space-y-2.5">{alerts.map((a) => <AlertCard key={a.id} alert={a} />)}</div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-card py-14 text-center">
          <BellOff className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-semibold">No transportation alerts right now</p>
          <p className="text-sm text-muted-foreground">We'll show delays, substitutions and changes here.</p>
        </div>
      )}
    </div>
  );
}