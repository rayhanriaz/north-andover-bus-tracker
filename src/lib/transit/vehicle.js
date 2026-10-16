// Bus position comes only from the driver console's live GPS reports.
// Until a driver starts sharing, a bus has no position and shows as awaiting GPS.

// Clock time (ms) that the route's schedule starts from
export function scheduleBase(route, _bus, now) {
  const [h, m] = (route.start_time || '07:15').split(':').map(Number);
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

export function vehicleState(bus, _route, now) {
  if (bus?.gps_lat == null || bus?.gps_lng == null) return null;
  return { pos: [bus.gps_lat, bus.gps_lng], heading: bus.gps_heading || 0, gpsTime: Date.parse(bus.gps_timestamp) || 0, waitSec: 0 };
}