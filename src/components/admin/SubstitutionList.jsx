import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';

const d = (s) => (s ? format(parseISO(s), 'MMM d') : '');
const KIND = { one_day: 'One day', multi_day: 'Multi-day', permanent: 'Permanent', emergency: 'Emergency' };
const SHIFT = { am: 'AM', pm: 'PM', both: 'AM & PM' };

export default function SubstitutionList({ subs, routes, onChange }) {
  const qc = useQueryClient();
  const today = format(new Date(), 'yyyy-MM-dd');
  const state = (s) => (s.status === 'cancelled' ? 'Cancelled' : s.end_date && s.end_date < today ? 'Ended' : s.start_date > today ? 'Scheduled' : 'Active');
  // Optimistic: mirror the change into the shared 'subs' query cache immediately, roll back on failure
  const act = async (fn, optimistic) => {
    const key = ['subs'];
    const prev = qc.getQueryData(key);
    if (optimistic) qc.setQueryData(key, (old) => optimistic(old || []));
    try {
      await fn();
    } catch (e) {
      qc.setQueryData(key, prev);
      throw e;
    }
    onChange?.();
  };
  if (!subs.length) return <p className="rounded-3xl border border-white/10 bg-card p-6 text-sm text-muted-foreground">No substitutions yet.</p>;
  return (
    <div className="space-y-2.5">
      {subs.map((s) => {
        const st = state(s);
        return (
          <div key={s.id} className={`rounded-2xl border p-4 ${st === 'Active' ? 'border-primary/50 bg-primary/5' : 'border-white/10 bg-card'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display text-lg font-black">Bus {s.original_bus_number} → Bus {s.replacement_bus_number}</div>
                <div className="text-xs text-muted-foreground">{KIND[s.kind]} · {SHIFT[s.shift] || 'AM'} · {d(s.start_date)}{s.end_date && s.end_date !== s.start_date ? ` – ${d(s.end_date)}` : ''}{!s.end_date ? ' · until further notice' : ''}</div>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${st === 'Active' ? 'bg-primary text-white' : 'bg-white/10'}`}>{st.toUpperCase()}</span>
            </div>
            {s.message && <div className="mt-2 text-xs text-muted-foreground">“{s.message}”</div>}
            <div className="mt-3 flex gap-2">
              {s.status !== 'cancelled' && <Button size="sm" variant="secondary" onClick={() => act(() => base44.entities.Substitution.update(s.id, { status: 'cancelled' }), (old) => old.map((x) => (x.id === s.id ? { ...x, status: 'cancelled' } : x)))}>Cancel</Button>}
              <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => act(() => base44.entities.Substitution.delete(s.id), (old) => old.filter((x) => x.id !== s.id))}>Delete</Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}