import React, { useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import NextButton from './NextButton';

export default function StepNotifications({ enabled, setEnabled, onNext }) {
  const [requesting, setRequesting] = useState(false);

  const toggle = async (val) => {
    setEnabled(val);
    if (val && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      setRequesting(true);
      try { await Notification.requestPermission(); } finally { setRequesting(false); }
    }
  };

  return (
    <>
      <div className="space-y-3">
        <button type="button" onClick={() => toggle(!enabled)} className={`flex w-full items-center gap-4 rounded-3xl border p-5 text-left transition ${enabled ? 'border-primary bg-primary/10' : 'border-white/10 bg-card'}`}>
          <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${enabled ? 'bg-primary text-white' : 'bg-white/10 text-muted-foreground'}`}>
            {enabled ? <Bell className="h-6 w-6" /> : <BellOff className="h-6 w-6" />}
          </div>
          <div className="flex-1">
            <div className="font-display text-lg font-bold">{enabled ? 'Notifications on' : 'Enable notifications'}</div>
            <p className="mt-0.5 text-sm text-muted-foreground">Weather advisories, bus substitutions, route changes, and a heads-up when the bus is 2 minutes from your stop.</p>
          </div>
          <div className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition ${enabled ? 'bg-primary' : 'bg-white/15'}`}>
            <div className={`h-5 w-5 rounded-full bg-white transition-transform ${enabled ? 'translate-x-5' : 'translate-x-0'}`} />
          </div>
        </button>
        <p className="text-xs text-muted-foreground">Notifications appear on this device only. You can change this anytime in Settings.</p>
      </div>
      <NextButton onClick={onNext} disabled={requesting}>{requesting ? 'Asking permission…' : 'Continue'}</NextButton>
    </>
  );
}