import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import useTransitData from '@/hooks/useTransitData';
import PageLoader from '@/components/transit/PageLoader';
import RouteEditor from '@/components/admin/RouteEditor';
import { SCHOOL } from '@/components/transit/mapIcons';

export default function AdminRoutes() {
  const data = useTransitData();
  const qc = useQueryClient();
  const [selId, setSelId] = useState(null);
  if (!data.ready) return <PageLoader />;
  const routes = [...data.routes].sort((a, b) => Number(a.home_bus_number) - Number(b.home_bus_number));
  const sel = routes.find((r) => r.id === selId) || routes[0];

  const create = async () => {
    const r = await base44.entities.Route.create({
      name: 'New Route', home_bus_number: '', shift: 'am', is_demo: false, start_time: '07:15',
      stops: [{ id: `school-${Date.now()}`, name: 'North Andover High School', lat: SCHOOL[0], lng: SCHOOL[1], seq: 1, t: 0, is_school: true }],
      path: [], total_sec: 0,
    });
    await qc.invalidateQueries({ queryKey: ['routes'] });
    setSelId(r.id);
  };

  const remove = async (route) => {
    await base44.entities.Route.delete(route.id);
    await qc.invalidateQueries({ queryKey: ['routes'] });
    setSelId(null);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-black">Routes</h1>
          <Button size="sm" variant="secondary" onClick={create}><Plus className="h-4 w-4" /> New</Button>
        </div>
        {routes.map((r) => (
          <button key={r.id} onClick={() => setSelId(r.id)} className={`w-full rounded-2xl border p-3.5 text-left transition ${sel?.id === r.id ? 'border-primary bg-primary/5' : 'border-white/10 bg-card hover:border-white/25'}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold">{r.name}</div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${(r.shift || 'am') === 'am' ? 'bg-amber-400/15 text-amber-300' : 'bg-sky-400/15 text-sky-300'}`}>{(r.shift || 'am').toUpperCase()}</span>
            </div>
            <div className="text-xs text-muted-foreground">Bus {r.home_bus_number || '—'} · {(r.stops || []).length} stops · {Math.round((r.total_sec || 0) / 60)} min{r.change_notice ? ' · changed' : ''}</div>
          </button>
        ))}
      </div>
      {sel && <RouteEditor route={sel} onSaved={() => qc.invalidateQueries({ queryKey: ['routes'] })} onDelete={remove} />}
    </div>
  );
}