import React from 'react';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

export default function BusPicker({ buses, value, onChange }) {
  const active = (buses || []).filter((b) => b.active !== false);
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select your bus" />
      </SelectTrigger>
      <SelectContent>
        {active.map((b) => (
          <SelectItem key={b.id} value={b.bus_number}>Bus {b.bus_number}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}