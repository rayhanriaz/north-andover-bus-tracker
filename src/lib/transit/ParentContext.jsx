import React, { createContext, useContext, useState } from 'react';
import useTransitData from '@/hooks/useTransitData';
import useNow from '@/hooks/useNow';
import useReroutes from '@/hooks/useReroutes';
import { trackChild } from './tracking';
import { loadProfile, saveProfile } from './storage';
import NotificationsManager from '@/components/transit/NotificationsManager';

const Ctx = createContext(null);

export function ParentProvider({ children }) {
  const [profile, setProfile] = useState(loadProfile);
  const [selectedId, setSelectedId] = useState(null);
  const data = useTransitData();
  const now = useNow(2000);
  const kids = profile?.children || [];

  const first = data.ready ? kids.map((c) => trackChild(c, data, now)) : [];
  const reroutes = useReroutes(
    first.filter((t) => !t.missing).map((t) => ({ key: t.busNumber, offRoute: t.offRoute, pos: t.vehicle?.pos, target: t.nextStop }))
  );
  const tracks = data.ready ? kids.map((c) => trackChild(c, data, now, reroutes)) : [];
  const selected = tracks.find((t) => t.child.id === selectedId) || tracks[0];

  const update = (p) => {
    saveProfile(p);
    setProfile(p);
  };

  return (
    <Ctx.Provider value={{ profile, update, tracks, selected, setSelectedId, data, now }}>
      <NotificationsManager />
      {children}
    </Ctx.Provider>
  );
}

export const useParent = () => useContext(Ctx);