import React from 'react';
import { Loader2, RefreshCw, AlertTriangle } from 'lucide-react';
import { mins } from '@/lib/transit/format';

export default function RerouteLine({ t, className = '' }) {
  const r = t.reroute;
  if (!r) return null;
  const eta = t.etaFor(t.nextStop);
  const map = {
    recalculating: [Loader2, 'Route recalculating…', 'animate-spin'],
    ok: [RefreshCw, `Updated route • ETA ${eta != null ? mins(eta) : '—'} min`, ''],
    failed: [AlertTriangle, 'Unable to calculate updated route', ''],
  };
  const [Icon, text, spin] = map[r.status] || map.recalculating;
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <Icon className={`h-4 w-4 shrink-0 text-primary ${spin}`} />
      <div className="min-w-0">
        <div className="text-sm font-bold">{text}</div>
        <div className="text-xs text-muted-foreground">Bus is off its official route · live projection shown</div>
      </div>
    </div>
  );
}