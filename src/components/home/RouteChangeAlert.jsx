import React from 'react';
import { Route } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function RouteChangeAlert({ t }) {
  return (
    <section className="flex gap-4 rounded-3xl border border-white/15 bg-card p-5">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
        <Route className="h-5 w-5" />
      </div>
      <div>
        <div className="font-display text-xs font-extrabold tracking-[0.16em]">ROUTE CHANGED</div>
        <p className="mt-1 text-sm">{t.child.name}'s bus route has changed. {t.route.change_notice}</p>
        {t.route.change_effective_date && (
          <p className="mt-1 text-xs text-muted-foreground">Effective {format(parseISO(t.route.change_effective_date), 'MMMM d')}</p>
        )}
      </div>
    </section>
  );
}