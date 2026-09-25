import React from 'react';
import { AlertTriangle, Repeat } from 'lucide-react';
import StatusBadge from '@/components/transit/StatusBadge';
import { mins, ago } from '@/lib/transit/format';

export default function FleetBusCard({ item, now, selected, onClick }) {
  const { bus, route, track: t, covering } = item;
  const eta = t.etaFor(t.nextStop);
  const rr = t.reroute?.status;
  const rows = [
    ['Location', t.locationLabel],
    ['Next stop', t.nextStop?.name || 'Route complete'],
    ['ETA', eta != null ? `${mins(eta)} min` : '—'],
    ['Delay', t.stale ? '—' : `${t.delayMin} min`],
    ['GPS', t.vehicle ? ago(now - t.vehicle.gpsTime) : 'No signal'],
    ['Source', bus.data_source === 'live' ? 'Live GPS' : 'Simulated'],
  ];
  return (
    <button onClick={onClick} className={`w-full rounded-2xl border p-4 text-left transition ${selected ? 'border-primary bg-primary/5' : 'border-white/10 bg-card hover:border-white/25'}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-display text-2xl font-black leading-none">Bus {bus.bus_number}</div>
          <div className="mt-1 text-xs text-muted-foreground">{route.name}</div>
        </div>
        <StatusBadge status={t.status} />
      </div>
      {t.offRoute && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-primary/15 p-2.5 text-xs">
          <AlertTriangle className="h-4 w-4 shrink-0 text-primary" />
          <span className="font-bold text-primary">Route deviation</span>
          <span className="text-white/80">{rr === 'ok' ? 'Live route recalculated' : rr === 'failed' ? 'Unable to calculate updated route' : 'Live route being recalculated'}</span>
        </div>
      )}
      {covering && (
        <div className="mt-2 flex items-center gap-2 text-xs font-semibold"><Repeat className="h-3.5 w-3.5 text-primary" /> Substitute · covering Bus {covering.original_bus_number}</div>
      )}
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        {rows.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="truncate font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </button>
  );
}