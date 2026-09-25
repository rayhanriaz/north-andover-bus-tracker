// Road-network routing via OpenStreetMap (OSRM). Buses travel slower than cars, so durations are scaled.
const OSRM = 'https://router.project-osrm.org/route/v1/driving';
export const BUS_FACTOR = 1.5;
const DWELL = 30;

export async function fetchRoadRoute(from, to) {
  const res = await fetch(`${OSRM}/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`).catch(() => null);
  if (!res?.ok) return null;
  const j = await res.json();
  if (j.code !== 'Ok' || !j.routes?.[0]) return null;
  return { path: j.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]), duration: j.routes[0].duration * BUS_FACTOR };
}

export async function buildRouteGeometry(stops) {
  const q = stops.map((s) => `${s.lng},${s.lat}`).join(';');
  const res = await fetch(`${OSRM}/${q}?overview=full&geometries=geojson&annotations=duration`);
  const j = await res.json();
  if (j.code !== 'Ok') throw new Error('Could not build a road route through these stops.');
  const coords = j.routes[0].geometry.coordinates;
  const path = [[coords[0][1], coords[0][0], 0]];
  const ends = [0];
  let t = 0, k = 0;
  j.routes[0].legs.forEach((leg, li) => {
    leg.annotation.duration.forEach((d) => { k++; t += d * BUS_FACTOR; path.push([coords[k][1], coords[k][0], Math.round(t)]); });
    ends.push(Math.round(t));
    if (li < j.routes[0].legs.length - 1) { t += DWELL; path.push([coords[k][1], coords[k][0], Math.round(t)]); }
  });
  const snapped = j.waypoints.map((w) => [w.location[1], w.location[0]]);
  return {
    path, total_sec: Math.round(t),
    stops: stops.map((s, i) => ({ ...s, seq: i + 1, t: ends[i], lat: snapped[i][0], lng: snapped[i][1] })),
  };
}

export async function geocodeAddress(text) {
  const q = /andover/i.test(text) ? text : `${text}, North Andover, MA`;
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=${encodeURIComponent(q)}`).catch(() => null);
  if (!res?.ok) return null;
  const j = await res.json();
  return j[0] ? { lat: +j[0].lat, lng: +j[0].lon } : null;
}