import React from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function DemoBadge() {
  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex cursor-help items-center gap-1.5 rounded-full border border-primary/60 bg-primary/10 px-2.5 py-1 font-display text-[10px] font-extrabold tracking-[0.16em] text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            DEMO DATA
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-[240px] text-xs">
          Simulated buses, routes and GPS for demonstration. These are not actual live North Andover buses.
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}