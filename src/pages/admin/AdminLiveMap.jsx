import React, { useState } from 'react';
import { format } from 'date-fns';
import useTransitData from '@/hooks/useTransitData';
import useNow from '@/hooks/useNow';
import useReroutes from '@/hooks/useReroutes';
import { trackBus } from '@/lib/transit/tracking';
import { activeRouteForBus } from '@/lib/transit/routeSelect';
import PageLoader from '@/components/transit/PageLoader';
import FleetMap from '@/components/admin/FleetMap';
import FleetBusCard from '@/components/admin/FleetBusCard';

export default function AdminLiveMap() {
  const data = useTransitData();
  const now = useNow(2000);
  const [sel, setSel] = useState(null);
  const today = format(now, 'yyyy-MM-dd');

  const base = data.buses
    .filter((b) => b.active !== false)
    .map((b) => ({ bus: b, route: activeRouteForBus(data.routes, b.bus_number, now) }))
    .filter((i) => i.route?.path?.length);
  const first = base.map((i) => ({ ...i, track: trackBus(i.bus, i.route, now, null) }));
  const reroutes = useReroutes(first.map((i) => ({ key: i.bus.bus_number, offRoute: i.track.offRoute, pos: i.track.vehicle?.pos, target: i.track.nextStop })));
  const items = base.map((i) => ({
    ...i,
    track: trackBus(i.bus, i.route, now, null, reroutes[i.bus.bus_number]),
    covering: data.subs.find((s) => s.status !== 'cancelled' && String(s.replacement_bus_number) === String(i.bus.bus_number) && s.start_date <= today && (!s.end_date || s.end_date >= today)),
  }));
  const flagged = (i) => (i.track.offRoute || i.track.stale ? 0 : i.track.delayMin >= 3 ? 1 : 2);
  items.sort((a, b) => flagged(a) - flagged(b));

  if (!data.ready) return <PageLoader />;
  const stats = [
    ['Active buses', items.length],
    ['Delayed', items.filter((i) => i.track.delayMin >= 3 && !i.track.stale).length],
    ['Flagged', items.filter((i) => i.track.offRoute || i.track.stale).length],
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
      <div className="h-[55vh] overflow-hidden rounded-3xl border border-white/10 lg:h-[calc(100vh-8.5rem)]">
        <FleetMap items={items} selectedId={sel} onSelect={setSel} />
      </div>
      <div className="space-y-3 lg:max-h-[calc(100vh-8.5rem)] lg:overflow-y-auto lg:pr-1">
        <div className="grid grid-cols-3 gap-2">
          {stats.map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-white/10 bg-card p-3">
              <div className="font-display text-3xl font-black">{v}</div>
              <div className="text-[11px] text-muted-foreground">{k}</div>
            </div>
          ))}
        </div>
        {items.map((i) => <FleetBusCard key={i.bus.id} item={i} now={now} selected={sel === i.bus.id} onClick={() => setSel(i.bus.id)} />)}
      </div>
    </div>
  );
}