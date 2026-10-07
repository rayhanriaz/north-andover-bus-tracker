import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronLeft } from 'lucide-react';
import MobileSelect from '@/components/transit/MobileSelect';
import { busNumbers, suggestStop, uid } from '@/lib/transit/format';
import { amRouteForBus } from '@/lib/transit/routeSelect';

export default function ChildEditor({ open, onOpenChange, initial, routes, geo, onSave }) {
  const [name, setName] = useState('');
  const [bus, setBus] = useState('');
  const [stopId, setStopId] = useState('');
  useEffect(() => {
    if (open) { setName(initial?.name || ''); setBus(initial?.busNumber || ''); setStopId(initial?.stopId || ''); }
  }, [open, initial]);

  const routeOf = (b) => amRouteForBus(routes, b);
  const route = routeOf(bus);
  const suggested = suggestStop(route, geo);
  const changeBus = (b) => { setBus(b); const r = routeOf(b); setStopId((suggestStop(r, geo) || r?.stops[0])?.id || ''); };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[1300] rounded-3xl border-white/10">
        <DialogHeader className="relative">
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="absolute left-0 top-0 -m-2 rounded-full p-2 text-muted-foreground transition hover:bg-white/5"><ChevronLeft className="h-5 w-5" /></button>
          <DialogTitle className="pl-6 text-center font-display text-2xl font-black">{initial ? 'Edit child' : 'Add child'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5"><Label>Child's name</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl" /></div>
          <div className="space-y-1.5">
            <Label>Bus number</Label>
            <MobileSelect value={bus} onValueChange={changeBus} placeholder="Choose bus" triggerClassName="h-12 rounded-xl" options={busNumbers(routes).map((n) => ({ value: n, label: `Bus ${n}` }))} />
          </div>
          {route && (
            <div className="space-y-1.5">
              <Label>Bus stop</Label>
              <MobileSelect value={stopId} onValueChange={setStopId} placeholder="Choose stop" triggerClassName="h-12 rounded-xl" options={route.stops.filter((s) => !s.is_school).map((s) => ({ value: s.id, label: `${s.name}${s.id === suggested?.id ? ' (suggested)' : ''}` }))} />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button disabled={!name.trim() || !route || !stopId} className="h-12 w-full rounded-xl font-bold" onClick={() => onSave({ id: initial?.id || uid(), name: name.trim(), busNumber: bus, stopId })}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}