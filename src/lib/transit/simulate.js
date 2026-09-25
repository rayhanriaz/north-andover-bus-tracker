import { pointAtTime } from './geo';

// DEMO ONLY: simulated GPS. Buses with data_source "live" use real gps_* fields instead.
const layoverSec = (bus) => (bus?.sim_delay_min || 0) * 60 + 180;
const isLive = (bus, route) => bus?.data_source === 'live' || route.is_demo === false;

// Clock time (ms) that the route's schedule starts from
export function scheduleBase(route, bus, now) {
  if (isLive(bus, route)) {
    const [h, m] = (route.start_time || '07:15').split(':').map(Number);
    const d = new Date(now);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  }
  const cycle = (route.total_sec + layoverSec(bus)) * 1000;
  return Math.floor(now / cycle) * cycle;
}

export function vehicleState(bus, route, now) {
  if (bus.data_source === 'live') {
    if (bus.gps_lat == null || bus.gps_lng == null) return null;
    return { pos: [bus.gps_lat, bus.gps_lng], heading: bus.gps_heading || 0, gpsTime: Date.parse(bus.gps_timestamp) || 0, waitSec: 0 };
  }
  const elapsed = (now - scheduleBase(route, bus, now)) / 1000;
  if (bus.sim_scenario === 'stale_gps') {
    return { ...pointAtTime(route.path, route.total_sec * 0.35), gpsTime: now - 7 * 60000, waitSec: 0 };
  }
  const path = bus.sim_scenario === 'deviation' && bus.sim_path?.length ? bus.sim_path : route.path;
  const busT = elapsed - (bus.sim_scenario === 'delayed' ? (bus.sim_delay_min || 0) * 60 : 0);
  return { ...pointAtTime(path, busT), gpsTime: now - 3000, waitSec: Math.max(0, -busT) };
}