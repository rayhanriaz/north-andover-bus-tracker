import React from 'react';

const ITEMS = [
  [<span className="h-1 w-6 rounded bg-primary" />, 'Live projected route'],
  [<span className="h-0 w-6 border-t-2 border-dotted border-zinc-400" />, 'Official route'],
  [<span className="h-1.5 w-6 rounded bg-zinc-700" />, 'Completed'],
  [<span className="h-4 w-4 rounded-full border-[3px] border-white bg-primary" />, 'Next stop'],
  [<span className="h-3 w-3 rounded-full border-[3px] border-primary bg-white" />, 'Upcoming stop'],
  [<span className="h-3 w-3 rounded-full border-2 border-zinc-600 bg-zinc-800" />, 'Completed stop'],
];

export default function MapLegend() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-2xl bg-white/[0.03] p-4 text-xs text-muted-foreground">
      {ITEMS.map(([el, label]) => (
        <div key={label} className="flex items-center gap-2.5">
          <span className="flex w-6 justify-center">{el}</span>
          {label}
        </div>
      ))}
    </div>
  );
}