import React, { useState } from 'react';
import { Lock, Home } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { geocodeAddress } from '@/lib/transit/osrm';
import NextButton from './NextButton';

export default function StepAddress({ address, setAddress, setGeo, onNext }) {
  const [loading, setLoading] = useState(false);
  const next = async () => {
    setLoading(true);
    setGeo(await geocodeAddress(address.trim()));
    setLoading(false);
    onNext();
  };
  return (
    <>
      <div className="relative">
        <Home className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input autoFocus value={address} onChange={(e) => setAddress(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && address.trim() && next()} placeholder="e.g. 120 Main Street" className="h-14 rounded-2xl border-white/10 bg-card pl-12 text-lg" />
      </div>
      <div className="mt-5 flex gap-3 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/5">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your address stays on this device. It's looked up once to suggest the closest stop and is never shown on any map or shared with other families.
        </p>
      </div>
      <NextButton disabled={!address.trim()} loading={loading} onClick={next} />
    </>
  );
}