import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function useTransitData() {
  const qc = useQueryClient();
  const buses = useQuery({ queryKey: ['buses'], queryFn: () => base44.entities.Bus.list('-created_date', 200), refetchInterval: 15000 });
  const routes = useQuery({ queryKey: ['routes'], queryFn: () => base44.entities.Route.list('-created_date', 100) });
  const subs = useQuery({ queryKey: ['subs'], queryFn: () => base44.entities.Substitution.list('-created_date', 200), refetchInterval: 30000 });

  useEffect(() => {
    const unsubs = [
      base44.entities.Bus.subscribe(() => qc.invalidateQueries({ queryKey: ['buses'] })),
      base44.entities.Route.subscribe(() => qc.invalidateQueries({ queryKey: ['routes'] })),
      base44.entities.Substitution.subscribe(() => qc.invalidateQueries({ queryKey: ['subs'] })),
    ];
    return () => unsubs.forEach((u) => u());
  }, [qc]);

  return {
    buses: buses.data || [],
    routes: routes.data || [],
    subs: subs.data || [],
    ready: !!(buses.data && routes.data && subs.data),
  };
}