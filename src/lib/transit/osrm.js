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

const OVERPASS = 'https://overpass-api.de/api/interpreter';
const ABBR = { ln: 'Lane', rd: 'Road', dr: 'Drive', st: 'Street', ave: 'Avenue', blvd: 'Boulevard', pkwy: 'Parkway', ct: 'Court', pl: 'Place', ter: 'Terrace', tpke: 'Turnpike', hwy: 'Highway', sq: 'Square', cir: 'Circle' };

// Expand the trailing road abbreviation (Ln -> Lane, Rd -> Road) so OSM name matching succeeds.
function expandRoad(name) {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1].toLowerCase().replace(/\.$/, '');
  if (ABBR[last]) parts[parts.length - 1] = ABBR[last];
  return parts.join(' ');
}

// Resolve a road intersection ("Bonny Ln & Great Pond Rd") to its actual shared node via Overpass.
export async function geocodeIntersection(a, b) {
  const esc = (s) => expandRoad(s).replace(/[.*+?^${}()|[\]\\"]/g, '\\$&');
  const q = `[out:json][timeout:25];area["name"="North Andover"]->.a;way["highway"]["name"~"${esc(a)}",i](area.a)->.w1;way["highway"]["name"~"${esc(b)}",i](area.a)->.w2;node(w.w1)(w.w2);out 1;`;
  const res = await fetch(OVERPASS, { method: 'POST', body: 'data=' + encodeURIComponent(q) }).catch(() => null);
  if (!res?.ok) return null;
  const j = await res.json();
  const n = j.elements?.[0];
  return n ? { lat: +n.lat, lng: +n.lon } : null;
}

export async function geocodeAddress(text) {
  const t = text.trim();
  const m = t.match(/^(.+?)\s*(?:&| and )\s*(.+)$/i);
  if (m) {
    const hit = await geocodeIntersection(m[1], m[2]);
    if (hit) return hit;
  }
  const q = /andover/i.test(t) ? t : `${t}, North Andover, MA`;
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=${encodeURIComponent(q)}`).catch(() => null);
  if (!res?.ok) return null;
  const j = await res.json();
  return j[0] ? { lat: +j[0].lat, lng: +j[0].lon } : null;
}