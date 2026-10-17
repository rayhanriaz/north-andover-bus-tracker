import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import BusPicker from '@/components/drive/BusPicker';
import SharePanel from '@/components/drive/SharePanel';
import useLocationShare from '@/hooks/useLocationShare';
import PageLoader from '@/components/transit/PageLoader';
import DriverCodeGate from '@/components/drive/DriverCodeGate';
import useConsoleGate from '@/hooks/useConsoleGate';
import { Bus, ShieldAlert, ArrowLeft } from 'lucide-react';

const STORED_BUS = 'drive_bus_number';

export default function Drive() {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [busNumber, setBusNumber] = useState(() => localStorage.getItem(STORED_BUS) || '');
  const [unlocked, unlock] = useConsoleGate('nora_driver_unlock');

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null)).finally(() => setLoadingUser(false));
  }, []);

  const buses = useQuery({ queryKey: ['buses'], queryFn: () => base44.entities.Bus.list('-created_date', 200), refetchInterval: 30000 });
  const share = useLocationShare(busNumber);

  const pickBus = (v) => { setBusNumber(v); localStorage.setItem(STORED_BUS, v); };

  if (loadingUser) return <PageLoader />;

  if (!user || (user.role !== 'admin' && user.role !== 'driver')) {
    return (
      <div className="mx-auto max-w-md px-5 py-16 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-black">Driver access only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This console is for bus drivers and transportation staff. Sign in with an authorized driver account to share your bus location.
        </p>
        <Link to="/" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" /> Parent app
        </Link>
      </div>
    );
  }

  if (!unlocked) return <DriverCodeGate onUnlocked={unlock} />;

  return (
    <div className="mx-auto max-w-md space-y-5 px-4 py-6">
      <header className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Bus className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-black leading-tight">Driver Console</h1>
          <p className="text-xs text-muted-foreground">Share your live location with parents</p>
        </div>
        <Link to="/" className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Parent app
        </Link>
      </header>

      <div className="rounded-2xl border border-white/10 bg-card p-4 space-y-3">
        <label className="eyebrow">Your bus</label>
        <BusPicker buses={buses.data || []} value={busNumber} onChange={pickBus} />
        <p className="text-xs text-muted-foreground">
          Signed in as {user.email}{user.role === 'admin' ? ' (admin)' : ''}.
        </p>
      </div>

      <SharePanel
        busNumber={busNumber}
        sharing={share.sharing}
        lastFix={share.lastFix}
        error={share.error}
        sending={share.sending}
        onStart={share.start}
        onStop={share.stop}
      />

      <p className="text-center text-xs text-muted-foreground">
        Keep this screen open while driving. Your phone sends its GPS to the live map automatically.
      </p>
    </div>
  );
}