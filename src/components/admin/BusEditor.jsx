import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Field from './Field';
import { routesForBus } from '@/lib/transit/routeSelect';

const EMPTY = { bus_number: '', active: true, is_demo: true, data_source: 'demo', sim_scenario: 'normal', sim_delay_min: 0, notes: '' };

function Pick({ value, onChange, options }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export default function BusEditor({ bus, open, onOpenChange, routes, onSaved }) {
  const [f, setF] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) setF(bus ? { ...EMPTY, ...bus } : EMPTY); }, [open, bus]);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const save = async () => {
    setSaving(true);
    const payload = { bus_number: f.bus_number.trim(), active: f.active, is_demo: f.data_source === 'demo', data_source: f.data_source, sim_scenario: f.sim_scenario, sim_delay_min: Number(f.sim_delay_min) || 0, notes: f.notes };
    if (bus) await base44.entities.Bus.update(bus.id, payload);
    else await base44.entities.Bus.create(payload);
    setSaving(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[1300] max-h-[90vh] overflow-y-auto rounded-3xl border-white/10">
        <DialogHeader><DialogTitle className="font-display text-2xl font-black">{bus ? `Bus ${bus.bus_number}` : 'Add bus'}</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Bus number"><Input value={f.bus_number} onChange={(e) => set('bus_number', e.target.value)} className="h-11 rounded-xl" /></Field>
          <Field label="Status"><label className="flex h-11 items-center justify-between rounded-xl bg-white/5 px-3 text-sm">{f.active ? 'Active' : 'Inactive'}<Switch checked={f.active} onCheckedChange={(v) => set('active', v)} /></label></Field>
          <Field label="Routes (assigned on Routes page)" className="sm:col-span-2"><div className="flex min-h-11 items-center rounded-xl bg-white/5 px-3 text-xs text-muted-foreground">{routesForBus(routes, f.bus_number).length ? routesForBus(routes, f.bus_number).map((r) => `${(r.shift || 'am').toUpperCase()}: ${r.name}`).join('  ·  ') : 'Not assigned to any route yet'}</div></Field>
          <Field label="GPS connection"><Pick value={f.data_source} onChange={(v) => set('data_source', v)} options={[['demo', 'Simulated (demo)'], ['live', 'Live GPS tracker']]} /></Field>
          {f.data_source === 'demo' ? (
            <Field label="Demo scenario"><Pick value={f.sim_scenario} onChange={(v) => set('sim_scenario', v)} options={[['normal', 'Normal'], ['delayed', 'Delayed'], ['stale_gps', 'Stale GPS'], ['deviation', 'Wrong road']]} /></Field>
          ) : (
            <Field label="Last GPS fix"><div className="flex h-11 items-center rounded-xl bg-white/5 px-3 text-xs">{bus?.gps_timestamp ? `${bus.gps_lat?.toFixed(5)}, ${bus.gps_lng?.toFixed(5)}` : 'No data received yet'}</div></Field>
          )}
          {f.data_source === 'demo' && f.sim_scenario === 'delayed' && <Field label="Demo delay (min)"><Input type="number" value={f.sim_delay_min} onChange={(e) => set('sim_delay_min', e.target.value)} className="h-11 rounded-xl" /></Field>}
          <Field label="Notes" className="sm:col-span-2"><Input value={f.notes || ''} onChange={(e) => set('notes', e.target.value)} className="h-11 rounded-xl" /></Field>
        </div>
        <Button disabled={!f.bus_number.trim() || saving} onClick={save} className="mt-2 h-12 w-full rounded-xl font-bold">{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save</Button>
      </DialogContent>
    </Dialog>
  );
}