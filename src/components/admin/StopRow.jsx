import React from 'react';
import { ArrowUp, ArrowDown, X, School } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';

// Expected clock time for this stop: route start_time + the stop's scheduled offset.
function reachTime(startTime, t) {
  if (!startTime || t == null) return null;
  const [h, m] = startTime.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  d.setSeconds(d.getSeconds() + t);
  return format(d, 'h:mm a');
}

export default function StopRow({ stop, index, count, startTime, onChange, onMove, onRemove }) {
  const reach = reachTime(startTime, stop.t);
  return (
    <div className="flex items-center gap-2 rounded-xl bg-white/[0.03] p-2">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-[11px] font-bold text-black">
        {stop.is_school ? <School className="h-3.5 w-3.5" /> : index + 1}
      </span>
      <Input value={stop.name} onChange={(e) => onChange({ ...stop, name: e.target.value })} className="h-9 flex-1 rounded-lg" />
      <span className="w-20 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
        {stop.t != null ? (
          <>
            <div>+{Math.round(stop.t / 60)} min</div>
            {reach && <div className="text-[10px] text-white/70">{reach}</div>}
          </>
        ) : 'new'}
      </span>
      {!stop.is_school && (
        <>
          <button disabled={index === 0} onClick={() => onMove(-1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/10 disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
          <button disabled={index >= count - 2} onClick={() => onMove(1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/10 disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
          <button onClick={onRemove} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/10" aria-label="Remove"><X className="h-4 w-4" /></button>
        </>
      )}
    </div>
  );
}