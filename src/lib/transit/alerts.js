import { mins, SUB_KIND } from './format';

// Builds the parent-facing notification feed from live tracking + weather.
export function buildAlerts(tracks, weather, announcements = []) {
  const out = [];
  tracks.forEach((t) => {
    if (t.missing) return;
    const n = t.child.name;
    const key = t.child.id;
    if (t.sub) {
      const changed = t.sub.stops_changed || t.sub.pickup_time_changed;
      out.push({
        id: `sub-${key}`, type: 'substitution', severity: 'high', child: t,
        title: changed ? 'Transportation Update' : 'Bus Substitution',
        body: changed
          ? `${n}'s Bus ${t.sub.original_bus_number} has been replaced by Bus ${t.sub.replacement_bus_number}, with changes to ${[t.sub.stops_changed && 'the stop', t.sub.pickup_time_changed && 'pickup time'].filter(Boolean).join(' and ')}.`
          : `${n}'s normal Bus ${t.sub.original_bus_number} has been replaced by Bus ${t.sub.replacement_bus_number} ${SUB_KIND[t.sub.kind] || 'today'}.`,
      });
    }
    if (t.route.change_notice) out.push({ id: `rc-${key}`, type: 'route_change', severity: 'medium', child: t, title: 'Route Change', body: `${n}'s bus route has changed. ${t.route.change_notice}` });
    if (t.status === 'unavailable') out.push({ id: `gps-${key}`, type: 'gps', severity: 'medium', child: t, title: 'Location Unavailable', body: `Recent GPS information for Bus ${t.busNumber} is unavailable. Times may not be accurate.` });
    else if (t.delayMin >= 3 && !t.focusDone && t.status !== 'completed') out.push({ id: `delay-${key}`, type: 'delay', severity: t.delayMin >= 10 ? 'high' : 'medium', child: t, title: 'Delay', body: `${n}'s bus is currently running ${t.delayMin} minutes late.` });
    if (t.eta != null && !t.focusDone) {
      if (t.eta <= 30) out.push({ id: `arr-${key}`, type: 'arrived', severity: 'info', child: t, title: 'Arrived', body: `${n}'s bus has arrived at the stop.` });
      else if (t.eta <= 120) out.push({ id: `nby-${key}`, type: 'nearby', severity: 'medium', child: t, title: 'Bus arriving soon', body: `${n}'s bus is about ${mins(t.eta)} minute${mins(t.eta) === 1 ? '' : 's'} from the stop.` });
      else if (t.eta <= 300) out.push({ id: `app-${key}`, type: 'approaching', severity: 'info', child: t, title: 'Approaching', body: `${n}'s bus is approximately ${mins(t.eta)} minute${mins(t.eta) === 1 ? '' : 's'} away.` });
    }
    if (t.reroute) out.push({ id: `rr-${key}`, type: 'reroute', severity: 'medium', child: t, title: 'Bus Off Planned Route', body: `Bus ${t.busNumber} is currently off its official route. The live projected route and ETA are being updated.` });
  });
  (weather?.advisories || []).forEach((a, i) => out.push({ id: `wx-${i}`, type: 'weather', severity: a.severe ? 'high' : 'medium', title: a.title, body: a.body, demo: a.demo }));
  announcements.forEach((a) => out.push({ id: `ann-${a.id}`, type: 'announcement', severity: 'high', title: a.title || 'Transportation notice', body: a.body }));
  return out;
}