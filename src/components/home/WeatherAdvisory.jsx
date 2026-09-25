import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { STATUS } from '@/lib/transit/status';

export default function WeatherAdvisory({ advisories = [], tracks }) {
  if (!advisories.length) return null;
  return (
    <div className="mt-5 space-y-3 rounded-2xl border border-amber-400/25 bg-amber-400/[0.05] p-4">
      {advisories.map((a, i) => (
        <div key={i} className="flex gap-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <div className="text-sm font-bold">{a.title}</div>
            <p className="text-sm text-muted-foreground">{a.body}</p>
          </div>
        </div>
      ))}
      <div className="border-t border-white/5 pt-3">
        <div className="eyebrow mb-2">Current bus status</div>
        {tracks.filter((t) => !t.missing).map((t) => (
          <div key={t.child.id} className="flex items-center justify-between py-0.5 text-sm">
            <span className="font-semibold">Bus {t.busNumber} <span className="font-normal text-muted-foreground">· {t.child.name}</span></span>
            <span className="flex items-center gap-2 text-xs font-bold"><span className={`h-2 w-2 rounded-full ${STATUS[t.status].dot}`} />{STATUS[t.status].label}</span>
          </div>
        ))}
        <p className="mt-2 text-[11px] text-muted-foreground">Bus status comes from bus location data. Weather has not been confirmed as the cause of any delay.</p>
      </div>
    </div>
  );
}