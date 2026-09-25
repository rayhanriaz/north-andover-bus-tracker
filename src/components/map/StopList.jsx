import React from 'react';
import { Check } from 'lucide-react';
import { fmtClock } from '@/lib/transit/format';

export default function StopList({ t }) {
  return (
    <ol className="space-y-1">
      {t.stops.map((s) => {
        const isNext = s.id === t.nextStop?.id;
        const isChild = s.id === t.childStop?.id;
        const eta = t.etaFor(s);
        const tags = [isChild && `${t.child.name}'s stop`, isNext && 'Next stop', s.is_school && 'Destination'].filter(Boolean).join(' · ');
        return (
          <li key={s.id} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${isChild ? 'bg-primary/10 ring-1 ring-primary/40' : ''} ${s.done ? 'opacity-45' : ''}`}>
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${s.done ? 'bg-zinc-800 text-zinc-400' : isNext ? 'bg-primary text-white' : 'bg-white text-black'}`}>
              {s.done ? <Check className="h-3.5 w-3.5" /> : s.seq}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{s.name}</div>
              {tags && <div className="text-xs text-primary">{tags}</div>}
            </div>
            <div className="text-right text-xs tabular-nums">
              <div className="font-semibold">{s.done ? 'Completed' : eta != null ? fmtClock(Date.now() + eta * 1000) : '—'}</div>
              <div className="text-muted-foreground">Sched. {fmtClock(t.base + s.t * 1000)}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}