import React from 'react';
import { MapPin, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadges } from '@/components/transit/StatusBadge';
import { headline } from '@/lib/transit/status';
import { fmtClock, mins } from '@/lib/transit/format';

export default function BusInfoCard({ t, onDetails }) {
  const eta = t.etaFor(t.nextStop);
  return (
    <div className="rounded-3xl border border-white/10 bg-background/90 p-5 shadow-2xl shadow-black/60 backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-3xl font-black tracking-tight">Bus {t.busNumber}</div>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0 text-primary" /> <span className="truncate">{t.locationLabel}</span>
          </div>
        </div>
        <div className="flex max-w-[55%] justify-end"><StatusBadges t={t} /></div>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto_auto] items-end gap-4 border-t border-white/5 pt-4">
        <div className="min-w-0">
          <div className="eyebrow">Next Stop</div>
          <div className="truncate text-sm font-semibold">{t.nextStop?.name || 'Route complete'}</div>
        </div>
        <div className="text-right">
          <div className="eyebrow">Arrival</div>
          <div className="font-display text-sm font-bold tabular-nums">{eta != null ? fmtClock(Date.now() + eta * 1000) : '—'}</div>
        </div>
        <div className="text-right">
          <div className="eyebrow">ETA</div>
          <div className="font-display text-3xl font-black leading-none tabular-nums">{eta != null ? mins(eta) : '—'}<span className="text-sm text-muted-foreground"> min</span></div>
        </div>
      </div>
      <p className="mt-3 text-sm font-medium text-muted-foreground">{headline(t)}</p>
      <Button variant="secondary" className="mt-4 h-11 w-full rounded-xl font-semibold" onClick={onDetails}>
        <List className="h-4 w-4" /> Route Details
      </Button>
    </div>
  );
}