const R = 6371000;
const toR = (x) => (x * Math.PI) / 180;

export function dist(a, b) {
  const dLat = toR(b[0] - a[0]);
  const dLng = toR(b[1] - a[1]);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a[0])) * Math.cos(toR(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function bearing(a, b) {
  const y = Math.sin(toR(b[1] - a[1])) * Math.cos(toR(b[0]));
  const x = Math.cos(toR(a[0])) * Math.sin(toR(b[0])) - Math.sin(toR(a[0])) * Math.cos(toR(b[0])) * Math.cos(toR(b[1] - a[1]));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function projSeg(p, a, b) {
  const k = Math.cos(toR(p[0])) * 111320;
  const m = 110540;
  const ax = (a[1] - p[1]) * k, ay = (a[0] - p[0]) * m;
  const bx = (b[1] - p[1]) * k, by = (b[0] - p[0]) * m;
  const dx = bx - ax, dy = by - ay;
  const len = dx * dx + dy * dy;
  const f = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
  return { d: Math.hypot(ax + f * dx, ay + f * dy), f };
}

// Nearest point on a timed path [[lat,lng,sec]] -> distance (m) and path time at that point
export function nearestOnPath(p, path) {
  let best = { d: Infinity, i: 0, f: 0 };
  for (let i = 0; i < path.length - 1; i++) {
    const r = projSeg(p, path[i], path[i + 1]);
    if (r.d < best.d) best = { d: r.d, i, f: r.f };
  }
  const a = path[best.i];
  const b = path[best.i + 1] || a;
  return { distance: best.d, t: a[2] + (b[2] - a[2]) * best.f };
}

function headingAt(path, i) {
  for (let j = i; j >= 0; j--) {
    const a = path[j], b = path[j + 1];
    if (b && (a[0] !== b[0] || a[1] !== b[1])) return bearing(a, b);
  }
  return 0;
}

// Position on a timed path at a given second
export function pointAtTime(path, t) {
  if (t <= path[0][2]) return { pos: [path[0][0], path[0][1]], heading: headingAt(path, 0) };
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    if (t <= b[2]) {
      const f = b[2] > a[2] ? (t - a[2]) / (b[2] - a[2]) : 0;
      return { pos: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], heading: headingAt(path, i) };
    }
  }
  const n = path.length - 1;
  return { pos: [path[n][0], path[n][1]], heading: headingAt(path, n - 1) };
}