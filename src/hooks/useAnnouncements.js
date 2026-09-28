import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function useAnnouncements() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => (await base44.entities.Announcement.filter({ status: 'active' }, { sort: '-created_date', limit: 20 })).items,
    refetchInterval: 60000,
  });
  useEffect(() => {
    const unsub = base44.entities.Announcement.subscribe(() => qc.invalidateQueries({ queryKey: ['announcements'] }));
    return unsub;
  }, [qc]);
  return q.data || [];
}