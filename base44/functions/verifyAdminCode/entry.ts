import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

const ADMIN_CODE = 'ADMIN-13073';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Only administrators may use this console.' }, { status: 403 });
    }
    const body = await req.json().catch(() => null);
    const code = body && typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    if (!code) return Response.json({ error: 'Enter the admin code.' }, { status: 400 });
    if (code !== ADMIN_CODE) return Response.json({ error: 'Invalid admin code.' }, { status: 403 });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}