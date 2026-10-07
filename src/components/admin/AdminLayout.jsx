import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import DemoBadge from '@/components/transit/DemoBadge';
import AdminCodeGate from '@/components/admin/AdminCodeGate';
import { Image } from '@/components/ui/image';

const LOGO = 'https://media.base44.com/images/public/6ab5dcbfe866793c518dcd76/698c2878e_ChatGPTImageSep27202612_02_39PM.png';

const TABS = [
  { to: '/admin', label: 'Live Map' },
  { to: '/admin/substitutions', label: 'Substitutions' },
  { to: '/admin/buses', label: 'Buses' },
  { to: '/admin/routes', label: 'Routes & Stops' },
  { to: '/admin/notify', label: 'Notify' },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('admin_code_ok') === '1');
  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <ShieldAlert className="h-10 w-10 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-black">Transportation staff only</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">This dashboard is restricted to transportation office administrators.</p>
        <Link to="/" className="mt-6 text-sm font-semibold text-primary">Back to parent app</Link>
      </div>
    );
  }
  if (!unlocked) return <AdminCodeGate onUnlocked={() => setUnlocked(true)} />;
  return (
    <div className="min-h-screen">
      <header className="pt-[env(safe-area-inset-top)] sticky top-0 z-[1100] border-b border-white/5 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <Image src={LOGO} alt="NORA" className="h-9 w-9 rounded-xl" />
            <div className="leading-tight">
              <div className="font-display text-[15px] font-extrabold">Transportation Office</div>
              <div className="text-[11px] text-muted-foreground">North Andover Route Assistant</div>
            </div>
          </div>
          <nav className="order-last -mx-1 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto">
            {TABS.map((t) => (
              <NavLink key={t.to} to={t.to} end className={({ isActive }) => `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-white text-black' : 'text-muted-foreground hover:text-white'}`}>
                {t.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <DemoBadge />
            <Link to="/" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Parent app</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 md:p-6"><Outlet /></main>
    </div>
  );
}