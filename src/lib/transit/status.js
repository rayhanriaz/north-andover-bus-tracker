import { mins } from './format';

export const STATUS = {
  on_time: { label: 'ON TIME', dot: 'bg-emerald-400', cls: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/30' },
  delayed: { label: 'DELAYED', dot: 'bg-amber-400', cls: 'bg-amber-400/10 text-amber-300 ring-amber-400/30' },
  significant: { label: 'SIGNIFICANTLY DELAYED', dot: 'bg-red-500', cls: 'bg-red-500/15 text-red-400 ring-red-500/40' },
  unavailable: { label: 'LOCATION UNAVAILABLE', dot: 'bg-zinc-400', cls: 'bg-zinc-500/15 text-zinc-300 ring-zinc-500/30' },
  no_service: { label: 'NO SERVICE', dot: 'bg-zinc-500', cls: 'bg-zinc-500/15 text-zinc-300 ring-zinc-500/30' },
  completed: { label: 'ROUTE COMPLETE', dot: 'bg-zinc-400', cls: 'bg-zinc-500/15 text-zinc-300 ring-zinc-500/30' },
  substitute: { label: 'SUBSTITUTE BUS', dot: 'bg-white', cls: 'bg-primary text-white ring-primary' },
  route_changed: { label: 'ROUTE CHANGED', dot: 'bg-primary', cls: 'bg-white/5 text-white ring-white/20' },
};

const isAfternoon = () => new Date().getHours() >= 12;
const plural = (m) => `${m} minute${m === 1 ? '' : 's'}`;

export function headline(t) {
  const n = t.child.name;
  if (t.status === 'no_service') return 'There is no bus service today.';
  if (t.status === 'unavailable') return `${n}'s bus location is temporarily unavailable.`;
  if (t.status === 'completed') return `${n}'s bus has completed its route.`;
  if (t.focusDone) return `${n}'s bus has already passed the stop.`;
  if (t.eta <= 30) return `${n}'s bus has arrived at the stop.`;
  const m = mins(t.eta);
  if (isAfternoon()) return `${n} will be home in about ${plural(m)}.`;
  if (t.delayMin >= 3) return `${n}'s bus is running ${plural(t.delayMin)} late.`;
  if (t.nextStop?.id === t.focus?.id && m <= 2) return `${n}'s bus is approaching the stop.`;
  return `${n}'s bus is ${plural(m)} away.`;
}