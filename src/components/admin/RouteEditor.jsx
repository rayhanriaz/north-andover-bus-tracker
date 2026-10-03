import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { buildRouteGeometry, geocodeAddress, scaleTimeline, snapRoadToPath, expectedTotalSec } from '@/lib/transit/osrm';
import { uid } from '@/lib/transit/format';
import Field from './Field';
import StopRow from './StopRow';

const shape = (stops) => JSON.stringify(stops.map((s) => [s.id, s.lat, s.lng]));

export default function RouteEditor({ route, onSaved, onDelete }) {
  const [f, setF] = useState(route);
  const [addr, setAddr] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { setF(route); setError(''); }, [route]);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const stops = f.stops || [];
  const setStops = (s) => set('stops', s);
  const move = (i, d) => { const s = [...stops]; [s[i], s[i + d]] = [s[i + d], s[i]]; setStops(s); };

  const addStop = async () => {
    setBusy('add'); setError('');
    const text = addr.trim();
    let geo = null;
    const hasNumber = /^\s*\d+\b/.test(text);
    const path = f.path?.length ? f.path : route.path;
    if (!hasNumber && !/\s(&| and )\s/i.test(text) && path?.length) {
      geo = await snapRoadToPath(text, path).catch(() => null);
    }
    if (!geo) geo = await geocodeAddress(text);
    setBusy('');
    if (!geo) return setError("Couldn't find that address in North Andover.");
    const s = [...stops];
    s.splice(Math.max(0, s.length - 1), 0, { id: uid(), name: text, lat: geo.lat, lng: geo.lng });
    setStops(s); setAddr('');
  };

  const save = async () => {
    setBusy('save'); setError('');
    let geom = {};
    if (shape(stops) !== shape(route.stops || []) || !route.path?.length) {
      if (stops.length < 2) { setBusy(''); return setError('A route needs at least two stops.'); }
      geom = await buildRouteGeometry(stops).catch((e) => ({ err: e.message }));
      if (geom.err) { setBusy(''); return setError(geom.err); }
    }
    const expectedSec = expectedTotalSec(f.start_time, f.end_time);
    if (expectedSec > 0) {
      const base = geom.path ? geom : (route.path?.length ? { path: route.path, stops: route.stops, total_sec: route.total_sec } : null);
      if (base?.path?.length) geom = scaleTimeline(base, expectedSec);
    }
    await base44.entities.Route.update(route.id, {
      name: f.name, home_bus_number: f.home_bus_number, shift: f.shift || 'am', start_time: f.start_time, end_time: f.end_time || undefined, change_notice: f.change_notice || '', change_effective_date: f.change_effective_date || undefined,
      stops: geom.stops || stops, ...(geom.path ? { path: geom.path, total_sec: geom.total_sec } : {}),
    });
    setBusy('');
    onSaved();
  };

  return (
    <section className="space-y-5 rounded-3xl border border-white/10 bg-card p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Route name" className="sm:col-span-3"><Input value={f.name} onChange={(e) => set('name', e.target.value)} className="h-11 rounded-xl" /></Field>
        <Field label="Assigned bus"><Input value={f.home_bus_number} onChange={(e) => set('home_bus_number', e.target.value)} className="h-11 rounded-xl" /></Field>
        <Field label="Run (AM/PM)"><Select value={f.shift || 'am'} onValueChange={(v) => set('shift', v)}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="am">AM (morning)</SelectItem><SelectItem value="pm">PM (afternoon)</SelectItem></SelectContent></Select></Field>
        <Field label="Start time (live data)"><Input type="time" value={f.start_time || ''} onChange={(e) => set('start_time', e.target.value)} className="h-11 rounded-xl" /></Field>
        <Field label="Expected end time"><Input type="time" value={f.end_time || ''} onChange={(e) => set('end_time', e.target.value)} className="h-11 rounded-xl" /></Field>
        <Field label="Change effective"><Input type="date" value={f.change_effective_date || ''} onChange={(e) => set('change_effective_date', e.target.value)} className="h-11 rounded-xl" /></Field>
        <Field label="Route change notice to parents (leave empty if none)" className="sm:col-span-3"><Textarea rows={2} value={f.change_notice || ''} onChange={(e) => set('change_notice', e.target.value)} className="rounded-xl" /></Field>
      </div>
      <div>
        <div className="eyebrow mb-2">Stops · order and scheduled offset</div>
        <div className="space-y-1.5">
          {stops.map((s, i) => (
            <StopRow key={s.id} stop={s} index={i} count={stops.length} startTime={f.start_time} onChange={(n) => setStops(stops.map((x) => (x.id === s.id ? n : x)))} onMove={(d) => move(i, d)} onRemove={() => setStops(stops.filter((x) => x.id !== s.id))} />
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Input value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Add stop by address or intersection, e.g. 50 Main Street or Bonny Ln" className="h-10 rounded-xl" />
          <Button variant="secondary" disabled={!addr.trim() || !!busy} onClick={addStop} className="h-10 rounded-xl">{busy === 'add' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add</Button>
        </div>
      </div>
      {error && <p className="text-sm text-primary">{error}</p>}
      <Button disabled={!!busy} onClick={save} className="h-12 w-full rounded-2xl font-bold">{busy === 'save' && <Loader2 className="h-4 w-4 animate-spin" />} Save route</Button>
      {onDelete && (
        <Button variant="ghost" onClick={() => { if (window.confirm(`Delete "${route.name}"? This can't be undone.`)) onDelete(route); }} className="h-10 w-full rounded-2xl text-muted-foreground hover:text-primary">
          <Trash2 className="h-4 w-4" /> Delete route
        </Button>
      )}
      <p className="text-center text-[11px] text-muted-foreground">When stops are added, removed or reordered, the official road geometry and scheduled times are rebuilt from real road data.</p>
    </section>
  );
}