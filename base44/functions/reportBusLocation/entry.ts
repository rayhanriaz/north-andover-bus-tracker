import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

const DEFAULT_SPEED_LIMIT_MPH = 30;
const SPEEDING_OVER_LIMIT = 15; // flag when speed exceeds limit + 15 mph
const SPEED_ALERT_COOLDOWN_MS = 5 * 60 * 1000;

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin' && user.role !== 'driver') {
      return Response.json({ error: 'Only drivers and admins may report bus locations.' }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body) return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
    const { bus_number, lat, lng, heading } = body || {};
    if (!bus_number) return Response.json({ error: 'bus_number is required' }, { status: 400 });
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return Response.json({ error: 'lat and lng must be numbers' }, { status: 400 });
    }

    const matches = await base44.asServiceRole.entities.Bus.filter({ bus_number });
    const bus = matches[0];
    if (!bus) return Response.json({ error: `No bus found with number ${bus_number}` }, { status: 404 });

    const updated_at = new Date().toISOString();
    const nowMs = new Date(updated_at).getTime();

    // Speeding detection (non-fatal — never blocks the location update)
    let speedMph = null;
    try {
      if (typeof bus.gps_lat === 'number' && typeof bus.gps_lng === 'number' && bus.gps_timestamp) {
        const prevMs = new Date(bus.gps_timestamp).getTime();
        const dtSec = (nowMs - prevMs) / 1000;
        if (dtSec > 1 && dtSec < 60) {
          const meters = haversineMeters(bus.gps_lat, bus.gps_lng, lat, lng);
          speedMph = (meters / dtSec) * 2.23694;
        }
      }
      let speedLimit = DEFAULT_SPEED_LIMIT_MPH;
      try {
        const rs = await base44.asServiceRole.entities.Route.filter({ home_bus_number: bus.bus_number });
        let route = rs[0];
        if (rs.length > 1) {
          const want = new Date().getHours() < 12 ? 'am' : 'pm';
          route = rs.find((r) => (r.shift || 'am') === want) || rs[0];
        }
        if (route && typeof route.speed_limit_mph === 'number') speedLimit = route.speed_limit_mph;
      } catch { /* use default */ }
      if (speedMph != null && speedMph > speedLimit + SPEEDING_OVER_LIMIT) {
        const recent = await base44.asServiceRole.entities.SpeedAlert.filter({ bus_number }, { sort: '-created_date', limit: 1 });
        const lastMs = recent[0]?.created_date ? new Date(recent[0].created_date).getTime() : 0;
        if (nowMs - lastMs > SPEED_ALERT_COOLDOWN_MS) {
          await base44.asServiceRole.entities.SpeedAlert.create({
            bus_number, speed_mph: Math.round(speedMph), speed_limit_mph: speedLimit, lat, lng,
          });
        }
      }
    } catch { /* ignore */ }

    await base44.asServiceRole.entities.Bus.update(bus.id, {
      gps_lat: lat,
      gps_lng: lng,
      gps_heading: typeof heading === 'number' && Number.isFinite(heading) ? heading : null,
      gps_timestamp: updated_at,
      data_source: 'live',
      is_demo: false,
      active: true,
    });

    return Response.json({ ok: true, bus_number, updated_at, speed_mph: speedMph != null ? Math.round(speedMph) : null });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}