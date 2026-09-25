import React, { useState } from 'react';
import { useParent } from '@/lib/transit/ParentContext';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import PageLoader from '@/components/transit/PageLoader';
import BusMap from '@/components/transit/BusMap';
import RerouteLine from '@/components/transit/RerouteLine';
import { initialOf } from '@/components/transit/mapIcons';
import BusInfoCard from '@/components/map/BusInfoCard';
import StopList from '@/components/map/StopList';
import MapLegend from '@/components/map/MapLegend';

export default function LiveMap() {
  const { tracks, selected: t, setSelectedId, data } = useParent();
  const [open, setOpen] = useState(false);
  if (!data.ready || !t) return <PageLoader />;
  if (t.missing) return <p className="mx-auto max-w-2xl py-10 text-muted-foreground">We couldn't find a route for Bus {t.child.busNumber}.</p>;

  return (
    <div className="-mx-4 md:mx-auto md:max-w-5xl md:py-4">
      <div className="relative h-[calc(100dvh-8.75rem)] overflow-hidden md:h-[calc(100dvh-6rem)] md:rounded-3xl md:border md:border-white/10">
        <BusMap track={t} childStopId={t.childStop.id} childLabel={initialOf(t.child.name)} padBottom={window.innerWidth < 768 ? 300 : 40} />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] space-y-2 p-3">
          {tracks.length > 1 && (
            <div className="pointer-events-auto flex gap-2 overflow-x-auto">
              {tracks.map((c) => (
                <button key={c.child.id} onClick={() => setSelectedId(c.child.id)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold shadow-lg transition ${c.child.id === t.child.id ? 'bg-white text-black' : 'bg-black/75 text-white backdrop-blur'}`}>
                  {c.child.name} · {c.missing ? '—' : `Bus ${c.busNumber}`}
                </button>
              ))}
            </div>
          )}
          {t.reroute && <RerouteLine t={t} className="pointer-events-auto max-w-sm rounded-2xl border border-primary/40 bg-black/85 p-3 backdrop-blur" />}
        </div>
        <div className="absolute inset-x-0 bottom-0 z-[1000] p-3 md:left-auto md:w-[410px]">
          <BusInfoCard t={t} onDetails={() => setOpen(true)} />
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="z-[1200] max-h-[85vh] overflow-y-auto rounded-t-3xl border-white/10">
          <SheetHeader>
            <SheetTitle className="font-display text-2xl font-black">Bus {t.busNumber} · Route Details</SheetTitle>
          </SheetHeader>
          <div className="mx-auto mt-4 max-w-2xl space-y-4 pb-6">
            <StopList t={t} />
            <MapLegend />
            <p className="text-[11px] text-muted-foreground">Travel times use real road-network data from OpenStreetMap. Live traffic data is not yet connected.</p>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}