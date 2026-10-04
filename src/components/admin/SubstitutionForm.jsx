import React, { useState } from 'react';
import { format } from 'date-fns';
import { Loader2, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { busNumbers } from '@/lib/transit/format';
import { routesForBus } from '@/lib/transit/routeSelect';
import Field from './Field';

const today = () => format(new Date(), 'yyyy-MM-dd');
const init = () => ({ original_bus_number: '', replacement_bus_number: '', shift: 'am', kind: 'one_day', start_date: today(), end_date: today(), message: '' });
const KINDS = [['one_day', 'One day'], ['multi_day', 'Multi-day'], ['permanent', 'Permanent'], ['emergency', 'Emergency (today)']];
const SHIFTS = [['am', 'AM'], ['pm', 'PM'], ['both', 'Both AM & PM']];

function Pick({ value, onChange, options, placeholder }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={String(v)}>{l}</SelectItem>)}</SelectContent>
    </Select>
  );
}

// Resolve the route a substitution covers based on the chosen shift.
const routeForShift = (routes, busNumber, shift) => {
  const rs = routesForBus(routes, busNumber);
  if (shift === 'pm') return rs.find((r) => r.shift === 'pm');
  return rs.find((r) => (r.shift || 'am') === 'am') || rs[0];
};

export default function SubstitutionForm({ buses, routes, onPublished }) {
  const [f, setF] = useState(init);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const route = routeForShift(routes, f.original_bus_number, f.shift);
  const valid = f.original_bus_number && f.replacement_bus_number.trim() && route && f.start_date;

  const publish = async () => {
    setSaving(true);
    const end = f.kind === 'permanent' ? undefined : f.kind === 'multi_day' ? f.end_date : f.start_date;
    const replacement = f.replacement_bus_number.trim();
    await base44.entities.Substitution.create({
      original_bus_number: f.original_bus_number, replacement_bus_number: replacement,
      route_id: route.id, shift: f.shift, kind: f.kind,
      start_date: f.start_date, end_date: end, message: f.message || undefined, status: 'published',
    });
    const existing = buses.find((b) => String(b.bus_number) === String(replacement));
    if (existing) {
      await base44.entities.Bus.update(existing.id, { current_route_id: route.id, active: true });
    } else {
      await base44.entities.Bus.create({ bus_number: replacement, active: true, is_demo: false, data_source: 'live', current_route_id: route.id });
    }
    setSaving(false);
    setF(init());
    onPublished?.();
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-extrabold">New substitution</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Normal bus"><Pick value={f.original_bus_number} onChange={(v) => set('original_bus_number', v)} options={busNumbers(routes).map((n) => [n, `Bus ${n}`])} placeholder="Select bus" /></Field>
        <Field label="Replacement bus"><Input value={f.replacement_bus_number} onChange={(e) => set('replacement_bus_number', e.target.value)} placeholder="Bus number" className="h-11 rounded-xl" /></Field>
        <Field label="Shift"><Pick value={f.shift} onChange={(v) => set('shift', v)} options={SHIFTS} /></Field>
        <Field label="Type"><Pick value={f.kind} onChange={(v) => set('kind', v)} options={KINDS} /></Field>
        <Field label={f.kind === 'multi_day' ? 'Start date' : 'Date'}><Input type="date" value={f.start_date} onChange={(e) => set('start_date', e.target.value)} className="h-11 rounded-xl" /></Field>
        {f.kind === 'multi_day' && <Field label="End date"><Input type="date" value={f.end_date} onChange={(e) => set('end_date', e.target.value)} className="h-11 rounded-xl" /></Field>}
      </div>
      <Field label="Message to parents (optional)" className="mt-4"><Textarea value={f.message} onChange={(e) => set('message', e.target.value)} rows={2} className="rounded-xl" /></Field>
      <Button disabled={!valid || saving} onClick={publish} className="mt-5 h-12 w-full rounded-2xl font-display font-bold">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Publish Substitution
      </Button>
      {route && f.replacement_bus_number.trim() && <p className="mt-2 text-center text-xs text-muted-foreground">Bus {f.replacement_bus_number.trim()} will operate the {route.name}. Families see the change immediately.</p>}
    </section>
  );
}