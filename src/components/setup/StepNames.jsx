import React from 'react';
import { Plus, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { uid } from '@/lib/transit/format';
import NextButton from './NextButton';

export default function StepNames({ kids, setKids, onNext }) {
  const setName = (id, name) => setKids(kids.map((k) => (k.id === id ? { ...k, name } : k)));
  const valid = kids.every((k) => k.name.trim());
  return (
    <>
      <div className="space-y-3">
        {kids.map((k, i) => (
          <div key={k.id}>
            <label className="eyebrow mb-1.5 block">Child {i + 1}</label>
            <div className="flex gap-2">
              <Input autoFocus={i === kids.length - 1} value={k.name} onChange={(e) => setName(k.id, e.target.value)} placeholder="First name" className="h-14 rounded-2xl border-white/10 bg-card text-lg" />
              {kids.length > 1 && (
                <button onClick={() => setKids(kids.filter((x) => x.id !== k.id))} className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/5 hover:bg-white/10" aria-label="Remove child">
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        ))}
        <button onClick={() => setKids([...kids, { id: uid(), name: '' }])} className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 text-sm font-semibold text-muted-foreground transition hover:border-primary hover:text-white">
          <Plus className="h-4 w-4" /> Add Another Child
        </button>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">No account, email or phone number needed. Names are only used to personalize messages on this device.</p>
      <NextButton disabled={!valid} onClick={onNext} />
    </>
  );
}