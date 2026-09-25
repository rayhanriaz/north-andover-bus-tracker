import { useEffect, useRef, useState } from 'react';
import { fetchRoadRoute } from '@/lib/transit/osrm';

// When a bus leaves its official route, request a real road route from its GPS position to the next stop.
// Items: [{ key, offRoute, pos, target }]. Throttled to one request per bus every 20s.
export default function useReroutes(items) {
  const [map, setMap] = useState({});
  const last = useRef({});
  const depKey = JSON.stringify(items.map((i) => [i.key, i.offRoute, i.target?.id, i.pos && Math.round(i.pos[0] * 2000)]));

  useEffect(() => {
    items.forEach((it) => {
      const l = last.current[it.key];
      if (!it.offRoute || !it.target || !it.pos) {
        if (l) {
          delete last.current[it.key];
          setMap((m) => { const n = { ...m }; delete n[it.key]; return n; });
        }
        return;
      }
      if (l && (l.pending || (Date.now() - l.at < 20000 && l.targetId === it.target.id))) return;
      last.current[it.key] = { at: Date.now(), targetId: it.target.id, pending: true };
      fetchRoadRoute(it.pos, [it.target.lat, it.target.lng]).then((r) => {
        if (!last.current[it.key]) return;
        last.current[it.key].pending = false;
        setMap((m) => ({ ...m, [it.key]: r ? { status: 'ok', path: r.path, duration: r.duration, targetId: it.target.id } : { status: 'failed' } }));
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depKey]);

  return map;
}