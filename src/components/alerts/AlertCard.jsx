import React from 'react';
import { AlertTriangle, Route, WifiOff, Clock, MapPin, CheckCircle2, Navigation, CloudSnow, Megaphone, Bell } from 'lucide-react';

const ICONS = { substitution: AlertTriangle, route_change: Route, gps: WifiOff, delay: Clock, approaching: MapPin, arrived: CheckCircle2, reroute: Navigation, weather: CloudSnow, announcement: Megaphone, nearby: Bell };
const TONE = {
  high: 'border-primary/60 bg-primary/10',
  medium: 'border-amber-400/25 bg-amber-400/[0.04]',
  info: 'border-white/10 bg-card',
};
const ICON_TONE = { high: 'bg-primary text-white', medium: 'bg-amber-400/15 text-amber-300', info: 'bg-white/10 text-white' };

export default function AlertCard({ alert }) {
  const Icon = ICONS[alert.type] || AlertTriangle;
  return (
    <div className={`flex gap-4 rounded-2xl border p-4 ${TONE[alert.severity]}`}>
      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${ICON_TONE[alert.severity]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-sm font-extrabold">{alert.title}</span>
          {alert.child && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold">{alert.child.child.name} · Bus {alert.child.busNumber}</span>}
          {alert.demo && <span className="rounded-full border border-primary/50 px-2 py-0.5 text-[10px] font-bold text-primary">DEMO</span>}
        </div>
        <p className="mt-1 text-sm leading-snug text-muted-foreground">{alert.body}</p>
      </div>
    </div>
  );
}