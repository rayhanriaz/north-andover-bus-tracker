import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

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
    await base44.asServiceRole.entities.Bus.update(bus.id, {
      gps_lat: lat,
      gps_lng: lng,
      gps_heading: typeof heading === 'number' && Number.isFinite(heading) ? heading : null,
      gps_timestamp: updated_at,
      data_source: 'live',
      is_demo: false,
      active: true,
    });

    return Response.json({ ok: true, bus_number, updated_at });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}