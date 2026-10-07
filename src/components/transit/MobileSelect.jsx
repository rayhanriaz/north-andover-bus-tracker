import React, { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';

// Drop-in replacement for the Radix Select: on desktop it renders the standard
// Select; on mobile the option list opens as a Vaul bottom-sheet drawer instead.
export default function MobileSelect({ value, onValueChange, options, placeholder, triggerClassName = '' }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  if (!isMobile) {
    return (
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className={triggerClassName}><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex w-full items-center justify-between gap-2 border border-input bg-transparent px-3 py-2 text-left text-sm shadow-sm transition focus:outline-none focus:ring-1 focus:ring-ring ${triggerClassName}`}
      >
        <span className={selected ? 'font-semibold' : 'text-muted-foreground'}>{selected ? selected.label : placeholder}</span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
      </button>
      <Drawer open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
        <DrawerContent className="z-[1400]">
          <DrawerHeader className="pb-0">
            <DrawerTitle className="font-display text-left text-lg font-extrabold">{placeholder}</DrawerTitle>
          </DrawerHeader>
          <div className="max-h-[60vh] overflow-y-auto p-2 pb-8">
            {options.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => { onValueChange(o.value); setOpen(false); }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left font-semibold transition active:bg-white/5 ${o.value === value ? 'text-primary' : ''}`}
              >
                {o.label}
                {o.value === value && <Check className="h-4 w-4 shrink-0" />}
              </button>
            ))}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}