import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, Loader2, Bus } from 'lucide-react';

export default function DriverCodeGate({ onUnlocked }) {
  const [prefix, setPrefix] = useState('');
  const [num, setNum] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const code = `${prefix.trim().toUpperCase()}-${num.trim()}`;
      await base44.functions.invoke('verifyDriverCode', { code });
      sessionStorage.setItem('driver_code_ok', '1');
      onUnlocked();
    } catch (err) {
      setError(err?.response?.data?.error || 'Invalid driver code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-10">
      <header className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Bus className="h-5 w-5" /></div>
        <div>
          <h1 className="font-display text-2xl font-black leading-tight">Driver Console</h1>
          <p className="text-xs text-muted-foreground">Enter today's driver code to continue</p>
        </div>
      </header>

      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-white/10 bg-card p-5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input autoFocus value={prefix} onChange={(e) => setPrefix(e.target.value.toUpperCase())} placeholder="NAPS" maxLength={6} className="pl-9 h-12 font-mono tracking-widest" />
          </div>
          <span className="text-2xl font-black text-muted-foreground">–</span>
          <Input value={num} onChange={(e) => setNum(e.target.value.replace(/\D/g, ''))} placeholder="13073" maxLength={6} inputMode="numeric" className="h-12 flex-1 font-mono tracking-widest" />
        </div>
        {error && <p className="text-sm text-primary">{error}</p>}
        <Button type="submit" className="h-12 w-full font-medium" disabled={loading || !prefix.trim() || !num.trim()}>
          {loading ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Checking…</>) : 'Unlock console'}
        </Button>
      </form>
      <p className="text-center text-xs text-muted-foreground">Get this code from your school's transportation office.</p>
    </div>
  );
}