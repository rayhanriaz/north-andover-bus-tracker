import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';

const d = (s) => format(parseISO(s), 'MMMM d');

export default function SubstitutionAlert({ t }) {
  const s = t.sub;
  const changed = s.stops_changed || s.pickup_time_changed;
  const effective = !s.end_date ? `${d(s.start_date)} · until further notice` : s.end_date === s.start_date ? d(s.start_date) : `${d(s.start_date)} – ${d(s.end_date)}`;
  const rows = [
    [s.stops_changed ? 'New stop' : 'Stops', s.stops_changed ? t.childStop.name : 'No changes'],
    [s.pickup_time_changed ? 'New pickup' : 'Pickup time', s.pickup_time_changed ? s.new_pickup_time || 'Updated' : 'No changes'],
    ['Effective', effective],
  ];

  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-3xl border border-primary/70 bg-gradient-to-br from-primary/25 via-primary/10 to-card">
      <div className="flex items-center gap-2 bg-primary px-5 py-2.5 font-display text-xs font-extrabold tracking-[0.16em] text-white">
        <AlertTriangle className="h-4 w-4" /> {changed ? 'TRANSPORTATION UPDATE' : 'BUS SUBSTITUTION'}
        {s.kind === 'emergency' && <span className="ml-auto rounded bg-black/30 px-2 py-0.5">EMERGENCY</span>}
      </div>
      <div className="space-y-4 p-5">
        <p className="text-[15px] leading-snug">
          {t.child.name}'s {changed ? '' : 'normal '}Bus {s.original_bus_number} has been replaced{changed ? ` by Bus ${s.replacement_bus_number}` : ''}.
        </p>
        <div>
          <div className="eyebrow">Today's bus</div>
          <div className="font-display text-5xl font-black tracking-tight">Bus {s.replacement_bus_number}</div>
          {!changed && <p className="mt-1 text-sm text-muted-foreground">Your normal route is being operated by Bus {s.replacement_bus_number}.</p>}
        </div>
        <dl className="grid gap-2 rounded-2xl bg-black/30 p-4 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className={`text-right font-semibold ${v !== 'No changes' && k !== 'Effective' ? 'text-white' : ''}`}>{v}</dd>
            </div>
          ))}
        </dl>
        {s.message && <p className="text-sm text-muted-foreground">“{s.message}”</p>}
        <Button asChild size="lg" className="h-12 w-full rounded-2xl font-display font-bold">
          <Link to="/map">{changed ? 'View Updated Route' : `Track Bus ${s.replacement_bus_number}`} <ChevronRight className="h-4 w-4" /></Link>
        </Button>
      </div>
    </motion.section>
  );
}