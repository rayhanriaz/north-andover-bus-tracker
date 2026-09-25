import React from 'react';
import { STATUS } from '@/lib/transit/status';
import { mins } from '@/lib/transit/format';

const shortEta = (t) => {
  if (t.missing) return 'Bus not found';
  if (t.status === 'unavailable') return 'No recent GPS';
  if (t.status === 'completed') return 'Route complete';
  if (t.focusDone) return 'Passed stop';
  return t.eta <= 30 ? 'Arriving now' : `ETA ${mins(t.eta)} min`;
};

export default function ChildrenOverview({ tracks, selectedId, onSelect }) {
  return (
    <section>
      <h2 className="eyebrow mb-2.5">My Children</h2>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
        {tracks.map((t) => {
          const active = t.child.id === selectedId;
          return (
            <button key={t.child.id} onClick={() => onSelect(t.child.id)} className={`min-w-[150px] flex-1 snap-start rounded-2xl border p-4 text-left transition ${active ? 'border-primary bg-primary/10' : 'border-white/10 bg-card hover:border-white/25'}`}>
              <div className="truncate font-display text-lg font-extrabold">{t.child.name}</div>
              <div className="text-xs text-muted-foreground">{t.missing ? `Bus ${t.child.busNumber}` : `Bus ${t.busNumber}${t.sub ? ' · substitute' : ''}`}</div>
              <div className="mt-3 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${STATUS[t.status]?.dot || 'bg-zinc-500'}`} />
                <span className="font-display text-sm font-bold">{shortEta(t)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}