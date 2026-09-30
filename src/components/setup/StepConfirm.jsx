import React from 'react';
import { Bus, MapPin } from 'lucide-react';
import NextButton from './NextButton';
import { amRouteForBus } from '@/lib/transit/routeSelect';

export default function StepConfirm({ kids, routes, onStart }) {
  return (
    <>
      <div className="space-y-3">
        {kids.map((k) => {
          const route = amRouteForBus(routes, k.busNumber);
          const stop = route?.stops.find((s) => s.id === k.stopId);
          return (
            <div key={k.id} className="rounded-3xl border border-white/10 bg-card p-5">
              <div className="font-display text-3xl font-black tracking-tight">{k.name}</div>
              <div className="mt-4 grid gap-3">
                <div className="flex items-center gap-3">
                  <Bus className="h-4 w-4 text-primary" />
                  <span className="font-display text-lg font-bold">Bus {k.busNumber}</span>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-4 w-4 text-primary" />
                  <div>
                    <div className="eyebrow">Stop</div>
                    <div className="font-semibold">{stop?.name}</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <NextButton onClick={onStart}>Start Tracking</NextButton>
    </>
  );
}