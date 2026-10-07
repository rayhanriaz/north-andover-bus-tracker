import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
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
        <SheetHeader className="relative">
          <button type="button" onClick={() => navigate(-1)} aria-label="Back" className="absolute left-0 top-0 -m-1 rounded-full p-2 text-muted-foreground transition hover:bg-white/5"><ChevronLeft className="h-5 w-5" /></button>
          <SheetTitle className="pl-8 font-display text-2xl font-black">Bus {t.busNumber} · Route Details</SheetTitle>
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