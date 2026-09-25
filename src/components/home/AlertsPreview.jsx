import React from 'react';
import { Link } from 'react-router-dom';
import AlertCard from '@/components/alerts/AlertCard';

export default function AlertsPreview({ alerts }) {
  if (!alerts.length) return null;
  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="eyebrow">Alerts</h2>
        <Link to="/alerts" className="text-xs font-semibold text-primary">See all</Link>
      </div>
      {alerts.slice(0, 3).map((a) => <AlertCard key={a.id} alert={a} />)}
    </section>
  );
}