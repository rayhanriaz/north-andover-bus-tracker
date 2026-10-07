import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useParent } from '@/lib/transit/ParentContext';
import ChildEditor from './ChildEditor';

// URL-routed modal (/settings/edit-child and /settings/edit-child/:id): opens the
// child editor on top of Settings and closes naturally via system back-swipe.
export default function EditChildRoute() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile, update, data } = useParent();
  const kids = profile?.children || [];
  const initial = id ? kids.find((k) => k.id === id) : null;

  const saveChild = (c) => {
    const exists = kids.some((k) => k.id === c.id);
    update({ ...profile, children: exists ? kids.map((k) => (k.id === c.id ? c : k)) : [...kids, c] });
    navigate('/settings');
  };

  return (
    <ChildEditor
      open
      onOpenChange={(o) => { if (!o) navigate(-1); }}
      initial={initial}
      routes={data.routes}
      geo={profile.address?.geo}
      onSave={saveChild}
    />
  );
}