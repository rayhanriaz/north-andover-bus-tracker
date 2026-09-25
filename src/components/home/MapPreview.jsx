import React from 'react';
import { Link } from 'react-router-dom';
import { Maximize2 } from 'lucide-react';
import BusMap from '@/components/transit/BusMap';
import { initialOf } from '@/components/transit/mapIcons';

export default function MapPreview({ t }) {
  return (
    <section className="relative h-60 overflow-hidden rounded-3xl border border-white/10">
      <BusMap track={t} childStopId={t.childStop.id} childLabel={initialOf(t.child.name)} interactive={false} />
      <Link to="/map" className="absolute inset-0 z-[500]" aria-label="Open live map" />
      <div className="pointer-events-none absolute left-3 top-3 z-[600] flex items-center gap-2 rounded-full bg-black/75 px-3 py-1.5 text-xs font-semibold backdrop-blur">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" /> Live · Bus {t.busNumber}
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 z-[600] grid h-9 w-9 place-items-center rounded-full bg-white text-black">
        <Maximize2 className="h-4 w-4" />
      </div>
    </section>
  );
}