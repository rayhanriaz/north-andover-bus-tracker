import React from 'react';

export default function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-white/10 border-t-primary" />
    </div>
  );
}