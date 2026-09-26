import React from 'react';
import { Link } from 'react-router-dom';
import { Bus, ChevronRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadges } from '@/components/transit/StatusBadge';
import RerouteLine from '@/components/transit/RerouteLine';
import { headline } from '@/lib/transit/status';
import { greeting, ago } from '@/lib/transit/format';
import EtaBlock from './EtaBlock';
import TimeGrid from './TimeGrid';

export default function StatusHero({ t }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-card p-5 sm:p-7">
      <div className="eyebrow">{greeting()} · your child</div>
      <h1 className="mt-1 truncate font-display text-5xl font-black tracking-tight">{t.child.name}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 font-display text-sm font-extrabold text-black">
          <Bus className="h-4 w-4" /> Bus {t.busNumber}
        </span>
        <StatusBadges t={t} size="lg" />
      </div>
      <p className="mt-5 text-lg font-semibold leading-snug">{headline(t)}</p>
      <EtaBlock t={t} />
      <TimeGrid t={t} />
      <div className="mt-5 space-y-3">
        <div className="flex items-center gap-2.5 text-sm">
          <MapPin className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate"><span className="text-muted-foreground">Current location · </span><span className="font-semibold">{t.locationLabel}</span></span>
        </div>
        {t.stale && t.vehicle && <p className="pl-6 text-xs text-muted-foreground">Last GPS update {ago(Date.now() - t.vehicle.gpsTime)}. Times are not available until location data resumes.</p>}
        <RerouteLine t={t} className="rounded-2xl border border-primary/30 bg-primary/5 p-3" />
      </div>
      <Button asChild size="lg" className="mt-6 h-14 w-full rounded-2xl font-display text-base font-bold">
        <Link to="/map">View Live Route <ChevronRight className="h-5 w-5" /></Link>
      </Button>
    </section>
  );
}