import { format } from 'date-fns';
import { dist } from './geo';

export const fmtClock = (ms) => (ms ? format(ms, 'h:mm a') : '—');
export const mins = (sec) => Math.max(1, Math.round(sec / 60));
export const ago = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s}s ago` : `${Math.round(s / 60)} min ago`;
};
export const greeting = (d = new Date()) => {
  const h = d.getHours();
  return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
};
export const uid = () => Math.random().toString(36).slice(2, 10);

export function suggestStop(route, geo) {
  const stops = (route?.stops || []).filter((s) => !s.is_school);
  if (!stops.length) return null;
  if (!geo) return null;
  return stops.reduce((a, s) => (dist([geo.lat, geo.lng], [s.lat, s.lng]) < dist([geo.lat, geo.lng], [a.lat, a.lng]) ? s : a));
}

export const busNumbers = (routes) =>
  [...new Set(routes.map((r) => String(r.home_bus_number)))].sort((a, b) => Number(a) - Number(b));

export const SUB_KIND = { one_day: 'today', multi_day: 'for several days', permanent: 'until further notice', emergency: 'due to an emergency' };