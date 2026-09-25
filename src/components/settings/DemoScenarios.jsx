import React from 'react';
import { Switch } from '@/components/ui/switch';

const SCENARIOS = [
  ['12', 'Normal, on-time bus'],
  ['7', 'Delayed bus (about 7 min late)'],
  ['15', 'Substituted by Bus 18 · no stop or time changes'],
  ['4', 'Substituted by Bus 31 · changed stop & pickup, significantly delayed'],
  ['22', 'Stale GPS + staff route change'],
  ['9', 'Takes a wrong road · live route recalculated'],
];

export default function DemoScenarios({ demoWeather, onToggleWeather }) {
  return (
    <section className="rounded-3xl border border-primary/30 bg-primary/[0.04] p-5">
      <div className="flex items-center gap-2">
        <span className="rounded-full border border-primary/60 px-2 py-0.5 font-display text-[10px] font-extrabold tracking-[0.16em] text-primary">DEMO DATA</span>
        <h2 className="font-display text-lg font-extrabold">Demo scenarios</h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Simulated buses for demonstration only. Assign a child to any bus below to see its scenario.</p>
      <ul className="mt-4 space-y-2">
        {SCENARIOS.map(([n, d]) => (
          <li key={n} className="flex items-center gap-3 text-sm">
            <span className="grid h-8 w-10 shrink-0 place-items-center rounded-lg bg-white font-display text-sm font-black text-black">{n}</span>
            <span className="text-muted-foreground">{d}</span>
          </li>
        ))}
      </ul>
      <label className="mt-5 flex items-center justify-between gap-4 border-t border-white/5 pt-4 text-sm">
        <span>Show demo weather advisory (snow)</span>
        <Switch checked={!!demoWeather} onCheckedChange={onToggleWeather} />
      </label>
    </section>
  );
}