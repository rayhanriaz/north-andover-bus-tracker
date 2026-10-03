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

const OVERPASS_HOSTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.osm.ch/api/interpreter',
];
const ABBR = { ln: 'Lane', rd: 'Road', dr: 'Drive', st: 'Street', ave: 'Avenue', blvd: 'Boulevard', pkwy: 'Parkway', ct: 'Court', pl: 'Place', ter: 'Terrace', tpke: 'Turnpike', hwy: 'Highway', sq: 'Square', cir: 'Circle' };
const AREA = 'area["name"="North Andover"]->.a;';

// Run an Overpass QL query against several mirrors, returning the elements (or null if every mirror failed).
async function overpass(query) {
  const body = 'data=' + encodeURIComponent(`[out:json][timeout:25];${AREA}${query}`);
  for (const host of OVERPASS_HOSTS) {
    const res = await fetch(host, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body }).catch(() => null);
    if (!res?.ok) continue;
    const j = await res.json().catch(() => null);
    if (!j) continue;
    const els = j.elements || [];
    if (els.length) return els;
    // Empty result: if the mirror reported a timeout/busy, try the next one instead of treating it as "no match".
    if (/timeout|busy|too many|rate limit/i.test(j.remark || '')) continue;
    return els;
  }
  return null;
}

// Expand the trailing road abbreviation (Ln -> Lane, Rd -> Road) so OSM name matching succeeds.
function expandRoad(name) {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1].toLowerCase().replace(/\.$/, '');
  if (ABBR[last]) parts[parts.length - 1] = ABBR[last];
  return parts.join(' ');
}
const roadRegex = (s) => expandRoad(s).replace(/[.*+?^${}()|[\]\\"]/g, '\\$&');

async function nominatimPoint(text) {
  const q = /andover/i.test(text) ? text : `${text}, North Andover, MA`;
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=${encodeURIComponent(q)}`).catch(() => null);
  if (!res?.ok) return null;
  const j = await res.json();
  return j[0] ? { lat: +j[0].lat, lng: +j[0].lon } : null;
}

// Geocode a landmark ("Brooks School Driveway"), dropping trailing words until Nominatim recognises it.
async function landmarkPoint(text) {
  let t = text.trim();
  for (let i = 0; i < 3 && t; i++) {
    const p = await nominatimPoint(t);
    if (p) return p;
    t = t.split(/\s+/).slice(0, -1).join(' ');
  }
  return null;
}

// Project a point onto the nearest node of a named road (used when a driveway/landmark isn't itself an OSM road).
async function nearestRoadNode(road, lat, lng) {
  const elems = await overpass(`way["highway"]["name"~"${roadRegex(road)}",i](area.a)->.w;node(around:400,${lat},${lng})(w.w);out;`);
  if (!elems?.length) return null;
  let best = null, bd = Infinity;
  for (const n of elems) {
    const d = (n.lat - lat) ** 2 + (n.lon - lng) ** 2;
    if (d < bd) { bd = d; best = n; }
  }
  return best ? { lat: +best.lat, lng: +best.lon } : null;
}

// Resolve a road intersection ("Bonny Ln & Great Pond Rd") to its shared node, with a landmark fallback.
export async function geocodeIntersection(a, b) {
  const elems = await overpass(`way["highway"]["name"~"${roadRegex(a)}",i](area.a)->.w1;way["highway"]["name"~"${roadRegex(b)}",i](area.a)->.w2;node(w.w1)(w.w2);out 1;`);
  if (elems && elems[0]) return { lat: +elems[0].lat, lng: +elems[0].lon };

  // Fallback: one side is a landmark (e.g. a school) on an unnamed driveway — project it onto the named road.
  const [wa, wb] = await Promise.all([
    overpass(`way["highway"]["name"~"${roadRegex(a)}",i](area.a);out tags;`),
    overpass(`way["highway"]["name"~"${roadRegex(b)}",i](area.a);out tags;`),
  ]);
  if (wa?.length && !wb?.length) {
    const p = await landmarkPoint(b);
    if (p) return await nearestRoadNode(a, p.lat, p.lng);
  } else if (wb?.length && !wa?.length) {
    const p = await landmarkPoint(a);
    if (p) return await nearestRoadNode(b, p.lat, p.lng);
  }
  return null;
}

export async function geocodeAddress(text) {
  const t = text.trim();
  const m = t.match(/^(.+?)\s*(?:&| and )\s*(.+)$/i);
  if (m) {
    const hit = await geocodeIntersection(m[1], m[2]);
    if (hit) return hit;
  }
  return await nominatimPoint(t);
}

// Expected total route duration (seconds) from HH:mm start/end. 0 if either is missing.
export function expectedTotalSec(startTime, endTime) {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  let secs = (eh * 3600 + em * 60) - (sh * 3600 + sm * 60);
  if (secs <= 0) secs += 24 * 3600;
  return secs;
}

// Rescale a built route's timeline (path times + stop offsets + total) to an expected total duration,
// so the schedule ends exactly at the route's end_time instead of the generic OSRM estimate.
export function scaleTimeline(geom, expectedSec) {
  if (!geom?.total_sec || expectedSec <= 0) return geom;
  const k = expectedSec / geom.total_sec;
  return {
    ...geom,
    total_sec: Math.round(expectedSec),
    path: geom.path.map((p) => [p[0], p[1], Math.round(p[2] * k)]),
    stops: geom.stops.map((s) => ({ ...s, t: Math.round((s.t || 0) * k) })),
  };
}

// For a numberless road name, find where it meets the existing route path: the node of that road
// closest to the path. This gives the "most logical intersection" for the route, so stop times are accurate.
export async function snapRoadToPath(road, path) {
  if (!path?.length) return null;
  const step = Math.max(1, Math.ceil(path.length / 60));
  const pts = path.filter((_, i) => i % step === 0).map((p) => `${p[0]},${p[1]}`).join(',');
  const elems = await overpass(`way["highway"]["name"~"${roadRegex(road)}",i](area.a)->.w;node(around:120,${pts})(w.w);out;`);
  if (!elems?.length) return null;
  let best = null, bd = Infinity;
  for (const n of elems) {
    let nd = Infinity;
    for (const p of path) {
      const d = (n.lat - p[0]) ** 2 + (n.lon - p[1]) ** 2;
      if (d < nd) nd = d;
    }
    if (nd < bd) { bd = nd; best = n; }
  }
  return best ? { lat: +best.lat, lng: +best.lon } : null;
}