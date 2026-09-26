import React from 'react';
import { Button } from '@/components/ui/button';
import { Radio, Square, MapPin, AlertTriangle } from 'lucide-react';
import moment from 'moment';

export default function SharePanel({ busNumber, sharing, lastFix, error, sending, onStart, onStop }) {
  if (!busNumber) {
    return (
      <div className="rounded-2xl border border-white/10 bg-card p-5 text-sm text-muted-foreground">
        Pick your bus above to start sharing your location.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        {sharing ? (
          <Button onClick={onStop} variant="destructive" size="lg" className="rounded-full">
            <Square className="mr-1" /> Stop sharing
          </Button>
        ) : (
          <Button onClick={onStart} size="lg" className="rounded-full">
            <Radio className="mr-1" /> Start sharing location
          </Button>
        )}
        <span className={`text-xs font-semibold uppercase tracking-wider ${sharing ? 'text-primary' : 'text-muted-foreground'}`}>
          {sharing ? (sending ? 'Sending…' : 'Live') : 'Idle'}
        </span>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {lastFix && (
        <div className="rounded-2xl border border-white/10 bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <MapPin className="h-4 w-4 text-primary" /> Last fix
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Latitude</dt>
            <dd className="text-right font-mono">{lastFix.lat.toFixed(5)}</dd>
            <dt className="text-muted-foreground">Longitude</dt>
            <dd className="text-right font-mono">{lastFix.lng.toFixed(5)}</dd>
            <dt className="text-muted-foreground">Heading</dt>
            <dd className="text-right font-mono">{Number.isFinite(lastFix.heading) ? `${Math.round(lastFix.heading)}°` : '—'}</dd>
            <dt className="text-muted-foreground">Accuracy</dt>
            <dd className="text-right font-mono">{lastFix.accuracy ? `±${Math.round(lastFix.accuracy)}m` : '—'}</dd>
            <dt className="text-muted-foreground">Sent</dt>
            <dd className="text-right">{moment(lastFix.time).fromNow()}</dd>
          </dl>
        </div>
      )}
    </div>
  );
}