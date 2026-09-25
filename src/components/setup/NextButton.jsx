import React from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NextButton({ disabled, loading, onClick, children = 'Continue' }) {
  return (
    <div className="mt-auto pt-8">
      <Button size="lg" disabled={disabled || loading} onClick={onClick} className="h-14 w-full rounded-2xl font-display text-base font-bold">
        {loading && <Loader2 className="h-5 w-5 animate-spin" />}
        {children}
      </Button>
    </div>
  );
}