import React from 'react';
import { mins } from '@/lib/transit/format';

export default function EtaBlock({ t }) {
  const show = t.eta != null && !t.focusDone;
  const now = show && t.eta <= 30;
  return (
    <div className="mt-6 grid grid-cols-[auto_1fr] items-end gap-6 border-t border-white/5 pt-6">
      <div>
        <div className="eyebrow">ETA</div>
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-7xl font-black leading-none tabular-nums tracking-tight sm:text-8xl">
            {show ? (now ? 'Now' : mins(t.eta)) : '—'}
          </span>
          {show && !now && <span className="font-display text-xl font-bold text-muted-foreground">min</span>}
        </div>
      </div>
      <div className="min-w-0 space-y-3 pb-1">
        <div>
          <div className="eyebrow">{t.child.name}'s Stop</div>
          <div className="line-clamp-2 font-semibold leading-snug">{t.childStop.name}</div>
        </div>
        {t.nextStop && t.nextStop.id !== t.childStop.id && (
          <div>
            <div className="eyebrow">Next Stop</div>
            <div className="line-clamp-2 text-sm leading-snug text-muted-foreground">{t.nextStop.name}</div>
          </div>
        )}
      </div>
    </div>
  );
}