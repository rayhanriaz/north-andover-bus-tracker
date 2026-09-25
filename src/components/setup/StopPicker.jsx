import React, { useState } from 'react';
import { MapPin, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function StopPicker({ kid, route, suggested, confirmed, onChange, onConfirm }) {
  const [choosing, setChoosing] = useState(!suggested);
  const stops = route.stops.filter((s) => !s.is_school);
  const current = stops.find((s) => s.id === kid.stopId);
  return (
    <div className={`rounded-3xl border p-5 transition ${confirmed ? 'border-primary bg-primary/5' : 'border-white/10 bg-card'}`}>
      <div className="flex items-center justify-between">
        <div className="font-display text-lg font-extrabold">{kid.name}</div>
        <div className="text-xs font-semibold text-muted-foreground">Bus {kid.busNumber}</div>
      </div>
      {suggested && !choosing ? (
        <div className="mt-4">
          <div className="eyebrow text-primary">Suggested Stop</div>
          <div className="mt-1 flex items-start gap-2">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-primary" />
            <div className="text-lg font-bold leading-tight">{current?.name}</div>
          </div>
          <p className="mt-1 pl-6 text-xs text-muted-foreground">Based on the address you entered.</p>
        </div>
      ) : (
        <div className="mt-4">
          {!suggested && <p className="mb-2 text-xs text-muted-foreground">We couldn't locate your address. Please choose the stop.</p>}
          <Select value={kid.stopId || ''} onValueChange={onChange}>
            <SelectTrigger className="h-12 rounded-xl border-white/10 bg-background"><SelectValue placeholder="Choose a stop" /></SelectTrigger>
            <SelectContent>
              {stops.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}{s.id === suggested?.id ? ' (suggested)' : ''}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="mt-4 flex gap-2">
        <Button disabled={!kid.stopId} onClick={onConfirm} variant={confirmed ? 'secondary' : 'default'} className="h-11 flex-1 rounded-xl font-bold">
          {confirmed ? <><Check className="h-4 w-4" /> Confirmed</> : 'Confirm Stop'}
        </Button>
        {suggested && !choosing && <Button variant="ghost" className="h-11 rounded-xl" onClick={() => setChoosing(true)}>Change</Button>}
      </div>
    </div>
  );
}