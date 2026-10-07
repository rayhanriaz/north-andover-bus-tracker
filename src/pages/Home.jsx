import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useParent } from '@/lib/transit/ParentContext';
import { buildAlerts } from '@/lib/transit/alerts';
import useWeather from '@/hooks/useWeather';
import useAnnouncements from '@/hooks/useAnnouncements';
import usePullToRefresh from '@/hooks/usePullToRefresh';
import { queryClientInstance } from '@/lib/query-client';
import PageLoader from '@/components/transit/PageLoader';
import ChildrenOverview from '@/components/home/ChildrenOverview';
import SubstitutionAlert from '@/components/home/SubstitutionAlert';
import RouteChangeAlert from '@/components/home/RouteChangeAlert';
import StatusHero from '@/components/home/StatusHero';
import MapPreview from '@/components/home/MapPreview';
import AlertsPreview from '@/components/home/AlertsPreview';
import WeatherCard from '@/components/home/WeatherCard';

export default function Home() {
  const { tracks, selected: t, setSelectedId, data, profile } = useParent();
  const weather = useWeather(profile?.prefs?.demoWeather);
  const announcements = useAnnouncements();
  const { pull, busy, handlers } = usePullToRefresh(async () => {
    await queryClientInstance.invalidateQueries();
  });
  if (!data.ready || !t) return <PageLoader />;
  const alerts = buildAlerts([t], weather, announcements).filter((a) => a.type !== 'substitution' && a.type !== 'route_change');

  return (
    <div className="mx-auto max-w-2xl space-y-4 py-5" {...handlers}>
      {(pull > 0 || busy) && (
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground" style={{ transform: `translateY(${pull}px)`, opacity: busy ? 1 : pull / 70 }}>
          <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
          {busy ? 'Refreshing…' : 'Pull to refresh'}
        </div>
      )}
      {tracks.length > 1 && <ChildrenOverview tracks={tracks} selectedId={t.child.id} onSelect={setSelectedId} />}
      {t.missing ? (
        <div className="rounded-3xl border border-white/10 bg-card p-6">
          <h1 className="font-display text-3xl font-black">{t.child.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">We couldn't find a route for Bus {t.child.busNumber}. Update the bus number in Settings.</p>
        </div>
      ) : (
        <>
          {t.sub && <SubstitutionAlert t={t} />}
          {t.route.change_notice && <RouteChangeAlert t={t} />}
          <StatusHero t={t} />
          <MapPreview t={t} />
          <AlertsPreview alerts={alerts} />
        </>
      )}
      <WeatherCard weather={weather} tracks={tracks} />
    </div>
  );
}