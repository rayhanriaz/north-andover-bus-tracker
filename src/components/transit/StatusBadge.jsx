import React from 'react';
import { STATUS } from '@/lib/transit/status';

export default function StatusBadge({ status, size = 'md' }) {
  const s = STATUS[status];
  if (!s) return null;
  const sz = size === 'lg' ? 'px-3.5 py-1.5 text-xs' : 'px-2.5 py-1 text-[10px]';
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full font-display font-extrabold tracking-wider ring-1 ${sz} ${s.cls}`}>
      <span className={`h-2 w-2 rounded-full ${s.dot} ${status === 'on_time' ? 'animate-pulse' : ''}`} />
      {s.label}
    </span>
  );
}

export function StatusBadges({ t, size }) {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusBadge status={t.status} size={size} />
      {t.sub && <StatusBadge status="substitute" size={size} />}
      {t.route?.change_notice && <StatusBadge status="route_changed" size={size} />}
    </div>
  );
}