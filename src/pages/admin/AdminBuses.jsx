import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import useTransitData from '@/hooks/useTransitData';
import PageLoader from '@/components/transit/PageLoader';
import BusEditor from '@/components/admin/BusEditor';

export default function AdminBuses() {
  const data = useTransitData();
  const qc = useQueryClient();
  const [edit, setEdit] = useState(null); // bus | 'new' | null
  if (!data.ready) return <PageLoader />;
  const buses = [...data.buses].sort((a, b) => Number(a.bus_number) - Number(b.bus_number));
  const routeLines = (b) => {
    const rs = data.routes.filter((r) => String(r.home_bus_number) === String(b.bus_number));
    if (!rs.length) return 'Not assigned';
    return rs.map((r) => `${(r.shift || 'am').toUpperCase()}: ${r.name}`).join('  ·  ');
  };
  const refresh = () => { qc.invalidateQueries({ queryKey: ['buses'] }); setEdit(null); };
  const remove = async (b) => { await base44.entities.Bus.delete(b.id); qc.invalidateQueries({ queryKey: ['buses'] }); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-black">Buses</h1>
        <Button onClick={() => setEdit('new')} className="rounded-xl"><Plus className="h-4 w-4" /> Add bus</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {buses.map((b) => (
          <div key={b.id} className="rounded-2xl border border-white/10 bg-card p-4">
            <div className="flex items-start justify-between">
              <div className="font-display text-2xl font-black">Bus {b.bus_number}</div>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${b.active !== false ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-muted-foreground'}`}>{b.active !== false ? 'ACTIVE' : 'INACTIVE'}</span>
            </div>
            <div className="mt-2 space-y-0.5 text-xs text-muted-foreground">
              <div>Routes: <span className="text-white">{routeLines(b)}</span></div>
              <div>GPS: <span className="text-white">{b.data_source === 'live' ? 'Live tracker' : `Simulated · ${b.sim_scenario || 'normal'}`}</span></div>
              {b.notes && <div>{b.notes}</div>}
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => setEdit(b)}>Edit</Button>
              <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => remove(b)} aria-label="Delete"><Trash2 className="h-4 w-4 text-muted-foreground" /></Button>
            </div>
          </div>
        ))}
      </div>
      <BusEditor open={!!edit} onOpenChange={(o) => !o && setEdit(null)} bus={edit === 'new' ? null : edit} routes={data.routes} onSaved={refresh} />
    </div>
  );
}