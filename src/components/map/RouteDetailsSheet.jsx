import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useParent } from '@/lib/transit/ParentContext';
import StopList from './StopList';
import MapLegend from './MapLegend';

// URL-routed modal (/map/details): opens the route details sheet on top of the
// live map and closes naturally via system back-swipe / back button.
export default function RouteDetailsSheet() {
  const { selected: t } = useParent();
  const navigate = useNavigate();
  if (!t || t.missing) return null;
  return (
    <Sheet open onOpenChange={(o) => { if (!o) navigate(-1); }}>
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
  );
}