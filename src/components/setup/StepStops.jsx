import React, { useEffect, useState } from 'react';
import { suggestStop } from '@/lib/transit/format';
import StopPicker from './StopPicker';
import NextButton from './NextButton';

export default function StepStops({ kids, setKids, routes, geo, onNext }) {
  const [confirmed, setConfirmed] = useState({});
  const routeOf = (k) => routes.find((r) => String(r.home_bus_number) === String(k.busNumber));

  useEffect(() => {
    setKids(kids.map((k) => (k.stopId ? k : { ...k, stopId: suggestStop(routeOf(k), geo)?.id })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setStop = (id, stopId) => {
    setKids(kids.map((k) => (k.id === id ? { ...k, stopId } : k)));
    setConfirmed((c) => ({ ...c, [id]: false }));
  };

  return (
    <>
      <div className="space-y-3">
        {kids.map((k) => (
          <StopPicker
            key={k.id}
            kid={k}
            route={routeOf(k)}
            suggested={suggestStop(routeOf(k), geo)}
            confirmed={!!confirmed[k.id]}
            onChange={(v) => setStop(k.id, v)}
            onConfirm={() => setConfirmed((c) => ({ ...c, [k.id]: true }))}
          />
        ))}
      </div>
      <NextButton disabled={!kids.every((k) => confirmed[k.id] && k.stopId)} onClick={onNext} />
    </>
  );
}