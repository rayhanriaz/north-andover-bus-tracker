import React from 'react';
import { fmtClock } from '@/lib/transit/format';

export default function TimeGrid({ t }) {
  const active = !t.focusDone && t.status !== 'completed';
  const late = t.delayMin;
  const delayText = t.stale || !active ? '—' : late === 0 ? '0 min' : `${late} min late`;
  const delayCls = t.stale || !active ? '' : late >= 10 ? 'text-red-400' : late >= 3 ? 'text-amber-300' : 'text-emerald-300';
  const cells = [
    ['Scheduled', active && t.focus ? fmtClock(t.base + t.focus.t * 1000) : '—', ''],
    ['Estimated', active ? fmtClock(t.estimated) : '—', ''],
    ['Delay', delayText, delayCls],
  ];
  return (
    <div className="mt-6 grid grid-cols-3 divide-x divide-white/5 rounded-2xl bg-white/[0.03] ring-1 ring-white/5">
      {cells.map(([k, v, c]) => (
        <div key={k} className="px-3 py-3.5 text-center">
          <div className="eyebrow">{k}</div>
          <div className={`mt-1 font-display text-base font-bold tabular-nums ${c}`}>{v}</div>
        </div>
      ))}
    </div>
  );
}