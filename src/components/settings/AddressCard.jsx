import React, { useState } from 'react';
import { Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { geocodeAddress } from '@/lib/transit/osrm';

export default function AddressCard({ address, onSave }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(address?.text || '');
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    const geo = await geocodeAddress(text.trim());
    setSaving(false);
    setEditing(false);
    onSave({ text: text.trim(), geo });
  };
  return (
    <section className="rounded-3xl border border-white/10 bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-extrabold">Home Address</h2>
        {!editing && <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>Edit</Button>}
      </div>
      {editing ? (
        <div className="mt-3 flex gap-2">
          <Input value={text} onChange={(e) => setText(e.target.value)} className="h-11 rounded-xl" />
          <Button disabled={!text.trim() || saving} onClick={save} className="h-11 rounded-xl">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}</Button>
        </div>
      ) : (
        <p className="mt-1 text-sm text-muted-foreground">{address?.text || 'Not set'}</p>
      )}
      <p className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
        <Lock className="h-3 w-3 text-primary" /> Stored only on this device. Never shown on any map.
      </p>
    </section>
  );
}