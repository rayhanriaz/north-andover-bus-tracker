import { format } from 'date-fns';
import { nearestOnPath, dist } from './geo';
import { vehicleState, scheduleBase } from './simulate';
import { activeRouteForBus } from './routeSelect';

export const OFF_ROUTE_M = 75; // ignore GPS noise below this distance from the official route
export const STALE_MS = 3 * 60 * 1000;
export const isServiceDay = (now = Date.now()) => {
  const day = new Date(now).getDay(); // 0 = Sunday, 6 = Saturday
  return day !== 0 && day !== 6;
};
export const roadName = (n) => (n || '').replace(/ near #.*$/, '').replace(/ \(.*\)$/, '');

export function findSubstitution(subs, busNumber, now) {
  const today = format(now, 'yyyy-MM-dd');
  return subs.find((s) =>
    s.status !== 'cancelled' && String(s.original_bus_number) === String(busNumber) &&
    s.start_date <= today && (!s.end_date || s.end_date >= today)
  ) || null;
}

export function trackBus(bus, route, now, focusStop, reroute) {
  if (!isServiceDay(now)) {
    return {
      bus, route, vehicle: null, stale: true, progress: 0, offRoute: false,
      stops: route.stops.map((s) => ({ ...s, done: false })),
      nextStop: null, focus: null, focusDone: false,
      eta: null, etaFor: () => null, scheduled: null, estimated: null, delayMin: 0,
      status: 'no_service', base: null,
      locationLabel: 'No service on weekends',
      reroute: null,
    };
  }
  const base = scheduleBase(route, bus, now);
  const v = bus && bus.active !== false ? vehicleState(bus, route, now) : null;
  const stale = !v || now - v.gpsTime > STALE_MS;
  const near = v ? nearestOnPath(v.pos, route.path) : null;
  const progress = near ? near.t : 0;
  const offRoute = !stale && !!near && near.distance > OFF_ROUTE_M;
  const finished = !!v && progress >= route.total_sec - 5;
  const stops = route.stops.map((s) => ({ ...s, done: !!v && (finished || progress > s.t + 25) }));
  const nextStop = stops.find((s) => !s.done) || null;
  const wait = v?.waitSec || 0;
  const rr = offRoute && reroute?.status === 'ok' && nextStop && reroute.targetId === nextStop.id ? reroute : null;
  const etaFor = (s) => (!s || s.done || stale ? null : Math.max(0, rr ? rr.duration + (s.t - nextStop.t) : s.t - progress) + wait);
  const focus = focusStop ? stops.find((s) => s.id === focusStop.id) : nextStop;
  const ref = focus && !focus.done ? focus : nextStop;
  const eta = etaFor(ref);
  const scheduled = ref ? base + ref.t * 1000 : null;
  const estimated = eta != null ? now + eta * 1000 : null;
  const delayMin = estimated ? Math.max(0, Math.round((estimated - scheduled) / 60000)) : 0;
  const status = stale ? 'unavailable' : !nextStop ? 'completed' : delayMin >= 10 ? 'significant' : delayMin >= 3 ? 'delayed' : 'on_time';
  const nearest = v ? route.stops.reduce((a, s) => (dist(v.pos, [s.lat, s.lng]) < dist(v.pos, [a.lat, a.lng]) ? s : a)) : null;
  return {
    bus, route, vehicle: v, stale, progress, offRoute, stops, nextStop, focus, focusDone: !!focus?.done,
    eta, etaFor, scheduled, estimated, delayMin, status, base,
    locationLabel: nearest ? `Near ${roadName(nearest.name)}` : 'Location unavailable',
    reroute: offRoute ? (rr || (reroute?.status === 'failed' ? reroute : { status: 'recalculating' })) : null,
  };
}

export function trackChild(child, data, now, reroutes = {}) {
  const route = activeRouteForBus(data.routes, child.busNumber, now);
  if (!route || !route.path?.length) return { child, missing: true };
  const homeStop = route.stops.find((s) => s.id === child.stopId) || route.stops[0];
  const sub = findSubstitution(data.subs, child.busNumber, now);
  const childStop = homeStop;
  const busNumber = sub ? String(sub.replacement_bus_number) : String(child.busNumber);
  const bus = data.buses.find((b) => String(b.bus_number) === busNumber);
  return { child, sub, homeStop, childStop, busNumber, ...trackBus(bus, route, now, childStop, reroutes[busNumber]) };
}