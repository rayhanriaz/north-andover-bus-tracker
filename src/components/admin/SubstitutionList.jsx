import React from 'react';
import { format, parseISO } from 'date-fns';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';

const d = (s) => (s ? format(parseISO(s), 'MMM d') : '');
const KIND = { one_day: 'One day', multi_day: 'Multi-day', permanent: 'Permanent', emergency: 'Emergency' };

export default function SubstitutionList({ subs, routes, onChange }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const state = (s) => (s.status === 'cancelled' ? 'Cancelled' : s.end_date && s.end_date < today ? 'Ended' : s.start_date > today ? 'Scheduled' : 'Active');
  const act = async (fn) => { await fn(); onChange?.(); };
  if (!subs.length) return <p className="rounded-3xl border border-white/10 bg-card p-6 text-sm text-muted-foreground">No substitutions yet.</p>;
  return (
    <div className="space-y-2.5">
      {subs.map((s) => {
        const st = state(s);
        const stop = routes.find((r) => r.id === s.route_id)?.stops.find((x) => x.id === s.new_stop_id);
        return (
          <div key={s.id} className={`rounded-2xl border p-4 ${st === 'Active' ? 'border-primary/50 bg-primary/5' : 'border-white/10 bg-card'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display text-lg font-black">Bus {s.original_bus_number} → Bus {s.replacement_bus_number}</div>
                <div className="text-xs text-muted-foreground">{KIND[s.kind]} · {d(s.start_date)}{s.end_date && s.end_date !== s.start_date ? ` – ${d(s.end_date)}` : ''}{!s.end_date ? ' · until further notice' : ''}</div>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${st === 'Active' ? 'bg-primary text-white' : 'bg-white/10'}`}>{st.toUpperCase()}</span>
            </div>
            <div className="mt-2 space-y-0.5 text-xs text-muted-foreground">
              <div>Stops: {s.stops_changed ? `Changed → ${stop?.name || 'new stop'}` : 'No changes'} · Pickup: {s.pickup_time_changed ? s.new_pickup_time : 'No changes'}</div>
              {s.from_stop_seq != null && <div>Covers stops {s.from_stop_seq}–{s.to_stop_seq ?? 'end'}</div>}
              {s.message && <div>“{s.message}”</div>}
            </div>
            <div className="mt-3 flex gap-2">
              {s.status !== 'cancelled' && <Button size="sm" variant="secondary" onClick={() => act(() => base44.entities.Substitution.update(s.id, { status: 'cancelled' }))}>Cancel</Button>}
              <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => act(() => base44.entities.Substitution.delete(s.id))}>Delete</Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}