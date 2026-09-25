import React from 'react';
import { Bus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { busNumbers } from '@/lib/transit/format';
import NextButton from './NextButton';

export default function StepBuses({ kids, setKids, routes, onNext }) {
  const nums = busNumbers(routes);
  const setBus = (id, busNumber) => setKids(kids.map((k) => (k.id === id ? { ...k, busNumber, stopId: undefined } : k)));
  const known = (n) => nums.includes(String(n || '').trim());
  return (
    <>
      <div className="space-y-6">
        {kids.map((k) => (
          <div key={k.id}>
            <label className="mb-2 block text-sm font-semibold">What bus does {k.name} normally ride?</label>
            <div className="relative">
              <Bus className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input inputMode="numeric" value={k.busNumber || ''} onChange={(e) => setBus(k.id, e.target.value.trim())} placeholder="Bus number" className="h-14 rounded-2xl border-white/10 bg-card pl-12 font-display text-xl font-bold" />
            </div>
            {k.busNumber && !known(k.busNumber) && <p className="mt-2 text-xs text-primary">We couldn't find Bus {k.busNumber}. Choose one of the buses below.</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {nums.map((n) => (
                <button key={n} onClick={() => setBus(k.id, n)} className={`h-9 min-w-12 rounded-full px-3 font-display text-sm font-bold transition ${String(k.busNumber) === n ? 'bg-white text-black' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Showing demonstration buses. These are simulated and are not actual North Andover buses.</p>
      <NextButton disabled={!kids.every((k) => known(k.busNumber))} onClick={onNext} />
    </>
  );
}