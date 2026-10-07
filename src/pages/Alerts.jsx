import React from 'react';
import { BellOff, RefreshCw } from 'lucide-react';
import { useParent } from '@/lib/transit/ParentContext';
import { buildAlerts } from '@/lib/transit/alerts';
import useWeather from '@/hooks/useWeather';
import useAnnouncements from '@/hooks/useAnnouncements';
import PageLoader from '@/components/transit/PageLoader';
import AlertCard from '@/components/alerts/AlertCard';
import usePullToRefresh from '@/hooks/usePullToRefresh';
import { queryClientInstance } from '@/lib/query-client';

const ORDER = { high: 0, medium: 1, info: 2 };

export default function Alerts() {
  const { tracks, data, profile } = useParent();
  const weather = useWeather(profile?.prefs?.demoWeather);
  const announcements = useAnnouncements();
  const { pull, busy, handlers } = usePullToRefresh(async () => {
    await queryClientInstance.invalidateQueries();
  });
  if (!data.ready) return <PageLoader />;
  const alerts = buildAlerts(tracks, weather, announcements).sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);

  return (
    <div className="mx-auto max-w-2xl space-y-5 py-6" {...handlers}>
      {(pull > 0 || busy) && (
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground" style={{ transform: `translateY(${pull}px)`, opacity: busy ? 1 : pull / 70 }}>
          <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
          {busy ? 'Refreshing…' : 'Pull to refresh'}
        </div>
      )}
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