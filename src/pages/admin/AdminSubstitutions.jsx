import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import useTransitData from '@/hooks/useTransitData';
import PageLoader from '@/components/transit/PageLoader';
import SubstitutionForm from '@/components/admin/SubstitutionForm';
import SubstitutionList from '@/components/admin/SubstitutionList';

export default function AdminSubstitutions() {
  const data = useTransitData();
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries();
  if (!data.ready) return <PageLoader />;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <SubstitutionForm buses={data.buses} routes={data.routes} onPublished={refresh} />
      <div>
        <h2 className="eyebrow mb-3">Substitutions</h2>
        <SubstitutionList subs={data.subs} routes={data.routes} onChange={refresh} />
      </div>
    </div>
  );
}