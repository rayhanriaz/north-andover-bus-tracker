import React, { useState } from 'react';
import { format } from 'date-fns';
import { Loader2, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { busNumbers } from '@/lib/transit/format';
import { amRouteForBus } from '@/lib/transit/routeSelect';
import Field from './Field';

const today = () => format(new Date(), 'yyyy-MM-dd');
const init = () => ({ original_bus_number: '', replacement_bus_number: '', kind: 'one_day', start_date: today(), end_date: today(), stops_changed: false, new_stop_id: '', pickup_time_changed: false, new_pickup_time: '', partial: false, from_stop_seq: '', to_stop_seq: '', message: '' });
const KINDS = [['one_day', 'One day'], ['multi_day', 'Multi-day'], ['permanent', 'Permanent'], ['emergency', 'Emergency (today)']];

function Pick({ value, onChange, options, placeholder }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={String(v)}>{l}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export default function SubstitutionForm({ buses, routes, onPublished }) {
  const [f, setF] = useState(init);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const route = amRouteForBus(routes, f.original_bus_number);
  const stops = (route?.stops || []).filter((s) => !s.is_school).map((s) => [s.id, s.name]);
  const seqs = (route?.stops || []).filter((s) => !s.is_school).map((s) => [s.seq, `${s.seq}. ${s.name}`]);
  const replacement = buses.find((b) => b.bus_number === f.replacement_bus_number);
  const valid = route && replacement && f.start_date && (!f.stops_changed || f.new_stop_id);

  const publish = async () => {
    setSaving(true);
    const end = f.kind === 'permanent' ? undefined : f.kind === 'multi_day' ? f.end_date : f.start_date;
    await base44.entities.Substitution.create({
      original_bus_number: f.original_bus_number, replacement_bus_number: f.replacement_bus_number, route_id: route.id, kind: f.kind,
      start_date: f.start_date, end_date: end, stops_changed: f.stops_changed, new_stop_id: f.stops_changed ? f.new_stop_id : undefined,
      pickup_time_changed: f.pickup_time_changed, new_pickup_time: f.pickup_time_changed ? f.new_pickup_time : undefined,
      from_stop_seq: f.partial && f.from_stop_seq ? Number(f.from_stop_seq) : undefined, to_stop_seq: f.partial && f.to_stop_seq ? Number(f.to_stop_seq) : undefined,
      message: f.message || undefined, status: 'published',
    });
    await base44.entities.Bus.update(replacement.id, { current_route_id: route.id, active: true });
    setSaving(false);
    setF(init());
    onPublished?.();
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-extrabold">New substitution</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Normal bus"><Pick value={f.original_bus_number} onChange={(v) => set('original_bus_number', v)} options={busNumbers(routes).map((n) => [n, `Bus ${n}`])} placeholder="Select bus" /></Field>
        <Field label="Replacement bus"><Pick value={f.replacement_bus_number} onChange={(v) => set('replacement_bus_number', v)} options={buses.filter((b) => b.bus_number !== f.original_bus_number).map((b) => [b.bus_number, `Bus ${b.bus_number}`])} placeholder="Select bus" /></Field>
        <Field label="Type"><Pick value={f.kind} onChange={(v) => set('kind', v)} options={KINDS} /></Field>
        <Field label="Route"><div className="flex h-11 items-center rounded-xl bg-white/5 px-3 text-sm">{route?.name || '—'}</div></Field>
        <Field label={f.kind === 'multi_day' ? 'Start date' : 'Date'}><Input type="date" value={f.start_date} onChange={(e) => set('start_date', e.target.value)} className="h-11 rounded-xl" /></Field>
        {f.kind === 'multi_day' && <Field label="End date"><Input type="date" value={f.end_date} onChange={(e) => set('end_date', e.target.value)} className="h-11 rounded-xl" /></Field>}
      </div>
      <div className="mt-5 space-y-4 rounded-2xl bg-white/[0.03] p-4">
        <label className="flex items-center justify-between text-sm font-semibold">Stops changed <Switch checked={f.stops_changed} onCheckedChange={(v) => set('stops_changed', v)} /></label>
        {f.stops_changed && <Field label="New stop for affected students"><Pick value={f.new_stop_id} onChange={(v) => set('new_stop_id', v)} options={stops} placeholder="Select stop" /></Field>}
        <label className="flex items-center justify-between text-sm font-semibold">Pickup time changed <Switch checked={f.pickup_time_changed} onCheckedChange={(v) => set('pickup_time_changed', v)} /></label>
        {f.pickup_time_changed && <Field label="New pickup time"><Input value={f.new_pickup_time} onChange={(e) => set('new_pickup_time', e.target.value)} placeholder="e.g. 7:48 AM" className="h-11 rounded-xl" /></Field>}
        <label className="flex items-center justify-between text-sm font-semibold">Covers only part of the route <Switch checked={f.partial} onCheckedChange={(v) => set('partial', v)} /></label>
        {f.partial && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="From stop"><Pick value={String(f.from_stop_seq)} onChange={(v) => set('from_stop_seq', v)} options={seqs} placeholder="First stop" /></Field>
            <Field label="To stop"><Pick value={String(f.to_stop_seq)} onChange={(v) => set('to_stop_seq', v)} options={seqs} placeholder="Last stop" /></Field>
          </div>
        )}
      </div>
      <Field label="Message to parents (optional)" className="mt-4"><Textarea value={f.message} onChange={(e) => set('message', e.target.value)} rows={2} className="rounded-xl" /></Field>
      <Button disabled={!valid || saving} onClick={publish} className="mt-5 h-12 w-full rounded-2xl font-display font-bold">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Publish Substitution
      </Button>
      {replacement && route && <p className="mt-2 text-center text-xs text-muted-foreground">Bus {replacement.bus_number} will be assigned to operate the {route.name}. Families see the change immediately.</p>}
    </section>
  );
}